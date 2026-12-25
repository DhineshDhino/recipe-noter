import {
  getAudioExtensionFromMime,
  jsonResponse,
  MAX_AUDIO_BYTES,
  normalizeAudioMimeType,
  sanitizeBlobSegment,
  verifyOptionalFirebaseChefAuth,
} from '@/lib/apiHelpers';
import { isBlobConfigured } from '@/lib/env';
import { VoiceRecordingMetadata } from '@/lib/types';

const ALLOWED_MIME_PREFIXES = [
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/aac',
  'video/webm',
];

const isAllowedAudioMime = (mimeType: string): boolean => {
  const normalized = mimeType.toLowerCase().split(';')[0].trim();
  return ALLOWED_MIME_PREFIXES.some((prefix) => normalized === prefix);
};

interface MinimalUploadRequest {
  headers?: { get?: (name: string) => string | null };
  formData?: () => Promise<FormData>;
  json?: () => Promise<Record<string, unknown>>;
}

export async function POST(request: MinimalUploadRequest) {
  try {
    const auth = await verifyOptionalFirebaseChefAuth(request);
    if (!auth.ok) {
      return jsonResponse({ ok: false, error: auth.error }, { status: auth.status || 401 });
    }

    const declaredLength = Number(request.headers?.get?.('content-length') || 0);
    if (declaredLength > MAX_AUDIO_BYTES * 1.4) {
      return jsonResponse(
        { ok: false, error: 'Audio clip exceeds 20 MB maximum size' },
        { status: 413 }
      );
    }

    const contentType = request.headers?.get?.('content-type') || '';
    let buffer: Buffer | null = null;
    let mimeType = 'audio/webm';
    let fileName = '';
    let durationSec = 0;
    let speakerId = 'guest';
    let promptId = 'freeform';

    if (contentType.includes('multipart/form-data') && request.formData) {
      const form = await request.formData();
      const file = form.get('file') as File | null;
      if (!file) {
        return jsonResponse({ ok: false, error: 'Missing audio file' }, { status: 400 });
      }
      fileName = file.name || '';
      mimeType = normalizeAudioMimeType(file.type, fileName).canonicalMime;
      const arr = await file.arrayBuffer();
      buffer = Buffer.from(arr);
      durationSec = Number(form.get('durationSec') || 0);
      speakerId = sanitizeBlobSegment(String(form.get('speakerId') || 'guest'), 'guest');
      promptId = sanitizeBlobSegment(String(form.get('promptId') || 'freeform'), 'freeform');
    } else if (request.json) {
      const body = await request.json();
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return jsonResponse({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
      }
      fileName = typeof body.fileName === 'string' ? body.fileName : '';
      mimeType = normalizeAudioMimeType(
        typeof body.mimeType === 'string' ? body.mimeType : undefined,
        fileName
      ).canonicalMime;
      durationSec = Number(body.durationSec || 0);
      speakerId = sanitizeBlobSegment(String(body.speakerId || 'guest'), 'guest');
      promptId = sanitizeBlobSegment(String(body.promptId || 'freeform'), 'freeform');
      const base64 = typeof body.audioBase64 === 'string' ? body.audioBase64 : '';
      if (!base64) {
        return jsonResponse(
          { ok: false, error: 'Missing audioBase64 payload' },
          { status: 400 }
        );
      }
      buffer = Buffer.from(base64, 'base64');
    } else {
      return jsonResponse({ ok: false, error: 'Unsupported request format' }, { status: 400 });
    }

    if (!isAllowedAudioMime(mimeType)) {
      return jsonResponse(
        { ok: false, error: `Unsupported audio MIME type: ${mimeType}` },
        { status: 400 }
      );
    }

    if (buffer.byteLength === 0) {
      return jsonResponse({ ok: false, error: 'Audio clip is empty' }, { status: 400 });
    }

    if (buffer.byteLength > MAX_AUDIO_BYTES) {
      return jsonResponse(
        { ok: false, error: 'Audio clip exceeds 20 MB maximum size' },
        { status: 413 }
      );
    }

    const id = `rec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const createdAt = new Date().toISOString();
    const ext = getAudioExtensionFromMime(mimeType);

    if (isBlobConfigured()) {
      const pathname = `voice-lab/${speakerId}/${id}.${ext}`;
      const uploadRes = await fetch(`https://blob.vercel-storage.com/${pathname}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
          'x-content-type': mimeType,
          'x-add-random-suffix': '1',
          'x-api-version': '7',
        },
        body: new Uint8Array(buffer),
      });

      if (!uploadRes.ok) {
        return jsonResponse(
          { ok: false, error: `Vercel Blob upload failed (HTTP ${uploadRes.status})` },
          { status: 502 }
        );
      }

      const blobJson = (await uploadRes.json()) as { url?: string };
      const metadata: VoiceRecordingMetadata = {
        id,
        audioUrl: blobJson.url || '',
        mimeType,
        durationSec,
        speakerId,
        promptId,
        createdAt,
        sizeBytes: buffer.byteLength,
        storage: 'vercel-blob',
      };
      return jsonResponse({ ok: true, metadata }, { status: 201 });
    }

    // Graceful local fallback when BLOB_READ_WRITE_TOKEN is unset
    const metadata: VoiceRecordingMetadata = {
      id,
      audioUrl: '',
      mimeType,
      durationSec,
      speakerId,
      promptId,
      createdAt,
      sizeBytes: buffer.byteLength,
      storage: 'local-fallback',
    };

    return jsonResponse({ ok: true, metadata }, { status: 201 });
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid audio upload request' }, { status: 400 });
  }
}
