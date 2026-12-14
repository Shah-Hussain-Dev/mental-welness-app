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
      className={`w-11 h-11 ${
        isDarkMode ? 'bg-[#2a2218] text-[#ece5de]' : 'bg-white/70 text-[#8d654c]'
      } rounded-full flex items-center justify-center active:scale-95 transition-transform shadow-sm ${className}`}
    >
      <ArrowLeft className="w-5 h-5" />
    </button>
  );
}
