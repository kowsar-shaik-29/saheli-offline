import { LanguageCode } from '../types';
import { parseIsoDateOnly } from '../modules/pregnancy/pregnancyCalculations';

const DATE_LOCALES: Record<LanguageCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
};

export function formatFriendlyDate(isoDate: string): string {
  const parsed = parseIsoDateOnly(isoDate);
  if (!parsed) {
    return isoDate;
  }
  const documentLanguage =
    typeof document !== 'undefined' ? document.documentElement.lang : 'en';
  const language: LanguageCode =
    documentLanguage === 'hi' || documentLanguage === 'kn'
      ? documentLanguage
      : 'en';
  return parsed.toLocaleDateString(DATE_LOCALES[language], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function getCurrentTimestampLabel(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

