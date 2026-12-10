'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, ArrowUpRight, CheckCircle2, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { resolveHubDesignSystem, type LagosLocation } from '@/src/data/lagosLocations';
import { formatNaira } from '@/src/config/site';
import { useStorefront } from '@/src/context/StorefrontContext';
import { getHubDesignSystemConfig } from '@/src/lib/hubDesignSystems';
import SmartImage from './SmartImage';
import StylizedHeadline from './StylizedHeadline';
import TopBar from './TopBar';
import QuoteEstimator, { type QuotePrefill } from './QuoteEstimator';
import GlobalFooter from './GlobalFooter';
import StickyMobileBar from './StickyMobileBar';

interface CityLandingClientProps {
  location: LagosLocation;
}

function CityLandingInner({ location: initialLocation }: CityLandingClientProps) {
  const {
    locations,
    portfolioStudies,
    tierPricing,
    getLocationBySlugLive,
    getLocationsByClusterLive,
    getAssetForSlot,
    buildWhatsAppUrl,
  } = useStorefront();

  const location = getLocationBySlugLive(initialLocation.slug) || initialLocation;
  const designKey = resolveHubDesignSystem(location);
  const theme = getHubDesignSystemConfig(designKey, location.cluster);

  const searchParams = useSearchParams();
  const adMode = searchParams.get('ad') === 'true';
  const [modalOpen, setModalOpen] = useState(false);
  const [quotePrefill, setQuotePrefill] = useState<QuotePrefill | undefined>(undefined);

  const recommendedTier = tierPricing[location.recommendedPackage.tier];
  const siblingLocations = getLocationsByClusterLive(location.cluster).filter(
    (l) => l.slug !== location.slug
  );
  const areaEvents = portfolioStudies.filter(
    (study) =>
      study.locationSlug === location.slug ||
      study.locationName.toLowerCase() === location.name.toLowerCase()
  );

  const heroImageKey =
    location.cluster === 'Island Luxury & Corporate'
      ? 'owambeHospitality'
      : location.cluster === 'Mainland Prime & Owambe'
        ? 'heroJollof'
        : location.cluster === 'West & Commercial Mainland'
          ? 'traditionalSwallow'
          : 'asunGrill';
  const heroImage = getAssetForSlot(heroImageKey, location.heroImageUrl);

  const openModalQuote = (extra?: QuotePrefill) => {
    setQuotePrefill({
      citySlug: location.slug,
      tier: location.recommendedPackage.tier,
      ...extra,
    });
    setModalOpen(true);
  };

  const scrollToEstimator = () => {
    const el = document.getElementById('city-quote-estimator');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else openModalQuote({ tastingSession: true });
  };

  return (
    <div data-hub-design={theme.key} className={`min-h-screen ${theme.pageBg} text-[#191817]`}>
      <TopBar adMode={adMode} onOpenQuote={scrollToEstimator} />

      <main>
        {/* Curated Hub Hero Section Styled via Classification System */}
        <section className={`${theme.heroSectionClass} py-9 sm:py-16`}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-stretch gap-7 sm:gap-10 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-5 sm:gap-6 lg:col-span-6">
                <div>
                  {!adMode && (
                    <nav
                      aria-label="Breadcrumb"
                      className="mb-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#57514B] sm:text-xs"
                    >
                      <Link href="/" className={`hover:${theme.accentTextLight} hover:underline`}>
                        Home
                      </Link>
                      <span aria-hidden="true">/</span>
                      <Link href="/catering" className={`hover:${theme.accentTextLight} hover:underline`}>
                        Lagos {locations.length}-Hub Directory
                      </Link>
                      <span aria-hidden="true">/</span>
                      <span className="font-semibold text-[#191817]">{location.name}</span>
                    </nav>
                  )}

                  <div className={`text-[11px] font-semibold ${theme.accentTextLight} sm:text-xs`}>
                    <span>{theme.name}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{location.cluster}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{location.name}, Lagos</span>
                  </div>

                  <h1
                    className={`mt-2.5 font-display text-[clamp(1.7rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-[#191817] sm:mt-3 [text-wrap:balance] ${theme.headlineItalicClass}`}
                  >
                    <StylizedHeadline
                      text={location.heroHeadline}
                      surface="light"
                      highlightTerms={[location.name, 'Piping Hot', 'Item 7', 'Chop Express']}
                    />
                  </h1>

                  <p className="mt-3 text-sm leading-relaxed text-[#57514B] sm:mt-4 sm:text-base">
                    {location.localIntro}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6 sm:gap-3">
                    <button
                      type="button"
                      onClick={scrollToEstimator}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-bold transition-colors sm:gap-2 sm:px-5 sm:py-3 sm:text-sm ${theme.primaryButtonClass}`}
                    >
                      Get {location.name} Quote
                      <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </button>

                    <a
                      href={buildWhatsAppUrl(
                        `Hello Chop Express! I want to book catering in ${location.name}, Lagos (${location.recommendedPackage.name}).`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:gap-2 sm:px-5 sm:py-3 sm:text-sm ${theme.secondaryButtonClass}`}
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#1B4D3E] sm:h-4 sm:w-4" />
                      WhatsApp {location.name} Desk
                    </a>
                  </div>
                </div>

                {/* Nearby Landmarks & Style System Metadata */}
                <div className={`border-t ${theme.ruleBorder} pt-4 sm:pt-5`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#191817]">
                      Active {location.name} Venues &amp; Corridors Served
                    </p>
                    <span className="font-mono-tabular text-[11px] text-[#57514B]">
                      {theme.classificationBasis}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#57514B] sm:mt-1.5 sm:text-sm">
                    {location.landmarkVenues.join(' · ')}
                  </p>
                </div>
              </div>

              {/* Right Column: Embedded Estimator in Ad Mode OR Local Culinary Proof */}
              <div className="lg:col-span-6">
                {adMode ? (
                  <div id="city-quote-estimator">
                    <QuoteEstimator
                      mode="embedded"
                      prefill={{
                        citySlug: location.slug,
                        tier: location.recommendedPackage.tier,
                      }}
                    />
                  </div>
                ) : (
                  <div
                    className={`flex h-full flex-col justify-between overflow-hidden rounded-2xl border ${theme.showcaseBorder} ${theme.showcaseCardBg} text-[#FAF7F2]`}
                  >
                    <div className="relative min-h-[280px] flex-1">
                      <SmartImage
                        src={heroImage.src}
                        fallbackSrc={heroImage.fallbackSrc}
                        alt={`${location.name} catering — ${heroImage.alt}`}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between text-xs text-[#F58220]">
                        <span>Recommended for {location.name}</span>
                        <span className="font-mono-tabular">
                          From {formatNaira(recommendedTier.minPerGuestNgn)} / guest
                        </span>
                      </div>
                      <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#FAF7F2]">
                        {location.recommendedPackage.name}
                      </h2>
                      <p className={`mt-2 text-sm ${theme.showcaseMutedText}`}>
                        {location.recommendedPackage.highlight}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Local Logistics & Verified Proof Strip */}
        <section className="py-10 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:gap-8 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-4 sm:space-y-6 lg:col-span-7">
              <div className={`${theme.cardClass} p-5 sm:p-8`}>
                <div className={`flex items-center gap-2 text-xs font-semibold ${theme.accentBadgeClass}`}>
                  <ShieldCheck className="h-4 w-4" />
                  <span>{location.name} Dispatch &amp; Gate-Pass Protocol</span>
                </div>
                <h2 className="mt-2 font-display text-xl font-semibold text-[#191817] sm:text-2xl">
                  Built around {location.name} traffic and venue clearance.
                </h2>
                <p className="mt-2.5 text-xs leading-relaxed text-[#57514B] sm:mt-3 sm:text-sm">
                  {location.logisticsNote}
                </p>
              </div>

              {/* Verified Local Testimonial */}
              <div className={`${theme.secondaryCardClass} p-5 sm:p-8`}>
                <p className={`text-xs font-semibold ${theme.accentTextLight}`}>
                  Verified Client Outcome · {location.testimonial.eventType}
                </p>
                <blockquote className="mt-2.5 font-display text-lg font-medium leading-snug text-[#191817] sm:mt-3 sm:text-xl">
                  “{location.testimonial.quote}”
                </blockquote>
                <p className="mt-3 text-xs font-semibold text-[#191817] sm:mt-4 sm:text-sm">
                  — {location.testimonial.author}
                </p>
              </div>

              {/* Local FAQ */}
              <div className={`${theme.cardClass} p-5 sm:p-8`}>
                <p className={`text-xs font-semibold ${theme.accentTextLight}`}>
                  Common Question in {location.name}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#191817] sm:text-xl">
                  {location.localFaq.question}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#57514B] sm:text-sm">
                  {location.localFaq.answer}
                </p>
              </div>
            </div>

            {/* Embedded Quote Estimator (when not already in adMode hero) */}
            <div className="lg:col-span-5">
              {adMode ? (
                <div className={`rounded-2xl border ${theme.showcaseBorder} ${theme.showcaseCardBg} p-6 text-[#FAF7F2] sm:p-8`}>
                  <p className="text-xs font-semibold text-[#F58220]">
                    {location.recommendedPackage.tier} Featured Offer
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold">
                    {location.recommendedPackage.name}
                  </h3>
                  <p className={`mt-2 text-sm ${theme.showcaseMutedText}`}>
                    {location.recommendedPackage.highlight}
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm text-[#FAF7F2]">
                    {recommendedTier.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F58220]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 border-t border-white/10 pt-4 font-mono-tabular text-sm text-[#F58220]">
                    From {formatNaira(recommendedTier.minPerGuestNgn)} per guest (50+ guests)
                  </p>
                </div>
              ) : (
                <div id="city-quote-estimator">
                  <QuoteEstimator
                    mode="embedded"
                    prefill={{
                      citySlug: location.slug,
                      tier: location.recommendedPackage.tier,
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Events Done in This Area (Live Editable from Admin Backend) */}
        {areaEvents.length > 0 && (
          <section className={`border-t ${theme.ruleBorder} py-10 sm:py-16`}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className={`text-xs font-semibold ${theme.accentTextLight}`}>
                    Verified Catering History · {location.name}
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#191817] sm:text-3xl">
                    Recent Events Served in {location.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => openModalQuote({ tastingSession: true })}
                  className="text-xs font-semibold text-[#C24D00] hover:underline"
                >
                  Schedule {location.name} Tasting
                </button>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {areaEvents.map((study) => {
                  const img = getAssetForSlot(study.imageKey, study.imageUrl);
                  return (
                    <article
                      key={study.id}
                      className={`flex flex-col justify-between overflow-hidden ${theme.cardClass}`}
                    >
                      <div>
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#191817]">
                          <SmartImage
                            src={img.src}
                            fallbackSrc={img.fallbackSrc}
                            alt={`${study.title} — ${location.name}`}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover"
                          />
                        </div>
                        <div className="p-5">
                          <div className="text-xs text-[#57514B]">
                            <span className="font-semibold text-[#191817]">{study.eventType}</span>
                            <span aria-hidden="true"> · </span>
                            <span className="font-mono-tabular font-semibold text-[#C24D00]">
                              {study.guestsServed.toLocaleString()} guests
                            </span>
                          </div>
                          <h3 className="mt-1.5 font-display text-lg font-semibold text-[#191817]">
                            {study.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#57514B]">
                            {study.outcomeQuote}
                          </p>
                          {study.menuHighlights.length > 0 && (
                            <p className="mt-3 text-[11px] text-[#57514B]">
                              <span className="font-semibold text-[#191817]">Menu:</span>{' '}
                              {study.menuHighlights.join(' · ')}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className={`flex items-center justify-between border-t ${theme.ruleBorder} px-5 py-3 text-xs`}>
                        <span className="font-mono-tabular text-[#57514B]">{study.serviceWindow}</span>
                        <button
                          type="button"
                          onClick={() =>
                            openModalQuote({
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
                          className="inline-flex items-center gap-1 font-semibold text-[#C24D00] hover:underline"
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
        )}

        {/* Nearby Hubs in Cluster (hidden in ?ad=true Campaign Mode to eliminate exit leaks) */}
        {!adMode && (
          <section className={`border-t ${theme.ruleBorder} ${theme.altSectionBg} py-12`}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <p className={`text-xs font-semibold ${theme.accentTextLight}`}>
                Nearby Lagos Areas in {location.cluster}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {siblingLocations.map((sib) => (
                  <Link
                    key={sib.slug}
                    href={`/catering/${sib.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#191817]/12 bg-white px-3.5 py-2 text-xs font-semibold text-[#191817] transition-colors hover:border-[#F58220] hover:text-[#C24D00]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#C24D00]" />
                    Catering in {sib.name}
                  </Link>
                ))}
                <Link
                  href="/catering"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#191817]/20 bg-[#191817] px-3.5 py-2 text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#F58220] hover:text-[#191817]"
                >
                  View All {locations.length} Lagos Hubs
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>

      <GlobalFooter
        adMode={adMode}
        onOpenQuote={scrollToEstimator}
        onBookTasting={() => openModalQuote({ tastingSession: true })}
      />

      <StickyMobileBar onOpenQuote={scrollToEstimator} areaName={location.name} />

      <QuoteEstimator
        key={JSON.stringify(quotePrefill) || location.slug}
        mode="modal"
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        prefill={
          quotePrefill || {
            citySlug: location.slug,
            tier: location.recommendedPackage.tier,
            tastingSession: true,
          }
        }
      />
    </div>
  );
}

export default function CityLandingClient({ location }: CityLandingClientProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF7F2] px-6 py-20 text-center text-sm text-[#57514B]">
          Loading {location.name} catering experience...
        </div>
      }
    >
      <CityLandingInner location={location} />
    </Suspense>
  );
}
