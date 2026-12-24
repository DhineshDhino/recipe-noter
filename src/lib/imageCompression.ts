/**
 * Client-side image compression helper (Story 83).
 * Resizes images to maxDimension (default 1600px) and encodes as WebP (<300 KB target)
 * so photos stay lightweight for Cloudinary Free Tier and never bloat Firestore.
 */

export const MAX_IMAGE_DIMENSION = 1600;
export const TARGET_MAX_IMAGE_BYTES = 300 * 1024; // 300 KB

export interface CompressOptions {
  maxDimension?: number;
  quality?: number;
  maxBytes?: number;
}

export function calculateScaledDimensions(
  width: number,
  height: number,
  maxDimension = MAX_IMAGE_DIMENSION
): { width: number; height: number } {
  if (width <= 0 || height <= 0) return { width: 0, height: 0 };
  if (width <= maxDimension && height <= maxDimension) {
    return { width, height };
  }
  const ratio = width >= height ? maxDimension / width : maxDimension / height;
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

export async function compressImageToWebP(
  file: Blob,
  options: CompressOptions = {}
): Promise<Blob> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return file;
  }

  const maxDimension = options.maxDimension ?? MAX_IMAGE_DIMENSION;
  const maxBytes = options.maxBytes ?? TARGET_MAX_IMAGE_BYTES;
  let quality = options.quality ?? 0.82;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load image for compression'));
      el.src = objectUrl;
    });

    const target = calculateScaledDimensions(
      img.naturalWidth || img.width,
      img.naturalHeight || img.height,
      maxDimension
    );

    const canvas = document.createElement('canvas');
    canvas.width = target.width;
    canvas.height = target.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, target.width, target.height);

    let result: Blob | null = null;
    while (quality >= 0.45) {
      result = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/webp', quality)
      );
      if (!result || result.size <= maxBytes) break;
      quality = Number((quality - 0.1).toFixed(2));
    }

    return result || file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
