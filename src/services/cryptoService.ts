/**
 * Local Web Crypto API encryption utilities for SAHELI OFFLINE.
 * Uses PBKDF2 (SHA-256) for key derivation and AES-GCM (256-bit) for authenticated encryption.
 * Never persists raw passphrases or derived keys to browser storage.
 */

export const VAULT_FORMAT_VERSION = 1;
export const DEFAULT_PBKDF2_ITERATIONS = 310000;
export const MAX_PBKDF2_ITERATIONS = 2000000;
export const MIN_PASSPHRASE_LENGTH = 8;

export interface EncryptedPayloadEnvelope {
  __saheliEncrypted: true;
  version: 1;
  alg: 'AES-GCM-256';
  iv: string; // Base64-encoded 12-byte random IV
  ciphertext: string; // Base64-encoded ciphertext + 128-bit GCM tag
  context?: string; // Optional authenticated context tag bound via AAD
}

export interface EncryptionVaultMetadata {
  version: 1;
  enabled: boolean;
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  salt: string; // Base64-encoded 16-byte random salt
  keyCheckEnvelope: EncryptedPayloadEnvelope;
  autoLockMinutes: number; // 0 = disabled, >0 = idle timeout minutes
  migrationState: 'idle' | 'in_progress' | 'completed';
  preferredLanguage?: 'en' | 'hi' | 'kn';
  lastBackupAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaheliEncryptedBackupFile {
  application: 'SAHELI OFFLINE';
  fileType: 'saheli-encrypted-backup';
  version: 1;
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  salt: string;
  iv: string;
  alg: 'AES-GCM-256';
  context: 'saheli-backup-v1';
  exportedAtIso: string;
  ciphertext: string;
}

export class CryptoUnsupportedError extends Error {
  constructor(
    message = 'Web Crypto API is unavailable in this browser context.'
  ) {
    super(message);
    this.name = 'CryptoUnsupportedError';
  }
}

export class InvalidPassphraseError extends Error {
  constructor(message = 'Incorrect passphrase. Unable to unlock local data.') {
    super(message);
    this.name = 'InvalidPassphraseError';
  }
}

export class CorruptedEncryptedDataError extends Error {
  constructor(
    message = 'Encrypted data is corrupted or failed integrity verification.'
  ) {
    super(message);
    this.name = 'CorruptedEncryptedDataError';
  }
}

export class InvalidBackupFileError extends Error {
  constructor(
    message = 'Selected file is not a valid or compatible Saheli encrypted backup.'
  ) {
    super(message);
    this.name = 'InvalidBackupFileError';
  }
}

function getSubtleCrypto(): SubtleCrypto {
  const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (!cryptoObj || !cryptoObj.subtle || typeof cryptoObj.getRandomValues !== 'function') {
    throw new CryptoUnsupportedError();
  }
  return cryptoObj.subtle;
}

export function getRandomBytes(length: number): Uint8Array {
  const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new CryptoUnsupportedError();
  }
  const bytes = new Uint8Array(length);
  cryptoObj.getRandomValues(bytes);
  return bytes;
}

export function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  if (typeof btoa === 'function') {
    return btoa(binary);
  }
  throw new CryptoUnsupportedError('Base64 encoding is unavailable.');
}

