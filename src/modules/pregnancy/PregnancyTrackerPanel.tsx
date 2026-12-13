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
        Loading your local pregnancy profile...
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
        ? 'Pregnancy profile updated locally in IndexedDB.'
        : 'Pregnancy profile created and saved locally in IndexedDB.'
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
    updatePregnancy({ moodNote: moodDraft.trim() || 'Feeling calm today' });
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
                Namaste, {pregnancyProfile.fullName}
              </p>
              <h1 className="text-2xl font-extrabold">
                Week {metrics.completedWeeks} ({metrics.completedWeeks}w{' '}
                {metrics.remainingDaysInWeek}d) • Trimester {metrics.trimester}
              </h1>
              <p className="mt-0.5 text-xs text-rosebrand-100">
                Dating method: {metrics.datingMethodLabel}
              </p>
            </div>
          </div>
          <DemoDataBanner />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
            <p className="text-xs text-rosebrand-100">
              Gestational Age ({metrics.dueDateSource === 'clinician' ? 'Clinician EDD' : 'LMP'})
            </p>
            <p className="mt-0.5 text-base font-bold">
              {metrics.completedWeeks} weeks, {metrics.remainingDaysInWeek} days
            </p>
            <p className="mt-0.5 text-[11px] text-rosebrand-100">
              Updated for {formatFriendlyDate(todayIso)}
            </p>
          </div>

          <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
            <p className="text-xs text-rosebrand-100">Current Trimester</p>
            <p className="mt-0.5 text-base font-bold">
              Trimester {metrics.trimester} of 3
            </p>
            <p className="mt-0.5 text-[11px] text-rosebrand-100">
              {metrics.trimester === 1
                ? 'Weeks 1–13'
                : metrics.trimester === 2
                  ? 'Weeks 14–27'
                  : 'Weeks 28–40'}
            </p>
          </div>

          <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
            <p className="text-xs text-rosebrand-100">
              Estimated Due Date (
              {metrics.dueDateSource === 'clinician'
                ? 'Clinician-Provided'
                : 'LMP Estimate'}
              )
            </p>
            <p className="mt-0.5 text-base font-bold">
              {formatFriendlyDate(metrics.activeDueDate)}
            </p>
            {metrics.dueDateSource === 'clinician' && (
              <p className="mt-0.5 text-[11px] text-rosebrand-100">
                LMP (+280d) reference:{' '}
                {formatFriendlyDate(metrics.lmpEstimatedDueDate)}
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
            <p className="text-xs text-rosebrand-100">
              {metrics.isPastDueDate
                ? 'Days Past Estimated Due Date'
                : 'Estimated Days Remaining'}
            </p>
            <p className="mt-0.5 text-base font-bold">
              {metrics.isPastDueDate
                ? `${metrics.daysPastDueDate} ${metrics.daysPastDueDate === 1 ? 'day' : 'days'} past due date`
                : `${metrics.daysRemaining} ${metrics.daysRemaining === 1 ? 'day' : 'days'} left`}
            </p>
            <p className="mt-0.5 text-[11px] text-rosebrand-100">
              {metrics.isPastDueDate
                ? `0 days remaining • Source: ${metrics.dueDateSource === 'clinician'
                  ? 'Clinician-Provided'
                  : 'LMP Estimate'
                }`
                : `${metrics.totalElapsedDays} / 280 estimated days`}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
            <span>Estimated Timeline Percentage (Elapsed Days / 280)</span>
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
            <span>Edit Pregnancy Profile</span>
          </button>

          <Link
            to="/pregnancy/check-in"
            className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/15 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            <span>Continue to Weekly Check-In</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <Link
            to="/pregnancy/trends"
            className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/15 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Symptom History &amp; Trends</span>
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
        datingMethodLabel={metrics.datingMethodLabel}
        milestoneNote={pregnancy.milestoneNote}
      />

      {/* Preserved Phase 2.1 Profile Details Card */}
      <SectionCard
        title="Saved Pregnancy Profile"
        subtitle={`Source of active due date: ${metrics.dueDateSource === 'clinician'
            ? 'Clinician-provided date'
            : 'LMP + 280 days estimate'
          }`}
        icon={<UserCheck className="h-5 w-5" />}
        action={
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-3.5 py-1.5 text-xs font-semibold text-rosebrand-700 hover:bg-rosebrand-100"
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>
        }
      >
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl bg-surface-pink p-3.5">
            <dt className="text-xs font-medium text-gray-500">Full Name</dt>
            <dd className="mt-0.5 font-bold text-gray-900">
              {pregnancyProfile.fullName}
            </dd>
          </div>
          <div className="rounded-2xl bg-surface-pink p-3.5">
            <dt className="text-xs font-medium text-gray-500">Date of Birth</dt>
            <dd className="mt-0.5 font-bold text-gray-900">
              {formatFriendlyDate(pregnancyProfile.dateOfBirth)}
            </dd>
          </div>
          <div className="rounded-2xl bg-surface-pink p-3.5">
            <dt className="text-xs font-medium text-gray-500">
              Last Menstrual Period (LMP)
            </dt>
            <dd className="mt-0.5 font-bold text-gray-900">
              {formatFriendlyDate(pregnancyProfile.lmpDate)}
            </dd>
          </div>
          <div className="rounded-2xl bg-surface-muted p-3.5">
            <dt className="text-xs font-medium text-gray-500">Blood Group</dt>
            <dd className="mt-0.5 font-bold text-gray-900">
              {pregnancyProfile.bloodGroup || 'Not specified'}
            </dd>
          </div>
          <div className="rounded-2xl bg-surface-muted p-3.5">
            <dt className="text-xs font-medium text-gray-500">
              Emergency Contact
            </dt>
            <dd className="mt-0.5 font-bold text-gray-900">
              {pregnancyProfile.emergencyContactName || 'Not specified'}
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
              LMP Estimate vs Clinician Date
            </dt>
            <dd className="mt-0.5 text-xs font-semibold text-gray-800">
              LMP + 280d: {formatFriendlyDate(metrics.lmpEstimatedDueDate)}
              {pregnancyProfile.clinicianDueDate ? (
                <span className="block text-rosebrand-700">
                  Clinician:{' '}
                  {formatFriendlyDate(pregnancyProfile.clinicianDueDate)}
                </span>
              ) : (
                <span className="block text-gray-500">
                  No clinician date entered
                </span>
              )}
            </dd>
          </div>
        </dl>

        {pregnancyProfile.additionalNotes && (
          <div className="mt-3 rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-xs text-gray-700">
            <span className="font-bold text-gray-900">Notes: </span>
            {pregnancyProfile.additionalNotes}
          </div>
        )}

        <div className="mt-3 flex items-start gap-2 rounded-2xl bg-surface-muted px-4 py-2.5 text-xs text-gray-600">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-rosebrand-600"
            aria-hidden="true"
          />
          <p>
            All week, trimester, and due date calculations shown here are
            informational estimates (not clinical confirmation or medical
            diagnosis).
          </p>
        </div>
      </SectionCard>

      {/* Preserved Phase 1 Daily Hydration & Comfort Logs */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <SectionCard
          title="Daily Hydration Log"
          subtitle="Saved locally in IndexedDB"
          icon={<Droplets className="h-5 w-5" />}
        >
          <div className="flex items-center justify-between rounded-2xl bg-surface-pink p-4">
            <div>
              <p className="text-3xl font-extrabold text-rosebrand-700">
                {pregnancy.dailyWaterGlasses}{' '}
                <span className="ml-1 text-sm font-semibold text-gray-500">
                  / {pregnancy.targetWaterGlasses} glasses
                </span>
              </p>
              <p className="mt-1 text-xs text-gray-600">
                Tap + or − to update today’s hydration count offline.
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
          title="Personal Mood & Comfort Note"
          subtitle="Private reflection stored on this device"
          icon={<Smile className="h-5 w-5" />}
        >
          <form onSubmit={handleSaveMood} className="space-y-3">
            <label htmlFor="mood-note" className="sr-only">
              Personal mood note
            </label>
            <input
              id="mood-note"
              type="text"
              value={moodDraft}
              onChange={(e) => setMoodDraft(e.target.value)}
              placeholder="How are you feeling today?"
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-emerald-700">
                {savedNotice ? 'Saved locally on device.' : ''}
              </span>
              <button
                type="submit"
                className="rounded-full bg-rosebrand-600 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rosebrand-700"
              >
                Save Note
              </button>
            </div>
          </form>
        </SectionCard>
      </div>
    </div>
  );
};
