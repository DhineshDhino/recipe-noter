# 🔄 Session Handoff & Exact Continuation State

> **LATEST UPDATE (for the next Claude session) — read this block first; older sections below may be stale.**

## 0. Current state (2026-12-24)
- Branch `main`, HEAD `b9f6604`. **All work below is UNCOMMITTED.** Per AGENTS.md §5.4, ask the user before `git commit` / `git push`.
- Verified after the final edits:
  - `npx tsc --noEmit -p .` → **0 errors (`TSC_OK`)**
  - `npx jest --no-cache` → **48/48 suites, 386/386 tests pass** (`task-497` + updated `recommendationEngine.test.ts` 16/16 pass)
  - `npm run build` → **Compiled successfully in 8.5s**, **16 routes** (adds `/api/ai/voice-to-recipe`, `/api/audio/blob-token`, `/api/recipes/[id]/translate`)
- **NOT verified:** live 375×812 browser pass. The browser subagent failed on an account quota error (`Individual quota reached`). Re-run it against `npm run build && npx next start -p 3001` (`next dev` panics in this sandbox). Checklist: What-to-Cook ✕ pinned top-right ≥44px; MP3 upload in Tamil AI + `/voice-lab`; sticky HUD on scroll; header collapse; EN/தமிழ்/हिंदी switch; Studio translate drawer + sticky HUD; no console/hydration errors.
- Backlog Stories 52–58, 76, 80, 84 are marked ✅ in `docs/Implementation_Backlog.md` (code + Jest; live browser pending). Initiative 18: Stories 91 & 92 (design-token migration + 4 selectable color themes in Profile modal) are now `✅ [COMPLETED]`; Story 93 (page wireframe refresh) remains `⏳ [PLANNED]`.
- **All P0/P1/P2 review items in `docs/UX_UI_Improvement_Plan.md` §1 are now closed.**

## 0.1 What changed this session
1. Mobile modal close buttons: 44×44 `shrink-0` (WhatToCook, Library, Grocery, Try, Profile, TamilVoice); WhatToCook Escape/backdrop close.
2. MP3 upload bug (4 root causes fixed): fake-timer Adai mock in `TamilVoiceNoteModal`, no upload on `/voice-lab`, MIME normalization (`normalizeAudioMimeType` in `apiHelpers.ts` incl. `audio/opus`, `audio/x-opus`, `audio/x-aac`, strict empty-MIME check), broken Gemini endpoint + Adai-only fallback in `benchmarkPipelines.ts` (now Interactions REST API, filename-derived fallback). New `/api/ai/voice-to-recipe`, `/api/audio/blob-token` (`@vercel/blob/client` direct upload for 3.2–5 MB clips), `voiceRecipeExtractor.ts`, promoted-combo (`Promote to Tamil AI`) on leaderboard.
3. Story 80: `firebase/authGuard.ts`, dynamic `firebase/auth` import in `firebase/client.ts` (Jest fetch crash fix), Firestore sync in `StoreProvider`, Cloudinary WebP upload, camera capture inputs.
4. Stories 52–54: `StickyCookingHud`, collapsible header, Studio sticky HUD. 55–58: `locales` schema, ta/hi mock data, `getLocalizedRecipe`, `RecipeTranslationDrawer`, `ollamaBatchTranslator` + `npm run translate:recipes`, `/api/recipes/[id]/translate`. 76: `substitutions.ts` + engine/UI integration.
5. Fresh-eyes review fixes (all closed): auth fails closed in production; empty `ALLOWED_CHEF_EMAILS` denied in production; translate route guarded + 200 KB cap; pre-parse `content-length` + base64 length guards + `500` server-fault responses; `AbortController` on modal close; always-on `demo-mode-banner` + demo confidence lowered to `40`; 401 appends friendly Google sign-in prompt; REST-based Upstash Redis durable rate limiter (`src/lib/rateLimit.ts`) with bounded pruned in-memory fallback wired into `voice-to-recipe` and `benchmark`; loopback-only Ollama SSRF guard (`isAllowedOllamaEndpoint`); `persistence: 'memory-mock'` labels on `/api/recipes` POST/PUT/DELETE; `criticalIngredientIds` guard + `effectiveMatchScore` (`0.5×` swap weight) in `recommendationEngine.ts`.
6. TypeScript & tests: fixed `EditorState` fixtures in `utils.test.ts` and added tests in `rateLimit.test.ts`, `substitutions.test.ts`, `ollamaBatchTranslator.test.ts`, `editorSlice.test.ts`, `recommendationEngine.test.ts`, `editor/page.test.tsx`, `src/app/api/audio/blob-token/route.test.ts`, `src/app/page.test.tsx`, and `src/store/recipeSlice.test.ts`.

