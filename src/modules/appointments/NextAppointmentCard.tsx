import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  HelpCircle,
  Stethoscope,
} from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';
import { useCurrentDateIso } from '../../hooks/useCurrentDateIso';
import { useLanguage } from '../../hooks/useLanguage';
import { useSaheliData } from '../../hooks/useSaheliData';
import { formatFriendlyDate } from '../../utils/dateUtils';
import {
  getNextUpcomingAppointment,
  getUnansweredQuestionCount,
} from './appointmentUtils';

export const NextAppointmentCard: React.FC = () => {
  const { appointments, doctorQuestions } = useSaheliData();
  const todayIso = useCurrentDateIso();
  const { t } = useLanguage();
  const copy = t.appointments;

  const nextInfo = useMemo(
    () => getNextUpcomingAppointment(appointments, todayIso),
    [appointments, todayIso]
  );

  const appt = nextInfo.appointment;
  const unansweredCount = appt
    ? getUnansweredQuestionCount(doctorQuestions, appt.id)
    : 0;

  const reminderBadge = (() => {
    if (nextInfo.daysUntil === null) return '';
    if (nextInfo.daysUntil === 0) return copy.reminderToday;
    if (nextInfo.daysUntil === 1) return copy.reminderTomorrow;
    if (nextInfo.daysUntil < 0) return copy.reminderPastDue;
    return `${nextInfo.daysUntil} ${copy.reminderInDays}`;
  })();

  return (
    <SectionCard
      title={copy.dashboardCardTitle}
      subtitle={copy.dashboardCardSubtitle}
      icon={<CalendarCheck className="h-5 w-5" />}
      action={
        <Link
          to="/appointments"
          className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-3.5 py-1.5 text-xs font-semibold text-rosebrand-700 hover:bg-rosebrand-100"
        >
          <span>{copy.openAppointmentsCta}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      }
    >
      {!appt ? (
        <div className="rounded-2xl border border-dashed border-rosebrand-200 bg-surface-pink/60 p-4 text-center text-xs text-gray-600">
          <p>{copy.dashboardEmpty}</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-rosebrand-100 bg-surface-pink/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand-600 px-3 py-1 text-xs font-bold text-white">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {reminderBadge}
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-rosebrand-700">
              {copy.types[appt.appointmentType]}
            </span>
          </div>

          <p className="mt-2.5 text-base font-extrabold text-gray-900">
            {appt.title}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-gray-700">
            <Stethoscope className="h-3.5 w-3.5 text-rosebrand-600" />
            <span>
              {appt.clinicianName} • {appt.clinicName}
            </span>
          </p>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
            <span>
              {formatFriendlyDate(appt.appointmentDate)} •{' '}
              {appt.appointmentTime}
            </span>
            {unansweredCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                <HelpCircle className="h-3 w-3" aria-hidden="true" />
                {unansweredCount} {copy.unansweredPreservedLabel}
              </span>
            )}
          </div>
        </div>
      )}
    </SectionCard>
  );
};

