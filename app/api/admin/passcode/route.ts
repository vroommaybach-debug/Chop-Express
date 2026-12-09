import { NextRequest, NextResponse } from 'next/server';
import {
  extractBearerFromRequest,
  rotateAdminPasscode,
  verifyAdminBearerToken,
} from '@/src/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const token = extractBearerFromRequest(req);
  if (!verifyAdminBearerToken(token)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  const currentPasscode =
    typeof body === 'object' && body !== null && 'currentPasscode' in body
      ? String((body as { currentPasscode: unknown }).currentPasscode || '')
      : '';
  const newPasscode =
    typeof body === 'object' && body !== null && 'newPasscode' in body
      ? String((body as { newPasscode: unknown }).newPasscode || '')
      : '';

  const result = rotateAdminPasscode(currentPasscode, newPasscode);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
