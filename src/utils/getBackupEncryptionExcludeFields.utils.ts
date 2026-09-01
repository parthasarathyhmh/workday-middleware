import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { decodeEnv } from './decodeEnv.utils';

const EXCLUDED_FIELDS_ENV_BY_SCHEMA: Record<BackupEncryptionSchema, string> = {
  [BackupEncryptionSchema.PurchaseOrder]:
    'DB_ENCRYPTION_PURCHASE_ORDER_EXCLUDED_FIELDS',
  [BackupEncryptionSchema.SupplierInvoice]:
    'DB_ENCRYPTION_SUPPLIER_INVOICE_EXCLUDED_FIELDS',
  [BackupEncryptionSchema.CustomerMaster]:
    'DB_ENCRYPTION_CUSTOMER_MASTER_EXCLUDED_FIELDS',
  [BackupEncryptionSchema.SupplierMaster]:
    'DB_ENCRYPTION_SUPPLIER_MASTER_EXCLUDED_FIELDS',
  [BackupEncryptionSchema.SupplierPaymentDetails]:
    'DB_ENCRYPTION_SUPPLIER_PAYMENT_DETAILS_EXCLUDED_FIELDS',
  [BackupEncryptionSchema.CustomerInvoice]:
    'DB_ENCRYPTION_CUSTOMER_INVOICE_EXCLUDED_FIELDS',
  [BackupEncryptionSchema.HrMaster]: 'DB_ENCRYPTION_HR_MASTER_EXCLUDED_FIELDS',
  [BackupEncryptionSchema.AssetMaster]:
    'DB_ENCRYPTION_ASSET_MASTER_EXCLUDED_FIELDS',
  [BackupEncryptionSchema.Expenses]: 'DB_ENCRYPTION_EXPENSES_EXCLUDED_FIELDS',
  [BackupEncryptionSchema.SpendAuthorizations]:
    'DB_ENCRYPTION_SPEND_AUTHORIZATIONS_EXCLUDED_FIELDS',
  [BackupEncryptionSchema.GlPostings]:
    'DB_ENCRYPTION_GL_POSTINGS_EXCLUDED_FIELDS',
  [BackupEncryptionSchema.Project]: 'DB_ENCRYPTION_PROJECT_EXCLUDED_FIELDS',
};

const parseExcludedFieldsFromEnv = (envVarName: string): string[] => {
  const raw = process.env[envVarName];
  if (!raw) {
    return [];
  }
  return decodeEnv(raw)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
};

/** Unique key + bulkWrite/upsert filter fields must stay plaintext (random IV per encrypt). */
export const getBackupEncryptionExcludeFields = (
  schema: BackupEncryptionSchema,
): string[] =>
  parseExcludedFieldsFromEnv(EXCLUDED_FIELDS_ENV_BY_SCHEMA[schema]);
