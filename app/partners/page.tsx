import React from 'react';
import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/src/config/site';
import PartnersClient from '@/src/components/PartnersClient';
import { buildPartnersJsonLd, getCanonicalUrl, safeJsonLd } from '@/src/utils/seo';

const PARTNERS_TITLE = 'B2B Event Planner Catering Portal | Chop Express Lagos';
const PARTNERS_DESC =
  'Partner with Chop Express for Lagos weddings, corporate summits & 500–2,000+ guest receptions. Protected B2B rates, live stations & formal SLAs.';

export const metadata: Metadata = {
  title: PARTNERS_TITLE,
  description: PARTNERS_DESC,
  alternates: {
    canonical: getCanonicalUrl('/partners'),
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: PARTNERS_TITLE,
    description: PARTNERS_DESC,
    url: getCanonicalUrl('/partners'),
    type: 'website',
    locale: 'en_NG',
    siteName: SITE_CONFIG.brandName,
    images: [
      {
        url: SITE_CONFIG.ogImageUrl,
        width: 1200,
        height: 800,
        alt: 'Chop Express B2B Event Planner & Corporate Catering Portal',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: PARTNERS_TITLE,
    description: PARTNERS_DESC,
    images: [SITE_CONFIG.ogImageUrl],
  },
};

export default function PartnersPage() {
  const jsonLd = buildPartnersJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <PartnersClient />
    </>
  );
}
