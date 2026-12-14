'use client';

import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#2a2218] border border-[#ffb757]/40 px-3.5 py-2 text-xs font-medium text-[#ece5de] shadow-lg">
      <WifiOff className="w-3.5 h-3.5 text-[#ffb757]" />
      <span>Offline Mode — Local data stays available</span>
    </div>
  );
}
