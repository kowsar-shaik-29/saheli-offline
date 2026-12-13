import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BatteryCharging,
  ClipboardCheck,
  History,
  Moon,
  Plus,
  Smile,
  TrendingUp,
} from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';
import { useLanguage } from '../../hooks/useLanguage';
import { WeeklyCheckIn } from '../../types';
import { formatFriendlyDate } from '../../utils/dateUtils';

interface LatestCheckInCardProps {
  latestCheckIn: WeeklyCheckIn | null;
}

export const LatestCheckInCard: React.FC<LatestCheckInCardProps> = ({
  latestCheckIn,
}) => {
  const { t } = useLanguage();
  const copy = t.weeklyCheckIn;

  return (
    <SectionCard
      title={copy.latestCardTitle}
      subtitle={copy.latestCardSubtitle}
      icon={<ClipboardCheck className="h-5 w-5" />}
      action={
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/pregnancy/trends"
            className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-rosebrand-700 transition-colors hover:bg-rosebrand-50"
          >
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.symptomTrends.linkLabel}</span>
          </Link>
          <Link
            to="/pregnancy/check-ins"
            className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-3.5 py-1.5 text-xs font-semibold text-rosebrand-700 transition-colors hover:bg-rosebrand-100"
          >
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.viewHistoryCta}</span>
          </Link>
          <Link
            to="/pregnancy/check-in"
            className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rosebrand-700"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.logNewCta}</span>
          </Link>
        </div>
      }
    >
      {!latestCheckIn ? (
        <div className="rounded-2xl border border-dashed border-rosebrand-200 bg-surface-pink/60 p-5 text-center">
          <p className="text-sm font-bold text-gray-900">
            {copy.emptyHistoryTitle}
          </p>
          <p className="mt-1 text-xs text-gray-600">{copy.emptyHistoryBody}</p>
          <div className="mt-4">
            <Link
              to="/pregnancy/check-in"
              className="inline-flex items-center gap-2 rounded-full bg-rosebrand-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-rosebrand-700"
            >
              <span>{copy.logFirstCta}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl bg-surface-pink p-3.5">
              <p className="text-xs font-medium text-gray-500">
                {copy.lastCheckInDateLabel}
              </p>
              <p className="mt-1 text-sm font-bold text-gray-900">
                {formatFriendlyDate(latestCheckIn.checkInDate)}
              </p>
            </div>

            <div className="rounded-2xl bg-surface-pink p-3.5">
              <p className="text-xs font-medium text-gray-500">
                {copy.recordedWeekLabel}
              </p>
              <p className="mt-1 text-sm font-bold text-rosebrand-700">
                {copy.weekUnit} {latestCheckIn.pregnancyWeek}
              </p>
            </div>

            <div className="rounded-2xl bg-surface-muted p-3.5">
              <p className="flex items-center gap-1 text-xs font-medium text-gray-500">
                <Smile className="h-3.5 w-3.5 text-rosebrand-600" />
                {copy.moodLabel}
              </p>
              <p className="mt-1 text-sm font-bold text-gray-900">
                {copy.moods[latestCheckIn.mood]}
              </p>
            </div>

            <div className="rounded-2xl bg-surface-muted p-3.5">
              <p className="flex items-center gap-1 text-xs font-medium text-gray-500">
                <BatteryCharging className="h-3.5 w-3.5 text-rosebrand-600" />
                {copy.energyLabel}
              </p>
              <p className="mt-1 text-sm font-bold text-gray-900">
                {copy.energyLevels[latestCheckIn.energyLevel]}
              </p>
            </div>

            <div className="rounded-2xl bg-surface-muted p-3.5">
              <p className="flex items-center gap-1 text-xs font-medium text-gray-500">
                <Moon className="h-3.5 w-3.5 text-rosebrand-600" />
                {copy.sleepLabel}
              </p>
              <p className="mt-1 text-sm font-bold text-gray-900">
                {copy.sleepQualities[latestCheckIn.sleepQuality]}
              </p>
            </div>
          </div>

          <p className="text-[11px] text-gray-500">{copy.disclaimer}</p>
        </div>
      )}
    </SectionCard>
  );
};

