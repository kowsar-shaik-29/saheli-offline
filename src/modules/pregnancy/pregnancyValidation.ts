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
  referenceTodayIso: string = getTodayIsoDate()
): PregnancyProfileValidationErrors {
  const errors: PregnancyProfileValidationErrors = {};

  // 1. Full name (required)
  const trimmedName = values.fullName.trim();
  if (!trimmedName) {
    errors.fullName = 'Full name is required.';
  } else if (trimmedName.length < 2) {
    errors.fullName = 'Please enter at least 2 characters for the name.';
  }

  // 2. Date of birth (required, valid date, not in future)
  const dobParsed = parseIsoDateOnly(values.dateOfBirth);
  if (!values.dateOfBirth.trim()) {
    errors.dateOfBirth = 'Date of birth is required.';
  } else if (!dobParsed) {
    errors.dateOfBirth = 'Please enter a valid date of birth.';
  } else if (diffDaysBetweenIsoDates(values.dateOfBirth, referenceTodayIso) < 0) {
    errors.dateOfBirth = 'Date of birth cannot be in the future.';
  }

  // 3. Last menstrual period (required, valid date, not in future, after DOB)
  const lmpParsed = parseIsoDateOnly(values.lmpDate);
  if (!values.lmpDate.trim()) {
    errors.lmpDate = 'Last menstrual period (LMP) date is required.';
  } else if (!lmpParsed) {
    errors.lmpDate = 'Please enter a valid LMP date.';
  } else if (diffDaysBetweenIsoDates(values.lmpDate, referenceTodayIso) < 0) {
    errors.lmpDate = 'LMP date cannot be in the future.';
  } else if (
    dobParsed &&
    diffDaysBetweenIsoDates(values.dateOfBirth, values.lmpDate) <= 0
  ) {
    errors.lmpDate = 'LMP date must be after the date of birth.';
  }

  // 4. Blood group (optional)
  if (
    values.bloodGroup &&
    !BLOOD_GROUP_OPTIONS.includes(values.bloodGroup)
  ) {
    errors.bloodGroup = 'Please select a valid blood group.';
  }

  // 6. Emergency contact phone (optional, valid format if provided)
  if (
    values.emergencyContactPhone.trim() &&
    !isValidPhoneFormat(values.emergencyContactPhone)
  ) {
    errors.emergencyContactPhone =
      'Please enter a valid phone number (10 to 15 digits, e.g., +91 9876543210).';
  }

  // 7. Clinician-provided estimated due date (optional, valid date, not before LMP)
  if (values.clinicianDueDate.trim()) {
    const clinicianParsed = parseIsoDateOnly(values.clinicianDueDate);
    if (!clinicianParsed) {
      errors.clinicianDueDate = 'Please enter a valid due date.';
    } else if (
      lmpParsed &&
      diffDaysBetweenIsoDates(values.lmpDate, values.clinicianDueDate) <= 0
    ) {
      errors.clinicianDueDate =
        'Clinician-provided due date must be after the LMP date.';
    }
  }

  return errors;
}

