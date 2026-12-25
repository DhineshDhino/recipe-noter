import { POST } from './route';
import { mockAdaiRecipe } from '@/lib/mockRecipe';

describe('Story 58: POST /api/recipes/[id]/translate', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.GEMINI_API_KEY;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('returns deterministic local Tamil translation when Gemini key is unset', async () => {
    const res = await POST(
      {
        json: async () => ({
          recipe: mockAdaiRecipe,
          targetLang: 'ta',
        }),
      },
      { params: Promise.resolve({ id: mockAdaiRecipe.id }) }
    );

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.mode).toBe('local');
    expect(data.targetLang).toBe('ta');
    expect(data.localeData.name).toContain('தமிழ்');
  });

  it('rejects unsupported language or missing recipe with 400', async () => {
    const res = await POST(
      { json: async () => ({ targetLang: 'fr' }) },
      { params: Promise.resolve({ id: 'bad' }) }
    );
    expect(res.status).toBe(400);
  });
});
