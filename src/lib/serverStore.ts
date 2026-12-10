import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { PackageTier } from '@/src/config/site';
import { SITE_CONFIG, TIER_PRICING } from '@/src/config/site';
import type { LocationCluster } from '@/src/data/lagosLocations';
import type { CulinaryImageKey } from '@/src/lib/culinaryAssets';
import type { HubDesignSystemKey } from '@/src/lib/hubDesignSystems';
import type { MenuCategoryId, PortfolioCaseStudy } from '@/src/data/menusAndEvents';

export interface StoredSiteSettings {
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
  updatedAt: string;
}

export type ManagedAssetSlotKey =
  | CulinaryImageKey
  | 'brandLogoLight'
  | 'brandLogoDark'
  | 'custom';

export interface StoredAsset {
  id: string;
  title: string;
  slotKey: ManagedAssetSlotKey;
  imageUrl: string;
  altText: string;
  caption: string;
  active: boolean;
  updatedAt: string;
}

export interface StoredMenuDish {
  id: string;
  name: string;
  categoryId: MenuCategoryId;
  description: string;
  tier: PackageTier;
  spiceNote: string;
  pairingHint: string;
  active: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface StoredPortfolioStudy {
  id: string;
  title: string;
  eventType: PortfolioCaseStudy['eventType'];
  locationName: string;
  locationSlug: string;
  guestsServed: number;
  serviceWindow: string;
  menuHighlights: string[];
  outcomeQuote: string;
  imageUrl: string;
  imageKey: CulinaryImageKey;
  active: boolean;
  updatedAt: string;
}

export interface StoredLocationOverride {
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
  updatedAt: string;
}

export interface StoredCustomLocation {
  slug: string;
  name: string;
  cluster: LocationCluster;
  designSystem: HubDesignSystemKey;
  heroImageUrl: string;
  heroHeadline: string;
  seoTitle: string;
  seoDescription: string;
  localIntro: string;
  landmarkVenues: string[];
  recommendedPackageName: string;
  recommendedTier: PackageTier;
  recommendedHighlight: string;
  logisticsNote: string;
  faqQuestion: string;
  faqAnswer: string;
  testimonialQuote: string;
  testimonialAuthor: string;
  testimonialEventType: string;
  lat: number;
  lng: number;
  createdAt: string;
  updatedAt: string;
}

export interface StoredInquiry {
  id: string;
  inquiryType: 'quote' | 'tasting' | 'b2b_partner';
  contactName: string;
  contactPhone: string;
  organization: string;
  eventType: string;
  citySlug: string;
  cityName: string;
  serviceStyle: string;
  guestCount: number;
  eventDate: string;
  venueHint: string;
  tier: PackageTier;
  selectedSides: string[];
  estimatedMinNgn: number;
  estimatedMaxNgn: number;
  notes: string;
  status: 'new' | 'contacted' | 'confirmed' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface ServerStoreData {
  passcodeHash: string | null;
  siteSettings: StoredSiteSettings;
  assets: StoredAsset[];
  menus: StoredMenuDish[];
  portfolio: StoredPortfolioStudy[];
  deletedPortfolioIds: string[];
  locationOverrides: Record<string, StoredLocationOverride>;
  customLocations: StoredCustomLocation[];
  deletedLocationSlugs: string[];
  inquiries: StoredInquiry[];
}

export interface PublicStorefrontSnapshot {
  siteSettings: StoredSiteSettings;
  assets: StoredAsset[];
  menus: StoredMenuDish[];
  portfolio: StoredPortfolioStudy[];
  deletedPortfolioIds: string[];
  locationOverrides: Record<string, StoredLocationOverride>;
  customLocations: StoredCustomLocation[];
  deletedLocationSlugs: string[];
  version: number;
}

const DATA_DIR = path.resolve(process.cwd(), '.chop-express-data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const SAFE_RASTER_DATA_URI_RE =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function sanitizeSafeImageUrl(url: string | undefined): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:')) {
    if (trimmed.length <= 760_000 && SAFE_RASTER_DATA_URI_RE.test(trimmed)) {
      return trimmed;
    }
    return '';
  }
  const bounded = trimmed.slice(0, 800);
  if (bounded.startsWith('/') && !bounded.startsWith('//')) return bounded;
  try {
    const parsed = new URL(bounded);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function clampStr(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function defaultSiteSettings(): StoredSiteSettings {
  return {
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
    updatedAt: new Date().toISOString(),
  };
}

function createInitialStore(): ServerStoreData {
  return {
    passcodeHash: null,
    siteSettings: defaultSiteSettings(),
    assets: [],
    menus: [],
    portfolio: [],
    deletedPortfolioIds: [],
    locationOverrides: {},
    customLocations: [],
    deletedLocationSlugs: [],
    inquiries: [],
  };
}

type GlobalStoreRef = typeof globalThis & {
  __chopStoreData?: ServerStoreData;
  __chopStoreVersion?: number;
  __chopStoreListeners?: Set<(snap: PublicStorefrontSnapshot) => void>;
};

const g = globalThis as GlobalStoreRef;

function getListeners(): Set<(snap: PublicStorefrontSnapshot) => void> {
  if (!g.__chopStoreListeners) {
    g.__chopStoreListeners = new Set();
  }
  return g.__chopStoreListeners;
}

export function readServerStore(): ServerStoreData {
  if (g.__chopStoreData) {
    return g.__chopStoreData;
  }
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<ServerStoreData>;
      const hydrated: ServerStoreData = {
        passcodeHash: typeof parsed.passcodeHash === 'string' ? parsed.passcodeHash : null,
        siteSettings: { ...defaultSiteSettings(), ...(parsed.siteSettings || {}) },
        assets: Array.isArray(parsed.assets) ? parsed.assets : [],
        menus: Array.isArray(parsed.menus) ? parsed.menus : [],
        portfolio: Array.isArray(parsed.portfolio) ? parsed.portfolio : [],
        deletedPortfolioIds: Array.isArray(parsed.deletedPortfolioIds)
          ? parsed.deletedPortfolioIds.filter((s): s is string => typeof s === 'string')
          : [],
        locationOverrides:
          parsed.locationOverrides && typeof parsed.locationOverrides === 'object'
            ? parsed.locationOverrides
            : {},
        customLocations: Array.isArray(parsed.customLocations) ? parsed.customLocations : [],
        deletedLocationSlugs: Array.isArray(parsed.deletedLocationSlugs)
          ? parsed.deletedLocationSlugs.filter((s): s is string => typeof s === 'string')
          : [],
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      };
      g.__chopStoreData = hydrated;
      if (!g.__chopStoreVersion) g.__chopStoreVersion = Date.now();
      return hydrated;
    }
  } catch {
    // Fallback to initial store if unreadable
  }
  const initial = createInitialStore();
  g.__chopStoreData = initial;
  g.__chopStoreVersion = Date.now();
  return initial;
}

export function writeServerStore(next: ServerStoreData, notifyPublic = true): void {
  g.__chopStoreData = next;
  g.__chopStoreVersion = Date.now();
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(next, null, 2), { mode: 0o600 });
  } catch {
    // Serverless read-only fs fallback keeps in-memory store updated
  }

  if (notifyPublic) {
    const snapshot = getPublicStorefrontSnapshot();
    getListeners().forEach((listener) => {
      try {
        listener(snapshot);
      } catch {
        // Ignore dead listener
      }
    });
  }
}

export function getPublicStorefrontSnapshot(): PublicStorefrontSnapshot {
  const store = readServerStore();
  return {
    siteSettings: store.siteSettings,
    assets: store.assets,
    menus: store.menus,
    portfolio: store.portfolio,
    deletedPortfolioIds: store.deletedPortfolioIds,
    locationOverrides: store.locationOverrides,
    customLocations: store.customLocations,
    deletedLocationSlugs: store.deletedLocationSlugs,
    version: g.__chopStoreVersion || Date.now(),
  };
}

export function subscribePublicStorefront(
  listener: (snap: PublicStorefrontSnapshot) => void
): () => void {
  const set = getListeners();
  set.add(listener);
  return () => {
    set.delete(listener);
  };
}

export function generateSafeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
}
