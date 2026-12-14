import React, { useMemo, useState } from 'react';
import {
  Ban,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  HelpCircle,
  MapPin,
  Phone,
  Plus,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { DemoDataBanner } from '../../components/DemoDataBanner';
import { SectionCard } from '../../components/SectionCard';
import {
  DoctorAppointmentInput,
  StorageQuotaError,
} from '../../database/indexedDb';
import { useCurrentDateIso } from '../../hooks/useCurrentDateIso';
import { useLanguage } from '../../hooks/useLanguage';
import { useSaheliData } from '../../hooks/useSaheliData';
import { DoctorAppointment } from '../../types';
import { formatFriendlyDate } from '../../utils/dateUtils';
import { AppointmentForm } from './AppointmentForm';
import {
  getQuestionsForAppointment,
  getUnansweredQuestionCount,
  sortPastAppointmentsDesc,
  sortUpcomingAppointmentsAsc,
} from './appointmentUtils';
import { ConsultationNotesSection } from './ConsultationNotesSection';
import { DoctorQuestionsSection } from './DoctorQuestionsSection';

export const AppointmentTrackerPanel: React.FC = () => {
  const {
    appointments,
    doctorQuestions,
    loading,
    addAppointment,
    editAppointment,
    changeAppointmentStatus,
    saveConsultationNotes,
    addDoctorQuestion,
    editDoctorQuestion,
  } = useSaheliData();
  const todayIso = useCurrentDateIso();
  const { t } = useLanguage();
  const copy = t.appointments;

  const [showForm, setShowForm] = useState(false);
  const [editingAppt, setEditingAppt] = useState<DoctorAppointment | undefined>(
    undefined
  );
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [expandedQuestions, setExpandedQuestions] = useState<
    Record<string, boolean>
  >({});
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>(
    {}
  );
  const [pendingStatusId, setPendingStatusId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const upcomingAppointments = useMemo(
    () => sortUpcomingAppointmentsAsc(appointments),
    [appointments]
  );
  const pastAppointments = useMemo(
    () => sortPastAppointmentsDesc(appointments),
    [appointments]
  );

  if (loading) {
    return (
      <div className="rounded-3xl border border-rosebrand-100 bg-white p-8 text-center text-sm text-gray-500 shadow-card">
        {t.status.loading}
      </div>
    );
  }

  const handleFormSubmit = async (input: DoctorAppointmentInput) => {
    if (editingAppt) {
      await editAppointment(editingAppt.id, input);
    } else {
      const created = await addAppointment(input);
      setExpandedQuestions((prev) => ({ ...prev, [created.id]: true }));
    }
    setEditingAppt(undefined);
    setShowForm(false);
  };

  const toggleQuestions = (id: string) => {
    setExpandedQuestions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleNotes = (id: string) => {
    setExpandedNotes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderAppointmentCard = (appt: DoctorAppointment) => {
    const questions = getQuestionsForAppointment(doctorQuestions, appt.id);
    const unansweredCount = getUnansweredQuestionCount(doctorQuestions, appt.id);
    const isQuestionsOpen = Boolean(expandedQuestions[appt.id]);
    const isNotesOpen = Boolean(expandedNotes[appt.id]);
    const isConfirmingCancel = confirmCancelId === appt.id;
    const isDatePassed =
      appt.status === 'upcoming' && appt.appointmentDate < todayIso;

    return (
      <article
        key={appt.id}
        className="rounded-3xl border border-rosebrand-100 bg-white p-5 shadow-card"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                  appt.status === 'upcoming'
                    ? 'bg-rosebrand-600 text-white'
                    : appt.status === 'completed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-gray-200 text-gray-700'
                }`}
              >
                {copy.statuses[appt.status]}
              </span>
              <span className="rounded-full bg-rosebrand-50 px-2.5 py-0.5 text-[11px] font-semibold text-rosebrand-700">
                {copy.types[appt.appointmentType]}
              </span>
              <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-600">
                {copy.userEnteredBadge}
              </span>
              {isDatePassed && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                  {copy.datePassedStillUpcoming}
                </span>
              )}
            </div>

            <h3 className="mt-2.5 text-lg font-extrabold text-gray-900">
              {appt.title}
            </h3>

            <div className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-gray-600 sm:grid-cols-2">
              <p className="flex items-center gap-1.5 font-semibold text-gray-800">
                <Stethoscope className="h-3.5 w-3.5 text-rosebrand-600" />
                <span>
                  {appt.clinicianName} • {appt.clinicName}
                </span>
              </p>
              <p className="flex items-center gap-1.5 font-semibold text-rosebrand-700">
                <Clock className="h-3.5 w-3.5" />
                <span>
                  {formatFriendlyDate(appt.appointmentDate)} •{' '}
                  {appt.appointmentTime}
                </span>
              </p>
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-gray-400" />
                <span>{appt.location}</span>
              </p>
              {appt.contactInfo && (
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-gray-400" />
                  <span>{appt.contactInfo}</span>
                </p>
              )}
            </div>

            {appt.personalNotes && (
              <p className="mt-2.5 rounded-2xl bg-surface-muted px-3.5 py-2 text-xs text-gray-700">
                <strong>{copy.notesLabel}:</strong> {appt.personalNotes}
              </p>
            )}

            {appt.consultationNotes && !isNotesOpen && (
              <div className="mt-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-950">
                <p className="font-bold">
                  {copy.consultationTitle} ({copy.userEnteredBadge})
                </p>
                {appt.consultationNotes.summary && (
                  <p className="mt-0.5">{appt.consultationNotes.summary}</p>
                )}
                {appt.consultationNotes.nextAppointmentDate && (
                  <p className="mt-1 font-semibold">
                    {copy.nextDateLabel}:{' '}
                    {formatFriendlyDate(
                      appt.consultationNotes.nextAppointmentDate
                    )}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {appt.status !== 'cancelled' && (
              <button
                type="button"
                onClick={() => {
                  setEditingAppt(appt);
                  setShowForm(true);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-3 py-1.5 text-xs font-semibold text-rosebrand-700 hover:bg-rosebrand-100"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.editCta}</span>
              </button>
            )}

            {appt.status === 'upcoming' && (
              <>
                <button
                  type="button"
                  disabled={pendingStatusId !== null}
                  onClick={async () => {
                    if (pendingStatusId) return;
                    setActionError(null);
                    setPendingStatusId(appt.id);
                    try {
                      await changeAppointmentStatus(appt.id, 'completed');
                    } catch (err) {
                      setActionError(
                        err instanceof StorageQuotaError
                          ? t.storageErrors.quotaExceeded
                          : t.storageErrors.saveFailed
                      );
                    } finally {
                      setPendingStatusId(null);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.markCompletedCta}</span>
                </button>

                {!isConfirmingCancel && (
                  <button
                    type="button"
                    onClick={() => setConfirmCancelId(appt.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-gray-300 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                  >
                    <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.cancelAppointmentCta}</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {isConfirmingCancel && (
          <div
            role="alertdialog"
            aria-label={copy.confirmCancelTitle}
            className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900"
          >
            <div>
              <p className="font-bold">{copy.confirmCancelTitle}</p>
              <p className="mt-0.5">{copy.confirmCancelBody}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmCancelId(null)}
                className="rounded-full border border-gray-200 bg-white px-3.5 py-1.5 font-semibold text-gray-700"
              >
                {copy.cancelCta}
              </button>
              <button
                type="button"
                disabled={pendingStatusId !== null}
                onClick={async () => {
                  if (pendingStatusId) return;
                  setActionError(null);
                  setPendingStatusId(appt.id);
                  try {
                    await changeAppointmentStatus(appt.id, 'cancelled');
                    setConfirmCancelId(null);
                  } catch (err) {
                    setActionError(
                      err instanceof StorageQuotaError
                        ? t.storageErrors.quotaExceeded
                        : t.storageErrors.saveFailed
                    );
                  } finally {
                    setPendingStatusId(null);
                  }
                }}
                className="rounded-full bg-red-600 px-3.5 py-1.5 font-bold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {copy.confirmCancelCta}
              </button>
            </div>
          </div>
        )}

        {/* Section Toggles for Questions & Consultation Notes */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
          <button
            type="button"
            aria-expanded={isQuestionsOpen}
            onClick={() => toggleQuestions(appt.id)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              isQuestionsOpen
                ? 'border-rosebrand-600 bg-rosebrand-600 text-white'
                : 'border-rosebrand-200 bg-white text-rosebrand-700 hover:bg-rosebrand-50'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {copy.questionsToggleCta} ({questions.length}
              {unansweredCount > 0 ? ` • ${unansweredCount} open` : ''})
            </span>
          </button>

          <button
            type="button"
            aria-expanded={isNotesOpen}
            onClick={() => toggleNotes(appt.id)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              isNotesOpen
                ? 'border-rosebrand-600 bg-rosebrand-600 text-white'
                : 'border-gray-200 bg-white text-gray-700 hover:border-rosebrand-200 hover:text-rosebrand-700'
            }`}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.consultationToggleCta}</span>
          </button>
        </div>

        {isQuestionsOpen && (
          <DoctorQuestionsSection
            appointmentId={appt.id}
            questions={questions}
            onAddQuestion={async (apptId, text) => {
              await addDoctorQuestion(apptId, text);
            }}
            onUpdateQuestion={async (qId, patch) => {
              await editDoctorQuestion(qId, patch);
            }}
          />
        )}

        {isNotesOpen && (
          <ConsultationNotesSection
            appointment={appt}
            onSaveNotes={async (apptId, notes) => {
              await saveConsultationNotes(apptId, notes);
            }}
          />
        )}
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-rosebrand-600 to-rosebrand-700 p-6 text-white shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
              <CalendarCheck
                className="h-6 w-6 text-white"
                aria-hidden="true"
              />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-rosebrand-100">
                {copy.userEnteredBadge}
              </p>
              <h1 className="text-2xl font-extrabold">{copy.pageTitle}</h1>
            </div>
          </div>
          <DemoDataBanner />
        </div>
        <p className="mt-3 max-w-2xl text-sm text-rosebrand-50">
          {copy.pageSubtitle}
        </p>
        <div className="mt-4">
          <button
            type="button"
            onClick={() => {
              setEditingAppt(undefined);
              setShowForm((prev) => !prev);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-rosebrand-700 shadow-sm transition-colors hover:bg-rosebrand-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>
              {showForm && !editingAppt ? copy.cancelCta : copy.addCta}
            </span>
          </button>
        </div>
      </div>

      {/* Safety Notice */}
      <aside
        aria-label={copy.safetyTitle}
        className="flex items-start gap-3 rounded-2xl border border-rosebrand-200 bg-surface-pink px-4 py-3.5 text-xs text-gray-700"
      >
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-rosebrand-600"
          aria-hidden="true"
        />
        <div>
          <p className="font-bold text-gray-900">{copy.safetyTitle}</p>
          <p className="mt-0.5 leading-relaxed">{copy.safetyBody}</p>
        </div>
      </aside>

      {actionError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800"
        >
          {actionError}
        </div>
      )}

      {(showForm || editingAppt) && (
        <AppointmentForm
          key={editingAppt?.id ?? 'new-appt'}
          existingAppointments={appointments}
          initialAppointment={editingAppt}
          onSubmitAppointment={handleFormSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingAppt(undefined);
          }}
        />
      )}

      {/* Upcoming Appointments */}
      <SectionCard
        title={copy.upcomingTitle}
        subtitle={copy.upcomingSubtitle}
        icon={<CalendarCheck className="h-5 w-5" />}
      >
        {upcomingAppointments.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-rosebrand-200 bg-surface-pink/60 p-5 text-center text-xs text-gray-600">
            {copy.upcomingEmpty}
          </p>
        ) : (
          <div className="space-y-4">
            {upcomingAppointments.map(renderAppointmentCard)}
          </div>
        )}
      </SectionCard>

      {/* Past Appointments (Completed & Cancelled) */}
      <SectionCard
        title={copy.pastTitle}
        subtitle={copy.pastSubtitle}
        icon={<Clock className="h-5 w-5" />}
      >
        {pastAppointments.length === 0 ? (
          <p className="rounded-2xl bg-surface-muted p-5 text-center text-xs text-gray-600">
            {copy.pastEmpty}
          </p>
        ) : (
          <div className="space-y-4">
            {pastAppointments.map(renderAppointmentCard)}
          </div>
        )}
      </SectionCard>
    </div>
  );
};

