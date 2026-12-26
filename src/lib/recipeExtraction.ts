import { convertCulinaryTranscript } from './ai/culinaryWordConverter';
import { sanitizeExtractedRecipe } from './ai/voiceRecipeExtractor';
import { isAllowedOllamaEndpoint } from './ollamaBatchTranslator';
import { Recipe } from './types';

export interface LocalRecipeExtractionOptions {
  transcript: string;
  endpoint?: string;
  model?: string;
}

export type LocalRecipeExtractionResult =
  | {
      ok: true;
      recipe: Recipe;
      tamilTranscript: string;
      tanglishTranscript: string;
      convertedTranscript: string;
      latencyMs: number;
    }
  | { ok: false; error: string };

const safeParseJson = (raw: string): Record<string, unknown> | null => {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  try {
    const parsed = JSON.parse(cleaned);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        const sliced = JSON.parse(cleaned.slice(start, end + 1));
        return sliced && typeof sliced === 'object' && !Array.isArray(sliced)
          ? (sliced as Record<string, unknown>)
          : null;
      } catch {
        return null;
      }
    }
    return null;
  }
};

/**
 * Extracts a modular Recipe JSON (English base language + Tamil translations + ratioGroups)
 * from a transcript using a local loopback Ollama model (Story 60).
 */
export async function extractRecipeWithLocalOllama(
  options: LocalRecipeExtractionOptions
): Promise<LocalRecipeExtractionResult> {
  const endpoint =
    options.endpoint || process.env.OLLAMA_ENDPOINT || 'http://localhost:11434/api/generate';
  const model = options.model || process.env.OLLAMA_MODEL || 'llama3.2';

  if (!isAllowedOllamaEndpoint(endpoint)) {
    return { ok: false, error: 'Ollama endpoint must be a local loopback URL' };
  }

  const trimmed = options.transcript?.trim() || '';
  if (!trimmed) {
    return { ok: false, error: 'Transcript is empty' };
  }

  const conversion = convertCulinaryTranscript(trimmed);
  const prompt = [
    'You are a South Indian culinary recipe parser for What 2 Cook.',
    'Write "name", "masterIngredients[].defaultName", block "name", "requiredEquipment", "pairings", and "steps[].text" in English as the base language.',
    'Include Tamil equivalents in "tamilTranscript" and "masterIngredients[].translations" ([{"language":"Tamil","name":"..."}]).',
    'Extract ingredient proportions into "ratioGroups" with {"id":string,"name":string,"isStrict":boolean,"members":[{"ingredientId":string,"parts":number}]}.',
    'Return ONLY valid JSON with keys: "tamilTranscript", "tanglishTranscript", and "recipe".',
    `Transcript:\n${conversion.convertedTranscript}`,
  ].join('\n\n');

  const startedAt = Date.now();
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        format: 'json',
        prompt,
      }),
      signal:
        typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
          ? AbortSignal.timeout(12000)
          : undefined,
    });

    if (!res.ok) {
      return { ok: false, error: `Local Ollama HTTP ${res.status}` };
    }

    const data = (await res.json()) as { response?: string };
    const parsed = typeof data?.response === 'string' ? safeParseJson(data.response) : null;
    if (!parsed) {
      return { ok: false, error: 'Local Ollama returned invalid JSON' };
    }

    const candidate = (parsed.recipe && typeof parsed.recipe === 'object'
      ? parsed.recipe
      : parsed) as Partial<Recipe>;
    const recipe = sanitizeExtractedRecipe(candidate);

    return {
      ok: true,
      recipe,
      tamilTranscript:
        typeof parsed.tamilTranscript === 'string' ? parsed.tamilTranscript : '',
      tanglishTranscript:
        typeof parsed.tanglishTranscript === 'string' ? parsed.tanglishTranscript : trimmed,
      convertedTranscript: conversion.convertedTranscript,
      latencyMs: Math.max(1, Date.now() - startedAt),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Local Ollama connection failed',
    };
  }
}
