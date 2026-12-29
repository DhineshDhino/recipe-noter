import {
  APP_THEMES,
  DEFAULT_THEME_ID,
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  getStoredTheme,
  isValidThemeId,
} from './themes';

describe('Story 92: App Theme Registry & Helpers', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('exposes all 6 themes with ember as the default', () => {
    expect(APP_THEMES.map((t) => t.id)).toEqual([
      'ember',
      'cardamom',
      'ivory',
      'cream',
      'banana',
      'stainless',
    ]);
    expect(DEFAULT_THEME_ID).toBe('ember');
    expect(isValidThemeId('ivory')).toBe(true);
    expect(isValidThemeId('cream')).toBe(true);
    expect(isValidThemeId('stainless')).toBe(true);
    expect(isValidThemeId('unknown')).toBe(false);
  });

  it('applies non-default theme attribute and persists to localStorage', () => {
    applyThemeToDocument('cream');
    expect(document.documentElement.getAttribute('data-theme')).toBe('cream');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('cream');
    expect(getStoredTheme()).toBe('cream');
  });

  it('removes data-theme attribute when switching back to default ember', () => {
    applyThemeToDocument('banana');
    expect(document.documentElement.getAttribute('data-theme')).toBe('banana');

    applyThemeToDocument('ember');
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();
    expect(getStoredTheme()).toBe('ember');
  });
});
