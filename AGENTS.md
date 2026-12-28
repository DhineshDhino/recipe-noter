<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# 🍳 What 2 Cook — Agent Guidelines & Repository Architecture

Welcome! This file serves as the operational guide and technical documentation for AI agents working in the `What 2 Cook` codebase.

> 📌 **Active Session Handoff (Read First):** See [docs/SESSION_HANDOFF.md](./docs/SESSION_HANDOFF.md) for the active branch (`feature/mobile-pwa-phone-mvp`), completed Phone MVP verification & `375×812` browser test notes, locked-in zero-pause cloud/benchmarking architecture, and immediate next tasks.

---

## 🚀 1. Project Overview & Vision

`What 2 Cook` is a **Smart Culinary Recommendation & Modular Recipe System** built for precision cooking and recipe authoring. It consists of multiple interconnected experiences:

1. **Core Reader Experience (Cooking Dashboard)** (`/`)
   - Interactive stove-side cooking view with automated yield scaling, ratio group validation, total time breakdown, phase ingredients accordions, step execution checklists, multilingual translations (English / Tamil / Hindi), and recipe notes & bookmarks.
2. **Recipe Noter Studio (CMS)** (`/editor`)
   - Step-by-step authoring organized into phases (**Setup → Prep → Rest/Passive → Cooking**). Authors can configure meal slots, dietary tags, cooking difficulty, centralized media photo pools, master ingredient registries, and keyboard-navigable autocomplete for cooking verbs and ingredients.
3. **Interactive Guided Focus Mode**
   - Step-by-step cooking cards with live countdown timers, Web Audio culinary chimes, voice commands ("Next", "Adutha", "Done", "Start Timer"), and before/after step photography.
4. **"What to Cook" Smart Recommendation Engine** (`/what-to-cook`)
   - Circadian meal slot recommendations (Breakfast, Lunch, Tea/Snack, Dinner, Late Night), granular time budget sliders, "No Soaking / 0m Rest" instant toggle, interactive pantry chip matcher, "Hero Ingredient" anchor, and "Buy 1-2 items" gap radar.
5. **Tamil Voice Note AI Onboarding**
   - Audio recording, dropzone uploader, dual-pane transcripts (Tamil Unicode + Tanglish), modular AI recipe extraction with confidence indicators, and 1-click Studio hydration.
6. **Smart Grocery List Aggregator**
   - Yield-scaled shopping lists grouped by aisle (`Grains & Lentils`, `Spices`, `Fresh Produce`, `Dairy & Oils`, `Pantry Staples`) with interactive check-offs, WhatsApp copy, and printable styling.

---

## 🛠️ 2. Tech Stack & Key Conventions

- **Framework**: Next.js 16 (App Router with Turbopack)
- **UI Library**: React 19 with Client Components (`'use client'`) for interactive views
- **State Management**: Redux Toolkit (`@reduxjs/toolkit` + `react-redux`)
  - `recipeSlice.ts`: Reader view, yield scaling, spice/sweet multipliers, pantry inventory, favorites, bookmarks, notes, language.
  - `editorSlice.ts`: Studio editor, meal slots, dietary tags, difficulty, media pool, blocks, editable steps, step metadata, ratio groups.
- **Styling**: Tailwind CSS v4 using modern obsidian tokens:
  - Base Canvas: `#0E0F12` (`bg-background`)
  - Elevated Surfaces: `#16171B` (`bg-card-bg`), `#1F2026` (`bg-card-elevated`), `#262730` (`bg-card-surface`)
  - Borders: `border-white/[0.08]` and subtle `#262732` (`border-subtle`)
  - Foreground Text: `#EDEDF0` (`text-foreground`), `#9496A1` (`text-text-muted`)
  - Accent: `#FF6D00` ("Modern Chef" warm orange / `text-accent`, `border-accent`) with glow states
  - Warning/Critical: `#EF4444` / `#FF3B30` (`text-warning`, `border-warning`)
  - Success/Timer Active: `#10B981` (`text-emerald-400`, `bg-emerald-500/15`)
