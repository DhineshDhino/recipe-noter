export interface ParsedIngredientItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  aisle: string;
  isOptional?: boolean;
}

export interface ParsedStepItem {
  text: string;
  durationMinutes?: number;
}

export interface ParsedDraftRecipe {
  recipeName: string;
  baseYield: number;
  masterIngredients: ParsedIngredientItem[];
  prepSteps: ParsedStepItem[];
  cookSteps: ParsedStepItem[];
}

const VULGAR_FRACTIONS: Record<string, number> = {
  '½': 0.5,
  '⅓': 0.33,
  '⅔': 0.67,
  '¼': 0.25,
  '¾': 0.75,
  '⅕': 0.2,
  '⅖': 0.4,
  '⅗': 0.6,
  '⅘': 0.8,
  '⅙': 0.17,
  '⅚': 0.83,
  '⅛': 0.125,
  '⅜': 0.375,
  '⅝': 0.625,
  '⅞': 0.875,
};

const UNIT_ALIASES: Record<string, string> = {
  cup: 'cup',
  cups: 'cups',
  c: 'cup',
  tbsp: 'tbsp',
  tbsps: 'tbsp',
  tablespoon: 'tbsp',
  tablespoons: 'tbsp',
  tsp: 'tsp',
  tsps: 'tsp',
  teaspoon: 'tsp',
  teaspoons: 'tsp',
  g: 'g',
  gm: 'g',
  gms: 'g',
  gram: 'g',
  grams: 'g',
  kg: 'kg',
  kgs: 'kg',
  kilogram: 'kg',
  kilograms: 'kg',
  ml: 'ml',
  milliliter: 'ml',
  milliliters: 'ml',
  millilitre: 'ml',
  millilitres: 'ml',
  l: 'l',
  liter: 'l',
  liters: 'l',
  litre: 'l',
  litres: 'l',
  oz: 'oz',
  ounce: 'oz',
  ounces: 'oz',
  lb: 'lb',
  lbs: 'lb',
  pound: 'lb',
  pounds: 'lb',
  nos: 'nos',
  no: 'nos',
  count: 'nos',
  piece: 'piece',
  pieces: 'piece',
  pcs: 'piece',
  pc: 'piece',
  pinch: 'pinch',
  pinches: 'pinch',
  clove: 'clove',
  cloves: 'cloves',
  sprig: 'sprig',
  sprigs: 'sprigs',
  handful: 'handful',
  bunch: 'bunch',
  inch: 'inch',
  inches: 'inch',
};

const PREP_KEYWORDS = [
  'wash',
  'rinse',
  'soak',
  'chop',
  'slice',
  'grind',
  'mix',
  'marinate',
  'dice',
  'mince',
  'grate',
  'peel',
  'knead',
  'blend',
  'puree',
  'drain',
  'strain',
  'crush',
  'whisk',
];

const COOK_KEYWORDS = [
  'cook',
  'boil',
  'simmer',
  'fry',
  'saute',
  'sauté',
  'roast',
  'toast',
  'bake',
  'grill',
  'steam',
  'heat',
  'temper',
  'splutter',
  'melt',
  'pressure cook',
  'tawa',
  'pan',
  'serve',
];

const INGREDIENTS_HEADER_REGEX = /^(?:#+\s*)?(?:[\p{Emoji_Presentation}\p{Extended_Pictographic}]\s*)*(?:ingredients?|what you need|you need|items required)\s*:?\s*$/iu;
const METHOD_HEADER_REGEX = /^(?:#+\s*)?(?:[\p{Emoji_Presentation}\p{Extended_Pictographic}]\s*)*(?:method|instructions?|steps?|directions?|preparation|how to make|procedure)\s*:?\s*$/iu;
const YIELD_REGEX = /\b(?:serves?|servings?|yields?|makes?)\s*:?\s*(\d+)(?:\s*[-–to]+\s*\d+)?\b|\b(\d+)\s*(?:servings?|people|portions?|pax)\b/i;

function stripLeadingDecorations(line: string): string {
  let prev = '';
  let current = line.trim();
  while (current !== prev) {
    prev = current;
    current = current
      .replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\u200D\s]+/gu, '')
      .replace(/^#+\s*/, '')
      .replace(/^(?:title|recipe|dish|name)\s*:\s*/i, '')
      .trim();
  }
  return current;
}

export function slugifyIngredientId(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s_]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
  return `ing_${slug || 'ingredient'}`;
}

