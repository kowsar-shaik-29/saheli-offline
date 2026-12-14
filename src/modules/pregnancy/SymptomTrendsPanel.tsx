import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  BatteryCharging,
  CalendarRange,
  History,
  Info,
  Moon,
  Plus,
  ShieldAlert,
  Smile,
  TrendingUp,
} from 'lucide-react';
import { DemoDataBanner } from '../../components/DemoDataBanner';
import { SectionCard } from '../../components/SectionCard';
import { useCurrentDateIso } from '../../hooks/useCurrentDateIso';
import { useLanguage } from '../../hooks/useLanguage';
import { useSaheliData } from '../../hooks/useSaheliData';
import { CheckInEnergyLevel } from '../../types';
import { formatFriendlyDate } from '../../utils/dateUtils';
import { NoPregnancyProfileCard } from './NoPregnancyProfileCard';
import {
  computeSymptomTrendsSummary,
  filterCheckInsByDateRange,
  TrendFilterRange,
} from './symptomTrendsAnalytics';

const ENERGY_NUMERIC_SCORE: Record<CheckInEnergyLevel, number> = {
  very_low: 1,
  low: 2,
  moderate: 3,
  high: 4,
};

export const SymptomTrendsPanel: React.FC = () => {
  const { state, weeklyCheckIns, loading } = useSaheliData();
  const todayIso = useCurrentDateIso();
  const { t } = useLanguage();
  const trendsCopy = t.symptomTrends;
  const checkInCopy = t.weeklyCheckIn;

  const [filterRange, setFilterRange] = useState<TrendFilterRange>('all');

  const profileCheckIns = useMemo(() => {
    if (!state.pregnancyProfile) return [];
    return weeklyCheckIns.filter(
      (entry) => entry.pregnancyProfileId === state.pregnancyProfile?.id
    );
  }, [weeklyCheckIns, state.pregnancyProfile]);

  const filteredCheckIns = useMemo(
    () => filterCheckInsByDateRange(profileCheckIns, filterRange, todayIso),
    [profileCheckIns, filterRange, todayIso]
  );

  const summary = useMemo(
    () => computeSymptomTrendsSummary(filteredCheckIns),
    [filteredCheckIns]
  );

  if (loading) {
    return (
      <div className="rounded-3xl border border-rosebrand-100 bg-white p-8 text-center text-sm text-gray-500 shadow-card">
        {t.status.loading}
      </div>
    );
  }

  if (!state.pregnancyProfile) {
    return <NoPregnancyProfileCard />;
  }

  const filterButtons: Array<{ key: TrendFilterRange; label: string }> = [
    { key: 'all', label: trendsCopy.filters.all },
    { key: '4w', label: trendsCopy.filters.w4 },
    { key: '8w', label: trendsCopy.filters.w8 },
    { key: '12w', label: trendsCopy.filters.w12 },
  ];

  // Build SVG polyline points for energy changes across >= 2 chronological points
  const energyChartPoints = (() => {
    const series = summary.chronologicalSeries;
    if (series.length < 2) return '';
    const padX = 24;
    const width = 360 - padX * 2;
    return series
      .map((pt, idx) => {
        const x = padX + (idx / (series.length - 1)) * width;
        const score = ENERGY_NUMERIC_SCORE[pt.energyLevel]; // 1..4
        const y = 96 - ((score - 1) / 3) * 72; // 24..96
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  })();

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-rosebrand-600 to-rosebrand-700 p-6 text-white shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
              <TrendingUp className="h-6 w-6 text-white" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-rosebrand-100">
                {state.pregnancyProfile.fullName}
              </p>
              <h1 className="text-2xl font-extrabold">
                {trendsCopy.pageTitle}
              </h1>
            </div>
          </div>
          <DemoDataBanner />
        </div>

        <p className="mt-3 max-w-2xl text-sm text-rosebrand-50">
          {trendsCopy.pageSubtitle}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <Link
            to="/pregnancy"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-rosebrand-700 shadow-sm transition-colors hover:bg-rosebrand-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{checkInCopy.backToPregnancyCta}</span>
          </Link>
          <Link
            to="/pregnancy/check-ins"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{checkInCopy.viewHistoryCta}</span>
          </Link>
          <Link
            to="/pregnancy/check-in"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{checkInCopy.logNewCta}</span>
          </Link>
        </div>
      </div>

      {/* Prominent Safety Notice */}
      <aside
        aria-label={trendsCopy.safetyTitle}
        className="flex items-start gap-3 rounded-2xl border border-rosebrand-200 bg-surface-pink px-4 py-3.5 text-xs text-gray-700"
      >
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-rosebrand-600"
          aria-hidden="true"
        />
        <div>
          <p className="font-bold text-gray-900">{trendsCopy.safetyTitle}</p>
          <p className="mt-0.5 leading-relaxed">{trendsCopy.safetyBody}</p>
        </div>
      </aside>

      {/* Date Range Filter Bar */}
      <SectionCard
        title={trendsCopy.includedCountLabel}
        subtitle={`${summary.totalCheckIns} ${trendsCopy.checkInsUnit}`}
        icon={<CalendarRange className="h-5 w-5" />}
      >
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={t.accessibility.dateRangeFilter}
        >
          {filterButtons.map((btn) => {
            const active = filterRange === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilterRange(btn.key)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${active
                    ? 'bg-rosebrand-600 text-white shadow-sm'
                    : 'border border-gray-200 bg-white text-gray-700 hover:border-rosebrand-200 hover:bg-rosebrand-50'
                  }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </SectionCard>

      {/* Empty States */}
      {profileCheckIns.length === 0 ? (
        <SectionCard>
          <div className="py-6 text-center">
            <p className="text-base font-bold text-gray-900">
              {trendsCopy.emptyTitle}
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs text-gray-600">
              {trendsCopy.emptyBody}
            </p>
            <p className="mx-auto mt-2 max-w-md text-xs font-medium text-rosebrand-700">
              {trendsCopy.emptyHowTo}
            </p>
            <div className="mt-4">
              <Link
                to="/pregnancy/check-in"
                className="inline-flex items-center gap-2 rounded-full bg-rosebrand-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-rosebrand-700"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{checkInCopy.logFirstCta}</span>
              </Link>
            </div>
          </div>
        </SectionCard>
      ) : summary.totalCheckIns === 0 ? (
        <SectionCard>
          <div className="py-6 text-center">
            <p className="text-base font-bold text-gray-900">
              {trendsCopy.filteredEmptyTitle}
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs text-gray-600">
              {trendsCopy.filteredEmptyBody}
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setFilterRange('all')}
                className="inline-flex items-center gap-2 rounded-full bg-rosebrand-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-rosebrand-700"
              >
                <span>{trendsCopy.showAllCta}</span>
              </button>
            </div>
          </div>
        </SectionCard>
      ) : (
        <>
          {/* Insufficient Records Banner when only 1 record exists */}
          {!summary.hasSufficientTrendData && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950"
            >
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold">{trendsCopy.insufficientTitle}</p>
                <p className="mt-0.5">{trendsCopy.insufficientBody}</p>
              </div>
            </div>
          )}

          {/* Feature 1: Symptom Frequency */}
          <SectionCard
            title={trendsCopy.symptomFreqTitle}
            subtitle={`${trendsCopy.symptomFreqSubtitle} • ${trendsCopy.includedCountLabel}: ${summary.totalCheckIns}`}
            icon={<BarChart3 className="h-5 w-5" />}
          >
            {summary.symptomFrequencies.length === 0 ? (
              <p className="rounded-2xl bg-surface-muted px-4 py-3 text-xs text-gray-600">
                {trendsCopy.noSymptomsRecorded}
              </p>
            ) : (
              <div className="space-y-4">
                {summary.topSymptoms.length > 0 && (
                  <div className="rounded-2xl bg-surface-pink p-3.5">
                    <p className="text-xs font-bold text-rosebrand-800">
                      {trendsCopy.mostFrequentLabel}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {summary.topSymptoms.map((item) => (
                        <span
                          key={item.symptom}
                          className="rounded-full bg-rosebrand-600 px-3 py-1 text-xs font-semibold text-white"
                        >
                          {checkInCopy.symptoms[item.symptom]} ({item.count} •{' '}
                          {item.percentage}%)
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {summary.symptomFrequencies.map((item) => (
                    <div key={item.symptom} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-800">
                          {checkInCopy.symptoms[item.symptom]}
                        </span>
                        <span className="font-bold text-rosebrand-700">
                          {item.count}/{summary.totalCheckIns} ({item.percentage}
                          %)
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-rosebrand-100">
                        <div
                          className="h-full rounded-full bg-rosebrand-600 transition-all duration-300"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </SectionCard>

          {/* Feature 2: Mood Trends & Feature 3: Energy Trends */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SectionCard
              title={trendsCopy.moodTrendsTitle}
              subtitle={`${trendsCopy.moodTrendsSubtitle} (${summary.totalCheckIns} ${trendsCopy.checkInsUnit})`}
              icon={<Smile className="h-5 w-5" />}
            >
              <div className="space-y-2.5">
                {summary.moodDistribution.map((item) => (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-800">
                        {checkInCopy.moods[item.key]}
                      </span>
                      <span className="font-bold text-gray-700">
                        {item.count} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-rosebrand-500 transition-all duration-300"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-gray-100 pt-4">
                <p className="mb-2 text-xs font-bold text-gray-700">
                  {trendsCopy.moodTimelineLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {summary.chronologicalSeries.map((pt) => (
                    <div
                      key={pt.id}
                      className="rounded-2xl border border-rosebrand-100 bg-surface-pink/70 px-3 py-2 text-xs"
                    >
                      <p className="font-semibold text-gray-900">
                        {checkInCopy.moods[pt.mood]}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {formatFriendlyDate(pt.checkInDate)} •{' '}
                        {checkInCopy.weekUnit} {pt.pregnancyWeek}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title={trendsCopy.energyTrendsTitle}
              subtitle={`${trendsCopy.energyTrendsSubtitle} (${summary.totalCheckIns} ${trendsCopy.checkInsUnit})`}
              icon={<BatteryCharging className="h-5 w-5" />}
            >
              <div className="space-y-2.5">
                {summary.energyDistribution.map((item) => (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-800">
                        {checkInCopy.energyLevels[item.key]}
                      </span>
                      <span className="font-bold text-gray-700">
                        {item.count} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-rosebrand-600 transition-all duration-300"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-gray-100 pt-4">
                <p className="mb-2 text-xs font-bold text-gray-700">
                  {trendsCopy.energyTimelineLabel}
                </p>

                {summary.chronologicalSeries.length >= 2 && (
                  <div className="mb-3 rounded-2xl bg-surface-muted p-3">
                    <svg
                      viewBox="0 0 360 116"
                      className="h-28 w-full"
                      role="img"
                      aria-label={trendsCopy.energyTimelineLabel}
                    >
                      {[24, 48, 72, 96].map((y) => (
                        <line
                          key={y}
                          x1="20"
                          y1={y}
                          x2="340"
                          y2={y}
                          stroke="#E5E7EB"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                      ))}
                      <polyline
                        fill="none"
                        stroke="#D63378"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={energyChartPoints}
                      />
                      {summary.chronologicalSeries.map((pt, idx) => {
                        const padX = 24;
                        const width = 360 - padX * 2;
                        const x =
                          padX +
                          (idx / (summary.chronologicalSeries.length - 1)) *
                          width;
                        const score = ENERGY_NUMERIC_SCORE[pt.energyLevel];
                        const y = 96 - ((score - 1) / 3) * 72;
                        return (
                          <circle
                            key={pt.id}
                            cx={x}
                            cy={y}
                            r="5"
                            fill="#FFFFFF"
                            stroke="#D63378"
                            strokeWidth="3"
                          />
                        );
                      })}
                    </svg>
                  </div>
                )}

                <ul className="space-y-1.5 text-xs">
                  {summary.chronologicalSeries.map((pt) => (
                    <li
                      key={pt.id}
                      className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2"
                    >
                      <span className="text-gray-600">
                        {formatFriendlyDate(pt.checkInDate)} (
                        {checkInCopy.weekUnit} {pt.pregnancyWeek})
                      </span>
                      <span className="font-bold text-gray-900">
                        {checkInCopy.energyLevels[pt.energyLevel]}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </SectionCard>
          </div>

          {/* Feature 4: Sleep History */}
          <SectionCard
            title={trendsCopy.sleepHistoryTitle}
            subtitle={`${trendsCopy.sleepHistorySubtitle} (${summary.totalCheckIns} ${trendsCopy.checkInsUnit})`}
            icon={<Moon className="h-5 w-5" />}
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2.5">
                {summary.sleepDistribution.map((item) => (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-800">
                        {checkInCopy.sleepQualities[item.key]}
                      </span>
                      <span className="font-bold text-gray-700">
                        {item.count} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-rosebrand-600 transition-all duration-300"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-gray-700">
                  <Activity className="h-3.5 w-3.5 text-rosebrand-600" />
                  <span>{trendsCopy.sleepTimelineLabel}</span>
                </p>
                <ul className="space-y-2 text-xs">
                  {summary.chronologicalSeries.map((pt) => (
                    <li
                      key={pt.id}
                      className="flex items-center justify-between rounded-2xl border border-gray-100 bg-surface-muted px-3.5 py-2.5"
                    >
                      <span className="font-medium text-gray-700">
                        {formatFriendlyDate(pt.checkInDate)} •{' '}
                        {checkInCopy.weekUnit} {pt.pregnancyWeek}
                      </span>
                      <span className="rounded-full bg-white px-3 py-0.5 font-bold text-rosebrand-700 shadow-sm">
                        {checkInCopy.sleepQualities[pt.sleepQuality]}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </SectionCard>
        </>
      )}
    </div>
  );
};

