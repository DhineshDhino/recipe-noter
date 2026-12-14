---
name: doc-updater
description: >-
  Use after finishing, starting, or changing any story, feature, architecture decision, route, env var, or test, and whenever the user asks to update docs, hand off, or keep documentation in sync. Maps every project doc to what it owns and what to update.
---

# Doc Map & Update Checklist

| File | Owns | Update when |
| :--- | :--- | :--- |
| `docs/SESSION_HANDOFF.md` | Branch/git state, what is done & verified, known issues, next steps | **After every work session or verification round** (update often; another model may continue) |
| `docs/Implementation_Backlog.md` | Initiatives/Epics/Stories, statuses (`⏳ [PLANNED]` → `⏳ [IN PROGRESS]` → `✅ [COMPLETED]`), top overview table | A story starts/finishes, scope changes, new stories (use the `business-analyst` skill for new requirements; next story no. = 89) |
| `docs/Test_Plan.md` | Test cases (`TC-*`), file targets, status | New/changed tests (Initiative 16 cases are `TC-CLD-01..16`) |
| `docs/Modular_Recipe_Technical_Requirements.md` | Schema, tech stack, cloud/offline architecture | Stack, data model, or architecture changes |
| `docs/Design_Theme_Requirements.md` | Obsidian theme, touch targets, mobile/PWA UI spec | New UI patterns/tokens |
| `AGENTS.md` (imported by `CLAUDE.md`) | Always-on agent rules, stack summary, file map, guardrails (§9) | New conventions, new files in the file map, stack/guardrail changes |
| `README.md` | Public overview, tech table, env keys, roadmap table | User-facing features, env vars, initiative status |
| `.agents/skills/*/SKILL.md` | Reusable runbooks | A procedure/workaround is learned or changes |

## Procedure
1. `git status -s` / `git diff --stat` to see what changed.
2. For each changed area, update the owning docs above (statuses, counts like "Stories 1–88", test totals from the latest `npx jest`).
3. Keep numbers honest: only record tests/builds/browser checks you actually ran, with results.
4. Keep `SESSION_HANDOFF.md` current: branch, uncommitted state, last verification, known issues, next 3 steps.
5. Docs-only edits don't need `npx jest`, but mention if tests weren't rerun. Never commit/push without explicit user approval.
