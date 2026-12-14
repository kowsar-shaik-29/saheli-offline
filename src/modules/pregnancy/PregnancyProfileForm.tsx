import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Baby,
  Calendar,
  FlaskConical,
  Info,
  Phone,
  Save,
  User,
} from 'lucide-react';
import { DemoDataBanner } from '../../components/DemoDataBanner';
import { SectionCard } from '../../components/SectionCard';
import {
  PregnancyProfileInput,
  StorageQuotaError,
} from '../../database/indexedDb';
import { useLanguage } from '../../hooks/useLanguage';
import { formatFriendlyDate } from '../../utils/dateUtils';
import {
  addDaysToIsoDate,
  calculatePregnancyMetrics,
  getTodayIsoDate,
  parseIsoDateOnly,
} from './pregnancyCalculations';
import {
  BLOOD_GROUP_OPTIONS,
  PregnancyProfileFormValues,
  PregnancyProfileValidationErrors,
  validatePregnancyProfileForm,
} from './pregnancyValidation';
import { BloodGroup } from '../../types';

interface PregnancyProfileFormProps {
  mode: 'create' | 'edit';
  initialValues?: PregnancyProfileFormValues;
  onSubmitProfile: (data: PregnancyProfileInput) => Promise<void> | void;
  onCancel?: () => void;
}

const EMPTY_FORM: PregnancyProfileFormValues = {
  fullName: '',
  dateOfBirth: '',
  lmpDate: '',
  bloodGroup: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  clinicianDueDate: '',
  additionalNotes: '',
};

