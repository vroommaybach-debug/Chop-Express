import { NextRequest, NextResponse } from 'next/server';
import {
  claimInitialPasscode,
  issueAdminBearerToken,
} from '@/src/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  const passcode =
    typeof body === 'object' && body !== null && 'passcode' in body
      ? String((body as { passcode: unknown }).passcode || '')
      : '';

  const result = claimInitialPasscode(passcode);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const session = issueAdminBearerToken();
  return NextResponse.json(session, { status: 201, headers: { 'Cache-Control': 'no-store' } });
}
