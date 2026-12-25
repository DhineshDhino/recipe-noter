import { extractRecipeFromVoice, sanitizeExtractedRecipe } from './voiceRecipeExtractor';
import { VOICE_PIPELINE_ADAPTERS } from './benchmarkPipelines';
import { mockFilterCoffeeRecipe } from '../mockRecipes';

describe('Story 84: voiceRecipeExtractor', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.GEMINI_API_KEY;
    delete process.env.GROQ_API_KEY;
    delete process.env.SARVAM_API_KEY;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('sanitizes partial recipe objects into valid modular Recipe schema', () => {
    const clean = sanitizeExtractedRecipe({ name: 'Garlic Rasam' });
    expect(clean.name).toBe('Garlic Rasam');
    expect(clean.baseYield).toBe(4);
    expect(Array.isArray(clean.prepBlocks)).toBe(true);
    expect(Array.isArray(clean.cookBlocks)).toBe(true);
    expect(clean.isCustom).toBe(true);
  });

  it('falls back from failed/missing primary provider to configured Groq pipeline', async () => {
    process.env.GEMINI_API_KEY = 'gem-key';
    process.env.GROQ_API_KEY = 'groq-key';

    const gemSpy = jest.spyOn(VOICE_PIPELINE_ADAPTERS, 'gemini-direct').mockResolvedValue({
      comboId: 'gemini-direct',
      label: 'Combo 1: Gemini 3.5 Flash Direct',
      providerSummary: 'Gemini',
      mode: 'demo',
      latencyMs: 50,
      rawTranscript: '',
      tamilTranscript: '',
      tanglishTranscript: '',
      convertedTranscript: '',
      conversionMatches: [],
      recipe: null,
      schemaValid: false,
      error: 'Gemini HTTP 429',
    });

    const groqSpy = jest.spyOn(VOICE_PIPELINE_ADAPTERS, 'groq-lexicon-llama').mockResolvedValue({
      comboId: 'groq-lexicon-llama',
      label: 'Combo 2: Groq Whisper + Converter + GPT-OSS 120B',
      providerSummary: 'Groq',
      mode: 'live',
      latencyMs: 120,
      rawTranscript: '1 tumbler milk filter coffee',
      tamilTranscript: '1 டம்ளர் பால் பில்டர் காபி',
      tanglishTranscript: '1 tumbler milk filter coffee',
      convertedTranscript: '1 tumbler (200 ml) milk filter coffee',
      conversionMatches: [
        {
          raw: '1 tumbler',
          canonical: '200 ml',
          category: 'measure',
          metricNote: '200 ml',
        },
      ],
      recipe: mockFilterCoffeeRecipe,
      schemaValid: true,
    });

    const result = await extractRecipeFromVoice({
      fileName: 'filter_coffee.mp3',
      mimeType: 'audio/mpeg',
      audioBase64: Buffer.from('mp3').toString('base64'),
      preferredCombo: 'gemini-direct',
    });

    expect(gemSpy).toHaveBeenCalled();
    expect(groqSpy).toHaveBeenCalled();
    expect(result.mode).toBe('live');
    expect(result.usedFallback).toBe(true);
    expect(result.provider).toBe('Groq Whisper + GPT-OSS Fallback');
    expect(result.recipe.name).toBe('Madras Filter Coffee');
  });

  it('produces filename-derived non-Adai draft and explicit warning in demo mode', async () => {
    const result = await extractRecipeFromVoice({
      fileName: 'pepper_garlic_rasam.mp3',
      mimeType: 'audio/mpeg',
      promptId: 'freeform',
    });

    expect(result.mode).toBe('demo');
    expect(result.recipe.name).toBe('Pepper Garlic Rasam');
    expect(result.warning).toBeDefined();
    expect(result.recipe.name.toLowerCase()).not.toContain('adai');
  });

  it('hydrates Cloudinary audioUrl into audioBase64 before running pipeline adapters', async () => {
    const origFetch = global.fetch;
    process.env.GEMINI_API_KEY = 'gem_key';
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      headers: { get: () => 'audio/mpeg' },
      arrayBuffer: async () => new Uint8Array([1, 2, 3, 4]).buffer,
    }) as unknown as typeof fetch;

    const gemSpy = jest
      .spyOn(VOICE_PIPELINE_ADAPTERS, 'gemini-direct')
      .mockImplementation(async (inp) => ({
        comboId: 'gemini-direct',
        label: 'Combo 1',
        providerSummary: 'Gemini',
        mode: 'live',
        latencyMs: 50,
        rawTranscript: 'aval upma',
        tamilTranscript: 'அவல் உப்புமா',
        tanglishTranscript: 'aval upma',
        convertedTranscript: 'aval upma',
        conversionMatches: [],
        recipe: mockFilterCoffeeRecipe,
        schemaValid: true,
        error: inp.audioBase64 ? undefined : 'missing base64',
      }));

    try {
      const result = await extractRecipeFromVoice({
        fileName: 'aval.mp3',
        mimeType: 'audio/mpeg',
        audioUrl: 'https://res.cloudinary.com/demo/video/upload/v1/aval.mp3',
        preferredCombo: 'gemini-direct',
      });

      expect(gemSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          audioBase64: Buffer.from([1, 2, 3, 4]).toString('base64'),
        })
      );
      expect(result.mode).toBe('live');
      expect(result.completeness.score).toBeGreaterThan(0);
      expect(Array.isArray(result.completeness.emptyFields)).toBe(true);
    } finally {
      global.fetch = origFetch;
    }
  });
});
