'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Recipe, AtomicStep, ScopedIngredient } from '@/lib/types';
import { RootState } from '@/store/store';
import { toggleStepCompleted, resetStepProgress, startGlobalTimer } from '@/store/recipeSlice';
import { formatTime, calculateScaledQuantity, calculateScaledDuration, formatIngredientName, playTimerChime } from '@/lib/utils';
import { useVoiceNavigation } from '@/lib/useVoiceNavigation';
import { formatLocalizedIngredient, SupportedLanguage } from '@/lib/conversions';
import { getLocalizedRecipe } from '@/lib/translations';
import { useScreenWakeLock } from '@/lib/useScreenWakeLock';
import InteractiveStepText from '@/components/InteractiveStepText';

interface GuidedCookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipe: Recipe;
  targetYield: number;
  baseYield: number;
  spiceMultiplier: number;
  sweetMultiplier: number;
  language?: SupportedLanguage;
  onOpenTryModal?: () => void;
}

interface FlattenedStep {
  phase: 'prep' | 'passive' | 'cook';
  phaseName: string;
  blockName: string;
  blockIndex: number;
  stepIndex: number;
  stepKey: string;
  step: AtomicStep;
  originalText?: string;
  ingredients: ScopedIngredient[];
}

const WAKE_WORD_STORAGE_KEY = 'what2cook_voice_wake_word_v1';
const WAKE_WORD_PRESETS = ['Chef', 'Sous Chef', 'Kitchen', 'ChefMate'] as const;