## 0.2 Next tasks (priority)
1. Retry live `375×812` browser verification above once browser quota resets, then ask the user to approve a commit.
2. UX/UI V2 (Initiative 18, Stories 91–93, deferred): token migration, 4 selectable color themes, wireframe refresh — awaiting the user's theme choice.

---

> **For Incoming AI Agents (GPT / Claude / Gemini):** Read this file first before taking any action. It captures the exact git state, completed work, live `375×812` mobile Chrome test findings, locked-in architecture decisions, and immediate next steps.

---

## 1. Git & Branch State (CRITICAL)
- **Active Branch:** `main` (`bddcf96` — pushed to `origin/main` and deployed to Vercel production `https://recipe-noter.vercel.app/`).
- **Working Tree Status:** `docs/SESSION_HANDOFF.md` updated with live Vercel verification results (ask the user before `git commit` / `git push` per `AGENTS.md` Section 5.4).
- **Note on `.env.example`:** `.env*` is ignored by `.gitignore`, so `.env.example` exists locally on disk as a template and is untracked in `git status`.

---

## 2. Locked-In Architecture Decisions (Do Not Re-Litigate)
1. **100% Free, Zero-Credit-Card, Zero-7-Day-Pause Stack:**
   - **Hosting:** **Vercel Hobby** (`$0`, no credit card, native Next.js 16 App Router + Route Handlers, automatic HTTPS for mobile mic / Web Speech / Wake Lock, hard pause cap so overages never bill).
   - **Database & Auth:** **Firebase Cloud Firestore + Firebase Google Authentication (`Spark` free plan)** (`1 GiB` storage, `50k` reads/day, `20k` writes/day, `50k` MAUs, native `IndexedDB` offline cache, **never pauses after 7 days**).
   - **Raw Audio Vault (Initial R&D & Benchmarking):** **Vercel Blob (`1 GB` free on Hobby, zero 7-day pause)** — stores `.webm`/`.m4a` clips (~360 KB/min ≈ 2,000 clips) so recordings can be replayed across multiple decoders without storing raw audio blobs in Firestore (`1 MiB` doc limit).
   - **Step & Try Photos:** **Cloudinary Free Tier** (`25 credits/mo`, `<300 KB` client-side `<canvas>` WebP compression -> store only `res.cloudinary.com` HTTPS URLs in Firestore).
   - **Rejected Options (Explicitly Excluded):**
     - *Supabase:* Rejected because free tier projects pause after 7 days of inactivity.
     - *Firebase App Hosting & Cloud Storage for Firebase:* Excluded because both require upgrading to the Blaze pay-as-you-go plan with a credit card.
2. **Locked-In 3-Combination `/voice-lab` Benchmarking Arena (Epic 45, Stories 85–88):**
   - **Combo 1 (`gemini-direct`):** `Gemini 2.5 Flash` Direct Multimodal Audio -> Tamil Unicode + Tanglish + Structured `Recipe` JSON
   - **Combo 2 (`groq-lexicon-llama`):** `Groq Whisper Large V3 Turbo` + `Custom Tamil Culinary Word & Measure Converter` + `Llama 3.3 70B`
   - **Combo 3 (`sarvam-lexicon-gemini`):** `Sarvam AI Saaras (Indic/Tanglish STT)` + `Custom Tamil Culinary Word & Measure Converter` + `Gemini 2.5 Flash`
   - Built **together** inside this repo on `/voice-lab` (with direct query routing `/voice-lab?combo=1|2|3|blind` + `/voice-lab/leaderboard` + an optional `"🧪 Voice AI Lab"` button inside `UserProfileModal.tsx` so `/` stays uncluttered).
