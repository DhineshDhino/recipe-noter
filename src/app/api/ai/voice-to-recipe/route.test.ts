import { POST, resetVoiceToRecipeCooldown } from './route';

describe('Story 84: POST /api/ai/voice-to-recipe', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    resetVoiceToRecipeCooldown();
    process.env = { ...originalEnv };
    delete process.env.GEMINI_API_KEY;
    delete process.env.GROQ_API_KEY;
    delete process.env.SARVAM_API_KEY;
    delete process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('extracts a distinct dynamic draft for uploaded MP3 files without defaulting to Adai', async () => {
    const res = await POST({
      json: async () => ({
        audioBase64: Buffer.from('fake-mp3-data').toString('base64'),
        mimeType: 'audio/mpeg',
        fileName: 'tomato_rasam.mp3',
        promptId: 'freeform',
        preferredCombo: 'gemini-direct',
      }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.recipe.name).toBe('Tomato Rasam');
    expect(data.mode).toBe('demo');
    expect(data.warning).toBeDefined();
  });

  it('rejects audio clips larger than 20 MB with HTTP 413', async () => {
    const huge = Buffer.alloc(20 * 1024 * 1024 + 32, 1).toString('base64');
    const res = await POST({
      json: async () => ({
        audioBase64: huge,
        mimeType: 'audio/mpeg',
        fileName: 'long.mp3',
      }),
    });

    expect(res.status).toBe(413);
    const data = await res.json();
    expect(data.ok).toBe(false);
  });

  it('enforces per-user cooldown rate limit with HTTP 429', async () => {
    const first = await POST({
      json: async () => ({
        speakerId: 'chef_1',
        fileName: 'coffee.mp3',
        mimeType: 'audio/mpeg',
      }),
    });
    expect(first.status).toBe(200);

    const second = await POST({
      json: async () => ({
        speakerId: 'chef_1',
        fileName: 'upma.mp3',
        mimeType: 'audio/mpeg',
      }),
    });
    expect(second.status).toBe(429);
  });
});
