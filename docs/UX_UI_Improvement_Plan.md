# UX / UI Improvement Plan (V2)

Companion to the interactive wireframes: `ux_ui_wireframes_and_themes.html` (mobile 375×812 and laptop 1440×900, 4 themes).

## 1. Fresh-eyes code review (research subagent) — status

The reviewer did a targeted read only; it did not run tests or read every file.

| # | Finding | Status |
|---|---|---|
| P0-1 | Optional auth fails open when Firebase env is missing | **Fixed**: returns 503 in production (`apiHelpers.ts`) |
| P0-2 | Empty `ALLOWED_CHEF_EMAILS` lets any Google user in | **Fixed**: denied in production |
| P0-3 | `/api/recipes/[id]/translate` had no auth or size cap | **Fixed**: auth guard + 200 KB cap; client sends token |
| P0-4 | MP3 5 MB cap vs Vercel 4.5 MB body limit (base64 +33%) | **Fixed**: clips 3.2–5 MB upload directly via Vercel Blob (`/api/audio/blob-token` + `@vercel/blob/client`); smaller clips inline base64 |
| P1-5 | Size check after full body parse; in-memory cooldown; 400 for server faults | **Fixed**: pre-parse `content-length` + base64 length guards, `500` server-fault responses, and REST-based durable Upstash Redis rate limiter (`rateLimit.ts`) with bounded pruned in-memory fallback |
| P1-6 | Demo fallback could be mistaken for the user's audio (confidence default 98) | **Fixed**: `demo-mode-banner` always shown in review step when `extractionMode === 'demo'`; default demo confidence lowered to `40` |
| P1-7 | No AbortController on modal close; extra MIME types (`audio/opus`, `audio/x-aac`, `audio/3gpp`) | **Fixed**: `AbortController` cancels in-flight extraction on modal close/unmount; `audio/opus`, `audio/x-opus`, `audio/x-aac` normalized; 401 appends friendly Google sign-in prompt |
| P1-8 | Empty MIME with unknown extension treated as webm | **Fixed**: empty MIME now requires `hasAudioExt` or no filename |
| P1-10/11 | Ollama endpoint SSRF hygiene; `/api/recipes` writes are in-memory mocks | **Fixed**: loopback-only `isAllowedOllamaEndpoint()` unless `ALLOW_REMOTE_OLLAMA=true`; `/api/recipes` POST/PUT/DELETE responses explicitly labeled `persistence: 'memory-mock'` (client Firestore sync is authoritative) |
| P2 | Substitution `critical` flag, lower weight for substituted matches, benchmark route size cap | **Fixed**: `criticalIngredientIds` guard skips structural swaps; `effectiveMatchScore` weights swaps at `0.5×` without inflating `matchPercentage`; benchmark route size cap added |

## 2. Page-by-page plan

**Cook Mode `/`**
- Mobile: sticky HUD with safe-area padding (no overlap with timers bar), ingredient accordions collapsed by default, 44px step rows, inline substitution row ("use butter 1:1"), "auto-translated" badge.
- Laptop: two columns (Prep+Rest | sticky Cook), HUD as a top bar, language pills in header.

**What to Cook**
- Mobile: bottom-sheet filters with sticky "Show N recipes", persisted pantry and time budget, "why ranked" on each card, "can make now" vs "buy 1–2 items" sections.
- Laptop: left filter rail, two-column cards.

**Noter Studio `/editor`**
- Mobile: sticky phase tabs, drag handles, autosave chip, draft restore.
- Laptop: live preview split pane, keyboard shortcuts, undo/redo.

**Voice AI & Lab**
- Stage progress with cancel, confirm step (name, size, duration, player) before submit, editable transcript with re-extract, field-level confidence, clear DEMO/LIVE + provider badge, "Sign in to use Voice AI" prompt on 401.

## 3. Color options (Tailwind v4 `@theme` tokens)

| Theme | Background | Card | Accent | Success |
|---|---|---|---|---|
| 1 Obsidian Chef Ember (current) | `#0E0F12` | `#16171B` | `#FF6D00` | `#10B981` |
| 2 Cast-Iron & Cardamom | `#12100E` | `#1C1917` | `#EA580C` | `#84CC16` |
| 3 Madras Filter Ivory (light) | `#FAF7F2` | `#FFFFFF` | `#C2410C` | `#15803D` |
| 4 Midnight Banana Leaf | `#0B1114` | `#131C21` | `#14B8A6` | `#FB923C` |

```css
@theme { --color-background:#0E0F12; --color-card-bg:#16171B; --color-accent:#FF6D00; }
[data-theme="cardamom"] { --color-background:#12100E; --color-card-bg:#1C1917; --color-accent:#EA580C; }
[data-theme="ivory"]    { --color-background:#FAF7F2; --color-card-bg:#FFFFFF; --color-accent:#C2410C; --color-foreground:#1C1917; }
[data-theme="banana"]   { --color-background:#0B1114; --color-card-bg:#131C21; --color-accent:#14B8A6; }
```
Note: hard-coded colors such as `bg-[#0B0C0E]` in `GuidedCookingModal` must move to tokens before theming works.

## 4. Suggested order
1. Close remaining P1 review items (voice flow).
2. Token migration + theme switcher (Profile modal).
3. What to Cook bottom sheet, Studio split pane, Voice stage UI.

**Decision needed:** which theme to adopt (or ship a switcher with all four)?
