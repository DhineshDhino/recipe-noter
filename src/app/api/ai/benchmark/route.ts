import {
  jsonResponse,
  MAX_AUDIO_BYTES,
  verifyOptionalFirebaseChefAuth,
} from '@/lib/apiHelpers';
import { getVoiceLabCapabilities } from '@/lib/env';
import { ALL_COMBO_IDS, runVoiceBenchmarkPipelines } from '@/lib/ai/benchmarkPipelines';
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

    const body = await request.json();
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
    const audioUrl = typeof body.audioUrl === 'string' ? body.audioUrl : undefined;

    if (audioBase64) {
      const byteLength = Buffer.from(audioBase64, 'base64').byteLength;
      if (byteLength > MAX_AUDIO_BYTES) {
        return jsonResponse(
          { ok: false, error: 'Audio clip exceeds 5 MB maximum size' },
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
      { promptId, transcriptHint, audioBase64, mimeType, audioUrl },
      requestedCombos.length > 0 ? requestedCombos : ALL_COMBO_IDS
    );

    return jsonResponse({
      ok: true,
      results,
      capabilities: getVoiceLabCapabilities(),
    });
  } catch {
    return jsonResponse(
      { ok: false, error: 'Invalid benchmark request body' },
      { status: 400 }
    );
  }
}
