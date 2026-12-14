# Technical Requirements Document: Standardized Modular Recipe System (V2)

## 1. System Vision
A high-precision, technical manual for culinary execution. The system strictly separates **Preparation (Prerequisites)** from **Cooking (Active Execution)** and utilizes a **Relational Ratio Engine** for mathematically sound scaling across yield, taste preferences, and multiple independent ingredient relationships.

---

## 2. Core Architectural Principles

### 2.1 Data Normalization
* **Internal Storage:** Continuous ingredients are normalized to base units (Grams for weight, Milliliters for volume). Discrete/countable ingredients (like eggs or bay leaves) retain their specific unit (e.g., "count" or "pieces").
* **Display Layer:** Viewer sees values in precise decimals accompanied by the unit (e.g., "12.55 g" or "3 count").

### 2.2 Multi-Group Relational Ratio Engine
* **Independent Ratio Groups:** A recipe can contain multiple independent mathematical sets (e.g., a "Batter Ratio" and a "Liquid Ratio").
* **Yield Scaling:** A global multiplier affects all ingredients and yield-dependent step durations.
* **Tolerance Sliders:** "Spice" and "Sweetness" inputs. 
    * Mandatory tagging of source ingredients.
    * Linear scaling fallback (Low: 50%, High: 150%).
* **Optional Ingredients:** Fixed quantities that do not scale with yield; a warning is displayed to the viewer if they are included.
* **Substitutions:** Handled via "Tagged Equivalents" (1:1 interchangeability unless adjusted). Substitutions are scoped strictly per-recipe or per-block to ensure exact control.

---

## 3. Data Structure (The "Noter" Experience)

### 3.1 Multi-Block Hierarchy
Recipes are structured into **Component Blocks** (e.g., "The Marinade," "The Tempering").
* **Prep Blocks:** Offline prerequisites.
* **Cook Blocks:** Active stove-side steps.
* **Passive Blocks:** Waiting periods (soaking, marinating, proofing). These act as milestones that distinctly separate active prep from active cooking.

### 3.2 Ingredient & Ratio Management
* **Master Registry:** Every recipe maintains a central Master Ingredient List.
* **Ratio Registry:** A dedicated section where the Noter defines mathematical relationships between specific ingredients from the Master Registry.
* **Scoped Collection:** Within a Component Block, the Noter "collects" ingredients via autocomplete. 
* **Dynamic Sync:** Adding an ingredient inside a block automatically updates the Master Registry.

### 3.3 Atomic Step Entry
* **Granularity:** Every instruction is a discrete object.
* **Time Logic:** Steps can be flagged as "Fixed" or "Yield-Dependent."
* **Heat/Temp:** Hybrid input allowing both Intensity (Medium) and Precision Temperature (180°C).
* **Embedded Tools:** Equipment is mentioned directly within step text and aggregated into a global "Required Equipment" checklist for upfront "Mise en Place".

---

## 4. The Viewer Experience (UI/UX)

### 4.1 Responsive Dashboard Layout
* **Large/Medium Devices:** Two-column Dashboard View (Prep vs. Cook).
* **Mobile Devices:** Single-column vertical stack.
* **Contextual Callouts:** "Important Secrets" or "Critical Processes" are displayed as pro-tips alongside relevant steps.

### 4.2 Interactive Workflow
* **Progress Tracking:** Individual checkboxes for steps and integrated timers.
* **Strict Mode Validation:** If a user manually modifies an ingredient that is part of a **Ratio Group**, the system flags a "Ratio Mismatch" and prompts to either auto-scale the entire group or confirm the break in ratio.

---

## 5. Implementation Schema (Typescript)

