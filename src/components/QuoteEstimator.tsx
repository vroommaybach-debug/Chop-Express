'use client';

import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, MessageCircle, X } from 'lucide-react';
import { formatNaira, type PackageTier } from '@/src/config/site';
import { LOCATION_CLUSTERS } from '@/src/data/lagosLocations';
import { EVENT_TYPES, SIDE_DISH_OPTIONS } from '@/src/data/menusAndEvents';
import { useStorefront } from '@/src/context/StorefrontContext';
import { submitCustomerInquiry } from '@/src/lib/inquiries';
import BrandLogo from './BrandLogo';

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
  const {
    locations,
    getLocationsByClusterLive,
    tierPricing,
    buildWhatsAppUrl,
  } = useStorefront();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [eventType, setEventType] = useState<string>(prefill?.eventType || EVENT_TYPES[0]);
  const [citySlug, setCitySlug] = useState<string>(
    prefill?.citySlug || locations[0].slug
  );
  const [serviceStyle, setServiceStyle] = useState<
    'Full Food Affairs & Servers' | 'Executive Item 7 Boxes' | 'Bulk Thermal Coolers'
  >('Full Food Affairs & Servers');
  const [guestCount, setGuestCount] = useState<number>(prefill?.guestCount || 250);
  const [eventDate, setEventDate] = useState<string>('');
  const [venueHint, setVenueHint] = useState<string>('');
  const [contactName, setContactName] = useState<string>('');
  const [contactPhone, setContactPhone] = useState<string>('');
  const [tier, setTier] = useState<PackageTier>(prefill?.tier || 'Premium');
  const [selectedSides, setSelectedSides] = useState<string[]>([
    'Live Puff-Puff & Samosa Station',
    'Sizzling Asun & Suya Grill',
  ]);
  const [bookTasting, setBookTasting] = useState<boolean>(Boolean(prefill?.tastingSession));
  const [aiNote] = useState<string>(prefill?.aiMenuNote || '');
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const selectedLocation = useMemo(
    () => locations.find((l) => l.slug === citySlug) || locations[0],
    [citySlug, locations]
  );

  const estimate = useMemo(() => {
    const cfg = tierPricing[tier];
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
  }, [tierPricing, tier, selectedSides.length, serviceStyle, guestCount, selectedLocation]);

  const whatsappSummary = useMemo(() => {
    const lines = [
      `Hello Chop Express! I'd like an Item 7 catering quote:`,
      contactName ? `• Host Name: ${contactName}` : null,
      contactPhone ? `• Phone / WhatsApp: ${contactPhone}` : null,
      `• Event Type: ${eventType}`,
      `• Lagos Area: ${selectedLocation.name} (${selectedLocation.cluster})`,
      `• Service Style: ${serviceStyle}`,
      `• Estimated Guests: ${guestCount >= 2000 ? '2,000+' : guestCount}`,
      `• Target Date: ${eventDate || 'Flexible / To be confirmed'}`,
      venueHint ? `• Venue / Axis: ${venueHint}` : null,
      `• Package Tier: ${tierPricing[tier].label}`,
      `• Side Stations: ${selectedSides.length > 0 ? selectedSides.join(', ') : 'Standard sides'}`,
      `• Request Tasting Session: ${bookTasting ? 'Yes, please schedule' : 'Not yet'}`,
      aiNote ? `• AI Menu Alignment Notes: ${aiNote}` : null,
      `• Estimated Budget Range: ${formatNaira(estimate.totalMin)} – ${formatNaira(estimate.totalMax)}`,
    ].filter(Boolean);

    return lines.join('\n');
  }, [
    contactName,
    contactPhone,
    eventType,
    selectedLocation,
    serviceStyle,
    guestCount,
    eventDate,
    venueHint,
    tierPricing,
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

  const persistQuoteInquiry = async () => {
    try {
      await submitCustomerInquiry({
        inquiryType: bookTasting ? 'tasting' : 'quote',
        contactName,
        contactPhone,
        eventType,
        citySlug: selectedLocation.slug,
        cityName: selectedLocation.name,
        serviceStyle,
        guestCount,
        eventDate,
        venueHint,
        tier,
        selectedSides,
        estimatedMinNgn: estimate.totalMin,
        estimatedMaxNgn: estimate.totalMax,
        notes: aiNote,
      });
      setSavedNotice(true);
    } catch {
      // Logged in submitCustomerInquiry; never block WhatsApp handoff
    }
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
    <div className="flex flex-col gap-4 sm:gap-6">
      {/* Header & Step Progress */}
      <div className="flex items-start justify-between gap-3 border-b border-[#191817]/10 pb-3 sm:gap-4 sm:pb-4">
        <div className="flex items-start gap-3">
          <BrandLogo size="sm" surface="light" showWordmark={false} className="mt-0.5 hidden sm:inline-flex" />
          <div>
            <p className="text-[11px] font-semibold text-[#C24D00] sm:text-xs">
              Step {step} of 3 · Instant Lagos Naira Estimate
            </p>
            <h2 className="mt-0.5 font-display text-xl font-semibold text-[#191817] sm:mt-1 sm:text-2xl">
              {step === 1 && 'Event Type & Lagos Hub'}
              {step === 2 && 'Guest Volume & Schedule'}
              {step === 3 && 'Item 7 Tier & Side Dishes'}
            </h2>
          </div>
        </div>
        {mode === 'modal' && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quote Estimator"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#191817]/15 text-[#191817] transition-colors hover:bg-[#F2ECE4] sm:h-10 sm:w-10"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Step Indicator */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        {[
          { num: 1 as const, label: '01. Event' },
          { num: 2 as const, label: '02. Guests' },
          { num: 3 as const, label: '03. Estimate' },
        ].map((item) => (
          <button
            key={item.num}
            type="button"
            onClick={() => setStep(item.num)}
            className={`whitespace-nowrap truncate rounded-lg border px-2 py-1.5 text-center text-[11px] font-medium transition-colors sm:px-3 sm:py-2 sm:text-left sm:text-xs ${
              step === item.num
                ? 'border-[#191817] bg-[#191817] text-[#FAF7F2]'
                : 'border-[#191817]/10 bg-[#F2ECE4] text-[#57514B] hover:text-[#191817]'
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
              className="block text-xs font-semibold text-[#191817]"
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
                      ? 'border-[#F58220] bg-[#F58220]/15 font-semibold text-[#191817]'
                      : 'border-[#191817]/12 bg-white text-[#57514B] hover:border-[#191817]/30'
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
                className="block text-xs font-semibold text-[#191817]"
              >
                Lagos Service Area (26 Hubs)
              </label>
              <select
                id="quote-city-select"
                value={citySlug}
                onChange={(e) => setCitySlug(e.target.value)}
                className="mt-2 w-full rounded-lg border border-[#191817]/20 bg-white px-3.5 py-2.5 text-sm text-[#191817] focus:border-[#F58220] focus:outline-none"
              >
                {LOCATION_CLUSTERS.map((cluster) => (
                  <optgroup key={cluster} label={cluster}>
                    {getLocationsByClusterLive(cluster).map((loc) => (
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
                className="block text-xs font-semibold text-[#191817]"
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
                className="mt-2 w-full rounded-lg border border-[#191817]/20 bg-white px-3.5 py-2.5 text-sm text-[#191817] focus:border-[#F58220] focus:outline-none"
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

          <p className="text-xs text-[#57514B]">
            {selectedLocation.name} Dispatch Note: {selectedLocation.logisticsNote}
          </p>
        </div>
      )}

      {/* Step 2: Guest Count Slider & Date */}
      {step === 2 && (
        <div className="grid gap-5">
          <div className="rounded-xl border border-[#191817]/10 bg-[#F2ECE4] p-5">
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor="guest-slider" className="text-xs font-semibold text-[#191817]">
                Estimated Guest Count
              </label>
              <span className="font-mono-tabular text-3xl font-bold text-[#C24D00]">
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
              className="mt-4 w-full accent-[#F58220]"
            />
            <div className="mt-2 flex justify-between font-mono-tabular text-xs text-[#57514B]">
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
                className="block text-xs font-semibold text-[#191817]"
              >
                Target Event Date
              </label>
              <input
                id="quote-event-date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-2 w-full rounded-lg border border-[#191817]/20 bg-white px-3.5 py-2.5 text-sm text-[#191817] focus:border-[#F58220] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="quote-venue-hint"
                className="block text-xs font-semibold text-[#191817]"
              >
                Event Hall or Estate Name (Optional)
              </label>
              <input
                id="quote-venue-hint"
                type="text"
                placeholder={`e.g. ${selectedLocation.landmarkVenues[0]}`}
                value={venueHint}
                onChange={(e) => setVenueHint(e.target.value)}
                className="mt-2 w-full rounded-lg border border-[#191817]/20 bg-white px-3.5 py-2.5 text-sm text-[#191817] focus:border-[#F58220] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="quote-contact-name"
                className="block text-xs font-semibold text-[#191817]"
              >
                Your Name (Optional)
              </label>
              <input
                id="quote-contact-name"
                type="text"
                placeholder="e.g. Tunde Adebayo"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="mt-2 w-full rounded-lg border border-[#191817]/20 bg-white px-3.5 py-2.5 text-sm text-[#191817] focus:border-[#F58220] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="quote-contact-phone"
                className="block text-xs font-semibold text-[#191817]"
              >
                WhatsApp / Phone (Optional)
              </label>
              <input
                id="quote-contact-phone"
                type="tel"
                placeholder="e.g. +234 908 443 1263"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="mt-2 w-full rounded-lg border border-[#191817]/20 bg-white px-3.5 py-2.5 text-sm text-[#191817] focus:border-[#F58220] focus:outline-none"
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
              const cfg = tierPricing[tierKey];
              const active = tier === tierKey;
              return (
                <button
                  key={tierKey}
                  type="button"
                  onClick={() => setTier(tierKey)}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-[#F58220] bg-[#191817] text-[#FAF7F2]'
                      : 'border-[#191817]/12 bg-white text-[#191817] hover:border-[#191817]/35'
                  }`}
                >
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        active ? 'text-[#F58220]' : 'text-[#C24D00]'
                      }`}
                    >
                      {cfg.id}
                    </p>
                    <p className="mt-1 font-display text-base font-semibold">{cfg.label}</p>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        active ? 'text-[#C5BCB2]' : 'text-[#57514B]'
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
            <p className="text-xs font-semibold text-[#191817]">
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
                        ? 'border-[#F58220] bg-[#F58220]/12 font-semibold text-[#191817]'
                        : 'border-[#191817]/12 bg-white text-[#57514B] hover:border-[#191817]/30'
                    }`}
                  >
                    <span className="truncate">{side}</span>
                    {checked && <Check className="h-3.5 w-3.5 shrink-0 text-[#C24D00]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#191817]/12 bg-[#F2ECE4] px-4 py-3 text-sm text-[#191817]">
            <input
              type="checkbox"
              checked={bookTasting}
              onChange={(e) => setBookTasting(e.target.checked)}
              className="h-4 w-4 accent-[#F58220]"
            />
            <span>Include a private Taste-Bud Alignment tasting session before booking</span>
          </label>

          {aiNote && (
            <div className="rounded-lg border border-[#F58220]/40 bg-[#F58220]/12 px-4 py-3 text-xs text-[#191817]">
              <span className="font-semibold">AI Menu Selection Attached:</span> {aiNote}
            </div>
          )}

          {/* Live Itemized Estimate Card */}
          <div className="rounded-xl border border-[#F58220]/45 bg-[#191817] p-5 text-[#FAF7F2]">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs text-[#C5BCB2]">
                Estimated Range ({guestCount >= 2000 ? '2,000+' : guestCount} guests ·{' '}
                {selectedLocation.name})
              </span>
              <span className="font-mono-tabular text-xs text-[#F58220]">
                {formatNaira(estimate.unitMin)}–{formatNaira(estimate.unitMax)} / guest
              </span>
            </div>
            <p className="mt-2 font-mono-tabular text-2xl font-bold text-[#FAF7F2] sm:text-3xl">
              {formatNaira(estimate.totalMin)} – {formatNaira(estimate.totalMax)}
            </p>
            <p className="mt-1 text-xs text-[#C5BCB2]">
              Includes {formatNaira(estimate.logisticsFee)} Lagos thermal dispatch &amp; staging
              allocation. Final menu locked after Taste-Bud Alignment.
            </p>
          </div>

          {savedNotice && (
            <p className="text-xs font-semibold text-[#1B4D3E]">
              Quote brief logged to the Chop Express Lagos desk.
            </p>
          )}
        </div>
      )}

      {/* Navigation & Conversion Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#191817]/10 pt-4">
        <div className="flex items-center gap-2">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#191817]/20 px-4 py-2 text-xs font-semibold text-[#191817] transition-colors hover:bg-[#F2ECE4]"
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
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#F58220] px-5 py-2.5 text-xs font-bold text-[#191817] transition-colors hover:bg-[#E07010]"
            >
              Continue
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#191817]/20 px-4 py-2.5 text-xs font-semibold text-[#191817] transition-colors hover:bg-[#F2ECE4]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#1B4D3E]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied Summary' : 'Copy Summary'}
              </button>
              <a
                href={buildWhatsAppUrl(whatsappSummary)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void persistQuoteInquiry()}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#F58220] px-5 py-2.5 text-xs font-bold text-[#191817] transition-colors hover:bg-[#E07010]"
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
      <div className="rounded-2xl border border-[#191817]/15 bg-white p-4 sm:p-8">
        {content}
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chop Express 60-Second Quote Estimator"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191817]/75 p-3 backdrop-blur-sm sm:p-4"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#F58220]/40 bg-[#FAF7F2] p-4 sm:p-8">
        {content}
      </div>
    </div>
  );
}
