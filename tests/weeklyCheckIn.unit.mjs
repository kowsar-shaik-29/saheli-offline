import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require('esbuild');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'saheli-checkin-unit-'));
const bundlePath = path.join(tmpDir, 'checkin-bundle.cjs');

await esbuild.build({
  stdin: {
    contents: `
      export * from './src/modules/pregnancy/weeklyCheckInValidation.ts';
      export {
        sortWeeklyCheckInsNewestFirst,
        createWeeklyCheckIn,
        loadWeeklyCheckIns,
        updateWeeklyCheckIn,
        deleteWeeklyCheckIn,
        clearWeeklyCheckIns,
        DuplicateCheckInError,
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

// Minimal in-memory localStorage shim so Node unit tests exercise fallback CRUD paths too
function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

test('Symptom selection rules: None clears other symptoms, and selecting a symptom clears None', () => {
  let symptoms = [];
  symptoms = mod.toggleCheckInSymptom(symptoms, 'nausea');
  symptoms = mod.toggleCheckInSymptom(symptoms, 'fatigue');
  assert.deepEqual(symptoms, ['nausea', 'fatigue']);

  // Selecting 'none' clears all others
  symptoms = mod.toggleCheckInSymptom(symptoms, 'none');
  assert.deepEqual(symptoms, ['none']);

  // Selecting a symptom clears 'none'
  symptoms = mod.toggleCheckInSymptom(symptoms, 'headache');
  assert.deepEqual(symptoms, ['headache']);

  // Deselecting leaves empty
  symptoms = mod.toggleCheckInSymptom(symptoms, 'headache');
  assert.deepEqual(symptoms, []);
});

test('Validation requires valid date, rejects future date, requires mood/energy/sleep/symptoms', () => {
  const errors = mod.validateWeeklyCheckInForm(
    {
      checkInDate: '2026-12-20', // future
      mood: '',
      energyLevel: '',
      sleepQuality: '',
      symptoms: [],
      symptomDescription: '',
      notes: '',
    },
    { todayIso: '2026-12-13' }
  );

  assert.match(errors.checkInDate, /future/i);
  assert.ok(errors.mood);
  assert.ok(errors.energyLevel);
  assert.ok(errors.sleepQuality);
  assert.ok(errors.symptoms);

  // Invalid calendar date
  const badCal = mod.validateWeeklyCheckInForm(
    {
      checkInDate: '2026-02-30',
      mood: 'calm',
      energyLevel: 'moderate',
      sleepQuality: 'good',
      symptoms: ['none'],
      symptomDescription: '',
      notes: '',
    },
    { todayIso: '2026-12-13' }
  );
  assert.ok(badCal.checkInDate);
});

test('Validation prevents duplicate check-in on the same date unless editing that record', () => {
  const existing = [
    {
      id: 'chk-1',
      pregnancyProfileId: 'pregnancy-profile-primary',
      checkInDate: '2026-12-10',
      pregnancyWeek: 22,
      mood: 'calm',
      energyLevel: 'moderate',
      sleepQuality: 'good',
      symptoms: ['none'],
      symptomDescription: '',
      notes: '',
      createdAt: '2026-12-10T10:00:00Z',
      updatedAt: '2026-12-10T10:00:00Z',
    },
  ];

  const dupErrors = mod.validateWeeklyCheckInForm(
    {
      checkInDate: '2026-12-10',
      mood: 'happy',
      energyLevel: 'high',
      sleepQuality: 'good',
      symptoms: ['none'],
      symptomDescription: '',
      notes: '',
    },
    {
      todayIso: '2026-12-13',
      existingCheckIns: existing,
      pregnancyProfileId: 'pregnancy-profile-primary',
    }
  );
  assert.ok(dupErrors.duplicateDate);

  // Editing the same record on its existing date is allowed
  const editErrors = mod.validateWeeklyCheckInForm(
    {
      checkInDate: '2026-12-10',
      mood: 'happy',
      energyLevel: 'high',
      sleepQuality: 'good',
      symptoms: ['none'],
      symptomDescription: '',
      notes: '',
    },
    {
      todayIso: '2026-12-13',
      existingCheckIns: existing,
      pregnancyProfileId: 'pregnancy-profile-primary',
      editingCheckInId: 'chk-1',
    }
  );
  assert.deepEqual(editErrors, {});
});

test('Multiple check-ins sort newest-first by checkInDate then createdAt', () => {
  const sorted = mod.sortWeeklyCheckInsNewestFirst([
    {
      id: 'a',
      pregnancyProfileId: 'p1',
      checkInDate: '2026-11-20',
      pregnancyWeek: 19,
      mood: 'calm',
      energyLevel: 'low',
      sleepQuality: 'fair',
      symptoms: ['fatigue'],
      symptomDescription: '',
      notes: '',
      createdAt: '2026-11-20T09:00:00Z',
      updatedAt: '2026-11-20T09:00:00Z',
    },
    {
      id: 'b',
      pregnancyProfileId: 'p1',
      checkInDate: '2026-12-12',
      pregnancyWeek: 22,
      mood: 'happy',
      energyLevel: 'high',
      sleepQuality: 'good',
      symptoms: ['none'],
      symptomDescription: '',
      notes: '',
      createdAt: '2026-12-12T09:00:00Z',
      updatedAt: '2026-12-12T09:00:00Z',
    },
    {
      id: 'c',
      pregnancyProfileId: 'p1',
      checkInDate: '2026-12-05',
      pregnancyWeek: 21,
      mood: 'calm',
      energyLevel: 'moderate',
      sleepQuality: 'good',
      symptoms: ['back_discomfort'],
      symptomDescription: '',
      notes: '',
      createdAt: '2026-12-05T09:00:00Z',
      updatedAt: '2026-12-05T09:00:00Z',
    },
  ]);

  assert.deepEqual(
    sorted.map((item) => item.id),
    ['b', 'c', 'a']
  );
});

test('CRUD operations prevent duplicates, edit in-place, sort newest first, and delete cleanly', async () => {
  globalThis.window = { localStorage: createMemoryStorage() };
  await mod.clearWeeklyCheckIns();

  const older = await mod.createWeeklyCheckIn({
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: '2026-12-01',
    pregnancyWeek: 20,
    mood: 'calm',
    energyLevel: 'moderate',
    sleepQuality: 'fair',
    symptoms: ['fatigue'],
    symptomDescription: 'Tired in evening',
    notes: 'Older entry',
  });

  const newer = await mod.createWeeklyCheckIn({
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: '2026-12-10',
    pregnancyWeek: 21,
    mood: 'happy',
    energyLevel: 'high',
    sleepQuality: 'very_good',
    symptoms: ['none'],
    symptomDescription: '',
    notes: 'Newer entry',
  });

  // Duplicate date must throw DuplicateCheckInError
  await assert.rejects(
    () =>
      mod.createWeeklyCheckIn({
        pregnancyProfileId: 'pregnancy-profile-primary',
        checkInDate: '2026-12-10',
        pregnancyWeek: 21,
        mood: 'sad',
        energyLevel: 'low',
        sleepQuality: 'poor',
        symptoms: ['headache'],
        symptomDescription: '',
        notes: 'Duplicate',
      }),
    (err) => err.name === 'DuplicateCheckInError'
  );

  let loaded = await mod.loadWeeklyCheckIns();
  assert.deepEqual(
    loaded.map((i) => i.id),
    [newer.id, older.id]
  );

  const edited = await mod.updateWeeklyCheckIn(older.id, {
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: '2026-12-02',
    pregnancyWeek: 20,
    mood: 'anxious',
    energyLevel: 'low',
    sleepQuality: 'poor',
    symptoms: ['headache', 'fatigue'],
    symptomDescription: 'Updated note',
    notes: 'Edited',
  });
  assert.equal(edited.createdAt, older.createdAt);
  assert.equal(edited.mood, 'anxious');

  await mod.deleteWeeklyCheckIn(newer.id);
  loaded = await mod.loadWeeklyCheckIns();
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].id, older.id);
});

test('English, Hindi, and Kannada weeklyCheckIn translations are complete', () => {
  for (const lang of ['en', 'hi', 'kn']) {
    const wc = mod.TRANSLATIONS[lang].weeklyCheckIn;
    assert.ok(wc.pageTitle.length > 0);
    assert.ok(wc.disclaimer.length > 0);
    assert.equal(Object.keys(wc.moods).length, 6);
    assert.equal(Object.keys(wc.energyLevels).length, 4);
    assert.equal(Object.keys(wc.sleepQualities).length, 4);
    assert.equal(Object.keys(wc.symptoms).length, 8);
  }
});

test('Historical check-in dates calculate pregnancyWeek from checkInDate (not today) and respect LMP vs clinician EDD', () => {
  // LMP = 2026-06-01, today = 2026-12-13 (27w 6d by LMP)
  // Historical checkInDate = 2026-09-06 -> 97 days = 13w 6d -> Week 13
  const day97 = mod.resolveCheckInPregnancyWeek({
    lmpDate: '2026-06-01',
    checkInDate: '2026-09-06',
    fallbackTodayIso: '2026-12-13',
  });
  assert.equal(day97.pregnancyWeek, 13);
  assert.equal(day97.datingMethodLabel, 'LMP estimate (+280 days)');
  assert.equal(day97.isPreservedHistoricalWeek, false);

  // Day 98 boundary: 2026-09-07 -> 14w 0d -> Week 14
  const day98 = mod.resolveCheckInPregnancyWeek({
    lmpDate: '2026-06-01',
    checkInDate: '2026-09-07',
    fallbackTodayIso: '2026-12-13',
  });
  assert.equal(day98.pregnancyWeek, 14);

  // Clinician EDD = 2027-03-15 (+7 days vs LMP EDD 2027-03-08) -> effective start 2026-06-08
  // On 2026-09-07 -> 91 days = 13w 0d -> Week 13 under clinician dating
  const clinicianDay91 = mod.resolveCheckInPregnancyWeek({
    lmpDate: '2026-06-01',
    clinicianDueDate: '2027-03-15',
    checkInDate: '2026-09-07',
    fallbackTodayIso: '2026-12-13',
  });
  assert.equal(clinicianDay91.pregnancyWeek, 13);
  assert.equal(clinicianDay91.datingMethodLabel, 'Clinician-provided due date');
});

test('Editing a historical check-in retains original pregnancyWeek unless checkInDate changes', () => {
  const existingCheckIn = {
    checkInDate: '2026-09-07',
    pregnancyWeek: 14,
  };

  // Profile later gained a clinician EDD that would shift 2026-09-07 to Week 13,
  // but editing mood/notes WITHOUT changing checkInDate preserves Week 14:
  const unchangedDate = mod.resolveCheckInPregnancyWeek({
    lmpDate: '2026-06-01',
    clinicianDueDate: '2027-03-15',
    checkInDate: '2026-09-07',
    fallbackTodayIso: '2026-12-13',
    initialCheckIn: existingCheckIn,
  });
  assert.equal(unchangedDate.pregnancyWeek, 14);
  assert.equal(unchangedDate.isPreservedHistoricalWeek, true);

  // Changing checkInDate to 2026-09-14 recalculates Week 14 under clinician EDD:
  const changedDate = mod.resolveCheckInPregnancyWeek({
    lmpDate: '2026-06-01',
    clinicianDueDate: '2027-03-15',
    checkInDate: '2026-09-14',
    fallbackTodayIso: '2026-12-13',
    initialCheckIn: existingCheckIn,
  });
  assert.equal(changedDate.pregnancyWeek, 14);
  assert.equal(changedDate.isPreservedHistoricalWeek, false);

  // Changing checkInDate to 2026-09-21 recalculates Week 15:
  const changedLaterDate = mod.resolveCheckInPregnancyWeek({
    lmpDate: '2026-06-01',
    clinicianDueDate: '2027-03-15',
    checkInDate: '2026-09-21',
    fallbackTodayIso: '2026-12-13',
    initialCheckIn: existingCheckIn,
  });
  assert.equal(changedLaterDate.pregnancyWeek, 15);
  assert.equal(changedLaterDate.isPreservedHistoricalWeek, false);
});

test('localStorage fallback enforces duplicate-date prevention on update and preserves createdAt', async () => {
  globalThis.window = { localStorage: createMemoryStorage() };
  await mod.clearWeeklyCheckIns();

  const first = await mod.createWeeklyCheckIn({
    pregnancyProfileId: 'p1',
    checkInDate: '2026-12-01',
    pregnancyWeek: 20,
    mood: 'calm',
    energyLevel: 'moderate',
    sleepQuality: 'good',
    symptoms: ['none'],
    symptomDescription: '',
    notes: 'First',
  });
  const second = await mod.createWeeklyCheckIn({
    pregnancyProfileId: 'p1',
    checkInDate: '2026-12-08',
    pregnancyWeek: 21,
    mood: 'happy',
    energyLevel: 'high',
    sleepQuality: 'good',
    symptoms: ['none'],
    symptomDescription: '',
    notes: 'Second',
  });

  // Attempting to update second to collide with first's date must throw DuplicateCheckInError
  await assert.rejects(
    () =>
      mod.updateWeeklyCheckIn(second.id, {
        pregnancyProfileId: 'p1',
        checkInDate: '2026-12-01',
        pregnancyWeek: 20,
        mood: 'happy',
        energyLevel: 'high',
        sleepQuality: 'good',
        symptoms: ['none'],
        symptomDescription: '',
        notes: 'Collision',
      }),
    (err) => err.name === 'DuplicateCheckInError'
  );

  // Updating second on its own date preserves createdAt and keeps historical week
  const updatedSameDate = await mod.updateWeeklyCheckIn(second.id, {
    pregnancyProfileId: 'p1',
    checkInDate: '2026-12-08',
    pregnancyWeek: 21,
    mood: 'anxious',
    energyLevel: 'low',
    sleepQuality: 'fair',
    symptoms: ['fatigue'],
    symptomDescription: 'Mild',
    notes: 'Edited',
  });
  assert.equal(updatedSameDate.createdAt, second.createdAt);
  assert.equal(updatedSameDate.pregnancyWeek, 21);
  assert.equal(updatedSameDate.mood, 'anxious');
  assert.equal((await mod.loadWeeklyCheckIns()).length, 2);
  assert.equal(first.pregnancyWeek, 20);
});

