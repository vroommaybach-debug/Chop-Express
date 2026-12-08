import React from 'react';
import type { Metadata } from 'next';
import PartnersClient from '@/src/components/PartnersClient';
import { getCanonicalUrl } from '@/src/utils/seo';

export const metadata: Metadata = {
  title: 'Event Planner B2B Portal & Corporate SLA | Chop Express Lagos',
  description:
    'Partner with Chop Express for recurring Lagos weddings, corporate summits, and high-capacity 500–2,000+ guest receptions with protected B2B rate cards.',
  alternates: {
    canonical: getCanonicalUrl('/partners'),
  },
};

export default function PartnersPage() {
  return <PartnersClient />;
}
