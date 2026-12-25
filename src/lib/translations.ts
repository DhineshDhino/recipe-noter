import { SupportedLanguage } from './conversions';
import { ComponentBlock, IngredientRegistry, Recipe, RecipeLocaleBlock, RecipeLocaleData } from './types';

export interface UiTranslations {
  cookMode: string;
  noterStudio: string;
  library: string;
  whatToCook: string;
  tamilAi: string;
  focusMode: string;
  groceryList: string;
  newRecipe: string;
  servings: string;
  targetYield: string;
  totalTime: string;
  activeTime: string;
  passiveTime: string;
  prepPhase: string;
  restPhase: string;
  cookPhase: string;
  setupPhase: string;
  ingredients: string;
  criticalCore: string;
  optional: string;
  spiceLevel: string;
  sweetLevel: string;
  stoveSideActive: string;
  version: string;
  byAuthor: string;
  noTriesYet: string;
  logTry: string;
  communityDiscussion: string;
  postComment: string;
  ratioWarning: string;
  autoScale: string;
  confirmBreak: string;
  allStepsDone: string;
  resetProgress: string;
  startFocus: string;
  step: string;
  of: string;
}

export const uiTranslations: Record<SupportedLanguage, UiTranslations> = {
  en: {
    cookMode: 'Cook Mode',
    noterStudio: 'Noter Studio',
    library: 'Library',
    whatToCook: 'What to Cook',
    tamilAi: 'Tamil AI',
    focusMode: 'Focus Mode',
    groceryList: 'Grocery List',
    newRecipe: 'New Recipe',
    servings: 'Servings',
    targetYield: 'Target Yield',
    totalTime: 'Total Time',
    activeTime: 'Active Cooking',
    passiveTime: 'Rest / Soak',
    prepPhase: 'Preparation Phase',
    restPhase: 'Rest & Soaking Phase',
    cookPhase: 'Cooking Phase',
    setupPhase: 'Setup & Metadata',
    ingredients: 'Ingredients',
    criticalCore: 'Critical Core',
    optional: 'Optional',
    spiceLevel: 'Spice Tolerance',
    sweetLevel: 'Sweetness Level',
    stoveSideActive: 'Stove-side Active',
    version: 'Version',
    byAuthor: 'By',
    noTriesYet: 'No cooking attempts logged yet',
    logTry: 'Log a Try',
    communityDiscussion: 'Community Discussion & Tips',
    postComment: 'Post Comment',
    ratioWarning: 'Strict Ratio Mismatch',
    autoScale: 'Auto-Scale Group',
    confirmBreak: 'Confirm Break Ratio',
    allStepsDone: 'All Steps Completed',
    resetProgress: 'Reset Progress',
    startFocus: 'Start Cooking (Focus)',
    step: 'Step',
    of: 'of',
  },
  ta: {
    cookMode: 'சமையல் முறை',
    noterStudio: 'ரெசிபி ஸ்டுடியோ',
    library: 'ரெசிபி நூலகம்',
    whatToCook: 'என்ன சமைக்கலாம்',
    tamilAi: 'தமிழ் AI',
    focusMode: 'கவனம் செலுத்தும் முறை',
    groceryList: 'மளிகைப் பட்டியல்',
    newRecipe: 'புதிய ரெசிபி',
    servings: 'அளவுகள்',
    targetYield: 'தேவையான நபர்கள்',
    totalTime: 'மொத்த நேரம்',
    activeTime: 'நேரடி சமையல்',
    passiveTime: 'ஊறவைக்கும் நேரம்',
    prepPhase: 'தயாரிப்பு நிலை',
    restPhase: 'ஊறவைத்தல் / ஓய்வு நிலை',
    cookPhase: 'சமையல் நிலை',
    setupPhase: 'அமைப்பு மற்றும் விவரங்கள்',
    ingredients: 'பொருட்கள்',
    criticalCore: 'முக்கிய பொருள்',
    optional: 'விருப்பத்தேர்வு',
    spiceLevel: 'கார அளவு',
    sweetLevel: 'இனிப்பு அளவு',
    stoveSideActive: 'அடுப்பங்கரை தயார்',
    version: 'பதிப்பு',
    byAuthor: 'ஆக்கியவர்',
    noTriesYet: 'இதுவரை சமையல் முயற்சிகள் பதிவு செய்யப்படவில்லை',
    logTry: 'முயற்சியை பதிவு செய்',
    communityDiscussion: 'சமையல் குறிப்புகள் & கலந்துரையாடல்',
    postComment: 'கருத்தைப் பதிவு செய்',
    ratioWarning: 'அளவு விகித எச்சரிக்கை',
    autoScale: 'விகிதத்தை சமன் செய்',
    confirmBreak: 'இந்த அளவை உறுதி செய்',
    allStepsDone: 'அனைத்து நிலைகளும் முடிந்தது',
    resetProgress: 'மீண்டும் தொடங்கு',
    startFocus: 'சமையலைத் தொடங்கு',
    step: 'நிலை',
    of: '/',
  },
  hi: {
    cookMode: 'कुक मोड',
    noterStudio: 'रेसिपी स्टूडियो',
    library: 'रेसिपी लाइब्रेरी',
    whatToCook: 'क्या बनाएं',
    tamilAi: 'तमिल AI',
    focusMode: 'फोकस मोड',
    groceryList: 'किराना सूची',
    newRecipe: 'नई रेसिपी',
    servings: 'सर्विंग्स',
    targetYield: 'कुल मात्रा',
    totalTime: 'कुल समय',
    activeTime: 'पकाने का समय',
    passiveTime: 'भिगोने का समय',
    prepPhase: 'तैयारी का चरण',
    restPhase: 'भिगोने / विश्राम का चरण',
    cookPhase: 'पकाने का चरण',
    setupPhase: 'सेटअप और विवरण',
    ingredients: 'सामग्री',
    criticalCore: 'मुख्य सामग्री',
    optional: 'वैकल्पिक',
    spiceLevel: 'तीखापन स्तर',
    sweetLevel: 'मीठापन स्तर',
    stoveSideActive: 'रसोई में तैयार',
    version: 'संस्करण',
    byAuthor: 'द्वारा',
    noTriesYet: 'अभी तक कोई प्रयास दर्ज नहीं किया गया',
    logTry: 'प्रयास दर्ज करें',
    communityDiscussion: 'सामुदायिक चर्चा और सुझाव',
    postComment: 'टिप्पणी पोस्ट करें',
    ratioWarning: 'अनुपात असंतुलन चेतावनी',
    autoScale: 'अनुपात स्वतः संतुलित करें',
    confirmBreak: 'इस अनुपात की पुष्टि करें',
    allStepsDone: 'सभी चरण पूर्ण',
    resetProgress: 'रीसेट करें',
    startFocus: 'पकाना शुरू करें',
    step: 'चरण',
    of: 'का',
  },
};

