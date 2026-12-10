import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { SITE_CONFIG } from '@/src/config/site';
import CityLandingClient from '@/src/components/CityLandingClient';
import { LAGOS_LOCATIONS, getLocationBySlug } from '@/src/data/lagosLocations';
import { buildLocationJsonLd, getCanonicalUrl, safeJsonLd } from '@/src/utils/seo';

interface CityPageProps {
  params: Promise<{ citySlug: string }>;
}

export const dynamicParams = true;

export async function generateStaticParams() {
  return LAGOS_LOCATIONS.map((loc) => ({ citySlug: loc.slug }));
}

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
  const { citySlug } = await params;
  const normalizedSlug = decodeURIComponent(citySlug).trim().toLowerCase();
  const location = getLocationBySlug(normalizedSlug);
  if (!location) {
    return {
      title: 'Lagos Catering Area Not Found | Chop Express',
    };
  }

  const canonical = getCanonicalUrl(`/catering/${location.slug}`);
  return {
    title: location.seoTitle,
    description: location.seoDescription,
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      title: location.seoTitle,
      description: location.seoDescription,
      url: canonical,
      type: 'website',
      locale: 'en_NG',
      siteName: SITE_CONFIG.brandName,
      images: [
        {
          url: SITE_CONFIG.ogImageUrl,
          width: 1200,
          height: 800,
          alt: `${location.name} Event Catering by Chop Express`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: location.seoTitle,
      description: location.seoDescription,
      images: [SITE_CONFIG.ogImageUrl],
    },
  };
}

export default async function CityCateringPage({ params }: CityPageProps) {
  const { citySlug } = await params;
  const normalizedSlug = decodeURIComponent(citySlug).trim().toLowerCase();
  const location = getLocationBySlug(normalizedSlug);

  if (!location) {
    notFound();
  }

  if (citySlug !== location.slug) {
    redirect(`/catering/${location.slug}`);
  }

  const jsonLd = buildLocationJsonLd(location);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <CityLandingClient location={location} />
    </>
  );
}
