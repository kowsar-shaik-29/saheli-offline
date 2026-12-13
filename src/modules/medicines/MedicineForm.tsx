import React, { useState } from 'react';
import {
  AlertCircle,
  Clock,
  Pill,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';
import {
  DuplicateMedicineError,
  PrescribedMedicineInput,
  StorageQuotaError,
} from '../../database/indexedDb';
import { useCurrentDateIso } from '../../hooks/useCurrentDateIso';
import { useLanguage } from '../../hooks/useLanguage';
import { MedicineFrequency, PrescribedMedicine } from '../../types';
import {
  MEDICINE_FREQUENCIES,
  MedicineFormValues,
  MedicineValidationErrors,
  normalizeReminderTimes,
  validateMedicineForm,
} from './medicineValidation';

interface MedicineFormProps {
  existingMedicines: PrescribedMedicine[];
  initialMedicine?: PrescribedMedicine;
  onSubmitMedicine: (input: PrescribedMedicineInput) => Promise<void>;
  onCancel: () => void;
}

export const MedicineForm: React.FC<MedicineFormProps> = ({
  existingMedicines,
  initialMedicine,
  onSubmitMedicine,
  onCancel,
}) => {
  const todayIso = useCurrentDateIso();
  const { t } = useLanguage();
  const copy = t.medicines;
  const isEditMode = Boolean(initialMedicine);

  const [values, setValues] = useState<MedicineFormValues>(() =>
    initialMedicine
      ? {
          medicineName: initialMedicine.medicineName,
          dosageInstructions: initialMedicine.dosageInstructions,
          frequency: initialMedicine.frequency,
          reminderTimes:
            initialMedicine.reminderTimes.length > 0
              ? initialMedicine.reminderTimes
              : ['08:00'],
          startDate: initialMedicine.startDate,
          endDate: initialMedicine.endDate ?? '',
          prescribingClinician: initialMedicine.prescribingClinician ?? '',
          prescriptionNotes: initialMedicine.prescriptionNotes ?? '',
        }
      : {
          medicineName: '',
          dosageInstructions: '',
          frequency: 'once_daily',
          reminderTimes: ['08:00'],
          startDate: todayIso,
          endDate: '',
          prescribingClinician: '',
          prescriptionNotes: '',
        }
  );
  const [errors, setErrors] = useState<MedicineValidationErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [storageErrorMsg, setStorageErrorMsg] = useState<string | null>(null);

  const runValidation = (nextValues: MedicineFormValues) =>
    validateMedicineForm(nextValues, {
      existingMedicines,
      editingId: initialMedicine?.id,
      messages: copy.errors,
    });

  const updateField = <K extends keyof MedicineFormValues>(
    field: K,
    value: MedicineFormValues[K]
  ) => {
    setStorageErrorMsg(null);
    const next = { ...values, [field]: value };
    setValues(next);
    if (submittedOnce) {
      setErrors(runValidation(next));
    } else if (errors[field as keyof MedicineValidationErrors]) {
      const nextErrors = { ...errors };
      delete nextErrors[field as keyof MedicineValidationErrors];
      delete nextErrors.duplicateMedicine;
      setErrors(nextErrors);
    }
  };

  const handleTimeChange = (index: number, newTime: string) => {
    const nextTimes = values.reminderTimes.map((tVal, i) =>
      i === index ? newTime : tVal
    );
    updateField('reminderTimes', nextTimes);
  };

  const handleAddTime = () => {
    const defaultNext =
      values.reminderTimes.length === 1 ? '20:00' : '14:00';
    updateField('reminderTimes', [...values.reminderTimes, defaultNext]);
  };

  const handleRemoveTime = (index: number) => {
    const nextTimes = values.reminderTimes.filter((_, i) => i !== index);
    updateField('reminderTimes', nextTimes);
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
      await onSubmitMedicine({
        medicineName: values.medicineName.trim(),
        dosageInstructions: values.dosageInstructions.trim(),
        frequency: values.frequency,
        reminderTimes: normalizeReminderTimes(values.reminderTimes),
        startDate: values.startDate.trim(),
        endDate: values.endDate.trim() || undefined,
        prescribingClinician: values.prescribingClinician.trim() || undefined,
        prescriptionNotes: values.prescriptionNotes.trim() || undefined,
      });
    } catch (err) {
      if (err instanceof DuplicateMedicineError) {
        setErrors({ duplicateMedicine: copy.errors.duplicateActiveMedicine });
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
    <SectionCard
      title={isEditMode ? copy.editTitle : copy.addTitle}
      subtitle={copy.userRecordedBadge}
      icon={<Pill className="h-5 w-5" />}
    >
      <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rosebrand-200 bg-surface-pink px-4 py-3 text-xs text-gray-700">
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-rosebrand-600"
          aria-hidden="true"
        />
        <p>{copy.safetyBody}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Medicine Name */}
          <div>
            <label
              htmlFor="med-name"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.nameLabel} <span className="text-rosebrand-600">*</span>
            </label>
            <input
              id="med-name"
              type="text"
              required
              value={values.medicineName}
              onChange={(e) => updateField('medicineName', e.target.value)}
              placeholder={copy.namePlaceholder}
              aria-invalid={Boolean(errors.medicineName)}
              className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                errors.medicineName
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                  : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
              }`}
            />
            {errors.medicineName && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.medicineName}
              </p>
            )}
          </div>

          {/* Dosage Instructions */}
          <div>
            <label
              htmlFor="med-dosage"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.dosageLabel} <span className="text-rosebrand-600">*</span>
            </label>
            <input
              id="med-dosage"
              type="text"
              required
              value={values.dosageInstructions}
              onChange={(e) =>
                updateField('dosageInstructions', e.target.value)
              }
              placeholder={copy.dosagePlaceholder}
              aria-invalid={Boolean(errors.dosageInstructions)}
              className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                errors.dosageInstructions
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                  : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
              }`}
            />
            {errors.dosageInstructions && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.dosageInstructions}
              </p>
            )}
          </div>

          {/* Frequency */}
          <div>
            <label
              htmlFor="med-frequency"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.frequencyLabel} <span className="text-rosebrand-600">*</span>
            </label>
            <select
              id="med-frequency"
              value={values.frequency}
              onChange={(e) =>
                updateField('frequency', e.target.value as MedicineFrequency)
              }
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
            >
              {MEDICINE_FREQUENCIES.map((freq) => (
                <option key={freq} value={freq}>
                  {copy.frequencies[freq]}
                </option>
              ))}
            </select>
          </div>

          {/* Prescribing Clinician (Optional) */}
          <div>
            <label
              htmlFor="med-clinician"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.clinicianLabel}
            </label>
            <input
              id="med-clinician"
              type="text"
              value={values.prescribingClinician}
              onChange={(e) =>
                updateField('prescribingClinician', e.target.value)
              }
              placeholder={copy.clinicianPlaceholder}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
            />
          </div>

          {/* Start Date */}
          <div>
            <label
              htmlFor="med-start-date"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.startDateLabel} <span className="text-rosebrand-600">*</span>
            </label>
            <input
              id="med-start-date"
              type="date"
              required
              value={values.startDate}
              onChange={(e) => updateField('startDate', e.target.value)}
              aria-invalid={Boolean(errors.startDate)}
              className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                errors.startDate
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                  : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
              }`}
            />
            {errors.startDate && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.startDate}
              </p>
            )}
          </div>

          {/* End Date (Optional) */}
          <div>
            <label
              htmlFor="med-end-date"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.endDateLabel}
            </label>
            <input
              id="med-end-date"
              type="date"
              value={values.endDate}
              onChange={(e) => updateField('endDate', e.target.value)}
              aria-invalid={Boolean(errors.endDate)}
              className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                errors.endDate
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                  : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
              }`}
            />
            {errors.endDate && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.endDate}
              </p>
            )}
          </div>
        </div>

        {/* Multiple Reminder Times */}
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
              <Clock className="h-4 w-4 text-rosebrand-600" aria-hidden="true" />
              {copy.reminderTimesLabel}{' '}
              {values.frequency !== 'as_needed' && (
                <span className="text-rosebrand-600">*</span>
              )}
            </span>
            <button
              type="button"
              onClick={handleAddTime}
              className="inline-flex items-center gap-1 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-3 py-1 text-xs font-semibold text-rosebrand-700 hover:bg-rosebrand-100"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.addTimeCta}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {values.reminderTimes.map((timeVal, idx) => (
              <div
                key={idx}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-gray-200 bg-gray-50 px-3 py-1.5"
              >
                <label htmlFor={`med-time-${idx}`} className="sr-only">
                  {copy.reminderTimesLabel} {idx + 1}
                </label>
                <input
                  id={`med-time-${idx}`}
                  type="time"
                  value={timeVal}
                  onChange={(e) => handleTimeChange(idx, e.target.value)}
                  className="bg-transparent text-sm font-semibold text-gray-900 focus:outline-none"
                />
                {(values.reminderTimes.length > 1 ||
                  values.frequency === 'as_needed') && (
                  <button
                    type="button"
                    onClick={() => handleRemoveTime(idx)}
                    aria-label={`${copy.removeTimeAria} ${idx + 1}`}
                    className="rounded-full p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {errors.reminderTimes && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.reminderTimes}
            </p>
          )}
        </div>

        {/* Prescription Notes (Optional) */}
        <div>
          <label
            htmlFor="med-notes"
            className="mb-1.5 block text-xs font-bold text-gray-700"
          >
            {copy.notesLabel}
          </label>
          <textarea
            id="med-notes"
            rows={2}
            value={values.prescriptionNotes}
            onChange={(e) => updateField('prescriptionNotes', e.target.value)}
            placeholder={copy.notesPlaceholder}
            className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-gray-200 bg-white px-5 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            {copy.cancelCta}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-full bg-rosebrand-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-rosebrand-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{isEditMode ? copy.updateCta : copy.saveCta}</span>
          </button>
        </div>
      </form>
    </SectionCard>
  );
};

