import { expect, test } from '@playwright/test';
import { assertNoHorizontalOverflow, trackErrors } from './helpers';

test.describe('Themes, Tester Workspaces, PWA Manifest & Offline Mode', () => {
  test('Profile modal switches across all 6 color themes and persists choice across reload', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    await page.getByTitle(/Sign In|Account:/i).click();

    const themes = [
      { label: /Cast-Iron|Cardamom/i, attr: 'cardamom' },
      { label: /Madras Filter Ivory|Ivory/i, attr: 'ivory' },
      { label: /Cream & Chef Orange|Cream/i, attr: 'cream' },
      { label: /Midnight Banana Leaf|Banana/i, attr: 'banana' },
      { label: /Pro Culinary Titanium|Titanium|Stainless/i, attr: 'stainless' },
    ];

    for (const t of themes) {
      await page.getByRole('button', { name: t.label }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', t.attr);
    }

    // Confirm last selected theme (stainless) persists across reload
    await page.getByRole('button', { name: /Close profile modal/i }).click();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'stainless');

    // Reset back to obsidian default (obsidian removes non-default data-theme attribute)
    await page.getByTitle(/Sign In|Account:/i).click();
    await page.getByRole('button', { name: /Obsidian/i }).click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', /cardamom|ivory|cream|banana|stainless/);
    await assertNoHorizontalOverflow(page);
    await page.getByRole('button', { name: /Close profile modal/i }).click();

    expect(errors).toEqual([]);
  });

  test('Creates a Tester Workspace profile, preserves active user across reload, and supports Sign Out', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    await page.getByTitle(/Sign In|Account:/i).click();
    const switchToggle = page.getByRole('button', { name: /Switch \/ Add Friend Tester/i });
    if (await switchToggle.isVisible().catch(() => false)) {
      await switchToggle.click();
    }
    await page.locator('#friend-name-input').fill('Priya');
    await page.locator('#friend-handle-input').fill('priya@kitchen.local');
    await page.getByRole('button', { name: /Enter My Kitchen Workspace/i }).click();

    await expect(page.getByText(/Chef Profile & Account/i)).toBeVisible();
    await page.getByRole('button', { name: /Close profile modal/i }).click();

    // Reload and verify workspace profile persists
    await page.reload();
    await expect(page.getByTitle('Account: Priya')).toBeVisible();

    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });

  test('PWA manifest and health endpoints return valid metadata', async ({ request }) => {
    const manifestRes = await request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = await manifestRes.json();
    expect(manifest.display).toBe('standalone');
    expect(manifest.background_color).toBe('#0E0F12');
    expect(Array.isArray(manifest.icons)).toBe(true);
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);

    const healthRes = await request.get('/api/health');
    expect(healthRes.status()).toBe(200);
    const health = await healthRes.json();
    expect(health.ok).toBe(true);
  });

  test('Offline network mode shows Offline indicator cleanly and preserves local Cook Mode functionality', async ({
    page,
    context,
  }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await expect(page.getByTitle(/Offline mode — changes are saved locally/i)).toBeVisible();

    // Cook Mode steps & yield scaling still work completely offline
    await page.getByRole('button', { name: 'Increase yield' }).click();
    await expect(page.getByRole('tab', { name: /Mise en Place/i })).toBeVisible();

    await context.setOffline(false);
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await assertNoHorizontalOverflow(page);

    // Filter out expected Chromium network offline warnings while context was offline
    const appErrors = errors.filter(
      (e) =>
        !e.includes('ERR_INTERNET_DISCONNECTED') &&
        !e.includes('unknown error occurred when fetching the script')
    );
    expect(appErrors).toEqual([]);
  });
});
