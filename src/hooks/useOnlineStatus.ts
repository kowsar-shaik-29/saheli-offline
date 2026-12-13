import { useEffect, useState } from 'react';
import {
  initPwaService,
  PwaRegistrationState,
  subscribePwaState,
} from '../services/pwaService';

export interface OnlineStatusResult {
  isOnline: boolean;
  pwaState: PwaRegistrationState;
}

export function useOnlineStatus(): OnlineStatusResult {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [pwaState, setPwaState] = useState<PwaRegistrationState>({
    offlineReady: false,
    needRefresh: false,
    supported: typeof navigator !== 'undefined' && 'serviceWorker' in navigator,
  });

  useEffect(() => {
    initPwaService();
    const unsubscribe = subscribePwaState(setPwaState);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { isOnline, pwaState };
}

