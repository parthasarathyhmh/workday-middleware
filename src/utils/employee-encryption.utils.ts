import * as crypto from 'crypto';
import { decodeEnv } from './decodeEnv.utils';

/** Only these employee columns are encrypted at rest (AES-256-GCM). */
export const EMPLOYEE_ENCRYPTED_FIELDS = [
  'employee_email',
  'username',
] as const;

const ALGORITHM = 'aes-256-gcm';
const IV_BYTES = 12;
const TAG_BYTES = 16;

function deriveKey(): Buffer {
  const secret = decodeEnv(process.env.EMPLOYEE_DB_ENCRYPTION_SECRET);
  if (!secret) {
    throw new Error(
      'DB_ENCRYPTION_SECRET environment variable is not set or empty. ' +
        'A non-empty (base64-encoded) DB_ENCRYPTION_SECRET is required for employee AES-256-GCM encryption.',
    );
  }
  return Buffer.from(secret, 'hex');
}

function normalizeForSearch(
  field: (typeof EMPLOYEE_ENCRYPTED_FIELDS)[number],
  value: string,
): string {
  return field === 'employee_email' ? value.toLowerCase() : value;
}

/** SHA-256 hex digest used for equality lookups on encrypted columns. */
export function employeeSearchHash(
  field: (typeof EMPLOYEE_ENCRYPTED_FIELDS)[number],
  value: string,
): string {
  return crypto
    .createHash('sha256')
    .update(normalizeForSearch(field, value))
    .digest('hex');
}

function encryptGcm(plaintext: string): {
  ciphertext: string;
  iv: string;
  tag: string;
} {
  const key = deriveKey();
  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(plaintext, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  const tag = cipher.getAuthTag();
  if (tag.length !== TAG_BYTES) {
    throw new Error('Unexpected GCM auth tag length.');
  }
  return {
    ciphertext: encrypted,
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
  };
}

function decryptGcm(ciphertext: string, ivHex: string, tagHex: string): string {
  const key = deriveKey();
  const iv = Buffer.from(ivHex, 'base64');
  const tag = Buffer.from(tagHex, 'base64');
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  let decrypted = decipher.update(ciphertext, 'base64', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

export function encryptEmployeeRow(row: Record<string, unknown>): void {
  for (const field of EMPLOYEE_ENCRYPTED_FIELDS) {
    const plain = row[field];
    if (typeof plain !== 'string' || plain.length === 0) {
      continue;
    }

    const { ciphertext, iv, tag } = encryptGcm(plain);
    row[field] = ciphertext;
    row[`${field}_iv`] = iv;
    row[`${field}_tag`] = tag;
    row[`${field}_hash`] = employeeSearchHash(field, plain);
  }
}

export function decryptEmployeeRow(row: Record<string, unknown>): void {
  for (const field of EMPLOYEE_ENCRYPTED_FIELDS) {
    const ciphertext = row[field];
    const iv = row[`${field}_iv`];
    const tag = row[`${field}_tag`];

    if (
      typeof ciphertext !== 'string' ||
      typeof iv !== 'string' ||
      typeof tag !== 'string'
    ) {
      continue;
    }
    row[field] = decryptGcm(ciphertext, iv, tag);
    delete row[`${field}_iv`];
    delete row[`${field}_tag`];
    delete row[`${field}_hash`];
  }
}
