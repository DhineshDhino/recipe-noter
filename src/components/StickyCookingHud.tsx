'use client';

import React, { useEffect, useState } from 'react';

interface StickyCookingHudProps {
  recipeName: string;
  versionName?: string;
  targetYield: number;
  completedStepsCount: number;
  totalStepsCount: number;
  onDecreaseYield: () => void;
  onIncreaseYield: () => void;
  onOpenFocusMode: () => void;
}

/**
 * Story 52: Glassmorphism sticky stove-side HUD that appears only after
 * scrolling past the main recipe header (scrollY > 240px), keeping yield
 * controls, step progress, Focus Mode, and Top button accessible without
 * cluttering or duplicating controls at initial scroll (scrollY === 0).
 */
export default function StickyCookingHud({
  recipeName,
  versionName,
  targetYield,
  completedStepsCount,
  totalStepsCount,
  onDecreaseYield,
  onIncreaseYield,
  onOpenFocusMode,
}: StickyCookingHudProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleScroll = () => {
      setIsVisible(window.scrollY > 240);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!isVisible) return null;

  const pct = totalStepsCount > 0 ? Math.round((completedStepsCount / totalStepsCount) * 100) : 0;

  return (
    <div
      data-testid="sticky-cooking-hud"
      className="fixed inset-x-0 top-[calc(3.35rem+env(safe-area-inset-top))] sm:top-[calc(4rem+env(safe-area-inset-top))] z-30 px-2.5 sm:px-6 pointer-events-none"
    >
      <div className="pointer-events-auto max-w-7xl mx-auto backdrop-blur-xl bg-card-bg/95 border border-white/[0.1] rounded-2xl px-3 sm:px-4 py-2 shadow-2xl flex items-center justify-between gap-2 animate-[fadeIn_150ms_ease-out]">
        {/* Recipe identity */}
        <div className="min-w-0 flex-1 flex items-center gap-2">
          <span className="font-bold text-xs sm:text-sm text-foreground truncate">
            {recipeName}
          </span>
          {versionName && (
            <span className="hidden md:inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/[0.06] text-text-muted border border-white/[0.08] truncate max-w-[160px]">
              {versionName}
            </span>
          )}
        </div>

        {/* Servings stepper */}
        <div className="flex items-center gap-1 bg-background/80 border border-white/[0.08] rounded-xl px-1.5 py-0.5 shrink-0">
          <button
            type="button"
            aria-label="Decrease HUD yield"
            disabled={targetYield <= 1}
            onClick={onDecreaseYield}
            className="w-9 h-9 min-w-[36px] min-h-[36px] rounded-lg bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-35 text-foreground font-bold text-sm flex items-center justify-center cursor-pointer"
          >
            −
          </button>
          <span className="min-w-[24px] text-center text-xs sm:text-sm font-bold text-accent tabular-nums">
            {targetYield}
          </span>
          <button
            type="button"
            aria-label="Increase HUD yield"
            onClick={onIncreaseYield}
            className="w-9 h-9 min-w-[36px] min-h-[36px] rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-foreground font-bold text-sm flex items-center justify-center cursor-pointer"
          >
            +
          </button>
        </div>

        {/* Mini progress indicator */}
        {totalStepsCount > 0 && (
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-mono text-text-muted">
              <strong className="text-foreground">
                {completedStepsCount}/{totalStepsCount}
              </strong>{' '}
              Steps
            </span>
            <div className="w-16 h-1.5 bg-background rounded-full overflow-hidden border border-white/[0.08]">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        {/* Quick actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenFocusMode}
            className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-accent text-background font-bold text-xs hover:bg-accent/85 cursor-pointer flex items-center gap-1 whitespace-nowrap"
          >
            <span>🎯</span>
            <span className="hidden sm:inline">Focus</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            aria-label="Scroll to top"
            className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-background/80 border border-white/[0.08] hover:border-accent/40 text-xs font-semibold text-text-muted hover:text-foreground cursor-pointer whitespace-nowrap"
          >
            ▲ <span className="hidden md:inline">Top</span>
          </button>
        </div>
      </div>
    </div>
  );
}
