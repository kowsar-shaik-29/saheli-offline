import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { useLanguage } from './hooks/useLanguage';
import { SaheliProvider } from './services/appContext';

const WelcomePage = lazy(() =>
  import('./pages/WelcomePage').then((module) => ({ default: module.WelcomePage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage }))
);
const PregnancyPage = lazy(() =>
  import('./pages/PregnancyPage').then((module) => ({ default: module.PregnancyPage }))
);
const WeeklyCheckInPage = lazy(() =>
  import('./pages/WeeklyCheckInPage').then((module) => ({ default: module.WeeklyCheckInPage }))
);
const WeeklyCheckInHistoryPage = lazy(() =>
  import('./pages/WeeklyCheckInHistoryPage').then((module) => ({ default: module.WeeklyCheckInHistoryPage }))
);
const SymptomTrendsPage = lazy(() =>
  import('./pages/SymptomTrendsPage').then((module) => ({ default: module.SymptomTrendsPage }))
);
const PregnancyReportPage = lazy(() =>
  import('./pages/PregnancyReportPage').then((module) => ({ default: module.PregnancyReportPage }))
);
const MenstrualPage = lazy(() =>
  import('./pages/MenstrualPage').then((module) => ({ default: module.MenstrualPage }))
);
const MedicinesPage = lazy(() =>
  import('./pages/MedicinesPage').then((module) => ({ default: module.MedicinesPage }))
);
const AppointmentsPage = lazy(() =>
  import('./pages/AppointmentsPage').then((module) => ({ default: module.AppointmentsPage }))
);
const HealthRecordsPage = lazy(() =>
  import('./pages/HealthRecordsPage').then((module) => ({ default: module.HealthRecordsPage }))
);
const AssistantPage = lazy(() =>
  import('./pages/AssistantPage').then((module) => ({ default: module.AssistantPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((module) => ({ default: module.SettingsPage }))
);

const RouteLoadingFallback: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="flex min-h-48 items-center justify-center gap-2 text-sm font-semibold text-rosebrand-700"
    >
      <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
      <span>{t.status.loading}</span>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <SaheliProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/pregnancy" element={<PregnancyPage />} />
            <Route path="/pregnancy/check-in" element={<WeeklyCheckInPage />} />
            <Route
              path="/pregnancy/check-ins"
              element={<WeeklyCheckInHistoryPage />}
            />
            <Route path="/pregnancy/trends" element={<SymptomTrendsPage />} />
            <Route path="/pregnancy/report" element={<PregnancyReportPage />} />
            <Route path="/menstrual" element={<MenstrualPage />} />
            <Route path="/medicines" element={<MedicinesPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/records" element={<HealthRecordsPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </SaheliProvider>
  );
};

export default App;

