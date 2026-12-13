import React from 'react';
import { MainLayout } from '../layouts/MainLayout';
import { OfflineAssistantPanel } from '../modules/assistant/OfflineAssistantPanel';

export const AssistantPage: React.FC = () => {
  return (
    <MainLayout>
      <OfflineAssistantPanel />
    </MainLayout>
  );
};

