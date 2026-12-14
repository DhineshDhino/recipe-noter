---
name: voice-benchmarking
description: >-
  Use when working on voice recording, Tamil/Tanglish speech-to-text, the /voice-lab benchmarking arena, the culinary word converter, audio storage, or comparing STT/LLM pipelines (Epic 45, Stories 84-88).
---

# Voice Capture & STT Benchmarking (What 2 Cook)

## Capture
- Probe `MediaRecorder.isTypeSupported`: `audio/mp4` (iOS Safari) → `audio/webm;codecs=opus` (Chrome/Android). Cap recordings at 3 min; handle mic-permission denial. Mic/Wake Lock need HTTPS (Vercel) or localhost.
- Guard browser APIs with `typeof window !== 'undefined'` so Jest passes.

## Storage (locked decision)
- Raw clips → Vercel Blob (1 GB free, no pause), `<= 5 MB`, via `POST /api/audio/upload`. Only `audioUrl` + metadata (`durationSec, speakerId, promptId, mimeType`) in Firestore/localStorage. Never base64 audio in Firestore (1 MiB limit).

## Pipelines (3 combos, run in parallel with `Promise.allSettled`, record latency + schema validity)
1. `gemini-direct`: Gemini 2.5 Flash multimodal audio → Tamil + Tanglish + `Recipe` JSON.
2. `groq-lexicon-llama`: Groq `whisper-large-v3-turbo` → `culinaryWordConverter` → Llama 3.3 70B.
3. `sarvam-lexicon-gemini`: Sarvam Saaras STT → `culinaryWordConverter` → Gemini 2.5 Flash.
- Missing API key ⇒ graceful demo/mock fallback; keys stay server-side (`GEMINI_API_KEY`, `GROQ_API_KEY`, `SARVAM_API_KEY`, `BLOB_READ_WRITE_TOKEN`). Check current SDK docs (gemini-api MCP `gemini_search_docs`) before writing Gemini calls.

## Word & measure converter (`src/lib/ai/culinaryWordConverter.ts`, pure + unit-tested)
- Dialect → canonical ingredient IDs (thoora parupu→`ing_toor_dal`, karuveppilai→`ing_curry_leaves`, perungayam→`ing_asafoetida`).
- Traditional units: 1 aazhakku≈168 ml, 1 ulakku≈336 ml, 1 tumbler=200 ml, 1 sittigai=1 pinch, kai alavu=1 handful.
- Expose raw-vs-converted diff so converter gains are measured separately from STT.

## Evaluation
- Blind Option A/B/C; hide model names until vote. Rate word accuracy and ingredient/quantity accuracy (1–5), pick winner, allow inline transcript correction.
- `computeWerAndCer(hyp, ref)` = Levenshtein over words / characters. Leaderboard: win %, avg stars, latency, schema pass %, WER/CER; batch re-run on vaulted clips.
- Routes: `/voice-lab`, `/voice-lab?combo=1|2|3|blind`, `/voice-lab/leaderboard`.
