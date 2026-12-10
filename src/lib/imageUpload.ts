'use client';

const MAX_UPLOAD_DIMENSION = 1600;
const MAX_LOGO_DIMENSION = 720;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
    img.src = src;
  });
}

export async function compressImageForCms(
  file: File,
  options: { preserveTransparency?: boolean } = {}
): Promise<string> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    throw new Error('Please choose a PNG, JPG, or WebP photo.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const isPngOrGif = file.type === 'image/png' || file.type === 'image/gif';

  // If already compact PNG/GIF (e.g. transparent brand logo), keep lossless PNG under 350 KB
  if ((options.preserveTransparency || file.type === 'image/png') && rawDataUrl.length <= 380_000) {
    return rawDataUrl;
  }

  const img = await loadImageElement(rawDataUrl);
  const maxDim = options.preserveTransparency ? MAX_LOGO_DIMENSION : MAX_UPLOAD_DIMENSION;
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const targetWidth = Math.max(1, Math.round(img.width * scale));
  const targetHeight = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas is unavailable for image processing.');
  }
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  if (options.preserveTransparency || isPngOrGif) {
    const webp = canvas.toDataURL('image/webp', 0.88);
    if (webp.startsWith('data:image/webp') && webp.length <= 450_000) {
      return webp;
    }
    const png = canvas.toDataURL('image/png');
    if (png.length <= 650_000) {
      return png;
    }
  }

  // Try progressive WebP/JPEG compression so output stays crisp and fast on mobile
  const qualities = [0.84, 0.72, 0.6];
  for (const q of qualities) {
    const webp = canvas.toDataURL('image/webp', q);
    if (webp.startsWith('data:image/webp') && webp.length <= 520_000) {
      return webp;
    }
    const jpeg = canvas.toDataURL('image/jpeg', q);
    if (jpeg.length <= 520_000) {
      return jpeg;
    }
  }

  return canvas.toDataURL('image/jpeg', 0.55);
}

export async function uploadCmsImageFile(
  file: File,
  adminToken: string,
  options: { preserveTransparency?: boolean } = {}
): Promise<string> {
  const preparedDataUrl = await compressImageForCms(file, options);

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      filename: file.name,
      dataUrl: preparedDataUrl,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as { imageUrl?: string; error?: string };
  if (!res.ok || !data.imageUrl) {
    throw new Error(data.error || 'Image upload failed.');
  }
  return data.imageUrl;
}
