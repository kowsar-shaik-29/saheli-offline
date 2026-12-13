import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';

if (!globalThis.crypto || !globalThis.crypto.subtle) {
  Object.defineProperty(globalThis, 'crypto', {
    value: webcrypto,
    configurable: true,
  });
}

const require = createRequire(import.meta.url);
const esbuild = require('esbuild');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'saheli-enc-unit-'));
const bundlePath = path.join(tmpDir, 'encryption-bundle.cjs');
const secondBundlePath = path.join(tmpDir, 'encryption-bundle-second-tab.cjs');

await esbuild.build({
  stdin: {
    contents: `
      export * from './src/services/cryptoService.ts';
      export * from './src/database/indexedDb.ts';
      export { validateRestoredBackupBundle } from './src/services/appContext.tsx';
      export { DEMO_SEED_DATA } from './src/database/seedData.ts';
      export { TRANSLATIONS } from './src/services/i18n.ts';
    `,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: bundlePath,
  logLevel: 'silent',
});

const mod = require(bundlePath);
fs.copyFileSync(bundlePath, secondBundlePath);
const secondTabMod = require(secondBundlePath);

test.after(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      store.set(k, String(v));
    },
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
    _raw: store,
  };
}

function createMockIndexedDb() {
  const stores = new Map();
  let version = 0;

  function getStoreData(name) {
    if (!stores.has(name)) {
      stores.set(name, {
        keyPath: name === 'app_state' ? null : 'id',
        records: new Map(),
      });
    }
    return stores.get(name);
  }

  function createFakeDb() {
    return {
      version,
      objectStoreNames: { contains: (n) => stores.has(n) },
      createObjectStore: (n, opts) => {
        stores.set(n, { keyPath: opts?.keyPath ?? null, records: new Map() });
        return { createIndex: () => {} };
      },
      close: () => {},
      transaction: (storeNames) => {
        const names = Array.isArray(storeNames) ? storeNames : [storeNames];
        const snapshot = new Map();
        for (const n of names) {
          snapshot.set(
            n,
            structuredClone(Array.from(getStoreData(n).records.entries()))
          );
        }
        const tx = {
          error: null,
          oncomplete: null,
          onerror: null,
          onabort: null,
          _aborted: false,
          _pendingOps: 0,
          _scheduled: false,
          abort() {
            if (tx._aborted) return;
            tx._aborted = true;
            for (const [n, entries] of snapshot.entries()) {
              getStoreData(n).records = new Map(entries);
            }
            queueMicrotask(() => tx.onabort?.());
          },
        };

        function checkDone() {
          if (tx._scheduled || tx._aborted) return;
          tx._scheduled = true;
          queueMicrotask(() => {
            if (tx._aborted) return;
            if (tx._pendingOps > 0) {
              tx._scheduled = false;
              checkDone();
              return;
            }
            tx.oncomplete?.();
          });
        }

        function wrap(fn) {
          tx._pendingOps += 1;
          const req = {
            result: undefined,
            error: null,
            onsuccess: null,
            onerror: null,
          };
          queueMicrotask(() => {
            if (tx._aborted) {
              tx._pendingOps -= 1;
              return;
            }
            try {
              req.result = fn();
              tx._pendingOps -= 1;
              req.onsuccess?.();
              checkDone();
            } catch (err) {
              req.error = err;
              tx._pendingOps -= 1;
              req.onerror?.();
            }
          });
          checkDone();
          return req;
        }

        tx.objectStore = (n) => {
          const def = getStoreData(n);
          return {
            get: (k) => wrap(() => structuredClone(def.records.get(k))),
            getAll: () =>
              wrap(() =>
                Array.from(def.records.values()).map((v) => structuredClone(v))
              ),
            put: (v, k) =>
              wrap(() => {
                const key = def.keyPath ? v[def.keyPath] : k;
                def.records.set(key, structuredClone(v));
                return key;
              }),
            add: (v, k) =>
              wrap(() => {
                const key = def.keyPath ? v[def.keyPath] : k;
                if (def.records.has(key)) {
                  throw Object.assign(new Error('Exists'), {
                    name: 'ConstraintError',
                  });
                }
                def.records.set(key, structuredClone(v));
                return key;
              }),
            delete: (k) =>
              wrap(() => {
                def.records.delete(k);
              }),
            clear: () =>
              wrap(() => {
                def.records.clear();
              }),
            index: (idxName) => ({
              get: (key) =>
                wrap(() => {
                  const vals = Array.from(def.records.values());
                  if (idxName === 'by_profile_date' && Array.isArray(key)) {
                    return structuredClone(
                      vals.find(
                        (r) =>
                          r.pregnancyProfileId === key[0] &&
                          r.checkInDate === key[1]
                      )
                    );
                  }
                  if (idxName === 'by_med_slot' && Array.isArray(key)) {
                    return structuredClone(
                      vals.find(
                        (r) =>
                          r.medicineId === key[0] &&
                          r.scheduledDate === key[1] &&
                          r.scheduledTime === key[2]
                      )
                    );
                  }
                  return undefined;
                }),
            }),
          };
        };
        return tx;
      },
    };
  }

  return {
    stores,
    indexedDB: {
      open: (_name, reqVer) => {
        const req = {
          result: null,
          error: null,
          onsuccess: null,
          onerror: null,
          onupgradeneeded: null,
          onblocked: null,
        };
        queueMicrotask(() => {
          const db = createFakeDb();
          req.result = db;
          if (version < reqVer) {
            version = reqVer;
            db.version = reqVer;
            req.onupgradeneeded?.();
          }
          req.onsuccess?.();
        });
        return req;
      },
    },
  };
}

