# Agile Implementation Backlog

This document breaks down the Modular Recipe System into a comprehensive, long-term product roadmap using a strict Agile hierarchy: **Initiative -> Epic -> Feature -> Story -> Task**.

> 📌 **Current Execution State & Branch Handoff:** Check [docs/SESSION_HANDOFF.md](./SESSION_HANDOFF.md) for active branch (`feature/mobile-pwa-phone-mvp`), live `375×812` Chrome verification details, and exact continuation steps across agents.

Every story is rated in terms of **[NECESSARY - MVP]** (critical for a complete, fully usable standalone MVP) versus **[FANCY - POST-MVP]** (enhanced AI/automation, advanced UI aids, or heavy infrastructure).

### 🗺️ Initiatives Overview & Status
| Initiative | Epics | Focus Area | Status |
| :--- | :--- | :--- | :--- |
| **Initiative 1** | Epics 1, 2, 3 | 🚀 Core Reader Experience & Math Validation | ✅ `[COMPLETED]` (Stories 1–7) |
| **Initiative 2** | Epics 4, 5, 6 | ✍️ Recipe Noter Studio (CMS), Autocomplete & Media Bin | ✅ `[COMPLETED]` (Stories 8–17) |
| **Initiative 3** | Epics 7, 8 | 💾 Data Persistence, REST APIs, Profiles & Notes | ✅ `[COMPLETED]` (Stories 18–21) |
| **Initiative 4** | Epics 9, 10 | 🌟 Hands-Free Voice Control & Smart Grocery Aggregator | ✅ `[COMPLETED]` (Stories 22–23) |
| **Initiative 5** | Epics 11, 12 | 🎮 Interactive Focus Mode, Timers & Taste Profiler | ✅ `[COMPLETED]` (Stories 24–26) |
| **Initiative 6** | Epic 13 | 🎙️ Voice-to-Recipe AI Onboarding (Tamil Speech-to-Text) | ✅ `[COMPLETED]` (Stories 27–32) |
| **Initiative 7** | Epics 14, 15, 16, 17 | 🍽️ **"What to Cook" — Recommendation & Pantry Match Engine** | ✅ `[COMPLETED]` (Stories 33–39) |
| **Initiative 8** | Epics 18, 19, 20, 21 | 📓 **Cooking Try Journal, Google OAuth, Community & 3-Tier Scope** | ✅ `[COMPLETED]` (Stories 40–45) |
| **Initiative 9** | Epics 22, 23 | 🕒 **Universal 'Anytime' Slots, Popover Alignment & Unisex Avatars** | ✅ `[COMPLETED]` (Stories 46–48) |
| **Initiative 10** | Epics 24, 25, 26 | ⚡ **3-Tier Criticality System & Multilingual Localization Engine** | ✅ `[COMPLETED]` (Stories 49–51) |
| **Initiative 11** | Epics 27, 28 | 📌 **Stove-Side Sticky HUD & Collapsible Header System** | ✅ `[COMPLETED]` (Stories 52–54) |
| **Initiative 12** | Epics 29, 30 | 🌐 **Whole-Recipe Multilingual Localization & AI Translation Engine** | ✅ `[COMPLETED]` (Stories 55–58) |
| **Initiative 13** | Epics 31, 32, 33 | 🎙️ **Live Voice Note Inference Engine & Async Kitchen Notifications** | ✅ `[COMPLETED]` (Stories 59–63) |
| **Initiative 14** | Epics 34, 35 | 🍳 **Pro Culinary Stainless & Neon Orange Command Center UI (Experimental)** | ✅ `[COMPLETED]` (Stories 64–67) |
| **Initiative 15** | Epics 36, 37, 38, 39 | 🛠️ **Essential Stove-Side Kitchen Ergonomics & Utility Engine** | ✅ `[COMPLETED]` (Stories 68–75; Story 76 Planned) |
| **Initiative 16** | Epics 40, 41, 42, 43, 44, 45 | 📱 **Free Mobile Cloud Stack & Voice AI Lab — Installable PWA, Vercel Hosting/Blob Audio Vault, Firebase Spark DB/Auth, Cloudinary & 3-Combo Voice Benchmarking** | ✅ `[COMPLETED]` (Stories 77–79, 80.1 & 85–88 Done; 80–84 Planned) |
| **Initiative 17** | Epic 46 | 🧭 **First-Timer Onboarding: Project Mission/Vision & Homepage Interactive Feature Matrix (`/`)** | ✅ `[COMPLETED]` (Stories 89–90) |
| **Initiative 18** | Epic 47 | 🎨 **UX/UI V2 — Wireframe Refresh \& Selectable Color Themes** | ✅ `[COMPLETED]` (Stories 91–93) |
| **Initiative 19** | Epics 47–49 | 🍲 **UX V3 — Library View/Ownership Model, Fast Start, Combo Grocery, Cream Theme, Food Logo & Motion** | ✅ `[COMPLETED]` (Stories 94–101) |
| **Initiative 20** | Epic 50 | ♿ **WCAG AA Accessibility, Keyboard Navigation & Semantic Audit** | ✅ `[COMPLETED]` (Stories 102–106) |
| **Initiative 21** | Epics 51–53 | ✨ **First-Time UX Polish, Guest Kitchen, Sticky Sidebar & Mobile Ergonomics** | ⏳ `[IN PROGRESS]` (Stories 107–117) |

---

# 🚀 INITIATIVE 1: The Core Reader Experience
**Goal:** Deliver a flawless, mathematically sound, and interactive viewing experience for the end-user (the cook).

## Epic 1: Project Setup & Core Foundation
**Goal:** Establish the technical foundation and baseline design system.

### Feature 1.1: Project Foundation
#### Story 1: Initialize Framework & State Management [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Scaffold the Next.js project with Tailwind CSS configured for the "Modern Chef" theme, and set up Redux Toolkit.
**Tasks:**
- Task 1: Setup Next.js application & routing.
- Task 2: Configure Tailwind CSS for native Dark Mode (`#121212` background, `#FF6D00` accent).
- Task 3: Setup Redux Toolkit store and initialize with `mockRecipe`.

### Feature 1.2: Design System & Base Components
#### Story 2: Implement Typography & Base UI Components [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Create the core reusable UI components following the design theme.
**Tasks:**
- Task 1: Configure modern sans-serif font (Inter) and tabular fonts.
- Task 2: Build reusable `<BlockCard>` component.
- Task 3: Write component unit tests.

---

## Epic 2: The Dashboard UI Shell
**Goal:** Build the primary user interface separating offline prep from stove-side cooking.

### Feature 2.1: Multi-Column Dashboard
#### Story 3: Responsive Multi-Column Layout [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Build the main dashboard layout.
**Tasks:**
- Task 1: Implement desktop two-column CSS grid.
- Task 2: Implement mobile vertical stacking layout.

#### Story 4: Render Component Blocks & Atomic Steps [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Iterate through Redux state to render component blocks into the UI.
**Tasks:**
- Task 1: Render ingredient lists within block accordions.
- Task 2: Render atomic steps sequentially.
- Task 3: Implement warning styles for "Critical" steps.

### Feature 2.2: Dashboard UI Polish
#### Story 4.1: Total Time Header & Phase Split [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Display the overall total time required, split into phases.
**Tasks:**
- Task 1: Write useMemo math to calculate total time across blocks.
- Task 2: Build the UI header elements.

#### Story 4.2: Ingredient Accordions [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Add collapsible accordions to manage ingredient display.
**Tasks:**
- Task 1: Build a global accordion for overall phase ingredients.
- Task 2: Build local accordions inside specific blocks.

#### Story 4.3: Human-Readable Time Formatting [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Convert raw minute values into "Hours and Minutes".
**Tasks:**
- Task 1: Create `formatTime(mins)` pure function utility.
- Task 2: Apply formatting globally.

---

## Epic 3: Relational Ratio Engine
**Goal:** Mathematically sound scaling engine for global yields and strict ratio validation.

### Feature 3.1: Yield & Scaling Engine
#### Story 5: Global Yield Scaling [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Scale ingredient quantities globally based on a "Servings" input.
**Tasks:**
- Task 1: Add a global "Yield" input.
- Task 2: Write pure math function `calculateScaledQuantity`.
- Task 3: Add `setTargetYield` Redux action.
- Task 4: Connect scaling math to UI components.

#### Story 6: Strict Ratio Group Validation [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Enforce independent ratio math defined in the `ratioGroups` registry.
**Tasks:**
- Task 1: Create reducer to flag "Ratio Mismatch" on manual overrides.
- Task 2: Build UI prompt ("Auto-scale Group" vs "Confirm Break").
- Task 3: Implement dispatch actions for auto-scaling sister ingredients.

---

# 🏗 INITIATIVE 2: Recipe Authoring & Content Management (CMS)
**Goal:** Provide a sequential, step-by-step noter interface for chefs to input, structure, and edit modular recipes organized into three distinct phases: **Prep → Rest/Passive → Cooking**.

## Epic 4: Step-by-Step Recipe Noter
**Goal:** A sequential step entry UI organized into three cooking phases — no drag-and-drop; the noter adds steps in order, one at a time, within the correct phase.

### Feature 4.1: Three-Phase Recipe Structure
#### Story 7: Phase Tab Navigation & Step Entry [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Build the core noter interface with three distinct phase tabs (Prep, Rest/Passive, Cooking). The noter selects a phase, then adds steps sequentially within it.
**Tasks:**
- Task 1: Build phase tab bar UI (Prep Phase | Rest/Passive Phase | Cooking Phase) with active state styling.
- Task 2: Build the "Add Step" form — a single-line text input with an "Add" button that appends a new `AtomicStep` to the active phase's step list.
- Task 3: Display the ordered list of steps within each phase as numbered cards.
- Task 4: Allow inline editing of existing steps (click to edit, blur/enter to save).
- Task 5: Allow step deletion with confirmation.

#### Story 8: Step Metadata Entry [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Allow the noter to attach structured metadata to each step (duration, heat, criticality), and control whether the duration scales with recipe servings (yield).
**Tasks:**
- Task 1: Build collapsible "Step Details" panel per step card (duration input, yield-dependent toggle).
- Task 2: Add heat/temperature hybrid input (Intensity dropdown: Low/Medium/High + optional precision °C field).
- Task 3: Add "Mark as Critical" toggle that visually flags the step with a warning style.
- Task 4: Connect yield-dependent duration scaling to the Reader View so step timers and block times scale with servings.

#### Story 8.1: Step Visual Media & Stage Guidance [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Enable recipe authors to attach reference photos to steps and configure whether each photo shows the process in action (**While Cooking 👨‍🍳**) or the finished target outcome (**After Step ✨**). Render visual reference cards stove-side with a lightbox modal.
**Tasks:**
- Task 1: Update `AtomicStep` and `EditableStep` schemas with `StepImage` and `StepImageStage` (`'while_cooking' | 'after_step'`).
- Task 2: Build Redux reducers (`addStepImage`, `removeStepImage`, `updateStepImage`) and export mapper.
- Task 3: Build step image manager in the Editor with URL input, presets, caption, and stage selector.
- Task 4: Build stove-side visual reference cards with stage badges and click-to-zoom Lightbox modal in Reader view.

#### Story 8.2: Centralized Recipe Media Pool & Step Assignment [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Allow authors to batch upload/dump all recipe cooking photos at once in the **Setup Phase** into a centralized **Media Bin (Photo Pool)**, and seamlessly drag & drop or pick photos from the pool into steps across Prep, Rest, and Cooking phases.
**Tasks:**
- Task 1: Create `PoolPhoto` schema and Redux reducers (`addPhotosToPool`, `removePhotoFromPool`, `updatePoolPhoto`) in `editorSlice`.
- Task 2: Build `MediaPoolManager` component with multi-file dropzone (`FileReader`), batch URL pasting, culinary presets, and usage indicators (`📌 Assigned` vs `⚡ Unassigned`).
- Task 3: Embed draggable quick Media Bin strip in step authoring phases.
- Task 4: Add 1-click "Pick from Media Bin" drawer and HTML5 drop target to `StepCard` and `AddStepForm`.

#### Story 9: Step Reordering Within Phase [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Allow the noter to reorder steps within a single phase using intuitive HTML5 Drag & Drop handles complemented by ↑ / ↓ arrow controls.
**Tasks:**
- Task 1: Add drag handle `⠿` and HTML5 drag & drop event handlers to step cards.
- Task 2: Add ↑ / ↓ arrow buttons on step cards.
- Task 3: Write Redux actions `reorderSteps`, `moveStepUp`, and `moveStepDown`.

### Feature 4.2: Block Management Within Phases
#### Story 10: Component Block Creation [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Within each phase, the noter can create named Component Blocks (e.g., "The Marinade", "The Tempering") to group related steps.
**Tasks:**
- Task 1: Build "Add Block" button within each phase tab.
- Task 2: Build block naming/renaming inline input.
- Task 3: Steps are added inside a specific block — display block → steps hierarchy.
- Task 4: Allow block deletion (warn if steps exist inside).

#### Story 10.1: Block Ingredient Authoring [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Allow authors to add, edit, and remove ingredients for each Component Block in the editor (quantity, unit, optional flag, and spice/sweet tags).
**Tasks:**
- Task 1: Build block ingredient form (Select from Master Registry, quantity, unit, optional toggle, tag buttons).
- Task 2: Display ingredient list within each block in the editor.
- Task 3: Write Redux actions `addBlockIngredient`, `updateBlockIngredient`, `removeBlockIngredient`.

#### Story 10.2: Recipe Equipment, Pairings & Version Metadata [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Allow authors to define required equipment, food pairings, and version metadata in the editor.
**Tasks:**
- Task 1: Build equipment checklist input (add/remove equipment items).
- Task 2: Build food pairings input (add/remove pairings).
- Task 3: Build version details input (Version Name, Author).

#### Story 10.3: Editor Wizard Flow & Metadata Tab [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Improve the editor UI by introducing a "Next" button wizard flow and moving Recipe Metadata (Version, Equipment, Pairings) into its own dedicated setup tab instead of cluttering the header.
**Tasks:**
- Task 1: Add a "Setup" (Metadata) phase to the `PHASES` tabs and Redux state.
- Task 2: Move the `RecipeMetadataForm` into the new Setup tab panel.
- Task 3: Add a "Next Phase" / "Previous Phase" navigation button below the active phase panel to allow stepping through (Setup -> Prep -> Rest -> Cook).

### Feature 4.3: Step ↔ Ingredient Association
#### Story 11: Link Ingredients to Steps [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** When writing a step, the noter can associate specific ingredients from the Master Registry to that step.
**Tasks:**
- Task 1: Build ingredient chip selector within each step's detail panel.
- Task 2: Show associated ingredients as inline chips/tags on the step card.
- Task 3: Redux logic to store `ingredientIds[]` on each `AtomicStep`.

### Feature 4.4: Relational Math Setup
#### Story 12: Ratio Group Builder [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Allow authors to bind ingredients into mathematical ratio groups.
**Tasks:**
- Task 1: UI to define ratio base (e.g., "1 part Rice : 0.5 part Dal").
- Task 2: Redux logic to generate `ratioGroups` schema arrays.

#### Story 12.1: Live Recipe Preview & Reader Sync [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Provide a "Live Preview" modal in the editor that renders the active edited recipe in the exact Reader View format, and allow syncing edited recipes into the main recipe store.
**Tasks:**
- Task 1: Write `exportEditorToRecipe` mapper utility.
- Task 2: Add "Preview Recipe" toggle/modal in the Editor header.
- Task 3: Allow loading edited recipe directly into the Reader View with instant sync.

---

## Epic 5: Smart Autocomplete Engine
**Goal:** Provide intelligent inline suggestions as the noter types step descriptions, powered by two sources: the recipe's Master Ingredient list and a built-in dictionary of common cooking terms.

