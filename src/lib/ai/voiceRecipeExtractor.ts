import {
  isGeminiConfigured,
  isGroqConfigured,
  isSarvamConfigured,
} from '../env';
import { CulinaryConversionMatch, Recipe, VoicePipelineComboId } from '../types';
import {
  ALL_COMBO_IDS,
  BenchmarkPipelineInput,
  hydrateAudioFromUrl,
  PIPELINE_METADATA,
  VOICE_PIPELINE_ADAPTERS,
} from './benchmarkPipelines';

export interface ExtractionCompleteness {
  score: number;
  filledFields: string[];
  emptyFields: string[];
}

export interface VoiceExtractionOutput {
  comboId: VoicePipelineComboId;
  provider: string;
  mode: 'live' | 'demo';
  usedFallback: boolean;
  confidence: number;
  latencyMs: number;
  tamilTranscript: string;
  tanglishTranscript: string;
  convertedTranscript: string;
  conversionMatches: CulinaryConversionMatch[];
  ambiguityNote: string;
  warning?: string;
  completeness: ExtractionCompleteness;
  recipe: Recipe;
}

export function computeExtractionCompleteness(recipe: Recipe): ExtractionCompleteness {
  const filledFields: string[] = [];
  const emptyFields: string[] = [];

  if (recipe.name && recipe.name !== 'Extracted Voice Recipe' && recipe.name !== 'Untitled Recipe') {
    filledFields.push('Recipe Name');
  } else {
    emptyFields.push('Recipe Name');
  }

  const ingredientCount = recipe.masterIngredients?.length || 0;
  if (ingredientCount > 0) {
    filledFields.push(`Ingredients (${ingredientCount})`);
  } else {
    emptyFields.push('Master Ingredients');
  }

  const scopedQtyCount = [...(recipe.prepBlocks || []), ...(recipe.passiveBlocks || []), ...(recipe.cookBlocks || [])]
    .reduce((acc, b) => acc + (b.ingredients?.length || 0), 0);
  if (scopedQtyCount > 0) {
    filledFields.push(`Quantities (${scopedQtyCount})`);
  } else {
    emptyFields.push('Quantities & Units');
  }

  const ratioCount = recipe.ratioGroups?.length || 0;
  if (ratioCount > 0) {
    filledFields.push(`Ratio Groups (${ratioCount})`);
  } else {
    emptyFields.push('Ratio Groups');
  }

  const prepSteps = (recipe.prepBlocks || []).reduce((acc, b) => acc + (b.steps?.length || 0), 0);
  if (prepSteps > 0) {
    filledFields.push(`Prep Steps (${prepSteps})`);
  } else {
    emptyFields.push('Prep Steps');
  }

  const cookSteps = (recipe.cookBlocks || []).reduce((acc, b) => acc + (b.steps?.length || 0), 0);
  if (cookSteps > 0) {
    filledFields.push(`Cook Steps (${cookSteps})`);
  } else {
    emptyFields.push('Cook Steps');
  }

  const timerCount = [...(recipe.prepBlocks || []), ...(recipe.passiveBlocks || []), ...(recipe.cookBlocks || [])]
    .flatMap((b) => b.steps || [])
    .filter((s) => Boolean(s.duration?.value)).length;
  if (timerCount > 0) {
    filledFields.push(`Step Timers (${timerCount})`);
  } else {
    emptyFields.push('Step Timers');
  }

  if ((recipe.requiredEquipment?.length || 0) > 0) {
    filledFields.push(`Equipment (${recipe.requiredEquipment.length})`);
  } else {
    emptyFields.push('Equipment');
  }

  const totalChecks = filledFields.length + emptyFields.length;
  const score = totalChecks > 0 ? Math.round((filledFields.length / totalChecks) * 100) : 0;
  return { score, filledFields, emptyFields };
}

