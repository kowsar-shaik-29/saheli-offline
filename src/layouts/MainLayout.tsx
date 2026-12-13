import React from 'react';
import { AlertCircle, Database, X } from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { MobileHeader } from '../components/MobileHeader';
import { Sidebar } from '../components/Sidebar';
import { useLanguage } from '../hooks/useLanguage';
import { useSaheliData } from '../hooks/useSaheliData';
import { VaultUnlockScreen } from '../modules/security/VaultUnlockScreen';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const {
    storageBackend,
    storageError,
    clearStorageError,
    encryptionEnabled,
    isLocked,
  } = useSaheliData();
  const { t } = useLanguage();

  const storageErrorText =
    storageError === 'quota'
      ? t.storageErrors.quotaExceeded
      : storageError === 'hydration'
        ? t.storageErrors.loadFailed
        : storageError === 'write'
          ? t.storageErrors.saveFailed
          : null;

  return (
    <div className="flex min-h-screen bg-surface-canvas text-gray-900 print:block print:bg-white">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8 print:max-w-none print:p-0">
          {storageBackend === 'LocalStorage' && (
            <div
              role="status"
              className="mb-4 flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900 print:hidden"
            >
              <Database
                className="h-4 w-4 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <span>{t.storageErrors.localFallbackActive}</span>
            </div>
          )}

          {storageErrorText && (
            <div
              role="alert"
              className="mb-4 flex items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800 print:hidden"
            >
              <div className="flex items-start gap-2">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                  aria-hidden="true"
                />
                <span>{storageErrorText}</span>
              </div>
              <button
                type="button"
                onClick={clearStorageError}
                aria-label={t.storageErrors.dismiss}
                className="rounded-full p-1 text-red-700 hover:bg-red-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {encryptionEnabled && isLocked ? <VaultUnlockScreen /> : children}

          <div className="mt-8 print:hidden">
            <DisclaimerBanner />
          </div>
        </main>
      </div>

      <BottomNav />
    </div>
  );
};
