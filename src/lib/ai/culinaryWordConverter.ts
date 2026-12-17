import { CulinaryConversionMatch, CulinaryConversionResult } from '../types';

interface GlossaryRule {
  pattern: RegExp;
  canonical: string;
  ingredientId?: string;
  category: 'ingredient' | 'measure' | 'cooking_verb';
  metricNote?: string;
}

const BOUNDARY_START = '(?<![\\p{L}\\p{M}\\p{N}_])';
const BOUNDARY_END = '(?![\\p{L}\\p{M}\\p{N}_])';
const uRegex = (body: string) => new RegExp(`${BOUNDARY_START}(?:${body})${BOUNDARY_END}`, 'giu');

const TRADITIONAL_MEASURE_RULES: {
  pattern: RegExp;
  unitLabel: string;
  mlPerUnit?: number;
  fixedLabel?: string;
}[] = [
  {
    pattern: new RegExp(
      `${BOUNDARY_START}(\\d+(?:\\.\\d+)?)\\s*(?:aazhakku|azhakku|aalakku|ஆழாக்கு)${BOUNDARY_END}`,
      'giu'
    ),
    unitLabel: 'aazhakku',
    mlPerUnit: 168,
  },
  {
    pattern: new RegExp(
      `${BOUNDARY_START}(\\d+(?:\\.\\d+)?)\\s*(?:ulakku|uzhakku|உழக்கு)${BOUNDARY_END}`,
      'giu'
    ),
    unitLabel: 'ulakku',
    mlPerUnit: 336,
  },
  {
    pattern: new RegExp(
      `${BOUNDARY_START}(\\d+(?:\\.\\d+)?)\\s*(?:tumbler|tamlar|டம்ளர்)${BOUNDARY_END}`,
      'giu'
    ),
    unitLabel: 'tumbler',
    mlPerUnit: 200,
  },
  {
    pattern: new RegExp(
      `${BOUNDARY_START}(\\d+(?:\\.\\d+)?)\\s*(?:sittigai|chittigai|சிட்டிகை)${BOUNDARY_END}`,
      'giu'
    ),
    unitLabel: 'sittigai',
    fixedLabel: 'pinch',
  },
  {
    pattern: new RegExp(
      `${BOUNDARY_START}(?:(\\d+(?:\\.\\d+)?)\\s*)?(?:kai\\s*alavu|kaialavu|oru\\s*kai|கை\\s*அளவு|ஒரு\\s*கை)${BOUNDARY_END}`,
      'giu'
    ),
    unitLabel: 'kai alavu',
    fixedLabel: 'handful',
  },
];

