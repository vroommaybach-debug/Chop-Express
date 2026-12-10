import React from 'react';
import HomeClient from '@/src/components/HomeClient';
import { buildLiveLocations } from '@/src/lib/liveCatalog';
import { readServerStore } from '@/src/lib/serverStore';
import { buildHomeJsonLd, safeJsonLd } from '@/src/utils/seo';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const store = readServerStore();
  const liveLocations = buildLiveLocations({
    locationOverrides: store.locationOverrides,
    customLocations: store.customLocations,
    deletedLocationSlugs: store.deletedLocationSlugs,
  });
  const jsonLd = buildHomeJsonLd(liveLocations);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <HomeClient />
    </>
  );
}
