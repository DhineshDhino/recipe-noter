import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { getFirebaseClientDb } from './client';
import { Recipe } from '../types';

/**
 * Recursively detects inline base64 data URLs (`data:image/*` or `data:audio/*`)
 * so we never violate Firestore's 1 MiB document size limit.
 */
export function containsInlineBase64DataUrl(value: unknown): boolean {
  if (typeof value === 'string') {
    const trimmed = value.trim().toLowerCase();
    return trimmed.startsWith('data:image/') || trimmed.startsWith('data:audio/');
  }
  if (Array.isArray(value)) {
    return value.some(containsInlineBase64DataUrl);
  }
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).some(containsInlineBase64DataUrl);
  }
  return false;
}

export interface SyncResult<T = void> {
  ok: boolean;
  mode: 'cloud' | 'local';
  data?: T;
  error?: string;
}

export async function syncUserWorkspaceToFirestore(
  uid: string,
  workspaceSnapshot: Record<string, unknown>
): Promise<SyncResult> {
  if (containsInlineBase64DataUrl(workspaceSnapshot)) {
    return {
      ok: false,
      mode: 'cloud',
      error: 'Blocked inline base64 media from Firestore payload (use Cloudinary/Vercel Blob URLs).',
    };
  }

  const db = getFirebaseClientDb();
  if (!db) {
    return { ok: false, mode: 'local' };
  }

  try {
    await setDoc(
      doc(db, 'users', uid, 'workspace', 'state'),
      { ...workspaceSnapshot, updatedAt: new Date().toISOString() },
      { merge: true }
    );
    return { ok: true, mode: 'cloud' };
  } catch (err) {
    return {
      ok: false,
      mode: 'cloud',
      error: err instanceof Error ? err.message : 'Firestore workspace sync failed',
    };
  }
}

export async function loadUserWorkspaceFromFirestore(
  uid: string
): Promise<SyncResult<Record<string, unknown> | null>> {
  const db = getFirebaseClientDb();
  if (!db) {
    return { ok: false, mode: 'local', data: null };
  }

  try {
    const snap = await getDoc(doc(db, 'users', uid, 'workspace', 'state'));
    return {
      ok: true,
      mode: 'cloud',
      data: snap.exists() ? (snap.data() as Record<string, unknown>) : null,
    };
  } catch (err) {
    return {
      ok: false,
      mode: 'cloud',
      data: null,
      error: err instanceof Error ? err.message : 'Failed to load Firestore workspace',
    };
  }
}

export async function saveRecipeToFirestore(
  recipe: Recipe,
  ownerId: string
): Promise<SyncResult> {
  if (containsInlineBase64DataUrl(recipe)) {
    return {
      ok: false,
      mode: 'cloud',
      error: 'Blocked inline base64 image/audio from Firestore recipe document.',
    };
  }

  const db = getFirebaseClientDb();
  if (!db) {
    return { ok: false, mode: 'local' };
  }

  try {
    await setDoc(
      doc(db, 'recipes', recipe.id),
      { ...recipe, ownerId, updatedAt: new Date().toISOString() },
      { merge: true }
    );
    return { ok: true, mode: 'cloud' };
  } catch (err) {
    return {
      ok: false,
      mode: 'cloud',
      error: err instanceof Error ? err.message : 'Failed to save recipe to Firestore',
    };
  }
}

export async function deleteRecipeFromFirestore(recipeId: string): Promise<SyncResult> {
  const db = getFirebaseClientDb();
  if (!db) {
    return { ok: false, mode: 'local' };
  }

  try {
    await deleteDoc(doc(db, 'recipes', recipeId));
    return { ok: true, mode: 'cloud' };
  } catch (err) {
    return {
      ok: false,
      mode: 'cloud',
      error: err instanceof Error ? err.message : 'Failed to delete recipe from Firestore',
    };
  }
}
