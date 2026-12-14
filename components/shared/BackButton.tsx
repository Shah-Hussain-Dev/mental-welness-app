'use client';

import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
  onClick: () => void;
  isDarkMode?: boolean;
  className?: string;
}

export function BackButton({
  onClick,
  isDarkMode = false,
  className = '',
}: BackButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Go back"
      className={`w-11 h-11 border ${
        isDarkMode
          ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6] hover:bg-[#1a2f39]'
          : 'bg-white border-[#dce7ee] text-[#133447] hover:bg-[#eaf2f6]'
      } rounded-full flex items-center justify-center active:scale-95 transition-all shadow-sm ${className}`}
    >
      <ArrowLeft className="w-5 h-5" />
    </button>
  );
}
