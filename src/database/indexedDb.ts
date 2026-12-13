import { normalizeReminderTimes } from '../modules/medicines/medicineValidation';
import { calculatePregnancyMetrics } from '../modules/pregnancy/pregnancyCalculations';
import {
  CorruptedEncryptedDataError,
  createVaultMetadataWithKey,
  decryptJson,
  EncryptedPayloadEnvelope,
  encryptJson,
  EncryptionVaultMetadata,
  isEncryptedEnvelope,
  validateVaultMetadata,
  verifyPassphraseForVault,
} from '../services/cryptoService';
import {
  AppointmentStatus,
  AppointmentType,
  BloodGroup,
  CheckInEnergyLevel,
  CheckInMood,
  CheckInSleepQuality,
  CheckInSymptom,
  ConsultationNotes,
  DoctorAppointment,
  DoctorQuestion,
  DoseActionStatus,
  HealthRecordItem,
  HealthReminder,
  LanguageCode,
  MedicineDoseLog,
  MedicineFrequency,
  MenstrualSummary,
  PregnancyProfile,
  PregnancySummary,
  PrescribedMedicine,
  SaheliBackupBundle,
  SaheliDatabaseState,
  UserProfile,
  WeeklyCheckIn,
} from '../types';
import { DEMO_SEED_DATA } from './seedData';

export type StorageBackendType = 'IndexedDB' | 'LocalStorage';

export class StorageQuotaError extends Error {
  constructor(message = 'Device storage quota exceeded.') {
    super(message);
    this.name = 'StorageQuotaError';
  }
}

export class StorageUnavailableError extends Error {
  constructor(message = 'IndexedDB storage is unavailable.') {
    super(message);
    this.name = 'StorageUnavailableError';
  }
}

export class StorageWriteError extends Error {
  constructor(message = 'Failed to commit changes to local storage.') {
    super(message);
    this.name = 'StorageWriteError';
  }
}

export class VaultLockedError extends Error {
  constructor(
    message = 'Local storage is encrypted and locked. Unlock with your passphrase first.'
  ) {
    super(message);
    this.name = 'VaultLockedError';
  }
}

export class VaultSessionInvalidatedError extends Error {
  constructor(
    message = 'This vault session was invalidated because its storage was cleared or replaced.'
  ) {
    super(message);
    this.name = 'VaultSessionInvalidatedError';
  }
}

export interface StorageMigrationSummary {
  migratedAppState: boolean;
  migratedCheckIns: number;
  migratedMedicines: number;
  migratedDoseLogs: number;
  migratedAppointments: number;
  migratedQuestions: number;
  conflictsResolved: number;
}

export interface EncryptionMigrationResult {
  metadata: EncryptionVaultMetadata;
  migratedCounts: {
    appState: boolean;
    weeklyCheckIns: number;
    prescribedMedicines: number;
    medicineDoseLogs: number;
    appointments: number;
    doctorQuestions: number;
  };
}

export interface VaultBootstrapInfo {
  storageBackend: StorageBackendType;
  vaultMetadata: EncryptionVaultMetadata | null;
  encryptionEnabled: boolean;
  isMigrationInterrupted: boolean;
  userCleared: boolean;
  lastBackupAt?: string;
}

export interface EncryptedEntityRow {
  id: string;
  createdAt: string;
  updatedAt: string;
  __saheliEncrypted: true;
  encryptedPayload: EncryptedPayloadEnvelope;
}

export interface DoctorAppointmentInput {
  title: string;
  clinicianName: string;
  clinicName: string;
  appointmentDate: string;
  appointmentTime: string;
  location: string;
  appointmentType: AppointmentType;
  contactInfo?: string;
  personalNotes?: string;
}

export interface ConsultationNotesInput {
  summary: string;
  clinicianObservations: string;
  recommendations: string;
  followUpInstructions: string;
  nextAppointmentDate?: string;
}

export class DuplicateAppointmentError extends Error {
  constructor(
    message = 'An active appointment with this title, date, and time already exists.'
  ) {
    super(message);
    this.name = 'DuplicateAppointmentError';
  }
}

export interface PrescribedMedicineInput {
  medicineName: string;
  dosageInstructions: string;
  frequency: MedicineFrequency;
  reminderTimes: string[];
  startDate: string;
  endDate?: string;
  prescribingClinician?: string;
  prescriptionNotes?: string;
}

export interface RecordMedicineDoseInput {
  medicine: PrescribedMedicine;
  scheduledDate: string;
  scheduledTime: string;
  action: DoseActionStatus;
  notes?: string;
}

export class DuplicateMedicineError extends Error {
  constructor(
    message = 'An active medicine entry with the same name, dosage, and start date already exists.'
  ) {
    super(message);
    this.name = 'DuplicateMedicineError';
  }
}

export class DuplicateDoseLogError extends Error {
  constructor(
    message = 'A dose record already exists for this scheduled medicine slot.'
  ) {
    super(message);
    this.name = 'DuplicateDoseLogError';
  }
}

export interface WeeklyCheckInInput {
  pregnancyProfileId: string;
  checkInDate: string;
  pregnancyWeek: number;
  mood: CheckInMood;
  energyLevel: CheckInEnergyLevel;
  sleepQuality: CheckInSleepQuality;
  symptoms: CheckInSymptom[];
  symptomDescription: string;
  notes: string;
}

export class DuplicateCheckInError extends Error {
  constructor(message = 'A weekly check-in already exists for this date.') {
    super(message);
    this.name = 'DuplicateCheckInError';
  }
}

export interface PregnancyProfileInput {
  fullName: string;
  dateOfBirth: string;
  lmpDate: string;
  bloodGroup?: BloodGroup;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  clinicianDueDate?: string;
  additionalNotes?: string;
}

export function createEmptyCleanState(
  language: LanguageCode = 'en'
): SaheliDatabaseState {
  return {
    profile: {
      id: 'local-user',
      displayName: 'Saheli User',
      isDemoProfile: false,
      activeMode: 'pregnancy',
      language,
      lastSyncedAt: 'Stored locally on device',
    },
    pregnancy: {
      id: 'local-preg',
      currentWeek: 0,
      trimester: 1,
      estimatedDueDate: '',
      daysRemaining: 0,
      lastCheckupDate: '',
      nextVisitDate: '',
      dailyWaterGlasses: 0,
      targetWaterGlasses: 8,
      moodNote: '',
      milestoneNote: '',
    },
    pregnancyProfile: null,
    menstrual: {
      id: 'local-mens',
      cycleDay: 0,
      averageCycleLength: 28,
      averagePeriodLength: 5,
      lastPeriodStart: '',
      estimatedNextStart: '',
      currentPhase: 'Follicular',
      recentSymptoms: [],
      flowIntensity: 'None',
    },
    reminders: [],
    records: [],
  };
}

const PRIMARY_PREGNANCY_PROFILE_ID = 'pregnancy-profile-primary';

const DB_NAME = 'saheli_offline_db';
const DB_VERSION = 4;
const STORE_KV = 'app_state';
export const STORE_WEEKLY_CHECK_INS = 'weekly_check_ins';
export const STORE_PRESCRIBED_MEDICINES = 'prescribed_medicines';
export const STORE_MEDICINE_DOSE_LOGS = 'medicine_dose_logs';
export const STORE_APPOINTMENTS = 'doctor_appointments';
export const STORE_DOCTOR_QUESTIONS = 'doctor_questions';

const STATE_KEY = 'saheli_state_v1';
const VAULT_META_KEY = 'saheli_vault_meta_v1';
const MIGRATION_STAGING_KEY = 'saheli_encryption_staging_v1';
const USER_CLEARED_KEY = 'saheli_user_cleared_v1';

const LOCAL_FALLBACK_KEY = 'saheli_offline_fallback_v1';
const LOCAL_VAULT_META_KEY = 'saheli_vault_meta_fallback_v1';
const LOCAL_STAGING_KEY = 'saheli_encryption_staging_fallback_v1';
const LOCAL_CLEARED_KEY = 'saheli_user_cleared_fallback_v1';
const LOCAL_RESTORE_STAGING_KEY = 'saheli_restore_staging_fallback_v1';
export const VAULT_SESSION_EVENT_KEY = 'saheli_offline_vault_session_event_v1';
const LOCAL_CHECK_INS_FALLBACK_KEY = 'saheli_weekly_check_ins_fallback_v1';
const LOCAL_MEDICINES_FALLBACK_KEY = 'saheli_prescribed_medicines_fallback_v1';
const LOCAL_DOSE_LOGS_FALLBACK_KEY = 'saheli_medicine_dose_logs_fallback_v1';
const LOCAL_APPOINTMENTS_FALLBACK_KEY =
  'saheli_doctor_appointments_fallback_v1';
const LOCAL_QUESTIONS_FALLBACK_KEY = 'saheli_doctor_questions_fallback_v1';

const ALL_FALLBACK_KEYS = [
  LOCAL_FALLBACK_KEY,
  LOCAL_VAULT_META_KEY,
  LOCAL_STAGING_KEY,
  LOCAL_CLEARED_KEY,
  LOCAL_RESTORE_STAGING_KEY,
  VAULT_SESSION_EVENT_KEY,
  LOCAL_CHECK_INS_FALLBACK_KEY,
  LOCAL_MEDICINES_FALLBACK_KEY,
  LOCAL_DOSE_LOGS_FALLBACK_KEY,
  LOCAL_APPOINTMENTS_FALLBACK_KEY,
  LOCAL_QUESTIONS_FALLBACK_KEY,
] as const;

const LOCAL_RESTORE_TARGET_KEYS = [
  LOCAL_FALLBACK_KEY,
  LOCAL_CHECK_INS_FALLBACK_KEY,
  LOCAL_MEDICINES_FALLBACK_KEY,
  LOCAL_DOSE_LOGS_FALLBACK_KEY,
  LOCAL_APPOINTMENTS_FALLBACK_KEY,
  LOCAL_QUESTIONS_FALLBACK_KEY,
  LOCAL_CLEARED_KEY,
] as const;

const CTX_APP_STATE = 'store:app_state:v1';
const CTX_CHECK_IN = 'store:weekly_check_ins:v1';
const CTX_MEDICINE = 'store:prescribed_medicines:v1';
const CTX_DOSE_LOG = 'store:medicine_dose_logs:v1';
const CTX_APPOINTMENT = 'store:doctor_appointments:v1';
const CTX_QUESTION = 'store:doctor_questions:v1';

interface StagingMigrationBundle {
  stageVersion: 1;
  metadata: EncryptionVaultMetadata;
  stateEnvelope: EncryptedPayloadEnvelope;
  weeklyCheckIns: EncryptedEntityRow[];
  prescribedMedicines: EncryptedEntityRow[];
  medicineDoseLogs: EncryptedEntityRow[];
  appointments: EncryptedEntityRow[];
  doctorQuestions: EncryptedEntityRow[];
}

/**
 * Explicit active storage coordinator and in-memory cryptographic session key.
 * The CryptoKey is NEVER persisted to IndexedDB or localStorage.
 */
let activeStorageBackend: StorageBackendType = 'IndexedDB';
let backendInitialized = false;
let idbConfirmedForSession = false;
let lastObservedWindowRef: unknown = undefined;
let activeVaultKey: CryptoKey | null = null;
let activeVaultSessionSalt: string | null = null;
let serializedEncryptedWriteQueue: Promise<void> = Promise.resolve();

function syncWindowScope(): void {
  const currentWin = typeof window !== 'undefined' ? window : undefined;
  if (currentWin !== lastObservedWindowRef) {
    lastObservedWindowRef = currentWin;
    activeStorageBackend = 'IndexedDB';
    backendInitialized = false;
    idbConfirmedForSession = false;
    activeVaultKey = null;
    activeVaultSessionSalt = null;
    serializedEncryptedWriteQueue = Promise.resolve();
  }
}

export function getActiveStorageBackend(): StorageBackendType {
  syncWindowScope();
  return activeStorageBackend;
}

export function setActiveVaultSessionKey(key: CryptoKey | null): void {
  syncWindowScope();
  activeVaultKey = key;
}

export function getActiveVaultSessionKey(): CryptoKey | null {
  syncWindowScope();
  return activeVaultKey;
}

export function resetStorageCoordinatorForTesting(): void {
  activeStorageBackend = 'IndexedDB';
  backendInitialized = false;
  idbConfirmedForSession = false;
  activeVaultKey = null;
  activeVaultSessionSalt = null;
  serializedEncryptedWriteQueue = Promise.resolve();
  lastObservedWindowRef = typeof window !== 'undefined' ? window : undefined;
}

function enqueueSerializedOp<T>(fn: () => Promise<T>): Promise<T> {
  const task = serializedEncryptedWriteQueue.then(fn, fn);
  serializedEncryptedWriteQueue = task.then(
    () => undefined,
    () => undefined
  );
  return task;
}

export function isEncryptedEntityRow(row: unknown): row is EncryptedEntityRow {
  if (!row || typeof row !== 'object') return false;
  const candidate = row as Partial<EncryptedEntityRow>;
  return (
    candidate.__saheliEncrypted === true &&
    typeof candidate.id === 'string' &&
    isEncryptedEnvelope(candidate.encryptedPayload)
  );
}

async function encryptEntityRow<
  T extends { id: string; createdAt?: string; updatedAt?: string; recordedAt?: string },
>(key: CryptoKey, entry: T, context: string): Promise<EncryptedEntityRow> {
  const encryptedPayload = await encryptJson(key, entry, context);
  const created = entry.createdAt ?? entry.recordedAt ?? new Date().toISOString();
  return {
    id: entry.id,
    createdAt: created,
    updatedAt: entry.updatedAt ?? entry.recordedAt ?? created,
    __saheliEncrypted: true,
    encryptedPayload,
  };
}

async function decryptEntityList<T>(
  rawRows: unknown[],
  key: CryptoKey | null,
  context: string,
  allowPlaintextFallback: boolean
): Promise<T[]> {
  const out: T[] = [];
  for (const row of rawRows) {
    if (isEncryptedEntityRow(row)) {
      if (!key) {
        throw new VaultLockedError();
      }
      const plain = await decryptJson<T>(key, row.encryptedPayload, context);
      out.push(plain);
    } else if (isEncryptedEnvelope(row)) {
      if (!key) {
        throw new VaultLockedError();
      }
      const plain = await decryptJson<T>(key, row, context);
      out.push(plain);
    } else {
      if (key && !allowPlaintextFallback) {
        throw new CorruptedEncryptedDataError(
          'Plaintext record found in an encrypted store.'
        );
      }
      out.push(row as T);
    }
  }
  return out;
}

function isQuotaError(err: unknown): boolean {
  if (err instanceof StorageQuotaError) return true;
  if (err && typeof err === 'object' && 'name' in err) {
    const name = String((err as { name: unknown }).name);
    return (
      name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED'
    );
  }
  return false;
}

function isUnavailableErrorName(name: string): boolean {
  return (
    name === 'SecurityError' ||
    name === 'InvalidStateError' ||
    name === 'UnknownError'
  );
}

function mapTransactionError(err: unknown, fallbackMessage: string): Error {
  if (
    err instanceof DuplicateCheckInError ||
    err instanceof DuplicateMedicineError ||
    err instanceof DuplicateDoseLogError ||
    err instanceof DuplicateAppointmentError ||
    err instanceof StorageQuotaError ||
    err instanceof StorageUnavailableError ||
    err instanceof StorageWriteError ||
    err instanceof VaultLockedError ||
    err instanceof CorruptedEncryptedDataError
  ) {
    return err;
  }
  if (isQuotaError(err)) {
    return new StorageQuotaError();
  }
  const msg =
    err instanceof Error && err.message ? err.message : fallbackMessage;
  return new StorageWriteError(msg);
}

