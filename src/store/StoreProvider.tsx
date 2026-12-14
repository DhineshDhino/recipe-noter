'use client'

import { useEffect, useState } from 'react'
import { Provider } from 'react-redux'
import { store } from './store'
import { loadPersistedState, persistenceMiddleware } from './persistence'
import { hydrateUserWorkspace } from './recipeSlice'
import { hydrateEditorWorkspace } from './editorSlice'

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Apply persisted localStorage state after mount so SSR and first client render match.
    const persisted = loadPersistedState()
    if (persisted) {
      store.dispatch(hydrateUserWorkspace(persisted.recipe))
      store.dispatch(hydrateEditorWorkspace(persisted.editor))
    }
    setMounted(true)
  }, [])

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