export function guessIngredientAisle(name: string): string {
  const lower = name.toLowerCase();
  if (
    lower.includes('rice') ||
    lower.includes('dal') ||
    lower.includes('lentil') ||
    lower.includes('flour') ||
    lower.includes('atta') ||
    lower.includes('maida') ||
    lower.includes('besan') ||
    lower.includes('rava') ||
    lower.includes('semolina') ||
    lower.includes('poha') ||
    lower.includes('aval') ||
    lower.includes('oats') ||
    lower.includes('wheat') ||
    lower.includes('millet') ||
    lower.includes('grain')
  ) {
    return '🌾 Grains & Lentils';
  }
  if (
    lower.includes('chilli') ||
    lower.includes('chili') ||
    lower.includes('pepper') ||
    lower.includes('turmeric') ||
    lower.includes('mustard') ||
    lower.includes('cumin') ||
    lower.includes('jeera') ||
    lower.includes('masala') ||
    lower.includes('salt') ||
    lower.includes('spice') ||
    lower.includes('asafoetida') ||
    lower.includes('hing') ||
    lower.includes('cardamom') ||
    lower.includes('cinnamon') ||
    lower.includes('fenugreek') ||
    lower.includes('methi') ||
    lower.includes('chicory') ||
    lower.includes('powder')
  ) {
    return '🌶️ Spices & Seasonings';
  }
  if (
    lower.includes('ghee') ||
    lower.includes('oil') ||
    lower.includes('milk') ||
    lower.includes('paneer') ||
    lower.includes('butter') ||
    lower.includes('cream') ||
    lower.includes('curd') ||
    lower.includes('yogurt') ||
    lower.includes('yoghurt') ||
    lower.includes('cheese')
  ) {
    return '🥛 Dairy & Oils';
  }
  if (
    lower.includes('onion') ||
    lower.includes('tomato') ||
    lower.includes('garlic') ||
    lower.includes('ginger') ||
    lower.includes('leaves') ||
    lower.includes('coriander') ||
    lower.includes('cilantro') ||
    lower.includes('mint') ||
    lower.includes('coconut') ||
    lower.includes('potato') ||
    lower.includes('carrot') ||
    lower.includes('peas') ||
    lower.includes('lemon') ||
    lower.includes('lime') ||
    lower.includes('spinach')
  ) {
    return '🧅 Fresh Produce & Herbs';
  }
  return '🍯 Pantry Staples';
}

function parseFractionOrNumber(token: string): number | null {
  const trimmed = token.trim();
  if (!trimmed) return null;

  // Single vulgar fraction e.g. "½"
  if (VULGAR_FRACTIONS[trimmed] !== undefined) {
    return VULGAR_FRACTIONS[trimmed];
  }

  // Whole number + vulgar fraction e.g. "1½" or "1 ½"
  const mixedVulgar = trimmed.match(/^(\d+)\s*([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])$/);
  if (mixedVulgar) {
    const whole = parseInt(mixedVulgar[1], 10);
    const frac = VULGAR_FRACTIONS[mixedVulgar[2]] || 0;
    return Math.round((whole + frac) * 100) / 100;
  }

  // Whole number + ASCII fraction e.g. "1 1/2"
  const mixedAscii = trimmed.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixedAscii) {
    const whole = parseInt(mixedAscii[1], 10);
    const num = parseInt(mixedAscii[2], 10);
    const den = parseInt(mixedAscii[3], 10);
    if (den > 0) return Math.round((whole + num / den) * 100) / 100;
  }

  // Simple ASCII fraction e.g. "1/2"
  const simpleAscii = trimmed.match(/^(\d+)\/(\d+)$/);
  if (simpleAscii) {
    const num = parseInt(simpleAscii[1], 10);
    const den = parseInt(simpleAscii[2], 10);
    if (den > 0) return Math.round((num / den) * 100) / 100;
  }

  // Range e.g. "2-3" -> first value
  const rangeMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*[-–]\s*\d+(?:\.\d+)?$/);
  if (rangeMatch) {
    return parseFloat(rangeMatch[1]);
  }

  // Standard integer/decimal
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    return parseFloat(trimmed);
  }

  return null;
}

function cleanBulletPrefix(line: string): string {
  return line
    .replace(/^(?:[-*•▪︎◦➤]+|\d+[.)]|step\s+\d+\s*:?)\s*/i, '')
    .trim();
}

