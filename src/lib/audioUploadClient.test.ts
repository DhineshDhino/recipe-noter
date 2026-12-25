import { uploadLargeAudioDirect } from './audioUploadClient';
import { buildClientAuthHeaders } from './firebase/authGuard';

const mockBlobUpload = jest.fn();

jest.mock('@vercel/blob/client', () => ({
  upload: (...args: unknown[]) => mockBlobUpload(...args),
}));

jest.mock('./firebase/authGuard', () => ({
  buildClientAuthHeaders: jest.fn(),
}));

describe('uploadLargeAudioDirect', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    (buildClientAuthHeaders as jest.Mock).mockResolvedValue({
      Authorization: 'Bearer tok_test',
    });
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it('uses Vercel Blob direct upload when available', async () => {
    mockBlobUpload.mockResolvedValue({
      url: 'https://abc.public.blob.vercel-storage.com/voice-lab/note.mp3',
    });

    const file = new File(['audio'], 'note.mp3', { type: 'audio/mpeg' });
    const res = await uploadLargeAudioDirect(file, 'audio/mpeg');

    expect(res).toEqual({
      audioUrl: 'https://abc.public.blob.vercel-storage.com/voice-lab/note.mp3',
      storage: 'vercel-blob',
    });
  });

  it('falls back to signed Cloudinary upload when Vercel Blob fails (e.g. unconfigured 503)', async () => {
    mockBlobUpload.mockRejectedValue(new Error('Vercel Blob: Failed to retrieve the client token'));
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          cloudName: 'demo-cloud',
          apiKey: '123',
          timestamp: 1700000000,
          folder: 'what-2-cook/voice-notes',
          signature: 'sig',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          secure_url: 'https://res.cloudinary.com/demo-cloud/video/upload/v1/note.mp3',
        }),
      }) as jest.Mock;

    const file = new File(['audio'], 'note.mp3', { type: 'audio/mpeg' });
    const res = await uploadLargeAudioDirect(file, 'audio/mpeg');

    expect(res).toEqual({
      audioUrl: 'https://res.cloudinary.com/demo-cloud/video/upload/v1/note.mp3',
      storage: 'cloudinary',
    });
  });

  it('throws a clear sign-in error if Cloudinary signing returns 401', async () => {
    mockBlobUpload.mockRejectedValue(new Error('Vercel Blob: Failed to retrieve the client token'));
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: false,
      status: 401,
    }) as jest.Mock;

    const file = new File(['audio'], 'note.mp3', { type: 'audio/mpeg' });
    await expect(uploadLargeAudioDirect(file, 'audio/mpeg')).rejects.toThrow(
      /sign in with Google/i
    );
  });
});
