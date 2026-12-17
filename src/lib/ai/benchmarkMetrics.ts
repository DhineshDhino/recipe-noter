import { VoiceBenchmarkEvaluation, VoicePipelineComboId } from '../types';
import { ALL_COMBO_IDS } from './benchmarkPipelines';

export interface WerCerResult {
  wer: number; // 0 to 1+ (percentage as 0..1)
  cer: number; // 0 to 1+ (percentage as 0..1)
  wordDistance: number;
  refWordCount: number;
  charDistance: number;
  refCharCount: number;
}

const normalizeForScoring = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function levenshtein<T>(a: T[], b: T[]): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);

  for (let j = 0; j <= n; j += 1) {
    prev[j] = j;
  }

  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1, // deletion
        curr[j - 1] + 1, // insertion
        prev[j - 1] + cost // substitution
      );
    }
    for (let j = 0; j <= n; j += 1) {
      prev[j] = curr[j];
    }
  }

  return prev[n];
}

/**
 * Computes Word Error Rate (WER) and Character Error Rate (CER) between a
 * pipeline hypothesis and a human-corrected reference transcript.
 */
export function computeWerAndCer(hypothesis: string, reference: string): WerCerResult {
  const normHyp = normalizeForScoring(hypothesis || '');
  const normRef = normalizeForScoring(reference || '');

  const hypWords = normHyp ? normHyp.split(' ') : [];
  const refWords = normRef ? normRef.split(' ') : [];
  const hypChars = Array.from(normHyp);
  const refChars = Array.from(normRef);

  const wordDistance = levenshtein(refWords, hypWords);
  const charDistance = levenshtein(refChars, hypChars);

  const refWordCount = refWords.length;
  const refCharCount = refChars.length;

  const wer =
    refWordCount === 0
      ? hypWords.length === 0
        ? 0
        : 1
      : Number((wordDistance / refWordCount).toFixed(4));

  const cer =
    refCharCount === 0
      ? hypChars.length === 0
        ? 0
        : 1
      : Number((charDistance / refCharCount).toFixed(4));

  return {
    wer,
    cer,
    wordDistance,
    refWordCount,
    charDistance,
    refCharCount,
  };
}

export interface ComboLeaderboardRow {
  comboId: VoicePipelineComboId;
  runs: number;
  wins: number;
  winRatePct: number;
  avgWordAccuracy: number;
  avgIngredientAccuracy: number;
  avgLatencyMs: number;
  schemaPassPct: number;
  avgWerPct: number | null;
  avgCerPct: number | null;
}

export function aggregateLeaderboardStats(
  evaluations: VoiceBenchmarkEvaluation[]
): ComboLeaderboardRow[] {
  return ALL_COMBO_IDS.map((comboId) => {
    let runs = 0;
    let wins = 0;
    let wordSum = 0;
    let ingSum = 0;
    let latencySum = 0;
    let schemaPasses = 0;
    let werSum = 0;
    let cerSum = 0;
    let werCount = 0;

    for (const ev of evaluations) {
      const entry = ev.ratings.find((r) => r.comboId === comboId);
      if (!entry) continue;
      runs += 1;
      if (ev.winnerComboId === comboId) wins += 1;
      wordSum += entry.wordAccuracy;
      ingSum += entry.ingredientAccuracy;
      latencySum += entry.latencyMs;
      if (entry.schemaValid) schemaPasses += 1;
      if (typeof entry.wer === 'number' && typeof entry.cer === 'number') {
        werSum += entry.wer;
        cerSum += entry.cer;
        werCount += 1;
      }
    }

    return {
      comboId,
      runs,
      wins,
      winRatePct: runs ? Math.round((wins / runs) * 100) : 0,
      avgWordAccuracy: runs ? Number((wordSum / runs).toFixed(2)) : 0,
      avgIngredientAccuracy: runs ? Number((ingSum / runs).toFixed(2)) : 0,
      avgLatencyMs: runs ? Math.round(latencySum / runs) : 0,
      schemaPassPct: runs ? Math.round((schemaPasses / runs) * 100) : 0,
      avgWerPct: werCount ? Number(((werSum / werCount) * 100).toFixed(1)) : null,
      avgCerPct: werCount ? Number(((cerSum / werCount) * 100).toFixed(1)) : null,
    };
  }).sort((a, b) => b.winRatePct - a.winRatePct || b.avgIngredientAccuracy - a.avgIngredientAccuracy);
}
