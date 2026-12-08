'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CalendarCheck, ArrowUpRight } from 'lucide-react';
import {
  PORTFOLIO_CASE_STUDIES,
  type PortfolioCaseStudy,
} from '@/src/data/menusAndEvents';
import { CULINARY_IMAGES } from '@/src/lib/culinaryAssets';
import type { QuotePrefill } from './QuoteEstimator';

interface PortfolioGridProps {
  onOpenQuote: (prefill?: QuotePrefill) => void;
}

const FILTERS: Array<'All' | PortfolioCaseStudy['eventType']> = [
  'All',
  'Wedding',
  'Corporate',
  'Owambe',
  'Private Dinner',
];

export default function PortfolioGrid({ onOpenQuote }: PortfolioGridProps) {
  const [filter, setFilter] = useState<'All' | PortfolioCaseStudy['eventType']>('All');

  const items =
    filter === 'All'
      ? PORTFOLIO_CASE_STUDIES
      : PORTFOLIO_CASE_STUDIES.filter((c) => c.eventType === filter);

  return (
    <section id="events" className="border-t border-[#141210]/10 bg-[#F3EDE3] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#C83E1D]">
              03. Proof Across Lagos Halls &amp; Estates
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#141210] sm:text-4xl [text-wrap:balance]">
              Real guest counts served piping hot, from 120-seat Ikoyi dinners to 1,200-guest Ikeja galas.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onOpenQuote({ tastingSession: true })}
            className="inline-flex items-center gap-2 self-start whitespace-nowrap shrink-0 rounded-lg bg-[#141210] px-5 py-2.5 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#C83E1D]"
          >
            <CalendarCheck className="h-4 w-4 text-[#F4A21D]" />
            Book a Tasting Session
          </button>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                filter === f
                  ? 'bg-[#C83E1D] text-[#FAF6F0]'
                  : 'border border-[#141210]/12 bg-white text-[#5C534A] hover:text-[#141210]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Case Studies Grid */}
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((study) => {
            const img = CULINARY_IMAGES[study.imageKey];
            return (
              <article
                key={study.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#141210]/10 bg-white"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141210]">
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 hover:scale-[1.03]"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="p-6">
                    <div className="text-xs text-[#5C534A]">
                      <span className="font-semibold text-[#141210]">{study.eventType}</span>
                      <span aria-hidden="true"> · </span>
                      <Link
                        href={`/catering/${study.locationSlug}`}
                        className="hover:text-[#C83E1D] hover:underline"
                      >
                        {study.locationName}
                      </Link>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono-tabular font-semibold text-[#C83E1D]">
                        {study.guestsServed.toLocaleString()} guests
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-semibold text-[#141210]">
                      {study.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C534A]">
                      {study.outcomeQuote}
                    </p>

                    <p className="mt-4 text-xs text-[#5C534A]">
                      <span className="font-semibold text-[#141210]">Menu:</span>{' '}
                      {study.menuHighlights.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#141210]/10 px-6 py-4 text-xs">
                  <span className="font-mono-tabular text-[#5C534A]">{study.serviceWindow}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenQuote({
                        citySlug: study.locationSlug,
                        guestCount: study.guestsServed,
                        eventType:
                          study.eventType === 'Wedding'
                            ? 'Wedding Reception'
                            : study.eventType === 'Corporate'
                              ? 'Corporate Summit / Town Hall'
                              : study.eventType === 'Private Dinner'
                                ? 'Private Residence Dinner'
                                : 'Milestone Birthday / Owambe',
                      })
                    }
                    className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 font-semibold text-[#C83E1D] hover:underline underline-offset-4"
                  >
                    Quote Similar
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
