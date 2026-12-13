import { sortDoseLogsNewestFirst, sortMedicinesNewestFirst, sortWeeklyCheckInsNewestFirst } from '../../database/indexedDb';
import {
  DoctorAppointment,
  DoctorQuestion,
  MedicineDoseLog,
  PregnancyProfile,
  PrescribedMedicine,
  WeeklyCheckIn,
} from '../../types';
import {
  sortPastAppointmentsDesc,
  sortUpcomingAppointmentsAsc,
} from '../appointments/appointmentUtils';
import {
  addDaysToIsoDate,
  calculatePregnancyMetrics,
  diffDaysBetweenIsoDates,
  getTodayIsoDate,
  parseIsoDateOnly,
  PregnancyCalculationsResult,
} from './pregnancyCalculations';
import {
  computeSymptomTrendsSummary,
  SymptomTrendsSummary,
} from './symptomTrendsAnalytics';

export type ReportRangePreset = 'all' | '4w' | '8w' | '12w' | 'custom';

export interface ReportFilterSelection {
  preset: ReportRangePreset;
  customStartDate?: string;
  customEndDate?: string;
}

export interface ResolvedReportPeriod {
  isValid: boolean;
  errorKey?: 'invalidCustomDates' | 'customEndBeforeStart';
  preset: ReportRangePreset;
  startDate: string | null;
  endDate: string | null;
}

export interface ReportQuestionItem extends DoctorQuestion {
  appointmentTitle: string;
  appointmentDate: string;
}

export interface PregnancyHealthReportData {
  schemaVersion: 'saheli-report-v1';
  generatedAtIso: string;
  generatedDateIso: string;
  period: ResolvedReportPeriod;
  hasAnySavedData: boolean;
  pregnancyProfile: PregnancyProfile | null;
  pregnancyProgress: PregnancyCalculationsResult | null;
  weeklyCheckIns: WeeklyCheckIn[];
  symptomTrends: SymptomTrendsSummary;
  prescribedMedicines: PrescribedMedicine[];
  medicineDoseLogs: MedicineDoseLog[];
  upcomingAppointments: DoctorAppointment[];
  pastAppointments: DoctorAppointment[];
  unansweredQuestions: ReportQuestionItem[];
  discussedQuestions: ReportQuestionItem[];
}

const PRESET_DAYS: Record<Exclude<ReportRangePreset, 'all' | 'custom'>, number> =
  {
    '4w': 28,
    '8w': 56,
    '12w': 84,
  };

export function resolveReportPeriod(
  selection: ReportFilterSelection,
  referenceTodayIso: string = getTodayIsoDate()
): ResolvedReportPeriod {
  if (selection.preset === 'all') {
    return {
      isValid: true,
      preset: 'all',
      startDate: null,
      endDate: null,
    };
  }

  if (selection.preset === 'custom') {
    const start = selection.customStartDate?.trim() ?? '';
    const end = selection.customEndDate?.trim() ?? '';
    if (!start || !end || !parseIsoDateOnly(start) || !parseIsoDateOnly(end)) {
      return {
        isValid: false,
        errorKey: 'invalidCustomDates',
        preset: 'custom',
        startDate: start || null,
        endDate: end || null,
      };
    }
    if (diffDaysBetweenIsoDates(start, end) < 0) {
      return {
        isValid: false,
        errorKey: 'customEndBeforeStart',
        preset: 'custom',
        startDate: start,
        endDate: end,
      };
    }
    return {
      isValid: true,
      preset: 'custom',
      startDate: start,
      endDate: end,
    };
  }

  const days = PRESET_DAYS[selection.preset];
  return {
    isValid: true,
    preset: selection.preset,
    startDate: addDaysToIsoDate(referenceTodayIso, -days),
    endDate: referenceTodayIso,
  };
}

export function isDateInsideReportPeriod(
  dateIso: string,
  period: ResolvedReportPeriod
): boolean {
  if (!parseIsoDateOnly(dateIso)) return false;
  if (period.preset === 'all' || !period.startDate || !period.endDate) {
    return true;
  }
  return dateIso >= period.startDate && dateIso <= period.endDate;
}

function deduplicateById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
  }
  return result;
}

