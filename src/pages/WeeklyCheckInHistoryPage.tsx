import React from 'react';
import { MainLayout } from '../layouts/MainLayout';
import { WeeklyCheckInHistoryPanel } from '../modules/pregnancy/WeeklyCheckInHistoryPanel';

export const WeeklyCheckInHistoryPage: React.FC = () => {
  return (
    <MainLayout>
      <WeeklyCheckInHistoryPanel />
    </MainLayout>
  );
};

