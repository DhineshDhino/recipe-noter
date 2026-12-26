export type FeatureCategory = 'ai_voice' | 'cooking' | 'planning';
export type FeatureStatus = 'Live' | 'New' | 'Planned';

export type FeatureAction =
  | { type: 'route'; href: string; label: string }
  | { type: 'focus_mode'; label: string }
  | { type: 'grocery_list'; label: string }
  | { type: 'scroll_to_recipe'; label: string };

export interface FeatureCatalogItem {
  id: string;
  rank: number;
  title: string;
  category: FeatureCategory;
  painPoint: string;
  status: FeatureStatus;
  implPct: number;
  testPct: number;
  mobileTestedPct: number;
  action?: FeatureAction;
}

export const PROJECT_MISSION_VISION = {
  tagline: 'Precision Cooking · Regional Heritage · Zero-Friction Kitchen AI',
  mission:
    'Turn messy family recipes, spoken Tamil/Tanglish voice notes, and guesswork into exact, ratio-safe, stove-side cooking workflows.',
  vision:
    'A zero-cost, offline-ready kitchen companion where every home cook preserves authentic culinary craft and cooks with confidence.',
};

export const FEATURE_CATALOG: FeatureCatalogItem[] = [
  {
    id: 'voice-lab',
    rank: 1,
    title: 'Tamil Voice AI Lab & Leaderboard',
    category: 'ai_voice',
    painPoint:
      'Typing Tamil/Tanglish recipes is slow, and comparing STT/LLM models without blind human ratings is guesswork.',
    status: 'New',
    implPct: 100,
    testPct: 100,
    mobileTestedPct: 0,
    action: { type: 'route', href: '/voice-lab', label: 'Open Voice Lab →' },
  },
  {
    id: 'culinary-converter',
    rank: 2,
    title: 'Tamil Culinary Word & Measure Converter',
    category: 'ai_voice',
    painPoint:
      'Spoken dialects (thoora parupu, karuveppilai) and traditional units (aazhakku, ulakku, sittigai) confuse generic AI.',
    status: 'New',
    implPct: 100,
    testPct: 100,
    mobileTestedPct: 0,
    action: { type: 'route', href: '/voice-lab?combo=2', label: 'Test Lexicon →' },
  },
  {
    id: 'what-to-cook',
    rank: 3,
    title: 'Smart "What to Cook" Engine',
    category: 'planning',
    painPoint:
      'Eliminates daily decision fatigue using meal slots, time budgets, 0m no-soaking filter, and pantry gap radar.',
    status: 'Live',
    implPct: 100,
    testPct: 100,
    mobileTestedPct: 100,
    action: { type: 'route', href: '/what-to-cook', label: 'Find a Dish →' },
  },
  {
    id: 'stove-side-reader',
    rank: 4,
    title: 'Stove-Side Dashboard & 2-Way Timers',
    category: 'cooking',
    painPoint:
      'Static blogs break when scaling servings and lose timer state; ratios, tabs, Mise en Place & 1-Step hero card stay synced.',
    status: 'Live',
    implPct: 100,
    testPct: 100,
    mobileTestedPct: 100,
    action: { type: 'scroll_to_recipe', label: 'Jump to Recipe ↓' },
  },
  {
    id: 'guided-focus-mode',
    rank: 5,
    title: 'Guided Focus Mode & Voice Nav',
    category: 'cooking',
    painPoint:
      'Avoids touching phones with wet or oily hands via step cards, audio chimes, Wake Lock, and "Next/Adutha" commands.',
    status: 'Live',
    implPct: 100,
    testPct: 100,
    mobileTestedPct: 100,
    action: { type: 'focus_mode', label: 'Start Guided Cooking →' },
  },
  {
    id: 'noter-studio',
    rank: 6,
    title: 'Modular Recipe Noter Studio',
    category: 'planning',
    painPoint:
      'Separates Setup, Prep, Rest, and Cook phases with One-at-a-Time guided authoring, Split Preview & ratio builders.',
    status: 'Live',
    implPct: 100,
    testPct: 100,
    mobileTestedPct: 100,
    action: { type: 'route', href: '/editor', label: 'Open Studio →' },
  },
  {
    id: 'grocery-aggregator',
    rank: 7,
    title: 'Smart Grocery List Aggregator',
    category: 'planning',
    painPoint:
      'Groups yield-scaled ingredients by supermarket aisle with interactive check-offs and 1-tap WhatsApp copy.',
    status: 'Live',
    implPct: 100,
    testPct: 100,
    mobileTestedPct: 100,
    action: { type: 'grocery_list', label: 'Open Grocery List →' },
  },
  {
    id: 'tester-workspaces',
    rank: 8,
    title: 'Multi-Friend Tester Workspaces',
    category: 'planning',
    painPoint:
      'Keeps each tester’s custom recipes, pantry, notes, and cooking tries isolated with an optional 4-digit PIN.',
    status: 'Live',
    implPct: 100,
    testPct: 100,
    mobileTestedPct: 100,
  },
  {
    id: 'try-journal',
    rank: 9,
    title: 'Cooking Try Journal & Micro-Tweaks',
    category: 'cooking',
    painPoint:
      'Captures what tweak made a batch crispier or spicier so every repeat cook gets better.',
    status: 'Live',
    implPct: 100,
    testPct: 100,
    mobileTestedPct: 100,
    action: { type: 'scroll_to_recipe', label: 'View Tries ↓' },
  },
  {
    id: 'pwa-offline',
    rank: 10,
    title: 'Installable PWA & Offline Shell',
    category: 'cooking',
    painPoint:
      'Keeps recipes usable in kitchens with weak Wi-Fi via app-shell caching, 5 themes & local persistence.',
    status: 'Live',
    implPct: 100,
    testPct: 100,
    mobileTestedPct: 100,
  },
  {
    id: 'cloud-sync',
    rank: 11,
    title: 'Zero-Pause Cloud Sync & WebP Camera',
    category: 'planning',
    painPoint:
      'Cross-device sync on Firebase Spark (zero 7-day pause) + <300 KB Cloudinary photo uploads.',
    status: 'Live',
    implPct: 100,
    testPct: 100,
    mobileTestedPct: 100,
  },
];
