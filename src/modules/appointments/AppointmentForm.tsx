import React, { useState } from 'react';
import { AlertCircle, CalendarPlus, Save, ShieldAlert } from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';
import {
  DoctorAppointmentInput,
  DuplicateAppointmentError,
  StorageQuotaError,
} from '../../database/indexedDb';
import { useCurrentDateIso } from '../../hooks/useCurrentDateIso';
import { useLanguage } from '../../hooks/useLanguage';
import { AppointmentType, DoctorAppointment } from '../../types';
import {
  APPOINTMENT_TYPES,
  AppointmentFormValues,
  AppointmentValidationErrors,
  validateAppointmentForm,
} from './appointmentValidation';

interface AppointmentFormProps {
  existingAppointments: DoctorAppointment[];
  initialAppointment?: DoctorAppointment;
  onSubmitAppointment: (input: DoctorAppointmentInput) => Promise<void>;
  onCancel: () => void;
}

export const AppointmentForm: React.FC<AppointmentFormProps> = ({
  existingAppointments,
  initialAppointment,
  onSubmitAppointment,
  onCancel,
}) => {
  const todayIso = useCurrentDateIso();
  const { t } = useLanguage();
  const copy = t.appointments;
  const isEditMode = Boolean(initialAppointment);

  const [values, setValues] = useState<AppointmentFormValues>(() =>
    initialAppointment
      ? {
          title: initialAppointment.title,
          clinicianName: initialAppointment.clinicianName,
          clinicName: initialAppointment.clinicName,
          appointmentDate: initialAppointment.appointmentDate,
          appointmentTime: initialAppointment.appointmentTime,
          location: initialAppointment.location,
          appointmentType: initialAppointment.appointmentType,
          contactInfo: initialAppointment.contactInfo ?? '',
          personalNotes: initialAppointment.personalNotes ?? '',
        }
      : {
          title: '',
          clinicianName: '',
          clinicName: '',
          appointmentDate: todayIso,
          appointmentTime: '10:00',
          location: '',
          appointmentType: 'routine_anc',
          contactInfo: '',
          personalNotes: '',
        }
  );
  const [errors, setErrors] = useState<AppointmentValidationErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [storageErrorMsg, setStorageErrorMsg] = useState<string | null>(null);

  const runValidation = (next: AppointmentFormValues) =>
    validateAppointmentForm(next, {
      existingAppointments,
      editingId: initialAppointment?.id,
      messages: copy.errors,
    });

  const updateField = <K extends keyof AppointmentFormValues>(
    field: K,
    value: AppointmentFormValues[K]
  ) => {
    setStorageErrorMsg(null);
    const next = { ...values, [field]: value };
    setValues(next);
    if (submittedOnce) {
      setErrors(runValidation(next));
    } else if (errors[field as keyof AppointmentValidationErrors]) {
      const nextErrors = { ...errors };
      delete nextErrors[field as keyof AppointmentValidationErrors];
      delete nextErrors.duplicateAppointment;
      setErrors(nextErrors);
    }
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
      await onSubmitAppointment({
        title: values.title.trim(),
        clinicianName: values.clinicianName.trim(),
        clinicName: values.clinicName.trim(),
        appointmentDate: values.appointmentDate.trim(),
        appointmentTime: values.appointmentTime.trim(),
        location: values.location.trim(),
        appointmentType: values.appointmentType,
        contactInfo: values.contactInfo.trim() || undefined,
        personalNotes: values.personalNotes.trim() || undefined,
      });
    } catch (err) {
      if (err instanceof DuplicateAppointmentError) {
        setErrors({ duplicateAppointment: copy.errors.duplicateAppointment });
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
      subtitle={copy.userEnteredBadge}
      icon={<CalendarPlus className="h-5 w-5" />}
    >
      <div className="mb-4 flex items-start gap-2 rounded-2xl border border-rosebrand-200 bg-surface-pink px-4 py-3 text-xs text-gray-700">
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
          <div>
            <label
              htmlFor="appt-title"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.titleLabel} <span className="text-rosebrand-600">*</span>
            </label>
            <input
              id="appt-title"
              type="text"
              required
              value={values.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder={copy.titlePlaceholder}
              aria-invalid={Boolean(errors.title)}
              className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                  : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="appt-type"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.typeLabel} <span className="text-rosebrand-600">*</span>
            </label>
            <select
              id="appt-type"
              value={values.appointmentType}
              onChange={(e) =>
                updateField(
                  'appointmentType',
                  e.target.value as AppointmentType
                )
              }
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
            >
              {APPOINTMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {copy.types[type]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="appt-clinician"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.clinicianLabel}{' '}
              <span className="text-rosebrand-600">*</span>
            </label>
            <input
              id="appt-clinician"
              type="text"
              required
              value={values.clinicianName}
              onChange={(e) => updateField('clinicianName', e.target.value)}
              placeholder={copy.clinicianPlaceholder}
              aria-invalid={Boolean(errors.clinicianName)}
              className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                errors.clinicianName
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                  : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
              }`}
            />
            {errors.clinicianName && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.clinicianName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="appt-clinic"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.clinicLabel} <span className="text-rosebrand-600">*</span>
            </label>
            <input
              id="appt-clinic"
              type="text"
              required
              value={values.clinicName}
              onChange={(e) => updateField('clinicName', e.target.value)}
              placeholder={copy.clinicPlaceholder}
              aria-invalid={Boolean(errors.clinicName)}
              className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                errors.clinicName
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                  : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
              }`}
            />
            {errors.clinicName && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.clinicName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="appt-date"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.dateLabel} <span className="text-rosebrand-600">*</span>
            </label>
            <input
              id="appt-date"
              type="date"
              required
              value={values.appointmentDate}
              onChange={(e) => updateField('appointmentDate', e.target.value)}
              aria-invalid={Boolean(errors.appointmentDate)}
              className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                errors.appointmentDate
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                  : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
              }`}
            />
            {errors.appointmentDate && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.appointmentDate}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="appt-time"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.timeLabel} <span className="text-rosebrand-600">*</span>
            </label>
            <input
              id="appt-time"
              type="time"
              required
              value={values.appointmentTime}
              onChange={(e) => updateField('appointmentTime', e.target.value)}
              aria-invalid={Boolean(errors.appointmentTime)}
              className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                errors.appointmentTime
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                  : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
              }`}
            />
            {errors.appointmentTime && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.appointmentTime}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="appt-location"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.locationLabel} <span className="text-rosebrand-600">*</span>
            </label>
            <input
              id="appt-location"
              type="text"
              required
              value={values.location}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder={copy.locationPlaceholder}
              aria-invalid={Boolean(errors.location)}
              className={`w-full rounded-2xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 ${
                errors.location
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                  : 'border-gray-200 bg-gray-50 focus:border-rosebrand-500 focus:ring-rosebrand-200'
              }`}
            />
            {errors.location && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.location}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="appt-contact"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.contactLabel}
            </label>
            <input
              id="appt-contact"
              type="text"
              value={values.contactInfo}
              onChange={(e) => updateField('contactInfo', e.target.value)}
              placeholder={copy.contactPlaceholder}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="appt-notes"
            className="mb-1.5 block text-xs font-bold text-gray-700"
          >
            {copy.notesLabel}
          </label>
          <textarea
            id="appt-notes"
            rows={2}
            value={values.personalNotes}
            onChange={(e) => updateField('personalNotes', e.target.value)}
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

