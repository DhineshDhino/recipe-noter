import { Middleware } from '@reduxjs/toolkit';
import { initialRecipeState, RecipeState } from './recipeSlice';
import { initialEditorState, EditorState } from './editorSlice';
import { UserProfile } from '../lib/types';
import { mockAdaiRecipe } from '../lib/mockRecipe';

export const STORAGE_KEY = 'what2cook_redux_state_v1';
export const USER_WORKSPACE_PREFIX = 'what2cook_user_workspace_v1:';
export const KNOWN_USERS_KEY = 'what2cook_known_users_v1';

/**
 * Lightweight salted hash for local multi-tester convenience PINs so raw digits
 * are not stored in plaintext in localStorage.
 * TODO(Story 80): Retire local tester PIN once Firebase Google Auth is enabled.
 */
export const hashTesterPin = (pin: string): string => {
  const input = `what2cook_pin_v1:${pin}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `pin_v1:${(hash >>> 0).toString(16).padStart(8, '0')}`;
};

const extractRecipeSnapshot = (recipeState: any) => ({
  currentUser: recipeState?.currentUser,
  customRecipes: recipeState?.customRecipes || [],
  userPantryIngredientIds: recipeState?.userPantryIngredientIds,
  favorites: recipeState?.favorites,
  recipeNotes: recipeState?.recipeNotes,
  unitSystem: recipeState?.unitSystem,
  language: recipeState?.language,
  recipeTries: recipeState?.recipeTries,
  customCollections: recipeState?.customCollections,
  completedStepIds: recipeState?.completedStepIds,
  spiceToleranceMultiplier: recipeState?.spiceToleranceMultiplier,
  sweetToleranceMultiplier: recipeState?.sweetToleranceMultiplier,
  recipe: recipeState?.recipe,
  targetYield: recipeState?.targetYield,
  isHeaderCollapsed: Boolean(recipeState?.isHeaderCollapsed),
  translatedLocalesCache: recipeState?.translatedLocalesCache || {},
});

const extractEditorSnapshot = (editorState: any) => ({
  recipeName: editorState?.recipeName,
  baseYield: editorState?.baseYield,
  versionName: editorState?.versionName,
  author: editorState?.author,
  pairings: editorState?.pairings,
  prepBlocks: editorState?.prepBlocks,
  passiveBlocks: editorState?.passiveBlocks,
  cookBlocks: editorState?.cookBlocks,
  ratioGroups: editorState?.ratioGroups,
  masterIngredients: editorState?.masterIngredients,
  requiredEquipment: editorState?.requiredEquipment,
  photoPool: editorState?.photoPool,
  mealSlots: editorState?.mealSlots,
  dietary: editorState?.dietary,
  difficulty: editorState?.difficulty,
  locales: editorState?.locales || {},
});

/**
 * Generates a deterministic user ID slug for simple friend logins.
 */
export const createSimpleUserId = (nameOrEmail: string): string => {
  const slug = nameOrEmail
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `user_${slug || 'chef'}`;
};

/**
 * Lists all tester/chef profiles stored on this device.
 */
export const getKnownUsers = (): UserProfile[] => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(KNOWN_USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

/**
 * Registers or updates a user profile in the device's saved tester list.
 */
export const registerKnownUser = (profile: UserProfile): void => {
  try {
    if (typeof window === 'undefined' || !window.localStorage || !profile?.id || profile.id === 'guest') {
      return;
    }
    const existing = getKnownUsers().filter((u) => u.id !== profile.id);
    const updated = [{ ...profile, isLoggedIn: true }, ...existing];
    window.localStorage.setItem(KNOWN_USERS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
};

/**
 * Saves an isolated snapshot for a specific user ID.
 */
export const saveUserWorkspaceSnapshot = (userId: string, state: any): void => {
  try {
    if (typeof window === 'undefined' || !window.localStorage || !userId || userId === 'guest') {
      return;
    }
    const payload = {
      recipe: extractRecipeSnapshot(state.recipe),
      editor: extractEditorSnapshot(state.editor),
    };
    window.localStorage.setItem(`${USER_WORKSPACE_PREFIX}${userId}`, JSON.stringify(payload));
  } catch (err) {
    console.warn('Failed to save user workspace snapshot:', err);
  }
};

/**
 * Loads an isolated workspace snapshot for a specific user ID.
 */
export const loadUserWorkspaceSnapshot = (
  userId: string
): { recipe: Partial<RecipeState>; editor?: Partial<EditorState> } | undefined => {
  try {
    if (typeof window === 'undefined' || !window.localStorage || !userId || userId === 'guest') {
      return undefined;
    }
    const raw = window.localStorage.getItem(`${USER_WORKSPACE_PREFIX}${userId}`);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return undefined;
    return parsed;
  } catch {
    return undefined;
  }
};

/**
 * Creates a clean, isolated starter workspace for a newly signed-in friend/tester.
 */
export const buildFreshWorkspaceForUser = (
  user: UserProfile
): { recipe: Partial<RecipeState>; editor: Partial<EditorState> } => ({
  recipe: {
    currentUser: { ...user, isLoggedIn: true },
    customRecipes: [],
    favorites: [],
    recipeNotes: {},
    userPantryIngredientIds: [
      'ing_raw_rice',
      'ing_salt',
      'ing_onions',
      'ing_cooking_oil',
      'ing_water',
    ],
    recipeTries: {},
    customCollections: {},
    completedStepIds: {},
    ingredientOverrides: {},
    ratioMismatches: [],
    recipe: mockAdaiRecipe,
    targetYield: mockAdaiRecipe.baseYield,
    spiceToleranceMultiplier: 1.0,
    sweetToleranceMultiplier: 1.0,
    language: 'en',
    unitSystem: 'metric',
    activeTimers: {},
  },
  editor: {
    recipeName: '',
    baseYield: 4,
    versionName: '',
    author: user.name,
    pairings: [],
    prepBlocks: initialEditorState.prepBlocks.map((b) => ({ ...b, steps: [...b.steps], ingredients: [...b.ingredients] })),
    passiveBlocks: initialEditorState.passiveBlocks.map((b) => ({ ...b, steps: [...b.steps], ingredients: [...b.ingredients] })),
    cookBlocks: initialEditorState.cookBlocks.map((b) => ({ ...b, steps: [...b.steps], ingredients: [...b.ingredients] })),
    ratioGroups: [],
    masterIngredients: [...initialEditorState.masterIngredients],
    requiredEquipment: [],
    photoPool: [],
    mealSlots: [],
    dietary: [],
    difficulty: 'medium',
  },
});

/**
 * Resets a single user's saved workspace on this device without affecting other users.
 */
export const resetUserWorkspaceSnapshot = (user: UserProfile): { recipe: Partial<RecipeState>; editor: Partial<EditorState> } => {
  const fresh = buildFreshWorkspaceForUser(user);
  saveUserWorkspaceSnapshot(user.id, fresh);
  return fresh;
};

/**
 * Safely loads persisted Redux state from browser localStorage and merges with default slice states.
 * Returns undefined if running on server (SSR) or if storage is empty/invalid.
 */
export const loadPersistedState = (): any => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return undefined;
    }
    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (!serialized) return undefined;

    const parsed = JSON.parse(serialized);
    if (!parsed || typeof parsed !== 'object') return undefined;

    return {
      recipe: {
        ...initialRecipeState,
        ...(parsed.recipe || {}),
        activeTimers: parsed.recipe?.activeTimers || {},
        completedStepIds: parsed.recipe?.completedStepIds || {},
        ingredientOverrides: parsed.recipe?.ingredientOverrides || {},
        recipeNotes: parsed.recipe?.recipeNotes || {},
        favorites: parsed.recipe?.favorites ?? initialRecipeState.favorites,
        customRecipes: parsed.recipe?.customRecipes || [],
        userPantryIngredientIds:
          parsed.recipe?.userPantryIngredientIds ?? initialRecipeState.userPantryIngredientIds,
        recipeTries: parsed.recipe?.recipeTries ?? initialRecipeState.recipeTries,
        recipeComments: parsed.recipe?.recipeComments || initialRecipeState.recipeComments,
        currentUser: parsed.recipe?.currentUser || initialRecipeState.currentUser,
        customCollections: parsed.recipe?.customCollections ?? initialRecipeState.customCollections,
        recipe: parsed.recipe?.recipe || initialRecipeState.recipe,
        targetYield: parsed.recipe?.targetYield || initialRecipeState.targetYield,
      },
      editor: {
        ...initialEditorState,
        ...(parsed.editor || {}),
        prepBlocks: parsed.editor?.prepBlocks?.length
          ? parsed.editor.prepBlocks
          : initialEditorState.prepBlocks,
        passiveBlocks: parsed.editor?.passiveBlocks?.length
          ? parsed.editor.passiveBlocks
          : initialEditorState.passiveBlocks,
        cookBlocks: parsed.editor?.cookBlocks?.length
          ? parsed.editor.cookBlocks
          : initialEditorState.cookBlocks,
        masterIngredients: parsed.editor?.masterIngredients?.length
          ? parsed.editor.masterIngredients
          : initialEditorState.masterIngredients,
      },
    };
  } catch (err) {
    console.warn('Failed to load persisted state from localStorage:', err);
    return undefined;
  }
};

/**
 * Safely writes Redux state to browser localStorage (and mirrors to the active user's isolated workspace).
 */
export const savePersistedState = (state: any): void => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    const toPersist = {
      recipe: extractRecipeSnapshot(state.recipe),
      editor: extractEditorSnapshot(state.editor),
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));

    const activeUser: UserProfile | undefined = state.recipe?.currentUser;
    if (activeUser?.isLoggedIn && activeUser.id && activeUser.id !== 'guest') {
      saveUserWorkspaceSnapshot(activeUser.id, state);
      registerKnownUser(activeUser);
    }
  } catch (err) {
    console.warn('Failed to save state to localStorage:', err);
  }
};

/**
 * Redux middleware that automatically synchronizes state changes to localStorage.
 */
export const persistenceMiddleware: Middleware = (storeAPI) => (next) => (action) => {
  const result = next(action);
  const state = storeAPI.getState();
  savePersistedState(state);
  return result;
};
