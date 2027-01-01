'use client';

import React from 'react';

interface WelcomeTutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TOUR_STEPS = [
  {
    step: '1',
    icon: '⚖️',
    title: 'Scale & Reverse-Scale',
    description: 'Adjust servings or tap any ingredient quantity to reverse-scale the entire recipe.',
  },
  {
    step: '2',
    icon: '🔥',
    title: 'Cook Hands-Free in Focus Mode',
    description: 'Step-by-step cards with live countdown timers, chimes, and voice commands.',
  },
  {
    step: '3',
    icon: '🍽️',
    title: 'Discover in What to Cook',
    description: 'Match dishes to your pantry ingredients and available time budget in seconds.',
  },
];

export default function WelcomeTutorialModal({ isOpen, onClose }: WelcomeTutorialModalProps) {
  if (!isOpen) return null;

  const handleDismissForever = () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('what2cook_tour_dismissed', '1');
      } catch {
        // ignore storage errors
      }
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-[fadeIn_150ms_ease-out]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-tutorial-title"
    >
      <div className="w-full max-w-lg bg-card-bg border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden text-foreground">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between gap-3 bg-card-elevated/60">
          <div className="flex items-center gap-2.5">
            <span className="text-xl" aria-hidden="true">🧭</span>
            <div>
              <h2 id="welcome-tutorial-title" className="text-base font-extrabold tracking-tight text-foreground">
                Welcome to What 2 Cook
              </h2>
              <p className="text-xs text-text-muted">
                Precision stove-side cooking in 3 quick steps
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close welcome tutorial"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-text-muted hover:text-foreground hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* 3-Step Quick Tutorial */}
        <div className="p-5 space-y-3">
          {TOUR_STEPS.map((item) => (
            <div
              key={item.step}
              className="flex items-start gap-3.5 p-3.5 rounded-xl bg-card-elevated/70 border border-white/[0.08]"
            >
              <div className="w-9 h-9 rounded-xl bg-accent/15 border border-accent/30 text-accent flex items-center justify-center text-base shrink-0">
                {item.icon}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-foreground">
                  {item.step}. {item.title}
                </h3>
                <p className="text-xs text-text-muted mt-0.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="px-5 pb-5 pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleDismissForever}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-white/[0.08] bg-card-elevated text-xs font-semibold text-text-muted hover:text-foreground hover:border-white/[0.15] transition-colors cursor-pointer"
          >
            Don&apos;t show automatically again
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-accent text-background text-xs font-extrabold hover:bg-accent/90 transition-all shadow-[0_0_20px_rgba(255,109,0,0.28)] cursor-pointer"
          >
            Got it — Start Cooking
          </button>
        </div>
      </div>
    </div>
  );
}
