'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { recipeLibrary } from '@/lib/mockRecipes';
import { loadRecipe } from '@/store/recipeSlice';
import { loadRecipeIntoEditor, resetEditorState } from '@/store/editorSlice';
import { getCombinedRecipes } from '@/lib/utils';
import { useNetworkStatus } from '@/lib/useNetworkStatus';
import RecipeLibraryModal from './RecipeLibraryModal';
import TamilVoiceNoteModal from './TamilVoiceNoteModal';
import WhatToCookModal from './WhatToCookModal';
import UserProfileModal from './UserProfileModal';
import { useScreenWakeLock } from '@/lib/useScreenWakeLock';

export default function AppNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const activeRecipe = useSelector((state: RootState) => state.recipe.recipe);
  const customRecipes = useSelector((state: RootState) => state.recipe.customRecipes);
  const editorRecipeName = useSelector((state: RootState) => state.editor.recipeName);
  const currentUser = useSelector((state: RootState) => state.recipe.currentUser);
  const voiceTaskStatus = useSelector((state: RootState) => state.recipe.voiceTaskStatus);

  const { isLocked, toggleWakeLock } = useScreenWakeLock();
  const { isOnline } = useNetworkStatus();

  const [mounted, setMounted] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isWhatToCookOpen, setIsWhatToCookOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isSwitcherOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSwitcherOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSwitcherOpen]);

  const combinedRecipes = useMemo(
    () => getCombinedRecipes(customRecipes, recipeLibrary),
    [customRecipes]
  );

  const isEditorRoute = pathname === '/editor';
  const isDraftMode = mounted ? isEditorRoute && !editorRecipeName : isEditorRoute;
  const currentDisplayName = mounted
    ? isEditorRoute
      ? editorRecipeName || 'New Recipe (Draft)'
      : activeRecipe?.name || 'Select Recipe'
    : isEditorRoute
    ? 'New Recipe (Draft)'
    : activeRecipe?.name || 'Select Recipe';

  const handleSelectRecipe = (recipe: (typeof recipeLibrary)[0]) => {
    dispatch(loadRecipe(recipe));
    dispatch(loadRecipeIntoEditor(recipe));
    setIsSwitcherOpen(false);
  };

  const handleNewRecipe = () => {
    dispatch(resetEditorState());
    setIsSwitcherOpen(false);
    router.push('/editor');
  };

  return (
    <>
      <nav className="sticky top-0 z-40 w-full pt-[env(safe-area-inset-top)] px-2.5 sm:px-6 lg:px-8 py-2.5 sm:py-3 transition-all shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
        {/* Background glass layer kept off <nav> so fixed mobile bottom tabs anchor to viewport */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-background/90 backdrop-blur-xl border-b border-white/[0.08]"
        />

        <div className="max-w-7xl mx-auto flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Logo & Branding + Navigation Tabs (Inline on md+, Bottom Bar on <md) */}
          <div className="flex items-center gap-2 lg:gap-6 min-w-0">
            <button
              onClick={() => router.push('/')}
              className="flex items-center gap-1.5 sm:gap-3 group text-left cursor-pointer focus:outline-none shrink-0"
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-accent via-amber-500 to-orange-400 flex items-center justify-center text-base sm:text-xl shadow-[0_0_20px_rgba(255,109,0,0.35)] group-hover:scale-105 transition-transform ring-1 ring-white/20">
                🍳
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="font-extrabold text-xs min-[400px]:text-sm sm:text-xl tracking-tight text-foreground group-hover:text-accent transition-colors whitespace-nowrap">
                    What 2 Cook
                  </span>
                  <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent/15 text-accent border border-accent/30 uppercase tracking-wider">
                    Studio
                  </span>
                  {mounted && !isOnline && (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/35"
                      title="Offline mode — changes are saved locally on this device"
                    >
                      📡 <span className="hidden sm:inline">Offline — Saved Locally</span>
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-text-muted hidden lg:block">
                  Smart Culinary Suggestions & Modular Precision Cooking
                </p>
              </div>
            </button>

            {/* Primary Navigation Tabs: Bottom Tab Bar on Phones (<md), Pill Bar on Desktop (md+) */}
            <div className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 gap-0.5 sm:gap-1 bg-card-bg/95 backdrop-blur-2xl border-t border-white/[0.08] px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(0,0,0,0.65)] md:static md:flex md:items-center md:gap-1 md:bg-card-bg/90 md:border md:border-white/[0.08] md:p-1 md:rounded-xl md:shadow-inner">
              <button
                onClick={() => router.push('/')}
                className={`flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-1.5 min-h-[48px] md:min-h-0 px-0.5 md:px-3 py-1 md:py-1.5 rounded-xl md:rounded-lg text-[9.5px] sm:text-[10px] md:text-xs font-bold leading-tight tracking-tight md:tracking-normal transition-all cursor-pointer ${
                  pathname === '/'
                    ? 'bg-accent text-background shadow-md'
                    : 'text-text-muted hover:text-foreground hover:bg-white/[0.04]'
                }`}
              >
                <span className="text-base md:text-xs">📖</span>
                <span className="truncate max-w-full">Cook Mode</span>
              </button>
              <button
                onClick={() => router.push('/editor')}
                className={`flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-1.5 min-h-[48px] md:min-h-0 px-0.5 md:px-3 py-1 md:py-1.5 rounded-xl md:rounded-lg text-[9.5px] sm:text-[10px] md:text-xs font-bold leading-tight tracking-tight md:tracking-normal transition-all cursor-pointer ${
                  pathname === '/editor'
                    ? 'bg-accent text-background shadow-md'
                    : 'text-text-muted hover:text-foreground hover:bg-white/[0.04]'
                }`}
              >
                <span className="text-base md:text-xs">📝</span>
                <span className="truncate max-w-full">Noter Studio</span>
              </button>
              <button
                onClick={() => setIsLibraryOpen(true)}
                className="flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-1.5 min-h-[48px] md:min-h-0 px-0.5 md:px-3 py-1 md:py-1.5 rounded-xl md:rounded-lg text-[9.5px] sm:text-[10px] md:text-xs font-bold leading-tight tracking-tight md:tracking-normal text-text-muted hover:text-foreground hover:bg-white/[0.04] transition-all cursor-pointer relative"
              >
                <span className="text-base md:text-xs">📚</span>
                <span className="truncate max-w-full">Library</span>
                <span className="hidden md:inline-flex px-1.5 py-0.2 rounded-full bg-white/[0.08] text-[10px] font-mono text-foreground">
                  {combinedRecipes.length}
                </span>
              </button>
              <button
                onClick={() => setIsWhatToCookOpen(true)}
                className="flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-1.5 min-h-[48px] md:min-h-0 px-0.5 md:px-3 py-1 md:py-1.5 rounded-xl md:rounded-lg text-[9.5px] sm:text-[10px] md:text-xs font-bold leading-tight tracking-tight md:tracking-normal bg-accent/15 text-accent hover:bg-accent/25 border border-accent/35 transition-all cursor-pointer shadow-xs"
                title="Smart What to Cook Recommendation Engine"
              >
                <span className="text-base md:text-xs">🍽️</span>
                <span className="truncate max-w-full">What to Cook</span>
              </button>
              <button
                onClick={() => setIsVoiceModalOpen(true)}
                className="flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-1.5 min-h-[48px] md:min-h-0 px-0.5 md:px-3 py-1 md:py-1.5 rounded-xl md:rounded-lg text-[9.5px] sm:text-[10px] md:text-xs font-bold leading-tight tracking-tight md:tracking-normal text-text-muted hover:text-foreground hover:bg-white/[0.04] transition-all cursor-pointer"
                title="Tamil Voice Note to Recipe AI"
              >
                <span className="text-base md:text-xs">🎙️</span>
                <span className="truncate max-w-full">Tamil AI</span>
                <span className="hidden xl:inline text-[9px] px-1 rounded bg-accent/20 text-accent font-semibold">
                  Beta
                </span>
              </button>
            </div>
          </div>

          {/* Right Action Toolbar: Voice Status, Wake Lock, Quick Switcher, New Recipe & User Profile */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            {/* Story 63: Floating Background Voice Extraction Pill */}
            {mounted &&
              voiceTaskStatus &&
              (voiceTaskStatus.status === 'processing' || voiceTaskStatus.status === 'ready') && (
                <button
                  type="button"
                  data-testid="navbar-voice-task-pill"
                  onClick={() => setIsVoiceModalOpen(true)}
                  className={`min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3 rounded-xl border text-[11px] sm:text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                    voiceTaskStatus.status === 'ready'
                      ? 'bg-emerald-500/20 border-emerald-500/45 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                      : 'bg-accent/20 border-accent/45 text-accent animate-pulse'
                  }`}
                  title={
                    voiceTaskStatus.status === 'ready'
                      ? 'Open extracted voice recipe'
                      : 'Voice AI is extracting in the background'
                  }
                >
                  <span>{voiceTaskStatus.status === 'ready' ? '🍳' : '🎙️'}</span>
                  <span className="hidden sm:inline max-w-[140px] truncate">
                    {voiceTaskStatus.status === 'ready'
                      ? `Ready: ${voiceTaskStatus.recipeName || 'Recipe'}`
                      : 'AI Extracting...'}
                  </span>
                </button>
              )}

            {/* Screen Wake Lock Toggle (Story 68) */}
            <button
              onClick={() => toggleWakeLock()}
              className={`flex items-center justify-center gap-1.5 min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px] px-2 sm:px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                isLocked
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                  : 'bg-card-bg/90 border-white/[0.08] text-text-muted hover:text-foreground hover:border-white/20'
              }`}
              title={isLocked ? 'Screen Wake Lock Active (Screen will not sleep)' : 'Click to keep screen awake while cooking'}
            >
              <span className={isLocked ? 'animate-pulse' : 'opacity-60'}>💡</span>
              <span className="hidden xl:inline text-[11px] font-medium">
                {isLocked ? 'Awake' : 'Screen'}
              </span>
            </button>

            {/* Quick Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsSwitcherOpen(!isSwitcherOpen)}
                className="flex items-center gap-1 sm:gap-2 min-h-[36px] sm:min-h-[40px] px-2 sm:px-3.5 py-1.5 rounded-xl bg-card-bg/90 border border-white/[0.08] hover:border-accent/40 text-foreground text-xs font-semibold transition-all cursor-pointer shadow-xs"
                title={isEditorRoute ? 'Editor Recipe Selector' : 'Switch Active Recipe'}
              >
                <span
                  suppressHydrationWarning
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    isDraftMode ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'
                  }`}
                />
                <span className="max-w-[64px] min-[400px]:max-w-[92px] sm:max-w-[130px] truncate" suppressHydrationWarning>
                  {currentDisplayName}
                </span>
                <span className="text-text-muted text-[10px]">▼</span>
              </button>

              {isSwitcherOpen && (
                <>
                  {/* Backdrop overlay for outside click */}
                  <div
                    className="fixed inset-0 z-40 bg-transparent"
                    onClick={() => setIsSwitcherOpen(false)}
                  />
                  <div className="fixed inset-x-3 top-[calc(3.75rem+env(safe-area-inset-top))] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72 bg-card-bg/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-2.5 z-50 animate-[fadeIn_120ms_ease-out] ring-1 ring-black/60">
                    <div className="px-2.5 py-2 text-[10px] font-bold text-text-muted uppercase tracking-wider border-b border-white/[0.08] mb-1.5 flex items-center justify-between">
                      <span>{isEditorRoute ? 'Load Recipe into Editor' : 'Select Active Recipe'}</span>
                      <span className="text-[10px] text-accent font-mono">
                        ({combinedRecipes.length + 1} options)
                      </span>
                    </div>
                    <div className="max-h-72 overflow-y-auto space-y-1 pr-0.5">
                      {/* Blank Recipe Draft Option */}
                      <button
                        onClick={handleNewRecipe}
                        className={`w-full text-left px-3 py-2.5 rounded-xl text-xs flex items-center justify-between transition-all cursor-pointer ${
                          isDraftMode
                            ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40 shadow-sm'
                            : 'text-amber-400/90 hover:bg-card-bg hover:text-amber-300 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold">
                            ➕
                          </span>
                          <div>
                            <span className="font-semibold block">Blank Recipe Draft</span>
                            <span className="text-[10px] text-text-muted">Create from scratch</span>
                          </div>
                        </div>
                      </button>

                      <div className="border-t border-white/[0.08] my-1.5" />

                      {combinedRecipes.map((r) => {
                        const isCurrent = isEditorRoute
                          ? editorRecipeName === r.name
                          : activeRecipe?.id === r.id;
                        return (
                          <button
                            key={r.id}
                            onClick={() => handleSelectRecipe(r)}
                            className={`w-full text-left px-3 py-2.5 rounded-xl text-xs flex items-center justify-between transition-all cursor-pointer ${
                              isCurrent
                                ? 'bg-accent text-background font-bold shadow-sm'
                                : 'text-foreground hover:bg-white/[0.04] hover:text-accent'
                            }`}
                          >
                            <span className="truncate font-medium">
                              {r.isCustom ? '★ ' : ''}
                              {r.name}
                            </span>
                            <span
                              className={`text-[10px] font-mono shrink-0 ml-2 ${
                                isCurrent ? 'text-background/80 font-bold' : 'text-text-muted'
                              }`}
                            >
                              {r.baseYield} servings
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* New Recipe Button */}
            <button
              onClick={handleNewRecipe}
              className="min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px] px-2 sm:px-3.5 py-1.5 rounded-xl bg-accent text-background text-xs font-bold hover:bg-accent/80 transition-all flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(255,109,0,0.3)] hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap"
              title="Create New Recipe"
            >
              <span>➕</span>
              <span className="hidden sm:inline">New Recipe</span>
            </button>

            {/* User Profile Avatar / Simple & Google Login */}
            <button
              onClick={() => setIsProfileModalOpen(true)}
              className="flex items-center gap-2 min-h-[36px] sm:min-h-[40px] p-1 sm:p-1.5 sm:pl-2 rounded-xl bg-card-bg/90 border border-white/[0.08] hover:border-accent/40 transition-all cursor-pointer shadow-xs"
              title={currentUser?.isLoggedIn ? `Account: ${currentUser.name}` : 'Sign In'}
            >
              <div className="w-6 h-6 rounded-full overflow-hidden border border-accent/40 bg-background flex items-center justify-center">
                {currentUser?.avatar ? (
                  <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs font-bold text-accent flex items-center justify-center h-full">
                    {currentUser?.isLoggedIn ? currentUser.name.charAt(0).toUpperCase() : '👤'}
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold text-foreground max-w-[80px] truncate hidden md:inline">
                {currentUser?.isLoggedIn ? currentUser.name.split(' ')[0] : 'Sign In'}
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* Global Modals */}
      <RecipeLibraryModal isOpen={isLibraryOpen} onClose={() => setIsLibraryOpen(false)} />
      <TamilVoiceNoteModal isOpen={isVoiceModalOpen} onClose={() => setIsVoiceModalOpen(false)} />
      <WhatToCookModal isOpen={isWhatToCookOpen} onClose={() => setIsWhatToCookOpen(false)} />
      <UserProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
    </>
  );
}