test('1-6. AES-GCM encryption, random IV, distinct ciphertext, wrong passphrase, corrupted ciphertext, and metadata validation', async () => {
  await assert.rejects(
    () =>
      mod.createVaultMetadataWithKey({
        passphrase: 'short',
        autoLockMinutes: 10,
        iterations: 5000,
      }),
    (error) => error instanceof mod.InvalidPassphraseError
  );
  const { metadata, key } = await mod.createVaultMetadataWithKey({
    passphrase: 'correct-horse-battery-staple',
    autoLockMinutes: 10,
    iterations: 5000,
  });

  assert.equal(mod.validateVaultMetadata(metadata), true);
  assert.equal(key.extractable, false);
  assert.equal(mod.validateVaultMetadata({ ...metadata, iterations: 100 }), false);
  assert.equal(
    mod.validateVaultMetadata({ ...metadata, iterations: 2000001 }),
    false
  );
  assert.equal(
    mod.validateVaultMetadata({ ...metadata, iterations: 5000.5 }),
    false
  );
  assert.equal(mod.validateVaultMetadata({ ...metadata, kdf: 'MD5' }), false);
  await assert.rejects(
    () => mod.deriveAesGcmKey('test-passphrase', metadata.salt, 2000001),
    (error) => error instanceof mod.CorruptedEncryptedDataError
  );

  const payload = { secret: 'Fictional pregnancy profile', week: 20 };
  const enc1 = await mod.encryptJson(key, payload, 'ctx-a');
  const enc2 = await mod.encryptJson(key, payload, 'ctx-a');

  // Random IV & different ciphertext on identical plaintext
  assert.notEqual(enc1.iv, enc2.iv);
  assert.notEqual(enc1.ciphertext, enc2.ciphertext);
  assert.equal(mod.base64ToUint8(enc1.iv).length, 12);

  // Successful decrypt
  const dec = await mod.decryptJson(key, enc1, 'ctx-a');
  assert.deepEqual(dec, payload);

  // Context mismatch fails AAD check
  await assert.rejects(
    () => mod.decryptJson(key, enc1, 'ctx-wrong'),
    (e) => e instanceof mod.CorruptedEncryptedDataError
  );

  // Corrupted ciphertext fails GCM auth tag
  const tamperedBytes = mod.base64ToUint8(enc1.ciphertext);
  tamperedBytes[0] ^= 0xff;
  const corrupted = {
    ...enc1,
    ciphertext: mod.uint8ToBase64(tamperedBytes),
  };
  await assert.rejects(
    () => mod.decryptJson(key, corrupted, 'ctx-a'),
    (e) => e instanceof mod.InvalidPassphraseError
  );

  // Incorrect passphrase rejected on key verifier
  await assert.rejects(
    () => mod.verifyPassphraseForVault('wrong-passphrase-123', metadata),
    (e) => e instanceof mod.InvalidPassphraseError
  );

  // Correct passphrase accepted
  const verifiedKey = await mod.verifyPassphraseForVault(
    'correct-horse-battery-staple',
    metadata
  );
  assert.deepEqual(await mod.decryptJson(verifiedKey, enc2, 'ctx-a'), payload);
});

