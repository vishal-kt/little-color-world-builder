import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from './usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-4 left-4 z-40 flex items-center gap-2 rounded-2xl bg-amber-600 px-4 py-2 text-sm font-bold text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Offline Mode — Coloring &amp; saving work normally</span>
    </div>
  );
};
