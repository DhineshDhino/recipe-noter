import {
  getAudioExtensionFromMime,
  MAX_AUDIO_BYTES,
  normalizeAudioMimeType,
} from '../apiHelpers';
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
    recipeId: 'recipe_coffee_003',
  },
  {
    id: 'prompt_upma',
    title: 'Ghee Rava Upma',
    durationHint: '~15s',
    tamilPrompt:
      'உப்புமா செய்ய 1 உழக்கு ரவை, நெய், கடுகு, கடலைப் பருப்பு, பச்சை மிளகாய், இஞ்சி, கருவேப்பிலை தாளிச்சு வறுத்து செய்யணும்.',
    tanglishPrompt:
      '1 ulakku rava, nei, kadugu, kadalai parupu, pacha milagai, inji, karuveppilai thalichu 2 tumbler water la cook pannanum.',
    recipeId: 'recipe_upma_003',
  },
];

export const PIPELINE_METADATA: Record<
  VoicePipelineComboId,
  { label: string; providerSummary: string; shortTag: string }
> = {
  'gemini-direct': {
    label: 'Combo 1: Gemini 3.5 Flash Direct',
    providerSummary: 'Gemini Interactions Multimodal Audio -> Tamil/Tanglish + Recipe JSON',
    shortTag: 'Multimodal Direct',
  },
  'groq-lexicon-llama': {
    label: 'Combo 2: Groq Whisper + Converter + GPT-OSS 120B',
    providerSummary: 'Whisper Large V3 Turbo -> Culinary Word Converter -> GPT-OSS 120B',
    shortTag: 'Whisper + Lexicon + GPT-OSS',
  },
  'sarvam-lexicon-gemini': {
    label: 'Combo 3: Sarvam Saaras + Converter + Gemini',
    providerSummary: 'Sarvam AI Saaras (Indic STT) -> Culinary Word Converter -> Gemini Interactions',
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
  fileName?: string;
  audioUrl?: string;
}

const cleanRecipeTitleFromFileName = (fileName: string): string => {
  const base = fileName.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!base) return 'Uploaded Voice Recipe';
  return base.replace(/\b\w/g, (ch) => ch.toUpperCase()).slice(0, 60);
};

