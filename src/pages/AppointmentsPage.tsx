import React from 'react';
import { MainLayout } from '../layouts/MainLayout';
import { AppointmentTrackerPanel } from '../modules/appointments/AppointmentTrackerPanel';

export const AppointmentsPage: React.FC = () => {
  return (
    <MainLayout>
      <AppointmentTrackerPanel />
    </MainLayout>
  );
};

