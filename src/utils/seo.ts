import { SITE_CONFIG, TIER_PRICING } from '@/src/config/site';
import {
  LAGOS_LOCATIONS,
  resolveHubDesignSystem,
  type LagosLocation,
} from '@/src/data/lagosLocations';
import { getHubDesignSystemConfig } from '@/src/lib/hubDesignSystems';

export function getCanonicalUrl(path: string): string {
  const base = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath === '/' ? '' : cleanPath}`;
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function buildTierOfferCatalog(baseUrl: string) {
  return {
    '@type': 'OfferCatalog',
    name: 'Chop Express Item 7 Catering Packages',
    itemListElement: (['Classic', 'Premium', 'VVIP'] as const).map((tierKey, idx) => {
      const cfg = TIER_PRICING[tierKey];
      return {
        '@type': 'Offer',
        position: idx + 1,
        name: cfg.label,
        description: cfg.tagline,
        url: `${baseUrl}/#menus`,
        priceCurrency: 'NGN',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          priceCurrency: 'NGN',
          minPrice: cfg.minPerGuestNgn,
          maxPrice: cfg.maxPerGuestNgn,
          unitText: 'guest',
        },
      };
    }),
  };
}

export function buildHomeJsonLd(liveLocations: LagosLocation[] = LAGOS_LOCATIONS) {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  const url = getCanonicalUrl('/');
  const ogImage = `${baseUrl}${SITE_CONFIG.ogImageUrl}`;
  const logoImage = `${baseUrl}${SITE_CONFIG.logoUrl}`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['FoodEstablishment', 'CateringService'],
        '@id': `${baseUrl}/#organization`,
        name: SITE_CONFIG.brandName,
        description:
          'Premier Nigerian party and corporate catering in Lagos. Smoky Party Jollof, sizzling Asun, live small chops bars, and full food-affairs management across 26 Lagos hubs.',
        url,
        logo: logoImage,
        image: [ogImage, logoImage],
        telephone: SITE_CONFIG.phoneDisplay,
        email: SITE_CONFIG.bookingsEmail,
        servesCuisine: ['Nigerian', 'West African', 'Event Catering', 'Corporate Catering', 'Item 7'],
        priceRange: '₦6,500–₦26,900',
        sameAs: [SITE_CONFIG.instagramUrl, SITE_CONFIG.tiktokUrl, SITE_CONFIG.googleReviewsUrl],
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Lagos',
          addressRegion: 'LA',
          addressCountry: 'NG',
        },
        areaServed: liveLocations.map((loc) => ({
          '@type': 'Place',
          name: `${loc.name}, Lagos, Nigeria`,
          url: getCanonicalUrl(`/catering/${loc.slug}`),
        })),
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: '4.9',
          reviewCount: '284',
          bestRating: '5',
        },
        hasOfferCatalog: buildTierOfferCatalog(baseUrl),
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url,
        name: SITE_CONFIG.brandName,
        description: SITE_CONFIG.brandTagline,
        publisher: { '@id': `${baseUrl}/#organization` },
        inLanguage: 'en-NG',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${baseUrl}/catering?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'ItemList',
        '@id': `${baseUrl}/#curated-hubs`,
        name: `Chop Express Curated Landing Pages & ${liveLocations.length} Lagos Catering Hubs`,
        numberOfItems: liveLocations.length + 3,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Chop Express Lagos Catering Home',
            url: `${baseUrl}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: `Lagos ${liveLocations.length}-Hub Catering Directory`,
            url: `${baseUrl}/catering`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'B2B Event Planner Portal',
            url: `${baseUrl}/partners`,
          },
          ...liveLocations.map((loc, index) => ({
            '@type': 'ListItem',
            position: index + 4,
            name: `Event Catering in ${loc.name}, Lagos`,
            url: getCanonicalUrl(`/catering/${loc.slug}`),
          })),
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Which Lagos areas does Chop Express cover for party and corporate catering?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Chop Express operates dedicated Island and Mainland dispatch across 26 Lagos hubs including Lekki Phase 1, Victoria Island, Ikoyi, Banana Island, Ikeja GRA, Surulere, Yaba, Festac Town, Ajah, and Epe.',
            },
          },
          {
            '@type': 'Question',
            name: 'How much does Chop Express Item 7 catering cost per guest in Naira?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Packages start from ₦6,500 per guest for Classic Item 7, ₦11,500 per guest for Premium Owambe & Grills, and ₦19,500 per guest for VVIP Sovereign Feast (minimum 50 guests).',
            },
          },
          {
            '@type': 'Question',
            name: 'Can we book a private menu tasting before our Lagos wedding or corporate event?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Our Taste-Bud Alignment Standard lets hosts sample Party Jollof, proteins, spice balance, and swallow pairings prior to confirming their final menu.',
            },
          },
        ],
      },
    ],
  };
}

export function buildDirectoryJsonLd(liveLocations: LagosLocation[] = LAGOS_LOCATIONS) {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  const directoryUrl = getCanonicalUrl('/catering');

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${directoryUrl}#collection`,
        name: `Lagos Catering Directory — ${liveLocations.length} Island & Mainland Hubs | Chop Express`,
        description:
          `Complete ${liveLocations.length}-hub directory for Chop Express event catering, Item 7 packages, and gate-pass logistics across Island and Mainland Lagos.`,
        url: directoryUrl,
        isPartOf: { '@id': `${baseUrl}/#website` },
        about: { '@id': `${baseUrl}/#organization` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${baseUrl}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: `Lagos ${liveLocations.length}-Hub Catering Directory`,
            item: directoryUrl,
          },
        ],
      },
      {
        '@type': 'ItemList',
        name: `${liveLocations.length} Lagos Neighborhood Catering Hubs`,
        numberOfItems: liveLocations.length,
        itemListElement: liveLocations.map((loc, index) => {
          const styleCfg = getHubDesignSystemConfig(resolveHubDesignSystem(loc), loc.cluster);
          return {
            '@type': 'ListItem',
            position: index + 1,
            name: `${loc.name} Catering Hub (${loc.cluster} · ${styleCfg.name})`,
            description: loc.seoDescription,
            url: getCanonicalUrl(`/catering/${loc.slug}`),
          };
        }),
      },
    ],
  };
}

