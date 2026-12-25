import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import type { Auth, User } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  Firestore,
} from 'firebase/firestore';
import { isFirebaseConfigured } from '../env';

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;
let cachedCurrentUser: User | null = null;

export function getFirebaseClientApp(): FirebaseApp | null {
  if (typeof window === 'undefined' || !isFirebaseConfigured()) {
    return null;
  }
  if (cachedApp) return cachedApp;

  if (getApps().length > 0) {
    cachedApp = getApp();
    return cachedApp;
  }

  cachedApp = initializeApp({
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  });

  return cachedApp;
}

/**
 * Synchronous accessor returning the cached Firebase Auth instance if initialized.
 * Dynamically initializes via `getFirebaseClientAuthAsync()` so Jest JSDOM never
 * loads `firebase/auth`'s top-level `fetch` reference at module import time.
 */
export function getFirebaseClientAuth(): Auth | null {
  return cachedAuth;
}

export function hasActiveFirebaseUser(): boolean {
  return Boolean(cachedCurrentUser || cachedAuth?.currentUser);
}

export async function getFirebaseClientAuthAsync(): Promise<Auth | null> {
  const app = getFirebaseClientApp();
  if (!app) return null;
  if (!cachedAuth) {
    const { getAuth } = await import('firebase/auth');
    cachedAuth = getAuth(app);
  }
  return cachedAuth;
}

export function getFirebaseClientDb(): Firestore | null {
  const app = getFirebaseClientApp();
  if (!app) return null;
  if (!cachedDb) {
    try {
      cachedDb = initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    } catch {
      cachedDb = getFirestore(app);
    }
  }
  return cachedDb;
}

export async function signInWithGoogleChef() {
  const auth = await getFirebaseClientAuthAsync();
  if (!auth) {
    return { ok: false as const, error: 'Firebase is not configured locally' };
  }
  const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  cachedCurrentUser = cred.user;
  const idToken = await cred.user.getIdToken();
  return {
    ok: true as const,
    user: {
      id: cred.user.uid,
      name: cred.user.displayName || 'Chef',
      email: cred.user.email || '',
      avatar: cred.user.photoURL || undefined,
      isLoggedIn: true,
      authMethod: 'google' as const,
    },
    idToken,
  };
}

export async function signOutFirebaseUser(): Promise<void> {
  const auth = await getFirebaseClientAuthAsync();
  cachedCurrentUser = null;
  if (!auth) return;
  const { signOut } = await import('firebase/auth');
  await signOut(auth);
}

export async function getCurrentFirebaseIdToken(): Promise<string | null> {
  const auth = await getFirebaseClientAuthAsync();
  if (!auth) return null;
  if (typeof auth.authStateReady === 'function') {
    await auth.authStateReady();
  }
  const activeUser = auth.currentUser || cachedCurrentUser;
  if (!activeUser) return null;
  cachedCurrentUser = activeUser;
  return activeUser.getIdToken();
}

export async function subscribeToFirebaseAuth(
  onUser: (user: User | null) => void
): Promise<() => void> {
  const auth = await getFirebaseClientAuthAsync();
  if (!auth) return () => undefined;
  const { onAuthStateChanged } = await import('firebase/auth');
  return onAuthStateChanged(auth, (fbUser) => {
    cachedCurrentUser = fbUser;
    onUser(fbUser);
  });
}
