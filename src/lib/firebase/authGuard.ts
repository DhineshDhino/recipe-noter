import { AuthGuardResult, verifyOptionalFirebaseChefAuth } from '../apiHelpers';
import { getCurrentFirebaseIdToken } from './client';

export type { AuthGuardResult };

/**
 * Verifies Authorization: Bearer <idToken> via Firebase Identity Toolkit and
 * enforces ALLOWED_CHEF_EMAILS whenever Firebase is configured on the server.
 * Falls back cleanly to `{ ok: true }` when Firebase env vars are unset (local/test mode).
 */
export async function verifyFirebaseChefAuth(request: {
  headers?: { get?: (name: string) => string | null };
}): Promise<AuthGuardResult> {
  return verifyOptionalFirebaseChefAuth(request);
}

/**
 * Attaches the active Firebase user's ID token as `Authorization: Bearer <token>`
 * on client fetch requests to protected Next.js API routes.
 */
export async function buildClientAuthHeaders(
  extraHeaders: Record<string, string> = {}
): Promise<Record<string, string>> {
  try {
    const token = await getCurrentFirebaseIdToken();
    if (!token) {
      return { ...extraHeaders };
    }
    return {
      ...extraHeaders,
      Authorization: `Bearer ${token}`,
    };
  } catch {
    return { ...extraHeaders };
  }
}
