import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/src/config/site';
import { LAGOS_LOCATIONS } from '@/src/data/lagosLocations';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  const now = new Date();
  const ogImage = `${baseUrl}${SITE_CONFIG.ogImageUrl}`;
  const logoImage = `${baseUrl}${SITE_CONFIG.logoUrl}`;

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

  const locationRoutes: MetadataRoute.Sitemap = LAGOS_LOCATIONS.map((loc) => ({
    url: `${baseUrl}/catering/${loc.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
    images: [ogImage],
  }));

  return [...coreRoutes, ...locationRoutes];
}
