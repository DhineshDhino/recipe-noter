import { buildClientAuthHeaders, verifyFirebaseChefAuth } from './authGuard';
import { getCurrentFirebaseIdToken } from './client';

jest.mock('./client', () => ({
  getCurrentFirebaseIdToken: jest.fn(),
}));

describe('Story 80: firebase/authGuard', () => {
  const originalEnv = process.env;
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    delete process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
    delete process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    delete process.env.NEXT_PUBLIC_FIREBASE_APP_ID;
    delete process.env.ALLOWED_CHEF_EMAILS;
  });

  afterAll(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
  });

  const enableFirebase = (allowedEmails?: string) => {
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY = 'test-key';
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = 'test.firebaseapp.com';
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'test-proj';
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID = '1:123:web:abc';
    if (allowedEmails !== undefined) {
      process.env.ALLOWED_CHEF_EMAILS = allowedEmails;
    }
  };

  it('bypasses verification cleanly in local/offline mode when Firebase is unset', async () => {
    const res = await verifyFirebaseChefAuth({});
    expect(res).toEqual({ ok: true });
  });

  it('rejects requests without Bearer token with 401 when Firebase is configured', async () => {
    enableFirebase('chef@gmail.com');
    const res = await verifyFirebaseChefAuth({
      headers: { get: () => null },
    });
    expect(res.ok).toBe(false);
    expect(res.status).toBe(401);
  });

  it('rejects invalid or expired Firebase ID tokens with 401', async () => {
    enableFirebase('chef@gmail.com');
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
    }) as jest.Mock;

    const res = await verifyFirebaseChefAuth({
      headers: { get: () => 'Bearer bad-token' },
    });
    expect(res.ok).toBe(false);
    expect(res.status).toBe(401);
  });

  it('allows any verified Google email for testing when ENFORCE_CHEF_ALLOWLIST is unset', async () => {
    delete process.env.ENFORCE_CHEF_ALLOWLIST;
    enableFirebase('dhinesh@gmail.com');
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ users: [{ email: 'stranger@gmail.com' }] }),
    }) as jest.Mock;

    const res = await verifyFirebaseChefAuth({
      headers: { get: () => 'Bearer valid-token' },
    });
    expect(res).toEqual({ ok: true, email: 'stranger@gmail.com' });
  });

  it('rejects non-allowlisted chef emails with 403 when ENFORCE_CHEF_ALLOWLIST=true', async () => {
    process.env.ENFORCE_CHEF_ALLOWLIST = 'true';
    enableFirebase('dhinesh@gmail.com');
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ users: [{ email: 'stranger@gmail.com' }] }),
    }) as jest.Mock;

    const res = await verifyFirebaseChefAuth({
      headers: { get: () => 'Bearer valid-token' },
    });
    expect(res.ok).toBe(false);
    expect(res.status).toBe(403);
    delete process.env.ENFORCE_CHEF_ALLOWLIST;
  });

  it('allows allowlisted chef email and returns normalized email', async () => {
    enableFirebase('dhinesh@gmail.com, friend@gmail.com');
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ users: [{ email: 'Dhinesh@Gmail.com' }] }),
    }) as jest.Mock;

    const res = await verifyFirebaseChefAuth({
      headers: { get: () => 'Bearer valid-token' },
    });
    expect(res).toEqual({ ok: true, email: 'dhinesh@gmail.com' });
  });

  it('buildClientAuthHeaders injects Authorization Bearer header when token exists', async () => {
    (getCurrentFirebaseIdToken as jest.Mock).mockResolvedValue('tok_123');
    const headers = await buildClientAuthHeaders({ 'Content-Type': 'application/json' });
    expect(headers).toEqual({
      'Content-Type': 'application/json',
      Authorization: 'Bearer tok_123',
    });

    (getCurrentFirebaseIdToken as jest.Mock).mockResolvedValue(null);
    const localHeaders = await buildClientAuthHeaders({ 'Content-Type': 'application/json' });
    expect(localHeaders).toEqual({ 'Content-Type': 'application/json' });
  });
});
