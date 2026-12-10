import { NextRequest, NextResponse } from 'next/server';
import { extractBearerFromRequest, verifyAdminBearerToken } from '@/src/lib/adminAuth';
import type { PackageTier } from '@/src/config/site';
import {
  LAGOS_LOCATIONS,
  LOCATION_CLUSTERS,
  type LocationCluster,
} from '@/src/data/lagosLocations';
import {
  MENU_CATEGORIES,
  PORTFOLIO_CASE_STUDIES,
  type MenuCategoryId,
  type PortfolioCaseStudy,
} from '@/src/data/menusAndEvents';
import type { CulinaryImageKey } from '@/src/lib/culinaryAssets';
import {
  HUB_DESIGN_SYSTEM_KEYS,
  getDefaultDesignSystemForCluster,
  type HubDesignSystemKey,
} from '@/src/lib/hubDesignSystems';
import {
  clampStr,
  readServerStore,
  sanitizeSafeImageUrl,
  writeServerStore,
  type ManagedAssetSlotKey,
  type StoredAsset,
  type StoredCustomLocation,
  type StoredLocationOverride,
  type StoredMenuDish,
  type StoredPortfolioStudy,
} from '@/src/lib/serverStore';

export const dynamic = 'force-dynamic';

const VALID_TIERS = new Set<PackageTier>(['Classic', 'Premium', 'VVIP']);
const VALID_CLUSTERS = new Set<LocationCluster>(LOCATION_CLUSTERS);
const VALID_DESIGN_SYSTEMS = new Set<HubDesignSystemKey>(HUB_DESIGN_SYSTEM_KEYS);
const VALID_CATEGORIES = new Set<MenuCategoryId>(MENU_CATEGORIES.map((c) => c.id));
const VALID_SLOTS = new Set<ManagedAssetSlotKey>([
  'heroJollof',
  'smallChops',
  'asunGrill',
  'corporateBox',
  'traditionalSwallow',
  'owambeHospitality',
  'brandLogoLight',
  'brandLogoDark',
  'custom',
]);
const VALID_IMAGE_KEYS = new Set<CulinaryImageKey>([
  'heroJollof',
  'smallChops',
  'asunGrill',
  'corporateBox',
  'traditionalSwallow',
  'owambeHospitality',
]);
const VALID_EVENT_TYPES = new Set<PortfolioCaseStudy['eventType']>([
  'Wedding',
  'Corporate',
  'Owambe',
  'Private Dinner',
]);
const STATIC_LOC_SLUGS = new Set(LAGOS_LOCATIONS.map((l) => l.slug));
const STATIC_PORTFOLIO_IDS = new Set(PORTFOLIO_CASE_STUDIES.map((p) => p.id));
const RESERVED_LOC_SLUGS = new Set(['admin', 'catering', 'partners', 'api']);

function slugifyId(input: string, fallbackPrefix: string): string {
  const clean = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return clean || `${fallbackPrefix}-${Date.now()}`;
}

