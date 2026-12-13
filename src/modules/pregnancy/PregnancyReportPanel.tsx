import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Download,
  FileText,
  Lock,
  Printer,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { LogoMark } from '../../assets/LogoMark';
import { MIN_PASSPHRASE_LENGTH } from '../../services/cryptoService';
import {
  loadDoctorAppointments,
  loadDoctorQuestions,
  loadMedicineDoseLogs,
  loadPrescribedMedicines,
  loadSaheliState,
  loadWeeklyCheckIns,
} from '../../database/indexedDb';
import { useCurrentDateIso } from '../../hooks/useCurrentDateIso';
import { useLanguage } from '../../hooks/useLanguage';
import { useSaheliData } from '../../hooks/useSaheliData';
import {
  DoctorAppointment,
  DoctorQuestion,
  MedicineDoseLog,
  PregnancyProfile,
  PrescribedMedicine,
  WeeklyCheckIn,
} from '../../types';
import { formatFriendlyDate } from '../../utils/dateUtils';
import { addDaysToIsoDate } from './pregnancyCalculations';
import {
  buildPregnancyHealthReport,
  buildReportJsonExportString,
  ReportRangePreset,
  ResolvedReportPeriod,
} from './pregnancyReportBuilder';

interface FreshReportSnapshot {
  pregnancyProfile: PregnancyProfile | null;
  weeklyCheckIns: WeeklyCheckIn[];
  prescribedMedicines: PrescribedMedicine[];
  medicineDoseLogs: MedicineDoseLog[];
  appointments: DoctorAppointment[];
  doctorQuestions: DoctorQuestion[];
}