test('7-10. First-time encryption migration, interrupted migration recovery, record preservation, and locked access denial', async () => {
  const mock = createMockIndexedDb();
  const ls = createMemoryStorage();
  globalThis.window = { indexedDB: mock.indexedDB, localStorage: ls };
  mod.resetStorageCoordinatorForTesting();

  // Populate unencrypted records across all 6 stores first
  const { state } = await mod.loadSaheliState();
  const withProf = mod.upsertPregnancyProfileInState(state, {
    fullName: 'Encrypted Meera (Demo)',
    dateOfBirth: '1996-05-14',
    lmpDate: '2026-07-01',
    additionalNotes: 'Sensitive demo note',
  });
  await mod.saveSaheliState(withProf);
  const checkIn = await mod.createWeeklyCheckIn({
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: '2026-12-01',
    pregnancyWeek: 21,
    mood: 'calm',
    energyLevel: 'moderate',
    sleepQuality: 'good',
    symptoms: ['fatigue'],
    symptomDescription: 'Mild evening fatigue',
    notes: 'Secret symptom journal',
  });
  const med = await mod.createPrescribedMedicine({
    medicineName: 'Secret Prenatal Rx (Demo)',
    dosageInstructions: '1 tablet daily',
    frequency: 'once_daily',
    reminderTimes: ['09:00'],
    startDate: '2026-12-01',
  });
  await mod.recordMedicineDose({
    medicine: med,
    scheduledDate: '2026-12-02',
    scheduledTime: '09:00',
    action: 'taken',
    notes: 'Secret dose journal',
  });
  const appt = await mod.createDoctorAppointment({
    title: 'Private Ultrasound Review (Demo)',
    clinicianName: 'Dr. Kavita',
    clinicName: 'Asha Clinic',
    appointmentDate: '2026-12-20',
    appointmentTime: '10:30',
    location: 'Room 4',
    appointmentType: 'ultrasound_scan',
  });
  const question = await mod.createDoctorQuestion(
    appt.id,
    'Confidential doctor question?'
  );

  // Simulate interrupted migration right after staging
  await assert.rejects(
    () =>
      mod.enableEncryptionWithMigration({
        passphrase: 'strong-vault-passphrase',
        autoLockMinutes: 5,
        iterations: 5000,
        interruptAfterStagingForTesting: true,
      }),
    (e) => e instanceof mod.StorageWriteError
  );

  // Simulate lock/reload while migrationState === 'in_progress'
  mod.lockVaultSession();
  const bootstrapInterrupted = await mod.loadVaultBootstrapInfo();
  assert.equal(bootstrapInterrupted.encryptionEnabled, true);
  assert.equal(bootstrapInterrupted.isMigrationInterrupted, true);

  // Unlock automatically resumes and completes migration
  const resumedMeta = await mod.unlockVaultWithPassphrase(
    'strong-vault-passphrase'
  );
  assert.equal(resumedMeta.migrationState, 'completed');

  const bootstrapDone = await mod.loadVaultBootstrapInfo();
  assert.equal(bootstrapDone.isMigrationInterrupted, false);

  // Verify ALL plaintext sensitive fields are gone at rest inside IndexedDB stores!
  const rawKvState = mock.stores
    .get('app_state')
    .records.get('saheli_state_v1');
  assert.equal(mod.isEncryptedEnvelope(rawKvState), true);
  assert.equal(JSON.stringify(rawKvState).includes('Encrypted Meera'), false);

  const rawCheckIn = mock.stores
    .get('weekly_check_ins')
    .records.get(checkIn.id);
  assert.equal(mod.isEncryptedEntityRow(rawCheckIn), true);
  assert.equal(
    JSON.stringify(rawCheckIn).includes('Secret symptom journal'),
    false
  );
  assert.equal(rawCheckIn.checkInDate, undefined);

  const rawMed = mock.stores
    .get('prescribed_medicines')
    .records.get(med.id);
  assert.equal(mod.isEncryptedEntityRow(rawMed), true);
  assert.equal(
    JSON.stringify(rawMed).includes('Secret Prenatal Rx'),
    false
  );

  const rawAppt = mock.stores
    .get('doctor_appointments')
    .records.get(appt.id);
  assert.equal(mod.isEncryptedEntityRow(rawAppt), true);
  assert.equal(
    JSON.stringify(rawAppt).includes('Private Ultrasound Review'),
    false
  );

  const rawDoseLog = mock.stores
    .get('medicine_dose_logs')
    .records.get(
      Array.from(mock.stores.get('medicine_dose_logs').records.keys())[0]
    );
  assert.equal(mod.isEncryptedEntityRow(rawDoseLog), true);
  assert.equal(JSON.stringify(rawDoseLog).includes('Secret dose journal'), false);

  const rawQuestion = mock.stores
    .get('doctor_questions')
    .records.get(question.id);
  assert.equal(mod.isEncryptedEntityRow(rawQuestion), true);
  assert.equal(
    JSON.stringify(rawQuestion).includes('Confidential doctor question?'),
    false
  );
  const serializedIdb = JSON.stringify(
    Array.from(mock.stores.entries()).map(([name, store]) => [
      name,
      Array.from(store.records.entries()),
    ])
  );
  assert.equal(serializedIdb.includes('strong-vault-passphrase'), false);

  // While unlocked, all records load accurately
  assert.equal(
    (await mod.loadSaheliState()).state.pregnancyProfile.fullName,
    'Encrypted Meera (Demo)'
  );
  assert.equal((await mod.loadWeeklyCheckIns())[0].notes, 'Secret symptom journal');
  assert.equal((await mod.loadPrescribedMedicines()).length, 1);
  assert.equal((await mod.loadMedicineDoseLogs()).length, 1);
  assert.equal((await mod.loadDoctorAppointments()).length, 1);
  assert.equal((await mod.loadDoctorQuestions()).length, 1);

  // Locked state prevents access to ANY sensitive records
  mod.lockVaultSession();
  await assert.rejects(
    () => mod.loadSaheliState(),
    (e) => e instanceof mod.VaultLockedError
  );
  await assert.rejects(
    () => mod.loadWeeklyCheckIns(),
    (e) => e instanceof mod.VaultLockedError
  );
  await assert.rejects(
    () => mod.loadPrescribedMedicines(),
    (e) => e instanceof mod.VaultLockedError
  );
  await assert.rejects(
    () => mod.loadMedicineDoseLogs(),
    (e) => e instanceof mod.VaultLockedError
  );
  await assert.rejects(
    () => mod.loadDoctorAppointments(),
    (e) => e instanceof mod.VaultLockedError
  );
  await assert.rejects(
    () => mod.loadDoctorQuestions(),
    (e) => e instanceof mod.VaultLockedError
  );

  // Wrong passphrase fails unlock while keeping data intact
  await assert.rejects(
    () => mod.unlockVaultWithPassphrase('wrong-passphrase'),
    (e) => e instanceof mod.InvalidPassphraseError
  );

  // Unlocking again restores access and lets new encrypted writes check duplicates accurately
  await mod.unlockVaultWithPassphrase('strong-vault-passphrase');
  await assert.rejects(
    () =>
      mod.createWeeklyCheckIn({
        pregnancyProfileId: 'pregnancy-profile-primary',
        checkInDate: '2026-12-01',
        pregnancyWeek: 21,
        mood: 'happy',
        energyLevel: 'high',
        sleepQuality: 'good',
        symptoms: ['none'],
        symptomDescription: '',
        notes: 'Duplicate date while encrypted',
      }),
    (e) => e instanceof mod.DuplicateCheckInError
  );

});