### Feature 5.1: Ingredient Autocomplete
#### Story 13: Autocomplete from Master Ingredients [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** As the noter types in a step description, an autocomplete dropdown suggests matching ingredients from the Master Ingredient list.
**Tasks:**
- Task 1: Build autocomplete dropdown component (floating, keyboard-navigable, max 5 suggestions).
- Task 2: Implement fuzzy-match search against `masterIngredients[].defaultName` and translations.
- Task 3: On selection, insert the ingredient name into the step text and auto-associate the ingredient ID to the step.
- Task 4: Highlight matched ingredients in the step text with a distinct visual style.

### Feature 5.2: Cooking Term Autocomplete
#### Story 14: Built-in Cooking Terms Dictionary [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Suggest common cooking technique terms (frying, sauté, blanch, temper, fold, julienne, etc.) as the noter types.
**Tasks:**
- Task 1: Create a static dictionary of ~100 common cooking terms, organized by category.
- Task 2: Integrate cooking terms into autocomplete dropdown, visually distinguished from ingredients.
- Task 3: Allow the noter to add custom cooking terms to the dictionary.

### Feature 5.3: Unified Autocomplete UX
#### Story 15: Merged Suggestion Dropdown [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Combine ingredient and cooking term suggestions into a single, prioritized dropdown with clear visual grouping.
**Tasks:**
- Task 1: Design grouped dropdown sections: "🥘 Ingredients" and "🔥 Techniques" with section headers.
- Task 2: Implement trigger logic — autocomplete activates after typing 2+ characters.
- Task 3: Keyboard navigation (↑↓ to move, Enter/Tab to select, Esc to dismiss).
- Task 4: Mobile-friendly touch selection support.

---

## Epic 6: Master Ingredient Registry
**Goal:** A centralized database of ingredients to standardize units and translations, and to power the recipe authoring flow.

### Feature 6.1: Centralized Dictionary & Management
#### Story 16: Ingredient CRUD & Dynamic Management [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Interface to dynamically manage the recipe's master ingredient list (add custom ingredients with Tamil/Hindi translations, edit, delete).
**Tasks:**
- Task 1: Add `masterIngredients` to Editor Redux state with rich default pantry items.
- Task 2: Form to add new ingredients (ID, default name, localized translations like Tamil/Hindi).
- Task 3: List view in Setup tab with edit/delete capabilities and dynamic linking in block ingredients.

#### Story 17: Conversions & Translations Engine [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Store standard volume-to-weight conversions and advanced multi-language translation dictionary.
**Tasks:**
- Task 1: Implement volume-to-weight density ratios (e.g., 1 cup flour = 120g).
- Task 2: Implement dynamic key-value map for localized translations (e.g., Tamil, Hindi).

---

# 💾 INITIATIVE 3: Data Persistence & User Ecosystem
**Goal:** Save data permanently, support user accounts, and serve APIs.

## Epic 7: Backend API & Database
**Goal:** MongoDB schema setup and RESTful endpoints.

### Feature 7.1: Infrastructure & Schemas
#### Story 18: Mongoose Schemas & MongoDB [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Strict backend validation mapping to TypeScript interfaces.
**Tasks:**
- Task 1: Configure MongoDB URI and connection utility.
- Task 2: Build `Recipe`, `Ingredient`, and `User` Mongoose models.

### Feature 7.2: Data Access Layer
#### Story 19: RESTful Next.js Route Handlers [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Standard API for frontend consumption.
**Tasks:**
- Task 1: Build `GET /api/recipes`.
- Task 2: Build `POST /api/recipes`.

## Epic 8: Authentication & Profiles
**Goal:** Secure user accounts and personalized settings.

### Feature 8.1: Auth System
#### Story 20: User Authentication [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** NextAuth integration for login/signup.
**Tasks:**
- Task 1: Setup NextAuth with Google/Email providers.
- Task 2: Protect `/editor` routes with auth middleware.

### Feature 8.2: Personalization
#### Story 21: Favorites & Notes [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Let users save recipes and add private cooking notes.
**Tasks:**
- Task 1: Build "Add to Favorites" toggle.
- Task 2: Build private note text area per recipe.

---

# 🌟 INITIATIVE 4: Advanced Culinary Features
**Goal:** Push the boundaries of traditional recipe applications with smart tech.

## Epic 9: Hands-Free Kitchen Mode
**Goal:** Allow users to cook without touching their devices with dirty hands.

### Feature 9.1: Voice Control
#### Story 22: Voice Command Navigation [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Use Web Speech API for basic workflow control.
**Tasks:**
- Task 1: Implement SpeechRecognition for "Next Step" command.
- Task 2: Implement "Start Timer" voice trigger.

## Epic 10: Smart Grocery Planning
**Goal:** Convert required recipe yields into shoppable lists.

### Feature 10.1: Dynamic Shopping Lists
#### Story 23: Aggregate Grocery List Generation [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Auto-generate a grocery list based on the active target yield.
**Tasks:**
- Task 1: Write logic to aggregate identical ingredients across blocks.
- Task 2: Build "Export to PDF/Notes" functionality.

---

# 🎮 INITIATIVE 5: Interactive Cooking Experience
**Goal:** Transform the static recipe into a live, gamified execution checklist with real-time feedback.

## Epic 11: Interactive Workflow & State Tracking
**Goal:** Let the cook check off steps and track block-level progress in real time.

### Feature 11.1: Cooking Progress
#### Story 24: Step Checkboxes & Progress Tracking [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Allow checking off atomic steps with live block & global progress bars in Redux state.
**Tasks:**
- Task 1: Build checkbox UI and connect to `toggleStepCompleted` Redux action.
- Task 2: Calculate and display block-specific and overall recipe completion progress bars.
- Task 3: Provide a "Reset Progress" action for fresh cooking sessions.

#### Story 24.1: Step-by-Step Focus Cooking Mode [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** An immersive, distraction-free stove-side guided execution view launched via "🎯 Focus Mode". Presents one step at a time with large high-contrast typography, live step countdown timers, exact step ingredients, reference photos with stage tags, flexible navigation (Next without completing, Complete & Next, Mark Done toggle, and keyboard shortcuts `←`, `→`, `Space`, `Esc`), and a celebration completion screen.
**Tasks:**
- Task 1: Build `GuidedCookingModal` flattening all 3 phases (Prep, Passive, Cook) into ordered focus steps.
- Task 2: Implement integrated step countdown timer with dynamic duration yield scaling and audio chimes.
- Task 3: Display exact scaled ingredients for the active step/block.
- Task 4: Display reference photos with stage tags (While Cooking vs Expected Result) and lightbox preview.
- Task 5: Implement independent Next Step (browse without completing) and Complete & Next actions.
- Task 6: Add keyboard shortcuts (`ArrowRight` for Next, `Space`/`Enter` for Complete & Next, `ArrowLeft` for previous, `Escape` to exit).
- Task 7: Add cooking completion celebration screen with pairings and summary.

### Feature 11.2: Built-in Timers
#### Story 25: Step Duration Timers [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Clickable countdown timers for steps with defined durations, with audio and visual feedback.
**Tasks:**
- Task 1: Build interactive Step Timer controls (Start, Pause, Resume, Reset).
- Task 2: Build glowing visual countdown ring and timer display.
- Task 3: Implement Web Audio API chime sound & completion alert.

## Epic 12: Taste Profile Tuning
**Goal:** Let users independently adjust spice and sweetness tolerances without affecting global yield.

### Feature 12.1: Taste Profiles
#### Story 26: Tolerance Sliders (Spice/Sweetness) [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Interactive slider inputs that scale ingredients tagged with "spice" or "sweet" in real-time.
**Tasks:**
- Task 1: Create "Spice Level" and "Sweetness Level" UI sliders (50% to 200%).
- Task 2: Apply tolerance multipliers to tagged ingredients in scaling calculations.
- Task 3: Display visual taste badges (🌶️ / 🍯) next to scaled ingredients.

---

# 🎙️ INITIATIVE 6: Voice-to-Recipe AI Onboarding & Tamil Audio Parsing (Fancy)
**Goal:** Allow users to record or upload Tamil/Tanglish voice cooking notes and automatically convert them into structured modular recipes with human-in-the-loop validation and one-click editor population.

## Epic 13: Tamil Voice Note Ingestion & Assisted Recipe Extraction
**Goal:** End-to-end pipeline from Tamil voice recording to pre-filled Recipe Noter Editor form.

### Feature 13.1: Audio Ingestion & Capture
#### Story 27: Tamil Audio Upload & Microphone Recorder [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** In-app audio recorder and file uploader supporting Tamil voice notes (e.g. WhatsApp audio notes, `.m4a`, `.mp3`, `.wav`).
**Tasks:**
- Task 1: Build audio recording component with microphone permission handling, recording timer, and pause/stop controls.
- Task 2: Build audio file drag-and-drop uploader supporting common mobile voice memo formats.
- Task 3: Build compact audio player with waveform preview for playback during review.

#### Story 28: Tamil Speech-to-Text (STT) & Phonetic Transliteration Pipeline [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Transcribe Tamil speech into text with both Tamil Unicode script and English/Tanglish phonetic transliteration.
**Tasks:**
- Task 1: Connect to Whisper / Tamil Speech Recognition API service handler.
- Task 2: Generate dual-pane transcript (Original Tamil script + Romanized Tanglish).
- Task 3: Allow user to edit transcription text directly before sending to AI parser.

### Feature 13.2: AI Parsing & Modular Recipe Extraction
#### Story 29: AI Recipe Structure Extraction (Tamil/Tanglish -> Modular Recipe Schema) [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** LLM prompt pipeline that extracts recipe name, yield, equipment, ingredient amounts, phases (Prep, Rest, Cook), blocks, and atomic steps with duration/heat/criticality metadata.
**Tasks:**
- Task 1: Design structured JSON extraction schema prompt tailored to South Indian and Tamil culinary expressions (e.g., "தாளிப்பு" -> Tempering block, "ஊற வைக்கவும்" -> Rest/Soaking step, "வறுக்கவும்" -> Roast step).
- Task 2: Map Tamil ingredient names to Master Ingredient Registry (e.g. "பச்சை மிளகாய்" -> `ing_green_chilli`, "கடுகு" -> `ing_mustard_seeds`).
- Task 3: Extract implicit heat levels (e.g., "மிதமான தீ" -> Medium heat, "அதிக தீ" -> High heat) and step durations.

#### Story 30: Confidence Scoring & Ambiguity Highlighting [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Detect uncertain quantities, ambiguous time estimates, or untranslated ingredients, highlighting them for the human reviewer.
**Tasks:**
- Task 1: Highlight low-confidence parsed items in amber/yellow badges (e.g., "தேவையான அளவு உப்பு" -> "Salt to taste (as needed)").
- Task 2: Provide inline suggestion pills for ambiguous terms.

### Feature 13.3: Human-in-the-Loop Review & Editor Population
#### Story 31: Side-by-Side Audio & Transcript Review Interface [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Interactive human-in-the-loop review interface displaying original audio, synchronized transcript, and the extracted recipe draft side-by-side.
**Tasks:**
- Task 1: Build dual-column review modal: Left column shows audio player + transcript; Right column shows extracted recipe preview.
- Task 2: Allow the reviewer to edit, delete, or re-assign steps, blocks, and ingredients before accepting.
- Task 3: Provide "Accept Draft", "Re-parse Section", and "Cancel" buttons.

#### Story 32: Populate Editor Form & Final Review Confirmation [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Push the approved extracted recipe directly into the Recipe Noter Editor (`editorSlice`), populating all Setup, Prep, Rest, and Cook fields.
**Tasks:**
- Task 1: Write state hydrator dispatching `loadRecipeIntoEditor` with extracted data.
- Task 2: Seamlessly redirect the reviewer to `/editor` with their new recipe ready for final touches.
- Task 3: Display a success banner with option to test-cook immediately in the Reader View.

---

# 🍽️ INITIATIVE 7: "What to Cook" — Smart Culinary Recommendation & Pantry Match Engine
**Goal:** Answer the daily question *"What should I cook right now?"* by analyzing the time of day, active/passive time budgets, available pantry ingredients, "buy 1-2 missing items" gap calculations, hero ingredient filtering, and customizable scope (My Library vs Global Catalogue).

## Epic 14: Context & Time-Aware Meal Suggestions
**Goal:** Suggest recipes dynamically tailored to current time of day, circadian meal slots, and preparation/cooking time constraints.

### Feature 14.1: Time-of-Day & Meal Slot Intelligence
#### Story 33: Circadian Meal Slot Recommendation Engine [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Detect current local time and automatically suggest suitable recipes across meal slots (Breakfast, Lunch, Evening Snack/Tiffin, Dinner, Late Night), with manual slot override pills.
**Tasks:**
- Task 1: Build local time analyzer mapping hours to meal slots (`🌅 Breakfast [6-11 AM]`, `☀️ Lunch [11 AM-3 PM]`, `☕ Tea/Snack [3-7 PM]`, `🌙 Dinner [7-11 PM]`, `🌌 Late Night [11 PM-6 AM]`).
- Task 2: Tag recipes in registry with compatible meal slots (`mealSlots: ['breakfast', 'dinner']`).
- Task 3: Create one-click meal slot filter pill bar with live active slot highlighting.

### Feature 14.2: Time Budget & Phase Constraint Filtering
#### Story 34: Granular Phase Time Budget Sliders [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Filter recipes based on exact time constraints broken down into Active Prep, Passive Rest/Soaking, and Active Cooking.
**Tasks:**
- Task 1: Build dual slider / range input for Max Total Time, Max Active Cook Time, and Max Passive Rest Time.
- Task 2: Implement "Zero Rest Time" toggle (instantly filters out recipes requiring hours of soaking/fermenting like Idli/Adai when cooking on short notice).
- Task 3: Add quick-budget presets: `⚡ Under 15 Mins`, `⏱️ 30-Min Weeknight`, `🧘 Slow Weekend Project`.

---

## Epic 15: Pantry & Inventory Matcher ("Cook with What You Have")
**Goal:** Match available kitchen ingredients against recipe requirements, identify missing gaps, and surface "buy 1 or 2 items" opportunities.

### Feature 15.1: Pantry Inventory & Hero Ingredient Focus
#### Story 35: Pantry Multi-Select & "Hero Ingredient" Anchor [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Allow cooks to select the ingredients they currently have at home, or anchor recommendations around a primary "Hero Ingredient" they want to use up.
**Tasks:**
- Task 1: Build interactive Pantry Chip Selector with quick categories (Grains/Lentils, Vegetables, Dairy, Spices) and search.
- Task 2: Implement "Hero Ingredient" filter (e.g. "I want to cook with Paneer" or "Use up Raw Rice").
- Task 3: Save user's pantry state in local storage / Redux for zero-friction repeat visits.

### Feature 15.2: "Almost Ready / Buy 1-2 Items" Intelligence
#### Story 36: Missing Ingredient Gap & Quick-Buy Opportunity Radar [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Calculate pantry match percentage and highlight recipes where buying only 1 or 2 easily accessible ingredients unlocks the entire dish.
**Tasks:**
- Task 1: Compute match score: `(Available Ingredients / Total Required Ingredients) * 100`.
- Task 2: Classify missing ingredients into "Corner-Store Basics" (milk, eggs, curry leaves, coriander, ginger) vs "Specialty Ingredients".
- Task 3: Render prominent actionable cards: `"⚡ Buy 1 item (Curry Leaves) & cook this now!"` with 1-click "Add Missing Items to Grocery List" action.

---

## Epic 16: Scope & Deep Customization Filtering
**Goal:** Provide custom control over recipe sources (user library vs generic global catalogue), dietary preferences, and kitchen equipment.

