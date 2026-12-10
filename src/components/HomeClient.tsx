'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CalendarCheck, ChevronRight, MapPin } from 'lucide-react';
import TopBar from './TopBar';
import QuoteEstimator, { type QuotePrefill } from './QuoteEstimator';
import MenuExplorer from './MenuExplorer';
import PortfolioGrid from './PortfolioGrid';
import GlobalFooter from './GlobalFooter';
import StickyMobileBar from './StickyMobileBar';
import SmartImage from './SmartImage';
import StylizedHeadline from './StylizedHeadline';
import { type CulinaryImageKey } from '@/src/lib/culinaryAssets';
import { LOCATION_CLUSTERS, type LocationCluster } from '@/src/data/lagosLocations';
import { useStorefront } from '@/src/context/StorefrontContext';

type AlignmentPillar = 'flavor' | 'timing' | 'presentation';

const ALIGNMENT_PILLARS: Array<{
  id: AlignmentPillar;
  index: string;
  title: string;
  summary: string;
  imageKey: CulinaryImageKey;
}> = [
  {
    id: 'flavor',
    index: '01.',
    title: 'Flavor Calibration',
    summary:
      'Every Jollof cauldron, Ayamase pot, and suya rub is calibrated to your exact guest profile during a private Taste-Bud Alignment tasting.',
    imageKey: 'asunGrill',
  },
  {
    id: 'timing',
    index: '02.',
    title: 'Thermal Dispatch Timing',
    summary:
      'Insulated vans leave our Mainland and Island hubs to arrive 90 minutes before seating—zero cold rice, zero waiting on traffic.',
    imageKey: 'owambeHospitality',
  },
  {
    id: 'presentation',
    index: '03.',
    title: 'Uniformed Floor Presentation',
    summary:
      'Trained floor captains, matte-brass chafing displays, and synchronized wave service keep VIP tables and rear canopies served equally fast.',
    imageKey: 'smallChops',
  },
];

const PROOF_METRICS = [
  { value: '500+', label: 'Lagos Events Served', detail: 'Weddings, Owambes & Summits' },
  { value: '2,000+', label: 'Single-Event Capacity', detail: 'Synchronized Wave Service' },
  { value: '26', label: 'Lagos Dispatch Hubs', detail: 'Island & Mainland Coverage' },
  { value: '90m', label: 'Pre-Seating Arrival SLA', detail: 'Thermal-Locked Hot Delivery' },
];