- **Testing**: Jest + React Testing Library (`npx jest`) — comprehensive automated test suite (maintain 100% pass rate across all suites).
- **Planned \$0 Mobile & Cloud Stack (Initiative 16 — Zero Credit Card, Zero Pause Risk)**:
  - **Hosting**: Vercel Hobby (`$0`, no card, native Next.js 16 App Router + `/api/*` Route Handlers + HTTPS required for mobile mic/wake-lock).
  - **Auth & Database**: Firebase Authentication (Google Sign-In) + Cloud Firestore (`Spark` free plan — `1 GiB` storage, `50k` reads/day, `20k` writes/day, never pauses after 7 days, `persistentLocalCache` IndexedDB offline sync).
  - **Media & Audio Storage**: Cloudinary Free Tier (`res.cloudinary.com` WebP URLs via `<300 KB` client-side compression) for photos + **Vercel Blob (`1 GB` free on Hobby, zero 7-day pause)** for storing raw `.webm`/`.m4a` voice clips during initial `/voice-lab` benchmarking.
  - **AI Inference & Benchmarking**: 3-combination `/voice-lab` evaluator pairing **Google Gemini 2.5 Flash**, **Groq (`whisper-large-v3-turbo` + `llama-3.3-70b-versatile`)**, **Sarvam AI (`Saaras` Indic/Tanglish STT)**, and a deterministic **Tamil Culinary Word & Measure Converter** (`culinaryWordConverter.ts`).
  - **Mobile Delivery**: Installable Next.js PWA (`manifest.ts`, standalone viewport, `useScreenWakeLock`).

---

## 📁 3. File Map & Directory Structure

