'use client';

import React from 'react';
import Image from 'next/image';
import { SITE_CONFIG } from '@/src/config/site';
import { useOptionalStorefront } from '@/src/context/StorefrontContext';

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
  sm: { width: 44, height: 26, imgClass: 'h-6 w-auto', textClass: 'text-base sm:text-lg' },
  md: {
    width: 60,
    height: 35,
    imgClass: 'h-7 sm:h-9 w-auto',
    textClass: 'text-[17px] sm:text-xl',
  },
  lg: {
    width: 80,
    height: 46,
    imgClass: 'h-10 sm:h-12 w-auto',
    textClass: 'text-xl sm:text-2xl',
  },
} as const;

export default function BrandLogo({
  brandName,
  surface = 'light',
  size = 'md',
  showWordmark = true,
  priority = false,
  className = '',
  wordmarkClassName = '',
}: BrandLogoProps) {
  const storefront = useOptionalStorefront();
  const resolvedBrandName =
    brandName || storefront?.siteSettings.brandName || SITE_CONFIG.brandName;

  const dims = SIZE_MAP[size];
  const src =
    surface === 'dark'
      ? storefront?.siteSettings.logoDarkUrl || SITE_CONFIG.logoDarkUrl
      : storefront?.siteSettings.logoLightUrl || SITE_CONFIG.logoUrl;

  const words = resolvedBrandName.trim().split(/\s+/).filter(Boolean);
  const leadWord = words[0] || 'Chop';
  const accentWords = words.slice(1).join(' ');

  return (
    <span className={`inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 ${className}`}>
      <Image
        src={src}
        alt={`${resolvedBrandName} logo`}
        width={dims.width}
        height={dims.height}
        priority={priority}
        referrerPolicy="no-referrer"
        className={`${dims.imgClass} object-contain`}
      />
      {showWordmark && (
        <span
          className={`inline-flex items-baseline gap-1 font-display font-bold tracking-[-0.03em] whitespace-nowrap shrink-0 ${dims.textClass} ${
            surface === 'dark' ? 'text-[#FAF7F2]' : 'text-[#191817]'
          } ${wordmarkClassName}`}
        >
          <span>{leadWord}</span>
          {accentWords && (
            <span className="relative inline-block">
              <span
                className={`font-display italic font-bold tracking-[-0.02em] pr-0.5 ${
                  surface === 'dark'
                    ? 'text-[#F58220] text-pop-brand'
                    : 'text-fire-gradient-light'
                }`}
              >
                {accentWords}
              </span>
              <span
                aria-hidden="true"
                className={`absolute -bottom-0.5 left-0 right-0.5 h-[2px] rounded-full ${
                  surface === 'dark' ? 'bg-[#F58220]/75' : 'bg-[#C24D00]/55'
                }`}
              />
            </span>
          )}
        </span>
      )}
    </span>
  );
}
