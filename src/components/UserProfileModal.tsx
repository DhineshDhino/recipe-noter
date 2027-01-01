'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import {
  logoutUser,
  createCollection,
  hydrateUserWorkspace,
} from '@/store/recipeSlice';
import { hydrateEditorWorkspace } from '@/store/editorSlice';
import {
  buildFreshWorkspaceForUser,
  createSimpleUserId,
  getKnownUsers,
  hashTesterPin,
  loadUserWorkspaceSnapshot,
  registerKnownUser,
  resetUserWorkspaceSnapshot,
  saveUserWorkspaceSnapshot,
} from '@/store/persistence';
import { UserProfile } from '@/lib/types';
import { isFirebaseConfigured } from '@/lib/env';
import {
  getFirebaseClientAuth,
  signInWithGoogleChef,
  signOutFirebaseUser,
} from '@/lib/firebase/client';
import {
  loadUserWorkspaceFromFirestore,
  syncUserWorkspaceToFirestore,
} from '@/lib/firebase/firestoreSync';
import {
  APP_THEMES,
  AppThemeId,
  DEFAULT_THEME_ID,
  applyThemeToDocument,
  getStoredTheme,
} from '@/lib/themes';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserProfileModal({ isOpen, onClose }: UserProfileModalProps) {
  const dispatch = useDispatch();
  const recipeState = useSelector((state: RootState) => state.recipe);
  const editorState = useSelector((state: RootState) => state.editor);
  const currentUser = recipeState.currentUser;
  const favorites = recipeState.favorites || [];
  const customCollections = recipeState.customCollections || {};
  const customRecipesCount = (recipeState.customRecipes || []).length;

  const [newCollectionName, setNewCollectionName] = useState('');
  const [showSwitchForm, setShowSwitchForm] = useState(false);
  const [friendName, setFriendName] = useState('');
  const [friendHandle, setFriendHandle] = useState('');
  const [friendPin, setFriendPin] = useState('');
  const [knownUsers, setKnownUsers] = useState<UserProfile[]>([]);
  const [pinPromptUser, setPinPromptUser] = useState<UserProfile | null>(null);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTheme, setActiveTheme] = useState<AppThemeId>(DEFAULT_THEME_ID);
  const [showReleaseNote, setShowReleaseNote] = useState(false);
  const longPressTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const firebaseReady = isFirebaseConfigured();
  const hasLiveGoogleSession = Boolean(firebaseReady && getFirebaseClientAuth()?.currentUser);

  useEffect(() => {
    if (isOpen) {
      setKnownUsers(getKnownUsers());
      setShowSwitchForm(!currentUser?.isLoggedIn);
      setPinPromptUser(null);
      setEnteredPin('');
      setPinError('');
      setConfirmReset(false);
      setAuthError(null);
      setActiveTheme(getStoredTheme());
      setShowReleaseNote(false);
    }
  }, [isOpen, currentUser?.isLoggedIn]);

  if (!isOpen) return null;

  const switchIntoUserWorkspace = (targetUser: UserProfile) => {
    // 1. Save current logged-in user's workspace before switching
    if (currentUser?.isLoggedIn && currentUser.id && currentUser.id !== 'guest') {
      saveUserWorkspaceSnapshot(currentUser.id, {
        recipe: recipeState,
        editor: editorState,
      });
      registerKnownUser(currentUser);
    }

    // 2. Load existing isolated snapshot for target user or initialize a fresh workspace
    const existing = loadUserWorkspaceSnapshot(targetUser.id);
    const workspace = existing
      ? {
          ...buildFreshWorkspaceForUser(targetUser),
          ...existing,
          recipe: {
            ...buildFreshWorkspaceForUser(targetUser).recipe,
            ...existing.recipe,
            currentUser: { ...targetUser, isLoggedIn: true },
          },
        }
      : buildFreshWorkspaceForUser(targetUser);

    registerKnownUser({ ...targetUser, isLoggedIn: true });
    saveUserWorkspaceSnapshot(targetUser.id, workspace);

    dispatch(hydrateUserWorkspace(workspace.recipe));
    dispatch(hydrateEditorWorkspace(workspace.editor));

    setKnownUsers(getKnownUsers());
    setShowSwitchForm(false);
    setPinPromptUser(null);
    setEnteredPin('');
    setPinError('');
    setFriendName('');
    setFriendHandle('');
    setFriendPin('');
  };

  const handleSimpleFriendLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = friendName.trim();
    if (!cleanName) return;

    const cleanHandle = friendHandle.trim();
    const identifier = cleanHandle || cleanName;
    const userId = createSimpleUserId(identifier);
    const normalizedEmail = cleanHandle.includes('@')
      ? cleanHandle.toLowerCase()
      : `${userId.replace(/^user_/, '')}@tester.local`;
    const cleanPin = friendPin.replace(/\D/g, '').slice(0, 4);

    // TODO(Story 80): Retire local tester PIN once Firebase Google Auth is enabled.
    const newUser: UserProfile = {
      id: userId,
      name: cleanName,
      email: normalizedEmail,
      isLoggedIn: true,
      authMethod: 'simple',
      ...(cleanPin.length === 4 ? { pin: hashTesterPin(cleanPin) } : {}),
    };

    switchIntoUserWorkspace(newUser);
  };

  const handleGoogleSignIn = (email: string, name: string, avatar: string) => {
    const userId = email === 'dhinesh@gmail.com' ? 'user_chef_dhinesh' : `user_${email.split('@')[0]}`;
    switchIntoUserWorkspace({
      id: userId,
      name,
      email,
      avatar,
      isLoggedIn: true,
      authMethod: 'google',
    });
  };

  const handleFirebaseGoogleLogin = async () => {
    setAuthError(null);
    if (!isFirebaseConfigured()) {
      handleGoogleSignIn(
        'dhinesh@gmail.com',
        'Chef Dhinesh',
        'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=120&q=80'
      );
      return;
    }

    setIsSigningIn(true);
    try {
      const result = await signInWithGoogleChef();
      if (!result.ok) {
        setAuthError(result.error);
        return;
      }

      const remote = await loadUserWorkspaceFromFirestore(result.user.id);
      if (remote.ok && remote.data) {
        const cloudRecipe = (remote.data.recipe as Record<string, unknown> | undefined) || {};
        const cloudEditor = (remote.data.editor as Record<string, unknown> | undefined) || {};
        const fresh = buildFreshWorkspaceForUser(result.user);
        const merged = {
          recipe: { ...fresh.recipe, ...cloudRecipe, currentUser: result.user },
          editor: { ...fresh.editor, ...cloudEditor },
        };
        registerKnownUser(result.user);
        saveUserWorkspaceSnapshot(result.user.id, merged);
        dispatch(hydrateUserWorkspace(merged.recipe));
        dispatch(hydrateEditorWorkspace(merged.editor));
        setKnownUsers(getKnownUsers());
        setShowSwitchForm(false);
      } else {
        switchIntoUserWorkspace(result.user);
        void syncUserWorkspaceToFirestore(result.user.id, {
          recipe: { ...recipeState, currentUser: result.user },
          editor: editorState,
        });
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In failed. Please try again.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSelectSavedProfile = (profile: UserProfile) => {
    if (profile.pin && profile.id !== currentUser?.id) {
      setPinPromptUser(profile);
      setEnteredPin('');
      setPinError('');
      return;
    }
    switchIntoUserWorkspace(profile);
  };

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinPromptUser) return;
    const hashed = hashTesterPin(enteredPin);
    if (pinPromptUser.pin === hashed || pinPromptUser.pin === enteredPin) {
      switchIntoUserWorkspace(pinPromptUser);
    } else {
      setPinError('Incorrect 4-digit PIN. Try again.');
    }
  };

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCollectionName.trim()) return;
    dispatch(createCollection({ name: newCollectionName.trim() }));
    setNewCollectionName('');
  };

  const handleResetOwnWorkspace = () => {
    if (!currentUser?.isLoggedIn) return;
    const fresh = resetUserWorkspaceSnapshot(currentUser);
    dispatch(hydrateUserWorkspace(fresh.recipe));
    dispatch(hydrateEditorWorkspace(fresh.editor));
    setConfirmReset(false);
  };

  const handleLogout = () => {
    if (currentUser?.isLoggedIn && currentUser.id && currentUser.id !== 'guest') {
      saveUserWorkspaceSnapshot(currentUser.id, {
        recipe: recipeState,
        editor: editorState,
      });
      registerKnownUser(currentUser);
      setKnownUsers(getKnownUsers());
    }
    void signOutFirebaseUser().catch(() => undefined);
    dispatch(logoutUser());
    setShowSwitchForm(true);
  };

  const otherSavedProfiles = knownUsers.filter((u) => u.id !== currentUser?.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-[fadeIn_150ms_ease-out]">
      <div className="bg-card-bg border border-white/10 rounded-2xl w-full max-w-md max-h-[88dvh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/[0.08] bg-card-bg flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span className="text-xl shrink-0">👤</span>
            <h2 className="text-base sm:text-lg font-bold text-foreground truncate">
              {currentUser?.isLoggedIn ? 'Chef Profile & Account' : 'Sign In to What 2 Cook'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 min-w-[44px] min-h-[44px] shrink-0 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] hover:border-accent/50 text-foreground flex items-center justify-center text-base font-bold cursor-pointer transition-all"
            aria-label="Close profile modal"
            title="Close"
          >
            ✕
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-5 overflow-y-auto">
          {currentUser?.isLoggedIn && (
            <div className="space-y-4">
              {/* Active User Card */}
              <div className="flex items-center gap-3.5 p-3.5 bg-background rounded-xl border border-white/[0.08]">
                <div className="w-12 h-12 rounded-full overflow-hidden border border-accent/40 bg-card-bg shrink-0 flex items-center justify-center">
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-lg font-bold text-accent">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-foreground truncate">{currentUser.name}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      {currentUser.authMethod === 'simple' ? 'Private Workspace' : 'Google Verified'}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted font-mono truncate">{currentUser.email}</p>
                </div>
              </div>

              {/* Isolated Workspace Statistics */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-card-bg border border-white/[0.08]">
                  <span className="text-base font-bold text-accent font-mono">{customRecipesCount}</span>
                  <span className="text-[10px] uppercase font-bold text-text-muted block">My Recipes</span>
                </div>
                <div className="p-2.5 rounded-xl bg-card-bg border border-white/[0.08]">
                  <span className="text-base font-bold text-accent font-mono">{favorites.length}</span>
                  <span className="text-[10px] uppercase font-bold text-text-muted block">Bookmarked Favorites</span>
                </div>
                <div className="p-2.5 rounded-xl bg-card-bg border border-white/[0.08]">
                  <span className="text-base font-bold text-emerald-400 font-mono">
                    {Object.keys(customCollections).length}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-text-muted block">Custom Collections</span>
                </div>
              </div>

              {/* Custom Collections Manager */}
              <div className="space-y-2">
                <label className="block text-[10px] uppercase font-bold text-accent tracking-wider">
                  📁 Your Recipe Collections
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(customCollections).map(([colName, ids]) => (
                    <span
                      key={colName}
                      className="px-2.5 py-1 rounded-lg bg-background border border-white/[0.08] text-xs text-foreground flex items-center gap-1.5"
                    >
                      <span>📂 {colName}</span>
                      <span className="text-[10px] text-text-muted font-mono">({ids.length})</span>
                    </span>
                  ))}
                </div>

                <form onSubmit={handleCreateCollection} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newCollectionName}
                    onChange={(e) => setNewCollectionName(e.target.value)}
                    placeholder="New Collection Name (e.g. Quick Dinners)"
                    className="flex-1 min-h-[40px] bg-background border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-foreground outline-none focus:border-accent"
                  />
                  <button
                    type="submit"
                    disabled={!newCollectionName.trim()}
                    className="min-h-[40px] px-3.5 py-1.5 bg-accent/20 text-accent font-bold text-xs rounded-xl hover:bg-accent/30 disabled:opacity-40 cursor-pointer"
                  >
                    + Add
                  </button>
                </form>
              </div>

              {/* Switch / Add Friend Tester Toggle */}
              <div className="pt-2 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowSwitchForm(!showSwitchForm)}
                  className="text-xs font-bold text-accent hover:underline cursor-pointer"
                >
                  {showSwitchForm ? '▲ Hide Switch / Friend Login' : '👥 Switch / Add Friend Tester'}
                </button>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="text-[11px] text-text-muted hover:text-warning cursor-pointer"
                  >
                    Reset My Data
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetOwnWorkspace}
                      className="px-2.5 py-1 rounded-lg bg-warning text-white text-[11px] font-bold cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="text-[11px] text-text-muted hover:text-foreground cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Simple Friend Login & Saved Profile Switcher */}
          {(showSwitchForm || !currentUser?.isLoggedIn) && (
            <div className="space-y-4 p-3.5 rounded-2xl bg-card-bg/80 border border-white/[0.08]">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-accent">
                  🍳 Simple Friend / Tester Login
                </h3>
                <p className="text-[11px] text-text-muted mt-1">
                  Each profile keeps its own separate recipes, pantry, notes, favorites, and cooking tries.
                </p>
              </div>

              <form onSubmit={handleSimpleFriendLogin} className="space-y-2.5">
                <div>
                  <label htmlFor="friend-name-input" className="block text-[11px] font-semibold text-text-muted mb-1">
                    Your Name *
                  </label>
                  <input
                    id="friend-name-input"
                    type="text"
                    required
                    value={friendName}
                    onChange={(e) => setFriendName(e.target.value)}
                    placeholder="e.g., Priya"
                    className="w-full min-h-[42px] bg-background border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-foreground outline-none focus:border-accent"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="friend-handle-input" className="block text-[11px] font-semibold text-text-muted mb-1">
                      Handle or Email (optional)
                    </label>
                    <input
                      id="friend-handle-input"
                      type="text"
                      value={friendHandle}
                      onChange={(e) => setFriendHandle(e.target.value)}
                      placeholder="e.g., priya@gmail.com"
                      className="w-full min-h-[42px] bg-background border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-foreground outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label htmlFor="friend-pin-input" className="block text-[11px] font-semibold text-text-muted mb-1">
                      4-Digit PIN (optional)
                    </label>
                    <input
                      id="friend-pin-input"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={friendPin}
                      onChange={(e) => setFriendPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="••••"
                      className="w-full min-h-[42px] bg-background border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-foreground outline-none focus:border-accent font-mono tracking-widest"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={!friendName.trim()}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-accent text-background font-bold text-xs hover:bg-accent/90 disabled:opacity-40 transition-all cursor-pointer shadow-sm"
                >
                  Enter My Kitchen Workspace
                </button>
              </form>

              {/* Saved Profiles on This Device */}
              {otherSavedProfiles.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-white/[0.08]">
                  <span className="block text-[10px] uppercase font-bold text-text-muted tracking-wider">
                    Saved Profiles on This Device
                  </span>
                  <div className="space-y-1.5">
                    {otherSavedProfiles.map((profile) => (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() => handleSelectSavedProfile(profile)}
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-background border border-white/[0.08] hover:border-accent/50 text-left flex items-center justify-between gap-2 transition-all cursor-pointer"
                      >
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-foreground block truncate">
                            {profile.name}
                          </span>
                          <span className="text-[10px] text-text-muted font-mono block truncate">
                            {profile.email}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-accent shrink-0">
                          {profile.pin ? '🔒 PIN' : 'Switch →'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional PIN Challenge */}
              {pinPromptUser && (
                <form
                  onSubmit={handleVerifyPin}
                  className="p-3 rounded-xl bg-background border border-accent/40 space-y-2"
                >
                  <p className="text-xs font-semibold text-foreground">
                    Enter 4-digit PIN for {pinPromptUser.name}
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={enteredPin}
                      onChange={(e) => setEnteredPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="4-digit PIN"
                      className="flex-1 min-h-[40px] bg-card-bg border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs font-mono text-foreground outline-none focus:border-accent"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-xl bg-accent text-background text-xs font-bold cursor-pointer"
                    >
                      Unlock
                    </button>
                  </div>
                  {pinError && <p className="text-[11px] text-warning font-semibold">{pinError}</p>}
                </form>
              )}

              {/* Cloud Sync Google Sign-In when Firebase is configured and not yet signed into Firebase Auth */}
              {firebaseReady && !hasLiveGoogleSession && currentUser?.isLoggedIn && (
                <div className="space-y-2 pt-2 border-t border-white/[0.08]">
                  <span className="block text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                    ☁️ Cloud Sync (Firebase Spark)
                  </span>
                  <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={handleFirebaseGoogleLogin}
                    className="w-full min-h-[44px] py-2 px-4 rounded-xl bg-white text-gray-900 font-bold text-xs hover:bg-gray-100 disabled:opacity-60 transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    <span>🇬</span>
                    <span>{isSigningIn ? 'Signing in...' : 'Sign in with Google'}</span>
                  </button>
                </div>
              )}

              {authError && (
                <p className="text-[11px] text-warning font-semibold">{authError}</p>
              )}

              {/* Quick Demo / Google Sign-In Shortcuts when logged out */}
              {!currentUser?.isLoggedIn && (
                <div className="space-y-2 pt-2 border-t border-white/[0.08]">
                  <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={handleFirebaseGoogleLogin}
                    className="w-full min-h-[44px] py-2 px-4 rounded-xl bg-white text-gray-900 font-bold text-xs hover:bg-gray-100 disabled:opacity-60 transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    <span>🇬</span>
                    <span>
                      {isSigningIn
                        ? 'Signing in...'
                        : firebaseReady
                        ? 'Sign in with Google'
                        : 'Continue as Chef Dhinesh (dhinesh@gmail.com)'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Story 92: Selectable Color Theme Picker */}
          <div className="pt-2 border-t border-white/[0.08] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                🎨 Color Theme
              </span>
              <span className="text-[10px] text-text-muted">
                Saved automatically
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {APP_THEMES.map((theme) => {
                const isSelected = activeTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setActiveTheme(theme.id);
                      applyThemeToDocument(theme.id);
                    }}
                    className={`w-full min-w-0 min-h-[44px] px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 btn-tactile ${
                      isSelected
                        ? 'bg-accent/15 border-accent text-foreground shadow-xs'
                        : 'bg-background border-white/[0.08] text-text-muted hover:border-accent/40 hover:text-foreground'
                    }`}
                  >
                    <span className="flex items-center shrink-0" aria-hidden="true">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-foreground/25"
                        style={{ backgroundColor: theme.swatches.bg }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-foreground/25 -ml-1.5"
                        style={{ backgroundColor: theme.swatches.accent }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-foreground/25 -ml-1.5"
                        style={{ backgroundColor: theme.swatches.success }}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-foreground truncate">
                        {theme.name}
                      </span>
                      <span className="block text-[10px] text-text-muted leading-snug">
                        {theme.tagline}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {currentUser?.isLoggedIn && (
            <div className="pt-2 border-t border-white/[0.08] flex flex-wrap justify-between items-center gap-2">
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[40px] px-2 text-xs text-warning hover:underline font-semibold cursor-pointer"
              >
                Log Out
              </button>
              <div className="flex items-center gap-2">
                {typeof window !== 'undefined' && window.location.search.includes('debug=1') && (
                  <Link
                    href="/voice-lab"
                    onClick={onClose}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-accent/15 border border-accent/30 text-accent text-xs font-bold hover:bg-accent/25 flex items-center gap-1.5"
                  >
                    <span>🧪</span>
                    <span>Voice AI Lab</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-card-bg border border-white/[0.08] text-foreground text-xs font-semibold hover:border-accent/40 cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {/* Deployment Version Info + Tap/Hold Release Note (debug=1 only) */}
          {typeof window !== 'undefined' && window.location.search.includes('debug=1') && (() => {
            const buildSha = process.env.NEXT_PUBLIC_BUILD_SHA || 'local';
            const buildTime = process.env.NEXT_PUBLIC_BUILD_TIME;
            const buildMsg =
              process.env.NEXT_PUBLIC_BUILD_MESSAGE || 'What 2 Cook cooking & voice workspace';
            return (
              <div
                data-testid="deployment-version-badge"
                className="pt-2 border-t border-white/[0.08] space-y-2 text-[10px] text-text-muted font-mono relative"
              >
                <button
                  type="button"
                  title={`Latest (${buildSha}): ${buildMsg}`}
                  aria-expanded={showReleaseNote}
                  onClick={() => setShowReleaseNote((prev) => !prev)}
                  onTouchStart={() => {
                    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                    longPressTimerRef.current = setTimeout(() => {
                      setShowReleaseNote(true);
                    }, 350);
                  }}
                  onTouchEnd={() => {
                    if (longPressTimerRef.current) {
                      clearTimeout(longPressTimerRef.current);
                      longPressTimerRef.current = null;
                    }
                  }}
                  onTouchCancel={() => {
                    if (longPressTimerRef.current) {
                      clearTimeout(longPressTimerRef.current);
                      longPressTimerRef.current = null;
                    }
                  }}
                  className="w-full text-left rounded-xl p-2 -mx-1 hover:bg-white/[0.04] transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-foreground/90">
                      What 2 Cook v{process.env.NEXT_PUBLIC_APP_VERSION || '0.1.0'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span>
                        build: {buildSha}
                        {buildTime ? ` · ${buildTime}` : ''}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/30 text-[9px] font-bold">
                        {showReleaseNote ? 'Hide' : "What's new"}
                      </span>
                    </span>
                  </div>
                  <p className="truncate text-[10px] text-text-muted/90 font-sans">
                    Latest: {buildMsg}
                  </p>
                </button>

                {showReleaseNote && (
                  <div
                    role="dialog"
                    aria-label="Latest deployment details"
                    className="p-3 rounded-xl bg-card-elevated border border-accent/40 text-xs text-foreground font-sans space-y-1 shadow-lg"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                        Deploy {buildSha}
                      </span>
                      {buildTime && (
                        <span className="text-[10px] font-mono text-text-muted">{buildTime}</span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-foreground">{buildMsg}</p>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
