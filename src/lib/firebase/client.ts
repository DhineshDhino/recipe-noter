import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  Auth,
} from 'firebase/auth';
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

export function getFirebaseClientAuth(): Auth | null {
  const app = getFirebaseClientApp();
  if (!app) return null;
  if (!cachedAuth) {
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
  const auth = getFirebaseClientAuth();
  if (!auth) {
    return { ok: false as const, error: 'Firebase is not configured locally' };
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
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
  const auth = getFirebaseClientAuth();
  if (!auth) return;
  await signOut(auth);
}

export async function getCurrentFirebaseIdToken(): Promise<string | null> {
  const auth = getFirebaseClientAuth();
  if (!auth?.currentUser) return null;
  return auth.currentUser.getIdToken();
}
