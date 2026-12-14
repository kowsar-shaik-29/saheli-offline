import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BatteryCharging,
  Calendar,
  ClipboardCheck,
  Info,
  Moon,
  Save,
  Smile,
  Stethoscope,
} from 'lucide-react';
import { DemoDataBanner } from '../../components/DemoDataBanner';
import { SectionCard } from '../../components/SectionCard';
import {
  DuplicateCheckInError,
  StorageQuotaError,
  WeeklyCheckInInput,
} from '../../database/indexedDb';
import { useCurrentDateIso } from '../../hooks/useCurrentDateIso';
import { useLanguage } from '../../hooks/useLanguage';
import { CheckInEnergyLevel, CheckInMood, CheckInSleepQuality, CheckInSymptom, PregnancyProfile, WeeklyCheckIn } from '../../types';
import {
  CHECK_IN_ENERGY_LEVELS,
  CHECK_IN_MOODS,
  CHECK_IN_SLEEP_QUALITIES,
  CHECK_IN_SYMPTOMS,
  resolveCheckInPregnancyWeek,
  toggleCheckInSymptom,
  validateWeeklyCheckInForm,
  WeeklyCheckInFormValues,
  WeeklyCheckInValidationErrors,
} from './weeklyCheckInValidation';

interface WeeklyCheckInFormProps {
  pregnancyProfile: PregnancyProfile;
  existingCheckIns: WeeklyCheckIn[];
  initialCheckIn?: WeeklyCheckIn;
  onSubmitCheckIn: (input: WeeklyCheckInInput) => Promise<void>;
  onCancel?: () => void;
}

