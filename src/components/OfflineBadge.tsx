import React from 'react';
import { Wifi, WifiOff, CheckCircle2 } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useLanguage } from '../hooks/useLanguage';

interface OfflineBadgeProps {
  compact?: boolean;
}

export const OfflineBadge: React.FC<OfflineBadgeProps> = ({
  compact = false,
}) => {
  const { isOnline, pwaState } = useOnlineStatus();
  const { t } = useLanguage();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
        isOnline
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-amber-300 bg-amber-50 text-amber-900'
      }`}
    >
      {isOnline ? (
        <Wifi className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
      ) : (
        <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-600" />
      )}
      <span className="truncate">
        {compact
          ? isOnline
            ? t.status.compactOnline
            : t.status.compactOffline
          : isOnline
            ? t.status.online
            : t.status.offline}
      </span>
      {!compact && pwaState.offlineReady && (
        <span
          className="ml-1 inline-flex items-center gap-0.5 rounded-full bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700"
          title={t.status.offlineReady}
        >
          <CheckCircle2 className="h-2.5 w-2.5" />
          PWA
        </span>
      )}
    </div>
  );
};

