import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock, Pill } from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';
import { StorageQuotaError } from '../../database/indexedDb';
import { useLanguage } from '../../hooks/useLanguage';
import { useSaheliData } from '../../hooks/useSaheliData';
import { getTodayIsoDate } from '../pregnancy/pregnancyCalculations';
import { getUpcomingMedicineReminders } from './medicineScheduler';

export const UpcomingMedicinesCard: React.FC = () => {
  const { prescribedMedicines, medicineDoseLogs, logMedicineDose } =
    useSaheliData();
  const { t } = useLanguage();
  const copy = t.medicines;
  const todayIso = getTodayIsoDate();

  const [pendingSlotKey, setPendingSlotKey] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const pendingSlots = useMemo(
    () =>
      getUpcomingMedicineReminders(prescribedMedicines, medicineDoseLogs)
        .filter((slot) => !slot.doseLog)
        .slice(0, 3),
    [prescribedMedicines, medicineDoseLogs]
  );

  return (
    <SectionCard
      title={copy.dashboardCardTitle}
      subtitle={copy.dashboardCardSubtitle}
      icon={<Pill className="h-5 w-5" />}
      action={
        <Link
          to="/medicines"
          className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-3.5 py-1.5 text-xs font-semibold text-rosebrand-700 hover:bg-rosebrand-100"
        >
          <span>{copy.openMedicinesCta}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      }
    >
      {actionError && (
        <p
          role="alert"
          className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
        >
          {actionError}
        </p>
      )}

      {pendingSlots.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-rosebrand-200 bg-surface-pink/60 p-4 text-center text-xs text-gray-600">
          <p>{copy.upcomingEmpty}</p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {pendingSlots.map((slot) => {
            const med = prescribedMedicines.find(
              (m) => m.id === slot.medicineId
            );
            return (
              <li
                key={slot.slotKey}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rosebrand-100 bg-surface-pink/40 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-rosebrand-700">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {slot.scheduledDate === todayIso
                        ? copy.todayLabel
                        : copy.tomorrowLabel}{' '}
                      • {slot.scheduledTime}
                    </span>
                    <span className="text-[11px] font-medium text-gray-500">
                      {copy.userRecordedBadge}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-gray-900">
                    {slot.medicineName}
                  </p>
                  <p className="text-xs text-gray-600">
                    {slot.dosageInstructions}
                  </p>
                </div>

                {med && (
                  <button
                    type="button"
                    disabled={pendingSlotKey !== null}
                    onClick={async () => {
                      if (pendingSlotKey) return;
                      setActionError(null);
                      setPendingSlotKey(slot.slotKey);
                      try {
                        await logMedicineDose({
                          medicine: med,
                          scheduledDate: slot.scheduledDate,
                          scheduledTime: slot.scheduledTime,
                          action: 'taken',
                        });
                      } catch (err) {
                        setActionError(
                          err instanceof StorageQuotaError
                            ? t.storageErrors.quotaExceeded
                            : t.storageErrors.saveFailed
                        );
                      } finally {
                        setPendingSlotKey(null);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.doseActions.taken}</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
};
