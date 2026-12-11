# Design Theme & UI Guidelines: Modular Recipe System

## 1. Overall Aesthetic & Vibe
**The "Modern Chef / High-End Kitchen"**
This is a sleek, premium dark mode aesthetic. It uses deep charcoals with a vibrant, energetic accent color (like stove-flame orange) to draw attention to active cooking steps. The design emphasizes precision without feeling overly clinical.

![UI Goal](./UI-Goal.png)

---

## 2. Color Palette & Elevation Architecture
* **Multi-Tier Obsidian Elevation:**
  * **Base Background:** Deep Obsidian Black (`#0E0F12`). Prevents harsh screen glare in bright kitchens while maintaining true contrast.
  * **Level 1 Card Surfaces:** Deep Charcoal (`#16171B`). Used for core phase blocks and content containers.
  * **Level 2 Elevated Surfaces:** Charcoal Tint (`#1F2026`). Used for modal sheets, sticky floating bars, and popovers.
  * **Level 3 Interactive Controls:** Surface Grey (`#262730`). Used for active buttons and nested sub-cards.
* **Translucent Hairline Borders:** Strictly avoid opaque `#333333`. Use translucent white borders (`border-white/[0.08]` default, `border-white/[0.15]` on hover) and `#262732` (`border-subtle`) for inner dividers.
* **Text Contrast:** High-contrast off-white (`#EDEDF0`) for primary readability; muted grey (`#9496A1`) for secondary metadata and units.
* **Accent Color:** "Stove-Flame" Warm Orange (`#FF6D00` / `#FF7D1A`). Used strictly to highlight active steps, timers, interactive inputs, and scaled quantity values, accompanied by subtle ambient glows (`rgba(255, 109, 0, 0.12)`).
* **Warning/Alert Color:** Vibrant Red (`#EF4444` / `#FF3B30`) for "Ratio Mismatch" warnings and critical step callouts.
* **Success/Active State:** Emerald (`#10B981`) for completed steps, wake lock indicators, and completed timers.
* **Optional/Caution Color:** Amber (`#F59E0B`) for optional ingredient badges and non-blocking warnings.

---

## 3. Typography & Touch Ergonomics
* **Headings:** Modern, geometric sans-serif (Inter) for a clean, sharp look.
* **Body Text:** Highly readable sans-serif, optimized for quick scanning from a distance.
* **Numbers & Quantities:** Monospaced / tabular numerals are **mandatory** for all precision metrics (e.g., `12.55 g`, `03:45`). Values must align vertically.
* **Stove-Side Touch Ergonomics:**
  * **Minimum Hitbox:** 44×44px touch area for all interactive elements.
  * **Ingredient & Step Rows:** Expanded `py-2.5 px-3 rounded-xl` with interactive hover pseudo-states (`hover:bg-white/[0.03]`).
  * **Control Envelopes:** Standardized height (`h-9` or `py-1.5 px-3`) across servings inputs, unit toggles, and metadata pills.
* **Corner Radius Geometry:**
  * Containers & Modals: `rounded-2xl` (16px)
  * Controls & Inputs: `rounded-xl` (12px)
  * Badges & Indicators: `rounded-full` (9999px)

---

## 4. UI Components & Elements

### 4.1 Dashboard Layout
* **Two-column grid** on large screens: Prep/Passive on the left, Active Cooking on the right.
* **Single stacked column** on mobile, ordered: Prep → Passive → Cook.
* The Active Cooking column is `sticky` on desktop so stove-side steps are always visible during scroll.
* Sticky headers and floating toolbars use frosted glassmorphism (`backdrop-blur-xl bg-[#0E0F12]/85`).

### 4.2 Cards & Blocks
* Component blocks use `rounded-2xl` dark cards with hairline translucent borders (`border-white/[0.08]`) and elevation shadow.
* Active Cook blocks have an accent-colored left-edge `stripe` (gradient bar on the left side).

