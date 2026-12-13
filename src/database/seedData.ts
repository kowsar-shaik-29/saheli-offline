import { SaheliDatabaseState } from '../types';

/**
 * Clearly labelled fictional demo dataset for Phase 1 exploration.
 * Contains no real patient information and no medical prescriptions.
 */
export const DEMO_SEED_DATA: SaheliDatabaseState = {
  profile: {
    id: 'demo-user-01',
    displayName: 'Asha (Demo Profile)',
    isDemoProfile: true,
    activeMode: 'pregnancy',
    language: 'en',
    lastSyncedAt: 'Stored locally on device',
  },
  pregnancy: {
    id: 'demo-preg-01',
    currentWeek: 22,
    trimester: 2,
    estimatedDueDate: '2027-04-18',
    daysRemaining: 126,
    lastCheckupDate: '2026-12-01',
    nextVisitDate: '2026-12-22',
    dailyWaterGlasses: 6,
    targetWaterGlasses: 8,
    moodNote: 'Feeling calm and rested today',
    milestoneNote: 'Second trimester gentle movement tracking',
  },
  pregnancyProfile: null,
  menstrual: {
    id: 'demo-mens-01',
    cycleDay: 14,
    averageCycleLength: 28,
    averagePeriodLength: 5,
    lastPeriodStart: '2026-11-30',
    estimatedNextStart: '2026-12-28',
    currentPhase: 'Ovulatory',
    recentSymptoms: ['Mild fatigue', 'Hydration focus'],
    flowIntensity: 'None',
  },
  reminders: [
    {
      id: 'rem-1',
      title: 'Routine ANC clinic visit (Demo)',
      category: 'pregnancy',
      dueDateLabel: 'Dec 22',
      timeLabel: '10:00 AM',
      completed: false,
      notes: 'Bring personal wellness notebook and questions list.',
    },
    {
      id: 'rem-2',
      title: 'Evening hydration check-in',
      category: 'wellness',
      dueDateLabel: 'Today',
      timeLabel: '06:30 PM',
      completed: false,
      notes: 'Log daily water intake in your local tracker.',
    },
    {
      id: 'rem-3',
      title: 'Cycle calendar review (Demo)',
      category: 'menstrual',
      dueDateLabel: 'Dec 27',
      timeLabel: '09:00 AM',
      completed: false,
      notes: 'Review estimated next cycle start date.',
    },
  ],
  records: [
    {
      id: 'rec-1',
      title: 'Sample Wellness Check-in Note',
      category: 'Checkup Note',
      date: '2026-12-01',
      summary:
        'Fictional sample entry: Routine check-in completed. Energy levels logged as steady.',
      isDemoData: true,
      tags: ['Demo', 'Check-in'],
    },
    {
      id: 'rec-2',
      title: 'Daily Hydration & Rest Log',
      category: 'Personal Log',
      date: '2026-12-10',
      summary:
        'Fictional sample entry: 7 glasses of water logged, 20-minute evening walk.',
      isDemoData: true,
      tags: ['Demo', 'Wellness'],
    },
    {
      id: 'rec-3',
      title: 'Monthly Cycle Overview (Sample)',
      category: 'Wellness Summary',
      date: '2026-11-30',
      summary:
        'Fictional sample entry: 28-day cycle pattern recorded locally for personal tracking.',
      isDemoData: true,
      tags: ['Demo', 'Cycle'],
    },
  ],
};

