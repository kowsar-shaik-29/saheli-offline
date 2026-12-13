import { useEffect, useState } from 'react';
import { getTodayIsoDate } from '../modules/pregnancy/pregnancyCalculations';

/**
 * Returns the current local calendar date (YYYY-MM-DD) and automatically
 * refreshes on window focus, tab visibility change, and across midnight.
 */
export function useCurrentDateIso(): string {
  const [todayIso, setTodayIso] = useState<string>(() => getTodayIsoDate());

  useEffect(() => {
    const syncDate = () => {
      const next = getTodayIsoDate();
      setTodayIso((prev) => (prev === next ? prev : next));
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncDate();
      }
    };

    window.addEventListener('focus', syncDate);
    document.addEventListener('visibilitychange', handleVisibility);

    // Check every minute so long-running open tabs roll over cleanly at midnight
    const intervalId = window.setInterval(syncDate, 60 * 1000);

    return () => {
      window.removeEventListener('focus', syncDate);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.clearInterval(intervalId);
    };
  }, []);

  return todayIso;
}