export default function HomeClient() {
  const { siteSettings, locations, getAssetForSlot, getLocationsByClusterLive } = useStorefront();

  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quotePrefill, setQuotePrefill] = useState<QuotePrefill | undefined>(undefined);
  const [activePillar, setActivePillar] = useState<AlignmentPillar>('flavor');
  const [activeCluster, setActiveCluster] = useState<LocationCluster>(
    'Island Luxury & Corporate'
  );

  const openQuoteWithPrefill = (prefill?: QuotePrefill) => {
    setQuotePrefill(prefill);
    setQuoteOpen(true);
  };

  const dynamicMetrics = [
    PROOF_METRICS[0],
    PROOF_METRICS[1],
    {
      value: String(locations.length),
      label: 'Lagos Dispatch Hubs',
      detail: 'Island & Mainland Coverage',
    },
    PROOF_METRICS[3],
  ];
  const currentPillar =
    ALIGNMENT_PILLARS.find((p) => p.id === activePillar) || ALIGNMENT_PILLARS[0];
  const heroVisual = getAssetForSlot('heroJollof', siteSettings.heroImageUrl);
  const currentPillarImage = getAssetForSlot(currentPillar.imageKey);
  const clusterLocations = getLocationsByClusterLive(activeCluster);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#191817]">
      <TopBar onOpenQuote={() => openQuoteWithPrefill()} />

      <main>
        {/* FULL-IMAGE EDITORIAL HERO — HOT NIGERIAN PARTY DISH */}
        <section className="relative overflow-hidden bg-[#191817] text-[#FAF7F2]">
          <div className="relative min-h-[430px] sm:min-h-[580px] lg:min-h-[640px]">
            <SmartImage
              src={heroVisual.src}
              fallbackSrc={heroVisual.fallbackSrc}
              alt={heroVisual.alt}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
            {/* Measured multi-stop scrim for guaranteed WCAG AA legibility */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#191817]/92 via-[#191817]/74 to-[#191817]/28" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#191817]/88 via-transparent to-[#191817]/32" />

            <div className="relative z-10 mx-auto flex min-h-[430px] max-w-7xl flex-col justify-between px-4 py-8 sm:min-h-[580px] sm:px-6 sm:py-16 lg:min-h-[640px] lg:px-8">
              <div className="max-w-2xl pt-2 sm:pt-8">
                <p className="text-[11px] font-semibold tracking-wide text-[#F58220] sm:text-xs">
                  {siteSettings.heroEyebrow}
                </p>

                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-2.5 font-display text-[clamp(1.75rem,4.5vw,4.15rem)] font-bold leading-[1.07] tracking-tight text-[#FAF7F2] text-pop-cream sm:mt-4 [text-wrap:balance]"
                >
                  <StylizedHeadline text={siteSettings.heroHeadline} surface="dark" />
                </motion.h1>

                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#FAF7F2]/90 sm:mt-5 sm:text-lg">
                  {siteSettings.heroSubheadline}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => openQuoteWithPrefill()}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#F58220] px-3.5 py-2 text-xs font-bold text-[#191817] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FF9638] sm:gap-2 sm:px-6 sm:py-3.5 sm:text-sm"
                  >
                    Start 60-Second Quote
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openQuoteWithPrefill({ tastingSession: true })}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/30 bg-[#191817]/65 px-3.5 py-2 text-xs font-semibold text-[#FAF7F2] transition-colors hover:border-[#F58220] hover:text-[#F58220] sm:gap-2 sm:px-5 sm:py-3.5 sm:text-sm"
                  >
                    <CalendarCheck className="h-3.5 w-3.5 text-[#F58220] sm:h-4 sm:w-4" />
                    Schedule a Tasting
                  </button>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3.5 text-[11px] text-[#C5BCB2] sm:mt-10 sm:gap-4 sm:pt-5 sm:text-xs">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                  <span>Direct Dispatch:</span>
                  <Link href="/catering/lekki-phase-1" className="hover:text-[#F58220] hover:underline">
                    Lekki Phase 1
                  </Link>
                  <span aria-hidden="true">·</span>
                  <Link href="/catering/victoria-island" className="hover:text-[#F58220] hover:underline">
                    Victoria Island
                  </Link>
                  <span aria-hidden="true">·</span>
                  <Link href="/catering/ikeja-gra" className="hover:text-[#F58220] hover:underline">
                    Ikeja GRA
                  </Link>
                  <span aria-hidden="true">·</span>
                  <Link href="/catering/surulere" className="hover:text-[#F58220] hover:underline">
                    Surulere
                  </Link>
                  <span aria-hidden="true">·</span>
                  <Link href="/catering" className="font-semibold text-[#FAF7F2] hover:text-[#F58220] hover:underline">
                    {Math.max(0, locations.length - 4)} more hubs
                  </Link>
                </div>
                <span className="font-mono-tabular font-semibold text-[#F58220]">
                  ITEM 7 OG · LAGOS
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4-COLUMN GUEST PROOF METRICS STRIP */}
        <section className="adire-weave-light border-b border-[#191817]/10 bg-[#FAF7F2] py-7 sm:py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {dynamicMetrics.map((metric, idx) => (
                <div
                  key={metric.label}
                  className="rounded-xl border border-[#191817]/10 bg-white p-3.5 transition-transform duration-200 hover:-translate-y-0.5 sm:p-5"
                >
                  <p
                    className={`font-mono-tabular text-2xl font-bold sm:text-4xl ${
                      idx === 0 ? 'text-fire-gradient-light' : 'text-[#191817]'
                    }`}
                  >
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#191817] sm:text-sm">
                    {metric.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#57514B] sm:text-xs">{metric.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* KINETIC RIBBON MARQUEE */}
        <div className="border-b border-[#191817]/15 bg-[#191817] py-3 text-[#F58220] overflow-hidden sm:py-3.5">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 font-mono-tabular text-[10px] font-semibold tracking-wider sm:gap-4 sm:px-6 sm:text-xs lg:px-8">
            <span>TASTE-BUD ALIGNED</span>
            <span aria-hidden="true" className="text-[#FAF7F2]/35">·</span>
            <span>LAGOS WIDE · {locations.length} HUBS</span>
            <span aria-hidden="true" className="text-[#FAF7F2]/35">·</span>
            <span>ZERO COLD RICE</span>
            <span aria-hidden="true" className="text-[#FAF7F2]/35">·</span>
            <span>FULL PARTY FOOD AFFAIRS</span>
          </div>
        </div>

        {/* SECTION 01: MENU EXPLORER + GEMINI AI RECOMMENDER */}
        <MenuExplorer onApplyToQuote={(prefill) => openQuoteWithPrefill(prefill)} />

        {/* SECTION 02: TASTE-BUD ALIGNMENT METHODOLOGY + CULINARY VISUALS */}
        <section
          id="methodology"
          className="adire-weave-dark border-t border-white/10 bg-[#191817] py-12 text-[#FAF7F2] sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-stretch gap-8 sm:gap-12 lg:grid-cols-12">
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-xs font-semibold text-[#F58220]">
                  02. The Taste-Bud Alignment Standard
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#FAF7F2] text-pop-cream sm:text-4xl [text-wrap:balance]">
                  <StylizedHeadline
                    text="Why guests remember Chop Express long after the music stops."
                    surface="dark"
                  />
                </h2>
                <p className="mt-3 text-xs leading-relaxed text-[#C5BCB2] sm:mt-4 sm:text-base">
                  Select a pillar below to inspect how Flavor, Timing, and Presentation lock
                  together across every event we manage in Lagos.
                </p>

                <div className="mt-6 space-y-2.5 sm:mt-8 sm:space-y-3">
                  {ALIGNMENT_PILLARS.map((pillar) => {
                    const active = activePillar === pillar.id;
                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        onClick={() => setActivePillar(pillar.id)}
                        className={`w-full rounded-xl border p-4 text-left transition-colors sm:p-5 ${
                          active
                            ? 'border-[#F58220] bg-[#23211F]'
                            : 'border-white/10 bg-transparent hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-display text-base font-semibold text-[#FAF7F2] sm:text-lg">
                            <span className="mr-2 font-mono-tabular text-xs text-[#F58220] sm:text-sm">
                              {pillar.index}
                            </span>
                            {pillar.title}
                          </span>
                          <ChevronRight
                            className={`h-4 w-4 shrink-0 transition-transform ${
                              active ? 'translate-x-1 text-[#F58220]' : 'text-[#C5BCB2]'
                            }`}
                          />
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#C5BCB2] sm:mt-2 sm:text-sm">
                          {pillar.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#23211F] lg:col-span-6">
                <div className="relative min-h-[240px] flex-1 sm:min-h-[320px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentPillar.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="absolute inset-0"
                    >
                      <SmartImage
                        src={currentPillarImage.src}
                        fallbackSrc={currentPillarImage.fallbackSrc}
                        alt={currentPillarImage.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#23211F] via-transparent to-transparent" />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-3 text-[11px] text-[#C5BCB2] sm:px-6 sm:py-4 sm:text-xs">
                  <span>{currentPillarImage.caption}</span>
                  <button
                    type="button"
                    onClick={() => openQuoteWithPrefill({ tastingSession: true })}
                    className="whitespace-nowrap shrink-0 font-semibold text-[#F58220] hover:underline"
                  >
                    Book Tasting Session
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 03: FILTERABLE PORTFOLIO PROOF GALLERY */}
        <PortfolioGrid onOpenQuote={(prefill) => openQuoteWithPrefill(prefill)} />

        {/* SECTION 04: LAGOS 26-HUB DISPATCH COVERAGE DIRECTORY */}
        <section
          id="coverage"
          className="border-t border-[#191817]/10 bg-[#FAF7F2] py-12 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#C24D00]">
                  04. Island &amp; Mainland Service Directory
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#191817] sm:text-4xl [text-wrap:balance]">
                  <StylizedHeadline
                    text={`Dedicated logistics, estate clearance & hot-box dispatch across ${locations.length} Lagos hubs.`}
                    surface="light"
                    highlightTerms={[`${locations.length} Lagos hubs`, 'hot-box dispatch']}
                  />
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-start">
                <Link
                  href="/catering"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#191817]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#191817] transition-colors hover:border-[#F58220] sm:px-4 sm:py-2.5"
                >
                  All {locations.length} Hubs
                </Link>
                <Link
                  href="/partners"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#191817] px-3.5 py-2 text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#F58220] hover:text-[#191817] sm:px-4 sm:py-2.5"
                >
                  Visit B2B Partner Portal
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Cluster Filter Tabs (Single-row scroll on mobile, wrap on sm+) */}
            <div className="no-scrollbar mt-6 flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:mt-8 sm:flex-wrap">
              {LOCATION_CLUSTERS.map((cluster) => (
                <button
                  key={cluster}
                  type="button"
                  onClick={() => setActiveCluster(cluster)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:px-4 ${
                    activeCluster === cluster
                      ? 'bg-[#F58220] font-bold text-[#191817]'
                      : 'border border-[#191817]/12 bg-white text-[#57514B] hover:text-[#191817]'
                  }`}
                >
                  {cluster}
                </button>
              ))}
            </div>

            {/* Active Cluster Neighborhood Cards */}
            <div className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {clusterLocations.map((loc) => (
                <Link
                  key={loc.slug}
                  href={`/catering/${loc.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#191817]/10 bg-white p-4 transition-colors hover:border-[#F58220] sm:p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-display text-base font-semibold text-[#191817] group-hover:text-[#C24D00] sm:text-lg">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C24D00] sm:h-4 sm:w-4" />
                        {loc.name}
                      </span>
                      <span className="text-[11px] font-semibold text-[#1B4D3E] sm:text-xs">
                        {loc.recommendedPackage.tier}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#57514B] sm:mt-2">
                      {loc.landmarkVenues.slice(0, 3).join(' · ')}
                    </p>
                  </div>

                  <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#C24D00] sm:mt-4">
                    Explore {loc.name} Packages
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </p>
                </Link>
              ))}
            </div>

            {/* Complete 26-Hub Crawlable Main-Body Index */}
            <div className="mt-8 rounded-2xl border border-[#191817]/10 bg-white p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#191817]/10 pb-3">
                <p className="text-xs font-semibold text-[#191817]">
                  Complete Lagos {locations.length}-Hub Quick Directory
                </p>
                <Link
                  href="/catering"
                  className="text-xs font-semibold text-[#C24D00] hover:underline"
                >
                  Open Interactive {locations.length}-Hub Finder
                </Link>
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-[#57514B]">
                {locations.map((loc) => (
                  <li key={loc.slug}>
                    <Link
                      href={`/catering/${loc.slug}`}
                      className="transition-colors hover:text-[#C24D00] hover:underline underline-offset-4"
                    >
                      {loc.name} Catering
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <GlobalFooter
        onOpenQuote={() => openQuoteWithPrefill()}
        onBookTasting={() => openQuoteWithPrefill({ tastingSession: true })}
      />

      <StickyMobileBar onOpenQuote={() => openQuoteWithPrefill()} />

      <QuoteEstimator
        key={JSON.stringify(quotePrefill) || 'default'}
        mode="modal"
        isOpen={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        prefill={quotePrefill}
      />
    </div>
  );
}
