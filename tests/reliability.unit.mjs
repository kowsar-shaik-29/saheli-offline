import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require('esbuild');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'saheli-reliability-unit-'));
const bundlePath = path.join(tmpDir, 'reliability-bundle.cjs');

await esbuild.build({
  stdin: {
    contents: `
      export * from './src/database/indexedDb.ts';
      export {
        applyPendingStateMutations,
        classifyStorageError,
      } from './src/services/appContext.tsx';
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

/**
 * Lightweight faithful IndexedDB mock with controllable failure hooks & commit ordering tracking.
 */
function createMockIndexedDb(options = {}) {
  const stores = new Map();
  let version = 0;
  const hooks = {
    openError: null,
    openThrows: null,
    abortNextWriteBeforeSuccess: false,
    abortNextWriteAfterSuccess: false,
    quotaErrorOnNextWrite: false,
    events: [],
    ...options,
  };

  function getStoreData(name) {
    if (!stores.has(name)) {
      stores.set(name, {
        keyPath: name === 'app_state' ? null : 'id',
        records: new Map(),
      });
    }
    return stores.get(name);
  }

  function makeIndexHelper(storeName, indexName) {
    const storeDef = getStoreData(storeName);
    return {
      get(key) {
        const req = { result: undefined, error: null, onsuccess: null, onerror: null };
        queueMicrotask(() => {
          const values = Array.from(storeDef.records.values());
          let match;
          if (indexName === 'by_profile_date' && Array.isArray(key)) {
            match = values.find(
              (r) => r.pregnancyProfileId === key[0] && r.checkInDate === key[1]
            );
          } else if (indexName === 'by_med_slot' && Array.isArray(key)) {
            match = values.find(
              (r) =>
                r.medicineId === key[0] &&
                r.scheduledDate === key[1] &&
                r.scheduledTime === key[2]
            );
          }
          req.result = match ? structuredClone(match) : undefined;
          req.onsuccess?.();
        });
        return req;
      },
    };
  }

  function createFakeDb() {
    const db = {
      version,
      objectStoreNames: {
        contains: (name) => stores.has(name),
      },
      createObjectStore: (name, opts) => {
        stores.set(name, {
          keyPath: opts?.keyPath ?? null,
          records: new Map(),
        });
        return {
          createIndex: () => {},
        };
      },
      close: () => {
        hooks.events.push('db.close');
      },
      transaction: (storeNames, mode) => {
        const names = Array.isArray(storeNames) ? storeNames : [storeNames];
        // Snapshot for rollback on abort!
        const snapshot = new Map();
        for (const n of names) {
          const s = getStoreData(n);
          snapshot.set(n, structuredClone(Array.from(s.records.entries())));
        }

        const tx = {
          error: null,
          oncomplete: null,
          onerror: null,
          onabort: null,
          _aborted: false,
          _pendingOps: 0,
          _completeScheduled: false,
          abort() {
            if (tx._aborted) return;
            tx._aborted = true;
            // Roll back snapshot
            for (const [n, entries] of snapshot.entries()) {
              getStoreData(n).records = new Map(entries);
            }
            queueMicrotask(() => {
              hooks.events.push('tx.onabort');
              tx.onabort?.();
            });
          },
        };

        function scheduleCompleteCheck() {
          if (tx._completeScheduled || tx._aborted) return;
          tx._completeScheduled = true;
          setTimeout(() => {
            if (tx._aborted) return;
            if (tx._pendingOps > 0) {
              tx._completeScheduled = false;
              scheduleCompleteCheck();
              return;
            }
            if (mode === 'readwrite' && hooks.abortNextWriteAfterSuccess) {
              hooks.abortNextWriteAfterSuccess = false;
              tx.error = Object.assign(new Error('Simulated abort after success'), {
                name: 'AbortError',
              });
              tx.abort();
              return;
            }
            hooks.events.push('tx.oncomplete');
            tx.oncomplete?.();
          }, 8);
        }

        function wrapOp(runFn) {
          tx._pendingOps += 1;
          const req = { result: undefined, error: null, onsuccess: null, onerror: null };
          queueMicrotask(() => {
            if (tx._aborted) {
              tx._pendingOps -= 1;
              return;
            }
            if (mode === 'readwrite' && hooks.quotaErrorOnNextWrite) {
              hooks.quotaErrorOnNextWrite = false;
              req.error = Object.assign(new Error('Quota exceeded'), {
                name: 'QuotaExceededError',
              });
              tx._pendingOps -= 1;
              req.onerror?.();
              return;
            }
            if (mode === 'readwrite' && hooks.abortNextWriteBeforeSuccess) {
              hooks.abortNextWriteBeforeSuccess = false;
              tx.error = Object.assign(new Error('Aborted before request success'), {
                name: 'AbortError',
              });
              tx._pendingOps -= 1;
              tx.abort();
              return;
            }
            try {
              req.result = runFn();
              tx._pendingOps -= 1;
              hooks.events.push('req.onsuccess');
              req.onsuccess?.();
              scheduleCompleteCheck();
            } catch (err) {
              req.error = err;
              tx._pendingOps -= 1;
              req.onerror?.();
            }
          });
          scheduleCompleteCheck();
          return req;
        }

        tx.objectStore = (name) => {
          const storeDef = getStoreData(name);
          return {
            get: (key) => wrapOp(() => structuredClone(storeDef.records.get(key))),
            getAll: () =>
              wrapOp(() =>
                Array.from(storeDef.records.values()).map((v) => structuredClone(v))
              ),
            put: (val, key) =>
              wrapOp(() => {
                const k = storeDef.keyPath ? val[storeDef.keyPath] : key;
                storeDef.records.set(k, structuredClone(val));
                return k;
              }),
            add: (val, key) =>
              wrapOp(() => {
                const k = storeDef.keyPath ? val[storeDef.keyPath] : key;
                if (storeDef.records.has(k)) {
                  throw Object.assign(new Error('Key already exists'), {
                    name: 'ConstraintError',
                  });
                }
                storeDef.records.set(k, structuredClone(val));
                return k;
              }),
            delete: (key) =>
              wrapOp(() => {
                storeDef.records.delete(key);
                return undefined;
              }),
            clear: () =>
              wrapOp(() => {
                storeDef.records.clear();
                return undefined;
              }),
            index: (idxName) => makeIndexHelper(name, idxName),
          };
        };

        return tx;
      },
    };
    return db;
  }

  return {
    hooks,
    stores,
    indexedDB: {
      open: (_name, requestedVersion) => {
        if (hooks.openThrows) {
          throw hooks.openThrows;
        }
        const req = {
          result: null,
          error: null,
          onsuccess: null,
          onerror: null,
          onupgradeneeded: null,
          onblocked: null,
        };
        queueMicrotask(() => {
          if (hooks.openError) {
            req.error = hooks.openError;
            req.onerror?.();
            return;
          }
          const db = createFakeDb();
          req.result = db;
          if (version < requestedVersion) {
            version = requestedVersion;
            db.version = requestedVersion;
            req.onupgradeneeded?.();
          }
          req.onsuccess?.();
        });
        return req;
      },
    },
  };
}

test('1. IndexedDB write promise resolves strictly AFTER tx.oncomplete (not in request.onsuccess)', async () => {
  const mock = createMockIndexedDb();
  const ls = createMemoryStorage();
  globalThis.window = { indexedDB: mock.indexedDB, localStorage: ls };
  mod.resetStorageCoordinatorForTesting();

  await mod.loadSaheliState();
  mock.hooks.events.length = 0;

  const created = await mod.createWeeklyCheckIn({
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: '2026-12-10',
    pregnancyWeek: 20,
    mood: 'happy',
    energyLevel: 'high',
    sleepQuality: 'good',
    symptoms: ['none'],
    symptomDescription: '',
    notes: 'Committed check-in',
  });
  mock.hooks.events.push('promise.resolved');

  assert.equal(created.checkInDate, '2026-12-10');
  const idxReqSuccess = mock.hooks.events.indexOf('req.onsuccess');
  const idxTxComplete = mock.hooks.events.indexOf('tx.oncomplete');
  const idxPromiseResolved = mock.hooks.events.indexOf('promise.resolved');
  assert.ok(idxReqSuccess !== -1 && idxTxComplete !== -1);
  assert.ok(
    idxTxComplete < idxPromiseResolved,
    `Expected tx.oncomplete before promise.resolved, got ${JSON.stringify(mock.hooks.events)}`
  );
  assert.equal(ls._raw.size, 0);
});

test('2 & 3. IndexedDB transaction abort BEFORE and AFTER request.onsuccess rejects promise and rolls back', async () => {
  const mock = createMockIndexedDb();
  const ls = createMemoryStorage();
  globalThis.window = { indexedDB: mock.indexedDB, localStorage: ls };
  mod.resetStorageCoordinatorForTesting();

  await mod.loadSaheliState();

  // Case A: abort before request.onsuccess
  mock.hooks.abortNextWriteBeforeSuccess = true;
  await assert.rejects(
    () =>
      mod.createWeeklyCheckIn({
        pregnancyProfileId: 'pregnancy-profile-primary',
        checkInDate: '2026-12-11',
        pregnancyWeek: 20,
        mood: 'calm',
        energyLevel: 'moderate',
        sleepQuality: 'good',
        symptoms: ['none'],
        symptomDescription: '',
        notes: 'Should abort',
      }),
    (err) => err instanceof mod.StorageWriteError
  );

  // Case B: request.onsuccess succeeds, then tx.onabort fires before commit
  mock.hooks.abortNextWriteAfterSuccess = true;
  await assert.rejects(
    () =>
      mod.createPrescribedMedicine({
        medicineName: 'Aborted Rx',
        dosageInstructions: '1 tab',
        frequency: 'once_daily',
        reminderTimes: ['09:00'],
        startDate: '2026-12-10',
      }),
    (err) => err instanceof mod.StorageWriteError
  );

  // Neither failed write leaked to IDB or localStorage fallback
  const checkIns = await mod.loadWeeklyCheckIns();
  const meds = await mod.loadPrescribedMedicines();
  assert.equal(checkIns.length, 0);
  assert.equal(meds.length, 0);
  assert.equal(ls._raw.size, 0);
});

test('4 & 6. QuotaExceededError and mid-session IDB failure throw explicitly without silent localStorage split-brain', async () => {
  const mock = createMockIndexedDb();
  const ls = createMemoryStorage();
  globalThis.window = { indexedDB: mock.indexedDB, localStorage: ls };
  mod.resetStorageCoordinatorForTesting();

  await mod.loadSaheliState();
  assert.equal(mod.getActiveStorageBackend(), 'IndexedDB');

  // QuotaExceededError during active session
  mock.hooks.quotaErrorOnNextWrite = true;
  await assert.rejects(
    () =>
      mod.createDoctorAppointment({
        title: 'Quota Test Visit',
        clinicianName: 'Dr. Demo',
        clinicName: 'Clinic',
        appointmentDate: '2026-12-20',
        appointmentTime: '10:00',
        location: 'Room 1',
        appointmentType: 'routine_anc',
      }),
    (err) => err instanceof mod.StorageQuotaError
  );
  assert.equal(ls._raw.size, 0, 'Must NOT silently write to localStorage on QuotaExceededError');

  // Mid-session IndexedDB unavailability (e.g. browser blocks IDB mid-session)
  mock.hooks.openError = Object.assign(new Error('SecurityError'), {
    name: 'SecurityError',
  });
  await assert.rejects(
    () =>
      mod.createWeeklyCheckIn({
        pregnancyProfileId: 'pregnancy-profile-primary',
        checkInDate: '2026-12-12',
        pregnancyWeek: 21,
        mood: 'calm',
        energyLevel: 'moderate',
        sleepQuality: 'fair',
        symptoms: ['fatigue'],
        symptomDescription: '',
        notes: 'Mid-session failure',
      }),
    (err) => err instanceof mod.StorageUnavailableError
  );
  assert.equal(mod.getActiveStorageBackend(), 'IndexedDB');
  assert.equal(ls._raw.size, 0, 'Active IndexedDB session must NOT split-brain to localStorage');
});

test('5, 7, 8, 9 & 10. Startup unavailable -> LocalStorage fallback survives reload -> safe merge/migration to IDB without overwriting newer records', async () => {
  // Phase A: IndexedDB unavailable at startup
  const ls = createMemoryStorage();
  const brokenMock = createMockIndexedDb({
    openError: Object.assign(new Error('IndexedDB disabled'), {
      name: 'SecurityError',
    }),
  });
  globalThis.window = { indexedDB: brokenMock.indexedDB, localStorage: ls };
  mod.resetStorageCoordinatorForTesting();

  const initial = await mod.loadSaheliState();
  assert.equal(initial.storageBackend, 'LocalStorage');
  assert.equal(mod.getActiveStorageBackend(), 'LocalStorage');

  // Save profile, check-in, medicine, dose, appointment, question while in LocalStorage mode
  const updatedState = mod.upsertPregnancyProfileInState(initial.state, {
    fullName: 'Fallback Asha (Demo)',
    dateOfBirth: '1996-05-14',
    lmpDate: '2026-07-01',
    bloodGroup: 'O+',
  });
  await mod.saveSaheliState(updatedState);

  const fbOlderCheckIn = await mod.createWeeklyCheckIn({
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: '2026-12-01',
    pregnancyWeek: 21,
    mood: 'sad',
    energyLevel: 'low',
    sleepQuality: 'poor',
    symptoms: ['nausea'],
    symptomDescription: 'Older fallback copy',
    notes: 'Fallback old timestamp',
  });

  const fbUniqueCheckIn = await mod.createWeeklyCheckIn({
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: '2026-12-08',
    pregnancyWeek: 22,
    mood: 'happy',
    energyLevel: 'high',
    sleepQuality: 'good',
    symptoms: ['none'],
    symptomDescription: '',
    notes: 'Unique fallback check-in',
  });

  const fbMed = await mod.createPrescribedMedicine({
    medicineName: 'Iron Fallback (Demo)',
    dosageInstructions: '1 tab daily',
    frequency: 'once_daily',
    reminderTimes: ['09:00'],
    startDate: '2026-12-01',
  });
  await mod.recordMedicineDose({
    medicine: fbMed,
    scheduledDate: '2026-12-08',
    scheduledTime: '09:00',
    action: 'taken',
  });
  const fbAppt = await mod.createDoctorAppointment({
    title: 'Fallback Scan Visit',
    clinicianName: 'Dr. Kavita',
    clinicName: 'City Clinic',
    appointmentDate: '2026-12-22',
    appointmentTime: '11:00',
    location: 'Room 2',
    appointmentType: 'ultrasound_scan',
  });
  await mod.createDoctorQuestion(fbAppt.id, 'Is fasting required?');

  // Phase B: Simulate reload while IndexedDB is still unavailable -> fallback records survive
  globalThis.window = { indexedDB: brokenMock.indexedDB, localStorage: ls };
  mod.resetStorageCoordinatorForTesting();
  const reloadedFallback = await mod.loadSaheliState();
  assert.equal(reloadedFallback.storageBackend, 'LocalStorage');
  assert.equal(reloadedFallback.state.pregnancyProfile.fullName, 'Fallback Asha (Demo)');
  assert.equal((await mod.loadWeeklyCheckIns()).length, 2);

  // Phase C: IndexedDB becomes available again on next startup, already containing:
  // - a NEWER record with same unique checkInDate ('2026-12-01') AND a distinct existing checkIn ('2026-11-20')
  // - an existing record with duplicate ID for fbUniqueCheckIn? Let's test existing IDB preservation + newer timestamp winning!
  const idbMock = createMockIndexedDb();
  const newerIdbCheckIn = {
    ...fbOlderCheckIn,
    id: 'idb-existing-newer',
    mood: 'calm',
    notes: 'Newer IDB entry must NOT be overwritten by older fallback',
    updatedAt: '2099-01-01T00:00:00.000Z',
  };
  const preservedIdbCheckIn = {
    id: 'idb-preserved-only',
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: '2026-11-20',
    pregnancyWeek: 20,
    mood: 'happy',
    energyLevel: 'moderate',
    sleepQuality: 'good',
    symptoms: ['none'],
    symptomDescription: '',
    notes: 'Existing IDB record preserved through migration',
    createdAt: '2026-11-20T09:00:00.000Z',
    updatedAt: '2026-11-20T09:00:00.000Z',
  };
  idbMock.stores.set('weekly_check_ins', {
    keyPath: 'id',
    records: new Map([
      [newerIdbCheckIn.id, newerIdbCheckIn],
      [preservedIdbCheckIn.id, preservedIdbCheckIn],
    ]),
  });
  idbMock.stores.set('app_state', {
    keyPath: null,
    records: new Map([
      [
        'saheli_state_v1',
        {
          ...mod.DEMO_SEED_DATA,
          records: [
            ...mod.DEMO_SEED_DATA.records,
            {
              id: 'rec-idb-existing',
              title: 'Existing IDB Record',
              category: 'Personal Log',
              date: '2026-11-25',
              summary: 'Must survive migration',
              isDemoData: true,
              tags: ['IDB'],
            },
          ],
        },
      ],
    ]),
  });

  idbMock.stores.set('prescribed_medicines', {
    keyPath: 'id',
    records: new Map([
      [
        fbMed.id,
        {
          ...fbMed,
          dosageInstructions: 'OLDER IDB DOSAGE (should lose to newer fallback)',
          updatedAt: '2000-01-01T00:00:00.000Z',
        },
      ],
    ]),
  });

  // Switch window to working IndexedDB with existing fallback localStorage
  globalThis.window = { indexedDB: idbMock.indexedDB, localStorage: ls };
  mod.resetStorageCoordinatorForTesting();

  const migratedState = await mod.loadSaheliState();
  assert.equal(migratedState.storageBackend, 'IndexedDB');
  assert.equal(mod.getActiveStorageBackend(), 'IndexedDB');
  assert.equal(migratedState.state.pregnancyProfile.fullName, 'Fallback Asha (Demo)');
  assert.ok(
    migratedState.state.records.some((r) => r.id === 'rec-idb-existing'),
    'Existing IDB health records must be preserved during migration'
  );

  const mergedCheckIns = await mod.loadWeeklyCheckIns();
  assert.equal(mergedCheckIns.length, 3);
  const dec01 = mergedCheckIns.find((c) => c.checkInDate === '2026-12-01');
  assert.equal(dec01.mood, 'calm');
  assert.equal(dec01.notes, 'Newer IDB entry must NOT be overwritten by older fallback');
  assert.ok(mergedCheckIns.some((c) => c.id === 'idb-preserved-only'));
  assert.ok(mergedCheckIns.some((c) => c.id === fbUniqueCheckIn.id));

  const migratedMeds = await mod.loadPrescribedMedicines();
  assert.equal(migratedMeds.length, 1);
  assert.equal(migratedMeds[0].id, fbMed.id);
  assert.equal(migratedMeds[0].dosageInstructions, '1 tab daily');
  assert.equal((await mod.loadMedicineDoseLogs()).length, 1);
  assert.equal((await mod.loadDoctorAppointments()).length, 1);
  assert.equal((await mod.loadDoctorQuestions()).length, 1);
  assert.equal(ls._raw.size, 0, 'Fallback keys must be cleared after IDB migration commits');
});

test('11. Early mutations racing initial hydration merge safely onto hydrated state without losing saved profile or records', () => {
  const hydratedState = {
    ...mod.DEMO_SEED_DATA,
    pregnancyProfile: {
      id: 'pregnancy-profile-primary',
      fullName: 'Saved User Profile (Demo)',
      dateOfBirth: '1995-03-10',
      lmpDate: '2026-06-15',
      isDemoData: true,
      createdAt: '2026-09-01T00:00:00.000Z',
      updatedAt: '2026-09-01T00:00:00.000Z',
    },
    records: [
      ...mod.DEMO_SEED_DATA.records,
      {
        id: 'rec-saved-1',
        title: 'Previously Saved Record',
        category: 'Personal Log',
        date: '2026-10-01',
        summary: 'Must not be overwritten by early language/reminder mutation',
        isDemoData: true,
        tags: ['Saved'],
      },
    ],
  };

  // Two early mutations queued while hydration was still in-flight
  const merged = mod.applyPendingStateMutations(hydratedState, [
    (s) => mod.updateProfileInState(s, { language: 'hi' }),
    (s) => mod.toggleReminderInState(s, 'rem-1'),
  ]);

  assert.equal(merged.profile.language, 'hi');
  assert.equal(merged.reminders.find((r) => r.id === 'rem-1').completed, true);
  assert.equal(merged.pregnancyProfile.fullName, 'Saved User Profile (Demo)');
  assert.ok(merged.records.some((r) => r.id === 'rec-saved-1'));
});

test('12. classifyStorageError and storageErrors translations support quota vs write failures across EN/HI/KN', () => {
  assert.equal(
    mod.classifyStorageError(new mod.StorageQuotaError()),
    'quota'
  );
  assert.equal(
    mod.classifyStorageError(new mod.StorageWriteError('abort')),
    'write'
  );
  for (const lang of ['en', 'hi', 'kn']) {
    const se = mod.TRANSLATIONS[lang].storageErrors;
    assert.ok(se.quotaExceeded.length > 0);
    assert.ok(se.saveFailed.length > 0);
    assert.ok(se.loadFailed.length > 0);
    assert.ok(se.localFallbackActive.length > 0);
    assert.ok(se.dismiss.length > 0);
  }
});
