import { getAllowedChefEmails, isFirebaseConfigured } from './env';

export const MAX_AUDIO_BYTES = 20 * 1024 * 1024; // 20 MB cap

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
  if (normalized === 'audio/mp4' || normalized === 'audio/aac' || normalized === 'audio/x-m4a' || normalized === 'audio/m4a') return 'm4a';
  if (normalized === 'audio/ogg') return 'ogg';
  if (normalized === 'audio/wav' || normalized === 'audio/x-wav') return 'wav';
  if (normalized === 'audio/mpeg' || normalized === 'audio/mp3' || normalized === 'audio/x-mp3') return 'mp3';
  return 'webm';
};

/**
 * Normalizes vendor-prefixed or missing browser MIME types using file extension fallback
 * (e.g., `.mp3` -> `audio/mpeg` for Groq/Blob and `audio/mp3` for Gemini Interactions API).
 * Preserves explicit non-audio MIME types (like `application/pdf`) so upload validators reject them.
 */
export const normalizeAudioMimeType = (
  mimeType?: string,
  fileName?: string
): { canonicalMime: string; geminiMime: string; ext: string } => {
  const rawMime = (mimeType || '').toLowerCase().split(';')[0].trim();
  const extFromName = (fileName || '').toLowerCase().split('.').pop() || '';
  const hasAudioExt = ['mp3', 'm4a', 'mp4', 'wav', 'ogg', 'opus', 'aac', 'webm'].includes(extFromName);

  if (
    rawMime === 'audio/mpeg' ||
    rawMime === 'audio/mp3' ||
    rawMime === 'audio/x-mp3' ||
    rawMime === 'audio/x-mpeg' ||
    ((!rawMime || rawMime === 'application/octet-stream') && extFromName === 'mp3')
  ) {
    return { canonicalMime: 'audio/mpeg', geminiMime: 'audio/mp3', ext: 'mp3' };
  }
  if (
    rawMime === 'audio/mp4' ||
    rawMime === 'audio/x-m4a' ||
    rawMime === 'audio/m4a' ||
    ((!rawMime || rawMime === 'application/octet-stream') && (extFromName === 'm4a' || extFromName === 'mp4'))
  ) {
    return { canonicalMime: 'audio/mp4', geminiMime: 'audio/mp4', ext: 'm4a' };
  }
  if (
    rawMime === 'audio/aac' ||
    rawMime === 'audio/x-aac' ||
    ((!rawMime || rawMime === 'application/octet-stream') && extFromName === 'aac')
  ) {
    return { canonicalMime: 'audio/aac', geminiMime: 'audio/aac', ext: 'm4a' };
  }
  if (
    rawMime === 'audio/wav' ||
    rawMime === 'audio/x-wav' ||
    ((!rawMime || rawMime === 'application/octet-stream') && extFromName === 'wav')
  ) {
    return { canonicalMime: 'audio/wav', geminiMime: 'audio/wav', ext: 'wav' };
  }
  if (
    rawMime === 'audio/ogg' ||
    rawMime === 'audio/opus' ||
    rawMime === 'audio/x-opus' ||
    ((!rawMime || rawMime === 'application/octet-stream') && (extFromName === 'ogg' || extFromName === 'opus'))
  ) {
    return { canonicalMime: 'audio/ogg', geminiMime: 'audio/ogg', ext: 'ogg' };
  }
  if ((!rawMime && (hasAudioExt || !fileName)) || rawMime === 'audio/webm' || rawMime === 'video/webm' || (rawMime === 'application/octet-stream' && hasAudioExt)) {
    return { canonicalMime: 'audio/webm', geminiMime: 'audio/webm', ext: 'webm' };
  }
  return { canonicalMime: rawMime, geminiMime: rawMime, ext: getAudioExtensionFromMime(rawMime) };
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
    // Fail closed in production so paid AI / storage routes are never left open.
    if (process.env.NODE_ENV === 'production') {
      return { ok: false, status: 503, error: 'Server auth is not configured' };
    }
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

    // Allow any verified Google sign-in for testing; enforce allowlist only when explicitly enabled.
    if (
      process.env.ENFORCE_CHEF_ALLOWLIST === 'true' &&
      allowlist.length > 0 &&
      !allowlist.includes('*') &&
      (!email || !allowlist.includes(email))
    ) {
      return { ok: false, status: 403, error: 'Chef email not in ALLOWED_CHEF_EMAILS' };
    }

    return { ok: true, email };
  } catch {
    return { ok: false, status: 502, error: 'Failed to verify Firebase ID token' };
  }
}