/**
 * Opens the IndexedDB database and upgrades object stores safely without losing existing data.
 */
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (
      typeof window === 'undefined' ||
      !('indexedDB' in window) ||
      !window.indexedDB
    ) {
      reject(
        new StorageUnavailableError('IndexedDB is unavailable in this environment.')
      );
      return;
    }

    let request: IDBOpenDBRequest;
    try {
      request = window.indexedDB.open(DB_NAME, DB_VERSION);
    } catch (err) {
      reject(
        new StorageUnavailableError(
          err instanceof Error && err.message
            ? err.message
            : 'IndexedDB open threw an error.'
        )
      );
      return;
    }

    let settled = false;

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV);
      }
      if (!db.objectStoreNames.contains(STORE_WEEKLY_CHECK_INS)) {
        const checkInStore = db.createObjectStore(STORE_WEEKLY_CHECK_INS, {
          keyPath: 'id',
        });
        checkInStore.createIndex(
          'by_profile_date',
          ['pregnancyProfileId', 'checkInDate'],
          { unique: true }
        );
        checkInStore.createIndex('by_date', 'checkInDate', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_PRESCRIBED_MEDICINES)) {
        const medStore = db.createObjectStore(STORE_PRESCRIBED_MEDICINES, {
          keyPath: 'id',
        });
        medStore.createIndex('by_status', 'status', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_MEDICINE_DOSE_LOGS)) {
        const doseStore = db.createObjectStore(STORE_MEDICINE_DOSE_LOGS, {
          keyPath: 'id',
        });
        doseStore.createIndex(
          'by_med_slot',
          ['medicineId', 'scheduledDate', 'scheduledTime'],
          { unique: true }
        );
        doseStore.createIndex('by_medicine', 'medicineId', { unique: false });
        doseStore.createIndex('by_recorded_at', 'recordedAt', {
          unique: false,
        });
      }
      if (!db.objectStoreNames.contains(STORE_APPOINTMENTS)) {
        const apptStore = db.createObjectStore(STORE_APPOINTMENTS, {
          keyPath: 'id',
        });
        apptStore.createIndex('by_status', 'status', { unique: false });
        apptStore.createIndex('by_date', 'appointmentDate', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_DOCTOR_QUESTIONS)) {
        const qStore = db.createObjectStore(STORE_DOCTOR_QUESTIONS, {
          keyPath: 'id',
        });
        qStore.createIndex('by_appointment', 'appointmentId', {
          unique: false,
        });
      }
    };

    request.onblocked = () => {
      if (settled) return;
      settled = true;
      reject(
        new StorageWriteError(
          'IndexedDB upgrade was blocked by another open session.'
        )
      );
    };

    request.onsuccess = () => {
      if (settled) {
        try {
          request.result.close();
        } catch {
          // Ignore close
        }
        return;
      }
      settled = true;
      resolve(request.result);
    };

    request.onerror = () => {
      if (settled) return;
      settled = true;
      const err = request.error;
      if (isQuotaError(err)) {
        reject(new StorageQuotaError());
        return;
      }
      const errName = err?.name ?? '';
      if (isUnavailableErrorName(errName) || !idbConfirmedForSession) {
        reject(
          new StorageUnavailableError(
            err?.message || 'Failed to open IndexedDB.'
          )
        );
        return;
      }
      reject(new StorageWriteError(err?.message || 'Failed to open IndexedDB.'));
    };
  });
}

async function runIdbRead<T>(
  storeNames: string | string[],
  executor: (
    tx: IDBTransaction,
    setResult: (val: T) => void,
    abortWithError: (err: unknown) => void
  ) => void
): Promise<T> {
  const db = await openDatabase();
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    let hasResult = false;
    let resultValue: T;

    const closeDb = () => {
      try {
        db.close();
      } catch {
        // Ignore close errors
      }
    };

    const safeResolve = (val: T) => {
      if (settled) return;
      settled = true;
      closeDb();
      resolve(val);
    };

    const safeReject = (err: unknown, fallbackMsg: string) => {
      if (settled) return;
      settled = true;
      closeDb();
      reject(mapTransactionError(err, fallbackMsg));
    };

    let tx: IDBTransaction;
    try {
      tx = db.transaction(storeNames, 'readonly');
    } catch (err) {
      safeReject(err, 'Failed to open IndexedDB read transaction.');
      return;
    }

    tx.oncomplete = () => {
      if (hasResult) {
        safeResolve(resultValue);
      } else {
        safeReject(
          new StorageWriteError('Read transaction completed without a result.'),
          'Read transaction completed without a result.'
        );
      }
    };
    tx.onerror = () => safeReject(tx.error, 'Read transaction failed.');
    tx.onabort = () =>
      safeReject(
        tx.error ?? new StorageWriteError('Read transaction was aborted.'),
        'Read transaction was aborted.'
      );

    try {
      executor(
        tx,
        (val) => {
          resultValue = val;
          hasResult = true;
        },
        (err) => {
          safeReject(err, 'Read request failed.');
          try {
            tx.abort();
          } catch {
            // Transaction may already be finished
          }
        }
      );
    } catch (err) {
      safeReject(err, 'Read transaction setup failed.');
      try {
        tx.abort();
      } catch {
        // Ignore
      }
    }
  });
}

function guardStep(
  abortWithError: (err: unknown) => void,
  fn: () => void
): () => void {
  return () => {
    try {
      fn();
    } catch (err) {
      abortWithError(err);
    }
  };
}

/**
 * Executes an IndexedDB write transaction where the returned Promise resolves
 * STRICTLY inside `tx.oncomplete` and rejects on `tx.onerror` / `tx.onabort`.
 */
async function runIdbWrite<T>(
  storeNames: string | string[],
  executor: (
    tx: IDBTransaction,
    setResult: (val: T) => void,
    abortWithError: (err: unknown) => void
  ) => void
): Promise<T> {
  const db = await openDatabase();
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    let hasResult = false;
    let resultValue: T;

    const closeDb = () => {
      try {
        db.close();
      } catch {
        // Ignore close errors
      }
    };

    const safeResolve = (val: T) => {
      if (settled) return;
      settled = true;
      closeDb();
      resolve(val);
    };

    const safeReject = (err: unknown, fallbackMsg: string) => {
      if (settled) return;
      settled = true;
      closeDb();
      reject(mapTransactionError(err, fallbackMsg));
    };

    let tx: IDBTransaction;
    try {
      tx = db.transaction(storeNames, 'readwrite');
    } catch (err) {
      safeReject(err, 'Failed to open IndexedDB write transaction.');
      return;
    }

    tx.oncomplete = () => {
      if (hasResult) {
        safeResolve(resultValue);
      } else {
        safeResolve(resultValue);
      }
    };
    tx.onerror = () => safeReject(tx.error, 'Write transaction failed.');
    tx.onabort = () =>
      safeReject(
        tx.error ?? new StorageWriteError('Write transaction was aborted.'),
        'Write transaction was aborted.'
      );

    try {
      executor(
        tx,
        (val) => {
          resultValue = val;
          hasResult = true;
        },
        (err) => {
          safeReject(err, 'Write operation failed.');
          try {
            tx.abort();
          } catch {
            // Transaction may already be finished
          }
        }
      );
    } catch (err) {
      safeReject(err, 'Write transaction setup failed.');
      try {
        tx.abort();
      } catch {
        // Ignore
      }
    }
  });
}

function readJsonFromLocalStorage<T>(key: string): T | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJsonToLocalStorage(key: string, value: unknown): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    throw new StorageUnavailableError('LocalStorage fallback is unavailable.');
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    if (isQuotaError(err)) {
      throw new StorageQuotaError();
    }
    throw new StorageWriteError(
      err instanceof Error && err.message
        ? err.message
        : 'Failed to write to localStorage.'
    );
  }
}

function removeLocalStorageKey(key: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore cleanup errors
  }
}

function hasPendingFallbackData(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  return ALL_FALLBACK_KEYS.some(
    (key) => window.localStorage.getItem(key) !== null
  );
}

function clearFallbackStorageKeys(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    for (const key of ALL_FALLBACK_KEYS) {
      window.localStorage.removeItem(key);
      if (window.localStorage.getItem(key) !== null) {
        throw new Error('Fallback key remains after removal.');
      }
    }
  } catch {
    throw new StorageWriteError(
      'Could not verify removal of all local fallback records.'
    );
  }
}

interface LocalStorageRestoreJournal {
  version: 1;
  originals: Record<string, string | null>;
}

function recoverInterruptedLocalStorageRestore(): void {
  if (typeof window === 'undefined') return;

  let storage: Storage | undefined;
  try {
    storage = window.localStorage;
  } catch {
    return;
  }
  if (!storage) return;

  let rawJournal: string | null;
  try {
    rawJournal = storage.getItem(LOCAL_RESTORE_STAGING_KEY);
  } catch {
    throw new StorageWriteError(
      'Could not inspect local backup restore recovery data.'
    );
  }
  if (!rawJournal) return;

  let journal: unknown;
  try {
    journal = JSON.parse(rawJournal);
  } catch {
    throw new StorageWriteError(
      'Local backup restore recovery data is invalid.'
    );
  }

  if (
    !journal ||
    typeof journal !== 'object' ||
    (journal as Partial<LocalStorageRestoreJournal>).version !== 1 ||
    !((journal as Partial<LocalStorageRestoreJournal>).originals) ||
    typeof (journal as Partial<LocalStorageRestoreJournal>).originals !== 'object'
  ) {
    throw new StorageWriteError(
      'Local backup restore recovery data is invalid.'
    );
  }

  const originals = (journal as LocalStorageRestoreJournal).originals;
  const allowedKeys = new Set<string>(LOCAL_RESTORE_TARGET_KEYS);
  const entries = Object.entries(originals);
  if (
    entries.length === 0 ||
    entries.some(
      ([key, value]) =>
        !allowedKeys.has(key) && key !== LOCAL_RESTORE_STAGING_KEY ||
        (value !== null && typeof value !== 'string')
    )
  ) {
    throw new StorageWriteError(
      'Local backup restore recovery data is invalid.'
    );
  }

  try {
    for (const [key, value] of entries) {
      if (value === null) storage.removeItem(key);
      else storage.setItem(key, value);
    }
    storage.removeItem(LOCAL_RESTORE_STAGING_KEY);
    if (storage.getItem(LOCAL_RESTORE_STAGING_KEY) !== null) {
      throw new Error('Recovery journal could not be removed.');
    }
  } catch {
    throw new StorageWriteError(
      'Interrupted local restore could not be rolled back.'
    );
  }
}

function commitLocalStorageRestore(
  values: Partial<Record<(typeof LOCAL_RESTORE_TARGET_KEYS)[number], unknown | null>>
): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    throw new StorageUnavailableError('LocalStorage fallback is unavailable.');
  }

  const storage = window.localStorage;
  const entries = Object.entries(values);
  const allowedKeys = new Set<string>(LOCAL_RESTORE_TARGET_KEYS);
  if (entries.length === 0 || entries.some(([key]) => !allowedKeys.has(key))) {
    throw new StorageWriteError('Local restore contains an invalid storage key.');
  }

  const originals: Record<string, string | null> = {};
  try {
    for (const [key] of entries) {
      originals[key] = storage.getItem(key);
    }
  } catch {
    throw new StorageWriteError('Could not prepare local backup restore.');
  }

  writeJsonToLocalStorage(LOCAL_RESTORE_STAGING_KEY, {
    version: 1,
    originals,
  } satisfies LocalStorageRestoreJournal);

  try {
    for (const [key, value] of entries) {
      if (value === null) storage.removeItem(key);
      else writeJsonToLocalStorage(key, value);
    }
    storage.removeItem(LOCAL_RESTORE_STAGING_KEY);
    if (storage.getItem(LOCAL_RESTORE_STAGING_KEY) !== null) {
      throw new Error('Restore journal could not be removed.');
    }
  } catch (err) {
    try {
      for (const [key, value] of Object.entries(originals)) {
        if (value === null) storage.removeItem(key);
        else storage.setItem(key, value);
      }
      storage.removeItem(LOCAL_RESTORE_STAGING_KEY);
      if (storage.getItem(LOCAL_RESTORE_STAGING_KEY) !== null) {
        throw new Error('Restore journal remains after rollback.');
      }
    } catch {
      throw new StorageWriteError(
        'Restore failed; recovery of the previous data will retry at startup.'
      );
    }
    throw err;
  }
}

async function ensureStorageBackend(): Promise<StorageBackendType> {
  syncWindowScope();
  if (backendInitialized) {
    if (activeStorageBackend === 'LocalStorage') {
      recoverInterruptedLocalStorageRestore();
    }
    return activeStorageBackend;
  }

  try {
    const db = await openDatabase();
    try {
      db.close();
    } catch {
      // Ignore close error
    }
    activeStorageBackend = 'IndexedDB';
    backendInitialized = true;
    idbConfirmedForSession = true;
    return 'IndexedDB';
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      activeStorageBackend = 'LocalStorage';
      backendInitialized = true;
      idbConfirmedForSession = false;
      recoverInterruptedLocalStorageRestore();
      return 'LocalStorage';
    }
    throw err;
  }
}

async function readKvValue(key: string): Promise<unknown | null> {
  const backend = await ensureStorageBackend();
  if (backend === 'LocalStorage') {
    if (key === STATE_KEY) return readJsonFromLocalStorage(LOCAL_FALLBACK_KEY);
    if (key === VAULT_META_KEY)
      return readJsonFromLocalStorage(LOCAL_VAULT_META_KEY);
    if (key === MIGRATION_STAGING_KEY)
      return readJsonFromLocalStorage(LOCAL_STAGING_KEY);
    if (key === USER_CLEARED_KEY)
      return readJsonFromLocalStorage(LOCAL_CLEARED_KEY);
    return null;
  }
  return runIdbRead<unknown | null>(
    STORE_KV,
    (tx, setResult, abortWithError) => {
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => setResult(req.result ?? null);
      req.onerror = () =>
        abortWithError(req.error ?? new Error('Failed to read KV value.'));
    }
  );
}

async function writeKvValue(key: string, val: unknown): Promise<void> {
  const backend = await ensureStorageBackend();
  if (backend === 'LocalStorage') {
    if (key === STATE_KEY) writeJsonToLocalStorage(LOCAL_FALLBACK_KEY, val);
    else if (key === VAULT_META_KEY)
      writeJsonToLocalStorage(LOCAL_VAULT_META_KEY, val);
    else if (key === MIGRATION_STAGING_KEY)
      writeJsonToLocalStorage(LOCAL_STAGING_KEY, val);
    else if (key === USER_CLEARED_KEY)
      writeJsonToLocalStorage(LOCAL_CLEARED_KEY, val);
    return;
  }
  await runIdbWrite<void>(STORE_KV, (tx, setResult, abortWithError) => {
    const req = tx.objectStore(STORE_KV).put(val, key);
    req.onsuccess = () => setResult(undefined);
    req.onerror = () =>
      abortWithError(req.error ?? new Error('Failed to write KV value.'));
  });
}

async function readRawAllFromStore(storeName: string): Promise<unknown[]> {
  const backend = await ensureStorageBackend();
  if (backend === 'LocalStorage') {
    if (storeName === STORE_WEEKLY_CHECK_INS)
      return (
        readJsonFromLocalStorage<unknown[]>(LOCAL_CHECK_INS_FALLBACK_KEY) ?? []
      );
    if (storeName === STORE_PRESCRIBED_MEDICINES)
      return (
        readJsonFromLocalStorage<unknown[]>(LOCAL_MEDICINES_FALLBACK_KEY) ?? []
      );
    if (storeName === STORE_MEDICINE_DOSE_LOGS)
      return (
        readJsonFromLocalStorage<unknown[]>(LOCAL_DOSE_LOGS_FALLBACK_KEY) ?? []
      );
    if (storeName === STORE_APPOINTMENTS)
      return (
        readJsonFromLocalStorage<unknown[]>(LOCAL_APPOINTMENTS_FALLBACK_KEY) ??
        []
      );
    if (storeName === STORE_DOCTOR_QUESTIONS)
      return (
        readJsonFromLocalStorage<unknown[]>(LOCAL_QUESTIONS_FALLBACK_KEY) ?? []
      );
    return [];
  }
  return runIdbRead<unknown[]>(storeName, (tx, setResult, abortWithError) => {
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => setResult((req.result as unknown[]) ?? []);
    req.onerror = () =>
      abortWithError(req.error ?? new Error(`Failed to read ${storeName}.`));
  });
}

/**
 * Reads non-sensitive vault metadata & lock bootstrap flags without touching any encrypted health records.
 */
export async function loadVaultBootstrapInfo(): Promise<VaultBootstrapInfo> {
  const backend = await ensureStorageBackend();
  if (backend === 'IndexedDB') {
    await migrateLocalStorageFallbackToIndexedDb();
  }

  const rawMeta = await readKvValue(VAULT_META_KEY);
  const vaultMetadata = validateVaultMetadata(rawMeta) ? rawMeta : null;
  if (!activeVaultSessionSalt && vaultMetadata?.enabled) {
    activeVaultSessionSalt = vaultMetadata.salt;
  }
  const lastBackupAt =
    rawMeta &&
      typeof rawMeta === 'object' &&
      typeof (rawMeta as { lastBackupAt?: unknown }).lastBackupAt === 'string'
      ? (rawMeta as { lastBackupAt: string }).lastBackupAt
      : vaultMetadata?.lastBackupAt;
  const clearedRaw = await readKvValue(USER_CLEARED_KEY);
  const userCleared = Boolean(
    clearedRaw &&
    typeof clearedRaw === 'object' &&
    (clearedRaw as { cleared?: boolean }).cleared === true
  );

  return {
    storageBackend: backend,
    vaultMetadata,
    encryptionEnabled: Boolean(vaultMetadata?.enabled),
    isMigrationInterrupted: Boolean(
      vaultMetadata?.enabled && vaultMetadata.migrationState === 'in_progress'
    ),
    userCleared,
    lastBackupAt,
  };
}

async function readVaultMetadataInternal(): Promise<EncryptionVaultMetadata | null> {
  const raw = await readKvValue(VAULT_META_KEY);
  return validateVaultMetadata(raw) ? raw : null;
}

