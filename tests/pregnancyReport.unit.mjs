import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require('esbuild');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'saheli-report-unit-'));
const bundlePath = path.join(tmpDir, 'report-bundle.cjs');

await esbuild.build({
  stdin: {
    contents: `
      export * from './src/modules/pregnancy/pregnancyReportBuilder.ts';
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
const {
  resolveReportPeriod,
  isDateInsideReportPeriod,
  buildPregnancyHealthReport,
  buildReportJsonExportString,
  TRANSLATIONS,
} = mod;

test.after(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

function createSampleData() {
  const pregnancyProfile = {
    id: 'preg-1',
    fullName: 'Meera Nair (Demo)',
    dateOfBirth: '1996-05-14',
    lmpDate: '2026-06-01',
    bloodGroup: 'O+',
    emergencyContactName: 'Ananya Nair',
    emergencyContactPhone: '9876543210',
    clinicianDueDate: '2027-03-12',
    additionalNotes: 'Fictional demo profile',
    isDemoData: true,
    createdAt: '2026-08-01T09:00:00.000Z',
    updatedAt: '2026-10-01T09:00:00.000Z',
  };

  const weeklyCheckIns = [
    {
      id: 'ci-old',
      pregnancyProfileId: 'preg-1',
      checkInDate: '2026-08-15',
      pregnancyWeek: 10, // Historical week preserved intentionally
      mood: 'calm',
      energyLevel: 'low',
      sleepQuality: 'fair',
      symptoms: ['nausea', 'fatigue'],
      symptomDescription: 'Morning fatigue',
      notes: 'Older check-in note',
      createdAt: '2026-08-15T10:00:00.000Z',
      updatedAt: '2026-08-15T10:00:00.000Z',
    },
    {
      id: 'ci-recent',
      pregnancyProfileId: 'preg-1',
      checkInDate: '2026-12-01',
      pregnancyWeek: 26, // Historical week preserved
      mood: 'happy',
      energyLevel: 'moderate',
      sleepQuality: 'good',
      symptoms: ['none'],
      symptomDescription: '',
      notes: 'Recent check-in note',
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    },
  ];

  const prescribedMedicines = [
    {
      id: 'med-1',
      medicineName: 'Sample Prenatal Iron (Demo)',
      dosageInstructions: '1 tablet after lunch as prescribed',
      frequency: 'once_daily',
      reminderTimes: ['13:30'],
      startDate: '2026-11-20',
      endDate: '2027-01-20',
      prescribingClinician: 'Dr. Kavita Rao (Demo)',
      prescriptionNotes: 'Take with water',
      status: 'active',
      isUserRecordedPrescription: true,
      createdAt: '2026-11-20T08:00:00.000Z',
      updatedAt: '2026-12-02T08:00:00.000Z',
    },
    {
      id: 'med-old',
      medicineName: 'Early Supplement (Demo)',
      dosageInstructions: '5 mg once daily',
      frequency: 'once_daily',
      reminderTimes: ['09:00'],
      startDate: '2026-07-01',
      endDate: '2026-09-01',
      status: 'discontinued',
      discontinuedAt: '2026-09-01T08:00:00.000Z',
      isUserRecordedPrescription: true,
      createdAt: '2026-07-01T08:00:00.000Z',
      updatedAt: '2026-09-01T08:00:00.000Z',
    },
  ];

  const medicineDoseLogs = [
    {
      id: 'dose-old',
      medicineId: 'med-old',
      medicineNameSnapshot: 'Early Supplement (Demo Snapshot)',
      dosageSnapshot: '5 mg once daily snapshot',
      scheduledDate: '2026-08-10',
      scheduledTime: '09:00',
      action: 'skipped',
      recordedAt: '2026-08-10T09:15:00.000Z',
    },
    {
      id: 'dose-recent',
      medicineId: 'med-1',
      medicineNameSnapshot: 'Sample Prenatal Iron (Before Edit Snapshot)',
      dosageSnapshot: '1 tablet original snapshot',
      scheduledDate: '2026-12-05',
      scheduledTime: '13:30',
      action: 'taken',
      recordedAt: '2026-12-05T13:35:00.000Z',
    },
  ];

  const appointments = [
    {
      id: 'appt-past',
      title: 'First Trimester Check (Demo)',
      clinicianName: 'Dr. Kavita Rao',
      clinicName: 'Asha Clinic (Demo)',
      appointmentDate: '2026-08-20',
      appointmentTime: '10:30',
      location: 'Room 4',
      appointmentType: 'routine_anc',
      status: 'completed',
      consultationNotes: {
        summary: 'Routine check discussed.',
        clinicianObservations: 'BP recorded by user',
        recommendations: 'Hydration note entered by user',
        followUpInstructions: 'Next visit in 4 weeks',
        nextAppointmentDate: '2026-12-20',
        isUserEnteredNote: true,
        updatedAt: '2026-08-20T11:30:00.000Z',
      },
      isUserEnteredRecord: true,
      createdAt: '2026-08-10T09:00:00.000Z',
      updatedAt: '2026-08-20T11:30:00.000Z',
    },
    {
      id: 'appt-upcoming',
      title: 'Third Trimester Review (Demo)',
      clinicianName: 'Dr. Kavita Rao',
      clinicName: 'Asha Clinic (Demo)',
      appointmentDate: '2026-12-20',
      appointmentTime: '11:00',
      location: 'Main Block',
      appointmentType: 'follow_up',
      status: 'upcoming',
      consultationNotes: null,
      isUserEnteredRecord: true,
      createdAt: '2026-12-01T09:00:00.000Z',
      updatedAt: '2026-12-01T09:00:00.000Z',
    },
    {
      id: 'appt-cancelled',
      title: 'Rescheduled Lab Slot (Demo)',
      clinicianName: 'Lab Team',
      clinicName: 'City Diagnostics (Demo)',
      appointmentDate: '2026-11-25',
      appointmentTime: '08:00',
      location: 'Ground Floor',
      appointmentType: 'lab_visit',
      status: 'cancelled',
      consultationNotes: null,
      isUserEnteredRecord: true,
      createdAt: '2026-11-15T09:00:00.000Z',
      updatedAt: '2026-11-24T09:00:00.000Z',
    },
  ];

  const doctorQuestions = [
    {
      id: 'q-discussed',
      appointmentId: 'appt-past',
      questionText: 'Should I continue iron timing after lunch?',
      discussed: true,
      createdAt: '2026-08-18T09:00:00.000Z',
      updatedAt: '2026-08-20T11:00:00.000Z',
    },
    {
      id: 'q-unanswered',
      appointmentId: 'appt-upcoming',
      questionText: 'Which third-trimester screening dates should I book?',
      discussed: false,
      createdAt: '2026-12-02T09:00:00.000Z',
      updatedAt: '2026-12-02T09:00:00.000Z',
    },
  ];

  return {
    pregnancyProfile,
    weeklyCheckIns,
    prescribedMedicines,
    medicineDoseLogs,
    appointments,
    doctorQuestions,
  };
}

test('resolveReportPeriod handles presets and custom range validation', () => {
  const allPeriod = resolveReportPeriod({ preset: 'all' }, '2026-12-13');
  assert.equal(allPeriod.isValid, true);
  assert.equal(allPeriod.startDate, null);
  assert.equal(allPeriod.endDate, null);

  const w4Period = resolveReportPeriod({ preset: '4w' }, '2026-12-13');
  assert.equal(w4Period.isValid, true);
  assert.equal(w4Period.startDate, '2026-11-15');
  assert.equal(w4Period.endDate, '2026-12-13');

  const invalidCustom = resolveReportPeriod(
    { preset: 'custom', customStartDate: '', customEndDate: '2026-12-13' },
    '2026-12-13'
  );
  assert.equal(invalidCustom.isValid, false);
  assert.equal(invalidCustom.errorKey, 'invalidCustomDates');

  const reversedCustom = resolveReportPeriod(
    {
      preset: 'custom',
      customStartDate: '2026-12-15',
      customEndDate: '2026-12-01',
    },
    '2026-12-13'
  );
  assert.equal(reversedCustom.isValid, false);
  assert.equal(reversedCustom.errorKey, 'customEndBeforeStart');

  assert.equal(isDateInsideReportPeriod('2026-11-15', w4Period), true);
  assert.equal(isDateInsideReportPeriod('2026-11-14', w4Period), false);
});

test('buildPregnancyHealthReport generates complete report preserving snapshots, historical weeks, statuses, and questions', () => {
  const sample = createSampleData();
  const snapshotBefore = structuredClone(sample);
  const now = new Date('2026-12-13T12:00:00');

  const report = buildPregnancyHealthReport({
    ...sample,
    filter: { preset: 'all' },
    now,
  });

  // Never mutate inputs
  assert.deepStrictEqual(sample, snapshotBefore);

  assert.equal(report.hasAnySavedData, true);
  assert.equal(report.generatedDateIso, '2026-12-13');
  assert.equal(report.pregnancyProfile.fullName, 'Meera Nair (Demo)');
  assert.equal(report.pregnancyProgress.dueDateSource, 'clinician');
  assert.equal(report.pregnancyProgress.activeDueDate, '2027-03-12');
  assert.equal(report.pregnancyProgress.lmpEstimatedDueDate, '2027-03-08');

  // Historical week preserved on old & recent check-ins, newest first
  assert.equal(report.weeklyCheckIns.length, 2);
  assert.equal(report.weeklyCheckIns[0].id, 'ci-recent');
  assert.equal(report.weeklyCheckIns[0].pregnancyWeek, 26);
  assert.equal(report.weeklyCheckIns[1].id, 'ci-old');
  assert.equal(report.weeklyCheckIns[1].pregnancyWeek, 10);

  // Symptom trends exclude 'none'
  assert.equal(report.symptomTrends.totalCheckIns, 2);
  assert.equal(
    report.symptomTrends.symptomFrequencies.some((s) => s.symptom === 'none'),
    false
  );
  assert.equal(report.symptomTrends.symptomFrequencies.length, 2);

  // Medicine dose snapshot accuracy
  assert.equal(report.medicineDoseLogs.length, 2);
  assert.equal(
    report.medicineDoseLogs[0].medicineNameSnapshot,
    'Sample Prenatal Iron (Before Edit Snapshot)'
  );
  assert.equal(
    report.medicineDoseLogs[0].dosageSnapshot,
    '1 tablet original snapshot'
  );

  // Appointments separated cleanly and statuses preserved
  assert.equal(report.upcomingAppointments.length, 1);
  assert.equal(report.upcomingAppointments[0].status, 'upcoming');
  assert.equal(report.pastAppointments.length, 2);
  assert.ok(
    report.pastAppointments.some((a) => a.status === 'completed') &&
      report.pastAppointments.some((a) => a.status === 'cancelled')
  );

  // Unanswered vs discussed question separation
  assert.equal(report.unansweredQuestions.length, 1);
  assert.equal(report.unansweredQuestions[0].id, 'q-unanswered');
  assert.equal(
    report.unansweredQuestions[0].appointmentTitle,
    'Third Trimester Review (Demo)'
  );
  assert.equal(report.discussedQuestions.length, 1);
  assert.equal(report.discussedQuestions[0].id, 'q-discussed');
});

test('buildPregnancyHealthReport filters accurately by 4w and custom ranges and deduplicates IDs', () => {
  const sample = createSampleData();
  const duplicateCheckIn = structuredClone(sample.weeklyCheckIns[1]);
  const now = new Date('2026-12-13T12:00:00');

  // In 4w (2026-11-15 to 2026-12-13): ci-recent (2026-12-01), med-1, dose-recent (2026-12-05), appt-cancelled (2026-11-25)
  // Excludes ci-old (2026-08-15), dose-old (2026-08-10), med-old (ended 2026-09-01), appt-past (2026-08-20), appt-upcoming (2026-12-20)
  const w4Report = buildPregnancyHealthReport({
    ...sample,
    weeklyCheckIns: [...sample.weeklyCheckIns, duplicateCheckIn],
    filter: { preset: '4w' },
    now,
  });

  assert.equal(w4Report.weeklyCheckIns.length, 1);
  assert.equal(w4Report.weeklyCheckIns[0].id, 'ci-recent');
  assert.equal(w4Report.symptomTrends.totalCheckIns, 1);
  assert.equal(w4Report.prescribedMedicines.length, 1);
  assert.equal(w4Report.prescribedMedicines[0].id, 'med-1');
  assert.equal(w4Report.medicineDoseLogs.length, 1);
  assert.equal(w4Report.medicineDoseLogs[0].id, 'dose-recent');
  assert.equal(w4Report.upcomingAppointments.length, 0);
  assert.equal(w4Report.pastAppointments.length, 1);
  assert.equal(w4Report.pastAppointments[0].id, 'appt-cancelled');

  // Custom date range including upcoming appointment & unanswered question
  const customReport = buildPregnancyHealthReport({
    ...sample,
    filter: {
      preset: 'custom',
      customStartDate: '2026-12-01',
      customEndDate: '2026-12-31',
    },
    now,
  });

  assert.equal(customReport.upcomingAppointments.length, 1);
  assert.equal(customReport.unansweredQuestions.length, 1);
  assert.equal(customReport.discussedQuestions.length, 0);
});

test('buildPregnancyHealthReport handles missing profile and empty history without fabricating data', () => {
  const now = new Date('2026-12-13T12:00:00');
  const emptyReport = buildPregnancyHealthReport({
    pregnancyProfile: null,
    weeklyCheckIns: [],
    prescribedMedicines: [],
    medicineDoseLogs: [],
    appointments: [],
    doctorQuestions: [],
    filter: { preset: 'all' },
    now,
  });

  assert.equal(emptyReport.hasAnySavedData, false);
  assert.equal(emptyReport.pregnancyProfile, null);
  assert.equal(emptyReport.pregnancyProgress, null);
  assert.equal(emptyReport.weeklyCheckIns.length, 0);
  assert.equal(emptyReport.symptomTrends.totalCheckIns, 0);
  assert.equal(emptyReport.prescribedMedicines.length, 0);
  assert.equal(emptyReport.medicineDoseLogs.length, 0);
  assert.equal(emptyReport.upcomingAppointments.length, 0);
  assert.equal(emptyReport.pastAppointments.length, 0);
  assert.equal(emptyReport.unansweredQuestions.length, 0);
  assert.equal(emptyReport.discussedQuestions.length, 0);
});

test('buildReportJsonExportString produces structured JSON with disclaimer and all sections', () => {
  const sample = createSampleData();
  const report = buildPregnancyHealthReport({
    ...sample,
    filter: { preset: 'all' },
    now: new Date('2026-12-13T12:00:00'),
  });

  const jsonStr = buildReportJsonExportString(
    report,
    TRANSLATIONS.en.healthReport.nonDiagnosticBody
  );
  const parsed = JSON.parse(jsonStr);

  assert.equal(parsed.application, 'SAHELI OFFLINE');
  assert.equal(parsed.schemaVersion, 'saheli-report-v1');
  assert.equal(parsed.generatedDate, '2026-12-13');
  assert.equal(parsed.reportingPeriod.preset, 'all');
  assert.equal(
    parsed.disclaimer,
    TRANSLATIONS.en.healthReport.nonDiagnosticBody
  );
  assert.equal(parsed.sections.pregnancyProfile.fullName, 'Meera Nair (Demo)');
  assert.equal(parsed.sections.weeklyCheckInHistory.length, 2);
  assert.equal(parsed.sections.prescriptionRecords.length, 2);
  assert.equal(parsed.sections.medicineDoseHistory.length, 2);
  assert.equal(parsed.sections.doctorAppointments.upcoming.length, 1);
  assert.equal(parsed.sections.doctorAppointments.past.length, 2);
  assert.equal(
    parsed.sections.questionsForHealthcareProfessional.unanswered.length,
    1
  );
  assert.equal(
    parsed.sections.questionsForHealthcareProfessional.discussed.length,
    1
  );
});

test('en, hi, and kn translations provide complete non-empty healthReport strings', () => {
  for (const lang of ['en', 'hi', 'kn']) {
    const dict = TRANSLATIONS[lang];
    assert.ok(dict.nav.report && dict.nav.report.trim().length > 0);
    assert.ok(dict.healthReport);
    for (const [key, val] of Object.entries(dict.healthReport)) {
      if (typeof val === 'string') {
        assert.ok(
          val.trim().length > 0,
          `Missing translation for ${lang}.healthReport.${key}`
        );
      } else if (val && typeof val === 'object') {
        for (const [subKey, subVal] of Object.entries(val)) {
          assert.ok(
            typeof subVal === 'string' && subVal.trim().length > 0,
            `Missing translation for ${lang}.healthReport.${key}.${subKey}`
          );
        }
      }
    }
  }
});