```
recipe-noter/
├── AGENTS.md                         # Agent guidelines & technical standards (this file)
├── README.md                         # Developer documentation & setup instructions
├── docs/
│   ├── Implementation_Backlog.md     # Agile source of truth (Initiatives 1–16, Epics 1–45, Stories 1–88)
│   ├── Modular_Recipe_Technical_Requirements.md # Schema & cloud/offline architecture spec
│   ├── Design_Theme_Requirements.md  # Obsidian theme, touch targets & mobile PWA UI spec
│   └── Test_Plan.md                  # Automated & manual test coverage matrix
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Reader View (Cooking Dashboard on '/')
│   │   ├── editor/
│   │   │   └── page.tsx              # Recipe Noter Studio (CMS on '/editor')
│   │   ├── what-to-cook/
│   │   │   └── page.tsx              # "What to Cook" Discovery Portal on '/what-to-cook'
│   │   ├── api/
│   │   │   └── recipes/
│   │   │       ├── route.ts          # REST API: GET catalogue (with ?q=), POST recipe
│   │   │       └── [id]/
│   │   │           ├── route.ts      # REST API: GET, PUT, DELETE single recipe
│   │   │           └── comments/route.ts # REST API: GET, POST recipe comments
│   │   ├── layout.tsx                # Root layout wrapped in Redux StoreProvider & AppNavbar
│   │   └── globals.css               # Tailwind v4 directives & theme custom colors
│   ├── components/
│   │   ├── AppNavbar.tsx             # Global sticky navigation, recipe switcher & modal triggers
│   │   ├── GlobalTimersBar.tsx       # Floating bottom parallel multi-timer HUD
│   │   ├── GuidedCookingModal.tsx    # Focus Mode step cards, timers, audio chimes & voice navigation
│   │   ├── InteractiveStepText.tsx   # Tappable in-step ingredient strike-through chips
│   │   ├── WhatToCookModal.tsx       # Circadian meal slots, pantry chip selector & time budget sliders
│   │   ├── MiseEnPlacePrepPanel.tsx  # Mise en Place General/Ingredients/Equipment cards
│   │   ├── ActiveCookingHeroCard.tsx # One-step hero card, timer scrubber, heat gauge
│   │   ├── TamilVoiceNoteModal.tsx   # Voice-to-recipe AI recording, dual transcripts & Studio load
│   │   ├── StepAutocompleteInput.tsx # Keyboard-navigable autocomplete for master ingredients & cooking verbs
│   │   ├── MediaPoolManager.tsx      # Centralized photography bin & pool photo manager
│   │   ├── GroceryListModal.tsx      # Scaled shopping list grouped by aisle with WhatsApp copy
│   │   ├── RecipeLibraryModal.tsx    # Recipe catalogue modal with search, tags & 1-click switch
│   │   ├── RecipeTryModal.tsx        # Cooking try logger & micro-tweaks modal
│   │   ├── RecipeJourneyTimeline.tsx # Chronological cooking try history timeline
│   │   ├── RecipeDiscussionSection.tsx # Recipe comments & community Q&A section
│   │   └── UserProfileModal.tsx      # User profile, Google Sign-In & collections modal
│   ├── lib/
│   │   ├── types.ts                  # Core TypeScript interfaces (Recipe, MealSlot, RatioGroup, etc.)
│   │   ├── utils.ts                  # Pure math utilities, scaling, exportEditorToRecipe, playTimerChime
│   │   ├── recommendationEngine.ts   # Circadian time analyzer, pantry match % & ranking algorithms
│   │   ├── cookingTerms.ts           # Master culinary dictionary (~100 terms) & fuzzy search
│   │   ├── conversions.ts            # Density table, volume-to-weight math, vulgar fractions
│   │   ├── translations.ts           # Multilingual UI & ingredient dictionaries (en/ta/hi)
│   │   ├── whisperClient.ts          # Local Whisper STT client (loopback-guarded)
│   │   ├── recipeExtraction.ts       # Local Ollama transcript-to-recipe extraction
│   │   ├── useScreenWakeLock.ts      # Browser Screen Wake Lock API hook
│   │   ├── useVoiceNavigation.ts     # Web Speech API hands-free voice command recognition hook
│   │   ├── id.ts                     # Client-side unique ID generator
│   │   ├── mockRecipe.ts             # Anchor Adai recipe mock data
│   │   └── mockRecipes.ts            # Multi-recipe library (Adai, Paneer Butter Masala, Filter Coffee, Upma)
│   └── store/
│       ├── store.ts                  # Redux store configuration & localStorage persistence
│       ├── recipeSlice.ts            # Reader state slice, pantry items, favorites, notes, timers
│       ├── recipeSlice.test.ts       # Reader state unit tests
│       ├── editorSlice.ts            # Editor state slice, meal slots, dietary, media pool, blocks
│       ├── editorSlice.test.ts       # Editor state unit tests
│       └── StoreProvider.tsx         # React-Redux Provider wrapper component
│
├── (Planned — Initiative 16 Free Mobile Cloud Stack & Voice Lab)
│   ├── firestore.rules               # Authored exclusively via `firestore-rules-author` subagent
│   ├── src/app/api/media/sign-cloudinary/route.ts # Signed Cloudinary WebP upload params
│   ├── src/app/api/audio/upload/route.ts          # Vercel Blob raw audio vault (1 GB free, zero pause)
│   ├── src/app/api/ai/voice-to-recipe/route.ts    # Production Gemini 2.5 Flash + Groq AI route
│   ├── src/app/api/ai/benchmark/route.ts          # Parallel 3-combo Voice Lab runner
│   ├── src/app/voice-lab/{page.tsx,leaderboard/page.tsx} # Blind A/B/C rating arena & leaderboard
│   └── src/lib/{imageCompression.ts,useVoiceRecorder.ts,firebase/*,ai/*}
```

---

## 🧪 4. Testing & Verification Requirements

- **Strict Test Rule**: Never declare success or mark a story completed without running `npx jest` and verifying a 100% test pass rate across all suites.
- **Run All Unit Tests**:
  ```bash
  npx jest
  ```
- **Targeted Test Execution**:
  ```bash
  npx jest src/lib/recommendationEngine.test.ts
  npx jest src/components/WhatToCookModal.test.tsx
  ```
- **Run Production Build Verification**:
  ```bash
  npm run build
  ```
- **Run Deterministic Browser E2E Suite (Zero LLM Tokens, `375×812` & `1440×900`)**:
  ```bash
  npm run test:e2e
  ```
