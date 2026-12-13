import React from 'react';
import { NavLink } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { LogoMark } from '../assets/LogoMark';
import { useLanguage } from '../hooks/useLanguage';
import { useSaheliData } from '../hooks/useSaheliData';
import { APP_NAV_ITEMS } from '../services/navigation';
import { OfflineBadge } from './OfflineBadge';
import { LanguageSelector } from './LanguageSelector';
import { DemoDataBanner } from './DemoDataBanner';

export const Sidebar: React.FC = () => {
  const { t } = useLanguage();
  const { state, encryptionEnabled, isLocked, lockApp } = useSaheliData();

  return (
    <aside
      aria-label={t.accessibility.desktopNavigation}
      className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col lg:border-r lg:border-rosebrand-100 lg:bg-white print:hidden"
    >
      <div className="flex items-center gap-3 border-b border-rosebrand-100/80 px-6 py-5">
        <LogoMark className="h-10 w-10 shrink-0" />
        <div className="min-w-0">
          <p className="truncate text-base font-extrabold tracking-tight text-gray-900">
            {t.appName}
          </p>
          <p className="truncate text-xs text-gray-500">{t.tagline}</p>
        </div>
      </div>

      <div className="space-y-2.5 border-b border-gray-100 px-5 py-4">
        <OfflineBadge />
        <div>
          <DemoDataBanner />
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {APP_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const label = t.nav[item.id];
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${isActive
                  ? 'bg-rosebrand-600 text-white shadow-soft'
                  : 'text-gray-700 hover:bg-rosebrand-50 hover:text-rosebrand-700'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-gray-100 bg-surface-pink/60 p-4">
        <LanguageSelector variant="compact" />
        {encryptionEnabled && !isLocked && (
          <button
            type="button"
            onClick={lockApp}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rosebrand-200 bg-white px-3.5 py-2 text-xs font-bold text-rosebrand-700 transition-colors hover:bg-rosebrand-50"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.security.lockNowCta}</span>
          </button>
        )}
        <div className="rounded-2xl border border-rosebrand-100 bg-white px-3.5 py-2.5">
          <p className="truncate text-xs font-bold text-gray-900">
            {isLocked ? t.security.lockedSidebarName : state.profile.displayName}
          </p>
          <p className="text-[11px] text-gray-500">{t.status.localOnly}</p>
        </div>
      </div>
    </aside>
  );
};

