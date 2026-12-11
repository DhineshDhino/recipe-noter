import {
  loadPersistedState,
  savePersistedState,
  STORAGE_KEY,
  saveUserWorkspaceSnapshot,
  loadUserWorkspaceSnapshot,
  buildFreshWorkspaceForUser,
  resetUserWorkspaceSnapshot,
  getKnownUsers,
} from './persistence';
import { createStore } from './store';
import { setUnitSystem, hydrateUserWorkspace } from './recipeSlice';

describe('Story 75: LocalStorage Redux Store Persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.clearAllMocks();
  });

  it('returns undefined when localStorage is empty or corrupted', () => {
    expect(loadPersistedState()).toBeUndefined();

    window.localStorage.setItem(STORAGE_KEY, 'INVALID_JSON{');
    expect(loadPersistedState()).toBeUndefined();
  });

  it('saves and reloads state to/from localStorage', () => {
    const mockState = {
      recipe: {
        favorites: ['recipe_adai_001'],
        unitSystem: 'us_customary',
      },
      editor: {
        recipeName: 'Test Dosai',
        baseYield: 6,
      },
    };

    savePersistedState(mockState);
    const loaded = loadPersistedState();

    expect(loaded).toBeDefined();
    expect(loaded.recipe.favorites).toContain('recipe_adai_001');
    expect(loaded.recipe.unitSystem).toBe('us_customary');
    expect(loaded.editor.recipeName).toBe('Test Dosai');
  });

  it('automatically persists state changes through redux middleware', () => {
    const store = createStore();
    
    // Dispatch action
    store.dispatch(setUnitSystem('us_customary'));

    const raw = window.localStorage.getItem(STORAGE_KEY);
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!);
    expect(parsed.recipe.unitSystem).toBe('us_customary');
  });

  it('isolates and resets per-user workspace snapshots independently', () => {
    const userA = { id: 'user_priya', name: 'Priya', email: 'priya@tester.local', isLoggedIn: true, authMethod: 'simple' as const };
    const userB = { id: 'user_arjun', name: 'Arjun', email: 'arjun@tester.local', isLoggedIn: true, authMethod: 'simple' as const };

    const wsA = buildFreshWorkspaceForUser(userA);
    wsA.recipe.favorites = ['recipe_adai_001'];
    wsA.recipe.recipeNotes = { recipe_adai_001: 'Extra crispy for Priya' };
    saveUserWorkspaceSnapshot(userA.id, wsA);

    const wsB = buildFreshWorkspaceForUser(userB);
    wsB.recipe.favorites = ['recipe_pbm_002'];
    wsB.recipe.recipeNotes = { recipe_pbm_002: 'More butter for Arjun' };
    saveUserWorkspaceSnapshot(userB.id, wsB);

    const loadedA = loadUserWorkspaceSnapshot(userA.id);
    const loadedB = loadUserWorkspaceSnapshot(userB.id);

    expect(loadedA?.recipe.favorites).toEqual(['recipe_adai_001']);
    expect(loadedA?.recipe.recipeNotes).toEqual({ recipe_adai_001: 'Extra crispy for Priya' });
    expect(loadedB?.recipe.favorites).toEqual(['recipe_pbm_002']);
    expect(loadedB?.recipe.recipeNotes).toEqual({ recipe_pbm_002: 'More butter for Arjun' });

    // Resetting User A does not affect User B
    resetUserWorkspaceSnapshot(userA);
    expect(loadUserWorkspaceSnapshot(userA.id)?.recipe.favorites).toEqual([]);
    expect(loadUserWorkspaceSnapshot(userB.id)?.recipe.favorites).toEqual(['recipe_pbm_002']);

    // Switching Redux workspace via middleware records known user
    const store = createStore();
    store.dispatch(hydrateUserWorkspace(wsB.recipe));
    expect(getKnownUsers().some((u) => u.id === 'user_arjun')).toBe(true);
  });
});