export function buildPregnancyHealthReport(params: {
  pregnancyProfile: PregnancyProfile | null;
  weeklyCheckIns: WeeklyCheckIn[];
  prescribedMedicines: PrescribedMedicine[];
  medicineDoseLogs: MedicineDoseLog[];
  appointments: DoctorAppointment[];
  doctorQuestions: DoctorQuestion[];
  filter: ReportFilterSelection;
  now?: Date;
}): PregnancyHealthReportData {
  const now = params.now ?? new Date();
  const generatedDateIso = getTodayIsoDate(now);
  const period = resolveReportPeriod(params.filter, generatedDateIso);

  // Clone / normalize profile without inventing any fields
  const profile = params.pregnancyProfile
    ? { ...params.pregnancyProfile }
    : null;

  const progress = profile
    ? calculatePregnancyMetrics(
        profile.lmpDate,
        profile.clinicianDueDate || undefined,
        generatedDateIso
      )
    : null;

  // Check-ins filtered by checkInDate (if period invalid, return empty safely)
  const rawProfileCheckIns = profile
    ? params.weeklyCheckIns.filter(
        (c) => c.pregnancyProfileId === profile.id
      )
    : params.weeklyCheckIns;

  const filteredCheckIns = period.isValid
    ? sortWeeklyCheckInsNewestFirst(
        deduplicateById(
          rawProfileCheckIns.filter((c) =>
            isDateInsideReportPeriod(c.checkInDate, period)
          )
        )
      )
    : [];

  const symptomTrends = computeSymptomTrendsSummary(filteredCheckIns);

  // Medicines: all if 'all', or overlapping [startDate, endDate] window
  const filteredMedicines = period.isValid
    ? sortMedicinesNewestFirst(
        deduplicateById(
          params.prescribedMedicines.filter((med) => {
            if (period.preset === 'all' || !period.startDate || !period.endDate) {
              return true;
            }
            const medEnd = med.endDate || '9999-12-31';
            return (
              med.startDate <= period.endDate && medEnd >= period.startDate
            );
          })
        )
      )
    : [];

  // Dose history filtered by scheduledDate
  const filteredDoseLogs = period.isValid
    ? sortDoseLogsNewestFirst(
        deduplicateById(
          params.medicineDoseLogs.filter((log) =>
            isDateInsideReportPeriod(log.scheduledDate, period)
          )
        )
      )
    : [];

  // Appointments filtered by appointmentDate
  const filteredAppointments = period.isValid
    ? deduplicateById(
        params.appointments.filter((appt) =>
          isDateInsideReportPeriod(appt.appointmentDate, period)
        )
      )
    : [];

  const upcomingAppointments = sortUpcomingAppointmentsAsc(
    filteredAppointments
  );
  const pastAppointments = sortPastAppointmentsDesc(filteredAppointments);

  // Questions attached to included appointments (or all if 'all')
  const apptLookup = new Map<string, DoctorAppointment>();
  for (const appt of params.appointments) {
    apptLookup.set(appt.id, appt);
  }
  const includedApptIds = new Set(filteredAppointments.map((a) => a.id));

  const scopedQuestions = deduplicateById(params.doctorQuestions)
    .filter((q) => {
      if (period.preset === 'all') return true;
      return includedApptIds.has(q.appointmentId);
    })
    .map<ReportQuestionItem>((q) => {
      const parent = apptLookup.get(q.appointmentId);
      return {
        ...q,
        appointmentTitle: parent?.title ?? '',
        appointmentDate: parent?.appointmentDate ?? '',
      };
    })
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const unansweredQuestions = scopedQuestions.filter((q) => !q.discussed);
  const discussedQuestions = scopedQuestions.filter((q) => q.discussed);

  const hasAnySavedData = Boolean(
    profile ||
      filteredCheckIns.length > 0 ||
      filteredMedicines.length > 0 ||
      filteredDoseLogs.length > 0 ||
      filteredAppointments.length > 0 ||
      scopedQuestions.length > 0
  );

  return {
    schemaVersion: 'saheli-report-v1',
    generatedAtIso: now.toISOString(),
    generatedDateIso,
    period,
    hasAnySavedData,
    pregnancyProfile: profile,
    pregnancyProgress: progress,
    weeklyCheckIns: filteredCheckIns,
    symptomTrends,
    prescribedMedicines: filteredMedicines,
    medicineDoseLogs: filteredDoseLogs,
    upcomingAppointments,
    pastAppointments,
    unansweredQuestions,
    discussedQuestions,
  };
}

export function buildReportJsonExportString(
  report: PregnancyHealthReportData,
  disclaimerText: string
): string {
  return JSON.stringify(
    {
      application: 'SAHELI OFFLINE',
      schemaVersion: report.schemaVersion,
      generatedAt: report.generatedAtIso,
      generatedDate: report.generatedDateIso,
      reportingPeriod: {
        preset: report.period.preset,
        startDate: report.period.startDate,
        endDate: report.period.endDate,
      },
      disclaimer: disclaimerText,
      sections: {
        pregnancyProfile: report.pregnancyProfile,
        pregnancyProgress: report.pregnancyProgress,
        weeklyCheckInHistory: report.weeklyCheckIns,
        symptomTrends: report.symptomTrends,
        prescriptionRecords: report.prescribedMedicines,
        medicineDoseHistory: report.medicineDoseLogs,
        doctorAppointments: {
          upcoming: report.upcomingAppointments,
          past: report.pastAppointments,
        },
        questionsForHealthcareProfessional: {
          unanswered: report.unansweredQuestions,
          discussed: report.discussedQuestions,
        },
      },
    },
    null,
    2
  );
}

