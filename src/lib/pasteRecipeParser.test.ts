import { parseTextToStudioDraft, slugifyIngredientId, guessIngredientAisle } from './pasteRecipeParser';

describe('pasteRecipeParser (Story 96)', () => {
  it('returns clean defaults for empty or whitespace input', () => {
    const empty = parseTextToStudioDraft('   \n  ');
    expect(empty.recipeName).toBe('Untitled Recipe');
    expect(empty.baseYield).toBe(4);
    expect(empty.masterIngredients).toEqual([]);
    expect(empty.prepSteps).toEqual([]);
    expect(empty.cookSteps).toEqual([]);
  });

  it('parses a structured WhatsApp / blog recipe with emojis, fractions, yields, and durations', () => {
    const raw = `
      🍳 # Title: Crispy Chettinad Adai (Serves 6)

      Ingredients:
      - 2 cups boiled rice
      - 1/2 tsp turmeric powder
      - ½ cup toor dal
      - 4 red chillies
      - 200g onions (optional)
      - Salt to taste

      Method:
      1. Wash and soak rice and dal for 2 hours.
      2. Grind soaked mixture with red chillies into coarse batter for 5 mins.
      3. Heat tawa and pour batter, cook for 4 minutes until golden crisp.
    `;

    const draft = parseTextToStudioDraft(raw);

    expect(draft.recipeName).toBe('Crispy Chettinad Adai');
    expect(draft.baseYield).toBe(6);

    expect(draft.masterIngredients).toHaveLength(6);
    expect(draft.masterIngredients[0]).toMatchObject({
      id: 'ing_boiled_rice',
      name: 'boiled rice',
      quantity: 2,
      unit: 'cups',
      aisle: '🌾 Grains & Lentils',
    });
    expect(draft.masterIngredients[1]).toMatchObject({
      id: 'ing_turmeric_powder',
      name: 'turmeric powder',
      quantity: 0.5,
      unit: 'tsp',
      aisle: '🌶️ Spices & Seasonings',
    });
    expect(draft.masterIngredients[2]).toMatchObject({
      id: 'ing_toor_dal',
      name: 'toor dal',
      quantity: 0.5,
      unit: 'cup',
      aisle: '🌾 Grains & Lentils',
    });
    expect(draft.masterIngredients[3]).toMatchObject({
      id: 'ing_red_chillies',
      name: 'red chillies',
      quantity: 4,
      unit: 'nos',
    });
    expect(draft.masterIngredients[4]).toMatchObject({
      id: 'ing_onions',
      name: 'onions',
      quantity: 200,
      unit: 'g',
      isOptional: true,
      aisle: '🧅 Fresh Produce & Herbs',
    });
    expect(draft.masterIngredients[5]).toMatchObject({
      id: 'ing_salt',
      name: 'Salt',
      quantity: 1,
      unit: 'to taste',
      aisle: '🌶️ Spices & Seasonings',
    });

    expect(draft.prepSteps).toHaveLength(2);
    expect(draft.prepSteps[0]).toEqual({
      text: 'Wash and soak rice and dal for 2 hours.',
      durationMinutes: 120,
    });
    expect(draft.prepSteps[1]).toEqual({
      text: 'Grind soaked mixture with red chillies into coarse batter for 5 mins.',
      durationMinutes: 5,
    });

    expect(draft.cookSteps).toHaveLength(1);
    expect(draft.cookSteps[0]).toEqual({
      text: 'Heat tawa and pour batter, cook for 4 minutes until golden crisp.',
      durationMinutes: 4,
    });
  });

  it('parses plain text without explicit Ingredients/Method headings and supports mixed fractions & Yield:', () => {
    const raw = `
      Masala Filter Coffee
      Yield: 2

      1½ tbsp coffee powder
      1 1/2 cups milk
      1 pinch cardamom powder
      Boil milk for 5 mins. Brew decoction and mix together.
    `;

    const draft = parseTextToStudioDraft(raw);

    expect(draft.recipeName).toBe('Masala Filter Coffee');
    expect(draft.baseYield).toBe(2);
    expect(draft.masterIngredients).toHaveLength(3);
    expect(draft.masterIngredients[0]).toMatchObject({
      quantity: 1.5,
      unit: 'tbsp',
      name: 'coffee powder',
    });
    expect(draft.masterIngredients[1]).toMatchObject({
      quantity: 1.5,
      unit: 'cups',
      name: 'milk',
      aisle: '🥛 Dairy & Oils',
    });
    expect(draft.masterIngredients[2]).toMatchObject({
      quantity: 1,
      unit: 'pinch',
      name: 'cardamom powder',
    });

    expect(draft.cookSteps.length).toBeGreaterThanOrEqual(1);
    expect(draft.cookSteps[0]).toEqual({
      text: 'Boil milk for 5 mins.',
      durationMinutes: 5,
    });
    expect(draft.prepSteps).toHaveLength(1);
    expect(draft.prepSteps[0].text).toBe('Brew decoction and mix together.');
  });

  it('falls back to Untitled Recipe and provides a default cook step when only ingredients are pasted', () => {
    const raw = `
      Ingredients:
      2 tbsp ghee
      1 cup rava
    `;

    const draft = parseTextToStudioDraft(raw);
    expect(draft.recipeName).toBe('Untitled Recipe');
    expect(draft.baseYield).toBe(4);
    expect(draft.masterIngredients).toHaveLength(2);
    expect(draft.cookSteps).toHaveLength(1);
    expect(draft.cookSteps[0].text.length).toBeGreaterThan(0);
  });

  it('detects "4 servings" format and classifies prep verbs like chop, slice, marinate, dice', () => {
    const raw = `
      Paneer Tikka
      4 servings

      Instructions:
      Dice 250g paneer into cubes.
      Mix yogurt and spices, then marinate paneer for 30 mins.
      Grill on high heat for 10 minutes.
    `;

    const draft = parseTextToStudioDraft(raw);
    expect(draft.recipeName).toBe('Paneer Tikka');
    expect(draft.baseYield).toBe(4);
    expect(draft.prepSteps).toHaveLength(2);
    expect(draft.prepSteps[1].durationMinutes).toBe(30);
    expect(draft.cookSteps).toHaveLength(1);
    expect(draft.cookSteps[0].durationMinutes).toBe(10);
  });

  it('slugifies ingredient IDs and guesses aisles accurately', () => {
    expect(slugifyIngredientId('Boiled Rice!')).toBe('ing_boiled_rice');
    expect(guessIngredientAisle('Toor Dal')).toBe('🌾 Grains & Lentils');
    expect(guessIngredientAisle('Turmeric Powder')).toBe('🌶️ Spices & Seasonings');
    expect(guessIngredientAisle('Pure Desi Ghee')).toBe('🥛 Dairy & Oils');
    expect(guessIngredientAisle('Fresh Coriander Leaves')).toBe('🧅 Fresh Produce & Herbs');
    expect(guessIngredientAisle('Tamarind Paste')).toBe('🍯 Pantry Staples');
  });
});
