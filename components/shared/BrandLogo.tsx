'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { HeartPulse } from 'lucide-react';
import { BRAND_CONFIG } from '@/config/brand';

interface BrandLogoProps {
  isDarkMode?: boolean;
  size?: 'sm' | 'md' | 'lg';
  priority?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-7 w-auto',
  md: 'h-9 w-auto',
  lg: 'h-12 w-auto',
};

export function BrandLogo({
  isDarkMode = false,
  size = 'md',
  priority = false,
  className = '',
}: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const wrapperClass = isDarkMode
    ? 'inline-flex items-center bg-white/95 rounded-2xl px-3 py-1.5 shadow-sm border border-white/80'
    : 'inline-flex items-center';

  return (
    <div className={`${wrapperClass} ${className}`}>
      {!imgFailed ? (
        <Image
          src={BRAND_CONFIG.logo.localSrc}
          alt={BRAND_CONFIG.logo.alt}
          width={BRAND_CONFIG.logo.width}
          height={BRAND_CONFIG.logo.height}
          priority={priority}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`${SIZE_CLASSES[size]} object-contain select-none`}
        />
      ) : (
        <div className="inline-flex items-center gap-2">
          <HeartPulse className="w-6 h-6 text-[#1677b3]" />
          <span className="font-bold tracking-tight text-[#1677b3]">
            yolo<span className="text-[#74a43b]">health</span>
          </span>
        </div>
      )}
    </div>
  );
}
