'use client';

import React from 'react';
import { Recipe } from '@/lib/types';

interface SwitchRecipeConfirmDialogProps {
  targetRecipe: Recipe | null;
  currentRecipeName?: string;
  completedStepsCount: number;
  activeTimersCount: number;
  onCancel: () => void;
  onConfirm: (recipe: Recipe) => void;
}

export default function SwitchRecipeConfirmDialog({
  targetRecipe,
  currentRecipeName,
  completedStepsCount,
  activeTimersCount,
  onCancel,
  onConfirm,
}: SwitchRecipeConfirmDialogProps) {
  if (!targetRecipe) return null;

  const hasTimers = activeTimersCount > 0;
  const confirmLabel = hasTimers
    ? `Keep active timers & switch to ${targetRecipe.name}`
    : `Switch to ${targetRecipe.name}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Confirm switch to ${targetRecipe.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-[fadeIn_150ms_ease-out]"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/[0.12] bg-card-elevated p-5 sm:p-6 shadow-2xl space-y-4 animate-modal-up">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 shrink-0 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-xl">
            ⏱️
          </span>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-foreground">
              Switch to {targetRecipe.name}?
            </h3>
            {completedStepsCount > 0 && (
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                You have <strong className="text-foreground">{completedStepsCount}</strong>{' '}
                completed step{completedStepsCount === 1 ? '' : 's'}
                {currentRecipeName ? ` on ${currentRecipeName}` : ''}. Switching resets step checkboxes for the new dish.
              </p>
            )}
            {hasTimers && (
              <p className="text-xs sm:text-sm text-emerald-400 font-medium leading-relaxed">
                Your {activeTimersCount} active timer{activeTimersCount === 1 ? '' : 's'} will stay live in the bottom timer bar.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-white/[0.12] bg-card-bg text-xs sm:text-sm font-semibold text-foreground hover:border-accent/40 cursor-pointer btn-tactile"
          >
            Keep Current Dish
          </button>
          <button
            type="button"
            onClick={() => onConfirm(targetRecipe)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-accent text-background text-xs sm:text-sm font-bold hover:bg-accent/85 cursor-pointer shadow-md btn-tactile"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
