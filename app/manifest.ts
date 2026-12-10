import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/src/config/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Chop Express — Lagos Event Catering & Item 7 Mastery',
    short_name: 'Chop Express',
    description:
      'Nigerian party and corporate catering in Lagos across 26 Island & Mainland hubs. Smoky Party Jollof, live small chops & 60-second Naira quotes.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF7F2',
    theme_color: '#F58220',
    icons: [
      {
        src: SITE_CONFIG.logoUrl,
        sizes: '410x240',
        type: 'image/png',
      },
      {
        src: SITE_CONFIG.logoDarkUrl,
        sizes: '410x240',
        type: 'image/png',
      },
    ],
  };
}
