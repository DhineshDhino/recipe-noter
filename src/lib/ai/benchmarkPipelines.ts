import { getAudioExtensionFromMime, MAX_AUDIO_BYTES } from '../apiHelpers';
import {
  isGeminiConfigured,
  isGroqConfigured,
  isSarvamConfigured,
} from '../env';
import { mockAdaiRecipe } from '../mockRecipe';
import { recipeLibrary } from '../mockRecipes';
import {
  Recipe,
  VoicePipelineComboId,
  VoicePipelineResult,
} from '../types';
import { convertCulinaryTranscript } from './culinaryWordConverter';

export interface VoiceLabPromptCard {
  id: string;
  title: string;
  durationHint: string;
  tamilPrompt: string;
  tanglishPrompt: string;
  recipeId: string;
}

export const VOICE_LAB_PROMPTS: VoiceLabPromptCard[] = [
  {
    id: 'prompt_adai',
    title: 'Adai (Lentil Crepe)',
    durationHint: '~20s',
    tamilPrompt:
      'அடை செய்ய 2 ஆழாக்கு பச்சரிசி, 2 ஆழாக்கு புழுங்கல் அரிசி, 100g தோரம் பருப்பு, 1 சிட்டிகை பெருங்காயம், கருவேப்பிலை சேர்த்து 4 மணி நேரம் ஊற வச்சு அரைச்சு தோசை சுடணும்.',
    tanglishPrompt:
      '2 aazhakku pacha arisi, 2 aazhakku puzhungal arisi, 100g thoora parupu, 1 sittigai perungayam, karuveppilai oora vachu araichu tawa la roast pannanum.',
    recipeId: 'adai_01',
  },
  {
    id: 'prompt_rasam',
    title: 'Pepper Garlic Rasam',
    durationHint: '~15s',
    tamilPrompt:
      'ரசத்துக்கு ஒரு எலுமிச்சை அளவு புளி, 2 டம்ளர் தண்ணீர், 1 சிட்டிகை பெருங்காயம், சீரகம், கருவேப்பிலை போட்டு தாளிச்சு கொதிக்க வைக்கவும்.',
    tanglishPrompt:
      'Rasam ku puli, 2 tumbler water, 1 sittigai perungayam, jeeragam, karuveppilai, uppu thalichu kodhika vaika.',
    recipeId: 'paneer_02',
  },
  {
    id: 'prompt_coffee',
    title: 'Madras Filter Coffee',
    durationHint: '~15s',
    tamilPrompt:
      'ஃபில்டர் காபிக்கு 1 டம்ளர் பால், 2 ஸ்பூன் டிகாஷன், தேவையான அளவு சர்க்கரை சேர்த்து ஆத்தி குடிக்கணும்.',
    tanglishPrompt:
      'Filter coffee ku 1 tumbler milk, decoction, vellam or sugar serthu aerate pannanum.',
    recipeId: 'filter_coffee_03',
  },
  {
    id: 'prompt_upma',
    title: 'Ghee Rava Upma',
    durationHint: '~15s',
    tamilPrompt:
      'உப்புமா செய்ய 1 உழக்கு ரவை, நெய், கடுகு, கடலைப் பருப்பு, பச்சை மிளகாய், இஞ்சி, கருவேப்பிலை தாளிச்சு வறுத்து செய்யணும்.',
    tanglishPrompt:
      '1 ulakku rava, nei, kadugu, kadalai parupu, pacha milagai, inji, karuveppilai thalichu 2 tumbler water la cook pannanum.',
    recipeId: 'upma_04',
  },
];

export const PIPELINE_METADATA: Record<
  VoicePipelineComboId,
  { label: string; providerSummary: string; shortTag: string }
