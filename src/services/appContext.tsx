import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  addRecordInState,
  buildFullBackupBundle,
  clearAllUserData,
  ConsultationNotesInput,
  createDoctorAppointment,
  createDoctorQuestion,
  createEmptyCleanState,
  createPrescribedMedicine,
  createWeeklyCheckIn,
  deleteWeeklyCheckIn,
  discontinuePrescribedMedicine,
  DoctorAppointmentInput,
  DuplicateAppointmentError,
  DuplicateCheckInError,
  DuplicateDoseLogError,
  DuplicateMedicineError,
  enableEncryptionWithMigration,
  EncryptionMigrationResult,
  loadDoctorAppointments,
  loadDoctorQuestions,
  loadMedicineDoseLogs,
  loadPrescribedMedicines,
  loadSaheliState,
  loadVaultBootstrapInfo,
  loadWeeklyCheckIns,
  lockVaultSession,
  PregnancyProfileInput,
  PrescribedMedicineInput,
  recordLastBackupTimestamp,
  recordMedicineDose,
  RecordMedicineDoseInput,
  resetDemoDatabase,
  restoreFromBackupBundle,
  saveAppointmentConsultationNotes,
  saveSaheliState,
  sortDoseLogsNewestFirst,
  sortMedicinesNewestFirst,
  sortWeeklyCheckInsNewestFirst,
  StorageBackendType,
  StorageQuotaError,
  toggleReminderInState,
  unlockVaultWithPassphrase,
  updateAppointmentStatus,
  updateDoctorAppointment,
  updateDoctorQuestion,
  updateMenstrualInState,
  updatePregnancyInState,
  updatePrescribedMedicine,
  updateProfileInState,
  updateVaultAutoLockMinutes,
  updateWeeklyCheckIn,
  upsertPregnancyProfileInState,
  VAULT_SESSION_EVENT_KEY,
  WeeklyCheckInInput,
} from '../database/indexedDb';
import { DEMO_SEED_DATA } from '../database/seedData';
import {
  decryptAndVerifyBackupFile,
  encryptBackupBundle,
  EncryptionVaultMetadata,
  InvalidBackupFileError,
  SaheliEncryptedBackupFile,
  shouldAutoLockForInactivity,
} from './cryptoService';
import { TRANSLATIONS, TranslationDictionary } from '../services/i18n';
import {
  ActiveMode,
  AppointmentStatus,
  BackupImportPreview,
  DoctorAppointment,
  DoctorQuestion,
  HealthRecordItem,
  LanguageCode,
  MedicineDoseLog,
  MenstrualSummary,
  PregnancySummary,
  PrescribedMedicine,
  SaheliBackupBundle,
  SaheliDatabaseState,
  WeeklyCheckIn,
} from '../types';

export type StorageErrorKind = 'quota' | 'write' | 'hydration';

export type StateMutationUpdater = (
  prev: SaheliDatabaseState
) => SaheliDatabaseState;

export interface PendingStateMutation {
  updater: StateMutationUpdater;
  resolve: () => void;
  reject: (err: unknown) => void;
}

export function classifyStorageError(err: unknown): StorageErrorKind {
  if (err instanceof StorageQuotaError) {
    return 'quota';
  }
  return 'write';
}

function isDomainDuplicateError(err: unknown): boolean {
  return (
    err instanceof DuplicateCheckInError ||
    err instanceof DuplicateMedicineError ||
    err instanceof DuplicateDoseLogError ||
    err instanceof DuplicateAppointmentError
  );
}

/**
 * Pure helper to merge queued early mutations safely on top of hydrated state.
 */
export function applyPendingStateMutations(
  hydratedState: SaheliDatabaseState,
  pendingUpdaters: StateMutationUpdater[]
): SaheliDatabaseState {
  return pendingUpdaters.reduce(
    (acc, updater) => updater(acc),
    hydratedState
  );
}

export function validateRestoredBackupBundle(
  bundle: unknown
): bundle is SaheliBackupBundle {
  if (!bundle || typeof bundle !== 'object') return false;
  const candidate = bundle as Partial<SaheliBackupBundle>;
  if (
    candidate.format !== 'saheli-encrypted-backup' ||
    candidate.backupVersion !== 1 ||
    typeof candidate.exportedAtIso !== 'string' ||
    !candidate.data ||
    typeof candidate.data !== 'object'
  ) {
    return false;
  }
  const data = candidate.data as Partial<SaheliBackupBundle['data']>;
  return Boolean(
    data.saheliState &&
    typeof data.saheliState === 'object' &&
    data.saheliState.profile &&
    Array.isArray(data.saheliState.records) &&
    Array.isArray(data.saheliState.reminders) &&
    Array.isArray(data.weeklyCheckIns) &&
    Array.isArray(data.prescribedMedicines) &&
    Array.isArray(data.medicineDoseLogs) &&
    Array.isArray(data.appointments) &&
    Array.isArray(data.doctorQuestions)
  );
}

