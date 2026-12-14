import {
  CheckInEnergyLevel,
  CheckInMood,
  CheckInSleepQuality,
  CheckInSymptom,
  WeeklyCheckIn,
} from '../../types';
import {
  calculatePregnancyMetrics,
  diffDaysBetweenIsoDates,
  getTodayIsoDate,
  parseIsoDateOnly,
} from './pregnancyCalculations';

export const CHECK_IN_MOODS: CheckInMood[] = [
  'happy',
  'calm',
  'anxious',
  'sad',
  'irritated',
  'other',
];

export const CHECK_IN_ENERGY_LEVELS: CheckInEnergyLevel[] = [
  'very_low',
  'low',
  'moderate',
  'high',
];

export const CHECK_IN_SLEEP_QUALITIES: CheckInSleepQuality[] = [
  'poor',
  'fair',
  'good',
  'very_good',
];

export const CHECK_IN_SYMPTOMS: CheckInSymptom[] = [
  'nausea',
  'fatigue',
  'headache',
  'back_discomfort',
  'heartburn',
  'swelling',
  'other',
  'none',
];

export interface WeeklyCheckInFormValues {
  checkInDate: string;
  mood: CheckInMood | '';
  energyLevel: CheckInEnergyLevel | '';
  sleepQuality: CheckInSleepQuality | '';
  symptoms: CheckInSymptom[];
  symptomDescription: string;
  notes: string;
}

export type WeeklyCheckInValidationErrorKey =
  | 'checkInDate'
  | 'mood'
  | 'energyLevel'
  | 'sleepQuality'
  | 'symptoms'
  | 'duplicateDate';

export type WeeklyCheckInValidationErrors = Partial<
  Record<WeeklyCheckInValidationErrorKey, string>
>;

/**
 * Enforces symptom selection rules:
 * - Selecting 'none' clears all other symptoms (or toggles 'none' off if already selected).
 * - Selecting any specific symptom clears 'none' and toggles that symptom.
 */
export function toggleCheckInSymptom(
  current: CheckInSymptom[],
  toggled: CheckInSymptom
): CheckInSymptom[] {
  if (toggled === 'none') {
    return current.includes('none') ? [] : ['none'];
  }

  const withoutNone = current.filter((item) => item !== 'none');
  if (withoutNone.includes(toggled)) {
    return withoutNone.filter((item) => item !== toggled);
  }
  return [...withoutNone, toggled];
}

export function findDuplicateCheckInByDate(
  existingCheckIns: WeeklyCheckIn[],
  pregnancyProfileId: string,
  checkInDate: string,
  editingCheckInId?: string
): WeeklyCheckIn | undefined {
  return existingCheckIns.find(
    (entry) =>
      entry.pregnancyProfileId === pregnancyProfileId &&
      entry.checkInDate === checkInDate &&
      entry.id !== editingCheckInId
  );
}

export interface CheckInValidationMessages {
  invalidDate: string;
  futureDate: string;
  moodRequired: string;
  energyRequired: string;
  sleepRequired: string;
  symptomsRequired: string;
  duplicateDate: string;
}

export const DEFAULT_CHECKIN_ERROR_MESSAGES: CheckInValidationMessages = {
  invalidDate: 'Please enter a valid check-in date.',
  futureDate: 'Check-in date cannot be in the future.',
  moodRequired: 'Please select how you are feeling (mood).',
  energyRequired: 'Please select your energy level.',
  sleepRequired: 'Please select your sleep quality.',
  symptomsRequired: 'Please select at least one symptom or choose None.',
  duplicateDate:
    'A check-in already exists for this date. Edit the existing entry in your history instead.',
};

export function validateWeeklyCheckInForm(
  values: WeeklyCheckInFormValues,
  options: {
    todayIso?: string;
    existingCheckIns?: WeeklyCheckIn[];
    pregnancyProfileId?: string;
    editingCheckInId?: string;
    messages?: CheckInValidationMessages;
  } = {}
): WeeklyCheckInValidationErrors {
  const todayIso = options.todayIso ?? getTodayIsoDate();
  const messages = options.messages ?? DEFAULT_CHECKIN_ERROR_MESSAGES;
  const errors: WeeklyCheckInValidationErrors = {};

  const parsedDate = parseIsoDateOnly(values.checkInDate);
  if (!values.checkInDate.trim() || !parsedDate) {
    errors.checkInDate = messages.invalidDate;
  } else if (diffDaysBetweenIsoDates(values.checkInDate, todayIso) < 0) {
    errors.checkInDate = messages.futureDate;
  } else if (options.existingCheckIns && options.pregnancyProfileId) {
    const duplicate = findDuplicateCheckInByDate(
      options.existingCheckIns,
      options.pregnancyProfileId,
      values.checkInDate.trim(),
      options.editingCheckInId
    );
    if (duplicate) {
      errors.duplicateDate = messages.duplicateDate;
    }
  }

  if (!values.mood || !CHECK_IN_MOODS.includes(values.mood)) {
    errors.mood = messages.moodRequired;
  }

  if (
    !values.energyLevel ||
    !CHECK_IN_ENERGY_LEVELS.includes(values.energyLevel)
  ) {
    errors.energyLevel = messages.energyRequired;
  }

  if (
    !values.sleepQuality ||
    !CHECK_IN_SLEEP_QUALITIES.includes(values.sleepQuality)
  ) {
    errors.sleepQuality = messages.sleepRequired;
  }

  if (!values.symptoms || values.symptoms.length === 0) {
    errors.symptoms = messages.symptomsRequired;
  }

  return errors;
}

/**
 * Resolves the pregnancy week for a check-in:
 * - When editing an existing check-in whose date has not changed, preserves its originally recorded week.
 * - Otherwise calculates the week for the selected checkInDate using the active dating method (LMP or clinician EDD).
 */
export function resolveCheckInPregnancyWeek(params: {
  lmpDate: string;
  clinicianDueDate?: string;
  checkInDate: string;
  fallbackTodayIso: string;
  initialCheckIn?: Pick<WeeklyCheckIn, 'checkInDate' | 'pregnancyWeek'>;
}): {
  pregnancyWeek: number;
  datingMethodLabel: string;
  dueDateSource: 'clinician' | 'lmp';
  isPreservedHistoricalWeek: boolean;
} {
  const trimmedDate = params.checkInDate.trim();
  const targetDate = parseIsoDateOnly(trimmedDate)
    ? trimmedDate
    : params.fallbackTodayIso;

  const metrics = calculatePregnancyMetrics(
    params.lmpDate,
    params.clinicianDueDate || undefined,
    targetDate
  );

  if (
    params.initialCheckIn &&
    trimmedDate === params.initialCheckIn.checkInDate
  ) {
    return {
      pregnancyWeek: params.initialCheckIn.pregnancyWeek,
      datingMethodLabel: metrics.datingMethodLabel,
      dueDateSource: metrics.dueDateSource,
      isPreservedHistoricalWeek: true,
    };
  }

  return {
    pregnancyWeek: metrics.completedWeeks,
    datingMethodLabel: metrics.datingMethodLabel,
    dueDateSource: metrics.dueDateSource,
    isPreservedHistoricalWeek: false,
  };
}