export default function GuidedCookingModal({
  isOpen,
  onClose,
  recipe,
  targetYield,
  baseYield,
  spiceMultiplier,
  sweetMultiplier,
  language = 'en',
  onOpenTryModal,
}: GuidedCookingModalProps) {
  const dispatch = useDispatch();
  const completedStepIds = useSelector((state: RootState) => state.recipe.completedStepIds);
  const [wakeWord, setWakeWord] = useState<string>('Chef');
  const [isWakeWordPanelOpen, setIsWakeWordPanelOpen] = useState<boolean>(false);
  const [isFocusDrawerOpen, setIsFocusDrawerOpen] = useState<boolean>(false);
  const [navDirection, setNavDirection] = useState<'next' | 'prev' | 'jump'>('next');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(WAKE_WORD_STORAGE_KEY);
      if (saved && saved.trim()) {
        setWakeWord(saved.trim());
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const updateWakeWord = useCallback((next: string) => {
    setWakeWord(next);
    if (typeof window === 'undefined') return;
    try {
      const clean = next.trim();
      if (clean) {
        window.localStorage.setItem(WAKE_WORD_STORAGE_KEY, clean);
      } else {
        window.localStorage.removeItem(WAKE_WORD_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const { isLocked: isScreenLocked, toggleWakeLock: toggleScreenLock } = useScreenWakeLock({
    autoRequest: isOpen,
  });

  const localizedRecipe = useMemo(
    () => getLocalizedRecipe(recipe, language),
    [recipe, language]
  );

  // Flatten all steps across prep, passive, and cook blocks
  const allSteps: FlattenedStep[] = useMemo(() => {
    const list: FlattenedStep[] = [];

    localizedRecipe.prepBlocks?.forEach((block, bIdx) => {
      block.steps?.forEach((step, sIdx) => {
        list.push({
          phase: 'prep',
          phaseName: 'Preparation Phase',
          blockName: block.name,
          blockIndex: bIdx,
          stepIndex: sIdx,
          stepKey: `prep-${bIdx}-${sIdx}`,
          step,
          originalText: recipe.prepBlocks?.[bIdx]?.steps?.[sIdx]?.text,
          ingredients: block.ingredients || [],
        });
      });
    });

    localizedRecipe.passiveBlocks?.forEach((block, bIdx) => {
      block.steps?.forEach((step, sIdx) => {
        list.push({
          phase: 'passive',
          phaseName: 'Passive / Resting',
          blockName: block.name,
          blockIndex: bIdx,
          stepIndex: sIdx,
          stepKey: `passive-${bIdx}-${sIdx}`,
          step,
          originalText: recipe.passiveBlocks?.[bIdx]?.steps?.[sIdx]?.text,
          ingredients: block.ingredients || [],
        });
      });
    });

    localizedRecipe.cookBlocks?.forEach((block, bIdx) => {
      block.steps?.forEach((step, sIdx) => {
        list.push({
          phase: 'cook',
          phaseName: 'Active Cooking',
          blockName: block.name,
          blockIndex: bIdx,
          stepIndex: sIdx,
          stepKey: `cook-${bIdx}-${sIdx}`,
          step,
          originalText: recipe.cookBlocks?.[bIdx]?.steps?.[sIdx]?.text,
          ingredients: block.ingredients || [],
        });
      });
    });

    return list;
  }, [localizedRecipe, recipe]);

  // Find first uncompleted step or start at 0
  const initialIndex = useMemo(() => {
    const firstUnfinished = allSteps.findIndex(s => !completedStepIds[s.stepKey]);
    return firstUnfinished !== -1 ? firstUnfinished : 0;
  }, [allSteps, completedStepIds]);

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isCelebration, setIsCelebration] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<{ url: string; caption?: string; stage: string } | null>(null);

  // Step Timer state for current step
  const currentStep = allSteps[currentIndex];
  const scaledDuration = currentStep?.step.duration?.value
    ? calculateScaledDuration(
        currentStep.step.duration.value,
        baseYield,
        targetYield,
        currentStep.step.duration.isYieldDependent
      )
    : undefined;

  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Reset timer when step changes
  useEffect(() => {
    if (scaledDuration) {
      setTimerSecondsLeft(scaledDuration * 60);
      setIsTimerRunning(false);
    } else {
      setTimerSecondsLeft(null);
      setIsTimerRunning(false);
    }
  }, [currentIndex, scaledDuration]);

  // Timer interval
  useEffect(() => {
    if (!isTimerRunning || timerSecondsLeft === null || timerSecondsLeft <= 0) return;

    const interval = setInterval(() => {
      setTimerSecondsLeft(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          setIsTimerRunning(false);
          playTimerChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimerRunning, timerSecondsLeft]);

  const handleNext = (autoComplete = false) => {
    setNavDirection('next');
    if (autoComplete && currentStep && !completedStepIds[currentStep.stepKey]) {
      dispatch(toggleStepCompleted({ stepKey: currentStep.stepKey }));
    }
    if (currentIndex < allSteps.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setIsCelebration(true);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setNavDirection('prev');
      setCurrentIndex(prev => prev - 1);
      setIsCelebration(false);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxUrl) {
          setLightboxUrl(null);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowRight' && !lightboxUrl) {
        handleNext(false);
      } else if ((e.key === ' ' || e.key === 'Enter') && !lightboxUrl && (e.target as HTMLElement).tagName !== 'BUTTON' && (e.target as HTMLElement).tagName !== 'INPUT') {
        e.preventDefault();
        handleNext(true);
      } else if (e.key === 'ArrowLeft' && !lightboxUrl) {
        handlePrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, allSteps.length, lightboxUrl, currentStep]);

  const effectiveWakeWord = wakeWord.trim() || 'Chef';

  // Hands-free Voice Navigation Hook (Story 22)
  const voiceNav = useVoiceNavigation({
    onNext: () => handleNext(false),
    onPrevious: () => handlePrevious(),
    onComplete: () => handleNext(true),
    onStartTimer: () => setIsTimerRunning(true),
    onPauseTimer: () => setIsTimerRunning(false),
    onSetCustomTimer: (minutes, label) => {
      dispatch(
        startGlobalTimer({
          id: `timer_voice_${Date.now().toString(36)}`,
          label: label || `${minutes}m Voice Timer`,
          durationSeconds: minutes * 60,
          stepKey: 'voice_custom',
          blockName: 'Voice Timer',
        })
      );
    },
    wakeWord: effectiveWakeWord,
    enabled: isOpen,
  });

  if (!isOpen || allSteps.length === 0) return null;

  const totalSteps = allSteps.length;
  const completedCount = allSteps.filter(s => completedStepIds[s.stepKey]).length;
  const progressPercent = Math.round((completedCount / totalSteps) * 100);

  const handleJumpToStep = (index: number) => {
    setNavDirection(index > currentIndex ? 'next' : index < currentIndex ? 'prev' : 'jump');
    setCurrentIndex(index);
    setIsCelebration(false);
  };

  const handleToggleCurrentStep = () => {
    dispatch(toggleStepCompleted({ stepKey: currentStep.stepKey }));
  };

  const formatTimerDisplay = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background text-foreground animate-[fadeIn_150ms_ease-out]">
      {/* Top Header Bar */}
      <header className="px-3.5 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:py-4 border-b border-white/[0.08] bg-card-bg/90 backdrop-blur-xl flex items-center justify-between gap-2 sm:gap-4 shadow-sm">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-accent to-amber-500 text-background flex items-center justify-center font-bold text-base sm:text-lg shadow-[0_0_15px_rgba(255,109,0,0.35)] shrink-0">
            🎯
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-sm sm:text-lg text-foreground truncate max-w-[140px] sm:max-w-md">
                {recipe.name}
              </h1>
              <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-accent/20 text-accent border border-accent/30 uppercase tracking-wider shadow-xs">
                Focus Mode
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsFocusDrawerOpen(v => !v)}
              aria-expanded={isFocusDrawerOpen}
              aria-label="Step jumper and focus options"
              className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-text-muted hover:text-accent transition-colors cursor-pointer"
              title="Open step jumper, Screen Awake, and step actions"
            >
              <span>Step {currentIndex + 1} of {totalSteps} • {progressPercent}%</span>
              <span className="text-[10px] opacity-80">{isFocusDrawerOpen ? '▲' : '▾'}</span>
            </button>
          </div>
        </div>

        {/* Global Progress Bar in Header */}
        <div className="hidden md:flex flex-1 max-w-xs items-center gap-3">
          <div className="flex-1 bg-white/[0.06] h-2 rounded-full overflow-hidden border border-white/[0.04]">
            <div
              className="bg-accent h-full transition-all duration-300 rounded-full shadow-[0_0_8px_rgba(255,109,0,0.5)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs font-mono font-bold text-text-muted">{progressPercent}%</span>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Configurable Wake-Word Trigger Chip */}
          <button
            type="button"
            aria-label="Configure voice wake word"
            aria-expanded={isWakeWordPanelOpen}
            onClick={() => setIsWakeWordPanelOpen(v => !v)}
            className={`min-h-[40px] flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer shadow-xs ${
              isWakeWordPanelOpen
                ? 'bg-accent/15 border-accent/50 text-accent'
                : 'bg-card-bg/90 border-white/[0.08] text-text-muted hover:text-foreground hover:border-white/20'
            }`}
            title={`Configure wake phrase (current: "${effectiveWakeWord}")`}
          >
            <span>🗣️</span>
            <span className="hidden lg:inline max-w-[90px] truncate">{effectiveWakeWord}</span>
          </button>

          {/* Hands-Free Voice Control Toggle (Story 22) */}
          <button
            type="button"
            onClick={voiceNav.toggleListening}
            className={`min-h-[40px] flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer shadow-xs ${
              voiceNav.isListening
                ? 'bg-red-500/20 text-red-400 border-red-500/50 shadow-[0_0_12px_rgba(239,68,68,0.4)] animate-pulse'
                : 'bg-card-bg/90 border-white/[0.08] text-text-muted hover:text-foreground hover:border-accent/40'
            }`}
            title={`Hands-free kitchen voice control (Say: "${effectiveWakeWord}, next / previous / done / start timer")`}
          >
            <span className="sm:hidden">{voiceNav.isListening ? '🎙️ Live' : '🎙️'}</span>
            <span className="hidden sm:inline">{voiceNav.isListening ? '🎙️ Listening...' : '🎙️ Voice Control'}</span>
            {voiceNav.isListening && <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />}
          </button>

          {/* Close / Exit Focus Mode */}
          <button
            onClick={onClose}
            className="min-h-[40px] flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl bg-card-bg/90 border border-white/[0.08] hover:border-accent/40 text-foreground text-xs font-semibold hover:bg-card-bg transition-all cursor-pointer shadow-xs"
            title="Exit Focus Mode (Esc)"
          >
            <span>✕</span>
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>
      </header>

      {/* Collapsible Step Jumper & Focus Options Drawer */}
      {isFocusDrawerOpen && (
        <div
          aria-label="Focus mode options and step jumper"
          className="px-3.5 sm:px-6 py-3 border-b border-white/[0.08] bg-card-elevated/95 space-y-3 animate-drawer-reveal"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleScreenLock}
                className={`min-h-[40px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer shadow-xs btn-tactile ${
                  isScreenLocked
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50'
                    : 'bg-card-bg/90 border-white/[0.08] text-text-muted hover:text-foreground hover:border-white/20'
                }`}
                title={isScreenLocked ? 'Screen Awake Active (Will not sleep while cooking)' : 'Click to keep screen awake'}
              >
                <span className={isScreenLocked ? 'animate-pulse' : 'opacity-60'}>💡</span>
                <span>{isScreenLocked ? 'Screen Awake' : 'Awake Off'}</span>
              </button>

              {!isCelebration && currentStep && (
                <button
                  type="button"
                  onClick={handleToggleCurrentStep}
                  className={`min-h-[40px] flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer shadow-xs btn-tactile ${
                    completedStepIds[currentStep.stepKey]
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
                      : 'bg-card-bg/90 text-text-muted border-white/[0.08] hover:text-foreground hover:border-accent/40'
                  }`}
                  title="Toggle done status for this step"
                >
                  <span>{completedStepIds[currentStep.stepKey] ? '✓ Done' : '○ Mark Done'}</span>
                </button>
              )}

              {!isCelebration && currentIndex < totalSteps - 1 && (
                <button
                  type="button"
                  onClick={() => handleNext(false)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-card-bg/90 border border-white/[0.08] hover:border-accent/40 text-foreground font-semibold text-xs hover:text-accent transition-all flex items-center gap-1.5 cursor-pointer shadow-xs btn-tactile"
                  title="Move to next step without completing (Right Arrow)"
                >
                  <span>Next (Skip)</span>
                  <span>➡</span>
                </button>
              )}
            </div>
          </div>

          {/* Jump-to-step Mini Carousel Strip */}
          {!isCelebration && (
            <div className="p-2 rounded-2xl bg-card-bg/80 border border-white/[0.08] flex items-center gap-1.5 overflow-x-auto shadow-inner">
              {allSteps.map((s, idx) => {
                const isCurrent = idx === currentIndex;
                const isDone = completedStepIds[s.stepKey];

                return (
                  <button
                    key={s.stepKey}
                    onClick={() => {
                      handleJumpToStep(idx);
                      setIsFocusDrawerOpen(false);
                    }}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 btn-tactile ${
                      isCurrent
                        ? 'bg-accent text-background shadow-md ring-2 ring-accent'
                        : isDone
                        ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/40'
                        : 'bg-background/80 text-text-muted hover:text-foreground border border-white/[0.06]'
                    }`}
                    title={`${s.phaseName} - ${s.blockName}`}
                  >
                    <span>{isDone ? '✓' : idx + 1}</span>
                    <span className="hidden md:inline font-sans font-normal truncate max-w-[80px]">
                      {s.blockName}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Strict Wake-Word Config & Live Voice Feedback Bar */}
      {(isWakeWordPanelOpen || voiceNav.isListening) && (
        <div
          aria-label="Voice wake-word settings"
          className="px-3.5 sm:px-6 py-2.5 border-b border-white/[0.08] bg-card-elevated/90 flex flex-wrap items-center justify-between gap-2.5 text-xs animate-drawer-reveal"
        >
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="font-bold text-accent">Wake Word (Required):</span>
            {WAKE_WORD_PRESETS.map(preset => {
              const active = effectiveWakeWord.toLowerCase() === preset.toLowerCase();
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => updateWakeWord(preset)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-full font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-accent text-background border-accent font-bold'
                      : 'bg-card-bg text-text-muted border-white/[0.08] hover:text-foreground'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
            <input
              type="text"
              aria-label="Voice wake word"
              value={wakeWord}
              onChange={e => updateWakeWord(e.target.value)}
              placeholder="Custom (e.g. Chef)"
              className="min-h-[34px] w-32 sm:w-40 rounded-xl bg-background border border-white/[0.12] px-2.5 py-1 text-xs text-foreground outline-none focus:border-accent"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-text-muted">
            <span>
              Say <strong className="text-foreground">&quot;{effectiveWakeWord}, next&quot;</strong> ·{' '}
              <strong className="text-foreground">&quot;{effectiveWakeWord}, done&quot;</strong> ·{' '}
              <strong className="text-foreground">&quot;{effectiveWakeWord}, start timer&quot;</strong>
            </span>
            {voiceNav.lastCommand && (
              <span
                className={`px-2 py-0.5 rounded-full font-mono ${
                  voiceNav.lastStatus === 'missing_wake_word'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                }`}
              >
                {voiceNav.lastStatus === 'missing_wake_word'
                  ? `Ignored "${voiceNav.lastCommand}" (needs "${effectiveWakeWord}")`
                  : `Heard: "${voiceNav.lastCommand}"`}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Main Focus Content Area */}
      <main className="flex-1 overflow-y-auto px-3.5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-8 flex flex-col justify-between max-w-5xl mx-auto w-full">
        {isCelebration ? (
          /* Celebration View when finished */
          <div className="my-auto text-center space-y-6 max-w-xl mx-auto py-12 animate-celebration-pop">
            <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-tr from-accent to-amber-400 flex items-center justify-center text-5xl shadow-[0_0_40px_rgba(255,109,0,0.4)] animate-celebration-pop">
              🎉
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold text-foreground">Cooking Complete!</h2>
              <p className="text-sm text-text-muted leading-relaxed">
                All {totalSteps} steps for <span className="text-accent font-semibold">{recipe.name}</span> have been flawlessly executed.
              </p>
            </div>

            {recipe.pairings && recipe.pairings.length > 0 && (
              <div className="p-4 rounded-2xl bg-card-bg border border-border-subtle space-y-2 text-left">
                <span className="text-xs font-bold text-accent uppercase tracking-wider block">
                  🍽️ Suggested Serving Pairings
                </span>
                <div className="flex flex-wrap gap-2">
                  {recipe.pairings.map((p, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-lg bg-background border border-border-subtle text-xs font-medium text-foreground"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              {onOpenTryModal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenTryModal();
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 hover:bg-emerald-500/30 text-emerald-300 text-xs sm:text-sm font-bold transition-all cursor-pointer btn-tactile"
                >
                  📝 Log Quick Try &amp; Tweak
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  dispatch(resetStepProgress());
                  onClose();
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-card-bg border border-border-subtle hover:border-accent/40 text-foreground text-xs sm:text-sm font-semibold transition-all cursor-pointer btn-tactile"
              >
                ↺ Reset Checkboxes &amp; Done
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCelebration(false);
                  setCurrentIndex(0);
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-card-bg border border-border-subtle hover:border-accent/40 text-foreground text-xs sm:text-sm font-semibold transition-all cursor-pointer btn-tactile"
              >
                ↺ Review All Steps
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-accent text-background font-bold text-xs sm:text-sm hover:bg-accent/80 transition-all shadow-lg cursor-pointer btn-tactile"
              >
                Return to Dashboard 🍳
              </button>
            </div>
          </div>
        ) : (
          /* Step Card Container */
          <div
            key={`${currentStep.stepKey}-${currentIndex}`}
            className={`my-auto space-y-6 ${
              navDirection === 'prev'
                ? 'animate-step-prev'
                : navDirection === 'next'
                ? 'animate-step-next'
                : 'animate-[fadeIn_150ms_ease-out]'
            }`}
          >
            {/* Phase & Block Header Pill */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                    currentStep.phase === 'prep'
                      ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                      : currentStep.phase === 'passive'
                      ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
                      : 'bg-accent/15 text-accent border-accent/30'
                  }`}
                >
                  {currentStep.phaseName}
                </span>
                <span className="text-xs text-text-muted">➔</span>
                <span className="text-xs font-semibold text-foreground bg-card-bg/90 px-3 py-1 rounded-full border border-white/[0.08] shadow-xs">
                  {currentStep.blockName}
                </span>
              </div>

              <span className="text-xs font-mono font-bold text-text-muted">
                STEP {currentIndex + 1} OF {totalSteps}
              </span>
            </div>

            {/* Main Interactive Focused Step Card */}
            <div
              className={`p-6 sm:p-8 rounded-3xl border transition-all relative overflow-hidden shadow-2xl ${
                completedStepIds[currentStep.stepKey]
                  ? 'bg-emerald-950/25 border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/20'
                  : currentStep.step.isCritical
                  ? 'bg-warning/10 border-warning/50 shadow-[0_0_30px_rgba(239,68,68,0.2)] ring-1 ring-warning/20'
                  : 'bg-card-bg/90 backdrop-blur-xl border-white/[0.08]'
              }`}
            >
              {/* Critical Alert Ribbon */}
              {currentStep.step.isCritical && (
                <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-warning/20 border border-warning/40 text-warning text-xs font-bold uppercase tracking-wider animate-pulse shadow-xs">
                  <span>⚠️</span>
                  <span>Critical Execution Step</span>
                </div>
              )}

              {/* Step Text (Large Stove-side Typography) */}
              <div className="space-y-4">
                <InteractiveStepText
                  text={currentStep.step.text}
                  masterIngredients={recipe.masterIngredients}
                  className="text-xl sm:text-2xl md:text-3xl font-medium text-foreground leading-snug block"
                />
                {language !== 'en' &&
                  currentStep.originalText &&
                  currentStep.originalText !== currentStep.step.text && (
                    <p className="text-xs sm:text-sm text-text-muted italic border-l-2 border-accent/40 pl-3">
                      {currentStep.originalText}
                    </p>
                  )}

                {/* Badges Bar (Heat, Duration) */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {currentStep.step.heat && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-accent/15 text-accent border border-accent/30 shadow-xs">
                      🔥 {currentStep.step.heat.intensity} Heat
                      {currentStep.step.heat.precisionTemp && ` (${currentStep.step.heat.precisionTemp}°C)`}
                    </span>
                  )}
                  {scaledDuration && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-mono font-bold bg-background/90 border border-white/[0.08] text-foreground shadow-xs">
                      ⏱ {formatTime(scaledDuration)}
                      {currentStep.step.duration?.isYieldDependent && (
                        <span className="text-[10px] text-accent font-sans">⚡ (Scaled for {targetYield} servings)</span>
                      )}
                    </span>
                  )}
                </div>
              </div>

              {/* Step Ingredients List (Exact quantities needed right now) */}
              {currentStep.ingredients && currentStep.ingredients.length > 0 && (
                <div className="mt-6 pt-5 border-t border-border-subtle/60 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-text-muted uppercase tracking-wider">
                      🥘 Block Ingredients (Ready to use)
                    </span>
                    <span className="text-[11px] text-accent">Scaled for {targetYield} servings</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {currentStep.ingredients.map(ing => {
                      const loc = formatLocalizedIngredient(ing.ingredientId, language, recipe.masterIngredients);
                      let qty = calculateScaledQuantity(ing.quantity, baseYield, targetYield, ing.isOptional);
                      if (ing.tags?.includes('spice') && spiceMultiplier !== 1) qty *= spiceMultiplier;
                      if (ing.tags?.includes('sweet') && sweetMultiplier !== 1) qty *= sweetMultiplier;
                      const displayQty = Math.round(qty * 10) / 10;

                      return (
                        <div
                          key={ing.ingredientId}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-background/80 border border-border-subtle text-xs"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-foreground truncate">{loc.primary}</span>
                              {ing.isCritical && (
                                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                  ⚡ Critical
                                </span>
                              )}
                              {ing.isOptional && (
                                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                                  ✨ Optional
                                </span>
                              )}
                            </div>
                            {loc.secondary && (
                              <span className="text-[10px] text-text-muted block truncate">
                                {loc.secondary}
                              </span>
                            )}
                          </div>
                          <span className="font-mono font-bold text-accent whitespace-nowrap">
                            {displayQty} {ing.unit}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Integrated Step Countdown Timer */}
              {scaledDuration && (
                <div className="mt-6 pt-5 border-t border-border-subtle/60 flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-background/90 border border-border-subtle">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-mono font-bold text-lg shadow-inner ${
                        timerSecondsLeft === 0
                          ? 'bg-warning text-white animate-bounce'
                          : isTimerRunning
                          ? 'bg-accent text-background animate-pulse'
                          : 'bg-card-bg border border-border-subtle text-foreground'
                      }`}
                    >
                      ⏱
                    </div>
                    <div>
                      <div className="text-xs font-bold text-text-muted uppercase tracking-wider">
                        {isTimerRunning ? 'Timer Counting Down' : timerSecondsLeft === 0 ? 'Timer Finished!' : 'Step Countdown Timer'}
                      </div>
                      <div className="text-2xl font-black font-mono tracking-wider text-accent">
                        {timerSecondsLeft !== null ? formatTimerDisplay(timerSecondsLeft) : formatTime(scaledDuration)}
                      </div>
                    </div>
                  </div>

                  {/* Timer Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsTimerRunning(!isTimerRunning)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer ${
                        isTimerRunning
                          ? 'bg-warning/20 text-warning border border-warning/40 hover:bg-warning/30'
                          : 'bg-accent text-background hover:bg-accent/80'
                      }`}
                    >
                      {isTimerRunning ? '⏸ Pause Timer' : timerSecondsLeft === 0 ? '↺ Restart Timer' : '▶ Start Timer'}
                    </button>
                    <button
                      onClick={() => {
                        setIsTimerRunning(false);
                        setTimerSecondsLeft(scaledDuration * 60);
                      }}
                      className="px-3 py-2 rounded-xl bg-card-bg border border-border-subtle text-text-muted hover:text-foreground text-xs font-semibold"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}

              {/* Step Reference Photos (While Cooking vs Expected Result) */}
              {currentStep.step.images && currentStep.step.images.length > 0 && (
                <div className="mt-6 pt-5 border-t border-border-subtle/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-text-muted uppercase tracking-wider">
                      🖼️ Visual Guidance Reference
                    </span>
                    <span className="text-[11px] text-text-muted">Click photo to zoom</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentStep.step.images.map((img, imgIdx) => (
                      <div
                        key={img.id || imgIdx}
                        onClick={() => setLightboxUrl(img)}
                        className={`flex items-center gap-3 p-3 rounded-2xl border transition-all cursor-pointer hover:scale-[1.01] ${
                          img.stage === 'while_cooking'
                            ? 'bg-amber-500/5 border-amber-500/30 hover:border-amber-500/60'
                            : 'bg-emerald-500/5 border-emerald-500/30 hover:border-emerald-500/60'
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={img.caption || 'Visual reference'}
                          className="w-16 h-16 object-cover rounded-xl flex-shrink-0 border border-border-subtle"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <span
                            className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                              img.stage === 'while_cooking'
                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                                : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
                            }`}
                          >
                            {img.stage === 'while_cooking' ? '👨‍🍳 While Cooking' : '✨ Expected Result'}
                          </span>
                          <p className="text-xs font-medium text-foreground leading-snug line-clamp-2">
                            {img.caption || 'Tap photo to see enlarged view'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bottom Navigation Toolbar (Clean 2-button focus footer) */}
        {!isCelebration && (
          <div className="pt-6">
            <div className="flex items-center justify-between gap-3">
              {/* Previous Button */}
              <button
                onClick={handlePrevious}
                disabled={currentIndex === 0}
                className="min-h-[46px] px-4 sm:px-5 py-3 rounded-2xl bg-card-bg/90 border border-white/[0.08] hover:border-accent/40 text-foreground font-semibold text-xs sm:text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center gap-2 cursor-pointer shadow-xs"
                title="Go to previous step (Left Arrow)"
              >
                <span>⬅</span>
                <span>Previous</span>
              </button>

              {/* Complete & Next / Finish Cooking */}
              <button
                onClick={() => handleNext(true)}
                className="min-h-[46px] flex-1 sm:flex-initial justify-center px-5 sm:px-8 py-3 rounded-2xl bg-accent text-background font-black text-xs sm:text-sm hover:bg-accent/85 transition-all shadow-[0_0_20px_rgba(255,109,0,0.35)] hover:scale-[1.02] active:scale-95 flex items-center gap-2 cursor-pointer"
                title="Mark as done and advance to next step (Space / Enter)"
              >
                <span>{currentIndex === totalSteps - 1 ? '🎉 Finish Cooking' : '✓ Complete & Next'}</span>
                <span>➡</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Lightbox Modal */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-[fadeIn_150ms_ease-out]"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-card-bg border border-border-subtle rounded-2xl overflow-hidden shadow-2xl space-y-3"
          >
            <div className="relative max-h-[60vh] bg-black flex items-center justify-center">
              <img
                src={lightboxUrl.url}
                alt={lightboxUrl.caption || 'Reference'}
                className="w-full h-auto max-h-[60vh] object-contain"
              />
              <button
                onClick={() => setLightboxUrl(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-5 space-y-2 bg-card-bg">
              <span
                className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${
                  lightboxUrl.stage === 'while_cooking'
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                    : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
                }`}
              >
                {lightboxUrl.stage === 'while_cooking' ? '👨‍🍳 While Cooking (Process)' : '✨ Expected Result (Target)'}
              </span>
              {lightboxUrl.caption && (
                <p className="text-sm font-medium text-foreground">{lightboxUrl.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
