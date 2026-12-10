import React from 'react';
import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/src/config/site';
import CateringHubClient from '@/src/components/CateringHubClient';
import { buildLiveLocations } from '@/src/lib/liveCatalog';
import { readServerStore } from '@/src/lib/serverStore';
import { buildDirectoryJsonLd, getCanonicalUrl, safeJsonLd } from '@/src/utils/seo';

export const dynamic = 'force-dynamic';

const DIRECTORY_TITLE = 'Lagos Catering Directory — Island & Mainland Hubs | Chop Express';
const DIRECTORY_DESC =
  'Explore Chop Express catering across Lagos Island & Mainland neighborhoods—Lekki, VI, Ikoyi, Ikeja & more. Inspect curated hub styles, logistics, and get an instant quote.';

export const metadata: Metadata = {
  title: DIRECTORY_TITLE,
  description: DIRECTORY_DESC,
  alternates: {
    canonical: getCanonicalUrl('/catering'),
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: DIRECTORY_TITLE,
    description: DIRECTORY_DESC,
    url: getCanonicalUrl('/catering'),
    type: 'website',
    locale: 'en_NG',
    siteName: SITE_CONFIG.brandName,
    images: [
      {
        url: SITE_CONFIG.ogImageUrl,
        width: 1200,
        height: 800,
        alt: 'Chop Express Lagos Catering Hub Directory',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: DIRECTORY_TITLE,
    description: DIRECTORY_DESC,
    images: [SITE_CONFIG.ogImageUrl],
  },
};

export default function CateringIndexPage() {
  const store = readServerStore();
  const liveLocations = buildLiveLocations({
    locationOverrides: store.locationOverrides,
    customLocations: store.customLocations,
    deletedLocationSlugs: store.deletedLocationSlugs,
  });
  const jsonLd = buildDirectoryJsonLd(liveLocations);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <CateringHubClient />
    </>
  );
}
