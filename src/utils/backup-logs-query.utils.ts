import { Model } from 'mongoose';
import { processDoc } from 'src/database/plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { decodeEnv } from 'src/utils/decodeEnv.utils';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

export function buildBackupLogsDateFilterStages(
  startDate?: string,
  endDate?: string,
  dateField = 'Updated_Date',
): Record<string, unknown>[] {
  if (!startDate || !endDate) {
    return [];
  }

  return [
    {
      $addFields: {
        updatedDateObj: {
          $toDate: `$${dateField}`,
        },
      },
    },
    {
      $match: {
        updatedDateObj: {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        },
      },
    },
    {
      $project: {
        updatedDateObj: 0,
      },
    },
  ];
}

export async function findBackupLogsForExport(
  model: Model<any>,
  startDate: string | undefined,
  endDate: string | undefined,
  encryptionSchema: BackupEncryptionSchema,
  dateField = 'Updated_Date',
): Promise<Record<string, unknown>[]> {
  const pipeline: any[] = [
    ...buildBackupLogsDateFilterStages(startDate, endDate, dateField),
    { $sort: { createdAt: -1 } },
  ];

  const data = (await model.aggregate(pipeline).exec()) as Record<
    string,
    unknown
  >[];

  const isEncryptionEnabled =
    decodeEnv(process.env.DB_ENCRYPTION_ENABLED) === 'true';

  if (isEncryptionEnabled) {
    for (const doc of data) {
      processDoc(
        doc,
        undefined,
        true,
        'decrypt',
        getBackupEncryptionExcludeFields(encryptionSchema),
      );
    }
  }

  return data;
}
