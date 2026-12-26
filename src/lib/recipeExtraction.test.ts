import { extractRecipeWithLocalOllama } from './recipeExtraction';

describe('Story 60: recipeExtraction (local Ollama)', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    delete process.env.ALLOW_REMOTE_OLLAMA;
  });

  it('blocks non-loopback endpoints', async () => {
    const res = await extractRecipeWithLocalOllama({
      transcript: '1 tumbler milk filter coffee',
      endpoint: 'https://remote.example.com/api/generate',
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toMatch(/loopback/i);
    }
  });

  it('parses and sanitizes recipe JSON with ratioGroups from local Ollama', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        response: JSON.stringify({
          tamilTranscript: '2 கப் அரிசி, 1 கப் பருப்பு',
          tanglishTranscript: '2 cup arisi, 1 cup paruppu',
          recipe: {
            name: 'Adai Batter',
            baseYield: 4,
            masterIngredients: [
              { id: 'ing_raw_rice', defaultName: 'Raw Rice', translations: [] },
              { id: 'ing_toor_dal', defaultName: 'Toor Dal', translations: [] },
            ],
            ratioGroups: [
              {
                name: 'Rice to Dal',
                isStrict: true,
                members: [
                  { ingredientId: 'ing_raw_rice', parts: 2 },
                  { ingredientId: 'ing_toor_dal', parts: 1 },
                ],
              },
            ],
            prepBlocks: [],
            passiveBlocks: [],
            cookBlocks: [],
          },
        }),
      }),
    }) as unknown as typeof fetch;

    const res = await extractRecipeWithLocalOllama({
      transcript: '2 cup pacha arisi, 1 cup thoora parupu',
      endpoint: 'http://127.0.0.1:11434/api/generate',
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.recipe.name).toBe('Adai Batter');
      expect(res.recipe.ratioGroups).toHaveLength(1);
      expect(res.recipe.ratioGroups[0].members[0]).toEqual({
        ingredientId: 'ing_raw_rice',
        parts: 2,
      });
      expect(res.tamilTranscript).toContain('அரிசி');
    }
  });

  it('handles malformed JSON responses gracefully', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ response: 'not valid json {{{' }),
    }) as unknown as typeof fetch;

    const res = await extractRecipeWithLocalOllama({
      transcript: 'test recipe',
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toMatch(/invalid json/i);
    }
  });
});