### 4.3 Checkboxes & Steps
* Custom styled to blend with the dark theme. Native bright white browser checkboxes are strictly forbidden.
* Must be sleek dark squares (`rounded-lg`, `w-5 h-5`) with custom checkmarks that illuminate with the Accent Color when checked.

### 4.4 Badges & Tags (Inline Rule)
All badges and tags must render **inline** alongside their associated text — never stacked below:

| Badge | Color | Rule |
|---|---|---|
| `Critical` | Red (`#FF3B30`) + glow | Inline after step text |
| `Optional` | Amber border + subtle bg | Inline after ingredient name |
| `⏱ Duration` | Muted border, mono font | Inline after step text |
| `🔥 Heat` | Orange tint + border | Inline after step text |

### 4.5 Ingredient Override Inputs (Story 5 & 6)
* Ingredient quantity values in accordions are **editable number inputs**, not static text.
* Inputs use transparent backgrounds with a subtle border that turns Accent-colored on focus.
* Quantities that differ from the base (due to yield scaling or manual override) display in **Accent color, bold font**.
* When a manual override is active, a small `(overridden)` label appears in amber mono font next to the ingredient name.

### 4.6 Ratio Mismatch Banner (Story 6)
* When a strict ratio group is broken, a full-width `⚠️ Ratio Mismatch` banner appears above the recipe body.
* Banner uses the Warning Red color with a subtle glow (`box-shadow: 0 0 16px rgba(255, 59, 48, 0.15)`).
* Must contain two clear CTAs:
  * **"Auto-scale Group"** — Accent-colored primary button. Restores mathematical consistency.
  * **"Confirm Break"** — Muted secondary button. Dismisses warning and keeps user's values.
* Banner shows the affected group name and the expected quantities for transparency.

### 4.7 Accordions
* Use native HTML `<details>`/`<summary>` with a CSS chevron that rotates 180° when open.
* The summary chevron is Accent-colored.
* Two tiers: **Global Phase accordion** (heavier border/card) and **Local Block accordion** (lighter border).

### 4.8 Yield Input (Story 5)
* Located in the header alongside the recipe name.
* A transparent number input with a "Servings" label.
* When `targetYield !== baseYield`, a small `(base: N)` hint appears in muted mono font.
* Changing yield resets all manual overrides and clears mismatch banners.

### 4.9 Tolerance Sliders (Story 7 — Planned)
* High-visibility gradient sliders (dark → Stove-Flame Orange).
* An illuminated "thumb" that glows when active.

### 4.10 Timers (Story 9 & 69)
* Neon/glowing circular progress rings.
* "Start Timer" button visible only on steps with a defined duration.

### 4.11 Mobile PWA, Safe Areas & Cloud Sync Indicators (Initiative 16 — Planned)
* **Standalone PWA Viewport:** Manifest `theme_color` and `background_color` strictly match `#0E0F12` so iOS/Android status bars blend seamlessly into the obsidian canvas.
* **Notch & Home-Indicator Safe Areas:** Sticky `AppNavbar` and floating `GlobalTimersBar` incorporate `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` padding so interactive controls retain `>= 44×44px` clearance on edge-to-edge mobile screens.
* **Sync & Offline Status Pill:** Subtle `rounded-full` header indicator showing `☁️ Synced` (muted emerald/grey) vs `📡 Offline — Saved Locally` (amber `#F59E0B` subtle tint) without obscuring recipe steps.
* **Mobile Camera Upload States:** Photo capture triggers in `MediaPoolManager` and `RecipeTryModal` use `rounded-xl` `#262730` buttons with `#FF6D00` accent progress bars during client-side WebP compression and Cloudinary upload.

---

## 5. Dark Mode Policy
* **Default:** Dark Mode native only. The application is built specifically for Dark Mode.
* No light mode toggle is planned until the product reaches a public beta.