async function assertVaultUnlockedIfEnabled(): Promise<EncryptionVaultMetadata | null> {
  const meta = await readVaultMetadataInternal();
  if (
    activeVaultSessionSalt &&
    (!meta?.enabled || meta.salt !== activeVaultSessionSalt)
  ) {
    activeVaultKey = null;
    throw new VaultSessionInvalidatedError();
  }
  if (meta?.enabled && !activeVaultSessionSalt) {
    activeVaultSessionSalt = meta.salt;
  }
  if (meta?.enabled && !activeVaultKey) {
    throw new VaultLockedError();
  }
  return meta;
}

export async function updateVaultAutoLockMinutes(
  minutes: number
): Promise<EncryptionVaultMetadata | null> {
  const meta = await readVaultMetadataInternal();
  if (!meta) return null;
  const updated: EncryptionVaultMetadata = {
    ...meta,
    autoLockMinutes: Math.max(0, Math.floor(minutes)),
    updatedAt: new Date().toISOString(),
  };
  await writeKvValue(VAULT_META_KEY, updated);
  return updated;
}

export async function recordLastBackupTimestamp(
  exportedAtIso: string
): Promise<void> {
  const existingRaw = await readKvValue(VAULT_META_KEY);
  if (validateVaultMetadata(existingRaw)) {
    const next: EncryptionVaultMetadata = {
      ...existingRaw,
      lastBackupAt: exportedAtIso,
      updatedAt: new Date().toISOString(),
    };
    await writeKvValue(VAULT_META_KEY, next);
  } else {
    const partial =
      existingRaw && typeof existingRaw === 'object' ? existingRaw : {};
    await writeKvValue(VAULT_META_KEY, {
      ...partial,
      lastBackupAt: exportedAtIso,
    });
  }
}

function mergeAppStatesPreferringNewer(
  idbState: SaheliDatabaseState | null,
  fallbackState: SaheliDatabaseState
): { merged: SaheliDatabaseState; conflictsResolved: number } {
  if (!idbState) {
    return {
      merged: {
        ...DEMO_SEED_DATA,
        ...fallbackState,
        pregnancyProfile: fallbackState.pregnancyProfile ?? null,
      },
      conflictsResolved: 0,
    };
  }

  let conflictsResolved = 0;

  let pregnancyProfile: PregnancyProfile | null =
    idbState.pregnancyProfile ?? null;
  const fbProf = fallbackState.pregnancyProfile ?? null;
  if (fbProf && !pregnancyProfile) {
    pregnancyProfile = fbProf;
  } else if (fbProf && pregnancyProfile) {
    conflictsResolved += 1;
    if (fbProf.updatedAt.localeCompare(pregnancyProfile.updatedAt) > 0) {
      pregnancyProfile = fbProf;
    }
  }

  const recordMap = new Map<string, HealthRecordItem>();
  for (const rec of idbState.records ?? []) {
    recordMap.set(rec.id, rec);
  }
  for (const rec of fallbackState.records ?? []) {
    if (!recordMap.has(rec.id)) {
      recordMap.set(rec.id, rec);
    }
  }

  const reminderMap = new Map<string, HealthReminder>();
  for (const rem of idbState.reminders ?? []) {
    reminderMap.set(rem.id, rem);
  }
  for (const rem of fallbackState.reminders ?? []) {
    if (!reminderMap.has(rem.id)) {
      reminderMap.set(rem.id, rem);
    }
  }

  const idbProfileUntouched =
    JSON.stringify(idbState.profile) === JSON.stringify(DEMO_SEED_DATA.profile);
  const fbProfileEdited =
    JSON.stringify(fallbackState.profile) !==
    JSON.stringify(DEMO_SEED_DATA.profile);
  const profile =
    idbProfileUntouched && fbProfileEdited
      ? fallbackState.profile
      : idbState.profile;

  const idbMenstrualUntouched =
    JSON.stringify(idbState.menstrual) ===
    JSON.stringify(DEMO_SEED_DATA.menstrual);
  const fbMenstrualEdited =
    JSON.stringify(fallbackState.menstrual) !==
    JSON.stringify(DEMO_SEED_DATA.menstrual);
  const menstrual =
    idbMenstrualUntouched && fbMenstrualEdited
      ? fallbackState.menstrual
      : idbState.menstrual;

  const idbPregUntouched =
    JSON.stringify(idbState.pregnancy) ===
    JSON.stringify(DEMO_SEED_DATA.pregnancy);
  const fbPregEdited =
    JSON.stringify(fallbackState.pregnancy) !==
    JSON.stringify(DEMO_SEED_DATA.pregnancy);
  let pregnancy =
    idbPregUntouched && fbPregEdited
      ? fallbackState.pregnancy
      : idbState.pregnancy;

  if (pregnancyProfile && pregnancyProfile === fbProf) {
    const metrics = calculatePregnancyMetrics(
      pregnancyProfile.lmpDate,
      pregnancyProfile.clinicianDueDate || undefined
    );
    pregnancy = {
      ...pregnancy,
      currentWeek: metrics.completedWeeks,
      trimester: metrics.trimester,
      estimatedDueDate: metrics.activeDueDate,
      daysRemaining: metrics.daysRemaining,
    };
  }

  return {
    merged: {
      profile,
      pregnancy,
      pregnancyProfile,
      menstrual,
      reminders: Array.from(reminderMap.values()),
      records: Array.from(recordMap.values()),
    },
    conflictsResolved,
  };
}

/**
 * Safely merges any records left in localStorage fallback into IndexedDB inside one atomic write transaction.
 * Clears fallback storage strictly after the IndexedDB transaction commits (`tx.oncomplete`).
 */
export async function migrateLocalStorageFallbackToIndexedDb(): Promise<StorageMigrationSummary> {
  recoverInterruptedLocalStorageRestore();

  const emptySummary: StorageMigrationSummary = {
    migratedAppState: false,
    migratedCheckIns: 0,
    migratedMedicines: 0,
    migratedDoseLogs: 0,
    migratedAppointments: 0,
    migratedQuestions: 0,
    conflictsResolved: 0,
  };

  if (!hasPendingFallbackData()) {
    return emptySummary;
  }

  const fbStateRaw = readJsonFromLocalStorage<unknown>(LOCAL_FALLBACK_KEY);
  const fbVaultMeta = readJsonFromLocalStorage<unknown>(LOCAL_VAULT_META_KEY);
  const fbStagingRaw = readJsonFromLocalStorage<unknown>(LOCAL_STAGING_KEY);
  const fbCleared = readJsonFromLocalStorage<unknown>(LOCAL_CLEARED_KEY);
  const fbCheckInsRaw =
    readJsonFromLocalStorage<unknown[]>(LOCAL_CHECK_INS_FALLBACK_KEY) ?? [];
  const fbMedicinesRaw =
    readJsonFromLocalStorage<unknown[]>(LOCAL_MEDICINES_FALLBACK_KEY) ?? [];
  const fbDoseLogsRaw =
    readJsonFromLocalStorage<unknown[]>(LOCAL_DOSE_LOGS_FALLBACK_KEY) ?? [];
  const fbAppointmentsRaw =
    readJsonFromLocalStorage<unknown[]>(LOCAL_APPOINTMENTS_FALLBACK_KEY) ?? [];
  const fbQuestionsRaw =
    readJsonFromLocalStorage<unknown[]>(LOCAL_QUESTIONS_FALLBACK_KEY) ?? [];

  const summary = await runIdbWrite<StorageMigrationSummary>(
    [
      STORE_KV,
      STORE_WEEKLY_CHECK_INS,
      STORE_PRESCRIBED_MEDICINES,
      STORE_MEDICINE_DOSE_LOGS,
      STORE_APPOINTMENTS,
      STORE_DOCTOR_QUESTIONS,
    ],
    (tx, setResult, abortWithError) => {
      const kvStore = tx.objectStore(STORE_KV);
      const ciStore = tx.objectStore(STORE_WEEKLY_CHECK_INS);
      const medStore = tx.objectStore(STORE_PRESCRIBED_MEDICINES);
      const doseStore = tx.objectStore(STORE_MEDICINE_DOSE_LOGS);
      const apptStore = tx.objectStore(STORE_APPOINTMENTS);
      const qStore = tx.objectStore(STORE_DOCTOR_QUESTIONS);

      const kvReq = kvStore.get(STATE_KEY);
      const metaReq = kvStore.get(VAULT_META_KEY);
      const stagingReq = kvStore.get(MIGRATION_STAGING_KEY);
      const ciReq = ciStore.getAll();
      const medReq = medStore.getAll();
      const doseReq = doseStore.getAll();
      const apptReq = apptStore.getAll();
      const qReq = qStore.getAll();

      let idbStateRaw: unknown = null;
      let idbVaultMeta: unknown = null;
      let idbStagingRaw: unknown = null;
      let idbCheckInsRaw: unknown[] = [];
      let idbMedicinesRaw: unknown[] = [];
      let idbDoseLogsRaw: unknown[] = [];
      let idbAppointmentsRaw: unknown[] = [];
      let idbQuestionsRaw: unknown[] = [];
      let remainingReads = 8;

      const onReadError = (req: IDBRequest) => () => {
        abortWithError(
          req.error ?? new StorageWriteError('Migration read failed.')
        );
      };

      const maybeApplyMerge = () => {
        remainingReads -= 1;
        if (remainingReads > 0) return;

        const nextSummary: StorageMigrationSummary = { ...emptySummary };

        const fallbackMeta = validateVaultMetadata(fbVaultMeta)
          ? fbVaultMeta
          : null;
        const indexedDbMeta = validateVaultMetadata(idbVaultMeta)
          ? idbVaultMeta
          : null;
        const sameVault = Boolean(
          fallbackMeta &&
          indexedDbMeta &&
          fallbackMeta.enabled &&
          indexedDbMeta.enabled &&
          fallbackMeta.iterations === indexedDbMeta.iterations &&
          fallbackMeta.salt === indexedDbMeta.salt &&
          fallbackMeta.keyCheckEnvelope.iv ===
          indexedDbMeta.keyCheckEnvelope.iv &&
          fallbackMeta.keyCheckEnvelope.ciphertext ===
          indexedDbMeta.keyCheckEnvelope.ciphertext
        );
        const fallbackRows = [
          fbCheckInsRaw,
          fbMedicinesRaw,
          fbDoseLogsRaw,
          fbAppointmentsRaw,
          fbQuestionsRaw,
        ];
        const indexedDbRows = [
          idbCheckInsRaw,
          idbMedicinesRaw,
          idbDoseLogsRaw,
          idbAppointmentsRaw,
          idbQuestionsRaw,
        ];
        const containsPlaintext = (value: unknown) =>
          value !== null &&
          value !== undefined &&
          !isEncryptedEnvelope(value) &&
          !isEncryptedEntityRow(value);
        const fallbackHasPlaintext =
          containsPlaintext(fbStateRaw) ||
          fallbackRows.some((rows) => rows.some(containsPlaintext));
        const indexedDbHasPlaintext =
          containsPlaintext(idbStateRaw) ||
          indexedDbRows.some((rows) => rows.some(containsPlaintext));
        const fallbackHasEncryptedData =
          isEncryptedEnvelope(fbStateRaw) ||
          fallbackRows.some((rows) =>
            rows.some(
              (row) => isEncryptedEnvelope(row) || isEncryptedEntityRow(row)
            )
          );
        const indexedDbHasEncryptedData =
          isEncryptedEnvelope(idbStateRaw) ||
          indexedDbRows.some((rows) =>
            rows.some(
              (row) => isEncryptedEnvelope(row) || isEncryptedEntityRow(row)
            )
          );
        const fallbackHasData = Boolean(fbStateRaw) ||
          fallbackRows.some((rows) => rows.length > 0);
        const indexedDbHasData = Boolean(idbStateRaw) ||
          indexedDbRows.some((rows) => rows.length > 0);
        const conflictingProtection =
          (fallbackHasEncryptedData && indexedDbHasPlaintext) ||
          (indexedDbHasEncryptedData && fallbackHasPlaintext) ||
          (fallbackMeta?.enabled && indexedDbHasData && !sameVault) ||
          (indexedDbMeta?.enabled && fallbackHasData && !sameVault) ||
          (fallbackHasEncryptedData && indexedDbHasData && !sameVault) ||
          (indexedDbHasEncryptedData && fallbackHasData && !sameVault) ||
          (fallbackMeta?.enabled &&
            fallbackMeta.migrationState === 'completed' &&
            fallbackHasPlaintext) ||
          (indexedDbMeta?.enabled &&
            indexedDbMeta.migrationState === 'completed' &&
            indexedDbHasPlaintext);

        if (conflictingProtection) {
          abortWithError(
            new StorageWriteError(
              'Encrypted and plaintext data from separate storage backends cannot be merged safely. Both copies were preserved.'
            )
          );
          return;
        }

        if (
          isEncryptedEnvelope(fbStateRaw) &&
          isEncryptedEnvelope(idbStateRaw) &&
          JSON.stringify(fbStateRaw) !== JSON.stringify(idbStateRaw)
        ) {
          abortWithError(
            new StorageWriteError(
              'Different encrypted app states cannot be merged without unlocking both vaults. Both copies were preserved.'
            )
          );
          return;
        }

        if (fbVaultMeta && !idbVaultMeta) {
          kvStore.put(fbVaultMeta, VAULT_META_KEY);
        }
        if (fbStagingRaw && !idbStagingRaw) {
          kvStore.put(fbStagingRaw, MIGRATION_STAGING_KEY);
        }
        if (fbCleared) {
          kvStore.put(fbCleared, USER_CLEARED_KEY);
        }

        // 1. App state
        if (fbStateRaw) {
          if (isEncryptedEnvelope(fbStateRaw) && !idbStateRaw) {
            kvStore.put(fbStateRaw, STATE_KEY);
            nextSummary.migratedAppState = true;
          } else if (
            !isEncryptedEnvelope(fbStateRaw) &&
            !isEncryptedEnvelope(idbStateRaw)
          ) {
            const { merged, conflictsResolved } =
              mergeAppStatesPreferringNewer(
                idbStateRaw as SaheliDatabaseState | null,
                fbStateRaw as SaheliDatabaseState
              );
            kvStore.put(merged, STATE_KEY);
            nextSummary.migratedAppState = true;
            nextSummary.conflictsResolved += conflictsResolved;
          }
        }

        // Merge encrypted or plaintext entities by ID when encrypted, or by ID + unique index when plaintext
        const mergeRowsByIdIfEncrypted = (
          store: IDBObjectStore,
          idbRows: unknown[],
          fbRows: unknown[],
          counterKey: keyof Omit<
            StorageMigrationSummary,
            'migratedAppState' | 'conflictsResolved'
          >
        ) => {
          const byId = new Map<string, EncryptedEntityRow>();
          for (const r of idbRows) {
            if (isEncryptedEntityRow(r)) byId.set(r.id, r);
          }
          for (const fb of fbRows) {
            if (!isEncryptedEntityRow(fb)) continue;
            const conflict = byId.get(fb.id);
            if (conflict) {
              nextSummary.conflictsResolved += 1;
              if (fb.updatedAt.localeCompare(conflict.updatedAt) > 0) {
                store.put(fb);
                byId.set(fb.id, fb);
              }
            } else {
              store.put(fb);
              byId.set(fb.id, fb);
              nextSummary[counterKey] += 1;
            }
          }
        };

        const hasEncryptedRows =
          fbCheckInsRaw.some(isEncryptedEntityRow) ||
          idbCheckInsRaw.some(isEncryptedEntityRow) ||
          fbMedicinesRaw.some(isEncryptedEntityRow) ||
          idbMedicinesRaw.some(isEncryptedEntityRow);

        if (hasEncryptedRows) {
          mergeRowsByIdIfEncrypted(
            ciStore,
            idbCheckInsRaw,
            fbCheckInsRaw,
            'migratedCheckIns'
          );
          mergeRowsByIdIfEncrypted(
            medStore,
            idbMedicinesRaw,
            fbMedicinesRaw,
            'migratedMedicines'
          );
          mergeRowsByIdIfEncrypted(
            doseStore,
            idbDoseLogsRaw,
            fbDoseLogsRaw,
            'migratedDoseLogs'
          );
          mergeRowsByIdIfEncrypted(
            apptStore,
            idbAppointmentsRaw,
            fbAppointmentsRaw,
            'migratedAppointments'
          );
          mergeRowsByIdIfEncrypted(
            qStore,
            idbQuestionsRaw,
            fbQuestionsRaw,
            'migratedQuestions'
          );
          setResult(nextSummary);
          return;
        }

        // Plaintext path (Phase 3.2 full conflict & foreign-key merge)
        const idbCheckIns = idbCheckInsRaw as WeeklyCheckIn[];
        const fbCheckIns = fbCheckInsRaw as WeeklyCheckIn[];
        const idbMedicines = idbMedicinesRaw as PrescribedMedicine[];
        const fbMedicines = fbMedicinesRaw as PrescribedMedicine[];
        const idbDoseLogs = idbDoseLogsRaw as MedicineDoseLog[];
        const fbDoseLogs = fbDoseLogsRaw as MedicineDoseLog[];
        const idbAppointments = idbAppointmentsRaw as DoctorAppointment[];
        const fbAppointments = fbAppointmentsRaw as DoctorAppointment[];
        const idbQuestions = idbQuestionsRaw as DoctorQuestion[];
        const fbQuestions = fbQuestionsRaw as DoctorQuestion[];

        const ciById = new Map(idbCheckIns.map((c) => [c.id, c]));
        const ciByProfileDate = new Map(
          idbCheckIns.map((c) => [
            `${c.pregnancyProfileId}__${c.checkInDate}`,
            c,
          ])
        );
        for (const fb of fbCheckIns) {
          const key = `${fb.pregnancyProfileId}__${fb.checkInDate}`;
          const conflict = ciById.get(fb.id) ?? ciByProfileDate.get(key);
          if (conflict) {
            nextSummary.conflictsResolved += 1;
            if (fb.updatedAt.localeCompare(conflict.updatedAt) > 0) {
              const merged = { ...fb, id: conflict.id };
              ciStore.put(merged);
              ciById.set(merged.id, merged);
              ciByProfileDate.set(key, merged);
            }
          } else {
            ciStore.put(fb);
            ciById.set(fb.id, fb);
            ciByProfileDate.set(key, fb);
            nextSummary.migratedCheckIns += 1;
          }
        }

        const medById = new Map(idbMedicines.map((m) => [m.id, m]));
        const activeMedKey = (m: PrescribedMedicine) =>
          `${m.medicineName.trim().toLowerCase()}__${m.dosageInstructions.trim().toLowerCase()}__${m.startDate}`;
        const activeMedMap = new Map(
          idbMedicines
            .filter((m) => m.status === 'active')
            .map((m) => [activeMedKey(m), m])
        );
        const medIdMap = new Map<string, string>();
        for (const fb of fbMedicines) {
          const conflict =
            medById.get(fb.id) ??
            (fb.status === 'active'
              ? activeMedMap.get(activeMedKey(fb))
              : undefined);
          if (conflict) {
            nextSummary.conflictsResolved += 1;
            medIdMap.set(fb.id, conflict.id);
            if (fb.updatedAt.localeCompare(conflict.updatedAt) > 0) {
              const merged = { ...fb, id: conflict.id };
              medStore.put(merged);
              medById.set(merged.id, merged);
            }
          } else {
            medStore.put(fb);
            medById.set(fb.id, fb);
            medIdMap.set(fb.id, fb.id);
            if (fb.status === 'active') {
              activeMedMap.set(activeMedKey(fb), fb);
            }
            nextSummary.migratedMedicines += 1;
          }
        }

        const doseById = new Map(idbDoseLogs.map((d) => [d.id, d]));
        const doseSlotKey = (d: MedicineDoseLog) =>
          `${d.medicineId}__${d.scheduledDate}__${d.scheduledTime}`;
        const doseBySlot = new Map(idbDoseLogs.map((d) => [doseSlotKey(d), d]));
        for (const fb of fbDoseLogs) {
          const mappedMedId = medIdMap.get(fb.medicineId) ?? fb.medicineId;
          const normalizedFb: MedicineDoseLog = {
            ...fb,
            medicineId: mappedMedId,
          };
          const slot = doseSlotKey(normalizedFb);
          const conflict =
            doseById.get(normalizedFb.id) ?? doseBySlot.get(slot);
          if (conflict) {
            nextSummary.conflictsResolved += 1;
            if (normalizedFb.recordedAt.localeCompare(conflict.recordedAt) > 0) {
              const merged = { ...normalizedFb, id: conflict.id };
              doseStore.put(merged);
              doseById.set(merged.id, merged);
              doseBySlot.set(slot, merged);
            }
          } else {
            doseStore.put(normalizedFb);
            doseById.set(normalizedFb.id, normalizedFb);
            doseBySlot.set(slot, normalizedFb);
            nextSummary.migratedDoseLogs += 1;
          }
        }

        const apptById = new Map(idbAppointments.map((a) => [a.id, a]));
        const activeApptKey = (a: DoctorAppointment) =>
          `${a.title.trim().toLowerCase()}__${a.appointmentDate}__${a.appointmentTime}`;
        const activeApptMap = new Map(
          idbAppointments
            .filter((a) => a.status !== 'cancelled')
            .map((a) => [activeApptKey(a), a])
        );
        const apptIdMap = new Map<string, string>();
        for (const fb of fbAppointments) {
          const conflict =
            apptById.get(fb.id) ??
            (fb.status !== 'cancelled'
              ? activeApptMap.get(activeApptKey(fb))
              : undefined);
          if (conflict) {
            nextSummary.conflictsResolved += 1;
            apptIdMap.set(fb.id, conflict.id);
            if (fb.updatedAt.localeCompare(conflict.updatedAt) > 0) {
              const merged: DoctorAppointment = {
                ...fb,
                id: conflict.id,
                consultationNotes:
                  fb.consultationNotes ?? conflict.consultationNotes ?? null,
              };
              apptStore.put(merged);
              apptById.set(merged.id, merged);
            }
          } else {
            apptStore.put(fb);
            apptById.set(fb.id, fb);
            apptIdMap.set(fb.id, fb.id);
            if (fb.status !== 'cancelled') {
              activeApptMap.set(activeApptKey(fb), fb);
            }
            nextSummary.migratedAppointments += 1;
          }
        }

        const qById = new Map(idbQuestions.map((q) => [q.id, q]));
        for (const fb of fbQuestions) {
          const normalizedQ: DoctorQuestion = {
            ...fb,
            appointmentId: apptIdMap.get(fb.appointmentId) ?? fb.appointmentId,
          };
          const conflict = qById.get(normalizedQ.id);
          if (conflict) {
            nextSummary.conflictsResolved += 1;
            if (normalizedQ.updatedAt.localeCompare(conflict.updatedAt) > 0) {
              qStore.put(normalizedQ);
              qById.set(normalizedQ.id, normalizedQ);
            }
          } else {
            qStore.put(normalizedQ);
            qById.set(normalizedQ.id, normalizedQ);
            nextSummary.migratedQuestions += 1;
          }
        }

        setResult(nextSummary);
      };

      kvReq.onerror = onReadError(kvReq);
      kvReq.onsuccess = () => {
        idbStateRaw = kvReq.result ?? null;
        maybeApplyMerge();
      };

      metaReq.onerror = onReadError(metaReq);
      metaReq.onsuccess = () => {
        idbVaultMeta = metaReq.result ?? null;
        maybeApplyMerge();
      };

      stagingReq.onerror = onReadError(stagingReq);
      stagingReq.onsuccess = () => {
        idbStagingRaw = stagingReq.result ?? null;
        maybeApplyMerge();
      };

      ciReq.onerror = onReadError(ciReq);
      ciReq.onsuccess = () => {
        idbCheckInsRaw = (ciReq.result as unknown[] | undefined) ?? [];
        maybeApplyMerge();
      };

      medReq.onerror = onReadError(medReq);
      medReq.onsuccess = () => {
        idbMedicinesRaw = (medReq.result as unknown[] | undefined) ?? [];
        maybeApplyMerge();
      };

      doseReq.onerror = onReadError(doseReq);
      doseReq.onsuccess = () => {
        idbDoseLogsRaw = (doseReq.result as unknown[] | undefined) ?? [];
        maybeApplyMerge();
      };

      apptReq.onerror = onReadError(apptReq);
      apptReq.onsuccess = () => {
        idbAppointmentsRaw = (apptReq.result as unknown[] | undefined) ?? [];
        maybeApplyMerge();
      };

      qReq.onerror = onReadError(qReq);
      qReq.onsuccess = () => {
        idbQuestionsRaw = (qReq.result as unknown[] | undefined) ?? [];
        maybeApplyMerge();
      };
    }
  );

  clearFallbackStorageKeys();
  return summary;
}

