'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { MENU_CATEGORIES, type MenuCategoryId } from '@/src/data/menusAndEvents';
import { CULINARY_IMAGES } from '@/src/lib/culinaryAssets';
import { TIER_PRICING, formatNaira, type PackageTier } from '@/src/config/site';
import type { QuotePrefill } from './QuoteEstimator';

interface AiRecommendation {
  menuTitle: string;
  rationale: string;
  mainDishes: string[];
  sideStations: string[];
  recommendedTier: PackageTier;
  tastingNote: string;
}

interface MenuExplorerProps {
  onApplyToQuote: (prefill: QuotePrefill) => void;
}

export default function MenuExplorer({ onApplyToQuote }: MenuExplorerProps) {
  const [activeTab, setActiveTab] = useState<MenuCategoryId>('item-7-classics');
  const [tierFilter, setTierFilter] = useState<'All' | PackageTier>('All');

  // Gemini AI Taste-Bud Alignment Recommender state
  const [aiOpen, setAiOpen] = useState(false);
  const [aiEvent, setAiEvent] = useState('Wedding Reception');
  const [aiGuests, setAiGuests] = useState(300);
  const [aiVibe, setAiVibe] = useState('Lagos Owambe luxury with diaspora guests');
  const [aiSpice, setAiSpice] = useState<'Mild & Aromatic' | 'Balanced Lagos Warmth' | 'Full Pepper Heat'>(
    'Balanced Lagos Warmth'
  );
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiRecommendation | null>(null);

  const activeCategory =
    MENU_CATEGORIES.find((c) => c.id === activeTab) || MENU_CATEGORIES[0];

  const filteredDishes =
    tierFilter === 'All'
      ? activeCategory.dishes
      : activeCategory.dishes.filter((d) => d.tier === tierFilter);

  const activeImage = CULINARY_IMAGES[activeCategory.imageKey];

  const handleGenerateRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/menu-recommender', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType: aiEvent,
          guestCount: aiGuests,
          crowdVibe: aiVibe,
          spiceLevel: aiSpice,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate recommendation right now.');
      }
      setAiResult(data.recommendation);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Unable to reach menu recommender.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <section id="menus" className="border-t border-[#141210]/10 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#C83E1D]">
              01. Curated Item 7 Architecture
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#141210] sm:text-4xl [text-wrap:balance]">
              Menus engineered for piping-hot service from table one to the after-party.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setAiOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 self-start whitespace-nowrap shrink-0 rounded-lg border border-[#141210]/20 bg-[#141210] px-4 py-2.5 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#C83E1D]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#F4A21D]" />
            {aiOpen ? 'Hide AI Menu Sommelier' : 'AI Taste-Bud Menu Sommelier'}
          </button>
        </div>

        {/* AI Taste-Bud Alignment Panel */}
        <AnimatePresence>
          {aiOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-8 rounded-2xl border border-[#F4A21D]/40 bg-[#141210] p-6 text-[#FAF6F0] sm:p-8"
            >
              <div className="grid gap-8 lg:grid-cols-12">
                <form
                  onSubmit={handleGenerateRecommendation}
                  className="grid gap-4 lg:col-span-5"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#F4A21D]">
                      Taste-Bud Alignment Sommelier
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold">
                      Describe your crowd, get a tailored Item 7 blueprint.
                    </h3>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="ai-event" className="block text-xs text-[#BEB4A7]">
                        Event Type
                      </label>
                      <input
                        id="ai-event"
                        type="text"
                        value={aiEvent}
                        onChange={(e) => setAiEvent(e.target.value)}
                        required
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#1D1A17] px-3 py-2 text-sm text-[#FAF6F0] focus:border-[#F4A21D] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="ai-guests" className="block text-xs text-[#BEB4A7]">
                        Guest Count
                      </label>
                      <input
                        id="ai-guests"
                        type="number"
                        min={20}
                        max={5000}
                        value={aiGuests}
                        onChange={(e) => setAiGuests(Number(e.target.value) || 100)}
                        required
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#1D1A17] px-3 py-2 font-mono-tabular text-sm text-[#FAF6F0] focus:border-[#F4A21D] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="ai-vibe" className="block text-xs text-[#BEB4A7]">
                      Guest Profile &amp; Atmosphere
                    </label>
                    <input
                      id="ai-vibe"
                      type="text"
                      value={aiVibe}
                      onChange={(e) => setAiVibe(e.target.value)}
                      placeholder="e.g. Mix of Lagos elders, young professionals, and UK visitors"
                      required
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#1D1A17] px-3 py-2 text-sm text-[#FAF6F0] focus:border-[#F4A21D] focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="block text-xs text-[#BEB4A7]">Spice Calibration</span>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {(
                        [
                          'Mild & Aromatic',
                          'Balanced Lagos Warmth',
                          'Full Pepper Heat',
                        ] as const
                      ).map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setAiSpice(level)}
                          className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                            aiSpice === level
                              ? 'border-[#F4A21D] bg-[#F4A21D] font-semibold text-[#141210]'
                              : 'border-white/15 text-[#BEB4A7] hover:border-white/35'
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={aiLoading}
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#C83E1D] px-5 py-2.5 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#A83115] disabled:opacity-60"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Composing Menu...
                      </>
                    ) : (
                      'Generate Tailored Item 7 Menu'
                    )}
                  </button>
                </form>

                <div className="flex flex-col justify-center rounded-xl border border-white/10 bg-[#1D1A17] p-5 lg:col-span-7">
                  {aiError && (
                    <div className="rounded-lg border border-[#C83E1D]/60 bg-[#C83E1D]/15 p-4 text-sm text-[#FAF6F0]">
                      <p className="font-semibold">Menu Recommender Unavailable</p>
                      <p className="mt-1 text-xs text-[#BEB4A7]">{aiError}</p>
                    </div>
                  )}

                  {!aiError && !aiResult && !aiLoading && (
                    <div className="text-sm text-[#BEB4A7]">
                      <p className="font-display text-lg text-[#FAF6F0]">
                        Ready to calibrate your menu.
                      </p>
                      <p className="mt-2 leading-relaxed">
                        Tell us who is attending and how your guests handle pepper. Our culinary
                        recommender pairs main rice dishes, regional swallow options, and live
                        small-chops stations into a balanced Item 7 lineup.
                      </p>
                    </div>
                  )}

                  {aiLoading && (
                    <div className="space-y-3 text-sm text-[#BEB4A7]">
                      <p className="font-display text-lg text-[#FAF6F0]">
                        Balancing proteins, spice levels &amp; side dishes...
                      </p>
                      <div className="h-3 w-3/4 rounded bg-white/10" />
                      <div className="h-3 w-2/3 rounded bg-white/10" />
                    </div>
                  )}

                  {aiResult && !aiLoading && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-display text-xl font-semibold text-[#FAF6F0]">
                          {aiResult.menuTitle}
                        </h4>
                        <span className="text-xs font-semibold text-[#F4A21D]">
                          Recommended Tier: {aiResult.recommendedTier}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#BEB4A7]">
                        {aiResult.rationale}
                      </p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <p className="text-xs font-semibold text-[#F4A21D]">Main Dishes</p>
                          <ul className="mt-1.5 space-y-1 text-xs text-[#FAF6F0]">
                            {aiResult.mainDishes.map((dish) => (
                              <li key={dish}>· {dish}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#F4A21D]">
                            Live Stations &amp; Sides
                          </p>
                          <ul className="mt-1.5 space-y-1 text-xs text-[#FAF6F0]">
                            {aiResult.sideStations.map((side) => (
                              <li key={side}>· {side}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <p className="text-xs text-[#BEB4A7]">
                        Tasting Calibration: {aiResult.tastingNote}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          onApplyToQuote({
                            eventType: aiEvent,
                            guestCount: aiGuests,
                            tier: aiResult.recommendedTier,
                            aiMenuNote: `${aiResult.menuTitle} (${aiResult.mainDishes.join(', ')})`,
                          })
                        }
                        className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#C83E1D] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#A83115]"
                      >
                        Load Menu into Quote Estimator
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category Tabs (Perspective-Tilt Menu Feel) */}
        <div className="mt-10 flex flex-col justify-between gap-4 border-b border-[#141210]/10 pb-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Menu Categories">
            {MENU_CATEGORIES.map((category) => {
              const active = category.id === activeTab;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(category.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-[#141210] text-[#FAF6F0]'
                      : 'bg-[#F3EDE3] text-[#5C534A] hover:text-[#141210]'
                  }`}
                >
                  {category.title}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Classic', 'Premium', 'VVIP'] as const).map((tierKey) => (
              <button
                key={tierKey}
                type="button"
                onClick={() => setTierFilter(tierKey)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  tierFilter === tierKey
                    ? 'bg-[#C83E1D] text-[#FAF6F0]'
                    : 'text-[#5C534A] hover:bg-[#F3EDE3] hover:text-[#141210]'
                }`}
              >
                {tierKey === 'All' ? 'All Tiers' : tierKey}
              </button>
            ))}
          </div>
        </div>

        {/* Active Category Content with Perspective-Hinge Transition */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeTab}-${tierFilter}`}
            initial={{ opacity: 0, rotateX: 8, y: 10 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, rotateX: -6, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformPerspective: 1000 }}
            className="mt-8 grid items-stretch gap-8 lg:grid-cols-12"
          >
            {/* Left Culinary Visual */}
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#141210]/10 bg-[#141210] text-[#FAF6F0] lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={activeImage.src}
                  alt={activeImage.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141210] via-[#141210]/20 to-transparent" />
              </div>
              <div className="p-6">
                <h3 className="font-display text-2xl font-semibold text-[#FAF6F0]">
                  {activeCategory.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#BEB4A7]">
                  {activeCategory.subtitle}
                </p>
                <div className="mt-5 border-t border-white/10 pt-4 text-xs text-[#BEB4A7]">
                  <span>Classic {formatNaira(TIER_PRICING.Classic.minPerGuestNgn)}+</span>
                  <span aria-hidden="true"> · </span>
                  <span>Premium {formatNaira(TIER_PRICING.Premium.minPerGuestNgn)}+</span>
                  <span aria-hidden="true"> · </span>
                  <span>VVIP {formatNaira(TIER_PRICING.VVIP.minPerGuestNgn)}+</span>
                </div>
              </div>
            </div>

            {/* Right Dish Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {filteredDishes.map((dish) => (
                <article
                  key={dish.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#141210]/10 bg-white p-6"
                >
                  <div>
                    <div className="text-xs text-[#5C534A]">
                      <span className="font-semibold text-[#C83E1D]">{dish.tier} Tier</span>
                      <span aria-hidden="true"> · </span>
                      <span>{dish.spiceNote}</span>
                    </div>
                    <h4 className="mt-2 font-display text-xl font-semibold text-[#141210]">
                      {dish.name}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C534A]">
                      {dish.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#141210]/8 pt-4">
                    <span className="text-xs text-[#5C534A]">{dish.pairingHint}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onApplyToQuote({
                          tier: dish.tier,
                          aiMenuNote: dish.name,
                        })
                      }
                      className="whitespace-nowrap shrink-0 text-xs font-semibold text-[#C83E1D] hover:underline underline-offset-4"
                    >
                      Quote This
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
