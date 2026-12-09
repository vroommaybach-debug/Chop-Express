import { NextResponse } from 'next/server';
import { getPublicStorefrontSnapshot } from '@/src/lib/serverStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getPublicStorefrontSnapshot(), {
    headers: { 'Cache-Control': 'no-store' },
  });
}
