import { DoctorAppointment, DoctorQuestion } from '../../types';
import {
  diffDaysBetweenIsoDates,
  getTodayIsoDate,
} from '../pregnancy/pregnancyCalculations';

export function sortUpcomingAppointmentsAsc(
  items: DoctorAppointment[]
): DoctorAppointment[] {
  return [...items]
    .filter((a) => a.status === 'upcoming')
    .sort((a, b) => {
      const byDate = a.appointmentDate.localeCompare(b.appointmentDate);
      if (byDate !== 0) return byDate;
      const byTime = a.appointmentTime.localeCompare(b.appointmentTime);
      if (byTime !== 0) return byTime;
      return a.createdAt.localeCompare(b.createdAt);
    });
}

export function sortPastAppointmentsDesc(
  items: DoctorAppointment[]
): DoctorAppointment[] {
  return [...items]
    .filter((a) => a.status === 'completed' || a.status === 'cancelled')
    .sort((a, b) => {
      const byDate = b.appointmentDate.localeCompare(a.appointmentDate);
      if (byDate !== 0) return byDate;
      const byTime = b.appointmentTime.localeCompare(a.appointmentTime);
      if (byTime !== 0) return byTime;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
}

export function getNextUpcomingAppointment(
  appointments: DoctorAppointment[],
  todayIso: string = getTodayIsoDate()
): {
  appointment: DoctorAppointment | null;
  daysUntil: number | null;
  isDatePassedWhileUpcoming: boolean;
} {
  const upcoming = sortUpcomingAppointmentsAsc(appointments);
  if (upcoming.length === 0) {
    return {
      appointment: null,
      daysUntil: null,
      isDatePassedWhileUpcoming: false,
    };
  }

  // Prefer appointments on or after today; fall back to earliest upcoming if past-dated
  const futureOrToday = upcoming.find((a) => a.appointmentDate >= todayIso);
  const chosen = futureOrToday ?? upcoming[0];
  const diff = diffDaysBetweenIsoDates(todayIso, chosen.appointmentDate);

  return {
    appointment: chosen,
    daysUntil: diff,
    isDatePassedWhileUpcoming: diff < 0,
  };
}

export function getQuestionsForAppointment(
  questions: DoctorQuestion[],
  appointmentId: string
): DoctorQuestion[] {
  return questions
    .filter((q) => q.appointmentId === appointmentId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function getUnansweredQuestionCount(
  questions: DoctorQuestion[],
  appointmentId: string
): number {
  return questions.filter(
    (q) => q.appointmentId === appointmentId && !q.discussed
  ).length;
}

