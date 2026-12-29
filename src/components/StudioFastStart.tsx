'use client';

import React, { useState, useMemo } from 'react';
import { ParsedDraftRecipe, parseTextToStudioDraft } from '@/lib/pasteRecipeParser';

export interface StudioFastStartProps {
  onOpenVoiceModal: () => void;
  onApplyParsedDraft: (parsed: ParsedDraftRecipe) => void;
  onDismiss: () => void;
}

const SAMPLE_PASTE_RECIPE = `Crispy Onion Rava Dosa (Serves 3)

Ingredients:
1 cup rava
1/2 cup rice flour
1 onion finely chopped
2 green chillies
1 tsp cumin seeds
Salt to taste

Method:
1. Mix rava, rice flour, salt, and water into a thin batter and soak for 15 mins.
2. Chop onions and green chillies finely.
3. Heat cast iron tawa, pour batter around edges, drizzle ghee and cook for 4 mins until golden crisp.`;

export default function StudioFastStart({
  onOpenVoiceModal,
  onApplyParsedDraft,
  onDismiss,
}: StudioFastStartProps) {
  const [isPasteExpanded, setIsPasteExpanded] = useState(false);
  const [pasteText, setPasteText] = useState('');

  const livePreview = useMemo(() => {
    if (!pasteText.trim()) return null;
    return parseTextToStudioDraft(pasteText);
  }, [pasteText]);

  const handleParseAndApply = () => {
    if (!pasteText.trim()) return;
    const parsed = parseTextToStudioDraft(pasteText);
    onApplyParsedDraft(parsed);
  };

  const handleTrySample = () => {
    setPasteText(SAMPLE_PASTE_RECIPE);
  };

  return (
    <section
      aria-label="Studio Fast Start"
      className="bg-card-bg border border-white/[0.08] rounded-2xl p-4 sm:p-6 shadow-xl space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-accent/15 text-accent border border-accent/30 mb-1.5">
            ⚡ 3-Path Fast Start
          </span>
          <h2 className="text-base sm:text-lg font-bold text-foreground">
            How would you like to start this recipe?
          </h2>
          <p className="text-xs text-text-muted mt-0.5">
            Dictate in Tamil/Tanglish, paste an existing recipe, or build step-by-step from scratch.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Path 1: Tamil AI Voice */}
        <button
          type="button"
          onClick={onOpenVoiceModal}
          className="min-h-[44px] w-full p-4 rounded-xl bg-card-elevated/90 hover:bg-card-surface border border-white/[0.08] hover:border-accent/50 text-left flex flex-col justify-between gap-2 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-foreground group-hover:text-accent transition-colors">
              🎙️ Record / Upload Tamil Voice
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent/20 text-accent">
              Voice Extract
            </span>
          </div>
          <p className="text-xs text-text-muted leading-relaxed">
            Record or upload a Tamil/Tanglish voice note to auto-fill ingredients and cooking phases.
          </p>
        </button>

        {/* Path 2: Paste Text Recipe */}
        <button
          type="button"
          onClick={() => setIsPasteExpanded(prev => !prev)}
          aria-expanded={isPasteExpanded}
          className={`min-h-[44px] w-full p-4 rounded-xl border text-left flex flex-col justify-between gap-2 transition-all cursor-pointer ${
            isPasteExpanded
              ? 'bg-accent/15 border-accent/60 ring-1 ring-accent/30'
              : 'bg-card-elevated/90 hover:bg-card-surface border-white/[0.08] hover:border-accent/50'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-foreground">
              📋 Paste Text Recipe
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/[0.08] text-text-muted">
              1-Click Parse
            </span>
          </div>
          <p className="text-xs text-text-muted leading-relaxed">
            Paste from WhatsApp, notes, or blogs to extract yields, ingredients, and prep/cook steps.
          </p>
        </button>

        {/* Path 3: Blank Recipe Builder */}
        <button
          type="button"
          onClick={onDismiss}
          className="min-h-[44px] w-full p-4 rounded-xl bg-card-elevated/90 hover:bg-card-surface border border-white/[0.08] hover:border-white/[0.15] text-left flex flex-col justify-between gap-2 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-foreground">
              ✍️ Blank Recipe Builder
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/[0.08] text-text-muted">
              Manual
            </span>
          </div>
          <p className="text-xs text-text-muted leading-relaxed">
            Jump straight into the manual Setup, Prep, Rest, and Cooking phase builder.
          </p>
        </button>
      </div>

      {isPasteExpanded && (
        <div className="p-4 rounded-xl bg-card-surface/80 border border-white/[0.08] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="studio-fast-start-paste"
              className="text-xs font-bold text-foreground"
            >
              Paste WhatsApp, blog, or plain-text recipe
            </label>
            <button
              type="button"
              onClick={handleTrySample}
              className="min-h-[44px] px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs font-semibold text-accent cursor-pointer transition-all"
            >
              Try sample
            </button>
          </div>

          <textarea
            id="studio-fast-start-paste"
            aria-label="Paste recipe text"
            value={pasteText}
            onChange={e => setPasteText(e.target.value)}
            rows={7}
            placeholder={`Example:\nCrispy Adai (Serves 4)\n\nIngredients:\n2 cups boiled rice\n1/2 tsp turmeric powder\nSalt to taste\n\nMethod:\n1. Wash and soak rice for 2 hours.\n2. Grind batter and cook on hot tawa for 4 mins.`}
            className="w-full rounded-xl bg-background/90 border border-white/[0.08] focus:border-accent/60 focus:outline-none p-3 text-xs sm:text-sm text-foreground placeholder:text-text-muted/60 resize-y"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-text-muted">
              {livePreview ? (
                <span>
                  Detected: <strong className="text-foreground">{livePreview.recipeName}</strong> ·{' '}
                  {livePreview.masterIngredients.length} ingredients ·{' '}
                  {livePreview.prepSteps.length + livePreview.cookSteps.length} steps
                </span>
              ) : (
                <span>Paste recipe text above or click &ldquo;Try sample&rdquo;.</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {pasteText && (
                <button
                  type="button"
                  onClick={() => setPasteText('')}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs font-semibold text-text-muted hover:text-foreground cursor-pointer transition-all"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={handleParseAndApply}
                disabled={!pasteText.trim()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-accent hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed text-background text-xs font-bold cursor-pointer transition-all"
              >
                Parse into Recipe Builder
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