### Feature 16.1: Discovery Source Toggle
#### Story 37: "My Cookbook Library" vs "Global Catalogue" Scope Switcher [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Allow cooks to toggle between searching only within their personal saved/authored recipes or exploring the broader global culinary catalogue.
**Tasks:**
- Task 1: Build Scope Switcher toggle: `📚 My Saved Library Only` vs `🌐 Global Recipe Catalogue`.
- Task 2: Filter recipe library state dynamically based on user auth/local recipe collection.
- Task 3: Provide a "Save to My Library" quick action on any global recipe match.

### Feature 16.2: Dietary, Equipment & Skill Tuning
#### Story 38: Deep Customization Matrix (Dietary, Equipment & Skill) [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Multi-dimensional filtering across dietary restrictions, available kitchen appliances, and cooking skill levels.
**Tasks:**
- Task 1: Add Dietary Filters (Vegetarian, Vegan, Gluten-Free, Jain / No Onion-Garlic, High-Protein).
- Task 2: Add Kitchen Equipment / Appliance Filters (Griddle/Tawa, Pressure Cooker, Instant Pot, Air Fryer, Mixer/Blender, Kadai/Wok).
- Task 3: Add Difficulty filter (Beginner, Intermediate, Master Chef).

---

## Epic 17: Interactive "What to Cook" Discovery Hub UI
**Goal:** Deliver a visually stunning, responsive discovery interface with real-time ranking and 1-click cooking launch.

### Feature 17.1: Discovery Portal & Interactive Decision Matrix
#### Story 39: "What 2 Cook" Portal UI (`/what-to-cook`) [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** A dedicated discovery view and interactive modal with visual criteria controls, real-time match rankings, missing ingredients pills, and instant launch into Focus Mode or Noter Studio.
**Tasks:**
- Task 1: Build `/what-to-cook` responsive route and modal accessible from top navigation bar.
- Task 2: Render ranked recommendation cards sorted by match percentage and contextual relevance.
- Task 3: Provide 1-click **"🎯 Start Cooking (Focus Mode)"** and **"📝 View in Noter"** action buttons.
- Task 4: Add "🎲 Surprise Me / Randomizer" button for indecisive moments.

---

# 📓 INITIATIVE 8: Cooking Try Journal, Google OAuth, Community & 3-Tier Scope
**Goal:** Empower cooks to record individual cooking iterations ("Tries & Tweaks") to track recipe evolution and taste outcomes, authenticate with Google/Gmail, participate in community recipe discussions, favorite community dishes, and search across a granular 3-tier scope (`My Authored`, `My Favorites`, `All Recipes`).

## Epic 18: Recipe Try Journal & Iterative Taste Enhancements ("Tries & Tweaks")
**Goal:** Provide an iterative cooking experiment log where cooks can record each attempt, the micro-tweaks made, and the resulting taste outcome.

### Feature 18.1: Cooking Attempt Logger & Sensory Feedback
#### Story 40: Cooking Try & Tweak Logger [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Enable cooks to log a new "Try" for a recipe, documenting specific ingredient/cooking tweaks, final photos, and sensory taste ratings.
**Tasks:**
- Task 1: Define `RecipeTry` interface (`id`, `recipeId`, `timestamp`, `yieldCooked`, `tweaksSummary`, `tasteNotes`, `rating`, `photos`, `authorId`).
- Task 2: Build `<RecipeTryModal>` to log a new attempt with micro-tweak diffs (e.g. `+10g Ginger`, `Reduced flame`, `Extra crispy`).
- Task 3: Render an expandable "Cooking Journey / Past Tries" timeline on the Recipe Reader View.

#### Story 41: Version Iteration Comparison & Taste Evolution [FANCY - POST-MVP] ✅ [COMPLETED]
**Description:** Side-by-side comparison of different cooking attempts to visualize how slight variations influenced the flavor profile.
**Tasks:**
- Task 1: Build comparative diff viewer highlighting changes in ingredient ratios vs taste scores across tries.
- Task 2: Allow 1-click promotion of a successful "Try" into a new official recipe version or overwrite active baseline.

---

## Epic 19: User Identity & Gmail / Google OAuth Authentication
**Goal:** Secure user identity and notebook data via Google/Gmail OAuth integration.

### Feature 19.1: Google Authentication & User Profile
#### Story 42: Google / Gmail OAuth Login & Profile State [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Seamless single-sign-on using Google OAuth for cloud recipe sync, personalized cooking notes, and author attribution.
**Tasks:**
- Task 1: Configure OAuth provider handler (NextAuth / Google OAuth 2.0).
- Task 2: Build `<AuthButton>` and `<UserProfileModal>` in the top navigation bar.
- Task 3: Sync user authored recipes, favorite bookmarks, and pantry inventory to user account in Redux and database.

---

## Epic 20: Community Discussions & Recipe Comments
**Goal:** Facilitate social learning where cooks can ask questions, share tips, and leave feedback on recipes.

### Feature 20.1: Recipe Comments & Cooking Discussions
#### Story 43: Community Comments & Cooking Tips Thread [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Dedicated discussion thread under each recipe for cooking questions, feedback, and substitute suggestions.
**Tasks:**
- Task 1: Define `RecipeComment` schema (`id`, `recipeId`, `authorName`, `authorAvatar`, `text`, `timestamp`, `likes`, `parentCommentId`).
- Task 2: Build `<RecipeDiscussionSection>` with comment authoring, replies, and helpfulness upvotes.
- Task 3: Integrate REST API handlers for `GET` and `POST /api/recipes/[id]/comments`.

#### Story 44: Universal Recipe Favoriting & Personal Collections [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Bookmark any recipe in the global catalogue into the user's personal favorites and curated collections.
**Tasks:**
- Task 1: Extend favorites system to differentiate between authored recipes and bookmarked community recipes.
- Task 2: Add one-click ❤️ favorite button across all recipe cards and reader headers.
- Task 3: Support custom tags/folders (e.g. "Sunday Brunch", "Quick 15-min Weeknights").

---

## Epic 21: Granular 3-Tier Search Scope for "What to Cook"
**Goal:** Refine the "What to Cook" recommendation engine to offer a 3-tier search scope.

### Feature 21.1: 3-Tier Search Scope Architecture
#### Story 45: 3-Tier Recommendation Scope (My Authored, My Favorites, All Recipes) [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Update the "What to Cook" matcher to support 3 distinct discovery tiers: 1) My Authored Recipes, 2) My Favorites (authored + bookmarked community recipes), and 3) All Recipes in the App.
**Tasks:**
- Task 1: Update `recommendationEngine.ts` `FilterOptions` with `scope: 'authored' | 'favorites' | 'all'`.
- Task 2: Update `<WhatToCookModal>` scope segmented pill bar with 3 tabs: `📚 My Authored`, `❤️ My Favorites`, and `🌐 All Recipes`.
- Task 3: Write comprehensive unit tests verifying 3-tier recommendation filtering.

---

# 🕒 INITIATIVE 9: Universal Time Slots, Popover Ergonomics & Unisex Identity
**Goal:** Add universal 'Anytime' meal classification, fix New Recipe popup alignment, and standardize on modern unisex chef avatars.

## Epic 22: Universal Time Slots & Meal Classification ("Anytime / All Day")
**Goal:** Enable all-day recipes and anytime snacks to be categorized and discovered flexibly.

### Feature 22.1: Anytime Meal Slot Integration
#### Story 46: Universal 'Anytime' Time Budget & Meal Slot Support [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Support `'anytime'` across types, recommendation engine, WhatToCookModal, editor Setup phase, and mock recipes.
**Tasks:**
- Task 1: Add `'anytime'` to `MealSlot` type union and metadata descriptions (`🕒 Anytime / All Day`).
- Task 2: Update `recommendationEngine.ts` to surface anytime recipes in both specific circadian slots and the dedicated Anytime filter tab.
- Task 3: Update `<WhatToCookModal>` and `/what-to-cook` page with the `🕒 Anytime` tab.
- Task 4: Add `anytime` pill to the Setup phase authoring tab in `/editor`.

---

## Epic 23: UI Alignment, Popover Polish & Unisex Identity
**Goal:** Perfect navbar popovers and ensure inclusive, modern unisex chef identity.

### Feature 23.1: Popover Alignment & Backdrop Overlay
#### Story 47: New Recipe Popover Alignment & Backdrop Overlay [BUGFIX / POLISH - MVP] ✅ [COMPLETED]
**Description:** Fix popup alignment, responsive positioning, and click-outside backdrop for New Recipe / Switcher dropdown.
**Tasks:**
- Task 1: Add click-outside backdrop overlay to `<AppNavbar>` recipe switcher popover so clicking outside smoothly dismisses it.
- Task 2: Fix dropdown positioning with responsive bounds (`right-0 mt-2 w-72 max-w-[calc(100vw-2rem)]`) to prevent off-screen shifting.
- Task 3: Enhance "➕ Blank Recipe Draft" button styling and visual alignment within the popup.

### Feature 23.2: Inclusive Unisex Avatar System
#### Story 48: Unisex Chef Identity & Neutral Avatar System [POLISH - MVP] ✅ [COMPLETED]
**Description:** Replace gender-specific stock avatars with modern, stylish unisex chef avatars across auth, journal, comments, and profile modal.
**Tasks:**
- Task 1: Replace all stock user/comment avatars in `recipeSlice.ts`, `UserProfileModal.tsx`, `RecipeDiscussionSection.tsx`, and API mock store with modern unisex chef avatars.
- Task 2: Update default fallback avatars to neutral chef iconography with high aesthetic polish.

---

# ⚡ INITIATIVE 10: 3-Tier Ingredient Criticality & Multilingual Localization Engine
**Goal:** Deliver 3-tier ingredient criticality (Critical Core ⚡, Standard Regular, Optional Garnish ✨) across Studio, Reader & Grocery Checklist, plus dynamic English/Tamil/Hindi localization.

## Epic 24: 3-Tier Ingredient Criticality System
**Goal:** Empower authors and cooks to distinguish non-negotiable structural ingredients from optional garnishes.

### Feature 24.1: Studio Criticality Authoring & State Management
#### Story 49: 3-Tier Criticality in Recipe Noter Studio & Reader View [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Enable 3-tier criticality selection in Noter Studio (`/editor`) and render distinct color-coded badges (`⚡ Critical` and `✨ Optional`) across Reader View (`/`) and Focus Mode (`GuidedCookingModal`).
**Tasks:**
- Task 1: Add `isCritical?: boolean` to `ScopedIngredient` and `EditableScopedIngredient`.
- Task 2: Add `setIngredientCriticality` action to `editorSlice.ts` supporting `'critical' | 'standard' | 'optional'` tiers.
- Task 3: Update `AddIngredientForm` and block ingredient chips in `/editor` with 3-tier selector pills and instant tier cycling.
- Task 4: Render `⚡ Critical` and `✨ Optional` badges across Reader ingredient accordions and Focus Mode step ingredient cards.

---

## Epic 25: Critical vs. Optional Smart Grocery Planning
**Goal:** Supercharge grocery checklist planning with criticality filtering and tagged exports.

### Feature 25.1: Filterable Grocery Checklist & Tagged Exports
#### Story 50: Grocery Checklist Criticality Filtering & Tagged WhatsApp Copy [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Allow cooks to filter shopping lists by `All Items`, `⚡ Critical Core`, and `✨ Optional Garnishes`, and export tagged checklists.
**Tasks:**
- Task 1: Add filter tabs (`All Items`, `⚡ Critical Core`, `✨ Optional`) to `GroceryListModal.tsx`.
- Task 2: Display `⚡ Critical` and `✨ Optional` pill badges on each aisle item.
- Task 3: Format WhatsApp/Clipboard copy with `[Critical]` and `[Optional]` tags.

---

## Epic 26: Reactive Multilingual Localization Engine
**Goal:** Provide instant, seamless UI and ingredient localization across English, Tamil (தமிழ்), and Hindi (हिंदी).

### Feature 26.1: Dual-Script Ingredient Names & UI Translation Dictionary
#### Story 51: Dynamic English, Tamil & Hindi Localization Engine [NECESSARY - MVP] ✅ [COMPLETED]
**Description:** Localize ingredient names (with primary native script + secondary English in brackets) and UI headings/buttons in real-time when switching languages.
**Tasks:**
- Task 1: Create `src/lib/translations.ts` with comprehensive UI dictionary for EN, தமிழ், and हिंदी.
- Task 2: Build `formatLocalizedIngredient` helper with dual-script fallback formatting (e.g. `துவரம் பருப்பு (Toor Dal)` / `तूर दाल (Toor Dal)`).
- Task 3: Enrich mock recipes with rich Tamil and Hindi translations.
- Task 4: Bind active language state to Reader View dashboard, phase headings, time metrics, and buttons.

---

# 📌 INITIATIVE 11: Stove-Side Sticky HUD & Collapsible Header System
**Goal:** Optimize stove-side viewport real estate with a sticky floating HUD on scroll and a manual collapsible header mode.

## Epic 27: Sticky Stove-Side Heads-Up Display (HUD)
**Goal:** Keep essential recipe controls, progress, and focus actions pinned when scrolling deep into preparation and cooking blocks.

### Feature 27.1: Reader View Sticky Floating Action HUD
#### Story 52: Sticky Stove-Side HUD on Scroll [MVP] ✅ [COMPLETED]
**Description:** When scrolling down past the main recipe header on Reader View (`/`), smoothly slide down a glassmorphism floating HUD pinning essential cooking controls.
**Acceptance Criteria (Gherkin):**
- **Given** the user is viewing a recipe on Reader View (`/`)
- **When** the user scrolls past the main recipe header (scroll offset > 240px)
- **Then** a sticky floating top HUD slides into view with backdrop blur (`backdrop-blur-md bg-card-bg/90 border-b border-border-subtle shadow-xl`).
- **And** the sticky HUD displays:
  - Recipe Name & Version badge
  - Servings scaler with quick `[-]` and `[+]` controls
  - Real-time cooking progress counter (`X/Y Steps Done`) with mini progress bar
  - `🎯 Focus Mode` quick action trigger
  - `▲ Top / Expand` scroll-to-top button
- **When** the user scrolls back to the top of the page
- **Then** the sticky HUD smoothly animates out of view without content layout shift.

**Tasks:**
- Task 1: Create `<StickyCookingHud>` component with responsive mobile/desktop layout.
- Task 2: Add scroll offset detection listener with cleanup and performance optimization.
- Task 3: Integrate with Redux state for `targetYield`, `completedStepIds`, and Focus Mode modal triggers.
- Task 4: Add responsive mobile styling to streamline icons on smaller screens (<640px).
- Task 5: Write unit tests in `src/components/StickyCookingHud.test.tsx`.

---

## Epic 28: Collapsible Header & Studio Navigation
**Goal:** Empower cooks to manually minimize top metadata for zero-distraction cooking and provide sticky phase navigation in Noter Studio.

### Feature 28.1: Reader Manual Header Collapse
#### Story 53: Collapsible Recipe Header & Compact Mode Toggle [POLISH - MVP] ✅ [COMPLETED]
**Description:** Allow users to collapse the recipe header metadata (description, author, version, taste tuning) into a compact bar with 1-click.
**Acceptance Criteria (Gherkin):**
- **Given** the user is on Reader View (`/`)
- **When** the user clicks the "▲ Minimize Header" button
- **Then** the header collapses into a sleek single-line summary with recipe name, servings, and "▼ Expand Header" toggle.
- **And** the preference is saved in Redux (`state.recipe.isHeaderCollapsed`) and persisted in `localStorage`.
- **When** the user clicks "▼ Expand Header"
- **Then** the full header with taste tuning and metadata expands smoothly with CSS transition.