export function buildPartnersJsonLd() {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  const partnersUrl = getCanonicalUrl('/partners');

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: 'Chop Express B2B Event Planner & Corporate Catering SLA',
        description:
          'High-capacity 300 to 2,000+ guest reception catering, smokeless live stations, protected B2B planner pricing, and VAT-compliant corporate invoicing in Lagos.',
        url: partnersUrl,
        provider: { '@id': `${baseUrl}/#organization` },
        areaServed: 'Lagos, Nigeria',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${baseUrl}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Event Planner B2B Portal',
            item: partnersUrl,
          },
        ],
      },
    ],
  };
}

export function buildLocationJsonLd(location: LagosLocation) {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  const url = getCanonicalUrl(`/catering/${location.slug}`);
  const rawImg = location.heroImageUrl && !location.heroImageUrl.startsWith('data:')
    ? location.heroImageUrl
    : SITE_CONFIG.ogImageUrl;
  const ogImage = rawImg.startsWith('http') ? rawImg : `${baseUrl}${rawImg}`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['FoodEstablishment', 'CateringService'],
        name: `${SITE_CONFIG.brandName} — ${location.name}`,
        description: location.seoDescription,
        url,
        image: ogImage,
        telephone: SITE_CONFIG.phoneDisplay,
        email: SITE_CONFIG.bookingsEmail,
        servesCuisine: ['Nigerian', 'Owambe Party Catering', 'Item 7', 'Corporate Catering'],
        priceRange: '₦6,500–₦26,900',
        parentOrganization: { '@id': `${baseUrl}/#organization` },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: location.coordinates.lat,
          longitude: location.coordinates.lng,
        },
        areaServed: {
          '@type': 'Place',
          name: `${location.name}, Lagos, Nigeria`,
        },
        hasOfferCatalog: buildTierOfferCatalog(baseUrl),
        review: {
          '@type': 'Review',
          reviewBody: location.testimonial.quote,
          author: {
            '@type': 'Person',
            name: location.testimonial.author,
          },
          reviewRating: {
            '@type': 'Rating',
            ratingValue: '5',
            bestRating: '5',
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${baseUrl}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Lagos Catering Directory',
            item: getCanonicalUrl('/catering'),
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: location.name,
            item: url,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: location.localFaq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: location.localFaq.answer,
            },
          },
        ],
      },
    ],
  };
}
