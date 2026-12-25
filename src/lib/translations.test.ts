import { generateAutoTranslatedLocale, getLocalizedRecipe, getUiString } from './translations';
import { mockAdaiRecipe } from './mockRecipe';

describe('Story 51, 55, 56: translations engine', () => {
  it('returns UI strings for English, Tamil, and Hindi', () => {
    expect(getUiString('prepPhase', 'en')).toBe('Preparation Phase');
    expect(getUiString('prepPhase', 'ta')).toBe('தயாரிப்பு நிலை');
    expect(getUiString('prepPhase', 'hi')).toBe('तैयारी का चरण');
  });

  it('overlays Tamil and Hindi locales on recipes with English fallback', () => {
    const partial = {
      ...mockAdaiRecipe,
      locales: {
        ta: {
          name: 'அடை',
          prepBlocks: [{ name: 'ஊறவைத்தல்', steps: [{ text: 'அனைத்தையும் நன்றாக கழுவவும்.' }] }],
        },
      },
    };

    const taRecipe = getLocalizedRecipe(partial, 'ta');
    expect(taRecipe.name).toBe('அடை');
    expect(taRecipe.prepBlocks[0].name).toBe('ஊறவைத்தல்');
    expect(taRecipe.prepBlocks[0].steps[0].text).toBe('அனைத்தையும் நன்றாக கழுவவும்.');
    // Missing second step falls back to English
    expect(taRecipe.prepBlocks[0].steps[1].text).toBe(partial.prepBlocks[0].steps[1].text);
    expect(getLocalizedRecipe(partial, 'en').name).toBe('Adai');
  });

  it('generates deterministic offline Tamil & Hindi drafts using ingredient glossaries', () => {
    const ta = generateAutoTranslatedLocale(
      {
        name: 'Adai',
        masterIngredients: mockAdaiRecipe.masterIngredients,
        prepBlocks: mockAdaiRecipe.prepBlocks,
        passiveBlocks: [],
        cookBlocks: mockAdaiRecipe.cookBlocks,
      },
      'ta'
    );
    expect(ta.name).toContain('தமிழ்');
    expect(ta.prepBlocks?.[0]?.steps[0].text).toContain('கழுவவும்');

    const hi = generateAutoTranslatedLocale(
      {
        name: 'Adai',
        masterIngredients: mockAdaiRecipe.masterIngredients,
        prepBlocks: mockAdaiRecipe.prepBlocks,
        passiveBlocks: [],
        cookBlocks: mockAdaiRecipe.cookBlocks,
      },
      'hi'
    );
    expect(hi.name).toContain('हिंदी');
    expect(hi.prepBlocks?.[0]?.steps[0].text).toContain('धो लें');
  });
});
