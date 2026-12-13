import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

export const DisclaimerBanner: React.FC = () => {
  const { t } = useLanguage();

  return (
    <aside
      aria-label={t.disclaimer.title}
      className="rounded-2xl border border-rosebrand-100 bg-white/90 px-4 py-3 text-xs text-gray-600 shadow-sm"
    >
      <div className="flex items-start gap-2.5">
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-rosebrand-600"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold text-gray-800">{t.disclaimer.title}</p>
          <p className="mt-0.5 leading-relaxed">{t.disclaimer.body}</p>
        </div>
      </div>
    </aside>
  );
};

