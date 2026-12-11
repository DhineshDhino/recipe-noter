---
name: free-tier-cloud-stack
description: >-
  Use when adding hosting, database, auth, storage, image upload, or deployment work (Firebase, Firestore rules, Vercel, Cloudinary, env vars) to this project, or when evaluating a new cloud service. Enforces the zero-card, zero-pause stack.
---

# Free-Tier Cloud Stack Rules

**Stack:** Vercel Hobby (hosting) · Firebase Spark (Firestore + Google Auth) · Vercel Blob (audio, 1 GB) · Cloudinary Free (photos). No credit card, nothing that pauses after 7 days idle.

**Never use:** Firebase App Hosting, Cloud Storage for Firebase (Blaze/card), Supabase (7-day pause).

## Rules
- No `data:image/*` or `data:audio/*` strings in Firestore or cloud-synced Redux (1 MiB doc limit). Photos: client canvas resize (≤1600px, <300 KB WebP) → signed Cloudinary upload (`POST /api/media/sign-cloudinary`) → store `res.cloudinary.com` URL.
- `firestore.rules` must be authored by the `firestore-rules-author` subagent only. Rules: `users/{uid}` owner-only; recipes public-read, allowlisted-write; reject base64 payloads.
- Secrets server-only (never `NEXT_PUBLIC_`), except Firebase web config. Gate AI/media/write routes with Firebase ID token + `ALLOWED_CHEF_EMAILS` (`src/lib/firebase/authGuard.ts`).
- Always keep a local fallback (`mockRecipes` + `localStorage`) when env vars are unset so `npx jest` and offline dev work. Use `src/lib/env.ts` capability flags.
- Deployment/credentials need the user (Vercel login, Firebase `login`, enabling Google provider, API keys). Ask rather than improvising; use the installed Vercel/Firebase plugins and their skills.
- Next.js 16 differs from training data: read `node_modules/next/dist/docs/` before writing framework code.
