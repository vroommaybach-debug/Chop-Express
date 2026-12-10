import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/src/config/site';
import { buildLiveLocations } from '@/src/lib/liveCatalog';
import { readServerStore } from '@/src/lib/serverStore';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  const now = new Date();
  const ogImage = `${baseUrl}${SITE_CONFIG.ogImageUrl}`;
  const logoImage = `${baseUrl}${SITE_CONFIG.logoUrl}`;
  const store = readServerStore();
  const liveLocations = buildLiveLocations({
    locationOverrides: store.locationOverrides,
    customLocations: store.customLocations,
    deletedLocationSlugs: store.deletedLocationSlugs,
  });

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
      images: [ogImage, logoImage],
    },
    {
      url: `${baseUrl}/catering`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.95,
      images: [ogImage],
    },
    {
      url: `${baseUrl}/partners`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
      images: [ogImage],
    },
  ];

  const locationRoutes: MetadataRoute.Sitemap = liveLocations.map((loc) => {
    const customImg =
      loc.heroImageUrl && !loc.heroImageUrl.startsWith('data:')
        ? loc.heroImageUrl.startsWith('http')
          ? loc.heroImageUrl
          : `${baseUrl}${loc.heroImageUrl}`
        : ogImage;
    return {
      url: `${baseUrl}/catering/${loc.slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: [customImg],
    };
  });

  return [...coreRoutes, ...locationRoutes];
}