test('11. Auto-lock inactivity helper respects configurable minutes', () => {
  const start = 1_700_000_000_000;
  assert.equal(mod.shouldAutoLockForInactivity(start, start + 4 * 60_000, 5), false);
  assert.equal(mod.shouldAutoLockForInactivity(start, start + 5 * 60_000, 5), true);
  assert.equal(mod.shouldAutoLockForInactivity(start, start + 120 * 60_000, 0), false);
});

test('Encrypted vault reads reject plaintext app state and collection records', async () => {
  const mock = createMockIndexedDb();
  globalThis.window = {
    indexedDB: mock.indexedDB,
    localStorage: createMemoryStorage(),
  };
  mod.resetStorageCoordinatorForTesting();

  await mod.loadSaheliState();
  await mod.enableEncryptionWithMigration({
    passphrase: 'vault-pass-plaintext-check',
    autoLockMinutes: 10,
    iterations: 5000,
  });
  const checkIn = await mod.createWeeklyCheckIn({
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: '2026-12-03',
    pregnancyWeek: 22,
    mood: 'calm',
    energyLevel: 'moderate',
    sleepQuality: 'good',
    symptoms: ['fatigue'],
    symptomDescription: 'Fictional test symptom',
    notes: 'Fictional test note',
  });

  mock.stores.get('app_state').records.set('saheli_state_v1', {
    profile: { displayName: 'Plaintext test state' },
    records: [],
    reminders: [],
  });
  await assert.rejects(
    () => mod.loadSaheliState(),
    (error) => error instanceof mod.CorruptedEncryptedDataError
  );

  mock.stores.get('weekly_check_ins').records.set(checkIn.id, checkIn);
  await assert.rejects(
    () => mod.loadWeeklyCheckIns(),
    (error) => error instanceof mod.CorruptedEncryptedDataError
  );

  const fallbackStorage = createMemoryStorage();
  globalThis.window = { localStorage: fallbackStorage };
  mod.resetStorageCoordinatorForTesting();
  await mod.loadSaheliState();
  await mod.enableEncryptionWithMigration({
    passphrase: 'fallback-pass-plaintext-check',
    autoLockMinutes: 10,
    iterations: 5000,
  });
  assert.equal(
    JSON.stringify(Array.from(fallbackStorage._raw.entries())).includes(
      'fallback-pass-plaintext-check'
    ),
    false
  );
  const fallbackCheckIn = await mod.createWeeklyCheckIn({
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: '2026-12-04',
    pregnancyWeek: 22,
    mood: 'calm',
    energyLevel: 'moderate',
    sleepQuality: 'good',
    symptoms: ['fatigue'],
    symptomDescription: 'Fallback test symptom',
    notes: 'Fallback test note',
  });
  const fallbackMedicine = await mod.createPrescribedMedicine({
    medicineName: 'Fallback secret medicine',
    dosageInstructions: '1 tablet daily',
    frequency: 'once_daily',
    reminderTimes: ['09:00'],
    startDate: '2026-12-01',
  });
  await mod.recordMedicineDose({
    medicine: fallbackMedicine,
    scheduledDate: '2026-12-05',
    scheduledTime: '09:00',
    action: 'taken',
    notes: 'Fallback secret dose note',
  });
  const fallbackAppointment = await mod.createDoctorAppointment({
    title: 'Fallback secret appointment',
    clinicianName: 'Fictional clinician',
    clinicName: 'Fictional clinic',
    appointmentDate: '2026-12-20',
    appointmentTime: '10:30',
    location: 'Room 2',
    appointmentType: 'routine_anc',
    personalNotes: 'Fallback secret appointment note',
  });
  await mod.createDoctorQuestion(
    fallbackAppointment.id,
    'Fallback secret doctor question'
  );

  const encryptedFallbackState = JSON.parse(
    fallbackStorage.getItem('saheli_offline_fallback_v1')
  );
  const encryptedFallbackCheckIns = JSON.parse(
    fallbackStorage.getItem('saheli_weekly_check_ins_fallback_v1')
  );
  const encryptedFallbackMedicines = JSON.parse(
    fallbackStorage.getItem('saheli_prescribed_medicines_fallback_v1')
  );
  const encryptedFallbackDoseLogs = JSON.parse(
    fallbackStorage.getItem('saheli_medicine_dose_logs_fallback_v1')
  );
  const encryptedFallbackAppointments = JSON.parse(
    fallbackStorage.getItem('saheli_doctor_appointments_fallback_v1')
  );
  const encryptedFallbackQuestions = JSON.parse(
    fallbackStorage.getItem('saheli_doctor_questions_fallback_v1')
  );
  assert.equal(mod.isEncryptedEnvelope(encryptedFallbackState), true);
  for (const rows of [
    encryptedFallbackCheckIns,
    encryptedFallbackMedicines,
    encryptedFallbackDoseLogs,
    encryptedFallbackAppointments,
    encryptedFallbackQuestions,
  ]) {
    assert.ok(rows.length > 0);
    assert.ok(rows.every((row) => mod.isEncryptedEntityRow(row)));
  }
  const serializedFallbackRecords = JSON.stringify([
    encryptedFallbackState,
    encryptedFallbackCheckIns,
    encryptedFallbackMedicines,
    encryptedFallbackDoseLogs,
    encryptedFallbackAppointments,
    encryptedFallbackQuestions,
  ]);
  for (const secret of [
    'Fallback test symptom',
    'Fallback test note',
    'Fallback secret medicine',
    'Fallback secret dose note',
    'Fallback secret appointment',
    'Fallback secret appointment note',
    'Fallback secret doctor question',
  ]) {
    assert.equal(serializedFallbackRecords.includes(secret), false);
  }

  fallbackStorage.setItem(
    'saheli_offline_fallback_v1',
    JSON.stringify({ profile: { displayName: 'Plaintext fallback state' } })
  );
  await assert.rejects(
    () => mod.loadSaheliState(),
    (error) => error instanceof mod.CorruptedEncryptedDataError
  );
  fallbackStorage.setItem(
    'saheli_weekly_check_ins_fallback_v1',
    JSON.stringify([fallbackCheckIn])
  );
  await assert.rejects(
    () => mod.loadWeeklyCheckIns(),
    (error) => error instanceof mod.CorruptedEncryptedDataError
  );
});

