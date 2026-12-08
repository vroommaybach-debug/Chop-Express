'use client';

import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, MessageCircle, X } from 'lucide-react';
import {
  buildWhatsAppLink,
  formatNaira,
  TIER_PRICING,
  type PackageTier,
} from '@/src/config/site';
import {
  LAGOS_LOCATIONS,
  LOCATION_CLUSTERS,
  getLocationsByCluster,
} from '@/src/data/lagosLocations';
import { EVENT_TYPES, SIDE_DISH_OPTIONS } from '@/src/data/menusAndEvents';

export interface QuotePrefill {
  citySlug?: string;
  tier?: PackageTier;
  eventType?: string;
  guestCount?: number;
  tastingSession?: boolean;
  aiMenuNote?: string;
}

interface QuoteEstimatorProps {
  mode: 'modal' | 'embedded';
  isOpen?: boolean;
  onClose?: () => void;
  prefill?: QuotePrefill;
}

export default function QuoteEstimator({
  mode,
  isOpen = true,
  onClose,
  prefill,
}: QuoteEstimatorProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [eventType, setEventType] = useState<string>(prefill?.eventType || EVENT_TYPES[0]);
  const [citySlug, setCitySlug] = useState<string>(
    prefill?.citySlug || LAGOS_LOCATIONS[0].slug
  );
  const [serviceStyle, setServiceStyle] = useState<
    'Full Food Affairs & Servers' | 'Executive Item 7 Boxes' | 'Bulk Thermal Coolers'
  >('Full Food Affairs & Servers');
  const [guestCount, setGuestCount] = useState<number>(prefill?.guestCount || 250);
  const [eventDate, setEventDate] = useState<string>('');
  const [venueHint, setVenueHint] = useState<string>('');
  const [tier, setTier] = useState<PackageTier>(prefill?.tier || 'Premium');
  const [selectedSides, setSelectedSides] = useState<string[]>([
    'Live Puff-Puff & Samosa Station',
    'Sizzling Asun & Suya Grill',
  ]);
  const [bookTasting, setBookTasting] = useState<boolean>(Boolean(prefill?.tastingSession));
  const [aiNote, setAiNote] = useState<string>(prefill?.aiMenuNote || '');
  const [copied, setCopied] = useState(false);

  const selectedLocation = useMemo(
    () => LAGOS_LOCATIONS.find((l) => l.slug === citySlug) || LAGOS_LOCATIONS[0],
    [citySlug]
  );

  const estimate = useMemo(() => {
    const cfg = TIER_PRICING[tier];
    const sideAdderPerGuest = Math.max(0, selectedSides.length - 1) * 950;
    const styleMultiplier =
      serviceStyle === 'Full Food Affairs & Servers'
        ? 1.0
        : serviceStyle === 'Executive Item 7 Boxes'
          ? 0.94
          : 0.85;

    const unitMin = Math.round((cfg.minPerGuestNgn + sideAdderPerGuest) * styleMultiplier);
    const unitMax = Math.round((cfg.maxPerGuestNgn + sideAdderPerGuest) * styleMultiplier);

    const logisticsFee =
      selectedLocation.cluster === 'North & Emerging Growth' &&
      (selectedLocation.slug === 'epe' || selectedLocation.slug === 'ikorodu')
        ? 85000
        : 45000;

    return {
      unitMin,
      unitMax,
      totalMin: unitMin * guestCount + logisticsFee,
      totalMax: unitMax * guestCount + logisticsFee,
      logisticsFee,
    };
  }, [tier, selectedSides.length, serviceStyle, guestCount, selectedLocation]);

  const whatsappSummary = useMemo(() => {
    const lines = [
      `Hello Chop Express! I'd like an Item 7 catering quote:`,
      `• Event Type: ${eventType}`,
      `• Lagos Area: ${selectedLocation.name} (${selectedLocation.cluster})`,
      `• Service Style: ${serviceStyle}`,
      `• Estimated Guests: ${guestCount >= 2000 ? '2,000+' : guestCount}`,
      `• Target Date: ${eventDate || 'Flexible / To be confirmed'}`,
      venueHint ? `• Venue / Axis: ${venueHint}` : null,
      `• Package Tier: ${TIER_PRICING[tier].label}`,
      `• Side Stations: ${selectedSides.length > 0 ? selectedSides.join(', ') : 'Standard sides'}`,
      `• Request Tasting Session: ${bookTasting ? 'Yes, please schedule' : 'Not yet'}`,
      aiNote ? `• AI Menu Alignment Notes: ${aiNote}` : null,
      `• Estimated Budget Range: ${formatNaira(estimate.totalMin)} – ${formatNaira(estimate.totalMax)}`,
    ].filter(Boolean);

    return lines.join('\n');
  }, [
    eventType,
    selectedLocation,
    serviceStyle,
    guestCount,
    eventDate,
    venueHint,
    tier,
    selectedSides,
    bookTasting,
    aiNote,
    estimate,
  ]);

  const toggleSide = (side: string) => {
    setSelectedSides((prev) =>
      prev.includes(side) ? prev.filter((s) => s !== side) : [...prev, side]
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatsappSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard fallback ignored
    }
  };

  if (mode === 'modal' && !isOpen) return null;

  const content = (
    <div className="flex flex-col gap-6">
      {/* Header & Step Progress */}
      <div className="flex items-start justify-between gap-4 border-b border-[#141210]/10 pb-4">
        <div>
          <p className="text-xs font-medium text-[#C83E1D]">
            Step {step} of 3 · Instant Lagos Naira Estimate
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#141210]">
            {step === 1 && 'Event Type & Lagos Hub'}
            {step === 2 && 'Guest Volume & Schedule'}
            {step === 3 && 'Item 7 Tier & Side Dishes'}
          </h2>
        </div>
        {mode === 'modal' && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quote Estimator"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#141210]/15 text-[#141210] transition-colors hover:bg-[#F3EDE3]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Step Indicator */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { num: 1 as const, label: '01. Event & Area' },
          { num: 2 as const, label: '02. Guests & Date' },
          { num: 3 as const, label: '03. Menu & Estimate' },
        ].map((item) => (
          <button
            key={item.num}
            type="button"
            onClick={() => setStep(item.num)}
            className={`whitespace-nowrap truncate rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
              step === item.num
                ? 'border-[#141210] bg-[#141210] text-[#FAF6F0]'
                : 'border-[#141210]/10 bg-[#F3EDE3] text-[#5C534A] hover:text-[#141210]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Step 1: Event Type & Lagos Location */}
      {step === 1 && (
        <div className="grid gap-5">
          <div>
            <label
              htmlFor="quote-event-type"
              className="block text-xs font-semibold text-[#141210]"
            >
              Celebration or Event Format
            </label>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {EVENT_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setEventType(type)}
                  className={`rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${
                    eventType === type
                      ? 'border-[#C83E1D] bg-[#C83E1D]/10 font-semibold text-[#141210]'
                      : 'border-[#141210]/12 bg-white text-[#5C534A] hover:border-[#141210]/30'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="quote-city-select"
                className="block text-xs font-semibold text-[#141210]"
              >
                Lagos Service Area (26 Hubs)
              </label>
              <select
                id="quote-city-select"
                value={citySlug}
                onChange={(e) => setCitySlug(e.target.value)}
                className="mt-2 w-full rounded-lg border border-[#141210]/20 bg-white px-3.5 py-2.5 text-sm text-[#141210] focus:border-[#C83E1D] focus:outline-none"
              >
                {LOCATION_CLUSTERS.map((cluster) => (
                  <optgroup key={cluster} label={cluster}>
                    {getLocationsByCluster(cluster).map((loc) => (
                      <option key={loc.slug} value={loc.slug}>
                        {loc.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="quote-service-style"
                className="block text-xs font-semibold text-[#141210]"
              >
                Serving Format
              </label>
              <select
                id="quote-service-style"
                value={serviceStyle}
                onChange={(e) =>
                  setServiceStyle(
                    e.target.value as
                      | 'Full Food Affairs & Servers'
                      | 'Executive Item 7 Boxes'
                      | 'Bulk Thermal Coolers'
                  )
                }
                className="mt-2 w-full rounded-lg border border-[#141210]/20 bg-white px-3.5 py-2.5 text-sm text-[#141210] focus:border-[#C83E1D] focus:outline-none"
              >
                <option value="Full Food Affairs & Servers">
                  Full Food Affairs &amp; Uniformed Servers
                </option>
                <option value="Executive Item 7 Boxes">
                  Sealed Executive Item 7 Boxes
                </option>
                <option value="Bulk Thermal Coolers">
                  Bulk Thermal Coolers Drop-Off
                </option>
              </select>
            </div>
          </div>

          <p className="text-xs text-[#5C534A]">
            {selectedLocation.name} Dispatch Note: {selectedLocation.logisticsNote}
          </p>
        </div>
      )}

      {/* Step 2: Guest Count Slider & Date */}
      {step === 2 && (
        <div className="grid gap-5">
          <div className="rounded-xl border border-[#141210]/10 bg-[#F3EDE3] p-5">
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor="guest-slider" className="text-xs font-semibold text-[#141210]">
                Estimated Guest Count
              </label>
              <span className="font-mono-tabular text-3xl font-bold text-[#C83E1D]">
                {guestCount >= 2000 ? '2,000+' : guestCount.toLocaleString()} guests
              </span>
            </div>
            <input
              id="guest-slider"
              type="range"
              min={50}
              max={2000}
              step={25}
              value={guestCount}
              onChange={(e) => setGuestCount(Number(e.target.value))}
              className="mt-4 w-full accent-[#C83E1D]"
            />
            <div className="mt-2 flex justify-between font-mono-tabular text-xs text-[#5C534A]">
              <span>50 min</span>
              <span>500</span>
              <span>1,000</span>
              <span>2,000+</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="quote-event-date"
                className="block text-xs font-semibold text-[#141210]"
              >
                Target Event Date
              </label>
              <input
                id="quote-event-date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-2 w-full rounded-lg border border-[#141210]/20 bg-white px-3.5 py-2.5 text-sm text-[#141210] focus:border-[#C83E1D] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="quote-venue-hint"
                className="block text-xs font-semibold text-[#141210]"
              >
                Event Hall or Estate Name (Optional)
              </label>
              <input
                id="quote-venue-hint"
                type="text"
                placeholder={`e.g. ${selectedLocation.landmarkVenues[0]}`}
                value={venueHint}
                onChange={(e) => setVenueHint(e.target.value)}
                className="mt-2 w-full rounded-lg border border-[#141210]/20 bg-white px-3.5 py-2.5 text-sm text-[#141210] focus:border-[#C83E1D] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Tier, Sides & Output */}
      {step === 3 && (
        <div className="grid gap-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {(['Classic', 'Premium', 'VVIP'] as PackageTier[]).map((tierKey) => {
              const cfg = TIER_PRICING[tierKey];
              const active = tier === tierKey;
              return (
                <button
                  key={tierKey}
                  type="button"
                  onClick={() => setTier(tierKey)}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-[#C83E1D] bg-[#141210] text-[#FAF6F0]'
                      : 'border-[#141210]/12 bg-white text-[#141210] hover:border-[#141210]/35'
                  }`}
                >
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        active ? 'text-[#F4A21D]' : 'text-[#C83E1D]'
                      }`}
                    >
                      {cfg.id}
                    </p>
                    <p className="mt-1 font-display text-base font-semibold">{cfg.label}</p>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        active ? 'text-[#BEB4A7]' : 'text-[#5C534A]'
                      }`}
                    >
                      {cfg.tagline}
                    </p>
                  </div>
                  <p className="mt-3 font-mono-tabular text-xs font-semibold">
                    From {formatNaira(cfg.minPerGuestNgn)} / guest
                  </p>
                </button>
              );
            })}
          </div>

          <div>
            <p className="text-xs font-semibold text-[#141210]">
              Select Side Dishes &amp; Live Stations
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SIDE_DISH_OPTIONS.map((side) => {
                const checked = selectedSides.includes(side);
                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => toggleSide(side)}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      checked
                        ? 'border-[#1B4D3E] bg-[#1B4D3E]/10 font-semibold text-[#141210]'
                        : 'border-[#141210]/12 bg-white text-[#5C534A] hover:border-[#141210]/30'
                    }`}
                  >
                    <span className="truncate">{side}</span>
                    {checked && <Check className="h-3.5 w-3.5 shrink-0 text-[#1B4D3E]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#141210]/12 bg-[#F3EDE3] px-4 py-3 text-sm text-[#141210]">
            <input
              type="checkbox"
              checked={bookTasting}
              onChange={(e) => setBookTasting(e.target.checked)}
              className="h-4 w-4 accent-[#C83E1D]"
            />
            <span>Include a private Taste-Bud Alignment tasting session before booking</span>
          </label>

          {aiNote && (
            <div className="rounded-lg border border-[#F4A21D]/40 bg-[#F4A21D]/10 px-4 py-3 text-xs text-[#141210]">
              <span className="font-semibold">AI Menu Selection Attached:</span> {aiNote}
            </div>
          )}

          {/* Live Itemized Estimate Card */}
          <div className="rounded-xl border border-[#F4A21D]/45 bg-[#141210] p-5 text-[#FAF6F0]">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs text-[#BEB4A7]">
                Estimated Range ({guestCount >= 2000 ? '2,000+' : guestCount} guests ·{' '}
                {selectedLocation.name})
              </span>
              <span className="font-mono-tabular text-xs text-[#F4A21D]">
                {formatNaira(estimate.unitMin)}–{formatNaira(estimate.unitMax)} / guest
              </span>
            </div>
            <p className="mt-2 font-mono-tabular text-2xl font-bold text-[#FAF6F0] sm:text-3xl">
              {formatNaira(estimate.totalMin)} – {formatNaira(estimate.totalMax)}
            </p>
            <p className="mt-1 text-xs text-[#BEB4A7]">
              Includes {formatNaira(estimate.logisticsFee)} Lagos thermal dispatch &amp; staging
              allocation. Final menu locked after Taste-Bud Alignment.
            </p>
          </div>
        </div>
      )}

      {/* Navigation & Conversion Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#141210]/10 pt-4">
        <div className="flex items-center gap-2">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#141210]/20 px-4 py-2 text-xs font-semibold text-[#141210] transition-colors hover:bg-[#F3EDE3]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Back
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#C83E1D] px-5 py-2.5 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#A83115]"
            >
              Continue
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#141210]/20 px-4 py-2.5 text-xs font-semibold text-[#141210] transition-colors hover:bg-[#F3EDE3]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#1B4D3E]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied Summary' : 'Copy Summary'}
              </button>
              <a
                href={buildWhatsAppLink(whatsappSummary)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#C83E1D] px-5 py-2.5 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#A83115]"
              >
                <MessageCircle className="h-4 w-4" />
                Send Quote on WhatsApp
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );

  if (mode === 'embedded') {
    return (
      <div className="rounded-2xl border border-[#141210]/15 bg-white p-6 sm:p-8">
        {content}
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chop Express 60-Second Quote Estimator"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141210]/70 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#F4A21D]/35 bg-[#FAF6F0] p-6 sm:p-8">
        {content}
      </div>
    </div>
  );
}