export function base64ToUint8(base64: string): Uint8Array {
  if (!base64 || typeof base64 !== 'string') {
    throw new CorruptedEncryptedDataError('Invalid base64 payload.');
  }
  try {
    if (typeof atob === 'function') {
      const binary = atob(base64);
      const out = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        out[i] = binary.charCodeAt(i);
      }
      return out;
    }
    throw new CryptoUnsupportedError('Base64 decoding is unavailable.');
  } catch (err) {
    if (err instanceof CryptoUnsupportedError) throw err;
    throw new CorruptedEncryptedDataError('Malformed base64 encoding.');
  }
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function encodeUtf8(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

function decodeUtf8(bytes: Uint8Array): string {
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function isEncryptedEnvelope(
  value: unknown
): value is EncryptedPayloadEnvelope {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<EncryptedPayloadEnvelope>;
  return (
    candidate.__saheliEncrypted === true &&
    candidate.version === 1 &&
    candidate.alg === 'AES-GCM-256' &&
    typeof candidate.iv === 'string' &&
    candidate.iv.length > 0 &&
    typeof candidate.ciphertext === 'string' &&
    candidate.ciphertext.length > 0
  );
}

export function validateVaultMetadata(
  meta: unknown
): meta is EncryptionVaultMetadata {
  if (!meta || typeof meta !== 'object') return false;
  const candidate = meta as Partial<EncryptionVaultMetadata>;
  if (
    candidate.version !== 1 ||
    typeof candidate.enabled !== 'boolean' ||
    candidate.kdf !== 'PBKDF2-SHA256' ||
    typeof candidate.iterations !== 'number' ||
    !Number.isInteger(candidate.iterations) ||
    candidate.iterations < 1000 ||
    candidate.iterations > MAX_PBKDF2_ITERATIONS ||
    typeof candidate.salt !== 'string' ||
    !candidate.salt ||
    typeof candidate.autoLockMinutes !== 'number' ||
    candidate.autoLockMinutes < 0 ||
    (candidate.migrationState !== 'idle' &&
      candidate.migrationState !== 'in_progress' &&
      candidate.migrationState !== 'completed')
  ) {
    return false;
  }
  return isEncryptedEnvelope(candidate.keyCheckEnvelope);
}

/**
 * Derives a non-extractable 256-bit AES-GCM CryptoKey from a user passphrase and salt.
 */
export async function deriveAesGcmKey(
  passphrase: string,
  saltBase64: string,
  iterations: number = DEFAULT_PBKDF2_ITERATIONS
): Promise<CryptoKey> {
  if (!passphrase || passphrase.length === 0) {
    throw new InvalidPassphraseError('Passphrase cannot be empty.');
  }
  if (
    !Number.isInteger(iterations) ||
    iterations < 1000 ||
    iterations > MAX_PBKDF2_ITERATIONS
  ) {
    throw new CorruptedEncryptedDataError(
      'PBKDF2 iteration count is outside the supported range.'
    );
  }
  const subtle = getSubtleCrypto();
  const saltBytes = base64ToUint8(saltBase64);
  if (saltBytes.length < 16) {
    throw new CorruptedEncryptedDataError('Cryptographic salt is too short.');
  }

  const keyMaterial = await subtle.importKey(
    'raw',
    toArrayBuffer(encodeUtf8(passphrase)),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(saltBytes),
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false, // Non-extractable: key cannot be exported to JS/localStorage
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts a JSON-serializable payload with AES-GCM-256 and a fresh 12-byte random IV.
 */
export async function encryptJson<T>(
  key: CryptoKey,
  payload: T,
  context?: string
): Promise<EncryptedPayloadEnvelope> {
  const subtle = getSubtleCrypto();
  const iv = getRandomBytes(12);
  const plaintextBytes = encodeUtf8(JSON.stringify(payload));

  const params: AesGcmParams = {
    name: 'AES-GCM',
    iv: toArrayBuffer(iv),
  };
  if (context) {
    params.additionalData = toArrayBuffer(encodeUtf8(context));
  }

  const cipherBuffer = await subtle.encrypt(
    params,
    key,
    toArrayBuffer(plaintextBytes)
  );

  return {
    __saheliEncrypted: true,
    version: 1,
    alg: 'AES-GCM-256',
    iv: uint8ToBase64(iv),
    ciphertext: uint8ToBase64(new Uint8Array(cipherBuffer)),
    ...(context ? { context } : {}),
  };
}

/**
 * Decrypts an AES-GCM-256 envelope and validates JSON structure.
 * Rejects tampered ciphertext, wrong AAD context, or incorrect keys safely.
 */
export async function decryptJson<T>(
  key: CryptoKey,
  envelope: EncryptedPayloadEnvelope,
  expectedContext?: string
): Promise<T> {
  if (!isEncryptedEnvelope(envelope)) {
    throw new CorruptedEncryptedDataError('Invalid encrypted record format.');
  }
  if (expectedContext && envelope.context && envelope.context !== expectedContext) {
    throw new CorruptedEncryptedDataError('Encrypted record context mismatch.');
  }

  const subtle = getSubtleCrypto();
  const ivBytes = base64ToUint8(envelope.iv);
  if (ivBytes.length !== 12) {
    throw new CorruptedEncryptedDataError('Invalid AES-GCM IV length.');
  }
  const cipherBytes = base64ToUint8(envelope.ciphertext);

  const aadContext = expectedContext ?? envelope.context;
  const params: AesGcmParams = {
    name: 'AES-GCM',
    iv: toArrayBuffer(ivBytes),
  };
  if (aadContext) {
    params.additionalData = toArrayBuffer(encodeUtf8(aadContext));
  }

  try {
    const plainBuffer = await subtle.decrypt(
      params,
      key,
      toArrayBuffer(cipherBytes)
    );
    const jsonText = decodeUtf8(new Uint8Array(plainBuffer));
    return JSON.parse(jsonText) as T;
  } catch {
    throw new InvalidPassphraseError(
      'Unable to decrypt data with the provided key or passphrase.'
    );
  }
}

const KEY_CHECK_CONTEXT = 'saheli-key-verifier-v1';
const KEY_CHECK_MAGIC = 'SAHELI_VAULT_VERIFIED_V1';

export async function createVaultMetadataWithKey(params: {
  passphrase: string;
  autoLockMinutes: number;
  preferredLanguage?: 'en' | 'hi' | 'kn';
  iterations?: number;
  migrationState?: 'idle' | 'in_progress' | 'completed';
}): Promise<{ metadata: EncryptionVaultMetadata; key: CryptoKey }> {
  if (params.passphrase.length < MIN_PASSPHRASE_LENGTH) {
    throw new InvalidPassphraseError(
      `Vault passphrase must be at least ${MIN_PASSPHRASE_LENGTH} characters.`
    );
  }
  const iterations = params.iterations ?? DEFAULT_PBKDF2_ITERATIONS;
  const salt = uint8ToBase64(getRandomBytes(16));
  const key = await deriveAesGcmKey(params.passphrase, salt, iterations);
  const keyCheckEnvelope = await encryptJson(
    key,
    { magic: KEY_CHECK_MAGIC, version: 1 },
    KEY_CHECK_CONTEXT
  );
  const nowIso = new Date().toISOString();

  const metadata: EncryptionVaultMetadata = {
    version: 1,
    enabled: true,
    kdf: 'PBKDF2-SHA256',
    iterations,
    salt,
    keyCheckEnvelope,
    autoLockMinutes: params.autoLockMinutes,
    migrationState: params.migrationState ?? 'in_progress',
    preferredLanguage: params.preferredLanguage ?? 'en',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  return { metadata, key };
}

export async function verifyPassphraseForVault(
  passphrase: string,
  metadata: EncryptionVaultMetadata
): Promise<CryptoKey> {
  if (!validateVaultMetadata(metadata)) {
    throw new CorruptedEncryptedDataError('Vault metadata is invalid.');
  }
  const key = await deriveAesGcmKey(
    passphrase,
    metadata.salt,
    metadata.iterations
  );
  try {
    const check = await decryptJson<{ magic?: string; version?: number }>(
      key,
      metadata.keyCheckEnvelope,
      KEY_CHECK_CONTEXT
    );
    if (check?.magic !== KEY_CHECK_MAGIC || check?.version !== 1) {
      throw new InvalidPassphraseError();
    }
    return key;
  } catch {
    throw new InvalidPassphraseError();
  }
}

const BACKUP_CONTEXT = 'saheli-backup-v1';

/**
 * Encrypts a full backup payload using a dedicated user-chosen backup passphrase.
 */
export async function encryptBackupBundle<T>(
  backupPayload: T,
  backupPassphrase: string,
  exportedAtIso: string = new Date().toISOString(),
  iterations: number = DEFAULT_PBKDF2_ITERATIONS
): Promise<SaheliEncryptedBackupFile> {
  if (!backupPassphrase || backupPassphrase.length < MIN_PASSPHRASE_LENGTH) {
    throw new InvalidPassphraseError(
      `Backup passphrase must be at least ${MIN_PASSPHRASE_LENGTH} characters.`
    );
  }
  const salt = uint8ToBase64(getRandomBytes(16));
  const backupKey = await deriveAesGcmKey(backupPassphrase, salt, iterations);
  const aadString = JSON.stringify({
    fileType: 'saheli-encrypted-backup',
    version: 1,
    context: BACKUP_CONTEXT,
    exportedAtIso,
    kdf: 'PBKDF2-SHA256',
    iterations,
    salt,
  });
  const envelope = await encryptJson(backupKey, backupPayload, aadString);

  return {
    application: 'SAHELI OFFLINE',
    fileType: 'saheli-encrypted-backup',
    version: 1,
    kdf: 'PBKDF2-SHA256',
    iterations,
    salt,
    iv: envelope.iv,
    alg: 'AES-GCM-256',
    context: BACKUP_CONTEXT,
    exportedAtIso,
    ciphertext: envelope.ciphertext,
  };
}

/**
 * Validates and decrypts an imported encrypted backup file.
 * Any header tampering, ciphertext corruption, or wrong passphrase rejects safely.
 */
export async function decryptAndVerifyBackupFile<T>(
  rawJsonText: string,
  backupPassphrase: string
): Promise<T> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJsonText);
  } catch {
    throw new InvalidBackupFileError('Backup file is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new InvalidBackupFileError();
  }

  const file = parsed as Partial<SaheliEncryptedBackupFile>;
  if (
    file.application !== 'SAHELI OFFLINE' ||
    file.fileType !== 'saheli-encrypted-backup' ||
    file.version !== 1 ||
    file.kdf !== 'PBKDF2-SHA256' ||
    file.alg !== 'AES-GCM-256' ||
    file.context !== BACKUP_CONTEXT ||
    typeof file.iterations !== 'number' ||
    !Number.isInteger(file.iterations) ||
    file.iterations < 1000 ||
    file.iterations > MAX_PBKDF2_ITERATIONS ||
    typeof file.salt !== 'string' ||
    typeof file.iv !== 'string' ||
    typeof file.ciphertext !== 'string' ||
    typeof file.exportedAtIso !== 'string'
  ) {
    throw new InvalidBackupFileError();
  }

  if (!backupPassphrase) {
    throw new InvalidPassphraseError('Backup passphrase is required.');
  }

  const key = await deriveAesGcmKey(
    backupPassphrase,
    file.salt,
    file.iterations
  );
  const aadString = JSON.stringify({
    fileType: 'saheli-encrypted-backup',
    version: 1,
    context: BACKUP_CONTEXT,
    exportedAtIso: file.exportedAtIso,
    kdf: 'PBKDF2-SHA256',
    iterations: file.iterations,
    salt: file.salt,
  });

  const envelope: EncryptedPayloadEnvelope = {
    __saheliEncrypted: true,
    version: 1,
    alg: 'AES-GCM-256',
    iv: file.iv,
    ciphertext: file.ciphertext,
    context: aadString,
  };

  try {
    return await decryptJson<T>(key, envelope, aadString);
  } catch {
    throw new InvalidPassphraseError(
      'Unable to decrypt backup. Check your backup passphrase or file integrity.'
    );
  }
}

export function shouldAutoLockForInactivity(
  lastActivityMs: number,
  nowMs: number,
  autoLockMinutes: number
): boolean {
  if (autoLockMinutes <= 0) return false;
  return nowMs - lastActivityMs >= autoLockMinutes * 60 * 1000;
}

