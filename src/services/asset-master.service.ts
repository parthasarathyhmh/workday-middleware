import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { processDoc } from 'src/database/plugins/encryption.plugin';
import {
  ASSET_MASTER_LOGS_MODEL,
  AssetMasterLogsDocument,
} from 'src/database/schemas/asset-master-logs.schema';
import { LogApi, LogMiddleware } from 'src/enum/log.enum';
import { lokiLogger } from 'src/logger/loki.logger';
import { decodeEnv } from 'src/utils/decodeEnv.utils';
import { WorkdayBackupService } from './workday-backup.service';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';
import { findBackupLogsForExport } from 'src/utils/backup-logs-query.utils';
import { createBackupLogsExportZip } from 'src/utils/backup-logs-export.utils';

const INSERT_MANY_CHUNK_SIZE = 200;
const ASSET_ID_FIELD = 'Asset_ID';
const UPDATED_DATE_FIELD = 'Updated_Date';
/** Legacy Mongo index from Workday display-name field; conflicts with Asset_ID writes. */
const LEGACY_ASSET_ID_INDEX = 'Asset ID_1';

@Injectable()
export class AssetMasterService implements OnModuleInit {
  constructor(
    @InjectModel(ASSET_MASTER_LOGS_MODEL)
    private readonly assetMasterLogsModel: Model<AssetMasterLogsDocument>,
    private readonly workdayBackupService: WorkdayBackupService,
  ) {}

  async onModuleInit(): Promise<void> {
    const collection = this.assetMasterLogsModel.collection;
    try {
      await collection.dropIndex(LEGACY_ASSET_ID_INDEX);
    } catch (err: any) {
      // 26 NamespaceNotFound: collection does not exist yet (fresh DB)
      // 27 IndexNotFound: collection exists but the legacy index is already gone
      const ignorable =
        err?.code === 26 ||
        err?.code === 27 ||
        err?.codeName === 'NamespaceNotFound' ||
        err?.codeName === 'IndexNotFound';
      if (!ignorable) {
        throw err;
      }
    }
    await this.assetMasterLogsModel.syncIndexes();
  }

  private logBackup(
    traceId: string,
    level: 'info' | 'error',
    ok: boolean,
    message: string,
    api: LogApi = LogApi.ASSET_MASTER_LOGS_CRON,
  ): void {
    lokiLogger.log({
      level,
      message,
      status: ok ? 'success' : 'failed',
      api,
      middleware: LogMiddleware.ASSET_MASTER_LOGS,
      traceId,
    });
  }

  async saveReportPayload(
    traceId: string,
    options?: { startDate?: string; endDate?: string; api?: LogApi },
  ): Promise<{
    insertedCount: number;
    ids: string[];
  }> {
    const api = options?.api ?? LogApi.ASSET_MASTER_LOGS_CRON;
    let from: string | null | undefined;
    let to: string | null | undefined;

    if (options?.startDate && options?.endDate) {
      from = options.startDate;
      to = options.endDate;
    } else {
      ({ from, to } = this.workdayBackupService.generateLogsTimeFilter());
    }

    if (!from || !to) {
      throw new Error('Failed to compute Asset Master Logs report time range');
    }

    this.logBackup(
      traceId,
      'info',
      true,
      `saveReportPayload Updated_From=${from} Updated_To=${to}`,
      api,
    );

    return this.getAssetMasterLogsAndInsert(from, to, traceId, api);
  }

  private async getAssetMasterLogsAndInsert(
    updatedFrom: string,
    updatedTo: string,
    traceId: string,
    api: LogApi = LogApi.ASSET_MASTER_LOGS_CRON,
  ): Promise<{ insertedCount: number; ids: string[] }> {
    const raw = await this.workdayBackupService.getAssetMasterLogs(
      updatedFrom,
      updatedTo,
    );

    const normalized = (raw as { Report_Entry: any[] })?.Report_Entry ?? [];
    this.logBackup(
      traceId,
      'info',
      true,
      `Asset Master Logs fetched: rowCount=${normalized.length}`,
      api,
    );
    const validatedRows = this.validateRowObjects(normalized);
    return this.insertReportRows(validatedRows, traceId, api);
  }

