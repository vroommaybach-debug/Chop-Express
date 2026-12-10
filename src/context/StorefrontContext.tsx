'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { StaticImageData } from 'next/image';
import {
  SITE_CONFIG,
  TIER_PRICING,
  type PackageTier,
  type TierPricingConfig,
} from '@/src/config/site';
import { CULINARY_IMAGES, type CulinaryImageKey } from '@/src/lib/culinaryAssets';
import {
  MENU_CATEGORIES,
  type MenuCategory,
  type MenuCategoryId,
  type MenuDish,
  type PortfolioCaseStudy,
} from '@/src/data/menusAndEvents';
import {
  type LagosLocation,
  type LocationCluster,
} from '@/src/data/lagosLocations';
import type { HubDesignSystemKey } from '@/src/lib/hubDesignSystems';
import { buildLiveLocations, buildLivePortfolio } from '@/src/lib/liveCatalog';
import type {
  ManagedAssetSlotKey,
  PublicStorefrontSnapshot,
  StoredCustomLocation,
} from '@/src/lib/serverStore';

export interface LiveSiteSettings {
  brandName: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImageUrl: string;
  logoLightUrl: string;
  logoDarkUrl: string;
  bookingBannerText: string;
  whatsappNumber: string;
  phoneDisplay: string;
  bookingsEmail: string;
  corporateEmail: string;
  dispatchHubs: string;
  operatingHours: string;
  classicMinNgn: number;
  classicMaxNgn: number;
  premiumMinNgn: number;
  premiumMaxNgn: number;
  vvipMinNgn: number;
  vvipMaxNgn: number;
  hasServerOverride: boolean;
}

export interface ManagedAssetRecord {
  id: string;
  title: string;
  slotKey: ManagedAssetSlotKey;
  imageUrl: string;
  altText: string;
  caption: string;
  active: boolean;
}

export interface ManagedMenuDishRecord extends MenuDish {
  categoryId: MenuCategoryId;
  active: boolean;
  sortOrder: number;
  isCustomOverride?: boolean;
}

export interface ManagedPortfolioRecord extends PortfolioCaseStudy {
  imageUrl?: string;
  active: boolean;
  isCustomOverride?: boolean;
}

export interface LocationOverrideRecord {
  slug: string;
  name: string;
  cluster?: LocationCluster;
  designSystem?: HubDesignSystemKey;
  heroImageUrl?: string;
  heroHeadline: string;
  localIntro: string;
  landmarkVenues?: string[];
  recommendedPackageName: string;
  recommendedTier: PackageTier;
  logisticsNote: string;
  faqQuestion: string;
  faqAnswer: string;
  testimonialQuote?: string;
  testimonialAuthor?: string;
  testimonialEventType?: string;
  active: boolean;
}

export interface ResolvedVisualAsset {
  src: string | StaticImageData;
  fallbackSrc: StaticImageData;
  alt: string;
  caption: string;
}

const DEFAULT_SITE_SETTINGS: LiveSiteSettings = {
  brandName: SITE_CONFIG.brandName,
  heroEyebrow: 'Lagos Island & Mainland · Full Party Food Affairs',
  heroHeadline: 'Lagos Item 7 Mastery, Served Piping Hot on Cue.',
  heroSubheadline:
    'Smoky firewood-grade Party Jollof, sizzling Asun & suya grills, live small chops, and uniformed floor crews built for Lagos weddings, milestone Owambes, and corporate summits.',
  heroImageUrl: '',
  logoLightUrl: '',
  logoDarkUrl: '',
  bookingBannerText: 'Now Booking Q1/Q2 2027 Lagos Events · Island & Mainland Dispatch',
  whatsappNumber: SITE_CONFIG.whatsappNumber,
  phoneDisplay: SITE_CONFIG.phoneDisplay,
  bookingsEmail: SITE_CONFIG.bookingsEmail,
  corporateEmail: SITE_CONFIG.corporateEmail,
  dispatchHubs: SITE_CONFIG.dispatchHubs,
  operatingHours: SITE_CONFIG.operatingHours,
  classicMinNgn: TIER_PRICING.Classic.minPerGuestNgn,
  classicMaxNgn: TIER_PRICING.Classic.maxPerGuestNgn,
  premiumMinNgn: TIER_PRICING.Premium.minPerGuestNgn,
  premiumMaxNgn: TIER_PRICING.Premium.maxPerGuestNgn,
  vvipMinNgn: TIER_PRICING.VVIP.minPerGuestNgn,
  vvipMaxNgn: TIER_PRICING.VVIP.maxPerGuestNgn,
  hasServerOverride: false,
};