test('Backend migration preserves data when encrypted fallback meets plaintext IndexedDB', async () => {
  const fallbackStorage = createMemoryStorage();
  globalThis.window = { localStorage: fallbackStorage };
  mod.resetStorageCoordinatorForTesting();

  const { state: fallbackState } = await mod.loadSaheliState();
  await mod.saveSaheliState(
    mod.upsertPregnancyProfileInState(fallbackState, {
      fullName: 'Fallback Vault Profile',
      dateOfBirth: '1997-04-12',
      lmpDate: '2026-07-01',
    })
  );
  await mod.createWeeklyCheckIn({
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: '2026-12-05',
    pregnancyWeek: 22,
    mood: 'calm',
    energyLevel: 'moderate',
    sleepQuality: 'good',
    symptoms: ['fatigue'],
    symptomDescription: 'Fallback-only fictional symptom',
    notes: 'Fallback-only fictional note',
  });
  await mod.enableEncryptionWithMigration({
    passphrase: 'fallback-migration-guard-pass',
    autoLockMinutes: 10,
    iterations: 5000,
  });

  const fallbackStateRaw = fallbackStorage.getItem('saheli_offline_fallback_v1');
  const fallbackCheckInsRaw = fallbackStorage.getItem(
    'saheli_weekly_check_ins_fallback_v1'
  );
  const idbMock = createMockIndexedDb();
  idbMock.stores.set('app_state', {
    keyPath: null,
    records: new Map([['saheli_state_v1', mod.DEMO_SEED_DATA]]),
  });
  const plaintextIdbCheckIn = {
    id: 'existing-idb-check-in',
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: '2026-11-20',
    pregnancyWeek: 20,
    mood: 'happy',
    energyLevel: 'moderate',
    sleepQuality: 'good',
    symptoms: ['none'],
    symptomDescription: '',
    notes: 'IndexedDB-only fictional note',
    createdAt: '2026-11-20T09:00:00.000Z',
    updatedAt: '2026-11-20T09:00:00.000Z',
  };
  idbMock.stores.set('weekly_check_ins', {
    keyPath: 'id',
    records: new Map([[plaintextIdbCheckIn.id, plaintextIdbCheckIn]]),
  });

  globalThis.window = {
    indexedDB: idbMock.indexedDB,
    localStorage: fallbackStorage,
  };
  mod.resetStorageCoordinatorForTesting();

  await assert.rejects(
    () => mod.loadVaultBootstrapInfo(),
    (error) => error instanceof mod.StorageWriteError
  );
  assert.equal(fallbackStorage.getItem('saheli_offline_fallback_v1'), fallbackStateRaw);
  assert.equal(
    fallbackStorage.getItem('saheli_weekly_check_ins_fallback_v1'),
    fallbackCheckInsRaw
  );
  assert.deepEqual(
    idbMock.stores.get('app_state').records.get('saheli_state_v1'),
    mod.DEMO_SEED_DATA
  );
  assert.deepEqual(
    idbMock.stores.get('weekly_check_ins').records.get(plaintextIdbCheckIn.id),
    plaintextIdbCheckIn
  );

  globalThis.window = { localStorage: fallbackStorage };
  mod.resetStorageCoordinatorForTesting();
  await mod.unlockVaultWithPassphrase('fallback-migration-guard-pass');
  const activeKey = mod.getActiveVaultSessionKey();
  assert.ok(activeKey);
  const fallbackVaultMeta = JSON.parse(
    fallbackStorage.getItem('saheli_vault_meta_fallback_v1')
  );
  const differentIdbState = await mod.encryptJson(
    activeKey,
    {
      ...mod.DEMO_SEED_DATA,
      profile: { ...mod.DEMO_SEED_DATA.profile, displayName: 'IDB copy' },
    },
    'store:app_state:v1'
  );
  const sameVaultMock = createMockIndexedDb();
  sameVaultMock.stores.set('app_state', {
    keyPath: null,
    records: new Map([
      ['saheli_state_v1', differentIdbState],
      ['saheli_vault_meta_v1', fallbackVaultMeta],
    ]),
  });
  globalThis.window = {
    indexedDB: sameVaultMock.indexedDB,
    localStorage: fallbackStorage,
  };
  mod.resetStorageCoordinatorForTesting();
  await assert.rejects(
    () => mod.loadVaultBootstrapInfo(),
    (error) => error instanceof mod.StorageWriteError
  );
  assert.notEqual(fallbackStorage.getItem('saheli_offline_fallback_v1'), null);

  const interruptedMeta = JSON.parse(
    fallbackStorage.getItem('saheli_vault_meta_fallback_v1')
  );
  interruptedMeta.migrationState = 'in_progress';
  const encryptedFallbackRow = await mod.encryptJson(
    activeKey,
    { id: 'fallback-encrypted-row', notes: 'encrypted-only copy' },
    'store:weekly_check_ins:v1'
  );
  const mixedFallbackStorage = createMemoryStorage();
  for (const [key, value] of fallbackStorage._raw.entries()) {
    mixedFallbackStorage.setItem(key, value);
  }
  mixedFallbackStorage.setItem(
    'saheli_vault_meta_fallback_v1',
    JSON.stringify(interruptedMeta)
  );
  mixedFallbackStorage.setItem(
    'saheli_weekly_check_ins_fallback_v1',
    JSON.stringify([encryptedFallbackRow])
  );
  const interruptedMock = createMockIndexedDb();
  interruptedMock.stores.set('app_state', {
    keyPath: null,
    records: new Map([
      ['saheli_state_v1', mod.DEMO_SEED_DATA],
      ['saheli_vault_meta_v1', interruptedMeta],
    ]),
  });
  interruptedMock.stores.set('weekly_check_ins', {
    keyPath: 'id',
    records: new Map([[plaintextIdbCheckIn.id, plaintextIdbCheckIn]]),
  });
  globalThis.window = {
    indexedDB: interruptedMock.indexedDB,
    localStorage: mixedFallbackStorage,
  };
  mod.resetStorageCoordinatorForTesting();
  await assert.rejects(
    () => mod.loadVaultBootstrapInfo(),
    (error) => error instanceof mod.StorageWriteError
  );
  assert.notEqual(
    mixedFallbackStorage.getItem('saheli_weekly_check_ins_fallback_v1'),
    null
  );
  assert.deepEqual(
    interruptedMock.stores.get('weekly_check_ins').records.get(
      plaintextIdbCheckIn.id
    ),
    plaintextIdbCheckIn
  );
});

