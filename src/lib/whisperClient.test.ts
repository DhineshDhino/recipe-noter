import {
  TAMIL_CULINARY_WHISPER_PROMPT,
  transcribeAudioWithLocalWhisper,
} from './whisperClient';

describe('Story 59: whisperClient', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    delete process.env.ALLOW_REMOTE_OLLAMA;
  });

  it('blocks non-loopback SSRF endpoints', async () => {
    const res = await transcribeAudioWithLocalWhisper({
      audioBuffer: Buffer.from('abc'),
      endpoint: 'https://evil.example.com/v1/audio/transcriptions',
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toMatch(/loopback/i);
    }
  });

  it('posts multipart FormData with Tamil culinary prompt to loopback whisper.cpp', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ text: '2 aazhakku pacharisi oora vachu araikavum' }),
    });
    global.fetch = mockFetch as unknown as typeof fetch;

    const res = await transcribeAudioWithLocalWhisper({
      audioBuffer: Buffer.from('audio-bytes'),
      mimeType: 'audio/mpeg',
      fileName: 'adai.mp3',
      endpoint: 'http://localhost:8000/v1/audio/transcriptions',
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.text).toContain('pacharisi');
    }
    const [, init] = mockFetch.mock.calls[0];
    const body = init.body as FormData;
    expect(body.get('prompt')).toBe(TAMIL_CULINARY_WHISPER_PROMPT);
  });

  it('returns error cleanly on HTTP failure', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 503,
    }) as unknown as typeof fetch;

    const res = await transcribeAudioWithLocalWhisper({
      audioBuffer: Buffer.from('audio'),
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toContain('503');
    }
  });
});
