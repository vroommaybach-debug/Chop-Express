import { NextRequest, NextResponse } from 'next/server';
import type { PackageTier } from '@/src/config/site';
import {
  clampStr,
  generateSafeId,
  readServerStore,
  writeServerStore,
  type StoredInquiry,
} from '@/src/lib/serverStore';

export const dynamic = 'force-dynamic';

const VALID_TYPES = new Set(['quote', 'tasting', 'b2b_partner']);
const VALID_TIERS = new Set(['Classic', 'Premium', 'VVIP']);

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== 'object') {
      return NextResponse.json({ error: 'Invalid inquiry payload.' }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid inquiry payload.' }, { status: 400 });
  }

  const inquiryType = VALID_TYPES.has(String(body.inquiryType))
    ? (String(body.inquiryType) as StoredInquiry['inquiryType'])
    : 'quote';

  const tier = VALID_TIERS.has(String(body.tier))
    ? (String(body.tier) as PackageTier)
    : 'Premium';

  const guestCountRaw = Number(body.guestCount);
  const guestCount = Number.isFinite(guestCountRaw)
    ? Math.max(1, Math.min(50000, Math.round(guestCountRaw)))
    : 50;

  const minRaw = Number(body.estimatedMinNgn);
  const maxRaw = Number(body.estimatedMaxNgn);
  const estimatedMinNgn = Number.isFinite(minRaw) ? Math.max(0, Math.round(minRaw)) : 0;
  const estimatedMaxNgn = Number.isFinite(maxRaw)
    ? Math.max(estimatedMinNgn, Math.round(maxRaw))
    : estimatedMinNgn;

  const selectedSides = Array.isArray(body.selectedSides)
    ? body.selectedSides
        .map((s) => clampStr(s, 100))
        .filter(Boolean)
        .slice(0, 12)
    : [];

  const now = new Date().toISOString();
  const id = generateSafeId('inq');

  const record: StoredInquiry = {
    id,
    inquiryType,
    contactName: clampStr(body.contactName, 120),
    contactPhone: clampStr(body.contactPhone, 40),
    organization: clampStr(body.organization, 140),
    eventType: clampStr(body.eventType, 100),
    citySlug: clampStr(body.citySlug, 80),
    cityName: clampStr(body.cityName, 80),
    serviceStyle: clampStr(body.serviceStyle, 80),
    guestCount,
    eventDate: clampStr(body.eventDate, 40),
    venueHint: clampStr(body.venueHint, 180),
    tier,
    selectedSides,
    estimatedMinNgn,
    estimatedMaxNgn,
    notes: clampStr(body.notes, 1000),
    status: 'new',
    createdAt: now,
    updatedAt: now,
  };

  const store = readServerStore();
  const nextInquiries = [record, ...store.inquiries].slice(0, 500);
  writeServerStore({ ...store, inquiries: nextInquiries }, false);

  return NextResponse.json({ id }, { status: 201 });
}
