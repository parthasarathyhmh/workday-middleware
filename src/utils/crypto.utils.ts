import * as crypto from 'crypto';
import { decodeEnv } from './decodeEnv.utils';

/**
 * AES-256-CBC Crypto Utility
 *
 * Provides stateless, symmetric encrypt/decrypt functions backed by AES-256-CBC.
 * The encryption key is derived at call-time from the `DB_ENCRYPTION_SECRET` environment
 * variable via SHA-256 so any string length works as a secret.
 *
 * Encrypted format (stored in MongoDB):
 *   "<iv-hex>:<ciphertext-hex>"
 *
 * Never import this module inside service / business-logic files.
 * All encryption should happen transparently via the Mongoose plugin.
 */

const ALGORITHM = 'aes-256-cbc';
const IV_BYTES = 16; // AES block size
const ENCRYPTED_SEPARATOR = ':';

/**
 * Derives a 32-byte AES key by hashing DB_ENCRYPTION_SECRET (base64-decoded) with SHA-256.
 * Throws early if the env variable is absent.
 */
function deriveKey(): Buffer {
  const secret = decodeEnv(process.env.DB_ENCRYPTION_SECRET);
  if (!secret) {
    throw new Error(
      'DB_ENCRYPTION_SECRET environment variable is not set or empty. ' +
        'A non-empty (base64-encoded) DB_ENCRYPTION_SECRET is required for AES-256-CBC encryption.',
    );
  }
  return crypto.createHash('sha256').update(secret, 'utf8').digest();
}

/**
 * Encrypts a UTF-8 string with AES-256-CBC using a random IV per call.
 *
 * @param text - Plain-text string to encrypt (may be a JSON-serialised object).
 * @returns    "<iv-hex>:<ciphertext-hex>" ready for MongoDB storage.
 */
export function encrypt(text: string): string {
  const key = deriveKey();
  const iv = crypto.randomBytes(IV_BYTES);

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(Buffer.from(text, 'utf8')),
    cipher.final(),
  ]);

  return `${iv.toString('hex')}${ENCRYPTED_SEPARATOR}${encrypted.toString('hex')}`;
}

/**
 * Decrypts a string previously produced by `encrypt()`.
 *
 * @param encryptedText - "<iv-hex>:<ciphertext-hex>" string from MongoDB.
 * @returns Decrypted UTF-8 plain-text.
 * @throws  If the format is invalid or the key/IV are wrong.
 */
export function decrypt(encryptedText: string): string {
  const separatorIndex = encryptedText.indexOf(ENCRYPTED_SEPARATOR);
  if (separatorIndex === -1) {
    throw new Error(
      `Invalid encrypted format: separator "${ENCRYPTED_SEPARATOR}" not found.`,
    );
  }

  const ivHex = encryptedText.slice(0, separatorIndex);
  const encryptedHex = encryptedText.slice(separatorIndex + 1);

  if (!ivHex || !encryptedHex) {
    throw new Error(
      'Invalid encrypted format: IV or ciphertext part is empty.',
    );
  }

  const key = deriveKey();
  const iv = Buffer.from(ivHex, 'hex');
  const encryptedBuffer = Buffer.from(encryptedHex, 'hex');

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  const decrypted = Buffer.concat([
    decipher.update(encryptedBuffer),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
}

/**
 * Returns true if a value looks like an AES-256-CBC encrypted string
 * produced by `encrypt()` (32-char hex IV + separator + non-empty hex body).
 *
 * Used by the plugin to avoid double-encryption and double-decryption.
 */
export function isEncryptedString(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const separatorIndex = value.indexOf(ENCRYPTED_SEPARATOR);
  if (separatorIndex !== 32) return false; // IV is always 16 bytes = 32 hex chars
  const encryptedPart = value.slice(separatorIndex + 1);
  return encryptedPart.length > 0 && /^[0-9a-f]+$/i.test(value.slice(0, 32));
}
