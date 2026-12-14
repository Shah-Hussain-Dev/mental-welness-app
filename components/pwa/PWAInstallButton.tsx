'use client';

import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { BRAND_CONFIG } from '@/config/brand';
import { usePWAInstall } from '@/hooks/usePWAInstall';

interface PWAInstallButtonProps {
  isDarkMode?: boolean;
  variant?: 'compact' | 'card';
}

export function PWAInstallButton({
  isDarkMode = false,
  variant = 'compact',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`min-h-[44px] flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] whitespace-nowrap shrink-0 ${
          variant === 'card'
            ? 'w-full bg-[#1677b3] text-white shadow-md shadow-[#1677b3]/20 hover:bg-[#126396]'
            : 'bg-[#1677b3] text-white shadow-sm hover:bg-[#126396]'
        }`}
      >
        <Download className="w-4 h-4" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`min-h-[44px] flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold border transition-all active:scale-[0.98] whitespace-nowrap shrink-0 ${
            isDarkMode
              ? 'border-[#223a46] bg-[#1a2f39] text-[#eaf2f6] hover:bg-[#223a46]'
              : 'border-[#dce7ee] bg-white text-[#133447] hover:bg-[#eaf2f6]'
          } ${variant === 'card' ? 'w-full' : ''}`}
        >
          <Share className="w-4 h-4 text-[#1677b3]" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl border ${
                isDarkMode
                  ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6]'
                  : 'bg-white border-[#dce7ee] text-[#133447]'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold">Install {BRAND_CONFIG.shortName} on iOS</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#1677b3]/10"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol
                className={`space-y-2.5 text-sm leading-relaxed ${
                  isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                }`}
              >
                <li>
                  1. Tap the <strong>Share</strong> button in your Safari toolbar.
                </li>
                <li>
                  2. Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  3. Tap <strong>Add</strong> to launch {BRAND_CONFIG.name} like a native app.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-2xl bg-[#1677b3] py-3 text-sm font-semibold text-white active:scale-[0.98] transition-transform"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
