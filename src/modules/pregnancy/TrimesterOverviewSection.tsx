import React from 'react';
import { CalendarCheck, Sparkles } from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';
import { useLanguage } from '../../hooks/useLanguage';

interface TrimesterOverviewSectionProps {
  currentTrimester: 1 | 2 | 3;
  datingMethodLabel: string;
  milestoneNote: string;
}

const TRIMESTER_KEYS = ['first', 'second', 'third'] as const;

export const TrimesterOverviewSection: React.FC<
  TrimesterOverviewSectionProps
> = ({ currentTrimester, datingMethodLabel, milestoneNote }) => {
  const { t } = useLanguage();
  const copy = t.trimesterOverview;

  return (
    <SectionCard
      title={copy.title}
      subtitle={copy.subtitle.replace('{method}', datingMethodLabel)}
      icon={<Sparkles className="h-5 w-5" />}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {TRIMESTER_KEYS.map((key, index) => {
          const item = copy.cards[key];
          const trimester = (index + 1) as 1 | 2 | 3;
          const isActive = trimester === currentTrimester;
          return (
            <div
              key={key}
              aria-current={isActive ? 'step' : undefined}
              className={`rounded-2xl border p-4 transition-all ${
                isActive
                  ? 'border-rosebrand-500 bg-rosebrand-50/80 shadow-sm ring-1 ring-rosebrand-200'
                  : 'border-gray-200 bg-gray-50/60'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-gray-900">
                  {item.title}
                </span>
                <div className="flex items-center gap-1.5">
                  {isActive && (
                    <span className="rounded-full bg-rosebrand-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                      {copy.currentBadge}
                    </span>
                  )}
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-rosebrand-700">
                    {item.weeks}
                  </span>
                </div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-gray-600">
                {item.summary}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-2xl bg-surface-muted px-4 py-3 text-xs text-gray-600">
        <CalendarCheck
          className="h-4 w-4 shrink-0 text-rosebrand-600"
          aria-hidden="true"
        />
        <span>
          {copy.milestoneNote}: <strong>{milestoneNote}</strong>
        </span>
      </div>
    </SectionCard>
  );
};

