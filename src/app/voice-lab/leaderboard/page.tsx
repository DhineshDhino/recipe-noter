'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { PIPELINE_METADATA } from '@/lib/ai/benchmarkPipelines';
import { aggregateLeaderboardStats, ComboLeaderboardRow } from '@/lib/ai/benchmarkMetrics';
import {
  getPromotedVoiceCombo,
  loadVoiceLabEvaluations,
  loadVoiceLabRecordings,
  setPromotedVoiceCombo,
} from '@/lib/ai/voiceLabStorage';
import { buildClientAuthHeaders } from '@/lib/firebase/authGuard';
import {
  VoiceBenchmarkEvaluation,
  VoicePipelineComboId,
  VoiceRecordingMetadata,
} from '@/lib/types';

export default function VoiceLabLeaderboardPage() {
  const [mounted, setMounted] = useState(false);
  const [evaluations, setEvaluations] = useState<VoiceBenchmarkEvaluation[]>([]);
  const [recordings, setRecordings] = useState<VoiceRecordingMetadata[]>([]);
  const [promotedComboId, setPromotedComboId] = useState<VoicePipelineComboId>('gemini-direct');
  const [batchStatus, setBatchStatus] = useState<string | null>(null);
  const [isBatchRunning, setIsBatchRunning] = useState(false);

  useEffect(() => {
    setMounted(true);
    setEvaluations(loadVoiceLabEvaluations());
    setRecordings(loadVoiceLabRecordings());
    setPromotedComboId(getPromotedVoiceCombo().comboId);
  }, []);

  const rows: ComboLeaderboardRow[] = mounted
    ? aggregateLeaderboardStats(evaluations)
    : [];

  const handlePromoteCombo = (comboId: VoicePipelineComboId) => {
    setPromotedVoiceCombo(comboId);
    setPromotedComboId(comboId);
    setBatchStatus(`Promoted "${PIPELINE_METADATA[comboId].label}" as the active Tamil AI pipeline.`);
  };

  const handleBatchRerun = async () => {
    if (recordings.length === 0) {
      setBatchStatus('No archived vault clips to re-run yet.');
      return;
    }
    setIsBatchRunning(true);
    setBatchStatus(null);
    let completed = 0;
    let failed = 0;
    try {
      const headers = await buildClientAuthHeaders({ 'Content-Type': 'application/json' });
      for (const clip of recordings) {
        const res = await fetch('/api/ai/benchmark', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            promptId: clip.promptId,
            audioUrl: clip.audioUrl || undefined,
          }),
        });
        if (res.ok) {
          completed += 1;
        } else {
          failed += 1;
        }
      }
      setBatchStatus(
        failed === 0
          ? `Batch re-run complete across ${completed} vaulted clip(s).`
          : `Batch re-run finished: ${completed} succeeded, ${failed} failed.`
      );
    } catch {
      setBatchStatus('Batch re-run encountered a network error.');
    } finally {
      setIsBatchRunning(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground px-3 sm:px-6 py-5 max-w-5xl mx-auto space-y-5">
      <header className="bg-card-bg border border-white/[0.08] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-foreground">
            🏆 Voice AI Lab Leaderboard
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Aggregated win rate, star ratings, latency, schema pass rate, and WER/CER across {evaluations.length} blind evaluation(s).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isBatchRunning}
            onClick={handleBatchRerun}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-accent text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {isBatchRunning ? 'Re-running Vault...' : `Batch Re-Run Vault Clips (${recordings.length})`}
          </button>
          <Link
            href="/voice-lab"
            className="min-h-[44px] px-4 py-2 rounded-xl bg-card-elevated border border-white/[0.08] text-xs font-semibold text-foreground flex items-center"
          >
            ← Back to Voice Lab
          </Link>
        </div>
      </header>

      {batchStatus && (
        <div className="p-3 rounded-xl bg-card-bg border border-white/[0.08] text-xs text-emerald-400 font-semibold">
          {batchStatus}
        </div>
      )}

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {rows.map((row, idx) => {
          const meta = PIPELINE_METADATA[row.comboId];
          const isPromoted = promotedComboId === row.comboId;
          return (
            <article
              key={row.comboId}
              className={`bg-card-bg border rounded-2xl p-4 space-y-3 flex flex-col justify-between ${
                isPromoted || (idx === 0 && row.runs > 0) ? 'border-accent' : 'border-white/[0.08]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-accent">#{idx + 1}</span>
                    <h2 className="text-sm font-bold text-foreground">{meta.label}</h2>
                    <p className="text-[11px] text-text-muted mt-0.5">{meta.shortTag}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-accent/15 text-accent shrink-0">
                    {row.winRatePct}% Win
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-card-elevated border border-white/[0.08]">
                    <div className="text-[10px] text-text-muted">Word ★</div>
                    <div className="font-bold text-foreground">{row.avgWordAccuracy} / 5</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-card-elevated border border-white/[0.08]">
                    <div className="text-[10px] text-text-muted">Ingredient ★</div>
                    <div className="font-bold text-foreground">{row.avgIngredientAccuracy} / 5</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-card-elevated border border-white/[0.08]">
                    <div className="text-[10px] text-text-muted">Avg Latency</div>
                    <div className="font-bold text-foreground">{row.avgLatencyMs} ms</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-card-elevated border border-white/[0.08]">
                    <div className="text-[10px] text-text-muted">Schema Pass</div>
                    <div className="font-bold text-foreground">{row.schemaPassPct}%</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-card-elevated border border-white/[0.08]">
                    <div className="text-[10px] text-text-muted">Avg WER</div>
                    <div className="font-bold text-foreground">
                      {row.avgWerPct !== null ? `${row.avgWerPct}%` : '—'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-card-elevated border border-white/[0.08]">
                    <div className="text-[10px] text-text-muted">Avg CER</div>
                    <div className="font-bold text-foreground">
                      {row.avgCerPct !== null ? `${row.avgCerPct}%` : '—'}
                    </div>
                  </div>
                </div>
                <div className="text-[11px] text-text-muted">
                  Runs: {row.runs} · Wins: {row.wins}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handlePromoteCombo(row.comboId)}
                className={`w-full min-h-[44px] rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  isPromoted
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-card-elevated border-white/[0.08] text-foreground hover:border-accent/50'
                }`}
              >
                {isPromoted ? '🚀 Active in Tamil AI' : 'Promote to Tamil AI'}
              </button>
            </article>
          );
        })}
      </section>
    </main>
  );
}
