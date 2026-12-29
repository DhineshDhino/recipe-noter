# Comprehensive Test Plan: Modular Recipe System

This document outlines the automated and manual test cases for the implementation backlog. Each section shows current status, automated coverage, and remaining manual/integration tests.

**Verification Command:** Run `npx jest` to execute the full automated unit & component test suite (100% pass rate required before completing any story). *(Tables below capture historical Story 1–6 traceability plus planned Initiative 16 cloud/mobile verification.)*

---

## ✅ Epic 1 & 2: Project Setup & Dashboard UI Shell

### Automated — `src/app/page.test.tsx`
| Test ID | Description | Status |
|---|---|---|
| TC-UI-01 | Renders recipe name from Redux store | ✅ Automated |
| TC-UI-02 | Renders recipe version name | ✅ Automated |
| TC-UI-03 | Renders Servings input with base yield value | ✅ Automated |
| TC-UI-04 | Renders all three section headings (Prep, Passive, Cook) | ✅ Automated |
| TC-UI-05 | Renders total/prep/rest/cook time breakdown header | ✅ Automated |
| TC-UI-06 | Renders Phase Ingredient accordions for Prep and Cook | ✅ Automated |
| TC-UI-07 | Renders a specific block name from mock data (Soaking) | ✅ Automated |
| TC-UI-08 | Renders atomic step text from mock data | ✅ Automated |
| TC-UI-09 | Renders Critical badges for isCritical steps | ✅ Automated |
| TC-UI-10 | Renders Optional badges for isOptional ingredients | ✅ Automated |
| TC-UI-11 | Ingredient override inputs are in the DOM (details is CSS-only) | ✅ Automated |
| TC-UI-12 | No ratio mismatch banner visible in initial state | ✅ Automated |

### Manual / Visual
| Test ID | Description | Type |
|---|---|---|
| TC-UI-M01 | Body background is `#121212`, text is high-contrast light grey | Visual |
| TC-UI-M02 | Desktop: two-column layout (Prep left, Cook right) | Visual |
| TC-UI-M03 | Mobile (≤768px): columns stack vertically | Visual |

---

## ✅ Epic 3 — Feature 3.1: Global Yield Scaling (Story 5)

### Automated — `src/lib/utils.test.ts` & `src/app/page.test.tsx`
| Test ID | Description | Status |
|---|---|---|
| TC-S5-01 | `calculateScaledQuantity`: doubles quantity when yield doubles | ✅ Automated |
| TC-S5-02 | `calculateScaledQuantity`: halves quantity when yield halves | ✅ Automated |
| TC-S5-03 | `calculateScaledQuantity`: no change when target equals base | ✅ Automated |
| TC-S5-04 | `calculateScaledQuantity`: non-integer ratio (4→6 = 1.5×) | ✅ Automated |
| TC-S5-05 | `calculateScaledQuantity`: scales from base yield of 1 | ✅ Automated |
| TC-S5-06 | `calculateScaledQuantity`: decimal base quantities | ✅ Automated |
| TC-S5-07 | `calculateScaledQuantity`: rounds to max 2 decimal places | ✅ Automated |
| TC-S5-08 | `calculateScaledQuantity`: no trailing zeros on whole numbers | ✅ Automated |
| TC-S5-09 | `calculateScaledQuantity`: returns 0 if baseYield is 0 (no divide-by-zero) | ✅ Automated |
| TC-S5-10 | `calculateScaledQuantity`: returns 0 if targetYield is 0 | ✅ Automated |
| TC-S5-11 | `calculateScaledQuantity`: returns 0 if baseQuantity is 0 | ✅ Automated |
| TC-S5-12 | `calculateScaledQuantity`: handles very large quantities | ✅ Automated |
| TC-S5-13 | `calculateScaledQuantity`: handles very small quantities (0.5g) | ✅ Automated |
| TC-S5-14 | `calculateScaledQuantity`: optional ingredients NOT scaled | ✅ Automated |
| TC-S5-15 | `calculateScaledQuantity`: optional ingredient safe even when targetYield=0 | ✅ Automated |
| TC-S5-16 | Yield input: updates value when user types | ✅ Automated |
| TC-S5-17 | Yield input: shows "(base: N)" hint when target ≠ base | ✅ Automated |
| TC-S5-18 | Yield input: no hint shown when target equals base | ✅ Automated |
| TC-S5-19 | Yield input: ignores 0 and invalid values | ✅ Automated |
| TC-S5-20 | Redux: `setTargetYield` updates state correctly | ✅ Automated |
| TC-S5-21 | Redux: `setTargetYield` with value 1 (minimum) | ✅ Automated |
| TC-S5-22 | Redux: `setTargetYield` with large value (100) | ✅ Automated |

