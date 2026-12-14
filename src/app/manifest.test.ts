import manifest from './manifest';

describe('Story 77: Mobile PWA Manifest', () => {
  it('exposes standalone obsidian manifest configuration and required icons', () => {
    const result = manifest();

    expect(result.name).toContain('What 2 Cook');
    expect(result.short_name).toBe('What 2 Cook');
    expect(result.start_url).toBe('/');
    expect(result.display).toBe('standalone');
    expect(result.background_color).toBe('#0E0F12');
    expect(result.theme_color).toBe('#0E0F12');

    const sizes = (result.icons || []).map((icon) => icon.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect(result.icons?.some((icon) => icon.purpose === 'maskable')).toBe(true);
  });
});
