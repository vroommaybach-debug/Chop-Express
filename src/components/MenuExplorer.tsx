'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { type MenuCategoryId } from '@/src/data/menusAndEvents';
import { formatNaira, type PackageTier } from '@/src/config/site';
import { useStorefront } from '@/src/context/StorefrontContext';
import SmartImage from './SmartImage';
import StylizedHeadline from './StylizedHeadline';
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
  const { menuCategories, tierPricing, getAssetForSlot } = useStorefront();

  const [activeTab, setActiveTab] = useState<MenuCategoryId>('item-7-classics');
  const [tierFilter, setTierFilter] = useState<'All' | PackageTier>('All');

  // Gemini AI Taste-Bud Alignment Recommender state
  const [aiOpen, setAiOpen] = useState(false);
  const [aiEvent, setAiEvent] = useState('Wedding Reception');
  const [aiGuests, setAiGuests] = useState(300);
  const [aiVibe, setAiVibe] = useState('Lagos Owambe luxury with diaspora guests');
  const [aiSpice, setAiSpice] = useState<
    'Mild & Aromatic' | 'Balanced Lagos Warmth' | 'Full Pepper Heat'
  >('Balanced Lagos Warmth');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiRecommendation | null>(null);

  const activeCategory =
    menuCategories.find((c) => c.id === activeTab) || menuCategories[0];

  const filteredDishes =
    tierFilter === 'All'
      ? activeCategory.dishes
      : activeCategory.dishes.filter((d) => d.tier === tierFilter);

  const activeImage = getAssetForSlot(activeCategory.imageKey);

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
      setAiError(err instanceof Error ? err.message : 'Unable to reach menu recommender.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <section id="menus" className="border-t border-[#191817]/10 py-11 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 sm:gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold sm:text-xs text-[#C24D00]">
              01. Curated Item 7 Architecture
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#191817] sm:mt-2 sm:text-4xl [text-wrap:balance]">
              <StylizedHeadline
                text="Menus engineered for piping-hot service from table one to the after-party."
                surface="light"
              />
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setAiOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 self-start whitespace-nowrap shrink-0 rounded-lg border border-[#191817]/20 bg-[#191817] px-3.5 py-2 text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#F58220] hover:text-[#191817] sm:px-4 sm:py-2.5"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#F58220]" />
            {aiOpen ? 'Hide AI Sommelier' : 'AI Taste-Bud Sommelier'}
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
              className="mt-8 rounded-2xl border border-[#F58220]/45 bg-[#191817] p-6 text-[#FAF7F2] sm:p-8"
            >
              <div className="grid gap-8 lg:grid-cols-12">
                <form onSubmit={handleGenerateRecommendation} className="grid gap-4 lg:col-span-5">
                  <div>
                    <p className="text-xs font-semibold text-[#F58220]">
                      Taste-Bud Alignment Sommelier
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold">
                      Describe your crowd, get a tailored Item 7 blueprint.
                    </h3>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="ai-event" className="block text-xs text-[#C5BCB2]">
                        Event Type
                      </label>
                      <input
                        id="ai-event"
                        type="text"
                        value={aiEvent}
                        onChange={(e) => setAiEvent(e.target.value)}
                        required
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#23211F] px-3 py-2 text-sm text-[#FAF7F2] focus:border-[#F58220] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="ai-guests" className="block text-xs text-[#C5BCB2]">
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
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#23211F] px-3 py-2 font-mono-tabular text-sm text-[#FAF7F2] focus:border-[#F58220] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="ai-vibe" className="block text-xs text-[#C5BCB2]">
                      Guest Profile &amp; Atmosphere
                    </label>
                    <input
                      id="ai-vibe"
                      type="text"
                      value={aiVibe}
                      onChange={(e) => setAiVibe(e.target.value)}
                      placeholder="e.g. Mix of Lagos elders, young professionals, and UK visitors"
                      required
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#23211F] px-3 py-2 text-sm text-[#FAF7F2] focus:border-[#F58220] focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="block text-xs text-[#C5BCB2]">Spice Calibration</span>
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
                              ? 'border-[#F58220] bg-[#F58220] font-bold text-[#191817]'
                              : 'border-white/15 text-[#C5BCB2] hover:border-white/35'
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
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#F58220] px-5 py-2.5 text-xs font-bold text-[#191817] transition-colors hover:bg-[#FF9638] disabled:opacity-60"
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

                <div className="flex flex-col justify-center rounded-xl border border-white/10 bg-[#23211F] p-5 lg:col-span-7">
                  {aiError && (
                    <div className="rounded-lg border border-[#F58220]/60 bg-[#F58220]/15 p-4 text-sm text-[#FAF7F2]">
                      <p className="font-semibold">Menu Recommender Unavailable</p>
                      <p className="mt-1 text-xs text-[#C5BCB2]">{aiError}</p>
                    </div>
                  )}

                  {!aiError && !aiResult && !aiLoading && (
                    <div className="text-sm text-[#C5BCB2]">
                      <p className="font-display text-lg text-[#FAF7F2]">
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
                    <div className="space-y-3 text-sm text-[#C5BCB2]">
                      <p className="font-display text-lg text-[#FAF7F2]">
                        Balancing proteins, spice levels &amp; side dishes...
                      </p>
                      <div className="h-3 w-3/4 rounded bg-white/10" />
                      <div className="h-3 w-2/3 rounded bg-white/10" />
                    </div>
                  )}

                  {aiResult && !aiLoading && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-display text-xl font-semibold text-[#FAF7F2]">
                          {aiResult.menuTitle}
                        </h4>
                        <span className="text-xs font-semibold text-[#F58220]">
                          Recommended Tier: {aiResult.recommendedTier}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#C5BCB2]">
                        {aiResult.rationale}
                      </p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <p className="text-xs font-semibold text-[#F58220]">Main Dishes</p>
                          <ul className="mt-1.5 space-y-1 text-xs text-[#FAF7F2]">
                            {aiResult.mainDishes.map((dish) => (
                              <li key={dish}>· {dish}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#F58220]">
                            Live Stations &amp; Sides
                          </p>
                          <ul className="mt-1.5 space-y-1 text-xs text-[#FAF7F2]">
                            {aiResult.sideStations.map((side) => (
                              <li key={side}>· {side}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <p className="text-xs text-[#C5BCB2]">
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
                        className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#F58220] px-4 py-2 text-xs font-bold text-[#191817] transition-colors hover:bg-[#FF9638]"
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

        {/* Category Tabs */}
        <div className="mt-7 flex flex-col justify-between gap-3 border-b border-[#191817]/10 pb-3 sm:mt-10 sm:gap-4 sm:pb-4 lg:flex-row lg:items-center">
          <div
            className="flex gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:overflow-visible sm:pb-0"
            role="tablist"
            aria-label="Menu Categories"
          >
            {menuCategories.map((category) => {
              const active = category.id === activeTab;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(category.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 sm:px-4 sm:py-2 ${
                    active
                      ? 'bg-[#191817] text-[#FAF7F2]'
                      : 'bg-[#F2ECE4] text-[#57514B] hover:text-[#191817]'
                  }`}
                >
                  {category.title}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap sm:overflow-visible">
            {(['All', 'Classic', 'Premium', 'VVIP'] as const).map((tierKey) => (
              <button
                key={tierKey}
                type="button"
                onClick={() => setTierFilter(tierKey)}
                className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors sm:px-3 sm:py-1.5 ${
                  tierFilter === tierKey
                    ? 'bg-[#F58220] font-bold text-[#191817]'
                    : 'text-[#57514B] hover:bg-[#F2ECE4] hover:text-[#191817]'
                }`}
              >
                {tierKey === 'All' ? 'All Tiers' : tierKey}
              </button>
            ))}
          </div>
        </div>

        {/* Active Category Content */}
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
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#191817]/10 bg-[#191817] text-[#FAF7F2] lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <SmartImage
                  src={activeImage.src}
                  fallbackSrc={activeImage.fallbackSrc}
                  alt={activeImage.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#191817] via-[#191817]/20 to-transparent" />
              </div>
              <div className="p-4 sm:p-6">
                <h3 className="font-display text-xl font-semibold text-[#FAF7F2] sm:text-2xl">
                  {activeCategory.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#C5BCB2] sm:mt-2 sm:text-sm">
                  {activeCategory.subtitle}
                </p>
                <div className="mt-4 border-t border-white/10 pt-3.5 text-[11px] text-[#C5BCB2] sm:mt-5 sm:pt-4 sm:text-xs">
                  <span>Classic {formatNaira(tierPricing.Classic.minPerGuestNgn)}+</span>
                  <span aria-hidden="true"> · </span>
                  <span>Premium {formatNaira(tierPricing.Premium.minPerGuestNgn)}+</span>
                  <span aria-hidden="true"> · </span>
                  <span>VVIP {formatNaira(tierPricing.VVIP.minPerGuestNgn)}+</span>
                </div>
              </div>
            </div>

            {/* Right Dish Grid */}
            <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:col-span-7">
              {filteredDishes.map((dish) => (
                <article
                  key={dish.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#191817]/10 bg-white p-4 sm:p-6"
                >
                  <div>
                    <div className="text-[11px] text-[#57514B] sm:text-xs">
                      <span className="font-semibold text-[#C24D00]">{dish.tier} Tier</span>
                      <span aria-hidden="true"> · </span>
                      <span>{dish.spiceNote}</span>
                    </div>
                    <h4 className="mt-1.5 font-display text-lg font-semibold text-[#191817] sm:mt-2 sm:text-xl">
                      {dish.name}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#57514B] sm:mt-2 sm:text-sm">
                      {dish.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#191817]/8 pt-3 sm:mt-5 sm:pt-4">
                    <span className="text-[11px] text-[#57514B] sm:text-xs">{dish.pairingHint}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onApplyToQuote({
                          tier: dish.tier,
                          aiMenuNote: dish.name,
                        })
                      }
                      className="whitespace-nowrap shrink-0 text-xs font-semibold text-[#C24D00] hover:underline underline-offset-4"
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
