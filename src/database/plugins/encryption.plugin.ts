import { Schema } from 'mongoose';
import { encrypt, decrypt, isEncryptedString } from '../../utils/crypto.utils';
import { decodeEnv } from '../../utils/decodeEnv.utils';

/**
 * Options accepted by `EncryptionPlugin`.
 */
export interface EncryptionPluginOptions {
  /**
   * Schema field names whose values should be transparently encrypted before
   * persistence and decrypted after retrieval.
   */
  fields?: string[];

  /**
   * If true, encrypts ALL fields on the document except internal Mongoose ones
   * (_id, __v, createdAt, updatedAt) and any fields specified in excludeFields.
   */
  encryptAll?: boolean;

  /**
   * Optional list of fields to skip during encryption/decryption.
   * Useful when encryptAll is true but certain fields need to remain plain text.
   */
  excludeFields?: string[];
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

const INTERNAL_FIELDS = ['_id', '__v', 'createdAt', 'updatedAt'];

/** Matches env/schema/Workday keys despite hyphen vs underscore and letter case. */
export function normalizeEncryptionFieldName(name: string): string {
  return name.replace(/-/g, '_').toLowerCase();
}

function isEncryptionExcluded(key: string, excludeFields: string[]): boolean {
  if (INTERNAL_FIELDS.includes(key)) {
    return true;
  }
  const normalizedKey = normalizeEncryptionFieldName(key);
  return excludeFields.some(
    (ex) => normalizeEncryptionFieldName(ex) === normalizedKey,
  );
}

function encryptValue(value: unknown): string {
  if (isEncryptedString(value)) {
    return value as string;
  }
  const serialised = typeof value === 'string' ? value : JSON.stringify(value);
  return encrypt(serialised);
}

function decryptValue(value: unknown): unknown {
  if (!isEncryptedString(value)) {
    return value;
  }
  try {
    const plain = decrypt(value as string);
    try {
      return JSON.parse(plain) as unknown;
    } catch {
      return plain;
    }
  } catch {
    return value;
  }
}

/**
 * Encrypts/Decrypts fields on a plain object or Mongoose document.
 * Handles the Mongoose internal _doc storage for transparent updates.
 */
export function processDoc(
  doc: any,
  fields: string[] | undefined,
  encryptAll: boolean,
  mode: 'encrypt' | 'decrypt',
  excludeFields: string[] = [],
): void {
  if (!doc) return;

  // Use _doc if it's a Mongoose document, otherwise use the object itself
  const target = doc._doc || doc;
  const action = mode === 'encrypt' ? encryptValue : decryptValue;

  const keys = encryptAll
    ? Object.keys(target).filter((k) => !isEncryptionExcluded(k, excludeFields))
    : (fields || []).filter((k) => !isEncryptionExcluded(k, excludeFields));

  for (const key of keys) {
    const value = target[key];
    if (value !== undefined && value !== null) {
      target[key] = action(value);
    }
  }
}

// ---------------------------------------------------------------------------
// Plugin
// ---------------------------------------------------------------------------

export function EncryptionPlugin(
  schema: Schema,
  options: EncryptionPluginOptions,
): void {
  const isEnabled = decodeEnv(process.env.DB_ENCRYPTION_ENABLED) === 'true';
  if (!isEnabled) {
    return;
  }

  const { fields, encryptAll = false, excludeFields = [] } = options;

  if (!encryptAll && (!fields || fields.length === 0)) {
    throw new Error(
      'EncryptionPlugin requires either a list of fields or encryptAll: true.',
    );
  }

  // -------------------------------------------------------------------------
  // WRITE path
  // -------------------------------------------------------------------------

  schema.pre('save', function (this: any) {
    processDoc(this, fields, encryptAll, 'encrypt', excludeFields);
  });

  schema.pre('insertMany', function (this: unknown, docs: any) {
    if (Array.isArray(docs)) {
      for (const doc of docs) {
        processDoc(doc, fields, encryptAll, 'encrypt', excludeFields);
      }
    }
  });

  // -------------------------------------------------------------------------
  // READ path
  // -------------------------------------------------------------------------

  schema.post('init', function (this: any, res: any) {
    // In post('init'), res is the document being initialized
    processDoc(res, fields, encryptAll, 'decrypt', excludeFields);
  });

  schema.post('find', function (this: unknown, res: any[]) {
    if (Array.isArray(res)) {
      for (const doc of res) {
        processDoc(doc, fields, encryptAll, 'decrypt', excludeFields);
      }
    }
  });

  schema.post('findOne', function (this: unknown, res: any) {
    if (res) {
      processDoc(res, fields, encryptAll, 'decrypt', excludeFields);
    }
  });
}
