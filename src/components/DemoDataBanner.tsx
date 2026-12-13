import React from 'react';
import { FlaskConical } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

export const DemoDataBanner: React.FC = () => {
  const { t } = useLanguage();

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-2.5 py-1 text-xs font-semibold text-rosebrand-700">
      <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{t.status.demoBadge}</span>
    </span>
  );
};

