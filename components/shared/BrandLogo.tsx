'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { HeartPulse } from 'lucide-react';
import { BRAND_CONFIG } from '@/config/brand';

interface BrandLogoProps {
  isDarkMode?: boolean;
  size?: 'sm' | 'md' | 'lg';
  priority?: boolean;
  showLabel?: boolean;
  showTagline?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-8 w-auto',
  md: 'h-10 w-auto',
  lg: 'h-14 w-auto',
};

const LABEL_SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-sm sm:text-base',
  md: 'text-base sm:text-lg',
  lg: 'text-lg sm:text-xl',
};

export function BrandLogo({
  isDarkMode = false,
  size = 'md',
  priority = false,
  showLabel = true,
  showTagline = false,
  className = '',
}: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const badgeClass = isDarkMode
    ? 'inline-flex items-center shrink-0 bg-white/95 rounded-xl px-2 py-1 shadow-sm border border-white/80'
    : 'inline-flex items-center shrink-0 bg-white rounded-xl px-2 py-1 shadow-xs border border-[#d0e3ee]/70';

  return (
    <div className={`inline-flex items-center gap-3 min-w-0 ${className}`}>
      <div className={badgeClass}>
        {!imgFailed ? (
          <Image
            src={BRAND_CONFIG.logo.localSrc}
            alt={BRAND_CONFIG.logo.alt}
            width={BRAND_CONFIG.logo.width}
            height={BRAND_CONFIG.logo.height}
            priority={priority}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`${SIZE_CLASSES[size]} object-contain rounded-lg select-none`}
          />
        ) : (
          <HeartPulse className="w-6 h-6 text-[#1677b3]" />
        )}
      </div>
      {showLabel && (
        <div className="min-w-0 flex flex-col">
          <span
            className={`font-bold tracking-tight leading-tight truncate ${LABEL_SIZE_CLASSES[size]} ${
              isDarkMode ? 'text-[#eaf4f8]' : 'text-[#0f2f42]'
            }`}
          >
            {BRAND_CONFIG.name}
          </span>
          {showTagline && (
            <span
              className={`text-[11px] font-medium leading-tight truncate ${
                isDarkMode ? 'text-[#9eb7c4]' : 'text-[#4e6d7e]'
              }`}
            >
              {BRAND_CONFIG.subTagline}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
