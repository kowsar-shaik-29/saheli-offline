import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarHeart, Sparkles } from 'lucide-react';
import { DemoDataBanner } from '../../components/DemoDataBanner';
import { useLanguage } from '../../hooks/useLanguage';
import { useSaheliData } from '../../hooks/useSaheliData';
import { formatFriendlyDate } from '../../utils/dateUtils';

export const MenstrualOverviewCard: React.FC = () => {
  const { state } = useSaheliData();
  const { t } = useLanguage();
  const { menstrual, profile } = state;
  const isHighlighted = profile.activeMode === 'menstrual';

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
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rosebrand-100 text-rosebrand-700">
            <CalendarHeart className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">
              {t.dashboard.menstrualCardTitle}
            </h2>
            <p className="text-xs text-gray-500">
              {menstrual.currentPhase} Phase • {menstrual.averageCycleLength}-day
              cycle
            </p>
          </div>
        </div>
        <DemoDataBanner />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-surface-muted p-3.5">
        <div>
          <p className="text-xs font-medium text-gray-500">
            {t.dashboard.cycleDayLabel}
          </p>
          <p className="text-2xl font-extrabold text-gray-900">
            Day {menstrual.cycleDay}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500">
            {t.dashboard.nextEstimated}
          </p>
          <p className="mt-1 text-sm font-bold text-rosebrand-700">
            {formatFriendlyDate(menstrual.estimatedNextStart)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <Sparkles className="h-3.5 w-3.5 text-rosebrand-600" aria-hidden="true" />
        {menstrual.recentSymptoms.map((symptom) => (
          <span
            key={symptom}
            className="rounded-full bg-rosebrand-50 px-2.5 py-0.5 text-[11px] font-medium text-rosebrand-700"
          >
            {symptom}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-3.5">
        <span className="text-xs font-medium text-gray-500">
          Flow: {menstrual.flowIntensity}
        </span>
        <Link
          to="/menstrual"
          className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-4 py-2 text-xs font-semibold text-rosebrand-700 transition-colors hover:bg-rosebrand-600 hover:text-white"
        >
          <span>{t.dashboard.openModule}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
};

