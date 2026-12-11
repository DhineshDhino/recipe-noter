import { GET } from './route';

describe('Story 79: GET /api/health', () => {
  it('returns readiness payload without exposing secrets', async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    const body = await res.json();

    expect(body.ok).toBe(true);
    expect(body.app).toBe('what-2-cook');
    expect(['local', 'cloud']).toContain(body.mode);
    expect(body.capabilities).toEqual(
      expect.objectContaining({
        firebase: expect.any(Boolean),
        cloudinary: expect.any(Boolean),
        gemini: expect.any(Boolean),
        groq: expect.any(Boolean),
      })
    );
  });
});
