import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BatteryCharging,
  Edit3,
  History,
  Info,
  Moon,
  Plus,
  Smile,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { DemoDataBanner } from '../../components/DemoDataBanner';
import { SectionCard } from '../../components/SectionCard';
import { StorageQuotaError } from '../../database/indexedDb';
import { useLanguage } from '../../hooks/useLanguage';
import { useSaheliData } from '../../hooks/useSaheliData';
import { formatFriendlyDate } from '../../utils/dateUtils';
import { NoPregnancyProfileCard } from './NoPregnancyProfileCard';

export const WeeklyCheckInHistoryPanel: React.FC = () => {
  const { state, weeklyCheckIns, loading, removeWeeklyCheckIn } =
    useSaheliData();
  const { t } = useLanguage();
  const copy = t.weeklyCheckIn;

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletedBanner, setDeletedBanner] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (loading) {
    return (
      <div className="rounded-3xl border border-rosebrand-100 bg-white p-8 text-center text-sm text-gray-500 shadow-card">
        Loading weekly check-ins...
      </div>
    );
  }

  if (!state.pregnancyProfile) {
    return <NoPregnancyProfileCard />;
  }

  const profileCheckIns = weeklyCheckIns.filter(
    (entry) => entry.pregnancyProfileId === state.pregnancyProfile?.id
  );

  const handleConfirmDelete = async (id: string) => {
    if (isDeleting) return;
    setDeleteError(null);
    setIsDeleting(true);
    try {
      await removeWeeklyCheckIn(id);
      setConfirmDeleteId(null);
      setDeletedBanner(true);
      window.setTimeout(() => setDeletedBanner(false), 3000);
    } catch (err) {
      setDeleteError(
        err instanceof StorageQuotaError
          ? t.storageErrors.quotaExceeded
          : t.storageErrors.saveFailed
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {deleteError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800"
        >
          {deleteError}
        </div>
      )}

      <div className="rounded-3xl border border-rosebrand-100 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rosebrand-50 text-rosebrand-600">
              <History className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-gray-900 sm:text-2xl">
                  {copy.historyTitle}
                </h1>
                <DemoDataBanner />
              </div>
              <p className="mt-0.5 text-xs text-gray-500">
                {copy.historySubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/pregnancy"
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:border-rosebrand-200 hover:text-rosebrand-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.backToPregnancyCta}</span>
            </Link>
            <Link
              to="/pregnancy/trends"
              className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-4 py-2 text-xs font-semibold text-rosebrand-700 transition-colors hover:bg-rosebrand-100"
            >
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.symptomTrends.linkLabel}</span>
            </Link>
            <Link
              to="/pregnancy/check-in"
              className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-rosebrand-700"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.logNewCta}</span>
            </Link>
          </div>
        </div>
      </div>

      {deletedBanner && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
        >
          {copy.deletedSuccess}
        </div>
      )}

      {profileCheckIns.length === 0 ? (
        <SectionCard>
          <div className="py-6 text-center">
            <p className="text-base font-bold text-gray-900">
              {copy.emptyHistoryTitle}
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs text-gray-600">
              {copy.emptyHistoryBody}
            </p>
            <div className="mt-4">
              <Link
                to="/pregnancy/check-in"
                className="inline-flex items-center gap-2 rounded-full bg-rosebrand-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-rosebrand-700"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.logFirstCta}</span>
              </Link>
            </div>
          </div>
        </SectionCard>
      ) : (
        <div className="space-y-4">
          {profileCheckIns.map((item) => {
            const isConfirming = confirmDeleteId === item.id;
            return (
              <article
                key={item.id}
                className="rounded-3xl border border-rosebrand-100 bg-white p-5 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-rosebrand-600 px-3 py-1 text-xs font-bold text-white">
                        {copy.weekUnit} {item.pregnancyWeek}
                      </span>
                      <h2 className="text-base font-bold text-gray-900">
                        {formatFriendlyDate(item.checkInDate)}
                      </h2>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/pregnancy/check-in?edit=${encodeURIComponent(item.id)}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-3.5 py-1.5 text-xs font-semibold text-rosebrand-700 transition-colors hover:bg-rosebrand-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.editCta}</span>
                    </Link>

                    {!isConfirming && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.deleteCta}</span>
                      </button>
                    )}
                  </div>
                </div>

                {isConfirming && (
                  <div
                    role="alertdialog"
                    aria-label={copy.confirmDeleteTitle}
                    className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3"
                  >
                    <p className="text-xs font-bold text-red-800">
                      {copy.confirmDeleteTitle}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        {copy.cancelCta}
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleConfirmDelete(item.id)}
                        className="rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
                      >
                        {copy.confirmDeleteCta}
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-surface-pink p-3">
                    <p className="flex items-center gap-1 text-[11px] font-medium text-gray-500">
                      <Smile className="h-3.5 w-3.5 text-rosebrand-600" />
                      {copy.moodLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-gray-900">
                      {copy.moods[item.mood]}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-surface-muted p-3">
                    <p className="flex items-center gap-1 text-[11px] font-medium text-gray-500">
                      <BatteryCharging className="h-3.5 w-3.5 text-rosebrand-600" />
                      {copy.energyLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-gray-900">
                      {copy.energyLevels[item.energyLevel]}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-surface-muted p-3">
                    <p className="flex items-center gap-1 text-[11px] font-medium text-gray-500">
                      <Moon className="h-3.5 w-3.5 text-rosebrand-600" />
                      {copy.sleepLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-gray-900">
                      {copy.sleepQualities[item.sleepQuality]}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-gray-600">
                    {copy.symptomsLabel}:
                  </span>
                  {item.symptoms.map((sym) => (
                    <span
                      key={sym}
                      className="rounded-full bg-rosebrand-50 px-2.5 py-0.5 text-xs font-medium text-rosebrand-700"
                    >
                      {copy.symptoms[sym]}
                    </span>
                  ))}
                </div>

                {item.symptomDescription && (
                  <p className="mt-2.5 text-xs text-gray-700">
                    <span className="font-semibold text-gray-900">
                      {copy.symptomDescriptionLabel}:{' '}
                    </span>
                    {item.symptomDescription}
                  </p>
                )}

                {item.notes && (
                  <p className="mt-1.5 text-xs text-gray-700">
                    <span className="font-semibold text-gray-900">
                      {copy.notesLabel}:{' '}
                    </span>
                    {item.notes}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      <div className="flex items-start gap-2 rounded-2xl bg-white px-4 py-3 text-xs text-gray-600 shadow-sm">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-rosebrand-600"
          aria-hidden="true"
        />
        <p>{copy.disclaimer}</p>
      </div>
    </div>
  );
};