3. **Installed Plugins & Global Skills Note:**
   - **Vercel** and **Firebase** plugins are already installed globally.
   - Official Marketplace plugins **`antigravity-plugins-official/plugin/gemini-api`** and **`antigravity-plugins-official/plugin/chrome-devtools-plugin`** were identified for the roadmap (present via `<plugin-card>` if the user wants to install them globally; never install Marketplace plugins programmatically).
   - A reusable cross-project global plugin bundle (`~/.gemini/config/plugins/mobile-ai-web-toolkit/`) covering `mobile-pwa-responsive`, `speech-stt-benchmarking`, and `client-webp-media-upload` is planned if the user wants global non-project-specific skills authored.

---

## 3. What Is Already Implemented & Verified (`Stories 77, 78, 79, 80.1`)

### Implemented Files on `feature/mobile-pwa-phone-mvp`
- **PWA, Offline Shell & Vercel Readiness (Stories 77–79):**
  - `src/app/manifest.ts` + `src/app/manifest.test.ts` (standalone display, `#0E0F12` colors, `192`/`512`/maskable PNG + SVG icons)
  - `public/icons/icon.svg`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/apple-touch-icon.png`
  - `public/sw.js` (app-shell service worker) registered in production via `src/store/StoreProvider.tsx`
  - `src/lib/useNetworkStatus.ts` + `src/lib/useNetworkStatus.test.ts` (`📡 Offline — Saved Locally` pill in `AppNavbar.tsx`)
  - `src/app/layout.tsx` (`Viewport` export with `viewportFit: 'cover'`, `appleWebApp` metadata, `pb-24 md:pb-0` mobile bottom-bar clearance) & `src/app/globals.css` (`overflow-x: clip`, `touch-action: manipulation`)
  - `src/lib/env.ts` + `src/lib/env.test.ts`, `src/app/api/health/route.ts` + `src/app/api/health/route.test.ts`, `next.config.ts` (`images.remotePatterns`), and local `.env.example`
- **Simple Multi-Friend Login & Isolated Per-User Workspaces (Story 80.1):**
  - `src/lib/types.ts` (`UserProfile.authMethod`, `UserProfile.pin`, `Recipe.ownerId`, `Recipe.isCustom`)
  - `src/lib/utils.ts` (`getCombinedRecipes`)
  - `src/store/recipeSlice.ts` (`customRecipes`, `upsertCustomRecipe`, `deleteCustomRecipe`, `hydrateUserWorkspace`)
  - `src/store/editorSlice.ts` (`hydrateEditorWorkspace`)
  - `src/store/persistence.ts` + `src/store/persistence.test.ts` (backward-compatible `what2cook_redux_state_v1` plus isolated per-user snapshots `what2cook_user_workspace_v1:<uid>`, `KNOWN_USERS_KEY`, `createSimpleUserId`, `buildFreshWorkspaceForUser`, `resetUserWorkspaceSnapshot`)
  - `src/components/UserProfileModal.tsx` + `src/components/UserProfileModal.test.tsx` (Simple Friend Login with Name + optional handle/email + optional 4-digit PIN, 1-tap saved device profile switching, isolated stats, Reset My Data)
  - Connected `customRecipes` & `upsertCustomRecipe` in `src/app/editor/page.tsx`, `src/components/AppNavbar.tsx`, `src/components/RecipeLibraryModal.tsx`, and `src/components/WhatToCookModal.tsx`
- **Phone UI Responsive Overhaul (`360px–430px`):**
  - `src/components/AppNavbar.tsx`: mobile fixed 5-tab bottom nav bar, viewport-safe Recipe Switcher (`fixed inset-x-3`), compact mobile top bar, `Escape` key handler to close Recipe Switcher
  - `src/components/GlobalTimersBar.tsx`: raised above mobile bottom bar (`bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-4`)
  - `src/app/page.tsx` + `src/app/page.test.tsx`: thumb-friendly `−`/`+` Servings steppers, wrapped breadcrumbs & time breakdown, `2×2` Taste Tuning grids
  - `src/app/editor/page.tsx`: `2×2` Phase Tab Bar with visible labels on mobile, wrap-safe wizard footer
  - `src/components/GuidedCookingModal.tsx`, `TamilVoiceNoteModal.tsx`, `GroceryListModal.tsx`, `WhatToCookModal.tsx`, `RecipeLibraryModal.tsx`: `max-h-[88dvh]` scrollable modal sheets & safe-area insets
- **Updated Documentation:**
  - `docs/Implementation_Backlog.md` (Initiative 16 Epics 40–45, Stories 77–88; Stories 77–79 & 80.1 marked `✅ [COMPLETED]`, Stories 80–88 `⏳ [PLANNED]`)
  - `AGENTS.md` (inherited by `CLAUDE.md`), `README.md`, `docs/Modular_Recipe_Technical_Requirements.md`, `docs/Design_Theme_Requirements.md`, `docs/Test_Plan.md`

### Live Chrome Mobile Verification (`375×812`, `deviceScaleFactor: 2`, `isMobile: true`, `hasTouch: true`)
- **Important Local Testing Tip:** Inside Antigravity's terminal sandbox, `next dev` (Turbopack) fails on page load with a PostCSS worker IPC panic (`[project]/src/app/globals.css` -> `evaluate_webpack_loader failed`). To test live in Chrome reliably:
  1. Build with `npm run build` (requires `BypassSandbox: true` so `next/font/google` can fetch Geist fonts).
  2. Start production server with `npx next start -p 3001` (runs cleanly inside sandbox!).
- **What Passed Live at `375×812` on `http://localhost:3001/`:**
  - `GET /api/health` (`200 OK`) & `GET /manifest.webmanifest` (`200 OK`)
  - `0` console errors, `0` React hydration warnings
  - `scrollWidth === 375 === innerWidth` (`overflows: false`) across `/`, `/editor`, `Focus Mode`, `Profile`, `Library`, and `What to Cook` (`clipped: []`)
  - Servings `−`/`+` steppers (`4 -> 5 -> 4`, Raw Rice `100 g -> 125 g -> 100 g`), Taste Tuning `2×2` grids, Recipe Switcher (`left: 12, right: 363`), Focus Mode (`375×812` step card, timer, bottom nav)
  - Simple Friend Login (`Priya` + PIN `1234`) <-> `Chef Dhinesh` workspace isolation (`Priya Specials` isolated from Dhinesh; PIN challenge verified; `"Priya Rasam"` published in `/editor` appeared with `"My Recipe"` badge in `Library`)
