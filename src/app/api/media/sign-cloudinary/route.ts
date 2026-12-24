import crypto from 'crypto';
import {
  jsonResponse,
  sanitizeBlobSegment,
  verifyOptionalFirebaseChefAuth,
} from '@/lib/apiHelpers';
import { isCloudinaryConfigured } from '@/lib/env';

export async function POST(request: {
  headers?: { get?: (name: string) => string | null };
  json?: () => Promise<Record<string, unknown>>;
}) {
  try {
    const auth = await verifyOptionalFirebaseChefAuth(request);
    if (!auth.ok) {
      return jsonResponse({ ok: false, error: auth.error }, { status: auth.status || 401 });
    }

    if (!isCloudinaryConfigured()) {
      return jsonResponse(
        {
          ok: false,
          error: 'Cloudinary is not configured on this server',
          mode: 'local',
        },
        { status: 503 }
      );
    }

    const body: Record<string, unknown> = request.json
      ? await request.json().catch(() => ({}))
      : {};
    const rawFolder = typeof body.folder === 'string' ? body.folder : 'what-2-cook';
    const folder = `what-2-cook/${sanitizeBlobSegment(rawFolder.replace(/^what-2-cook\/?/, ''), 'recipes')}`;
    const timestamp = Math.floor(Date.now() / 1000);

    const apiSecret = process.env.CLOUDINARY_API_SECRET || '';
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
    const signature = crypto
      .createHash('sha1')
      .update(`${paramsToSign}${apiSecret}`)
      .digest('hex');

    return jsonResponse({
      ok: true,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      timestamp,
      folder,
      signature,
    });
  } catch {
    return jsonResponse(
      { ok: false, error: 'Failed to generate Cloudinary upload signature' },
      { status: 400 }
    );
  }
}