const getFallbackRecipeForInput = (input: BenchmarkPipelineInput): Recipe => {
  const haystack = `${input.fileName || ''} ${input.transcriptHint || ''}`.toLowerCase();

  if (input.fileName || input.promptId === 'freeform') {
    if (haystack.includes('coffee') || haystack.includes('காபி')) {
      return recipeLibrary.find((r) => r.id === 'recipe_coffee_003') || mockAdaiRecipe;
    }
    if (haystack.includes('upma') || haystack.includes('rava') || haystack.includes('உப்புமா')) {
      return recipeLibrary.find((r) => r.id === 'recipe_upma_003') || mockAdaiRecipe;
    }
    if (haystack.includes('paneer') || haystack.includes('masala') || haystack.includes('பனீர்')) {
      return recipeLibrary.find((r) => r.id === 'recipe_pbm_002') || mockAdaiRecipe;
    }
    if (haystack.includes('adai') || haystack.includes('அடை')) {
      return mockAdaiRecipe;
    }

    const title = input.fileName
      ? cleanRecipeTitleFromFileName(input.fileName)
      : 'Voice Note Recipe Draft';
    const noteText =
      input.transcriptHint?.trim() ||
      `Demo draft created from "${input.fileName || 'uploaded audio'}". Configure GEMINI_API_KEY, GROQ_API_KEY, or SARVAM_API_KEY on the server for live speech transcription.`;
    return {
      id: `recipe_voice_${Date.now().toString(36)}`,
      name: title,
      baseYield: 4,
      versionHistory: [
        {
          versionName: 'Voice Note Demo Draft',
          author: 'Voice AI (Demo)',
          timestamp: new Date().toISOString(),
        },
      ],
      masterIngredients: [],
      requiredEquipment: ['Mixing bowl', 'Stove & heavy-bottom pan'],
      ratioGroups: [],
      prepBlocks: [
        {
          name: 'Voice Note Preparation',
          totalDurationInMinutes: 10,
          ingredients: [],
          steps: [{ text: noteText, isCritical: false }],
        },
      ],
      passiveBlocks: [],
      cookBlocks: [
        {
          name: 'Cooking Steps (Review Required)',
          totalDurationInMinutes: 15,
          ingredients: [],
          steps: [
            {
              text: 'Review and finalize ingredients and steps after connecting a live STT provider key.',
              isCritical: false,
            },
          ],
        },
      ],
      pairings: [],
      isCustom: true,
    };
  }

  const prompt = VOICE_LAB_PROMPTS.find((p) => p.id === input.promptId);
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
    const start = rawText.indexOf('{');
    const end = rawText.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(rawText.slice(start, end + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
};

const isAllowedAudioUrl = (rawUrl: string): boolean => {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return host.endsWith('.blob.vercel-storage.com') || host === 'res.cloudinary.com';
  } catch {
    return false;
  }
};

export async function hydrateAudioFromUrl(
  input: BenchmarkPipelineInput
): Promise<BenchmarkPipelineInput> {
  if (input.audioBase64 || !input.audioUrl || !isAllowedAudioUrl(input.audioUrl)) {
    return input;
  }

  try {
    const res = await fetch(input.audioUrl, {
      signal:
        typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
          ? AbortSignal.timeout(15000)
          : undefined,
    });
    if (!res.ok) return input;
    const declaredSize = Number(res.headers.get('content-length') || 0);
    if (declaredSize > MAX_AUDIO_BYTES) return input;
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
  const isCustomUpload = Boolean(input.fileName || input.promptId === 'freeform');
  const prompt =
    VOICE_LAB_PROMPTS.find((p) => p.id === input.promptId) || VOICE_LAB_PROMPTS[0];
  const baseText =
    input.transcriptHint?.trim() ||
    (isCustomUpload
      ? `Uploaded audio clip: ${input.fileName || 'voice_note.mp3'} (${
          extraError || 'Offline demo mode — configure an AI provider key to transcribe real speech.'
        })`
      : prompt.tanglishPrompt);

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
  const baseRecipe = getFallbackRecipeForInput(input);
  let recipe: Recipe = baseRecipe;
  if (input.transcriptHint?.trim() && conversion.matches.length > 0) {
    const existingIds = new Set((baseRecipe.masterIngredients || []).map((m) => m.id));
    const extraIngredients = conversion.matches
      .filter((m) => m.category === 'ingredient' && m.ingredientId && !existingIds.has(m.ingredientId))
      .map((m) => ({
        id: m.ingredientId as string,
        defaultName: m.canonical,
        translations: [{ language: 'Tamil', name: m.raw }],
      }));
    if (extraIngredients.length > 0) {
      recipe = {
        ...baseRecipe,
        masterIngredients: [...(baseRecipe.masterIngredients || []), ...extraIngredients],
      };
    }
  }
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
    tamilTranscript: isCustomUpload
      ? `[Demo Mode] "${input.fileName || 'audio'}" பதிவேற்றப்பட்டது. நேரடி தமிழ் மொழிபெயர்ப்புக்கு GEMINI_API_KEY அல்லது GROQ_API_KEY அமைக்கவும்.`
      : prompt.tamilPrompt,
    tanglishTranscript: rawTranscript,
    convertedTranscript: conversion.convertedTranscript,
    conversionMatches: conversion.matches,
    recipe,
    schemaValid: validateExtractedRecipeSchema(recipe),
    ...(extraError ? { error: extraError } : {}),
  };
};

const RECIPE_EXTRACTION_SYSTEM_PROMPT = `You are a South Indian culinary AI for What 2 Cook.
IMPORTANT RULES:
1. BASE LANGUAGE IS ENGLISH: Write "name", "versionHistory[].versionName", "masterIngredients[].defaultName", "requiredEquipment", "pairings", block "name", and all "steps[].text" in clear, natural English — even when the speaker uses Tamil or Tanglish.
2. Put spoken Tamil/Tanglish equivalents in "tamilTranscript" (Tamil Unicode), "tanglishTranscript" (Romanized Tamil), and "masterIngredients[].translations" ([{"language":"Tamil","name":"..."}]).
3. EXTRACT RATIOS: Whenever ingredients have proportions (e.g., "equal measure", "2:1 rice to dal", "1 cup rava to 2 cups water"), populate "ratioGroups" with {"id":"ratio_1","name":string,"isStrict":boolean,"members":[{"ingredientId":string,"parts":number}]} and matching ingredient quantities in the block.
4. Populate "masterIngredients" and each block's "ingredients" array (using matching "ingredientId" like "ing_raw_rice"), plus step "duration":{"value":number,"isYieldDependent":boolean} when timings are mentioned.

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
    "ratioGroups": [{"id": string, "name": string, "isStrict": boolean, "members": [{"ingredientId": string, "parts": number}]}],
    "prepBlocks": [{"name": string, "totalDurationInMinutes": number, "ingredients": [{"ingredientId": string, "quantity": number, "unit": string, "isOptional": boolean, "isCritical": boolean, "tags": []}], "steps": [{"text": string, "duration"?: {"value": number, "isYieldDependent": boolean}, "isCritical": boolean}]}],
    "passiveBlocks": [{"name": string, "totalDurationInMinutes": number, "ingredients": [], "steps": [{"text": string, "duration"?: {"value": number, "isYieldDependent": boolean}, "isCritical": boolean}]}],
    "cookBlocks": [{"name": string, "totalDurationInMinutes": number, "ingredients": [{"ingredientId": string, "quantity": number, "unit": string, "isOptional": boolean, "isCritical": boolean, "tags": []}], "steps": [{"text": string, "duration"?: {"value": number, "isYieldDependent": boolean}, "isCritical": boolean}]}],
    "pairings": string[]
  }`;

function extractGeminiResponseText(data: Record<string, unknown>): string {
  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    return data.output_text;
  }
  if (Array.isArray(data.steps)) {
    const chunks: string[] = [];
    for (const step of data.steps) {
      if (step && typeof step === 'object' && (step as { type?: string }).type === 'model_output') {
        const content = (step as { content?: Array<{ type?: string; text?: string }> }).content;
        if (Array.isArray(content)) {
          for (const item of content) {
            if (item?.type === 'text' && typeof item.text === 'string') {
              chunks.push(item.text);
            }
          }
        }
      }
    }
    if (chunks.length > 0) return chunks.join('');
  }
  const candidates = data.candidates as Array<{ content?: { parts?: Array<{ text?: string }> } }> | undefined;
  return candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function callGeminiInteraction(
  inputItems: Record<string, unknown>[]
): Promise<{ ok: true; parsed: Record<string, unknown> | null } | { ok: false; error: string }> {
  const modelsToTry = Array.from(
    new Set([process.env.GEMINI_MODEL || 'gemini-helium', 'gemini-3.5-flash-lite'])
  );

  let lastError = 'Gemini request failed';
  for (const model of modelsToTry) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': process.env.GEMINI_API_KEY || '',
        'Api-Revision': '2026-05-20',
      },
      body: JSON.stringify({
        model,
        store: false,
        input: inputItems,
      }),
    });

    if (!res.ok) {
      lastError = `Gemini HTTP ${res.status} (${model})`;
      if (res.status === 404 || res.status === 503) {
        continue;
      }
      return { ok: false, error: lastError };
    }

    const data = (await res.json()) as Record<string, unknown>;
    const text = extractGeminiResponseText(data);
    return { ok: true, parsed: safeParseJsonObject(text) };
  }

  return { ok: false, error: lastError };
}