- **Visual Bug Found in Screenshots & Immediately Patched (Needs 1 Quick Re-Verify Screenshot):**
  - In the live `375×812` screenshots, `"What 2 Cook"` overlapped `💡` Wake Lock by `5px` on `/` and significantly on `/editor` (`"New Recipe (D..."` widened the switcher), and `"Noter Studio"` / `"What to Cook"` truncated slightly in the bottom bar.
  - **Fix already applied in `src/components/AppNavbar.tsx`** (tighter `<sm` padding, `text-xs min-[400px]:text-sm` brand text, `max-w-[64px] min-[400px]:max-w-[92px]` switcher text, `text-[9.5px]` bottom tab labels, and `Escape` key handler for switcher). **Re-build + re-verify that top bar at `375×812` before committing.**

---

### ✅ Update (2026-12-11, Claude session): Navbar fix re-verified live at `375×812`
- `npm run build` passed (9/9 routes); verified via `next start -p 3001`.
- `/` and `/editor`: brand "What 2 Cook" right edge 121.5 ≤ 💡 left edge 138.6 (17px gap, **no overlap**); `scrollWidth 375 == innerWidth 375`.
- Bottom tabs: none truncated (Cook Mode 51/51, Noter Studio 56/56, Library 31/31, What to Cook 61/61, Tamil AI 35/35).
- `Escape` closing the Recipe Switcher: **inconclusive** (post-Escape snapshot shows it closed, but open-state wasn't confirmed). Jest covers nothing for this; quick manual check recommended.
- Worst-case label "New Recipe (Draft)" was not measured (a recipe was loaded in the test profile).
- ⚠️ **New known issue:** minified React error **#418 (hydration mismatch)** appears on `/` and `/editor` in production when localStorage holds a non-default persisted user/recipe (test profile was "Priya"). Cause: `src/store/store.ts` preloads `loadPersistedState()` at module load, so client first render differs from SSR (e.g. `AppNavbar` avatar/name, reader recipe title). Suggested fix: start the store with defaults and dispatch `hydrateUserWorkspace`/persisted state in a `useEffect` in `StoreProvider.tsx` (or gate persisted-dependent UI behind a `mounted` flag). Earlier run (fresh profile) showed 0 hydration warnings.
- **Still uncommitted** — awaiting explicit user approval to commit (`AGENTS.md` §5.4).

### ✅ Update (2026-12-17, Gemini session): Full `375×812` Live Verification & 3 Bug Fixes Complete
- **Hydration Fix Applied:** `src/store/store.ts` (`createStore(undefined, false)`) + `src/store/StoreProvider.tsx` (`useEffect` post-mount hydration).
- **3 Additional Bugs Found & Fixed During Full `375×812` Live Testing:**
  1. **`RecipeJourneyTimeline.tsx` & `RecipeTryModal.tsx`:** Moved `RecipeTryModal` and Compare Modal outside `<section className="... backdrop-blur-sm">` so `Community Discussion & Tips` no longer painted over `Save Try to Journal`, and added `max-h-[88dvh]` + `overflow-y-auto`.
  2. **`WhatToCookModal.tsx`:** Moved `getCurrentMealSlot()` into `useEffect` (defaulting SSR to `'anytime'`) to eliminate React `#418` hydration mismatch on `/what-to-cook`.
  3. **`src/app/page.tsx` (`StepTimer`):** Wired `StepTimer.handleStart` to dispatch `startGlobalTimer(...)` so starting a step timer mounts `GlobalTimersBar` above the mobile bottom bar.
- **Workspace Skills Added (`.agents/skills/`):** `business-analyst`, `mobile-pwa-verification`, `voice-benchmarking`, `free-tier-cloud-stack`, `local-dev-runbook`, `doc-updater`, `nextjs-redux-conventions` (7 total).
- **Automated Verification:** `npx jest --no-cache` (`26/26` suites, `310/310` tests) and `npm run build` (`9/9` routes) both pass cleanly.
- **Live Chrome `375×812` (`next start -p 3001`, `375x812x2,mobile,touch`) — ALL PASS (0 console errors):**
  - **Cook Mode (`/`):** Top navbar (`17.13px` gap on worst-case `"New Recipe (Draft)"`), bottom 5-tab bar (0 truncation), `−`/`+` steppers (`4 → 5 → 4`), `2×2` Taste Tuning, Recipe Switcher + `Escape`, Tamil script (`தமிழ்`), step checklist (`1/10 = 10%`), `GlobalTimersBar` sitting cleanly above bottom bar, `GroceryListModal` (0 clipped buttons, filter works), `RecipeTryModal` (`Save Try to Journal` saved `Try #1`), **0 `#418` errors**.
  - **Focus Mode (`🎯`) & Modals:** `Focus Mode`, `UserProfileModal` (`Priya` + PIN `1234` ↔ `Chef Dhinesh` workspace isolation), `Noter Studio` (`/editor` `2×2` phase tabs + publishing `Priya Rasam`), `Library` (`My Recipe` badge), `What to Cook` (modal + `/what-to-cook` route, **0 `#418` errors**), `Tamil AI`, `/api/health`, `/manifest.webmanifest`.
  - *(Remaining untested outside Chrome emulation: physical iOS/Android phone PWA install, Wake Lock, offline `sw.js`.)*
- **Ready to Commit:** Awaiting explicit user approval to commit on `main` (`AGENTS.md` §5.4) and proceed to **Epic 45 (`/voice-lab`)**.

### ✅ Update (2026-12-17, Live Vercel Production Verification — `bddcf96`):
- **Committed & Pushed to `main` (`bddcf96`):** Moved `firebase-tools` to `devDependencies`, added `firebase-app-config` to `.gitignore`, synced `StepTimer` 2-way with `GlobalTimersBar` in `src/app/page.tsx`, and hashed local tester PINs (`hashTesterPin`) in `src/store/persistence.ts` & `src/components/UserProfileModal.tsx`.
- **Vercel Deployment:** `dpl_4vbSvMvV7vEgF3Ezww3KJUyRszHu` (`READY`, production alias `https://recipe-noter.vercel.app/`).
- **Live Chrome `375×812` (`375x812x2,mobile,touch`) on `https://recipe-noter.vercel.app/`:**
  - `GET /api/health`: **HTTP 200** (`mode: "local"`, `capabilities: { firebase: false, cloudinary: false, gemini: false, groq: false }`).
  - `GET /manifest.webmanifest`: **HTTP 200** (`display: "standalone"`, 4 icon entries).
  - `/`: **0 console errors, 0 React `#418` hydration warnings**; 2-way `StepTimer` ↔ `GlobalTimersBar` sync (`Start` -> `Pause` -> `Dismiss`) passed; `RecipeTryModal` (`Try #2` saved) & `UserProfileModal` (`Maya` + PIN `4321`) passed.
  - `/editor`: **0 React `#418` errors** (1 aborted Next.js RSC prefetch `/?_rsc=...` `net::ERR_FAILED` during navigation).
  - `/what-to-cook`: **0 console errors, 0 React `#418` hydration warnings**.

## 4. Immediate Next Steps for the Incoming Agent

1. **Re-verify `AppNavbar.tsx` Fix + Commit Phone MVP (Step 1):**
   - Run `npx jest` and `npm run build` (`BypassSandbox: true`).
   - Start `npx next start -p 3001`, open `/` and `/editor` in Chrome at `375×812`, verify `"What 2 Cook"` no longer touches `💡` and bottom tab labels fit cleanly, then stop the server.
   - Ask the user for explicit approval (`AGENTS.md` Section 5.4) to commit on `feature/mobile-pwa-phone-mvp` (and optionally push/deploy to Vercel Hobby so friends can test on their phones).
2. **Build Epic 45 (`Stories 85–88`) — Integrated `/voice-lab` Benchmarking Arena:**
   - `Story 85`: `POST /api/audio/upload` (Vercel Blob `1 GB` audio vault + `<audio>` replay player)
   - `Story 86`: `src/lib/ai/culinaryWordConverter.ts` (Tamil/Tanglish dialect & traditional unit converter: *aazhakku*, *ulakku*, *tumbler*, *sittigai*, *kai alavu*)
   - `Story 87`: `src/lib/ai/benchmarkPipelines.ts` + `POST /api/ai/benchmark` + `/voice-lab` page (3 combos in parallel + `/voice-lab?combo=1|2|3|blind` + `"🧪 Voice AI Lab"` shortcut inside `UserProfileModal.tsx`)
   - `Story 88`: Blind A/B/C human rating cards, inline ground-truth correction (`computeWerAndCer`), and `/voice-lab/leaderboard` with batch replay on stored Vercel Blob clips
3. **Wire Remaining Cloud Sync (`Stories 80–84`):**
   - Firebase Google OAuth + `ALLOWED_CHEF_EMAILS` (`Story 80`), Cloud Firestore sync (`Story 81`), `firestore.rules` delegated to `firestore-rules-author` (`Story 82`), `<300 KB` WebP Cloudinary camera upload (`Story 83`), and promoting the winning `/voice-lab` pipeline into `TamilVoiceNoteModal.tsx` (`Story 84`).