function parseIngredientLine(rawLine: string): ParsedIngredientItem | null {
  const cleaned = cleanBulletPrefix(rawLine);
  if (!cleaned) return null;

  const isOptional = /\(?\boptional\b\)?/i.test(cleaned);
  let working = cleaned.replace(/\(?\boptional\b\)?/gi, '').replace(/\s{2,}/g, ' ').trim();

  // Check "Salt to taste" / "Sugar as needed"
  const toTasteMatch = working.match(/^(.+?)\s+(?:to taste|as needed|as required)$/i);
  if (toTasteMatch) {
    const name = toTasteMatch[1].replace(/[,\-–]+$/, '').trim();
    if (!name) return null;
    return {
      id: slugifyIngredientId(name),
      name,
      quantity: 1,
      unit: 'to taste',
      aisle: guessIngredientAisle(name),
      isOptional,
    };
  }

  // Check "Pinch of turmeric" / "A pinch of asafoetida"
  const pinchOfMatch = working.match(/^(?:a\s+)?pinch(?:es)?\s+(?:of\s+)?(.+)$/i);
  if (pinchOfMatch) {
    const name = pinchOfMatch[1].trim();
    return {
      id: slugifyIngredientId(name),
      name,
      quantity: 1,
      unit: 'pinch',
      aisle: guessIngredientAisle(name),
      isOptional,
    };
  }

  // Match leading quantity (mixed ASCII, mixed vulgar, ASCII fraction, vulgar fraction, range, decimal)
  const qtyRegex = /^((?:\d+\s+\d+\/\d+)|(?:\d+\s*[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])|(?:\d+\/\d+)|(?:[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])|(?:\d+(?:\.\d+)?\s*[-–]\s*\d+(?:\.\d+)?)|(?:\d+(?:\.\d+)?))\s*(.*)$/;
  const qtyMatch = working.match(qtyRegex);

  if (qtyMatch) {
    const qty = parseFractionOrNumber(qtyMatch[1]);
    let rest = qtyMatch[2].trim();

    if (qty !== null && rest.length > 0) {
      // Check if first word of rest is a known unit
      const unitTokenMatch = rest.match(/^([a-zA-Z]+)\.?\s+(?:of\s+)?(.+)$/);
      if (unitTokenMatch) {
        const candidateUnit = unitTokenMatch[1].toLowerCase();
        const mappedUnit = UNIT_ALIASES[candidateUnit];
        if (mappedUnit) {
          const name = unitTokenMatch[2].trim();
          return {
            id: slugifyIngredientId(name),
            name,
            quantity: qty,
            unit: mappedUnit,
            aisle: guessIngredientAisle(name),
            isOptional,
          };
        }
      }

      // Check attached unit without space like "200g paneer" -> qtyMatch already split 200 and "g paneer"
      // Also check trailing "to taste" after quantity? Unlikely, already handled.
      // No known unit word => e.g. "4 red chillies" -> unit: 'nos'
      return {
        id: slugifyIngredientId(rest),
        name: rest,
        quantity: qty,
        unit: 'nos',
        aisle: guessIngredientAisle(rest),
        isOptional,
      };
    }
  }

  // Fallback for an explicit ingredient line without leading quantity (e.g. "Curry leaves")
  return {
    id: slugifyIngredientId(working),
    name: working,
    quantity: 1,
    unit: 'nos',
    aisle: guessIngredientAisle(working),
    isOptional,
  };
}

function extractDurationMinutes(text: string): number | undefined {
  const minMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?)\s*)?(?:mins?|minutes?)\b/i);
  if (minMatch) {
    const val = parseFloat(minMatch[2] || minMatch[1]);
    if (!isNaN(val) && val > 0) return Math.round(val);
  }
  const hrMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?)\s*)?(?:hrs?|hours?)\b/i);
  if (hrMatch) {
    const val = parseFloat(hrMatch[2] || hrMatch[1]);
    if (!isNaN(val) && val > 0) return Math.round(val * 60);
  }
  return undefined;
}

function isPrepStepText(text: string): boolean {
  const lower = text.toLowerCase();
  const hasPrepKeyword = PREP_KEYWORDS.some(kw => new RegExp(`\\b${kw}\\b`, 'i').test(lower));
  if (!hasPrepKeyword) return false;
  const hasCookKeyword = COOK_KEYWORDS.some(kw => new RegExp(`\\b${kw}\\b`, 'i').test(lower));
  // If step has cooking/heat verbs (e.g., "Chop onions and sauté for 5 mins"), treat as cook step
  // unless it's purely prep like "Soak rice for 30 mins" or "Wash and chop vegetables".
  return !hasCookKeyword;
}

function looksLikeIngredientLine(line: string): boolean {
  const cleaned = cleanBulletPrefix(line);
  if (!cleaned) return false;
  if (/\b(?:to taste|as needed|as required)\b/i.test(cleaned)) return true;

  const startsWithQty = /^(?:\d+(?:\.\d+)?|\d+\/\d+|[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]|a\s+pinch|pinch)/i.test(cleaned);
  if (!startsWithQty) return false;

  const lower = cleaned.toLowerCase();
  const wordCount = cleaned.split(/\s+/).length;
  const hasStepVerb = [...PREP_KEYWORDS, ...COOK_KEYWORDS].some(kw =>
    new RegExp(`\\b${kw}\\b`, 'i').test(lower)
  );
  // Note: "boiled rice" or "ground pepper" could trigger past participles, so check exact base verbs & length
  const startsWithActionVerb = [...PREP_KEYWORDS, ...COOK_KEYWORDS].some(kw =>
    new RegExp(`^${kw}\\b`, 'i').test(lower)
  );
  if (startsWithActionVerb) return false;
  if (hasStepVerb && wordCount > 7) return false;
  return wordCount <= 10;
}

