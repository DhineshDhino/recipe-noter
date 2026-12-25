import { findPantrySubstitutionsForMissing } from './substitutions';

describe('Story 76: Smart Pantry Substitution Engine', () => {
  it('matches missing ingredients against pantry-available culinary substitutes', () => {
    const matches = findPantrySubstitutionsForMissing(
      ['ing_butter', 'ing_boiled_rice', 'ing_sugar'],
      ['ing_ghee', 'ing_raw_rice', 'ing_jaggery']
    );

    expect(matches).toHaveLength(3);
    expect(matches.map((m) => m.substituteIngredientId)).toEqual([
      'ing_ghee',
      'ing_raw_rice',
      'ing_jaggery',
    ]);
  });

  it('does not invent swaps for distinct aromatic herbs like ginger or curry leaves', () => {
    const matches = findPantrySubstitutionsForMissing(
      ['ing_ginger', 'ing_curry_leaves'],
      ['ing_rava', 'ing_onions', 'ing_green_chilli', 'ing_mustard_seeds', 'ing_ghee', 'ing_salt']
    );

    expect(matches).toEqual([]);
  });

  it('skips substitution suggestions for ingredients marked critical', () => {
    const matches = findPantrySubstitutionsForMissing(
      ['ing_boiled_rice', 'ing_butter'],
      ['ing_raw_rice', 'ing_ghee'],
      undefined,
      new Set(['ing_boiled_rice'])
    );

    expect(matches).toHaveLength(1);
    expect(matches[0].missingIngredientId).toBe('ing_butter');
  });
});