async function readStateRaw(): Promise<unknown | null> {
  return readKvValue(STATE_KEY);
}

async function writeStateEncoded(state: SaheliDatabaseState): Promise<void> {
  const meta = await assertVaultUnlockedIfEnabled();
  const payloadToWrite: unknown =
    meta?.enabled && activeVaultKey
      ? await encryptJson(activeVaultKey, state, CTX_APP_STATE)
      : state;

  const backend = await ensureStorageBackend();
  if (backend === 'LocalStorage') {
    writeJsonToLocalStorage(LOCAL_FALLBACK_KEY, payloadToWrite);
    removeLocalStorageKey(LOCAL_CLEARED_KEY);
    if (meta?.enabled && meta.preferredLanguage !== state.profile.language) {
      writeJsonToLocalStorage(LOCAL_VAULT_META_KEY, {
        ...meta,
        preferredLanguage: state.profile.language,
      });
    }
    return;
  }

  await runIdbWrite<void>(STORE_KV, (tx, setResult, abortWithError) => {
    const store = tx.objectStore(STORE_KV);
    const req = store.put(payloadToWrite, STATE_KEY);
    store.delete(USER_CLEARED_KEY);
    if (meta?.enabled && meta.preferredLanguage !== state.profile.language) {
      store.put(
        { ...meta, preferredLanguage: state.profile.language },
        VAULT_META_KEY
      );
    }
    req.onsuccess = () => setResult(undefined);
    req.onerror = () =>
      abortWithError(req.error ?? new Error('Failed to write to IndexedDB.'));
  });
}

/**
 * Loads the persisted local state from the active backend.
 * Throws VaultLockedError when encryption is enabled and locked.
 */
export async function loadSaheliState(): Promise<{
  state: SaheliDatabaseState;
  storageBackend: StorageBackendType;
}> {
  const backend = await ensureStorageBackend();
  if (backend === 'IndexedDB') {
    await migrateLocalStorageFallbackToIndexedDb();
  }

  const meta = await assertVaultUnlockedIfEnabled();
  const clearedRaw = await readKvValue(USER_CLEARED_KEY);
  const wasCleared = Boolean(
    clearedRaw &&
    typeof clearedRaw === 'object' &&
    (clearedRaw as { cleared?: boolean }).cleared === true
  );

  const existingRaw = await readStateRaw();

  if (existingRaw) {
    let resolvedState: SaheliDatabaseState;
    if (isEncryptedEnvelope(existingRaw)) {
      if (!activeVaultKey) {
        throw new VaultLockedError();
      }
      resolvedState = await decryptJson<SaheliDatabaseState>(
        activeVaultKey,
        existingRaw,
        CTX_APP_STATE
      );
    } else {
      if (meta?.enabled && meta.migrationState !== 'in_progress') {
        throw new CorruptedEncryptedDataError(
          'Plaintext state found in an encrypted vault.'
        );
      }
      resolvedState = existingRaw as SaheliDatabaseState;
    }

    const base = wasCleared ? createEmptyCleanState() : DEMO_SEED_DATA;
    return {
      state: {
        ...base,
        ...resolvedState,
        pregnancyProfile: resolvedState.pregnancyProfile ?? null,
      },
      storageBackend: backend,
    };
  }

  if (wasCleared) {
    const lang = meta?.preferredLanguage ?? 'en';
    return {
      state: createEmptyCleanState(lang),
      storageBackend: backend,
    };
  }

  await writeStateEncoded(DEMO_SEED_DATA);
  return { state: DEMO_SEED_DATA, storageBackend: backend };
}

export async function saveSaheliState(
  state: SaheliDatabaseState
): Promise<void> {
  await writeStateEncoded(state);
}

/**
 * Unlocks an encrypted vault with the user's passphrase, stores the non-extractable key
 * strictly in memory, automatically finishes any interrupted staged encryption migration,
 * and returns the vault metadata.
 */
export async function unlockVaultWithPassphrase(
  passphrase: string
): Promise<EncryptionVaultMetadata> {
  const meta = await readVaultMetadataInternal();
  if (!meta || !meta.enabled) {
    throw new CorruptedEncryptedDataError('Vault encryption is not enabled.');
  }
  const key = await verifyPassphraseForVault(passphrase, meta);
  activeVaultKey = key;
  activeVaultSessionSalt = meta.salt;

  if (meta.migrationState === 'in_progress') {
    const resumed = await resumeInterruptedEncryptionMigration(key, meta);
    return resumed.metadata;
  }

  return meta;
}

/**
 * Clears the in-memory session CryptoKey cleanly.
 */
export function lockVaultSession(): void {
  activeVaultKey = null;
}

/**
 * Stage 1-4 recoverable encryption migration.
 * Preserves all plaintext source records until encrypted copies are created,
 * verified by decryption round-trip, staged, and committed atomically.
 */
export async function runStagedEncryptionMigration(params: {
  key: CryptoKey;
  metadata: EncryptionVaultMetadata;
  interruptAfterStagingForTesting?: boolean;
}): Promise<EncryptionMigrationResult> {
  const { key, metadata } = params;
  const backend = await ensureStorageBackend();

  // Stage 1: Persist metadata with migrationState = 'in_progress' BEFORE touching plaintext records
  const inProgressMeta: EncryptionVaultMetadata = {
    ...metadata,
    enabled: true,
    migrationState: 'in_progress',
    updatedAt: new Date().toISOString(),
  };
  await writeKvValue(VAULT_META_KEY, inProgressMeta);
  activeVaultKey = key;
  activeVaultSessionSalt = inProgressMeta.salt;

  // Stage 2: Read existing records across all 6 stores (supporting mixed plaintext + encrypted on recovery)
  const existingStaging = (await readKvValue(
    MIGRATION_STAGING_KEY
  )) as StagingMigrationBundle | null;

  const rawState = await readStateRaw();
  let plainState: SaheliDatabaseState;
  if (rawState && isEncryptedEnvelope(rawState)) {
    plainState = await decryptJson<SaheliDatabaseState>(
      key,
      rawState,
      CTX_APP_STATE
    );
  } else if (rawState && typeof rawState === 'object') {
    plainState = rawState as SaheliDatabaseState;
  } else if (existingStaging?.stateEnvelope) {
    plainState = await decryptJson<SaheliDatabaseState>(
      key,
      existingStaging.stateEnvelope,
      CTX_APP_STATE
    );
  } else {
    plainState = DEMO_SEED_DATA;
  }

  const readStorePlain = async <T extends { id: string }>(
    storeName: string,
    context: string,
    stagedRows?: EncryptedEntityRow[]
  ): Promise<T[]> => {
    const rawList = await readRawAllFromStore(storeName);
    const decrypted = await decryptEntityList<T>(rawList, key, context, true);
    if (decrypted.length > 0 || !stagedRows || stagedRows.length === 0) {
      return decrypted;
    }
    return decryptEntityList<T>(stagedRows, key, context, false);
  };

  const plainCheckIns = await readStorePlain<WeeklyCheckIn>(
    STORE_WEEKLY_CHECK_INS,
    CTX_CHECK_IN,
    existingStaging?.weeklyCheckIns
  );
  const plainMedicines = await readStorePlain<PrescribedMedicine>(
    STORE_PRESCRIBED_MEDICINES,
    CTX_MEDICINE,
    existingStaging?.prescribedMedicines
  );
  const plainDoseLogs = await readStorePlain<MedicineDoseLog>(
    STORE_MEDICINE_DOSE_LOGS,
    CTX_DOSE_LOG,
    existingStaging?.medicineDoseLogs
  );
  const plainAppointments = await readStorePlain<DoctorAppointment>(
    STORE_APPOINTMENTS,
    CTX_APPOINTMENT,
    existingStaging?.appointments
  );
  const plainQuestions = await readStorePlain<DoctorQuestion>(
    STORE_DOCTOR_QUESTIONS,
    CTX_QUESTION,
    existingStaging?.doctorQuestions
  );

  // Stage 3: Encrypt everything in memory and verify round-trip decryption BEFORE modifying source stores
  const stateEnvelope = await encryptJson(key, plainState, CTX_APP_STATE);
  const encCheckIns = await Promise.all(
    plainCheckIns.map((r) => encryptEntityRow(key, r, CTX_CHECK_IN))
  );
  const encMedicines = await Promise.all(
    plainMedicines.map((r) => encryptEntityRow(key, r, CTX_MEDICINE))
  );
  const encDoseLogs = await Promise.all(
    plainDoseLogs.map((r) => encryptEntityRow(key, r, CTX_DOSE_LOG))
  );
  const encAppointments = await Promise.all(
    plainAppointments.map((r) => encryptEntityRow(key, r, CTX_APPOINTMENT))
  );
  const encQuestions = await Promise.all(
    plainQuestions.map((r) => encryptEntityRow(key, r, CTX_QUESTION))
  );

  // Explicit verification round-trip before overwriting plaintext sources
  await decryptJson<SaheliDatabaseState>(key, stateEnvelope, CTX_APP_STATE);
  await decryptEntityList<WeeklyCheckIn>(encCheckIns, key, CTX_CHECK_IN, false);
  await decryptEntityList<PrescribedMedicine>(
    encMedicines,
    key,
    CTX_MEDICINE,
    false
  );
  await decryptEntityList<MedicineDoseLog>(
    encDoseLogs,
    key,
    CTX_DOSE_LOG,
    false
  );
  await decryptEntityList<DoctorAppointment>(
    encAppointments,
    key,
    CTX_APPOINTMENT,
    false
  );
  await decryptEntityList<DoctorQuestion>(
    encQuestions,
    key,
    CTX_QUESTION,
    false
  );

  const stagingBundle: StagingMigrationBundle = {
    stageVersion: 1,
    metadata: inProgressMeta,
    stateEnvelope,
    weeklyCheckIns: encCheckIns,
    prescribedMedicines: encMedicines,
    medicineDoseLogs: encDoseLogs,
    appointments: encAppointments,
    doctorQuestions: encQuestions,
  };

  await writeKvValue(MIGRATION_STAGING_KEY, stagingBundle);

  if (params.interruptAfterStagingForTesting) {
    throw new StorageWriteError(
      'Simulated interruption after encrypted staging.'
    );
  }

  // Stage 4: Atomically commit encrypted records, set migrationState = 'completed', and clear staging
  const completedMeta: EncryptionVaultMetadata = {
    ...inProgressMeta,
    preferredLanguage: plainState.profile.language,
    migrationState: 'completed',
    updatedAt: new Date().toISOString(),
  };

  if (backend === 'LocalStorage') {
    writeJsonToLocalStorage(LOCAL_FALLBACK_KEY, stateEnvelope);
    writeJsonToLocalStorage(LOCAL_CHECK_INS_FALLBACK_KEY, encCheckIns);
    writeJsonToLocalStorage(LOCAL_MEDICINES_FALLBACK_KEY, encMedicines);
    writeJsonToLocalStorage(LOCAL_DOSE_LOGS_FALLBACK_KEY, encDoseLogs);
    writeJsonToLocalStorage(LOCAL_APPOINTMENTS_FALLBACK_KEY, encAppointments);
    writeJsonToLocalStorage(LOCAL_QUESTIONS_FALLBACK_KEY, encQuestions);
    writeJsonToLocalStorage(LOCAL_VAULT_META_KEY, completedMeta);
    removeLocalStorageKey(LOCAL_STAGING_KEY);
  } else {
    await runIdbWrite<void>(
      [
        STORE_KV,
        STORE_WEEKLY_CHECK_INS,
        STORE_PRESCRIBED_MEDICINES,
        STORE_MEDICINE_DOSE_LOGS,
        STORE_APPOINTMENTS,
        STORE_DOCTOR_QUESTIONS,
      ],
      (tx, setResult) => {
        const kvStore = tx.objectStore(STORE_KV);
        const ciStore = tx.objectStore(STORE_WEEKLY_CHECK_INS);
        const medStore = tx.objectStore(STORE_PRESCRIBED_MEDICINES);
        const doseStore = tx.objectStore(STORE_MEDICINE_DOSE_LOGS);
        const apptStore = tx.objectStore(STORE_APPOINTMENTS);
        const qStore = tx.objectStore(STORE_DOCTOR_QUESTIONS);

        kvStore.put(stateEnvelope, STATE_KEY);
        for (const r of encCheckIns) ciStore.put(r);
        for (const r of encMedicines) medStore.put(r);
        for (const r of encDoseLogs) doseStore.put(r);
        for (const r of encAppointments) apptStore.put(r);
        for (const r of encQuestions) qStore.put(r);

        kvStore.put(completedMeta, VAULT_META_KEY);
        kvStore.delete(MIGRATION_STAGING_KEY);
        setResult(undefined);
      }
    );
  }

  return {
    metadata: completedMeta,
    migratedCounts: {
      appState: true,
      weeklyCheckIns: encCheckIns.length,
      prescribedMedicines: encMedicines.length,
      medicineDoseLogs: encDoseLogs.length,
      appointments: encAppointments.length,
      doctorQuestions: encQuestions.length,
    },
  };
}

