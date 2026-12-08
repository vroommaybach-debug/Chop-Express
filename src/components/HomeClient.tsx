'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CalendarCheck, ChevronRight, MapPin } from 'lucide-react';
import TopBar from './TopBar';
import QuoteEstimator, { type QuotePrefill } from './QuoteEstimator';
import MenuExplorer from './MenuExplorer';
import PortfolioGrid from './PortfolioGrid';
import GlobalFooter from './GlobalFooter';
import StickyMobileBar from './StickyMobileBar';
import { CULINARY_IMAGES, type CulinaryImageKey } from '@/src/lib/culinaryAssets';
import {
  LOCATION_CLUSTERS,
  getLocationsByCluster,
  type LocationCluster,
} from '@/src/data/lagosLocations';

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

  const currentPillar =
    ALIGNMENT_PILLARS.find((p) => p.id === activePillar) || ALIGNMENT_PILLARS[0];
  const currentPillarImage = CULINARY_IMAGES[currentPillar.imageKey];
  const clusterLocations = getLocationsByCluster(activeCluster);

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#141210]">
      <TopBar onOpenQuote={() => openQuoteWithPrefill()} />

      <main>
        {/* FULL-IMAGE EDITORIAL HERO — HOT NIGERIAN PARTY DISH */}
        <section className="relative overflow-hidden bg-[#141210] text-[#FAF6F0]">
          <div className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[640px]">
            <Image
              src={CULINARY_IMAGES.heroJollof.src}
              alt={CULINARY_IMAGES.heroJollof.alt}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
              referrerPolicy="no-referrer"
            />
            {/* Measured multi-stop scrim for guaranteed WCAG AA legibility */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#141210]/92 via-[#141210]/70 to-[#141210]/25" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/85 via-transparent to-[#141210]/30" />

            <div className="relative z-10 mx-auto flex min-h-[540px] max-w-7xl flex-col justify-between px-4 py-12 sm:min-h-[600px] sm:px-6 sm:py-16 lg:min-h-[640px] lg:px-8">
              <div className="max-w-2xl pt-4 sm:pt-8">
                <p className="text-xs font-semibold tracking-wide text-[#F4A21D]">
                  Lagos Island &amp; Mainland · Full Party Food Affairs
                </p>

                <h1 className="mt-4 font-display text-[clamp(2.35rem,4.5vw,4.15rem)] font-bold leading-[1.06] tracking-tight text-[#FAF6F0] [text-wrap:balance]">
                  Lagos Item 7 Mastery, Served Piping Hot on Cue.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#FAF6F0]/90 sm:text-lg">
                  Smoky firewood-grade Party Jollof, sizzling Asun &amp; suya grills, live small
                  chops, and uniformed floor crews built for Lagos weddings, milestone Owambes,
                  and corporate summits.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openQuoteWithPrefill()}
                    className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#C83E1D] px-6 py-3.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#A83115]"
                  >
                    Start 60-Second Quote
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openQuoteWithPrefill({ tastingSession: true })}
                    className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-white/30 bg-[#141210]/60 px-5 py-3.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:border-[#F4A21D] hover:text-[#F4A21D]"
                  >
                    <CalendarCheck className="h-4 w-4 text-[#F4A21D]" />
                    Schedule a Tasting
                  </button>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5 text-xs text-[#BEB4A7]">
                <span>
                  Direct Dispatch: Lekki Phase 1 · Victoria Island · Ikeja GRA · Surulere · 22
                  more hubs
                </span>
                <span className="font-mono-tabular font-semibold text-[#F4A21D]">
                  ITEM 7 OG · LAGOS
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4-COLUMN GUEST PROOF METRICS STRIP */}
        <section className="adire-weave-light border-b border-[#141210]/10 bg-[#FAF6F0] py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {PROOF_METRICS.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl border border-[#141210]/10 bg-white p-5"
                >
                  <p className="font-mono-tabular text-3xl font-bold text-[#141210] sm:text-4xl">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#141210]">{metric.label}</p>
                  <p className="mt-0.5 text-xs text-[#5C534A]">{metric.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* KINETIC RIBBON MARQUEE */}
        <div className="border-b border-[#141210]/15 bg-[#141210] py-3.5 text-[#F4A21D] overflow-hidden">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 font-mono-tabular text-xs font-semibold tracking-wider sm:px-6 lg:px-8">
            <span>TASTE-BUD ALIGNED</span>
            <span aria-hidden="true" className="text-[#FAF6F0]/35">·</span>
            <span>LAGOS WIDE · 26 HUBS</span>
            <span aria-hidden="true" className="text-[#FAF6F0]/35">·</span>
            <span>ZERO COLD RICE</span>
            <span aria-hidden="true" className="text-[#FAF6F0]/35">·</span>
            <span>FULL PARTY FOOD AFFAIRS</span>
          </div>
        </div>

        {/* SECTION 01: MENU EXPLORER + GEMINI AI RECOMMENDER */}
        <MenuExplorer onApplyToQuote={(prefill) => openQuoteWithPrefill(prefill)} />

        {/* SECTION 02: TASTE-BUD ALIGNMENT METHODOLOGY + CULINARY VISUALS */}
        <section
          id="methodology"
          className="adire-weave-dark border-t border-white/10 bg-[#141210] py-16 text-[#FAF6F0] sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-stretch gap-12 lg:grid-cols-12">
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-xs font-semibold text-[#F4A21D]">
                  02. The Taste-Bud Alignment Standard
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#FAF6F0] sm:text-4xl [text-wrap:balance]">
                  Why guests remember Chop Express long after the music stops.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#BEB4A7] sm:text-base">
                  Select a pillar below to inspect how Flavor, Timing, and Presentation lock
                  together across every event we manage in Lagos.
                </p>

                <div className="mt-8 space-y-3">
                  {ALIGNMENT_PILLARS.map((pillar) => {
                    const active = activePillar === pillar.id;
                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        onClick={() => setActivePillar(pillar.id)}
                        className={`w-full rounded-xl border p-5 text-left transition-colors ${
                          active
                            ? 'border-[#F4A21D] bg-[#1D1A17]'
                            : 'border-white/10 bg-transparent hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-display text-lg font-semibold text-[#FAF6F0]">
                            <span className="mr-2 font-mono-tabular text-sm text-[#F4A21D]">
                              {pillar.index}
                            </span>
                            {pillar.title}
                          </span>
                          <ChevronRight
                            className={`h-4 w-4 shrink-0 transition-transform ${
                              active ? 'translate-x-1 text-[#F4A21D]' : 'text-[#BEB4A7]'
                            }`}
                          />
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-[#BEB4A7]">
                          {pillar.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#1D1A17] lg:col-span-6">
                <div className="relative min-h-[320px] flex-1">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentPillar.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={currentPillarImage.src}
                        alt={currentPillarImage.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1D1A17] via-transparent to-transparent" />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4 text-xs text-[#BEB4A7]">
                  <span>{currentPillarImage.caption}</span>
                  <button
                    type="button"
                    onClick={() => openQuoteWithPrefill({ tastingSession: true })}
                    className="whitespace-nowrap shrink-0 font-semibold text-[#F4A21D] hover:underline"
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
          className="border-t border-[#141210]/10 bg-[#FAF6F0] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#C83E1D]">
                  04. Island &amp; Mainland Service Directory
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#141210] sm:text-4xl [text-wrap:balance]">
                  Dedicated logistics, estate clearance &amp; hot-box dispatch across 26 Lagos hubs.
                </h2>
              </div>

              <Link
                href="/partners"
                className="inline-flex items-center gap-1.5 self-start whitespace-nowrap shrink-0 rounded-lg bg-[#141210] px-4 py-2.5 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#C83E1D]"
              >
                Visit B2B Partner Portal
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Cluster Filter Tabs */}
            <div className="mt-8 flex flex-wrap gap-2">
              {LOCATION_CLUSTERS.map((cluster) => (
                <button
                  key={cluster}
                  type="button"
                  onClick={() => setActiveCluster(cluster)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    activeCluster === cluster
                      ? 'bg-[#C83E1D] text-[#FAF6F0]'
                      : 'border border-[#141210]/12 bg-white text-[#5C534A] hover:text-[#141210]'
                  }`}
                >
                  {cluster}
                </button>
              ))}
            </div>

            {/* Active Cluster Neighborhood Cards */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {clusterLocations.map((loc) => (
                <Link
                  key={loc.slug}
                  href={`/catering/${loc.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#141210]/10 bg-white p-5 transition-colors hover:border-[#C83E1D]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-display text-lg font-semibold text-[#141210] group-hover:text-[#C83E1D]">
                        <MapPin className="h-4 w-4 shrink-0 text-[#C83E1D]" />
                        {loc.name}
                      </span>
                      <span className="text-xs font-semibold text-[#1B4D3E]">
                        {loc.recommendedPackage.tier}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#5C534A]">
                      {loc.landmarkVenues.slice(0, 3).join(' · ')}
                    </p>
                  </div>

                  <p className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#C83E1D]">
                    Explore {loc.name} Packages
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </p>
                </Link>
              ))}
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
