import { calculateTrimester } from './pregnancyCalculations';

export interface WeeklyPregnancyInfo {
  weekNumber: number;
  trimester: 1 | 2 | 3;
  isPlaceholderContent: true;
  title: string;
  educationalOverview: string;
  generalBodyChanges: string;
  generalPregnancyInfo: string;
  questionsForClinician: string[];
}

interface StageTemplate {
  startWeek: number;
  endWeek: number;
  stageLabel: string;
  overviewBase: string;
  bodyChangesBase: string;
  pregnancyInfoBase: string;
  questions: string[];
}

const STAGE_TEMPLATES: StageTemplate[] = [
  {
    startWeek: 1,
    endWeek: 6,
    stageLabel: 'Early Cycle & Initial Planning',
    overviewBase:
      'Placeholder educational note: Early weeks are commonly counted from the first day of the last menstrual period (LMP) to establish an estimated timeline.',
    bodyChangesBase:
      'Placeholder note: Some people notice mild fatigue, breast tenderness, or subtle shifts in daily energy and appetite during early weeks.',
    pregnancyInfoBase:
      'General wellness focus: Keep a simple notebook of your LMP date, hydration habits, and questions for your first routine clinic visit.',
    questions: [
      'When should I schedule my first routine antenatal check-in?',
      'Which daily wellness habits or rest routines are best for me right now?',
      'How can I confirm my estimated timeline during an upcoming clinic visit?',
    ],
  },
  {
    startWeek: 7,
    endWeek: 13,
    stageLabel: 'First Trimester Routine Care',
    overviewBase:
      'Placeholder educational note: During the later half of the first trimester, families often organize routine antenatal appointments and personal comfort notes.',
    bodyChangesBase:
      'Placeholder note: Everyday experiences may include morning or evening nausea, changing food preferences, or needing extra daytime rest.',
    pregnancyInfoBase:
      'General wellness focus: Small, regular sips of water and calm rest breaks can be logged locally to spot personal patterns.',
    questions: [
      'What routine screening or wellness check-ins are planned in the first trimester?',
      'What gentle daily hydration and meal pacing tips suit my routine?',
      'Which warning signs should prompt an earlier call to the clinic?',
    ],
  },
  {
    startWeek: 14,
    endWeek: 20,
    stageLabel: 'Early Second Trimester',
    overviewBase:
      'Placeholder educational note: Entering the second trimester (weeks 14–27) often brings a steadier rhythm for routine check-ins and personal wellness tracking.',
    bodyChangesBase:
      'Placeholder note: Many people notice gradual posture shifts, gentle abdominal stretching, or more predictable daytime energy.',
    pregnancyInfoBase:
      'General wellness focus: Comfortable footwear, supportive seating, and consistent water tracking help support daily comfort.',
    questions: [
      'What routine second-trimester check-ins should I plan on my calendar?',
      'Are there gentle everyday posture or movement habits recommended for me?',
      'How should I keep track of personal comfort notes between visits?',
    ],
  },
  {
    startWeek: 21,
    endWeek: 27,
    stageLabel: 'Mid-to-Late Second Trimester',
    overviewBase:
      'Placeholder educational note: These weeks focus on steady mid-pregnancy routines, updating personal emergency contacts, and keeping clinic visit notes organized.',
    bodyChangesBase:
      'Placeholder note: Common everyday experiences may include mild lower-back tiredness, leg heaviness after standing, or changing sleep positions.',
    pregnancyInfoBase:
      'General wellness focus: Resting on your side with supportive pillows and logging evening hydration can make daily routines easier.',
    questions: [
      'What routine mid-pregnancy assessments are upcoming in my care schedule?',
      'What signs of tiredness or discomfort should I mention at my next visit?',
      'Who should be listed as my primary clinic and family emergency contacts?',
    ],
  },
  {
    startWeek: 28,
    endWeek: 34,
    stageLabel: 'Early Third Trimester',
    overviewBase:
      'Placeholder educational note: Starting at week 28, the third trimester brings closer clinic check-ins and practical preparation for the weeks ahead.',
    bodyChangesBase:
      'Placeholder note: Carrying extra weight may lead to slower walking pace, mild ankle puffiness at day’s end, or lighter sleep.',
    pregnancyInfoBase:
      'General wellness focus: Review your emergency contact details, clinic travel plan, and personal comfort checklist.',
    questions: [
      'How often are routine third-trimester visits scheduled from this week onward?',
      'What practical items should I begin organizing for my clinic or hospital bag?',
      'What specific signs should prompt an immediate clinic visit?',
    ],
  },
  {
    startWeek: 35,
    endWeek: 40,
    stageLabel: 'Late Third Trimester Preparation',
    overviewBase:
      'Placeholder educational note: Final weeks focus on calm readiness, reviewing local clinic transport plans, and keeping personal wellness notes handy.',
    bodyChangesBase:
      'Placeholder note: Frequent rest breaks, pelvic pressure, and shorter naps are commonly noted during late-pregnancy weeks.',
    pregnancyInfoBase:
      'General wellness focus: Keep your saved pregnancy profile, blood group note, and emergency phone numbers easy to reach.',
    questions: [
      'What is the step-by-step plan when labor signs begin?',
      'Which clinic phone number should we call first day or night?',
      'What should we bring along with our personal health notes?',
    ],
  },
];

function buildWeekEntry(weekNumber: number): WeeklyPregnancyInfo {
  const template =
    STAGE_TEMPLATES.find(
      (stage) => weekNumber >= stage.startWeek && weekNumber <= stage.endWeek
    ) ?? STAGE_TEMPLATES[0];

  return {
    weekNumber,
    trimester: calculateTrimester(weekNumber),
    isPlaceholderContent: true,
    title: `Week ${weekNumber} • ${template.stageLabel}`,
    educationalOverview: `Week ${weekNumber} (${template.stageLabel}): ${template.overviewBase}`,
    generalBodyChanges: template.bodyChangesBase,
    generalPregnancyInfo: template.pregnancyInfoBase,
    questionsForClinician: template.questions,
  };
}

/**
 * Structured offline placeholder educational reference for weeks 1–40.
 * Contains no invented fetal measurements, no diagnoses, and no medication advice.
 */
export const WEEKLY_PREGNANCY_CONTENT: WeeklyPregnancyInfo[] = Array.from(
  { length: 40 },
  (_, index) => buildWeekEntry(index + 1)
);

export function getWeeklyPregnancyInfo(
  weekNumber: number
): WeeklyPregnancyInfo {
  const clamped = Math.min(40, Math.max(1, Math.round(weekNumber)));
  return WEEKLY_PREGNANCY_CONTENT[clamped - 1];
}

