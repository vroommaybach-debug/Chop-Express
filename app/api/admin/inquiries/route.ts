import { NextRequest, NextResponse } from 'next/server';
import { extractBearerFromRequest, verifyAdminBearerToken } from '@/src/lib/adminAuth';
import { readServerStore, writeServerStore, type StoredInquiry } from '@/src/lib/serverStore';

export const dynamic = 'force-dynamic';

const VALID_STATUSES = new Set(['new', 'contacted', 'confirmed', 'archived']);

export async function GET(req: NextRequest) {
  if (!verifyAdminBearerToken(extractBearerFromRequest(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const store = readServerStore();
  return NextResponse.json(
    {
      inquiries: store.inquiries,
      total: store.inquiries.length,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function PATCH(req: NextRequest) {
  if (!verifyAdminBearerToken(extractBearerFromRequest(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { id?: string; status?: string };
  try {
    body = (await req.json()) as { id?: string; status?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  const id = typeof body.id === 'string' ? body.id.trim() : '';
  const status = typeof body.status === 'string' ? body.status.trim() : '';
  if (!id || !VALID_STATUSES.has(status)) {
    return NextResponse.json({ error: 'Valid inquiry id and status are required.' }, { status: 400 });
  }

  const store = readServerStore();
  const idx = store.inquiries.findIndex((i) => i.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });
  }

  const updated = [...store.inquiries];
  updated[idx] = {
    ...updated[idx],
    status: status as StoredInquiry['status'],
    updatedAt: new Date().toISOString(),
  };

  writeServerStore({ ...store, inquiries: updated }, false);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!verifyAdminBearerToken(extractBearerFromRequest(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(req.url);
  let id = url.searchParams.get('id')?.trim() || '';
  if (!id) {
    try {
      const body = (await req.json()) as { id?: string };
      id = typeof body.id === 'string' ? body.id.trim() : '';
    } catch {
      id = '';
    }
  }

  if (!id) {
    return NextResponse.json({ error: 'Inquiry id is required.' }, { status: 400 });
  }

  const store = readServerStore();
  const next = store.inquiries.filter((i) => i.id !== id);
  writeServerStore({ ...store, inquiries: next }, false);
  return NextResponse.json({ ok: true });
}