export function sanitizeExtractedRecipe(
  candidate: Partial<Recipe> | null | undefined,
  fallbackName = 'Extracted Voice Recipe'
): Recipe {
  const safeName =
    typeof candidate?.name === 'string' && candidate.name.trim()
      ? candidate.name.trim()
      : fallbackName;
  const baseYield =
    typeof candidate?.baseYield === 'number' && Number.isFinite(candidate.baseYield) && candidate.baseYield > 0
      ? Math.round(candidate.baseYield)
      : 4;

  const ensureBlocks = (blocks: unknown, defaultName: string) => {
    if (!Array.isArray(blocks) || blocks.length === 0) return [];
    return blocks.map((b: any) => ({
      name: typeof b?.name === 'string' && b.name.trim() ? b.name.trim() : defaultName,
      totalDurationInMinutes:
        typeof b?.totalDurationInMinutes === 'number' && b.totalDurationInMinutes >= 0
          ? b.totalDurationInMinutes
          : 5,
      ingredients: Array.isArray(b?.ingredients) ? b.ingredients : [],
      steps: Array.isArray(b?.steps)
        ? b.steps.map((s: any) => ({
            text: typeof s?.text === 'string' ? s.text : '',
            ...(s?.duration ? { duration: s.duration } : {}),
            ...(s?.heat ? { heat: s.heat } : {}),
            isCritical: Boolean(s?.isCritical),
            ...(Array.isArray(s?.images) ? { images: s.images } : {}),
          }))
        : [],
    }));
  };

  const ratioGroups = Array.isArray(candidate?.ratioGroups)
    ? candidate.ratioGroups
        .filter((rg: any) => rg && typeof rg.name === 'string' && Array.isArray(rg.members || rg.ingredients))
        .map((rg: any, idx: number) => {
          const rawMembers = Array.isArray(rg.members) ? rg.members : rg.ingredients;
          return {
            id: typeof rg.id === 'string' && rg.id.trim() ? rg.id.trim() : `ratio_${idx + 1}`,
            name: rg.name.trim(),
            isStrict: Boolean(rg.isStrict),
            members: rawMembers
              .filter((m: any) => m && typeof m.ingredientId === 'string')
              .map((m: any) => ({
                ingredientId: m.ingredientId,
                parts:
                  Number(m.parts) > 0
                    ? Number(m.parts)
                    : Number(m.targetRatio) > 0
                    ? Number(m.targetRatio)
                    : 1,
              })),
          };
        })
        .filter((rg) => rg.members.length > 0)
    : [];

  return {
    id:
      typeof candidate?.id === 'string' && candidate.id.trim()
        ? candidate.id.trim()
        : `recipe_voice_${Date.now().toString(36)}`,
    name: safeName,
    baseYield,
    versionHistory:
      Array.isArray(candidate?.versionHistory) && candidate.versionHistory.length > 0
        ? candidate.versionHistory
        : [
            {
              versionName: 'Voice AI Draft',
              author: 'Voice AI',
              timestamp: new Date().toISOString(),
            },
          ],
    masterIngredients: Array.isArray(candidate?.masterIngredients)
      ? candidate.masterIngredients
      : [],
    requiredEquipment: Array.isArray(candidate?.requiredEquipment)
      ? candidate.requiredEquipment
      : [],
    ratioGroups,
    prepBlocks: ensureBlocks(candidate?.prepBlocks, 'Preparation'),
    passiveBlocks: ensureBlocks(candidate?.passiveBlocks, 'Rest / Passive'),
    cookBlocks: ensureBlocks(candidate?.cookBlocks, 'Cooking'),
    pairings: Array.isArray(candidate?.pairings) ? candidate.pairings : [],
    isCustom: true,
  };
}

const isComboConfigured = (comboId: VoicePipelineComboId): boolean => {
  if (comboId === 'gemini-direct') return isGeminiConfigured();
  if (comboId === 'groq-lexicon-llama') return isGroqConfigured();
  return isSarvamConfigured() && isGeminiConfigured();
};

