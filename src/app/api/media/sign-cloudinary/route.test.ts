import { POST } from './route';

describe('Story 83: POST /api/media/sign-cloudinary', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;
    delete process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('returns 503 cleanly when Cloudinary env vars are unset', async () => {
    const res = await POST({
      json: async () => ({ folder: 'steps' }),
    });
    expect(res.status).toBe(503);
    const data = await res.json();
    expect(data.ok).toBe(false);
    expect(data.mode).toBe('local');
  });

  it('returns signed Cloudinary parameters without exposing CLOUDINARY_API_SECRET', async () => {
    process.env.CLOUDINARY_CLOUD_NAME = 'demo-cloud';
    process.env.CLOUDINARY_API_KEY = '123456789';
    process.env.CLOUDINARY_API_SECRET = 'super-secret-value';

    const res = await POST({
      json: async () => ({ folder: 'steps/adai' }),
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.cloudName).toBe('demo-cloud');
    expect(data.apiKey).toBe('123456789');
    expect(data.signature).toMatch(/^[a-f0-9]{40}$/);
    expect(data.folder).toContain('what-2-cook/');
    expect(JSON.stringify(data)).not.toContain('super-secret-value');
  });
});
