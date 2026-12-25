import { Recipe } from './types';
import { formatIngredientName } from './utils';

export interface GlobalSubstitutionRule {
  substituteId: string;
  ratioNote: string;
}

export interface PantrySubstitutionSuggestion {
  missingIngredientId: string;
  substituteIngredientId: string;
  substituteName: string;
  ratioNote: string;
}

/**
 * Story 76: Global culinary substitution graph.
 * Carefully omits mapping pantry staples (`rava`, `onions`, `green_chilli`,
 * `mustard_seeds`, `ghee`, `salt`) to `ing_ginger` or `ing_curry_leaves` so
 * distinct aromatic herbs remain accurately flagged as missing.
 */
export const GLOBAL_SUBSTITUTIONS: Record<string, GlobalSubstitutionRule[]> = {
  ing_ghee: [{ substituteId: 'ing_butter', ratioNote: '1:1 butter (slightly richer melt)' }],
  ing_butter: [{ substituteId: 'ing_ghee', ratioNote: '1:1 ghee (nutty aroma)' }],
  ing_boiled_rice: [
    { substituteId: 'ing_raw_rice', ratioNote: '1:1 raw rice + 10% extra water' },
  ],
  ing_raw_rice: [{ substituteId: 'ing_boiled_rice', ratioNote: '1:1 parboiled/idli rice' }],
  ing_toor_dal: [
    { substituteId: 'ing_moong_dal', ratioNote: '1:1 yellow moong dal (lighter texture)' },
  ],
  ing_moong_dal: [{ substituteId: 'ing_toor_dal', ratioNote: '1:1 toor dal' }],
  ing_sugar: [{ substituteId: 'ing_jaggery', ratioNote: '1:1 jaggery / cane sugar' }],
  ing_jaggery: [{ substituteId: 'ing_sugar', ratioNote: '1:1 raw or white sugar' }],
  ing_dry_red_chilli: [
    { substituteId: 'ing_red_chilli_powder', ratioNote: '½ tsp powder per 1 whole chilli' },
  ],
  ing_red_chilli_powder: [
    { substituteId: 'ing_dry_red_chilli', ratioNote: '2 whole chillies per 1 tsp powder' },
  ],
  ing_onion: [{ substituteId: 'ing_onions', ratioNote: '1:1 equivalent onion' }],
  ing_onions: [{ substituteId: 'ing_onion', ratioNote: '1:1 equivalent onion' }],
  ing_tomato: [{ substituteId: 'ing_tomatoes', ratioNote: '1:1 equivalent tomato' }],
  ing_tomatoes: [{ substituteId: 'ing_tomato', ratioNote: '1:1 equivalent tomato' }],
  ing_cream: [{ substituteId: 'ing_milk', ratioNote: '1:1 milk + 1 tsp butter per 100 ml' }],
  ing_paneer: [{ substituteId: 'ing_tofu', ratioNote: '1:1 firm tofu cubes' }],
};

export function findPantrySubstitutionsForMissing(
  missingIngredientIds: string[],
  pantryIngredientIds: string[],
  recipe?: Pick<Recipe, 'masterIngredients'>,
  criticalIngredientIds?: Set<string>
): PantrySubstitutionSuggestion[] {
  const pantrySet = new Set(pantryIngredientIds);
  const suggestions: PantrySubstitutionSuggestion[] = [];

  for (const missingId of missingIngredientIds) {
    if (criticalIngredientIds?.has(missingId)) continue;
    const candidates = GLOBAL_SUBSTITUTIONS[missingId] || [];
    const matched = candidates.find((c) => pantrySet.has(c.substituteId));
    if (matched) {
      suggestions.push({
        missingIngredientId: missingId,
        substituteIngredientId: matched.substituteId,
        substituteName: formatIngredientName(matched.substituteId, recipe?.masterIngredients),
        ratioNote: matched.ratioNote,
      });
    }
  }

  return suggestions;
}