export async function enableEncryptionWithMigration(params: {
  passphrase: string;
  autoLockMinutes: number;
  preferredLanguage?: LanguageCode;
  iterations?: number;
  interruptAfterStagingForTesting?: boolean;
}): Promise<EncryptionMigrationResult> {
  const { metadata, key } = await createVaultMetadataWithKey({
    passphrase: params.passphrase,
    autoLockMinutes: params.autoLockMinutes,
    preferredLanguage: params.preferredLanguage,
    iterations: params.iterations,
    migrationState: 'in_progress',
  });

  return runStagedEncryptionMigration({
    key,
    metadata,
    interruptAfterStagingForTesting: params.interruptAfterStagingForTesting,
  });
}

export async function resumeInterruptedEncryptionMigration(
  key: CryptoKey,
  metadata: EncryptionVaultMetadata
): Promise<EncryptionMigrationResult> {
  return runStagedEncryptionMigration({ key, metadata });
}

/**
 * Builds a decrypted full backup bundle of all 6 stores without modifying stored records.
 */
export async function buildFullBackupBundle(): Promise<SaheliBackupBundle> {
  const [
    { state },
    weeklyCheckIns,
    prescribedMedicines,
    medicineDoseLogs,
    appointments,
    doctorQuestions,
  ] = await Promise.all([
    loadSaheliState(),
    loadWeeklyCheckIns(),
    loadPrescribedMedicines(),
    loadMedicineDoseLogs(),
    loadDoctorAppointments(),
    loadDoctorQuestions(),
  ]);

  const exportedAtIso = new Date().toISOString();
  return {
    format: 'saheli-encrypted-backup',
    backupVersion: 1,
    exportedAtIso,
    recordCounts: {
      hasPregnancyProfile: Boolean(state.pregnancyProfile),
      weeklyCheckIns: weeklyCheckIns.length,
      prescribedMedicines: prescribedMedicines.length,
      medicineDoseLogs: medicineDoseLogs.length,
      appointments: appointments.length,
      doctorQuestions: doctorQuestions.length,
      healthRecords: state.records.length,
    },
    data: {
      saheliState: state,
      weeklyCheckIns,
      prescribedMedicines,
      medicineDoseLogs,
      appointments,
      doctorQuestions,
    },
  };
}

/**
 * Restores all 6 stores from a verified backup bundle cleanly.
 * Encrypts restored rows automatically if vault encryption is active.
 */
export async function restoreFromBackupBundle(
  bundle: SaheliBackupBundle
): Promise<void> {
  const meta = await assertVaultUnlockedIfEnabled();
  const backend = await ensureStorageBackend();
  const useEncryption = Boolean(meta?.enabled && activeVaultKey);

  const statePayload: unknown =
    useEncryption && activeVaultKey
      ? await encryptJson(
        activeVaultKey,
        bundle.data.saheliState,
        CTX_APP_STATE
      )
      : bundle.data.saheliState;

  const ciRows: unknown[] =
    useEncryption && activeVaultKey
      ? await Promise.all(
        bundle.data.weeklyCheckIns.map((r) =>
          encryptEntityRow(activeVaultKey as CryptoKey, r, CTX_CHECK_IN)
        )
      )
      : bundle.data.weeklyCheckIns;

  const medRows: unknown[] =
    useEncryption && activeVaultKey
      ? await Promise.all(
        bundle.data.prescribedMedicines.map((r) =>
          encryptEntityRow(activeVaultKey as CryptoKey, r, CTX_MEDICINE)
        )
      )
      : bundle.data.prescribedMedicines;

  const doseRows: unknown[] =
    useEncryption && activeVaultKey
      ? await Promise.all(
        bundle.data.medicineDoseLogs.map((r) =>
          encryptEntityRow(activeVaultKey as CryptoKey, r, CTX_DOSE_LOG)
        )
      )
      : bundle.data.medicineDoseLogs;

  const apptRows: unknown[] =
    useEncryption && activeVaultKey
      ? await Promise.all(
        bundle.data.appointments.map((r) =>
          encryptEntityRow(activeVaultKey as CryptoKey, r, CTX_APPOINTMENT)
        )
      )
      : bundle.data.appointments;

  const qRows: unknown[] =
    useEncryption && activeVaultKey
      ? await Promise.all(
        bundle.data.doctorQuestions.map((r) =>
          encryptEntityRow(activeVaultKey as CryptoKey, r, CTX_QUESTION)
        )
      )
      : bundle.data.doctorQuestions;

  if (backend === 'LocalStorage') {
    commitLocalStorageRestore({
      [LOCAL_FALLBACK_KEY]: statePayload,
      [LOCAL_CHECK_INS_FALLBACK_KEY]: ciRows,
      [LOCAL_MEDICINES_FALLBACK_KEY]: medRows,
      [LOCAL_DOSE_LOGS_FALLBACK_KEY]: doseRows,
      [LOCAL_APPOINTMENTS_FALLBACK_KEY]: apptRows,
      [LOCAL_QUESTIONS_FALLBACK_KEY]: qRows,
      [LOCAL_CLEARED_KEY]: null,
    });
    return;
  }

  await runIdbWrite<void>(
    [
      STORE_KV,
      STORE_WEEKLY_CHECK_INS,
      STORE_PRESCRIBED_MEDICINES,
      STORE_MEDICINE_DOSE_LOGS,
      STORE_APPOINTMENTS,
      STORE_DOCTOR_QUESTIONS,
    ],
    (tx, setResult) => {
      const kvStore = tx.objectStore(STORE_KV);
      const ciStore = tx.objectStore(STORE_WEEKLY_CHECK_INS);
      const medStore = tx.objectStore(STORE_PRESCRIBED_MEDICINES);
      const doseStore = tx.objectStore(STORE_MEDICINE_DOSE_LOGS);
      const apptStore = tx.objectStore(STORE_APPOINTMENTS);
      const qStore = tx.objectStore(STORE_DOCTOR_QUESTIONS);

      kvStore.put(statePayload, STATE_KEY);
      kvStore.delete(USER_CLEARED_KEY);

      ciStore.clear();
      for (const r of ciRows) ciStore.put(r);
      medStore.clear();
      for (const r of medRows) medStore.put(r);
      doseStore.clear();
      for (const r of doseRows) doseStore.put(r);
      apptStore.clear();
      for (const r of apptRows) apptStore.put(r);
      qStore.clear();
      for (const r of qRows) qStore.put(r);

      setResult(undefined);
    }
  );
}

/**
 * Permanently clears all user health records and encryption metadata from IndexedDB and localStorage
 * while keeping installed PWA shell assets and Service Worker registrations intact.
 */
export async function clearAllUserData(): Promise<SaheliDatabaseState> {
  const cleanState = createEmptyCleanState();
  const backend = await ensureStorageBackend();
  const clearedMarker = {
    cleared: true,
    clearedAt: new Date().toISOString(),
  };

  activeVaultKey = null;

  if (backend === 'LocalStorage') {
    clearFallbackStorageKeys();
    writeJsonToLocalStorage(LOCAL_CLEARED_KEY, clearedMarker);
    activeVaultSessionSalt = null;
    return cleanState;
  }

  await runIdbWrite<void>(
    [
      STORE_KV,
      STORE_WEEKLY_CHECK_INS,
      STORE_PRESCRIBED_MEDICINES,
      STORE_MEDICINE_DOSE_LOGS,
      STORE_APPOINTMENTS,
      STORE_DOCTOR_QUESTIONS,
    ],
    (tx, setResult) => {
      const kvStore = tx.objectStore(STORE_KV);
      kvStore.clear();
      kvStore.put(clearedMarker, USER_CLEARED_KEY);
      tx.objectStore(STORE_WEEKLY_CHECK_INS).clear();
      tx.objectStore(STORE_PRESCRIBED_MEDICINES).clear();
      tx.objectStore(STORE_MEDICINE_DOSE_LOGS).clear();
      tx.objectStore(STORE_APPOINTMENTS).clear();
      tx.objectStore(STORE_DOCTOR_QUESTIONS).clear();
      setResult(undefined);
    }
  );
  clearFallbackStorageKeys();
  activeVaultSessionSalt = null;
  return cleanState;
}

export async function resetDemoDatabase(): Promise<SaheliDatabaseState> {
  await assertVaultUnlockedIfEnabled();
  await saveSaheliState(DEMO_SEED_DATA);
  await clearWeeklyCheckIns();
  await clearMedicineData();
  await clearAppointmentsData();
  return DEMO_SEED_DATA;
}

