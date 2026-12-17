/**
 * Validates optional cloud integration capabilities without exposing secret values.
 * Returns false safely when running locally or in Jest without .env.local.
 */

const hasValue = (val: string | undefined): boolean =>
  typeof val === 'string' && val.trim().length > 0;

export const isFirebaseConfigured = (): boolean =>
  hasValue(process.env.NEXT_PUBLIC_FIREBASE_API_KEY) &&
  hasValue(process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN) &&
  hasValue(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) &&
  hasValue(process.env.NEXT_PUBLIC_FIREBASE_APP_ID);

export const isCloudinaryConfigured = (): boolean =>
  hasValue(process.env.CLOUDINARY_CLOUD_NAME) &&
  hasValue(process.env.CLOUDINARY_API_KEY) &&
  hasValue(process.env.CLOUDINARY_API_SECRET);

export const isGeminiConfigured = (): boolean => hasValue(process.env.GEMINI_API_KEY);

export const isGroqConfigured = (): boolean => hasValue(process.env.GROQ_API_KEY);

export const isSarvamConfigured = (): boolean => hasValue(process.env.SARVAM_API_KEY);

export const isBlobConfigured = (): boolean => hasValue(process.env.BLOB_READ_WRITE_TOKEN);

export const getAllowedChefEmails = (): string[] =>
  (process.env.ALLOWED_CHEF_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

export const getCloudMode = (): 'cloud' | 'local' =>
  isFirebaseConfigured() ? 'cloud' : 'local';

export const getCloudCapabilities = () => ({
  firebase: isFirebaseConfigured(),
  cloudinary: isCloudinaryConfigured(),
  gemini: isGeminiConfigured(),
  groq: isGroqConfigured(),
});

export const getVoiceLabCapabilities = () => ({
  gemini: isGeminiConfigured(),
  groq: isGroqConfigured(),
  sarvam: isSarvamConfigured(),
  vercelBlob: isBlobConfigured(),
});
