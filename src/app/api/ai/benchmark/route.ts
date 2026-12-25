import {
  jsonResponse,
  MAX_AUDIO_BYTES,
  verifyOptionalFirebaseChefAuth,
} from '@/lib/apiHelpers';
import { getVoiceLabCapabilities } from '@/lib/env';
import { ALL_COMBO_IDS, runVoiceBenchmarkPipelines } from '@/lib/ai/benchmarkPipelines';
import { checkDurableRateLimit } from '@/lib/rateLimit';
import { VoicePipelineComboId } from '@/lib/types';

export async function POST(request: {
  headers?: { get?: (name: string) => string | null };
  json: () => Promise<Record<string, unknown>>;
}) {
  try {
    const auth = await verifyOptionalFirebaseChefAuth(request);
    if (!auth.ok) {
      return jsonResponse({ ok: false, error: auth.error }, { status: auth.status || 401 });
    }

    const rateKey = `benchmark:${auth.email || 'anonymous'}`;
    const limit = await checkDurableRateLimit(rateKey, { windowMs: 10000, maxRequests: 5 });
    if (!limit.allowed) {
      return jsonResponse(
        { ok: false, error: 'Benchmark rate limit reached. Please wait a few seconds.' },
        { status: 429 }
      );
    }

    const declaredLength = Number(request.headers?.get?.('content-length') || 0);
    if (declaredLength > MAX_AUDIO_BYTES * 1.4) {
      return jsonResponse(
        { ok: false, error: 'Audio clip exceeds 20 MB maximum size' },
        { status: 413 }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return jsonResponse(
        { ok: false, error: 'Invalid benchmark request body' },
        { status: 400 }
      );
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse(
        { ok: false, error: 'Invalid benchmark request body' },
        { status: 400 }
      );
    }

    const promptId = typeof body.promptId === 'string' ? body.promptId : undefined;
    const transcriptHint =
      typeof body.transcriptHint === 'string' ? body.transcriptHint : undefined;
    const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64 : undefined;
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType : undefined;
    const fileName = typeof body.fileName === 'string' ? body.fileName : undefined;
    const audioUrl = typeof body.audioUrl === 'string' ? body.audioUrl : undefined;

    if (audioBase64) {
      // Reject before decoding: base64 length * 3/4 approximates byte size.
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

    const requestedCombos = Array.isArray(body.combos)
      ? (body.combos.filter((c): c is VoicePipelineComboId =>
          ALL_COMBO_IDS.includes(c as VoicePipelineComboId)
        ) as VoicePipelineComboId[])
      : ALL_COMBO_IDS;

    const results = await runVoiceBenchmarkPipelines(
      { promptId, transcriptHint, audioBase64, mimeType, fileName, audioUrl },
      requestedCombos.length > 0 ? requestedCombos : ALL_COMBO_IDS
    );

    return jsonResponse({
      ok: true,
      results,
      capabilities: getVoiceLabCapabilities(),
    });
  } catch {
    return jsonResponse(
      { ok: false, error: 'Failed to run benchmark pipelines' },
      { status: 500 }
    );
  }
}
