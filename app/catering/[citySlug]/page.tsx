import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import CityLandingClient from '@/src/components/CityLandingClient';
import { LAGOS_LOCATIONS, getLocationBySlug } from '@/src/data/lagosLocations';
import { buildLocationJsonLd, getCanonicalUrl } from '@/src/utils/seo';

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
    openGraph: {
      title: location.seoTitle,
      description: location.seoDescription,
      url: canonical,
      type: 'website',
      locale: 'en_NG',
      siteName: 'Chop Express',
    },
    twitter: {
      card: 'summary_large_image',
      title: location.seoTitle,
      description: location.seoDescription,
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

  const jsonLdBlocks = buildLocationJsonLd(location);

  return (
    <>
      {jsonLdBlocks.map((block, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}
      <CityLandingClient location={location} />
    </>
  );
}
