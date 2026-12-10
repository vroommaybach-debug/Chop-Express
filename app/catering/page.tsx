import React from 'react';
import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/src/config/site';
import CateringHubClient from '@/src/components/CateringHubClient';
import { buildDirectoryJsonLd, getCanonicalUrl, safeJsonLd } from '@/src/utils/seo';

const DIRECTORY_TITLE = 'Lagos Catering Directory — 26 Hubs | Chop Express';
const DIRECTORY_DESC =
  'Explore Chop Express catering across 26 Lagos neighborhoods—Lekki, VI, Ikoyi, Ikeja & Mainland. Inspect logistics and get an instant quote.';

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
        alt: 'Chop Express Lagos 26-Hub Catering Directory',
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
  const jsonLd = buildDirectoryJsonLd();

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
