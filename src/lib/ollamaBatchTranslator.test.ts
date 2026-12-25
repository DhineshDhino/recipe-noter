import { buildOllamaTranslationPrompt, translateRecipeWithOllama } from './ollamaBatchTranslator';
import { mockAdaiRecipe } from './mockRecipe';

describe('Story 57: ollamaBatchTranslator', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('builds structured culinary prompt preserving Tamil/Hindi instructions', () => {
    const prompt = buildOllamaTranslationPrompt(mockAdaiRecipe, 'ta');
    expect(prompt).toContain('Tamil (Unicode)');
    expect(prompt).toContain('Adai');
    expect(prompt).toContain('prepBlocks');
  });

  it('returns parsed Ollama output when local Ollama responds cleanly', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        response: JSON.stringify({
          name: 'அடை',
          prepBlocks: [{ name: 'ஊறவைத்தல்', steps: [{ text: 'கழுவவும்' }] }],
        }),
      }),
    }) as jest.Mock;

    const result = await translateRecipeWithOllama(mockAdaiRecipe, 'ta');
    expect(result.mode).toBe('ollama');
    expect(result.localeData.name).toBe('அடை');
  });

  it('falls back cleanly to deterministic glossary translation when Ollama is offline', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('ECONNREFUSED')) as jest.Mock;

    const result = await translateRecipeWithOllama(mockAdaiRecipe, 'hi');
    expect(result.mode).toBe('fallback');
    expect(result.localeData.name).toContain('हिंदी');
  });

  it('blocks non-loopback Ollama endpoints when ALLOW_REMOTE_OLLAMA is unset', async () => {
    const fetchSpy = jest.fn();
    global.fetch = fetchSpy as jest.Mock;

    const result = await translateRecipeWithOllama(mockAdaiRecipe, 'ta', {
      endpoint: 'http://169.254.169.254/latest/meta-data',
    });
    expect(result.mode).toBe('fallback');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
