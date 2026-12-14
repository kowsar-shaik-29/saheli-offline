import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CalendarHeart,
  CheckCircle2,
  Circle,
  Droplets,
  FileHeart,
  FileText,
  HeartPulse,
  MessageCircleHeart,
  Plus,
  Sparkles,
} from 'lucide-react';
import { DemoDataBanner } from '../components/DemoDataBanner';
import { LanguageSelector } from '../components/LanguageSelector';
import { OfflineBadge } from '../components/OfflineBadge';
import { SectionCard } from '../components/SectionCard';
import { useLanguage } from '../hooks/useLanguage';
import { useSaheliData } from '../hooks/useSaheliData';
import { MainLayout } from '../layouts/MainLayout';
import { NextAppointmentCard } from '../modules/appointments/NextAppointmentCard';
import { UpcomingMedicinesCard } from '../modules/medicines/UpcomingMedicinesCard';
import { MenstrualOverviewCard } from '../modules/menstrual/MenstrualOverviewCard';
import { PregnancyOverviewCard } from '../modules/pregnancy/PregnancyOverviewCard';

export const DashboardPage: React.FC = () => {
  const { state, toggleReminder, updatePregnancy } = useSaheliData();
  const { t } = useLanguage();

  const quickLogWater = () => {
    const next = Math.min(16, state.pregnancy.dailyWaterGlasses + 1);
    updatePregnancy({ dailyWaterGlasses: next });
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <section className="rounded-3xl border border-rosebrand-100 bg-white p-5 shadow-card sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <DemoDataBanner />
                <OfflineBadge />
              </div>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-gray-900">
                {t.dashboard.greeting}
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                {t.dashboard.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <LanguageSelector variant="compact" />
            </div>
          </div>
        </section>

        {/* Pregnancy Mode Card & Menstrual Health Card */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <PregnancyOverviewCard />
          <MenstrualOverviewCard />
        </div>

        {/* Health Summary */}
        <SectionCard
          title={t.dashboard.healthSummary}
          subtitle={t.dashboard.snapshotSubtitle}
          icon={<HeartPulse className="h-5 w-5" />}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-surface-pink p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-600">
                  {t.dashboard.hydrationLabel}
                </span>
                <Droplets
                  className="h-4 w-4 text-rosebrand-600"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-rosebrand-700">
                {state.pregnancy.dailyWaterGlasses} /{' '}
                {state.pregnancy.targetWaterGlasses}
              </p>
              <p className="mt-0.5 text-[11px] text-gray-500">
                {t.dashboard.glassesToday}
              </p>
            </div>

            <div className="rounded-2xl bg-surface-muted p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-600">
                  {t.dashboard.savedRecordsLabel}
                </span>
                <FileHeart
                  className="h-4 w-4 text-rosebrand-600"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-gray-900">
                {state.records.length}
              </p>
              <p className="mt-0.5 text-[11px] text-gray-500">
                {t.dashboard.storedInIndexedDb}
              </p>
            </div>

            <div className="rounded-2xl bg-surface-muted p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-600">
                  {t.dashboard.activeModeLabel}
                </span>
                <Sparkles
                  className="h-4 w-4 text-rosebrand-600"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-xl font-extrabold capitalize text-gray-900">
                {state.profile.activeMode === 'pregnancy'
                  ? t.dashboard.pregnancyCardTitle
                  : t.dashboard.menstrualCardTitle}
              </p>
              <p className="mt-0.5 text-[11px] text-gray-500">
                {t.dashboard.configurableInSettings}
              </p>
            </div>
          </div>
        </SectionCard>

        {/* Next Appointment & Upcoming Medicine Summaries */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <NextAppointmentCard />
          <UpcomingMedicinesCard />
        </div>

        {/* Upcoming Reminders & Quick Actions */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <SectionCard
            title={t.dashboard.upcomingReminders}
            subtitle={t.dashboard.reminderMarkComplete}
            icon={<Bell className="h-5 w-5" />}
          >
            <ul className="space-y-2.5">
              {state.reminders.map((rem) => (
                <li key={rem.id}>
                  <button
                    type="button"
                    onClick={() => toggleReminder(rem.id)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${rem.completed
                        ? 'border-gray-100 bg-gray-50 opacity-70'
                        : 'border-rosebrand-100 bg-surface-pink/40 hover:border-rosebrand-200'
                      }`}
                  >
                    {rem.completed ? (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="mt-0.5 h-5 w-5 shrink-0 text-rosebrand-500"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p
                          className={`text-sm font-semibold ${rem.completed
                              ? 'text-gray-500 line-through'
                              : 'text-gray-900'
                            }`}
                        >
                          {rem.title}
                        </p>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-rosebrand-700">
                          {rem.dueDateLabel} • {rem.timeLabel}
                        </span>
                      </div>
                      {rem.notes && (
                        <p className="mt-1 text-xs text-gray-500">
                          {rem.notes}
                        </p>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard
            title={t.dashboard.quickActions}
            subtitle={t.dashboard.quickActionsSubtitle}
            icon={<Sparkles className="h-5 w-5" />}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={quickLogWater}
                className="flex items-center gap-3 rounded-2xl border border-rosebrand-200 bg-rosebrand-50 p-4 text-left transition-colors hover:bg-rosebrand-100"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rosebrand-600 text-white">
                  <Plus className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-rosebrand-900">
                    {t.dashboard.logWater}
                  </p>
                  <p className="text-xs text-rosebrand-700">
                    {t.dashboard.current} {state.pregnancy.dailyWaterGlasses}{' '}
                    {t.dashboard.glasses}
                  </p>
                </div>
              </button>

              <Link
                to="/records"
                className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 transition-colors hover:border-rosebrand-200 hover:bg-surface-pink"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rosebrand-100 text-rosebrand-700">
                  <FileHeart className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    {t.dashboard.addSampleNote}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t.dashboard.openHealthRecords}
                  </p>
                </div>
              </Link>

              <Link
                to="/menstrual"
                className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 transition-colors hover:border-rosebrand-200 hover:bg-surface-pink"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rosebrand-100 text-rosebrand-700">
                  <CalendarHeart className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    {t.dashboard.updateCycleLog}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t.dashboard.cycleDayValue} {state.menstrual.cycleDay}
                  </p>
                </div>
              </Link>

              <Link
                to="/pregnancy/report"
                className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 transition-colors hover:border-rosebrand-200 hover:bg-surface-pink"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rosebrand-100 text-rosebrand-700">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    {t.healthReport.navCta}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t.healthReport.printPdfCta}
                  </p>
                </div>
              </Link>

              <Link
                to="/assistant"
                className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 transition-colors hover:border-rosebrand-200 hover:bg-surface-pink"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rosebrand-100 text-rosebrand-700">
                  <MessageCircleHeart className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    {t.assistant.shortTitle}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t.assistant.subtitleShort}
                  </p>
                </div>
              </Link>
            </div>
          </SectionCard>
        </div>
      </div>
    </MainLayout>
  );
};

