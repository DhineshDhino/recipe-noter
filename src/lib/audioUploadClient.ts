import { buildClientAuthHeaders } from './firebase/authGuard';

/**
 * Clips <= 3.2 MB are inlined as base64 JSON (staying under Vercel Hobby's
 * 4.5 MB serverless request-body limit). Larger clips (up to 20 MB) upload
 * directly from the browser to Vercel Blob or Cloudinary.
 */
export const INLINE_AUDIO_CAP_BYTES = 3.2 * 1024 * 1024;

export interface LargeAudioUploadResult {
  audioUrl: string;
  storage: 'vercel-blob' | 'cloudinary';
}

export async function uploadLargeAudioDirect(
  file: File,
  canonicalMime: string,
  onProgress?: (percent: number) => void
): Promise<LargeAudioUploadResult> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const authHeaders = await buildClientAuthHeaders();
  onProgress?.(2);

  // 1. Try Vercel Blob direct client upload first when configured
  let blobErrorMsg = '';
  try {
    const { upload } = await import('@vercel/blob/client');
    const blob = await upload(`voice-lab/${Date.now().toString(36)}_${safeName}`, file, {
      access: 'public',
      handleUploadUrl: '/api/audio/blob-token',
      contentType: canonicalMime,
      headers: authHeaders,
      onUploadProgress: ({ percentage }: { percentage: number }) => {
        onProgress?.(Math.min(100, Math.max(0, Math.round(percentage))));
      },
    } as never);
    if (blob?.url) {
      onProgress?.(100);
      return { audioUrl: blob.url, storage: 'vercel-blob' };
    }
  } catch (err) {
    blobErrorMsg = err instanceof Error ? err.message : 'Vercel Blob upload failed';
  }

  // 2. Fallback to signed Cloudinary upload (video/audio endpoint, zero Vercel body cap)
  try {
    const signRes = await fetch('/api/media/sign-cloudinary', {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ folder: 'voice-notes' }),
    });

    if (signRes.status === 401) {
      throw new Error(
        'Please sign in with Google (Profile menu) to upload audio files larger than 3.2 MB.'
      );
    }

    if (signRes.status === 403) {
      const errJson = (await signRes.json().catch(() => ({}))) as { error?: string };
      throw new Error(
        errJson.error || 'Your signed-in Google email is not authorized for large uploads.'
      );
    }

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
        form.append('file', file);
        form.append('api_key', signData.apiKey);
        form.append('timestamp', String(signData.timestamp));
        form.append('folder', signData.folder || 'what-2-cook/voice-notes');
        form.append('signature', signData.signature);

        const uploadUrl = `https://api.cloudinary.com/v1_1/${signData.cloudName}/video/upload`;

        if (typeof XMLHttpRequest !== 'undefined' && onProgress) {
          const remoteUrl = await new Promise<string>((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open('POST', uploadUrl);
            xhr.upload.onprogress = (ev) => {
              if (ev.lengthComputable && ev.total > 0) {
                onProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
              }
            };
            xhr.onload = () => {
              if (xhr.status >= 200 && xhr.status < 300) {
                try {
                  const parsed = JSON.parse(xhr.responseText) as {
                    secure_url?: string;
                    url?: string;
                  };
                  const url = parsed.secure_url || parsed.url;
                  if (url) {
                    onProgress(100);
                    resolve(url);
                    return;
                  }
                } catch {
                  // fall through
                }
              }
              reject(new Error(`Cloudinary audio upload failed (HTTP ${xhr.status}).`));
            };
            xhr.onerror = () => reject(new Error('Network error during Cloudinary audio upload.'));
            xhr.send(form);
          });
          return { audioUrl: remoteUrl, storage: 'cloudinary' };
        }

        const uploadRes = await fetch(uploadUrl, {
          method: 'POST',
          body: form,
        });

        if (uploadRes.ok) {
          const uploadData = (await uploadRes.json()) as {
            secure_url?: string;
            url?: string;
          };
          const remoteUrl = uploadData.secure_url || uploadData.url;
          if (remoteUrl) {
            onProgress?.(100);
            return { audioUrl: remoteUrl, storage: 'cloudinary' };
          }
        } else {
          const errText = await uploadRes.text().catch(() => '');
          throw new Error(
            `Cloudinary audio upload failed (HTTP ${uploadRes.status}). ${errText.slice(0, 120)}`.trim()
          );
        }
      }
    }
  } catch (err) {
    if (err instanceof Error) {
      throw err;
    }
  }

  throw new Error(
    `${blobErrorMsg || 'Cloud audio upload unavailable'}. Sign in with Google or trim the clip below 3.2 MB.`
  );
}
