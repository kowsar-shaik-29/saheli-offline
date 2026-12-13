export type DueDateSource = 'lmp' | 'clinician';
export type TimelineWeekStatus = 'completed' | 'current' | 'upcoming';

export interface PregnancyCalculationsResult {
  lmpDate: string;
  lmpEstimatedDueDate: string;
  activeDueDate: string;
  dueDateSource: DueDateSource;
  datingMethodLabel: string;
  completedWeeks: number;
  remainingDaysInWeek: number;
  totalElapsedDays: number;
  progressPercentage: number;
  currentTimelineWeek: number;
  trimester: 1 | 2 | 3;
  daysRemaining: number;
  daysPastDueDate: number;
  isPastDueDate: boolean;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;
export const GESTATION_TOTAL_DAYS = 280;

/**
 * Parses an ISO date string (YYYY-MM-DD) into a UTC midnight Date,
 * returning null if the format or calendar date is invalid (e.g. 2026-02-30).
 */
export function parseIsoDateOnly(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }

  return utc;
}

export function formatUtcDateToIso(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const parsed = parseIsoDateOnly(isoDate);
  if (!parsed) {
    throw new Error(`Invalid ISO date: ${isoDate}`);
  }
  const shifted = new Date(parsed.getTime() + days * MS_PER_DAY);
  return formatUtcDateToIso(shifted);
}

export function diffDaysBetweenIsoDates(
  startIso: string,
  endIso: string
): number {
  const start = parseIsoDateOnly(startIso);
  const end = parseIsoDateOnly(endIso);
  if (!start || !end) {
    throw new Error(`Invalid ISO date comparison: ${startIso} vs ${endIso}`);
  }
  return Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
}

/**
 * Estimates due date as LMP + 280 days.
 * Note: This is an informational estimate only, not a clinical confirmation.
 */
export function calculateEstimatedDueDateFromLmp(lmpIso: string): string {
  return addDaysToIsoDate(lmpIso, GESTATION_TOTAL_DAYS);
}

/**
 * Calculates gestational age as completed weeks and remaining days (0-6).
 */
export function calculateGestationalAge(
  lmpIso: string,
  referenceIso: string = getTodayIsoDate()
): { completedWeeks: number; remainingDays: number; totalDays: number } {
  const rawDays = diffDaysBetweenIsoDates(lmpIso, referenceIso);
  const totalDays = Math.max(0, rawDays);
  const completedWeeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;
  return { completedWeeks, remainingDays, totalDays };
}

/**
 * Determines trimester from completed gestational weeks:
 * - Trimester 1: before 14 completed weeks (< 14)
 * - Trimester 2: 14 weeks to before 28 weeks (14..27)
 * - Trimester 3: 28 weeks onwards (>= 28)
 */
export function calculateTrimester(completedWeeks: number): 1 | 2 | 3 {
  if (completedWeeks < 14) return 1;
  if (completedWeeks < 28) return 2;
  return 3;
}

/**
 * Calculates remaining days until an estimated due date (never negative),
 * and reports how many days have passed if past the estimated due date.
 */
export function calculateRemainingDaysUntilDueDate(
  dueDateIso: string,
  referenceIso: string = getTodayIsoDate()
): { daysRemaining: number; daysPastDueDate: number; isPastDueDate: boolean } {
  const diff = diffDaysBetweenIsoDates(referenceIso, dueDateIso);
  return {
    daysRemaining: Math.max(0, diff),
    daysPastDueDate: diff < 0 ? Math.abs(diff) : 0,
    isPastDueDate: diff < 0,
  };
}

/**
 * Maps completed gestational weeks to an active 1..40 timeline week number.
 */
export function getCurrentTimelineWeek(completedWeeks: number): number {
  if (completedWeeks <= 1) return 1;
  if (completedWeeks >= 40) return 40;
  return completedWeeks;
}

/**
 * Classifies each week (1..40) as completed, current, or upcoming.
 */
export function getTimelineWeekStatus(
  weekNumber: number,
  completedWeeks: number
): TimelineWeekStatus {
  const currentWeek = getCurrentTimelineWeek(completedWeeks);
  if (weekNumber < currentWeek) return 'completed';
  if (weekNumber === currentWeek) return 'current';
  return 'upcoming';
}

/**
 * Computes timeline progress percentage (0..100) across 280 gestational days.
 */
export function calculateProgressPercentage(totalElapsedDays: number): number {
  if (totalElapsedDays <= 0) return 0;
  return Math.min(
    100,
    Math.round((totalElapsedDays / GESTATION_TOTAL_DAYS) * 100)
  );
}

/**
 * Computes full pregnancy estimate summary using one consistent dating method:
 * - When a valid clinician-provided due date is supplied, active due date, gestational age,
 *   trimester, progress percentage, and countdown all derive from (clinicianDueDate - 280 days).
 * - Otherwise, all metrics derive from LMP (+ 280 days).
 * Raw LMP-based due date is always returned separately as `lmpEstimatedDueDate`.
 */
export function calculatePregnancyMetrics(
  lmpIso: string,
  clinicianDueDateIso?: string,
  referenceIso: string = getTodayIsoDate()
): PregnancyCalculationsResult {
  const lmpEstimatedDueDate = calculateEstimatedDueDateFromLmp(lmpIso);
  const trimmedClinician = clinicianDueDateIso?.trim();
  const hasValidClinicianDate = Boolean(
    trimmedClinician && parseIsoDateOnly(trimmedClinician)
  );
  const dueDateSource: DueDateSource = hasValidClinicianDate
    ? 'clinician'
    : 'lmp';
  const activeDueDate = hasValidClinicianDate
    ? (trimmedClinician as string)
    : lmpEstimatedDueDate;
  const datingMethodLabel =
    dueDateSource === 'clinician'
      ? 'Clinician-provided due date'
      : 'LMP estimate (+280 days)';

  // Use a single consistent gestation anchor matching the active due date source
  const gestationStartIso =
    dueDateSource === 'clinician'
      ? addDaysToIsoDate(activeDueDate, -GESTATION_TOTAL_DAYS)
      : lmpIso;

  const { completedWeeks, remainingDays, totalDays } = calculateGestationalAge(
    gestationStartIso,
    referenceIso
  );
  const trimester = calculateTrimester(completedWeeks);
  const { daysRemaining, daysPastDueDate, isPastDueDate } =
    calculateRemainingDaysUntilDueDate(activeDueDate, referenceIso);

  return {
    lmpDate: lmpIso,
    lmpEstimatedDueDate,
    activeDueDate,
    dueDateSource,
    datingMethodLabel,
    completedWeeks,
    remainingDaysInWeek: remainingDays,
    totalElapsedDays: totalDays,
    progressPercentage: calculateProgressPercentage(totalDays),
    currentTimelineWeek: getCurrentTimelineWeek(completedWeeks),
    trimester,
    daysRemaining,
    daysPastDueDate,
    isPastDueDate,
  };
}

