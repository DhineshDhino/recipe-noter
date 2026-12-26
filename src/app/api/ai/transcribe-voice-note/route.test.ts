import { POST } from './route';
import { resetInMemoryRateLimits } from '@/lib/rateLimit';

jest.mock('@/lib/whisperClient', () => ({
  transcribeAudioWithLocalWhisper: jest.fn(),
}));
jest.mock('@/lib/recipeExtraction', () => ({
  extractRecipeWithLocalOllama: jest.fn(),
}));

import { transcribeAudioWithLocalWhisper } from '@/lib/whisperClient';
import { extractRecipeWithLocalOllama } from '@/lib/recipeExtraction';
import { mockFilterCoffeeRecipe } from '@/lib/mockRecipes';

describe('Stories 61 & 62: POST /api/ai/transcribe-voice-note', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetInMemoryRateLimits();
  });

  it('uses local Whisper + Ollama pipeline when preferLocal is true and loopback responds', async () => {
    (transcribeAudioWithLocalWhisper as jest.Mock).mockResolvedValue({
      ok: true,
      text: '1 tumbler milk filter coffee',
      latencyMs: 42,
    });
    (extractRecipeWithLocalOllama as jest.Mock).mockResolvedValue({
      ok: true,
      recipe: mockFilterCoffeeRecipe,
      tamilTranscript: '1 டம்ளர் பால் காபி',
      tanglishTranscript: '1 tumbler milk filter coffee',
      convertedTranscript: '1 tumbler (200 ml) milk filter coffee',
      latencyMs: 110,
    });

    const res = await POST({
      headers: { get: () => 'application/json' },
      json: async () => ({
        audioBase64: Buffer.from('fake-audio').toString('base64'),
        mimeType: 'audio/mpeg',
        fileName: 'coffee.mp3',
        preferLocal: true,
        speakerId: 'chef_local_1',
      }),
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.localAttempted).toBe(true);
    expect(body.provider).toMatch(/Local Whisper/i);
    expect(body.recipe.name).toBe('Madras Filter Coffee');
  });

  it('falls back seamlessly to cloud/demo pipeline when local Whisper fails', async () => {
    (transcribeAudioWithLocalWhisper as jest.Mock).mockResolvedValue({
      ok: false,
      error: 'ECONNREFUSED',
    });

    const res = await POST({
      headers: { get: () => 'application/json' },
      json: async () => ({
        audioBase64: Buffer.from('fake-audio').toString('base64'),
        mimeType: 'audio/mpeg',
        fileName: 'upma.mp3',
        preferLocal: true,
        speakerId: 'chef_local_2',
      }),
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.localAttempted).toBe(true);
    expect(body.recipe.name).toMatch(/Upma/i);
  });

  it('rejects oversized base64 audio payloads with HTTP 413', async () => {
    const oversized = 'A'.repeat(Math.ceil(21 * 1024 * 1024 * 1.34));
    const res = await POST({
      headers: { get: () => 'application/json' },
      json: async () => ({ audioBase64: oversized, speakerId: 'chef_big' }),
    });
    expect(res.status).toBe(413);
  });
});
