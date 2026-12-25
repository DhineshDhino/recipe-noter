import { compressImageToWebP } from './imageCompression';
import { buildClientAuthHeaders } from './firebase/authGuard';

export interface UploadedImageResult {
  url: string;
  mode: 'cloudinary' | 'local';
  sizeBytes?: number;
}

const blobToDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    if (typeof FileReader === 'undefined') {
      reject(new Error('FileReader is unavailable'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(blob);
  });

/**
 * Compresses an image client-side (max 1600px, <300 KB WebP target) and uploads it
 * via short-lived signed Cloudinary params when configured. Falls back cleanly to a
 * compressed local data URL when Cloudinary is unset (HTTP 503) or offline so local
 * authoring and unit tests continue to work without external credentials.
 */
export async function uploadCompressedImage(
  file: Blob,
  folder = 'recipes'
): Promise<UploadedImageResult> {
  const compressed = await compressImageToWebP(file);

  try {
    const headers = await buildClientAuthHeaders({
      'Content-Type': 'application/json',
    });
    const signRes = await fetch('/api/media/sign-cloudinary', {
      method: 'POST',
      headers,
      body: JSON.stringify({ folder }),
    });

    if (signRes.ok) {
      const signData = (await signRes.json()) as {
        ok?: boolean;
        cloudName?: string;
        apiKey?: string;
        timestamp?: number;
        folder?: string;
        signature?: string;
      };

      if (
        signData.ok &&
        signData.cloudName &&
        signData.apiKey &&
        signData.timestamp &&
        signData.signature
      ) {
        const form = new FormData();
        form.append('file', compressed);
        form.append('api_key', signData.apiKey);
        form.append('timestamp', String(signData.timestamp));
        form.append('folder', signData.folder || `what-2-cook/${folder}`);
        form.append('signature', signData.signature);

        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
          {
            method: 'POST',
            body: form,
          }
        );

        if (uploadRes.ok) {
          const uploadData = (await uploadRes.json()) as { secure_url?: string; url?: string };
          const remoteUrl = uploadData.secure_url || uploadData.url;
          if (remoteUrl) {
            return {
              url: remoteUrl,
              mode: 'cloudinary',
              sizeBytes: compressed.size,
            };
          }
        }
      }
    }
  } catch {
    // Fall back to compressed local preview URL when offline or unconfigured
  }

  const localUrl = await blobToDataUrl(compressed);
  return {
    url: localUrl,
    mode: 'local',
    sizeBytes: compressed.size,
  };
}
