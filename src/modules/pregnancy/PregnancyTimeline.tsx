import React, { useState } from 'react';
import { CalendarDays, Check, Compass } from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';
import { useLanguage } from '../../hooks/useLanguage';
import { getTimelineWeekStatus } from './pregnancyCalculations';

interface PregnancyTimelineProps {
  completedWeeks: number;
  currentTimelineWeek: number;
  selectedWeek: number;
  onSelectWeek: (weekNumber: number) => void;
}

type TrimesterFilter = 'all' | 1 | 2 | 3;

const ALL_WEEKS = Array.from({ length: 40 }, (_, i) => i + 1);

export const PregnancyTimeline: React.FC<PregnancyTimelineProps> = ({
  completedWeeks,
  currentTimelineWeek,
  selectedWeek,
  onSelectWeek,
}) => {
  const [filter, setFilter] = useState<TrimesterFilter>('all');
  const { t } = useLanguage();

  const visibleWeeks = ALL_WEEKS.filter((w) => {
    if (filter === 1) return w < 14;
    if (filter === 2) return w >= 14 && w < 28;
    if (filter === 3) return w >= 28;
    return true;
  });

  return (
    <SectionCard
      title="Pregnancy Timeline (Weeks 1–40)"
      subtitle={`Currently at Week ${currentTimelineWeek} • Tap any week to view placeholder notes`}
      icon={<CalendarDays className="h-5 w-5" />}
      action={
        selectedWeek !== currentTimelineWeek ? (
          <button
            type="button"
            onClick={() => onSelectWeek(currentTimelineWeek)}
            className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand-50 px-3.5 py-1.5 text-xs font-semibold text-rosebrand-700 transition-colors hover:bg-rosebrand-100"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Current Week ({currentTimelineWeek})</span>
          </button>
        ) : undefined
      }
    >
      {/* Legend + Trimester Filter */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-rosebrand-100 ring-1 ring-rosebrand-300" />
            Completed
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-rosebrand-700">
            <span className="h-3 w-3 rounded-full bg-rosebrand-600" />
            Current Week
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border border-gray-300 bg-gray-50" />
            Upcoming
          </span>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={t.accessibility.timelineFilter}
        >
          {(
            [
              { key: 'all', label: 'All (1–40)' },
              { key: 1, label: 'T1 (1–13)' },
              { key: 2, label: 'T2 (14–27)' },
              { key: 3, label: 'T3 (28–40)' },
            ] as const
          ).map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={String(item.key)}
                type="button"
                onClick={() => setFilter(item.key)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${active
                    ? 'bg-rosebrand-600 text-white'
                    : 'border border-gray-200 bg-white text-gray-600 hover:border-rosebrand-200 hover:text-rosebrand-700'
                  }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive 1-40 Week Grid */}
      <div
        className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-10"
        role="listbox"
        aria-label={t.accessibility.pregnancyWeeks}
      >
        {visibleWeeks.map((weekNum) => {
          const status = getTimelineWeekStatus(weekNum, completedWeeks);
          const isSelected = weekNum === selectedWeek;

          let styleClasses =
            'border-gray-200 bg-gray-50 text-gray-700 hover:border-rosebrand-300 hover:bg-rosebrand-50/50';
          if (status === 'completed') {
            styleClasses =
              'border-rosebrand-200 bg-rosebrand-50 text-rosebrand-800 hover:bg-rosebrand-100';
          } else if (status === 'current') {
            styleClasses =
              'border-rosebrand-600 bg-rosebrand-600 text-white shadow-sm';
          }

          return (
            <button
              key={weekNum}
              type="button"
              role="option"
              aria-selected={isSelected}
              aria-label={`Week ${weekNum}, ${status}`}
              onClick={() => onSelectWeek(weekNum)}
              className={`relative flex flex-col items-center justify-center rounded-2xl border py-2.5 text-xs font-bold transition-all ${styleClasses} ${isSelected
                  ? 'ring-2 ring-rosebrand-700 ring-offset-2'
                  : ''
                }`}
            >
              <span>W{weekNum}</span>
              {status === 'completed' && (
                <Check
                  className="mt-0.5 h-3 w-3 text-rosebrand-600"
                  aria-hidden="true"
                />
              )}
              {status === 'current' && (
                <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wide text-rosebrand-100">
                  Now
                </span>
              )}
              {status === 'upcoming' && (
                <span className="mt-0.5 text-[9px] font-medium text-gray-400">
                  Soon
                </span>
              )}
            </button>
          );
        })}
      </div>
    </SectionCard>
  );
};

