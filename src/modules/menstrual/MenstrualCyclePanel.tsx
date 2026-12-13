import React from 'react';
import { CalendarHeart, Droplet, Activity } from 'lucide-react';
import { DemoDataBanner } from '../../components/DemoDataBanner';
import { SectionCard } from '../../components/SectionCard';
import { useSaheliData } from '../../hooks/useSaheliData';
import { MenstrualSummary } from '../../types';
import { formatFriendlyDate } from '../../utils/dateUtils';

const FLOW_OPTIONS: MenstrualSummary['flowIntensity'][] = [
  'None',
  'Light',
  'Moderate',
  'Heavy',
];

const SYMPTOM_TAGS = [
  'Mild fatigue',
  'Hydration focus',
  'Lower back ache',
  'Balanced energy',
  'Rest needed',
  'Light cramps',
];

const CYCLE_PHASES: MenstrualSummary['currentPhase'][] = [
  'Menstrual',
  'Follicular',
  'Ovulatory',
  'Luteal',
];

export const MenstrualCyclePanel: React.FC = () => {
  const { state, updateMenstrual, t } = useSaheliData();
  const { menstrual } = state;
  const wellnessTagLabels: Record<string, string> = {
    'Mild fatigue': t.menstrualTracker.wellnessTags.mildFatigue,
    'Hydration focus': t.menstrualTracker.wellnessTags.hydrationFocus,
    'Lower back ache': t.menstrualTracker.wellnessTags.lowerBackAche,
    'Balanced energy': t.menstrualTracker.wellnessTags.balancedEnergy,
    'Rest needed': t.menstrualTracker.wellnessTags.restNeeded,
    'Light cramps': t.menstrualTracker.wellnessTags.lightCramps,
  };

  const cyclePct = Math.min(
    100,
    Math.round((menstrual.cycleDay / menstrual.averageCycleLength) * 100)
  );

  const toggleSymptom = (tag: string) => {
    const exists = menstrual.recentSymptoms.includes(tag);
    const updated = exists
      ? menstrual.recentSymptoms.filter((item) => item !== tag)
      : [...menstrual.recentSymptoms, tag];
    updateMenstrual({ recentSymptoms: updated });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-rosebrand-200 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rosebrand-50 text-rosebrand-600">
              <CalendarHeart className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-rosebrand-600">
                {t.menstrualTracker.trackerTitle}
              </p>
              <h1 className="text-2xl font-extrabold text-gray-900">
                {t.menstrualTracker.cycleDay} {menstrual.cycleDay} •{' '}
                {t.menstrualTracker.phases[menstrual.currentPhase].label}{' '}
                {t.menstrualTracker.phase}
              </h1>
            </div>
          </div>
          <DemoDataBanner />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-surface-pink px-4 py-3">
            <p className="text-xs text-gray-500">
              {t.menstrualTracker.lastCycleStart}
            </p>
            <p className="mt-0.5 text-base font-bold text-gray-900">
              {formatFriendlyDate(menstrual.lastPeriodStart)}
            </p>
          </div>
          <div className="rounded-2xl bg-surface-pink px-4 py-3">
            <p className="text-xs text-gray-500">
              {t.menstrualTracker.estimatedNextStart}
            </p>
            <p className="mt-0.5 text-base font-bold text-rosebrand-700">
              {formatFriendlyDate(menstrual.estimatedNextStart)}
            </p>
          </div>
          <div className="rounded-2xl bg-surface-pink px-4 py-3">
            <p className="text-xs text-gray-500">
              {t.menstrualTracker.averageCycleLength}
            </p>
            <p className="mt-0.5 text-base font-bold text-gray-900">
              {menstrual.averageCycleLength} {t.menstrualTracker.days} (
              {t.menstrualTracker.period} {menstrual.averagePeriodLength})
            </p>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
            <span className="text-gray-600">
              {t.menstrualTracker.calendarProgress}
            </span>
            <span className="text-rosebrand-700">
              {t.menstrualTracker.dayOf
                .replace('{day}', String(menstrual.cycleDay))
                .replace('{total}', String(menstrual.averageCycleLength))}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-rosebrand-100">
            <div
              className="h-full rounded-full bg-rosebrand-600 transition-all duration-300"
              style={{ width: `${cyclePct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <SectionCard
          title={t.menstrualTracker.flowTitle}
          subtitle={t.menstrualTracker.flowSubtitle}
          icon={<Droplet className="h-5 w-5" />}
        >
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {FLOW_OPTIONS.map((level) => {
              const active = menstrual.flowIntensity === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => updateMenstrual({ flowIntensity: level })}
                  className={`rounded-2xl border px-3 py-2.5 text-xs font-semibold transition-all ${active
                      ? 'border-rosebrand-600 bg-rosebrand-600 text-white shadow-sm'
                      : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-rosebrand-200 hover:bg-rosebrand-50'
                    }`}
                >
                  {t.menstrualTracker.flow[level]}
                </button>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard
          title={t.menstrualTracker.wellnessTitle}
          subtitle={t.menstrualTracker.wellnessSubtitle}
          icon={<Activity className="h-5 w-5" />}
        >
          <div className="flex flex-wrap gap-2">
            {SYMPTOM_TAGS.map((tag) => {
              const selected = menstrual.recentSymptoms.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleSymptom(tag)}
                  aria-pressed={selected}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${selected
                      ? 'border-rosebrand-600 bg-rosebrand-50 text-rosebrand-700'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-rosebrand-200'
                    }`}
                >
                  {wellnessTagLabels[tag]}
                </button>
              );
            })}
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title={t.menstrualTracker.phaseReferenceTitle}
        subtitle={t.menstrualTracker.phaseReferenceSubtitle}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CYCLE_PHASES.map((phaseName) => {
            const phase = t.menstrualTracker.phases[phaseName];
            const active = phaseName === menstrual.currentPhase;
            return (
              <div
                key={phaseName}
                className={`rounded-2xl border p-4 ${active
                    ? 'border-rosebrand-400 bg-rosebrand-50/70'
                    : 'border-gray-200 bg-gray-50/60'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-900">
                    {phase.label}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-rosebrand-700">
                    {phase.range}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-gray-600">
                  {phase.description}
                </p>
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
};