test('A stale unlocked tab cannot recreate plaintext after another tab clears the vault', async () => {
  const mock = createMockIndexedDb();
  const storage = createMemoryStorage();
  globalThis.window = { indexedDB: mock.indexedDB, localStorage: storage };
  mod.resetStorageCoordinatorForTesting();
  secondTabMod.resetStorageCoordinatorForTesting();

  await mod.loadSaheliState();
  await mod.enableEncryptionWithMigration({
    passphrase: 'cross-tab-clear-guard-pass',
    autoLockMinutes: 10,
    iterations: 5000,
  });
  await secondTabMod.loadVaultBootstrapInfo();
  await secondTabMod.unlockVaultWithPassphrase(
    'cross-tab-clear-guard-pass'
  );
  const staleState = (await secondTabMod.loadSaheliState()).state;

  await mod.clearAllUserData();
  await assert.rejects(
    () => secondTabMod.saveSaheliState(staleState),
    (error) => error instanceof secondTabMod.VaultSessionInvalidatedError
  );
  await assert.rejects(
    () => secondTabMod.loadSaheliState(),
    (error) => error instanceof secondTabMod.VaultSessionInvalidatedError
  );
  assert.equal(
    mock.stores.get('app_state').records.has('saheli_state_v1'),
    false
  );
});

