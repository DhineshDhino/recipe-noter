import { isAllowedOllamaEndpoint } from './ollamaBatchTranslator';
import { getAudioExtensionFromMime, normalizeAudioMimeType } from './apiHelpers';

export const TAMIL_CULINARY_WHISPER_PROMPT =
  'South Indian Tamil and Tanglish recipe note: Arisi, Pacharisi, Puzhungal Arisi, Ulundhu, Thuvaram Paruppu, Kadugu, Karuveppilai, Perungayam, Aazhakku, Ulakku, Tumbler, Sittigai, Thalippu, Dosai, Sambar, Rasam.';

export interface LocalWhisperOptions {
  audioBuffer: Buffer;
  mimeType?: string;
  fileName?: string;
  endpoint?: string;
}

export type LocalWhisperResult =
  | { ok: true; text: string; latencyMs: number }
  | { ok: false; error: string };

/**
 * Calls a local loopback OpenAI-compatible whisper.cpp transcription server
 * with Tamil/Tanglish culinary vocabulary prompt hints.
 */
export async function transcribeAudioWithLocalWhisper(
  options: LocalWhisperOptions
): Promise<LocalWhisperResult> {
  const endpoint =
    options.endpoint ||
    process.env.WHISPER_CPP_ENDPOINT ||
    'http://localhost:8000/v1/audio/transcriptions';

  if (!isAllowedOllamaEndpoint(endpoint)) {
    return { ok: false, error: 'Whisper endpoint must be a local loopback URL' };
  }

  if (!options.audioBuffer || options.audioBuffer.byteLength === 0) {
    return { ok: false, error: 'Audio buffer is empty' };
  }

  const startedAt = Date.now();
  try {
    const normalized = normalizeAudioMimeType(options.mimeType, options.fileName);
    const ext = normalized.ext || getAudioExtensionFromMime(normalized.canonicalMime);
    const form = new FormData();
    form.append(
      'file',
      new Blob([new Uint8Array(options.audioBuffer)], { type: normalized.canonicalMime }),
      options.fileName || `voice_note.${ext}`
    );
    form.append('model', 'whisper-1');
    form.append('prompt', TAMIL_CULINARY_WHISPER_PROMPT);

    const res = await fetch(endpoint, {
      method: 'POST',
      body: form,
      signal:
        typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
          ? AbortSignal.timeout(8000)
          : undefined,
    });

    if (!res.ok) {
      return { ok: false, error: `Local Whisper HTTP ${res.status}` };
    }

    const data = (await res.json()) as { text?: string };
    const text = typeof data?.text === 'string' ? data.text.trim() : '';
    if (!text) {
      return { ok: false, error: 'Local Whisper returned an empty transcript' };
    }

    return { ok: true, text, latencyMs: Math.max(1, Date.now() - startedAt) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Local Whisper connection failed',
    };
  }
}
