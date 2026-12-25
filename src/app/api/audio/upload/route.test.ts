import { POST } from './route';

describe('Story 85: POST /api/audio/upload', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.BLOB_READ_WRITE_TOKEN;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('stores metadata with graceful local-fallback when BLOB_READ_WRITE_TOKEN is unset', async () => {
    const sampleBase64 = Buffer.from('fake-webm-audio-bytes').toString('base64');
    const res = await POST({
      headers: { get: () => 'application/json' },
      json: async () => ({
        audioBase64: sampleBase64,
        mimeType: 'audio/webm;codecs=opus',
        durationSec: 14,
        speakerId: 'user_dhinesh',
        promptId: 'prompt_adai',
      }),
    });

    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.metadata.storage).toBe('local-fallback');
    expect(data.metadata.speakerId).toBe('user_dhinesh');
    expect(data.metadata.promptId).toBe('prompt_adai');
    expect(data.metadata.durationSec).toBe(14);
    expect(data.metadata.sizeBytes).toBeGreaterThan(0);
  });

  it('rejects unsupported MIME types with 400', async () => {
    const res = await POST({
      headers: { get: () => 'application/json' },
      json: async () => ({
        audioBase64: Buffer.from('abc').toString('base64'),
        mimeType: 'application/pdf',
      }),
    });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.ok).toBe(false);
  });

  it('rejects clips exceeding 20 MB with 413', async () => {
    const oversized = Buffer.alloc(20 * 1024 * 1024 + 10, 1).toString('base64');
    const res = await POST({
      headers: { get: () => 'application/json' },
      json: async () => ({
        audioBase64: oversized,
        mimeType: 'audio/mp4',
      }),
    });

    expect(res.status).toBe(413);
    const data = await res.json();
    expect(data.ok).toBe(false);
  });
});
