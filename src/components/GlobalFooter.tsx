'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp, ExternalLink, MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '@/src/config/site';
import { LOCATION_CLUSTERS } from '@/src/data/lagosLocations';
import { useStorefront } from '@/src/context/StorefrontContext';
import BrandLogo from './BrandLogo';

interface GlobalFooterProps {
  onOpenQuote?: () => void;
  onBookTasting?: () => void;
  adMode?: boolean;
}

export default function GlobalFooter({
  onOpenQuote,
  onBookTasting,
  adMode = false,
}: GlobalFooterProps) {
  const { siteSettings, getLocationsByClusterLive, buildWhatsAppUrl } = useStorefront();
  const [watTime, setWatTime] = useState<string>('--:-- WAT');
  const [directoryOpen, setDirectoryOpen] = useState<boolean>(true);
  const [wordmarkHovered, setWordmarkHovered] = useState<boolean>(false);

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-NG', {
          timeZone: 'Africa/Lagos',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setWatTime(`${formatted} WAT`);
      } catch {
        setWatTime('Africa/Lagos WAT');
      }
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (adMode) {
    return (
      <footer className="border-t border-white/10 bg-[#191817] text-[#C5BCB2]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo brandName={siteSettings.brandName} surface="dark" size="sm" showWordmark={false} />
            <p>© 2026 {siteSettings.brandName} Catering Services · Lagos, Nigeria</p>
          </div>
          <p className="font-mono-tabular text-[#FAF7F2]">Lagos · {watTime}</p>
          <a
            href={SITE_CONFIG.attribution.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#C5BCB2] transition-colors hover:text-[#F58220]"
          >
            {SITE_CONFIG.attribution.label}
          </a>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-[#191817] text-[#FAF7F2] pb-20 md:pb-0">
      {/* Zone 1: Editorial Pre-Footer CTA Band */}
      <div className="adire-weave-dark border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#F58220]">
              {siteSettings.bookingBannerText}
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#FAF7F2] sm:text-4xl [text-wrap:balance]">
              Your Guests Will Talk About the Food First.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenQuote}
              className="whitespace-nowrap shrink-0 rounded-lg bg-[#F58220] px-5 py-3 text-xs font-bold text-[#191817] transition-colors hover:bg-[#FF9638]"
            >
              Start 60-Second Quote
            </button>
            <button
              type="button"
              onClick={onBookTasting}
              className="whitespace-nowrap shrink-0 rounded-lg border border-white/25 px-5 py-3 text-xs font-semibold text-[#FAF7F2] transition-colors hover:border-[#F58220] hover:text-[#F58220]"
            >
              Schedule a Tasting
            </button>
          </div>
        </div>
      </div>

      {/* Zone 2: Brand & Live Operations Grid (4 Columns) */}
      <div className="border-t border-white/10">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {/* Col 1: Identity with Chop Express Logo */}
          <div>
            <Link href="/" className="inline-block">
              <BrandLogo brandName={siteSettings.brandName} surface="dark" size="md" />
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#C5BCB2]">
              Premier Nigerian party catering, Item 7 mastery, and full food-affairs logistics
              built for Lagos celebrations and executive boardrooms.
            </p>
            <p className="mt-4 text-xs text-[#C5BCB2]">{siteSettings.dispatchHubs}</p>
            <p className="mt-1 font-mono-tabular text-xs text-[#F58220]">
              {siteSettings.operatingHours}
            </p>
          </div>

          {/* Col 2: Services & Menus */}
          <div>
            <p className="text-xs font-semibold text-[#F58220]">Services &amp; Menus</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C5BCB2]">
              <li>
                <Link href="/#menus" className="transition-colors hover:text-[#FAF7F2]">
                  Item 7 Classics
                </Link>
              </li>
              <li>
                <Link href="/#menus" className="transition-colors hover:text-[#FAF7F2]">
                  Live Small Chops Stations
                </Link>
              </li>
              <li>
                <Link href="/#menus" className="transition-colors hover:text-[#FAF7F2]">
                  Corporate Executive Boxes
                </Link>
              </li>
              <li>
                <Link href="/#events" className="transition-colors hover:text-[#FAF7F2]">
                  Full Party Food Management
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onBookTasting}
                  className="transition-colors hover:text-[#FAF7F2]"
                >
                  Private Tasting Sessions
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Company & Trust */}
          <div>
            <p className="text-xs font-semibold text-[#F58220]">Company &amp; Trust</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C5BCB2]">
              <li>
                <Link href="/#events" className="transition-colors hover:text-[#FAF7F2]">
                  Past Events Portfolio
                </Link>
              </li>
              <li>
                <Link href="/#methodology" className="transition-colors hover:text-[#FAF7F2]">
                  Our Taste-Bud Standard
                </Link>
              </li>
              <li>
                <Link href="/partners" className="transition-colors hover:text-[#FAF7F2]">
                  Event Planner B2B Portal
                </Link>
              </li>
              <li>
                <Link href="/catering/victoria-island" className="transition-colors hover:text-[#FAF7F2]">
                  Corporate Hygiene &amp; SLA
                </Link>
              </li>
              <li>
                <Link href="/catering" className="transition-colors hover:text-[#FAF7F2]">
                  Lagos 26-Hub Directory
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Direct Channels */}
          <div>
            <p className="text-xs font-semibold text-[#F58220]">Direct Channels</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C5BCB2]">
              <li>
                <a
                  href={buildWhatsAppUrl(
                    'Hello Chop Express Concierge! I would like to discuss catering for an upcoming Lagos event.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#FAF7F2] transition-colors hover:text-[#F58220]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#F58220]" />
                  WhatsApp Business Concierge
                </a>
              </li>
              <li className="font-mono-tabular">{siteSettings.phoneDisplay}</li>
              <li>
                <a
                  href={`mailto:${siteSettings.bookingsEmail}`}
                  className="transition-colors hover:text-[#FAF7F2]"
                >
                  {siteSettings.bookingsEmail}
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.googleReviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#FAF7F2]"
                >
                  Google Reviews (Lagos)
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li className="text-xs">
                <a
                  href={SITE_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FAF7F2]"
                >
                  Instagram
                </a>
                <span aria-hidden="true"> · </span>
                <a
                  href={SITE_CONFIG.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FAF7F2]"
                >
                  TikTok
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Zone 3: Collapsible SEO "Areas We Serve in Lagos" Coverage Directory */}
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setDirectoryOpen((prev) => !prev)}
            aria-expanded={directoryOpen}
            className="flex w-full items-center justify-between text-left"
          >
            <div>
              <p className="text-xs font-semibold text-[#F58220]">
                Lagos Coverage Directory · 26 Dedicated Catering Hubs
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs text-[#C5BCB2]">
              {directoryOpen ? 'Collapse' : 'Expand'}
              {directoryOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </span>
          </button>

          {directoryOpen && (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {LOCATION_CLUSTERS.map((cluster) => (
                <div key={cluster}>
                  <p className="text-xs font-semibold text-[#FAF7F2]">{cluster}</p>
                  <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-[#C5BCB2]">
                    {getLocationsByClusterLive(cluster).map((loc) => (
                      <li key={loc.slug}>
                        <Link
                          href={`/catering/${loc.slug}`}
                          className="transition-colors hover:text-[#F58220] hover:underline underline-offset-4"
                        >
                          {loc.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Zone 4: Oversized Sculptural Wordmark with Emboss-on-Hover Relief */}
      <div className="border-t border-white/10 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div
            onMouseEnter={() => setWordmarkHovered(true)}
            onMouseLeave={() => setWordmarkHovered(false)}
            className="select-none text-center font-display text-[11vw] font-bold leading-none tracking-tight transition-all duration-300 sm:text-7xl lg:text-8xl"
            style={{
              color: wordmarkHovered ? '#FAF7F2' : 'rgba(250, 247, 242, 0.16)',
              transform: wordmarkHovered ? 'translateY(-4px)' : 'translateY(0px)',
              textShadow: wordmarkHovered
                ? '0 14px 36px rgba(245, 130, 32, 0.55)'
                : '0 2px 0 rgba(255, 255, 255, 0.04)',
            }}
          >
            {siteSettings.brandName.toUpperCase()}
          </div>
        </div>
      </div>

      {/* Zone 5: Standardized Legal & Attribution Rail */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-[#C5BCB2] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span>© 2026 {siteSettings.brandName} Catering Services. All rights reserved.</span>
            <span aria-hidden="true">·</span>
            <a href="/sitemap.xml" className="hover:text-[#FAF7F2]">
              Sitemap
            </a>
            <span aria-hidden="true">·</span>
            <Link href="/partners" className="hover:text-[#FAF7F2]">
              B2B Terms
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/admin" className="hover:text-[#FAF7F2]">
              Admin
            </Link>
          </div>

          <div className="font-mono-tabular text-[#FAF7F2]">
            Lagos, Nigeria · {watTime}
          </div>

          <div>
            <a
              href={SITE_CONFIG.attribution.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C5BCB2] transition-colors hover:text-[#F58220]"
            >
              {SITE_CONFIG.attribution.label}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
