import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Baby } from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';
import { useLanguage } from '../../hooks/useLanguage';

export const NoPregnancyProfileCard: React.FC = () => {
  const { t } = useLanguage();
  const copy = t.weeklyCheckIn;

  return (
    <SectionCard
      title={copy.noProfileTitle}
      icon={<Baby className="h-5 w-5" />}
    >
      <p className="text-sm text-gray-600">{copy.noProfileBody}</p>
      <div className="mt-4">
        <Link
          to="/pregnancy"
          className="inline-flex items-center gap-2 rounded-full bg-rosebrand-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-rosebrand-700"
        >
          <span>{copy.createProfileCta}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </SectionCard>
  );
};