export const WeeklyCheckInForm: React.FC<WeeklyCheckInFormProps> = ({
  pregnancyProfile,
  existingCheckIns,
  initialCheckIn,
  onSubmitCheckIn,
  onCancel,
}) => {
  const todayIso = useCurrentDateIso();
  const { t } = useLanguage();
  const copy = t.weeklyCheckIn;
  const isEditMode = Boolean(initialCheckIn);

  const [values, setValues] = useState<WeeklyCheckInFormValues>(() =>
    initialCheckIn
      ? {
          checkInDate: initialCheckIn.checkInDate,
          mood: initialCheckIn.mood,
          energyLevel: initialCheckIn.energyLevel,
          sleepQuality: initialCheckIn.sleepQuality,
          symptoms: initialCheckIn.symptoms,
          symptomDescription: initialCheckIn.symptomDescription,
          notes: initialCheckIn.notes,
        }
      : {
          checkInDate: todayIso,
          mood: '',
          energyLevel: '',
          sleepQuality: '',
          symptoms: [],
          symptomDescription: '',
          notes: '',
        }
  );
  const [errors, setErrors] = useState<WeeklyCheckInValidationErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [storageErrorMsg, setStorageErrorMsg] = useState<string | null>(null);

  const {
    pregnancyWeek: effectivePregnancyWeek,
    dueDateSource,
  } = useMemo(
    () =>
      resolveCheckInPregnancyWeek({
        lmpDate: pregnancyProfile.lmpDate,
        clinicianDueDate: pregnancyProfile.clinicianDueDate || undefined,
        checkInDate: values.checkInDate,
        fallbackTodayIso: todayIso,
        initialCheckIn,
      }),
    [
      pregnancyProfile.lmpDate,
      pregnancyProfile.clinicianDueDate,
      values.checkInDate,
      todayIso,
      initialCheckIn,
    ]
  );

  const runValidation = (nextValues: WeeklyCheckInFormValues) =>
    validateWeeklyCheckInForm(nextValues, {
      todayIso,
      existingCheckIns,
      pregnancyProfileId: pregnancyProfile.id,
      editingCheckInId: initialCheckIn?.id,
      messages: copy.errors,
    });

  const updateField = <K extends keyof WeeklyCheckInFormValues>(
    field: K,
    value: WeeklyCheckInFormValues[K]
  ) => {
    setStorageErrorMsg(null);
    const next = { ...values, [field]: value };
    setValues(next);
    if (submittedOnce) {
      setErrors(runValidation(next));
    } else if (errors[field as keyof WeeklyCheckInValidationErrors]) {
      const nextErrors = { ...errors };
      delete nextErrors[field as keyof WeeklyCheckInValidationErrors];
      if (field === 'checkInDate') {
        delete nextErrors.duplicateDate;
      }
      setErrors(nextErrors);
    }
  };

  const handleSymptomToggle = (symptom: CheckInSymptom) => {
    const nextSymptoms = toggleCheckInSymptom(values.symptoms, symptom);
    updateField('symptoms', nextSymptoms);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmittedOnce(true);
    setStorageErrorMsg(null);
    const validationErrors = runValidation(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitCheckIn({
        pregnancyProfileId: pregnancyProfile.id,
        checkInDate: values.checkInDate.trim(),
        pregnancyWeek: effectivePregnancyWeek,
        mood: values.mood as CheckInMood,
        energyLevel: values.energyLevel as CheckInEnergyLevel,
        sleepQuality: values.sleepQuality as CheckInSleepQuality,
        symptoms: values.symptoms,
        symptomDescription: values.symptomDescription.trim(),
        notes: values.notes.trim(),
      });
    } catch (err) {
      if (err instanceof DuplicateCheckInError) {
        setErrors({ duplicateDate: copy.errors.duplicateDate });
      } else if (err instanceof StorageQuotaError) {
        setStorageErrorMsg(t.storageErrors.quotaExceeded);
      } else {
        setStorageErrorMsg(t.storageErrors.saveFailed);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const errorList = [
    ...Object.values(errors),
    ...(storageErrorMsg ? [storageErrorMsg] : []),
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-r from-rosebrand-600 to-rosebrand-700 p-6 text-white shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
              <ClipboardCheck
                className="h-6 w-6 text-white"
                aria-hidden="true"
              />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-rosebrand-100">
                {pregnancyProfile.fullName}
              </p>
              <h1 className="text-2xl font-extrabold">
                {isEditMode ? copy.editTitle : copy.pageTitle}
              </h1>
            </div>
          </div>
          <DemoDataBanner />
        </div>
        <p className="mt-3 max-w-2xl text-sm text-rosebrand-50">
          {copy.pageSubtitle}
        </p>
      </div>

      <SectionCard
        title={isEditMode ? copy.editTitle : copy.pageTitle}
        subtitle={copy.disclaimer}
        icon={<Calendar className="h-5 w-5" />}
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {errorList.length > 0 && (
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
                  {errorList.map((msg, idx) => (
                    <li key={idx}>{msg}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* 1. Check-in Date + 2. Auto-calculated Week */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="checkin-date"
                className="mb-1.5 block text-xs font-bold text-gray-700"
              >
                {copy.checkInDateLabel}{' '}
                <span className="text-rosebrand-600">*</span>
              </label>
              <input
                id="checkin-date"
                name="checkInDate"
                type="date"
                required
                max={todayIso}
                value={values.checkInDate}
                onChange={(e) => updateField('checkInDate', e.target.value)}
                aria-invalid={Boolean(
                  errors.checkInDate || errors.duplicateDate
                )}
                className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                  errors.checkInDate || errors.duplicateDate
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                    : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
                }`}
              />
              {(errors.checkInDate || errors.duplicateDate) && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.checkInDate || errors.duplicateDate}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-rosebrand-100 bg-surface-pink p-4">
              <p className="text-xs font-bold text-gray-600">
                {copy.pregnancyWeekLabel}
              </p>
              <p className="mt-1 text-2xl font-extrabold text-rosebrand-700">
                {copy.weekUnit} {effectivePregnancyWeek}
              </p>
              <p className="mt-0.5 text-[11px] text-gray-500">
                {dueDateSource === 'clinician'
                  ? t.pregnancyTracker.datingMethodClinician
                  : t.pregnancyTracker.datingMethodLmp}
              </p>
            </div>
          </div>

          {/* 3. Mood Selection */}
          <fieldset>
            <legend className="mb-2 flex items-center gap-2 text-xs font-bold text-gray-800">
              <Smile className="h-4 w-4 text-rosebrand-600" aria-hidden="true" />
              <span>
                {copy.moodLabel} <span className="text-rosebrand-600">*</span>
              </span>
            </legend>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {CHECK_IN_MOODS.map((mood) => {
                const selected = values.mood === mood;
                return (
                  <button
                    key={mood}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateField('mood', mood)}
                    className={`rounded-2xl border px-4 py-3 text-xs font-semibold transition-all ${
                      selected
                        ? 'border-rosebrand-600 bg-rosebrand-600 text-white shadow-sm'
                        : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-rosebrand-200 hover:bg-rosebrand-50'
                    }`}
                  >
                    {copy.moods[mood]}
                  </button>
                );
              })}
            </div>
            {errors.mood && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.mood}
              </p>
            )}
          </fieldset>

          {/* 4. Energy Level */}
          <fieldset>
            <legend className="mb-2 flex items-center gap-2 text-xs font-bold text-gray-800">
              <BatteryCharging
                className="h-4 w-4 text-rosebrand-600"
                aria-hidden="true"
              />
              <span>
                {copy.energyLabel} <span className="text-rosebrand-600">*</span>
              </span>
            </legend>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {CHECK_IN_ENERGY_LEVELS.map((level) => {
                const selected = values.energyLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateField('energyLevel', level)}
                    className={`rounded-2xl border px-4 py-3 text-xs font-semibold transition-all ${
                      selected
                        ? 'border-rosebrand-600 bg-rosebrand-600 text-white shadow-sm'
                        : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-rosebrand-200 hover:bg-rosebrand-50'
                    }`}
                  >
                    {copy.energyLevels[level]}
                  </button>
                );
              })}
            </div>
            {errors.energyLevel && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.energyLevel}
              </p>
            )}
          </fieldset>

          {/* 5. Sleep Quality */}
          <fieldset>
            <legend className="mb-2 flex items-center gap-2 text-xs font-bold text-gray-800">
              <Moon className="h-4 w-4 text-rosebrand-600" aria-hidden="true" />
              <span>
                {copy.sleepLabel} <span className="text-rosebrand-600">*</span>
              </span>
            </legend>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {CHECK_IN_SLEEP_QUALITIES.map((quality) => {
                const selected = values.sleepQuality === quality;
                return (
                  <button
                    key={quality}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateField('sleepQuality', quality)}
                    className={`rounded-2xl border px-4 py-3 text-xs font-semibold transition-all ${
                      selected
                        ? 'border-rosebrand-600 bg-rosebrand-600 text-white shadow-sm'
                        : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-rosebrand-200 hover:bg-rosebrand-50'
                    }`}
                  >
                    {copy.sleepQualities[quality]}
                  </button>
                );
              })}
            </div>
            {errors.sleepQuality && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.sleepQuality}
              </p>
            )}
          </fieldset>

          {/* 6. Symptoms (Multi-select + None clears others) */}
          <fieldset>
            <legend className="mb-1 flex items-center gap-2 text-xs font-bold text-gray-800">
              <Stethoscope
                className="h-4 w-4 text-rosebrand-600"
                aria-hidden="true"
              />
              <span>
                {copy.symptomsLabel}{' '}
                <span className="text-rosebrand-600">*</span>
              </span>
            </legend>
            <p className="mb-2.5 text-[11px] text-gray-500">
              {copy.symptomsHint}
            </p>
            <div className="flex flex-wrap gap-2">
              {CHECK_IN_SYMPTOMS.map((symptom) => {
                const selected = values.symptoms.includes(symptom);
                return (
                  <button
                    key={symptom}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSymptomToggle(symptom)}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                      selected
                        ? symptom === 'none'
                          ? 'border-gray-800 bg-gray-800 text-white'
                          : 'border-rosebrand-600 bg-rosebrand-600 text-white'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-rosebrand-200 hover:bg-rosebrand-50'
                    }`}
                  >
                    {copy.symptoms[symptom]}
                  </button>
                );
              })}
            </div>
            {errors.symptoms && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.symptoms}
              </p>
            )}
          </fieldset>

          {/* Optional symptom description & notes */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="checkin-symptom-desc"
                className="mb-1.5 block text-xs font-bold text-gray-700"
              >
                {copy.symptomDescriptionLabel}
              </label>
              <textarea
                id="checkin-symptom-desc"
                rows={3}
                value={values.symptomDescription}
                onChange={(e) =>
                  updateField('symptomDescription', e.target.value)
                }
                placeholder={copy.symptomDescriptionPlaceholder}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
              />
            </div>

            <div>
              <label
                htmlFor="checkin-notes"
                className="mb-1.5 block text-xs font-bold text-gray-700"
              >
                {copy.notesLabel}
              </label>
              <textarea
                id="checkin-notes"
                rows={3}
                value={values.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder={copy.notesPlaceholder}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
              />
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-2xl bg-surface-muted px-4 py-3 text-xs text-gray-600">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-rosebrand-600"
              aria-hidden="true"
            />
            <p>{copy.disclaimer}</p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="rounded-full border border-gray-200 bg-white px-5 py-2.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
              >
                {copy.cancelCta}
              </button>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-rosebrand-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-rosebrand-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{isEditMode ? copy.updateCta : copy.saveCta}</span>
            </button>
          </div>
        </form>
      </SectionCard>
    </div>
  );
};

