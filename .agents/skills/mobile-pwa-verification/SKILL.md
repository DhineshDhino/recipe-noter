---
name: mobile-pwa-verification
description: >-
  Use when building or changing any phone UI, PWA, navbar, modal, or layout in this Next.js 16 project, or when asked to test on mobile / at 375x812 in Chrome. Covers responsive rules, safe areas, and the sandbox-safe live browser test procedure.
---

# Mobile PWA Build & Live Verification

## Design rules (phones 360–430px)
- Primary nav on `<md` is a fixed bottom 5-tab bar (`AppNavbar.tsx`); page wrapper has `pb-24 md:pb-0`. Never put `backdrop-filter` on `<nav>` itself (it becomes the containing block for `position: fixed` children) — use an absolutely positioned background layer.
- Modals: `max-h-[88dvh] sm:max-h-[90vh]` + `overflow-y-auto`. Sticky/fixed bars use `env(safe-area-inset-*)`.
- Touch targets ≥ 36–44px; avoid text-only tiny rows. Long labels: `truncate` with explicit `max-w-*`.
- Popovers on phones: `fixed inset-x-3`, not `absolute right-0 w-72`.
- Do not duplicate button text in the DOM (Jest tests use `getByText`).
- SSR/hydration: anything derived from localStorage/Redux-persisted state must render defaults first, then update after mount (`mounted` guard + `suppressHydrationWarning`).

## Live verification procedure (sandbox-safe)
`next dev` (Turbopack) panics in the Antigravity sandbox on PostCSS. Use production mode:
1. `npm run build` with `BypassSandbox: true` (needs Google Fonts).
2. `npx next start -p 3001` as a daemon (kill it when done).
3. Delegate to the `browser` subagent (do NOT curl/lsof localhost). Chrome remote debugging must be enabled at `chrome://inspect/#remote-debugging`.
4. Use the `emulate` tool with viewport `375x812x2,mobile,touch` (`resize_page` clamps to ≥500px).
5. Check: `scrollWidth === innerWidth`, no element overlap via `getBoundingClientRect`, no truncated tab labels, console has 0 errors/hydration warnings.
6. Screenshots: call `take_screenshot` WITHOUT `filePath` (explicit paths are rejected); read the returned `media_0.png` path.
7. Update `docs/SESSION_HANDOFF.md` after each verification round.
