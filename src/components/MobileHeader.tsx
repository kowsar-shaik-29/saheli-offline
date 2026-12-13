import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Home, Lock, Pill, Settings } from 'lucide-react';
import { LogoMark } from '../assets/LogoMark';
import { useLanguage } from '../hooks/useLanguage';
import { useSaheliData } from '../hooks/useSaheliData';
import { OfflineBadge } from './OfflineBadge';

export const MobileHeader: React.FC = () => {
  const { t } = useLanguage();
  const { encryptionEnabled, isLocked, lockApp } = useSaheliData();

  return (
    <header className="sticky top-0 z-20 border-b border-rosebrand-100 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden print:hidden">
      <div className="flex items-center justify-between gap-2">
        <Link to="/dashboard" className="flex min-w-0 items-center gap-2.5">
          <LogoMark className="h-8 w-8 shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold tracking-tight text-gray-900">
              {t.appName}
            </p>
            <p className="truncate text-[11px] text-gray-500">{t.tagline}</p>
          </div>
        </Link>

        <div className="flex items-center gap-1.5">
          <OfflineBadge compact />
          {encryptionEnabled && !isLocked && (
            <button
              type="button"
              onClick={lockApp}
              aria-label={t.security.lockNowCta}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-rosebrand-200 bg-rosebrand-600 text-white transition-colors hover:bg-rosebrand-700"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <Link
            to="/medicines"
            aria-label={t.nav.medicines}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-rosebrand-100 bg-surface-pink text-rosebrand-700 transition-colors hover:bg-rosebrand-100"
          >
            <Pill className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/appointments"
            aria-label={t.nav.appointments}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-rosebrand-100 bg-surface-pink text-rosebrand-700 transition-colors hover:bg-rosebrand-100"
          >
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/"
            aria-label={t.nav.welcome}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-rosebrand-100 bg-surface-pink text-rosebrand-700 transition-colors hover:bg-rosebrand-100"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/settings"
            aria-label={t.nav.settings}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 transition-colors hover:border-rosebrand-200 hover:text-rosebrand-600"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
};

