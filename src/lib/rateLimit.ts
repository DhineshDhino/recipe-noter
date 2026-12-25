export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec?: number;
  store: 'upstash-redis' | 'memory-fallback';
}

const MAX_MEMORY_ENTRIES = 1000;
const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

export function resetInMemoryRateLimits(): void {
  memoryBuckets.clear();
}

function pruneMemoryBuckets(now: number): void {
  if (memoryBuckets.size <= MAX_MEMORY_ENTRIES) return;
  for (const [k, entry] of memoryBuckets) {
    if (entry.resetAt <= now) {
      memoryBuckets.delete(k);
    }
  }
  if (memoryBuckets.size > MAX_MEMORY_ENTRIES) {
    // Drop oldest insertion entries if still over cap
    const overflow = memoryBuckets.size - MAX_MEMORY_ENTRIES;
    let removed = 0;
    for (const k of memoryBuckets.keys()) {
      memoryBuckets.delete(k);
      removed += 1;
      if (removed >= overflow) break;
    }
  }
}

function checkMemoryRateLimit(
  key: string,
  windowMs: number,
  maxRequests: number
): RateLimitResult {
  const now = Date.now();
  const existing = memoryBuckets.get(key);

  if (!existing || existing.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    pruneMemoryBuckets(now);
    return { allowed: true, store: 'memory-fallback' };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
      store: 'memory-fallback',
    };
  }

  existing.count += 1;
  return { allowed: true, store: 'memory-fallback' };
}

/**
 * Checks a fixed-window rate limit using Upstash Redis REST when configured
 * (`UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`), falling back to a
 * bounded in-memory Map in local dev, Jest, or if Upstash is unreachable.
 */
export async function checkDurableRateLimit(
  key: string,
  options: { windowMs?: number; maxRequests?: number } = {}
): Promise<RateLimitResult> {
  const windowMs = options.windowMs ?? 3000;
  const maxRequests = options.maxRequests ?? 1;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    try {
      const normalizedUrl = url.replace(/\/+$/, '');
      const res = await fetch(`${normalizedUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', key],
          ['PEXPIRE', key, String(windowMs), 'NX'],
        ]),
      });

      if (res.ok) {
        const data = (await res.json()) as Array<{ result?: number }>;
        const count = Number(data?.[0]?.result ?? 1);
        if (count > maxRequests) {
          return {
            allowed: false,
            retryAfterSec: Math.max(1, Math.ceil(windowMs / 1000)),
            store: 'upstash-redis',
          };
        }
        return { allowed: true, store: 'upstash-redis' };
      }
    } catch {
      // Graceful fallback to bounded in-memory bucket
    }
  }

  return checkMemoryRateLimit(key, windowMs, maxRequests);
}
