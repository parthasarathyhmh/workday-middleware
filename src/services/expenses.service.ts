import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { processDoc } from 'src/database/plugins/encryption.plugin';
import {
  EXPENSES_LOGS_MODEL,
  ExpensesLogsDocument,
} from 'src/database/schemas/expenses-logs.schema';
import { LogApi, LogMiddleware } from 'src/enum/log.enum';
import { lokiLogger } from 'src/logger/loki.logger';
import { decodeEnv } from 'src/utils/decodeEnv.utils';
import { WorkdayBackupService } from './workday-backup.service';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';
import { findBackupLogsForExport } from 'src/utils/backup-logs-query.utils';
import { createBackupLogsExportZip } from 'src/utils/backup-logs-export.utils';

const INSERT_MANY_CHUNK_SIZE = 200;
const EXPENSE_REPORT_NUMBER_FIELD = 'Expense_Report_Number';
const UPDATED_DATE_FIELD = 'Updated_Date';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectModel(EXPENSES_LOGS_MODEL)
    private readonly expensesLogsModel: Model<ExpensesLogsDocument>,
    private readonly workdayBackupService: WorkdayBackupService,
  ) {}

  private logBackup(
    traceId: string,
    level: 'info' | 'error',
    ok: boolean,
    message: string,
    api: LogApi = LogApi.EXPENSES_LOGS_CRON,
  ): void {
    lokiLogger.log({
      level,
      message,
      status: ok ? 'success' : 'failed',
      api,
      middleware: LogMiddleware.EXPENSES_LOGS,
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
    const api = options?.api ?? LogApi.EXPENSES_LOGS_CRON;
    let from: string | null | undefined;
    let to: string | null | undefined;

    if (options?.startDate && options?.endDate) {
      from = options.startDate;
      to = options.endDate;
    } else {
      ({ from, to } = this.workdayBackupService.generateLogsTimeFilter());
    }

    if (!from || !to) {
      throw new Error('Failed to compute Expenses Logs report time range');
    }

    this.logBackup(
      traceId,
      'info',
      true,
      `saveReportPayload Updated_From=${from} Updated_To=${to}`,
      api,
    );

    return this.getExpensesLogsAndInsert(from, to, traceId, api);
  }

  private async getExpensesLogsAndInsert(
    updatedFrom: string,
    updatedTo: string,
    traceId: string,
    api: LogApi = LogApi.EXPENSES_LOGS_CRON,
  ): Promise<{ insertedCount: number; ids: string[] }> {
    const raw = await this.workdayBackupService.getExpensesLogs(
      updatedFrom,
      updatedTo,
    );

    const normalized = (raw as { Report_Entry: any[] })?.Report_Entry ?? [];
    this.logBackup(
      traceId,
      'info',
      true,
      `Expenses Logs fetched: rowCount=${normalized.length}`,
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
        const expenseReportNumber =
          record[EXPENSE_REPORT_NUMBER_FIELD] ??
          record['Expense Report Number'];
        if (expenseReportNumber == null || expenseReportNumber === '') {
          return null;
        }
        if (!record[EXPENSE_REPORT_NUMBER_FIELD]) {
          record[EXPENSE_REPORT_NUMBER_FIELD] = expenseReportNumber;
          delete record['Expense Report Number'];
        }
        if (!record[UPDATED_DATE_FIELD] && record['Updated Date']) {
          record[UPDATED_DATE_FIELD] = record['Updated Date'];
          delete record['Updated Date'];
        }
        return record;
      })
      .filter((row): row is Record<string, unknown> => row !== null);
  }

  private async insertReportRows(
    rows: Record<string, unknown>[],
    traceId: string,
    api: LogApi = LogApi.EXPENSES_LOGS_CRON,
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
          BackupEncryptionSchema.Expenses,
        );
        return {
          replaceOne: {
            filter: {
              [EXPENSE_REPORT_NUMBER_FIELD]: row[EXPENSE_REPORT_NUMBER_FIELD],
            },
            replacement: row as any,
            upsert: true,
          },
        };
      });

      const result = await this.expensesLogsModel.bulkWrite(operations, {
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
  ): Promise<{ data: ExpensesLogsDocument[]; total: number }> {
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

    const [result] = await this.expensesLogsModel.aggregate(pipeline).exec();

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
          getBackupEncryptionExcludeFields(BackupEncryptionSchema.Expenses),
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
      this.expensesLogsModel,
      startDate,
      endDate,
      BackupEncryptionSchema.Expenses,
      UPDATED_DATE_FIELD,
    );

    return createBackupLogsExportZip(
      docs,
      'expenses-logs',
      'Expenses Logs',
      startDate,
      endDate,
    );
  }
}