interface StorefrontContextValue {
  liveConnected: boolean;
  siteSettings: LiveSiteSettings;
  tierPricing: Record<PackageTier, TierPricingConfig>;
  managedAssets: ManagedAssetRecord[];
  allMenuDishes: ManagedMenuDishRecord[];
  menuCategories: MenuCategory[];
  portfolioStudies: ManagedPortfolioRecord[];
  locations: LagosLocation[];
  locationOverridesMap: Record<string, LocationOverrideRecord>;
  getLocationsByClusterLive: (cluster: LocationCluster) => LagosLocation[];
  getLocationBySlugLive: (slug: string) => LagosLocation | undefined;
  getAssetForSlot: (slotKey: CulinaryImageKey, explicitUrl?: string) => ResolvedVisualAsset;
  buildWhatsAppUrl: (message: string) => string;
  refreshStorefront: () => Promise<void>;
}

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function StorefrontProvider({ children }: { children: React.ReactNode }) {
  const [liveConnected, setLiveConnected] = useState(false);
  const [siteSettings, setSiteSettings] = useState<LiveSiteSettings>(DEFAULT_SITE_SETTINGS);
  const [managedAssets, setManagedAssets] = useState<ManagedAssetRecord[]>([]);
  const [cmsMenus, setCmsMenus] = useState<ManagedMenuDishRecord[]>([]);
  const [cmsPortfolio, setCmsPortfolio] = useState<ManagedPortfolioRecord[]>([]);
  const [deletedPortfolioIds, setDeletedPortfolioIds] = useState<string[]>([]);
  const [customLocations, setCustomLocations] = useState<StoredCustomLocation[]>([]);
  const [deletedLocationSlugs, setDeletedLocationSlugs] = useState<string[]>([]);
  const [locationOverridesMap, setLocationOverridesMap] = useState<
    Record<string, LocationOverrideRecord>
  >({});

  const applySnapshot = useCallback((snap: PublicStorefrontSnapshot) => {
    setLiveConnected(true);
    if (snap.siteSettings) {
      const data = snap.siteSettings;
      setSiteSettings({
        brandName: data.brandName || DEFAULT_SITE_SETTINGS.brandName,
        heroEyebrow: data.heroEyebrow || DEFAULT_SITE_SETTINGS.heroEyebrow,
        heroHeadline: data.heroHeadline || DEFAULT_SITE_SETTINGS.heroHeadline,
        heroSubheadline: data.heroSubheadline || DEFAULT_SITE_SETTINGS.heroSubheadline,
        heroImageUrl: data.heroImageUrl || '',
        logoLightUrl: data.logoLightUrl || '',
        logoDarkUrl: data.logoDarkUrl || '',
        bookingBannerText: data.bookingBannerText || DEFAULT_SITE_SETTINGS.bookingBannerText,
        whatsappNumber: data.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber,
        phoneDisplay: data.phoneDisplay || DEFAULT_SITE_SETTINGS.phoneDisplay,
        bookingsEmail: data.bookingsEmail || DEFAULT_SITE_SETTINGS.bookingsEmail,
        corporateEmail: data.corporateEmail || DEFAULT_SITE_SETTINGS.corporateEmail,
        dispatchHubs: data.dispatchHubs || DEFAULT_SITE_SETTINGS.dispatchHubs,
        operatingHours: data.operatingHours || DEFAULT_SITE_SETTINGS.operatingHours,
        classicMinNgn: Number(data.classicMinNgn) || DEFAULT_SITE_SETTINGS.classicMinNgn,
        classicMaxNgn: Number(data.classicMaxNgn) || DEFAULT_SITE_SETTINGS.classicMaxNgn,
        premiumMinNgn: Number(data.premiumMinNgn) || DEFAULT_SITE_SETTINGS.premiumMinNgn,
        premiumMaxNgn: Number(data.premiumMaxNgn) || DEFAULT_SITE_SETTINGS.premiumMaxNgn,
        vvipMinNgn: Number(data.vvipMinNgn) || DEFAULT_SITE_SETTINGS.vvipMinNgn,
        vvipMaxNgn: Number(data.vvipMaxNgn) || DEFAULT_SITE_SETTINGS.vvipMaxNgn,
        hasServerOverride: true,
      });
    }

    if (Array.isArray(snap.assets)) {
      setManagedAssets(
        snap.assets.map((a) => ({
          id: a.id,
          title: a.title,
          slotKey: a.slotKey,
          imageUrl: a.imageUrl,
          altText: a.altText,
          caption: a.caption,
          active: a.active,
        }))
      );
    }

    if (Array.isArray(snap.menus)) {
      setCmsMenus(
        snap.menus.map((d) => ({
          id: d.id,
          name: d.name,
          categoryId: d.categoryId,
          description: d.description,
          tier: d.tier,
          spiceNote: d.spiceNote,
          pairingHint: d.pairingHint,
          active: d.active,
          sortOrder: d.sortOrder,
          isCustomOverride: true,
        }))
      );
    }

    if (Array.isArray(snap.portfolio)) {
      setCmsPortfolio(
        snap.portfolio.map((p) => ({
          id: p.id,
          title: p.title,
          eventType: p.eventType,
          locationName: p.locationName,
          locationSlug: p.locationSlug,
          guestsServed: p.guestsServed,
          serviceWindow: p.serviceWindow,
          menuHighlights: p.menuHighlights,
          outcomeQuote: p.outcomeQuote,
          imageUrl: p.imageUrl,
          imageKey: p.imageKey,
          active: p.active,
          isCustomOverride: true,
        }))
      );
    }

    if (Array.isArray(snap.deletedPortfolioIds)) {
      setDeletedPortfolioIds(snap.deletedPortfolioIds);
    }

    if (Array.isArray(snap.customLocations)) {
      setCustomLocations(snap.customLocations);
    }

    if (Array.isArray(snap.deletedLocationSlugs)) {
      setDeletedLocationSlugs(snap.deletedLocationSlugs);
    }

    if (snap.locationOverrides && typeof snap.locationOverrides === 'object') {
      const nextMap: Record<string, LocationOverrideRecord> = {};
      Object.entries(snap.locationOverrides).forEach(([slug, ov]) => {
        nextMap[slug] = {
          slug: ov.slug || slug,
          name: ov.name,
          cluster: ov.cluster,
          designSystem: ov.designSystem,
          heroImageUrl: ov.heroImageUrl,
          heroHeadline: ov.heroHeadline,
          localIntro: ov.localIntro,
          landmarkVenues: ov.landmarkVenues,
          recommendedPackageName: ov.recommendedPackageName,
          recommendedTier: ov.recommendedTier,
          logisticsNote: ov.logisticsNote,
          faqQuestion: ov.faqQuestion,
          faqAnswer: ov.faqAnswer,
          testimonialQuote: ov.testimonialQuote,
          testimonialAuthor: ov.testimonialAuthor,
          testimonialEventType: ov.testimonialEventType,
          active: ov.active,
        };
      });
      setLocationOverridesMap(nextMap);
    }
  }, []);

  const refreshStorefront = useCallback(async () => {
    try {
      const res = await fetch('/api/storefront', { cache: 'no-store' });
      if (!res.ok) return;
      const snap = (await res.json()) as PublicStorefrontSnapshot;
      applySnapshot(snap);
    } catch {
      // Keep existing snapshot on transient network hiccup
    }
  }, [applySnapshot]);

  useEffect(() => {
    let active = true;

    void fetch('/api/storefront', { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<PublicStorefrontSnapshot>) : null))
      .then((snap) => {
        if (active && snap) applySnapshot(snap);
      })
      .catch(() => {});

    let eventSource: EventSource | null = null;
    if (typeof EventSource !== 'undefined') {
      eventSource = new EventSource('/api/storefront/stream');
      eventSource.addEventListener('storefront', (event) => {
        if (!active) return;
        try {
          const snap = JSON.parse((event as MessageEvent).data) as PublicStorefrontSnapshot;
          applySnapshot(snap);
        } catch {
          // Ignore malformed event payload
        }
      });
    }

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('chop_express_cms');
      channel.onmessage = () => {
        if (active) void refreshStorefront();
      };
    }

    return () => {
      active = false;
      eventSource?.close();
      channel?.close();
    };
  }, [applySnapshot, refreshStorefront]);

  const tierPricing = useMemo<Record<PackageTier, TierPricingConfig>>(
    () => ({
      Classic: {
        ...TIER_PRICING.Classic,
        minPerGuestNgn: siteSettings.classicMinNgn,
        maxPerGuestNgn: siteSettings.classicMaxNgn,
      },
      Premium: {
        ...TIER_PRICING.Premium,
        minPerGuestNgn: siteSettings.premiumMinNgn,
        maxPerGuestNgn: siteSettings.premiumMaxNgn,
      },
      VVIP: {
        ...TIER_PRICING.VVIP,
        minPerGuestNgn: siteSettings.vvipMinNgn,
        maxPerGuestNgn: siteSettings.vvipMaxNgn,
      },
    }),
    [siteSettings]
  );

  const allMenuDishes = useMemo<ManagedMenuDishRecord[]>(() => {
    const overrideById = new Map<string, ManagedMenuDishRecord>();
    cmsMenus.forEach((dish) => overrideById.set(dish.id, dish));

    const merged: ManagedMenuDishRecord[] = [];
    const seenIds = new Set<string>();

    MENU_CATEGORIES.forEach((cat) => {
      cat.dishes.forEach((d, idx) => {
        seenIds.add(d.id);
        const override = overrideById.get(d.id);
        if (override) {
          merged.push(override);
        } else {
          merged.push({
            ...d,
            categoryId: cat.id,
            active: true,
            sortOrder: idx + 1,
            isCustomOverride: false,
          });
        }
      });
    });

    cmsMenus.forEach((dish) => {
      if (!seenIds.has(dish.id)) {
        merged.push(dish);
      }
    });

    return merged.sort((a, b) => a.sortOrder - b.sortOrder);
  }, [cmsMenus]);

  const menuCategories = useMemo<MenuCategory[]>(() => {
    return MENU_CATEGORIES.map((cat) => ({
      ...cat,
      dishes: allMenuDishes.filter((d) => d.categoryId === cat.id && d.active),
    }));
  }, [allMenuDishes]);

  const portfolioStudies = useMemo<ManagedPortfolioRecord[]>(() => {
    return buildLivePortfolio({
      cmsPortfolio: cmsPortfolio.map((p) => ({
        id: p.id,
        title: p.title,
        eventType: p.eventType,
        locationName: p.locationName,
        locationSlug: p.locationSlug,
        guestsServed: p.guestsServed,
        serviceWindow: p.serviceWindow,
        menuHighlights: p.menuHighlights,
        outcomeQuote: p.outcomeQuote,
        imageUrl: p.imageUrl || '',
        imageKey: p.imageKey,
        active: p.active,
      })),
      deletedPortfolioIds,
    });
  }, [cmsPortfolio, deletedPortfolioIds]);

  const locations = useMemo<LagosLocation[]>(() => {
    const serverOverrides: Record<
      string,
      import('@/src/lib/serverStore').StoredLocationOverride
    > = {};
    Object.entries(locationOverridesMap).forEach(([slug, ov]) => {
      serverOverrides[slug] = {
        ...ov,
        updatedAt: '',
      };
    });
    return buildLiveLocations({
      locationOverrides: serverOverrides,
      customLocations,
      deletedLocationSlugs,
    });
  }, [locationOverridesMap, customLocations, deletedLocationSlugs]);

  const value = useMemo<StorefrontContextValue>(() => {
    const getLocationsByClusterLive = (cluster: LocationCluster) =>
      locations.filter((l) => l.cluster === cluster);

    const getLocationBySlugLive = (slug: string) =>
      locations.find((l) => l.slug === slug.toLowerCase());

    const getAssetForSlot = (
      slotKey: CulinaryImageKey,
      explicitUrl?: string
    ): ResolvedVisualAsset => {
      const fallback = CULINARY_IMAGES[slotKey];
      if (explicitUrl && explicitUrl.trim().length > 4) {
        return {
          src: explicitUrl.trim(),
          fallbackSrc: fallback.src,
          alt: fallback.alt,
          caption: fallback.caption,
        };
      }
      if (slotKey === 'heroJollof' && siteSettings.heroImageUrl.trim().length > 4) {
        return {
          src: siteSettings.heroImageUrl.trim(),
          fallbackSrc: fallback.src,
          alt: fallback.alt,
          caption: fallback.caption,
        };
      }
      const activeOverride = managedAssets.find(
        (a) => a.active && a.slotKey === slotKey && a.imageUrl.trim().length > 4
      );
      if (activeOverride) {
        return {
          src: activeOverride.imageUrl.trim(),
          fallbackSrc: fallback.src,
          alt: activeOverride.altText || fallback.alt,
          caption: activeOverride.caption || fallback.caption,
        };
      }
      return {
        src: fallback.src,
        fallbackSrc: fallback.src,
        alt: fallback.alt,
        caption: fallback.caption,
      };
    };

    const buildWhatsAppUrl = (message: string) => {
      const clean = (siteSettings.whatsappNumber || SITE_CONFIG.whatsappNumber).replace(
        /[^0-9]/g,
        ''
      );
      return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
    };

    return {
      liveConnected,
      siteSettings,
      tierPricing,
      managedAssets,
      allMenuDishes,
      menuCategories,
      portfolioStudies,
      locations,
      locationOverridesMap,
      getLocationsByClusterLive,
      getLocationBySlugLive,
      getAssetForSlot,
      buildWhatsAppUrl,
      refreshStorefront,
    };
  }, [
    liveConnected,
    siteSettings,
    tierPricing,
    managedAssets,
    allMenuDishes,
    menuCategories,
    portfolioStudies,
    locations,
    locationOverridesMap,
    refreshStorefront,
  ]);

  return (
    <StorefrontContext.Provider value={value}>
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) {
    throw new Error('useStorefront must be used inside StorefrontProvider');
  }
  return ctx;
}

export function useOptionalStorefront() {
  return useContext(StorefrontContext);
}
