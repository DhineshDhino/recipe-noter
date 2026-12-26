import {
  jsonResponse,
  MAX_AUDIO_BYTES,
  verifyOptionalFirebaseChefAuth,
} from '@/lib/apiHelpers';
import { ALL_COMBO_IDS } from '@/lib/ai/benchmarkPipelines';
import {
  computeExtractionCompleteness,
  extractRecipeFromVoice,
} from '@/lib/ai/voiceRecipeExtractor';
import { extractRecipeWithLocalOllama } from '@/lib/recipeExtraction';
import { checkDurableRateLimit } from '@/lib/rateLimit';
import { VoicePipelineComboId } from '@/lib/types';
import { transcribeAudioWithLocalWhisper } from '@/lib/whisperClient';

const COOLDOWN_MS = 3000;

export async function POST(request: {
  headers?: { get?: (name: string) => string | null };
  json?: () => Promise<Record<string, unknown>>;
  formData?: () => Promise<FormData>;
}) {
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
    let audioBuffer: Buffer | undefined;
    let audioBase64: string | undefined;
    let audioUrl: string | undefined;
    let mimeType: string | undefined;
    let fileName: string | undefined;
    let promptId = 'freeform';
    let transcriptHint: string | undefined;
    let preferredCombo: VoicePipelineComboId = 'gemini-direct';
    let preferLocal = false;
    let speakerId = 'anonymous';

    if (
      contentType.toLowerCase().includes('multipart/form-data') &&
      typeof request.formData === 'function'
    ) {
      const form = await request.formData();
      const fileField = form.get('file');
      if (fileField && typeof fileField === 'object' && 'arrayBuffer' in fileField) {
        const fileBlob = fileField as File;
        if (fileBlob.size > MAX_AUDIO_BYTES) {
          return jsonResponse(
            { ok: false, error: 'Audio clip exceeds 20 MB maximum size' },
            { status: 413 }
          );
        }
        const arr = await fileBlob.arrayBuffer();
        audioBuffer = Buffer.from(arr);
        audioBase64 = audioBuffer.toString('base64');
        mimeType = fileBlob.type || 'audio/webm';
        fileName = fileBlob.name || 'voice_note.webm';
      }
      const pId = form.get('promptId');
      if (typeof pId === 'string' && pId.trim()) promptId = pId.trim();
      const hint = form.get('transcriptHint');
      if (typeof hint === 'string' && hint.trim()) transcriptHint = hint.trim();
      const combo = form.get('preferredCombo');
      if (typeof combo === 'string' && ALL_COMBO_IDS.includes(combo as VoicePipelineComboId)) {
        preferredCombo = combo as VoicePipelineComboId;
      }
      preferLocal = form.get('preferLocal') === 'true';
      const speaker = form.get('speakerId');
      if (typeof speaker === 'string' && speaker.trim()) speakerId = speaker.trim();
    } else {
      if (typeof request.json !== 'function') {
        return jsonResponse({ ok: false, error: 'Invalid request body' }, { status: 400 });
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

      audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64 : undefined;
      audioUrl = typeof body.audioUrl === 'string' ? body.audioUrl : undefined;
      mimeType = typeof body.mimeType === 'string' ? body.mimeType : undefined;
      fileName = typeof body.fileName === 'string' ? body.fileName : undefined;
      promptId = typeof body.promptId === 'string' ? body.promptId : 'freeform';
      transcriptHint =
        typeof body.transcriptHint === 'string' ? body.transcriptHint : undefined;
      preferredCombo = ALL_COMBO_IDS.includes(body.preferredCombo as VoicePipelineComboId)
        ? (body.preferredCombo as VoicePipelineComboId)
        : 'gemini-direct';
      preferLocal = body.preferLocal === true;
      if (typeof body.speakerId === 'string' && body.speakerId.trim()) {
        speakerId = body.speakerId.trim();
      }

      if (audioBase64) {
        if (audioBase64.length * 0.75 > MAX_AUDIO_BYTES * 1.01) {
          return jsonResponse(
            { ok: false, error: 'Audio clip exceeds 20 MB maximum size' },
            { status: 413 }
          );
        }
        const decoded = Buffer.from(audioBase64, 'base64');
        if (decoded.byteLength > MAX_AUDIO_BYTES) {
          return jsonResponse(
            { ok: false, error: 'Audio clip exceeds 20 MB maximum size' },
            { status: 413 }
          );
        }
        audioBuffer = decoded;
      }
    }

    const rateKey = `transcribe:${auth.email || speakerId}`;
    const limit = await checkDurableRateLimit(rateKey, {
      windowMs: COOLDOWN_MS,
      maxRequests: 1,
    });
    if (!limit.allowed) {
      return jsonResponse(
        { ok: false, error: 'Please wait a moment before submitting another voice note.' },
        { status: 429 }
      );
    }

    const shouldTryLocal =
      (preferLocal || process.env.USE_LOCAL_VOICE_AI === 'true') &&
      Boolean(audioBuffer || transcriptHint);
    let localAttempted = false;

    if (shouldTryLocal) {
      localAttempted = true;
      let localTranscript = transcriptHint?.trim() || '';
      let whisperOk = !audioBuffer;

      if (audioBuffer) {
        const sttRes = await transcribeAudioWithLocalWhisper({
          audioBuffer,
          mimeType,
          fileName,
        });
        if (sttRes.ok) {
          localTranscript = sttRes.text;
          whisperOk = true;
        }
      }

      if (whisperOk && localTranscript) {
        const ollamaRes = await extractRecipeWithLocalOllama({ transcript: localTranscript });
        if (ollamaRes.ok) {
          return jsonResponse({
            ok: true,
            localAttempted: true,
            comboId: preferredCombo,
            provider: 'Local Whisper.cpp + Ollama LLaMA',
            mode: 'live',
            usedFallback: false,
            confidence: 92,
            latencyMs: ollamaRes.latencyMs,
            tamilTranscript: ollamaRes.tamilTranscript,
            tanglishTranscript: ollamaRes.tanglishTranscript,
            convertedTranscript: ollamaRes.convertedTranscript,
            conversionMatches: [],
            ambiguityNote: 'Extracted locally on loopback Whisper + Ollama.',
            completeness: computeExtractionCompleteness(ollamaRes.recipe),
            recipe: ollamaRes.recipe,
          });
        }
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

    return jsonResponse({ ok: true, localAttempted, ...result });
  } catch {
    return jsonResponse(
      { ok: false, error: 'Failed to process voice note request' },
      { status: 500 }
    );
  }
}