interface SaheliContextValue {
  state: SaheliDatabaseState;
  weeklyCheckIns: WeeklyCheckIn[];
  prescribedMedicines: PrescribedMedicine[];
  medicineDoseLogs: MedicineDoseLog[];
  appointments: DoctorAppointment[];
  doctorQuestions: DoctorQuestion[];
  loading: boolean;
  storageBackend: StorageBackendType;
  storageError: StorageErrorKind | null;
  clearStorageError: () => void;
  language: LanguageCode;
  t: TranslationDictionary;
  // Phase 3.3 Security & Vault state
  encryptionEnabled: boolean;
  isLocked: boolean;
  isMigrationInterrupted: boolean;
  autoLockMinutes: number;
  lastBackupAt?: string;
  vaultMetadata: EncryptionVaultMetadata | null;
  unlockApp: (passphrase: string) => Promise<void>;
  lockApp: () => void;
  enablePassphraseEncryption: (
    passphrase: string,
    autoLockMins: number
  ) => Promise<EncryptionMigrationResult>;
  updateAutoLockTimeout: (minutes: number) => Promise<void>;
  exportEncryptedBackupFile: (backupPassphrase: string) => Promise<{
    filename: string;
    exportedAtIso: string;
    backupFile: SaheliEncryptedBackupFile;
  }>;
  previewEncryptedBackup: (
    rawJsonText: string,
    backupPassphrase: string
  ) => Promise<BackupImportPreview>;
  confirmRestoreEncryptedBackup: (
    preview: BackupImportPreview
  ) => Promise<void>;
  clearAllUserHealthData: () => Promise<void>;
  // Existing data mutations
  setLanguage: (lang: LanguageCode) => void;
  setActiveMode: (mode: ActiveMode) => void;
  savePregnancyProfile: (input: PregnancyProfileInput) => Promise<void>;
  updatePregnancy: (patch: Partial<PregnancySummary>) => void;
  addWeeklyCheckIn: (input: WeeklyCheckInInput) => Promise<WeeklyCheckIn>;
  editWeeklyCheckIn: (
    id: string,
    input: WeeklyCheckInInput
  ) => Promise<WeeklyCheckIn>;
  removeWeeklyCheckIn: (id: string) => Promise<void>;
  addPrescribedMedicine: (
    input: PrescribedMedicineInput
  ) => Promise<PrescribedMedicine>;
  editPrescribedMedicine: (
    id: string,
    input: PrescribedMedicineInput
  ) => Promise<PrescribedMedicine>;
  discontinueMedicine: (id: string) => Promise<PrescribedMedicine>;
  logMedicineDose: (
    input: RecordMedicineDoseInput
  ) => Promise<MedicineDoseLog>;
  addAppointment: (
    input: DoctorAppointmentInput
  ) => Promise<DoctorAppointment>;
  editAppointment: (
    id: string,
    input: DoctorAppointmentInput
  ) => Promise<DoctorAppointment>;
  changeAppointmentStatus: (
    id: string,
    status: AppointmentStatus
  ) => Promise<DoctorAppointment>;
  saveConsultationNotes: (
    id: string,
    notes: ConsultationNotesInput
  ) => Promise<DoctorAppointment>;
  addDoctorQuestion: (
    appointmentId: string,
    questionText: string
  ) => Promise<DoctorQuestion>;
  editDoctorQuestion: (
    id: string,
    patch: { questionText?: string; discussed?: boolean }
  ) => Promise<DoctorQuestion>;
  updateMenstrual: (patch: Partial<MenstrualSummary>) => void;
  toggleReminder: (reminderId: string) => void;
  addRecord: (record: Omit<HealthRecordItem, 'id' | 'isDemoData'>) => void;
  resetDemoData: () => Promise<void>;
}

const SaheliContext = createContext<SaheliContextValue | null>(null);

type VaultSessionEventType = 'lock' | 'clear' | 'vault-changed';
const VAULT_SESSION_CHANNEL_NAME = 'saheli-offline-vault-session';

