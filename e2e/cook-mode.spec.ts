import { expect, test } from '@playwright/test';
import { assertNoHorizontalOverflow, trackErrors } from './helpers';

test.describe('Cook Mode — Math Scaling, Units, Translations, Timers & Journaling', () => {
  test('scales ingredient weights proportionally when increasing/decreasing servings', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    // Switch to Mise en Place tab where all ingredients and scaled metrics are visible immediately
    await page.getByRole('tab', { name: /Mise en Place/i }).click();
    await expect(page.getByText(/INGREDIENTS/i).first()).toBeVisible();

    // Verify Adai Raw Rice quantity at 4 servings is 100 g, then double yield to 8 servings -> 200 g
    await expect(page.getByText('100 g').first()).toBeVisible();
    const increaseBtn = page.getByRole('button', { name: 'Increase yield' });
    for (let i = 0; i < 4; i++) {
      await increaseBtn.click();
    }
    await expect(page.getByText('200 g').first()).toBeVisible();

    // Open unified preferences drawer, switch to US (Cups) and confirm metric units convert
    await page.getByRole('button', { name: /Language, unit, and taste settings/i }).click();
    await page.getByRole('button', { name: /US \(Cups\)/i }).first().click();
    await expect(page.getByText(/cup|tbsp|tsp/i).first()).toBeVisible();

    // Switch back to Metric (g) and decrease servings back down
    await page.getByRole('button', { name: /Metric \(g\)/i }).first().click();
    await expect(page.getByText('200 g').first()).toBeVisible();
    await page.getByRole('button', { name: 'Decrease yield' }).click();
    await expect(page.getByText('175 g').first()).toBeVisible();

    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });

  test('switches language to Tamil and persists preference across reload', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    await page.getByRole('button', { name: /Language, unit, and taste settings/i }).click();
    await page.getByRole('button', { name: /Switch to Tamil/i }).first().click();
    await expect(page.getByText(/தயாரிப்பு|சமையல்/i).first()).toBeVisible();

    await page.reload();
    await expect(page.getByText(/தயாரிப்பு|சமையல்/i).first()).toBeVisible();

    // Open preferences drawer and switch back to English cleanly
    await page.getByRole('button', { name: /Language, unit, and taste settings/i }).click();
    await page.getByRole('button', { name: /Switch to English/i }).first().click();
    await expect(page.getByRole('tab', { name: /All Phases/i })).toBeVisible();

    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });

  test('tracks step completion progress across reload and resets cleanly', async ({ page }, testInfo) => {
    const errors = trackErrors(page);
    await page.goto('/');

    if (testInfo.project.name === 'mobile-375') {
      await page.getByRole('button', { name: /Full List/i }).click();
    }

    await expect(page.locator('#active-recipe-header').getByText('0/10')).toBeVisible();
    await expect(page.getByText('Steps Done (0%)')).toBeVisible();

    // Check first step checkbox
    const firstCheckbox = page.locator('input[type="checkbox"]').first();
    await firstCheckbox.check();
    await expect(page.locator('#active-recipe-header').getByText('1/10')).toBeVisible();
    await expect(page.getByText('Steps Done (10%)')).toBeVisible();

    // Reload and confirm progress persisted in localStorage
    await page.reload();
    if (testInfo.project.name === 'mobile-375') {
      await page.getByRole('button', { name: /Full List/i }).click();
    }
    await expect(page.locator('#active-recipe-header').getByText('1/10')).toBeVisible();
    await expect(page.getByText('Steps Done (10%)')).toBeVisible();

    // Reset progress
    await page.locator('#reset-progress-btn').click();
    await expect(page.locator('#active-recipe-header').getByText('0/10')).toBeVisible();
    await expect(page.getByText('Steps Done (0%)')).toBeVisible();

    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });

  test('starts, pauses, resumes, and dismisses a countdown timer synced with GlobalTimersBar', async ({
    page,
  }, testInfo) => {
    const errors = trackErrors(page);
    await page.goto('/');

    if (testInfo.project.name === 'mobile-375') {
      await page.getByRole('button', { name: /Full List/i }).click();
    }

    // Start the first step timer on Cook Mode
    const startTimerBtn = page.locator('button[title^="Start "][title*="timer"]').first();
    await expect(startTimerBtn).toBeVisible();
    await startTimerBtn.click();

    const timersBar = page.getByRole('complementary', { name: 'Active Kitchen Timers' });
    await expect(timersBar).toBeVisible();
    await assertNoHorizontalOverflow(page);

    // Pause, Resume, and Dismiss from GlobalTimersBar
    await timersBar.getByTitle('Pause').first().click();
    await timersBar.getByTitle('Resume').first().click();
    await timersBar.getByRole('button', { name: /Dismiss timer for/i }).first().click();
    await expect(timersBar).toHaveCount(0);

    expect(errors).toEqual([]);
  });

  test('toggles Taste Tuning, steps One Step at a Time hero card, and logs Cooking Try & Q&A comment', async ({
    page,
  }, testInfo) => {
    const errors = trackErrors(page);
    await page.goto('/');

    // Open unified preferences drawer (which also reveals Taste Tuning adjusters)
    await page.locator('#taste-profile-toggle').click();
    await expect(page.getByText(/Spice Tolerance/i)).toBeVisible();
    await page.getByRole('button', { name: 'Extra (200%)' }).click();
    await expect(page.getByText('200%').first()).toBeVisible();
    await page.getByRole('button', { name: /Reset to Standard/i }).click();

    // Mobile defaults to One Step at a Time; Desktop switches into it on click
    const oneStepBtn = page.getByRole('button', { name: /One Step at a Time/i });
    if (testInfo.project.name === 'mobile-375') {
      await expect(oneStepBtn).toHaveAttribute('aria-pressed', 'true');
    } else {
      await oneStepBtn.click();
    }
    await expect(page.getByText(/Step 1 of 10/i)).toBeVisible();
    await page.getByRole('button', { name: /Complete & Next Step/i }).click();
    await expect(page.getByText(/Step 2 of 10/i)).toBeVisible();

    // Tries & Q&A tab: verify private Kitchen Note separation + log a try + post a comment
    await page.getByRole('tab', { name: /Tries & Q&A/i }).click();
    await expect(page.getByText(/My Kitchen Note \(Only You\)/i)).toBeVisible();
    await page.getByLabel(/Private kitchen note text/i).fill('Use medium-low flame on tawa');
    await page.getByRole('button', { name: /Save Private Note/i }).click();
    await expect(page.getByText('✓ Saved privately')).toBeVisible();

    await page.getByRole('button', { name: /Log a Try/i }).click();
    await page
      .getByPlaceholder(/Added \+10g minced ginger/i)
      .fill('Added crushed black pepper and 1 tbsp ghee');
    await page.getByRole('button', { name: /Save Try to Journal/i }).click();
    await expect(page.getByText('Added crushed black pepper and 1 tbsp ghee')).toBeVisible();

    await page
      .getByPlaceholder(/Ask a question or share your cooking experience/i)
      .fill('Works great on seasoned cast-iron tawa!');
    await page.getByRole('button', { name: /Post Comment/i }).click();
    await expect(page.getByText('Works great on seasoned cast-iron tawa!')).toBeVisible();

    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });
});