```typescript
type Unit = "g" | "ml" | "count" | string;

interface Version {
  versionName: string; // e.g., "Mom's Version", "Grandmom's Authentic"
  author?: string;
  timestamp: Date;
}

interface IngredientTranslation {
  language: string; // e.g., "Tamil", "Hindi"
  name: string;
}

interface IngredientRegistry {
  id: string;
  defaultName: string;
  translations: IngredientTranslation[];
}

interface Recipe {
  id: string;
  name: string;
  baseYield: number; // The anchor serving size (e.g., number of people) defined by the noter
  versionHistory: Version[];
  masterIngredients: IngredientRegistry[];
  requiredEquipment: string[]; // Aggregated checklist of tools needed
  ratioGroups: RatioGroup[]; // Centralized ratio management
  prepBlocks: ComponentBlock[];
  passiveBlocks: ComponentBlock[]; // Waiting periods (e.g., marinating)
  cookBlocks: ComponentBlock[];
  pairings: string[];
}

interface RatioGroup {
  id: string;
  name: string; // e.g., "Batter Consistency", "Liquid-to-Grain"
  members: {
    ingredientId: string;
    parts: number; // The relational unit (e.g., 1 part, 2 parts)
  }[];
  isStrict: boolean; // Triggers the "Mismatch" UI warning
}

interface ComponentBlock {
  name: string;
  totalDurationInMinutes: number; // Mandatory total time for this block
  ingredients: ScopedIngredient[];
  steps: AtomicStep[];
}

interface AtomicStep {
  text: string;
  duration?: {
    value: number;
    isYieldDependent: boolean;
  };
  heat?: {
    intensity: "Low" | "Medium" | "High";
    precisionTemp?: number;
  };
  isCritical: boolean;
}

interface ScopedIngredient {
  ingredientId: string;
  quantity: number; // Base quantity anchored to baseYield
  unit: Unit; // Unit lives locally in the scope
  isOptional: boolean; // If true, fixed quantity + scaling warning
  allowedSubstitutes?: string[]; // Array of ingredient IDs allowed as substitutes for this block
  tags: ("spice" | "sweet")[];
}
```

---

## 6. Technology Stack
* **Framework:** Next.js 16 (App Router + Turbopack for frontend UI and server-side `/api/*` Route Handlers).
* **Cloud Hosting (Planned — Initiative 16):** Vercel Hobby (`$0`, no credit card, automatic HTTPS for mobile mic, Web Speech API, and Screen Wake Lock).
* **Database & Auth (Planned — Initiative 16):** Firebase Cloud Firestore + Firebase Google Authentication (`Spark` free tier — `1 GiB` storage, `50k` reads/day, `20k` writes/day, native `IndexedDB` offline persistence, never pauses), paired with local `localStorage` Redux persistence. *(Replaces earlier MongoDB/Mongoose draft; Firebase App Hosting & Cloud Storage for Firebase are avoided as both require Blaze billing cards.)*
* **Media & Audio Storage (Planned — Initiative 16):** Cloudinary Free Tier (`res.cloudinary.com` WebP URLs via client-side `<300 KB` compression) + **Vercel Blob (`1 GB` free on Hobby, zero 7-day pause)** for storing raw `.webm`/`.m4a` voice clips during initial `/voice-lab` benchmarking.
* **AI Extraction & Benchmarking (Planned — Initiative 16):** 3-combination `/voice-lab` evaluation pipeline comparing **Gemini 2.5 Flash Direct**, **Groq Whisper Large V3 Turbo + `culinaryWordConverter` + Llama 3.3 70B**, and **Sarvam AI Saaras + `culinaryWordConverter` + Gemini 2.5 Flash**.
* **Styling:** Tailwind CSS v4 (Modern Chef multi-tier obsidian dark aesthetic).
* **State Management:** Redux Toolkit (relational ratio scaling engine, timers, pantry, editor studio, and cloud/local hydration).

---

## 7. Mobile PWA & Zero-Cost Cloud Architecture (Initiative 16)
* **Installable Mobile PWA:** `src/app/manifest.ts` + `public/sw.js` deliver standalone Home-Screen launch (`#0E0F12`), `env(safe-area-inset-*)` notch spacing, and offline app-shell caching.
* **Firestore `1 MiB` Document Guardrail:** Base64 `data:image/` payloads are prohibited in persisted Firestore documents (`recipes/{recipeId}`, `users/{uid}`). Step and try photos are resized client-side via HTML5 `<canvas>` (`<=1600px`, `<300 KB` WebP) and uploaded directly to Cloudinary using short-lived signed parameters from `/api/media/sign-cloudinary`.
* **Audio Vault & 3-Combo Voice Lab (`/voice-lab`):** Mobile `MediaRecorder` negotiates `audio/mp4` (iOS Safari) or `audio/webm;codecs=opus` (Android/Desktop Chrome), archives raw clips (~360 KB/min) in **Vercel Blob (`1 GB` free)** during initial R&D via `/api/audio/upload` (storing only `audioUrl` + metadata in Firestore), and evaluates 3 decoder + `culinaryWordConverter` + LLM pipelines via `/api/ai/benchmark` with blind ratings and `WER`/`CER` tracking.
* **Security & Graceful Degradation:** Protected API routes verify Firebase ID tokens and `ALLOWED_CHEF_EMAILS`. Firestore access is enforced via `firestore.rules` (authored by `firestore-rules-author`). When cloud keys are unset locally or in Jest, the app degrades cleanly to `mockRecipes` and `localStorage`.