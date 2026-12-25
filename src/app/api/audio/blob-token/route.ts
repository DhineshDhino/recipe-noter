import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { jsonResponse, verifyOptionalFirebaseChefAuth, MAX_AUDIO_BYTES } from '@/lib/apiHelpers';
import { isBlobConfigured } from '@/lib/env';

/**
 * Issues short-lived client upload tokens so browsers can send audio straight to
 * Vercel Blob, bypassing the 4.5 MB serverless request-body cap.
 */
export async function POST(request: Request) {
  try {
    if (!isBlobConfigured()) {
      return jsonResponse({ ok: false, error: 'Vercel Blob is not configured' }, { status: 503 });
    }

    const body = (await request.json()) as HandleUploadBody;

    // The upload-completed callback comes from Vercel (no user token); token issuance is guarded.
    if (body.type === 'blob.generate-client-token') {
      const auth = await verifyOptionalFirebaseChefAuth(request);
      if (!auth.ok) {
        return jsonResponse({ ok: false, error: auth.error }, { status: auth.status || 401 });
      }
    }

    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: [
          'audio/mpeg',
          'audio/mp3',
          'audio/mp4',
          'audio/aac',
          'audio/wav',
          'audio/ogg',
          'audio/webm',
        ],
        maximumSizeInBytes: MAX_AUDIO_BYTES,
        addRandomSuffix: true,
      }),
      onUploadCompleted: async () => {},
    });

    return jsonResponse(result);
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to issue upload token' }, { status: 400 });
  }
}
