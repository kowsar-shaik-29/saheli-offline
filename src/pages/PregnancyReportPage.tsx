import React from 'react';
import { MainLayout } from '../layouts/MainLayout';
import { PregnancyReportPanel } from '../modules/pregnancy/PregnancyReportPanel';

export const PregnancyReportPage: React.FC = () => {
  return (
    <MainLayout>
      <PregnancyReportPanel />
    </MainLayout>
  );
};