- **Development Server**:
  ```bash
  npm run dev
  ```

---

## 📋 5. Agile Backlog & Workflow Rules

1. **Backlog Document**: `docs/Implementation_Backlog.md` is the project source of truth.
2. **Status Tracking**:
   - `⏳ [PLANNED]` -> `⏳ [IN PROGRESS]` -> `✅ [COMPLETED]`
3. **Planning & Execution Workflow**:
   - For non-trivial stories: Create an `implementation_plan.md` artifact, request user feedback, and create `task.md`.
   - Implement logic in Redux slices + components + unit tests.
   - Run verification via `npx jest` and `npm run build`.
   - Update `Implementation_Backlog.md` and generate `walkthrough.md`.
4. **Git Commit Confirmation Rule**:
   - **ALWAYS ask the user for confirmation before committing or pushing changes to git.**
   - Show the summary of changes and the proposed commit message, and wait for explicit user approval before running `git commit` or `git push`.

---

## ⚠️ 6. Common Gotchas & Best Practices

- **Redux Serializability**: Do NOT put non-serializable JavaScript `Date` objects inside Redux store state. Store timestamps as ISO 8601 strings (e.g. `"2023-01-01T00:00:00Z"`).
- **Client Components**: Pages and components using Redux hooks (`useSelector`, `useDispatch`) or React state must include `'use client';` at the top of the file.
- **React Hooks Order**: Always declare all hooks at the top level of components before any conditional early returns (`if (!isOpen) return null;`) to avoid hook mismatch errors during re-renders.
- **Pure Math Functions**: Keep scaling, ratio validation, time formatting, and recommendation math pure and decoupled from React render loops inside `src/lib/utils.ts` and `src/lib/recommendationEngine.ts`.
- **SSR & Hydration Hygiene**:
  - Never format dates with system locale like `toLocaleDateString(undefined, ...)`; always pass explicit deterministic locales like `toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })` to avoid SSR/client HTML diffs.
  - When rendering values that rehydrate from client-side storage (`localStorage` / Redux persistence), use a `mounted` state guard and `suppressHydrationWarning` on the dynamic text node to prevent React hydration errors.
- **Node vs Browser API Compatibility in Tests**:
  - Web Audio (`AudioContext`), Web Speech (`webkitSpeechRecognition`), and MediaDevices should be guarded with `typeof window !== 'undefined'` or mock fallbacks so unit tests run cleanly in Jest JSDOM environments.

---

## 🤖 7. Custom Skills & Agile Business Analyst Role

- **Business Analyst Skill (`.agents/skills/business-analyst/SKILL.md`)**:
  - Automatically activates whenever a new feature, bug report, or product requirement is proposed.
  - Formulates structured **Functional & Technical Questions** in a single combined prompt.
  - Translates aligned requirements into standard Agile user stories with Gherkin acceptance criteria.
  - Updates `docs/Implementation_Backlog.md` and roadmap tables with appropriate priority tags (`[MVP]`, `[POLISH]`, `[PERFORMANCE]`, `[POST-MVP]`).

---

## 🎨 8. Senior Front-End & Design System Standards

All components, modals, and layouts in this codebase must adhere strictly to these front-end conventions:

### 1. Multi-Tier Obsidian Color Palette & Elevation
Avoid flat `#121212` blocks. Use intentional surface elevations:
- **Base Canvas**: `#0E0F12` (`bg-background`)
- **Card Containers (Level 1)**: `#16171B` (`bg-card-bg`)
- **Elevated Surfaces / Modals (Level 2)**: `#1F2026` (`bg-card-elevated`)
- **Interactive Surfaces (Level 3)**: `#262730` (`bg-card-surface`)
- **High-Contrast Text**: `#EDEDF0` for primary headings/body, `#9496A1` for secondary metadata.

### 2. Hairline Translucent Borders (Never Opaque Gray)
- Never use heavy solid borders like `#333333` or `border-neutral-700`.
- Use translucent white alpha borders: `border-white/[0.08]` (default) and `border-white/[0.15]` (hover).
- Use `border-subtle` (`#262732`) for interior section dividers.
- Alpha borders automatically adapt to background colors and maintain crisp 1px delineation.