**Tasks:**
- Task 1: Add `isHeaderCollapsed: boolean` state and `toggleHeaderCollapsed` reducer in `recipeSlice.ts`.
- Task 2: Update Reader View header in `src/app/page.tsx` with smooth collapse/expand animation and toggle button.
- Task 3: Add unit tests in `recipeSlice.test.ts` and `page.test.tsx`.

### Feature 28.2: Studio Editor Sticky Action Bar
#### Story 54: Studio Sticky Action & Phase Navigation HUD [POLISH] ✅ [COMPLETED]
**Description:** Provide a compact sticky top bar in Recipe Noter Studio (`/editor`) when editing long recipe phases.
**Acceptance Criteria (Gherkin):**
- **Given** the author is editing a recipe in Noter Studio (`/editor`)
- **When** the user scrolls down through multiple block steps
- **Then** a sticky bar remains pinned with `[Recipe Title]`, `[Phase Switcher Tabs]`, `[👁️ Live Preview]`, and `[💾 Save & Publish]`.

**Tasks:**
- Task 1: Add sticky top navigation container to `src/app/editor/page.tsx`.
- Task 2: Verify responsive layout on mobile/tablet viewports.
- Task 3: Add unit tests in `src/app/editor/page.test.tsx`.

---

# 🌐 INITIATIVE 12: Whole-Recipe Multilingual Localization & AI Translation Engine
**Goal:** Deliver scalable, multi-locale recipe storage and AI-powered on-the-fly translation so entire recipes (titles, steps, blocks, equipment, notes) translate seamlessly across English, Tamil, and Hindi.

## Epic 29: Whole-Recipe Multi-Locale Schema & Reactive Reader Localization
**Goal:** Expand recipe data structures to support rich language dictionaries and render full recipe translations in Reader & Focus Mode.

### Feature 29.1: Multi-Locale Schema & Localized Reader Hydration
#### Story 55: Multi-Locale Recipe Schema & Full Reader/Focus Mode Localization [MVP] ✅ [COMPLETED]
**Description:** Extend the `Recipe` schema with a `locales` dictionary (supporting `ta`, `hi`, and future languages) and wire Reader View (`/`) and Focus Mode (`GuidedCookingModal`) to reactively display translated Recipe Title, Version, Block Names, Step Instructions, and Equipment.
**Acceptance Criteria (Gherkin):**
- **Given** a recipe contains multi-locale definitions for `ta` (Tamil) or `hi` (Hindi) in `recipe.locales`
- **When** the user switches active language to `ta` or `hi` via the top navigation or reader toggle
- **Then** the Recipe Title, Version, Phase Block Titles, Step Instructions, Equipment, and Image captions dynamically update to the localized script in real-time.
- **And** if a specific step or block translation is missing in that language, the system gracefully falls back to the default language (English) without breaking.
- **And** Focus Mode (`GuidedCookingModal`) displays the localized step instructions with dual-script subtitle options.

**Tasks:**
- Task 1: Update `Recipe` and `ComponentBlock` TypeScript interfaces in `src/lib/types.ts` with `locales?: Record<string, RecipeLocaleData>`.
- Task 2: Enrich mock recipes (`Adai`, `Paneer Butter Masala`, `Filter Coffee`, `Upma`) with complete Tamil and Hindi translations in `locales`.
- Task 3: Update `RecipeStep` and `src/app/page.tsx` to resolve localized step texts and block names via helper `getLocalizedRecipeContent(recipe, language)`.
- Task 4: Update `GuidedCookingModal.tsx` to render localized step text in Focus Mode.
- Task 5: Write unit tests in `src/lib/translations.test.ts` and `src/app/page.test.tsx`.

---

## Epic 30: Studio AI Translation Assistant & On-Demand Engine
**Goal:** Empower authors to auto-translate recipes during authoring and provide dynamic translation for community recipes.

### Feature 30.1: Studio 1-Click AI Translation Assistant
#### Story 56: Studio 1-Click AI Recipe Translation & Multi-Language Review [POLISH - MVP] ✅ [COMPLETED]
**Description:** Add a "✨ Auto-Translate Recipe" feature in Recipe Noter Studio (`/editor`) allowing authors to generate, review, and edit Tamil and Hindi translations before publishing.
**Acceptance Criteria (Gherkin):**
- **Given** an author is authoring or editing a recipe in Noter Studio (`/editor`)
- **When** the author clicks "🌐 Auto-Translate (Tamil / Hindi)" in the Setup or Review tab
- **Then** the system automatically translates all block names, step texts, and equipment into the target language.
- **And** the author can toggle between language review tabs (`EN`, `தமிழ்`, `हिंदी`) to fine-tune and proofread the generated text.
- **And** clicking "Publish" saves the complete multi-locale payload into the recipe store.

**Tasks:**
- Task 1: Add `locales` state management and translation reducers to `editorSlice.ts`.
- Task 2: Build `RecipeTranslationReviewDrawer` component in `/editor`.
- Task 3: Integrate with translation utility to generate localized blocks and steps.
- Task 4: Write unit tests in `src/store/editorSlice.test.ts` and `src/app/editor/page.test.tsx`.

### Feature 30.2: Zero-Cost Local LLaMA Batch Translation Pipeline
#### Story 57: Zero-Cost Local LLaMA / Ollama Batch Translation Pipeline [TOOLING / PERFORMANCE - MVP] ✅ [COMPLETED]
**Description:** Build an offline batch translation CLI script (`npm run translate:recipes`) that connects to a local LLaMA instance (via Ollama on Apple Silicon / local GPU) to translate all recipes into Tamil (`ta`) and Hindi (`hi`) at $0 cost and save pre-computed strings directly into recipe JSON for 0ms runtime switching.
**Acceptance Criteria (Gherkin):**
- **Given** one or more recipes in `src/lib/mockRecipes.ts` or storage lack `locales.ta` or `locales.hi` translations
- **When** the developer runs `npm run translate:recipes` (or `npx ts-node scripts/translate-recipes.ts`)
- **Then** the script connects to the local Ollama API (`http://localhost:11434/api/generate` with model `llama3.2` / `qwen2.5` / `gemma2`)
- **And** sends structured culinary translation prompts preserving cooking measurements, timers, and step clarity.
- **And** writes the translated JSON schema (`name`, `versionName`, `prepBlocks`, `cookBlocks`, `requiredEquipment`) directly into the recipe's `locales` dictionary.
- **And** incurs exactly $0.00 in cloud API fees, providing 100% offline-ready 0ms client-side switching.

**Tasks:**
- Task 1: Create `scripts/translate-recipes.ts` batch runner script with Ollama integration and rate/error handling.
- Task 2: Add culinary system prompt template ensuring accurate Tamil & Hindi cooking terms.
- Task 3: Add `npm run translate:recipes` script to `package.json`.
- Task 4: Add unit/mock tests for the batch translation pipeline in `scripts/translate-recipes.test.ts`.

### Feature 30.3: Dynamic On-Demand Translation API
#### Story 58: Dynamic On-Demand Translation API & Local Cache [POST-MVP] ✅ [COMPLETED]
**Description:** Provide optional fallback on-the-fly translation for live user-generated recipes lacking pre-authored locales, caching results in `localStorage` to eliminate repeat requests.
**Acceptance Criteria (Gherkin):**
- **Given** a user views a custom recipe on Reader View (`/`) that lacks a `ta` or `hi` locale
- **When** the user switches language to `ta` or `hi`
- **Then** the app calls the `/api/recipes/[id]/translate` endpoint to translate the recipe text on-the-fly.
- **And** the translated result is cached in `localStorage` / client state for instant subsequent loads.

**Tasks:**
- Task 1: Create Next.js API route `/api/recipes/[id]/translate`.
- Task 2: Implement client-side translation caching layer in `recipeSlice.ts`.
- Task 3: Add loading skeleton states during dynamic translation.
- Task 4: Write unit tests in `src/app/api/recipes/[id]/translate/route.test.ts`.

---

# 🎙️ INITIATIVE 13: Live AI Voice Note Inference Engine & Async Kitchen Notifications
**Goal:** Upgrade voice-to-recipe capabilities from simulated mock transcripts to a live local Whisper + LLaMA inference pipeline with background processing and browser completion notifications.

> **Cloud & Mobile Deployment Note (See Initiative 16 / Epic 44):** Epics 31–32 describe an optional offline desktop Apple Silicon (`whisper.cpp` + `Ollama`) pipeline. For mobile and Vercel cloud deployments where `localhost` daemons are unreachable, the app uses **Story 84** (**Google Gemini 2.5 Flash Multimodal Audio API** as the primary \$0 cloud provider with **Groq Whisper/Llama** fallback).

## Epic 31: Full-Stack Live Audio Capture & Speech-to-Text Pipeline
**Goal:** Capture live microphone audio and transcribe Tamil/Tanglish speech with high precision.

### Feature 31.1: Live Audio Recording & API Route
#### Story 59: Live Audio Capture & Asynchronous Transcription API [MVP] ✅ [COMPLETED]
**Description:** Capture raw microphone audio in the browser via `MediaRecorder` API and stream to Next.js API route `/api/ai/transcribe-voice-note` for live transcription.
**Acceptance Criteria (Gherkin):**
- **Given** the user opens `TamilVoiceNoteModal.tsx` and clicks "Start Recording"
- **When** the user finishes speaking and clicks "Stop Recording"
- **Then** the browser captures the audio blob (`audio/webm` or `audio/wav`) and sends a `multipart/form-data` request to `/api/ai/transcribe-voice-note`.
- **And** the UI displays live processing progress stages (`🎧 Transcribing Speech` ➔ `🧠 Extracting Recipe Blocks`).

**Tasks:**
- Task 1: Integrate browser `MediaRecorder` in `TamilVoiceNoteModal.tsx` with fallback error states for microphone permission denial.
- Task 2: Create Next.js API route `/api/ai/transcribe-voice-note/route.ts`.
- Task 3: Add unit tests in `src/components/TamilVoiceNoteModal.test.tsx` and API route tests.

### Feature 31.2: Local Whisper STT Integration
#### Story 60: Local Whisper Speech-to-Text Engine (Tamil & Tanglish) [TOOLING / MVP] ✅ [COMPLETED]
**Description:** Connect the backend API route to a local Whisper instance (`whisper.cpp` / OpenAI-compatible endpoint on Apple Silicon) with Tamil culinary vocabulary prompts.
**Acceptance Criteria (Gherkin):**
- **Given** an audio recording in Tamil or Tanglish is submitted to the API
- **When** the API invokes local Whisper (`http://localhost:8000/v1/audio/transcriptions` with model `medium` or `large-v3`)
- **Then** it generates both raw Tamil script and Romanized Tanglish transcripts with word-level timestamps.
- **And** runs 100% locally with zero cloud API costs.

**Tasks:**
- Task 1: Build local Whisper connector in `src/lib/whisperClient.ts`.
- Task 2: Add culinary terminology initial prompt hints (`பச்சரிசி`, `துவரம் பருப்பு`, `தாளிப்பு`).
- Task 3: Write unit tests with mocked Whisper responses.

---

## Epic 32: LLaMA Structured Recipe Extraction & Validation
**Goal:** Transform raw conversational transcripts into structured, validated Recipe JSON.

### Feature 32.1: Local LLaMA Extraction Engine
#### Story 61: Local LLaMA Recipe Schema Extraction & JSON Sanitizer [MVP] ✅ [COMPLETED]
**Description:** Send the dual transcripts to local Ollama LLaMA (`llama3.2` / `qwen2.5`) with a strict schema prompt to extract phase blocks, ratio groups, ingredients, timers, and heat levels.
**Acceptance Criteria (Gherkin):**
- **Given** a raw Tamil and Tanglish transcript from Whisper
- **When** passed to local LLaMA with the `Recipe` system prompt
- **Then** LLaMA extracts structured JSON matching the `Recipe` interface with 100% valid TypeScript fields.
- **And** a schema sanitizer validates quantities, units, and ratios before returning to the frontend.

**Tasks:**
- Task 1: Create recipe extraction prompt template and parser in `src/lib/recipeExtraction.ts`.
- Task 2: Connect to Ollama API (`http://localhost:11434/api/generate`).
- Task 3: Write unit tests verifying schema adherence and edge-case handling.

### Feature 32.2: Multi-Model AI Backend Fallback
#### Story 62: Multi-Model Backend Config (Local Ollama vs. Cloud Gemini Fallback) [POLISH] ✅ [COMPLETED]
**Description:** Provide automatic fallback to free-tier Google Gemini 1.5 Flash Audio API if the developer/user does not have local Ollama/Whisper running.
**Acceptance Criteria (Gherkin):**
- **Given** local Whisper or Ollama is unreachable on `localhost`
- **When** a voice note is processed
- **Then** the backend automatically falls back to Gemini 1.5 Flash Audio API if an API key is provided.
- **And** provides a clear user status badge indicating model provider (`Local Whisper + LLaMA` vs `Gemini Cloud`).

**Tasks:**
- Task 1: Implement fallback provider logic in API route.
- Task 2: Add provider status indicator in `TamilVoiceNoteModal.tsx`.
- Task 3: Write unit tests for fallback transitions.

---

## Epic 33: Background Kitchen Processing & Web Notifications
**Goal:** Allow cooks to multitask freely while long voice notes process in the background.

### Feature 33.1: Asynchronous Processing & Browser Notifications
#### Story 63: Background Audio Processing & Browser Notification Alert [POLISH - MVP] ✅ [COMPLETED]
**Description:** Allow cooks to dismiss the modal or switch tabs while audio is transcribing, notifying them with an audio chime and native browser Web Notification once the recipe is ready to review.
**Acceptance Criteria (Gherkin):**
- **Given** a user records or uploads a multi-minute voice note
- **When** transcription begins and the user closes the modal or switches to another tab
- **Then** processing continues in the background without cancellation.
- **And** a non-intrusive floating progress badge appears in the top navigation bar.
- **When** the recipe extraction finishes
- **Then** the app plays a gentle culinary completion chime.
- **And** triggers a native browser Web Notification (`"🍳 Recipe Ready! Your voice note for 'Adai' has been processed. Click to review in Studio."`).
- **And** clicking the notification reopens the review modal or navigates to `/editor`.

**Tasks:**
- Task 1: Add background task state in Redux `recipeSlice.ts` (`activeVoiceTasks: Record<string, TaskStatus>`).
- Task 2: Implement browser Web Notification API permission request and dispatch helper.
- Task 3: Add audio chime completion sound and floating navbar progress pill in `<AppNavbar>`.
- Task 4: Write unit tests in `src/components/AppNavbar.test.tsx` and `src/components/TamilVoiceNoteModal.test.tsx`.

---

# 🍳 INITIATIVE 14: Pro Culinary Stainless & Neon Orange Command Center UI System (Experimental UX)
**Goal:** (Post-MVP Experiment) Explore an ultra-modern professional kitchen command center aesthetic with brushed stainless steel dark theme, categorized Mise en place panels, and an active cooking hero stepper with digital timer scrubbers.

### 🖼️ Design Reference & UI Mockup
![Pro Culinary Stainless & Neon Orange UI Reference](./assets/pro_culinary_stainless_ui_mockup.jpg)

## Epic 34: Metallic Dark Design System & Mise en Place Layout
**Goal:** Introduce stainless steel & titanium dark tokens and structured 3-category prep organization.

### Feature 34.1: Stainless Steel & Titanium Design System
#### Story 64: Stainless Steel & Titanium Dark Theme Tokens [EXPERIMENT - POST-MVP] ✅ [COMPLETED]
**Description:** Implement carbon brushed steel metallic textures (`#16171a` / `#1e2024`), metallic card borders (`#2a2d34`), and neon chef orange glow tokens (`#FF6D00`).
**Acceptance Criteria (Gherkin):**
- **Given** the user is viewing the dashboard in Pro Culinary Theme mode
- **When** the page renders
- **Then** the background displays brushed stainless titanium surfaces with dark radial gradient highlights and neon orange active accents.

