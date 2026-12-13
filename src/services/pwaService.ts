import { registerSW } from 'virtual:pwa-register';

export interface PwaRegistrationState {
  offlineReady: boolean;
  needRefresh: boolean;
  supported: boolean;
}

type PwaListener = (state: PwaRegistrationState) => void;

let currentState: PwaRegistrationState = {
  offlineReady: false,
  needRefresh: false,
  supported: typeof navigator !== 'undefined' && 'serviceWorker' in navigator,
};

const listeners = new Set<PwaListener>();
let updateServiceWorkerFn: ((reloadPage?: boolean) => Promise<void>) | null =
  null;
let initialized = false;

function notify() {
  listeners.forEach((listener) => listener({ ...currentState }));
}

export function initPwaService(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if (!('serviceWorker' in navigator)) {
    currentState = { ...currentState, supported: false };
    notify();
    return;
  }

  try {
    updateServiceWorkerFn = registerSW({
      immediate: true,
      onOfflineReady() {
        currentState = { ...currentState, offlineReady: true };
        notify();
      },
      onNeedRefresh() {
        currentState = { ...currentState, needRefresh: true };
        notify();
      },
    });
  } catch {
    // Service worker registration may not be active in pure dev mode
  }
}

export function subscribePwaState(listener: PwaListener): () => void {
  listeners.add(listener);
  listener({ ...currentState });
  return () => {
    listeners.delete(listener);
  };
}

export async function triggerPwaUpdate(): Promise<void> {
  if (updateServiceWorkerFn) {
    await updateServiceWorkerFn(true);
  }
}