export const getUiString = (key: keyof UiTranslations, language: SupportedLanguage = 'en'): string => {
  return uiTranslations[language]?.[key] || uiTranslations.en[key];
};

const overlayLocalizedBlocks = (
  baseBlocks: ComponentBlock[] = [],
  localizedBlocks?: RecipeLocaleBlock[]
): ComponentBlock[] => {
  if (!localizedBlocks || localizedBlocks.length === 0) return baseBlocks;
  return baseBlocks.map((block, bIdx) => {
    const locBlock = localizedBlocks[bIdx];
    if (!locBlock) return block;
    return {
      ...block,
      name: locBlock.name?.trim() || block.name,
      steps: (block.steps || []).map((step, sIdx) => {
        const locStep = locBlock.steps?.[sIdx];
        if (!locStep) return step;
        return {
          ...step,
          text: locStep.text?.trim() || step.text,
          images: step.images?.map((img, iIdx) => ({
            ...img,
            caption: locStep.imageCaptions?.[iIdx]?.trim() || img.caption,
          })),
        };
      }),
    };
  });
};

/**
 * Story 55: Returns a view copy of `recipe` overlaid with `ta` or `hi` translations
 * from `recipe.locales` (or `cachedLocale` from Story 58), falling back per field/step
 * to the English base recipe whenever a translation entry is absent.
 */
export function getLocalizedRecipe(
  recipe: Recipe,
  language: SupportedLanguage = 'en',
  cachedLocale?: RecipeLocaleData
): Recipe {
  if (language === 'en') return recipe;
  const loc = recipe.locales?.[language] || cachedLocale;
  if (!loc) return recipe;

  const versionHistory =
    recipe.versionHistory && recipe.versionHistory.length > 0
      ? [
          {
            ...recipe.versionHistory[0],
            versionName: loc.versionName?.trim() || recipe.versionHistory[0].versionName,
          },
          ...recipe.versionHistory.slice(1),
        ]
      : recipe.versionHistory;

  return {
    ...recipe,
    name: loc.name?.trim() || recipe.name,
    versionHistory,
    requiredEquipment:
      loc.requiredEquipment && loc.requiredEquipment.length > 0
        ? loc.requiredEquipment
        : recipe.requiredEquipment,
    pairings: loc.pairings && loc.pairings.length > 0 ? loc.pairings : recipe.pairings,
    prepBlocks: overlayLocalizedBlocks(recipe.prepBlocks, loc.prepBlocks),
    passiveBlocks: overlayLocalizedBlocks(recipe.passiveBlocks, loc.passiveBlocks),
    cookBlocks: overlayLocalizedBlocks(recipe.cookBlocks, loc.cookBlocks),
  };
}

