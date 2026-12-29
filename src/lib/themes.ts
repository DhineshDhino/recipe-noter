export type AppThemeId = 'ember' | 'cardamom' | 'ivory' | 'cream' | 'banana' | 'stainless';

export interface AppThemeOption {
  id: AppThemeId;
  name: string;
  tagline: string;
  isLight?: boolean;
  swatches: {
    bg: string;
    card: string;
    accent: string;
    success: string;
  };
}

export const DEFAULT_THEME_ID: AppThemeId = 'ember';
export const THEME_STORAGE_KEY = 'what2cook_theme_v1';

export const APP_THEMES: AppThemeOption[] = [
  {
    id: 'ember',
    name: 'Obsidian Chef Ember',
    tagline: 'Default dark slate & warm orange',
    swatches: {
      bg: '#0E0F12',
      card: '#16171B',
      accent: '#FF6D00',
      success: '#10B981',
    },
  },
  {
    id: 'cardamom',
    name: 'Cast-Iron & Cardamom',
    tagline: 'Warm charcoal, burnt orange & lime',
    swatches: {
      bg: '#12100E',
      card: '#1C1917',
      accent: '#EA580C',
      success: '#84CC16',
    },
  },
  {
    id: 'ivory',
    name: 'Madras Filter Ivory',
    tagline: 'Bright high-contrast kitchen daylight',
    isLight: true,
    swatches: {
      bg: '#FAF7F2',
      card: '#FFFFFF',
      accent: '#C2410C',
      success: '#15803D',
    },
  },
  {
    id: 'cream',
    name: 'Cream & Chef Orange',
    tagline: 'Warm sunlit cream with signature orange',
    isLight: true,
    swatches: {
      bg: '#FFF7EC',
      card: '#FFFFFF',
      accent: '#FF6D00',
      success: '#15803D',
    },
  },
  {
    id: 'banana',
    name: 'Midnight Banana Leaf',
    tagline: 'Cool teal dark & toasted orange',
    swatches: {
      bg: '#0B1114',
      card: '#131C21',
      accent: '#14B8A6',
      success: '#FB923C',
    },
  },
  {
    id: 'stainless',
    name: 'Pro Culinary Titanium',
    tagline: 'Brushed stainless slate & neon chef orange',
    swatches: {
      bg: '#16171A',
      card: '#1E2024',
      accent: '#FF6D00',
      success: '#10B981',
    },
  },
];

export const isValidThemeId = (value: unknown): value is AppThemeId =>
  value === 'ember' ||
  value === 'cardamom' ||
  value === 'ivory' ||
  value === 'cream' ||
  value === 'banana' ||
  value === 'stainless';

export function getStoredTheme(): AppThemeId {
  if (typeof window === 'undefined') return DEFAULT_THEME_ID;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isValidThemeId(raw) ? raw : DEFAULT_THEME_ID;
  } catch {
    return DEFAULT_THEME_ID;
  }
}

export function applyThemeToDocument(themeId: AppThemeId): void {
  if (typeof document !== 'undefined') {
    if (themeId === DEFAULT_THEME_ID) {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', themeId);
    }
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeId);
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }
}
