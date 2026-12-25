import { uploadCompressedImage } from './cloudinaryUpload';
import { compressImageToWebP } from './imageCompression';
import { buildClientAuthHeaders } from './firebase/authGuard';

jest.mock('./imageCompression', () => ({
  compressImageToWebP: jest.fn(),
}));

jest.mock('./firebase/authGuard', () => ({
  buildClientAuthHeaders: jest.fn(),
}));

describe('Story 83: cloudinaryUpload', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    (buildClientAuthHeaders as jest.Mock).mockResolvedValue({
      'Content-Type': 'application/json',
      Authorization: 'Bearer test-token',
    });
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it('compresses to WebP and uploads to Cloudinary when signing endpoint succeeds', async () => {
    const compressedBlob = new Blob(['webp-bytes'], { type: 'image/webp' });
    (compressImageToWebP as jest.Mock).mockResolvedValue(compressedBlob);

    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          ok: true,
          cloudName: 'demo-cloud',
          apiKey: '12345',
          timestamp: 1700000000,
          folder: 'what-2-cook/pool',
          signature: 'sig_abc',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          secure_url: 'https://res.cloudinary.com/demo-cloud/image/upload/v1/dish.webp',
        }),
      }) as jest.Mock;

    const result = await uploadCompressedImage(new Blob(['raw']), 'pool');

    expect(compressImageToWebP).toHaveBeenCalled();
    expect(buildClientAuthHeaders).toHaveBeenCalled();
    expect(result).toEqual({
      url: 'https://res.cloudinary.com/demo-cloud/image/upload/v1/dish.webp',
      mode: 'cloudinary',
      sizeBytes: compressedBlob.size,
    });
  });

  it('falls back cleanly to compressed local data URL when Cloudinary returns 503', async () => {
    const compressedBlob = new Blob(['webp-local'], { type: 'image/webp' });
    (compressImageToWebP as jest.Mock).mockResolvedValue(compressedBlob);

    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ ok: false, mode: 'local' }),
    }) as jest.Mock;

    const result = await uploadCompressedImage(new Blob(['raw']), 'tries');

    expect(result.mode).toBe('local');
    expect(result.url.startsWith('data:')).toBe(true);
  });
});
