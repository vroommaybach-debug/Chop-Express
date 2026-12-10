import React from 'react';
import HomeClient from '@/src/components/HomeClient';
import { buildHomeJsonLd, safeJsonLd } from '@/src/utils/seo';

export default function HomePage() {
  const jsonLd = buildHomeJsonLd();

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
