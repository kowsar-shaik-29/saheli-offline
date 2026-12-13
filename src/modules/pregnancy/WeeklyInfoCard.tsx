import React from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  HeartHandshake,
  HelpCircle,
  Info,
  Sparkles,
} from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';
import { useLanguage } from '../../hooks/useLanguage';
import { getTimelineWeekStatus } from './pregnancyCalculations';
import { getWeeklyPregnancyInfo } from './weeklyPregnancyContent';

interface WeeklyInfoCardProps {
  selectedWeek: number;
  completedWeeks: number;
  onSelectWeek: (weekNumber: number) => void;
}

export const WeeklyInfoCard: React.FC<WeeklyInfoCardProps> = ({
  selectedWeek,
  completedWeeks,
  onSelectWeek,
}) => {
  const { t } = useLanguage();
  const info = getWeeklyPregnancyInfo(selectedWeek);
  const status = getTimelineWeekStatus(selectedWeek, completedWeeks);

  const statusLabel =
    status === 'current'
      ? 'Current Week'
      : status === 'completed'
        ? 'Completed Week'
        : 'Upcoming Week';

  return (
    <SectionCard
      title={info.title}
      subtitle={`Trimester ${info.trimester} • ${statusLabel}`}
      icon={<BookOpen className="h-5 w-5" />}
      action={
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-2.5 py-1 text-[11px] font-semibold text-rosebrand-700">
            <FlaskConical className="h-3 w-3" aria-hidden="true" />
            Placeholder Content
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={selectedWeek <= 1}
              onClick={() => onSelectWeek(selectedWeek - 1)}
              aria-label={t.accessibility.previousWeek}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 transition-colors hover:border-rosebrand-200 hover:text-rosebrand-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={selectedWeek >= 40}
              onClick={() => onSelectWeek(selectedWeek + 1)}
              aria-label={t.accessibility.nextWeek}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 transition-colors hover:border-rosebrand-200 hover:text-rosebrand-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-2xl bg-surface-pink p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-rosebrand-700">
            Educational Overview
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-gray-800">
            {info.educationalOverview}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
              <Sparkles
                className="h-4 w-4 text-rosebrand-600"
                aria-hidden="true"
              />
              <span>General Body Changes</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-gray-600">
              {info.generalBodyChanges}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
              <HeartHandshake
                className="h-4 w-4 text-rosebrand-600"
                aria-hidden="true"
              />
              <span>General Pregnancy Information</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-gray-600">
              {info.generalPregnancyInfo}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-rosebrand-100 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
            <HelpCircle
              className="h-4 w-4 text-rosebrand-600"
              aria-hidden="true"
            />
            <span>Questions to Discuss With a Healthcare Professional</span>
          </div>
          <ul className="mt-2.5 space-y-2 text-xs text-gray-700">
            {info.questionsForClinician.map((q, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rosebrand-600" />
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-start gap-2 rounded-2xl bg-surface-muted px-4 py-2.5 text-xs text-gray-600">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-rosebrand-600"
            aria-hidden="true"
          />
          <p>
            Fictional placeholder educational notes for general reference only.
            Not a medical diagnosis, prescription, or clinical confirmation.
          </p>
        </div>
      </div>
    </SectionCard>
  );
};

