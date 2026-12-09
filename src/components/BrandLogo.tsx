'use client';

import React from 'react';
import Image from 'next/image';
import { SITE_CONFIG } from '@/src/config/site';

interface BrandLogoProps {
  brandName?: string;
  surface?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  priority?: boolean;
  className?: string;
  wordmarkClassName?: string;
}

const SIZE_MAP = {
  sm: { width: 48, height: 28, imgClass: 'h-7 w-auto', textClass: 'text-lg' },
  md: { width: 62, height: 36, imgClass: 'h-9 w-auto', textClass: 'text-xl' },
  lg: { width: 82, height: 48, imgClass: 'h-12 w-auto', textClass: 'text-2xl' },
} as const;

export default function BrandLogo({
  brandName = SITE_CONFIG.brandName,
  surface = 'light',
  size = 'md',
  showWordmark = true,
  priority = false,
  className = '',
  wordmarkClassName = '',
}: BrandLogoProps) {
  const dims = SIZE_MAP[size];
  const src = surface === 'dark' ? SITE_CONFIG.logoDarkUrl : SITE_CONFIG.logoUrl;

  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${className}`}>
      <Image
        src={src}
        alt={`${brandName} logo`}
        width={dims.width}
        height={dims.height}
        priority={priority}
        referrerPolicy="no-referrer"
        className={`${dims.imgClass} object-contain`}
      />
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-tight whitespace-nowrap shrink-0 ${dims.textClass} ${
            surface === 'dark' ? 'text-[#FAF7F2]' : 'text-[#191817]'
          } ${wordmarkClassName}`}
        >
          {brandName}
        </span>
      )}
    </span>
  );
}