export function sortWeeklyCheckInsNewestFirst(
  items: WeeklyCheckIn[]
): WeeklyCheckIn[] {
  return [...items].sort((a, b) => {
    const byDate = b.checkInDate.localeCompare(a.checkInDate);
    if (byDate !== 0) return byDate;
    const byCreated = b.createdAt.localeCompare(a.createdAt);
    if (byCreated !== 0) return byCreated;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

function generateCheckInId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return `chk-${crypto.randomUUID()}`;
  }
  return `chk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function readCheckInsFromLocalStorageRaw(): unknown[] {
  return readJsonFromLocalStorage<unknown[]>(LOCAL_CHECK_INS_FALLBACK_KEY) ?? [];
}

function writeCheckInsToLocalStorageRaw(items: unknown[]): void {
  writeJsonToLocalStorage(LOCAL_CHECK_INS_FALLBACK_KEY, items);
}

export async function loadWeeklyCheckIns(): Promise<WeeklyCheckIn[]> {
  const meta = await assertVaultUnlockedIfEnabled();
  const backend = await ensureStorageBackend();
  const raw =
    backend === 'LocalStorage'
      ? readCheckInsFromLocalStorageRaw()
      : await readRawAllFromStore(STORE_WEEKLY_CHECK_INS);

  const decrypted = await decryptEntityList<WeeklyCheckIn>(
    raw,
    meta?.enabled ? activeVaultKey : null,
    CTX_CHECK_IN,
    meta?.migrationState === 'in_progress'
  );
  return sortWeeklyCheckInsNewestFirst(decrypted);
}

export async function createWeeklyCheckIn(
  input: WeeklyCheckInInput
): Promise<WeeklyCheckIn> {
  return enqueueSerializedOp(async () => {
    const meta = await assertVaultUnlockedIfEnabled();
    const nowIso = new Date().toISOString();
    const normalizedDate = input.checkInDate.trim();
    const entry: WeeklyCheckIn = {
      id: generateCheckInId(),
      pregnancyProfileId: input.pregnancyProfileId,
      checkInDate: normalizedDate,
      pregnancyWeek: input.pregnancyWeek,
      mood: input.mood,
      energyLevel: input.energyLevel,
      sleepQuality: input.sleepQuality,
      symptoms: [...input.symptoms],
      symptomDescription: input.symptomDescription.trim(),
      notes: input.notes.trim(),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const backend = await ensureStorageBackend();

    // Encrypted path: check duplicates on decrypted records & encrypt BEFORE IDB write transaction
    if (meta?.enabled && activeVaultKey) {
      const existing = await loadWeeklyCheckIns();
      if (
        existing.some(
          (item) =>
            item.pregnancyProfileId === entry.pregnancyProfileId &&
            item.checkInDate === entry.checkInDate
        )
      ) {
        throw new DuplicateCheckInError();
      }
      const encRow = await encryptEntityRow(activeVaultKey, entry, CTX_CHECK_IN);
      if (backend === 'LocalStorage') {
        const raw = readCheckInsFromLocalStorageRaw();
        writeCheckInsToLocalStorageRaw([encRow, ...raw]);
        return entry;
      }
      await runIdbWrite<WeeklyCheckIn>(
        STORE_WEEKLY_CHECK_INS,
        (tx, setResult, abortWithError) => {
          const addReq = tx.objectStore(STORE_WEEKLY_CHECK_INS).add(encRow);
          addReq.onsuccess = () => setResult(entry);
          addReq.onerror = () =>
            abortWithError(
              addReq.error ?? new Error('Failed to save encrypted check-in.')
            );
        }
      );
      return entry;
    }

    // Plaintext path (Phase 3.2 semantics preserved)
    if (backend === 'LocalStorage') {
      const existing = await loadWeeklyCheckIns();
      if (
        existing.some(
          (item) =>
            item.pregnancyProfileId === entry.pregnancyProfileId &&
            item.checkInDate === entry.checkInDate
        )
      ) {
        throw new DuplicateCheckInError();
      }
      writeCheckInsToLocalStorageRaw(
        sortWeeklyCheckInsNewestFirst([entry, ...existing])
      );
      return entry;
    }

    try {
      return await runIdbWrite<WeeklyCheckIn>(
        STORE_WEEKLY_CHECK_INS,
        (tx, setResult, abortWithError) => {
          const store = tx.objectStore(STORE_WEEKLY_CHECK_INS);
          const index = store.index('by_profile_date');
          const dupReq = index.get([
            entry.pregnancyProfileId,
            entry.checkInDate,
          ]);

          dupReq.onsuccess = guardStep(abortWithError, () => {
            if (dupReq.result) {
              abortWithError(new DuplicateCheckInError());
              return;
            }
            const addReq = store.add(entry);
            addReq.onsuccess = () => setResult(entry);
            addReq.onerror = () => {
              if (addReq.error && addReq.error.name === 'ConstraintError') {
                abortWithError(new DuplicateCheckInError());
                return;
              }
              abortWithError(
                addReq.error ?? new Error('Failed to save weekly check-in.')
              );
            };
          });
          dupReq.onerror = () =>
            abortWithError(
              dupReq.error ?? new Error('Failed to verify uniqueness.')
            );
        }
      );
    } catch (err) {
      if (err instanceof Error && err.name === 'ConstraintError') {
        throw new DuplicateCheckInError();
      }
      throw err;
    }
  });
}

export async function updateWeeklyCheckIn(
  id: string,
  input: WeeklyCheckInInput
): Promise<WeeklyCheckIn> {
  return enqueueSerializedOp(async () => {
    const meta = await assertVaultUnlockedIfEnabled();
    const nowIso = new Date().toISOString();
    const normalizedDate = input.checkInDate.trim();
    const backend = await ensureStorageBackend();

    if (meta?.enabled && activeVaultKey) {
      const existing = await loadWeeklyCheckIns();
      const target = existing.find((item) => item.id === id);
      if (!target) {
        throw new Error('Weekly check-in record not found.');
      }
      if (
        existing.some(
          (item) =>
            item.id !== id &&
            item.pregnancyProfileId === input.pregnancyProfileId &&
            item.checkInDate === normalizedDate
        )
      ) {
        throw new DuplicateCheckInError();
      }
      const next: WeeklyCheckIn = {
        ...target,
        pregnancyProfileId: input.pregnancyProfileId,
        checkInDate: normalizedDate,
        pregnancyWeek: input.pregnancyWeek,
        mood: input.mood,
        energyLevel: input.energyLevel,
        sleepQuality: input.sleepQuality,
        symptoms: [...input.symptoms],
        symptomDescription: input.symptomDescription.trim(),
        notes: input.notes.trim(),
        updatedAt: nowIso,
      };
      const encRow = await encryptEntityRow(activeVaultKey, next, CTX_CHECK_IN);
      if (backend === 'LocalStorage') {
        const raw = readCheckInsFromLocalStorageRaw();
        writeCheckInsToLocalStorageRaw(
          raw.map((row) =>
            row && typeof row === 'object' && (row as { id?: string }).id === id
              ? encRow
              : row
          )
        );
        return next;
      }
      await runIdbWrite<WeeklyCheckIn>(
        STORE_WEEKLY_CHECK_INS,
        (tx, setResult, abortWithError) => {
          const putReq = tx.objectStore(STORE_WEEKLY_CHECK_INS).put(encRow);
          putReq.onsuccess = () => setResult(next);
          putReq.onerror = () =>
            abortWithError(
              putReq.error ?? new Error('Failed to update encrypted check-in.')
            );
        }
      );
      return next;
    }

    if (backend === 'LocalStorage') {
      const existing = await loadWeeklyCheckIns();
      const target = existing.find((item) => item.id === id);
      if (!target) {
        throw new Error('Weekly check-in record not found.');
      }
      if (
        existing.some(
          (item) =>
            item.id !== id &&
            item.pregnancyProfileId === input.pregnancyProfileId &&
            item.checkInDate === normalizedDate
        )
      ) {
        throw new DuplicateCheckInError();
      }
      const next: WeeklyCheckIn = {
        ...target,
        pregnancyProfileId: input.pregnancyProfileId,
        checkInDate: normalizedDate,
        pregnancyWeek: input.pregnancyWeek,
        mood: input.mood,
        energyLevel: input.energyLevel,
        sleepQuality: input.sleepQuality,
        symptoms: [...input.symptoms],
        symptomDescription: input.symptomDescription.trim(),
        notes: input.notes.trim(),
        updatedAt: nowIso,
      };
      writeCheckInsToLocalStorageRaw(
        sortWeeklyCheckInsNewestFirst(
          existing.map((item) => (item.id === id ? next : item))
        )
      );
      return next;
    }

    try {
      return await runIdbWrite<WeeklyCheckIn>(
        STORE_WEEKLY_CHECK_INS,
        (tx, setResult, abortWithError) => {
          const store = tx.objectStore(STORE_WEEKLY_CHECK_INS);
          const getReq = store.get(id);

          getReq.onsuccess = guardStep(abortWithError, () => {
            const current = getReq.result as WeeklyCheckIn | undefined;
            if (!current) {
              abortWithError(new Error('Weekly check-in record not found.'));
              return;
            }

            const index = store.index('by_profile_date');
            const dupReq = index.get([input.pregnancyProfileId, normalizedDate]);
            dupReq.onsuccess = guardStep(abortWithError, () => {
              const conflict = dupReq.result as WeeklyCheckIn | undefined;
              if (conflict && conflict.id !== id) {
                abortWithError(new DuplicateCheckInError());
                return;
              }

              const next: WeeklyCheckIn = {
                ...current,
                pregnancyProfileId: input.pregnancyProfileId,
                checkInDate: normalizedDate,
                pregnancyWeek: input.pregnancyWeek,
                mood: input.mood,
                energyLevel: input.energyLevel,
                sleepQuality: input.sleepQuality,
                symptoms: [...input.symptoms],
                symptomDescription: input.symptomDescription.trim(),
                notes: input.notes.trim(),
                updatedAt: nowIso,
              };

              const putReq = store.put(next);
              putReq.onsuccess = () => setResult(next);
              putReq.onerror = () => {
                if (putReq.error && putReq.error.name === 'ConstraintError') {
                  abortWithError(new DuplicateCheckInError());
                  return;
                }
                abortWithError(
                  putReq.error ?? new Error('Failed to update check-in.')
                );
              };
            });
            dupReq.onerror = () =>
              abortWithError(
                dupReq.error ?? new Error('Failed to verify uniqueness.')
              );
          });
          getReq.onerror = () =>
            abortWithError(getReq.error ?? new Error('Failed to load check-in.'));
        }
      );
    } catch (err) {
      if (err instanceof Error && err.name === 'ConstraintError') {
        throw new DuplicateCheckInError();
      }
      throw err;
    }
  });
}

export async function deleteWeeklyCheckIn(id: string): Promise<void> {
  await assertVaultUnlockedIfEnabled();
  const backend = await ensureStorageBackend();
  if (backend === 'LocalStorage') {
    const raw = readCheckInsFromLocalStorageRaw();
    writeCheckInsToLocalStorageRaw(
      raw.filter(
        (item) => !(item && typeof item === 'object' && (item as { id?: string }).id === id)
      )
    );
    return;
  }

  await runIdbWrite<void>(
    STORE_WEEKLY_CHECK_INS,
    (tx, setResult, abortWithError) => {
      const delReq = tx.objectStore(STORE_WEEKLY_CHECK_INS).delete(id);
      delReq.onsuccess = () => setResult(undefined);
      delReq.onerror = () =>
        abortWithError(delReq.error ?? new Error('Failed to delete check-in.'));
    }
  );
}

export async function clearWeeklyCheckIns(): Promise<void> {
  const backend = await ensureStorageBackend();
  if (backend === 'LocalStorage') {
    writeCheckInsToLocalStorageRaw([]);
    return;
  }

  await runIdbWrite<void>(
    STORE_WEEKLY_CHECK_INS,
    (tx, setResult, abortWithError) => {
      const clearReq = tx.objectStore(STORE_WEEKLY_CHECK_INS).clear();
      clearReq.onsuccess = () => setResult(undefined);
      clearReq.onerror = () =>
        abortWithError(
          clearReq.error ?? new Error('Failed to clear check-ins.')
        );
    }
  );
}

/* ============================================================================
 * Phase 2.5: Prescribed Medicine Tracker & Dose History (Encrypted + Fallback)
 * ========================================================================== */

function generateUuidWithPrefix(prefix: string): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function sortMedicinesNewestFirst(
  items: PrescribedMedicine[]
): PrescribedMedicine[] {
  return [...items].sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === 'active' ? -1 : 1;
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function sortDoseLogsNewestFirst(
  items: MedicineDoseLog[]
): MedicineDoseLog[] {
  return [...items].sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
}

function readMedicinesRawLocal(): unknown[] {
  return readJsonFromLocalStorage<unknown[]>(LOCAL_MEDICINES_FALLBACK_KEY) ?? [];
}

function writeMedicinesRawLocal(items: unknown[]): void {
  writeJsonToLocalStorage(LOCAL_MEDICINES_FALLBACK_KEY, items);
}

function readDoseLogsRawLocal(): unknown[] {
  return readJsonFromLocalStorage<unknown[]>(LOCAL_DOSE_LOGS_FALLBACK_KEY) ?? [];
}

function writeDoseLogsRawLocal(items: unknown[]): void {
  writeJsonToLocalStorage(LOCAL_DOSE_LOGS_FALLBACK_KEY, items);
}

function hasDuplicateActiveMedicine(
  list: PrescribedMedicine[],
  input: PrescribedMedicineInput,
  excludeId?: string
): boolean {
  const normName = input.medicineName.trim().toLowerCase();
  const normDosage = input.dosageInstructions.trim().toLowerCase();
  const normStart = input.startDate.trim();
  return list.some(
    (item) =>
      item.id !== excludeId &&
      item.status === 'active' &&
      item.medicineName.trim().toLowerCase() === normName &&
      item.dosageInstructions.trim().toLowerCase() === normDosage &&
      item.startDate === normStart
  );
}

export async function loadPrescribedMedicines(): Promise<
  PrescribedMedicine[]
> {
  const meta = await assertVaultUnlockedIfEnabled();
  const backend = await ensureStorageBackend();
  const raw =
    backend === 'LocalStorage'
      ? readMedicinesRawLocal()
      : await readRawAllFromStore(STORE_PRESCRIBED_MEDICINES);
  const decrypted = await decryptEntityList<PrescribedMedicine>(
    raw,
    meta?.enabled ? activeVaultKey : null,
    CTX_MEDICINE,
    meta?.migrationState === 'in_progress'
  );
  return sortMedicinesNewestFirst(decrypted);
}

export async function createPrescribedMedicine(
  input: PrescribedMedicineInput
): Promise<PrescribedMedicine> {
  return enqueueSerializedOp(async () => {
    const meta = await assertVaultUnlockedIfEnabled();
    const nowIso = new Date().toISOString();
    const entry: PrescribedMedicine = {
      id: generateUuidWithPrefix('med'),
      medicineName: input.medicineName.trim(),
      dosageInstructions: input.dosageInstructions.trim(),
      frequency: input.frequency,
      reminderTimes: normalizeReminderTimes(input.reminderTimes),
      startDate: input.startDate.trim(),
      endDate: input.endDate?.trim() || '',
      prescribingClinician: input.prescribingClinician?.trim() || '',
      prescriptionNotes: input.prescriptionNotes?.trim() || '',
      status: 'active',
      isUserRecordedPrescription: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const backend = await ensureStorageBackend();

    if (meta?.enabled && activeVaultKey) {
      const existing = await loadPrescribedMedicines();
      if (hasDuplicateActiveMedicine(existing, input)) {
        throw new DuplicateMedicineError();
      }
      const encRow = await encryptEntityRow(activeVaultKey, entry, CTX_MEDICINE);
      if (backend === 'LocalStorage') {
        writeMedicinesRawLocal([encRow, ...readMedicinesRawLocal()]);
        return entry;
      }
      await runIdbWrite<PrescribedMedicine>(
        STORE_PRESCRIBED_MEDICINES,
        (tx, setResult, abortWithError) => {
          const addReq = tx.objectStore(STORE_PRESCRIBED_MEDICINES).add(encRow);
          addReq.onsuccess = () => setResult(entry);
          addReq.onerror = () =>
            abortWithError(addReq.error ?? new Error('Failed to save medicine.'));
        }
      );
      return entry;
    }

    if (backend === 'LocalStorage') {
      const existing = await loadPrescribedMedicines();
      if (hasDuplicateActiveMedicine(existing, input)) {
        throw new DuplicateMedicineError();
      }
      writeMedicinesRawLocal(sortMedicinesNewestFirst([entry, ...existing]));
      return entry;
    }

    return runIdbWrite<PrescribedMedicine>(
      STORE_PRESCRIBED_MEDICINES,
      (tx, setResult, abortWithError) => {
        const store = tx.objectStore(STORE_PRESCRIBED_MEDICINES);
        const getAllReq = store.getAll();

        getAllReq.onsuccess = guardStep(abortWithError, () => {
          const existing =
            (getAllReq.result as PrescribedMedicine[] | undefined) ?? [];
          if (hasDuplicateActiveMedicine(existing, input)) {
            abortWithError(new DuplicateMedicineError());
            return;
          }
          const addReq = store.add(entry);
          addReq.onsuccess = () => setResult(entry);
          addReq.onerror = () =>
            abortWithError(addReq.error ?? new Error('Failed to save medicine.'));
        });
        getAllReq.onerror = () =>
          abortWithError(
            getAllReq.error ?? new Error('Failed to check duplicates.')
          );
      }
    );
  });
}

export async function updatePrescribedMedicine(
  id: string,
  input: PrescribedMedicineInput
): Promise<PrescribedMedicine> {
  return enqueueSerializedOp(async () => {
    const meta = await assertVaultUnlockedIfEnabled();
    const nowIso = new Date().toISOString();
    const backend = await ensureStorageBackend();

    if (meta?.enabled && activeVaultKey) {
      const existing = await loadPrescribedMedicines();
      const current = existing.find((item) => item.id === id);
      if (!current) {
        throw new Error('Medicine record not found.');
      }
      if (
        current.status === 'active' &&
        hasDuplicateActiveMedicine(existing, input, id)
      ) {
        throw new DuplicateMedicineError();
      }
      const next: PrescribedMedicine = {
        ...current,
        medicineName: input.medicineName.trim(),
        dosageInstructions: input.dosageInstructions.trim(),
        frequency: input.frequency,
        reminderTimes: normalizeReminderTimes(input.reminderTimes),
        startDate: input.startDate.trim(),
        endDate: input.endDate?.trim() || '',
        prescribingClinician: input.prescribingClinician?.trim() || '',
        prescriptionNotes: input.prescriptionNotes?.trim() || '',
        updatedAt: nowIso,
      };
      const encRow = await encryptEntityRow(activeVaultKey, next, CTX_MEDICINE);
      if (backend === 'LocalStorage') {
        const raw = readMedicinesRawLocal();
        writeMedicinesRawLocal(
          raw.map((row) =>
            row && typeof row === 'object' && (row as { id?: string }).id === id
              ? encRow
              : row
          )
        );
        return next;
      }
      await runIdbWrite<PrescribedMedicine>(
        STORE_PRESCRIBED_MEDICINES,
        (tx, setResult, abortWithError) => {
          const putReq = tx
            .objectStore(STORE_PRESCRIBED_MEDICINES)
            .put(encRow);
          putReq.onsuccess = () => setResult(next);
          putReq.onerror = () =>
            abortWithError(
              putReq.error ?? new Error('Failed to update medicine.')
            );
        }
      );
      return next;
    }

    if (backend === 'LocalStorage') {
      const existing = await loadPrescribedMedicines();
      const current = existing.find((item) => item.id === id);
      if (!current) {
        throw new Error('Medicine record not found.');
      }
      if (
        current.status === 'active' &&
        hasDuplicateActiveMedicine(existing, input, id)
      ) {
        throw new DuplicateMedicineError();
      }
      const next: PrescribedMedicine = {
        ...current,
        medicineName: input.medicineName.trim(),
        dosageInstructions: input.dosageInstructions.trim(),
        frequency: input.frequency,
        reminderTimes: normalizeReminderTimes(input.reminderTimes),
        startDate: input.startDate.trim(),
        endDate: input.endDate?.trim() || '',
        prescribingClinician: input.prescribingClinician?.trim() || '',
        prescriptionNotes: input.prescriptionNotes?.trim() || '',
        updatedAt: nowIso,
      };
      writeMedicinesRawLocal(
        sortMedicinesNewestFirst(
          existing.map((item) => (item.id === id ? next : item))
        )
      );
      return next;
    }

    return runIdbWrite<PrescribedMedicine>(
      STORE_PRESCRIBED_MEDICINES,
      (tx, setResult, abortWithError) => {
        const store = tx.objectStore(STORE_PRESCRIBED_MEDICINES);
        const getAllReq = store.getAll();

        getAllReq.onsuccess = guardStep(abortWithError, () => {
          const existing =
            (getAllReq.result as PrescribedMedicine[] | undefined) ?? [];
          const current = existing.find((item) => item.id === id);
          if (!current) {
            abortWithError(new Error('Medicine record not found.'));
            return;
          }
          if (
            current.status === 'active' &&
            hasDuplicateActiveMedicine(existing, input, id)
          ) {
            abortWithError(new DuplicateMedicineError());
            return;
          }

          const next: PrescribedMedicine = {
            ...current,
            medicineName: input.medicineName.trim(),
            dosageInstructions: input.dosageInstructions.trim(),
            frequency: input.frequency,
            reminderTimes: normalizeReminderTimes(input.reminderTimes),
            startDate: input.startDate.trim(),
            endDate: input.endDate?.trim() || '',
            prescribingClinician: input.prescribingClinician?.trim() || '',
            prescriptionNotes: input.prescriptionNotes?.trim() || '',
            updatedAt: nowIso,
          };

          const putReq = store.put(next);
          putReq.onsuccess = () => setResult(next);
          putReq.onerror = () =>
            abortWithError(
              putReq.error ?? new Error('Failed to update medicine.')
            );
        });
        getAllReq.onerror = () =>
          abortWithError(getAllReq.error ?? new Error('Failed to load medicines.'));
      }
    );
  });
}

export async function discontinuePrescribedMedicine(
  id: string
): Promise<PrescribedMedicine> {
  return enqueueSerializedOp(async () => {
    const meta = await assertVaultUnlockedIfEnabled();
    const nowIso = new Date().toISOString();
    const backend = await ensureStorageBackend();

    if (meta?.enabled && activeVaultKey) {
      const existing = await loadPrescribedMedicines();
      const current = existing.find((item) => item.id === id);
      if (!current) {
        throw new Error('Medicine record not found.');
      }
      const next: PrescribedMedicine = {
        ...current,
        status: 'discontinued',
        discontinuedAt: current.discontinuedAt ?? nowIso,
        updatedAt: nowIso,
      };
      const encRow = await encryptEntityRow(activeVaultKey, next, CTX_MEDICINE);
      if (backend === 'LocalStorage') {
        const raw = readMedicinesRawLocal();
        writeMedicinesRawLocal(
          raw.map((row) =>
            row && typeof row === 'object' && (row as { id?: string }).id === id
              ? encRow
              : row
          )
        );
        return next;
      }
      await runIdbWrite<PrescribedMedicine>(
        STORE_PRESCRIBED_MEDICINES,
        (tx, setResult, abortWithError) => {
          const putReq = tx
            .objectStore(STORE_PRESCRIBED_MEDICINES)
            .put(encRow);
          putReq.onsuccess = () => setResult(next);
          putReq.onerror = () =>
            abortWithError(
              putReq.error ?? new Error('Failed to discontinue medicine.')
            );
        }
      );
      return next;
    }

    if (backend === 'LocalStorage') {
      const existing = await loadPrescribedMedicines();
      const current = existing.find((item) => item.id === id);
      if (!current) {
        throw new Error('Medicine record not found.');
      }
      const next: PrescribedMedicine = {
        ...current,
        status: 'discontinued',
        discontinuedAt: current.discontinuedAt ?? nowIso,
        updatedAt: nowIso,
      };
      writeMedicinesRawLocal(
        sortMedicinesNewestFirst(
          existing.map((item) => (item.id === id ? next : item))
        )
      );
      return next;
    }

    return runIdbWrite<PrescribedMedicine>(
      STORE_PRESCRIBED_MEDICINES,
      (tx, setResult, abortWithError) => {
        const store = tx.objectStore(STORE_PRESCRIBED_MEDICINES);
        const getReq = store.get(id);

        getReq.onsuccess = guardStep(abortWithError, () => {
          const current = getReq.result as PrescribedMedicine | undefined;
          if (!current) {
            abortWithError(new Error('Medicine record not found.'));
            return;
          }
          const next: PrescribedMedicine = {
            ...current,
            status: 'discontinued',
            discontinuedAt: current.discontinuedAt ?? nowIso,
            updatedAt: nowIso,
          };
          const putReq = store.put(next);
          putReq.onsuccess = () => setResult(next);
          putReq.onerror = () =>
            abortWithError(
              putReq.error ?? new Error('Failed to discontinue medicine.')
            );
        });
        getReq.onerror = () =>
          abortWithError(getReq.error ?? new Error('Failed to load medicine.'));
      }
    );
  });
}

export async function loadMedicineDoseLogs(): Promise<MedicineDoseLog[]> {
  const meta = await assertVaultUnlockedIfEnabled();
  const backend = await ensureStorageBackend();
  const raw =
    backend === 'LocalStorage'
      ? readDoseLogsRawLocal()
      : await readRawAllFromStore(STORE_MEDICINE_DOSE_LOGS);
  const decrypted = await decryptEntityList<MedicineDoseLog>(
    raw,
    meta?.enabled ? activeVaultKey : null,
    CTX_DOSE_LOG,
    meta?.migrationState === 'in_progress'
  );
  return sortDoseLogsNewestFirst(decrypted);
}

export async function recordMedicineDose(
  input: RecordMedicineDoseInput
): Promise<MedicineDoseLog> {
  return enqueueSerializedOp(async () => {
    const meta = await assertVaultUnlockedIfEnabled();
    const nowIso = new Date().toISOString();
    const entry: MedicineDoseLog = {
      id: generateUuidWithPrefix('dose'),
      medicineId: input.medicine.id,
      medicineNameSnapshot: input.medicine.medicineName,
      dosageSnapshot: input.medicine.dosageInstructions,
      scheduledDate: input.scheduledDate.trim(),
      scheduledTime: input.scheduledTime.trim(),
      action: input.action,
      recordedAt: nowIso,
      notes: input.notes?.trim() || '',
    };

    const backend = await ensureStorageBackend();

    if (meta?.enabled && activeVaultKey) {
      const existing = await loadMedicineDoseLogs();
      if (
        existing.some(
          (item) =>
            item.medicineId === entry.medicineId &&
            item.scheduledDate === entry.scheduledDate &&
            item.scheduledTime === entry.scheduledTime
        )
      ) {
        throw new DuplicateDoseLogError();
      }
      const encRow = await encryptEntityRow(activeVaultKey, entry, CTX_DOSE_LOG);
      if (backend === 'LocalStorage') {
        writeDoseLogsRawLocal([encRow, ...readDoseLogsRawLocal()]);
        return entry;
      }
      await runIdbWrite<MedicineDoseLog>(
        STORE_MEDICINE_DOSE_LOGS,
        (tx, setResult, abortWithError) => {
          const addReq = tx.objectStore(STORE_MEDICINE_DOSE_LOGS).add(encRow);
          addReq.onsuccess = () => setResult(entry);
          addReq.onerror = () =>
            abortWithError(
              addReq.error ?? new Error('Failed to record dose log.')
            );
        }
      );
      return entry;
    }

    if (backend === 'LocalStorage') {
      const existing = await loadMedicineDoseLogs();
      if (
        existing.some(
          (item) =>
            item.medicineId === entry.medicineId &&
            item.scheduledDate === entry.scheduledDate &&
            item.scheduledTime === entry.scheduledTime
        )
      ) {
        throw new DuplicateDoseLogError();
      }
      writeDoseLogsRawLocal(sortDoseLogsNewestFirst([entry, ...existing]));
      return entry;
    }

    try {
      return await runIdbWrite<MedicineDoseLog>(
        STORE_MEDICINE_DOSE_LOGS,
        (tx, setResult, abortWithError) => {
          const store = tx.objectStore(STORE_MEDICINE_DOSE_LOGS);
          const index = store.index('by_med_slot');
          const dupReq = index.get([
            entry.medicineId,
            entry.scheduledDate,
            entry.scheduledTime,
          ]);

          dupReq.onsuccess = guardStep(abortWithError, () => {
            if (dupReq.result) {
              abortWithError(new DuplicateDoseLogError());
              return;
            }
            const addReq = store.add(entry);
            addReq.onsuccess = () => setResult(entry);
            addReq.onerror = () => {
              if (addReq.error && addReq.error.name === 'ConstraintError') {
                abortWithError(new DuplicateDoseLogError());
                return;
              }
              abortWithError(
                addReq.error ?? new Error('Failed to record dose log.')
              );
            };
          });
          dupReq.onerror = () =>
            abortWithError(
              dupReq.error ?? new Error('Failed to check dose slot.')
            );
        }
      );
    } catch (err) {
      if (err instanceof Error && err.name === 'ConstraintError') {
        throw new DuplicateDoseLogError();
      }
      throw err;
    }
  });
}

export async function clearMedicineData(): Promise<void> {
  const backend = await ensureStorageBackend();
  if (backend === 'LocalStorage') {
    writeMedicinesRawLocal([]);
    writeDoseLogsRawLocal([]);
    return;
  }

  await runIdbWrite<void>(
    [STORE_PRESCRIBED_MEDICINES, STORE_MEDICINE_DOSE_LOGS],
    (tx, setResult, abortWithError) => {
      const c1 = tx.objectStore(STORE_PRESCRIBED_MEDICINES).clear();
      const c2 = tx.objectStore(STORE_MEDICINE_DOSE_LOGS).clear();
      let done = 0;
      const checkDone = () => {
        done += 1;
        if (done === 2) setResult(undefined);
      };
      c1.onsuccess = checkDone;
      c2.onsuccess = checkDone;
      c1.onerror = () =>
        abortWithError(c1.error ?? new Error('Failed to clear medicines.'));
      c2.onerror = () =>
        abortWithError(c2.error ?? new Error('Failed to clear dose logs.'));
    }
  );
}

export function updateProfileInState(
  state: SaheliDatabaseState,
  patch: Partial<UserProfile>
): SaheliDatabaseState {
  return {
    ...state,
    profile: {
      ...state.profile,
      ...patch,
    },
  };
}

export function upsertPregnancyProfileInState(
  state: SaheliDatabaseState,
  input: PregnancyProfileInput
): SaheliDatabaseState {
  const nowIso = new Date().toISOString();
  const previous = state.pregnancyProfile;

  const trimmedClinicianDate = input.clinicianDueDate?.trim() || undefined;
  const metrics = calculatePregnancyMetrics(
    input.lmpDate.trim(),
    trimmedClinicianDate
  );

  const nextProfile: PregnancyProfile = {
    id: PRIMARY_PREGNANCY_PROFILE_ID,
    fullName: input.fullName.trim(),
    dateOfBirth: input.dateOfBirth.trim(),
    lmpDate: input.lmpDate.trim(),
    bloodGroup: input.bloodGroup || '',
    emergencyContactName: input.emergencyContactName?.trim() || '',
    emergencyContactPhone: input.emergencyContactPhone?.trim() || '',
    clinicianDueDate: trimmedClinicianDate ?? '',
    additionalNotes: input.additionalNotes?.trim() || '',
    isDemoData: true,
    createdAt: previous?.createdAt ?? nowIso,
    updatedAt: nowIso,
  };

  return {
    ...state,
    pregnancyProfile: nextProfile,
    pregnancy: {
      ...state.pregnancy,
      currentWeek: metrics.completedWeeks,
      trimester: metrics.trimester,
      estimatedDueDate: metrics.activeDueDate,
      daysRemaining: metrics.daysRemaining,
    },
  };
}

export function updatePregnancyInState(
  state: SaheliDatabaseState,
  patch: Partial<PregnancySummary>
): SaheliDatabaseState {
  return {
    ...state,
    pregnancy: {
      ...state.pregnancy,
      ...patch,
    },
  };
}

export function updateMenstrualInState(
  state: SaheliDatabaseState,
  patch: Partial<MenstrualSummary>
): SaheliDatabaseState {
  return {
    ...state,
    menstrual: {
      ...state.menstrual,
      ...patch,
    },
  };
}

export function toggleReminderInState(
  state: SaheliDatabaseState,
  reminderId: string
): SaheliDatabaseState {
  return {
    ...state,
    reminders: state.reminders.map((r: HealthReminder) =>
      r.id === reminderId ? { ...r, completed: !r.completed } : r
    ),
  };
}

export function addRecordInState(
  state: SaheliDatabaseState,
  record: HealthRecordItem
): SaheliDatabaseState {
  return {
    ...state,
    records: [record, ...state.records],
  };
}

/* ============================================================================
 * Phase 2.6: Doctor Appointments, Questions & Consultation Notes
 * ========================================================================== */

function readAppointmentsRawLocal(): unknown[] {
  return (
    readJsonFromLocalStorage<unknown[]>(LOCAL_APPOINTMENTS_FALLBACK_KEY) ?? []
  );
}

function writeAppointmentsRawLocal(items: unknown[]): void {
  writeJsonToLocalStorage(LOCAL_APPOINTMENTS_FALLBACK_KEY, items);
}

function readQuestionsRawLocal(): unknown[] {
  return (
    readJsonFromLocalStorage<unknown[]>(LOCAL_QUESTIONS_FALLBACK_KEY) ?? []
  );
}

function writeQuestionsRawLocal(items: unknown[]): void {
  writeJsonToLocalStorage(LOCAL_QUESTIONS_FALLBACK_KEY, items);
}

function hasDuplicateActiveAppointment(
  list: DoctorAppointment[],
  input: Pick<
    DoctorAppointmentInput,
    'title' | 'appointmentDate' | 'appointmentTime'
  >,
  excludeId?: string
): boolean {
  const normTitle = input.title.trim().toLowerCase();
  const normDate = input.appointmentDate.trim();
  const normTime = input.appointmentTime.trim();
  return list.some(
    (item) =>
      item.id !== excludeId &&
      item.status !== 'cancelled' &&
      item.title.trim().toLowerCase() === normTitle &&
      item.appointmentDate === normDate &&
      item.appointmentTime === normTime
  );
}

export async function loadDoctorAppointments(): Promise<DoctorAppointment[]> {
  const meta = await assertVaultUnlockedIfEnabled();
  const backend = await ensureStorageBackend();
  const raw =
    backend === 'LocalStorage'
      ? readAppointmentsRawLocal()
      : await readRawAllFromStore(STORE_APPOINTMENTS);
  return decryptEntityList<DoctorAppointment>(
    raw,
    meta?.enabled ? activeVaultKey : null,
    CTX_APPOINTMENT,
    meta?.migrationState === 'in_progress'
  );
}

export async function createDoctorAppointment(
  input: DoctorAppointmentInput
): Promise<DoctorAppointment> {
  return enqueueSerializedOp(async () => {
    const meta = await assertVaultUnlockedIfEnabled();
    const nowIso = new Date().toISOString();
    const entry: DoctorAppointment = {
      id: generateUuidWithPrefix('appt'),
      title: input.title.trim(),
      clinicianName: input.clinicianName.trim(),
      clinicName: input.clinicName.trim(),
      appointmentDate: input.appointmentDate.trim(),
      appointmentTime: input.appointmentTime.trim(),
      location: input.location.trim(),
      appointmentType: input.appointmentType,
      contactInfo: input.contactInfo?.trim() || '',
      personalNotes: input.personalNotes?.trim() || '',
      status: 'upcoming',
      consultationNotes: null,
      isUserEnteredRecord: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const backend = await ensureStorageBackend();

    if (meta?.enabled && activeVaultKey) {
      const existing = await loadDoctorAppointments();
      if (hasDuplicateActiveAppointment(existing, input)) {
        throw new DuplicateAppointmentError();
      }
      const encRow = await encryptEntityRow(
        activeVaultKey,
        entry,
        CTX_APPOINTMENT
      );
      if (backend === 'LocalStorage') {
        writeAppointmentsRawLocal([encRow, ...readAppointmentsRawLocal()]);
        return entry;
      }
      await runIdbWrite<DoctorAppointment>(
        STORE_APPOINTMENTS,
        (tx, setResult, abortWithError) => {
          const addReq = tx.objectStore(STORE_APPOINTMENTS).add(encRow);
          addReq.onsuccess = () => setResult(entry);
          addReq.onerror = () =>
            abortWithError(
              addReq.error ?? new Error('Failed to save appointment.')
            );
        }
      );
      return entry;
    }

    if (backend === 'LocalStorage') {
      const existing = await loadDoctorAppointments();
      if (hasDuplicateActiveAppointment(existing, input)) {
        throw new DuplicateAppointmentError();
      }
      writeAppointmentsRawLocal([entry, ...existing]);
      return entry;
    }

    return runIdbWrite<DoctorAppointment>(
      STORE_APPOINTMENTS,
      (tx, setResult, abortWithError) => {
        const store = tx.objectStore(STORE_APPOINTMENTS);
        const getAllReq = store.getAll();

        getAllReq.onsuccess = guardStep(abortWithError, () => {
          const existing =
            (getAllReq.result as DoctorAppointment[] | undefined) ?? [];
          if (hasDuplicateActiveAppointment(existing, input)) {
            abortWithError(new DuplicateAppointmentError());
            return;
          }
          const addReq = store.add(entry);
          addReq.onsuccess = () => setResult(entry);
          addReq.onerror = () =>
            abortWithError(
              addReq.error ?? new Error('Failed to save appointment.')
            );
        });
        getAllReq.onerror = () =>
          abortWithError(
            getAllReq.error ?? new Error('Failed to check duplicates.')
          );
      }
    );
  });
}

export async function updateDoctorAppointment(
  id: string,
  input: DoctorAppointmentInput
): Promise<DoctorAppointment> {
  return enqueueSerializedOp(async () => {
    const meta = await assertVaultUnlockedIfEnabled();
    const nowIso = new Date().toISOString();
    const backend = await ensureStorageBackend();

    if (meta?.enabled && activeVaultKey) {
      const existing = await loadDoctorAppointments();
      const current = existing.find((item) => item.id === id);
      if (!current) {
        throw new Error('Appointment record not found.');
      }
      if (
        current.status !== 'cancelled' &&
        hasDuplicateActiveAppointment(existing, input, id)
      ) {
        throw new DuplicateAppointmentError();
      }
      const next: DoctorAppointment = {
        ...current,
        title: input.title.trim(),
        clinicianName: input.clinicianName.trim(),
        clinicName: input.clinicName.trim(),
        appointmentDate: input.appointmentDate.trim(),
        appointmentTime: input.appointmentTime.trim(),
        location: input.location.trim(),
        appointmentType: input.appointmentType,
        contactInfo: input.contactInfo?.trim() || '',
        personalNotes: input.personalNotes?.trim() || '',
        updatedAt: nowIso,
      };
      const encRow = await encryptEntityRow(
        activeVaultKey,
        next,
        CTX_APPOINTMENT
      );
      if (backend === 'LocalStorage') {
        const raw = readAppointmentsRawLocal();
        writeAppointmentsRawLocal(
          raw.map((row) =>
            row && typeof row === 'object' && (row as { id?: string }).id === id
              ? encRow
              : row
          )
        );
        return next;
      }
      await runIdbWrite<DoctorAppointment>(
        STORE_APPOINTMENTS,
        (tx, setResult, abortWithError) => {
          const putReq = tx.objectStore(STORE_APPOINTMENTS).put(encRow);
          putReq.onsuccess = () => setResult(next);
          putReq.onerror = () =>
            abortWithError(
              putReq.error ?? new Error('Failed to update appointment.')
            );
        }
      );
      return next;
    }

    if (backend === 'LocalStorage') {
      const existing = await loadDoctorAppointments();
      const current = existing.find((item) => item.id === id);
      if (!current) {
        throw new Error('Appointment record not found.');
      }
      if (
        current.status !== 'cancelled' &&
        hasDuplicateActiveAppointment(existing, input, id)
      ) {
        throw new DuplicateAppointmentError();
      }
      const next: DoctorAppointment = {
        ...current,
        title: input.title.trim(),
        clinicianName: input.clinicianName.trim(),
        clinicName: input.clinicName.trim(),
        appointmentDate: input.appointmentDate.trim(),
        appointmentTime: input.appointmentTime.trim(),
        location: input.location.trim(),
        appointmentType: input.appointmentType,
        contactInfo: input.contactInfo?.trim() || '',
        personalNotes: input.personalNotes?.trim() || '',
        updatedAt: nowIso,
      };
      writeAppointmentsRawLocal(
        existing.map((item) => (item.id === id ? next : item))
      );
      return next;
    }

    return runIdbWrite<DoctorAppointment>(
      STORE_APPOINTMENTS,
      (tx, setResult, abortWithError) => {
        const store = tx.objectStore(STORE_APPOINTMENTS);
        const getAllReq = store.getAll();

        getAllReq.onsuccess = guardStep(abortWithError, () => {
          const existing =
            (getAllReq.result as DoctorAppointment[] | undefined) ?? [];
          const current = existing.find((item) => item.id === id);
          if (!current) {
            abortWithError(new Error('Appointment record not found.'));
            return;
          }
          if (
            current.status !== 'cancelled' &&
            hasDuplicateActiveAppointment(existing, input, id)
          ) {
            abortWithError(new DuplicateAppointmentError());
            return;
          }
          const next: DoctorAppointment = {
            ...current,
            title: input.title.trim(),
            clinicianName: input.clinicianName.trim(),
            clinicName: input.clinicName.trim(),
            appointmentDate: input.appointmentDate.trim(),
            appointmentTime: input.appointmentTime.trim(),
            location: input.location.trim(),
            appointmentType: input.appointmentType,
            contactInfo: input.contactInfo?.trim() || '',
            personalNotes: input.personalNotes?.trim() || '',
            updatedAt: nowIso,
          };
          const putReq = store.put(next);
          putReq.onsuccess = () => setResult(next);
          putReq.onerror = () =>
            abortWithError(
              putReq.error ?? new Error('Failed to update appointment.')
            );
        });
        getAllReq.onerror = () =>
          abortWithError(
            getAllReq.error ?? new Error('Failed to load appointments.')
          );
      }
    );
  });
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<DoctorAppointment> {
  return enqueueSerializedOp(async () => {
    const meta = await assertVaultUnlockedIfEnabled();
    const nowIso = new Date().toISOString();
    const backend = await ensureStorageBackend();

    if (meta?.enabled && activeVaultKey) {
      const existing = await loadDoctorAppointments();
      const current = existing.find((item) => item.id === id);
      if (!current) {
        throw new Error('Appointment record not found.');
      }
      const next: DoctorAppointment = {
        ...current,
        status,
        updatedAt: nowIso,
      };
      const encRow = await encryptEntityRow(
        activeVaultKey,
        next,
        CTX_APPOINTMENT
      );
      if (backend === 'LocalStorage') {
        const raw = readAppointmentsRawLocal();
        writeAppointmentsRawLocal(
          raw.map((row) =>
            row && typeof row === 'object' && (row as { id?: string }).id === id
              ? encRow
              : row
          )
        );
        return next;
      }
      await runIdbWrite<DoctorAppointment>(
        STORE_APPOINTMENTS,
        (tx, setResult, abortWithError) => {
          const putReq = tx.objectStore(STORE_APPOINTMENTS).put(encRow);
          putReq.onsuccess = () => setResult(next);
          putReq.onerror = () =>
            abortWithError(putReq.error ?? new Error('Failed to update status.'));
        }
      );
      return next;
    }

    if (backend === 'LocalStorage') {
      const existing = await loadDoctorAppointments();
      const current = existing.find((item) => item.id === id);
      if (!current) {
        throw new Error('Appointment record not found.');
      }
      const next: DoctorAppointment = {
        ...current,
        status,
        updatedAt: nowIso,
      };
      writeAppointmentsRawLocal(
        existing.map((item) => (item.id === id ? next : item))
      );
      return next;
    }

    return runIdbWrite<DoctorAppointment>(
      STORE_APPOINTMENTS,
      (tx, setResult, abortWithError) => {
        const store = tx.objectStore(STORE_APPOINTMENTS);
        const getReq = store.get(id);
        getReq.onsuccess = guardStep(abortWithError, () => {
          const current = getReq.result as DoctorAppointment | undefined;
          if (!current) {
            abortWithError(new Error('Appointment record not found.'));
            return;
          }
          const next: DoctorAppointment = {
            ...current,
            status,
            updatedAt: nowIso,
          };
          const putReq = store.put(next);
          putReq.onsuccess = () => setResult(next);
          putReq.onerror = () =>
            abortWithError(putReq.error ?? new Error('Failed to update status.'));
        });
        getReq.onerror = () =>
          abortWithError(
            getReq.error ?? new Error('Failed to load appointment.')
          );
      }
    );
  });
}

export async function saveAppointmentConsultationNotes(
  id: string,
  notesInput: ConsultationNotesInput
): Promise<DoctorAppointment> {
  return enqueueSerializedOp(async () => {
    const meta = await assertVaultUnlockedIfEnabled();
    const nowIso = new Date().toISOString();
    const notesPayload: ConsultationNotes = {
      summary: notesInput.summary.trim(),
      clinicianObservations: notesInput.clinicianObservations.trim(),
      recommendations: notesInput.recommendations.trim(),
      followUpInstructions: notesInput.followUpInstructions.trim(),
      nextAppointmentDate: notesInput.nextAppointmentDate?.trim() || '',
      isUserEnteredNote: true,
      updatedAt: nowIso,
    };
    const backend = await ensureStorageBackend();

    if (meta?.enabled && activeVaultKey) {
      const existing = await loadDoctorAppointments();
      const current = existing.find((item) => item.id === id);
      if (!current) {
        throw new Error('Appointment record not found.');
      }
      const next: DoctorAppointment = {
        ...current,
        consultationNotes: notesPayload,
        updatedAt: nowIso,
      };
      const encRow = await encryptEntityRow(
        activeVaultKey,
        next,
        CTX_APPOINTMENT
      );
      if (backend === 'LocalStorage') {
        const raw = readAppointmentsRawLocal();
        writeAppointmentsRawLocal(
          raw.map((row) =>
            row && typeof row === 'object' && (row as { id?: string }).id === id
              ? encRow
              : row
          )
        );
        return next;
      }
      await runIdbWrite<DoctorAppointment>(
        STORE_APPOINTMENTS,
        (tx, setResult, abortWithError) => {
          const putReq = tx.objectStore(STORE_APPOINTMENTS).put(encRow);
          putReq.onsuccess = () => setResult(next);
          putReq.onerror = () =>
            abortWithError(
              putReq.error ?? new Error('Failed to save consultation notes.')
            );
        }
      );
      return next;
    }

    if (backend === 'LocalStorage') {
      const existing = await loadDoctorAppointments();
      const current = existing.find((item) => item.id === id);
      if (!current) {
        throw new Error('Appointment record not found.');
      }
      const next: DoctorAppointment = {
        ...current,
        consultationNotes: notesPayload,
        updatedAt: nowIso,
      };
      writeAppointmentsRawLocal(
        existing.map((item) => (item.id === id ? next : item))
      );
      return next;
    }

    return runIdbWrite<DoctorAppointment>(
      STORE_APPOINTMENTS,
      (tx, setResult, abortWithError) => {
        const store = tx.objectStore(STORE_APPOINTMENTS);
        const getReq = store.get(id);
        getReq.onsuccess = guardStep(abortWithError, () => {
          const current = getReq.result as DoctorAppointment | undefined;
          if (!current) {
            abortWithError(new Error('Appointment record not found.'));
            return;
          }
          const next: DoctorAppointment = {
            ...current,
            consultationNotes: notesPayload,
            updatedAt: nowIso,
          };
          const putReq = store.put(next);
          putReq.onsuccess = () => setResult(next);
          putReq.onerror = () =>
            abortWithError(
              putReq.error ?? new Error('Failed to save consultation notes.')
            );
        });
        getReq.onerror = () =>
          abortWithError(
            getReq.error ?? new Error('Failed to load appointment.')
          );
      }
    );
  });
}

export async function loadDoctorQuestions(): Promise<DoctorQuestion[]> {
  const meta = await assertVaultUnlockedIfEnabled();
  const backend = await ensureStorageBackend();
  const raw =
    backend === 'LocalStorage'
      ? readQuestionsRawLocal()
      : await readRawAllFromStore(STORE_DOCTOR_QUESTIONS);
  return decryptEntityList<DoctorQuestion>(
    raw,
    meta?.enabled ? activeVaultKey : null,
    CTX_QUESTION,
    meta?.migrationState === 'in_progress'
  );
}

export async function createDoctorQuestion(
  appointmentId: string,
  questionText: string
): Promise<DoctorQuestion> {
  return enqueueSerializedOp(async () => {
    const meta = await assertVaultUnlockedIfEnabled();
    const nowIso = new Date().toISOString();
    const entry: DoctorQuestion = {
      id: generateUuidWithPrefix('q'),
      appointmentId,
      questionText: questionText.trim(),
      discussed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const backend = await ensureStorageBackend();

    if (meta?.enabled && activeVaultKey) {
      const encRow = await encryptEntityRow(
        activeVaultKey,
        entry,
        CTX_QUESTION
      );
      if (backend === 'LocalStorage') {
        writeQuestionsRawLocal([...readQuestionsRawLocal(), encRow]);
        return entry;
      }
      await runIdbWrite<DoctorQuestion>(
        STORE_DOCTOR_QUESTIONS,
        (tx, setResult, abortWithError) => {
          const addReq = tx.objectStore(STORE_DOCTOR_QUESTIONS).add(encRow);
          addReq.onsuccess = () => setResult(entry);
          addReq.onerror = () =>
            abortWithError(
              addReq.error ?? new Error('Failed to save question.')
            );
        }
      );
      return entry;
    }

    if (backend === 'LocalStorage') {
      const existing = await loadDoctorQuestions();
      writeQuestionsRawLocal([...existing, entry]);
      return entry;
    }

    return runIdbWrite<DoctorQuestion>(
      STORE_DOCTOR_QUESTIONS,
      (tx, setResult, abortWithError) => {
        const addReq = tx.objectStore(STORE_DOCTOR_QUESTIONS).add(entry);
        addReq.onsuccess = () => setResult(entry);
        addReq.onerror = () =>
          abortWithError(addReq.error ?? new Error('Failed to save question.'));
      }
    );
  });
}

export async function updateDoctorQuestion(
  id: string,
  patch: { questionText?: string; discussed?: boolean }
): Promise<DoctorQuestion> {
  return enqueueSerializedOp(async () => {
    const meta = await assertVaultUnlockedIfEnabled();
    const nowIso = new Date().toISOString();
    const backend = await ensureStorageBackend();

    if (meta?.enabled && activeVaultKey) {
      const existing = await loadDoctorQuestions();
      const current = existing.find((q) => q.id === id);
      if (!current) {
        throw new Error('Question record not found.');
      }
      const next: DoctorQuestion = {
        ...current,
        questionText:
          patch.questionText !== undefined
            ? patch.questionText.trim()
            : current.questionText,
        discussed:
          patch.discussed !== undefined ? patch.discussed : current.discussed,
        updatedAt: nowIso,
      };
      const encRow = await encryptEntityRow(activeVaultKey, next, CTX_QUESTION);
      if (backend === 'LocalStorage') {
        const raw = readQuestionsRawLocal();
        writeQuestionsRawLocal(
          raw.map((row) =>
            row && typeof row === 'object' && (row as { id?: string }).id === id
              ? encRow
              : row
          )
        );
        return next;
      }
      await runIdbWrite<DoctorQuestion>(
        STORE_DOCTOR_QUESTIONS,
        (tx, setResult, abortWithError) => {
          const putReq = tx.objectStore(STORE_DOCTOR_QUESTIONS).put(encRow);
          putReq.onsuccess = () => setResult(next);
          putReq.onerror = () =>
            abortWithError(
              putReq.error ?? new Error('Failed to update question.')
            );
        }
      );
      return next;
    }

    if (backend === 'LocalStorage') {
      const existing = await loadDoctorQuestions();
      const current = existing.find((q) => q.id === id);
      if (!current) {
        throw new Error('Question record not found.');
      }
      const next: DoctorQuestion = {
        ...current,
        questionText:
          patch.questionText !== undefined
            ? patch.questionText.trim()
            : current.questionText,
        discussed:
          patch.discussed !== undefined ? patch.discussed : current.discussed,
        updatedAt: nowIso,
      };
      writeQuestionsRawLocal(
        existing.map((q) => (q.id === id ? next : q))
      );
      return next;
    }

    return runIdbWrite<DoctorQuestion>(
      STORE_DOCTOR_QUESTIONS,
      (tx, setResult, abortWithError) => {
        const store = tx.objectStore(STORE_DOCTOR_QUESTIONS);
        const getReq = store.get(id);
        getReq.onsuccess = guardStep(abortWithError, () => {
          const current = getReq.result as DoctorQuestion | undefined;
          if (!current) {
            abortWithError(new Error('Question record not found.'));
            return;
          }
          const next: DoctorQuestion = {
            ...current,
            questionText:
              patch.questionText !== undefined
                ? patch.questionText.trim()
                : current.questionText,
            discussed:
              patch.discussed !== undefined ? patch.discussed : current.discussed,
            updatedAt: nowIso,
          };
          const putReq = store.put(next);
          putReq.onsuccess = () => setResult(next);
          putReq.onerror = () =>
            abortWithError(
              putReq.error ?? new Error('Failed to update question.')
            );
        });
        getReq.onerror = () =>
          abortWithError(getReq.error ?? new Error('Failed to load question.'));
      }
    );
  });
}

export async function clearAppointmentsData(): Promise<void> {
  const backend = await ensureStorageBackend();
  if (backend === 'LocalStorage') {
    writeAppointmentsRawLocal([]);
    writeQuestionsRawLocal([]);
    return;
  }

  await runIdbWrite<void>(
    [STORE_APPOINTMENTS, STORE_DOCTOR_QUESTIONS],
    (tx, setResult, abortWithError) => {
      const c1 = tx.objectStore(STORE_APPOINTMENTS).clear();
      const c2 = tx.objectStore(STORE_DOCTOR_QUESTIONS).clear();
      let done = 0;
      const checkDone = () => {
        done += 1;
        if (done === 2) setResult(undefined);
      };
      c1.onsuccess = checkDone;
      c2.onsuccess = checkDone;
      c1.onerror = () =>
        abortWithError(c1.error ?? new Error('Failed to clear appointments.'));
      c2.onerror = () =>
        abortWithError(c2.error ?? new Error('Failed to clear questions.'));
    }
  );
}
