import { NextRequest, NextResponse } from 'next/server';
import {
  checkLoginRateLimit,
  clearFailedLoginAttempts,
  extractBearerFromRequest,
  getAuthStatus,
  issueAdminBearerToken,
  recordFailedLoginAttempt,
  verifyAdminBearerToken,
  verifyAdminPasscode,
} from '@/src/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const status = getAuthStatus();
  const token = extractBearerFromRequest(req);
  const authenticated = verifyAdminBearerToken(token);
  return NextResponse.json(
    {
      ...status,
      authenticated,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: NextRequest) {
  if (!checkLoginRateLimit(req)) {
    return NextResponse.json(
      { error: 'Too many failed passcode attempts. Please wait 15 minutes before retrying.' },
      { status: 429 }
    );
  }

  const status = getAuthStatus();
  if (status.needsClaim) {
    return NextResponse.json(
      { error: 'Admin passcode has not been initialized yet. Set your initial passcode first.' },
      { status: 409 }
    );
  }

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

  if (!verifyAdminPasscode(passcode)) {
    recordFailedLoginAttempt(req);
    return NextResponse.json({ error: 'Incorrect admin passcode.' }, { status: 401 });
  }

  clearFailedLoginAttempts(req);
  const session = issueAdminBearerToken();
  return NextResponse.json(session, { headers: { 'Cache-Control': 'no-store' } });
}