export const PregnancyReportPanel: React.FC = () => {
  const { t } = useLanguage();
  const {
    state,
    weeklyCheckIns,
    prescribedMedicines,
    medicineDoseLogs,
    appointments,
    doctorQuestions,
    exportEncryptedBackupFile,
  } = useSaheliData();
  const todayIso = useCurrentDateIso();

  const [preset, setPreset] = useState<ReportRangePreset>('all');
  const [customStartDate, setCustomStartDate] = useState<string>(() =>
    addDaysToIsoDate(todayIso, -28)
  );
  const [customEndDate, setCustomEndDate] = useState<string>(() => todayIso);
  const [freshSnapshot, setFreshSnapshot] =
    useState<FreshReportSnapshot | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showEncryptedExportBox, setShowEncryptedExportBox] = useState(false);
  const [backupPass, setBackupPass] = useState('');
  const [backupPassConfirm, setBackupPassConfirm] = useState('');
  const [backupError, setBackupError] = useState<string | null>(null);
  const [isExportingEncrypted, setIsExportingEncrypted] = useState(false);

  const loadLatestFromDatabase = useCallback(async () => {
    setIsRefreshing(true);
    setLoadError(null);
    try {
      const [
        saheliResult,
        latestCheckIns,
        latestMedicines,
        latestDoseLogs,
        latestAppointments,
        latestQuestions,
      ] = await Promise.all([
        loadSaheliState(),
        loadWeeklyCheckIns(),
        loadPrescribedMedicines(),
        loadMedicineDoseLogs(),
        loadDoctorAppointments(),
        loadDoctorQuestions(),
      ]);

      setFreshSnapshot({
        pregnancyProfile: saheliResult.state.pregnancyProfile,
        weeklyCheckIns: latestCheckIns,
        prescribedMedicines: latestMedicines,
        medicineDoseLogs: latestDoseLogs,
        appointments: latestAppointments,
        doctorQuestions: latestQuestions,
      });
    } catch {
      setLoadError(t.storageErrors.loadFailed);
    } finally {
      setIsRefreshing(false);
    }
  }, [t.storageErrors.loadFailed]);

  useEffect(() => {
    void loadLatestFromDatabase();
  }, [loadLatestFromDatabase]);

  // Keep report synchronized if context updates (e.g., first hydration)
  const sourceData: FreshReportSnapshot = useMemo(() => {
    if (freshSnapshot) {
      return freshSnapshot;
    }
    return {
      pregnancyProfile: state.pregnancyProfile,
      weeklyCheckIns,
      prescribedMedicines,
      medicineDoseLogs,
      appointments,
      doctorQuestions,
    };
  }, [
    appointments,
    doctorQuestions,
    freshSnapshot,
    medicineDoseLogs,
    prescribedMedicines,
    state.pregnancyProfile,
    weeklyCheckIns,
  ]);

  const report = useMemo(() => {
    return buildPregnancyHealthReport({
      pregnancyProfile: sourceData.pregnancyProfile,
      weeklyCheckIns: sourceData.weeklyCheckIns,
      prescribedMedicines: sourceData.prescribedMedicines,
      medicineDoseLogs: sourceData.medicineDoseLogs,
      appointments: sourceData.appointments,
      doctorQuestions: sourceData.doctorQuestions,
      filter: {
        preset,
        customStartDate,
        customEndDate,
      },
    });
  }, [customEndDate, customStartDate, preset, sourceData]);

  const formatPeriodSummary = (period: ResolvedReportPeriod): string => {
    if (period.preset === 'all') {
      return t.healthReport.allRecordsPeriod;
    }
    const startLabel = period.startDate
      ? formatFriendlyDate(period.startDate)
      : '—';
    const endLabel = period.endDate ? formatFriendlyDate(period.endDate) : '—';
    return t.healthReport.customPeriodRange
      .replace('{start}', startLabel)
      .replace('{end}', endLabel);
  };

  const handlePrint = () => {
    if (!window.confirm(t.healthReport.plainExportWarning)) return;
    window.print();
  };

  const handleExportJson = () => {
    if (!window.confirm(t.healthReport.plainExportWarning)) return;
    const jsonString = buildReportJsonExportString(
      report,
      t.healthReport.nonDiagnosticBody
    );
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `saheli-pregnancy-report-${report.generatedDateIso}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setExportMessage(t.healthReport.exportSuccess);
    window.setTimeout(() => setExportMessage(null), 3500);
  };

  const handleExportEncryptedBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isExportingEncrypted) return;
    if (backupPass.length < MIN_PASSPHRASE_LENGTH) {
      setBackupError(t.security.errors.backupPassphraseRequired);
      return;
    }
    if (backupPass !== backupPassConfirm) {
      setBackupError(t.security.errors.passphraseMismatch);
      return;
    }
    setBackupError(null);
    setIsExportingEncrypted(true);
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
      setShowEncryptedExportBox(false);
      setExportMessage(t.security.exportBackupSuccess);
      window.setTimeout(() => setExportMessage(null), 4000);
    } catch {
      setBackupError(t.storageErrors.saveFailed);
    } finally {
      setIsExportingEncrypted(false);
    }
  };

  const formatTrimester = (trimester: 1 | 2 | 3): string => {
    if (trimester === 1) return t.healthReport.trimester1;
    if (trimester === 2) return t.healthReport.trimester2;
    return t.healthReport.trimester3;
  };

  const formatRecordedAt = (isoString: string): string => {
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) return isoString;
    return parsed.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const allAppointments = [
    ...report.upcomingAppointments,
    ...report.pastAppointments,
  ];
  const allQuestionsCount =
    report.unansweredQuestions.length + report.discussedQuestions.length;

  return (
    <div className="space-y-6">
      {/* Toolbar (hidden in print) */}
      <div className="print:hidden flex flex-col gap-3 rounded-3xl border border-rosebrand-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/pregnancy"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-rosebrand-700 hover:text-rosebrand-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.healthReport.backToPregnancyCta}</span>
          </Link>
          <h1 className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
            {t.healthReport.pageTitle}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {t.healthReport.pageSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadLatestFromDatabase()}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:border-rosebrand-200 hover:bg-surface-pink disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{t.healthReport.refreshCta}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={!report.period.isValid}
            className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rosebrand-700 disabled:opacity-50"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.healthReport.printPdfCta}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setBackupError(null);
              setShowEncryptedExportBox((prev) => !prev);
            }}
            disabled={!report.period.isValid}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:opacity-50"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.security.exportEncryptedCta}</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            disabled={!report.period.isValid}
            className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-4 py-2 text-xs font-bold text-rosebrand-700 transition-colors hover:bg-rosebrand-100 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.healthReport.exportJsonCta}</span>
          </button>
        </div>
      </div>

      {showEncryptedExportBox && (
        <form
          onSubmit={handleExportEncryptedBackup}
          noValidate
          className="print:hidden space-y-3 rounded-3xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-emerald-950">
              {t.security.exportEncryptedCta}
            </h2>
            <p className="text-[11px] font-medium text-amber-900">
              {t.security.exportPlaintextWarning}
            </p>
          </div>

          {backupError && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
            >
              {backupError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="report-backup-pass"
                className="mb-1 block text-xs font-bold text-gray-700"
              >
                {t.security.backupPassphraseLabel}
              </label>
              <input
                id="report-backup-pass"
                type="password"
                autoComplete="new-password"
                value={backupPass}
                onChange={(e) => {
                  setBackupPass(e.target.value);
                  setBackupError(null);
                }}
                className="w-full rounded-2xl border border-gray-200 bg-white px-3.5 py-2 text-sm focus:border-rosebrand-500 focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
              />
            </div>

            <div>
              <label
                htmlFor="report-backup-confirm"
                className="mb-1 block text-xs font-bold text-gray-700"
              >
                {t.security.backupPassphraseConfirmLabel}
              </label>
              <input
                id="report-backup-confirm"
                type="password"
                autoComplete="new-password"
                value={backupPassConfirm}
                onChange={(e) => {
                  setBackupPassConfirm(e.target.value);
                  setBackupError(null);
                }}
                className="w-full rounded-2xl border border-gray-200 bg-white px-3.5 py-2 text-sm focus:border-rosebrand-500 focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={isExportingEncrypted}
              onClick={() => {
                setShowEncryptedExportBox(false);
                setBackupError(null);
              }}
              className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700"
            >
              {t.security.cancelCta}
            </button>
            <button
              type="submit"
              disabled={isExportingEncrypted}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.security.exportEncryptedCta}</span>
            </button>
          </div>
        </form>
      )}

      {loadError && (
        <div
          role="alert"
          className="print:hidden rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800"
        >
          {loadError}
        </div>
      )}

      {exportMessage && (
        <div
          role="status"
          className="print:hidden rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
        >
          {exportMessage}
        </div>
      )}

      {/* Safety Notice (hidden only if desired, we keep a copy inside printable doc too) */}
      <div className="print:hidden rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
        <div className="flex items-start gap-2.5">
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-bold">{t.healthReport.nonDiagnosticTitle}</p>
            <p className="mt-1 leading-relaxed text-amber-900">
              {t.healthReport.nonDiagnosticBody}
            </p>
            <p className="mt-1.5 font-medium text-amber-800">
              {t.healthReport.printHint} • {t.healthReport.localPrivacyNote}
            </p>
          </div>
        </div>
      </div>

      {/* Date-Range Filter Controls (hidden in print) */}
      <section
        aria-label={t.healthReport.filterTitle}
        className="print:hidden rounded-3xl border border-gray-200 bg-white p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold text-gray-900">
            <Calendar className="h-4 w-4 text-rosebrand-600" aria-hidden="true" />
            <span>{t.healthReport.filterTitle}</span>
          </h2>
          <span className="text-xs font-semibold text-rosebrand-700">
            {t.healthReport.reportingPeriodLabel}:{' '}
            {formatPeriodSummary(report.period)}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              { key: 'all', label: t.healthReport.presets.all },
              { key: '4w', label: t.healthReport.presets.w4 },
              { key: '8w', label: t.healthReport.presets.w8 },
              { key: '12w', label: t.healthReport.presets.w12 },
              { key: 'custom', label: t.healthReport.presets.custom },
            ] as const
          ).map((item) => {
            const active = preset === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setPreset(item.key)}
                aria-pressed={active}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${active
                    ? 'bg-rosebrand-600 text-white shadow-sm'
                    : 'border border-gray-200 bg-gray-50 text-gray-700 hover:border-rosebrand-200 hover:bg-surface-pink'
                  }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {preset === 'custom' && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-gray-700">
                {t.healthReport.fromDateLabel}
              </span>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-rosebrand-500 focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-gray-700">
                {t.healthReport.toDateLabel}
              </span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-rosebrand-500 focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
              />
            </label>
          </div>
        )}

        {!report.period.isValid && report.period.errorKey && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
          >
            {t.healthReport.errors[report.period.errorKey]}
          </p>
        )}
      </section>

      {/* Printable Report Document */}
      <article
        aria-label={t.healthReport.reportDocumentTitle}
        className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
      >
        {/* Document Header */}
        <header className="flex flex-col gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <LogoMark className="h-11 w-11 shrink-0" />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-rosebrand-600">
                {t.appName}
              </p>
              <h2 className="text-lg font-extrabold text-gray-900 sm:text-xl">
                {t.healthReport.reportDocumentTitle}
              </h2>
            </div>
          </div>

          <div className="space-y-1 text-xs text-gray-600 sm:text-right">
            <p>
              <span className="font-semibold text-gray-800">
                {t.healthReport.generatedDateLabel}:{' '}
              </span>
              {formatFriendlyDate(report.generatedDateIso)}
            </p>
            <p>
              <span className="font-semibold text-gray-800">
                {t.healthReport.reportingPeriodLabel}:{' '}
              </span>
              {formatPeriodSummary(report.period)}
            </p>
          </div>
        </header>

        {/* Global Empty State if nothing is saved */}
        {!report.hasAnySavedData && report.period.isValid ? (
          <div className="my-6 rounded-2xl border border-dashed border-rosebrand-200 bg-surface-pink p-6 text-center">
            <FileText
              className="mx-auto h-8 w-8 text-rosebrand-500"
              aria-hidden="true"
            />
            <h3 className="mt-2 text-base font-bold text-gray-900">
              {t.healthReport.emptyAllTitle}
            </h3>
            <p className="mx-auto mt-1 max-w-xl text-xs leading-relaxed text-gray-600">
              {t.healthReport.emptyAllBody}
            </p>
          </div>
        ) : null}

        <div className="mt-6 space-y-8">
          {/* A. Pregnancy Profile */}
          <section className="print-avoid-break space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rosebrand-100 pb-2">
              <h3 className="text-base font-bold text-gray-900">
                {t.healthReport.sectionA}
              </h3>
              <span className="rounded-full bg-rosebrand-50 px-2.5 py-0.5 text-[11px] font-semibold text-rosebrand-700">
                {t.healthReport.userEnteredLabel}
              </span>
            </div>

            {!report.pregnancyProfile ? (
              <p className="rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
                {t.healthReport.profileUnavailable}
              </p>
            ) : (
              <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl bg-gray-50 p-3">
                  <dt className="text-gray-500">
                    {t.healthReport.fullNameLabel}
                  </dt>
                  <dd className="mt-0.5 font-bold text-gray-900">
                    {report.pregnancyProfile.fullName}
                  </dd>
                </div>
                <div className="rounded-xl bg-gray-50 p-3">
                  <dt className="text-gray-500">{t.healthReport.dobLabel}</dt>
                  <dd className="mt-0.5 font-bold text-gray-900">
                    {formatFriendlyDate(report.pregnancyProfile.dateOfBirth)}
                  </dd>
                </div>
                <div className="rounded-xl bg-gray-50 p-3">
                  <dt className="text-gray-500">
                    {t.healthReport.bloodGroupLabel}
                  </dt>
                  <dd className="mt-0.5 font-bold text-gray-900">
                    {report.pregnancyProfile.bloodGroup ||
                      t.healthReport.notProvidedLabel}
                  </dd>
                </div>
                <div className="rounded-xl bg-gray-50 p-3">
                  <dt className="text-gray-500">
                    {t.healthReport.lmpDateLabel}
                  </dt>
                  <dd className="mt-0.5 font-bold text-gray-900">
                    {formatFriendlyDate(report.pregnancyProfile.lmpDate)}
                  </dd>
                </div>
                <div className="rounded-xl bg-gray-50 p-3">
                  <dt className="text-gray-500">
                    {t.healthReport.lmpEddLabel}
                  </dt>
                  <dd className="mt-0.5 font-bold text-gray-900">
                    {report.pregnancyProgress
                      ? formatFriendlyDate(
                        report.pregnancyProgress.lmpEstimatedDueDate
                      )
                      : t.healthReport.notProvidedLabel}
                  </dd>
                </div>
                <div className="rounded-xl bg-gray-50 p-3">
                  <dt className="text-gray-500">
                    {t.healthReport.clinicianEddLabel}
                  </dt>
                  <dd className="mt-0.5 font-bold text-gray-900">
                    {report.pregnancyProfile.clinicianDueDate
                      ? formatFriendlyDate(
                        report.pregnancyProfile.clinicianDueDate
                      )
                      : t.healthReport.notProvidedLabel}
                  </dd>
                </div>
                <div className="rounded-xl bg-rosebrand-50 p-3 sm:col-span-2">
                  <dt className="text-rosebrand-700">
                    {t.healthReport.activeDatingMethodLabel}
                  </dt>
                  <dd className="mt-0.5 font-bold text-rosebrand-900">
                    {report.pregnancyProgress?.dueDateSource === 'clinician'
                      ? t.healthReport.datingMethodClinician
                      : t.healthReport.datingMethodLmp}
                  </dd>
                </div>
                <div className="rounded-xl bg-gray-50 p-3">
                  <dt className="text-gray-500">
                    {t.healthReport.emergencyContactLabel}
                  </dt>
                  <dd className="mt-0.5 font-bold text-gray-900">
                    {report.pregnancyProfile.emergencyContactName ||
                      report.pregnancyProfile.emergencyContactPhone
                      ? [
                        report.pregnancyProfile.emergencyContactName,
                        report.pregnancyProfile.emergencyContactPhone,
                      ]
                        .filter(Boolean)
                        .join(' • ')
                      : t.healthReport.notProvidedLabel}
                  </dd>
                </div>
                {report.pregnancyProfile.additionalNotes && (
                  <div className="rounded-xl bg-gray-50 p-3 sm:col-span-2 lg:col-span-3">
                    <dt className="text-gray-500">
                      {t.healthReport.profileNotesLabel}
                    </dt>
                    <dd className="mt-0.5 text-gray-800">
                      {report.pregnancyProfile.additionalNotes}
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </section>

          {/* B. Pregnancy Progress */}
          <section className="print-avoid-break space-y-3">
            <div className="border-b border-rosebrand-100 pb-2">
              <h3 className="text-base font-bold text-gray-900">
                {t.healthReport.sectionB}
              </h3>
            </div>

            {!report.pregnancyProgress ? (
              <p className="rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
                {t.healthReport.profileUnavailable}
              </p>
            ) : (
              <>
                <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-rosebrand-100 bg-surface-pink p-3">
                    <dt className="text-rosebrand-700">
                      {t.healthReport.gestationalAgeLabel}
                    </dt>
                    <dd className="mt-0.5 text-base font-extrabold text-gray-900">
                      {t.healthReport.weeksDaysFormat
                        .replace(
                          '{weeks}',
                          String(report.pregnancyProgress.completedWeeks)
                        )
                        .replace(
                          '{days}',
                          String(report.pregnancyProgress.remainingDaysInWeek)
                        )}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-white p-3">
                    <dt className="text-gray-500">
                      {t.healthReport.trimesterLabel}
                    </dt>
                    <dd className="mt-0.5 font-bold text-gray-900">
                      {formatTrimester(report.pregnancyProgress.trimester)}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-white p-3">
                    <dt className="text-gray-500">
                      {t.healthReport.activeEddLabel}
                    </dt>
                    <dd className="mt-0.5 font-bold text-gray-900">
                      {formatFriendlyDate(
                        report.pregnancyProgress.activeDueDate
                      )}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-white p-3">
                    <dt className="text-gray-500">
                      {report.pregnancyProgress.isPastDueDate
                        ? t.healthReport.daysPastDueLabel
                        : t.healthReport.daysRemainingLabel}
                    </dt>
                    <dd className="mt-0.5 text-base font-extrabold text-gray-900">
                      {report.pregnancyProgress.isPastDueDate
                        ? report.pregnancyProgress.daysPastDueDate
                        : report.pregnancyProgress.daysRemaining}
                    </dd>
                  </div>
                </dl>
                <p className="text-xs text-gray-500">
                  {t.healthReport.calculationDisclaimer}
                </p>
              </>
            )}
          </section>

          {/* C. Weekly Check-In History */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rosebrand-100 pb-2">
              <h3 className="text-base font-bold text-gray-900">
                {t.healthReport.sectionC}
              </h3>
              <span className="rounded-full bg-rosebrand-50 px-2.5 py-0.5 text-[11px] font-semibold text-rosebrand-700">
                {t.healthReport.userEnteredLabel}
              </span>
            </div>

            {report.weeklyCheckIns.length === 0 ? (
              <p className="rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
                {t.healthReport.checkInsEmpty}
              </p>
            ) : (
              <div className="overflow-x-auto print:overflow-visible">
                <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.dateCol}
                      </th>
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.weekCol}
                      </th>
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.moodCol}
                      </th>
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.energyCol}
                      </th>
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.sleepCol}
                      </th>
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.symptomsCol}
                      </th>
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.notesCol}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {report.weeklyCheckIns.map((checkIn) => {
                      const symptomLabels = checkIn.symptoms.map(
                        (sym) => t.weeklyCheckIn.symptoms[sym]
                      );
                      return (
                        <tr key={checkIn.id} className="align-top">
                          <td className="whitespace-nowrap px-3 py-2 font-semibold text-gray-900">
                            {formatFriendlyDate(checkIn.checkInDate)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 font-semibold text-rosebrand-700">
                            {t.weeklyCheckIn.weekUnit} {checkIn.pregnancyWeek}
                          </td>
                          <td className="px-3 py-2 text-gray-800">
                            {t.weeklyCheckIn.moods[checkIn.mood]}
                          </td>
                          <td className="px-3 py-2 text-gray-800">
                            {t.weeklyCheckIn.energyLevels[checkIn.energyLevel]}
                          </td>
                          <td className="px-3 py-2 text-gray-800">
                            {t.weeklyCheckIn.sleepQualities[checkIn.sleepQuality]}
                          </td>
                          <td className="px-3 py-2 text-gray-800">
                            <span>{symptomLabels.join(', ')}</span>
                            {checkIn.symptomDescription ? (
                              <span className="mt-0.5 block text-[11px] text-gray-500">
                                {checkIn.symptomDescription}
                              </span>
                            ) : null}
                          </td>
                          <td className="px-3 py-2 text-gray-600">
                            {checkIn.notes || '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* D. Symptom Trends */}
          <section className="print-avoid-break space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rosebrand-100 pb-2">
              <h3 className="text-base font-bold text-gray-900">
                {t.healthReport.sectionD}
              </h3>
              <span className="text-xs font-semibold text-gray-600">
                {t.healthReport.includedCheckInsLabel}:{' '}
                {report.symptomTrends.totalCheckIns}
              </span>
            </div>

            {report.symptomTrends.totalCheckIns === 0 ? (
              <p className="rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
                {t.healthReport.trendsEmpty}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-gray-200 p-4">
                  <h4 className="text-xs font-bold text-gray-900">
                    {t.healthReport.symptomFreqHeading}
                  </h4>
                  {report.symptomTrends.symptomFrequencies.length === 0 ? (
                    <p className="mt-2 text-xs text-gray-500">
                      {t.symptomTrends.noSymptomsRecorded}
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5 text-xs">
                      {report.symptomTrends.symptomFrequencies.map((item) => (
                        <li
                          key={item.symptom}
                          className="flex items-center justify-between text-gray-700"
                        >
                          <span>{t.weeklyCheckIn.symptoms[item.symptom]}</span>
                          <span className="font-bold text-gray-900">
                            {item.count} ({item.percentage}%)
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-2xl border border-gray-200 p-4 space-y-3">
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">
                      {t.healthReport.moodDistHeading}
                    </h4>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {report.symptomTrends.moodDistribution
                        .filter((d) => d.count > 0)
                        .map((item) => (
                          <span
                            key={item.key}
                            className="rounded-full bg-rosebrand-50 px-2.5 py-0.5 text-[11px] font-semibold text-rosebrand-800"
                          >
                            {t.weeklyCheckIn.moods[item.key]}: {item.count} (
                            {item.percentage}%)
                          </span>
                        ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-900">
                      {t.healthReport.energyDistHeading}
                    </h4>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {report.symptomTrends.energyDistribution
                        .filter((d) => d.count > 0)
                        .map((item) => (
                          <span
                            key={item.key}
                            className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold text-gray-800"
                          >
                            {t.weeklyCheckIn.energyLevels[item.key]}:{' '}
                            {item.count} ({item.percentage}%)
                          </span>
                        ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-900">
                      {t.healthReport.sleepDistHeading}
                    </h4>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {report.symptomTrends.sleepDistribution
                        .filter((d) => d.count > 0)
                        .map((item) => (
                          <span
                            key={item.key}
                            className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold text-gray-800"
                          >
                            {t.weeklyCheckIn.sleepQualities[item.key]}:{' '}
                            {item.count} ({item.percentage}%)
                          </span>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* E. Prescription Records */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rosebrand-100 pb-2">
              <h3 className="text-base font-bold text-gray-900">
                {t.healthReport.sectionE}
              </h3>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                {t.healthReport.userEnteredPrescriptionBadge}
              </span>
            </div>

            {report.prescribedMedicines.length === 0 ? (
              <p className="rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
                {t.healthReport.medicinesEmpty}
              </p>
            ) : (
              <div className="overflow-x-auto print:overflow-visible">
                <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.medicineCol}
                      </th>
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.dosageCol}
                      </th>
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.frequencyCol}
                      </th>
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.datesCol}
                      </th>
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.statusCol}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {report.prescribedMedicines.map((med) => (
                      <tr key={med.id} className="align-top">
                        <td className="px-3 py-2 font-bold text-gray-900">
                          <span>{med.medicineName}</span>
                          {med.prescribingClinician ? (
                            <span className="mt-0.5 block text-[11px] font-normal text-gray-500">
                              {med.prescribingClinician}
                            </span>
                          ) : null}
                          {med.prescriptionNotes ? (
                            <span className="mt-0.5 block text-[11px] font-normal text-gray-500">
                              {med.prescriptionNotes}
                            </span>
                          ) : null}
                        </td>
                        <td className="px-3 py-2 text-gray-800">
                          {med.dosageInstructions}
                        </td>
                        <td className="px-3 py-2 text-gray-800">
                          <span>{t.medicines.frequencies[med.frequency]}</span>
                          {med.reminderTimes.length > 0 ? (
                            <span className="mt-0.5 block text-[11px] text-gray-500">
                              {med.reminderTimes.join(', ')}
                            </span>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-gray-700">
                          {formatFriendlyDate(med.startDate)}
                          {med.endDate
                            ? ` → ${formatFriendlyDate(med.endDate)}`
                            : ''}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 font-semibold">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] ${med.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-gray-100 text-gray-600'
                              }`}
                          >
                            {med.status === 'active'
                              ? t.medicines.statusActive
                              : t.medicines.statusDiscontinued}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* F. Medicine Dose History */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rosebrand-100 pb-2">
              <h3 className="text-base font-bold text-gray-900">
                {t.healthReport.sectionF}
              </h3>
              <span className="rounded-full bg-rosebrand-50 px-2.5 py-0.5 text-[11px] font-semibold text-rosebrand-700">
                {t.healthReport.userEnteredLabel}
              </span>
            </div>

            {report.medicineDoseLogs.length === 0 ? (
              <p className="rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
                {t.healthReport.doseLogsEmpty}
              </p>
            ) : (
              <div className="overflow-x-auto print:overflow-visible">
                <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.doseScheduledCol}
                      </th>
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.doseSnapshotCol}
                      </th>
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.doseActionCol}
                      </th>
                      <th className="px-3 py-2 font-bold">
                        {t.healthReport.doseRecordedAtCol}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {report.medicineDoseLogs.map((log) => (
                      <tr key={log.id} className="align-top">
                        <td className="whitespace-nowrap px-3 py-2 font-semibold text-gray-900">
                          {formatFriendlyDate(log.scheduledDate)} •{' '}
                          {log.scheduledTime}
                        </td>
                        <td className="px-3 py-2 text-gray-800">
                          <span className="font-bold text-gray-900">
                            {log.medicineNameSnapshot}
                          </span>
                          <span className="block text-[11px] text-gray-600">
                            {log.dosageSnapshot}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 font-semibold text-gray-900">
                          {t.medicines.doseActions[log.action]}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-gray-600">
                          {formatRecordedAt(log.recordedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* G. Doctor Appointments */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rosebrand-100 pb-2">
              <h3 className="text-base font-bold text-gray-900">
                {t.healthReport.sectionG}
              </h3>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                {t.healthReport.userEnteredConsultationBadge}
              </span>
            </div>

            {allAppointments.length === 0 ? (
              <p className="rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
                {t.healthReport.appointmentsEmpty}
              </p>
            ) : (
              <div className="space-y-4">
                {[
                  {
                    heading: t.healthReport.upcomingAppointmentsHeading,
                    items: report.upcomingAppointments,
                  },
                  {
                    heading: t.healthReport.pastAppointmentsHeading,
                    items: report.pastAppointments,
                  },
                ]
                  .filter((group) => group.items.length > 0)
                  .map((group) => (
                    <div key={group.heading} className="space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-gray-600">
                        {group.heading}
                      </h4>
                      {group.items.map((appt) => (
                        <div
                          key={appt.id}
                          className="print-avoid-break rounded-2xl border border-gray-200 p-4 text-xs space-y-2"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-gray-900">
                                {appt.title}
                              </p>
                              <p className="text-gray-600">
                                {formatFriendlyDate(appt.appointmentDate)} •{' '}
                                {appt.appointmentTime} •{' '}
                                {t.appointments.types[appt.appointmentType]}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${appt.status === 'completed'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : appt.status === 'cancelled'
                                    ? 'bg-gray-100 text-gray-600'
                                    : 'bg-rosebrand-50 text-rosebrand-700'
                                }`}
                            >
                              {t.appointments.statuses[appt.status]}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 gap-2 text-gray-700 sm:grid-cols-2">
                            <p>
                              <span className="font-semibold">
                                {t.healthReport.clinicianClinicLabel}:{' '}
                              </span>
                              {appt.clinicianName} ({appt.clinicName})
                            </p>
                            <p>
                              <span className="font-semibold">
                                {t.healthReport.locationLabel}:{' '}
                              </span>
                              {appt.location}
                            </p>
                          </div>

                          {appt.personalNotes ? (
                            <p className="text-gray-600">
                              <span className="font-semibold text-gray-700">
                                {t.healthReport.notesCol}:{' '}
                              </span>
                              {appt.personalNotes}
                            </p>
                          ) : null}

                          {appt.consultationNotes ? (
                            <div className="rounded-xl bg-gray-50 p-3 space-y-1">
                              <p className="font-bold text-gray-800">
                                {t.healthReport.consultationNotesHeading}
                              </p>
                              {appt.consultationNotes.summary ? (
                                <p>
                                  <span className="font-semibold">
                                    {t.healthReport.summaryFieldLabel}:{' '}
                                  </span>
                                  {appt.consultationNotes.summary}
                                </p>
                              ) : null}
                              {appt.consultationNotes.clinicianObservations ? (
                                <p>
                                  <span className="font-semibold">
                                    {t.healthReport.observationsFieldLabel}:{' '}
                                  </span>
                                  {
                                    appt.consultationNotes
                                      .clinicianObservations
                                  }
                                </p>
                              ) : null}
                              {appt.consultationNotes.recommendations ? (
                                <p>
                                  <span className="font-semibold">
                                    {t.healthReport.recommendationsFieldLabel}:{' '}
                                  </span>
                                  {appt.consultationNotes.recommendations}
                                </p>
                              ) : null}
                              {appt.consultationNotes.followUpInstructions ? (
                                <p>
                                  <span className="font-semibold">
                                    {t.healthReport.followUpFieldLabel}:{' '}
                                  </span>
                                  {
                                    appt.consultationNotes
                                      .followUpInstructions
                                  }
                                </p>
                              ) : null}
                              {appt.consultationNotes.nextAppointmentDate ? (
                                <p>
                                  <span className="font-semibold">
                                    {t.healthReport.nextVisitFieldLabel}:{' '}
                                  </span>
                                  {formatFriendlyDate(
                                    appt.consultationNotes.nextAppointmentDate
                                  )}
                                </p>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ))}
              </div>
            )}
          </section>

          {/* H. Questions for Healthcare Professional */}
          <section className="print-avoid-break space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rosebrand-100 pb-2">
              <h3 className="text-base font-bold text-gray-900">
                {t.healthReport.sectionH}
              </h3>
              <span className="rounded-full bg-rosebrand-50 px-2.5 py-0.5 text-[11px] font-semibold text-rosebrand-700">
                {t.healthReport.userEnteredLabel}
              </span>
            </div>

            {allQuestionsCount === 0 ? (
              <p className="rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
                {t.healthReport.questionsEmpty}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4">
                  <h4 className="text-xs font-bold text-amber-900">
                    {t.healthReport.unansweredHeading} (
                    {report.unansweredQuestions.length})
                  </h4>
                  {report.unansweredQuestions.length === 0 ? (
                    <p className="mt-2 text-xs text-gray-500">—</p>
                  ) : (
                    <ul className="mt-2 space-y-2 text-xs text-gray-800">
                      {report.unansweredQuestions.map((q) => (
                        <li key={q.id} className="rounded-lg bg-white p-2.5">
                          <p className="font-semibold">{q.questionText}</p>
                          {q.appointmentTitle ? (
                            <p className="mt-0.5 text-[11px] text-gray-500">
                              {t.healthReport.questionAppointmentLabel}:{' '}
                              {q.appointmentTitle} (
                              {formatFriendlyDate(q.appointmentDate)})
                            </p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
                  <h4 className="text-xs font-bold text-emerald-900">
                    {t.healthReport.discussedHeading} (
                    {report.discussedQuestions.length})
                  </h4>
                  {report.discussedQuestions.length === 0 ? (
                    <p className="mt-2 text-xs text-gray-500">—</p>
                  ) : (
                    <ul className="mt-2 space-y-2 text-xs text-gray-800">
                      {report.discussedQuestions.map((q) => (
                        <li key={q.id} className="rounded-lg bg-white p-2.5">
                          <p className="font-semibold">{q.questionText}</p>
                          {q.appointmentTitle ? (
                            <p className="mt-0.5 text-[11px] text-gray-500">
                              {t.healthReport.questionAppointmentLabel}:{' '}
                              {q.appointmentTitle} (
                              {formatFriendlyDate(q.appointmentDate)})
                            </p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Printable Footer Disclaimer */}
        <footer className="mt-8 border-t border-gray-200 pt-4 text-[11px] leading-relaxed text-gray-500">
          <p className="font-bold text-gray-700">
            {t.healthReport.nonDiagnosticTitle}
          </p>
          <p className="mt-0.5">{t.healthReport.nonDiagnosticBody}</p>
        </footer>
      </article>
    </div>
  );
};

