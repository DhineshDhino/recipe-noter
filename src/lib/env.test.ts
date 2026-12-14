import {
  getAllowedChefEmails,
  getCloudCapabilities,
  getCloudMode,
  isCloudinaryConfigured,
  isFirebaseConfigured,
  isGeminiConfigured,
  isGroqConfigured,
} from './env';

describe('Story 79: Cloud Env Validation & Graceful Local Fallback', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    delete process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
    delete process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    delete process.env.NEXT_PUBLIC_FIREBASE_APP_ID;
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;
    delete process.env.GEMINI_API_KEY;
    delete process.env.GROQ_API_KEY;
    delete process.env.ALLOWED_CHEF_EMAILS;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('defaults safely to local mode when cloud env variables are unset', () => {
    expect(isFirebaseConfigured()).toBe(false);
    expect(isCloudinaryConfigured()).toBe(false);
    expect(isGeminiConfigured()).toBe(false);
    expect(isGroqConfigured()).toBe(false);
    expect(getCloudMode()).toBe('local');
    expect(getAllowedChefEmails()).toEqual([]);
    expect(getCloudCapabilities()).toEqual({
      firebase: false,
      cloudinary: false,
      gemini: false,
      groq: false,
    });
  });

  it('detects configured cloud providers and normalizes allowlist emails', () => {
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY = 'abc';
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = 'test.firebaseapp.com';
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'test';
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID = '1:2:web:3';
    process.env.GEMINI_API_KEY = 'gem-key';
    process.env.ALLOWED_CHEF_EMAILS = 'Dhinesh@gmail.com, friend@gmail.com ';

    expect(isFirebaseConfigured()).toBe(true);
    expect(isGeminiConfigured()).toBe(true);
    expect(getCloudMode()).toBe('cloud');
    expect(getAllowedChefEmails()).toEqual(['dhinesh@gmail.com', 'friend@gmail.com']);
  });
});