> = {
  'gemini-direct': {
    label: 'Combo 1: Gemini 2.5 Flash Direct',
    providerSummary: 'Gemini 2.5 Flash Multimodal Audio -> Tamil/Tanglish + Recipe JSON',
    shortTag: 'Multimodal Direct',
  },
  'groq-lexicon-llama': {
    label: 'Combo 2: Groq Whisper + Converter + Llama 3.3',
    providerSummary: 'Whisper Large V3 Turbo -> Culinary Word Converter -> Llama 3.3 70B',
    shortTag: 'Whisper + Lexicon + Llama',
  },
  'sarvam-lexicon-gemini': {
    label: 'Combo 3: Sarvam Saaras + Converter + Gemini',
    providerSummary: 'Sarvam AI Saaras (Indic STT) -> Culinary Word Converter -> Gemini 2.5 Flash',
    shortTag: 'Sarvam Indic + Lexicon + Gemini',
  },
};

export const ALL_COMBO_IDS: VoicePipelineComboId[] = [
  'gemini-direct',
  'groq-lexicon-llama',
  'sarvam-lexicon-gemini',
];

export function validateExtractedRecipeSchema(candidate: unknown): candidate is Recipe {
  if (!candidate || typeof candidate !== 'object') return false;
  const r = candidate as Partial<Recipe>;
  return (
    typeof r.id === 'string' &&
    r.id.trim().length > 0 &&
    typeof r.name === 'string' &&
    r.name.trim().length > 0 &&
    typeof r.baseYield === 'number' &&
    r.baseYield > 0 &&
    Array.isArray(r.masterIngredients) &&
    Array.isArray(r.prepBlocks) &&
    Array.isArray(r.cookBlocks)
  );
}

export interface BenchmarkPipelineInput {
  promptId?: string;
  transcriptHint?: string;
  audioBase64?: string;
  mimeType?: string;
  audioUrl?: string;
}

const getFallbackRecipeForPrompt = (promptId?: string): Recipe => {
  const prompt = VOICE_LAB_PROMPTS.find((p) => p.id === promptId);
  if (prompt) {
    const matched = recipeLibrary.find((r) => r.id === prompt.recipeId);
    if (matched) return matched;
  }
  return mockAdaiRecipe;
};

const safeParseJsonObject = (rawText: string): Record<string, unknown> | null => {
  try {
    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/, '');
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    return null;
  }
};

const isAllowedBlobUrl = (rawUrl: string): boolean => {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname.toLowerCase().endsWith('.blob.vercel-storage.com')
    );
  } catch {
    return false;
  }
};

async function hydrateAudioFromUrl(
  input: BenchmarkPipelineInput
): Promise<BenchmarkPipelineInput> {
  if (input.audioBase64 || !input.audioUrl || !isAllowedBlobUrl(input.audioUrl)) {
    return input;
  }

  try {
    const res = await fetch(input.audioUrl);
    if (!res.ok) return input;
    const arr = await res.arrayBuffer();
    if (arr.byteLength === 0 || arr.byteLength > MAX_AUDIO_BYTES) return input;

    const mimeType = res.headers.get('content-type') || input.mimeType || 'audio/webm';
    return {
      ...input,
      audioBase64: Buffer.from(arr).toString('base64'),
      mimeType,
    };
  } catch {
    return input;
  }
}

const buildDemoResult = (
  comboId: VoicePipelineComboId,
  input: BenchmarkPipelineInput,
  startedAt: number,
  extraError?: string
): VoicePipelineResult => {
  const prompt =
    VOICE_LAB_PROMPTS.find((p) => p.id === input.promptId) || VOICE_LAB_PROMPTS[0];
  const baseText = input.transcriptHint?.trim() || prompt.tanglishPrompt;

  const rawByCombo: Record<VoicePipelineComboId, string> = {
    'gemini-direct': baseText,
    'groq-lexicon-llama': baseText
      .replace(/pacha arisi/gi, 'pacharisi')
      .replace(/karuveppilai/gi, 'karuvepilai'),
    'sarvam-lexicon-gemini': baseText
      .replace(/thoora parupu/gi, 'thuvaram paruppu')
      .replace(/perungayam/gi, 'perungaayam'),
  };

  const rawTranscript = rawByCombo[comboId];
  const conversion = convertCulinaryTranscript(rawTranscript);
  const recipe = getFallbackRecipeForPrompt(input.promptId);
  const meta = PIPELINE_METADATA[comboId];

  const simulatedOffsetMs =
    comboId === 'gemini-direct' ? 18 : comboId === 'groq-lexicon-llama' ? 24 : 31;

  return {
    comboId,
    label: meta.label,
    providerSummary: meta.providerSummary,
    mode: 'demo',
    latencyMs: Math.max(1, Date.now() - startedAt + simulatedOffsetMs),
    rawTranscript,
    tamilTranscript: prompt.tamilPrompt,
    tanglishTranscript: rawTranscript,
    convertedTranscript: conversion.convertedTranscript,
    conversionMatches: conversion.matches,
    recipe,
    schemaValid: validateExtractedRecipeSchema(recipe),
    ...(extraError ? { error: extraError } : {}),
  };
};

