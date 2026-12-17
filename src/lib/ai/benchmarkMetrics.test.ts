import { aggregateLeaderboardStats, computeWerAndCer } from './benchmarkMetrics';
import { VoiceBenchmarkEvaluation } from '../types';

describe('Story 88: benchmarkMetrics', () => {
  it('computes 0 WER and CER for identical strings (ignoring punctuation/case)', () => {
    const res = computeWerAndCer(
      '2 aazhakku Pacha Arisi, 100g thoora parupu!',
      '2 aazhakku pacha arisi 100g thoora parupu'
    );
    expect(res.wer).toBe(0);
    expect(res.cer).toBe(0);
    expect(res.wordDistance).toBe(0);
  });

  it('computes accurate WER and CER for single-word substitution', () => {
    const res = computeWerAndCer(
      '2 cup pacha arisi',
      '2 tumbler pacha arisi'
    );
    expect(res.wordDistance).toBe(1);
    expect(res.refWordCount).toBe(4);
    expect(res.wer).toBe(0.25);
    expect(res.cer).toBeGreaterThan(0);
    expect(res.cer).toBeLessThan(0.5);
  });

  it('aggregates leaderboard win rate, star averages, latency, and WER/CER', () => {
    const evals: VoiceBenchmarkEvaluation[] = [
      {
        id: 'eval_1',
        recordingId: 'rec_1',
        promptId: 'prompt_adai',
        speakerId: 'user_1',
        createdAt: '2026-12-17T00:00:00.000Z',
        blindMode: true,
        winnerComboId: 'gemini-direct',
        ratings: [
          {
            comboId: 'gemini-direct',
            wordAccuracy: 5,
            ingredientAccuracy: 5,
            latencyMs: 420,
            schemaValid: true,
            wer: 0.05,
            cer: 0.02,
          },
          {
            comboId: 'groq-lexicon-llama',
            wordAccuracy: 4,
            ingredientAccuracy: 4,
            latencyMs: 310,
            schemaValid: true,
            wer: 0.1,
            cer: 0.04,
          },
          {
            comboId: 'sarvam-lexicon-gemini',
            wordAccuracy: 4,
            ingredientAccuracy: 5,
            latencyMs: 500,
            schemaValid: true,
            wer: 0.08,
            cer: 0.03,
          },
        ],
      },
    ];

    const rows = aggregateLeaderboardStats(evals);
    expect(rows).toHaveLength(3);
    expect(rows[0].comboId).toBe('gemini-direct');
    expect(rows[0].wins).toBe(1);
    expect(rows[0].winRatePct).toBe(100);
    expect(rows[0].avgWordAccuracy).toBe(5);
    expect(rows[0].avgWerPct).toBe(5);
    expect(rows[1].winRatePct).toBe(0);
  });
});
