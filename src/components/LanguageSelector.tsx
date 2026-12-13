import React, { useRef } from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { LanguageCode } from '../types';

interface LanguageSelectorProps {
  variant?: 'compact' | 'cards';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'compact',
}) => {
  const { language, setLanguage, options, t } = useLanguage();
  const radioRefs = useRef(new Map<LanguageCode, HTMLButtonElement>());

  const handleRadioKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    const direction =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0;
    if (!direction) return;

    event.preventDefault();
    const nextIndex =
      (currentIndex + direction + options.length) % options.length;
    const nextLanguage = options[nextIndex].code;
    setLanguage(nextLanguage);
    radioRefs.current.get(nextLanguage)?.focus();
  };

  if (variant === 'cards') {
    return (
      <div
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        role="radiogroup"
        aria-label={t.accessibility.languageSelection}
      >
        {options.map((opt, index) => {
          const selected = language === opt.code;
          return (
            <button
              key={opt.code}
              type="button"
              role="radio"
              aria-checked={selected}
              onKeyDown={(event) => handleRadioKeyDown(event, index)}
              ref={(element) => {
                if (element) radioRefs.current.set(opt.code, element);
                else radioRefs.current.delete(opt.code);
              }}
              onClick={() => setLanguage(opt.code as LanguageCode)}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all ${selected
                ? 'border-rosebrand-600 bg-rosebrand-50 text-rosebrand-800 shadow-sm ring-2 ring-rosebrand-200'
                : 'border-gray-200 bg-white text-gray-700 hover:border-rosebrand-200 hover:bg-surface-pink'
                }`}
            >
              <div>
                <p className="text-sm font-semibold">{opt.nativeLabel}</p>
                <p className="text-xs text-gray-500">{opt.label}</p>
              </div>
              <span
                className={`h-3 w-3 rounded-full border ${selected
                  ? 'border-rosebrand-600 bg-rosebrand-600'
                  : 'border-gray-300 bg-white'
                  }`}
              />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1 rounded-full border border-rosebrand-100 bg-white p-1 shadow-sm"
      role="group"
      aria-label={t.accessibility.languageSwitcher}
    >
      <Languages className="ml-1.5 h-3.5 w-3.5 text-rosebrand-600" aria-hidden="true" />
      {options.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLanguage(opt.code as LanguageCode)}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${active
              ? 'bg-rosebrand-600 text-white'
              : 'text-gray-600 hover:bg-rosebrand-50 hover:text-rosebrand-700'
              }`}
            aria-pressed={active}
          >
            {opt.nativeLabel}
          </button>
        );
      })}
    </div>
  );
};

