'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { loadRecipeIntoEditor } from '@/store/editorSlice';
import { clearVoiceTaskStatus, setVoiceTaskStatus } from '@/store/recipeSlice';
import { RootState } from '@/store/store';
import { mockAdaiRecipe } from '@/lib/mockRecipe';
import { Recipe, VoicePipelineComboId } from '@/lib/types';
import { useVoiceRecorder } from '@/lib/useVoiceRecorder';
import { getPromotedVoiceCombo } from '@/lib/ai/voiceLabStorage';
import { PIPELINE_METADATA } from '@/lib/ai/benchmarkPipelines';
import { buildClientAuthHeaders } from '@/lib/firebase/authGuard';
import { normalizeAudioMimeType, MAX_AUDIO_BYTES } from '@/lib/apiHelpers';
import { playTimerChime } from '@/lib/utils';
import {
  INLINE_AUDIO_CAP_BYTES,
  uploadLargeAudioDirect,
} from '@/lib/audioUploadClient';
import {
  computeExtractionCompleteness,
  ExtractionCompleteness,
} from '@/lib/ai/voiceRecipeExtractor';

interface TamilVoiceNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CompletedBackgroundVoiceDraft {
  recipe: Recipe;
  completeness: ExtractionCompleteness;
  tamilScript: string;
  tanglishScript: string;
  providerLabel: string;
  extractionMode: 'live' | 'demo';
  confidenceScore: number;
  ambiguityNote: string;
  demoWarning: string | null;
  fileName: string | null;
}

let completedBackgroundVoiceDraft: CompletedBackgroundVoiceDraft | null = null;

export function resetBackgroundVoiceDraftForTests(): void {
  completedBackgroundVoiceDraft = null;
}

const DEFAULT_TAMIL_DEMO =
  'அடை செய்யறதுக்கு ரெண்டு கப் பச்சரிசி, ரெண்டு கப் புழுங்கல் அரிசி, தோரம் பருப்பு, உளுத்தம் பருப்பு, பாசிப் பருப்பு, கடலைப் பருப்பு எல்லாத்தையும் சம அளவு எடுத்து நாலு மணி நேரம் ஊற வச்சு, காஞ்ச மிளகாய், இஞ்சி, பெருங்காயம், தேவையான அளவு உப்பு சேர்த்து கரகரப்பா அரைச்சு மாவை 12 மணி நேரம் வச்சு அப்புறம் தோசைக் கல்லுல சுடணும்.';
const DEFAULT_TANGLISH_DEMO =
  '2 cup pacha arisi, 2 cup puzhungal arisi, thoora parupu, ulutham parupu, kadalai paruppu equal measure... nalla 4 mani neram oora vachu, kanja milagai, inji, perungayam, thevaiyana alavu uppu serthu grind coarse... 12 hours rest approm tawa la roast pannanum.';

const readFileAsBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Could not read the selected audio file.'));
    reader.readAsDataURL(file);
  });

