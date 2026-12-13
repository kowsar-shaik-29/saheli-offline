import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileCheck,
  KeyRound,
  Lock,
  Shield,
  ShieldAlert,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';
import { StorageQuotaError } from '../../database/indexedDb';
import { useLanguage } from '../../hooks/useLanguage';
import { useSaheliData } from '../../hooks/useSaheliData';
import {
  CryptoUnsupportedError,
  InvalidBackupFileError,
  InvalidPassphraseError,
  MIN_PASSPHRASE_LENGTH,
} from '../../services/cryptoService';
import { BackupImportPreview } from '../../types';

export const PrivacySecuritySection: React.FC = () => {
  const { t } = useLanguage();
  const {
    encryptionEnabled,
    isLocked,
    isMigrationInterrupted,
    autoLockMinutes,
    lastBackupAt,
    lockApp,
    enablePassphraseEncryption,
    updateAutoLockTimeout,
    exportEncryptedBackupFile,
    previewEncryptedBackup,
    confirmRestoreEncryptedBackup,
    clearAllUserHealthData,
  } = useSaheliData();
  const copy = t.security;

  // Passphrase Setup State
  const [showSetup, setShowSetup] = useState(false);
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [setupAutoLock, setSetupAutoLock] = useState<number>(10);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationBanner, setMigrationBanner] = useState<string | null>(null);

  // Encrypted Backup Export State
  const [backupPass, setBackupPass] = useState('');
  const [backupPassConfirm, setBackupPassConfirm] = useState('');
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Backup Import / Restore State
  const [importFileText, setImportFileText] = useState<string | null>(null);
  const [importFileName, setImportFileName] = useState<string>('');
  const [importPass, setImportPass] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [isDecryptingImport, setIsDecryptingImport] = useState(false);
  const [importPreview, setImportPreview] =
    useState<BackupImportPreview | null>(null);
  const [confirmReplaceChecked, setConfirmReplaceChecked] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreSuccessMsg, setRestoreSuccessMsg] = useState<string | null>(
    null
  );

  // Clear All User Data State
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isClearingAll, setIsClearingAll] = useState(false);
  const [clearStatusMsg, setClearStatusMsg] = useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);

  const handleEnableEncryption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isMigrating) return;

    if (newPass.length < MIN_PASSPHRASE_LENGTH) {
      setSetupError(copy.errors.passphraseMinLength);
      return;
    }
    if (newPass !== confirmPass) {
      setSetupError(copy.errors.passphraseMismatch);
      return;
    }

    setSetupError(null);
    setMigrationBanner(null);
    setIsMigrating(true);
    try {
      await enablePassphraseEncryption(newPass, setupAutoLock);
      setNewPass('');
      setConfirmPass('');
      setShowSetup(false);
      setMigrationBanner(copy.migrationSuccess);
    } catch (err) {
      if (err instanceof CryptoUnsupportedError) {
        setSetupError(copy.errors.cryptoUnsupported);
      } else if (err instanceof StorageQuotaError) {
        setSetupError(t.storageErrors.quotaExceeded);
      } else {
        setSetupError(copy.errors.migrationFailed);
      }
    } finally {
      setIsMigrating(false);
    }
  };

  const handleAutoLockChange = async (value: number) => {
    try {
      await updateAutoLockTimeout(value);
    } catch {
      // Handled by global storageError if persistence fails
    }
  };

  const handleExportEncryptedBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isExporting) return;

    if (backupPass.length < MIN_PASSPHRASE_LENGTH) {
      setExportError(copy.errors.backupPassphraseRequired);
      return;
    }
    if (backupPass !== backupPassConfirm) {
      setExportError(copy.errors.passphraseMismatch);
      return;
    }

    setExportError(null);
    setExportSuccess(null);
    setIsExporting(true);
    try {
      const { filename, backupFile } =
        await exportEncryptedBackupFile(backupPass);
      const blob = new Blob([JSON.stringify(backupFile, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);

      setBackupPass('');
      setBackupPassConfirm('');
      setExportSuccess(copy.exportBackupSuccess);
    } catch (err) {
      if (err instanceof CryptoUnsupportedError) {
        setExportError(copy.errors.cryptoUnsupported);
      } else {
        setExportError(t.storageErrors.saveFailed);
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setImportPreview(null);
    setConfirmReplaceChecked(false);
    setRestoreSuccessMsg(null);
    const file = e.target.files?.[0];
    if (!file) {
      setImportFileText(null);
      setImportFileName('');
      return;
    }
    setImportFileName(file.name);
    const text = await file.text();
    setImportFileText(text);
  };

  const handleDecryptPreview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDecryptingImport) return;

    if (!importFileText) {
      setImportError(copy.errors.selectFileFirst);
      return;
    }
    if (!importPass) {
      setImportError(copy.errors.wrongBackupPassphrase);
      return;
    }

    setImportError(null);
    setRestoreSuccessMsg(null);
    setIsDecryptingImport(true);
    try {
      const preview = await previewEncryptedBackup(importFileText, importPass);
      setImportPreview(preview);
      setConfirmReplaceChecked(false);
    } catch (err) {
      if (err instanceof InvalidBackupFileError) {
        setImportError(copy.errors.invalidBackupFile);
      } else if (err instanceof InvalidPassphraseError) {
        setImportError(copy.errors.wrongBackupPassphrase);
      } else {
        setImportError(copy.errors.invalidBackupFile);
      }
    } finally {
      setIsDecryptingImport(false);
    }
  };

  const handleConfirmRestore = async () => {
    if (!importPreview || isRestoring) return;
    if (!confirmReplaceChecked) {
      setImportError(copy.errors.confirmReplaceRequired);
      return;
    }

    setImportError(null);
    setIsRestoring(true);
    try {
      await confirmRestoreEncryptedBackup(importPreview);
      setImportPreview(null);
      setImportPass('');
      setImportFileText(null);
      setImportFileName('');
      setConfirmReplaceChecked(false);
      setRestoreSuccessMsg(copy.restoreSuccess);
    } catch (err) {
      setImportError(
        err instanceof StorageQuotaError
          ? t.storageErrors.quotaExceeded
          : t.storageErrors.saveFailed
      );
    } finally {
      setIsRestoring(false);
    }
  };

  const handleClearAllUserData = async () => {
    if (isClearingAll) return;
    setClearStatusMsg(null);
    setIsClearingAll(true);
    try {
      await clearAllUserHealthData();
      setShowClearConfirm(false);
      setShowSetup(false);
      setMigrationBanner(null);
      setClearStatusMsg({ kind: 'ok', text: copy.clearAllSuccess });
    } catch {
      setClearStatusMsg({ kind: 'err', text: copy.clearAllFailed });
    } finally {
      setIsClearingAll(false);
    }
  };

  const formatTimestamp = (iso?: string) => {
    if (!iso) return copy.neverBackedUp;
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* Main Privacy & Encryption Status Card */}
      <SectionCard
        title={copy.sectionTitle}
        subtitle={copy.sectionSubtitle}
        icon={<Shield className="h-5 w-5" />}
        action={
          encryptionEnabled && !isLocked ? (
            <button
              type="button"
              onClick={lockApp}
              className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rosebrand-700"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.lockNowCta}</span>
            </button>
          ) : undefined
        }
      >
        <div className="space-y-4">
          {migrationBanner && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <span>{migrationBanner}</span>
            </div>
          )}

          {/* Status Diagnostics Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-surface-muted p-4">
              <p className="text-xs text-gray-500">
                {copy.encryptionStatusLabel}
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-gray-900">
                {encryptionEnabled ? (
                  <Lock
                    className="h-4 w-4 text-emerald-600"
                    aria-hidden="true"
                  />
                ) : (
                  <Unlock
                    className="h-4 w-4 text-amber-600"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {isMigrationInterrupted
                    ? copy.statusMigrating
                    : encryptionEnabled
                      ? copy.statusEncrypted
                      : copy.statusDisabled}
                </span>
              </p>
            </div>

            <div className="rounded-2xl bg-surface-muted p-4">
              <p className="text-xs text-gray-500">{copy.lockStatusLabel}</p>
              <p className="mt-1.5 text-sm font-bold text-gray-900">
                {!encryptionEnabled
                  ? copy.statusNotApplicable
                  : isLocked
                    ? copy.statusLocked
                    : copy.statusUnlocked}
              </p>
            </div>

            <div className="rounded-2xl bg-surface-muted p-4">
              <p className="text-xs text-gray-500">{copy.lastBackupLabel}</p>
              <p className="mt-1.5 text-xs font-bold text-gray-900">
                {formatTimestamp(lastBackupAt)}
              </p>
            </div>
          </div>

          {/* Setup Encryption or Configure Auto-Lock */}
          {!encryptionEnabled ? (
            <div className="rounded-2xl border border-rosebrand-100 bg-surface-pink p-4">
              {!showSetup ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-gray-700">
                    <p className="font-bold text-gray-900">{copy.setupTitle}</p>
                    <p className="mt-0.5 leading-relaxed">
                      {copy.setupSubtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSetupError(null);
                      setShowSetup(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rosebrand-700"
                  >
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.enableEncryptionCta}</span>
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleEnableEncryption}
                  noValidate
                  className="space-y-4"
                >
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">
                      {copy.setupTitle}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-gray-600">
                      {copy.setupSubtitle}
                    </p>
                  </div>

                  {setupError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                        aria-hidden="true"
                      />
                      <span>{setupError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="setup-vault-passphrase"
                        className="mb-1 block text-xs font-bold text-gray-700"
                      >
                        {copy.createPassphraseLabel}
                      </label>
                      <input
                        id="setup-vault-passphrase"
                        type="password"
                        autoComplete="new-password"
                        value={newPass}
                        onChange={(e) => {
                          setNewPass(e.target.value);
                          setSetupError(null);
                        }}
                        className="w-full rounded-2xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-rosebrand-500 focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="setup-vault-confirm"
                        className="mb-1 block text-xs font-bold text-gray-700"
                      >
                        {copy.confirmPassphraseLabel}
                      </label>
                      <input
                        id="setup-vault-confirm"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPass}
                        onChange={(e) => {
                          setConfirmPass(e.target.value);
                          setSetupError(null);
                        }}
                        className="w-full rounded-2xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-rosebrand-500 focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="setup-autolock"
                      className="mb-1 block text-xs font-bold text-gray-700"
                    >
                      {copy.autoLockLabel}
                    </label>
                    <select
                      id="setup-autolock"
                      value={setupAutoLock}
                      onChange={(e) => setSetupAutoLock(Number(e.target.value))}
                      className="w-full rounded-2xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-gray-800 focus:border-rosebrand-500 focus:outline-none focus:ring-2 focus:ring-rosebrand-200 sm:w-64"
                    >
                      <option value={1}>{copy.autoLockOptions.m1}</option>
                      <option value={5}>{copy.autoLockOptions.m5}</option>
                      <option value={10}>{copy.autoLockOptions.m10}</option>
                      <option value={15}>{copy.autoLockOptions.m15}</option>
                      <option value={30}>{copy.autoLockOptions.m30}</option>
                      <option value={0}>{copy.autoLockOptions.never}</option>
                    </select>
                  </div>

                  <p className="text-[11px] font-medium text-amber-900">
                    {copy.passphraseHint}
                  </p>

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={isMigrating}
                      onClick={() => {
                        setShowSetup(false);
                        setSetupError(null);
                      }}
                      className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                    >
                      {copy.cancelCta}
                    </button>
                    <button
                      type="submit"
                      disabled={isMigrating}
                      className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-rosebrand-700 disabled:opacity-60"
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {isMigrating
                          ? copy.migratingStatus
                          : copy.submitEnableCta}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="text-xs text-emerald-950">
                <label
                  htmlFor="active-autolock-select"
                  className="block font-bold"
                >
                  {copy.autoLockLabel}
                </label>
              </div>
              <select
                id="active-autolock-select"
                value={autoLockMinutes}
                onChange={(e) =>
                  void handleAutoLockChange(Number(e.target.value))
                }
                className="rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-gray-800 focus:border-rosebrand-500 focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
              >
                <option value={1}>{copy.autoLockOptions.m1}</option>
                <option value={5}>{copy.autoLockOptions.m5}</option>
                <option value={10}>{copy.autoLockOptions.m10}</option>
                <option value={15}>{copy.autoLockOptions.m15}</option>
                <option value={30}>{copy.autoLockOptions.m30}</option>
                <option value={0}>{copy.autoLockOptions.never}</option>
              </select>
            </div>
          )}

          {/* Plain-Language Privacy Explanation */}
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-xs leading-relaxed text-gray-700">
            <p className="font-bold text-gray-900">{copy.privacyExplainTitle}</p>
            <p className="mt-1">{copy.privacyExplainBody}</p>
            <p className="mt-1.5 text-[11px] text-gray-600">
              {copy.memoryCaveat}
            </p>
          </div>
        </div>
      </SectionCard>

      {/* Encrypted Backup & Restore Card */}
      <SectionCard
        title={copy.backupTitle}
        subtitle={copy.backupSubtitle}
        icon={<Download className="h-5 w-5" />}
      >
        <div className="space-y-6">
          {/* Export Encrypted Backup */}
          <form
            onSubmit={handleExportEncryptedBackup}
            noValidate
            className="space-y-3 rounded-2xl border border-rosebrand-100 bg-surface-pink/50 p-4"
          >
            {exportError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
              >
                {exportError}
              </p>
            )}
            {exportSuccess && (
              <p
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800"
              >
                {exportSuccess}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="settings-backup-pass"
                  className="mb-1 block text-xs font-bold text-gray-700"
                >
                  {copy.backupPassphraseLabel}
                </label>
                <input
                  id="settings-backup-pass"
                  type="password"
                  autoComplete="new-password"
                  value={backupPass}
                  onChange={(e) => {
                    setBackupPass(e.target.value);
                    setExportError(null);
                  }}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-rosebrand-500 focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
                />
              </div>

              <div>
                <label
                  htmlFor="settings-backup-confirm"
                  className="mb-1 block text-xs font-bold text-gray-700"
                >
                  {copy.backupPassphraseConfirmLabel}
                </label>
                <input
                  id="settings-backup-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={backupPassConfirm}
                  onChange={(e) => {
                    setBackupPassConfirm(e.target.value);
                    setExportError(null);
                  }}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-rosebrand-500 focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isExporting}
                className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-rosebrand-700 disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.exportEncryptedCta}</span>
              </button>
            </div>
          </form>

          {/* Restore Encrypted Backup */}
          <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                {copy.restoreTitle}
              </h3>
              <p className="mt-0.5 text-xs text-gray-600">
                {copy.restoreSubtitle}
              </p>
            </div>

            {importError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
              >
                {importError}
              </p>
            )}
            {restoreSuccessMsg && (
              <p
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800"
              >
                {restoreSuccessMsg}
              </p>
            )}

            <form
              onSubmit={handleDecryptPreview}
              noValidate
              className="space-y-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="restore-backup-file"
                    className="mb-1 block text-xs font-bold text-gray-700"
                  >
                    {copy.backupFileLabel}
                  </label>
                  <input
                    id="restore-backup-file"
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFileChange}
                    className="block w-full rounded-2xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700 file:mr-3 file:rounded-full file:border-0 file:bg-rosebrand-100 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-rosebrand-700"
                  />
                  {importFileName && (
                    <p className="mt-1 text-[11px] text-gray-500">
                      {importFileName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="restore-backup-pass"
                    className="mb-1 block text-xs font-bold text-gray-700"
                  >
                    {copy.importPassphraseLabel}
                  </label>
                  <input
                    id="restore-backup-pass"
                    type="password"
                    autoComplete="off"
                    value={importPass}
                    onChange={(e) => {
                      setImportPass(e.target.value);
                      setImportError(null);
                    }}
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isDecryptingImport}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-4 py-2 text-xs font-bold text-rosebrand-700 hover:bg-rosebrand-100 disabled:opacity-60"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.decryptPreviewCta}</span>
                </button>
              </div>
            </form>

            {importPreview && (
              <div className="mt-4 space-y-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-gray-800">
                <div className="flex items-center gap-2 font-bold text-amber-950">
                  <FileCheck className="h-4 w-4 text-amber-700" aria-hidden="true" />
                  <span>{copy.previewTitle}</span>
                </div>

                <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded-xl bg-white p-2.5">
                    <dt className="text-[11px] text-gray-500">
                      {copy.previewExportedAt}
                    </dt>
                    <dd className="font-bold text-gray-900">
                      {formatTimestamp(importPreview.bundle.exportedAtIso)}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-white p-2.5">
                    <dt className="text-[11px] text-gray-500">
                      {copy.previewProfile}
                    </dt>
                    <dd className="font-bold text-gray-900">
                      {importPreview.profileName || copy.previewNone}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-white p-2.5">
                    <dt className="text-[11px] text-gray-500">
                      {copy.previewCheckIns}
                    </dt>
                    <dd className="font-bold text-gray-900">
                      {importPreview.bundle.recordCounts.weeklyCheckIns}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-white p-2.5">
                    <dt className="text-[11px] text-gray-500">
                      {copy.previewMedicines}
                    </dt>
                    <dd className="font-bold text-gray-900">
                      {importPreview.bundle.recordCounts.prescribedMedicines}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-white p-2.5">
                    <dt className="text-[11px] text-gray-500">
                      {copy.previewDoseLogs}
                    </dt>
                    <dd className="font-bold text-gray-900">
                      {importPreview.bundle.recordCounts.medicineDoseLogs}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-white p-2.5">
                    <dt className="text-[11px] text-gray-500">
                      {copy.previewAppointments}
                    </dt>
                    <dd className="font-bold text-gray-900">
                      {importPreview.bundle.recordCounts.appointments}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-white p-2.5">
                    <dt className="text-[11px] text-gray-500">
                      {copy.previewQuestions}
                    </dt>
                    <dd className="font-bold text-gray-900">
                      {importPreview.bundle.recordCounts.doctorQuestions}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-white p-2.5">
                    <dt className="text-[11px] text-gray-500">
                      {copy.previewRecords}
                    </dt>
                    <dd className="font-bold text-gray-900">
                      {importPreview.bundle.recordCounts.healthRecords}
                    </dd>
                  </div>
                </dl>

                <p className="font-semibold text-amber-900">
                  {copy.replaceWarning}
                </p>

                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmReplaceChecked}
                    onChange={(e) => {
                      setConfirmReplaceChecked(e.target.checked);
                      setImportError(null);
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-rosebrand-600 focus:ring-rosebrand-500"
                  />
                  <span className="font-semibold text-gray-800">
                    {copy.confirmReplaceLabel}
                  </span>
                </label>

                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    disabled={isRestoring}
                    onClick={() => {
                      setImportPreview(null);
                      setConfirmReplaceChecked(false);
                      setImportError(null);
                    }}
                    className="rounded-full border border-gray-200 bg-white px-4 py-2 font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    {copy.cancelRestoreCta}
                  </button>
                  <button
                    type="button"
                    disabled={isRestoring}
                    onClick={handleConfirmRestore}
                    className="rounded-full bg-rosebrand-600 px-5 py-2 font-bold text-white shadow-sm hover:bg-rosebrand-700 disabled:opacity-60"
                  >
                    {copy.confirmRestoreCta}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </SectionCard>

      {/* Clear All User Data (Completely separate from Reset Demo Data) */}
      <SectionCard
        title={copy.clearAllTitle}
        subtitle={copy.clearAllDesc}
        icon={<Trash2 className="h-5 w-5 text-red-600" />}
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50/70 p-4 text-xs leading-relaxed text-red-950">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
              aria-hidden="true"
            />
            <p>{copy.clearAllDetails}</p>
          </div>

          {clearStatusMsg && (
            <p
              role={clearStatusMsg.kind === 'err' ? 'alert' : 'status'}
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold ${
                clearStatusMsg.kind === 'err'
                  ? 'border border-red-200 bg-red-50 text-red-800'
                  : 'border border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              {clearStatusMsg.text}
            </p>
          )}

          {showClearConfirm ? (
            <div
              role="alertdialog"
              aria-label={copy.clearAllConfirmTitle}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-xs text-red-900"
            >
              <div className="max-w-xl">
                <p className="font-bold">{copy.clearAllConfirmTitle}</p>
                <p className="mt-1 leading-relaxed">{copy.clearAllConfirmBody}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isClearingAll}
                  onClick={() => setShowClearConfirm(false)}
                  className="rounded-full border border-gray-200 bg-white px-4 py-2 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  {copy.cancelCta}
                </button>
                <button
                  type="button"
                  disabled={isClearingAll}
                  onClick={handleClearAllUserData}
                  className="rounded-full bg-red-600 px-4 py-2 font-bold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {copy.clearAllConfirmCta}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setClearStatusMsg(null);
                  setShowClearConfirm(true);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-5 py-2 text-xs font-bold text-red-700 transition-colors hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.clearAllCta}</span>
              </button>
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );
};