const RECIPE_EXTRACTION_SYSTEM_PROMPT = `You are a South Indian culinary AI for What 2 Cook.
Return ONLY valid JSON with keys:
- "tamilTranscript": string (Tamil Unicode)
- "tanglishTranscript": string (Tanglish/Romanized Tamil)
- "recipe": {
    "id": string,
    "name": string,
    "baseYield": number,
    "versionHistory": [{"versionName": string, "timestamp": string}],
    "masterIngredients": [{"id": string, "defaultName": string, "translations": [{"language": "Tamil", "name": string}]}],
    "requiredEquipment": string[],
    "ratioGroups": [],
    "prepBlocks": [{"name": string, "totalDurationInMinutes": number, "ingredients": [], "steps": [{"text": string, "isCritical": boolean}]}],
    "passiveBlocks": [],
    "cookBlocks": [{"name": string, "totalDurationInMinutes": number, "ingredients": [], "steps": [{"text": string, "isCritical": boolean}]}],
    "pairings": string[]
  }`;

async function callGeminiGenerateContent(
  parts: Record<string, unknown>[]
): Promise<{ ok: true; parsed: Record<string, unknown> | null } | { ok: false; error: string }> {
  const res = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': process.env.GEMINI_API_KEY || '',
      },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    }
  );

  if (!res.ok) {
    return { ok: false, error: `Gemini HTTP ${res.status}` };
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return { ok: true, parsed: safeParseJsonObject(text) };
}

async function runGeminiDirect(input: BenchmarkPipelineInput): Promise<VoicePipelineResult> {
  const startedAt = Date.now();
  const meta = PIPELINE_METADATA['gemini-direct'];

  if (!isGeminiConfigured() || (!input.audioBase64 && !input.transcriptHint)) {
    return buildDemoResult('gemini-direct', input, startedAt);
  }

  try {
    const parts: Record<string, unknown>[] = [
      {
        text: `${RECIPE_EXTRACTION_SYSTEM_PROMPT}\n\nUser kitchen voice context: ${
          input.transcriptHint || 'Transcribe the attached Tamil/Tanglish cooking audio.'
        }`,
      },
    ];

    if (input.audioBase64) {
      parts.push({
        inlineData: {
          mimeType: input.mimeType || 'audio/webm',
          data: input.audioBase64,
        },
      });
    }

    const gemResult = await callGeminiGenerateContent(parts);
    if (!gemResult.ok) {
      return buildDemoResult('gemini-direct', input, startedAt, gemResult.error);
    }

    const parsed = gemResult.parsed;
    const tanglish =
      (parsed?.tanglishTranscript as string) || input.transcriptHint || '';
    const tamil = (parsed?.tamilTranscript as string) || '';
    const conversion = convertCulinaryTranscript(tanglish);
    const recipeCandidate = parsed?.recipe;
    const schemaValid = validateExtractedRecipeSchema(recipeCandidate);

    return {
      comboId: 'gemini-direct',
      label: meta.label,
      providerSummary: meta.providerSummary,
      mode: 'live',
      latencyMs: Date.now() - startedAt,
      rawTranscript: tanglish,
      tamilTranscript: tamil,
      tanglishTranscript: tanglish,
      convertedTranscript: conversion.convertedTranscript,
      conversionMatches: conversion.matches,
      recipe: schemaValid ? (recipeCandidate as Recipe) : null,
      schemaValid,
    };
  } catch (err) {
    return buildDemoResult(
      'gemini-direct',
      input,
      startedAt,
      err instanceof Error ? err.message : 'Gemini request failed'
    );
  }
}

