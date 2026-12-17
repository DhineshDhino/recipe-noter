import { convertCulinaryTranscript } from './culinaryWordConverter';

describe('Story 86: convertCulinaryTranscript', () => {
  it('normalizes dialectal Tamil/Tanglish ingredients and traditional measures', () => {
    const input =
      '2 aazhakku pacha arisi, 100g thoora parupu, 1 sittigai perungayam, karuveppilai oora vachu';
    const res = convertCulinaryTranscript(input);

    expect(res.rawTranscript).toBe(input);
    expect(res.convertedTranscript).toContain('336 ml');
    expect(res.convertedTranscript).toContain('Raw Rice');
    expect(res.convertedTranscript).toContain('Toor Dal');
    expect(res.convertedTranscript).toContain('1 pinch');
    expect(res.convertedTranscript).toContain('Asafoetida');
    expect(res.convertedTranscript).toContain('Curry Leaves');
    expect(res.convertedTranscript).toContain('soak');
    expect(res.changedCount).toBeGreaterThanOrEqual(6);

    const ingIds = res.matches.map((m) => m.ingredientId).filter(Boolean);
    expect(ingIds).toEqual(
      expect.arrayContaining([
        'ing_raw_rice',
        'ing_toor_dal',
        'ing_asafoetida',
        'ing_curry_leaves',
      ])
    );
  });

  it('converts ulakku, tumbler, and kai alavu measures accurately', () => {
    const res = convertCulinaryTranscript(
      '1 ulakku rava, 2 tumbler water, kai alavu karuveppilai'
    );
    expect(res.convertedTranscript).toContain('336 ml');
    expect(res.convertedTranscript).toContain('400 ml');
    expect(res.convertedTranscript).toContain('1 handful');
    expect(res.convertedTranscript).toContain('Rava (Semolina)');
    expect(res.convertedTranscript).toContain('Curry Leaves');
  });

  it('handles Tamil Unicode ingredients and measures', () => {
    const res = convertCulinaryTranscript('1 ஆழாக்கு பச்சரிசி, 1 சிட்டிகை பெருங்காயம்');
    expect(res.convertedTranscript).toContain('168 ml');
    expect(res.convertedTranscript).toContain('Raw Rice');
    expect(res.convertedTranscript).toContain('1 pinch');
    expect(res.convertedTranscript).toContain('Asafoetida');
  });

  it('returns empty result safely for blank input', () => {
    expect(convertCulinaryTranscript('   ')).toEqual({
      rawTranscript: '',
      convertedTranscript: '',
      matches: [],
      changedCount: 0,
    });
  });
});