### 3. Unified Corner Radius Hierarchy
Follow this strict geometric scale across all components:
- **Major Containers & Modals**: `rounded-2xl` (16px)
- **Controls, Steppers, Inputs, Buttons**: `rounded-xl` (12px)
- **Mini-Tags, Progress Indicators, Badges**: `rounded-full` (9999px)

### 4. Stove-Side Touch Targets & Ergonomics
- Culinary apps are used hands-free or with messy fingers beside heat sources.
- **Minimum Interactive Hitbox**: 44×44px touch area for all interactive elements.
- **Ingredient & Step Rows**: Use `py-2.5 px-3 rounded-xl` with hover feedback (`hover:bg-white/[0.03]`). Avoid tiny `pb-1.5` text-only rows.
- **Control Bar Envelopes**: Standardize interactive toolbar controls (servings, unit toggles, time pills) to consistent heights (`h-9` or `py-1.5 px-3`).

### 5. Custom Scrollbars & Brand Text Selection
- Scrollbars must match dark theme styling (transparent track, subtle translucent thumb).
- Selection highlights must use brand accent orange (`::selection { background-color: rgba(255, 109, 0, 0.3); }`).

---

## ☁️ 9. Cloud, Mobile PWA & Free-Tier Guardrails

Follow these architectural invariants whenever implementing or modifying cloud, media, AI, or mobile PWA features:

1. **Zero-Card Service Boundary (Never Enable Blaze-Only Products):**
   - Do **not** configure **Firebase App Hosting** or **Cloud Storage for Firebase** — both require upgrading Firebase to the pay-as-you-go Blaze plan with a credit card.
   - Keep Next.js 16 hosting on **Vercel Hobby**, database & Google Auth on **Firebase Spark** (Firestore + Auth), photo CDN on **Cloudinary Free**, and AI inference on **Gemini 2.5 Flash** (with **Groq** fallback).
2. **Firestore `1 MiB` Document Limit & Zero Base64 Rule:**
   - Never persist `data:image/*` or `data:audio/*` base64 strings into Cloud Firestore or cloud-synced Redux slices.
   - Compress photos client-side (`<300 KB` WebP, max `1600px`) -> upload to Cloudinary -> store only the HTTPS `res.cloudinary.com` URL.
   - Store raw voice recordings (`.webm`/`.m4a`, ~360 KB/min) in **Vercel Blob (`1 GB` free, zero 7-day pause)** during `/voice-lab` benchmarking and store only the `audioUrl` + extracted Tamil Unicode, Tanglish transcript, and structured `Recipe` JSON in Firestore (never raw audio blobs inside Firestore).
3. **Firestore Security Rules Delegation:**
   - Never write or edit `firestore.rules` directly in the main agent. Always delegate rules authoring to the `firestore-rules-author` specialist subagent.
4. **Mobile Safari vs. Android Audio & PWA Quirks:**
   - Always probe `MediaRecorder.isTypeSupported(...)` (`audio/mp4` for iOS Safari vs `audio/webm;codecs=opus` for Android/Desktop Chrome) before recording.
   - Apply `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` padding to sticky bars (`AppNavbar`, `GlobalTimersBar`) for standalone Home-Screen mode.
   - Microphone capture, Web Speech API, and Screen Wake Lock require HTTPS in production (`https://*.vercel.app` or `localhost` in dev).
5. **Secret & Quota Hygiene:**
   - Keep `GEMINI_API_KEY`, `GROQ_API_KEY`, `SARVAM_API_KEY`, `BLOB_READ_WRITE_TOKEN`, and `CLOUDINARY_API_SECRET` strictly server-side (never prefix with `NEXT_PUBLIC_`).
   - Gate AI, media-signing, and recipe-write API routes behind Firebase ID token verification + `ALLOWED_CHEF_EMAILS`.
   - Always preserve graceful fallback to `mockRecipes` and `localStorage` when cloud environment variables are unset so `npx jest` and offline `npm run dev` continue to run out of the box with zero external dependencies.