async function runGroqLexiconLlama(input: BenchmarkPipelineInput): Promise<VoicePipelineResult> {
  const startedAt = Date.now();
  const meta = PIPELINE_METADATA['groq-lexicon-llama'];

  if (!isGroqConfigured()) {
    return buildDemoResult('groq-lexicon-llama', input, startedAt);
  }

  try {
    let rawTranscript = input.transcriptHint?.trim() || '';

    if (input.audioBase64 && typeof FormData !== 'undefined' && typeof Blob !== 'undefined') {
      const buffer = Buffer.from(input.audioBase64, 'base64');
      const ext = getAudioExtensionFromMime(input.mimeType || 'audio/webm');
      const form = new FormData();
      form.append('file', new Blob([buffer], { type: input.mimeType || 'audio/webm' }), `clip.${ext}`);
      form.append('model', 'whisper-large-v3-turbo');

      const sttRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
        body: form,
      });

      if (!sttRes.ok) {
        return buildDemoResult(
          'groq-lexicon-llama',
          input,
          startedAt,
          `Groq STT HTTP ${sttRes.status}`
        );
      }

      const sttData = (await sttRes.json()) as { text?: string };
      rawTranscript = sttData.text?.trim() || '';
    }

    if (!rawTranscript) {
      return buildDemoResult('groq-lexicon-llama', input, startedAt);
    }

    const conversion = convertCulinaryTranscript(rawTranscript);

    const llmRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: RECIPE_EXTRACTION_SYSTEM_PROMPT },
          { role: 'user', content: conversion.convertedTranscript },
        ],
      }),
    });

    if (!llmRes.ok) {
      return buildDemoResult('groq-lexicon-llama', input, startedAt, `Groq HTTP ${llmRes.status}`);
    }

    const llmData = (await llmRes.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const parsed = safeParseJsonObject(llmData.choices?.[0]?.message?.content || '');
    const recipeCandidate = parsed?.recipe;
    const schemaValid = validateExtractedRecipeSchema(recipeCandidate);

    return {
      comboId: 'groq-lexicon-llama',
      label: meta.label,
      providerSummary: meta.providerSummary,
      mode: 'live',
      latencyMs: Date.now() - startedAt,
      rawTranscript,
      tamilTranscript: (parsed?.tamilTranscript as string) || '',
      tanglishTranscript: (parsed?.tanglishTranscript as string) || rawTranscript,
      convertedTranscript: conversion.convertedTranscript,
      conversionMatches: conversion.matches,
      recipe: schemaValid ? (recipeCandidate as Recipe) : null,
      schemaValid,
    };
  } catch (err) {
    return buildDemoResult(
      'groq-lexicon-llama',
      input,
      startedAt,
      err instanceof Error ? err.message : 'Groq request failed'
    );
  }
}

