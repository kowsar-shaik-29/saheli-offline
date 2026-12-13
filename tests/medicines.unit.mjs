import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require('esbuild');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'saheli-medicines-unit-'));
const bundlePath = path.join(tmpDir, 'medicines-bundle.cjs');

await esbuild.build({
  stdin: {
    contents: `
      export * from './src/modules/medicines/medicineValidation.ts';
      export * from './src/modules/medicines/medicineScheduler.ts';
      export {
        loadPrescribedMedicines,
        createPrescribedMedicine,
        updatePrescribedMedicine,
        discontinuePrescribedMedicine,
        loadMedicineDoseLogs,
        recordMedicineDose,
        clearMedicineData,
        DuplicateMedicineError,
        DuplicateDoseLogError,
      } from './src/database/indexedDb.ts';
      export { TRANSLATIONS } from './src/services/i18n.ts';
    `,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: bundlePath,
});

const mod = require(bundlePath);

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

test('Medicine validation requires name, dosage, valid dates, valid times, and prevents duplicates', () => {
  const errors = mod.validateMedicineForm({
    medicineName: ' ',
    dosageInstructions: '',
    frequency: 'twice_daily',
    reminderTimes: ['25:99'],
    startDate: '2026-02-30',
    endDate: '2026-13-01',
    prescribingClinician: '',
    prescriptionNotes: '',
  });
  assert.ok(errors.medicineName);
  assert.ok(errors.dosageInstructions);
  assert.ok(errors.reminderTimes);
  assert.ok(errors.startDate);
  assert.ok(errors.endDate);

  // End date before start date check
  const endBeforeStart = mod.validateMedicineForm({
    medicineName: 'Fictional Prescription A',
    dosageInstructions: 'As prescribed',
    frequency: 'once_daily',
    reminderTimes: ['08:00'],
    startDate: '2026-12-10',
    endDate: '2026-12-05',
    prescribingClinician: '',
    prescriptionNotes: '',
  });
  assert.ok(endBeforeStart.endDate);

  // Duplicate active medicine check
  const dupErrors = mod.validateMedicineForm(
    {
      medicineName: 'Fictional Prescription A',
      dosageInstructions: '1 unit after meal (as written)',
      frequency: 'once_daily',
      reminderTimes: ['08:00'],
      startDate: '2026-12-10',
      endDate: '',
      prescribingClinician: '',
      prescriptionNotes: '',
    },
    {
      existingMedicines: [
        {
          id: 'med-1',
          medicineName: 'Fictional Prescription A',
          dosageInstructions: '1 unit after meal (as written)',
          frequency: 'once_daily',
          reminderTimes: ['08:00'],
          startDate: '2026-12-10',
          status: 'active',
          isUserRecordedPrescription: true,
          createdAt: '2026-12-10T08:00:00Z',
          updatedAt: '2026-12-10T08:00:00Z',
        },
      ],
    }
  );
  assert.ok(dupErrors.duplicateMedicine);
});

test('Multiple reminder times normalize in chronological order without duplicates', () => {
  assert.deepEqual(
    mod.normalizeReminderTimes(['20:00', '08:00', '08:00', '14:00']),
    ['08:00', '14:00', '20:00']
  );
});

test('Reminder scheduling computes today/tomorrow slots, respects start/end dates, and never auto-marks taken', () => {
  const activeMed = {
    id: 'med-1',
    medicineName: 'Sample Rx One (Demo)',
    dosageInstructions: 'Exact clinician instruction',
    frequency: 'twice_daily',
    reminderTimes: ['08:00', '20:00'],
    startDate: '2026-12-01',
    endDate: '2026-12-13', // ends today -> tomorrow excluded!
    status: 'active',
    isUserRecordedPrescription: true,
    createdAt: '2026-12-01T08:00:00Z',
    updatedAt: '2026-12-01T08:00:00Z',
  };
  const discontinuedMed = {
    ...activeMed,
    id: 'med-2',
    medicineName: 'Old Rx (Demo)',
    status: 'discontinued',
    endDate: '',
  };

  // Current time: 2026-12-13 12:30 local -> 08:00 is past unlogged ('due_unlogged', NOT 'taken'), 20:00 is 'upcoming'
  const now = new Date(2026, 11, 13, 12, 30, 0);
  const reminders = mod.getUpcomingMedicineReminders(
    [activeMed, discontinuedMed],
    [],
    now
  );

  assert.equal(reminders.length, 2);
  assert.equal(reminders[0].scheduledTime, '08:00');
  assert.equal(reminders[0].state, 'due_unlogged');
  assert.equal(reminders[1].scheduledTime, '20:00');
  assert.equal(reminders[1].state, 'upcoming');

  // When a dose log exists, reminder reflects exact logged action ('skipped')
  const withLog = mod.getUpcomingMedicineReminders(
    [activeMed],
    [
      {
        id: 'dose-1',
        medicineId: 'med-1',
        medicineNameSnapshot: 'Sample Rx One (Demo)',
        dosageSnapshot: 'Exact clinician instruction',
        scheduledDate: '2026-12-13',
        scheduledTime: '08:00',
        action: 'skipped',
        recordedAt: '2026-12-13T08:15:00Z',
      },
    ],
    now
  );
  assert.equal(withLog[0].state, 'skipped');
});

test('localStorage fallback CRUD, duplicate prevention, discontinuation, and historical dose snapshot integrity', async () => {
  globalThis.window = { localStorage: createMemoryStorage() };
  await mod.clearMedicineData();

  const created = await mod.createPrescribedMedicine({
    medicineName: 'Sample Rx Alpha (Demo)',
    dosageInstructions: 'As written on prescription A',
    frequency: 'twice_daily',
    reminderTimes: ['21:00', '09:00'],
    startDate: '2026-12-10',
    prescribingClinician: 'Dr. Demo Clinic',
  });
  assert.deepEqual(created.reminderTimes, ['09:00', '21:00']);
  assert.equal(created.status, 'active');
  assert.equal(created.isUserRecordedPrescription, true);

  // Duplicate active medicine rejected
  await assert.rejects(
    () =>
      mod.createPrescribedMedicine({
        medicineName: 'sample rx alpha (demo)',
        dosageInstructions: 'as written on prescription a',
        frequency: 'once_daily',
        reminderTimes: ['09:00'],
        startDate: '2026-12-10',
      }),
    (err) => err.name === 'DuplicateMedicineError'
  );

  // Record taken, skipped, missed doses
  const taken = await mod.recordMedicineDose({
    medicine: created,
    scheduledDate: '2026-12-13',
    scheduledTime: '09:00',
    action: 'taken',
  });
  const skipped = await mod.recordMedicineDose({
    medicine: created,
    scheduledDate: '2026-12-13',
    scheduledTime: '21:00',
    action: 'skipped',
  });
  assert.equal(taken.action, 'taken');
  assert.equal(skipped.action, 'skipped');
  assert.ok(taken.recordedAt);

  // Duplicate dose slot rejected
  await assert.rejects(
    () =>
      mod.recordMedicineDose({
        medicine: created,
        scheduledDate: '2026-12-13',
        scheduledTime: '09:00',
        action: 'missed',
      }),
    (err) => err.name === 'DuplicateDoseLogError'
  );

  // Edit medicine & discontinue -> historical dose snapshots remain preserved & immutable!
  const edited = await mod.updatePrescribedMedicine(created.id, {
    medicineName: 'Sample Rx Alpha Revised (Demo)',
    dosageInstructions: 'Updated prescription text',
    frequency: 'once_daily',
    reminderTimes: ['10:00'],
    startDate: '2026-12-10',
  });
  assert.equal(edited.medicineName, 'Sample Rx Alpha Revised (Demo)');

  const discontinued = await mod.discontinuePrescribedMedicine(created.id);
  assert.equal(discontinued.status, 'discontinued');
  assert.ok(discontinued.discontinuedAt);

  const logs = await mod.loadMedicineDoseLogs();
  assert.equal(logs.length, 2);
  // Original snapshots preserved even after editing and discontinuing medicine
  assert.equal(logs[0].medicineNameSnapshot, 'Sample Rx Alpha (Demo)');
  assert.equal(logs[0].dosageSnapshot, 'As written on prescription A');
});

test('Browser notification capability check handles unsupported environment safely', () => {
  globalThis.window = { localStorage: createMemoryStorage() };
  const cap = mod.getBrowserNotificationCapability();
  assert.deepEqual(cap, { supported: false, permission: 'unsupported' });
});

test('English, Hindi, and Kannada medicines translations are complete', () => {
  for (const lang of ['en', 'hi', 'kn']) {
    const m = mod.TRANSLATIONS[lang].medicines;
    assert.ok(m.pageTitle.length > 0);
    assert.ok(m.safetyBody.length > 0);
    assert.ok(m.notificationLimitation.length > 0);
    assert.equal(Object.keys(m.frequencies).length, 5);
    assert.equal(Object.keys(m.doseActions).length, 3);
  }
});