---

## ✅ Epic 3 — Feature 3.1: Strict Ratio Group Validation (Story 6)

### Automated — `src/store/recipeSlice.test.ts` & `src/app/page.test.tsx`
| Test ID | Description | Status |
|---|---|---|
| TC-S6-01 | Redux: stores single ingredient override correctly | ✅ Automated |
| TC-S6-02 | Redux: stores multiple overrides independently | ✅ Automated |
| TC-S6-03 | Redux: overwrites previous override for same ingredient | ✅ Automated |
| TC-S6-04 | Redux: override of 0 is valid boundary | ✅ Automated |
| TC-S6-05 | Redux: no mismatch when only one group member is overridden | ✅ Automated |
| TC-S6-06 | Redux: flags mismatch for 1:1 strict group when broken | ✅ Automated |
| TC-S6-07 | Redux: mismatch contains correct expectedQuantities | ✅ Automated |
| TC-S6-08 | Redux: no mismatch when ratio is maintained | ✅ Automated |
| TC-S6-09 | Redux: non-strict groups never trigger mismatch | ✅ Automated |
| TC-S6-10 | Redux: can flag multiple mismatches simultaneously (multi-group) | ✅ Automated |
| TC-S6-11 | Redux: mismatch self-clears when user corrects override | ✅ Automated |
| TC-S6-12 | Redux: `autoScaleGroup` clears the mismatch | ✅ Automated |
| TC-S6-13 | Redux: `autoScaleGroup` corrects sibling quantity to maintain ratio | ✅ Automated |
| TC-S6-14 | Redux: `autoScaleGroup` with unknown groupId is a no-op | ✅ Automated |
| TC-S6-15 | Redux: `autoScaleGroup` only resolves targeted group, leaves others | ✅ Automated |
| TC-S6-16 | Redux: `confirmBreakRatio` dismisses the mismatch | ✅ Automated |
| TC-S6-17 | Redux: `confirmBreakRatio` preserves user override values | ✅ Automated |
| TC-S6-18 | Redux: `confirmBreakRatio` with unknown groupId is a no-op | ✅ Automated |
| TC-S6-19 | Redux: changing yield clears all overrides and mismatches | ✅ Automated |
| TC-S6-20 | UI: mismatch banner appears when strict ratio is broken | ✅ Automated |
| TC-S6-21 | UI: banner shows the affected group name | ✅ Automated |
| TC-S6-22 | UI: "Auto-scale Group" button is present | ✅ Automated |
| TC-S6-23 | UI: "Confirm Break" button is present | ✅ Automated |
| TC-S6-24 | UI: clicking "Auto-scale Group" dismisses the banner | ✅ Automated |
| TC-S6-25 | UI: clicking "Confirm Break" dismisses the banner | ✅ Automated |
| TC-S6-26 | UI: changing yield after a mismatch dismisses the banner | ✅ Automated |

---

## ✅ Utilities — `src/lib/utils.test.ts`

| Test ID | Description | Status |
|---|---|---|
| TC-UTIL-01 | `formatTime(0)` returns "0m" | ✅ Automated |
| TC-UTIL-02 | `formatTime` returns minutes only for values < 60 | ✅ Automated |
| TC-UTIL-03 | `formatTime` returns hours only for exact multiples of 60 | ✅ Automated |
| TC-UTIL-04 | `formatTime` returns hours + minutes for mixed values | ✅ Automated |
| TC-UTIL-05 | `formatIngredientName` strips `ing_` prefix | ✅ Automated |
| TC-UTIL-06 | `formatIngredientName` replaces underscores with spaces | ✅ Automated |
| TC-UTIL-07 | `formatIngredientName` title-cases every word | ✅ Automated |
| TC-UTIL-08 | `formatIngredientName` handles IDs without `ing_` prefix | ✅ Automated |
| TC-UTIL-09 | `getGlobalIngredients` returns empty array for empty blocks | ✅ Automated |
| TC-UTIL-10 | `getGlobalIngredients` aggregates same ingredient across blocks | ✅ Automated |
| TC-UTIL-11 | `getGlobalIngredients` keeps different units separate (no cross-unit math) | ✅ Automated |
| TC-UTIL-12 | `getGlobalIngredients` preserves `isOptional` flag | ✅ Automated |
| TC-UTIL-13 | `getGlobalIngredients` handles multiple blocks with multiple ingredients | ✅ Automated |