async function runGeminiDirect(input: BenchmarkPipelineInput): Promise<VoicePipelineResult> {
  const startedAt = Date.now();
  const meta = PIPELINE_METADATA['gemini-direct'];

  if (!isGeminiConfigured()) {
    return buildDemoResult(
      'gemini-direct',
      input,
      startedAt,
      'GEMINI_API_KEY is not configured on this server.'
    );
  }
  if (!input.audioBase64 && !input.transcriptHint) {
    return buildDemoResult(
      'gemini-direct',
      input,
      startedAt,
      'No audio data or transcript hint available for Gemini.'
    );
  }

  try {
    const normalized = normalizeAudioMimeType(input.mimeType, input.fileName);
    const inputItems: Record<string, unknown>[] = [
      {
        type: 'text',
        text: `${RECIPE_EXTRACTION_SYSTEM_PROMPT}\n\nUser kitchen voice context: ${
          input.transcriptHint ||
          `Transcribe the attached Tamil/Tanglish cooking audio file (${input.fileName || 'clip.' + normalized.ext}).`
        }`,
      },
    ];

    if (input.audioBase64) {
      inputItems.push({
        type: 'audio',
        data: input.audioBase64,
        mime_type: normalized.geminiMime,
      });
    }

    const gemResult = await callGeminiInteraction(inputItems);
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
    return buildDemoResult(
      'groq-lexicon-llama',
      input,
      startedAt,
      'GROQ_API_KEY is not configured on this server.'
    );
  }

  try {
    let rawTranscript = input.transcriptHint?.trim() || '';
    const normalized = normalizeAudioMimeType(input.mimeType, input.fileName);

    if (input.audioBase64 && typeof FormData !== 'undefined' && typeof Blob !== 'undefined') {
      const buffer = Buffer.from(input.audioBase64, 'base64');
      const ext = normalized.ext || getAudioExtensionFromMime(normalized.canonicalMime);
      const form = new FormData();
      form.append(
        'file',
        new Blob([buffer], { type: normalized.canonicalMime }),
        `clip.${ext}`
      );
      form.append('model', 'whisper-large-v3-turbo');
      form.append(
        'prompt',
        'South Indian Tamil and Tanglish cooking recipe: Venkatesh Bhat, Idhayam Thotta Samayal, Aval, Poha, Kadugu, Karuveppilai, Perungayam, Toor Dal, Idli, Dosai, Chutney.'
      );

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
    const groqModels = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile'];
    let llmRes: Response | null = null;
    for (const model of groqModels) {
      const attempt = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: RECIPE_EXTRACTION_SYSTEM_PROMPT },
            { role: 'user', content: conversion.convertedTranscript },
          ],
        }),
      });
      llmRes = attempt;
      if (attempt.ok) break;
    }

    if (!llmRes || !llmRes.ok) {
      return buildDemoResult(
        'groq-lexicon-llama',
        input,
        startedAt,
        `Groq HTTP ${llmRes?.status || 'error'}`
      );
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
    return buildDemoResult(
      'sarvam-lexicon-gemini',
      input,
      startedAt,
      'SARVAM_API_KEY is not configured on this server (Combo 3 demo fallback).'
    );
  }

  try {
    let rawTranscript = input.transcriptHint?.trim() || '';
    const normalized = normalizeAudioMimeType(input.mimeType, input.fileName);

    if (input.audioBase64 && typeof FormData !== 'undefined' && typeof Blob !== 'undefined') {
      const buffer = Buffer.from(input.audioBase64, 'base64');
      const ext = normalized.ext || getAudioExtensionFromMime(normalized.canonicalMime);
      const form = new FormData();
      form.append(
        'file',
        new Blob([buffer], { type: normalized.canonicalMime }),
        `clip.${ext}`
      );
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
    const gemResult = await callGeminiInteraction([
      {
        type: 'text',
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
