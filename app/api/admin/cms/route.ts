import { NextRequest, NextResponse } from 'next/server';
import { extractBearerFromRequest, verifyAdminBearerToken } from '@/src/lib/adminAuth';
import type { PackageTier } from '@/src/config/site';
import { LAGOS_LOCATIONS } from '@/src/data/lagosLocations';
import { MENU_CATEGORIES, type MenuCategoryId, type PortfolioCaseStudy } from '@/src/data/menusAndEvents';
import type { CulinaryImageKey } from '@/src/lib/culinaryAssets';
import {
  clampStr,
  readServerStore,
  sanitizeSafeImageUrl,
  writeServerStore,
  type ManagedAssetSlotKey,
  type StoredAsset,
  type StoredLocationOverride,
  type StoredMenuDish,
  type StoredPortfolioStudy,
} from '@/src/lib/serverStore';

export const dynamic = 'force-dynamic';

const VALID_TIERS = new Set<PackageTier>(['Classic', 'Premium', 'VVIP']);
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
const VALID_LOC_SLUGS = new Set(LAGOS_LOCATIONS.map((l) => l.slug));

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

    const nextPortfolio = [record, ...store.portfolio.filter((p) => p.id !== id)];
    writeServerStore({ ...store, portfolio: nextPortfolio }, true);
    return NextResponse.json({ ok: true, study: record });
  }

  if (kind === 'locationOverride') {
    const slug = clampStr(body.slug, 80).toLowerCase();
    if (!VALID_LOC_SLUGS.has(slug)) {
      return NextResponse.json({ error: 'Invalid Lagos neighborhood slug.' }, { status: 400 });
    }
    const d = (body.data || {}) as Record<string, unknown>;
    const recommendedTier = VALID_TIERS.has(d.recommendedTier as PackageTier)
      ? (d.recommendedTier as PackageTier)
      : 'Premium';

    const override: StoredLocationOverride = {
      slug,
      name: clampStr(d.name, 80),
      heroHeadline: clampStr(d.heroHeadline, 180),
      localIntro: clampStr(d.localIntro, 700),
      recommendedPackageName: clampStr(d.recommendedPackageName, 120),
      recommendedTier,
      logisticsNote: clampStr(d.logisticsNote, 500),
      faqQuestion: clampStr(d.faqQuestion, 240),
      faqAnswer: clampStr(d.faqAnswer, 500),
      active: true,
      updatedAt: now,
    };

    const nextOverrides = { ...store.locationOverrides, [slug]: override };
    writeServerStore({ ...store, locationOverrides: nextOverrides }, true);
    return NextResponse.json({ ok: true, override });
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
    writeServerStore({ ...store, portfolio: store.portfolio.filter((p) => p.id !== id) }, true);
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
