'use client';

import React, { useState } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import TopBar from './TopBar';
import GlobalFooter from './GlobalFooter';
import QuoteEstimator from './QuoteEstimator';
import SmartImage from './SmartImage';
import StylizedHeadline from './StylizedHeadline';
import { useStorefront } from '@/src/context/StorefrontContext';
import { submitCustomerInquiry } from '@/src/lib/inquiries';

const B2B_SPECS = [
  {
    title: 'Synchronized Wave Capacity',
    detail: 'Dedicated service teams engineered for 300 to 2,000+ plates served within 45-minute reception windows.',
  },
  {
    title: 'Self-Contained Live Stations',
    detail: 'Smokeless induction & enclosed propane live small chops, Asun, and seafood grill bars cleared for Lekki/Ikoyi estates.',
  },
  {
    title: 'Planner Commission & Priority Line',
    detail: 'Partner rate cards, protected client pricing, and direct floor-captain coordination with your run-of-show.',
  },
  {
    title: 'Corporate SLA & VAT Readiness',
    detail: 'Formal quotations, TIN/VAT-compliant invoicing, and NDA-ready discreet hospitality crews.',
  },
];

export default function PartnersClient() {
  const { getAssetForSlot, buildWhatsAppUrl } = useStorefront();
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [plannerName, setPlannerName] = useState('');
  const [plannerPhone, setPlannerPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [monthlyEvents, setMonthlyEvents] = useState('3–5 events / month');
  const [primaryCorridor, setPrimaryCorridor] = useState('Island & Mainland Mix');
  const [submitted, setSubmitted] = useState(false);

  const boxVisual = getAssetForSlot('corporateBox');

  const handlePartnerInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submitCustomerInquiry({
        inquiryType: 'b2b_partner',
        contactName: plannerName,
        contactPhone: plannerPhone,
        organization: companyName,
        eventType: `B2B Partner (${monthlyEvents})`,
        cityName: primaryCorridor,
        serviceStyle: 'B2B Partner SLA',
        guestCount: 300,
        tier: 'Premium',
        notes: `Volume: ${monthlyEvents} · Corridor: ${primaryCorridor}`,
      });
      setSubmitted(true);
    } catch {
      // Non-blocking fallback to WhatsApp handoff
    }

    const message = [
      'Hello Chop Express B2B Desk! Event Planner Onboarding Inquiry:',
      `• Planner Name: ${plannerName}`,
      plannerPhone ? `• Phone / WhatsApp: ${plannerPhone}` : null,
      `• Planning / Agency Brand: ${companyName}`,
      `• Typical Volume: ${monthlyEvents}`,
      `• Primary Lagos Corridor: ${primaryCorridor}`,
    ]
      .filter(Boolean)
      .join('\n');
    window.location.href = buildWhatsAppUrl(message);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#191817]">
      <TopBar onOpenQuote={() => setQuoteOpen(true)} />

      <main>
        <section className="adire-weave-light border-b border-[#191817]/10 py-10 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-stretch gap-7 px-4 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="flex flex-col justify-between gap-5 sm:gap-6 lg:col-span-6">
              <div>
                <p className="text-[11px] font-semibold text-[#C24D00] sm:text-xs">
                  Chop Express B2B · Event Planners &amp; Corporate Procurement
                </p>
                <h1 className="mt-2.5 font-display text-[clamp(1.7rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-[#191817] sm:mt-3 [text-wrap:balance]">
                  <StylizedHeadline
                    text="Your Zero-Drama Food Affairs Partner Across Lagos."
                    surface="light"
                  />
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-[#57514B] sm:mt-4 sm:text-base">
                  When your planning reputation is on the line, cold food or late caterers are
                  never an option. Plug Chop Express into your vendor roster for guaranteed
                  pre-seating arrival, sharp uniformed servers, and protected B2B partner rates.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                {B2B_SPECS.map((spec) => (
                  <div
                    key={spec.title}
                    className="rounded-xl border border-[#191817]/10 bg-white p-3.5 sm:p-4"
                  >
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1B4D3E]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      {spec.title}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#57514B]">
                      {spec.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#191817]/15 bg-[#191817] text-[#FAF7F2] lg:col-span-6">
              <div className="relative h-48 w-full sm:h-64">
                <SmartImage
                  src={boxVisual.src}
                  fallbackSrc={boxVisual.fallbackSrc}
                  alt={boxVisual.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#191817] via-[#191817]/20 to-transparent" />
              </div>

              <form onSubmit={handlePartnerInquiry} className="grid gap-4 p-5 sm:p-8">
                <div>
                  <p className="text-xs font-semibold text-[#F58220]">
                    Priority Partner Onboarding
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold sm:text-2xl">
                    Request B2B Rate Card &amp; Tasting Slot
                  </h2>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="b2b-name" className="block text-xs text-[#C5BCB2]">
                      Your Name
                    </label>
                    <input
                      id="b2b-name"
                      type="text"
                      required
                      value={plannerName}
                      onChange={(e) => setPlannerName(e.target.value)}
                      placeholder="e.g. Ronke Adewale"
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#23211F] px-3 py-2 text-sm text-[#FAF7F2] focus:border-[#F58220] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="b2b-phone" className="block text-xs text-[#C5BCB2]">
                      Phone / WhatsApp
                    </label>
                    <input
                      id="b2b-phone"
                      type="tel"
                      required
                      value={plannerPhone}
                      onChange={(e) => setPlannerPhone(e.target.value)}
                      placeholder="e.g. +234 908 443 1263"
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#23211F] px-3 py-2 text-sm text-[#FAF7F2] focus:border-[#F58220] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="b2b-company" className="block text-xs text-[#C5BCB2]">
                    Agency / Company
                  </label>
                  <input
                    id="b2b-company"
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Royale Events Lagos"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#23211F] px-3 py-2 text-sm text-[#FAF7F2] focus:border-[#F58220] focus:outline-none"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="b2b-volume" className="block text-xs text-[#C5BCB2]">
                      Monthly Event Volume
                    </label>
                    <select
                      id="b2b-volume"
                      value={monthlyEvents}
                      onChange={(e) => setMonthlyEvents(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#23211F] px-3 py-2 text-sm text-[#FAF7F2] focus:border-[#F58220] focus:outline-none"
                    >
                      <option>1–2 events / month</option>
                      <option>3–5 events / month</option>
                      <option>6+ high-capacity events / month</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="b2b-corridor" className="block text-xs text-[#C5BCB2]">
                      Primary Lagos Corridor
                    </label>
                    <select
                      id="b2b-corridor"
                      value={primaryCorridor}
                      onChange={(e) => setPrimaryCorridor(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#23211F] px-3 py-2 text-sm text-[#FAF7F2] focus:border-[#F58220] focus:outline-none"
                    >
                      <option>Island &amp; Mainland Mix</option>
                      <option>Lekki / VI / Ikoyi Focus</option>
                      <option>Ikeja / Surulere / Mainland Focus</option>
                    </select>
                  </div>
                </div>

                {submitted && (
                  <p className="text-xs font-semibold text-[#F58220]">
                    Saved to partner desk — opening WhatsApp concierge...
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#F58220] px-5 py-3 text-xs font-bold text-[#191817] transition-colors hover:bg-[#FF9638]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Connect with B2B Partner Desk on WhatsApp
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <GlobalFooter
        onOpenQuote={() => setQuoteOpen(true)}
        onBookTasting={() => setQuoteOpen(true)}
      />

      <QuoteEstimator
        mode="modal"
        isOpen={quoteOpen}
        onClose={() => setQuoteOpen(false)}
      />
    </div>
  );
}
