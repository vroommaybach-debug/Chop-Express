import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/src/config/site';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin', '/.admin'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
