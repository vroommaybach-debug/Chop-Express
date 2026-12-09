'use client';

import type { PackageTier } from '@/src/config/site';

export interface InquirySubmissionInput {
  inquiryType: 'quote' | 'tasting' | 'b2b_partner';
  contactName?: string;
  contactPhone?: string;
  organization?: string;
  eventType?: string;
  citySlug?: string;
  cityName?: string;
  serviceStyle?: string;
  guestCount?: number;
  eventDate?: string;
  venueHint?: string;
  tier?: PackageTier;
  selectedSides?: string[];
  estimatedMinNgn?: number;
  estimatedMaxNgn?: number;
  notes?: string;
}

export async function submitCustomerInquiry(input: InquirySubmissionInput): Promise<string> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || 'Could not record inquiry.');
  }

  const data = (await res.json()) as { id: string };
  return data.id;
}
