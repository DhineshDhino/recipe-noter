'use client'

import { useEffect, useRef, useState } from 'react'
import { Provider } from 'react-redux'
import { store } from './store'
import {
  loadPersistedState,
  loadUserWorkspaceSnapshot,
  saveUserWorkspaceSnapshot,
} from './persistence'
import { hydrateUserWorkspace } from './recipeSlice'
import { hydrateEditorWorkspace } from './editorSlice'
import { isFirebaseConfigured } from '@/lib/env'
import { subscribeToFirebaseAuth } from '@/lib/firebase/client'
import {
  loadUserWorkspaceFromFirestore,
  syncUserWorkspaceToFirestore,
} from '@/lib/firebase/firestoreSync'
import { applyThemeToDocument, getStoredTheme } from '@/lib/themes'

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false)
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const activeCloudUidRef = useRef<string | null>(null)

  useEffect(() => {
    // Apply persisted localStorage state and theme after mount so SSR and first client render match.
    applyThemeToDocument(getStoredTheme())
    const persisted = loadPersistedState()
    if (persisted) {
      store.dispatch(hydrateUserWorkspace(persisted.recipe))
      store.dispatch(hydrateEditorWorkspace(persisted.editor))
    }
    setMounted(true)
  }, [])

  // Story 80 & 81: Attach Firebase Auth listener & debounced Firestore workspace sync when configured
  useEffect(() => {
    if (!mounted || !isFirebaseConfigured()) return

    let disposed = false
    let unsubscribeAuth: (() => void) | null = null
    let unsubscribeStore: (() => void) | null = null

    void subscribeToFirebaseAuth(async (fbUser) => {
      if (disposed) return
      if (!fbUser) {
        activeCloudUidRef.current = null
        return
      }
      activeCloudUidRef.current = fbUser.uid

      const remote = await loadUserWorkspaceFromFirestore(fbUser.uid)
      if (disposed) return
      const localSnap = loadUserWorkspaceSnapshot(fbUser.uid)
      const googleProfile = {
        id: fbUser.uid,
        name: fbUser.displayName || 'Chef',
        email: fbUser.email || '',
        avatar: fbUser.photoURL || undefined,
        isLoggedIn: true,
        authMethod: 'google' as const,
      }

      if (remote.ok && remote.data) {
        const cloudRecipe = (remote.data.recipe as Record<string, unknown> | undefined) || {}
        const cloudEditor = (remote.data.editor as Record<string, unknown> | undefined) || {}
        store.dispatch(
          hydrateUserWorkspace({
            ...(localSnap?.recipe || {}),
            ...cloudRecipe,
            currentUser: googleProfile,
          })
        )
        if (Object.keys(cloudEditor).length > 0) {
          store.dispatch(hydrateEditorWorkspace(cloudEditor))
        }
        saveUserWorkspaceSnapshot(fbUser.uid, store.getState())
      }
    }).then((unsub) => {
      if (disposed) {
        unsub()
      } else {
        unsubscribeAuth = unsub
      }
    })

    unsubscribeStore = store.subscribe(() => {
      const uid = activeCloudUidRef.current
      if (!uid) return
      const state = store.getState()
      if (state.recipe.currentUser?.id !== uid || state.recipe.currentUser?.authMethod !== 'google') {
        return
      }
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current)
      syncTimerRef.current = setTimeout(() => {
        void syncUserWorkspaceToFirestore(uid, {
          recipe: state.recipe,
          editor: state.editor,
        })
      }, 1200)
    })

    return () => {
      disposed = true
      if (unsubscribeAuth) unsubscribeAuth()
      if (unsubscribeStore) unsubscribeStore()
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current)
    }
  }, [mounted])

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      process.env.NODE_ENV === 'production'
    ) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined)
    }
  }, [])

  return <Provider store={store}>{children}</Provider>
}