/**
 * Runs the promoted `/voice-lab` pipeline on spoken audio / uploaded MP3 notes,
 * automatically falling back across configured live providers (`gemini-direct` ->
 * `groq-lexicon-llama` -> `sarvam-lexicon-gemini`) when a provider fails (e.g. 429/404)
 * or is missing a key while another live provider is configured.
 */
export async function extractRecipeFromVoice(
  input: BenchmarkPipelineInput & { preferredCombo?: VoicePipelineComboId }
): Promise<VoiceExtractionOutput> {
  const preferredCombo: VoicePipelineComboId =
    input.preferredCombo && ALL_COMBO_IDS.includes(input.preferredCombo)
      ? input.preferredCombo
      : 'gemini-direct';

  const fallbackOrder: VoicePipelineComboId[] = [
    preferredCombo,
    ...ALL_COMBO_IDS.filter((c) => c !== preferredCombo),
  ];

  const hydratedInput = await hydrateAudioFromUrl(input);

  const primaryAdapter = VOICE_PIPELINE_ADAPTERS[preferredCombo];
  let bestResult = await primaryAdapter(hydratedInput);
  let usedFallback = false;
  let lastWarning =
    bestResult.error ||
    (input.audioUrl && !hydratedInput.audioBase64
      ? 'Could not download uploaded audio clip from cloud URL for transcription.'
      : undefined);

  if (bestResult.mode !== 'live') {
    for (const candidateCombo of fallbackOrder.slice(1)) {
      if (!isComboConfigured(candidateCombo)) continue;
      const attempt = await VOICE_PIPELINE_ADAPTERS[candidateCombo](hydratedInput);
      if (attempt.mode === 'live') {
        bestResult = attempt;
        usedFallback = true;
        break;
      }
      if (attempt.error) {
        lastWarning = attempt.error;
      }
    }
  }

  const sanitizedName = input.fileName
    ? input.fileName
        .replace(/\.[^/.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase())
    : undefined;
  const recipe = sanitizeExtractedRecipe(bestResult.recipe, sanitizedName);

  const matchSummary =
    bestResult.conversionMatches.length > 0
      ? bestResult.conversionMatches
          .slice(0, 3)
          .map((m) => `${m.raw} -> ${m.metricNote || m.canonical}`)
          .join(', ')
      : '';

  const ambiguityNote = matchSummary
    ? `Culinary converter resolved: ${matchSummary}`
    : bestResult.mode === 'live'
    ? 'Live extraction complete — double-check salt, spice, and timing before publishing.'
    : 'Offline Demo Mode: No live AI API keys (GEMINI_API_KEY / GROQ_API_KEY / SARVAM_API_KEY) returned a live transcript.';

  const provider =
    bestResult.mode === 'demo'
      ? `Demo Mode (${PIPELINE_METADATA[bestResult.comboId].shortTag})`
      : usedFallback && bestResult.comboId === 'groq-lexicon-llama'
      ? 'Groq Whisper + GPT-OSS Fallback'
      : usedFallback
      ? `${PIPELINE_METADATA[bestResult.comboId].label} (Fallback)`
      : PIPELINE_METADATA[bestResult.comboId].label;

  const confidence =
    bestResult.mode === 'live'
      ? bestResult.schemaValid
        ? Math.min(98, 92 + Math.min(6, bestResult.conversionMatches.length))
        : 76
      : 40;

  const warning =
    bestResult.mode === 'demo'
      ? lastWarning ||
        'Running in offline demo mode because no cloud AI transcription keys are configured on this server.'
      : undefined;

  return {
    comboId: bestResult.comboId,
    provider,
    mode: bestResult.mode,
    usedFallback,
    confidence,
    latencyMs: bestResult.latencyMs,
    tamilTranscript: bestResult.tamilTranscript,
    tanglishTranscript: bestResult.tanglishTranscript,
    convertedTranscript: bestResult.convertedTranscript,
    conversionMatches: bestResult.conversionMatches,
    ambiguityNote,
    ...(warning ? { warning } : {}),
    completeness: computeExtractionCompleteness(recipe),
    recipe,
  };
}
