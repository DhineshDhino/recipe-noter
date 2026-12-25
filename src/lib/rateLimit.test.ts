import { checkDurableRateLimit, resetInMemoryRateLimits } from './rateLimit';

describe('checkDurableRateLimit', () => {
  const originalUrl = process.env.UPSTASH_REDIS_REST_URL;
  const originalToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  const originalFetch = global.fetch;

  beforeEach(() => {
    resetInMemoryRateLimits();
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
  });

  afterAll(() => {
    process.env.UPSTASH_REDIS_REST_URL = originalUrl;
    process.env.UPSTASH_REDIS_REST_TOKEN = originalToken;
    global.fetch = originalFetch;
  });

  it('enforces window limits in memory fallback when Upstash env vars are unset', async () => {
    const first = await checkDurableRateLimit('voice:user1', { windowMs: 3000, maxRequests: 1 });
    expect(first).toEqual({ allowed: true, store: 'memory-fallback' });

    const second = await checkDurableRateLimit('voice:user1', { windowMs: 3000, maxRequests: 1 });
    expect(second.allowed).toBe(false);
    expect(second.store).toBe('memory-fallback');
    expect(second.retryAfterSec).toBeGreaterThanOrEqual(1);
  });

  it('uses Upstash Redis REST pipeline when configured', async () => {
    process.env.UPSTASH_REDIS_REST_URL = 'https://example.upstash.io';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'secret-token';

    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ result: 1 }, { result: 1 }],
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ result: 2 }, { result: 0 }],
      }) as jest.Mock;

    const first = await checkDurableRateLimit('voice:user2', { windowMs: 5000, maxRequests: 1 });
    expect(first).toEqual({ allowed: true, store: 'upstash-redis' });

    const second = await checkDurableRateLimit('voice:user2', { windowMs: 5000, maxRequests: 1 });
    expect(second.allowed).toBe(false);
    expect(second.store).toBe('upstash-redis');
  });

  it('falls back to memory if Upstash fetch fails', async () => {
    process.env.UPSTASH_REDIS_REST_URL = 'https://example.upstash.io';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'secret-token';
    global.fetch = jest.fn().mockRejectedValue(new Error('network down')) as jest.Mock;

    const res = await checkDurableRateLimit('voice:user3', { windowMs: 3000, maxRequests: 1 });
    expect(res).toEqual({ allowed: true, store: 'memory-fallback' });
  });
});
