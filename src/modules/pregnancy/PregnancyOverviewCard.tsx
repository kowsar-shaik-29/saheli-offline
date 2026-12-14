import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Baby, Droplets } from 'lucide-react';
import { useCurrentDateIso } from '../../hooks/useCurrentDateIso';
import { useLanguage } from '../../hooks/useLanguage';
import { useSaheliData } from '../../hooks/useSaheliData';
import { formatFriendlyDate } from '../../utils/dateUtils';
import { DemoDataBanner } from '../../components/DemoDataBanner';
import { calculatePregnancyMetrics } from './pregnancyCalculations';

export const PregnancyOverviewCard: React.FC = () => {
  const { state } = useSaheliData();
  const { t } = useLanguage();
  const copy = t.pregnancyOverview;
  const todayIso = useCurrentDateIso();
  const { pregnancy, pregnancyProfile, profile } = state;
  const isHighlighted = profile.activeMode === 'pregnancy';

  const metrics = pregnancyProfile
    ? calculatePregnancyMetrics(
        pregnancyProfile.lmpDate,
        pregnancyProfile.clinicianDueDate || undefined,
        todayIso
      )
    : null;

  const displayWeek = metrics ? metrics.completedWeeks : pregnancy.currentWeek;
  const displayRemainingWeekDays = metrics ? metrics.remainingDaysInWeek : 0;
  const displayTrimester = metrics ? metrics.trimester : pregnancy.trimester;
  const displayDaysLeft = metrics
    ? metrics.daysRemaining
    : pregnancy.daysRemaining;
  const displayDueDate = metrics
    ? metrics.activeDueDate
    : pregnancy.estimatedDueDate;
  const countdownSummary = metrics
    ? metrics.isPastDueDate
      ? copy.daysLeftPastDue.replace(
          '{days}',
          String(metrics.daysPastDueDate)
        )
      : copy.daysLeft.replace('{days}', String(metrics.daysRemaining))
    : copy.daysLeft.replace('{days}', String(displayDaysLeft));

  const progressPct = metrics
    ? metrics.progressPercentage
    : Math.min(100, Math.round((pregnancy.currentWeek / 40) * 100));

  return (
    <article
      className={`rounded-3xl border p-5 shadow-card transition-all ${
        isHighlighted
          ? 'border-rosebrand-300 bg-gradient-to-br from-white via-white to-rosebrand-50'
          : 'border-rosebrand-100 bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rosebrand-600 text-white shadow-sm">
            <Baby className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">
              {t.dashboard.pregnancyCardTitle}
            </h2>
            <p className="text-xs text-gray-500">
              {t.dashboard.trimesterLabel} {displayTrimester} •{' '}
              {countdownSummary}
            </p>
          </div>
        </div>
        <DemoDataBanner />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-surface-pink p-3.5">
        <div>
          <p className="text-xs font-medium text-gray-500">
            {t.dashboard.weekLabel}
          </p>
          <p className="text-2xl font-extrabold text-rosebrand-700">
            {displayWeek}
            <span className="ml-1 text-xs font-semibold text-gray-500">
              {metrics
                ? copy.weeksDays.replace(
                    '{days}',
                    String(displayRemainingWeekDays)
                  )
                : '/ 40'}
            </span>
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500">
            {metrics?.dueDateSource === 'clinician'
              ? copy.dueDateClinician
              : copy.dueDateLmp}
          </p>
          <p className="mt-1 text-sm font-bold text-gray-900">
            {formatFriendlyDate(displayDueDate)}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-gray-600">
            {copy.timelineProgress}
          </span>
          <span className="font-bold text-rosebrand-700">{progressPct}%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-rosebrand-100">
          <div
            className="h-full rounded-full bg-rosebrand-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-rosebrand-100/80 pt-3.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600">
          <Droplets className="h-4 w-4 text-rosebrand-600" aria-hidden="true" />
          {pregnancy.dailyWaterGlasses}/{pregnancy.targetWaterGlasses}{' '}
          {copy.glasses}
        </span>
        <Link
          to="/pregnancy"
          className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rosebrand-700"
        >
          <span>
            {pregnancyProfile ? t.dashboard.openModule : copy.setUpProfile}
          </span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
};

