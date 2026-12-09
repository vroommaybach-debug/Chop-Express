import React from 'react';
import type { Metadata } from 'next';
import CateringHubClient from '@/src/components/CateringHubClient';
import { getCanonicalUrl } from '@/src/utils/seo';

export const metadata: Metadata = {
  title: 'Lagos Catering Directory — 26 Island & Mainland Hubs | Chop Express',
  description:
    'Explore all 26 Lagos neighborhoods served by Chop Express across Lekki, Victoria Island, Ikoyi, Ikeja, Surulere, Festac, Ajah, and Epe.',
  alternates: {
    canonical: getCanonicalUrl('/catering'),
  },
};

export default function CateringIndexPage() {
  return <CateringHubClient />;
}