---

## ⏳ Epic 3 — Feature 3.2: Tolerance Sliders (Story 7)
| Test ID | Description | Type |
|---|---|---|
| TC-S7-01 | `setSpiceTolerance`: updates multiplier in Redux | ⏳ Partial (reducer tested, no UI) |
| TC-S7-02 | Slider at 150% scales only "spice" tagged ingredients | ⏳ Planned |
| TC-S7-03 | Standard ingredients unchanged when spice slider moves | ⏳ Planned |

---

## ⏳ Epic 4: Interactive Workflow & State Tracking (Stories 8–9)
| Test ID | Description | Type |
|---|---|---|
| TC-WF-01 | Checking a step updates the step's done state | ⏳ Planned |
| TC-WF-02 | Block progress bar shows correct percentage (1/4 = 25%) | ⏳ Planned |
| TC-WF-03 | `useTimer` hook: starts, pauses, resumes, resets correctly | ⏳ Planned |
| TC-WF-04 | Timer completion triggers alert/animation | ⏳ Planned |

---

## ⏳ Epic 5 & Initiative 16: Cloud Persistence & Backend Integration (Stories 79–82)
| Test ID | Description | Type |
|---|---|---|
| TC-BE-01 | Firestore seed helper populates `recipeLibrary` idempotently when collection is empty | ⏳ Planned |
| TC-BE-02 | `GET /api/recipes` returns HTTP 200 + valid JSON array (Firestore or mock fallback) | ⏳ Planned |
| TC-BE-03 | `POST /api/recipes` validates auth guard, creates, and persists a new recipe | ⏳ Planned |
| TC-BE-04 | Redux sync hydrates live user pantry, notes, tries, and recipes from Firestore + IndexedDB | ⏳ Planned |

---

## ⏳ Initiative 16: Free Mobile Cloud Stack & Voice AI Lab (Epics 40–45, Stories 77–88)

