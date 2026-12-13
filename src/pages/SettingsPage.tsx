import React, { useState } from 'react';
import {
  Baby,
  CalendarHeart,
  Database,
  Languages,
  RotateCcw,
  Settings as SettingsIcon,
  Wifi,
} from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';
import { OfflineBadge } from '../components/OfflineBadge';
import { SectionCard } from '../components/SectionCard';
import { StorageQuotaError } from '../database/indexedDb';
import { useLanguage } from '../hooks/useLanguage';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useSaheliData } from '../hooks/useSaheliData';
import { MainLayout } from '../layouts/MainLayout';
import { PrivacySecuritySection } from '../modules/security/PrivacySecuritySection';

export const SettingsPage: React.FC = () => {
  const { t } = useLanguage();
  const {
    state,
    setActiveMode,
    storageBackend,
    resetDemoData,
    encryptionEnabled,
  } = useSaheliData();
  const { isOnline, pwaState } = useOnlineStatus();
  const [resetMessage, setResetMessage] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  const handleReset = async () => {
    if (isResetting) return;
    setResetError(null);
    setIsResetting(true);
    try {
      await resetDemoData();
      setResetMessage(true);
      window.setTimeout(() => setResetMessage(false), 2500);
    } catch (err) {
      setResetError(
        err instanceof StorageQuotaError
          ? t.storageErrors.quotaExceeded
          : t.storageErrors.saveFailed
      );
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="rounded-3xl border border-rosebrand-100 bg-white p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rosebrand-50 text-rosebrand-600">
              <SettingsIcon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900">
                {t.settings.title}
              </h1>
              <p className="text-sm text-gray-500">{t.settings.subtitle}</p>
            </div>
          </div>
        </div>

        <SectionCard
          title={t.settings.languageTitle}
          subtitle={t.settings.languageDesc}
          icon={<Languages className="h-5 w-5" />}
        >
          <LanguageSelector variant="cards" />
        </SectionCard>

        <SectionCard
          title={t.settings.modeTitle}
          subtitle={t.settings.modeDesc}
          icon={<Baby className="h-5 w-5" />}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setActiveMode('pregnancy')}
              className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${state.profile.activeMode === 'pregnancy'
                  ? 'border-rosebrand-600 bg-rosebrand-50 ring-2 ring-rosebrand-200'
                  : 'border-gray-200 bg-white hover:border-rosebrand-200'
                }`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rosebrand-600 text-white">
                <Baby className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">
                  {t.dashboard.pregnancyCardTitle}
                </p>
                <p className="text-xs text-gray-500">
                  {t.settings.modePregnancyHint}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveMode('menstrual')}
              className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${state.profile.activeMode === 'menstrual'
                  ? 'border-rosebrand-600 bg-rosebrand-50 ring-2 ring-rosebrand-200'
                  : 'border-gray-200 bg-white hover:border-rosebrand-200'
                }`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rosebrand-100 text-rosebrand-700">
                <CalendarHeart className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">
                  {t.dashboard.menstrualCardTitle}
                </p>
                <p className="text-xs text-gray-500">
                  {t.settings.modeMenstrualHint}
                </p>
              </div>
            </button>
          </div>
        </SectionCard>

        <SectionCard
          title={t.settings.offlineTitle}
          subtitle={t.settings.offlineDiagnosticsSubtitle}
          icon={<Database className="h-5 w-5" />}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-surface-muted p-4">
                <p className="text-xs text-gray-500">{t.settings.connectivity}</p>
                <div className="mt-2">
                  <OfflineBadge />
                </div>
              </div>

              <div className="rounded-2xl bg-surface-muted p-4">
                <p className="text-xs text-gray-500">{t.settings.localDatabase}</p>
                <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-gray-900">
                  <Database className="h-4 w-4 text-rosebrand-600" />
                  {storageBackend}
                </p>
              </div>

              <div className="rounded-2xl bg-surface-muted p-4">
                <p className="text-xs text-gray-500">{t.settings.serviceWorker}</p>
                <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-gray-900">
                  <Wifi className="h-4 w-4 text-rosebrand-600" />
                  {pwaState.offlineReady
                    ? t.settings.serviceWorkerCached
                    : pwaState.supported
                      ? isOnline
                        ? t.settings.serviceWorkerSupported
                        : t.settings.serviceWorkerOffline
                      : t.settings.serviceWorkerUnsupported}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs leading-relaxed text-amber-950">
              <strong>{t.settings.storageNoteTitle}</strong>{' '}
              {encryptionEnabled
                ? t.settings.storageEncryptedNote
                : t.settings.storagePlaintextNote}
            </div>

            {resetError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
              >
                {resetError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
              <span
                role="status"
                aria-live="polite"
                className="text-xs font-medium text-emerald-700"
              >
                {resetMessage ? t.settings.resetDone : ''}
              </span>
              <button
                type="button"
                disabled={isResetting}
                onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-full border border-rosebrand-200 bg-white px-4 py-2 text-xs font-semibold text-rosebrand-700 transition-colors hover:bg-rosebrand-50 disabled:opacity-60"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.settings.resetDemo}</span>
              </button>
            </div>
          </div>
        </SectionCard>

        <PrivacySecuritySection />
      </div>
    </MainLayout>
  );
};

