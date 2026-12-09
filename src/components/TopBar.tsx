'use client';

import React from 'react';
import Link from 'next/link';
import { useStorefront } from '@/src/context/StorefrontContext';
import BrandLogo from './BrandLogo';

interface TopBarProps {
  onOpenQuote: () => void;
  adMode?: boolean;
}

export default function TopBar({ onOpenQuote, adMode = false }: TopBarProps) {
  const { siteSettings } = useStorefront();

  return (
    <header className="sticky top-0 z-40 border-b border-[#191817]/10 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Logo + Wordmark */}
        <Link
          href="/"
          className="whitespace-nowrap shrink-0 transition-transform duration-200 hover:translate-x-0.5"
        >
          <BrandLogo brandName={siteSettings.brandName} surface="light" size="md" priority />
        </Link>

        {/* Zone 2: 4 concise single-line text navigation links (hidden in ?ad=true Campaign Mode) */}
        {!adMode && (
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57514B]"
          >
            <Link
              href="/#menus"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#C24D00] hover:underline underline-offset-4"
            >
              Menus
            </Link>
            <Link
              href="/#events"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#C24D00] hover:underline underline-offset-4"
            >
              Events
            </Link>
            <Link
              href="/catering"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#C24D00] hover:underline underline-offset-4"
            >
              Lagos Hubs
            </Link>
            <Link
              href="/partners"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#C24D00] hover:underline underline-offset-4"
            >
              B2B Partners
            </Link>
          </nav>
        )}

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenQuote}
            className="whitespace-nowrap shrink-0 rounded-lg bg-[#F58220] px-4 py-2 text-xs font-bold text-[#191817] transition-colors duration-200 hover:bg-[#E07010] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F58220]"
          >
            Start 60-Second Quote
          </button>
        </div>
      </div>
    </header>
  );
}
