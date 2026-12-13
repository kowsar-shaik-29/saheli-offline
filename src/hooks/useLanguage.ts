import { LANGUAGE_OPTIONS } from '../services/i18n';
import { useSaheliContext } from '../services/appContext';

export function useLanguage() {
  const { language, setLanguage, t } = useSaheliContext();
  return {
    language,
    setLanguage,
    t,
    options: LANGUAGE_OPTIONS,
  };
}

