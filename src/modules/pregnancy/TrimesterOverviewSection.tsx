import React from 'react';
import { CalendarCheck, Sparkles } from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';

interface TrimesterOverviewSectionProps {
  currentTrimester: 1 | 2 | 3;
  datingMethodLabel: string;
  milestoneNote: string;
}

const TRIMESTER_CARDS: Array<{
  trimester: 1 | 2 | 3;
  title: string;
  weeks: string;
  summary: string;
}> = [
  {
    trimester: 1,
    title: 'First Trimester',
    weeks: 'Weeks 1–13',
    summary:
      'Before 14 completed weeks. Focuses on establishing LMP-based estimates, routine antenatal registration, and daily rest.',
  },
  {
    trimester: 2,
    title: 'Second Trimester',
    weeks: 'Weeks 14–27',
    summary:
      'From 14 weeks up to before 28 weeks. Focuses on steady hydration habits, posture comfort, and scheduled clinic visits.',
  },
  {
    trimester: 3,
    title: 'Third Trimester',
    weeks: 'Weeks 28–40',
    summary:
      '28 completed weeks onwards. Focuses on regular check-in planning, emergency contact readiness, and comfort breaks.',
  },
];

export const TrimesterOverviewSection: React.FC<
  TrimesterOverviewSectionProps
> = ({ currentTrimester, datingMethodLabel, milestoneNote }) => {
  return (
    <SectionCard
      title="Trimester Overview"
      subtitle={`Current trimester highlighted using: ${datingMethodLabel}`}
      icon={<Sparkles className="h-5 w-5" />}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {TRIMESTER_CARDS.map((item) => {
          const isActive = item.trimester === currentTrimester;
          return (
            <div
              key={item.trimester}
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
                      Current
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
          Current Milestone Note: <strong>{milestoneNote}</strong>
        </span>
      </div>
    </SectionCard>
  );
};

