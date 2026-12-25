/** @jest-environment node */
import { POST } from './route';

jest.mock('@vercel/blob/client', () => ({
  handleUpload: jest.fn(async () => ({ type: 'blob.generate-client-token', clientToken: 'tok' })),
}));

const req = (body: unknown) =>
  new Request('http://localhost/api/audio/blob-token', {
    method: 'POST',
    body: JSON.stringify(body),
  });

describe('POST /api/audio/blob-token', () => {
  const OLD = process.env;
  afterEach(() => {
    process.env = OLD;
  });

  it('returns 503 when Blob is not configured', async () => {
    process.env = { ...OLD, BLOB_READ_WRITE_TOKEN: '' };
    const res = await POST(req({ type: 'blob.generate-client-token' }));
    expect(res.status).toBe(503);
  });

  it('issues a client token when configured', async () => {
    process.env = { ...OLD, BLOB_READ_WRITE_TOKEN: 'x' };
    const res = await POST(req({ type: 'blob.generate-client-token' }));
    expect(res.status).toBe(200);
    expect((await res.json()).clientToken).toBe('tok');
  });
});