**Tasks:**
- Task 1: Add custom Tailwind CSS tokens for metallic gradients and neon orange glow.
- Task 2: Add theme toggle support in settings/navbar.

### Feature 34.2: Structured Mise en Place Prep Panel
#### Story 65: Categorized Mise en Place Prep Panel (General / Ingredients / Equipment) [EXPERIMENT - POST-MVP] ✅ [COMPLETED]
**Description:** Restructure prep steps on the left pane into 3 distinct sections (`GENERAL`, `INGREDIENTS`, `EQUIPMENT`) with scaled metrics, time badges, and culinary icons.
**Acceptance Criteria (Gherkin):**
- **Given** a recipe has prep tasks and equipment setup
- **When** rendered in the left column
- **Then** items are grouped under `GENERAL` (prep checklist with times), `INGREDIENTS` (scaled weights with ingredient category icons), and `EQUIPMENT` (tool temperatures and status).

**Tasks:**
- Task 1: Build `<MiseEnPlacePrepPanel>` component with 3 sub-groupings.
- Task 2: Write unit tests in `src/components/MiseEnPlacePrepPanel.test.tsx`.

---

## Epic 35: Active Cooking Hero Stepper & Live Precision HUD
**Goal:** Create a high-focus single-step execution stepper with embedded photography, digital countdown scrubber, and precision temperature gauges.

### Feature 35.1: Active Step Focused Hero Stepper
#### Story 66: Active Cooking Focused Hero Step Card & Auto-Advancing Stepper [EXPERIMENT - POST-MVP] ✅ [COMPLETED]
**Description:** In the right column, collapse inactive steps into compact pill cards and expand only the current active step as a glowing hero card with embedded photography and `Next Step` button.
**Acceptance Criteria (Gherkin):**
- **Given** the user is actively executing cooking steps
- **When** viewing the "ACTIVE COOKING" column
- **Then** only the active step (e.g. `Step 3: Sear Ribeye`) is fully expanded with orange card glow, photo, and controls.
- **And** previous/upcoming steps are collapsed into sleek one-line summary cards.
- **When** the user clicks `Next Step`
- **Then** the current step completes and the next step smoothly expands into focus.

**Tasks:**
- Task 1: Add `activeExecutionStepIndex` to Redux `recipeSlice.ts`.
- Task 2: Build `<ActiveCookingHeroCard>` and collapsed step components.
- Task 3: Write unit tests for step transitions and auto-advancing.

### Feature 35.2: In-Card Countdown Scrubber & Precision Heat Gauge
#### Story 67: In-Card Digital Countdown Scrubber & Precision Heat Gauge [EXPERIMENT - POST-MVP] ✅ [COMPLETED]
**Description:** Embed a large digital timer display (`01:14 remaining`), draggable orange time scrubber slider, `|| Pause` / `↺ Reset` controls, and precision temperature gauges on the active card.
**Acceptance Criteria (Gherkin):**
- **Given** an active step has duration or heat/temp metadata
- **When** the card is expanded
- **Then** it renders a large bold countdown timer with an interactive orange scrubber and `Pause/Reset/Next` action buttons.
- **And** displays precision temperature indicators (e.g. `228°C` target `230°C`) with visual slider.

**Tasks:**
- Task 1: Build embedded countdown scrubber component with Web Audio chime triggers.
- Task 2: Build precision heat/temperature slider gauge.
- Task 3: Write unit tests in `src/components/ActiveCookingHeroCard.test.tsx`.

---

# 🛠️ INITIATIVE 15: Essential Stove-Side Kitchen Ergonomics & Utility Engine
**Goal:** Deliver the 8 core culinary ergonomic essentials that elevate hands-on kitchen cooking (screen wake lock, multi-timer manager, metric/US unit toggle, vulgar fractions, in-step strike-throughs, substitutions, print layout, and offline persistence).

## Epic 36: Kitchen Ergonomics & Screen Wake Lock
**Goal:** Eliminate kitchen device friction with automatic screen wake lock and a persistent floating multi-timer bar.

### Feature 36.1: Screen Wake Lock API
#### Story 68: Screen Wake Lock API (Keep Screen On while Cooking) [MVP] ✅ [COMPLETED]
**Description:** Prevent mobile/tablet screens from dimming or going to sleep during active cooking on Reader View (`/`) and Focus Mode (`GuidedCookingModal`), with a manual toggle indicator (`💡 Screen Awake`).
**Acceptance Criteria (Gherkin):**
- **Given** the user is viewing a recipe on Reader View (`/`) or in Focus Mode (`GuidedCookingModal`)
- **When** the page or modal is active
- **Then** the browser automatically requests `navigator.wakeLock.request('screen')` to prevent display sleep.
- **And** displays a subtle status indicator (`💡 Screen Awake`) in the top bar.
- **When** the user closes the recipe or switches tabs
- **Then** the wake lock is released to conserve battery.

**Tasks:**
- Task 1: Create `useScreenWakeLock` hook in `src/lib/useScreenWakeLock.ts` with error handling for unsupported browsers.
- Task 2: Add wake lock toggle indicator to `AppNavbar` and `GuidedCookingModal`.
- Task 3: Write unit tests with mock `navigator.wakeLock`.

### Feature 36.2: Parallel Multi-Timer Floating HUD
#### Story 69: Parallel Multi-Timer Floating HUD [MVP] ✅ [COMPLETED]
**Description:** Provide a persistent floating bottom HUD that tracks multiple concurrent countdown timers across prep, resting, and active cooking blocks simultaneously.
**Acceptance Criteria (Gherkin):**
- **Given** the cook starts one or more step timers (e.g. *4h Soaking* and *20m Boiling*)
- **When** the cook scrolls away or navigates between blocks
- **Then** a compact floating bottom HUD displays all active countdowns with name, time remaining, and `Pause/Resume/Dismiss` controls.
- **When** any timer reaches `00:00`
- **Then** the Web Audio kitchen chime plays and the specific timer card pulses green.

**Tasks:**
- Task 1: Add global active timers state to `recipeSlice.ts` (`activeTimers: Record<string, StepTimerState>`).
- Task 2: Build `<GlobalTimersBar>` floating bottom component.
- Task 3: Write unit tests in `src/components/GlobalTimersBar.test.tsx`.

---

## Epic 37: Units, Conversions & Culinary Vulgar Fractions
**Goal:** Provide intuitive 1-click unit system toggles and natural kitchen fraction formatting.

### Feature 37.1: Metric ↔ US Customary / Cups Toggle
#### Story 70: Metric (g/ml) ↔ US Customary (Cups/Tbsp) 1-Click Toggle [MVP] ✅ [COMPLETED]
**Description:** Add a segmented `Metric (g/ml) | US / Cups` unit toggle in Reader View (`/`), Noter Studio (`/editor`), and Grocery List, dynamically converting all measurements using ingredient density tables.
**Acceptance Criteria (Gherkin):**
- **Given** a recipe has ingredients in grams or millilitres
- **When** the user clicks the "US / Cups" unit toggle
- **Then** all ingredient quantities convert to cups, tablespoons, teaspoons, or ounces using density tables in `conversions.ts`.
- **And** the unit system preference is remembered in `localStorage`.

**Tasks:**
- Task 1: Add `unitSystem: 'metric' | 'us_customary'` to `recipeSlice.ts`.
- Task 2: Add unit toggle button to dashboard header and grocery modal.
- Task 3: Update `PhaseIngredientsAccordion` and `RecipeStep` to render converted units.
- Task 4: Write unit tests in `src/lib/conversions.test.ts` and `src/app/page.test.tsx`.

### Feature 37.2: Culinary Vulgar Fractions Formatter
#### Story 71: Vulgar Fractions Formatter (½, ¾, 1 ⅓) for Scaled Yields [POLISH - MVP] ✅ [COMPLETED]
**Description:** Format scaled ingredient quantities and volume measurements as standard culinary vulgar fractions (`¼`, `⅓`, `½`, `⅔`, `¾`, `1 ½`) instead of floating point decimals.
**Acceptance Criteria (Gherkin):**
- **Given** yield scaling results in non-integer quantities (e.g. `0.5 tsp`, `1.33 cups`, `0.75 tbsp`)
- **When** rendered in any ingredient list or step card
- **Then** the quantity is formatted as a culinary vulgar fraction (e.g. `½ tsp`, `1 ⅓ cups`, `¾ tbsp`).
- **And** metric gram measurements retain clean integer or 1-decimal formatting (e.g. `125 g`).

**Tasks:**
- Task 1: Create `formatCulinaryFraction(quantity, unit)` utility in `src/lib/conversions.ts`.
- Task 2: Update all ingredient quantity displays across Reader, Studio, and Focus Mode.
- Task 3: Write unit tests in `src/lib/conversions.test.ts`.

---

## Epic 38: In-Step Ergonomics & Smart Substitutions
**Goal:** Empower cooks to strike through ingredients as they enter the pot and provide smart substitutions for missing items.

### Feature 38.1: In-Step Ingredient Strike-Through
#### Story 72: Interactive In-Step Ingredient Strike-Through & Dimming [POLISH] ✅ [COMPLETED]
**Description:** In step instructions, highlight mentioned ingredient names as interactive chips that dim and strike through when tapped, confirming they were added to the pot.
**Acceptance Criteria (Gherkin):**
- **Given** a step mentions ingredients (e.g. *"Add 1 tsp mustard seeds and 2 dry red chillies"*)
- **When** the cook taps on "mustard seeds"
- **Then** the ingredient name renders as struck-through (`line-through opacity-50 text-emerald-400`).
- **And** tapping again restores the active state.

**Tasks:**
- Task 1: Create `<InteractiveStepText>` parser in `src/components/InteractiveStepText.tsx`.
- Task 2: Track checked-off ingredients per step in component state.
- Task 3: Write unit tests in `src/components/InteractiveStepText.test.tsx`.

### Feature 38.2: Author-Configured Ingredient Substitutions
#### Story 73: Author-Configured Ingredient Substitutions in Studio & Reader Display [POLISH - MVP] ✅ [COMPLETED]
**Description:** Allow recipe authors in Noter Studio (`/editor`) to optionally specify recommended ingredient substitutions when configuring master and scoped ingredients, displaying these hints in Reader View (`/`) and Focus Mode.
**Acceptance Criteria (Gherkin):**
- **Given** an author is adding or editing an ingredient in Recipe Noter Studio (`/editor`)
- **When** the author expands the optional "Substitutions" field
- **Then** they can input one or more vetted alternatives (e.g. *Substitute: Tamarind Paste 1 tsp or Lemon Juice 1 tbsp*).
- **And** in Reader View (`/`) and Focus Mode, a subtle substitution indicator (`🔄 Alt`) appears next to the ingredient with a click-to-view tooltip.

**Tasks:**
- Task 1: Add `substitutions?: { name: string; ratioNote?: string }[]` to `ScopedIngredient` and `IngredientRegistry` in `types.ts`.
- Task 2: Add substitution inputs to `AddIngredientForm` and `MasterIngredientModal` in `/editor`.
- Task 3: Render substitution tooltip pills in `PhaseIngredientsAccordion` and `GuidedCookingModal`.
- Task 4: Write unit tests in `src/store/editorSlice.test.ts` and `src/app/editor/page.test.tsx`.

#### Story 76: Algorithmic Smart Pantry Substitution Engine [POST-MVP] ✅ [COMPLETED]
**Description:** Automated culinary substitution recommendation engine that cross-references user pantry items with missing recipe ingredients in the "What to Cook" matcher.
**Acceptance Criteria (Gherkin):**
- **Given** a user has missing ingredients in the "What to Cook" pantry radar
- **When** the recommendation engine runs
- **Then** it automatically suggests pantry-compatible recipes by dynamically applying global substitution rules.

**Tasks:**
- Task 1: Build global culinary substitution dictionary in `src/lib/substitutions.ts`.
- Task 2: Integrate with `recommendationEngine.ts`.
- Task 3: Write unit tests in `src/lib/recommendationEngine.test.ts`.

---

## Epic 39: Print Stylesheet & Offline LocalStorage Persistence
**Goal:** Provide clean physical kitchen printing and ensure custom recipes survive page reloads.

### Feature 39.1: Ink-Friendly 1-Page Printable Recipe Card
#### Story 74: Ink-Friendly 1-Page Printable Recipe Card & PDF Mode [POLISH] ✅ [COMPLETED]
**Description:** Add a dedicated `@media print` CSS layout that renders a clean, monochrome 2-column recipe card suitable for physical printing or PDF saving.
**Acceptance Criteria (Gherkin):**
- **Given** the user clicks "Print Recipe" or presses `Cmd+P` on Reader View (`/`)
- **When** the print preview opens
- **Then** dark backgrounds, navbars, and buttons are hidden.
- **And** the recipe prints as a clean, high-contrast monochrome 2-column layout with ingredient checklists and phase steps.

**Tasks:**
- Task 1: Add print-specific Tailwind CSS utilities and `@media print` rules in `globals.css`.
- Task 2: Add "🖨️ Print Recipe" button in header action dropdown.
- Task 3: Verify print styling across browsers.

### Feature 39.2: LocalStorage Redux Store Persistence
#### Story 75: LocalStorage Redux Store Persistence [MVP] ✅ [COMPLETED]
**Description:** Automatically persist edited recipes, custom tries, and user preferences to browser `localStorage` so data is never lost on browser refresh (with IndexedDB planned for future offline media blobs).
**Acceptance Criteria (Gherkin):**
- **Given** a user edits a recipe in Studio (`/editor`) or adds a try in Reader View
- **When** the user refreshes the browser or reopens the app
- **Then** the custom recipes, drafts, and journal notes are re-hydrated from `localStorage` seamlessly.

**Tasks:**
- Task 1: Build Redux persistence middleware in `src/store/store.ts` syncing `recipe` and `editor` state to `localStorage`.
- Task 2: Add local storage migration and fallback guards.
- Task 3: Write unit tests verifying hydration and store persistence.

---

# 📱 INITIATIVE 16: Free Mobile Cloud Stack — PWA, Vercel Hosting/Blob Audio Vault, Firebase Sync, Cloudinary Media & 3-Combo Voice AI Lab
**Goal:** Enable anytime, anywhere stove-side usage and live multi-friend voice AI benchmarking at **\$0/month with zero credit card required and zero 7-day inactivity pauses**, pairing **Vercel Hobby** (Next.js 16 + HTTPS API routes + **Vercel Blob `1 GB` Audio Vault**), **Firebase Spark** (Firestore + Google Auth), **Cloudinary Free** (compressed WebP photo CDN), and a **3-Combination Voice-to-Recipe Benchmarking Lab (`/voice-lab`)**.

> **Architecture Constraint Note:** Firebase App Hosting and Cloud Storage for Firebase both require upgrading to the pay-as-you-go Blaze plan (credit card mandatory), and Supabase free projects pause after 7 days of inactivity. Keeping hosting & audio storage on **Vercel Hobby + Vercel Blob (`1 GB`, zero pause)**, photos on **Cloudinary Free**, and database/auth on **Firebase Spark** keeps the entire stack 100% card-free and immune to 7-day pauses.

## Epic 40: Installable Mobile PWA & Stove-Side Standalone Viewport
**Goal:** Turn `What 2 Cook` into an installable iOS/Android Progressive Web App with notch-safe layouts and resilient offline app-shell caching.