const DIALECT_GLOSSARY: GlossaryRule[] = [
  // Rice & Grains
  {
    pattern: uRegex('pacha\\s*arisi|pacharisi|pachai\\s*arisi|பச்சரிசி'),
    canonical: 'Raw Rice',
    ingredientId: 'ing_raw_rice',
    category: 'ingredient',
  },
  {
    pattern: uRegex('puzhungal\\s*arisi|pulungal\\s*arisi|புழுங்கல்\\s*அரிசி'),
    canonical: 'Boiled Rice',
    ingredientId: 'ing_boiled_rice',
    category: 'ingredient',
  },
  {
    pattern: uRegex('rava|sooji|ரவை'),
    canonical: 'Rava (Semolina)',
    ingredientId: 'ing_rava',
    category: 'ingredient',
  },

  // Lentils / Dals
  {
    pattern: uRegex(
      'thoora\\s*parupu|thooram\\s*paruppu|tuvaram\\s*paruppu|thuvaram\\s*paruppu|toor\\s*paruppu|தோரம்\\s*பருப்பு|துவரம்\\s*பருப்பு'
    ),
    canonical: 'Toor Dal',
    ingredientId: 'ing_toor_dal',
    category: 'ingredient',
  },
  {
    pattern: uRegex('ulutham\\s*parupu|ulundhu|ulutham\\s*paruppu|உளுத்தம்\\s*பருப்பு'),
    canonical: 'Urad Dal',
    ingredientId: 'ing_urad_dal',
    category: 'ingredient',
  },
  {
    pattern: uRegex('paasi\\s*parupu|pasi\\s*paruppu|பாசிப்\\s*பருப்பு'),
    canonical: 'Moong Dal',
    ingredientId: 'ing_moong_dal',
    category: 'ingredient',
  },
  {
    pattern: uRegex('kadalai\\s*parupu|kadalai\\s*paruppu|கடலைப்\\s*பருப்பு'),
    canonical: 'Chana Dal',
    ingredientId: 'ing_chana_dal',
    category: 'ingredient',
  },

  // Aromatics, Spices & Herbs
  {
    pattern: uRegex('karuveppilai|kariveppilai|karuvepilai|கருவேப்பிலை|கறிவேப்பிலை'),
    canonical: 'Curry Leaves',
    ingredientId: 'ing_curry_leaves',
    category: 'ingredient',
  },
  {
    pattern: uRegex('perungayam|perungaayam|பெருங்காயம்'),
    canonical: 'Asafoetida',
    ingredientId: 'ing_asafoetida',
    category: 'ingredient',
  },
  {
    pattern: uRegex('kanja\\s*milagai|varamilagai|vara\\s*milagai|காஞ்ச\\s*மிளகாய்|வரமிளகாய்'),
    canonical: 'Dry Red Chilli',
    ingredientId: 'ing_dry_red_chilli',
    category: 'ingredient',
  },
  {
    pattern: uRegex('pacha\\s*milagai|pachai\\s*milagai|பச்சை\\s*மிளகாய்'),
    canonical: 'Green Chilli',
    ingredientId: 'ing_green_chilli',
    category: 'ingredient',
  },
  {
    pattern: uRegex('inji|இஞ்சி'),
    canonical: 'Ginger',
    ingredientId: 'ing_ginger',
    category: 'ingredient',
  },
  {
    pattern: uRegex('kothamalli|kothumalli|கொத்தமல்லி'),
    canonical: 'Coriander Leaves',
    ingredientId: 'ing_coriander',
    category: 'ingredient',
  },
  {
    pattern: uRegex('vengayam|chinna\\s*vengayam|வெங்காயம்'),
    canonical: 'Onion',
    ingredientId: 'ing_onion',
    category: 'ingredient',
  },
  {
    pattern: uRegex('uppu|உப்பு'),
    canonical: 'Salt',
    ingredientId: 'ing_salt',
    category: 'ingredient',
  },
  {
    pattern: uRegex('puli|புளி'),
    canonical: 'Tamarind',
    ingredientId: 'ing_tamarind',
    category: 'ingredient',
  },
  {
    pattern: uRegex('kadugu|கடுகு'),
    canonical: 'Mustard Seeds',
    ingredientId: 'ing_mustard_seeds',
    category: 'ingredient',
  },
  {
    pattern: uRegex('jeeragam|seeragam|சீரகம்'),
    canonical: 'Cumin Seeds',
    ingredientId: 'ing_cumin_seeds',
    category: 'ingredient',
  },
  {
    pattern: uRegex('manjal\\s*thool|manjal|மஞ்சள்\\s*தூள்|மஞ்சள்'),
    canonical: 'Turmeric Powder',
    ingredientId: 'ing_turmeric',
    category: 'ingredient',
  },
  {
    pattern: uRegex('nei|ney|நெய்'),
    canonical: 'Ghee',
    ingredientId: 'ing_ghee',
    category: 'ingredient',
  },
  {
    pattern: uRegex('ennai|nallennai|எண்ணெய்|நல்லெண்ணெய்'),
    canonical: 'Cooking Oil',
    ingredientId: 'ing_cooking_oil',
    category: 'ingredient',
  },
  {
    pattern: uRegex('vellam|வெல்லம்'),
    canonical: 'Jaggery',
    ingredientId: 'ing_jaggery',
    category: 'ingredient',
  },

  // Cooking Verbs
  {
    pattern: uRegex('oora\\s*vachu|oora\\s*vaikavum|oora\\s*vainga|ஊற\\s*வச்சு|ஊற\\s*வைக்கவும்'),
    canonical: 'soak',
    category: 'cooking_verb',
  },
  {
    pattern: uRegex('araichu|araithu|araikanum|அரைச்சு|அரைத்து'),
    canonical: 'grind',
    category: 'cooking_verb',
  },
  {
    pattern: uRegex('thalichu|thalippu|தாளிச்சு|தாளிப்பு'),
    canonical: 'temper',
    category: 'cooking_verb',
  },
  {
    pattern: uRegex('kodhika\\s*vaika|kodhika\\s*vidunga|கொதிக்க\\s*வைக்க'),
    canonical: 'simmer',
    category: 'cooking_verb',
  },
];

/**
 * Deterministically normalizes noisy Tamil/Tanglish STT transcripts into canonical
 * What 2 Cook ingredient names, canonical IDs, and metric kitchen measures.
 */
export function convertCulinaryTranscript(rawText: string): CulinaryConversionResult {
  const rawTranscript = (rawText || '').trim();
  if (!rawTranscript) {
    return {
      rawTranscript: '',
      convertedTranscript: '',
      matches: [],
      changedCount: 0,
    };
  }

  let converted = rawTranscript;
  const matches: CulinaryConversionMatch[] = [];

  for (const measure of TRADITIONAL_MEASURE_RULES) {
    converted = converted.replace(measure.pattern, (fullMatch, numStr?: string) => {
      const qty = numStr ? Number(numStr) : 1;
      let replacement = fullMatch;
      let metricNote = '';

      if (measure.mlPerUnit) {
        const totalMl = Math.round(qty * measure.mlPerUnit);
        replacement = `${totalMl} ml`;
        metricNote = `${qty} ${measure.unitLabel} = ${totalMl} ml`;
      } else if (measure.fixedLabel) {
        if (measure.fixedLabel === 'handful') {
          replacement = `${qty} ${qty === 1 ? 'handful' : 'handfuls'}`;
        } else {
          replacement = numStr ? `${qty} ${measure.fixedLabel}` : measure.fixedLabel;
        }
        metricNote = `${fullMatch.trim()} = ${replacement}`;
      }

      matches.push({
        raw: fullMatch.trim(),
        canonical: replacement,
        category: 'measure',
        metricNote,
      });
      return replacement;
    });
  }

  for (const rule of DIALECT_GLOSSARY) {
    converted = converted.replace(rule.pattern, (fullMatch) => {
      matches.push({
        raw: fullMatch.trim(),
        canonical: rule.canonical,
        ingredientId: rule.ingredientId,
        category: rule.category,
      });
      return rule.canonical;
    });
  }

  return {
    rawTranscript,
    convertedTranscript: converted,
    matches,
    changedCount: matches.length,
  };
}
