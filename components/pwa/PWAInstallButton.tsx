'use client';

import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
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
            ? 'w-full bg-[#ffb757] text-white shadow-md shadow-[#ffb757]/20 hover:bg-[#ffaa3b]'
            : 'bg-[#ffb757] text-white shadow-sm hover:bg-[#ffaa3b]'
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
              ? 'border-[#ffb757]/30 bg-[#2a2218] text-[#ece5de] hover:bg-[#3a2f1f]'
              : 'border-[#ddc4af] bg-white/80 text-[#8d654c] hover:bg-white'
          } ${variant === 'card' ? 'w-full' : ''}`}
        >
          <Share className="w-4 h-4 text-[#ffb757]" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl ${
                isDarkMode ? 'bg-[#2a2218] text-[#ece5de]' : 'bg-white text-[#8d654c]'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold">Install MindCheck on iOS</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#8d654c]/10"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol
                className={`space-y-2.5 text-sm leading-relaxed ${
                  isDarkMode ? 'text-[#ece5de]/80' : 'text-[#8d654c]/80'
                }`}
              >
                <li>
                  1. Tap the <strong>Share</strong> button in your Safari toolbar.
                </li>
                <li>
                  2. Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  3. Tap <strong>Add</strong> to launch MindCheck like a native app.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-2xl bg-[#ffb757] py-3 text-sm font-semibold text-white active:scale-[0.98] transition-transform"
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
