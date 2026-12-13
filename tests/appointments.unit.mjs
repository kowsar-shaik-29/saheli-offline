import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require('esbuild');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'saheli-appts-unit-'));
const bundlePath = path.join(tmpDir, 'appts-bundle.cjs');

await esbuild.build({
  stdin: {
    contents: `
      export * from './src/modules/appointments/appointmentValidation.ts';
      export * from './src/modules/appointments/appointmentUtils.ts';
      export {
        loadDoctorAppointments,
        createDoctorAppointment,
        updateDoctorAppointment,
        updateAppointmentStatus,
        saveAppointmentConsultationNotes,
        loadDoctorQuestions,
        createDoctorQuestion,
        updateDoctorQuestion,
        clearAppointmentsData,
        DuplicateAppointmentError,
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

test('Appointment validation checks required fields, date/time validity, duplicate appointments, and consultation follow-up date', () => {
  const errors = mod.validateAppointmentForm({
    title: ' ',
    clinicianName: '',
    clinicName: 'A',
    appointmentDate: '2026-02-30',
    appointmentTime: '25:99',
    location: '',
    appointmentType: 'routine_anc',
    contactInfo: '',
    personalNotes: '',
  });
  assert.ok(errors.title);
  assert.ok(errors.clinicianName);
  assert.ok(errors.clinicName);
  assert.ok(errors.appointmentDate);
  assert.ok(errors.appointmentTime);
  assert.ok(errors.location);

  // Duplicate active appointment check
  const dup = mod.validateAppointmentForm(
    {
      title: 'ANC Visit (Demo)',
      clinicianName: 'Dr. Demo',
      clinicName: 'Clinic Demo',
      appointmentDate: '2026-12-20',
      appointmentTime: '10:30',
      location: 'Room 2',
      appointmentType: 'routine_anc',
      contactInfo: '',
      personalNotes: '',
    },
    {
      existingAppointments: [
        {
          id: 'appt-1',
          title: 'anc visit (demo)',
          clinicianName: 'Dr. Demo',
          clinicName: 'Clinic Demo',
          appointmentDate: '2026-12-20',
          appointmentTime: '10:30',
          location: 'Room 2',
          appointmentType: 'routine_anc',
          status: 'upcoming',
          isUserEnteredRecord: true,
          createdAt: '2026-12-10T08:00:00Z',
          updatedAt: '2026-12-10T08:00:00Z',
        },
      ],
    }
  );
  assert.ok(dup.duplicateAppointment);

  // Consultation follow-up date cannot be before appointmentDate
  const notesErr = mod.validateConsultationNotesForm(
    {
      summary: 'Visit notes',
      clinicianObservations: '',
      recommendations: '',
      followUpInstructions: '',
      nextAppointmentDate: '2026-12-10',
    },
    '2026-12-20'
  );
  assert.ok(notesErr.nextAppointmentDate);
});

test('Upcoming appointments sort chronologically ascending, past appointments descending, and past-dated upcoming never auto-completes', () => {
  const sample = [
    {
      id: 'u2',
      title: 'Later Visit',
      clinicianName: 'Dr. A',
      clinicName: 'Clinic',
      appointmentDate: '2026-12-28',
      appointmentTime: '14:00',
      location: 'Rm 1',
      appointmentType: 'follow_up',
      status: 'upcoming',
      isUserEnteredRecord: true,
      createdAt: '2026-12-01T08:00:00Z',
      updatedAt: '2026-12-01T08:00:00Z',
    },
    {
      id: 'u1',
      title: 'Past-Dated Still Upcoming',
      clinicianName: 'Dr. A',
      clinicName: 'Clinic',
      appointmentDate: '2026-12-10',
      appointmentTime: '09:00',
      location: 'Rm 1',
      appointmentType: 'routine_anc',
      status: 'upcoming',
      isUserEnteredRecord: true,
      createdAt: '2026-12-01T08:00:00Z',
      updatedAt: '2026-12-01T08:00:00Z',
    },
    {
      id: 'u3',
      title: 'Soon Visit',
      clinicianName: 'Dr. A',
      clinicName: 'Clinic',
      appointmentDate: '2026-12-15',
      appointmentTime: '11:00',
      location: 'Rm 1',
      appointmentType: 'ultrasound_scan',
      status: 'upcoming',
      isUserEnteredRecord: true,
      createdAt: '2026-12-01T08:00:00Z',
      updatedAt: '2026-12-01T08:00:00Z',
    },
    {
      id: 'p1',
      title: 'Old Completed',
      clinicianName: 'Dr. B',
      clinicName: 'Clinic',
      appointmentDate: '2026-11-15',
      appointmentTime: '10:00',
      location: 'Rm 2',
      appointmentType: 'consultation',
      status: 'completed',
      isUserEnteredRecord: true,
      createdAt: '2026-11-01T08:00:00Z',
      updatedAt: '2026-11-15T12:00:00Z',
    },
    {
      id: 'p2',
      title: 'Recent Cancelled',
      clinicianName: 'Dr. B',
      clinicName: 'Clinic',
      appointmentDate: '2026-12-05',
      appointmentTime: '15:00',
      location: 'Rm 2',
      appointmentType: 'lab_visit',
      status: 'cancelled',
      isUserEnteredRecord: true,
      createdAt: '2026-12-01T08:00:00Z',
      updatedAt: '2026-12-04T12:00:00Z',
    },
  ];

  const upcoming = mod.sortUpcomingAppointmentsAsc(sample);
  assert.deepEqual(
    upcoming.map((a) => a.id),
    ['u1', 'u3', 'u2']
  );

  const past = mod.sortPastAppointmentsDesc(sample);
  assert.deepEqual(
    past.map((a) => a.id),
    ['p2', 'p1']
  );

  // Next upcoming appointment on 2026-12-13 prefers future/today ('u3', 2 days away)
  const next = mod.getNextUpcomingAppointment(sample, '2026-12-13');
  assert.equal(next.appointment.id, 'u3');
  assert.equal(next.daysUntil, 2);
  assert.equal(next.isDatePassedWhileUpcoming, false);
});

test('localStorage fallback CRUD for appointments, status updates, consultation notes, and questions', async () => {
  globalThis.window = { localStorage: createMemoryStorage() };
  await mod.clearAppointmentsData();

  const created = await mod.createDoctorAppointment({
    title: 'Routine ANC Visit (Demo)',
    clinicianName: 'Dr. Kavita (Demo)',
    clinicName: 'Community Clinic (Demo)',
    appointmentDate: '2026-12-20',
    appointmentTime: '10:30',
    location: 'Room 4',
    appointmentType: 'routine_anc',
    contactInfo: '555-0100',
    personalNotes: 'Bring wellness notebook',
  });
  assert.equal(created.status, 'upcoming');
  assert.equal(created.isUserEnteredRecord, true);

  // Duplicate active appointment rejected
  await assert.rejects(
    () =>
      mod.createDoctorAppointment({
        title: 'routine anc visit (demo)',
        clinicianName: 'Dr. Kavita (Demo)',
        clinicName: 'Community Clinic (Demo)',
        appointmentDate: '2026-12-20',
        appointmentTime: '10:30',
        location: 'Room 4',
        appointmentType: 'routine_anc',
      }),
    (err) => err.name === 'DuplicateAppointmentError'
  );

  // Questions CRUD & unanswered preservation
  const q1 = await mod.createDoctorQuestion(created.id, 'Question one?');
  const q2 = await mod.createDoctorQuestion(created.id, 'Question two?');
  await mod.updateDoctorQuestion(q1.id, {
    questionText: 'Question one edited?',
    discussed: true,
  });

  // Mark completed & save consultation notes
  const completed = await mod.updateAppointmentStatus(created.id, 'completed');
  assert.equal(completed.status, 'completed');

  const withNotes = await mod.saveAppointmentConsultationNotes(created.id, {
    summary: 'Routine check-in completed',
    clinicianObservations: 'General observation entered by user',
    recommendations: 'Continue hydration log',
    followUpInstructions: 'Return in 4 weeks',
    nextAppointmentDate: '2027-01-17',
  });
  assert.equal(withNotes.consultationNotes.isUserEnteredNote, true);
  assert.equal(withNotes.consultationNotes.nextAppointmentDate, '2027-01-17');

  const loadedQuestions = await mod.loadDoctorQuestions();
  assert.equal(
    mod.getUnansweredQuestionCount(loadedQuestions, created.id),
    1
  );
  assert.equal(loadedQuestions[0].questionText, 'Question one edited?');
  assert.equal(q2.discussed, false);
});

test('English, Hindi, and Kannada appointments translations are complete', () => {
  for (const lang of ['en', 'hi', 'kn']) {
    const a = mod.TRANSLATIONS[lang].appointments;
    assert.ok(a.pageTitle.length > 0);
    assert.ok(a.safetyBody.length > 0);
    assert.equal(Object.keys(a.types).length, 6);
    assert.equal(Object.keys(a.statuses).length, 3);
  }
});

