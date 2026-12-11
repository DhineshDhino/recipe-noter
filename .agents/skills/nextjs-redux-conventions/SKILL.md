---
name: nextjs-redux-conventions
description: >-
  Use when writing or modifying React components, Redux slices, persistence, API route handlers, or tests in this Next.js 16 / React 19 / Redux Toolkit / Tailwind v4 project.
---

# Tech-Stack Conventions

- **Next.js 16 ≠ your training data.** Check `node_modules/next/dist/docs/` first. App Router, `viewport` is a separate export from `metadata`, `manifest.ts` returns `MetadataRoute.Manifest`.
- **Client components** (`'use client'`) for anything using hooks/Redux. Declare all hooks before early returns (`if (!isOpen) return null` goes after hooks).
- **Redux:** two slices — `recipeSlice` (reader, user, pantry, customRecipes, timers) and `editorSlice` (studio). No `Date` objects (ISO strings). Per-user data must go through `hydrateUserWorkspace` / `hydrateEditorWorkspace`; persistence is `src/store/persistence.ts` (global key + per-user snapshots).
- **Hydration:** the app `store` starts from defaults; `StoreProvider` applies persisted state in `useEffect`. Never preload localStorage at module load. Use `suppressHydrationWarning` only on genuinely client-only text.
- **API routes:** use the `jsonResponse` helper pattern (`Response.json` with fallback) so Jest in Node works; handlers accept minimal request shapes (`{ url }`, `{ json }`).
- **Tailwind v4 tokens:** `bg-background`, `bg-card-bg`, `text-accent` (#FF6D00), hairline borders `border-white/[0.08]`; radii `rounded-2xl` / `rounded-xl` / `rounded-full`.
- **Tests:** Jest + RTL; guard `window`, `AudioContext`, `MediaRecorder`, `navigator.wakeLock`. Don't change visible labels (`Cook Mode`, `Noter Studio`, `Library`, `What to Cook`, `Tamil AI`, `Switch Active Recipe` title) without updating tests. Run `npx jest` before declaring done.
- **Pure logic** (scaling, WER/CER, word converter) lives in `src/lib/**` with unit tests, free of React.
