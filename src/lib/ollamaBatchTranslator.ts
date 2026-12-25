import { Recipe, RecipeLocaleData } from './types';
import { generateAutoTranslatedLocale } from './translations';

export function buildOllamaTranslationPrompt(recipe: Recipe, targetLang: 'ta' | 'hi'): string {
  const languageLabel = targetLang === 'ta' ? 'Tamil (Unicode)' : 'Hindi (Devanagari)';
  return [
    `You are a South Indian culinary translator. Translate the following recipe JSON into natural ${languageLabel}.`,
    'Preserve cooking measurements, ratios, numbers, and timers accurately. Return ONLY valid JSON matching:',
    '{"name":string,"versionName":string,"requiredEquipment":string[],"pairings":string[],"prepBlocks":[{"name":string,"steps":[{"text":string}]}],"passiveBlocks":[{"name":string,"steps":[{"text":string}]}],"cookBlocks":[{"name":string,"steps":[{"text":string}]}]}',
    JSON.stringify({
      name: recipe.name,
      versionName: recipe.versionHistory?.[0]?.versionName || '',
      requiredEquipment: recipe.requiredEquipment,
      pairings: recipe.pairings,
      prepBlocks: recipe.prepBlocks.map((b) => ({ name: b.name, steps: b.steps.map((s) => ({ text: s.text })) })),
      passiveBlocks: recipe.passiveBlocks.map((b) => ({ name: b.name, steps: b.steps.map((s) => ({ text: s.text })) })),
      cookBlocks: recipe.cookBlocks.map((b) => ({ name: b.name, steps: b.steps.map((s) => ({ text: s.text })) })),
    }),
  ].join('\n\n');
}

export function isAllowedOllamaEndpoint(rawEndpoint: string): boolean {
  try {
    const parsed = new URL(rawEndpoint);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    if (process.env.ALLOW_REMOTE_OLLAMA === 'true') return true;
    const host = parsed.hostname.toLowerCase();
    return host === 'localhost' || host === '127.0.0.1' || host === '::1';
  } catch {
    return false;
  }
}

export async function translateRecipeWithOllama(
  recipe: Recipe,
  targetLang: 'ta' | 'hi',
  options: { endpoint?: string; model?: string } = {}
): Promise<{ localeData: RecipeLocaleData; mode: 'ollama' | 'fallback' }> {
  const endpoint =
    options.endpoint || process.env.OLLAMA_ENDPOINT || 'http://localhost:11434/api/generate';
  const model = options.model || process.env.OLLAMA_MODEL || 'llama3.2';

  if (!isAllowedOllamaEndpoint(endpoint)) {
    return {
      localeData: generateAutoTranslatedLocale(
        {
          name: recipe.name,
          versionName: recipe.versionHistory?.[0]?.versionName,
          requiredEquipment: recipe.requiredEquipment,
          pairings: recipe.pairings,
          masterIngredients: recipe.masterIngredients,
          prepBlocks: recipe.prepBlocks,
          passiveBlocks: recipe.passiveBlocks,
          cookBlocks: recipe.cookBlocks,
        },
        targetLang
      ),
      mode: 'fallback',
    };
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(15000)
        : undefined,
      body: JSON.stringify({
        model,
        prompt: buildOllamaTranslationPrompt(recipe, targetLang),
        stream: false,
        format: 'json',
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as { response?: string };
      if (data.response) {
        const parsed = JSON.parse(data.response) as RecipeLocaleData;
        if (parsed && typeof parsed.name === 'string' && parsed.name.trim()) {
          return { localeData: parsed, mode: 'ollama' };
        }
      }
    }
  } catch {
    // Graceful offline fallback when local Ollama daemon isn't running
  }

  return {
    localeData: generateAutoTranslatedLocale(
      {
        name: recipe.name,
        versionName: recipe.versionHistory?.[0]?.versionName,
        requiredEquipment: recipe.requiredEquipment,
        pairings: recipe.pairings,
        masterIngredients: recipe.masterIngredients,
        prepBlocks: recipe.prepBlocks,
        passiveBlocks: recipe.passiveBlocks,
        cookBlocks: recipe.cookBlocks,
      },
      targetLang
    ),
    mode: 'fallback',
  };
}