export function parseTextToStudioDraft(rawText: string): ParsedDraftRecipe {
  if (!rawText || !rawText.trim()) {
    return {
      recipeName: 'Untitled Recipe',
      baseYield: 4,
      masterIngredients: [],
      prepSteps: [],
      cookSteps: [],
    };
  }

  const lines = rawText
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 0);

  // 1. Detect baseYield across the text
  let baseYield = 4;
  for (const line of lines) {
    const match = line.match(YIELD_REGEX);
    if (match) {
      const parsed = parseInt(match[1] || match[2], 10);
      if (!isNaN(parsed) && parsed > 0 && parsed <= 100) {
        baseYield = parsed;
        break;
      }
    }
  }

  // 2. Extract recipeName from first concise non-empty title line
  let recipeName = 'Untitled Recipe';
  let startIndex = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (INGREDIENTS_HEADER_REGEX.test(line) || METHOD_HEADER_REGEX.test(line)) {
      startIndex = i;
      break;
    }
    if (YIELD_REGEX.test(line) && line.replace(YIELD_REGEX, '').replace(/[()\-:,\s]/g, '').length === 0) {
      continue;
    }
    if (looksLikeIngredientLine(line)) {
      startIndex = i;
      break;
    }

    const candidateTitle = stripLeadingDecorations(line)
      .replace(new RegExp(`\\(?(?:${YIELD_REGEX.source})\\)?`, 'i'), '')
      .replace(/[\s\-–|:]+$/, '')
      .trim();

    if (candidateTitle && candidateTitle.length <= 100) {
      recipeName = candidateTitle;
      startIndex = i + 1;
      break;
    }
  }

  // 3. Classify remaining lines into ingredients vs method steps
  type SectionMode = 'auto' | 'ingredients' | 'method';
  let section: SectionMode = 'auto';

  const masterIngredients: ParsedIngredientItem[] = [];
  const rawStepLines: string[] = [];
  const seenIngIds = new Set<string>();

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i];

    if (INGREDIENTS_HEADER_REGEX.test(line)) {
      section = 'ingredients';
      continue;
    }
    if (METHOD_HEADER_REGEX.test(line)) {
      section = 'method';
      continue;
    }
    if (/^(?:#+\s*)?(?:serves?|servings?|yields?|makes?)\s*:?\s*\d+/i.test(line)) {
      continue;
    }

    if (section === 'ingredients') {
      const parsed = parseIngredientLine(line);
      if (parsed && !seenIngIds.has(parsed.id)) {
        seenIngIds.add(parsed.id);
        masterIngredients.push(parsed);
      } else if (parsed) {
        masterIngredients.push(parsed);
      }
      continue;
    }

    if (section === 'method') {
      rawStepLines.push(line);
      continue;
    }

    // section === 'auto'
    if (looksLikeIngredientLine(line)) {
      const parsed = parseIngredientLine(line);
      if (parsed) {
        masterIngredients.push(parsed);
      }
    } else {
      rawStepLines.push(line);
    }
  }

  // 4. Split method lines into atomic sentences/steps and classify into prep vs cook
  const prepSteps: ParsedStepItem[] = [];
  const cookSteps: ParsedStepItem[] = [];

  for (const rawLine of rawStepLines) {
    const cleanedLine = cleanBulletPrefix(rawLine);
    if (!cleanedLine) continue;

    // Split multi-sentence paragraphs while preserving decimals (e.g. 1.5)
    const sentences = cleanedLine
      .split(/(?<=[.!?])\s+(?=[A-Z0-9\p{L}])/u)
      .map(s => s.trim())
      .filter(Boolean);

    for (const sentence of sentences) {
      const durationMinutes = extractDurationMinutes(sentence);
      const stepItem: ParsedStepItem = durationMinutes !== undefined
        ? { text: sentence, durationMinutes }
        : { text: sentence };

      if (isPrepStepText(sentence)) {
        prepSteps.push(stepItem);
      } else {
        cookSteps.push(stepItem);
      }
    }
  }

  // Ensure at least a default first cook step if non-empty input yielded no steps at all
  if (cookSteps.length === 0 && prepSteps.length === 0) {
    cookSteps.push({ text: 'Combine and cook ingredients to taste.' });
  }

  return {
    recipeName,
    baseYield,
    masterIngredients,
    prepSteps,
    cookSteps,
  };
}
