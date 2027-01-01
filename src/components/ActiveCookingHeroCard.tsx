'use client';

import React, { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import {
  pauseGlobalTimer,
  resetGlobalTimer,
  resumeGlobalTimer,
  seekGlobalTimer,
  setActiveExecutionStepIndex,
  startGlobalTimer,
  toggleStepCompleted,
} from '@/store/recipeSlice';
import { AtomicStep, ComponentBlock, Recipe } from '@/lib/types';
import { calculateScaledDuration } from '@/lib/utils';
import InteractiveStepText from './InteractiveStepText';

export interface ActiveCookingHeroCardProps {
  recipe: Recipe;
  phaseFilter: 'all' | 'prep' | 'passive' | 'cook';
  targetYield: number;
}

interface FlattenedStep {
  globalIdx: number;
  stepKey: string;
  phase: 'prep' | 'passive' | 'cook';
  phaseLabel: string;
  blockName: string;
  step: AtomicStep;
  scaledDurationMinutes: number | null;
}

const formatClock = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const PHASE_BADGE_CLASSES: Record<'prep' | 'passive' | 'cook', string> = {
  prep: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  passive: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  cook: 'bg-accent/15 text-accent border-accent/35',
};

export default function ActiveCookingHeroCard({
  recipe,
  phaseFilter,
  targetYield,
}: ActiveCookingHeroCardProps) {
  const dispatch = useDispatch();
  const activeExecutionStepIndex = useSelector(
    (state: RootState) => state.recipe.activeExecutionStepIndex ?? 0
  );
  const completedStepIds = useSelector(
    (state: RootState) => state.recipe.completedStepIds || {}
  );
  const activeTimers = useSelector(
    (state: RootState) => state.recipe.activeTimers || {}
  );

  const steps = useMemo<FlattenedStep[]>(() => {
    const out: FlattenedStep[] = [];
    const appendPhase = (
      blocks: ComponentBlock[] | undefined,
      phase: 'prep' | 'passive' | 'cook',
      phaseLabel: string
    ) => {
      if (phaseFilter !== 'all' && phaseFilter !== phase) return;
      (blocks || []).forEach((block, bi) => {
        (block.steps || []).forEach((step, si) => {
          const scaledDurationMinutes = step.duration?.value
            ? calculateScaledDuration(
                step.duration.value,
                recipe.baseYield,
                targetYield,
                step.duration.isYieldDependent
              )
            : null;
          out.push({
            globalIdx: out.length,
            stepKey: `${phase}-${bi}-${si}`,
            phase,
            phaseLabel,
            blockName: block.name,
            step,
            scaledDurationMinutes,
          });
        });
      });
    };

    appendPhase(recipe.prepBlocks, 'prep', 'Prep');
    appendPhase(recipe.passiveBlocks, 'passive', 'Rest / Passive');
    appendPhase(recipe.cookBlocks, 'cook', 'Cook');
    return out;
  }, [recipe, phaseFilter, targetYield]);

  if (steps.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-card-bg p-6 text-center text-base text-text-muted">
        No steps in this phase yet. Switch tabs to continue cooking.
      </div>
    );
  }

  const clampedIdx = Math.min(Math.max(0, activeExecutionStepIndex), steps.length - 1);
  const active = steps[clampedIdx];
  const timerId = `timer_${active.stepKey}`;
  const existingTimer = activeTimers[timerId];
  const totalSeconds = active.scaledDurationMinutes
    ? active.scaledDurationMinutes * 60
    : 0;
  const remainingSeconds = existingTimer ? existingTimer.remainingSeconds : totalSeconds;
  const isActiveDone = Boolean(completedStepIds[active.stepKey]);
  const completedCount = steps.filter((s) => completedStepIds[s.stepKey]).length;

  const ensureTimerAndSeek = (nextRemaining: number) => {
    if (!existingTimer && totalSeconds > 0) {
      dispatch(
        startGlobalTimer({
          id: timerId,
          label: `${active.blockName}: Step ${clampedIdx + 1}`,
          durationSeconds: totalSeconds,
          stepKey: active.stepKey,
          blockName: active.blockName,
          phase: active.phase,
        })
      );
      dispatch(pauseGlobalTimer(timerId));
    }
    dispatch(seekGlobalTimer({ id: timerId, remainingSeconds: nextRemaining }));
  };

  const handleToggleTimer = () => {
    if (!totalSeconds) return;
    if (!existingTimer) {
      dispatch(
        startGlobalTimer({
          id: timerId,
          label: `${active.blockName}: Step ${clampedIdx + 1}`,
          durationSeconds: totalSeconds,
          stepKey: active.stepKey,
          blockName: active.blockName,
          phase: active.phase,
        })
      );
    } else if (existingTimer.isRunning) {
      dispatch(pauseGlobalTimer(timerId));
    } else if (existingTimer.remainingSeconds === 0) {
      dispatch(resetGlobalTimer(timerId));
      dispatch(resumeGlobalTimer(timerId));
    } else {
      dispatch(resumeGlobalTimer(timerId));
    }
  };

  const handleCompleteAndNext = () => {
    if (!completedStepIds[active.stepKey]) {
      dispatch(toggleStepCompleted({ stepKey: active.stepKey }));
    }
    if (clampedIdx < steps.length - 1) {
      dispatch(setActiveExecutionStepIndex(clampedIdx + 1));
    }
  };

  const heatPercent =
    active.step.heat?.intensity === 'High'
      ? 100
      : active.step.heat?.intensity === 'Medium'
      ? 66
      : 33;

  const heatBarColor =
    active.step.heat?.intensity === 'High'
      ? 'bg-red-500'
      : active.step.heat?.intensity === 'Medium'
      ? 'bg-amber-400'
      : 'bg-emerald-400';

  return (
    <section
      aria-label="One-at-a-Time Active Cooking Stepper"
      className="space-y-3"
    >
      <div className="flex items-center justify-between px-1 text-sm text-text-muted">
        <span className="font-semibold text-foreground">
          One Step at a Time · Step {clampedIdx + 1} of {steps.length}
        </span>
        <span className="tabular-nums text-emerald-400 font-semibold">
          {completedCount}/{steps.length} done
        </span>
      </div>

      {/* Collapsed pills before the active step */}
      <div className="space-y-2">
        {steps.slice(0, clampedIdx).map((item) => {
          const done = Boolean(completedStepIds[item.stepKey]);
          return (
            <button
              key={item.stepKey}
              type="button"
              onClick={() => dispatch(setActiveExecutionStepIndex(item.globalIdx))}
              className="w-full min-h-[44px] flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-card-bg px-3.5 py-2 text-left hover:border-white/[0.2] cursor-pointer transition-colors"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    done
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-white/[0.06] text-text-muted'
                  }`}
                >
                  {done ? '✓' : item.globalIdx + 1}
                </span>
                <span
                  className={`truncate text-sm sm:text-base ${
                    done ? 'line-through text-text-dim' : 'text-text-muted'
                  }`}
                >
                  {item.step.text}
                </span>
              </span>
              {item.scaledDurationMinutes && (
                <span className="shrink-0 text-xs font-semibold text-text-dim tabular-nums">
                  {item.scaledDurationMinutes}m
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Hero Step Card */}
      <article
        aria-label={`Active step ${clampedIdx + 1}`}
        className="rounded-2xl border-2 border-accent/50 bg-card-elevated p-5 sm:p-6 shadow-2xl space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs sm:text-sm font-bold ${PHASE_BADGE_CLASSES[active.phase]}`}
            >
              {active.phaseLabel}
            </span>
            <span className="text-sm font-medium text-text-muted">{active.blockName}</span>
            {active.step.isCritical && (
              <span className="inline-flex items-center rounded-full border border-warning/40 bg-warning/15 px-2.5 py-0.5 text-xs font-bold text-warning">
                ⚡ Critical
              </span>
            )}
          </div>
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-accent tabular-nums">
            Step {clampedIdx + 1} / {steps.length}
          </span>
        </div>

        <div className="text-base sm:text-xl leading-relaxed font-medium text-foreground">
          <InteractiveStepText
            text={active.step.text}
            masterIngredients={recipe.masterIngredients}
          />
        </div>

        {active.step.images && active.step.images.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {active.step.images.map((img, i) => (
              <figure
                key={img.id || `${active.stepKey}-img-${i}`}
                className="overflow-hidden rounded-xl border border-white/[0.08] bg-background"
              >
                <img
                  src={img.url}
                  alt={img.caption || `Step ${clampedIdx + 1} visual`}
                  className="h-44 w-full object-cover"
                />
                {img.caption && (
                  <figcaption className="px-3 py-2 text-xs text-text-muted">
                    {img.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}

        {/* Story 67: Precision Heat / Temperature Gauge */}
        {active.step.heat && (
          <div className="rounded-xl border border-white/[0.08] bg-background/70 p-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-foreground">
                🔥 Heat Level: {active.step.heat.intensity}
              </span>
              {active.step.heat.precisionTemp ? (
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs sm:text-sm font-bold text-amber-300 tabular-nums">
                  {active.step.heat.precisionTemp}°C
                </span>
              ) : null}
            </div>
            <div
              role="progressbar"
              aria-label="Heat intensity gauge"
              aria-valuenow={heatPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.08]"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${heatBarColor}`}
                style={{ width: `${heatPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Story 67 & 118: Compact Inline Step Timer */}
        {totalSeconds > 0 && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] px-3.5 py-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  ⏱ Step Timer
                </span>
                <span
                  data-testid="hero-timer-readout"
                  className="text-lg sm:text-xl font-bold text-foreground tabular-nums tracking-tight"
                >
                  {formatClock(remainingSeconds)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleTimer}
                  className="min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3.5 text-xs sm:text-sm font-bold text-white cursor-pointer transition-colors shadow-xs"
                >
                  {existingTimer?.isRunning
                    ? '⏸ Pause'
                    : existingTimer && existingTimer.remainingSeconds > 0 && existingTimer.remainingSeconds < totalSeconds
                    ? '▶ Resume'
                    : '▶ Start Timer'}
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(resetGlobalTimer(timerId))}
                  disabled={!existingTimer}
                  aria-label="Reset step timer"
                  className="min-h-[40px] rounded-xl border border-white/[0.12] bg-card-bg px-3 text-xs font-semibold text-foreground hover:border-accent/40 disabled:opacity-40 cursor-pointer transition-colors"
                >
                  ↺ Reset
                </button>
              </div>
            </div>

            <input
              type="range"
              aria-label="Timer scrubber"
              min={0}
              max={totalSeconds}
              value={remainingSeconds}
              onChange={(e) => ensureTimerAndSeek(Number(e.target.value))}
              className="w-full h-2 accent-[#FF6D00] cursor-pointer"
            />
          </div>
        )}

        {/* Primary Step Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-subtle">
          <button
            type="button"
            disabled={clampedIdx === 0}
            onClick={() => dispatch(setActiveExecutionStepIndex(clampedIdx - 1))}
            className="min-h-[48px] rounded-xl border border-white/[0.12] bg-card-bg px-5 text-sm sm:text-base font-semibold text-foreground hover:border-white/[0.25] disabled:opacity-40 cursor-pointer transition-colors"
          >
            ← Previous Step
          </button>

          <button
            type="button"
            onClick={handleCompleteAndNext}
            className="min-h-[48px] rounded-xl bg-accent hover:bg-accent-hover px-6 text-sm sm:text-base font-bold text-black cursor-pointer shadow-lg shadow-orange-950/30 transition-colors"
          >
            {clampedIdx < steps.length - 1
              ? '✓ Complete & Next Step →'
              : isActiveDone
              ? '✓ All Steps Complete'
              : '✓ Mark Final Step Done'}
          </button>
        </div>
      </article>

      {/* Collapsed pills after the active step */}
      <div className="space-y-2">
        {steps.slice(clampedIdx + 1).map((item) => {
          const done = Boolean(completedStepIds[item.stepKey]);
          return (
            <button
              key={item.stepKey}
              type="button"
              onClick={() => dispatch(setActiveExecutionStepIndex(item.globalIdx))}
              className="w-full min-h-[44px] flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-card-bg px-3.5 py-2 text-left hover:border-white/[0.2] cursor-pointer transition-colors"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    done
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-white/[0.06] text-text-muted'
                  }`}
                >
                  {done ? '✓' : item.globalIdx + 1}
                </span>
                <span
                  className={`truncate text-sm sm:text-base ${
                    done ? 'line-through text-text-dim' : 'text-foreground/85'
                  }`}
                >
                  {item.step.text}
                </span>
              </span>
              {item.scaledDurationMinutes && (
                <span className="shrink-0 text-xs font-semibold text-text-muted tabular-nums">
                  {item.scaledDurationMinutes}m
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
