'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CalendarCheck, ArrowUpRight } from 'lucide-react';
import { type PortfolioCaseStudy } from '@/src/data/menusAndEvents';
import { useStorefront } from '@/src/context/StorefrontContext';
import SmartImage from './SmartImage';
import StylizedHeadline from './StylizedHeadline';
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
  const { portfolioStudies, getAssetForSlot } = useStorefront();
  const [filter, setFilter] = useState<'All' | PortfolioCaseStudy['eventType']>('All');

  const items =
    filter === 'All'
      ? portfolioStudies
      : portfolioStudies.filter((c) => c.eventType === filter);

  return (
    <section id="events" className="border-t border-[#191817]/10 bg-[#F2ECE4] py-11 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold sm:text-xs text-[#C24D00]">
              03. Proof Across Lagos Halls &amp; Estates
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#191817] sm:mt-2 sm:text-4xl [text-wrap:balance]">
              <StylizedHeadline
                text="Real guest counts served piping hot, from 120-seat Ikoyi dinners to 1,200-guest Ikeja galas."
                surface="light"
              />
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onOpenQuote({ tastingSession: true })}
            className="inline-flex items-center gap-2 self-start whitespace-nowrap shrink-0 rounded-lg bg-[#191817] px-4 py-2 text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#F58220] hover:text-[#191817] sm:px-5 sm:py-2.5"
          >
            <CalendarCheck className="h-3.5 w-3.5 text-[#F58220] sm:h-4 sm:w-4" />
            Book a Tasting Session
          </button>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1 no-scrollbar sm:mt-8 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:px-4 sm:py-2 ${
                filter === f
                  ? 'bg-[#F58220] font-bold text-[#191817]'
                  : 'border border-[#191817]/12 bg-white text-[#57514B] hover:text-[#191817]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Case Studies Grid */}
        <div className="mt-6 grid gap-4 sm:mt-8 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((study) => {
            const img = getAssetForSlot(study.imageKey, study.imageUrl);
            return (
              <article
                key={study.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#191817]/10 bg-white"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#191817]">
                    <SmartImage
                      src={img.src}
                      fallbackSrc={img.fallbackSrc}
                      alt={img.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4 sm:p-6">
                    <div className="text-[11px] text-[#57514B] sm:text-xs">
                      <span className="font-semibold text-[#191817]">{study.eventType}</span>
                      <span aria-hidden="true"> · </span>
                      <Link
                        href={`/catering/${study.locationSlug}`}
                        className="hover:text-[#C24D00] hover:underline"
                      >
                        {study.locationName}
                      </Link>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono-tabular font-semibold text-[#C24D00]">
                        {study.guestsServed.toLocaleString()} guests
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-display text-lg font-semibold text-[#191817] sm:mt-2 sm:text-xl">
                      {study.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#57514B] sm:mt-2 sm:text-sm">
                      {study.outcomeQuote}
                    </p>

                    <p className="mt-3 text-[11px] text-[#57514B] sm:mt-4 sm:text-xs">
                      <span className="font-semibold text-[#191817]">Menu:</span>{' '}
                      {study.menuHighlights.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#191817]/10 px-4 py-3 text-xs sm:px-6 sm:py-4">
                  <span className="font-mono-tabular text-[#57514B]">{study.serviceWindow}</span>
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
                    className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 font-semibold text-[#C24D00] hover:underline underline-offset-4"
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
