import {
  jsonResponse,
  MAX_AUDIO_BYTES,
  verifyOptionalFirebaseChefAuth,
} from '@/lib/apiHelpers';
import { ALL_COMBO_IDS } from '@/lib/ai/benchmarkPipelines';
import { extractRecipeFromVoice } from '@/lib/ai/voiceRecipeExtractor';
import { checkDurableRateLimit, resetInMemoryRateLimits } from '@/lib/rateLimit';
import { VoicePipelineComboId } from '@/lib/types';

const COOLDOWN_MS = 3000;

export function resetVoiceToRecipeCooldown(): void {
  resetInMemoryRateLimits();
}

export async function POST(request: {
  headers?: { get?: (name: string) => string | null };
  json: () => Promise<Record<string, unknown>>;
}) {
  try {
    const auth = await verifyOptionalFirebaseChefAuth(request);
    if (!auth.ok) {
      return jsonResponse({ ok: false, error: auth.error }, { status: auth.status || 401 });
    }

    const declaredLength = Number(request.headers?.get?.('content-length') || 0);
    if (declaredLength > MAX_AUDIO_BYTES * 1.4) {
      return jsonResponse({ ok: false, error: 'Audio clip exceeds 20 MB maximum size' }, { status: 413 });
    }

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse({ ok: false, error: 'Invalid voice extraction request' }, { status: 400 });
    }

    // Prefer authenticated email so callers cannot spoof speakerId to bypass cooldowns.
    const rateKey = `voice:${auth.email || (typeof body.speakerId === 'string' && body.speakerId.trim() ? body.speakerId.trim() : 'anonymous')}`;
    const limit = await checkDurableRateLimit(rateKey, { windowMs: COOLDOWN_MS, maxRequests: 1 });
    if (!limit.allowed) {
      return jsonResponse(
        { ok: false, error: 'Please wait a moment before submitting another voice note.' },
        { status: 429 }
      );
    }

    const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64 : undefined;
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType : undefined;
    const fileName = typeof body.fileName === 'string' ? body.fileName : undefined;
    const promptId = typeof body.promptId === 'string' ? body.promptId : 'freeform';
    const transcriptHint =
      typeof body.transcriptHint === 'string' ? body.transcriptHint : undefined;
    const audioUrl = typeof body.audioUrl === 'string' ? body.audioUrl : undefined;
    const preferredCombo = ALL_COMBO_IDS.includes(body.preferredCombo as VoicePipelineComboId)
      ? (body.preferredCombo as VoicePipelineComboId)
      : 'gemini-direct';

    if (audioBase64) {
      // Reject before decoding: base64 length * 3/4 approximates the byte size.
      if (audioBase64.length * 0.75 > MAX_AUDIO_BYTES * 1.01) {
        return jsonResponse(
          { ok: false, error: 'Audio clip exceeds 20 MB maximum size' },
          { status: 413 }
        );
      }
      const byteLength = Buffer.from(audioBase64, 'base64').byteLength;
      if (byteLength > MAX_AUDIO_BYTES) {
        return jsonResponse(
          { ok: false, error: 'Audio clip exceeds 20 MB maximum size' },
          { status: 413 }
        );
      }
    }

    const result = await extractRecipeFromVoice({
      promptId,
      transcriptHint,
      audioBase64,
      mimeType,
      fileName,
      audioUrl,
      preferredCombo,
    });

    return jsonResponse({ ok: true, ...result });
  } catch {
    return jsonResponse(
      { ok: false, error: 'Failed to process voice note request' },
      { status: 500 }
    );
  }
}
