# 🔄 Session Handoff & Exact Continuation State

> **LATEST UPDATE (for the next Claude session) — read this block first; older sections below may be stale.**

## 0. Current state (2026-12-28)
- **Active Branch**: `main` (merged `feature/progressive-ui-declutter` + `375×812` alignment fixes cleanly via fast-forward).
- **Progressive Disclosure ("Show Buttons Only When Required") + Mobile Alignment Fixes**:
  - `AppNavbar.tsx`: Kept crisp 4-tab mobile/desktop nav (`Cook Mode`, `Noter Studio`, `Library`, `What to Cook`), removed global Wake Lock & standalone `+ New Recipe` (kept `New Recipe (Blank Draft)` in Quick Switcher + conditional `navbar-voice-task-pill`).
  - Cook Mode (`src/app/page.tsx`, `HomeFeatureMatrix.tsx`): Defaults mobile `<640px` after mount to **One Step at a Time** (`stepDisplayMode = 'one_by_one'`); keeps `🎯 Focus Mode` + right-aligned `⋯` (`More recipe actions`: Grocery List, Edit in Noter, Favorite, Print/PDF, Minimize Header, `Escape` close); consolidates EN/தமிழ்/हिंदी + Metric/US + Taste Tuning into unified `🌐 EN · g · Normal ▾` drawer chip; single-row collapsed Feature Matrix banner + clean non-orphaned time bullets.
  - Focus Mode (`GuidedCookingModal.tsx`): Clean 2-button footer (`⬅ Previous`, `✓ Complete & Next ➡`) + header `Wake Word`, `Voice Control`, `Exit`; tucked `Screen Awake`, `Mark Done`, `Next (Skip)`, and 10-step jump strip into tap-to-open `Step X of Y ▾` drawer.
  - Noter Studio (`src/app/editor/page.tsx`): Defaults mobile `<640px` after mount to **One-at-a-Time** (`authoringMode = 'guided'`); header keeps `🎙️ AI Voice` + `🚀 Publish & Cook` + `⋯ More` (Live Preview, Split Preview, Load Demo Data, Clear All, Reader); sticky HUD appears only after `#phase-tab-bar` scrolls past navbar (`tabBottom <= 58`); paired `+ Block` & `Ingredients` cleanly; single-row mobile bottom Wizard Navigation (`← Back` / `🚀 Save & Cook`); progressive-disclosed `StepCard`, `BlockPanel`, and block ingredient controls.
  - What to Cook (`src/app/what-to-cook/page.tsx`, `WhatToCookModal.tsx`): Removed duplicate background wrapper buttons on `/what-to-cook`; each dish card highlights 1 primary CTA (`🎯 Start Cooking (Focus)`) with `📝 Noter Studio` inside per-card `⋯` menu, and clean wrapped time bullets.
  - Manual & Workaround QA (`HomeFeatureMatrix.tsx`, `featureCatalog.ts`, `e2e/device-and-workarounds.spec.ts`): Added in-app `🧪 Manual QA (4)` tab tracking genuine physical-device/live-cloud checks (`localStorage` persisted), after automating 5 hardware/browser workarounds in Playwright (WhatsApp clipboard + Print PDF, `<300 KB` WebP canvas compression, fake-mic `MediaRecorder` + `>3.2 MB` audio upload, `SpeechRecognition` + `WakeLock` + `AudioContext`, `/sw.js` + manifest icons).
- **Verified**:
  - `npx tsc --noEmit -p .` → **0 errors**
  - `npx jest --no-cache` → **55/55 suites, 424/424 tests pass**
  - `npm run test:e2e:full` (`next build` + `next start -p 3005`, zero LLM tokens) → **48/48 Playwright tests pass** (`24` specs × `mobile-375` & `desktop-1440`, 0 errors, 0 overflow) + live `375×812` production alignment verification
  - **Live DOM Button Audit (Before → After @ `375×812`)**: Cook Mode `58 → 34` total (`32 → 21` above fold), Focus Mode modal `~20 → 8` (`60%` cut), Studio Setup `78 → 24` total (`-69%`), Studio Prep Loaded `94 → 29` default / `44` Full View, What to Cook `27 → 23`.
- Backlog: **104/104 stories complete**.

## 0.2 Next tasks
1. Confirm live Vercel production rollout at `https://recipe-noter.vercel.app/`.
2. Add GitHub Actions CI workflow (`.github/workflows/ci.yml`) to auto-run `tsc`, `jest`, `next build`, and `npm run test:e2e` on every push/PR.
3. Production Vercel environment & live smoke test: configure real API keys (`GEMINI_API_KEY`, `GROQ_API_KEY`, `SARVAM_API_KEY`, `BLOB_READ_WRITE_TOKEN`, `CLOUDINARY_*`, `FIREBASE_*`, `UPSTASH_REDIS_*`) and run a live audio upload + blind `/voice-lab` benchmark on a real phone (iOS Safari + Android Chrome).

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
