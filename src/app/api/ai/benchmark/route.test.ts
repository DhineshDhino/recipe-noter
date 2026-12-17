import { POST } from './route';

describe('Story 87: POST /api/ai/benchmark', () => {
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

  it('executes all 3 combos in parallel and returns normalized results + capabilities', async () => {
    const res = await POST({
      json: async () => ({
        promptId: 'prompt_adai',
        transcriptHint: '2 aazhakku pacha arisi, 1 sittigai perungayam',
      }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.results).toHaveLength(3);
    expect(data.capabilities).toEqual({
      gemini: false,
      groq: false,
      sarvam: false,
      vercelBlob: false,
    });
  });

  it('returns 400 on invalid JSON body', async () => {
    const res = await POST({
      json: async () => {
        throw new Error('Bad JSON');
      },
    });
    expect(res.status).toBe(400);
  });
});
