'use client';

import React, { useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { RootState } from '@/store/store';
import { setPantryIngredients, loadRecipe } from '@/store/recipeSlice';
import { recipeLibrary } from '@/lib/mockRecipes';
import { getCombinedRecipes } from '@/lib/utils';

interface KitchenHubProps {
  onOpenLibrary: () => void;
  onOpenWhatToCook: () => void;
  onStartFeaturedAdai: () => void;
}

export default function KitchenHub({
  onOpenLibrary,
  onOpenWhatToCook,
  onStartFeaturedAdai,
}: KitchenHubProps) {
  const dispatch = useDispatch();
  const userPantryIds = useSelector((state: RootState) => state.recipe.userPantryIngredientIds || []);
  const customRecipes = useSelector((state: RootState) => state.recipe.customRecipes);

  const allRecipes = useMemo(
    () => getCombinedRecipes(customRecipes, recipeLibrary),
    [customRecipes]
  );

  const allMasterIngredients = useMemo(() => {
    const map = new Map<string, { id: string; defaultName: string }>();
    allRecipes.forEach((r) => {
      r.masterIngredients?.forEach((m) => {
        if (!map.has(m.id)) {
          map.set(m.id, { id: m.id, defaultName: m.defaultName });
        }
      });
    });
    return Array.from(map.values());
  }, [allRecipes]);

  const [pantryInput, setPantryInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);

  const applyPantryText = (raw: string) => {
    const q = raw.toLowerCase();
    const matchedIds = allMasterIngredients
      .filter((m) => {
        const name = m.defaultName.toLowerCase();
        const words = name.split(/\s+/).filter((w) => w.length >= 3);
        return q.includes(name) || words.some((w) => q.includes(w));
      })
      .map((m) => m.id);

    if (matchedIds.length === 0) {
      setVoiceFeedback('No matching ingredients found — try "rice, onion, tomato, ghee".');
      return;
    }

    const merged = Array.from(new Set([...userPantryIds, ...matchedIds]));
    dispatch(setPantryIngredients(merged));
    const addedCount = merged.length - userPantryIds.length;
    setVoiceFeedback(
      addedCount > 0
        ? `✓ Added ${addedCount} ingredient${addedCount === 1 ? '' : 's'} to your Pantry (${merged.length} total).`
        : `✓ Those ${matchedIds.length} ingredients are already in your Pantry.`
    );
  };

  const handleVoicePantry = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition =
      (window as unknown as Record<string, any>).SpeechRecognition ||
      (window as unknown as Record<string, any>).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceFeedback('Voice recognition is not supported in this browser — type your ingredients below instead.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    setVoiceFeedback('🎙️ Listening... say ingredients like "rice, tomato, onion, curry leaves"');

    recognition.onresult = (event: any) => {
      const transcript = event?.results?.[0]?.[0]?.transcript || '';
      setPantryInput(transcript);
      applyPantryText(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setVoiceFeedback('Could not hear clearly — try typing your ingredients below.');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <section
      aria-label="Kitchen Hub"
      className="max-w-5xl mx-auto w-full py-6 sm:py-10 space-y-6 animate-modal-up"
    >
      {/* Hero */}
      <div className="rounded-2xl border border-white/[0.08] bg-card-bg p-6 sm:p-8 shadow-xl space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-accent/15 text-accent border border-accent/30">
          🍳 What 2 Cook · Kitchen Hub
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          What would you like to cook today?
        </h1>
        <p className="text-sm sm:text-base text-text-muted max-w-2xl leading-relaxed">
          Browse the recipe library, match dishes to what&apos;s in your pantry, or speak your available ingredients to get instant recommendations.
        </p>
      </div>

      {/* 3 Primary Entry Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={onOpenLibrary}
          className="min-h-[120px] p-5 rounded-2xl bg-card-bg border border-white/[0.08] hover:border-accent/50 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer group btn-tactile"
        >
          <div className="flex items-center justify-between">
            <span className="text-2xl">📚</span>
            <span className="text-xs font-bold text-accent group-hover:translate-x-0.5 transition-transform">
              Open →
            </span>
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">Browse Recipe Library</h2>
            <p className="text-xs text-text-muted mt-1">
              Explore {allRecipes.length} modular recipes and tap View Recipe to inspect &amp; scale.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenWhatToCook}
          className="min-h-[120px] p-5 rounded-2xl bg-card-bg border border-white/[0.08] hover:border-accent/50 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer group btn-tactile"
        >
          <div className="flex items-center justify-between">
            <span className="text-2xl">🍽️</span>
            <span className="text-xs font-bold text-accent group-hover:translate-x-0.5 transition-transform">
              Match ({userPantryIds.length} in pantry) →
            </span>
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">Pick Hero Ingredient / Pantry</h2>
            <p className="text-xs text-text-muted mt-1">
              Filter by time budget, no-soak dishes, or ingredients you have right now.
            </p>
          </div>
        </button>

        <Link
          href="/editor"
          className="min-h-[120px] p-5 rounded-2xl bg-card-bg border border-white/[0.08] hover:border-accent/50 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer group btn-tactile"
        >
          <div className="flex items-center justify-between">
            <span className="text-2xl">✍️</span>
            <span className="text-xs font-bold text-accent group-hover:translate-x-0.5 transition-transform">
              Create →
            </span>
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">Create a New Recipe</h2>
            <p className="text-xs text-text-muted mt-1">
              Dictate via Tamil AI Voice, paste plain text, or build step-by-step.
            </p>
          </div>
        </Link>
      </div>

      {/* Quick Voice-to-Pantry Adder */}
      <div className="rounded-2xl border border-white/[0.08] bg-card-bg p-5 space-y-3 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2">
              <span>🎙️</span>
              <span>Quick Add to My Pantry</span>
            </h2>
            <p className="text-xs text-text-muted">
              Speak or type ingredients you have (e.g. &quot;rice, onion, tomato, curry leaves&quot;) to unlock pantry matches.
            </p>
          </div>
          <button
            type="button"
            onClick={handleVoicePantry}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer btn-tactile ${
              isListening
                ? 'bg-red-500/20 border-red-500/50 text-red-300 animate-pulse'
                : 'bg-accent/15 border-accent/40 text-accent hover:bg-accent/25'
            }`}
          >
            {isListening ? '🎙️ Listening...' : '🎙️ Speak Ingredients'}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            aria-label="Type pantry ingredients"
            value={pantryInput}
            onChange={(e) => setPantryInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && pantryInput.trim()) {
                applyPantryText(pantryInput);
              }
            }}
            placeholder="e.g., raw rice, onion, tomato, ghee, mustard seeds"
            className="flex-1 min-h-[44px] rounded-xl bg-background border border-white/[0.1] px-3.5 py-2 text-sm text-foreground placeholder:text-text-muted/75 outline-none focus:border-accent"
          />
          <button
            type="button"
            disabled={!pantryInput.trim()}
            onClick={() => applyPantryText(pantryInput)}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-accent text-background text-xs sm:text-sm font-bold hover:bg-accent/85 disabled:opacity-40 cursor-pointer btn-tactile"
          >
            Add to Pantry
          </button>
        </div>

        {voiceFeedback && (
          <p className="text-xs font-medium text-emerald-400">{voiceFeedback}</p>
        )}
      </div>

      {/* Featured Starter Dish */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-card-bg/60 px-5 py-4">
        <div className="text-xs sm:text-sm text-text-muted">
          Want to jump straight in? Try our featured starter recipe:{' '}
          <strong className="text-foreground">Adai (Amma&apos;s Soft Version)</strong>
        </div>
        <button
          type="button"
          onClick={() => {
            dispatch(loadRecipe(recipeLibrary[0]));
            onStartFeaturedAdai();
          }}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-white/[0.12] bg-card-elevated text-xs font-bold text-foreground hover:border-accent/50 cursor-pointer btn-tactile"
        >
          👁️ View Featured: Adai
        </button>
      </div>
    </section>
  );
}
