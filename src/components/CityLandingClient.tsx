'use client';

import React, { Suspense, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import type { LagosLocation } from '@/src/data/lagosLocations';
import { getLocationsByCluster } from '@/src/data/lagosLocations';
import { CULINARY_IMAGES } from '@/src/lib/culinaryAssets';
import { TIER_PRICING, buildWhatsAppLink, formatNaira } from '@/src/config/site';
import TopBar from './TopBar';
import QuoteEstimator from './QuoteEstimator';
import GlobalFooter from './GlobalFooter';
import StickyMobileBar from './StickyMobileBar';

interface CityLandingClientProps {
  location: LagosLocation;
}

function CityLandingInner({ location }: CityLandingClientProps) {
  const searchParams = useSearchParams();
  const adMode = searchParams.get('ad') === 'true';
  const [modalOpen, setModalOpen] = useState(false);

  const recommendedTier = TIER_PRICING[location.recommendedPackage.tier];
  const siblingLocations = getLocationsByCluster(location.cluster).filter(
    (l) => l.slug !== location.slug
  );

  const heroImage =
    location.cluster === 'Island Luxury & Corporate'
      ? CULINARY_IMAGES.owambeHospitality
      : location.cluster === 'Mainland Prime & Owambe'
        ? CULINARY_IMAGES.heroJollof
        : location.cluster === 'West & Commercial Mainland'
          ? CULINARY_IMAGES.traditionalSwallow
          : CULINARY_IMAGES.asunGrill;

  const scrollToEstimator = () => {
    const el = document.getElementById('city-quote-estimator');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#141210]">
      <TopBar adMode={adMode} onOpenQuote={scrollToEstimator} />

      <main>
        {/* Local Hero Section */}
        <section className="adire-weave-light border-b border-[#141210]/10 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-stretch gap-10 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-6 lg:col-span-6">
                <div>
                  <div className="text-xs font-semibold text-[#C83E1D]">
                    <span>{location.cluster}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{location.name}, Lagos</span>
                  </div>

                  <h1 className="mt-3 font-display text-[clamp(2.15rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-[#141210] [text-wrap:balance]">
                    {location.heroHeadline}
                  </h1>

                  <p className="mt-4 text-base leading-relaxed text-[#5C534A]">
                    {location.localIntro}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={scrollToEstimator}
                      className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#C83E1D] px-5 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#A83115]"
                    >
                      Get {location.name} Quote
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <a
                      href={buildWhatsAppLink(
                        `Hello Chop Express! I want to book catering in ${location.name}, Lagos (${location.recommendedPackage.name}).`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#141210]/20 bg-white px-5 py-3 text-sm font-semibold text-[#141210] transition-colors hover:border-[#141210]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#1B4D3E]" />
                      WhatsApp {location.name} Desk
                    </a>
                  </div>
                </div>

                {/* Nearby Landmarks & Axes */}
                <div className="border-t border-[#141210]/10 pt-5">
                  <p className="text-xs font-semibold text-[#141210]">
                    Active {location.name} Venues &amp; Corridors Served
                  </p>
                  <p className="mt-1.5 text-sm text-[#5C534A]">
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
                  <div className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#141210]/15 bg-[#141210] text-[#FAF6F0]">
                    <div className="relative min-h-[280px] flex-1">
                      <Image
                        src={heroImage.src}
                        alt={`${location.name} catering — ${heroImage.alt}`}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#141210] via-[#141210]/30 to-transparent" />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between text-xs text-[#F4A21D]">
                        <span>Recommended for {location.name}</span>
                        <span className="font-mono-tabular">
                          From {formatNaira(recommendedTier.minPerGuestNgn)} / guest
                        </span>
                      </div>
                      <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#FAF6F0]">
                        {location.recommendedPackage.name}
                      </h2>
                      <p className="mt-2 text-sm text-[#BEB4A7]">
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
        <section className="py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-[#141210]/10 bg-white p-6 sm:p-8">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1B4D3E]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>{location.name} Dispatch &amp; Gate-Pass Protocol</span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-semibold text-[#141210]">
                  Built around {location.name} traffic and venue clearance.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#5C534A]">
                  {location.logisticsNote}
                </p>
              </div>

              {/* Verified Local Testimonial */}
              <div className="rounded-2xl border border-[#141210]/10 bg-[#F3EDE3] p-6 sm:p-8">
                <p className="text-xs font-semibold text-[#C83E1D]">
                  Verified Client Outcome · {location.testimonial.eventType}
                </p>
                <blockquote className="mt-3 font-display text-xl font-medium leading-snug text-[#141210]">
                  “{location.testimonial.quote}”
                </blockquote>
                <p className="mt-4 text-sm font-semibold text-[#141210]">
                  — {location.testimonial.author}
                </p>
              </div>

              {/* Local FAQ */}
              <div className="rounded-2xl border border-[#141210]/10 bg-white p-6 sm:p-8">
                <p className="text-xs font-semibold text-[#C83E1D]">
                  Common Question in {location.name}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#141210]">
                  {location.localFaq.question}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C534A]">
                  {location.localFaq.answer}
                </p>
              </div>
            </div>

            {/* Embedded Quote Estimator (when not already in adMode hero) */}
            <div className="lg:col-span-5">
              {adMode ? (
                <div className="rounded-2xl border border-[#141210]/10 bg-[#141210] p-6 text-[#FAF6F0] sm:p-8">
                  <p className="text-xs font-semibold text-[#F4A21D]">
                    {location.recommendedPackage.tier} Featured Offer
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold">
                    {location.recommendedPackage.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#BEB4A7]">
                    {location.recommendedPackage.highlight}
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm text-[#FAF6F0]">
                    {recommendedTier.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F4A21D]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 border-t border-white/10 pt-4 font-mono-tabular text-sm text-[#F4A21D]">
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

        {/* Nearby Hubs in Cluster (hidden in ?ad=true Campaign Mode to eliminate exit leaks) */}
        {!adMode && siblingLocations.length > 0 && (
          <section className="border-t border-[#141210]/10 bg-[#F3EDE3] py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <p className="text-xs font-semibold text-[#C83E1D]">
                Nearby Lagos Areas in {location.cluster}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {siblingLocations.map((sib) => (
                  <Link
                    key={sib.slug}
                    href={`/catering/${sib.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#141210]/12 bg-white px-3.5 py-2 text-xs font-semibold text-[#141210] transition-colors hover:border-[#C83E1D] hover:text-[#C83E1D]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#C83E1D]" />
                    Catering in {sib.name}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <GlobalFooter
        adMode={adMode}
        onOpenQuote={scrollToEstimator}
        onBookTasting={() => setModalOpen(true)}
      />

      <StickyMobileBar onOpenQuote={scrollToEstimator} areaName={location.name} />

      <QuoteEstimator
        mode="modal"
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        prefill={{
          citySlug: location.slug,
          tier: location.recommendedPackage.tier,
          tastingSession: true,
        }}
      />
    </div>
  );
}

export default function CityLandingClient({ location }: CityLandingClientProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF6F0] px-6 py-20 text-center text-sm text-[#5C534A]">
          Loading {location.name} catering experience...
        </div>
      }
    >
      <CityLandingInner location={location} />
    </Suspense>
  );
}
