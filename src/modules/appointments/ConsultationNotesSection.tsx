import React, { useState } from 'react';
import { FileText, Info, Save } from 'lucide-react';
import {
  ConsultationNotesInput,
  StorageQuotaError,
} from '../../database/indexedDb';
import { useLanguage } from '../../hooks/useLanguage';
import { DoctorAppointment } from '../../types';
import {
  ConsultationNotesFormValues,
  validateConsultationNotesForm,
} from './appointmentValidation';

interface ConsultationNotesSectionProps {
  appointment: DoctorAppointment;
  onSaveNotes: (
    appointmentId: string,
    notes: ConsultationNotesInput
  ) => Promise<void>;
}

export const ConsultationNotesSection: React.FC<
  ConsultationNotesSectionProps
> = ({ appointment, onSaveNotes }) => {
  const { t } = useLanguage();
  const copy = t.appointments;
  const existing = appointment.consultationNotes;

  const [values, setValues] = useState<ConsultationNotesFormValues>(() => ({
    summary: existing?.summary ?? '',
    clinicianObservations: existing?.clinicianObservations ?? '',
    recommendations: existing?.recommendations ?? '',
    followUpInstructions: existing?.followUpInstructions ?? '',
    nextAppointmentDate: existing?.nextAppointmentDate ?? '',
  }));
  const [errors, setErrors] = useState<{
    nextAppointmentDate?: string;
    general?: string;
  }>({});
  const [savedNotice, setSavedNotice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const validationErrors = validateConsultationNotesForm(
      values,
      appointment.appointmentDate,
      copy.errors
    );
    setErrors(validationErrors);
    if (
      validationErrors.general ||
      validationErrors.nextAppointmentDate
    ) {
      return;
    }

    setIsSubmitting(true);
    setSavedNotice(false);
    try {
      await onSaveNotes(appointment.id, {
        summary: values.summary.trim(),
        clinicianObservations: values.clinicianObservations.trim(),
        recommendations: values.recommendations.trim(),
        followUpInstructions: values.followUpInstructions.trim(),
        nextAppointmentDate: values.nextAppointmentDate.trim() || undefined,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setErrors({
        general:
          err instanceof StorageQuotaError
            ? t.storageErrors.quotaExceeded
            : t.storageErrors.saveFailed,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50/80 p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
          <FileText className="h-4 w-4 text-rosebrand-600" aria-hidden="true" />
          <span>{copy.consultationTitle}</span>
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-rosebrand-700">
          {copy.userEnteredBadge}
        </span>
      </div>

      <div className="mb-3 flex items-start gap-1.5 text-[11px] text-gray-600">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rosebrand-600" />
        <p>{copy.consultationNotice}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3 text-xs">
        {errors.general && (
          <p role="alert" className="font-medium text-red-600">
            {errors.general}
          </p>
        )}

        <div>
          <label
            htmlFor={`cn-summary-${appointment.id}`}
            className="mb-1 block font-bold text-gray-700"
          >
            {copy.summaryLabel}
          </label>
          <textarea
            id={`cn-summary-${appointment.id}`}
            rows={2}
            value={values.summary}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, summary: e.target.value }))
            }
            placeholder={copy.summaryPlaceholder}
            className="w-full rounded-2xl border border-gray-200 bg-white px-3.5 py-2 text-xs focus:border-rosebrand-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`cn-obs-${appointment.id}`}
              className="mb-1 block font-bold text-gray-700"
            >
              {copy.observationsLabel}
            </label>
            <textarea
              id={`cn-obs-${appointment.id}`}
              rows={2}
              value={values.clinicianObservations}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  clinicianObservations: e.target.value,
                }))
              }
              placeholder={copy.observationsPlaceholder}
              className="w-full rounded-2xl border border-gray-200 bg-white px-3.5 py-2 text-xs focus:border-rosebrand-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor={`cn-rec-${appointment.id}`}
              className="mb-1 block font-bold text-gray-700"
            >
              {copy.recommendationsLabel}
            </label>
            <textarea
              id={`cn-rec-${appointment.id}`}
              rows={2}
              value={values.recommendations}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  recommendations: e.target.value,
                }))
              }
              placeholder={copy.recommendationsPlaceholder}
              className="w-full rounded-2xl border border-gray-200 bg-white px-3.5 py-2 text-xs focus:border-rosebrand-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`cn-followup-${appointment.id}`}
              className="mb-1 block font-bold text-gray-700"
            >
              {copy.followUpLabel}
            </label>
            <input
              id={`cn-followup-${appointment.id}`}
              type="text"
              value={values.followUpInstructions}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  followUpInstructions: e.target.value,
                }))
              }
              placeholder={copy.followUpPlaceholder}
              className="w-full rounded-2xl border border-gray-200 bg-white px-3.5 py-2 text-xs focus:border-rosebrand-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor={`cn-nextdate-${appointment.id}`}
              className="mb-1 block font-bold text-gray-700"
            >
              {copy.nextDateLabel}
            </label>
            <input
              id={`cn-nextdate-${appointment.id}`}
              type="date"
              value={values.nextAppointmentDate}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  nextAppointmentDate: e.target.value,
                }))
              }
              className="w-full rounded-2xl border border-gray-200 bg-white px-3.5 py-2 text-xs focus:border-rosebrand-500 focus:outline-none"
            />
            {errors.nextAppointmentDate && (
              <p className="mt-1 font-medium text-red-600">
                {errors.nextAppointmentDate}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="font-semibold text-emerald-700">
            {savedNotice ? copy.consultationSaved : ''}
          </span>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand-600 px-4 py-2 text-xs font-bold text-white hover:bg-rosebrand-700 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.saveConsultationCta}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

