import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Baby,
  CalendarHeart,
  Database,
  Languages,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { LogoMark } from '../assets/LogoMark';
import { DemoDataBanner } from '../components/DemoDataBanner';
import { LanguageSelector } from '../components/LanguageSelector';
import { OfflineBadge } from '../components/OfflineBadge';
import { SectionCard } from '../components/SectionCard';
import { useLanguage } from '../hooks/useLanguage';
import { MainLayout } from '../layouts/MainLayout';

export const WelcomePage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Hero Card */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rosebrand-600 via-rosebrand-600 to-rosebrand-800 p-6 text-white shadow-soft sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t.welcomePage.badge}
            </span>
            <div className="flex items-center gap-2">
              <OfflineBadge compact />
              <DemoDataBanner />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-3">
                <LogoMark className="h-12 w-12 shrink-0 rounded-2xl ring-2 ring-white/30" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-rosebrand-100">
                    {t.appName}
                  </p>
                  <p className="text-sm text-rosebrand-100">{t.tagline}</p>
                </div>
              </div>

              <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">
                {t.welcomePage.heroTitle}
              </h1>
              <p className="text-sm leading-relaxed text-rosebrand-50 sm:text-base">
                {t.welcomePage.heroSubtitle}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-rosebrand-700 shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-rosebrand-50"
                >
                  <span>{t.welcomePage.startButton}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/pregnancy"
                  className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  <Baby className="h-4 w-4" aria-hidden="true" />
                  <span>{t.welcomePage.explorePregnancy}</span>
                </Link>
                <Link
                  to="/menstrual"
                  className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  <CalendarHeart className="h-4 w-4" aria-hidden="true" />
                  <span>{t.welcomePage.exploreMenstrual}</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Language Selection UI */}
        <SectionCard
          title={t.welcomePage.chooseLanguage}
          subtitle="English • हिन्दी • ಕನ್ನಡ"
          icon={<Languages className="h-5 w-5" />}
        >
          <LanguageSelector variant="cards" />
        </SectionCard>

        {/* Core Offline Features */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <SectionCard
            title={t.welcomePage.featureOfflineTitle}
            icon={<WifiOff className="h-5 w-5" />}
          >
            <p className="text-sm leading-relaxed text-gray-600">
              {t.welcomePage.featureOfflineDesc}
            </p>
          </SectionCard>

          <SectionCard
            title={t.welcomePage.featurePrivateTitle}
            icon={<Database className="h-5 w-5" />}
          >
            <p className="text-sm leading-relaxed text-gray-600">
              {t.welcomePage.featurePrivateDesc}
            </p>
          </SectionCard>

          <SectionCard
            title={t.welcomePage.featureBilingualTitle}
            icon={<Languages className="h-5 w-5" />}
          >
            <p className="text-sm leading-relaxed text-gray-600">
              {t.welcomePage.featureBilingualDesc}
            </p>
          </SectionCard>
        </div>
      </div>
    </MainLayout>
  );
};

