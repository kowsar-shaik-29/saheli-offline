import React from 'react';
import { MainLayout } from '../layouts/MainLayout';
import { SymptomTrendsPanel } from '../modules/pregnancy/SymptomTrendsPanel';

export const SymptomTrendsPage: React.FC = () => {
  return (
    <MainLayout>
      <SymptomTrendsPanel />
    </MainLayout>
  );
};

