import {
  ALL_COMBO_IDS,
  runVoiceBenchmarkPipelines,
  validateExtractedRecipeSchema,
} from './benchmarkPipelines';
import { mockAdaiRecipe } from '../mockRecipe';

describe('Story 87: benchmarkPipelines', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.GEMINI_API_KEY;
    delete process.env.GROQ_API_KEY;
    delete process.env.SARVAM_API_KEY;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('validates Recipe schema objects cleanly', () => {
    expect(validateExtractedRecipeSchema(mockAdaiRecipe)).toBe(true);
    expect(validateExtractedRecipeSchema({ name: 'Incomplete' })).toBe(false);
    expect(validateExtractedRecipeSchema(null)).toBe(false);
  });

  it('runs all 3 combinations in parallel with graceful demo fallback when keys are unset', async () => {
    const results = await runVoiceBenchmarkPipelines(
      {
        promptId: 'prompt_adai',
        transcriptHint: '2 aazhakku pacha arisi, 100g thoora parupu, 1 sittigai perungayam',
      },
      ALL_COMBO_IDS
    );

    expect(results).toHaveLength(3);
    expect(results.map((r) => r.comboId)).toEqual([
      'gemini-direct',
      'groq-lexicon-llama',
      'sarvam-lexicon-gemini',
    ]);

    for (const r of results) {
      expect(r.mode).toBe('demo');
      expect(r.schemaValid).toBe(true);
      expect(r.recipe).not.toBeNull();
      expect(r.convertedTranscript).toContain('336 ml');
      expect(r.convertedTranscript).toContain('Raw Rice');
      expect(r.latencyMs).toBeGreaterThanOrEqual(1);
    }
  });

  it('filters to a single requested combo when specified', async () => {
    const results = await runVoiceBenchmarkPipelines(
      { promptId: 'prompt_rasam' },
      ['groq-lexicon-llama']
    );
    expect(results).toHaveLength(1);
    expect(results[0].comboId).toBe('groq-lexicon-llama');
  });
});
