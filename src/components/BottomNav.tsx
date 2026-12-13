import React from 'react';
import { NavLink } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { APP_NAV_ITEMS } from '../services/navigation';

export const BottomNav: React.FC = () => {
  const { t } = useLanguage();
  const mobileItems = APP_NAV_ITEMS.filter((item) => item.showInBottomNav);

  return (
    <nav
      aria-label={t.accessibility.mobileNavigation}
      className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-rosebrand-100 bg-white/95 backdrop-blur-md lg:hidden print:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          const label = t.nav[item.id];
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold transition-colors ${isActive
                  ? 'text-rosebrand-600'
                  : 'text-gray-500 hover:text-rosebrand-600'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${isActive ? 'bg-rosebrand-50' : ''
                      }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="max-w-full truncate px-1">{label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

