'use client';

import React from 'react';
import Link from 'next/link';

interface TopBarProps {
  onOpenQuote: () => void;
  adMode?: boolean;
}

export default function TopBar({ onOpenQuote, adMode = false }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#141210]/10 bg-[#FAF6F0]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element Brand Wordmark */}
        <Link
          href="/"
          className="font-display text-xl font-bold tracking-tight text-[#141210] whitespace-nowrap shrink-0 transition-transform duration-200 hover:translate-x-0.5"
        >
          Chop Express
        </Link>

        {/* Zone 2: 4 concise single-line text navigation links (hidden in ?ad=true Campaign Mode) */}
        {!adMode && (
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C534A]"
          >
            <Link
              href="/#menus"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#141210] hover:underline underline-offset-4"
            >
              Menus
            </Link>
            <Link
              href="/#events"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#141210] hover:underline underline-offset-4"
            >
              Events
            </Link>
            <Link
              href="/#coverage"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#141210] hover:underline underline-offset-4"
            >
              Lagos Hubs
            </Link>
            <Link
              href="/partners"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#141210] hover:underline underline-offset-4"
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
            className="whitespace-nowrap shrink-0 rounded-lg bg-[#C83E1D] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors duration-200 hover:bg-[#A83115] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E1D]"
          >
            Start 60-Second Quote
          </button>
        </div>
      </div>
    </header>
  );
}
