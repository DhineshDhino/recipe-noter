---
name: local-dev-runbook
description: >-
  Use when running, building, testing, or debugging this project locally (dev server, production server, Jest, ports, env vars, sandbox quirks) or when onboarding another agent/model to the repo.
---

# Local Run Configs

| Goal | Command | Notes |
| :--- | :--- | :--- |
| Unit tests | `npx jest` | Must be 100% green (26 suites / 310+ tests). Single: `npx jest path/to/file.test.tsx` |
| Production build | `npm run build` | Run with `BypassSandbox: true` (needs Google Fonts for Geist). |
| Prod server (preferred for browser tests) | `npx next start -p 3001` | Works inside the sandbox. Run as daemon; kill after use. |
| Dev server | `npm run dev` | Turbopack panics in the sandbox (PostCSS IPC). Works on the user's own terminal. Port falls back 3000→3001 if busy. |
| Phone on same Wi-Fi | `npm run dev -- -H 0.0.0.0` then `http://<mac-ip>:3000` | Mic/Wake Lock need HTTPS, so use Vercel for those. |
| Lint | `npm run lint` | |

## Env (`.env.local`, template `.env.example`, git-ignored)
`NEXT_PUBLIC_FIREBASE_{API_KEY,AUTH_DOMAIN,PROJECT_ID,APP_ID}`, `ALLOWED_CHEF_EMAILS`, `CLOUDINARY_{CLOUD_NAME,API_KEY,API_SECRET}`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `SARVAM_API_KEY`, `BLOB_READ_WRITE_TOKEN`. All optional: unset ⇒ local mock mode. Check `GET /api/health` for capability flags.

## Gotchas
- Never probe localhost with curl/lsof when a `browser` subagent is the tester; delegate instead.
- Git: stay on `feature/mobile-pwa-phone-mvp`; creating branches/commits may need `BypassSandbox: true`; always ask the user before commit/push.
- After code edits that affect UI, rebuild before re-testing with `next start`.
- Persisted state lives in localStorage keys `what2cook_redux_state_v1`, `what2cook_user_workspace_v1:<uid>`, `what2cook_known_users_v1` — clear them when reproducing first-run bugs.
- Record results in `docs/SESSION_HANDOFF.md` (see `doc-updater` skill).
