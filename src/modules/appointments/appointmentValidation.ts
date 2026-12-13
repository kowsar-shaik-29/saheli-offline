import { AppointmentType, DoctorAppointment } from '../../types';
import { isValidTimeHHMM } from '../medicines/medicineValidation';
import {
  diffDaysBetweenIsoDates,
  parseIsoDateOnly,
} from '../pregnancy/pregnancyCalculations';

export const APPOINTMENT_TYPES: AppointmentType[] = [
  'routine_anc',
  'ultrasound_scan',
  'lab_visit',
  'consultation',
  'follow_up',
  'other',
];

export interface AppointmentFormValues {
  title: string;
  clinicianName: string;
  clinicName: string;
  appointmentDate: string;
  appointmentTime: string;
  location: string;
  appointmentType: AppointmentType;
  contactInfo: string;
  personalNotes: string;
}

export interface ConsultationNotesFormValues {
  summary: string;
  clinicianObservations: string;
  recommendations: string;
  followUpInstructions: string;
  nextAppointmentDate: string;
}

export type AppointmentValidationErrorKey =
  | 'title'
  | 'clinicianName'
  | 'clinicName'
  | 'appointmentDate'
  | 'appointmentTime'
  | 'location'
  | 'appointmentType'
  | 'duplicateAppointment';

export type AppointmentValidationErrors = Partial<
  Record<AppointmentValidationErrorKey, string>
>;

export interface AppointmentValidationMessages {
  titleRequired: string;
  clinicianRequired: string;
  clinicRequired: string;
  dateInvalid: string;
  timeInvalid: string;
  locationRequired: string;
  typeInvalid: string;
  duplicateAppointment: string;
  nextDateInvalid: string;
  nextDateBeforeVisit: string;
  notesEmpty: string;
  questionRequired: string;
}

export const DEFAULT_APPOINTMENT_VALIDATION_MESSAGES: AppointmentValidationMessages =
  {
    titleRequired: 'Appointment title is required.',
    clinicianRequired: 'Clinician name is required.',
    clinicRequired: 'Hospital or clinic name is required.',
    dateInvalid: 'Please enter a valid appointment date.',
    timeInvalid: 'Please enter a valid appointment time (HH:MM).',
    locationRequired: 'Location is required.',
    typeInvalid: 'Please select a valid appointment type.',
    duplicateAppointment:
      'An active appointment with this title, date, and time already exists.',
    nextDateInvalid: 'Please enter a valid next appointment date.',
    nextDateBeforeVisit:
      'Next appointment date cannot be earlier than the current appointment date.',
    notesEmpty: 'Please enter at least one consultation note field before saving.',
    questionRequired: 'Please enter a question (at least 2 characters).',
  };

export function findDuplicateAppointment(
  existing: DoctorAppointment[],
  values: Pick<
    AppointmentFormValues,
    'title' | 'appointmentDate' | 'appointmentTime'
  >,
  editingId?: string
): DoctorAppointment | undefined {
  const normTitle = values.title.trim().toLowerCase();
  const normDate = values.appointmentDate.trim();
  const normTime = values.appointmentTime.trim();

  return existing.find(
    (item) =>
      item.id !== editingId &&
      item.status !== 'cancelled' &&
      item.title.trim().toLowerCase() === normTitle &&
      item.appointmentDate === normDate &&
      item.appointmentTime === normTime
  );
}

export function validateAppointmentForm(
  values: AppointmentFormValues,
  options: {
    existingAppointments?: DoctorAppointment[];
    editingId?: string;
    messages?: AppointmentValidationMessages;
  } = {}
): AppointmentValidationErrors {
  const messages = options.messages ?? DEFAULT_APPOINTMENT_VALIDATION_MESSAGES;
  const errors: AppointmentValidationErrors = {};

  if (values.title.trim().length < 2) {
    errors.title = messages.titleRequired;
  }
  if (values.clinicianName.trim().length < 2) {
    errors.clinicianName = messages.clinicianRequired;
  }
  if (values.clinicName.trim().length < 2) {
    errors.clinicName = messages.clinicRequired;
  }
  if (!values.appointmentDate.trim() || !parseIsoDateOnly(values.appointmentDate)) {
    errors.appointmentDate = messages.dateInvalid;
  }
  if (!values.appointmentTime.trim() || !isValidTimeHHMM(values.appointmentTime)) {
    errors.appointmentTime = messages.timeInvalid;
  }
  if (values.location.trim().length < 2) {
    errors.location = messages.locationRequired;
  }
  if (!APPOINTMENT_TYPES.includes(values.appointmentType)) {
    errors.appointmentType = messages.typeInvalid;
  }

  if (
    !errors.title &&
    !errors.appointmentDate &&
    !errors.appointmentTime &&
    options.existingAppointments
  ) {
    const dup = findDuplicateAppointment(
      options.existingAppointments,
      values,
      options.editingId
    );
    if (dup) {
      errors.duplicateAppointment = messages.duplicateAppointment;
    }
  }

  return errors;
}

export function validateConsultationNotesForm(
  values: ConsultationNotesFormValues,
  appointmentDate: string,
  messages: AppointmentValidationMessages = DEFAULT_APPOINTMENT_VALIDATION_MESSAGES
): { nextAppointmentDate?: string; general?: string } {
  const errors: { nextAppointmentDate?: string; general?: string } = {};
  const hasAnyContent =
    Boolean(values.summary.trim()) ||
    Boolean(values.clinicianObservations.trim()) ||
    Boolean(values.recommendations.trim()) ||
    Boolean(values.followUpInstructions.trim()) ||
    Boolean(values.nextAppointmentDate.trim());

  if (!hasAnyContent) {
    errors.general = messages.notesEmpty;
    return errors;
  }

  if (values.nextAppointmentDate.trim()) {
    const parsedNext = parseIsoDateOnly(values.nextAppointmentDate);
    if (!parsedNext) {
      errors.nextAppointmentDate = messages.nextDateInvalid;
    } else if (
      parseIsoDateOnly(appointmentDate) &&
      diffDaysBetweenIsoDates(appointmentDate, values.nextAppointmentDate) < 0
    ) {
      errors.nextAppointmentDate = messages.nextDateBeforeVisit;
    }
  }

  return errors;
}

export function validateDoctorQuestion(
  text: string,
  messages: AppointmentValidationMessages = DEFAULT_APPOINTMENT_VALIDATION_MESSAGES
): string | null {
  if (text.trim().length < 2) {
    return messages.questionRequired;
  }
  return null;
}