test('Clear All rejects when localStorage refuses to remove sensitive fallback data', async () => {
  const storage = createMemoryStorage();
  globalThis.window = { localStorage: storage };
  mod.resetStorageCoordinatorForTesting();
  await mod.loadSaheliState();
  const savedState = storage.getItem('saheli_offline_fallback_v1');
  const originalRemove = storage.removeItem;
  storage.removeItem = (key) => {
    if (key === 'saheli_offline_fallback_v1') {
      throw new Error('simulated localStorage cleanup failure');
    }
    originalRemove(key);
  };

  await assert.rejects(
    () => mod.clearAllUserData(),
    (error) => error instanceof mod.StorageWriteError
  );
  assert.equal(storage.getItem('saheli_offline_fallback_v1'), savedState);
});

test('localStorage backup restore rolls back all keys after a partial write failure', async () => {
  const storage = createMemoryStorage();
  globalThis.window = { localStorage: storage };
  mod.resetStorageCoordinatorForTesting();
  await mod.loadSaheliState();
  await mod.enableEncryptionWithMigration({
    passphrase: 'local-restore-atomicity-pass',
    autoLockMinutes: 10,
    iterations: 5000,
  });
  await mod.createWeeklyCheckIn({
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: '2026-12-06',
    pregnancyWeek: 22,
    mood: 'calm',
    energyLevel: 'moderate',
    sleepQuality: 'good',
    symptoms: ['fatigue'],
    symptomDescription: 'Existing fictional record',
    notes: 'Keep existing record if restore fails',
  });
  const priorStorage = new Map(storage._raw);
  const restoreBundle = await mod.buildFullBackupBundle();
  restoreBundle.data.saheliState.profile.displayName = 'Replacement demo profile';

  const originalSet = storage.setItem.bind(storage);
  let failedOnce = false;
  storage.setItem = (key, value) => {
    if (key === 'saheli_doctor_appointments_fallback_v1' && !failedOnce) {
      failedOnce = true;
      throw new Error('simulated localStorage write failure');
    }
    originalSet(key, value);
  };

  await assert.rejects(
    () => mod.restoreFromBackupBundle(restoreBundle),
    (error) => error instanceof mod.StorageWriteError
  );
  assert.equal(failedOnce, true);
  assert.deepEqual(new Map(storage._raw), priorStorage);
});

test('startup replays localStorage restore journal before reading app state', async () => {
  const storage = createMemoryStorage();
  const previousState = JSON.stringify(mod.DEMO_SEED_DATA);
  storage.setItem(
    'saheli_offline_fallback_v1',
    JSON.stringify({ profile: { displayName: 'Partially restored state' } })
  );
  storage.setItem(
    'saheli_restore_staging_fallback_v1',
    JSON.stringify({
      version: 1,
      originals: {
        saheli_offline_fallback_v1: previousState,
        saheli_weekly_check_ins_fallback_v1: null,
      },
    })
  );
  globalThis.window = { localStorage: storage };
  mod.resetStorageCoordinatorForTesting();

  const loaded = await mod.loadSaheliState();
  assert.equal(loaded.state.profile.displayName, mod.DEMO_SEED_DATA.profile.displayName);
  assert.equal(storage.getItem('saheli_restore_staging_fallback_v1'), null);
  assert.equal(storage.getItem('saheli_weekly_check_ins_fallback_v1'), null);
});

test('IndexedDB startup recovers a fallback restore journal before backend migration', async () => {
  const storage = createMemoryStorage();
  const previousState = JSON.stringify(mod.DEMO_SEED_DATA);
  storage.setItem(
    'saheli_offline_fallback_v1',
    JSON.stringify({ profile: { displayName: 'Partial fallback restore' } })
  );
  storage.setItem(
    'saheli_restore_staging_fallback_v1',
    JSON.stringify({
      version: 1,
      originals: { saheli_offline_fallback_v1: previousState },
    })
  );
  const mock = createMockIndexedDb();
  globalThis.window = { indexedDB: mock.indexedDB, localStorage: storage };
  mod.resetStorageCoordinatorForTesting();

  const bootstrap = await mod.loadVaultBootstrapInfo();
  const loaded = await mod.loadSaheliState();
  assert.equal(bootstrap.storageBackend, 'IndexedDB');
  assert.equal(loaded.state.profile.displayName, mod.DEMO_SEED_DATA.profile.displayName);
  assert.equal(storage._raw.size, 0);
});

