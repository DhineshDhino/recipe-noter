'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { loadRecipeIntoEditor } from '@/store/editorSlice';
import { RootState } from '@/store/store';
import {
  ALL_COMBO_IDS,
  PIPELINE_METADATA,
  VOICE_LAB_PROMPTS,
} from '@/lib/ai/benchmarkPipelines';
import { computeWerAndCer } from '@/lib/ai/benchmarkMetrics';
import {
  loadVoiceLabRecordings,
  saveVoiceLabEvaluation,
  saveVoiceLabRecording,
} from '@/lib/ai/voiceLabStorage';
import { buildClientAuthHeaders } from '@/lib/firebase/authGuard';
import { MAX_AUDIO_BYTES, normalizeAudioMimeType } from '@/lib/apiHelpers';
import {
  INLINE_AUDIO_CAP_BYTES,
  uploadLargeAudioDirect,
} from '@/lib/audioUploadClient';
import { useVoiceRecorder } from '@/lib/useVoiceRecorder';
import {
  VoiceBenchmarkEvaluation,
  VoicePipelineComboId,
  VoicePipelineResult,
  VoiceRecordingMetadata,
} from '@/lib/types';

const OPTION_LETTERS = ['Option A', 'Option B', 'Option C'];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const readAudioFileAsBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      resolve(result.includes(',') ? result.split(',')[1] : result);
    };
    reader.onerror = () => reject(new Error('Failed to read audio file'));
    reader.readAsDataURL(file);
  });

