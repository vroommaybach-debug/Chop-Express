'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import TopBar from './TopBar';
import GlobalFooter from './GlobalFooter';
import QuoteEstimator, { type QuotePrefill } from './QuoteEstimator';
import SmartImage from './SmartImage';
import StylizedHeadline from './StylizedHeadline';
import {
  LOCATION_CLUSTERS,
  resolveHubDesignSystem,
  type LocationCluster,
} from '@/src/data/lagosLocations';
import {
  HUB_DESIGN_SYSTEMS,
  HUB_DESIGN_SYSTEM_KEYS,
  getHubDesignSystemConfig,
  type HubDesignSystemKey,
} from '@/src/lib/hubDesignSystems';
import { useStorefront } from '@/src/context/StorefrontContext';

function CateringHubInner() {
  const { locations, getLocationsByClusterLive, getAssetForSlot } = useStorefront();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [activeCluster, setActiveCluster] = useState<'All' | LocationCluster>('All');
  const [activeStyle, setActiveStyle] = useState<'All' | HubDesignSystemKey>('All');
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quotePrefill, setQuotePrefill] = useState<QuotePrefill | undefined>(undefined);

  const openQuote = (prefill?: QuotePrefill) => {
    setQuotePrefill(prefill);
    setQuoteOpen(true);
  };

  const clusterFiltered =
    activeCluster === 'All' ? locations : getLocationsByClusterLive(activeCluster);
  const styleFiltered =
    activeStyle === 'All'
      ? clusterFiltered
      : clusterFiltered.filter((loc) => resolveHubDesignSystem(loc) === activeStyle);

  const q = searchQuery.trim().toLowerCase();
  const filtered = q
    ? styleFiltered.filter(
        (loc) =>
          loc.name.toLowerCase().includes(q) ||
          loc.landmarkVenues.some((v) => v.toLowerCase().includes(q)) ||
          loc.cluster.toLowerCase().includes(q)
      )
    : styleFiltered;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#191817]">
      <TopBar onOpenQuote={() => openQuote()} />

      <main>
        <section className="adire-weave-light border-b border-[#191817]/10 py-10 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <nav
              aria-label="Breadcrumb"
              className="mb-3 flex items-center gap-1.5 text-[11px] text-[#57514B] sm:text-xs"
            >
              <Link href="/" className="hover:text-[#C24D00] hover:underline">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#191817]">
                Lagos {locations.length}-Hub Directory
              </span>
            </nav>
            <p className="text-[11px] font-semibold text-[#C24D00] sm:text-xs">
              Lagos-Wide Dispatch · {locations.length} Active Neighborhood Hubs · 4 Curated Design Systems
            </p>
            <h1 className="mt-2 max-w-3xl font-display text-2xl font-bold tracking-tight text-[#191817] sm:text-5xl [text-wrap:balance]">
              <StylizedHeadline
                text="Event Catering & Item 7 Coverage Across Island and Mainland Lagos."
                surface="light"
                highlightTerms={['Item 7 Coverage', 'Island and Mainland Lagos', 'Item 7']}
              />
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#57514B] sm:mt-4 sm:text-base">
              Choose your neighborhood below to inspect local estate clearance notes, curated hub
              architectural styling, recommended Item 7 menus, and direct thermal dispatch availability.
            </p>

            {/* Cluster Filter + Search Bar */}
            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:overflow-visible sm:pb-0">
                {(['All', ...LOCATION_CLUSTERS] as const).map((cluster) => (
                  <button
                    key={cluster}
                    type="button"
                    onClick={() => setActiveCluster(cluster)}
                    className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:px-3.5 sm:py-2 ${
                      activeCluster === cluster
                        ? 'bg-[#F58220] font-bold text-[#191817]'
                        : 'border border-[#191817]/12 bg-white text-[#57514B] hover:text-[#191817]'
                    }`}
                  >
                    {cluster}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57514B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Lekki, Ikeja, Admiralty..."
                  aria-label="Search Lagos neighborhoods"
                  className="w-full rounded-lg border border-[#191817]/15 bg-white py-2 pl-9 pr-3 text-sm text-[#191817] focus:border-[#F58220] focus:outline-none"
                />
              </div>
            </div>

            {/* Design Classification System Filter Row */}
            <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:overflow-visible sm:pb-0">
              <span className="shrink-0 text-[11px] font-semibold text-[#57514B]">
                Design Style:
              </span>
              <button
                type="button"
                onClick={() => setActiveStyle('All')}
                className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  activeStyle === 'All'
                    ? 'bg-[#191817] text-[#FAF7F2]'
                    : 'border border-[#191817]/12 bg-white text-[#57514B] hover:text-[#191817]'
                }`}
              >
                All 4 Systems
              </button>
              {HUB_DESIGN_SYSTEM_KEYS.map((key) => {
                const cfg = HUB_DESIGN_SYSTEMS[key];
                const active = activeStyle === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveStyle(key)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#191817] text-[#FAF7F2]'
                        : 'border border-[#191817]/12 bg-white text-[#57514B] hover:text-[#191817]'
                    }`}
                  >
                    {cfg.name}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {filtered.map((loc) => {
                const theme = getHubDesignSystemConfig(resolveHubDesignSystem(loc), loc.cluster);
                const slotKey =
                  loc.cluster === 'Island Luxury & Corporate'
                    ? 'owambeHospitality'
                    : loc.cluster === 'Mainland Prime & Owambe'
                      ? 'heroJollof'
                      : loc.cluster === 'West & Commercial Mainland'
                        ? 'traditionalSwallow'
                        : 'asunGrill';
                const cardVisual = loc.heroImageUrl
                  ? getAssetForSlot(slotKey, loc.heroImageUrl)
                  : null;

                return (
                  <article
                    key={loc.slug}
                    className={`flex flex-col justify-between overflow-hidden ${theme.cardClass}`}
                  >
                    <div>
                      {cardVisual && (
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#191817]">
                          <SmartImage
                            src={cardVisual.src}
                            fallbackSrc={cardVisual.fallbackSrc}
                            alt={`${loc.name} catering hero`}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="p-4 sm:p-6">
                        <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                          <span className="font-medium text-[#57514B]">{theme.shortLabel}</span>
                          <span className={`font-semibold ${theme.accentBadgeClass}`}>
                            {loc.recommendedPackage.tier}
                          </span>
                        </div>
                        <h2
                          className={`mt-1.5 flex items-center gap-1.5 font-display text-xl font-semibold text-[#191817] sm:mt-2 sm:text-2xl ${theme.headlineItalicClass}`}
                        >
                          <MapPin className={`h-4 w-4 shrink-0 ${theme.accentTextLight}`} />
                          {loc.name}
                        </h2>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#57514B] sm:mt-2 sm:text-sm">
                          {loc.heroHeadline}
                        </p>
                        <p className="mt-2.5 text-[11px] text-[#57514B] sm:mt-3 sm:text-xs">
                          Venues: {loc.landmarkVenues.slice(0, 3).join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className={`mx-4 mb-4 flex items-center justify-between border-t ${theme.ruleBorder} pt-4 text-xs sm:mx-6 sm:mb-6`}>
                      <Link
                        href={`/catering/${loc.slug}`}
                        className={`inline-flex items-center gap-1 font-semibold ${theme.accentTextLight} hover:underline underline-offset-4`}
                      >
                        Catering in {loc.name}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          openQuote({
                            citySlug: loc.slug,
                            tier: loc.recommendedPackage.tier,
                          })
                        }
                        className="font-semibold text-[#191817] hover:text-[#C24D00]"
                      >
                        Quick Quote
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <GlobalFooter
        onOpenQuote={() => openQuote()}
        onBookTasting={() => openQuote({ tastingSession: true })}
      />

      <QuoteEstimator
        key={JSON.stringify(quotePrefill) || 'hub'}
        mode="modal"
        isOpen={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        prefill={quotePrefill}
      />
    </div>
  );
}

export default function CateringHubClient() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF7F2] px-6 py-20 text-center text-sm text-[#57514B]">
          Loading Lagos Catering Hub Directory...
        </div>
      }
    >
      <CateringHubInner />
    </Suspense>
  );
}
