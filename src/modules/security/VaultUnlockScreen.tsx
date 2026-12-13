import React, { useState } from 'react';
import { AlertCircle, KeyRound, Lock, ShieldAlert } from 'lucide-react';
import { LogoMark } from '../../assets/LogoMark';
import { LanguageSelector } from '../../components/LanguageSelector';
import { OfflineBadge } from '../../components/OfflineBadge';
import { useLanguage } from '../../hooks/useLanguage';
import { useSaheliData } from '../../hooks/useSaheliData';
import {
  CryptoUnsupportedError,
  InvalidPassphraseError,
} from '../../services/cryptoService';

export const VaultUnlockScreen: React.FC = () => {
  const { t } = useLanguage();
  const { unlockApp, isMigrationInterrupted } = useSaheliData();
  const copy = t.security;

  const [passphrase, setPassphrase] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isUnlocking, setIsUnlocking] = useState(false);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUnlocking) return;

    if (!passphrase) {
      setErrorMsg(copy.errors.wrongPassphrase);
      return;
    }

    setErrorMsg(null);
    setIsUnlocking(true);
    try {
      await unlockApp(passphrase);
      setPassphrase('');
    } catch (err) {
      if (err instanceof CryptoUnsupportedError) {
        setErrorMsg(copy.errors.cryptoUnsupported);
      } else if (err instanceof InvalidPassphraseError) {
        setErrorMsg(copy.errors.wrongPassphrase);
      } else {
        setErrorMsg(copy.errors.wrongPassphrase);
      }
    } finally {
      setIsUnlocking(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg py-6 sm:py-10">
      <div className="rounded-3xl border border-rosebrand-200 bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <LogoMark className="h-10 w-10 shrink-0" />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-rosebrand-600">
                {t.appName}
              </p>
              <OfflineBadge compact />
            </div>
          </div>
          <LanguageSelector variant="compact" />
        </div>

        <div className="mt-6 flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rosebrand-50 text-rosebrand-600">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-gray-900">
              {copy.unlockTitle}
            </h1>
            <p className="mt-0.5 text-xs leading-relaxed text-gray-600">
              {copy.unlockSubtitle}
            </p>
          </div>
        </div>

        {isMigrationInterrupted && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950"
          >
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <div>
              <p className="font-bold">{copy.migrationInterruptedTitle}</p>
              <p className="mt-0.5 leading-relaxed">
                {copy.migrationInterruptedBody}
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleUnlock} noValidate className="mt-6 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="vault-unlock-passphrase"
              className="mb-1.5 block text-xs font-bold text-gray-700"
            >
              {copy.unlockPassphraseLabel}
            </label>
            <input
              id="vault-unlock-passphrase"
              type="password"
              autoComplete="current-password"
              value={passphrase}
              onChange={(e) => {
                setPassphrase(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder={copy.passphrasePlaceholder}
              aria-invalid={Boolean(errorMsg)}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
            />
          </div>

          <button
            type="submit"
            disabled={isUnlocking}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-rosebrand-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-rosebrand-700 disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>
              {isUnlocking
                ? copy.unlockingStatus
                : isMigrationInterrupted
                  ? copy.retryMigrationCta
                  : copy.unlockCta}
            </span>
          </button>
        </form>

        <p className="mt-5 rounded-2xl bg-surface-muted px-4 py-3 text-[11px] leading-relaxed text-gray-600">
          {copy.memoryCaveat}
        </p>
      </div>
    </div>
  );
};

