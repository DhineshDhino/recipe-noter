'use client';

import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { setAllEditorLocales, setEditorLocaleData } from '@/store/editorSlice';
import { generateAutoTranslatedLocale } from '@/lib/translations';
import { RecipeLocaleData } from '@/lib/types';

/**
 * Story 56: Studio 1-Click Auto-Translate & Multi-Language Review Drawer.
 * Allows authors to generate, inspect, and edit Tamil (`ta`) and Hindi (`hi`)
 * translations right inside the Setup phase before publishing.
 */
export default function RecipeTranslationDrawer() {
  const dispatch = useDispatch();
  const editor = useSelector((state: RootState) => state.editor);
  const [reviewLang, setReviewLang] = useState<'en' | 'ta' | 'hi'>('en');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleAutoTranslateAll = () => {
    const source = {
      name: editor.recipeName || 'Untitled Recipe',
      versionName: editor.versionName,
      requiredEquipment: editor.requiredEquipment,
      pairings: editor.pairings,
      masterIngredients: editor.masterIngredients,
      prepBlocks: editor.prepBlocks,
      passiveBlocks: editor.passiveBlocks,
      cookBlocks: editor.cookBlocks,
    };

    const ta = generateAutoTranslatedLocale(source, 'ta');
    const hi = generateAutoTranslatedLocale(source, 'hi');
    dispatch(setAllEditorLocales({ ta, hi }));
    setReviewLang('ta');
    setStatusMessage('Generated Tamil & Hindi drafts! Review or fine-tune below before publishing.');
  };

  const activeLocale: RecipeLocaleData | undefined =
    reviewLang === 'en' ? undefined : editor.locales?.[reviewLang];

  const updateField = (patch: Partial<RecipeLocaleData>) => {
    if (reviewLang === 'en') return;
    const base: RecipeLocaleData = activeLocale || {
      name: editor.recipeName || 'Untitled Recipe',
      prepBlocks: editor.prepBlocks.map((b) => ({
        name: b.name,
        steps: b.steps.map((s) => ({ text: s.text })),
      })),
      passiveBlocks: editor.passiveBlocks.map((b) => ({
        name: b.name,
        steps: b.steps.map((s) => ({ text: s.text })),
      })),
      cookBlocks: editor.cookBlocks.map((b) => ({
        name: b.name,
        steps: b.steps.map((s) => ({ text: s.text })),
      })),
    };
    dispatch(
      setEditorLocaleData({
        language: reviewLang,
        data: { ...base, ...patch },
      })
    );
  };

  const updateBlockStep = (
    phaseKey: 'prepBlocks' | 'passiveBlocks' | 'cookBlocks',
    bIdx: number,
    sIdx: number,
    text: string
  ) => {
    if (reviewLang === 'en' || !activeLocale) return;
    const nextBlocks = (activeLocale[phaseKey] || []).map((block, idx) => {
      if (idx !== bIdx) return block;
      return {
        ...block,
        steps: (block.steps || []).map((step, stepIndex) =>
          stepIndex === sIdx ? { ...step, text } : step
        ),
      };
    });
    updateField({ [phaseKey]: nextBlocks });
  };

  return (
    <section className="bg-card-bg border border-white/[0.08] rounded-2xl p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2">
            <span>🌐</span>
            <span>Multi-Language Recipe Translations (EN / தமிழ் / हिंदी)</span>
          </h3>
          <p className="text-xs text-text-muted mt-0.5">
            Generate instant offline Tamil &amp; Hindi translations and proofread every step before publishing.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAutoTranslateAll}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-accent/15 border border-accent/40 text-accent text-xs font-bold hover:bg-accent/25 cursor-pointer flex items-center gap-1.5"
        >
          <span>✨</span>
          <span>Auto-Translate (Tamil / Hindi)</span>
        </button>
      </div>

      {statusMessage && (
        <p className="text-xs text-emerald-400 font-medium">{statusMessage}</p>
      )}

      {/* Review language tabs */}
      <div className="flex items-center gap-2">
        {(
          [
            { id: 'en', label: 'EN (Source)' },
            { id: 'ta', label: 'தமிழ் (Tamil)' },
            { id: 'hi', label: 'हिंदी (Hindi)' },
          ] as const
        ).map((tab) => {
          const active = reviewLang === tab.id;
          const hasData = tab.id === 'en' || Boolean(editor.locales?.[tab.id]);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setReviewLang(tab.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                active
                  ? 'bg-accent text-background border-accent'
                  : 'bg-background border-white/[0.08] text-text-muted hover:text-foreground'
              }`}
            >
              {tab.label} {hasData && tab.id !== 'en' ? '✓' : ''}
            </button>
          );
        })}
      </div>

      {reviewLang === 'en' ? (
        <div className="p-3 rounded-xl bg-background/70 border border-white/[0.08] text-xs text-text-muted">
          Source recipe: <strong className="text-foreground">{editor.recipeName || 'Untitled Recipe'}</strong>. Click <strong>Auto-Translate (Tamil / Hindi)</strong> to populate both localized drafts.
        </div>
      ) : !activeLocale ? (
        <div className="p-3 rounded-xl bg-background/70 border border-white/[0.08] text-xs text-text-muted">
          No {reviewLang === 'ta' ? 'Tamil' : 'Hindi'} translation generated yet. Click Auto-Translate above to create one.
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">
              Localized Recipe Name ({reviewLang.toUpperCase()})
            </label>
            <input
              type="text"
              value={activeLocale.name}
              onChange={(e) => updateField({ name: e.target.value })}
              className="w-full bg-background border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-foreground outline-none focus:border-accent"
            />
          </div>

          {(['prepBlocks', 'passiveBlocks', 'cookBlocks'] as const).map((phaseKey) => {
            const blocks = activeLocale[phaseKey] || [];
            if (blocks.length === 0) return null;
            return (
              <div key={phaseKey} className="space-y-2">
                {blocks.map((block, bIdx) => (
                  <div
                    key={`${phaseKey}-${bIdx}`}
                    className="p-3 rounded-xl bg-background border border-white/[0.08] space-y-2"
                  >
                    <div className="text-xs font-bold text-accent">{block.name}</div>
                    {(block.steps || []).map((step, sIdx) => (
                      <textarea
                        key={sIdx}
                        rows={2}
                        value={step.text}
                        onChange={(e) => updateBlockStep(phaseKey, bIdx, sIdx, e.target.value)}
                        className="w-full bg-card-bg border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-accent resize-none"
                      />
                    ))}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
