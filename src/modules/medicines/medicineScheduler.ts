import {
  DoseActionStatus,
  MedicineDoseLog,
  PrescribedMedicine,
} from '../../types';
import {
  addDaysToIsoDate,
  getTodayIsoDate,
} from '../pregnancy/pregnancyCalculations';

export type UpcomingReminderState =
  | 'upcoming'
  | 'due_unlogged'
  | DoseActionStatus;

export interface UpcomingMedicineReminder {
  slotKey: string;
  medicineId: string;
  medicineName: string;
  dosageInstructions: string;
  scheduledDate: string;
  scheduledTime: string;
  state: UpcomingReminderState;
  doseLog: MedicineDoseLog | null;
}

export interface BrowserNotificationCapability {
  supported: boolean;
  permission: NotificationPermission | 'unsupported';
}

export function formatLocalTimeHHMM(now: Date = new Date()): string {
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Checks whether a user-recorded medicine prescription is active on a given YYYY-MM-DD date.
 */
export function isMedicineActiveOnDate(
  medicine: PrescribedMedicine,
  dateIso: string
): boolean {
  if (medicine.status !== 'active') return false;
  if (dateIso < medicine.startDate) return false;
  if (medicine.endDate && dateIso > medicine.endDate) return false;
  return true;
}

/**
 * Computes scheduled reminder slots for today and tomorrow from user-entered schedules.
 * Never automatically marks any unlogged slot as 'taken'.
 */
export function getUpcomingMedicineReminders(
  medicines: PrescribedMedicine[],
  doseLogs: MedicineDoseLog[],
  now: Date = new Date()
): UpcomingMedicineReminder[] {
  const todayIso = getTodayIsoDate(now);
  const tomorrowIso = addDaysToIsoDate(todayIso, 1);
  const currentHHMM = formatLocalTimeHHMM(now);
  const targetDates = [todayIso, tomorrowIso];

  const logIndex = new Map<string, MedicineDoseLog>();
  for (const log of doseLogs) {
    const key = `${log.medicineId}__${log.scheduledDate}__${log.scheduledTime}`;
    if (!logIndex.has(key)) {
      logIndex.set(key, log);
    }
  }

  const reminders: UpcomingMedicineReminder[] = [];

  for (const med of medicines) {
    if (med.status !== 'active' || med.reminderTimes.length === 0) {
      continue;
    }

    for (const scheduledDate of targetDates) {
      if (!isMedicineActiveOnDate(med, scheduledDate)) {
        continue;
      }

      for (const scheduledTime of med.reminderTimes) {
        const slotKey = `${med.id}__${scheduledDate}__${scheduledTime}`;
        const existingLog = logIndex.get(slotKey) ?? null;

        let state: UpcomingReminderState;
        if (existingLog) {
          state = existingLog.action;
        } else if (scheduledDate === todayIso && scheduledTime < currentHHMM) {
          state = 'due_unlogged';
        } else {
          state = 'upcoming';
        }

        reminders.push({
          slotKey,
          medicineId: med.id,
          medicineName: med.medicineName,
          dosageInstructions: med.dosageInstructions,
          scheduledDate,
          scheduledTime,
          state,
          doseLog: existingLog,
        });
      }
    }
  }

  return reminders.sort((a, b) => {
    const byDate = a.scheduledDate.localeCompare(b.scheduledDate);
    if (byDate !== 0) return byDate;
    const byTime = a.scheduledTime.localeCompare(b.scheduledTime);
    if (byTime !== 0) return byTime;
    return a.medicineName.localeCompare(b.medicineName);
  });
}

export function getBrowserNotificationCapability(): BrowserNotificationCapability {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { supported: false, permission: 'unsupported' };
  }
  return { supported: true, permission: window.Notification.permission };
}

export async function requestMedicineNotificationPermission(): Promise<BrowserNotificationCapability> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { supported: false, permission: 'unsupported' };
  }
  try {
    const result = await window.Notification.requestPermission();
    return { supported: true, permission: result };
  } catch {
    return { supported: true, permission: window.Notification.permission };
  }
}

export function showInAppBrowserReminderNotification(
  title: string,
  body: string
): boolean {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    window.Notification.permission !== 'granted'
  ) {
    return false;
  }
  try {
    new window.Notification(title, { body });
    return true;
  } catch {
    return false;
  }
}