test('12-15. Encrypted backup export, import preview/verify, corruption rejection, and Clear All User Data', async () => {
  const mock = createMockIndexedDb();
  const ls = createMemoryStorage();
  globalThis.window = { indexedDB: mock.indexedDB, localStorage: ls };
  mod.resetStorageCoordinatorForTesting();

  await mod.loadSaheliState();
  await mod.enableEncryptionWithMigration({
    passphrase: 'vault-pass-99',
    autoLockMinutes: 10,
    iterations: 5000,
  });

  const { state } = await mod.loadSaheliState();
  await mod.saveSaheliState(
    mod.upsertPregnancyProfileInState(state, {
      fullName: 'Backup Protected Profile',
      dateOfBirth: '1997-02-10',
      lmpDate: '2026-06-20',
    })
  );
  await mod.createPrescribedMedicine({
    medicineName: 'Backup Med Demo',
    dosageInstructions: '1 tab',
    frequency: 'once_daily',
    reminderTimes: ['08:00'],
    startDate: '2026-12-01',
  });

  const bundle = await mod.buildFullBackupBundle();
  assert.equal(bundle.recordCounts.hasPregnancyProfile, true);
  assert.equal(bundle.recordCounts.prescribedMedicines, 1);

  const encBackup = await mod.encryptBackupBundle(
    bundle,
    'backup-pass-1234',
    bundle.exportedAtIso,
    5000
  );
  const rawBackupText = JSON.stringify(encBackup);
  assert.equal(rawBackupText.includes('Backup Protected Profile'), false);
  assert.equal(rawBackupText.includes('Backup Med Demo'), false);

  await mod.restoreFromBackupBundle(bundle);
  const encryptedRestoredState = mock.stores
    .get('app_state')
    .records.get('saheli_state_v1');
  assert.equal(mod.isEncryptedEnvelope(encryptedRestoredState), true);
  const encryptedRestoredMedicine = Array.from(
    mock.stores.get('prescribed_medicines').records.values()
  )[0];
  assert.equal(mod.isEncryptedEntityRow(encryptedRestoredMedicine), true);
  assert.equal(
    JSON.stringify(encryptedRestoredMedicine).includes('Backup Med Demo'),
    false
  );

  // Wrong backup passphrase rejected
  await assert.rejects(
    () => mod.decryptAndVerifyBackupFile(rawBackupText, 'wrong-backup-pass'),
    (e) => e instanceof mod.InvalidPassphraseError
  );

  // Corrupted / tampered backup header rejected
  const tamperedHeader = JSON.stringify({
    ...encBackup,
    exportedAtIso: '2099-01-01T00:00:00.000Z',
  });
  await assert.rejects(
    () => mod.decryptAndVerifyBackupFile(tamperedHeader, 'backup-pass-1234'),
    (e) => e instanceof mod.InvalidPassphraseError
  );

  const nonSaheliJson = JSON.stringify({ hello: 'world' });
  await assert.rejects(
    () => mod.decryptAndVerifyBackupFile(nonSaheliJson, 'backup-pass-1234'),
    (e) => e instanceof mod.InvalidBackupFileError
  );
  await assert.rejects(
    () =>
      mod.decryptAndVerifyBackupFile(
        JSON.stringify({ ...encBackup, iterations: 2000001 }),
        'backup-pass-1234'
      ),
    (e) => e instanceof mod.InvalidBackupFileError
  );

  // Clear All User Data wipes all 6 stores, encryption metadata, and localStorage
  await mod.clearAllUserData();
  const afterClearBoot = await mod.loadVaultBootstrapInfo();
  assert.equal(afterClearBoot.encryptionEnabled, false);
  assert.equal(afterClearBoot.userCleared, true);
  assert.equal(ls._raw.size, 0);
  assert.equal(mod.getActiveVaultSessionKey(), null);
  assert.equal(
    mock.stores.get('app_state').records.has('saheli_state_v1'),
    false
  );
  assert.equal(
    mock.stores.get('app_state').records.has('saheli_vault_meta_v1'),
    false
  );
  for (const storeName of [
    'weekly_check_ins',
    'prescribed_medicines',
    'medicine_dose_logs',
    'doctor_appointments',
    'doctor_questions',
  ]) {
    assert.equal(mock.stores.get(storeName).records.size, 0, `${storeName} cleared`);
  }

  const clearedState = await mod.loadSaheliState();
  assert.equal(clearedState.state.pregnancyProfile, null);
  assert.equal(clearedState.state.records.length, 0);
  assert.equal((await mod.loadPrescribedMedicines()).length, 0);

  // Valid decrypt + restore restores all backup data cleanly
  const restoredBundle = await mod.decryptAndVerifyBackupFile(
    rawBackupText,
    'backup-pass-1234'
  );
  assert.equal(mod.validateRestoredBackupBundle(restoredBundle), true);
  await mod.restoreFromBackupBundle(restoredBundle);

  const afterRestore = await mod.loadSaheliState();
  assert.equal(
    afterRestore.state.pregnancyProfile.fullName,
    'Backup Protected Profile'
  );
  assert.equal((await mod.loadPrescribedMedicines()).length, 1);
});

test('EN, HI, and KN security translations are complete and non-empty', () => {
  function checkStrings(obj, pathPrefix) {
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'string') {
        assert.ok(v.trim().length > 0, `Empty string at ${pathPrefix}.${k}`);
      } else if (v && typeof v === 'object') {
        checkStrings(v, `${pathPrefix}.${k}`);
      }
    }
  }
  for (const lang of ['en', 'hi', 'kn']) {
    checkStrings(mod.TRANSLATIONS[lang].security, `${lang}.security`);
  }
});
