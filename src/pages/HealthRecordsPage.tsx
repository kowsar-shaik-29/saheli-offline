import React from 'react';
import { MainLayout } from '../layouts/MainLayout';
import { HealthRecordsPanel } from '../modules/records/HealthRecordsPanel';

export const HealthRecordsPage: React.FC = () => {
  return (
    <MainLayout>
      <HealthRecordsPanel />
    </MainLayout>
  );
};