### Feature 40.1: Web App Manifest, Home-Screen Icons & Safe-Area Viewport
#### Story 77: Installable Mobile PWA Manifest, Icons & iOS/Android Standalone Mode [MVP] ✅ [COMPLETED]
**Description:** As a home cook using a phone beside the stove, I want to install `What 2 Cook` to my phone's Home Screen and launch it full-screen without browser chrome or notch overlap, so that it feels and behaves like a native kitchen app.
**Acceptance Criteria (Gherkin):**
- **Given** a mobile user visits the deployed HTTPS URL in iOS Safari or Android Chrome
- **When** the browser reads `/manifest.webmanifest` and viewport metadata
- **Then** the app exposes `display: "standalone"`, obsidian `#0E0F12` theme/background colors, and `192×192`, `512×512`, and maskable icons.
- **And** launching from the Home Screen renders `AppNavbar` and `GlobalTimersBar` cleanly inside `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` without overlapping the notch or home bar.

**Tasks:**
- Task 1: Create `src/app/manifest.ts` returning Next.js `MetadataRoute.Manifest` configured for standalone obsidian styling.
- Task 2: Add `192×192`, `512×512`, maskable, and Apple Touch icons under `public/icons/`.
- Task 3: Export `viewport` (`viewportFit: 'cover'`, `themeColor: '#0E0F12'`) and `appleWebApp` metadata in `src/app/layout.tsx`, and add `env(safe-area-inset-*)` padding classes to `AppNavbar.tsx` and `GlobalTimersBar.tsx`.
- Task 4: Write unit tests verifying manifest fields and safe-area layout rendering, then verify with `npx jest` and `npm run build`.

### Feature 40.2: Offline App-Shell Caching & Network Status HUD
#### Story 78: Service Worker App-Shell Cache & Mobile Offline Status Indicator [PERFORMANCE] ✅ [COMPLETED]
**Description:** As a cook in a kitchen with spotty Wi-Fi, I want the app shell and cached recipes to load reliably offline and clearly show my sync state, so that my timers and recipe steps never break mid-cook.
**Acceptance Criteria (Gherkin):**
- **Given** the user has previously opened `What 2 Cook` on their mobile device
- **When** the device loses internet connectivity (`navigator.onLine === false`)
- **Then** the service worker serves the cached app shell and static assets so `/`, `/editor`, and `/what-to-cook` remain usable.
- **And** `AppNavbar` displays a subtle, non-intrusive `📡 Offline — Saved Locally` indicator pill until connectivity returns.

**Tasks:**
- Task 1: Add lightweight `public/sw.js` app-shell service worker with versioned cache cleanup and safe registration in `StoreProvider.tsx` (guarded against SSR and Jest).
- Task 2: Create `src/lib/useNetworkStatus.ts` hook tracking online/offline transitions.
- Task 3: Render subtle sync/offline status badge (`☁️ Synced` vs `📡 Offline — Saved Locally`) in `src/components/AppNavbar.tsx`.
- Task 4: Write unit tests in `src/lib/useNetworkStatus.test.ts` and `src/components/AppNavbar.test.tsx`.

---

## Epic 41: Zero-Cost Cloud Hosting & Secret Hygiene on Vercel Hobby
**Goal:** Deploy Next.js 16 App Router and Route Handlers on Vercel Hobby HTTPS with strict server/client secret separation and graceful local fallbacks.

### Feature 41.1: Vercel Hobby Next.js 16 Pipeline & Environment Configuration
#### Story 79: Vercel Hobby Deployment Config, Remote Image Allowlist & Env Validation [MVP] ✅ [COMPLETED]
**Description:** As the app owner, I want zero-config HTTPS deployment on Vercel Hobby with validated environment variables and remote image allowlists, so that mobile microphone APIs work securely and local tests run cleanly even without cloud keys.
**Acceptance Criteria (Gherkin):**
- **Given** the project is deployed to Vercel Hobby or cloned locally without `.env.local`
- **When** server routes or image components initialize
- **Then** `src/lib/env.ts` validates configured keys (`GEMINI_API_KEY`, `GROQ_API_KEY`, `CLOUDINARY_*`, `NEXT_PUBLIC_FIREBASE_*`, `ALLOWED_CHEF_EMAILS`) and falls back gracefully to local mock/storage mode when cloud keys are absent.
- **And** `GET /api/health` returns `{ ok: true, mode }` without leaking any secret values.

**Tasks:**
- Task 1: Create `.env.example` documenting all required client (`NEXT_PUBLIC_*`) and server-only secrets.
- Task 2: Build `src/lib/env.ts` capability flags (`isFirebaseConfigured`, `isCloudinaryConfigured`, `isGeminiConfigured`, `isGroqConfigured`).
- Task 3: Update `next.config.ts` with `images.remotePatterns` for `res.cloudinary.com`, `images.unsplash.com`, and `lh3.googleusercontent.com`.
- Task 4: Add `src/app/api/health/route.ts` and write unit tests in `src/lib/env.test.ts` and `src/app/api/health/route.test.ts`.

---

## Epic 42: Firebase Spark Free-Tier Authentication & Cloud Firestore Sync
**Goal:** Synchronize recipes, pantry inventory, cooking notes, and try journals across laptop and mobile using the \$0 Firebase Spark plan with offline IndexedDB caching.

### Feature 42.1: Firebase Google Sign-In, Simple Friend Tester Login & Chef Allowlist Guard
#### Story 80.1: Simple Friend Tester Login, Isolated Per-User Workspaces & Phone UI Responsive Overhaul [MVP] ✅ [COMPLETED]
**Description:** As the app owner testing with friends on mobile phones, I want a zero-friction simple login (Name + optional handle/4-digit PIN) where every user maintains strictly isolated recipes, pantry items, favorites, notes, collections, and drafts, paired with a thumb-friendly responsive phone UI.
**Acceptance Criteria (Gherkin):**
- **Given** a friend opens `UserProfileModal.tsx` on mobile and signs in with their name (and optional PIN)
- **When** they create custom recipes, collections, favorites, or pantry edits and later switch back to another user
- **Then** each user's workspace is saved and hydrated independently under `what2cook_user_workspace_v1:<uid>` without leaking data between users.
- **And** phones (`360px–430px`) render a fixed bottom 5-tab navigation bar, mobile-safe switcher popover, `-`/`+` yield steppers, and non-clipping modals.

**Tasks:**
- Task 1: Add `customRecipes`, `upsertCustomRecipe`, `deleteCustomRecipe`, and `hydrateUserWorkspace` in `recipeSlice.ts` + `hydrateEditorWorkspace` in `editorSlice.ts`.
- Task 2: Add per-user workspace isolation and device profile switching in `src/store/persistence.ts` and `src/components/UserProfileModal.tsx`.
- Task 3: Overhaul responsive phone layouts across `AppNavbar.tsx`, `GlobalTimersBar.tsx`, `src/app/page.tsx`, `src/app/editor/page.tsx`, `GuidedCookingModal.tsx`, and modal sheets.
- Task 4: Write unit tests in `persistence.test.ts`, `UserProfileModal.test.tsx`, and `page.test.tsx`, and verify with `npx jest` and `npm run build`.

#### Story 80: Firebase Google OAuth Integration & Authorized Chef Allowlist [MVP] ✅ [COMPLETED]
**Description:** As the chef-owner, I want real Google Sign-In powered by Firebase Auth and an email allowlist on AI/write routes, so that my personal recipes sync across devices while strangers cannot burn my free AI or storage quotas.
**Acceptance Criteria (Gherkin):**
- **Given** a user opens `UserProfileModal.tsx` on mobile or desktop
- **When** the user clicks "Sign in with Google"
- **Then** Firebase Auth completes OAuth sign-in and hydrates `currentUser` (`uid`, `name`, `email`, `avatar`, `isLoggedIn`) in `recipeSlice.ts`.
- **And** protected server API routes (`/api/ai/*`, `/api/media/*`, write `/api/recipes*`) verify the Firebase ID token and reject non-allowlisted emails (`ALLOWED_CHEF_EMAILS`) with HTTP `403`.

**Tasks:**
- Task 1: Install `firebase` Web SDK and create `src/lib/firebase/client.ts` with singleton initialization guarded by `isFirebaseConfigured`.
- Task 2: Connect Google Sign-In / Sign-Out actions in `UserProfileModal.tsx` and `src/store/recipeSlice.ts`.
- Task 3: Create `src/lib/firebase/authGuard.ts` to validate `Authorization: Bearer <idToken>` and check `ALLOWED_CHEF_EMAILS` on server routes.
- Task 4: Write unit tests with mocked Firebase Auth and token verification in `src/components/UserProfileModal.test.tsx` and `src/lib/firebase/authGuard.test.ts`.

### Feature 42.2: Cloud Firestore Real-Time Sync & Offline IndexedDB Persistence
#### Story 81: Cloud Firestore Sync for Recipes, Pantry, Notes, Collections & Try Journal [MVP] ✅ [COMPLETED]
**Description:** As a cook switching between my desktop Studio and mobile phone in the kitchen, I want recipes, pantry chips, bookmarks, private notes, and try logs synced to Cloud Firestore with IndexedDB offline persistence, so nothing resets when serverless functions sleep.
**Acceptance Criteria (Gherkin):**
- **Given** an authenticated chef creates or edits a recipe in `/editor` or updates pantry/notes/tries in `/`
- **When** the change is saved
- **Then** `firestoreService.ts` persists the update to Cloud Firestore (`recipes/{recipeId}` and `users/{uid}`) and mirrors it locally via Firestore `persistentLocalCache` (`IndexedDB`).
- **And** `/api/recipes` and `/api/recipes/[id]` read/write Firestore when configured instead of volatile in-memory `storedRecipes`, falling back cleanly to `mockRecipes` in offline/test mode.

**Tasks:**
- Task 1: Build `src/lib/firebase/firestoreService.ts` with `persistentLocalCache` + `persistentMultipleTabManager` and CRUD helpers for `recipes` and `users/{uid}` state.
- Task 2: Add one-time idempotent seed helper to populate `recipeLibrary` from `src/lib/mockRecipes.ts` when the `recipes` collection is empty.
- Task 3: Update `src/app/api/recipes/route.ts`, `src/app/api/recipes/[id]/route.ts`, and `src/app/api/recipes/[id]/comments/route.ts` to use Firestore when configured while keeping existing Jest fallback intact.
- Task 4: Sync Redux mutations (`recipeSlice.ts`, `editorSlice.ts`) to Firestore and write unit tests in `src/lib/firebase/firestoreService.test.ts`.

### Feature 42.3: Firestore Security Rules & Document Size Guardrails
#### Story 82: Production Firestore Security Rules & 1 MiB Schema Guardrails [MVP] ✅ [COMPLETED]
**Description:** As the application owner, I want strict Firestore Security Rules that isolate private user pantry/notes per `uid`, restrict recipe catalogue mutations to authorized chefs, and block oversized base64 blobs, so my free `1 GiB` Spark quota stays secure and healthy.
**Acceptance Criteria (Gherkin):**
- **Given** a client attempts to read or write Firestore documents
- **When** an unauthenticated user or non-owner attempts to write `users/{uid}` or mutate `recipes/{recipeId}`
- **Then** Firestore denies the request with `PERMISSION_DENIED`.
- **And** any document write containing inline `data:image/` or `data:audio/` base64 strings is rejected to guarantee documents remain well below Firestore's `1 MiB` limit.

**Tasks:**
- Task 1: Delegate authoring of `firestore.rules` (and minimal `firebase.json` rules pointer) to the `firestore-rules-author` subagent following project security standards.
- Task 2: Enforce `users/{uid}` owner-only read/write, public recipe catalogue reads, allowlisted chef writes, and no-base64 payload checks.
- Task 3: Add client-side document size/base64 sanitization guard in `firestoreService.ts` and unit tests verifying rejection of oversized/base64 payloads.

---

## Epic 43: Free Cloud Media Pipeline — Mobile Camera Capture & Cloudinary CDN
**Goal:** Replace heavy base64 strings with mobile-captured, client-compressed WebP images served over Cloudinary's free CDN.

### Feature 43.1: Client-Side WebP Compression & Cloudinary Photo Pool Upload
#### Story 83: Mobile Camera Capture, Client-Side WebP Compression & Cloudinary Upload [MVP] ✅ [COMPLETED]
**Description:** As a recipe author snapping step photos on my phone while cooking, I want images automatically compressed to lightweight WebP files and uploaded to Cloudinary, so step photos load fast in the kitchen without bloating Firestore documents.
**Acceptance Criteria (Gherkin):**
- **Given** the user taps "Take Photo" or selects files in `MediaPoolManager.tsx` or `RecipeTryModal.tsx` on mobile
- **When** a multi-megabyte phone photo is chosen
- **Then** `imageCompression.ts` resizes it on an HTML5 `<canvas>` (max `1600px` dimension) and encodes a `<300 KB` WebP/JPEG blob before uploading via signed params from `POST /api/media/sign-cloudinary`.
- **And** the resulting `https://res.cloudinary.com/...` URL is stored in `photoPool` / `StepImage` / `RecipeTry` instead of a base64 `data:` URI.

**Tasks:**
- Task 1: Create `src/lib/imageCompression.ts` pure canvas resize/compression utility with graceful fallback in JSDOM tests.
- Task 2: Create `src/app/api/media/sign-cloudinary/route.ts` generating short-lived signed Cloudinary upload parameters gated by `authGuard`.
- Task 3: Update `src/components/MediaPoolManager.tsx` and `src/components/RecipeTryModal.tsx` with mobile camera input (`accept="image/*" capture="environment"`), upload progress indicator, and URL persistence.
- Task 4: Write unit tests in `src/lib/imageCompression.test.ts` and `src/app/api/media/sign-cloudinary/route.test.ts`.

---

## Epic 44: Free Cloud Multimodal AI — Gemini 2.5 Flash Voice-to-Recipe & Groq Fallback
**Goal:** Power live Tamil & Tanglish voice-note-to-recipe extraction on mobile at \$0/month, optionally persisting raw audio clips in Vercel Blob (`1 GB` free) for benchmarking while keeping Firestore documents free of raw audio blobs.

### Feature 44.1: Cross-Mobile MediaRecorder & Gemini Flash Multimodal Extraction
#### Story 84: Mobile Voice Capture & Gemini 2.5 Flash Multimodal Tamil/Tanglish Recipe Extraction (with Groq Fallback) [MVP] ✅ [COMPLETED]
**Description:** As a home cook recording a spoken Tamil or Tanglish recipe note on my phone, I want my audio transcribed into dual scripts and structured into modular `What 2 Cook` recipe blocks in one fast cloud step, with optional audio vault archival for R&D benchmarking, so I can load it straight into Studio for review.
**Acceptance Criteria (Gherkin):**
- **Given** the user opens `TamilVoiceNoteModal.tsx` on iOS Safari or Android Chrome and records up to 3 minutes of Tamil/Tanglish speech (or uploads an audio clip)
- **When** the recording stops and is submitted to `POST /api/ai/voice-to-recipe`
- **Then** the frontend selects a supported MIME type (`audio/mp4` on iOS Safari, `audio/webm;codecs=opus` on Chrome/Android) and never writes raw base64 audio into Firestore documents.
- **And** if Vercel Blob audio archival is enabled (Story 85), the clip is stored in Vercel Blob (`audioUrl`) for replay/benchmarking; otherwise it streams transiently.
- **And** the API invokes the active winning pipeline (default `Gemini 2.5 Flash`, falling back automatically to Groq `whisper-large-v3-turbo` + `llama-3.3-70b-versatile` on `429` or provider error) and returns validated `{ tamilTranscript, tanglishTranscript, confidence, provider, recipe }` matching `src/lib/types.ts`.