const formatMmSs = (totalSec: number) => {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export default function TamilVoiceNoteModal({ isOpen, onClose }: TamilVoiceNoteModalProps) {
  const router = useRouter();
  const dispatch = useDispatch();
  const currentUser = useSelector((state: RootState) => state.recipe?.currentUser);
  const recorder = useVoiceRecorder();

  const [step, setStep] = useState<'record' | 'transcribing' | 'review'>('record');
  const [extractionStage, setExtractionStage] = useState<'uploading' | 'transcribing' | 'extracting'>('uploading');
  const [isReExtracting, setIsReExtracting] = useState(false);
  const [isRecordingSim, setIsRecordingSim] = useState(false);
  const [recordTimer, setRecordTimer] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [previewAudioUrl, setPreviewAudioUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [promotedCombo, setPromotedCombo] = useState<VoicePipelineComboId>('gemini-direct');
  const [providerLabel, setProviderLabel] = useState<string>('Gemini 3.5 Flash Direct');
  const [extractionMode, setExtractionMode] = useState<'live' | 'demo'>('demo');
  const [confidenceScore, setConfidenceScore] = useState<number>(98);
  const [ambiguityNote, setAmbiguityNote] = useState<string>(
    '"தேவையான அளவு உப்பு" mapped to Salt: 10g (Optional Taste Override)'
  );
  const [demoWarning, setDemoWarning] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [completeness, setCompleteness] = useState<ExtractionCompleteness | null>(null);
  const [extractedRecipe, setExtractedRecipe] = useState<Recipe>(mockAdaiRecipe);

  // Editable Transcripts (Story 28 & 31)
  const [tamilScript, setTamilScript] = useState(DEFAULT_TAMIL_DEMO);
  const [tanglishScript, setTanglishScript] = useState(DEFAULT_TANGLISH_DEMO);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const pendingLiveRecordSubmitRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const runInBackgroundRef = useRef(false);
  const isOpenRef = useRef(isOpen);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const promoted = getPromotedVoiceCombo();
      setPromotedCombo(promoted.comboId);
      setProviderLabel(PIPELINE_METADATA[promoted.comboId].label);
      setErrorMessage(null);
      runInBackgroundRef.current = false;

      if (completedBackgroundVoiceDraft) {
        const draft = completedBackgroundVoiceDraft;
        completedBackgroundVoiceDraft = null;
        setExtractedRecipe(draft.recipe);
        setCompleteness(draft.completeness);
        setTamilScript(draft.tamilScript);
        setTanglishScript(draft.tanglishScript);
        setProviderLabel(draft.providerLabel);
        setExtractionMode(draft.extractionMode);
        setConfidenceScore(draft.confidenceScore);
        setAmbiguityNote(draft.ambiguityNote);
        setDemoWarning(draft.demoWarning);
        setUploadedFileName(draft.fileName);
        setStep('review');
        dispatch(clearVoiceTaskStatus());
      }
    }
  }, [isOpen, dispatch]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen && !runInBackgroundRef.current) {
      abortRef.current?.abort();
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (!runInBackgroundRef.current) {
        abortRef.current?.abort();
      }
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  const replacePreviewAudioUrl = (url: string | null) => {
    if (previewUrlRef.current && previewUrlRef.current !== url) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = url;
    setPreviewAudioUrl(url);
  };

  const resetExtractionState = () => {
    setErrorMessage(null);
    setDemoWarning(null);
    setUploadProgress(null);
    setCompleteness(null);
    setTamilScript('');
    setTanglishScript('');
    setUploadedFileName(null);
    replacePreviewAudioUrl(null);
  };

  const submitAudioForExtraction = async (payload: {
    audioBase64?: string;
    audioUrl?: string;
    mimeType: string;
    fileName?: string;
    transcriptHint?: string;
    isReExtract?: boolean;
  }) => {
    const activeCombo = getPromotedVoiceCombo().comboId;
    setPromotedCombo(activeCombo);
    setErrorMessage(null);
    setDemoWarning(null);

    if (payload.isReExtract) {
      setIsReExtracting(true);
    } else {
      setUploadProgress(null);
      setExtractionStage('transcribing');
      setStep('transcribing');
      dispatch(
        setVoiceTaskStatus({
          status: 'processing',
          fileName: payload.fileName || 'Voice Note',
          stage: 'transcribing',
        })
      );
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const headers = await buildClientAuthHeaders({
        'Content-Type': 'application/json',
      });
      if (!payload.isReExtract) {
        setExtractionStage('extracting');
      }
      const res = await fetch('/api/ai/voice-to-recipe', {
        method: 'POST',
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          audioBase64: payload.audioBase64,
          audioUrl: payload.audioUrl,
          mimeType: payload.mimeType,
          fileName: payload.fileName,
          transcriptHint: payload.transcriptHint,
          promptId: 'freeform',
          preferredCombo: activeCombo,
          speakerId: currentUser?.id || 'guest',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.recipe) {
        const msg =
          res.status === 401
            ? `${data?.error ? `${data.error}. ` : ''}Please sign in with Google (Profile menu) to use Voice AI.`
            : data?.error ||
              `Voice note extraction failed (HTTP ${res.status}). Check sign-in and audio size (max 20 MB).`;
        setErrorMessage(msg);
        if (!payload.isReExtract) {
          setStep('record');
          dispatch(clearVoiceTaskStatus());
        }
        return;
      }

      const nextRecipe = data.recipe as Recipe;
      const nextCompleteness =
        data.completeness && typeof data.completeness.score === 'number'
          ? (data.completeness as ExtractionCompleteness)
          : computeExtractionCompleteness(nextRecipe);
      const nextTamil =
        typeof data.tamilTranscript === 'string'
          ? data.tamilTranscript
          : payload.isReExtract
          ? tamilScript
          : '';
      const nextTanglish =
        typeof data.tanglishTranscript === 'string'
          ? data.tanglishTranscript
          : payload.isReExtract
          ? tanglishScript
          : '';
      const nextProvider = data.provider || PIPELINE_METADATA[activeCombo].label;
      const nextMode: 'live' | 'demo' = data.mode === 'live' ? 'live' : 'demo';
      const nextConfidence = typeof data.confidence === 'number' ? data.confidence : 60;
      const nextAmbiguity =
        typeof data.ambiguityNote === 'string'
          ? data.ambiguityNote
          : 'Double-check quantities and timing before publishing.';
      const nextWarning = typeof data.warning === 'string' ? data.warning : null;

      if (runInBackgroundRef.current || !isOpenRef.current) {
        completedBackgroundVoiceDraft = {
          recipe: nextRecipe,
          completeness: nextCompleteness,
          tamilScript: nextTamil,
          tanglishScript: nextTanglish,
          providerLabel: nextProvider,
          extractionMode: nextMode,
          confidenceScore: nextConfidence,
          ambiguityNote: nextAmbiguity,
          demoWarning: nextWarning,
          fileName: payload.fileName || uploadedFileName,
        };
        dispatch(
          setVoiceTaskStatus({
            status: 'ready',
            recipeName: nextRecipe.name,
            stage: 'done',
            message: 'Ready to review!',
          })
        );
        try {
          playTimerChime();
        } catch {
          // Ignore audio context blocks in headless browsers
        }
        try {
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            new Notification(`🍳 Recipe Ready: ${nextRecipe.name}`, {
              body: 'Tap to review ingredients, ratios & steps in What 2 Cook.',
            });
          }
        } catch {
          // Ignore notification constructor errors
        }
        return;
      }

      setExtractedRecipe(nextRecipe);
      setCompleteness(nextCompleteness);
      if (!payload.isReExtract) {
        setTamilScript(nextTamil);
        setTanglishScript(nextTanglish);
      }
      setProviderLabel(nextProvider);
      setExtractionMode(nextMode);
      setConfidenceScore(nextConfidence);
      setAmbiguityNote(nextAmbiguity);
      setDemoWarning(nextWarning);
      setStep('review');
      dispatch(clearVoiceTaskStatus());
    } catch (err) {
      if (controller.signal.aborted || (err as { name?: string })?.name === 'AbortError') return;
      setErrorMessage('Network error while processing audio note. Please try again.');
      if (!payload.isReExtract) {
        setStep('record');
        dispatch(clearVoiceTaskStatus());
      }
    } finally {
      if (payload.isReExtract) {
        setIsReExtracting(false);
      }
    }
  };

  const handleRunInBackground = () => {
    runInBackgroundRef.current = true;
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        void Notification.requestPermission?.()?.catch?.(() => undefined);
      }
    } catch {
      // Ignore Notification API permission errors
    }
    dispatch(
      setVoiceTaskStatus({
        status: 'processing',
        fileName: uploadedFileName || 'Voice Note',
        stage: extractionStage,
      })
    );
    onClose();
  };

  const handleCancelExtraction = () => {
    runInBackgroundRef.current = false;
    abortRef.current?.abort();
    dispatch(clearVoiceTaskStatus());
    setStep('record');
  };

  const handleReExtractFromTranscript = () => {
    const edited = tanglishScript.trim() || tamilScript.trim();
    if (!edited) return;
    void submitAudioForExtraction({
      mimeType: 'audio/webm',
      fileName: uploadedFileName || 'edited_transcript.txt',
      transcriptHint: edited,
      isReExtract: true,
    });
  };

  // Auto-submit once live MediaRecorder finishes encoding stopped audio
  useEffect(() => {
    if (
      pendingLiveRecordSubmitRef.current &&
      !recorder.isRecording &&
      recorder.audioBase64
    ) {
      pendingLiveRecordSubmitRef.current = false;
      const ext = normalizeAudioMimeType(recorder.mimeType).ext;
      const name = `recorded_voice_note_${Date.now().toString(36)}.${ext}`;
      setUploadedFileName(name);
      replacePreviewAudioUrl(recorder.audioUrl || null);
      void submitAudioForExtraction({
        audioBase64: recorder.audioBase64,
        mimeType: recorder.mimeType,
        fileName: name,
      });
    }
  }, [recorder.isRecording, recorder.audioBase64, recorder.audioUrl, recorder.mimeType]);

  if (!isOpen) return null;

  const isRecording = recorder.isSupported ? recorder.isRecording : isRecordingSim;

  const handleRecordClick = () => {
    setErrorMessage(null);
    if (recorder.isSupported) {
      if (recorder.isRecording) {
        pendingLiveRecordSubmitRef.current = true;
        recorder.stopRecording();
      } else {
        resetExtractionState();
        pendingLiveRecordSubmitRef.current = false;
        void recorder.startRecording();
      }
      return;
    }

    // Fallback demo timer when MediaRecorder is unavailable (e.g. unmocked JSDOM / older browsers)
    setIsRecordingSim(true);
    setUploadedFileName(null);
    setExtractedRecipe(mockAdaiRecipe);
    setTamilScript(DEFAULT_TAMIL_DEMO);
    setTanglishScript(DEFAULT_TANGLISH_DEMO);
    setConfidenceScore(98);
    setExtractionMode('demo');
    setDemoWarning(null);
    setAmbiguityNote('"தேவையான அளவு உப்பு" mapped to Salt: 10g (Optional Taste Override)');
    let sec = 0;
    const interval = setInterval(() => {
      sec += 1;
      setRecordTimer(sec);
      if (sec >= 3) {
        clearInterval(interval);
        setIsRecordingSim(false);
        setStep('transcribing');
        setTimeout(() => {
          setStep('review');
        }, 1400);
      }
    }, 700);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Always clear value so re-selecting the same or a new MP3 reliably fires onChange
    e.target.value = '';
    if (!file) return;

    // Base64 JSON inflates ~33% and Vercel Hobby caps request bodies at 4.5 MB.
    const inlineCap = INLINE_AUDIO_CAP_BYTES;
    const clientCap = MAX_AUDIO_BYTES;
    if (file.size > clientCap) {
      setErrorMessage(
        `Audio file is ${(file.size / 1048576).toFixed(1)} MB; the limit is ${(clientCap / 1048576).toFixed(1)} MB. Please trim or compress the clip.`
      );
      setStep('record');
      return;
    }

    resetExtractionState();
    setUploadedFileName(file.name);
    const normalized = normalizeAudioMimeType(file.type, file.name);
    if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      replacePreviewAudioUrl(URL.createObjectURL(file));
    }

    try {
      if (file.size > inlineCap) {
        // Clips between 3.2 MB and 20 MB upload straight to Vercel Blob or Cloudinary.
        setUploadProgress(5);
        const uploaded = await uploadLargeAudioDirect(
          file,
          normalized.canonicalMime,
          (pct) => setUploadProgress(pct)
        );
        await submitAudioForExtraction({
          audioUrl: uploaded.audioUrl,
          mimeType: normalized.canonicalMime,
          fileName: file.name,
        });
        return;
      }
      setUploadProgress(25);
      const audioBase64 = await readFileAsBase64(file);
      setUploadProgress(100);
      await submitAudioForExtraction({
        audioBase64,
        mimeType: normalized.canonicalMime,
        fileName: file.name,
      });
    } catch (err) {
      setUploadProgress(null);
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to read uploaded audio file.'
      );
      setStep('record');
    }
  };

  const handleApplyToEditor = () => {
    dispatch(loadRecipeIntoEditor(extractedRecipe));
    onClose();
    router.push('/editor');
  };

  const phaseSummary = [
    extractedRecipe.prepBlocks?.length ? `Prep (${extractedRecipe.prepBlocks.length})` : null,
    extractedRecipe.passiveBlocks?.length ? `Rest (${extractedRecipe.passiveBlocks.length})` : null,
    extractedRecipe.cookBlocks?.length ? `Cook (${extractedRecipe.cookBlocks.length})` : null,
  ]
    .filter(Boolean)
    .join(' → ');

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-md animate-[fadeIn_150ms_ease-out]"
    >
      <div className="bg-card-bg border border-border-subtle rounded-2xl w-full max-w-3xl max-h-[88dvh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Hidden File Input for Audio Notes */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm"
          className="hidden"
          data-testid="voice-audio-file-input"
        />

        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b border-border-subtle flex items-start justify-between gap-3 bg-card-bg shrink-0">
          <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
            <span className="text-2xl sm:text-3xl shrink-0">🎙️</span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-xl font-bold text-foreground">
                  Tamil Voice Note to Recipe AI
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent/20 text-accent border border-accent/40 uppercase whitespace-nowrap">
                  {PIPELINE_METADATA[promotedCombo].shortTag}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-text-muted mt-0.5">
                Record or upload .mp3 / .m4a Tamil or Tanglish kitchen voice notes to extract structured recipes.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close voice note modal"
            title="Close"
            className="w-11 h-11 min-w-[44px] min-h-[44px] shrink-0 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] hover:border-accent/50 text-foreground flex items-center justify-center transition-all text-base font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-warning/15 border border-warning/40 text-xs text-red-200 font-medium">
              ⚠️ {errorMessage}
            </div>
          )}

          {recorder.error && (
            <div className="p-3 rounded-xl bg-warning/15 border border-warning/40 text-xs text-red-200 font-medium">
              🎙️ {recorder.error}
            </div>
          )}

          {step === 'record' && (
            <div className="space-y-6 text-center py-4 sm:py-6">
              <div className="max-w-md mx-auto space-y-3">
                <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto rounded-full bg-accent/10 border-2 border-dashed border-accent/40 flex items-center justify-center text-3xl sm:text-4xl shadow-inner animate-pulse">
                  {isRecording ? '🔴' : '🎙️'}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-foreground">
                  {isRecording
                    ? `Recording Tamil Voice Memo... (${formatMmSs(
                        recorder.isSupported ? recorder.elapsedSec : recordTimer
                      )})`
                    : 'Speak or Upload Cooking Voice Note'}
                </h3>
                <p className="text-xs text-text-muted leading-relaxed">
                  Describe ingredients, ratios, and steps in everyday spoken Tamil or Tanglish.
                  <br />
                  <span className="italic text-accent/90">
                    &quot;அடைக்கு 2 கப் பச்சரிசி, 2 கப் புழுங்கல் அரிசி, தோரம் பருப்பு போட்டு 4 மணி நேரம் ஊற வைங்க...&quot;
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRecordClick}
                  disabled={!recorder.isSupported && isRecording}
                  className="min-h-[44px] px-5 sm:px-6 py-3 rounded-xl bg-accent text-background font-bold text-xs sm:text-sm hover:bg-accent/80 transition-all flex items-center gap-2 shadow-lg cursor-pointer disabled:opacity-50"
                >
                  <span>
                    {recorder.isSupported && isRecording
                      ? '⏹ Stop & Extract Recipe'
                      : isRecording
                      ? '⏹ Recording Voice...'
                      : '🎤 Record Tamil Audio Note'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] px-4 sm:px-5 py-3 rounded-xl bg-card-bg border border-border-subtle text-foreground text-xs sm:text-sm font-semibold hover:border-accent/50 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>📁</span>
                  <span>Upload Audio File (.mp3, .m4a, WhatsApp)</span>
                </button>
              </div>

              {uploadProgress !== null && (
                <div
                  data-testid="voice-upload-progress"
                  className="max-w-md mx-auto p-3 rounded-xl bg-card-bg border border-accent/40 space-y-1.5 text-left"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="truncate text-foreground">
                      Uploading {uploadedFileName || 'audio'}...
                    </span>
                    <span className="font-mono text-accent">{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-background overflow-hidden border border-white/[0.08]">
                    <div
                      className="h-full bg-accent transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 'transcribing' && (
            <div className="py-10 sm:py-12 text-center space-y-6">
              <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
              <div className="space-y-1.5">
                <h3 className="text-lg sm:text-xl font-bold text-foreground">
                  AI Speech-to-Text &amp; Extraction in Progress...
                </h3>
                <p className="text-sm text-text-muted">
                  Processing {uploadedFileName || 'voice recording'} via {providerLabel}...
                </p>
              </div>

              <div
                aria-label="Extraction progress stages"
                className="max-w-lg mx-auto grid grid-cols-3 gap-2 text-left"
              >
                {(
                  [
                    { id: 'uploading', label: '1. Audio Uploaded', icon: '📤' },
                    { id: 'transcribing', label: '2. Transcribing', icon: '🎧' },
                    { id: 'extracting', label: '3. Ratios & Steps', icon: '🧠' },
                  ] as const
                ).map((stg, idx) => {
                  const stageOrder = ['uploading', 'transcribing', 'extracting'];
                  const currentOrder = stageOrder.indexOf(extractionStage);
                  const isActive = idx === currentOrder;
                  const isDone = idx < currentOrder;
                  return (
                    <div
                      key={stg.id}
                      className={`rounded-xl border p-2.5 text-xs sm:text-sm font-semibold ${
                        isDone
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                          : isActive
                          ? 'border-accent/50 bg-accent/15 text-accent'
                          : 'border-white/[0.08] bg-background/60 text-text-muted'
                      }`}
                    >
                      <span className="mr-1">{isDone ? '✓' : stg.icon}</span>
                      <span>{stg.label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRunInBackground}
                  className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-accent/15 border border-accent/40 text-accent font-bold text-xs sm:text-sm hover:bg-accent/25 cursor-pointer transition-colors"
                >
                  ⏬ Run in Background
                </button>
                <button
                  type="button"
                  onClick={handleCancelExtraction}
                  className="min-h-[44px] px-4 rounded-xl bg-background border border-white/[0.12] text-text-muted hover:text-warning font-semibold text-xs sm:text-sm cursor-pointer transition-colors"
                >
                  ✕ Cancel Extraction
                </button>
              </div>
            </div>
          )}

          {step === 'review' && (
            <div className="space-y-5 animate-[fadeIn_200ms_ease-out]">
              {extractionMode === 'demo' && (
                <div
                  data-testid="demo-mode-banner"
                  className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs text-amber-200 leading-relaxed"
                >
                  <strong>⚠️ Offline Demo Mode (not from your audio):</strong>{' '}
                  {demoWarning ||
                    'No live AI transcription keys returned a transcript, so a sample draft is shown. Double-check all ingredients and steps.'}
                </div>
              )}

              {/* Audio Playback */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-card-bg border border-border-subtle space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-muted font-mono">
                  <span className="truncate font-semibold text-foreground">
                    {uploadedFileName || 'Tamil_Cooking_Note.m4a'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      extractionMode === 'live'
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                        : 'bg-amber-500/15 text-amber-300 border border-amber-500/40'
                    }`}
                  >
                    {extractionMode === 'live' ? `🟢 ${providerLabel}` : `Demo · ${providerLabel}`}
                  </span>
                </div>
                {previewAudioUrl ? (
                  <audio controls src={previewAudioUrl} className="w-full h-10" />
                ) : (
                  <p className="text-[11px] text-text-muted italic">
                    Audio clip processed locally (browser preview unavailable).
                  </p>
                )}
              </div>

              {/* Side-by-Side Review Interface (Story 31) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-background border border-border-subtle space-y-3 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-accent uppercase tracking-wider block mb-1.5">
                      🗣️ Editable Spoken Transcript (Tamil Unicode)
                    </span>
                    <textarea
                      aria-label="Editable Tamil transcript"
                      value={tamilScript}
                      onChange={e => setTamilScript(e.target.value)}
                      rows={4}
                      className="w-full bg-card-bg border border-border-subtle rounded-lg p-3 text-sm sm:text-base text-foreground/95 leading-relaxed outline-none focus:border-accent resize-none font-sans"
                    />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-text-muted uppercase tracking-wider block mb-1.5">
                      Phonetic Tanglish Transliteration:
                    </span>
                    <textarea
                      aria-label="Editable Tanglish transcript"
                      value={tanglishScript}
                      onChange={e => setTanglishScript(e.target.value)}
                      rows={3}
                      className="w-full bg-card-bg border border-border-subtle rounded-lg p-2.5 text-sm text-foreground/90 italic outline-none focus:border-accent resize-none font-mono"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={isReExtracting || (!tanglishScript.trim() && !tamilScript.trim())}
                    onClick={handleReExtractFromTranscript}
                    className="w-full min-h-[42px] rounded-xl border border-accent/40 bg-accent/15 px-3.5 text-xs sm:text-sm font-bold text-accent hover:bg-accent/25 disabled:opacity-50 cursor-pointer transition-colors"
                  >
                    {isReExtracting
                      ? '⏳ Re-extracting recipe...'
                      : '🔄 Re-Extract Recipe from Edited Transcript'}
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-accent/5 border border-accent/30 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold text-accent uppercase tracking-wider">
                        ✨ Extracted Modular Recipe
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/40 whitespace-nowrap">
                        {confidenceScore}% AI Confidence
                      </span>
                    </div>

                    <div className="space-y-2 text-xs text-foreground">
                      <div className="flex justify-between items-start gap-2 border-b border-accent/20 pb-1">
                        <span className="text-text-muted shrink-0">Recipe Name:</span>
                        <span className="font-bold text-foreground text-right min-w-0 break-words">
                          {extractedRecipe.name}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-accent/20 pb-1">
                        <span className="text-text-muted">Phases Detected:</span>
                        <span className="font-medium text-accent text-right">
                          {phaseSummary || 'Prep → Cook'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-accent/20 pb-1">
                        <span className="text-text-muted">Ratio Groups:</span>
                        <span className="font-medium text-foreground text-right">
                          {extractedRecipe.ratioGroups?.length || 0}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-accent/20 pb-1">
                        <span className="text-text-muted">Ingredients Mapped:</span>
                        <span className="font-mono text-foreground font-bold">
                          {extractedRecipe.masterIngredients?.length || 0} Master Ingredients
                        </span>
                      </div>
                    </div>

                    {completeness && (
                      <div
                        data-testid="extraction-completeness-panel"
                        className="mt-3 p-2.5 rounded-lg bg-background/70 border border-white/[0.08] space-y-2 text-[11px]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-foreground">
                            📊 Audio Extraction Completeness
                          </span>
                          <span className="font-mono font-bold text-accent">
                            {completeness.score}% filled
                          </span>
                        </div>
                        {completeness.filledFields.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {completeness.filledFields.map((f) => (
                              <span
                                key={f}
                                className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                              >
                                ✓ {f}
                              </span>
                            ))}
                          </div>
                        )}
                        {completeness.emptyFields.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[10px] text-amber-300 font-semibold block">
                              Empty / Not found in audio (add in Studio if needed):
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {completeness.emptyFields.map((f) => (
                                <span
                                  key={f}
                                  className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/10 text-amber-200 border border-amber-500/30"
                                >
                                  ○ {f}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="mt-3 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-300 space-y-1">
                      <div className="font-bold flex items-center gap-1">
                        <span>🟡</span>
                        <span>Ambiguity Detected & Resolved:</span>
                      </div>
                      <p className="text-[10px] text-text-muted leading-tight">{ambiguityNote}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="p-4 rounded-xl bg-card-bg border border-accent/40 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-text-muted">
                  Human-in-the-loop: Review and finalize in Noter Studio.
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-background border border-white/[0.08] text-foreground text-xs font-semibold hover:border-accent/40 cursor-pointer"
                  >
                    Upload Another Audio
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetExtractionState();
                      setStep('record');
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-border-subtle/60 text-foreground text-xs font-semibold hover:bg-border-subtle cursor-pointer"
                  >
                    Record Again
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyToEditor}
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-accent text-background font-bold text-xs hover:bg-accent/80 transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <span>🚀</span>
                    <span>Load Extracted Recipe in Studio</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
