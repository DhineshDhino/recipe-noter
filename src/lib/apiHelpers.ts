import { getAllowedChefEmails, isFirebaseConfigured } from './env';

export const MAX_AUDIO_BYTES = 5 * 1024 * 1024; // 5 MB cap

export const jsonResponse = (data: unknown, options: { status?: number } = {}) => {
  if (typeof Response !== 'undefined' && typeof Response.json === 'function') {
    return Response.json(data, options);
  }
  return {
    status: options.status || 200,
    json: async () => data,
  } as Response;
};

export const getAudioExtensionFromMime = (mimeType: string): string => {
  const normalized = (mimeType || '').toLowerCase().split(';')[0].trim();
  if (normalized === 'audio/mp4' || normalized === 'audio/aac') return 'm4a';
  if (normalized === 'audio/ogg') return 'ogg';
  if (normalized === 'audio/wav') return 'wav';
  if (normalized === 'audio/mpeg' || normalized === 'audio/mp3') return 'mp3';
  return 'webm';
};

export const sanitizeBlobSegment = (value: string, fallback = 'guest'): string => {
  const cleaned = (value || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
  return cleaned || fallback;
};

export interface AuthGuardResult {
  ok: boolean;
  status?: number;
  error?: string;
  email?: string;
}

/**
 * Verifies Firebase ID token + ALLOWED_CHEF_EMAILS when Firebase is configured.
 * Falls back gracefully to local mode when Firebase env vars are unset.
 */
export async function verifyOptionalFirebaseChefAuth(request: {
  headers?: { get?: (name: string) => string | null };
}): Promise<AuthGuardResult> {
  if (!isFirebaseConfigured()) {
    return { ok: true };
  }

  const authHeader = request.headers?.get?.('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return { ok: false, status: 401, error: 'Missing Authorization Bearer token' };
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: token }),
      }
    );

    if (!res.ok) {
      return { ok: false, status: 401, error: 'Invalid or expired Firebase ID token' };
    }

    const data = (await res.json()) as { users?: Array<{ email?: string }> };
    const email = (data.users?.[0]?.email || '').toLowerCase();
    const allowlist = getAllowedChefEmails();

    if (allowlist.length > 0 && (!email || !allowlist.includes(email))) {
      return { ok: false, status: 403, error: 'Chef email not in ALLOWED_CHEF_EMAILS' };
    }

    return { ok: true, email };
  } catch {
    return { ok: false, status: 502, error: 'Failed to verify Firebase ID token' };
  }
}