  private validateRowObjects(rows: unknown[]): Record<string, unknown>[] {
    if (rows.length === 0) {
      return [];
    }
    const invalid = rows.some(
      (item) =>
        item === null || typeof item !== 'object' || Array.isArray(item),
    );
    if (invalid) {
      throw new Error(
        'validateRowObjects invalid row: expected non-null plain objects',
      );
    }
    return rows
      .map((row) => {
        const record = row as Record<string, unknown>;
        const assetId =
          record[ASSET_ID_FIELD] ?? record['Asset ID'];
        if (assetId == null || assetId === '') {
          return null;
        }
        if (!record[ASSET_ID_FIELD]) {
          record[ASSET_ID_FIELD] = assetId;
          delete record['Asset ID'];
        }
        return record;
      })
      .filter((row): row is Record<string, unknown> => row !== null);
  }

  private async insertReportRows(
    rows: Record<string, unknown>[],
    traceId: string,
    api: LogApi = LogApi.ASSET_MASTER_LOGS_CRON,
  ): Promise<{ insertedCount: number; ids: string[] }> {
    if (rows.length === 0) {
      return { insertedCount: 0, ids: [] };
    }

    let totalProcessed = 0;
    const allUpsertedIds: string[] = [];
    const totalChunks = Math.ceil(rows.length / INSERT_MANY_CHUNK_SIZE);

    for (let i = 0; i < rows.length; i += INSERT_MANY_CHUNK_SIZE) {
      const chunkIndex = Math.floor(i / INSERT_MANY_CHUNK_SIZE) + 1;
      const chunk = rows.slice(i, i + INSERT_MANY_CHUNK_SIZE);
      const operations = chunk.map((row) => {
        this.workdayBackupService.encryptBackupRowIfEnabled(
          row,
          BackupEncryptionSchema.AssetMaster,
        );
        return {
          replaceOne: {
            filter: { [ASSET_ID_FIELD]: row[ASSET_ID_FIELD] },
            replacement: row as any,
            upsert: true,
          },
        };
      });

      const result = await this.assetMasterLogsModel.bulkWrite(operations, {
        ordered: false,
      });

      const chunkUpserted = result.upsertedCount;
      const chunkModified = result.modifiedCount;
      totalProcessed += chunkUpserted + chunkModified;

      const ids = Object.values(result.upsertedIds).map((id) => String(id));
      allUpsertedIds.push(...ids);

      this.logBackup(
        traceId,
        'info',
        true,
        `Processed chunk ${chunkIndex}/${totalChunks}: ${chunkUpserted} new, ${chunkModified} updated.`,
        api,
      );
    }

    return {
      insertedCount: totalProcessed,
      ids: allUpsertedIds,
    };
  }

  async findAll(
    page?: number,
    limit?: number,
    startDate?: string,
    endDate?: string,
  ): Promise<{ data: AssetMasterLogsDocument[]; total: number }> {
    const pipeline: any[] = [];

    if (startDate && endDate) {
      pipeline.push({
        $addFields: {
          updatedDateObj: {
            $toDate: `$${UPDATED_DATE_FIELD}`,
          },
        },
      });

      pipeline.push({
        $match: {
          updatedDateObj: {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
          },
        },
      });

      pipeline.push({
        $project: {
          updatedDateObj: 0,
        },
      });
    }

    pipeline.push({ $sort: { createdAt: -1 } });

    const dataPipeline: any[] = [];
    if (limit !== undefined) {
      const p = page ?? 1;
      const skip = (p - 1) * limit;
      dataPipeline.push({ $skip: skip });
      dataPipeline.push({ $limit: limit });
    }

    pipeline.push({
      $facet: {
        metadata: [{ $count: 'total' }],
        data: dataPipeline,
      },
    });

    const [result] = await this.assetMasterLogsModel.aggregate(pipeline).exec();

    const total = result?.metadata?.[0]?.total ?? 0;
    const data = result?.data ?? [];

    const isEncryptionEnabled =
      decodeEnv(process.env.DB_ENCRYPTION_ENABLED) === 'true';

    if (isEncryptionEnabled) {
      for (const doc of data) {
        processDoc(
          doc,
          undefined,
          true,
          'decrypt',
          getBackupEncryptionExcludeFields(BackupEncryptionSchema.AssetMaster),
        );
      }
    }

    return { data, total };
  }

  async exportToZip(
    startDate: string,
    endDate: string,
  ): Promise<{ buffer: Buffer; filename: string }> {
    const docs = await findBackupLogsForExport(
      this.assetMasterLogsModel,
      startDate,
      endDate,
      BackupEncryptionSchema.AssetMaster,
      UPDATED_DATE_FIELD,
    );

    return createBackupLogsExportZip(
      docs,
      'asset-master-logs',
      'Asset Master Logs',
      startDate,
      endDate,
    );
  }
}
