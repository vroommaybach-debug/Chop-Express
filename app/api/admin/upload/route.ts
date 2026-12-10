import { NextRequest, NextResponse } from 'next/server';
import { extractBearerFromRequest, verifyAdminBearerToken } from '@/src/lib/adminAuth';
import { sanitizeSafeImageUrl } from '@/src/lib/serverStore';

export const dynamic = 'force-dynamic';

const MAX_BINARY_BYTES = 1_500_000;

function detectImageMimeFromBytes(buf: Buffer): 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif' | null {
  if (buf.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }

  // GIF: GIF87a / GIF89a
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return 'image/gif';
  }

  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

export async function POST(req: NextRequest) {
  if (!verifyAdminBearerToken(extractBearerFromRequest(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const contentType = req.headers.get('content-type') || '';

  try {
    let rawBuffer: Buffer | null = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const fileEntry = formData.get('file');
      if (!fileEntry || typeof fileEntry === 'string') {
        return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
      }
      const arrayBuf = await fileEntry.arrayBuffer();
      rawBuffer = Buffer.from(arrayBuf);
    } else {
      const body = (await req.json()) as { dataUrl?: unknown };
      const rawDataUrl = typeof body.dataUrl === 'string' ? body.dataUrl.trim() : '';
      const safePreview = sanitizeSafeImageUrl(rawDataUrl);
      if (!safePreview || !safePreview.startsWith('data:')) {
        return NextResponse.json(
          { error: 'Invalid or unsupported image payload. Upload PNG, JPG, WebP, or GIF.' },
          { status: 400 }
        );
      }
      const commaIdx = safePreview.indexOf(',');
      if (commaIdx === -1) {
        return NextResponse.json({ error: 'Malformed image encoding.' }, { status: 400 });
      }
      rawBuffer = Buffer.from(safePreview.slice(commaIdx + 1), 'base64');
    }

    if (!rawBuffer || rawBuffer.length === 0) {
      return NextResponse.json({ error: 'Uploaded file is empty.' }, { status: 400 });
    }

    if (rawBuffer.length > MAX_BINARY_BYTES) {
      return NextResponse.json(
        { error: 'Image is too large after optimization. Please choose a photo under 1.5 MB.' },
        { status: 413 }
      );
    }

    const detectedMime = detectImageMimeFromBytes(rawBuffer);
    if (!detectedMime) {
      return NextResponse.json(
        { error: 'File content is not a valid PNG, JPEG, WebP, or GIF image.' },
        { status: 400 }
      );
    }

    const normalizedDataUrl = `data:${detectedMime};base64,${rawBuffer.toString('base64')}`;
    const validatedUrl = sanitizeSafeImageUrl(normalizedDataUrl);
    if (!validatedUrl) {
      return NextResponse.json(
        { error: 'Processed image exceeds storage quota. Please pick a smaller image.' },
        { status: 413 }
      );
    }

    return NextResponse.json({
      ok: true,
      imageUrl: validatedUrl,
      mimeType: detectedMime,
      bytes: rawBuffer.length,
    });
  } catch {
    return NextResponse.json({ error: 'Could not process uploaded image.' }, { status: 400 });
  }
}
