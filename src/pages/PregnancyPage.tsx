import React from 'react';
import { MainLayout } from '../layouts/MainLayout';
import { PregnancyTrackerPanel } from '../modules/pregnancy/PregnancyTrackerPanel';

export const PregnancyPage: React.FC = () => {
  return (
    <MainLayout>
      <PregnancyTrackerPanel />
    </MainLayout>
  );
};