export default function VoiceLabPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const currentUser = useSelector((state: RootState) => state.recipe.currentUser);

  const recorder = useVoiceRecorder();
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const uploadedObjectUrlRef = useRef<string | null>(null);

  const [mounted, setMounted] = useState(false);
  const [selectedPromptId, setSelectedPromptId] = useState<string>(VOICE_LAB_PROMPTS[0].id);
  const [transcriptHint, setTranscriptHint] = useState<string>(
    VOICE_LAB_PROMPTS[0].tanglishPrompt
  );
  const [uploadedAudio, setUploadedAudio] = useState<{
    fileName: string;
    mimeType: string;
    audioBase64?: string;
    audioUrl?: string;
    previewUrl: string | null;
  } | null>(null);
  const [blindMode, setBlindMode] = useState<boolean>(true);
  const [activeCombos, setActiveCombos] = useState<VoicePipelineComboId[]>(ALL_COMBO_IDS);
  const [isRunning, setIsRunning] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [results, setResults] = useState<VoicePipelineResult[]>([]);
  const [currentRecordingId, setCurrentRecordingId] = useState<string>('rec_prompt_default');
  const [showConvertedDiff, setShowConvertedDiff] = useState<boolean>(true);
  const [revealed, setRevealed] = useState<boolean>(false);

  const [ratings, setRatings] = useState<
    Record<string, { wordAccuracy: number; ingredientAccuracy: number }>
  >({});
  const [winnerComboId, setWinnerComboId] = useState<VoicePipelineComboId | ''>('');
  const [groundTruthText, setGroundTruthText] = useState<string>('');
  const [recordings, setRecordings] = useState<VoiceRecordingMetadata[]>([]);

  useEffect(() => {
    setMounted(true);
    setRecordings(loadVoiceLabRecordings());

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const comboParam = params.get('combo');
      const modeParam = params.get('mode');

      if (comboParam === '1') {
        setActiveCombos(['gemini-direct']);
        setBlindMode(false);
      } else if (comboParam === '2') {
        setActiveCombos(['groq-lexicon-llama']);
        setBlindMode(false);
      } else if (comboParam === '3') {
        setActiveCombos(['sarvam-lexicon-gemini']);
        setBlindMode(false);
      } else if (comboParam === 'blind' || modeParam === 'blind') {
        setActiveCombos(ALL_COMBO_IDS);
        setBlindMode(true);
      }
    }

    return () => {
      if (uploadedObjectUrlRef.current) {
        URL.revokeObjectURL(uploadedObjectUrlRef.current);
        uploadedObjectUrlRef.current = null;
      }
    };
  }, []);

  const clearUploadedAudio = () => {
    if (uploadedObjectUrlRef.current) {
      URL.revokeObjectURL(uploadedObjectUrlRef.current);
      uploadedObjectUrlRef.current = null;
    }
    setUploadedAudio(null);
  };

  const handleSelectPrompt = (promptId: string) => {
    clearUploadedAudio();
    setSelectedPromptId(promptId);
    const card = VOICE_LAB_PROMPTS.find((p) => p.id === promptId);
    if (card) {
      setTranscriptHint(card.tanglishPrompt);
    }
  };

  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > MAX_AUDIO_BYTES) {
      setStatusMessage('Audio file exceeds the 20 MB limit.');
      return;
    }

    try {
      const normalized = normalizeAudioMimeType(file.type, file.name);
      const previewUrl =
        typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
          ? URL.createObjectURL(file)
          : null;
      if (uploadedObjectUrlRef.current) {
        URL.revokeObjectURL(uploadedObjectUrlRef.current);
      }
      uploadedObjectUrlRef.current = previewUrl;
      recorder.clearRecording();

      if (file.size > INLINE_AUDIO_CAP_BYTES) {
        setStatusMessage(`Uploading "${file.name}" (${(file.size / 1048576).toFixed(1)} MB) — 5%`);
        const uploaded = await uploadLargeAudioDirect(
          file,
          normalized.canonicalMime,
          (pct) => {
            setStatusMessage(
              `Uploading "${file.name}" (${(file.size / 1048576).toFixed(1)} MB) — ${pct}%`
            );
          }
        );
        setUploadedAudio({
          fileName: file.name,
          mimeType: normalized.canonicalMime,
          audioUrl: uploaded.audioUrl,
          previewUrl,
        });
      } else {
        const audioBase64 = await readAudioFileAsBase64(file);
        setUploadedAudio({
          fileName: file.name,
          mimeType: normalized.canonicalMime,
          audioBase64,
          previewUrl,
        });
      }

      setSelectedPromptId('freeform');
      setTranscriptHint('');
      setStatusMessage(`Loaded "${file.name}" (${normalized.canonicalMime}). Ready to benchmark!`);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : 'Failed to read selected audio file.'
      );
    }
  };

  const archiveClipIfPresent = async (): Promise<VoiceRecordingMetadata | null> => {
    const activeBase64 = uploadedAudio?.audioBase64 || recorder.audioBase64;
    const activeMime = uploadedAudio?.mimeType || recorder.mimeType;
    const activeFileName = uploadedAudio?.fileName;
    if (!activeBase64) return null;
    try {
      const headers = await buildClientAuthHeaders({ 'Content-Type': 'application/json' });
      const res = await fetch('/api/audio/upload', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          audioBase64: activeBase64,
          mimeType: activeMime,
          fileName: activeFileName,
          durationSec: recorder.elapsedSec,
          speakerId: currentUser?.id || 'guest',
          promptId: selectedPromptId,
        }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { ok: boolean; metadata?: VoiceRecordingMetadata };
      if (!data.ok || !data.metadata) return null;

      const persistedMeta: VoiceRecordingMetadata = {
        ...data.metadata,
        audioUrl: data.metadata.audioUrl || '',
      };
      const updated = saveVoiceLabRecording(persistedMeta);
      setRecordings(updated);
      setCurrentRecordingId(persistedMeta.id);
      return persistedMeta;
    } catch {
      return null;
    }
  };

  const runBenchmark = async (
    overridePromptId?: string,
    overrideAudioUrl?: string,
    overrideRecordingId?: string
  ) => {
    const targetPromptId = overridePromptId || selectedPromptId;
    if (overridePromptId) {
      setSelectedPromptId(overridePromptId);
    }
    setCurrentRecordingId(overrideRecordingId || 'rec_prompt_default');

    setIsRunning(true);
    setRevealed(false);
    setWinnerComboId('');
    setStatusMessage(null);

    try {
      const activeBase64 = overrideAudioUrl
        ? undefined
        : uploadedAudio?.audioBase64 || recorder.audioBase64 || undefined;
      const activeMime = uploadedAudio?.mimeType || recorder.mimeType;
      const activeFileName = uploadedAudio?.fileName;

      let uploadedMeta: VoiceRecordingMetadata | null = null;
      if (activeBase64 && !overrideAudioUrl) {
        uploadedMeta = await archiveClipIfPresent();
      }

      const headers = await buildClientAuthHeaders({ 'Content-Type': 'application/json' });
      const res = await fetch('/api/ai/benchmark', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          promptId: targetPromptId,
          transcriptHint,
          audioBase64: activeBase64,
          mimeType: activeMime,
          fileName: activeFileName,
          audioUrl:
            overrideAudioUrl || uploadedAudio?.audioUrl || uploadedMeta?.audioUrl || undefined,
          combos: activeCombos,
        }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        results?: VoicePipelineResult[];
      };
      if (res.ok && data.ok && Array.isArray(data.results)) {
        const displayResults = blindMode ? shuffleArray(data.results) : data.results;
        setResults(displayResults);
        const initialRatings: Record<
          string,
          { wordAccuracy: number; ingredientAccuracy: number }
        > = {};
        for (const r of displayResults) {
          initialRatings[r.comboId] = { wordAccuracy: 4, ingredientAccuracy: 4 };
        }
        setRatings(initialRatings);
        setGroundTruthText(displayResults[0]?.rawTranscript || transcriptHint);
        if (!blindMode) {
          setRevealed(true);
        }
      } else {
        setStatusMessage(data.error || `Benchmark returned HTTP ${res.status}.`);
      }
    } catch {
      setStatusMessage('Failed to run voice benchmark.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitEvaluation = () => {
    if (!winnerComboId || results.length < 2) return;

    const evalRecord: VoiceBenchmarkEvaluation = {
      id: `eval_${Date.now()}`,
      recordingId: currentRecordingId,
      promptId: selectedPromptId,
      speakerId: currentUser?.id || 'guest',
      createdAt: new Date().toISOString(),
      blindMode,
      winnerComboId,
      groundTruthTranscript: groundTruthText.trim() || undefined,
      ratings: results.map((r) => {
        const userScore = ratings[r.comboId] || { wordAccuracy: 4, ingredientAccuracy: 4 };
        const metrics = groundTruthText.trim()
          ? computeWerAndCer(r.rawTranscript, groundTruthText.trim())
          : null;
        return {
          comboId: r.comboId,
          wordAccuracy: userScore.wordAccuracy,
          ingredientAccuracy: userScore.ingredientAccuracy,
          latencyMs: r.latencyMs,
          schemaValid: r.schemaValid,
          ...(metrics ? { wer: metrics.wer, cer: metrics.cer } : {}),
        };
      }),
    };

    saveVoiceLabEvaluation(evalRecord);
    setRevealed(true);
    setStatusMessage('Evaluation saved to Voice Lab Leaderboard!');
  };

  const handleOpenWinnerInStudio = () => {
    const chosen =
      results.find((r) => r.comboId === winnerComboId) || results[0];
    if (chosen?.recipe) {
      dispatch(loadRecipeIntoEditor(chosen.recipe));
      router.push('/editor');
    }
  };

  const activePrompt = VOICE_LAB_PROMPTS.find((p) => p.id === selectedPromptId);

  return (
    <main className="min-h-screen bg-background text-foreground px-3 sm:px-6 py-5 max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <header className="bg-card-bg border border-white/[0.08] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold text-foreground">
              🧪 Tamil Voice AI Benchmarking Lab
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-accent/15 text-accent border border-accent/30">
              Epic 45
            </span>
          </div>
          <p className="text-xs text-text-muted mt-1">
            Compare Gemini 3.5 Flash, Groq Whisper + GPT-OSS 120B, and Sarvam Saaras + Gemini side-by-side with deterministic Tamil culinary normalization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/voice-lab/leaderboard"
            className="min-h-[44px] px-4 py-2 rounded-xl bg-card-elevated border border-white/[0.08] hover:border-accent/40 text-xs font-bold text-foreground flex items-center gap-1.5"
          >
            <span>🏆</span>
            <span>Leaderboard</span>
          </Link>
          <Link
            href="/"
            className="min-h-[44px] px-4 py-2 rounded-xl bg-card-surface border border-white/[0.08] text-xs font-semibold text-text-muted hover:text-foreground flex items-center"
          >
            ← Back to Cook Mode
          </Link>
        </div>
      </header>

      {/* Prompt Cards + Capture */}
      <section className="bg-card-bg border border-white/[0.08] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-foreground">
            1. Pick a 20s Sample Prompt or Record Kitchen Audio
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {activeCombos.length < ALL_COMBO_IDS.length && (
              <button
                type="button"
                onClick={() => {
                  setActiveCombos(ALL_COMBO_IDS);
                  setBlindMode(true);
                }}
                className="min-h-[44px] px-3 py-1.5 rounded-xl bg-accent/15 border border-accent/30 text-xs font-bold text-accent cursor-pointer"
              >
                Switch to All 3 Combos
              </button>
            )}
            <label className="flex items-center gap-2 text-xs text-text-muted cursor-pointer min-h-[44px] px-2">
              <input
                type="checkbox"
                checked={blindMode}
                onChange={(e) => setBlindMode(e.target.checked)}
                className="accent-accent w-4 h-4"
              />
              <span>Blind Mode (Hide model names until rated)</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {VOICE_LAB_PROMPTS.map((card) => {
            const active = card.id === selectedPromptId;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleSelectPrompt(card.id)}
                className={`min-h-[44px] p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-accent/15 border-accent text-foreground'
                    : 'bg-card-elevated border-white/[0.08] text-text-muted hover:border-white/[0.15]'
                }`}
              >
                <div className="text-xs font-bold text-foreground">{card.title}</div>
                <div className="text-[11px] text-text-muted mt-0.5">{card.durationHint}</div>
              </button>
            );
          })}
        </div>

        {activePrompt && (
          <div className="p-3 rounded-xl bg-card-elevated border border-white/[0.08] text-xs space-y-1">
            <div className="text-[11px] font-semibold text-accent">Tamil Reference Prompt:</div>
            <p className="text-foreground/90 leading-relaxed">{activePrompt.tamilPrompt}</p>
          </div>
        )}

        {/* Voice Recorder & File Upload Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={uploadInputRef}
            type="file"
            accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm"
            onChange={handleAudioFileUpload}
            className="hidden"
            data-testid="voice-lab-file-input"
          />
          {!recorder.isRecording ? (
            <button
              type="button"
              onClick={() => {
                clearUploadedAudio();
                void recorder.startRecording();
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-accent text-white text-xs font-bold hover:opacity-90 cursor-pointer flex items-center gap-2"
            >
              <span>🎙️</span>
              <span>Record Voice Note</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={recorder.stopRecording}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-warning text-white text-xs font-bold cursor-pointer flex items-center gap-2"
            >
              <span>⏹️</span>
              <span>Stop Recording ({recorder.elapsedSec}s)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => uploadInputRef.current?.click()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-card-elevated border border-white/[0.08] hover:border-accent/50 text-foreground text-xs font-semibold cursor-pointer flex items-center gap-2"
          >
            <span>📁</span>
            <span>Upload Audio (.mp3 / .m4a)</span>
          </button>

          {uploadedAudio && (
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <span className="text-[11px] font-mono text-accent truncate max-w-[200px]">
                {uploadedAudio.fileName}
              </span>
              {uploadedAudio.previewUrl && (
                <audio controls src={uploadedAudio.previewUrl} className="h-10 w-full sm:w-auto max-w-full" />
              )}
              <button
                type="button"
                onClick={clearUploadedAudio}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-card-elevated border border-white/[0.08] text-xs text-text-muted hover:text-foreground cursor-pointer"
              >
                Clear Upload
              </button>
            </div>
          )}

          {!uploadedAudio && recorder.audioUrl && (
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <audio controls src={recorder.audioUrl} className="h-10 w-full sm:w-auto max-w-full" />
              <button
                type="button"
                onClick={recorder.clearRecording}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-card-elevated border border-white/[0.08] text-xs text-text-muted hover:text-foreground cursor-pointer"
              >
                Clear Clip
              </button>
            </div>
          )}
        </div>

        {recorder.error && (
          <p className="text-xs text-warning">{recorder.error}</p>
        )}

        {/* Transcript Hint / Input */}
        <div>
          <label
            htmlFor="voice-lab-transcript-input"
            className="block text-xs font-semibold text-text-muted mb-1"
          >
            Spoken / Demo Tanglish or Tamil Input
          </label>
          <textarea
            id="voice-lab-transcript-input"
            rows={2}
            value={transcriptHint}
            onChange={(e) => setTranscriptHint(e.target.value)}
            className="w-full bg-background border border-white/[0.08] rounded-xl p-3 text-xs text-foreground outline-none focus:border-accent"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={isRunning}
            onClick={() => runBenchmark()}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-accent text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {isRunning
              ? 'Running Pipelines...'
              : `⚡ Run ${activeCombos.length}-Combo Benchmark`}
          </button>

          <button
            type="button"
            onClick={() => setShowConvertedDiff((v) => !v)}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-card-elevated border border-white/[0.08] text-xs font-semibold text-text-muted hover:text-foreground cursor-pointer"
          >
            {showConvertedDiff
              ? 'Showing: Converter Normalized Diff'
              : 'Showing: Raw Decoder Output'}
          </button>
        </div>

        {statusMessage && (
          <p className="text-xs font-semibold text-emerald-400">{statusMessage}</p>
        )}
      </section>

      {/* Results & Blind Rating */}
      {results.length > 0 && (
        <section className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {results.map((item, idx) => {
              const displayTitle =
                blindMode && !revealed
                  ? OPTION_LETTERS[idx] || `Option ${idx + 1}`
                  : item.label;
              const isWinner = winnerComboId === item.comboId;
              const currentRating = ratings[item.comboId] || {
                wordAccuracy: 4,
                ingredientAccuracy: 4,
              };

              return (
                <article
                  key={item.comboId}
                  className={`bg-card-bg border rounded-2xl p-4 flex flex-col justify-between gap-3 ${
                    isWinner ? 'border-accent' : 'border-white/[0.08]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-foreground">{displayTitle}</h3>
                        {(!blindMode || revealed) && (
                          <p className="text-[11px] text-text-muted mt-0.5">
                            {item.providerSummary}
                          </p>
                        )}
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-card-surface border border-white/[0.08] text-text-muted shrink-0">
                        {item.latencyMs} ms
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.schemaValid
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-warning/15 text-warning'
                        }`}
                      >
                        {item.schemaValid ? 'Schema Valid' : 'Schema Invalid'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-card-elevated text-text-muted">
                        {item.mode === 'live' ? 'Live API' : 'Demo Fallback'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent/15 text-accent">
                        {item.conversionMatches.length} terms normalized
                      </span>
                    </div>

                    {item.error && (
                      <p className="text-[11px] text-warning">
                        {!blindMode || revealed
                          ? item.error
                          : 'This option ran in Demo Fallback because its provider API key is not configured on the server.'}
                      </p>
                    )}

                    <div className="p-3 rounded-xl bg-card-elevated border border-white/[0.08] text-xs space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                        {showConvertedDiff ? 'Word-Converter Normalized' : 'Raw Decoder Output'}
                      </div>
                      <p className="text-foreground/90 leading-relaxed">
                        {showConvertedDiff ? item.convertedTranscript : item.rawTranscript}
                      </p>
                    </div>

                    {item.recipe && (
                      <div className="text-[11px] text-text-muted">
                        Extracted Recipe:{' '}
                        <span className="text-foreground font-semibold">
                          {item.recipe.name}
                        </span>{' '}
                        ({item.recipe.masterIngredients.length} ingredients)
                      </div>
                    )}
                  </div>

                  {/* Rating Controls */}
                  {results.length >= 2 ? (
                    <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <label htmlFor={`word-rating-${item.comboId}`} className="text-text-muted">
                          Word Accuracy (1–5 ★)
                        </label>
                        <select
                          id={`word-rating-${item.comboId}`}
                          value={currentRating.wordAccuracy}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setRatings((prev) => ({
                              ...prev,
                              [item.comboId]: {
                                ...(prev[item.comboId] || { wordAccuracy: 4, ingredientAccuracy: 4 }),
                                wordAccuracy: val,
                              },
                            }));
                          }}
                          className="bg-background border border-white/[0.08] rounded-xl px-2 py-1 text-xs text-foreground min-h-[44px]"
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              {n} ★
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <label htmlFor={`ing-rating-${item.comboId}`} className="text-text-muted">
                          Ingredient/Qty (1–5 ★)
                        </label>
                        <select
                          id={`ing-rating-${item.comboId}`}
                          value={currentRating.ingredientAccuracy}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setRatings((prev) => ({
                              ...prev,
                              [item.comboId]: {
                                ...(prev[item.comboId] || { wordAccuracy: 4, ingredientAccuracy: 4 }),
                                ingredientAccuracy: val,
                              },
                            }));
                          }}
                          className="bg-background border border-white/[0.08] rounded-xl px-2 py-1 text-xs text-foreground min-h-[44px]"
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              {n} ★
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => setWinnerComboId(item.comboId)}
                        className={`w-full min-h-[44px] rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          isWinner
                            ? 'bg-accent text-white border-accent'
                            : 'bg-card-elevated text-foreground border-white/[0.08] hover:border-accent/40'
                        }`}
                      >
                        {isWinner ? '✓ Selected Winner' : `Pick ${displayTitle} as Winner`}
                      </button>
                    </div>
                  ) : (
                    item.recipe && (
                      <button
                        type="button"
                        onClick={handleOpenWinnerInStudio}
                        className="w-full min-h-[44px] rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold hover:bg-emerald-500/30 cursor-pointer"
                      >
                        Open in Studio (/editor) →
                      </button>
                    )
                  )}
                </article>
              );
            })}
          </div>

          {/* Ground-Truth Correction + Reveal */}
          {results.length >= 2 && (
            <div className="bg-card-bg border border-white/[0.08] rounded-2xl p-4 sm:p-5 space-y-3">
              <label
                htmlFor="ground-truth-input"
                className="block text-xs font-bold text-foreground"
              >
                Optional Ground-Truth Correction (logs real WER / CER)
              </label>
              <textarea
                id="ground-truth-input"
                rows={2}
                value={groundTruthText}
                onChange={(e) => setGroundTruthText(e.target.value)}
                className="w-full bg-background border border-white/[0.08] rounded-xl p-3 text-xs text-foreground outline-none focus:border-accent"
              />

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={!winnerComboId}
                  onClick={handleSubmitEvaluation}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-accent text-white text-xs font-bold hover:opacity-90 disabled:opacity-40 cursor-pointer"
                >
                  Submit Rating &amp; Reveal Models
                </button>

                {revealed && (
                  <button
                    type="button"
                    onClick={handleOpenWinnerInStudio}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold hover:bg-emerald-500/30 cursor-pointer"
                  >
                    Open Winner in Studio (/editor) →
                  </button>
                )}
              </div>

              {revealed && groundTruthText.trim() && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                  {results.map((r) => {
                    const m = computeWerAndCer(r.rawTranscript, groundTruthText.trim());
                    return (
                      <div
                        key={r.comboId}
                        className="p-2.5 rounded-xl bg-card-elevated border border-white/[0.08] text-[11px]"
                      >
                        <div className="font-bold text-foreground">
                          {PIPELINE_METADATA[r.comboId].shortTag}
                        </div>
                        <div className="text-text-muted mt-0.5">
                          WER: {(m.wer * 100).toFixed(1)}% · CER: {(m.cer * 100).toFixed(1)}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Replayable Audio Vault */}
      {mounted && (
        <section className="bg-card-bg border border-white/[0.08] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-foreground">
              📦 Replayable Audio Vault ({recordings.length})
            </h2>
            <span className="text-[11px] text-text-muted">
              Vercel Blob (1 GB free) / Local Fallback
            </span>
          </div>

          {recordings.length === 0 ? (
            <p className="text-xs text-text-muted">
              No archived clips yet. Record a voice note above to save it to the vault and replay across all 3 combos.
            </p>
          ) : (
            <div className="space-y-2">
              {recordings.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3 rounded-xl bg-card-elevated border border-white/[0.08] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div className="text-xs space-y-0.5">
                    <div className="font-bold text-foreground">
                      {rec.promptId} · {rec.durationSec}s · {rec.storage || 'local'}
                    </div>
                    <div className="text-[11px] text-text-muted">{rec.createdAt}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {rec.audioUrl && (
                      <audio controls src={rec.audioUrl} className="h-9 w-full sm:w-auto max-w-full" />
                    )}
                    <button
                      type="button"
                      onClick={() => runBenchmark(rec.promptId, rec.audioUrl, rec.id)}
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-card-surface border border-white/[0.08] text-xs font-semibold text-foreground hover:border-accent/40 cursor-pointer"
                    >
                      Re-run on All 3 Combos
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