async function runSarvamLexiconGemini(
  input: BenchmarkPipelineInput
): Promise<VoicePipelineResult> {
  const startedAt = Date.now();
  const meta = PIPELINE_METADATA['sarvam-lexicon-gemini'];

  if (!isSarvamConfigured()) {
    return buildDemoResult('sarvam-lexicon-gemini', input, startedAt);
  }

  try {
    let rawTranscript = input.transcriptHint?.trim() || '';

    if (input.audioBase64 && typeof FormData !== 'undefined' && typeof Blob !== 'undefined') {
      const buffer = Buffer.from(input.audioBase64, 'base64');
      const ext = getAudioExtensionFromMime(input.mimeType || 'audio/webm');
      const form = new FormData();
      form.append('file', new Blob([buffer], { type: input.mimeType || 'audio/webm' }), `clip.${ext}`);
      form.append('model', 'saaras:v2');

      const sttRes = await fetch('https://api.sarvam.ai/speech-to-text', {
        method: 'POST',
        headers: { 'api-subscription-key': process.env.SARVAM_API_KEY || '' },
        body: form,
      });

      if (!sttRes.ok) {
        return buildDemoResult(
          'sarvam-lexicon-gemini',
          input,
          startedAt,
          `Sarvam STT HTTP ${sttRes.status}`
        );
      }

      const sttData = (await sttRes.json()) as { transcript?: string };
      rawTranscript = sttData.transcript?.trim() || '';
    }

    if (!rawTranscript) {
      return buildDemoResult('sarvam-lexicon-gemini', input, startedAt);
    }

    if (!isGeminiConfigured()) {
      return buildDemoResult(
        'sarvam-lexicon-gemini',
        { ...input, transcriptHint: rawTranscript },
        startedAt,
        'GEMINI_API_KEY not configured for Combo 3 structuring'
      );
    }

    const conversion = convertCulinaryTranscript(rawTranscript);
    const gemResult = await callGeminiGenerateContent([
      {
        text: `${RECIPE_EXTRACTION_SYSTEM_PROMPT}\n\nNormalized Tamil/Tanglish transcript:\n${conversion.convertedTranscript}`,
      },
    ]);

    if (!gemResult.ok) {
      return buildDemoResult('sarvam-lexicon-gemini', input, startedAt, gemResult.error);
    }

    const parsed = gemResult.parsed;
    const recipeCandidate = parsed?.recipe;
    const schemaValid = validateExtractedRecipeSchema(recipeCandidate);

    return {
      comboId: 'sarvam-lexicon-gemini',
      label: meta.label,
      providerSummary: meta.providerSummary,
      mode: 'live',
      latencyMs: Date.now() - startedAt,
      rawTranscript,
      tamilTranscript: (parsed?.tamilTranscript as string) || '',
      tanglishTranscript: (parsed?.tanglishTranscript as string) || rawTranscript,
      convertedTranscript: conversion.convertedTranscript,
      conversionMatches: conversion.matches,
      recipe: schemaValid ? (recipeCandidate as Recipe) : null,
      schemaValid,
    };
  } catch (err) {
    return buildDemoResult(
      'sarvam-lexicon-gemini',
      input,
      startedAt,
      err instanceof Error ? err.message : 'Sarvam request failed'
    );
  }
}

export const VOICE_PIPELINE_ADAPTERS: Record<
  VoicePipelineComboId,
  (input: BenchmarkPipelineInput) => Promise<VoicePipelineResult>
> = {
  'gemini-direct': runGeminiDirect,
  'groq-lexicon-llama': runGroqLexiconLlama,
  'sarvam-lexicon-gemini': runSarvamLexiconGemini,
};

export async function runVoiceBenchmarkPipelines(
  input: BenchmarkPipelineInput,
  combos: VoicePipelineComboId[] = ALL_COMBO_IDS
): Promise<VoicePipelineResult[]> {
  const hydratedInput = await hydrateAudioFromUrl(input);
  const uniqueCombos = Array.from(new Set(combos)).filter(
    (c): c is VoicePipelineComboId => c in VOICE_PIPELINE_ADAPTERS
  );
  const targets = uniqueCombos.length > 0 ? uniqueCombos : ALL_COMBO_IDS;

  const settled = await Promise.allSettled(
    targets.map((comboId) => VOICE_PIPELINE_ADAPTERS[comboId](hydratedInput))
  );

  return settled.map((item, idx) => {
    const comboId = targets[idx];
    if (item.status === 'fulfilled') return item.value;
    return buildDemoResult(
      comboId,
      hydratedInput,
      Date.now(),
      item.reason instanceof Error ? item.reason.message : 'Pipeline failed'
    );
  });
}