**Tasks:**
- Task 1: Build cross-browser `useVoiceRecorder` utility in `src/lib/useVoiceRecorder.ts` handling iOS Safari `audio/mp4` vs Chrome `audio/webm` MIME negotiation, 3-minute max duration cap, and mic permission error states.
- Task 2: Create `src/lib/ai/voiceRecipeExtractor.ts` implementing Gemini 2.5 Flash structured multimodal audio-to-JSON extraction, Groq Whisper + Llama `429` fallback, and strict `Recipe` schema sanitization.
- Task 3: Create `src/app/api/ai/voice-to-recipe/route.ts` gated by `authGuard` and a per-user cooldown rate limiter.
- Task 4: Wire `src/components/TamilVoiceNoteModal.tsx` to real `useVoiceRecorder` + `/api/ai/voice-to-recipe` with provider status badge (`Gemini 2.5 Flash` / `Groq Fallback` / `Demo Mode`) and write unit tests in `src/lib/ai/voiceRecipeExtractor.test.ts`, `src/app/api/ai/voice-to-recipe/route.test.ts`, and `src/components/TamilVoiceNoteModal.test.tsx`.

---

## Epic 45: Live Voice AI Benchmarking Lab (`/voice-lab`), 3-Pipeline Evaluator & Tamil Culinary Word Converter
**Goal:** Build an integrated, zero-pause live benchmarking arena inside `What 2 Cook` where the owner and friends record or replay real kitchen voice notes, compare 3 distinct STT + Tamil Culinary Word Converter + LLM pipelines side-by-side in blind tests, and promote the highest-scoring model to production.

### Feature 45.1: Vercel Blob Raw Audio Vault (`1 GB` Free, Zero 7-Day Pause)
#### Story 85: Vercel Blob Raw Audio Vault & Replayable Voice Corpus [MVP] ✅ [COMPLETED]
**Description:** As the app owner iterating on speech decoders and word converters, I want raw mobile voice recordings (`.webm`/`.m4a`, ~360 KB/min) saved to Vercel Blob (`1 GB` free, zero 7-day inactivity pause) with metadata and an inline `<audio>` replay player, so every real accent recording can be re-tested across future decoders without asking friends to re-record.
**Acceptance Criteria (Gherkin):**
- **Given** a user records or uploads a Tamil/Tanglish voice note in `/voice-lab`
- **When** the audio is submitted
- **Then** the `.webm`/`.m4a` clip uploads to **Vercel Blob** (with graceful local fallback when `BLOB_READ_WRITE_TOKEN` is unset) and stores `{ id, audioUrl, mimeType, durationSec, speakerId, promptId, createdAt }` in Firestore/local storage.
- **And** an embedded `<audio controls>` player allows instant replay and 1-tap **"Re-run on All 3 Combos"** against any archived clip.

**Tasks:**
- Task 1: Create `src/app/api/audio/upload/route.ts` storing `.webm`/`.m4a` clips via `@vercel/blob` (guarded by `authGuard` and `<= 5 MB` size cap).
- Task 2: Add `VoiceRecordingMetadata` schema in `src/lib/types.ts` and metadata persistence in Firestore / `localStorage` fallback.
- Task 3: Add replayable Audio Vault list with `<audio>` playback and re-benchmark trigger in `/voice-lab`.
- Task 4: Write unit tests in `src/app/api/audio/upload/route.test.ts`.

### Feature 45.2: Deterministic Tamil & Tanglish Culinary Word & Measure Converter
#### Story 86: Tamil & Tanglish Culinary Word & Traditional Measure Converter [MVP] ✅ [COMPLETED]
**Description:** As a recipe developer normalizing noisy speech-to-text output, I want a deterministic post-STT word & measure converter that maps spoken Tamil/Tanglish dialects and traditional South Indian units into canonical `What 2 Cook` ingredients and metric equivalents, so decoder errors are corrected systematically and benchmarked separately from raw STT.
**Acceptance Criteria (Gherkin):**
- **Given** raw transcript text from Whisper, Sarvam, or Gemini (e.g., *"2 aazhakku pacha arisi, 100g thoora parupu, 1 sittigai perungayam, karuveppilai"*)
- **When** passed through `convertCulinaryTranscript()`
- **Then** dialectal variants normalize to canonical Tamil/Tanglish + master ingredient IDs (`ing_raw_rice`, `ing_toor_dal`, `ing_asafoetida`, `ing_curry_leaves`) and traditional measures convert (`1 aazhakku -> 168 ml`, `1 ulakku -> 336 ml`, `1 tumbler -> 200 ml`, `1 sittigai -> 1 pinch`, `kai alavu -> 1 handful`).
- **And** `/voice-lab` displays a **Raw Decoder Output vs. Word-Converter Normalized Diff** toggle so converter gains can be measured independently.

**Tasks:**
- Task 1: Create `src/lib/ai/culinaryWordConverter.ts` with dialect glossary, phonetic Tanglish-to-Tamil mappings, and traditional Tamil kitchen measure conversions.
- Task 2: Integrate canonical ingredient ID matching against `cookingTerms.ts` and `conversions.ts`.
- Task 3: Add Raw vs. Converter diff badge in `/voice-lab` and write comprehensive unit tests in `src/lib/ai/culinaryWordConverter.test.ts`.

### Feature 45.3: 3-Combination Pipeline Runner & Shareable Tester Routes
#### Story 87: 3-Combination Voice Pipeline Runner & Direct Path/Query Routing (`/voice-lab`) [MVP] ✅ [COMPLETED]
**Description:** As the app owner testing with friends on phones, I want a dedicated `/voice-lab` route (and shareable query links `/voice-lab?combo=1|2|3|blind`) that executes 3 locked-in decoder + converter + LLM combinations on the same voice clip, while keeping the main cooking UI (`/`) completely uncluttered.
**Acceptance Criteria (Gherkin):**
- **Given** a friend opens `/voice-lab` (or a directed link such as `/voice-lab?combo=2` or `/voice-lab?mode=blind`) on mobile
- **When** they record a freeform dish or pick a standardized 20-second prompt card (e.g. *Rasam*, *Filter Coffee*, *Adai*)
- **Then** the backend `POST /api/ai/benchmark` runs the selected/blind pipelines in parallel across the 3 combinations:
  - **Combo 1 (`gemini-direct`):** `Gemini 2.5 Flash` Multimodal Audio -> Tamil/Tanglish + `Recipe` JSON
  - **Combo 2 (`groq-lexicon-llama`):** `Groq Whisper Large V3 Turbo` + `culinaryWordConverter` + `Llama 3.3 70B`
  - **Combo 3 (`sarvam-lexicon-gemini`):** `Sarvam AI Saaras (Indic/Tanglish STT)` + `culinaryWordConverter` + `Gemini 2.5 Flash`
- **And** returns normalized results with latency (`ms`), schema validity status, and graceful mock fallback if a provider key is omitted.

**Tasks:**
- Task 1: Build pluggable `VoicePipelineAdapter` registry in `src/lib/ai/benchmarkPipelines.ts` covering Combos 1, 2, and 3.
- Task 2: Create `POST /api/ai/benchmark` (`src/app/api/ai/benchmark/route.ts`) running requested combos concurrently with `Promise.allSettled` and timing telemetry.
- Task 3: Build mobile-first `/voice-lab` page (`src/app/voice-lab/page.tsx`) with prompt cards, query-param combo routing, and optional `"🧪 Voice AI Lab"` link inside `UserProfileModal.tsx`.
- Task 4: Write unit tests in `src/lib/ai/benchmarkPipelines.test.ts` and `src/app/api/ai/benchmark/route.test.ts`.

### Feature 45.4: Blind Human Rating, Ground-Truth Error Logging & Leaderboard
#### Story 88: Blind Side-by-Side Rating, WER/CER Ground-Truth Logger & `/voice-lab/leaderboard` [MVP] ✅ [COMPLETED]
**Description:** As the app owner choosing the most accurate Tamil/Tanglish voice stack, I want friends to rate anonymized Option A vs. Option B/C outputs, fix misheard words inline to log real Word/Character Error Rates (`WER`/`CER`), and inspect an aggregated leaderboard with batch replay across archived audio clips.
**Acceptance Criteria (Gherkin):**
- **Given** 2 or 3 pipeline outputs return for a voice recording in `/voice-lab`
- **When** in blind mode, model names are hidden behind `Option A`, `Option B`, `Option C` until the user submits `1–5 ★` Word Accuracy, `1–5 ★` Ingredient/Quantity Accuracy, and picks a **Winner** (plus optional inline correction of misheard Tamil/Tanglish words)
- **Then** the rating, computed `WER`/`CER` against the human-corrected transcript, and latency are persisted, model identities are revealed, and a 1-tap **"Open Winner in Studio (`/editor`)"** CTA lets the tester cook or edit their recipe right away.
- **And** `/voice-lab/leaderboard` aggregates win %, average star ratings, latency, schema pass rate, and average `WER`/`CER` per combination, with a **"Batch Re-Run Vault Clips"** control.

**Tasks:**
- Task 1: Implement pure `computeWerAndCer(hypothesis, reference)` utility in `src/lib/ai/benchmarkMetrics.ts`.
- Task 2: Build blind A/B/C rating cards, inline ground-truth correction editor, and reveal state in `/voice-lab`.
- Task 3: Build `/voice-lab/leaderboard` (`src/app/voice-lab/leaderboard/page.tsx`) summarizing combo scores, error logs, and batch re-run controls over stored Vercel Blob recordings.
- Task 4: Write unit tests in `src/lib/ai/benchmarkMetrics.test.ts` and `src/app/voice-lab/page.test.tsx`.

---

# 🧭 INITIATIVE 17: First-Timer Product Discovery & Homepage Feature Matrix
**Goal:** Help first-time visitors, friends, and testers immediately understand *why* `What 2 Cook` exists (Mission & Vision), what pain points each capability solves, and jump straight into any feature in 1 tap—without slowing down returning cooks at the stove.

## Epic 46: Homepage Mission/Vision Banner & Interactive Feature Matrix (`/`)
**Goal:** Add a collapsible, mobile-first Mission/Vision & Ranked Feature Matrix section on `/` tailored for first-time users, backed by a structured `featureCatalog.ts` registry.

### Feature 46.1: Mission & Vision + First-Timer Collapsible Onboarding
#### Story 89: Project Mission & Vision Header with First-Timer Collapse Memory [MVP] ✅ [COMPLETED]
**Description:** As a first-time visitor or friend opening `What 2 Cook` on `/`, I want to see a concise Mission & Vision banner explaining the app's purpose alongside a 1-tap **"Start Cooking"** / **"Collapse Overview"** toggle, so I immediately understand the vision while returning cooks stay focused on their recipe.

**Acceptance Criteria (Gherkin):**
- **Given** a first-time visitor opens `/` with no saved dismissal preference in `localStorage`
- **When** the page mounts on mobile (`375×812`) or desktop
- **Then** a sleek Obsidian (`bg-card-bg`, `border-white/[0.08]`, `rounded-2xl`) **Mission & Vision + Feature Matrix** card renders cleanly with zero React `#418` hydration mismatch and zero horizontal overflow (`scrollWidth === innerWidth`).
- **And** tapping **"Hide Overview"** (or **"Explore Features"** when collapsed) persists the preference in `localStorage` (`what2cook_home_overview_collapsed_v1`) so returning cooks go straight to their active recipe.

**Tasks:**
- Task 1: Create `src/components/HomeFeatureMatrix.tsx` with `mounted` hydration guard and persisted collapse toggle.
- Task 2: Integrate `<HomeFeatureMatrix />` into `src/app/page.tsx` with `44×44px` touch targets and safe mobile spacing.
- Task 3: Write unit tests in `src/components/HomeFeatureMatrix.test.tsx` verifying Mission/Vision rendering, collapse toggle, and `localStorage` persistence.

### Feature 46.2: Ranked Feature Matrix & 1-Tap Feature Launchers
#### Story 90: Ranked Feature Matrix with Pain Points, Status Badges & 1-Tap Launchers [MVP] ✅ [COMPLETED]
**Description:** As a first-time tester exploring `What 2 Cook`, I want to browse the ranked Feature Matrix (sorted by Impact, Time Saved & Innovation) showing what pain point each feature solves, its live readiness/testing status, and a 1-tap **"Try It →"** button, so I can test every major workflow without hunting through menus.