| Test ID | Story | Description | Target Test File | Status |
|---|---|---|---|---|
| TC-CLD-01 | 77 | `manifest.ts` exports `standalone`, `#0E0F12` colors, and `192`/`512`/maskable icons | `src/app/manifest.test.ts` | ⏳ Planned |
| TC-CLD-02 | 78 | `useNetworkStatus` updates on `online`/`offline` events; `AppNavbar` shows offline pill | `src/lib/useNetworkStatus.test.ts` | ⏳ Planned |
| TC-CLD-03 | 79 | `env.ts` reports capability flags and degrades cleanly when cloud keys are unset | `src/lib/env.test.ts` | ⏳ Planned |
| TC-CLD-04 | 79 | `GET /api/health` returns `{ ok: true }` without leaking server secret values | `src/app/api/health/route.test.ts` | ⏳ Planned |
| TC-CLD-05 | 80 | `authGuard` rejects missing/invalid Bearer tokens (`401`) and non-allowlisted emails (`403`) | `src/lib/firebase/authGuard.test.ts` | ⏳ Planned |
| TC-CLD-06 | 80 | `UserProfileModal` triggers Firebase Google Sign-In/Out and updates `recipeSlice.currentUser` | `src/components/UserProfileModal.test.tsx` | ⏳ Planned |
| TC-CLD-07 | 81 | `firestoreService` syncs recipes, pantry, notes, collections, and tries with offline fallback | `src/lib/firebase/firestoreService.test.ts` | ⏳ Planned |
| TC-CLD-08 | 82 | `firestoreService` & `firestore.rules` reject inline `data:image/` / `data:audio/` base64 payloads | `src/lib/firebase/firestoreService.test.ts` | ⏳ Planned |
| TC-CLD-09 | 83 | `imageCompression.ts` resizes photos `<=1600px` and outputs `<300 KB` WebP blobs | `src/lib/imageCompression.test.ts` | ⏳ Planned |
| TC-CLD-10 | 83 | `POST /api/media/sign-cloudinary` returns signed upload payload for allowlisted chef only | `src/app/api/media/sign-cloudinary/route.test.ts` | ⏳ Planned |
| TC-CLD-11 | 84 | `useVoiceRecorder` selects `audio/mp4` (iOS) or `audio/webm` (Chrome) and enforces 3m cap | `src/lib/useVoiceRecorder.test.ts` | ⏳ Planned |
| TC-CLD-12 | 84 | `/api/ai/voice-to-recipe` calls Gemini 2.5 Flash, falls back to Groq on `429`, and sanitizes `Recipe` JSON | `src/app/api/ai/voice-to-recipe/route.test.ts` | ⏳ Planned |
| TC-CLD-13 | 85 | `POST /api/audio/upload` stores `.webm`/`.m4a` clips to Vercel Blob (`<=5 MB`) for allowlisted users | `src/app/api/audio/upload/route.test.ts` | ⏳ Planned |
| TC-CLD-14 | 86 | `convertCulinaryTranscript()` normalizes Tanglish dialects & Tamil kitchen units (`aazhakku`, `tumbler`, `sittigai`) | `src/lib/ai/culinaryWordConverter.test.ts` | ⏳ Planned |
| TC-CLD-15 | 87 | `POST /api/ai/benchmark` executes all 3 combos (`gemini-direct`, `groq-lexicon-llama`, `sarvam-lexicon-gemini`) with telemetry | `src/app/api/ai/benchmark/route.test.ts` | ⏳ Planned |
| TC-CLD-16 | 88 | `computeWerAndCer()` & `/voice-lab` blind rating persist scores, ground-truth diffs & reveal winner | `src/lib/ai/benchmarkMetrics.test.ts` | ⏳ Planned |

## ✅ Stories 59–67, 93 & Progressive UI Declutter (`feature/progressive-ui-declutter`, 2026-12-28)
- Automated (Jest): **55 suites / 423 tests** (`npx jest --no-cache`). Covers `MiseEnPlacePrepPanel`, `ActiveCookingHeroCard`, `whisperClient`, `recipeExtraction`, `transcribe-voice-note/route`, `themes` (5 themes incl. `stainless`), `recipeSlice` (step index, seek timer, voice task), phase tabs & consolidated preference/more menus in `page.test.tsx`, Studio `AI Voice` trigger, `More studio actions`, progressive `Step actions`, & guided mode in `editor/page.test.tsx`, 4-tab `AppNavbar` + background pill in `AppNavbar.test.tsx`, `WhatToCook` mobile drawer & single primary card CTA, `TamilVoiceNoteModal` background/re-extract, and Focus Mode `Step X of Y ▾` drawer + strict configurable wake-word parser (`useVoiceNavigation.test.ts`, `GuidedCookingModal.test.tsx`).
- Extensive UI E2E (Playwright — `npm run test:e2e:full`, **36/36 specs passing** across `mobile-375` & `desktop-1440`, zero LLM tokens):
  - `e2e/cook-mode.spec.ts`: verifies `<640px` defaults to `One Step at a Time` while desktop defaults to `Full List`, unified `Language, unit, and taste settings` drawer (`Metric` ↔ `US`, Tamil reload persistence, Taste Tuning `200%`), proportional yield scaling (`100g → 200g → 175g`), step completion progress + reset, `GlobalTimersBar` countdown Pause/Resume/Dismiss, Cooking Try journal, and Q&A comments.
  - `e2e/discovery-and-modals.spec.ts`: 4-tab navbar without `Tamil AI` clutter, Smart Grocery List via `More recipe actions` (`⋯`), `What to Cook` `No Soaking / 0m Rest` + mobile filter drawer + clean `/what-to-cook` route, Library search (`Madras Filter Coffee`) + Quick Switcher (`New Recipe (Blank Draft)`), and Focus Mode `Complete & Next`, `Previous`, `Step X of Y ▾` drawer (`Next (Skip)`), timer controls, and strict configurable wake word (`Chef` / `Sous Chef`).
  - `e2e/studio-and-voice.spec.ts`: verifies `<640px` defaults to `One-at-a-Time`, Studio Setup registry, Media Bin presets, progressive `Step actions` -> `Step details`, draft reload persistence, `More studio actions` (`Split Preview`), Publish & Cook, `AI Voice` modal upload + `Run in Background` navbar pill + editable transcripts + Re-Extract + hydrate Studio (mocked 0-token), and `/voice-lab` 3-combo blind rating reveal + `/voice-lab/leaderboard` promotion.
  - `e2e/pwa-offline-and-profile.spec.ts`: all 5 themes (`obsidian`, `cardamom`, `ivory`, `banana`, `stainless`) + reload persistence, Tester Workspace creation/persistence, `/manifest.webmanifest` + `/api/health`, and `context.setOffline(true)` offline mode.
  - `e2e/device-and-workarounds.spec.ts` (**10 specs across `mobile-375` & `desktop-1440`, zero LLM tokens**): WhatsApp Grocery Copy exact clipboard contents + `@media print` real PDF generation (`%PDF-`), `2200×1600` `<canvas>` → `<300 KB` WebP FormData upload, Chromium `--use-fake-device-for-media-stream` real `MediaRecorder` stream capture + `3.5 MB` (`>3.2 MB`) XHR audio upload handoff, Focus Mode `SpeechRecognition` strict wake-word enforcement (`"next"` ignored vs `"Chef, next"` / `"Sous Chef, start timer"`) + `WakeLock` acquire/release + `AudioContext` chime spies, and `/sw.js` + manifest icon HTTP `200` offline checks.

