export type PackageTier = 'Classic' | 'Premium' | 'VVIP';

export interface TierPricingConfig {
  id: PackageTier;
  label: string;
  tagline: string;
  minPerGuestNgn: number;
  maxPerGuestNgn: number;
  minGuests: number;
  highlights: string[];
}

function resolveSiteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.APP_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  ];

  for (const candidate of candidates) {
    if (!candidate || candidate === 'MY_APP_URL') continue;
    try {
      const parsed = new URL(candidate.startsWith('http') ? candidate : `https://${candidate}`);
      return parsed.origin;
    } catch {
      continue;
    }
  }
  return 'https://chopexpress.com';
}

export const SITE_CONFIG = {
  brandName: 'Chop Express',
  brandTagline: 'Lagos Event Catering & Item 7 Mastery',
  logoUrl: '/assets/aistudio/chop-express-logo.png',
  logoDarkUrl: '/assets/aistudio/chop-express-logo-dark.png',
  ogImageUrl: '/assets/og-chop-express.jpg',
  brandColors: {
    orange: '#F58220',
    orangeHover: '#E07010',
    orangeTextOnLight: '#C24D00',
    charcoal: '#191817',
    charcoalElevated: '#23211F',
    canvas: '#FAF7F2',
    surface: '#F2ECE4',
  },
  siteUrl: resolveSiteUrl(),
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '2349084431263').replace(/[^0-9]/g, ''),
  phoneDisplay: '+234 908 443 1263',
  bookingsEmail: 'bookings@chopexpress.com',
  corporateEmail: 'corporate@chopexpress.com',
  dispatchHubs: 'Ikeja Mainland Hub & Lekki Phase 1 Island Dispatch',
  operatingHours: 'Mon–Sun · 6:00 AM – 10:00 PM WAT',
  googleReviewsUrl: 'https://g.page/r/chop-express-lagos/review',
  instagramUrl: 'https://instagram.com/chopexpresslagos',
  tiktokUrl: 'https://tiktok.com/@chopexpresslagos',
  attribution: {
    label: 'Imagined by JuneStudio',
    url: 'https://junestudioimagine.space',
  },
} as const;

export const TIER_PRICING: Record<PackageTier, TierPricingConfig> = {
  Classic: {
    id: 'Classic',
    label: 'Classic Item 7',
    tagline: 'Generous Owambe staples engineered for high-volume speed and hot delivery.',
    minPerGuestNgn: 6500,
    maxPerGuestNgn: 8450,
    minGuests: 50,
    highlights: [
      'Smoky Party Jollof & Classic Fried Rice duo',
      'Choice of 1 Traditional Soup + Swallow or Moi-Moi',
      'Peppered Chicken or Beef protein cut',
      'Leak-proof Item 7 takeaway packs or buffet warmers',
    ],
  },
  Premium: {
    id: 'Premium',
    label: 'Premium Owambe & Grills',
    tagline: 'Full food-affairs management with live small chops and uniformed servers.',
    minPerGuestNgn: 11500,
    maxPerGuestNgn: 15200,
    minGuests: 50,
    highlights: [
      'Everything in Classic plus Coconut or Ofada & Ayamase Rice',
      'Live Puff-Puff, Samosa & Spring Roll frying station',
      'Peppered Turkey, Asun & Grilled Croaker options',
      'Uniformed Chop Express servers & floor captain',
    ],
  },
  VVIP: {
    id: 'VVIP',
    label: 'VVIP Sovereign Feast',
    tagline: 'Bespoke tasting-aligned fine dining, seafood grills, and matte-gold serviceware.',
    minPerGuestNgn: 19500,
    maxPerGuestNgn: 26900,
    minGuests: 50,
    highlights: [
      'Private pre-event Taste-Bud Alignment session',
      'Seafood Okro, Fisherman Soup & Jumbo Peppered Prawns',
      'Live Suya, Asun & Charcoal Seafood grill bar',
      'Matte-gold chafing displays, porcelain plating & head steward',
    ],
  },
};

export function formatNaira(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppLink(message: string): string {
  const cleanNumber = SITE_CONFIG.whatsappNumber;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
