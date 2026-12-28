import { expect, Page } from '@playwright/test';

export const trackErrors = (page: Page) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  return errors;
};

export const assertNoHorizontalOverflow = async (page: Page) => {
  const dims = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(dims.scrollWidth).toBeLessThanOrEqual(dims.innerWidth);
};

export const buildMockVoiceRecipeResponse = (overrides?: {
  name?: string;
  tamilScript?: string;
  tanglishScript?: string;
  stepText?: string;
}) => {
  const name = overrides?.name ?? 'E2E Voice Pongal';
  const tamilScript =
    overrides?.tamilScript ??
    'அரை கப் பாசிப்பருப்பு, ஒரு கப் பச்சரிசி, நெய், மிளகு, சீரகம் சேர்த்து குக்கரில் நாலு விசில் விடணும்.';
  const tanglishScript =
    overrides?.tanglishScript ??
    '1/2 cup paasi paruppu, 1 cup pacha arisi, ghee, milagu, jeeragam cooker la 4 whistle.';
  const stepText =
    overrides?.stepText ??
    'Dry roast moong dal and pressure cook with rice for 4 whistles.';

  return {
    ok: true,
    mode: 'live',
    provider: 'gemini',
    providerLabel: 'Gemini 2.5 Flash (E2E Mock)',
    confidenceScore: 94,
    ambiguityNote: 'Mocked deterministic extraction',
    tamilScript,
    tanglishScript,
    recipe: {
      id: 'e2e-voice-pongal',
      name,
      versionName: 'Voice AI Draft',
      author: 'Chef E2E',
      baseYield: 4,
      servingUnit: 'servings',
      mealSlots: ['breakfast'],
      dietaryCategories: ['vegetarian'],
      difficulty: 'Easy',
      equipment: ['Pressure Cooker'],
      pairings: ['Coconut Chutney'],
      masterIngredients: [
        { id: 'ing-rice', defaultName: 'Raw Rice', translations: { ta: 'பச்சரிசி' } },
        { id: 'ing-dal', defaultName: 'Moong Dal', translations: { ta: 'பாசிப்பருப்பு' } },
      ],
      ratioGroups: [
        {
          id: 'rg-pongal',
          name: 'Rice to Moong Dal',
          members: [
            { ingredientId: 'ing-rice', parts: 2 },
            { ingredientId: 'ing-dal', parts: 1 },
          ],
          tolerancePercent: 10,
        },
      ],
      prepBlocks: [
        {
          name: 'Soak & Roast',
          totalDurationInMinutes: 10,
          ingredients: [
            { ingredientId: 'ing-rice', quantity: 200, unit: 'g', criticality: 'critical' },
            { ingredientId: 'ing-dal', quantity: 100, unit: 'g', criticality: 'critical' },
          ],
          steps: [
            {
              text: stepText,
              duration: { value: 10, isYieldDependent: false },
              heat: { intensity: 'Medium' },
              isCritical: true,
              linkedIngredients: ['ing-rice', 'ing-dal'],
            },
          ],
        },
      ],
      passiveBlocks: [],
      cookBlocks: [
        {
          name: 'Tempering',
          totalDurationInMinutes: 5,
          ingredients: [],
          steps: [
            {
              text: 'Temper cumin, black pepper, and curry leaves in ghee and fold in.',
              duration: { value: 5, isYieldDependent: false },
              heat: { intensity: 'Low' },
              isCritical: false,
            },
          ],
        },
      ],
    },
  };
};

export const buildMockBenchmarkResponse = () => ({
  ok: true,
  results: [
    {
      comboId: 'gemini-direct',
      label: 'Gemini 2.5 Flash Direct',
      providerSummary: 'Gemini 2.5 Flash (Audio + Schema)',
      mode: 'live',
      latencyMs: 620,
      schemaValid: true,
      conversionMatches: [
        { raw: 'pacha arisi', normalized: 'raw rice', type: 'ingredient' },
        { raw: 'paasi paruppu', normalized: 'moong dal', type: 'ingredient' },
      ],
      rawTranscript: '2 cup pacha arisi, 1 cup paasi paruppu, ghee milagu jeeragam.',
      normalizedTranscript: '2 cup raw rice, 1 cup moong dal, ghee pepper cumin.',
      confidenceScore: 95,
      recipe: buildMockVoiceRecipeResponse({ name: 'Mock Gemini Adai' }).recipe,
    },
    {
      comboId: 'groq-lexicon-llama',
      label: 'Groq Whisper + Lexicon + Llama 3.3',
      providerSummary: 'Groq whisper-large-v3-turbo + Llama 3.3 70B',
      mode: 'live',
      latencyMs: 410,
      schemaValid: true,
      conversionMatches: [
        { raw: 'pacha arisi', normalized: 'raw rice', type: 'ingredient' },
      ],
      rawTranscript: '2 cup pacha arisi, 1 cup paasi paruppu, nei milagu.',
      normalizedTranscript: '2 cup raw rice, 1 cup moong dal, ghee pepper.',
      confidenceScore: 91,
      recipe: buildMockVoiceRecipeResponse({ name: 'Mock Groq Adai' }).recipe,
    },
    {
      comboId: 'sarvam-lexicon-gemini',
      label: 'Sarvam Saaras + Lexicon + Gemini',
      providerSummary: 'Sarvam AI Saaras STT + Gemini Flash',
      mode: 'live',
      latencyMs: 740,
      schemaValid: true,
      conversionMatches: [
        { raw: 'பச்சரிசி', normalized: 'raw rice', type: 'ingredient' },
      ],
      rawTranscript: 'ரெண்டு கப் பச்சரிசி ஒரு கப் பாசிப்பருப்பு நெய் மிளகு.',
      normalizedTranscript: '2 cup raw rice 1 cup moong dal ghee pepper.',
      confidenceScore: 89,
      recipe: buildMockVoiceRecipeResponse({ name: 'Mock Sarvam Adai' }).recipe,
    },
  ],
});
