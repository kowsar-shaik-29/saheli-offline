import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require('esbuild');

// Bundle TypeScript modules from src/ into a temp CJS module so Node's test runner
// tests the exact production TypeScript implementation without extra test dependencies.
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'saheli-unit-'));
const bundlePath = path.join(tmpDir, 'pregnancy-bundle.cjs');

await esbuild.build({
  stdin: {
    contents: `
      export * from './src/modules/pregnancy/pregnancyCalculations.ts';
      export * from './src/modules/pregnancy/pregnancyValidation.ts';
      export * from './src/modules/pregnancy/weeklyPregnancyContent.ts';
      export { formatFriendlyDate } from './src/utils/dateUtils.ts';
      export { upsertPregnancyProfileInState } from './src/database/indexedDb.ts';
      export { DEMO_SEED_DATA } from './src/database/seedData.ts';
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

test('Date-only display stays on the selected calendar day across timezones', () => {
  const originalTimezone = process.env.TZ;
  process.env.TZ = 'America/Los_Angeles';
  try {
    assert.equal(mod.formatFriendlyDate('2026-01-01'), '1 Jan 2026');
    assert.equal(mod.formatFriendlyDate('2026-02-30'), '2026-02-30');
  } finally {
    if (originalTimezone === undefined) delete process.env.TZ;
    else process.env.TZ = originalTimezone;
  }
});

test('Due date calculation adds exactly 280 days to LMP', () => {
  assert.equal(
    mod.calculateEstimatedDueDateFromLmp('2026-01-01'),
    '2026-10-08'
  );
  // Leap year boundary check (2024 is leap year)
  assert.equal(
    mod.calculateEstimatedDueDateFromLmp('2024-01-01'),
    '2024-10-07'
  );
});

test('Pregnancy gestational age calculates completed weeks and remaining days', () => {
  const age1 = mod.calculateGestationalAge('2026-01-01', '2026-01-01');
  assert.deepEqual(age1, { completedWeeks: 0, remainingDays: 0, totalDays: 0 });

  const age2 = mod.calculateGestationalAge('2026-01-01', '2026-04-12'); // 101 days = 14w 3d
  assert.deepEqual(age2, {
    completedWeeks: 14,
    remainingDays: 3,
    totalDays: 101,
  });
});

test('Trimester calculation uses <14, 14..27, and >=28 week boundaries', () => {
  assert.equal(mod.calculateTrimester(0), 1);
  assert.equal(mod.calculateTrimester(13), 1);
  assert.equal(mod.calculateTrimester(14), 2);
  assert.equal(mod.calculateTrimester(27), 2);
  assert.equal(mod.calculateTrimester(28), 3);
  assert.equal(mod.calculateTrimester(40), 3);
});

test('calculatePregnancyMetrics uses consistent dating method without silently mixing LMP and clinician EDD', () => {
  // 1. LMP-only dating
  const lmpOnly = mod.calculatePregnancyMetrics(
    '2026-06-01',
    undefined,
    '2026-11-02'
  );
  assert.equal(lmpOnly.dueDateSource, 'lmp');
  assert.equal(lmpOnly.datingMethodLabel, 'LMP estimate (+280 days)');
  assert.equal(lmpOnly.lmpEstimatedDueDate, '2027-03-08');
  assert.equal(lmpOnly.activeDueDate, '2027-03-08');
  assert.equal(lmpOnly.completedWeeks, 22);
  assert.equal(lmpOnly.remainingDaysInWeek, 0);
  assert.equal(lmpOnly.totalElapsedDays, 154);
  assert.equal(lmpOnly.trimester, 2);
  assert.equal(lmpOnly.daysRemaining, 126);
  assert.equal(lmpOnly.daysPastDueDate, 0);
  assert.equal(lmpOnly.totalElapsedDays + lmpOnly.daysRemaining, 280);

  // 2. Clinician-provided EDD shifts all active metrics consistently to (clinicianEDD - 280d)
  // Raw LMP '2026-06-01' -> LMP EDD '2027-03-08', but clinician EDD is '2027-03-15' (+7 days later)
  // On '2026-11-02': 133 days remain -> 280 - 133 = 147 elapsed days = 21w 0d
  const withClinician = mod.calculatePregnancyMetrics(
    '2026-06-01',
    '2027-03-15',
    '2026-11-02'
  );
  assert.equal(withClinician.dueDateSource, 'clinician');
  assert.equal(withClinician.datingMethodLabel, 'Clinician-provided due date');
  assert.equal(withClinician.lmpEstimatedDueDate, '2027-03-08'); // kept separately
  assert.equal(withClinician.activeDueDate, '2027-03-15');
  assert.equal(withClinician.totalElapsedDays, 147);
  assert.equal(withClinician.completedWeeks, 21);
  assert.equal(withClinician.remainingDaysInWeek, 0);
  assert.equal(withClinician.daysRemaining, 133);
  assert.equal(withClinician.totalElapsedDays + withClinician.daysRemaining, 280);
  assert.equal(withClinician.progressPercentage, Math.round((147 / 280) * 100));
});

test('Form validation rejects missing name, invalid dates, future DOB/LMP, and invalid phone', () => {
  const today = '2026-12-13';
  const errors = mod.validatePregnancyProfileForm(
    {
      fullName: '   ',
      dateOfBirth: '2027-01-01', // future DOB
      lmpDate: '2026-12-20', // future LMP
      bloodGroup: '',
      emergencyContactName: '',
      emergencyContactPhone: '1234', // invalid phone
      clinicianDueDate: '2026-11-01', // before LMP
      additionalNotes: '',
    },
    today
  );

  assert.ok(errors.fullName);
  assert.match(errors.dateOfBirth, /future/i);
  assert.match(errors.lmpDate, /future/i);
  assert.ok(errors.emergencyContactPhone);
  assert.ok(errors.clinicianDueDate);

  // Invalid calendar date check
  assert.equal(mod.parseIsoDateOnly('2026-02-30'), null);
});

test('Form validation accepts valid fictional profile data', () => {
  const today = '2026-12-13';
  const errors = mod.validatePregnancyProfileForm(
    {
      fullName: 'Asha Devi (Demo)',
      dateOfBirth: '1997-05-14',
      lmpDate: '2026-07-12',
      bloodGroup: 'O+',
      emergencyContactName: 'Meera (Demo)',
      emergencyContactPhone: '+91 9876543210',
      clinicianDueDate: '2027-04-20',
      additionalNotes: 'Fictional test entry',
    },
    today
  );
  assert.deepEqual(errors, {});
});

test('upsertPregnancyProfileInState creates and updates a single profile without duplicates', () => {
  const created = mod.upsertPregnancyProfileInState(mod.DEMO_SEED_DATA, {
    fullName: 'Asha Devi (Demo)',
    dateOfBirth: '1997-05-14',
    lmpDate: '2026-07-12',
    bloodGroup: 'A+',
  });

  assert.ok(created.pregnancyProfile);
  assert.equal(created.pregnancyProfile.id, 'pregnancy-profile-primary');
  assert.equal(created.pregnancyProfile.fullName, 'Asha Devi (Demo)');

  const updated = mod.upsertPregnancyProfileInState(created, {
    fullName: 'Asha Devi Updated (Demo)',
    dateOfBirth: '1997-05-14',
    lmpDate: '2026-07-12',
    bloodGroup: 'B+',
    clinicianDueDate: '2027-04-22',
  });

  assert.equal(updated.pregnancyProfile.id, 'pregnancy-profile-primary');
  assert.equal(updated.pregnancyProfile.fullName, 'Asha Devi Updated (Demo)');
  assert.equal(
    updated.pregnancyProfile.createdAt,
    created.pregnancyProfile.createdAt
  );
  assert.equal(updated.pregnancy.estimatedDueDate, '2027-04-22');
});

test('Week transition boundaries and timeline week statuses (completed, current, upcoming)', () => {
  // Day 97 from 2026-01-01 = 2026-04-08 -> 13w 6d (Trimester 1)
  const day97 = mod.calculatePregnancyMetrics('2026-01-01', undefined, '2026-04-08');
  assert.equal(day97.completedWeeks, 13);
  assert.equal(day97.remainingDaysInWeek, 6);
  assert.equal(day97.trimester, 1);

  // Day 98 from 2026-01-01 = 2026-04-09 -> 14w 0d (Trimester 2 transition)
  const day98 = mod.calculatePregnancyMetrics('2026-01-01', undefined, '2026-04-09');
  assert.equal(day98.completedWeeks, 14);
  assert.equal(day98.remainingDaysInWeek, 0);
  assert.equal(day98.trimester, 2);

  // Day 195 -> 27w 6d (Trimester 2); Day 196 -> 28w 0d (Trimester 3 transition)
  const day195 = mod.calculatePregnancyMetrics('2026-01-01', undefined, '2026-07-15');
  assert.equal(day195.completedWeeks, 27);
  assert.equal(day195.remainingDaysInWeek, 6);
  assert.equal(day195.trimester, 2);

  const day196 = mod.calculatePregnancyMetrics('2026-01-01', undefined, '2026-07-16');
  assert.equal(day196.completedWeeks, 28);
  assert.equal(day196.remainingDaysInWeek, 0);
  assert.equal(day196.trimester, 3);

  // Timeline status classification
  assert.equal(mod.getTimelineWeekStatus(13, 14), 'completed');
  assert.equal(mod.getTimelineWeekStatus(14, 14), 'current');
  assert.equal(mod.getTimelineWeekStatus(15, 14), 'upcoming');
  assert.equal(mod.getTimelineWeekStatus(1, 0), 'current');
});

test('Due date countdown and past-due handling never return negative days and preserve source', () => {
  const before = mod.calculatePregnancyMetrics('2026-01-01', undefined, '2026-10-01');
  assert.equal(before.daysRemaining, 7);
  assert.equal(before.daysPastDueDate, 0);
  assert.equal(before.isPastDueDate, false);

  const onDue = mod.calculatePregnancyMetrics('2026-01-01', undefined, '2026-10-08');
  assert.equal(onDue.daysRemaining, 0);
  assert.equal(onDue.daysPastDueDate, 0);
  assert.equal(onDue.isPastDueDate, false);
  assert.equal(onDue.progressPercentage, 100);

  // 4 days past LMP estimated due date
  const pastDueLmp = mod.calculatePregnancyMetrics('2026-01-01', undefined, '2026-10-12');
  assert.equal(pastDueLmp.daysRemaining, 0);
  assert.equal(pastDueLmp.daysPastDueDate, 4);
  assert.equal(pastDueLmp.isPastDueDate, true);
  assert.equal(pastDueLmp.dueDateSource, 'lmp');
  assert.equal(pastDueLmp.progressPercentage, 100);

  // 3 days past clinician-provided due date
  const pastDueClinician = mod.calculatePregnancyMetrics('2026-01-01', '2026-10-10', '2026-10-13');
  assert.equal(pastDueClinician.daysRemaining, 0);
  assert.equal(pastDueClinician.daysPastDueDate, 3);
  assert.equal(pastDueClinician.isPastDueDate, true);
  assert.equal(pastDueClinician.dueDateSource, 'clinician');
  assert.equal(pastDueClinician.progressPercentage, 100);
});

test('Progress percentage formula is elapsed / 280 * 100 capped between 0 and 100', () => {
  assert.equal(mod.calculateProgressPercentage(-5), 0);
  assert.equal(mod.calculateProgressPercentage(0), 0);
  assert.equal(mod.calculateProgressPercentage(140), 50);
  assert.equal(mod.calculateProgressPercentage(280), 100);
  assert.equal(mod.calculateProgressPercentage(310), 100);
});

test('Missing pregnancy profile defaults cleanly to null in seed data', () => {
  assert.equal(mod.DEMO_SEED_DATA.pregnancyProfile, null);
});

test('Weekly placeholder content covers weeks 1-40 cleanly without fetal measurements or medical advice', () => {
  assert.equal(mod.WEEKLY_PREGNANCY_CONTENT.length, 40);
  const seenWeeks = new Set();
  for (let w = 1; w <= 40; w++) {
    const entry = mod.getWeeklyPregnancyInfo(w);
    seenWeeks.add(entry.weekNumber);
    assert.equal(entry.weekNumber, w);
    assert.equal(entry.trimester, w < 14 ? 1 : w < 28 ? 2 : 3);
    assert.equal(entry.isPlaceholderContent, true);
    assert.ok(entry.educationalOverview.length > 10);
    assert.ok(entry.generalBodyChanges.length > 10);
    assert.ok(entry.generalPregnancyInfo.length > 10);
    assert.ok(entry.questionsForClinician.length >= 2);
    const combined = `${entry.educationalOverview} ${entry.generalBodyChanges} ${entry.generalPregnancyInfo}`;
    assert.equal(/\b(cm|mm|grams?|ounces?|inches|fruit|seed|take|dosage|prescribe|mg)\b/i.test(combined), false);
  }
  assert.equal(seenWeeks.size, 40);
});

