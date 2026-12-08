import { SITE_CONFIG } from '@/src/config/site';
import type { LagosLocation } from '@/src/data/lagosLocations';

export function getCanonicalUrl(path: string): string {
  const base = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath === '/' ? '' : cleanPath}`;
}

export function buildHomeJsonLd() {
  const url = getCanonicalUrl('/');
  return {
    '@context': 'https://schema.org',
    '@type': 'FoodEstablishment',
    name: SITE_CONFIG.brandName,
    description: SITE_CONFIG.brandTagline,
    url,
    telephone: SITE_CONFIG.phoneDisplay,
    email: SITE_CONFIG.bookingsEmail,
    servesCuisine: ['Nigerian', 'West African', 'Event Catering', 'Corporate Catering'],
    priceRange: '₦₦–₦₦₦',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Lagos',
      addressRegion: 'LA',
      addressCountry: 'NG',
    },
    areaServed: [
      'Lekki Phase 1',
      'Victoria Island',
      'Ikoyi',
      'Banana Island',
      'Ikeja',
      'Ikeja GRA',
      'Surulere',
      'Yaba',
      'Ajah',
      'Festac Town',
    ],
  };
}

export function buildLocationJsonLd(location: LagosLocation) {
  const url = getCanonicalUrl(`/catering/${location.slug}`);
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'FoodEstablishment',
      name: `${SITE_CONFIG.brandName} — ${location.name}`,
      description: location.seoDescription,
      url,
      telephone: SITE_CONFIG.phoneDisplay,
      email: SITE_CONFIG.bookingsEmail,
      servesCuisine: ['Nigerian', 'Owambe Party Catering', 'Item 7', 'Corporate Catering'],
      priceRange: '₦₦–₦₦₦',
      geo: {
        '@type': 'GeoCoordinates',
        latitude: location.coordinates.lat,
        longitude: location.coordinates.lng,
      },
      areaServed: {
        '@type': 'Place',
        name: `${location.name}, Lagos, Nigeria`,
      },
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
      '@context': 'https://schema.org',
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
  ];
}
