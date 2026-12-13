import React from 'react';
import { MainLayout } from '../layouts/MainLayout';
import { MenstrualCyclePanel } from '../modules/menstrual/MenstrualCyclePanel';

export const MenstrualPage: React.FC = () => {
  return (
    <MainLayout>
      <MenstrualCyclePanel />
    </MainLayout>
  );
};

