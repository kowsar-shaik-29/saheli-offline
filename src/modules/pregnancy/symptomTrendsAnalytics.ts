import {
  CheckInEnergyLevel,
  CheckInMood,
  CheckInSleepQuality,
  CheckInSymptom,
  WeeklyCheckIn,
} from '../../types';
import {
  diffDaysBetweenIsoDates,
  getTodayIsoDate,
  parseIsoDateOnly,
} from './pregnancyCalculations';
import {
  CHECK_IN_ENERGY_LEVELS,
  CHECK_IN_MOODS,
  CHECK_IN_SLEEP_QUALITIES,
  CHECK_IN_SYMPTOMS,
} from './weeklyCheckInValidation';

export type TrendFilterRange = 'all' | '4w' | '8w' | '12w';

export interface SymptomFrequencyItem {
  symptom: Exclude<CheckInSymptom, 'none'>;
  count: number;
  percentage: number;
}

export interface DistributionItem<T extends string> {
  key: T;
  count: number;
  percentage: number;
}

export interface ChronologicalTrendPoint {
  id: string;
  checkInDate: string;
  pregnancyWeek: number;
  mood: CheckInMood;
  energyLevel: CheckInEnergyLevel;
  sleepQuality: CheckInSleepQuality;
  symptoms: Exclude<CheckInSymptom, 'none'>[];
}

export interface SymptomTrendsSummary {
  totalCheckIns: number;
  noneOnlyCheckIns: number;
  symptomFrequencies: SymptomFrequencyItem[];
  topSymptoms: SymptomFrequencyItem[];
  moodDistribution: DistributionItem<CheckInMood>[];
  energyDistribution: DistributionItem<CheckInEnergyLevel>[];
  sleepDistribution: DistributionItem<CheckInSleepQuality>[];
  chronologicalSeries: ChronologicalTrendPoint[];
  hasSufficientTrendData: boolean;
}

const FILTER_WINDOW_DAYS: Record<Exclude<TrendFilterRange, 'all'>, number> = {
  '4w': 28,
  '8w': 56,
  '12w': 84,
};

/**
 * Filters check-ins by actual checkInDate relative to referenceDateIso without mutating records.
 */
export function filterCheckInsByDateRange(
  checkIns: WeeklyCheckIn[],
  range: TrendFilterRange,
  referenceDateIso: string = getTodayIsoDate()
): WeeklyCheckIn[] {
  if (range === 'all') {
    return [...checkIns];
  }

  const maxDays = FILTER_WINDOW_DAYS[range];
  return checkIns.filter((entry) => {
    if (!parseIsoDateOnly(entry.checkInDate)) return false;
    const daysAgo = diffDaysBetweenIsoDates(entry.checkInDate, referenceDateIso);
    return daysAgo >= 0 && daysAgo <= maxDays;
  });
}

/**
 * Counts each recorded symptom across check-ins, strictly excluding 'none'.
 */
export function calculateSymptomFrequencies(
  checkIns: WeeklyCheckIn[]
): SymptomFrequencyItem[] {
  const total = checkIns.length;
  if (total === 0) return [];

  const nonNoneSymptoms = CHECK_IN_SYMPTOMS.filter(
    (s): s is Exclude<CheckInSymptom, 'none'> => s !== 'none'
  );
  const counts = new Map<Exclude<CheckInSymptom, 'none'>, number>();
  for (const sym of nonNoneSymptoms) {
    counts.set(sym, 0);
  }

  for (const entry of checkIns) {
    const uniqueInEntry = new Set(entry.symptoms);
    for (const sym of uniqueInEntry) {
      if (sym === 'none') continue;
      counts.set(sym, (counts.get(sym) ?? 0) + 1);
    }
  }

  return nonNoneSymptoms
    .map((symptom) => {
      const count = counts.get(symptom) ?? 0;
      return {
        symptom,
        count,
        percentage: Math.round((count / total) * 100),
      };
    })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);
}

function buildDistribution<T extends string>(
  keys: readonly T[],
  values: T[]
): DistributionItem<T>[] {
  const total = values.length;
  const counts = new Map<T, number>();
  for (const k of keys) counts.set(k, 0);
  for (const v of values) {
    counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return keys.map((key) => {
    const count = counts.get(key) ?? 0;
    return {
      key,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    };
  });
}

export function calculateMoodDistribution(
  checkIns: WeeklyCheckIn[]
): DistributionItem<CheckInMood>[] {
  return buildDistribution(
    CHECK_IN_MOODS,
    checkIns.map((c) => c.mood)
  );
}

export function calculateEnergyDistribution(
  checkIns: WeeklyCheckIn[]
): DistributionItem<CheckInEnergyLevel>[] {
  return buildDistribution(
    CHECK_IN_ENERGY_LEVELS,
    checkIns.map((c) => c.energyLevel)
  );
}

export function calculateSleepDistribution(
  checkIns: WeeklyCheckIn[]
): DistributionItem<CheckInSleepQuality>[] {
  return buildDistribution(
    CHECK_IN_SLEEP_QUALITIES,
    checkIns.map((c) => c.sleepQuality)
  );
}

export function buildChronologicalTrendSeries(
  checkIns: WeeklyCheckIn[]
): ChronologicalTrendPoint[] {
  return [...checkIns]
    .sort((a, b) => {
      const byDate = a.checkInDate.localeCompare(b.checkInDate);
      if (byDate !== 0) return byDate;
      return a.createdAt.localeCompare(b.createdAt);
    })
    .map((entry) => ({
      id: entry.id,
      checkInDate: entry.checkInDate,
      pregnancyWeek: entry.pregnancyWeek,
      mood: entry.mood,
      energyLevel: entry.energyLevel,
      sleepQuality: entry.sleepQuality,
      symptoms: entry.symptoms.filter(
        (s): s is Exclude<CheckInSymptom, 'none'> => s !== 'none'
      ),
    }));
}

export function computeSymptomTrendsSummary(
  checkIns: WeeklyCheckIn[]
): SymptomTrendsSummary {
  const symptomFrequencies = calculateSymptomFrequencies(checkIns);
  const maxCount = symptomFrequencies[0]?.count ?? 0;
  const topSymptoms =
    maxCount > 0
      ? symptomFrequencies.filter((item) => item.count === maxCount)
      : [];

  const noneOnlyCheckIns = checkIns.filter(
    (c) => c.symptoms.length === 1 && c.symptoms[0] === 'none'
  ).length;

  return {
    totalCheckIns: checkIns.length,
    noneOnlyCheckIns,
    symptomFrequencies,
    topSymptoms,
    moodDistribution: calculateMoodDistribution(checkIns),
    energyDistribution: calculateEnergyDistribution(checkIns),
    sleepDistribution: calculateSleepDistribution(checkIns),
    chronologicalSeries: buildChronologicalTrendSeries(checkIns),
    hasSufficientTrendData: checkIns.length >= 2,
  };
}

