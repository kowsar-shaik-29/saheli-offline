import { BloodGroup } from '../../types';
import {
  diffDaysBetweenIsoDates,
  getTodayIsoDate,
  parseIsoDateOnly,
} from './pregnancyCalculations';

export interface PregnancyProfileFormValues {
  fullName: string;
  dateOfBirth: string;
  lmpDate: string;
  bloodGroup: BloodGroup;
  emergencyContactName: string;
  emergencyContactPhone: string;
  clinicianDueDate: string;
  additionalNotes: string;
}

export type PregnancyProfileValidationErrors = Partial<
  Record<keyof PregnancyProfileFormValues, string>
>;

export interface PregnancyProfileValidationMessages {
  fullNameRequired: string;
  fullNameMin: string;
  dobRequired: string;
  dobInvalid: string;
  dobFuture: string;
  lmpRequired: string;
  lmpInvalid: string;
  lmpFuture: string;
  lmpAfterDob: string;
  bloodGroupInvalid: string;
  phoneInvalid: string;
  dueDateInvalid: string;
  dueDateAfterLmp: string;
}

export const DEFAULT_PREGNANCY_PROFILE_VALIDATION_MESSAGES: PregnancyProfileValidationMessages =
  {
    fullNameRequired: 'Full name is required.',
    fullNameMin: 'Please enter at least 2 characters for the name.',
    dobRequired: 'Date of birth is required.',
    dobInvalid: 'Please enter a valid date of birth.',
    dobFuture: 'Date of birth cannot be in the future.',
    lmpRequired: 'Last menstrual period (LMP) date is required.',
    lmpInvalid: 'Please enter a valid LMP date.',
    lmpFuture: 'LMP date cannot be in the future.',
    lmpAfterDob: 'LMP date must be after the date of birth.',
    bloodGroupInvalid: 'Please select a valid blood group.',
    phoneInvalid:
      'Please enter a valid phone number (10 to 15 digits, e.g., +91 9876543210).',
    dueDateInvalid: 'Please enter a valid due date.',
    dueDateAfterLmp:
      'Clinician-provided due date must be after the LMP date.',
  };

export const BLOOD_GROUP_OPTIONS: BloodGroup[] = [
  '',
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
];

export function isValidPhoneFormat(phone: string): boolean {
  const trimmed = phone.trim();
  if (!trimmed) return true;
  if (!/^[+\d\s\-()]+$/.test(trimmed)) return false;
  const digitsOnly = trimmed.replace(/\D/g, '');
  return digitsOnly.length >= 10 && digitsOnly.length <= 15;
}

export function validatePregnancyProfileForm(
  values: PregnancyProfileFormValues,
  referenceTodayIso: string = getTodayIsoDate(),
  messages: PregnancyProfileValidationMessages = DEFAULT_PREGNANCY_PROFILE_VALIDATION_MESSAGES
): PregnancyProfileValidationErrors {
  const errors: PregnancyProfileValidationErrors = {};

  // 1. Full name (required)
  const trimmedName = values.fullName.trim();
  if (!trimmedName) {
    errors.fullName = messages.fullNameRequired;
  } else if (trimmedName.length < 2) {
    errors.fullName = messages.fullNameMin;
  }

  // 2. Date of birth (required, valid date, not in future)
  const dobParsed = parseIsoDateOnly(values.dateOfBirth);
  if (!values.dateOfBirth.trim()) {
    errors.dateOfBirth = messages.dobRequired;
  } else if (!dobParsed) {
    errors.dateOfBirth = messages.dobInvalid;
  } else if (diffDaysBetweenIsoDates(values.dateOfBirth, referenceTodayIso) < 0) {
    errors.dateOfBirth = messages.dobFuture;
  }

  // 3. Last menstrual period (required, valid date, not in future, after DOB)
  const lmpParsed = parseIsoDateOnly(values.lmpDate);
  if (!values.lmpDate.trim()) {
    errors.lmpDate = messages.lmpRequired;
  } else if (!lmpParsed) {
    errors.lmpDate = messages.lmpInvalid;
  } else if (diffDaysBetweenIsoDates(values.lmpDate, referenceTodayIso) < 0) {
    errors.lmpDate = messages.lmpFuture;
  } else if (
    dobParsed &&
    diffDaysBetweenIsoDates(values.dateOfBirth, values.lmpDate) <= 0
  ) {
    errors.lmpDate = messages.lmpAfterDob;
  }

  // 4. Blood group (optional)
  if (
    values.bloodGroup &&
    !BLOOD_GROUP_OPTIONS.includes(values.bloodGroup)
  ) {
    errors.bloodGroup = messages.bloodGroupInvalid;
  }

  // 6. Emergency contact phone (optional, valid format if provided)
  if (
    values.emergencyContactPhone.trim() &&
    !isValidPhoneFormat(values.emergencyContactPhone)
  ) {
    errors.emergencyContactPhone = messages.phoneInvalid;
  }

  // 7. Clinician-provided estimated due date (optional, valid date, not before LMP)
  if (values.clinicianDueDate.trim()) {
    const clinicianParsed = parseIsoDateOnly(values.clinicianDueDate);
    if (!clinicianParsed) {
      errors.clinicianDueDate = messages.dueDateInvalid;
    } else if (
      lmpParsed &&
      diffDaysBetweenIsoDates(values.lmpDate, values.clinicianDueDate) <= 0
    ) {
      errors.clinicianDueDate = messages.dueDateAfterLmp;
    }
  }

  return errors;
}

