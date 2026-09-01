import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { processDoc } from 'src/database/plugins/encryption.plugin';
import {
  PURCHASE_ORDER_LOGS_MODEL,
  PurchaseOrderLogsDocument,
} from 'src/database/schemas/purchase-order-logs.schema';
import { LogApi, LogMiddleware } from 'src/enum/log.enum';
import { lokiLogger } from 'src/logger/loki.logger';
import { decodeEnv } from 'src/utils/decodeEnv.utils';
import { WorkdayBackupService } from './workday-backup.service';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';
import { findBackupLogsForExport } from 'src/utils/backup-logs-query.utils';
import { createBackupLogsExportZip } from 'src/utils/backup-logs-export.utils';

const INSERT_MANY_CHUNK_SIZE = 200;

@Injectable()
export class PurchaseOrderService {
  constructor(
    @InjectModel(PURCHASE_ORDER_LOGS_MODEL)
    private readonly purchaseOrderLogsModel: Model<PurchaseOrderLogsDocument>,
    private readonly workdayBackupService: WorkdayBackupService,
  ) {}

  private logBackup(
    traceId: string,
    level: 'info' | 'error',
    ok: boolean,
    message: string,
    api: LogApi = LogApi.PURCHASE_ORDER_LOGS_CRON,
  ): void {
    lokiLogger.log({
      level,
      message,
      status: ok ? 'success' : 'failed',
      api,
      middleware: LogMiddleware.PURCHASE_ORDER_LOGS,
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
    const api = options?.api ?? LogApi.PURCHASE_ORDER_LOGS_CRON;
    let from: string | null | undefined;
    let to: string | null | undefined;

    if (options?.startDate && options?.endDate) {
      from = options.startDate;
      to = options.endDate;
    } else {
      ({ from, to } = this.workdayBackupService.generateLogsTimeFilter());
    }

    if (!from || !to) {
      throw new Error(
        'Failed to compute Purchase Order Logs report time range',
      );
    }

    this.logBackup(
      traceId,
      'info',
      true,
      `saveReportPayload Updated_From=${from} Updated_To=${to}`,
      api,
    );

    return this.getPurchaseOrderLogsAndInsert(from, to, traceId, api);
  }

  private async getPurchaseOrderLogsAndInsert(
    updatedFrom: string,
    updatedTo: string,
    traceId: string,
    api: LogApi = LogApi.PURCHASE_ORDER_LOGS_CRON,
  ): Promise<{ insertedCount: number; ids: string[] }> {
    const raw = await this.workdayBackupService.getPurchaseOrderLogs(
      updatedFrom,
      updatedTo,
    );

    const normalized = (raw as { Report_Entry: any[] })?.Report_Entry ?? [];
    this.logBackup(
      traceId,
      'info',
      true,
      `Purchase Order Logs fetched: rowCount=${normalized.length}`,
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
    return rows as Record<string, unknown>[];
  }

  private async insertReportRows(
    rows: Record<string, unknown>[],
    traceId: string,
    api: LogApi = LogApi.PURCHASE_ORDER_LOGS_CRON,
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
          BackupEncryptionSchema.PurchaseOrder,
        );
        return {
          replaceOne: {
            filter: { Purchase_Order: row.Purchase_Order },
            replacement: row as any,
            upsert: true,
          },
        };
      });

      const result = await this.purchaseOrderLogsModel.bulkWrite(operations, {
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
  ): Promise<{ data: PurchaseOrderLogsDocument[]; total: number }> {
    const pipeline: any[] = [];

    // 1. Match by Date Range (if provided)
    if (startDate && endDate) {
      pipeline.push({
        $addFields: {
          updatedDateObj: {
            $toDate: '$Updated_Date',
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

    // 2. Sort by createdAt Descending
    pipeline.push({ $sort: { createdAt: -1 } });

    // 3. Facet for Metadata (Count) and Data (Pagination)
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

    const [result] = await this.purchaseOrderLogsModel
      .aggregate(pipeline)
      .exec();

    const total = result?.metadata?.[0]?.total ?? 0;
    const data = result?.data ?? [];

    const isEncryptionEnabled =
      decodeEnv(process.env.DB_ENCRYPTION_ENABLED) === 'true';

    /**
     * IMPORTANT: Aggregation returns plain objects.
     * We must manually decrypt them using the same options as the plugin,
     * but only if encryption is enabled.
     */
    if (isEncryptionEnabled) {
      for (const doc of data) {
        processDoc(
          doc,
          undefined, // fields (not used when encryptAll is true)
          true, // encryptAll
          'decrypt',
          getBackupEncryptionExcludeFields(
            BackupEncryptionSchema.PurchaseOrder,
          ),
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
      this.purchaseOrderLogsModel,
      startDate,
      endDate,
      BackupEncryptionSchema.PurchaseOrder,
    );

    return createBackupLogsExportZip(
      docs,
      'purchase-order-logs',
      'Purchase Order Logs',
      startDate,
      endDate,
    );
  }
}
