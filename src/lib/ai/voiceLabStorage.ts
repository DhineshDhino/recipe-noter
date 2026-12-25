import {
  VoiceBenchmarkEvaluation,
  VoicePipelineComboId,
  VoiceRecordingMetadata,
} from '../types';
import { aggregateLeaderboardStats } from './benchmarkMetrics';
import { ALL_COMBO_IDS } from './benchmarkPipelines';

const RECORDINGS_KEY = 'what2cook_voice_lab_recordings_v1';
const EVALUATIONS_KEY = 'what2cook_voice_lab_evaluations_v1';
export const PROMOTED_VOICE_COMBO_KEY = 'what2cook_promoted_voice_combo_v1';

export function loadVoiceLabRecordings(): VoiceRecordingMetadata[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECORDINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveVoiceLabRecording(entry: VoiceRecordingMetadata): VoiceRecordingMetadata[] {
  const existing = loadVoiceLabRecordings();
  const next = [entry, ...existing.filter((r) => r.id !== entry.id)].slice(0, 50);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(RECORDINGS_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}

export function loadVoiceLabEvaluations(): VoiceBenchmarkEvaluation[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(EVALUATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveVoiceLabEvaluation(
  entry: VoiceBenchmarkEvaluation
): VoiceBenchmarkEvaluation[] {
  const existing = loadVoiceLabEvaluations();
  const next = [entry, ...existing.filter((e) => e.id !== entry.id)].slice(0, 200);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(EVALUATIONS_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}

export function setPromotedVoiceCombo(comboId: VoicePipelineComboId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROMOTED_VOICE_COMBO_KEY, comboId);
  } catch {
    // Ignore storage quota errors
  }
}

export function getPromotedVoiceCombo(): {
  comboId: VoicePipelineComboId;
  source: 'pinned' | 'leaderboard' | 'default';
} {
  if (typeof window !== 'undefined') {
    try {
      const pinned = window.localStorage.getItem(PROMOTED_VOICE_COMBO_KEY) as VoicePipelineComboId | null;
      if (pinned && ALL_COMBO_IDS.includes(pinned)) {
        return { comboId: pinned, source: 'pinned' };
      }
    } catch {
      // Ignore storage access errors
    }
  }

  const stats = aggregateLeaderboardStats(loadVoiceLabEvaluations());
  if (stats[0] && stats[0].runs > 0) {
    return { comboId: stats[0].comboId, source: 'leaderboard' };
  }

  return { comboId: 'gemini-direct', source: 'default' };
}
