import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Baby,
  Droplets,
  Edit3,
  FileText,
  Info,
  Minus,
  Phone,
  Plus,
  Smile,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { DemoDataBanner } from '../../components/DemoDataBanner';
import { SectionCard } from '../../components/SectionCard';
import { PregnancyProfileInput } from '../../database/indexedDb';
import { useCurrentDateIso } from '../../hooks/useCurrentDateIso';
import { useSaheliData } from '../../hooks/useSaheliData';
import { formatFriendlyDate } from '../../utils/dateUtils';
import { LatestCheckInCard } from './LatestCheckInCard';
import { calculatePregnancyMetrics } from './pregnancyCalculations';
import { PregnancyProfileForm } from './PregnancyProfileForm';
import { PregnancyTimeline } from './PregnancyTimeline';
import { TrimesterOverviewSection } from './TrimesterOverviewSection';
import { WeeklyInfoCard } from './WeeklyInfoCard';

export const PregnancyTrackerPanel: React.FC = () => {
  const {
    state,
    t,
    weeklyCheckIns,
    loading,
    savePregnancyProfile,
    updatePregnancy,
  } = useSaheliData();
  const { pregnancy, pregnancyProfile } = state;
  const todayIso = useCurrentDateIso();

  const [isEditing, setIsEditing] = useState(false);
  const [moodDraft, setMoodDraft] = useState(pregnancy.moodNote);
  const [savedNotice, setSavedNotice] = useState(false);
  const [profileSavedToast, setProfileSavedToast] = useState<string | null>(
    null
  );
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);

  useEffect(() => {
    setMoodDraft(pregnancy.moodNote);
  }, [pregnancy.moodNote]);

  const metrics = pregnancyProfile
    ? calculatePregnancyMetrics(
      pregnancyProfile.lmpDate,
      pregnancyProfile.clinicianDueDate || undefined,
      todayIso
    )
    : null;

  useEffect(() => {
    if (metrics && selectedWeek === null) {
      setSelectedWeek(metrics.currentTimelineWeek);
    }
  }, [metrics, selectedWeek]);

  if (loading) {
    return (
      <div className="rounded-3xl border border-rosebrand-100 bg-white p-8 text-center text-sm text-gray-500 shadow-card">
        {t.pregnancyTracker.loading}
      </div>
    );
  }

  const handleSaveProfile = async (data: PregnancyProfileInput) => {
    const wasEditing = Boolean(pregnancyProfile);
    await savePregnancyProfile(data);
    setSelectedWeek(null);
    setIsEditing(false);
    setProfileSavedToast(
      wasEditing
        ? t.pregnancyTracker.profileUpdated
        : t.pregnancyTracker.profileCreated
    );
    window.setTimeout(() => setProfileSavedToast(null), 3500);
  };

  // First-time view: show profile creation form if no profile exists yet
  if (!pregnancyProfile || !metrics) {
    return (
      <PregnancyProfileForm
        mode="create"
        onSubmitProfile={handleSaveProfile}
      />
    );
  }

  // Edit view: pre-fill with saved profile
  if (isEditing) {
    return (
      <PregnancyProfileForm
        mode="edit"
        initialValues={{
          fullName: pregnancyProfile.fullName,
          dateOfBirth: pregnancyProfile.dateOfBirth,
          lmpDate: pregnancyProfile.lmpDate,
          bloodGroup: pregnancyProfile.bloodGroup ?? '',
          emergencyContactName: pregnancyProfile.emergencyContactName ?? '',
          emergencyContactPhone: pregnancyProfile.emergencyContactPhone ?? '',
          clinicianDueDate: pregnancyProfile.clinicianDueDate ?? '',
          additionalNotes: pregnancyProfile.additionalNotes ?? '',
        }}
        onSubmitProfile={handleSaveProfile}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  const datingMethodLabel =
    metrics.dueDateSource === 'clinician'
      ? t.pregnancyTracker.datingMethodClinician
      : t.pregnancyTracker.datingMethodLmp;

  const activeSelectedWeek = selectedWeek ?? metrics.currentTimelineWeek;
  const latestCheckIn =
    weeklyCheckIns.find(
      (item) => item.pregnancyProfileId === pregnancyProfile.id
    ) ?? null;

  const adjustWater = (delta: number) => {
    const next = Math.max(
      0,
      Math.min(16, pregnancy.dailyWaterGlasses + delta)
    );
    updatePregnancy({ dailyWaterGlasses: next });
  };

  const handleSaveMood = (e: React.FormEvent) => {
    e.preventDefault();
    updatePregnancy({ moodNote: moodDraft.trim() || t.pregnancyTracker.feelingCalmToday });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-6">
      {profileSavedToast && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
        >
          {profileSavedToast}
        </div>
      )}

      {/* Feature 1: Live Pregnancy Progress Header */}
      <div className="rounded-3xl bg-gradient-to-r from-rosebrand-600 to-rosebrand-700 p-6 text-white shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
              <Baby className="h-6 w-6 text-white" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-rosebrand-100">
                {t.pregnancyTracker.greeting}, {pregnancyProfile.fullName}
              </p>
              <h1 className="text-2xl font-extrabold">
                {t.pregnancyTracker.week} {metrics.completedWeeks} (
                {metrics.completedWeeks} {t.pregnancyTracker.weekShort}{' '}
                {metrics.remainingDaysInWeek} {t.pregnancyTracker.dayShort}) •{' '}
                {t.pregnancyTracker.trimester} {metrics.trimester}
              </h1>
              <p className="mt-0.5 text-xs text-rosebrand-100">
                {t.pregnancyTracker.datingMethod}: {datingMethodLabel}
              </p>
            </div>
          </div>
          <DemoDataBanner />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
            <p className="text-xs text-rosebrand-100">
              {t.pregnancyTracker.gestationalAge} ({metrics.dueDateSource === 'clinician' ? t.pregnancyTracker.clinicianEdd : t.pregnancyTracker.lmp})
            </p>
            <p className="mt-0.5 text-base font-bold">
              {metrics.completedWeeks} {t.pregnancyTracker.weeks}, {metrics.remainingDaysInWeek} {t.pregnancyTracker.days}
            </p>
            <p className="mt-0.5 text-[11px] text-rosebrand-100">
              {t.pregnancyTracker.updatedFor} {formatFriendlyDate(todayIso)}
            </p>
          </div>

          <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
            <p className="text-xs text-rosebrand-100">
              {t.pregnancyTracker.currentTrimester}
            </p>
            <p className="mt-0.5 text-base font-bold">
              {t.pregnancyTracker.trimester} {metrics.trimester} {t.pregnancyTracker.trimesterOf}
            </p>
            <p className="mt-0.5 text-[11px] text-rosebrand-100">
              {metrics.trimester === 1
                ? t.pregnancyTracker.trimesterRanges.first
                : metrics.trimester === 2
                  ? t.pregnancyTracker.trimesterRanges.second
                  : t.pregnancyTracker.trimesterRanges.third}
            </p>
          </div>

          <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
            <p className="text-xs text-rosebrand-100">
              {t.pregnancyTracker.estimatedDueDate} (
              {metrics.dueDateSource === 'clinician'
                ? t.pregnancyTracker.clinicianProvided
                : t.pregnancyTracker.lmpEstimate}
              )
            </p>
            <p className="mt-0.5 text-base font-bold">
              {formatFriendlyDate(metrics.activeDueDate)}
            </p>
            {metrics.dueDateSource === 'clinician' && (
              <p className="mt-0.5 text-[11px] text-rosebrand-100">
                {t.pregnancyTracker.lmp280Reference}:{' '}
                {formatFriendlyDate(metrics.lmpEstimatedDueDate)}
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
            <p className="text-xs text-rosebrand-100">
              {metrics.isPastDueDate
                ? t.pregnancyTracker.daysPastDue
                : t.pregnancyTracker.daysRemaining}
            </p>
            <p className="mt-0.5 text-base font-bold">
              {metrics.isPastDueDate
                ? `${metrics.daysPastDueDate} ${t.pregnancyTracker.daysPastDueDate}`
                : `${metrics.daysRemaining} ${t.pregnancyTracker.daysLeft}`}
            </p>
            <p className="mt-0.5 text-[11px] text-rosebrand-100">
              {metrics.isPastDueDate
                ? `0 ${t.pregnancyTracker.daysLeft} • ${t.pregnancyTracker.source}: ${metrics.dueDateSource === 'clinician'
                  ? t.pregnancyTracker.clinicianProvided
                  : t.pregnancyTracker.lmpEstimate
                }`
                : `${metrics.totalElapsedDays} / 280 ${t.pregnancyTracker.estimatedDays}`}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
            <span>{t.pregnancyTracker.timelinePercentage}</span>
            <span>{metrics.progressPercentage}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={metrics.progressPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t.accessibility.pregnancyTimelineProgress}
            className="h-3 overflow-hidden rounded-full bg-white/25"
          >
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${metrics.progressPercentage}%` }}
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-rosebrand-700 shadow-sm transition-colors hover:bg-rosebrand-50"
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.pregnancyTracker.editProfile}</span>
          </button>

          <Link
            to="/pregnancy/check-in"
            className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/15 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            <span>{t.pregnancyTracker.continueCheckIn}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <Link
            to="/pregnancy/trends"
            className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/15 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.pregnancyTracker.symptomHistory}</span>
          </Link>

          <Link
            to="/pregnancy/report"
            className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/15 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.healthReport.navCta}</span>
          </Link>
        </div>
      </div>

      {/* Latest Weekly Check-In Summary Card */}
      <LatestCheckInCard latestCheckIn={latestCheckIn} />

      {/* Feature 2 & 3: Interactive 1-40 Week Timeline + Selected Weekly Info */}
      <PregnancyTimeline
        completedWeeks={metrics.completedWeeks}
        currentTimelineWeek={metrics.currentTimelineWeek}
        selectedWeek={activeSelectedWeek}
        onSelectWeek={setSelectedWeek}
      />

      <WeeklyInfoCard
        selectedWeek={activeSelectedWeek}
        completedWeeks={metrics.completedWeeks}
        onSelectWeek={setSelectedWeek}
      />

      {/* Feature 4: Trimester Information */}
      <TrimesterOverviewSection
        currentTrimester={metrics.trimester}
        datingMethodLabel={datingMethodLabel}
        milestoneNote={pregnancy.milestoneNote}
      />

      {/* Preserved Phase 2.1 Profile Details Card */}
      <SectionCard
        title={t.pregnancyTracker.savedProfile}
        subtitle={`${t.pregnancyTracker.dueDateSource}: ${metrics.dueDateSource === 'clinician' ? t.pregnancyTracker.clinicianProvidedDate : t.pregnancyTracker.lmp280Estimate}`}
        icon={<UserCheck className="h-5 w-5" />}
        action={
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-3.5 py-1.5 text-xs font-semibold text-rosebrand-700 hover:bg-rosebrand-100"
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.pregnancyTracker.edit}</span>
          </button>
        }
      >
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl bg-surface-pink p-3.5">
            <dt className="text-xs font-medium text-gray-500">{t.pregnancyTracker.fullName}</dt>
            <dd className="mt-0.5 font-bold text-gray-900">
              {pregnancyProfile.fullName}
            </dd>
          </div>
          <div className="rounded-2xl bg-surface-pink p-3.5">
            <dt className="text-xs font-medium text-gray-500">{t.pregnancyTracker.dateOfBirth}</dt>
            <dd className="mt-0.5 font-bold text-gray-900">
              {formatFriendlyDate(pregnancyProfile.dateOfBirth)}
            </dd>
          </div>
          <div className="rounded-2xl bg-surface-pink p-3.5">
            <dt className="text-xs font-medium text-gray-500">
              {t.pregnancyTracker.lastMenstrualPeriod}
            </dt>
            <dd className="mt-0.5 font-bold text-gray-900">
              {formatFriendlyDate(pregnancyProfile.lmpDate)}
            </dd>
          </div>
          <div className="rounded-2xl bg-surface-muted p-3.5">
            <dt className="text-xs font-medium text-gray-500">{t.pregnancyTracker.bloodGroup}</dt>
            <dd className="mt-0.5 font-bold text-gray-900">
              {pregnancyProfile.bloodGroup || t.pregnancyTracker.notSpecified}
            </dd>
          </div>
          <div className="rounded-2xl bg-surface-muted p-3.5">
            <dt className="text-xs font-medium text-gray-500">
              {t.pregnancyTracker.emergencyContact}
            </dt>
            <dd className="mt-0.5 font-bold text-gray-900">
              {pregnancyProfile.emergencyContactName || t.pregnancyTracker.notSpecified}
              {pregnancyProfile.emergencyContactPhone && (
                <span className="mt-0.5 flex items-center gap-1 text-xs font-medium text-gray-600">
                  <Phone className="h-3 w-3" aria-hidden="true" />
                  {pregnancyProfile.emergencyContactPhone}
                </span>
              )}
            </dd>
          </div>
          <div className="rounded-2xl bg-surface-muted p-3.5">
            <dt className="text-xs font-medium text-gray-500">
              {t.pregnancyTracker.lmpVsClinician}
            </dt>
            <dd className="mt-0.5 text-xs font-semibold text-gray-800">
              {t.pregnancyTracker.lmp280Reference}: {formatFriendlyDate(metrics.lmpEstimatedDueDate)}
              {pregnancyProfile.clinicianDueDate ? (
                <span className="block text-rosebrand-700">
                  {t.pregnancyTracker.clinician}:{' '}
                  {formatFriendlyDate(pregnancyProfile.clinicianDueDate)}
                </span>
              ) : (
                <span className="block text-gray-500">
                  {t.pregnancyTracker.noClinicianDate}
                </span>
              )}
            </dd>
          </div>
        </dl>

        {pregnancyProfile.additionalNotes && (
          <div className="mt-3 rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-xs text-gray-700">
            <span className="font-bold text-gray-900">{t.pregnancyTracker.notes}: </span>
            {pregnancyProfile.additionalNotes}
          </div>
        )}

        <div className="mt-3 flex items-start gap-2 rounded-2xl bg-surface-muted px-4 py-2.5 text-xs text-gray-600">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-rosebrand-600"
            aria-hidden="true"
          />
          <p>
            {t.pregnancyTracker.informationalDisclaimer}
          </p>
        </div>
      </SectionCard>

      {/* Preserved Phase 1 Daily Hydration & Comfort Logs */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <SectionCard
          title={t.pregnancyTracker.hydrationTitle}
          subtitle={t.pregnancyTracker.savedLocallyIndexedDb}
          icon={<Droplets className="h-5 w-5" />}
        >
          <div className="flex items-center justify-between rounded-2xl bg-surface-pink p-4">
            <div>
              <p className="text-3xl font-extrabold text-rosebrand-700">
                {pregnancy.dailyWaterGlasses}{' '}
                <span className="ml-1 text-sm font-semibold text-gray-500">
                  / {pregnancy.targetWaterGlasses} {t.pregnancyTracker.glasses}
                </span>
              </p>
              <p className="mt-1 text-xs text-gray-600">
                {t.pregnancyTracker.hydrationInstruction}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => adjustWater(-1)}
                aria-label={t.accessibility.decreaseWater}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-rosebrand-200 bg-white text-rosebrand-700 transition-colors hover:bg-rosebrand-50"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => adjustWater(1)}
                aria-label={t.accessibility.increaseWater}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-rosebrand-600 text-white transition-colors hover:bg-rosebrand-700"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title={t.pregnancyTracker.moodTitle}
          subtitle={t.pregnancyTracker.privateReflection}
          icon={<Smile className="h-5 w-5" />}
        >
          <form onSubmit={handleSaveMood} className="space-y-3">
            <label htmlFor="mood-note" className="sr-only">
              {t.pregnancyTracker.moodLabel}
            </label>
            <input
              id="mood-note"
              type="text"
              value={moodDraft}
              onChange={(e) => setMoodDraft(e.target.value)}
              placeholder={t.pregnancyTracker.moodPlaceholder}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-emerald-700">
                {savedNotice ? t.pregnancyTracker.savedLocally : ''}
              </span>
              <button
                type="submit"
                className="rounded-full bg-rosebrand-600 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rosebrand-700"
              >
                {t.pregnancyTracker.saveNote}
              </button>
            </div>
          </form>
        </SectionCard>
      </div>
    </div>
  );
};