export const SaheliProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<SaheliDatabaseState>(DEMO_SEED_DATA);
  const [weeklyCheckIns, setWeeklyCheckIns] = useState<WeeklyCheckIn[]>([]);
  const [prescribedMedicines, setPrescribedMedicines] = useState<
    PrescribedMedicine[]
  >([]);
  const [medicineDoseLogs, setMedicineDoseLogs] = useState<MedicineDoseLog[]>(
    []
  );
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [doctorQuestions, setDoctorQuestions] = useState<DoctorQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [storageBackend, setStorageBackend] =
    useState<StorageBackendType>('IndexedDB');
  const [storageError, setStorageError] = useState<StorageErrorKind | null>(
    null
  );

  // Vault security states
  const [encryptionEnabled, setEncryptionEnabled] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isMigrationInterrupted, setIsMigrationInterrupted] = useState(false);
  const [autoLockMinutes, setAutoLockMinutes] = useState(10);
  const [lastBackupAt, setLastBackupAt] = useState<string | undefined>(
    undefined
  );
  const [vaultMetadata, setVaultMetadata] =
    useState<EncryptionVaultMetadata | null>(null);

  const stateRef = useRef<SaheliDatabaseState>(DEMO_SEED_DATA);
  const isHydratedRef = useRef(false);
  const pendingMutationsRef = useRef<PendingStateMutation[]>([]);
  const saveChainRef = useRef<Promise<void>>(Promise.resolve());
  const lastActivityMsRef = useRef<number>(Date.now());
  const preferredLangRef = useRef<LanguageCode>('en');
  const vaultChannelRef = useRef<BroadcastChannel | null>(null);

  const clearStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

  const enqueueStateSave = useCallback(
    (
      nextState: SaheliDatabaseState,
      rollbackState: SaheliDatabaseState
    ): Promise<void> => {
      const writePromise = saveChainRef.current.then(async () => {
        try {
          await saveSaheliState(nextState);
          setStorageError(null);
        } catch (err) {
          stateRef.current = rollbackState;
          setState(rollbackState);
          setStorageError(classifyStorageError(err));
          throw err;
        }
      });

      saveChainRef.current = writePromise.catch(() => { });
      return writePromise;
    },
    []
  );

  const loadDecryptedCollections = useCallback(async () => {
    const [
      { state: loaded, storageBackend: backend },
      loadedCheckIns,
      loadedMedicines,
      loadedDoseLogs,
      loadedAppointments,
      loadedQuestions,
    ] = await Promise.all([
      loadSaheliState(),
      loadWeeklyCheckIns(),
      loadPrescribedMedicines(),
      loadMedicineDoseLogs(),
      loadDoctorAppointments(),
      loadDoctorQuestions(),
    ]);

    return {
      loaded,
      backend,
      loadedCheckIns,
      loadedMedicines,
      loadedDoseLogs,
      loadedAppointments,
      loadedQuestions,
    };
  }, []);

  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      try {
        const bootstrap = await loadVaultBootstrapInfo();
        if (!active) return;

        setStorageBackend(bootstrap.storageBackend);
        setVaultMetadata(bootstrap.vaultMetadata);
        setLastBackupAt(bootstrap.lastBackupAt);
        setEncryptionEnabled(bootstrap.encryptionEnabled);
        setIsMigrationInterrupted(bootstrap.isMigrationInterrupted);
        if (bootstrap.vaultMetadata) {
          setAutoLockMinutes(bootstrap.vaultMetadata.autoLockMinutes);
          if (bootstrap.vaultMetadata.preferredLanguage) {
            preferredLangRef.current = bootstrap.vaultMetadata.preferredLanguage;
          }
        }

        // If encrypted, stay locked with zero sensitive data in React state
        if (bootstrap.encryptionEnabled) {
          const lockedShell = createEmptyCleanState(preferredLangRef.current);
          stateRef.current = lockedShell;
          isHydratedRef.current = true;
          pendingMutationsRef.current = [];
          setState(lockedShell);
          setWeeklyCheckIns([]);
          setPrescribedMedicines([]);
          setMedicineDoseLogs([]);
          setAppointments([]);
          setDoctorQuestions([]);
          setIsLocked(true);
          setLoading(false);
          return;
        }

        const {
          loaded,
          backend,
          loadedCheckIns,
          loadedMedicines,
          loadedDoseLogs,
          loadedAppointments,
          loadedQuestions,
        } = await loadDecryptedCollections();

        if (!active) return;

        const queued = pendingMutationsRef.current;
        pendingMutationsRef.current = [];
        const mergedState =
          queued.length > 0
            ? applyPendingStateMutations(
              loaded,
              queued.map((item) => item.updater)
            )
            : loaded;

        stateRef.current = mergedState;
        preferredLangRef.current = mergedState.profile.language;
        isHydratedRef.current = true;

        setState(mergedState);
        setWeeklyCheckIns(loadedCheckIns);
        setPrescribedMedicines(loadedMedicines);
        setMedicineDoseLogs(loadedDoseLogs);
        setAppointments(loadedAppointments);
        setDoctorQuestions(loadedQuestions);
        setStorageBackend(backend);
        setIsLocked(false);
        setLoading(false);

        if (queued.length > 0) {
          enqueueStateSave(mergedState, loaded).then(
            () => {
              queued.forEach((item) => item.resolve());
            },
            (err) => {
              queued.forEach((item) => item.reject(err));
            }
          );
        }
      } catch {
        if (!active) return;
        isHydratedRef.current = true;
        setStorageError('hydration');
        setLoading(false);
        const queued = pendingMutationsRef.current;
        pendingMutationsRef.current = [];
        queued.forEach((item) =>
          item.reject(new Error('Storage hydration failed.'))
        );
      }
    };

    void hydrate();

    return () => {
      active = false;
    };
  }, [enqueueStateSave, loadDecryptedCollections]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = state.profile.language;
    }
    preferredLangRef.current = state.profile.language;
  }, [state.profile.language]);

  const resetSensitiveInMemoryState = useCallback(
    (eventType: VaultSessionEventType) => {
      lockVaultSession();
      const lockedShell = createEmptyCleanState(preferredLangRef.current);
      stateRef.current = lockedShell;
      setState(lockedShell);
      setWeeklyCheckIns([]);
      setPrescribedMedicines([]);
      setMedicineDoseLogs([]);
      setAppointments([]);
      setDoctorQuestions([]);
      setStorageError(null);
      if (eventType === 'clear') {
        setVaultMetadata(null);
        setEncryptionEnabled(false);
        setIsMigrationInterrupted(false);
        setLastBackupAt(undefined);
        setIsLocked(false);
      } else {
        setIsLocked(true);
      }
    },
    []
  );

  const notifyVaultSessionEvent = useCallback(
    (type: VaultSessionEventType) => {
      const event = {
        type,
        id:
          typeof crypto !== 'undefined' &&
            typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      };
      vaultChannelRef.current?.postMessage(event);
      try {
        window.localStorage.setItem(VAULT_SESSION_EVENT_KEY, JSON.stringify(event));
        window.localStorage.removeItem(VAULT_SESSION_EVENT_KEY);
      } catch {
        // BroadcastChannel remains the primary cross-tab signal when storage is unavailable.
      }
    },
    []
  );

  const lockApp = useCallback(() => {
    resetSensitiveInMemoryState('lock');
    notifyVaultSessionEvent('lock');
  }, [notifyVaultSessionEvent, resetSensitiveInMemoryState]);

  useEffect(() => {
    const handleSessionEvent = async (eventType: VaultSessionEventType) => {
      if (eventType === 'vault-changed') {
        try {
          const bootstrap = await loadVaultBootstrapInfo();
          if (!bootstrap.encryptionEnabled || !bootstrap.vaultMetadata) return;
          setStorageBackend(bootstrap.storageBackend);
          setVaultMetadata(bootstrap.vaultMetadata);
          setAutoLockMinutes(bootstrap.vaultMetadata.autoLockMinutes);
          setLastBackupAt(bootstrap.lastBackupAt);
          setIsMigrationInterrupted(bootstrap.isMigrationInterrupted);
          setEncryptionEnabled(true);
          resetSensitiveInMemoryState('lock');
        } catch {
          resetSensitiveInMemoryState('lock');
          setStorageError('hydration');
        }
        return;
      }
      resetSensitiveInMemoryState(eventType);
    };

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(VAULT_SESSION_CHANNEL_NAME);
        vaultChannelRef.current = channel;
        channel.onmessage = (event: MessageEvent<unknown>) => {
          if (
            event.data &&
            typeof event.data === 'object' &&
            ((event.data as { type?: unknown }).type === 'lock' ||
              (event.data as { type?: unknown }).type === 'clear' ||
              (event.data as { type?: unknown }).type === 'vault-changed')
          ) {
            handleSessionEvent((event.data as { type: VaultSessionEventType }).type);
          }
        };
      } catch {
        channel = null;
      }
    }

    const handleStorageEvent = (event: StorageEvent) => {
      if (event.key !== VAULT_SESSION_EVENT_KEY || !event.newValue) return;
      try {
        const signal = JSON.parse(event.newValue) as { type?: unknown };
        if (
          signal.type === 'lock' ||
          signal.type === 'clear' ||
          signal.type === 'vault-changed'
        ) {
          handleSessionEvent(signal.type);
        }
      } catch {
        // Ignore malformed, non-sensitive cross-tab signals.
      }
    };

    window.addEventListener('storage', handleStorageEvent);
    return () => {
      window.removeEventListener('storage', handleStorageEvent);
      channel?.close();
      if (vaultChannelRef.current === channel) {
        vaultChannelRef.current = null;
      }
    };
  }, [resetSensitiveInMemoryState]);

  // Inactivity Auto-Lock Monitor (active only when encryption is enabled & unlocked)
  useEffect(() => {
    if (!encryptionEnabled || isLocked || autoLockMinutes <= 0) {
      return;
    }

    lastActivityMsRef.current = Date.now();
    const bumpActivity = () => {
      lastActivityMsRef.current = Date.now();
    };

    const events = ['pointerdown', 'keydown', 'touchstart', 'input'] as const;
    events.forEach((evt) =>
      window.addEventListener(evt, bumpActivity, { passive: true })
    );

    const checkIdle = () => {
      if (
        shouldAutoLockForInactivity(
          lastActivityMsRef.current,
          Date.now(),
          autoLockMinutes
        )
      ) {
        lockApp();
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkIdle();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    const intervalId = window.setInterval(checkIdle, 5000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, bumpActivity));
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(intervalId);
    };
  }, [autoLockMinutes, encryptionEnabled, isLocked, lockApp]);

  const unlockApp = useCallback(
    async (passphrase: string): Promise<void> => {
      const updatedMeta = await unlockVaultWithPassphrase(passphrase);
      const {
        loaded,
        backend,
        loadedCheckIns,
        loadedMedicines,
        loadedDoseLogs,
        loadedAppointments,
        loadedQuestions,
      } = await loadDecryptedCollections();

      stateRef.current = loaded;
      preferredLangRef.current = loaded.profile.language;
      lastActivityMsRef.current = Date.now();

      setState(loaded);
      setWeeklyCheckIns(loadedCheckIns);
      setPrescribedMedicines(loadedMedicines);
      setMedicineDoseLogs(loadedDoseLogs);
      setAppointments(loadedAppointments);
      setDoctorQuestions(loadedQuestions);
      setStorageBackend(backend);
      setVaultMetadata(updatedMeta);
      setAutoLockMinutes(updatedMeta.autoLockMinutes);
      setLastBackupAt(updatedMeta.lastBackupAt);
      setEncryptionEnabled(true);
      setIsMigrationInterrupted(false);
      setIsLocked(false);
      setStorageError(null);
    },
    [loadDecryptedCollections]
  );

  const enablePassphraseEncryption = useCallback(
    async (
      passphrase: string,
      autoLockMins: number
    ): Promise<EncryptionMigrationResult> => {
      try {
        const result = await enableEncryptionWithMigration({
          passphrase,
          autoLockMinutes: autoLockMins,
          preferredLanguage: stateRef.current.profile.language,
        });
        lastActivityMsRef.current = Date.now();
        setVaultMetadata(result.metadata);
        setAutoLockMinutes(result.metadata.autoLockMinutes);
        setEncryptionEnabled(true);
        setIsMigrationInterrupted(false);
        setIsLocked(false);
        setStorageError(null);
        notifyVaultSessionEvent('vault-changed');
        return result;
      } catch (err) {
        const bootstrap = await loadVaultBootstrapInfo().catch(() => null);
        if (bootstrap) {
          setVaultMetadata(bootstrap.vaultMetadata);
          setEncryptionEnabled(bootstrap.encryptionEnabled);
          setIsMigrationInterrupted(bootstrap.isMigrationInterrupted);
        }
        throw err;
      }
    },
    [notifyVaultSessionEvent]
  );

  const updateAutoLockTimeout = useCallback(
    async (minutes: number): Promise<void> => {
      const updated = await updateVaultAutoLockMinutes(minutes);
      setAutoLockMinutes(Math.max(0, Math.floor(minutes)));
      if (updated) {
        setVaultMetadata(updated);
      }
      lastActivityMsRef.current = Date.now();
    },
    []
  );

  const exportEncryptedBackupFile = useCallback(
    async (backupPassphrase: string) => {
      const bundle = await buildFullBackupBundle();
      const backupFile = await encryptBackupBundle(
        bundle,
        backupPassphrase,
        bundle.exportedAtIso
      );
      await recordLastBackupTimestamp(bundle.exportedAtIso);
      setLastBackupAt(bundle.exportedAtIso);
      const filename = `saheli-encrypted-backup-${bundle.exportedAtIso.slice(0, 10)}.json`;
      return {
        filename,
        exportedAtIso: bundle.exportedAtIso,
        backupFile,
      };
    },
    []
  );

  const previewEncryptedBackup = useCallback(
    async (
      rawJsonText: string,
      backupPassphrase: string
    ): Promise<BackupImportPreview> => {
      const decrypted = await decryptAndVerifyBackupFile<unknown>(
        rawJsonText,
        backupPassphrase
      );
      if (!validateRestoredBackupBundle(decrypted)) {
        throw new InvalidBackupFileError(
          'Decrypted backup does not match expected Saheli backup schema.'
        );
      }
      return {
        bundle: decrypted,
        profileName:
          decrypted.data.saheliState.pregnancyProfile?.fullName ?? null,
      };
    },
    []
  );

  const confirmRestoreEncryptedBackup = useCallback(
    async (preview: BackupImportPreview): Promise<void> => {
      await restoreFromBackupBundle(preview.bundle);
      const {
        loaded,
        backend,
        loadedCheckIns,
        loadedMedicines,
        loadedDoseLogs,
        loadedAppointments,
        loadedQuestions,
      } = await loadDecryptedCollections();

      stateRef.current = loaded;
      preferredLangRef.current = loaded.profile.language;
      setState(loaded);
      setWeeklyCheckIns(loadedCheckIns);
      setPrescribedMedicines(loadedMedicines);
      setMedicineDoseLogs(loadedDoseLogs);
      setAppointments(loadedAppointments);
      setDoctorQuestions(loadedQuestions);
      setStorageBackend(backend);
      setStorageError(null);
      if (encryptionEnabled) notifyVaultSessionEvent('lock');
    },
    [encryptionEnabled, loadDecryptedCollections, notifyVaultSessionEvent]
  );

  const clearAllUserHealthData = useCallback(async (): Promise<void> => {
    let clean: SaheliDatabaseState;
    try {
      clean = await clearAllUserData();
    } catch (error) {
      const cleanMemoryState = createEmptyCleanState(preferredLangRef.current);
      stateRef.current = cleanMemoryState;
      setState(cleanMemoryState);
      setWeeklyCheckIns([]);
      setPrescribedMedicines([]);
      setMedicineDoseLogs([]);
      setAppointments([]);
      setDoctorQuestions([]);
      setStorageError('write');
      if (encryptionEnabled) setIsLocked(true);
      throw error;
    }
    stateRef.current = clean;
    setState(clean);
    setWeeklyCheckIns([]);
    setPrescribedMedicines([]);
    setMedicineDoseLogs([]);
    setAppointments([]);
    setDoctorQuestions([]);
    setVaultMetadata(null);
    setEncryptionEnabled(false);
    setIsLocked(false);
    setIsMigrationInterrupted(false);
    setLastBackupAt(undefined);
    setStorageError(null);
    notifyVaultSessionEvent('clear');
  }, [encryptionEnabled, notifyVaultSessionEvent]);

  const commitState = useCallback(
    (updater: StateMutationUpdater): Promise<void> => {
      if (!isHydratedRef.current) {
        const optimistic = updater(stateRef.current);
        stateRef.current = optimistic;
        setState(optimistic);
        return new Promise<void>((resolve, reject) => {
          pendingMutationsRef.current.push({ updater, resolve, reject });
        });
      }

      const prevSnapshot = stateRef.current;
      const next = updater(prevSnapshot);
      stateRef.current = next;
      setState(next);

      // While vault is locked, allow UI language switch in memory without writing over encrypted storage
      if (isLocked) {
        return Promise.resolve();
      }

      return enqueueStateSave(next, prevSnapshot);
    },
    [enqueueStateSave, isLocked]
  );

  const runAsyncStorageAction = useCallback(
    async <T,>(action: () => Promise<T>): Promise<T> => {
      try {
        const res = await action();
        setStorageError(null);
        return res;
      } catch (err) {
        if (!isDomainDuplicateError(err)) {
          setStorageError(classifyStorageError(err));
        }
        throw err;
      }
    },
    []
  );

  const setLanguage = useCallback(
    (language: LanguageCode) => {
      commitState((prev) => updateProfileInState(prev, { language })).catch(
        () => { }
      );
    },
    [commitState]
  );

  const setActiveMode = useCallback(
    (activeMode: ActiveMode) => {
      commitState((prev) => updateProfileInState(prev, { activeMode })).catch(
        () => { }
      );
    },
    [commitState]
  );

  const savePregnancyProfile = useCallback(
    (input: PregnancyProfileInput): Promise<void> => {
      return commitState((prev) => upsertPregnancyProfileInState(prev, input));
    },
    [commitState]
  );

  const updatePregnancy = useCallback(
    (patch: Partial<PregnancySummary>) => {
      commitState((prev) => updatePregnancyInState(prev, patch)).catch(
        () => { }
      );
    },
    [commitState]
  );

  const updateMenstrual = useCallback(
    (patch: Partial<MenstrualSummary>) => {
      commitState((prev) => updateMenstrualInState(prev, patch)).catch(
        () => { }
      );
    },
    [commitState]
  );

  const toggleReminder = useCallback(
    (reminderId: string) => {
      commitState((prev) => toggleReminderInState(prev, reminderId)).catch(
        () => { }
      );
    },
    [commitState]
  );

  const addRecord = useCallback(
    (record: Omit<HealthRecordItem, 'id' | 'isDemoData'>) => {
      const recordId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? `rec-${crypto.randomUUID()}`
          : `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const fullRecord: HealthRecordItem = {
        ...record,
        id: recordId,
        isDemoData: true,
      };
      commitState((prev) => addRecordInState(prev, fullRecord)).catch(
        () => { }
      );
    },
    [commitState]
  );

  const addWeeklyCheckIn = useCallback(
    (input: WeeklyCheckInInput): Promise<WeeklyCheckIn> =>
      runAsyncStorageAction(async () => {
        const created = await createWeeklyCheckIn(input);
        setWeeklyCheckIns((prev) =>
          sortWeeklyCheckInsNewestFirst([created, ...prev])
        );
        return created;
      }),
    [runAsyncStorageAction]
  );

  const editWeeklyCheckIn = useCallback(
    (id: string, input: WeeklyCheckInInput): Promise<WeeklyCheckIn> =>
      runAsyncStorageAction(async () => {
        const updated = await updateWeeklyCheckIn(id, input);
        setWeeklyCheckIns((prev) =>
          sortWeeklyCheckInsNewestFirst(
            prev.map((item) => (item.id === id ? updated : item))
          )
        );
        return updated;
      }),
    [runAsyncStorageAction]
  );

  const removeWeeklyCheckIn = useCallback(
    (id: string): Promise<void> =>
      runAsyncStorageAction(async () => {
        await deleteWeeklyCheckIn(id);
        setWeeklyCheckIns((prev) => prev.filter((item) => item.id !== id));
      }),
    [runAsyncStorageAction]
  );

  const addPrescribedMedicine = useCallback(
    (input: PrescribedMedicineInput): Promise<PrescribedMedicine> =>
      runAsyncStorageAction(async () => {
        const created = await createPrescribedMedicine(input);
        setPrescribedMedicines((prev) =>
          sortMedicinesNewestFirst([created, ...prev])
        );
        return created;
      }),
    [runAsyncStorageAction]
  );

  const editPrescribedMedicine = useCallback(
    (id: string, input: PrescribedMedicineInput): Promise<PrescribedMedicine> =>
      runAsyncStorageAction(async () => {
        const updated = await updatePrescribedMedicine(id, input);
        setPrescribedMedicines((prev) =>
          sortMedicinesNewestFirst(
            prev.map((item) => (item.id === id ? updated : item))
          )
        );
        return updated;
      }),
    [runAsyncStorageAction]
  );

  const discontinueMedicine = useCallback(
    (id: string): Promise<PrescribedMedicine> =>
      runAsyncStorageAction(async () => {
        const updated = await discontinuePrescribedMedicine(id);
        setPrescribedMedicines((prev) =>
          sortMedicinesNewestFirst(
            prev.map((item) => (item.id === id ? updated : item))
          )
        );
        return updated;
      }),
    [runAsyncStorageAction]
  );

  const logMedicineDose = useCallback(
    (input: RecordMedicineDoseInput): Promise<MedicineDoseLog> =>
      runAsyncStorageAction(async () => {
        const created = await recordMedicineDose(input);
        setMedicineDoseLogs((prev) =>
          sortDoseLogsNewestFirst([created, ...prev])
        );
        return created;
      }),
    [runAsyncStorageAction]
  );

  const addAppointment = useCallback(
    (input: DoctorAppointmentInput): Promise<DoctorAppointment> =>
      runAsyncStorageAction(async () => {
        const created = await createDoctorAppointment(input);
        setAppointments((prev) => [created, ...prev]);
        return created;
      }),
    [runAsyncStorageAction]
  );

  const editAppointment = useCallback(
    (id: string, input: DoctorAppointmentInput): Promise<DoctorAppointment> =>
      runAsyncStorageAction(async () => {
        const updated = await updateDoctorAppointment(id, input);
        setAppointments((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
        return updated;
      }),
    [runAsyncStorageAction]
  );

  const changeAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus): Promise<DoctorAppointment> =>
      runAsyncStorageAction(async () => {
        const updated = await updateAppointmentStatus(id, status);
        setAppointments((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
        return updated;
      }),
    [runAsyncStorageAction]
  );

  const saveConsultationNotes = useCallback(
    (id: string, notes: ConsultationNotesInput): Promise<DoctorAppointment> =>
      runAsyncStorageAction(async () => {
        const updated = await saveAppointmentConsultationNotes(id, notes);
        setAppointments((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
        return updated;
      }),
    [runAsyncStorageAction]
  );

  const addDoctorQuestion = useCallback(
    (appointmentId: string, questionText: string): Promise<DoctorQuestion> =>
      runAsyncStorageAction(async () => {
        const created = await createDoctorQuestion(appointmentId, questionText);
        setDoctorQuestions((prev) => [...prev, created]);
        return created;
      }),
    [runAsyncStorageAction]
  );

  const editDoctorQuestion = useCallback(
    (
      id: string,
      patch: { questionText?: string; discussed?: boolean }
    ): Promise<DoctorQuestion> =>
      runAsyncStorageAction(async () => {
        const updated = await updateDoctorQuestion(id, patch);
        setDoctorQuestions((prev) =>
          prev.map((q) => (q.id === id ? updated : q))
        );
        return updated;
      }),
    [runAsyncStorageAction]
  );

  const resetDemoData = useCallback(
    () =>
      runAsyncStorageAction(async () => {
        const fresh = await resetDemoDatabase();
        stateRef.current = fresh;
        setState(fresh);
        setWeeklyCheckIns([]);
        setPrescribedMedicines([]);
        setMedicineDoseLogs([]);
        setAppointments([]);
        setDoctorQuestions([]);
      }),
    [runAsyncStorageAction]
  );

  const language = state.profile.language;
  const t = TRANSLATIONS[language];

  const contextValue = useMemo<SaheliContextValue>(
    () => ({
      state,
      weeklyCheckIns,
      prescribedMedicines,
      medicineDoseLogs,
      appointments,
      doctorQuestions,
      loading,
      storageBackend,
      storageError,
      clearStorageError,
      language,
      t,
      encryptionEnabled,
      isLocked,
      isMigrationInterrupted,
      autoLockMinutes,
      lastBackupAt,
      vaultMetadata,
      unlockApp,
      lockApp,
      enablePassphraseEncryption,
      updateAutoLockTimeout,
      exportEncryptedBackupFile,
      previewEncryptedBackup,
      confirmRestoreEncryptedBackup,
      clearAllUserHealthData,
      setLanguage,
      setActiveMode,
      savePregnancyProfile,
      updatePregnancy,
      addWeeklyCheckIn,
      editWeeklyCheckIn,
      removeWeeklyCheckIn,
      addPrescribedMedicine,
      editPrescribedMedicine,
      discontinueMedicine,
      logMedicineDose,
      addAppointment,
      editAppointment,
      changeAppointmentStatus,
      saveConsultationNotes,
      addDoctorQuestion,
      editDoctorQuestion,
      updateMenstrual,
      toggleReminder,
      addRecord,
      resetDemoData,
    }),
    [
      state,
      weeklyCheckIns,
      prescribedMedicines,
      medicineDoseLogs,
      appointments,
      doctorQuestions,
      loading,
      storageBackend,
      storageError,
      clearStorageError,
      language,
      t,
      encryptionEnabled,
      isLocked,
      isMigrationInterrupted,
      autoLockMinutes,
      lastBackupAt,
      vaultMetadata,
      unlockApp,
      lockApp,
      enablePassphraseEncryption,
      updateAutoLockTimeout,
      exportEncryptedBackupFile,
      previewEncryptedBackup,
      confirmRestoreEncryptedBackup,
      clearAllUserHealthData,
      setLanguage,
      setActiveMode,
      savePregnancyProfile,
      updatePregnancy,
      addWeeklyCheckIn,
      editWeeklyCheckIn,
      removeWeeklyCheckIn,
      addPrescribedMedicine,
      editPrescribedMedicine,
      discontinueMedicine,
      logMedicineDose,
      addAppointment,
      editAppointment,
      changeAppointmentStatus,
      saveConsultationNotes,
      addDoctorQuestion,
      editDoctorQuestion,
      updateMenstrual,
      toggleReminder,
      addRecord,
      resetDemoData,
    ]
  );

  return (
    <SaheliContext.Provider value={contextValue}>
      {children}
    </SaheliContext.Provider>
  );
};

export function useSaheliContext(): SaheliContextValue {
  const ctx = useContext(SaheliContext);
  if (!ctx) {
    throw new Error('useSaheliContext must be used inside SaheliProvider');
  }
  return ctx;
}
