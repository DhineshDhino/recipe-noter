'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { Recipe } from '@/lib/types';
import { recipeLibrary } from '@/lib/mockRecipes';
import { loadRecipe, deleteCustomRecipe } from '@/store/recipeSlice';
import { mockAdaiRecipe } from '@/lib/mockRecipe';
import { resetEditorState } from '@/store/editorSlice';
import { RootState } from '@/store/store';
import { formatTime, getCombinedRecipes, isRecipeOwner } from '@/lib/utils';
import SwitchRecipeConfirmDialog from '@/components/SwitchRecipeConfirmDialog';

interface RecipeLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type LibraryFilterTab = 'all' | 'mine' | 'favorites' | 'starter';

export default function RecipeLibraryModal({ isOpen, onClose }: RecipeLibraryModalProps) {
  const router = useRouter();
  const dispatch = useDispatch();
  const activeRecipe = useSelector((state: RootState) => state.recipe.recipe);
  const customRecipes = useSelector((state: RootState) => state.recipe.customRecipes);
  const favorites = useSelector((state: RootState) => state.recipe.favorites);
  const currentUser = useSelector((state: RootState) => state.recipe.currentUser);
  const completedStepIds = useSelector((state: RootState) => state.recipe.completedStepIds);
  const activeTimers = useSelector((state: RootState) => state.recipe.activeTimers);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<LibraryFilterTab>('all');
  const [pendingSwitchRecipe, setPendingSwitchRecipe] = useState<Recipe | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const allRecipes = useMemo(
    () => getCombinedRecipes(customRecipes, recipeLibrary),
    [customRecipes]
  );

  const completedStepsCount = useMemo(
    () => Object.values(completedStepIds || {}).filter(Boolean).length,
    [completedStepIds]
  );

  const activeTimersCount = useMemo(
    () =>
      Object.values(activeTimers || {}).filter(
        (t) => t.isRunning || (!t.isCompleted && t.remainingSeconds > 0)
      ).length,
    [activeTimers]
  );

  const filteredRecipes = useMemo(() => {
    let base = allRecipes;
    if (activeFilter === 'mine') {
      base = base.filter((r) => isRecipeOwner(r, currentUser));
    } else if (activeFilter === 'favorites') {
      base = base.filter((r) => favorites.includes(r.id));
    } else if (activeFilter === 'starter') {
      base = base.filter((r) => !isRecipeOwner(r, currentUser));
    }

    if (!searchQuery.trim()) return base;
    const q = searchQuery.toLowerCase();
    return base.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.versionHistory?.[0]?.versionName.toLowerCase().includes(q) ||
        r.versionHistory?.[0]?.author?.toLowerCase().includes(q) ||
        r.masterIngredients?.some(
          (i) =>
            i.defaultName.toLowerCase().includes(q) ||
            i.translations.some((t) => t.name.toLowerCase().includes(q))
        )
    );
  }, [searchQuery, allRecipes, activeFilter, currentUser, favorites]);

  if (!isOpen) return null;

  const confirmSwitchRecipe = (recipe: Recipe) => {
    setPendingSwitchRecipe(null);
    dispatch(loadRecipe(recipe));
    onClose();
    router.push('/');
  };

  const handleRequestViewRecipe = (recipe: Recipe) => {
    const isSwitchingDish = Boolean(activeRecipe?.id && activeRecipe.id !== recipe.id);
    if (isSwitchingDish && (completedStepsCount > 0 || activeTimersCount > 0)) {
      setPendingSwitchRecipe(recipe);
      return;
    }
    confirmSwitchRecipe(recipe);
  };

  const handleCreateNew = () => {
    dispatch(resetEditorState());
    onClose();
    router.push('/editor');
  };

  const getRecipeTotalTime = (recipe: Recipe) => {
    const prep = (recipe.prepBlocks || []).reduce((acc, b) => acc + (b.totalDurationInMinutes || 0), 0);
    const passive = (recipe.passiveBlocks || []).reduce((acc, b) => acc + (b.totalDurationInMinutes || 0), 0);
    const cook = (recipe.cookBlocks || []).reduce((acc, b) => acc + (b.totalDurationInMinutes || 0), 0);
    return prep + passive + cook;
  };

  const filterTabs: { id: LibraryFilterTab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'mine', label: 'Mine' },
    { id: 'favorites', label: 'Favorites' },
    { id: 'starter', label: 'Starter' },
  ];

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-[fadeIn_150ms_ease-out]"
    >
      <div className="bg-card-bg border border-white/10 rounded-2xl w-full max-w-4xl max-h-[88dvh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-modal-up">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-border-subtle flex items-start justify-between gap-3 bg-card-bg shrink-0">
          <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
            <span className="text-2xl sm:text-3xl shrink-0">📚</span>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-foreground">Recipe Library & Catalogue</h2>
              <p className="text-xs text-text-muted">
                Tap any recipe card to view ingredients, scaling, and stove-side steps.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close recipe library modal"
            className="w-11 h-11 min-w-[44px] min-h-[44px] shrink-0 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] hover:border-accent/50 text-foreground flex items-center justify-center transition-all text-base font-bold cursor-pointer btn-tactile"
            title="Close library"
          >
            ✕
          </button>
        </div>

        {/* Toolbar & Search + Filter Pills */}
        <div className="p-4 border-b border-border-subtle bg-background/50 space-y-3 shrink-0">
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div className="relative flex-1 min-w-[220px]">
              <span className="absolute left-3 top-2.5 text-text-muted text-sm">🔍</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search recipes, ingredients, Tamil names, authors..."
                className="w-full min-h-[44px] bg-card-bg border border-border-subtle rounded-xl pl-9 pr-4 py-2 text-sm text-foreground placeholder:text-text-muted/50 outline-none focus:border-accent"
              />
            </div>
            <button
              type="button"
              onClick={handleCreateNew}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-accent text-background text-xs font-bold hover:bg-accent/80 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer btn-tactile"
            >
              <span>➕</span>
              <span>Create New Recipe</span>
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-0.5" role="tablist" aria-label="Library recipe filters">
            {filterTabs.map((tab) => {
              const isSelected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer whitespace-nowrap btn-tactile ${
                    isSelected
                      ? 'bg-accent text-background border-accent shadow-xs'
                      : 'bg-card-bg border-white/[0.08] text-text-muted hover:text-foreground hover:border-accent/40'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Recipe Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredRecipes.map((r) => {
            const isActive = activeRecipe?.id === r.id;
            const isOwned = isRecipeOwner(r, currentUser);
            const totalMins = getRecipeTotalTime(r);
            const blockCount =
              (r.prepBlocks?.length || 0) + (r.passiveBlocks?.length || 0) + (r.cookBlocks?.length || 0);

            return (
              <div
                key={r.id}
                onClick={() => handleRequestViewRecipe(r)}
                className={`flex flex-col justify-between p-5 rounded-2xl border transition-all duration-200 cursor-pointer group ${
                  isActive
                    ? 'bg-accent/10 border-accent shadow-[0_0_20px_rgba(255,109,0,0.15)] ring-1 ring-accent'
                    : 'bg-card-bg border-white/[0.08] hover:border-accent/50 hover:bg-card-bg/80'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-foreground group-hover:text-accent transition-colors leading-snug">
                      {r.name}
                    </h3>
                    <div className="flex flex-wrap items-center justify-end gap-1 shrink-0">
                      {isOwned && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          My Recipe
                        </span>
                      )}
                      {r.remixedFromName && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                          Remix
                        </span>
                      )}
                      {isActive && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent text-background uppercase tracking-wider">
                          Active
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-text-muted line-clamp-1">
                    {r.versionHistory?.[0]?.versionName || 'Standard Version'}
                    {r.versionHistory?.[0]?.author && ` • by ${r.versionHistory[0].author}`}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-background border border-border-subtle text-foreground font-mono">
                      ⏱ {formatTime(totalMins)}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-background border border-border-subtle text-text-muted">
                      👥 {r.baseYield} Servings
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-background border border-border-subtle text-text-muted">
                      🧩 {blockCount} Blocks
                    </span>
                    {r.ratioGroups && r.ratioGroups.length > 0 && (
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-accent/15 text-accent border border-accent/30 font-semibold">
                        📐 {r.ratioGroups.length} {r.ratioGroups.length === 1 ? 'Ratio' : 'Ratios'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-5 mt-4 border-t border-border-subtle/50 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRequestViewRecipe(r);
                    }}
                    className="flex-1 min-h-[44px] py-2 px-4 rounded-xl bg-accent text-background font-bold text-xs sm:text-sm hover:bg-accent/85 transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer btn-tactile"
                  >
                    <span>👁️</span>
                    <span>View Recipe</span>
                  </button>

                  {isOwned && (
                    confirmDeleteId === r.id ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            dispatch(deleteCustomRecipe(r.id));
                            if (activeRecipe?.id === r.id) {
                              dispatch(loadRecipe(mockAdaiRecipe));
                            }
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[44px] px-3 py-2 rounded-xl bg-warning/20 border border-warning/50 text-warning text-xs font-bold hover:bg-warning/30 transition-all cursor-pointer btn-tactile"
                        >
                          Confirm Delete?
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[44px] px-2.5 py-2 rounded-xl bg-card-surface border border-white/[0.08] text-text-muted text-xs font-semibold hover:text-foreground transition-all cursor-pointer btn-tactile"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteId(r.id);
                        }}
                        aria-label={`Delete ${r.name}`}
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-card-surface border border-white/[0.08] hover:border-warning/50 hover:text-warning text-text-muted text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer btn-tactile shrink-0"
                      >
                        <span>🗑️</span>
                        <span>Delete</span>
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}

          {filteredRecipes.length === 0 && (
            <div className="col-span-full py-12 text-center text-text-muted space-y-3">
              <span className="text-4xl block">🔍</span>
              <p className="text-sm">
                {searchQuery.trim()
                  ? `No recipes match "${searchQuery}"`
                  : `No recipes in the "${activeFilter}" filter yet.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                }}
                className="min-h-[44px] px-4 rounded-xl text-xs text-accent underline hover:text-accent/80 cursor-pointer"
              >
                Show All Recipes
              </button>
            </div>
          )}
        </div>
      </div>

      <SwitchRecipeConfirmDialog
        targetRecipe={pendingSwitchRecipe}
        currentRecipeName={activeRecipe?.name}
        completedStepsCount={completedStepsCount}
        activeTimersCount={activeTimersCount}
        onCancel={() => setPendingSwitchRecipe(null)}
        onConfirm={confirmSwitchRecipe}
      />
    </div>
  );
}