export const PregnancyProfileForm: React.FC<PregnancyProfileFormProps> = ({
  mode,
  initialValues,
  onSubmitProfile,
  onCancel,
}) => {
  const todayIso = getTodayIsoDate();
  const [values, setValues] = useState<PregnancyProfileFormValues>(
    initialValues ?? EMPTY_FORM
  );
  const [errors, setErrors] = useState<PregnancyProfileValidationErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [storageErrorMsg, setStorageErrorMsg] = useState<string | null>(null);
  const { t } = useLanguage();
  const copy = t.pregnancyProfile;
  const validationMessages = copy.validation;

  const previewMetrics = useMemo(() => {
    const parsedLmp = parseIsoDateOnly(values.lmpDate);
    if (!parsedLmp || values.lmpDate > todayIso) return null;
    const clinicianValid =
      values.clinicianDueDate.trim() &&
      parseIsoDateOnly(values.clinicianDueDate) &&
      values.clinicianDueDate > values.lmpDate
        ? values.clinicianDueDate.trim()
        : undefined;
    return calculatePregnancyMetrics(values.lmpDate, clinicianValid, todayIso);
  }, [values.lmpDate, values.clinicianDueDate, todayIso]);

  const updateField = <K extends keyof PregnancyProfileFormValues>(
    field: K,
    value: PregnancyProfileFormValues[K]
  ) => {
    setStorageErrorMsg(null);
    const next = { ...values, [field]: value };
    setValues(next);
    if (submittedOnce) {
      setErrors(
        validatePregnancyProfileForm(next, todayIso, validationMessages)
      );
    } else if (errors[field]) {
      const nextErrors = { ...errors };
      delete nextErrors[field];
      setErrors(nextErrors);
    }
  };

  const handleFillDemo = () => {
    const demoLmp = addDaysToIsoDate(todayIso, -154); // 22 weeks ago
    const demoValues: PregnancyProfileFormValues = {
      fullName: 'Asha Devi (Demo)',
      dateOfBirth: '1997-05-14',
      lmpDate: demoLmp,
      bloodGroup: 'O+',
      emergencyContactName: 'Meera Kumari (Demo)',
      emergencyContactPhone: '+91 9876543210',
      clinicianDueDate: '',
      additionalNotes: copy.demoNote,
    };
    setValues(demoValues);
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmittedOnce(true);
    setStorageErrorMsg(null);
    const validationErrors = validatePregnancyProfileForm(
      values,
      todayIso,
      validationMessages
    );
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitProfile({
        fullName: values.fullName.trim(),
        dateOfBirth: values.dateOfBirth.trim(),
        lmpDate: values.lmpDate.trim(),
        bloodGroup: values.bloodGroup,
        emergencyContactName: values.emergencyContactName.trim(),
        emergencyContactPhone: values.emergencyContactPhone.trim(),
        clinicianDueDate: values.clinicianDueDate.trim(),
        additionalNotes: values.additionalNotes.trim(),
      });
    } catch (err) {
      if (err instanceof StorageQuotaError) {
        setStorageErrorMsg(t.storageErrors.quotaExceeded);
      } else {
        setStorageErrorMsg(t.storageErrors.saveFailed);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const allErrors = [
    ...Object.values(errors),
    ...(storageErrorMsg ? [storageErrorMsg] : []),
  ];
  const errorCount = allErrors.length;

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-r from-rosebrand-600 to-rosebrand-700 p-6 text-white shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
              <Baby className="h-6 w-6 text-white" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-rosebrand-100">
                {mode === 'create' ? copy.createWelcome : copy.editWelcome}
              </p>
              <h1 className="text-2xl font-extrabold">
                {mode === 'create' ? copy.createTitle : copy.editTitle}
              </h1>
            </div>
          </div>
          <DemoDataBanner />
        </div>
        <p className="mt-3 max-w-2xl text-sm text-rosebrand-50">
          {copy.intro}
        </p>
      </div>

      <SectionCard
        title={
          mode === 'create'
            ? copy.createDetailsTitle
            : copy.editDetailsTitle
        }
        subtitle={copy.detailsSubtitle}
        icon={<User className="h-5 w-5" />}
        action={
          <button
            type="button"
            onClick={handleFillDemo}
            className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-3.5 py-1.5 text-xs font-semibold text-rosebrand-700 transition-colors hover:bg-rosebrand-100"
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.fillDemo}</span>
          </button>
        }
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {errorCount > 0 && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold">{copy.validationSummary}</p>
                <ul className="mt-1 list-disc pl-4">
                  {allErrors.map((msg, idx) => (
                    <li key={idx}>{msg}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* 1. Full name */}
            <div className="sm:col-span-2">
              <label
                htmlFor="preg-full-name"
                className="mb-1.5 block text-xs font-bold text-gray-700"
              >
                {copy.fullName} <span className="text-rosebrand-600">*</span>
              </label>
              <input
                id="preg-full-name"
                name="fullName"
                type="text"
                required
                value={values.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder={copy.fullNamePlaceholder}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={
                  errors.fullName ? 'preg-full-name-error' : undefined
                }
                className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                  errors.fullName
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                    : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
                }`}
              />
              {errors.fullName && (
                <p
                  id="preg-full-name-error"
                  className="mt-1 text-xs font-medium text-red-600"
                >
                  {errors.fullName}
                </p>
              )}
            </div>

            {/* 2. Date of birth */}
            <div>
              <label
                htmlFor="preg-dob"
                className="mb-1.5 block text-xs font-bold text-gray-700"
              >
                {copy.dateOfBirth}{' '}
                <span className="text-rosebrand-600">*</span>
              </label>
              <input
                id="preg-dob"
                name="dateOfBirth"
                type="date"
                required
                max={todayIso}
                value={values.dateOfBirth}
                onChange={(e) => updateField('dateOfBirth', e.target.value)}
                aria-invalid={Boolean(errors.dateOfBirth)}
                aria-describedby={
                  errors.dateOfBirth ? 'preg-dob-error' : undefined
                }
                className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                  errors.dateOfBirth
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                    : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
                }`}
              />
              {errors.dateOfBirth && (
                <p
                  id="preg-dob-error"
                  className="mt-1 text-xs font-medium text-red-600"
                >
                  {errors.dateOfBirth}
                </p>
              )}
            </div>

            {/* 3. Last menstrual period (LMP) */}
            <div>
              <label
                htmlFor="preg-lmp"
                className="mb-1.5 block text-xs font-bold text-gray-700"
              >
                {copy.lmp}{' '}
                <span className="text-rosebrand-600">*</span>
              </label>
              <input
                id="preg-lmp"
                name="lmpDate"
                type="date"
                required
                max={todayIso}
                value={values.lmpDate}
                onChange={(e) => updateField('lmpDate', e.target.value)}
                aria-invalid={Boolean(errors.lmpDate)}
                aria-describedby={
                  errors.lmpDate ? 'preg-lmp-error' : 'preg-lmp-help'
                }
                className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                  errors.lmpDate
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                    : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
                }`}
              />
              <p id="preg-lmp-help" className="mt-1 text-[11px] text-gray-500">
                {copy.lmpHelp}
              </p>
              {errors.lmpDate && (
                <p
                  id="preg-lmp-error"
                  className="mt-1 text-xs font-medium text-red-600"
                >
                  {errors.lmpDate}
                </p>
              )}
            </div>

            {/* 4. Blood group (optional) */}
            <div>
              <label
                htmlFor="preg-blood-group"
                className="mb-1.5 block text-xs font-bold text-gray-700"
              >
                {copy.bloodGroup}{' '}
                <span className="font-normal text-gray-400">
                  {copy.optional}
                </span>
              </label>
              <select
                id="preg-blood-group"
                name="bloodGroup"
                value={values.bloodGroup}
                onChange={(e) =>
                  updateField('bloodGroup', e.target.value as BloodGroup)
                }
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
              >
                {BLOOD_GROUP_OPTIONS.map((group) => (
                  <option key={group || 'none'} value={group}>
                    {group ? group : copy.bloodGroupUnknown}
                  </option>
                ))}
              </select>
            </div>

            {/* 7. Clinician-provided estimated due date (optional) */}
            <div>
              <label
                htmlFor="preg-clinician-edd"
                className="mb-1.5 block text-xs font-bold text-gray-700"
              >
                {copy.clinicianDueDate}{' '}
                <span className="font-normal text-gray-400">
                  {copy.optional}
                </span>
              </label>
              <input
                id="preg-clinician-edd"
                name="clinicianDueDate"
                type="date"
                value={values.clinicianDueDate}
                onChange={(e) =>
                  updateField('clinicianDueDate', e.target.value)
                }
                aria-invalid={Boolean(errors.clinicianDueDate)}
                aria-describedby={
                  errors.clinicianDueDate
                    ? 'preg-clinician-edd-error'
                    : 'preg-clinician-edd-help'
                }
                className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                  errors.clinicianDueDate
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                    : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
                }`}
              />
              <p
                id="preg-clinician-edd-help"
                className="mt-1 text-[11px] text-gray-500"
              >
                {copy.clinicianHelp}
              </p>
              {errors.clinicianDueDate && (
                <p
                  id="preg-clinician-edd-error"
                  className="mt-1 text-xs font-medium text-red-600"
                >
                  {errors.clinicianDueDate}
                </p>
              )}
            </div>

            {/* 5. Emergency contact name (optional) */}
            <div>
              <label
                htmlFor="preg-emergency-name"
                className="mb-1.5 block text-xs font-bold text-gray-700"
              >
                {copy.emergencyName}{' '}
                <span className="font-normal text-gray-400">
                  {copy.optional}
                </span>
              </label>
              <input
                id="preg-emergency-name"
                name="emergencyContactName"
                type="text"
                value={values.emergencyContactName}
                onChange={(e) =>
                  updateField('emergencyContactName', e.target.value)
                }
                placeholder={copy.emergencyNamePlaceholder}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
              />
            </div>

            {/* 6. Emergency contact phone (optional) */}
            <div>
              <label
                htmlFor="preg-emergency-phone"
                className="mb-1.5 block text-xs font-bold text-gray-700"
              >
                {copy.emergencyPhone}{' '}
                <span className="font-normal text-gray-400">
                  {copy.optional}
                </span>
              </label>
              <div className="relative">
                <Phone
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                  aria-hidden="true"
                />
                <input
                  id="preg-emergency-phone"
                  name="emergencyContactPhone"
                  type="tel"
                  value={values.emergencyContactPhone}
                  onChange={(e) =>
                    updateField('emergencyContactPhone', e.target.value)
                  }
                  placeholder={copy.emergencyPhonePlaceholder}
                  aria-invalid={Boolean(errors.emergencyContactPhone)}
                  aria-describedby={
                    errors.emergencyContactPhone
                      ? 'preg-emergency-phone-error'
                      : undefined
                  }
                  className={`w-full rounded-2xl border py-3 pl-10 pr-4 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                    errors.emergencyContactPhone
                      ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                      : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
                  }`}
                />
              </div>
              {errors.emergencyContactPhone && (
                <p
                  id="preg-emergency-phone-error"
                  className="mt-1 text-xs font-medium text-red-600"
                >
                  {errors.emergencyContactPhone}
                </p>
              )}
            </div>

            {/* 8. Additional pregnancy notes (optional) */}
            <div className="sm:col-span-2">
              <label
                htmlFor="preg-notes"
                className="mb-1.5 block text-xs font-bold text-gray-700"
              >
                {copy.additionalNotes}{' '}
                <span className="font-normal text-gray-400">
                  {copy.optional}
                </span>
              </label>
              <textarea
                id="preg-notes"
                name="additionalNotes"
                rows={3}
                value={values.additionalNotes}
                onChange={(e) => updateField('additionalNotes', e.target.value)}
                placeholder={copy.additionalNotesPlaceholder}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
              />
            </div>
          </div>

          {/* Live Estimate Preview */}
          {previewMetrics && (
            <div className="rounded-2xl border border-rosebrand-200 bg-surface-pink p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-rosebrand-800">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-rosebrand-600" />
                  <span>{copy.previewTitle}</span>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-rosebrand-700">
                  {copy.previewDatingMethod}:{' '}
                  {previewMetrics.dueDateSource === 'clinician'
                    ? t.pregnancyTracker.datingMethodClinician
                    : t.pregnancyTracker.datingMethodLmp}
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
                <div className="rounded-xl bg-white p-3">
                  <p className="text-gray-500">
                    {copy.estimatedGestationalAge}
                  </p>
                  <p className="mt-0.5 font-bold text-gray-900">
                    {copy.weeksDays
                      .replace(
                        '{weeks}',
                        String(previewMetrics.completedWeeks)
                      )
                      .replace(
                        '{days}',
                        String(previewMetrics.remainingDaysInWeek)
                      )}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <p className="text-gray-500">{copy.estimatedTrimester}</p>
                  <p className="mt-0.5 font-bold text-gray-900">
                    {copy.trimesterValue.replace(
                      '{trimester}',
                      String(previewMetrics.trimester)
                    )}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <p className="text-gray-500">
                    {previewMetrics.dueDateSource === 'clinician'
                      ? copy.dueDateClinician
                      : copy.dueDateLmp}
                  </p>
                  <p className="mt-0.5 font-bold text-rosebrand-700">
                    {formatFriendlyDate(previewMetrics.activeDueDate)}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2 rounded-2xl bg-surface-muted px-4 py-3 text-xs text-gray-600">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-rosebrand-600"
              aria-hidden="true"
            />
            <p>{copy.disclaimer}</p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            {mode === 'edit' && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="rounded-full border border-gray-200 bg-white px-5 py-2.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
              >
                {copy.cancel}
              </button>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-rosebrand-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-rosebrand-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>
                {mode === 'create' ? copy.saveCta : copy.updateCta}
              </span>
            </button>
          </div>
        </form>
      </SectionCard>
    </div>
  );
};
