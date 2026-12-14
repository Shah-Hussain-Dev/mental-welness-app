'use client';

import React from 'react';
import { WifiOff } from 'lucide-react';
import { BRAND_CONFIG } from '@/config/brand';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#13222a] border border-[#1677b3]/45 px-3.5 py-2 text-xs font-medium text-[#eaf2f6] shadow-lg">
      <WifiOff className="w-3.5 h-3.5 text-[#3ea3df]" />
      <span>{BRAND_CONFIG.copy.offlineBanner}</span>
    </div>
  );
}