**Acceptance Criteria (Gherkin):**
- **Given** the Feature Matrix is expanded on `/`
- **When** the user filters by category (`All`, `Cooking`, `AI & Voice`, `Planning`) or views the ranked list
- **Then** each feature card displays its **Rank**, **Pain Point Solved**, **Status / Test Readiness** (`Live`, `Beta`, `Planned`), and a **1-tap CTA** that routes to `/what-to-cook`, `/editor`, `/voice-lab`, or triggers in-page Focus Mode / Grocery List.
- **And** on `375×812` mobile viewports, cards stack in a single clean column (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`) with `min-h-[44px]` buttons and no clipped text.

**Tasks:**
- Task 1: Create `src/lib/featureCatalog.ts` defining the ranked `FeatureCatalogItem[]` dataset (title, rank, painPoint, impactTags, implPct, testPct, mobileTestedPct, status, href/action).
- Task 2: Add category filter pills (`All`, `Cooking`, `AI & Voice`, `Planning`) and 1-tap launch actions in `src/components/HomeFeatureMatrix.tsx`.
- Task 3: Update `src/app/page.test.tsx` and `src/components/HomeFeatureMatrix.test.tsx` to cover filtering and navigation/modal triggers.


---

# 🎨 INITIATIVE 18: UX/UI V2 — Wireframe Refresh & Selectable Color Themes `[POST-MVP]` ✅ [COMPLETED]

> Source: `docs/UX_UI_Improvement_Plan.md` and the interactive wireframes (mobile 375×812 / laptop 1440×900).

#### Story 91: Design-Token Migration (prerequisite) [POLISH] ✅ [COMPLETED]
- Replaced hard-coded dark colors across modals and cooking views with Tailwind v4 `@theme` tokens (`bg-background`, `bg-card-bg`, `bg-card-elevated`, `text-accent`, etc.) so themes swap cleanly via `data-theme`.

#### Story 92: Selectable Color Themes [POLISH] ✅ [COMPLETED]
- 5 themes: Obsidian Chef Ember, Cast-Iron & Cardamom, Madras Filter Ivory (light), Midnight Banana Leaf, and Pro Culinary Titanium (`stainless`). Theme picker in Profile modal, persisted.

#### Story 93: Page Wireframe Refresh & Clutter-Free UX Overhaul (Mobile + Laptop) [POLISH] ✅ [COMPLETED]
- Cook Mode: larger typography/touch targets, collapsed feature overview by default, phase tabs (`All Phases`, `Mise en Place`, `Prep`, `Rest`, `Cook`, `Tries & Q&A`), `Full List` vs `One Step at a Time` hero stepper (`ActiveCookingHeroCard` + `MiseEnPlacePrepPanel`), Journey & Q&A moved into `Tries & Q&A` tab.
- App Navigation & Studio: 4-tab mobile bottom nav (`Cook Mode`, `Noter Studio`, `Library`, `What to Cook`), **`🎙️ AI Voice` moved inside Recipe Noter Studio header**, `✨ One-at-a-Time` guided authoring mode, `"Saved locally"` badge, and desktop `👁️ Split Preview` side pane.
- What to Cook: mobile collapsible filter drawer (`Show N Matching Recipes`), desktop filter rail, and explicit `"Why ranked"` reasoning line on cards.
- Voice AI: 3-stage extraction stepper, `⏬ Run in Background` + navbar pill + Web Audio chime/notification, editable Tamil/Tanglish transcripts + `🔄 Re-Extract Recipe from Edited Transcript`.

---

# 🍲 INITIATIVE 19: UX V3 — Library View/Ownership Model, Kitchen Workflows, Cream Theme, Food Logo & Functional Motion `[MVP / POLISH]` ✅ [COMPLETED]

## Epic 47: Unified Library View, Ownership Model & Safe Mid-Cook Switching
**Goal:** Separate browsing/reading (`View Recipe`) from authoring (`Owner Edit` vs `Guest Remix`), keep Servings clean (`−` `[N]` `+`), and protect active cooking sessions during browsing.

### Story 94: Library `View Recipe` Flow, Quick Filter Tabs & Owner `Edit` vs Guest `Remix` [MVP] ✅ [COMPLETED]
**Description:** As a cook browsing the Library or What to Cook, I want tapping a recipe card to open **View Recipe** first (with `All / Mine / Favorites / Starter` filters in Library), and see **`📝 Edit Recipe`** inside View only if I own it—or **`🔀 Remix as My Version`** otherwise—so I never accidentally alter someone else's recipe or feel forced straight into Focus Mode.
**Acceptance Criteria (Gherkin):**
- **Given** a user opens `RecipeLibraryModal.tsx` or `WhatToCookModal.tsx`
- **When** they tap any recipe card (or primary `👁️ View Recipe` action, `min-h-[44px]`)
- **Then** the recipe opens on Recipe View (`/`) so they can inspect ingredients, scale servings, or open Grocery List before launching **`🎯 Start Cooking`**.
- **And** inside Recipe View's `⋯` menu, owners (`isRecipeOwner(recipe, currentUser)`) see **`📝 Edit Recipe`** (plus delete option in Studio), while non-owners see **`🔀 Remix as My Version`** which clones the recipe under `currentUser.id` with *"Adapted from ..."* attribution.

### Story 95: Safe Mid-Cook Session Switch Guard [MVP] ✅ [COMPLETED]
**Description:** As a home cook who already has running timers or checked steps on my current dish, I want a clear confirmation guard when switching to a different recipe in Library or What to Cook, so I don't accidentally lose track of my checked steps while keeping `GlobalTimersBar` timers alive.
**Acceptance Criteria (Gherkin):**
- **Given** the active recipe on `/` has completed steps (`completedStepsCount > 0`)
- **When** the user taps another dish in `RecipeLibraryModal` or `WhatToCookModal`
- **Then** a concise prompt confirms switching (`"Switch from Adai (X/10 done)?"`) while explicitly noting running timers stay active in `GlobalTimersBar`.

---

## Epic 48: Kitchen Productivity Loops (Fast Start, Celebration Loop, Combo Grocery & Private Notes)
**Goal:** Speed up blank recipe capture, close the post-cook feedback loop, connect paired dishes, and clearly separate private notes from public discussion.

### Story 96: Studio Blank Draft 3-Path Fast Start & Paste-Text Recipe Parser [MVP] ✅ [COMPLETED]
**Description:** As a cook opening a blank draft in `/editor`, I want a clean 3-path start screen (**Tamil AI Voice**, **Paste Text Recipe**, or **Start Blank**) instead of immediately confronting empty ratio/metadata forms.
**Acceptance Criteria (Gherkin):**
- **Given** a user opens Noter Studio (`/editor`) with an empty blank draft
- **When** the Studio Setup phase renders
- **Then** a 3-path Fast Start card lets them trigger `🎙️ AI Voice`, paste plain WhatsApp/text recipes into a deterministic parser (`parseTextToStudioDraft`), or dismiss straight into the blank structured editor.

### Story 97: Focus Mode Celebration Post-Cook Loop (`Log Try` + `Reset Checkboxes`) [POLISH] ✅ [COMPLETED]
**Description:** As a cook finishing the final step in `GuidedCookingModal.tsx`, I want direct 1-tap actions on the celebration screen to log my cooking tweak/try or reset step checkboxes for next time.
**Acceptance Criteria (Gherkin):**
- **Given** the user finishes the last step of Focus Mode and sees the Finish Celebration view
- **Then** two primary buttons appear: **`📝 Log Quick Try & Tweak`** and **`↺ Reset Checkboxes & Done`**.

### Story 98: Clickable Pairings Chips & Combo Dish Grocery List (`+ Add Paired Dish`) [POLISH] ✅ [COMPLETED]
**Description:** As a cook planning a multi-dish South Indian meal (e.g., *Adai* paired with *Filter Coffee*), I want pairing tags to open the matching recipe and let Smart Grocery List aggregate paired dishes into one shopping run.
**Acceptance Criteria (Gherkin):**
- **Given** a recipe lists `pairings` that match recipes in Library
- **Then** matching pairing pills on Recipe View can be tapped to View that paired dish, and `GroceryListModal.tsx` offers a **`+ Add Paired Dish`** toggle merging both dishes' aisle quantities cleanly.

### Story 99: Clear Private `🔒 My Kitchen Note` vs Shared `💬 Tries & Q&A` Separation [POLISH] ✅ [COMPLETED]
**Description:** As a cook jotting quick personal reminders (*"reduce oil 10%"*), I want a clearly labeled **`🔒 My Kitchen Note (Only You)`** card distinct from the shared **`💬 Tries & Q&A`** tab.

---

## Epic 49: Warm Cream & Saffron Orange Light Mode, Food Brand Identity & Functional Animations
**Goal:** Deliver a sunlit Cream & Chef Orange kitchen theme, replace generic icons with a crisp culinary pot/steam logo, and add smooth, non-laggy GPU-composited micro-animations.

### Story 100: Warm Cream & Saffron Orange Light Theme (`cream`) + Custom Culinary Food Logo [POLISH] ✅ [COMPLETED]
**Description:** As a daytime cook, I want a warm **Cream & Orange** light mode (`#FFF7EC` cream canvas, `#FFFFFF` cards, `#FF6D00` accents) with crisp light-mode border/surface contrast, paired with a custom food-themed simmering pot SVG logo in `AppNavbar` and PWA icon assets.
**Acceptance Criteria (Gherkin):**
- **Given** a user opens `UserProfileModal` theme selector
- **Then** **"Cream & Chef Orange"** (`id: 'cream'`, `isLight: true`) is selectable alongside existing themes, persists to `localStorage`, and renders readable borders/surfaces across `/` and `/editor`.
- **And** `AppNavbar` and `public/icons/icon.svg` display the custom simmering culinary pot/steam SVG mark.

### Story 101: Functional Zero-Lag Micro-Animations (`Option A` Global + `Option B` Focus Mode) [POLISH] ✅ [COMPLETED]
**Description:** As a stove-side user, I want subtle, 60fps functional motion (`transform`/`opacity` only, respecting `prefers-reduced-motion`): Option A press springs, modal slide-ups, check transitions, and active timer pulses app-wide, plus Option B directional Next/Previous step transitions and celebration pop inside Focus Mode.

---

# ♿ INITIATIVE 20: WCAG AA Accessibility, Keyboard Navigation & Semantic Audit `[POLISH]` ⏳ [IN PROGRESS]

## Epic 50: Studio & Reader Accessibility Hardening (Talos UI/UX Audit)
**Goal:** Resolve all 5 accessibility & semantics findings from the Talos Tools UI/UX audit (`68` → `90+` Accessibility score) across `/editor`, `/`, and shared modals.

### Story 102: WCAG AA Contrast for Muted Text & Input Placeholders [HIGH] ✅ [COMPLETED]
**Description:** Brighten `--color-text-muted` across dark themes (`#9496A1` → `#B2B5C0` on Obsidian, `#A8A29E` → `#BDB7B2` on Cardamom, `#8AA3A8` → `#A3BDC2` on Banana, `#9CA3AF` → `#B5BCC6` on Stainless) and increase placeholder opacity (`/40` → `/75`) so secondary labels and placeholders meet WCAG AA `4.5:1` contrast.

### Story 103: Global `:focus-visible` Keyboard Focus Indicators [HIGH] ✅ [COMPLETED]
**Description:** Add crisp `2px solid var(--color-accent)` `:focus-visible` outlines with `2px` offset across buttons, links, inputs, selects, textareas, tabs, and interactive chips so keyboard-only users can track focus reliably on dark and light themes.

### Story 104: Semantic `<button>` vs `<Link>` & Clickable Card Audit [HIGH] ✅ [COMPLETED]
**Description:** Ensure interactive cards and controls use proper semantic elements (`<button type="button">` for actions, `<Link>` for navigation) without nested interactive elements or mismatched ARIA roles.

### Story 105: Valid Spinbutton Value Range (`min=1`, `max=100`) on Servings Inputs [HIGH] ✅ [COMPLETED]
**Description:** Set `max={100}` and explicit `aria-valuemin={1}`, `aria-valuemax={100}`, `aria-valuenow` on Servings `<input type="number">` controls in `/editor` (`#base-yield-input`) and `/` (`#yield-input`) so assistive technologies never see `valuemax=0`.

### Story 106: WAI-ARIA Tablist Arrow-Key Navigation & `tabpanel` Linkage [MEDIUM] ✅ [COMPLETED]
**Description:** Add `ArrowLeft`, `ArrowRight`, `Home`, and `End` keyboard navigation, roving `tabIndex`, and matching `aria-controls` / `role="tabpanel"` / `aria-labelledby` linkage to `PhaseTabBar` in `/editor` and phase tabs on `/`.

---

# ✨ INITIATIVE 21: First-Time UX Polish, Guest Kitchen, Sticky Sidebar & Mobile Ergonomics `[MVP / POLISH]` ⏳ [IN PROGRESS]

## Epic 51: First-Time Onboarding, Guest Kitchen & Safe Publishing
**Goal:** Give first-time visitors a clean Guest Kitchen experience with a 5-visit Welcome & Tutorial modal, hide internal QA/dev tools behind `?debug=1`, and prevent empty draft publishing.

### Story 107: Active Timers Tray Clearance & Collapsible Pill (`GlobalTimersBar`) [HIGH] ✅ [COMPLETED]
**Description:** Add bottom clearance (`pb-40`) when active timers are present so `GlobalTimersBar` never occludes `One Step at a Time` navigation, and add a compact collapsible pill state (`⏱ MM:SS · Pause`).

### Story 108: Guest Kitchen Default, 5-Visit Welcome/Tutorial Modal & `?debug=1` Dev Gate [HIGH] ✅ [COMPLETED]
**Description:** Default unauthenticated visitors to `"Guest Kitchen"` instead of a hardcoded developer account, auto-open a Welcome + Quick Tutorial modal for the first 5 visits (with a persistent `🧭 Tour` trigger), and gate `HomeFeatureMatrix`, `Manual QA`, `Voice Lab`, and commit/Jest badges behind `?debug=1`.

### Story 109: Studio Publish Validation & Library Delete for Owned Recipes [HIGH] ✅ [COMPLETED]
**Description:** Require a non-empty Recipe Name and at least 1 ingredient or step before publishing in `/editor`, exclude 0-step/0-ingredient recipes from `What to Cook`, and add `Delete` (with confirmation) on user-owned cards in `RecipeLibraryModal`.

### Story 110: Single Primary CTA Hierarchy & Calm Navbar [HIGH] ✅ [COMPLETED]
**Description:** Reserve solid primary orange for one main CTA per view (`Focus Mode` on `/`, `Publish & Cook` on `/editor`) and remove the persistent orange border on inactive `What to Cook` in `AppNavbar`.

### Story 111: Consistent Duration Math, Dual-Unit Grocery Display & Dynamic Prose Quantities [HIGH] ✅ [COMPLETED]
**Description:** Share a single duration helper across `Library` and `Cook Mode`, and tokenize hardcoded quantities (e.g. `400ml water` in `Quick Rava Upma` Step 3) so steps scale with servings.

---

## Epic 52: Desktop Sticky Sidebar, Popover Hygiene & Studio Declutter
**Goal:** Balance desktop Cook Mode, prevent overlapping menus, and simplify Studio Setup.

### Story 112: Single-Column Desktop Cook Mode with Sticky Ingredients Sidebar [MEDIUM] ✅ [COMPLETED]
**Description:** Replace the asymmetric 2-column desktop Cook Mode layout with a balanced single-column recipe flow and a sticky `Ingredients` sidebar on `1440px`.

### Story 113: Popover Auto-Close, Studio `Escape` Binding & `Exclude In-Pantry` Grocery Toggle [MEDIUM] ✅ [COMPLETED]
**Description:** Close sibling popovers when opening `⋯`, bind `Escape` to close Studio's `⋯` menu, and add an `Exclude In-Pantry` toggle in `GroceryListModal` (off by default).

### Story 114: Studio Advanced Accordion & Consistent `Cook Mode` Labeling [MEDIUM] ✅ [COMPLETED]
**Description:** Collapse `Master Ingredient Registry`, `Ratio Groups`, and `Multi-Language Translations` into an `"Advanced"` accordion in Studio Setup, and standardize `Reader View` labels to `Cook Mode`.

---

## Epic 53: Mobile Ergonomics, History Back-Button & Copy Polish
**Goal:** Improve mobile scroll/touch ergonomics, modal Back-button behavior, and minor copy/a11y polish.

### Story 115: Mobile Sticky HUD Docking, Horizontal Scroll Fade & `>= 40px` Touch Targets [MEDIUM] ✅ [COMPLETED]
**Description:** Dock the mobile compact HUD cleanly, add horizontal scroll fade cues on tablists, and enlarge yield `−`/`+` buttons (`>= 40px`) for kitchen ergonomics.

### Story 116: Modal History Back-Button Sync (`Library` & `What to Cook`) [MEDIUM] ✅ [COMPLETED]
**Description:** Push/pop browser history state when opening/closing `Library` and `What to Cook` modals so pressing Browser Back closes the modal instead of leaving the page.

### Story 117: Copy, Truncation, Pantry Deduplication & Screen-Reader Chip Polish [LOW] ✅ [COMPLETED]
**Description:** Fix `"1 Ratios"` → `"1 Ratio"`, wrap theme descriptions in `UserProfileModal`, deduplicate overlapping pantry staples, and include inline chip names in step checkbox `aria-label`.

---

# ⏱️ INITIATIVE 22: Compact Floating Timer Bubble, Persistent Alarm, Manual & Voice Timers `[MVP / POLISH]` ✅ [COMPLETED]

## Epic 54: Lightweight Stove-Side Timer Experience
**Goal:** Replace bulky inline timer cards with a compact floating timer bubble, add persistent audible/visual alarm on completion, and support manual & voice-created custom timers (`"Hey Chef, set timer for 5 minutes for tempering"`).

### Story 118: Compact Inline Timer & Floating Expandable Timer Bubble (`GlobalTimersBar`) [HIGH] ✅ [COMPLETED]
**Description:** Shrink the bulky inline `Step Timer` card in `ActiveCookingHeroCard` into a single compact `⏱ 10:00 · Start Timer` pill (fixing low-contrast button text on Cream theme). Once started, show a small floating timer bubble (`⏱ 09:58`) on screen; tapping it opens a compact popover showing **what the timer is for**, **Pause/Resume**, **Reset**, and **Stop/Dismiss**.

### Story 119: Persistent Timer-Done Notification & Repeating Audio Alarm [HIGH] ✅ [COMPLETED]
**Description:** When a timer reaches `00:00`, play a repeating culinary chime (every ~2.5s for up to 15s, or until dismissed) and show a prominent `"⏰ Timer Done!"` alert banner with **Stop / Dismiss** and **Restart** buttons.

### Story 120: Manual Custom Timer Creation (`+ Timer`) [MEDIUM] ✅ [COMPLETED]
**Description:** Allow users to create a custom timer anytime from the floating timer bar/bubble (`+ Timer`), choosing duration (quick chips `1m / 3m / 5m / 10m / 15m` or custom minutes) and an optional **"What is this timer for?"** label.

### Story 121: Voice Command Custom Timer (`"Hey Chef, set timer for X minutes [for Y]"`) [MEDIUM] ✅ [COMPLETED]
**Description:** Extend `useVoiceNavigation.ts` (Web Speech API) with a lightweight regex intent parser for `"set timer for <N> minutes (for <label>)"` so hands-free cooks can spin up labeled timers by voice with zero server latency.