const CULINARY_PHRASE_MAP: Record<'ta' | 'hi', Array<[RegExp, string]>> = {
  ta: [
    [/\bwash\b/gi, 'கழுவவும்'],
    [/\bsoak\b/gi, 'ஊற வைக்கவும்'],
    [/\bgrind\b/gi, 'அரைக்கவும்'],
    [/\bboil\b/gi, 'கொதிக்க வைக்கவும்'],
    [/\bsimmer\b/gi, 'மிதமான தீயில் கொதிக்க விடவும்'],
    [/\bfry\b/gi, 'வறுக்கவும்'],
    [/\bsauté\b/gi, 'வதக்கவும்'],
    [/\bmix\b/gi, 'கலக்கவும்'],
    [/\badd\b/gi, 'சேர்க்கவும்'],
    [/\bheat\b/gi, 'சூடாக்கவும்'],
    [/\bcook until golden brown\b/gi, 'பொன்னிறமாக ஆகும் வரை வேக வைக்கவும்'],
    [/\bcook\b/gi, 'சமைக்கவும்'],
    [/\bpour\b/gi, 'ஊற்றவும்'],
    [/\brest\b/gi, 'ஊற / ஓய்வாக விடவும்'],
    [/\bminutes\b/gi, 'நிமிடங்கள்'],
    [/\bmins\b/gi, 'நிமிடங்கள்'],
    [/\bhours\b/gi, 'மணி நேரம்'],
    [/\bsalt\b/gi, 'உப்பு'],
    [/\bwater\b/gi, 'தண்ணீர்'],
  ],
  hi: [
    [/\bwash\b/gi, 'धो लें'],
    [/\bsoak\b/gi, 'भिगो दें'],
    [/\bgrind\b/gi, 'पीस लें'],
    [/\bboil\b/gi, 'उबालें'],
    [/\bsimmer\b/gi, 'धीमी आंच पर पकाएं'],
    [/\bfry\b/gi, 'भूनें'],
    [/\bsauté\b/gi, 'हल्का भूनें'],
    [/\bmix\b/gi, 'मिलाएं'],
    [/\badd\b/gi, 'डालें'],
    [/\bheat\b/gi, 'गर्म करें'],
    [/\bcook until golden brown\b/gi, 'सुनहरा भूरा होने तक पकाएं'],
    [/\bcook\b/gi, 'पकाएं'],
    [/\bpour\b/gi, 'डालें'],
    [/\brest\b/gi, 'ढककर रखें'],
    [/\bminutes\b/gi, 'मिनट'],
    [/\bmins\b/gi, 'मिनट'],
    [/\bhours\b/gi, 'घंटे'],
    [/\bsalt\b/gi, 'नमक'],
    [/\bwater\b/gi, 'पानी'],
  ],
};

const translateTextWithGlossary = (
  text: string,
  targetLang: 'ta' | 'hi',
  masterIngredients: IngredientRegistry[] = []
): string => {
  if (!text) return '';
  let out = text;
  const targetLanguageLabel = targetLang === 'ta' ? 'Tamil' : 'Hindi';

  for (const ing of masterIngredients) {
    const tr = ing.translations?.find(
      (t) => t.language.toLowerCase() === targetLanguageLabel.toLowerCase()
    )?.name;
    if (tr && ing.defaultName) {
      const escaped = ing.defaultName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      out = out.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), tr);
    }
  }

  for (const [pattern, replacement] of CULINARY_PHRASE_MAP[targetLang]) {
    out = out.replace(pattern, replacement);
  }
  return out;
};

export interface AutoTranslateSource {
  name: string;
  versionName?: string;
  requiredEquipment?: string[];
  pairings?: string[];
  masterIngredients?: IngredientRegistry[];
  prepBlocks: Array<{ name: string; steps: Array<{ text: string; images?: Array<{ caption?: string }> }> }>;
  passiveBlocks: Array<{ name: string; steps: Array<{ text: string; images?: Array<{ caption?: string }> }> }>;
  cookBlocks: Array<{ name: string; steps: Array<{ text: string; images?: Array<{ caption?: string }> }> }>;
}

/**
 * Story 56 & 58: Deterministic offline culinary auto-translator used for instant
 * Studio 1-click drafts and API fallback when cloud/Ollama translators are unset.
 */
export function generateAutoTranslatedLocale(
  source: AutoTranslateSource,
  targetLang: 'ta' | 'hi'
): RecipeLocaleData {
  const tr = (text: string) =>
    translateTextWithGlossary(text, targetLang, source.masterIngredients || []);

  const mapBlocks = (blocks: AutoTranslateSource['prepBlocks']): RecipeLocaleBlock[] =>
    (blocks || []).map((b) => ({
      name: `${tr(b.name)}${targetLang === 'ta' ? ' (தமிழ்)' : ' (हिंदी)'}`,
      steps: (b.steps || []).map((s) => ({
        text: tr(s.text),
        ...(s.images?.length
          ? { imageCaptions: s.images.map((img) => tr(img.caption || '')) }
          : {}),
      })),
    }));

  return {
    name: `${tr(source.name || 'Untitled Recipe')}${targetLang === 'ta' ? ' (தமிழ்)' : ' (हिंदी)'}`,
    ...(source.versionName ? { versionName: tr(source.versionName) } : {}),
    ...(source.requiredEquipment?.length
      ? { requiredEquipment: source.requiredEquipment.map(tr) }
      : {}),
    ...(source.pairings?.length ? { pairings: source.pairings.map(tr) } : {}),
    prepBlocks: mapBlocks(source.prepBlocks),
    passiveBlocks: mapBlocks(source.passiveBlocks),
    cookBlocks: mapBlocks(source.cookBlocks),
  };
}
