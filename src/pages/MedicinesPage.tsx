import React from 'react';
import { MainLayout } from '../layouts/MainLayout';
import { MedicineTrackerPanel } from '../modules/medicines/MedicineTrackerPanel';

export const MedicinesPage: React.FC = () => {
  return (
    <MainLayout>
      <MedicineTrackerPanel />
    </MainLayout>
  );
};