## ✅ Initiative 19: UX V3 — Library View/Ownership, Fast Start, Combo Grocery, Cream Theme, Food Logo & Motion (Stories 94–101, 2026-12-28)
- Automated (Jest): **58 suites / 448 tests** (`npx jest --no-cache`). Added tests covering `isRecipeOwner` / `cloneRecipeForRemix` (`utils.test.ts`), `RecipeLibraryModal.test.tsx` (`View Recipe`, filter pills, `SwitchRecipeConfirmDialog`), `WhatToCookModal.test.tsx`, `GuidedCookingModal.test.tsx` (post-cook Celebration loop & Option B directional transitions), `pasteRecipeParser.test.ts`, `StudioFastStart.test.tsx`, `GroceryListModal.test.tsx` (`+ Add Paired Dish`), `themes.test.ts` (6 themes incl. `cream`), `AppNavbar.test.tsx` (`CulinaryLogo`), `page.test.tsx`, and `editor/page.test.tsx`.
- Automated E2E (Playwright — `npm run test:e2e:full`, **52/52 specs passing** across `mobile-375` & `desktop-1440`, zero LLM tokens): Covers Library `View Recipe` + `SwitchRecipeConfirmDialog` + Starter `Remix as My Version`, `Quick Rava Upma` `+ Add Paired Dish: Madras Filter Coffee` + clickable pairing chip navigation, Studio 3-Path Fast Start plain-text parsing, `🔒 My Kitchen Note (Only You)` private save persistence, and all 6 themes incl. `Cream & Chef Orange`.

## 🧪 Always-Maintained Manual QA Checklist (4 Items Remaining — Also In-App under `Explore ▾` → `🧪 Manual QA`)
Only tests that genuinely require physical iOS/Android hardware, live OAuth/cloud quotas, or human ears remain here:
1. **iOS Safari Mic (`.m4a`) & Audible Chimes Beside Kitchen Noise** — iOS `.m4a` hardware codec & audible speaker volume beside a stove.
2. **Live Google Sign-In & Cross-Device Firestore Cloud Sync** — Live Google OAuth popup + Firestore sync between 2 devices.
3. **Live Spoken Tamil/Tanglish Accuracy & Blind `/voice-lab` Rating** — Real Gemini/Groq/Sarvam ratio extraction quality & human blind rating.
4. **Physical Phone PWA Install, Notch Safe-Areas & OS Screen Dim** — iOS "Add to Home Screen" / Android "Install App", notch/home-bar padding & 2m idle screen lock.

