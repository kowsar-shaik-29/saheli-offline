import { MedicineFrequency, PrescribedMedicine } from '../../types';
import {
  diffDaysBetweenIsoDates,
  parseIsoDateOnly,
} from '../pregnancy/pregnancyCalculations';

export const MEDICINE_FREQUENCIES: MedicineFrequency[] = [
  'once_daily',
  'twice_daily',
  'three_times_daily',
  'as_needed',
  'custom',
];

export interface MedicineFormValues {
  medicineName: string;
  dosageInstructions: string;
  frequency: MedicineFrequency;
  reminderTimes: string[];
  startDate: string;
  endDate: string;
  prescribingClinician: string;
  prescriptionNotes: string;
}

export type MedicineValidationErrorKey =
  | 'medicineName'
  | 'dosageInstructions'
  | 'frequency'
  | 'reminderTimes'
  | 'startDate'
  | 'endDate'
  | 'duplicateMedicine';

export type MedicineValidationErrors = Partial<
  Record<MedicineValidationErrorKey, string>
>;

export interface MedicineValidationMessages {
  nameRequired: string;
  dosageRequired: string;
  frequencyRequired: string;
  reminderTimeRequired: string;
  reminderTimeInvalid: string;
  startDateInvalid: string;
  endDateInvalid: string;
  endDateBeforeStart: string;
  duplicateActiveMedicine: string;
}

export const DEFAULT_MEDICINE_VALIDATION_MESSAGES: MedicineValidationMessages =
  {
    nameRequired: 'Medicine name from your prescription is required.',
    dosageRequired:
      'Dosage instructions (as written on your prescription) are required.',
    frequencyRequired: 'Please select a prescribed frequency.',
    reminderTimeRequired:
      'Please add at least one reminder time for a scheduled medicine.',
    reminderTimeInvalid: 'Reminder times must use valid 24-hour HH:MM format.',
    startDateInvalid: 'Please enter a valid start date.',
    endDateInvalid: 'Please enter a valid end date.',
    endDateBeforeStart: 'End date cannot be earlier than the start date.',
    duplicateActiveMedicine:
      'An active medicine entry with the same name, dosage, and start date already exists.',
  };

export function isValidTimeHHMM(time: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(time.trim());
}

export function normalizeReminderTimes(times: string[]): string[] {
  const unique = new Set<string>();
  for (const raw of times) {
    const t = raw.trim();
    if (isValidTimeHHMM(t)) {
      unique.add(t);
    }
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b));
}

export function findDuplicateActiveMedicine(
  existingMedicines: PrescribedMedicine[],
  values: Pick<
    MedicineFormValues,
    'medicineName' | 'dosageInstructions' | 'startDate'
  >,
  editingId?: string
): PrescribedMedicine | undefined {
  const normName = values.medicineName.trim().toLowerCase();
  const normDosage = values.dosageInstructions.trim().toLowerCase();
  const normStart = values.startDate.trim();

  return existingMedicines.find(
    (med) =>
      med.id !== editingId &&
      med.status === 'active' &&
      med.medicineName.trim().toLowerCase() === normName &&
      med.dosageInstructions.trim().toLowerCase() === normDosage &&
      med.startDate === normStart
  );
}

export function validateMedicineForm(
  values: MedicineFormValues,
  options: {
    existingMedicines?: PrescribedMedicine[];
    editingId?: string;
    messages?: MedicineValidationMessages;
  } = {}
): MedicineValidationErrors {
  const messages = options.messages ?? DEFAULT_MEDICINE_VALIDATION_MESSAGES;
  const errors: MedicineValidationErrors = {};

  if (values.medicineName.trim().length < 2) {
    errors.medicineName = messages.nameRequired;
  }

  if (!values.dosageInstructions.trim()) {
    errors.dosageInstructions = messages.dosageRequired;
  }

  if (!MEDICINE_FREQUENCIES.includes(values.frequency)) {
    errors.frequency = messages.frequencyRequired;
  }

  const trimmedTimes = values.reminderTimes
    .map((t) => t.trim())
    .filter(Boolean);
  if (values.frequency !== 'as_needed' && trimmedTimes.length === 0) {
    errors.reminderTimes = messages.reminderTimeRequired;
  } else if (trimmedTimes.some((t) => !isValidTimeHHMM(t))) {
    errors.reminderTimes = messages.reminderTimeInvalid;
  }

  const startParsed = parseIsoDateOnly(values.startDate);
  if (!values.startDate.trim() || !startParsed) {
    errors.startDate = messages.startDateInvalid;
  }

  if (values.endDate.trim()) {
    const endParsed = parseIsoDateOnly(values.endDate);
    if (!endParsed) {
      errors.endDate = messages.endDateInvalid;
    } else if (
      startParsed &&
      diffDaysBetweenIsoDates(values.startDate, values.endDate) < 0
    ) {
      errors.endDate = messages.endDateBeforeStart;
    }
  }

  if (
    !errors.medicineName &&
    !errors.dosageInstructions &&
    !errors.startDate &&
    options.existingMedicines
  ) {
    const duplicate = findDuplicateActiveMedicine(
      options.existingMedicines,
      values,
      options.editingId
    );
    if (duplicate) {
      errors.duplicateMedicine = messages.duplicateActiveMedicine;
    }
  }

  return errors;
}

