import React, { useMemo, useState } from 'react';
import {
  Ban,
  Bell,
  BellOff,
  Check,
  Clock,
  Edit3,
  History,
  Info,
  Pill,
  Plus,
  ShieldAlert,
  SkipForward,
  XCircle,
} from 'lucide-react';
import { DemoDataBanner } from '../../components/DemoDataBanner';
import { SectionCard } from '../../components/SectionCard';
import {
  PrescribedMedicineInput,
  StorageQuotaError,
} from '../../database/indexedDb';
import { useLanguage } from '../../hooks/useLanguage';
import { useSaheliData } from '../../hooks/useSaheliData';
import { DoseActionStatus, PrescribedMedicine } from '../../types';
import { formatFriendlyDate } from '../../utils/dateUtils';
import { getTodayIsoDate } from '../pregnancy/pregnancyCalculations';
import { MedicineForm } from './MedicineForm';
import {
  formatLocalTimeHHMM,
  getBrowserNotificationCapability,
  getUpcomingMedicineReminders,
  requestMedicineNotificationPermission,
} from './medicineScheduler';

export const MedicineTrackerPanel: React.FC = () => {
  const {
    prescribedMedicines,
    medicineDoseLogs,
    loading,
    addPrescribedMedicine,
    editPrescribedMedicine,
    discontinueMedicine,
    logMedicineDose,
  } = useSaheliData();
  const { t } = useLanguage();
  const copy = t.medicines;

  const [showForm, setShowForm] = useState(false);
  const [editingMed, setEditingMed] = useState<PrescribedMedicine | undefined>(
    undefined
  );
  const [statusTab, setStatusTab] = useState<'active' | 'discontinued'>(
    'active'
  );
  const [confirmDiscontinueId, setConfirmDiscontinueId] = useState<
    string | null
  >(null);
  const [pendingActionKey, setPendingActionKey] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notificationState, setNotificationState] = useState(() =>
    getBrowserNotificationCapability()
  );

  const upcomingReminders = useMemo(
    () => getUpcomingMedicineReminders(prescribedMedicines, medicineDoseLogs),
    [prescribedMedicines, medicineDoseLogs]
  );

  const filteredMedicines = useMemo(
    () => prescribedMedicines.filter((med) => med.status === statusTab),
    [prescribedMedicines, statusTab]
  );

  if (loading) {
    return (
      <div className="rounded-3xl border border-rosebrand-100 bg-white p-8 text-center text-sm text-gray-500 shadow-card">
        {t.status.loading}
      </div>
    );
  }

  const handleFormSubmit = async (input: PrescribedMedicineInput) => {
    if (editingMed) {
      await editPrescribedMedicine(editingMed.id, input);
    } else {
      await addPrescribedMedicine(input);
    }
    setEditingMed(undefined);
    setShowForm(false);
  };

  const handleEnableNotifications = async () => {
    const next = await requestMedicineNotificationPermission();
    setNotificationState(next);
  };

  const handleRecordDose = async (
    medicine: PrescribedMedicine,
    scheduledDate: string,
    scheduledTime: string,
    action: DoseActionStatus
  ) => {
    const key = `${medicine.id}__${scheduledDate}__${scheduledTime}`;
    if (pendingActionKey) return;
    setActionError(null);
    setPendingActionKey(key);
    try {
      await logMedicineDose({
        medicine,
        scheduledDate,
        scheduledTime,
        action,
      });
    } catch (err) {
      setActionError(
        err instanceof StorageQuotaError
          ? t.storageErrors.quotaExceeded
          : t.storageErrors.saveFailed
      );
    } finally {
      setPendingActionKey(null);
    }
  };

  const handleLogPrnDose = async (
    medicine: PrescribedMedicine,
    action: DoseActionStatus
  ) => {
    if (pendingActionKey) return;
    setActionError(null);
    setPendingActionKey(`prn-${medicine.id}`);
    try {
      const now = new Date();
      const todayIso = getTodayIsoDate(now);
      const timeSlot = `${formatLocalTimeHHMM(now)}:${String(now.getSeconds()).padStart(2, '0')}`;
      await logMedicineDose({
        medicine,
        scheduledDate: todayIso,
        scheduledTime: timeSlot,
        action,
      });
    } catch (err) {
      setActionError(
        err instanceof StorageQuotaError
          ? t.storageErrors.quotaExceeded
          : t.storageErrors.saveFailed
      );
    } finally {
      setPendingActionKey(null);
    }
  };

  const handleConfirmDiscontinue = async (id: string) => {
    if (pendingActionKey) return;
    setActionError(null);
    setPendingActionKey(`disc-${id}`);
    try {
      await discontinueMedicine(id);
      setConfirmDiscontinueId(null);
    } catch (err) {
      setActionError(
        err instanceof StorageQuotaError
          ? t.storageErrors.quotaExceeded
          : t.storageErrors.saveFailed
      );
    } finally {
      setPendingActionKey(null);
    }
  };

  const todayIso = getTodayIsoDate();

  const notificationStatusText = !notificationState.supported
    ? copy.notificationUnsupported
    : notificationState.permission === 'granted'
      ? copy.notificationGranted
      : notificationState.permission === 'denied'
        ? copy.notificationDenied
        : copy.notificationDefault;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-rosebrand-600 to-rosebrand-700 p-6 text-white shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
              <Pill className="h-6 w-6 text-white" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-rosebrand-100">
                {copy.userRecordedBadge}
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
              setEditingMed(undefined);
              setShowForm((prev) => !prev);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-rosebrand-700 shadow-sm transition-colors hover:bg-rosebrand-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{showForm && !editingMed ? copy.cancelCta : copy.addCta}</span>
          </button>
        </div>
      </div>

      {/* Critical Safety Banner */}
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

      {/* Add / Edit Medicine Form */}
      {(showForm || editingMed) && (
        <MedicineForm
          key={editingMed?.id ?? 'new-med'}
          existingMedicines={prescribedMedicines}
          initialMedicine={editingMed}
          onSubmitMedicine={handleFormSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingMed(undefined);
          }}
        />
      )}

      {/* Browser Notification Permission & Limitations */}
      <SectionCard
        title={copy.notificationTitle}
        subtitle={notificationStatusText}
        icon={
          notificationState.permission === 'granted' ? (
            <Bell className="h-5 w-5" />
          ) : (
            <BellOff className="h-5 w-5" />
          )
        }
        action={
          notificationState.supported &&
          notificationState.permission === 'default' ? (
            <button
              type="button"
              onClick={handleEnableNotifications}
              className="rounded-full border border-rosebrand-200 bg-rosebrand-50 px-3.5 py-1.5 text-xs font-semibold text-rosebrand-700 hover:bg-rosebrand-100"
            >
              {copy.notificationEnableCta}
            </button>
          ) : undefined
        }
      >
        <div className="flex items-start gap-2 rounded-2xl bg-amber-50/80 px-4 py-3 text-xs text-amber-950">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <p>{copy.notificationLimitation}</p>
        </div>
      </SectionCard>

      {/* Upcoming & Due Reminders */}
      <SectionCard
        title={copy.upcomingTitle}
        subtitle={copy.upcomingSubtitle}
        icon={<Clock className="h-5 w-5" />}
      >
        {upcomingReminders.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-rosebrand-200 bg-surface-pink/60 p-5 text-center text-xs text-gray-600">
            {copy.upcomingEmpty}
          </p>
        ) : (
          <ul className="space-y-3">
            {upcomingReminders.map((slot) => {
              const med = prescribedMedicines.find(
                (m) => m.id === slot.medicineId
              );
              if (!med) return null;
              const isLogged = Boolean(slot.doseLog);

              return (
                <li
                  key={slot.slotKey}
                  className="flex flex-col gap-3 rounded-2xl border border-rosebrand-100 bg-surface-pink/40 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-rosebrand-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        {slot.scheduledDate === todayIso
                          ? copy.todayLabel
                          : copy.tomorrowLabel}{' '}
                        • {slot.scheduledTime}
                      </span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-rosebrand-700">
                        {copy.userRecordedBadge}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-gray-900">
                      {slot.medicineName}
                    </p>
                    <p className="text-xs text-gray-600">
                      {slot.dosageInstructions}
                    </p>
                  </div>

                  {isLogged && slot.doseLog ? (
                    <div className="shrink-0 text-left sm:text-right">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                          slot.doseLog.action === 'taken'
                            ? 'bg-emerald-100 text-emerald-800'
                            : slot.doseLog.action === 'skipped'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {copy.doseActions[slot.doseLog.action]}
                      </span>
                      <p className="mt-1 text-[11px] text-gray-500">
                        {copy.recordedAtLabel}:{' '}
                        {new Date(slot.doseLog.recordedAt).toLocaleString()}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <span
                        className={`mr-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          slot.state === 'due_unlogged'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {slot.state === 'due_unlogged'
                          ? copy.dueUnloggedBadge
                          : copy.upcomingBadge}
                      </span>
                      <button
                        type="button"
                        disabled={pendingActionKey !== null}
                        onClick={() =>
                          handleRecordDose(
                            med,
                            slot.scheduledDate,
                            slot.scheduledTime,
                            'taken'
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.doseActions.taken}</span>
                      </button>
                      <button
                        type="button"
                        disabled={pendingActionKey !== null}
                        onClick={() =>
                          handleRecordDose(
                            med,
                            slot.scheduledDate,
                            slot.scheduledTime,
                            'skipped'
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                      >
                        <SkipForward
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        <span>{copy.doseActions.skipped}</span>
                      </button>
                      <button
                        type="button"
                        disabled={pendingActionKey !== null}
                        onClick={() =>
                          handleRecordDose(
                            med,
                            slot.scheduledDate,
                            slot.scheduledTime,
                            'missed'
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.doseActions.missed}</span>
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>

      {/* Active & Discontinued Medicine Profiles */}
      <SectionCard
        title={copy.pageTitle}
        subtitle={copy.userRecordedBadge}
        icon={<Pill className="h-5 w-5" />}
        action={
          <div className="flex gap-1.5" role="tablist">
            {(['active', 'discontinued'] as const).map((tab) => {
              const active = statusTab === tab;
              const count = prescribedMedicines.filter(
                (m) => m.status === tab
              ).length;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusTab(tab)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-rosebrand-600 text-white'
                      : 'border border-gray-200 bg-white text-gray-700 hover:border-rosebrand-200'
                  }`}
                >
                  {tab === 'active' ? copy.activeTab : copy.discontinuedTab} (
                  {count})
                </button>
              );
            })}
          </div>
        }
      >
        {filteredMedicines.length === 0 ? (
          <p className="rounded-2xl bg-surface-muted px-4 py-6 text-center text-xs text-gray-600">
            {statusTab === 'active' ? copy.activeEmpty : copy.discontinuedEmpty}
          </p>
        ) : (
          <div className="space-y-4">
            {filteredMedicines.map((med) => {
              const isConfirmingDiscontinue = confirmDiscontinueId === med.id;
              return (
                <article
                  key={med.id}
                  className="rounded-2xl border border-rosebrand-100 bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-gray-900">
                          {med.medicineName}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            med.status === 'active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-gray-200 text-gray-700'
                          }`}
                        >
                          {med.status === 'active'
                            ? copy.statusActive
                            : copy.statusDiscontinued}
                        </span>
                        <span className="rounded-full bg-rosebrand-50 px-2.5 py-0.5 text-[11px] font-semibold text-rosebrand-700">
                          {copy.userRecordedBadge}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-rosebrand-700">
                        {med.dosageInstructions}
                      </p>
                      <p className="mt-1 text-xs text-gray-600">
                        {copy.frequencies[med.frequency]} •{' '}
                        {copy.startDateLabel}:{' '}
                        {formatFriendlyDate(med.startDate)}
                        {med.endDate
                          ? ` • ${copy.endDateLabel}: ${formatFriendlyDate(med.endDate)}`
                          : ''}
                      </p>
                      {med.reminderTimes.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {med.reminderTimes.map((time) => (
                            <span
                              key={time}
                              className="rounded-full bg-surface-pink px-2.5 py-0.5 text-xs font-semibold text-rosebrand-800"
                            >
                              {time}
                            </span>
                          ))}
                        </div>
                      )}
                      {med.prescribingClinician && (
                        <p className="mt-2 text-xs text-gray-600">
                          <strong>{copy.clinicianLabel}:</strong>{' '}
                          {med.prescribingClinician}
                        </p>
                      )}
                      {med.prescriptionNotes && (
                        <p className="mt-1 text-xs text-gray-600">
                          <strong>{copy.notesLabel}:</strong>{' '}
                          {med.prescriptionNotes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMed(med);
                          setShowForm(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-3 py-1.5 text-xs font-semibold text-rosebrand-700 hover:bg-rosebrand-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.editCta}</span>
                      </button>

                        {med.status === 'active' &&
                        med.frequency === 'as_needed' && (
                          <button
                            type="button"
                            disabled={pendingActionKey !== null}
                            onClick={() => handleLogPrnDose(med, 'taken')}
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{copy.logPrnDoseCta}</span>
                          </button>
                        )}

                      {med.status === 'active' && !isConfirmingDiscontinue && (
                        <button
                          type="button"
                          onClick={() => setConfirmDiscontinueId(med.id)}
                          className="inline-flex items-center gap-1 rounded-full border border-gray-300 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                        >
                          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{copy.discontinueCta}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {isConfirmingDiscontinue && (
                    <div
                      role="alertdialog"
                      aria-label={copy.confirmDiscontinueTitle}
                      className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3"
                    >
                      <div className="text-xs text-amber-950">
                        <p className="font-bold">{copy.confirmDiscontinueTitle}</p>
                        <p className="mt-0.5">{copy.confirmDiscontinueBody}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDiscontinueId(null)}
                          className="rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700"
                        >
                          {copy.cancelCta}
                        </button>
                        <button
                          type="button"
                          disabled={pendingActionKey !== null}
                          onClick={() => handleConfirmDiscontinue(med.id)}
                          className="rounded-full bg-amber-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-800 disabled:opacity-60"
                        >
                          {copy.confirmDiscontinueCta}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* Chronological Dose History (Immutable Audit Trail) */}
      <SectionCard
        title={copy.doseHistoryTitle}
        subtitle={copy.doseHistorySubtitle}
        icon={<History className="h-5 w-5" />}
      >
        {medicineDoseLogs.length === 0 ? (
          <p className="rounded-2xl bg-surface-muted px-4 py-6 text-center text-xs text-gray-600">
            {copy.doseHistoryEmpty}
          </p>
        ) : (
          <ul className="space-y-2.5">
            {medicineDoseLogs.map((log) => (
              <li
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-surface-muted px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-gray-900">
                    {log.medicineNameSnapshot} —{' '}
                    <span className="font-semibold text-rosebrand-700">
                      {log.dosageSnapshot}
                    </span>
                  </p>
                  <p className="mt-0.5 text-gray-600">
                    {formatFriendlyDate(log.scheduledDate)} •{' '}
                    {log.scheduledTime} • {copy.recordedAtLabel}:{' '}
                    {new Date(log.recordedAt).toLocaleString()}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 font-bold ${
                    log.action === 'taken'
                      ? 'bg-emerald-100 text-emerald-800'
                      : log.action === 'skipped'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-red-100 text-red-800'
                  }`}
                >
                  {copy.doseActions[log.action]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
};