export async function PUT(req: NextRequest) {
  if (!verifyAdminBearerToken(extractBearerFromRequest(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { kind?: string; data?: Record<string, unknown> };
  try {
    body = (await req.json()) as { kind?: string; data?: Record<string, unknown> };
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  if (body.kind !== 'siteSettings' || !body.data) {
    return NextResponse.json({ error: 'Unsupported update payload.' }, { status: 400 });
  }

  const d = body.data;
  const cleanWa = String(d.whatsappNumber || '').replace(/[^0-9]/g, '').slice(0, 20);
  if (cleanWa.length < 10) {
    return NextResponse.json(
      { error: 'WhatsApp number must contain 10 to 20 digits.' },
      { status: 400 }
    );
  }

  const rawHeroUrl = typeof d.heroImageUrl === 'string' ? d.heroImageUrl.trim() : '';
  const safeHeroUrl = rawHeroUrl ? sanitizeSafeImageUrl(rawHeroUrl) : '';
  if (rawHeroUrl && !safeHeroUrl) {
    return NextResponse.json(
      { error: 'Hero image must be an uploaded photo or valid https:// / relative URL.' },
      { status: 400 }
    );
  }

  const rawLogoLightUrl = typeof d.logoLightUrl === 'string' ? d.logoLightUrl.trim() : '';
  const safeLogoLightUrl = rawLogoLightUrl ? sanitizeSafeImageUrl(rawLogoLightUrl) : '';
  if (rawLogoLightUrl && !safeLogoLightUrl) {
    return NextResponse.json(
      { error: 'Light-surface logo must be an uploaded PNG/WebP or valid URL.' },
      { status: 400 }
    );
  }

  const rawLogoDarkUrl = typeof d.logoDarkUrl === 'string' ? d.logoDarkUrl.trim() : '';
  const safeLogoDarkUrl = rawLogoDarkUrl ? sanitizeSafeImageUrl(rawLogoDarkUrl) : '';
  if (rawLogoDarkUrl && !safeLogoDarkUrl) {
    return NextResponse.json(
      { error: 'Dark-surface logo must be an uploaded PNG/WebP or valid URL.' },
      { status: 400 }
    );
  }

  const store = readServerStore();
  const classicMin = Math.max(1000, Number(d.classicMinNgn) || store.siteSettings.classicMinNgn);
  const classicMax = Math.max(classicMin, Number(d.classicMaxNgn) || classicMin);
  const premiumMin = Math.max(1000, Number(d.premiumMinNgn) || store.siteSettings.premiumMinNgn);
  const premiumMax = Math.max(premiumMin, Number(d.premiumMaxNgn) || premiumMin);
  const vvipMin = Math.max(1000, Number(d.vvipMinNgn) || store.siteSettings.vvipMinNgn);
  const vvipMax = Math.max(vvipMin, Number(d.vvipMaxNgn) || vvipMin);

  const nextSettings = {
    brandName: clampStr(d.brandName, 80) || store.siteSettings.brandName,
    heroEyebrow: clampStr(d.heroEyebrow, 140),
    heroHeadline: clampStr(d.heroHeadline, 180),
    heroSubheadline: clampStr(d.heroSubheadline, 500),
    heroImageUrl: safeHeroUrl,
    logoLightUrl: safeLogoLightUrl,
    logoDarkUrl: safeLogoDarkUrl,
    bookingBannerText: clampStr(d.bookingBannerText, 160),
    whatsappNumber: cleanWa,
    phoneDisplay: clampStr(d.phoneDisplay, 30),
    bookingsEmail: clampStr(d.bookingsEmail, 120),
    corporateEmail: clampStr(d.corporateEmail, 120),
    dispatchHubs: clampStr(d.dispatchHubs, 180),
    operatingHours: clampStr(d.operatingHours, 100),
    classicMinNgn: classicMin,
    classicMaxNgn: classicMax,
    premiumMinNgn: premiumMin,
    premiumMaxNgn: premiumMax,
    vvipMinNgn: vvipMin,
    vvipMaxNgn: vvipMax,
    updatedAt: new Date().toISOString(),
  };

  writeServerStore({ ...store, siteSettings: nextSettings }, true);
  return NextResponse.json({ ok: true, siteSettings: nextSettings });
}

export async function POST(req: NextRequest) {
  if (!verifyAdminBearerToken(extractBearerFromRequest(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  const kind = String(body.kind || '');
  const store = readServerStore();
  const now = new Date().toISOString();

  if (kind === 'syncBaseline') {
    const existingIds = new Set(store.menus.map((m) => m.id));
    const coreDishes: StoredMenuDish[] = MENU_CATEGORIES.flatMap((c) =>
      c.dishes.slice(0, 2).map((d, i) => ({
        id: d.id,
        name: d.name.slice(0, 120),
        categoryId: c.id,
        description: d.description.slice(0, 400),
        tier: d.tier,
        spiceNote: d.spiceNote.slice(0, 80),
        pairingHint: d.pairingHint.slice(0, 160),
        active: true,
        sortOrder: i + 1,
        updatedAt: now,
      }))
    )
      .slice(0, 8)
      .filter((d) => !existingIds.has(d.id));

    writeServerStore(
      {
        ...store,
        menus: [...store.menus, ...coreDishes],
      },
      true
    );
    return NextResponse.json({ ok: true, syncedCount: coreDishes.length });
  }

  if (kind === 'asset') {
    const d = (body.data || {}) as Record<string, unknown>;
    const rawUrl = typeof d.imageUrl === 'string' ? d.imageUrl.trim() : '';
    const safeUrl = sanitizeSafeImageUrl(rawUrl);
    if (!safeUrl) {
      return NextResponse.json(
        { error: 'Upload an image file or provide a valid https:// / relative URL.' },
        { status: 400 }
      );
    }

    const slotKey = VALID_SLOTS.has(d.slotKey as ManagedAssetSlotKey)
      ? (d.slotKey as ManagedAssetSlotKey)
      : 'custom';
    const title = clampStr(d.title, 120);
    if (!title) {
      return NextResponse.json({ error: 'Asset title is required.' }, { status: 400 });
    }

    const requestedId = clampStr(d.id, 100);
    const id = requestedId || slugifyId(`${slotKey}-${title}`, 'asset');
    const record: StoredAsset = {
      id,
      title,
      slotKey,
      imageUrl: safeUrl,
      altText: clampStr(d.altText, 300) || title,
      caption: clampStr(d.caption, 180),
      active: d.active !== false,
      updatedAt: now,
    };

    const nextAssets = [record, ...store.assets.filter((a) => a.id !== id)];

    // Keep hero/logo siteSettings shortcuts synchronized automatically when overriding hero or logo slots
    let nextSiteSettings = store.siteSettings;
    if (record.active) {
      if (slotKey === 'brandLogoLight') {
        nextSiteSettings = { ...nextSiteSettings, logoLightUrl: safeUrl, updatedAt: now };
      } else if (slotKey === 'brandLogoDark') {
        nextSiteSettings = { ...nextSiteSettings, logoDarkUrl: safeUrl, updatedAt: now };
      } else if (slotKey === 'heroJollof') {
        nextSiteSettings = { ...nextSiteSettings, heroImageUrl: safeUrl, updatedAt: now };
      }
    }

    writeServerStore(
      {
        ...store,
        siteSettings: nextSiteSettings,
        assets: nextAssets,
      },
      true
    );
    return NextResponse.json({ ok: true, asset: record });
  }

  if (kind === 'assetToggle') {
    const id = clampStr(body.id, 100);
    const active = Boolean(body.active);
    const targetAsset = store.assets.find((a) => a.id === id);
    const nextAssets = store.assets.map((a) =>
      a.id === id ? { ...a, active, updatedAt: now } : a
    );
    let nextSiteSettings = store.siteSettings;
    if (targetAsset) {
      if (targetAsset.slotKey === 'heroJollof') {
        nextSiteSettings = {
          ...nextSiteSettings,
          heroImageUrl: active ? targetAsset.imageUrl : '',
          updatedAt: now,
        };
      } else if (targetAsset.slotKey === 'brandLogoLight') {
        nextSiteSettings = {
          ...nextSiteSettings,
          logoLightUrl: active ? targetAsset.imageUrl : '',
          updatedAt: now,
        };
      } else if (targetAsset.slotKey === 'brandLogoDark') {
        nextSiteSettings = {
          ...nextSiteSettings,
          logoDarkUrl: active ? targetAsset.imageUrl : '',
          updatedAt: now,
        };
      }
    }
    writeServerStore({ ...store, siteSettings: nextSiteSettings, assets: nextAssets }, true);
    return NextResponse.json({ ok: true });
  }

  if (kind === 'dish') {
    const d = (body.data || {}) as Record<string, unknown>;
    const name = clampStr(d.name, 120);
    if (!name) {
      return NextResponse.json({ error: 'Dish name is required.' }, { status: 400 });
    }

    const id = clampStr(d.id, 80) || slugifyId(name, 'dish');
    const categoryId = VALID_CATEGORIES.has(d.categoryId as MenuCategoryId)
      ? (d.categoryId as MenuCategoryId)
      : 'item-7-classics';
    const tier = VALID_TIERS.has(d.tier as PackageTier) ? (d.tier as PackageTier) : 'Premium';

    const record: StoredMenuDish = {
      id,
      name,
      categoryId,
      description: clampStr(d.description, 400),
      tier,
      spiceNote: clampStr(d.spiceNote, 80),
      pairingHint: clampStr(d.pairingHint, 160),
      active: d.active !== false,
      sortOrder: Number.isFinite(Number(d.sortOrder)) ? Number(d.sortOrder) : 10,
      updatedAt: now,
    };

    const nextMenus = [record, ...store.menus.filter((m) => m.id !== id)];
    writeServerStore({ ...store, menus: nextMenus }, true);
    return NextResponse.json({ ok: true, dish: record });
  }

  if (kind === 'dishToggle') {
    const d = (body.dish || {}) as Record<string, unknown>;
    const id = clampStr(d.id, 80);
    if (!id) {
      return NextResponse.json({ error: 'Dish id is required.' }, { status: 400 });
    }
    const existing = store.menus.find((m) => m.id === id);
    const nextActive = typeof d.nextActive === 'boolean' ? d.nextActive : !existing?.active;

    let nextMenus: StoredMenuDish[];
    if (existing) {
      nextMenus = store.menus.map((m) =>
        m.id === id ? { ...m, active: nextActive, updatedAt: now } : m
      );
    } else {
      const categoryId = VALID_CATEGORIES.has(d.categoryId as MenuCategoryId)
        ? (d.categoryId as MenuCategoryId)
        : 'item-7-classics';
      const tier = VALID_TIERS.has(d.tier as PackageTier) ? (d.tier as PackageTier) : 'Classic';
      const record: StoredMenuDish = {
        id,
        name: clampStr(d.name, 120) || id,
        categoryId,
        description: clampStr(d.description, 400),
        tier,
        spiceNote: clampStr(d.spiceNote, 80),
        pairingHint: clampStr(d.pairingHint, 160),
        active: nextActive,
        sortOrder: Number.isFinite(Number(d.sortOrder)) ? Number(d.sortOrder) : 10,
        updatedAt: now,
      };
      nextMenus = [...store.menus, record];
    }

    writeServerStore({ ...store, menus: nextMenus }, true);
    return NextResponse.json({ ok: true });
  }

  if (kind === 'portfolio') {
    const d = (body.data || {}) as Record<string, unknown>;
    const title = clampStr(d.title, 140);
    if (!title) {
      return NextResponse.json({ error: 'Case study title is required.' }, { status: 400 });
    }

    const rawUrl = typeof d.imageUrl === 'string' ? d.imageUrl.trim() : '';
    const safeUrl = rawUrl ? sanitizeSafeImageUrl(rawUrl) : '';
    if (rawUrl && !safeUrl) {
      return NextResponse.json(
        { error: 'Case study image URL must be https://, http://, or a / relative URL.' },
        { status: 400 }
      );
    }

    const id = clampStr(d.id, 80) || slugifyId(title, 'case');
    const eventType = VALID_EVENT_TYPES.has(d.eventType as PortfolioCaseStudy['eventType'])
      ? (d.eventType as PortfolioCaseStudy['eventType'])
      : 'Wedding';
    const imageKey = VALID_IMAGE_KEYS.has(d.imageKey as CulinaryImageKey)
      ? (d.imageKey as CulinaryImageKey)
      : 'owambeHospitality';
    const highlights = Array.isArray(d.menuHighlights)
      ? d.menuHighlights.map((s) => clampStr(s, 80)).filter(Boolean).slice(0, 8)
      : [];

    const record: StoredPortfolioStudy = {
      id,
      title,
      eventType,
      locationName: clampStr(d.locationName, 80) || 'Lekki Phase 1',
      locationSlug: slugifyId(clampStr(d.locationSlug, 80), 'lekki-phase-1'),
      guestsServed: Math.max(1, Number(d.guestsServed) || 200),
      serviceWindow: clampStr(d.serviceWindow, 80),
      menuHighlights: highlights,
      outcomeQuote: clampStr(d.outcomeQuote, 320),
      imageUrl: safeUrl,
      imageKey,
      active: d.active !== false,
      updatedAt: now,
    };

    const nextDeletedPortfolio = store.deletedPortfolioIds.filter((pid) => pid !== id);
    const nextPortfolio = [record, ...store.portfolio.filter((p) => p.id !== id)];
    writeServerStore(
      { ...store, portfolio: nextPortfolio, deletedPortfolioIds: nextDeletedPortfolio },
      true
    );
    return NextResponse.json({ ok: true, study: record });
  }

  if (kind === 'locationOverride') {
    const slug = clampStr(body.slug, 80).toLowerCase();
    const isActiveStatic =
      STATIC_LOC_SLUGS.has(slug) && !store.deletedLocationSlugs.includes(slug);
    const customIndex = store.customLocations.findIndex((c) => c.slug === slug);
    const isCustom = customIndex >= 0 && !store.deletedLocationSlugs.includes(slug);
    if (!isActiveStatic && !isCustom) {
      return NextResponse.json({ error: 'Active Lagos neighborhood hub not found.' }, { status: 404 });
    }

    const d = (body.data || {}) as Record<string, unknown>;
    const recommendedTier = VALID_TIERS.has(d.recommendedTier as PackageTier)
      ? (d.recommendedTier as PackageTier)
      : 'Premium';
    const cluster = VALID_CLUSTERS.has(d.cluster as LocationCluster)
      ? (d.cluster as LocationCluster)
      : undefined;
    const designSystem = VALID_DESIGN_SYSTEMS.has(d.designSystem as HubDesignSystemKey)
      ? (d.designSystem as HubDesignSystemKey)
      : undefined;

    const rawHeroUrl = typeof d.heroImageUrl === 'string' ? d.heroImageUrl.trim() : '';
    const safeHeroUrl = rawHeroUrl ? sanitizeSafeImageUrl(rawHeroUrl) : '';
    if (rawHeroUrl && !safeHeroUrl) {
      return NextResponse.json(
        { error: 'Hub hero image must be an uploaded photo or valid https:// / relative URL.' },
        { status: 400 }
      );
    }

    const landmarkVenues = Array.isArray(d.landmarkVenues)
      ? d.landmarkVenues.map((v) => clampStr(v, 80)).filter(Boolean).slice(0, 8)
      : typeof d.landmarkVenuesText === 'string'
        ? d.landmarkVenuesText
            .split(',')
            .map((v) => clampStr(v, 80))
            .filter(Boolean)
            .slice(0, 8)
        : undefined;

    const override: StoredLocationOverride = {
      slug,
      name: clampStr(d.name, 80),
      cluster,
      designSystem,
      heroImageUrl: safeHeroUrl,
      heroHeadline: clampStr(d.heroHeadline, 180),
      localIntro: clampStr(d.localIntro, 700),
      landmarkVenues,
      recommendedPackageName: clampStr(d.recommendedPackageName, 120),
      recommendedTier,
      logisticsNote: clampStr(d.logisticsNote, 500),
      faqQuestion: clampStr(d.faqQuestion, 240),
      faqAnswer: clampStr(d.faqAnswer, 500),
      testimonialQuote: clampStr(d.testimonialQuote, 320),
      testimonialAuthor: clampStr(d.testimonialAuthor, 80),
      testimonialEventType: clampStr(d.testimonialEventType, 100),
      active: true,
      updatedAt: now,
    };

    const nextOverrides = { ...store.locationOverrides, [slug]: override };
    const nextCustomLocations = [...store.customLocations];
    if (isCustom) {
      const prev = nextCustomLocations[customIndex];
      nextCustomLocations[customIndex] = {
        ...prev,
        name: override.name || prev.name,
        cluster: cluster || prev.cluster,
        designSystem: designSystem || prev.designSystem,
        heroImageUrl: safeHeroUrl,
        heroHeadline: override.heroHeadline || prev.heroHeadline,
        localIntro: override.localIntro || prev.localIntro,
        landmarkVenues: landmarkVenues && landmarkVenues.length > 0 ? landmarkVenues : prev.landmarkVenues,
        recommendedPackageName: override.recommendedPackageName || prev.recommendedPackageName,
        recommendedTier,
        logisticsNote: override.logisticsNote || prev.logisticsNote,
        faqQuestion: override.faqQuestion || prev.faqQuestion,
        faqAnswer: override.faqAnswer || prev.faqAnswer,
        testimonialQuote: override.testimonialQuote || prev.testimonialQuote,
        testimonialAuthor: override.testimonialAuthor || prev.testimonialAuthor,
        testimonialEventType: override.testimonialEventType || prev.testimonialEventType,
        updatedAt: now,
      };
    }

    writeServerStore(
      {
        ...store,
        locationOverrides: nextOverrides,
        customLocations: nextCustomLocations,
      },
      true
    );
    return NextResponse.json({ ok: true, override });
  }

  if (kind === 'locationCreate') {
    const d = (body.data || {}) as Record<string, unknown>;
    const name = clampStr(d.name, 80);
    if (!name) {
      return NextResponse.json({ error: 'Neighborhood name is required.' }, { status: 400 });
    }

    const rawSlugInput = clampStr(d.slug, 80) || name;
    const slug = slugifyId(rawSlugInput, 'lagos-hub');
    if (RESERVED_LOC_SLUGS.has(slug)) {
      return NextResponse.json({ error: 'That URL slug is reserved.' }, { status: 400 });
    }

    const existingStaticActive =
      STATIC_LOC_SLUGS.has(slug) && !store.deletedLocationSlugs.includes(slug);
    const existingCustomActive =
      store.customLocations.some((c) => c.slug === slug) &&
      !store.deletedLocationSlugs.includes(slug);
    if (existingStaticActive || existingCustomActive) {
      return NextResponse.json(
        { error: `A Lagos hub with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }

    const cluster = VALID_CLUSTERS.has(d.cluster as LocationCluster)
      ? (d.cluster as LocationCluster)
      : 'Island Luxury & Corporate';
    const designSystem = VALID_DESIGN_SYSTEMS.has(d.designSystem as HubDesignSystemKey)
      ? (d.designSystem as HubDesignSystemKey)
      : getDefaultDesignSystemForCluster(cluster);
    const recommendedTier = VALID_TIERS.has(d.recommendedTier as PackageTier)
      ? (d.recommendedTier as PackageTier)
      : 'Premium';

    const rawHeroUrl = typeof d.heroImageUrl === 'string' ? d.heroImageUrl.trim() : '';
    const safeHeroUrl = rawHeroUrl ? sanitizeSafeImageUrl(rawHeroUrl) : '';
    if (rawHeroUrl && !safeHeroUrl) {
      return NextResponse.json(
        { error: 'Hub hero image must be an uploaded photo or valid https:// / relative URL.' },
        { status: 400 }
      );
    }

    const landmarkVenues = Array.isArray(d.landmarkVenues)
      ? d.landmarkVenues.map((v) => clampStr(v, 80)).filter(Boolean).slice(0, 8)
      : typeof d.landmarkVenuesText === 'string'
        ? d.landmarkVenuesText
            .split(',')
            .map((v) => clampStr(v, 80))
            .filter(Boolean)
            .slice(0, 8)
        : [`${name} Event Axis`];

    const newLocation: StoredCustomLocation = {
      slug,
      name,
      cluster,
      designSystem,
      heroImageUrl: safeHeroUrl,
      heroHeadline:
        clampStr(d.heroHeadline, 180) ||
        `Elevated Item 7 & Live Party Catering in ${name}.`,
      seoTitle:
        clampStr(d.seoTitle, 140) || `Event Catering in ${name} | Chop Express`,
      seoDescription:
        clampStr(d.seoDescription, 280) ||
        `Full-service Item 7 party catering, smoky Party Jollof, live small chops bars, and hot thermal dispatch in ${name}, Lagos.`,
      localIntro:
        clampStr(d.localIntro, 700) ||
        `Chop Express brings piping-hot smoky Party Jollof, sizzling Asun stations, and uniformed stewards straight to estates and event halls in ${name}.`,
      landmarkVenues: landmarkVenues.length > 0 ? landmarkVenues : [`${name} Event Axis`],
      recommendedPackageName:
        clampStr(d.recommendedPackageName, 120) || `${name} Signature Item 7 Experience`,
      recommendedTier,
      recommendedHighlight:
        clampStr(d.recommendedHighlight, 240) ||
        'Smoky Party Jollof, live small chops & grill station, and full uniformed floor stewards.',
      logisticsNote:
        clampStr(d.logisticsNote, 500) ||
        `Early-morning thermal-locked dispatch across ${name} ensures piping hot arrival 90 minutes ahead of guest seating.`,
      faqQuestion:
        clampStr(d.faqQuestion, 240) ||
        `Do you manage estate gate passes and live setups in ${name}?`,
      faqAnswer:
        clampStr(d.faqAnswer, 500) ||
        `Yes. Our dispatch coordinators handle gate clearance in ${name} 24 hours ahead and bring smokeless live stations.`,
      testimonialQuote:
        clampStr(d.testimonialQuote, 320) ||
        `Our guests in ${name} could not stop talking about the smoky Jollof and fast uniformed table service.`,
      testimonialAuthor: clampStr(d.testimonialAuthor, 80) || 'Chop Express Host',
      testimonialEventType:
        clampStr(d.testimonialEventType, 100) || `Celebration Reception, ${name}`,
      lat: Number.isFinite(Number(d.lat)) ? Number(d.lat) : 6.5244,
      lng: Number.isFinite(Number(d.lng)) ? Number(d.lng) : 3.3792,
      createdAt: now,
      updatedAt: now,
    };

    const nextDeletedSlugs = store.deletedLocationSlugs.filter((s) => s !== slug);
    const nextOverrides = { ...store.locationOverrides };
    delete nextOverrides[slug];
    const nextCustomLocations = [
      ...store.customLocations.filter((c) => c.slug !== slug),
      newLocation,
    ];

    writeServerStore(
      {
        ...store,
        customLocations: nextCustomLocations,
        deletedLocationSlugs: nextDeletedSlugs,
        locationOverrides: nextOverrides,
      },
      true
    );
    return NextResponse.json({ ok: true, location: newLocation });
  }

  return NextResponse.json({ error: 'Unsupported CMS action.' }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  if (!verifyAdminBearerToken(extractBearerFromRequest(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { kind?: string; id?: string };
  try {
    body = (await req.json()) as { kind?: string; id?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  const kind = String(body.kind || '');
  const id = clampStr(body.id, 100);
  if (!id) {
    return NextResponse.json({ error: 'Item id is required.' }, { status: 400 });
  }

  const store = readServerStore();
  if (kind === 'asset') {
    const target = store.assets.find((a) => a.id === id);
    const remaining = store.assets.filter((a) => a.id !== id);
    let nextSiteSettings = store.siteSettings;
    if (target) {
      if (target.slotKey === 'heroJollof' && nextSiteSettings.heroImageUrl === target.imageUrl) {
        nextSiteSettings = { ...nextSiteSettings, heroImageUrl: '', updatedAt: new Date().toISOString() };
      } else if (target.slotKey === 'brandLogoLight' && nextSiteSettings.logoLightUrl === target.imageUrl) {
        nextSiteSettings = { ...nextSiteSettings, logoLightUrl: '', updatedAt: new Date().toISOString() };
      } else if (target.slotKey === 'brandLogoDark' && nextSiteSettings.logoDarkUrl === target.imageUrl) {
        nextSiteSettings = { ...nextSiteSettings, logoDarkUrl: '', updatedAt: new Date().toISOString() };
      }
    }
    writeServerStore({ ...store, siteSettings: nextSiteSettings, assets: remaining }, true);
    return NextResponse.json({ ok: true });
  }
  if (kind === 'dish') {
    writeServerStore({ ...store, menus: store.menus.filter((m) => m.id !== id) }, true);
    return NextResponse.json({ ok: true });
  }
  if (kind === 'portfolio') {
    const nextPortfolio = store.portfolio.filter((p) => p.id !== id);
    const nextDeletedPortfolio = STATIC_PORTFOLIO_IDS.has(id)
      ? Array.from(new Set([...store.deletedPortfolioIds, id]))
      : store.deletedPortfolioIds;
    writeServerStore(
      { ...store, portfolio: nextPortfolio, deletedPortfolioIds: nextDeletedPortfolio },
      true
    );
    return NextResponse.json({ ok: true });
  }
  if (kind === 'location') {
    const slug = id.toLowerCase();
    const activeStaticCount = LAGOS_LOCATIONS.filter(
      (l) => !store.deletedLocationSlugs.includes(l.slug) && l.slug !== slug
    ).length;
    const activeCustomCount = store.customLocations.filter(
      (c) => !store.deletedLocationSlugs.includes(c.slug) && c.slug !== slug
    ).length;
    if (activeStaticCount + activeCustomCount < 1) {
      return NextResponse.json(
        { error: 'At least one active Lagos neighborhood hub must remain on the storefront.' },
        { status: 400 }
      );
    }

    const nextOverrides = { ...store.locationOverrides };
    delete nextOverrides[slug];
    const nextCustomLocations = store.customLocations.filter((c) => c.slug !== slug);
    const nextDeletedSlugs = STATIC_LOC_SLUGS.has(slug)
      ? Array.from(new Set([...store.deletedLocationSlugs, slug]))
      : store.deletedLocationSlugs;

    writeServerStore(
      {
        ...store,
        locationOverrides: nextOverrides,
        customLocations: nextCustomLocations,
        deletedLocationSlugs: nextDeletedSlugs,
      },
      true
    );
    return NextResponse.json({ ok: true });
  }
  if (kind === 'locationOverride') {
    const nextOverrides = { ...store.locationOverrides };
    delete nextOverrides[id];
    writeServerStore({ ...store, locationOverrides: nextOverrides }, true);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unsupported delete target.' }, { status: 400 });
}
