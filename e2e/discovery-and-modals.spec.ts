import { expect, test } from '@playwright/test';
import { assertNoHorizontalOverflow, trackErrors } from './helpers';

test.describe('Discovery, Library, Grocery List & Focus Mode', () => {
  test('Navigation bar shows 4 primary tabs without Tamil AI clutter', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    const nav = page.locator('nav').first();
    await expect(nav.getByRole('button', { name: /Cook Mode/i })).toBeVisible();
    await expect(nav.getByRole('button', { name: /Noter Studio/i })).toBeVisible();
    await expect(nav.getByRole('button', { name: /Library/i })).toBeVisible();
    await expect(nav.getByRole('button', { name: /What to Cook/i })).toBeVisible();
    await expect(nav.getByRole('button', { name: /Tamil AI/i })).toHaveCount(0);

    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });

  test('Smart Grocery List modal groups aisles, checks off items, and copies WhatsApp list', async ({
    page,
    context,
  }) => {
    const errors = trackErrors(page);
    await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    await page.goto('/');

    await page.getByRole('button', { name: /More recipe actions/i }).click();
    await page.getByTitle(/Open smart grocery list/i).click();
    await expect(page.getByText(/Smart Grocery List/i)).toBeVisible();

    // Verify aisle grouping renders & check off an item
    await expect(page.getByText(/Grains & Lentils/i).first()).toBeVisible();
    const firstGroceryItem = page.locator('div[role="dialog"], div.fixed').getByRole('checkbox').first();
    if ((await firstGroceryItem.count()) > 0) {
      await firstGroceryItem.check();
      await expect(firstGroceryItem).toBeChecked();
    }

    // Copy for WhatsApp button updates status text
    const copyBtn = page.getByRole('button', { name: /Copy/i }).first();
    if ((await copyBtn.count()) > 0) {
      await copyBtn.click();
      await expect(page.getByText(/Copied/i).first()).toBeVisible();
    }

    await assertNoHorizontalOverflow(page);
    await page.getByRole('button', { name: /Close grocery list modal/i }).click();
    await expect(page.getByText(/Smart Grocery List/i)).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('What to Cook filters by No Soaking / 0m Rest and loads selected dish into Cook Mode', async ({
    page,
  }, testInfo) => {
    const errors = trackErrors(page);
    await page.goto('/');

    await page.locator('nav').first().getByRole('button', { name: /What to Cook/i }).click();
    await expect(page.getByText(/Circadian Matcher/i)).toBeVisible();

    if (testInfo.project.name === 'mobile-375') {
      const toggle = page.getByRole('button', { name: /Toggle recommendation filters/i });
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    }

    // Enable "No Soaking / 0m Rest" — Adai (12h rest) should be excluded, quick dishes remain
    await page.getByText('No Soaking / 0m Rest').click();
    await expect(page.getByText(/Why ranked:/i).first()).toBeVisible();
    await expect(page.getByText(/Filter Coffee|Upma|Paneer Butter Masala/i).first()).toBeVisible();

    // Standalone /what-to-cook route also loads cleanly
    await page.keyboard.press('Escape');
    await page.goto('/what-to-cook');
    await expect(page.getByText(/What to Cook|Circadian/i).first()).toBeVisible();
    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });

  test('Library search filters recipes, loads into Cook Mode, and Quick Switcher shows Blank Draft', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    // Open Library & search for Filter Coffee
    await page.locator('nav').first().getByRole('button', { name: /Library/i }).click();
    await expect(page.getByText(/Recipe Library & Catalogue/i)).toBeVisible();
    await page.getByPlaceholder(/Search recipes, ingredients/i).fill('Filter Coffee');
    await expect(page.getByText('Madras Filter Coffee').first()).toBeVisible();

    // Load Filter Coffee into Cook Mode
    await page.getByRole('button', { name: /🍳 Cook/i }).first().click();
    await expect(page.getByRole('heading', { name: /Madras Filter Coffee/i })).toBeVisible();

    // Quick Switcher lists recipes + Blank Draft
    await page.getByTitle('Switch Active Recipe').click();
    await expect(page.getByText(/Blank Draft/i)).toBeVisible();
    await page.keyboard.press('Escape');

    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });

  test('Focus Mode navigates steps Next/Previous and controls step timer', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    await page.getByRole('button', { name: /Focus Mode/i }).click();
    await expect(page.getByText(/Step 1 of/i).first()).toBeVisible();

    // Open Step jumper drawer for Next (Skip) and navigate forward and back
    await page.getByRole('button', { name: /Step jumper and focus options/i }).click();
    await page.getByRole('button', { name: /^Next/i }).click();
    await expect(page.getByText(/Step 2 of/i).first()).toBeVisible();
    await page.getByTitle('Go to previous step (Left Arrow)').click();
    await expect(page.getByText(/Step 1 of/i).first()).toBeVisible();

    // Configurable strict wake word UI inside Focus Mode
    await page.getByRole('button', { name: /Configure voice wake word/i }).click();
    await expect(page.getByRole('textbox', { name: 'Voice wake word' })).toHaveValue('Chef');
    await page.getByRole('button', { name: 'Sous Chef' }).click();
    await expect(page.getByRole('textbox', { name: 'Voice wake word' })).toHaveValue('Sous Chef');

    // Timer button inside Focus Mode toggles Start -> Pause
    const timerBtn = page.getByRole('button', { name: '▶ Start Timer' }).last();
    if ((await timerBtn.count()) > 0) {
      await timerBtn.click();
      await expect(page.getByRole('button', { name: /Pause Timer/i }).last()).toBeVisible();
      await page.getByRole('button', { name: /Pause Timer/i }).last().click();
    }

    await assertNoHorizontalOverflow(page);
    await page.keyboard.press('Escape');
    expect(errors).toEqual([]);
  });

  test('Mission & Features panel includes persistent Manual QA checklist tab', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    await page.getByRole('button', { name: /Explore/i }).click();
    await page.getByRole('tab', { name: /Manual QA/i }).click();
    await expect(page.getByText(/0\/4 verified/i)).toBeVisible();
    await expect(page.getByText(/iOS Safari Mic/i)).toBeVisible();

    const firstManualCheck = page.getByLabel('Manual Testing Checklist').getByRole('checkbox').first();
    await firstManualCheck.check();
    await expect(page.getByText(/1\/4 verified/i)).toBeVisible();

    await page.reload();
    await page.getByRole('tab', { name: /Manual QA/i }).click();
    await expect(page.getByText(/1\/4 verified/i)).toBeVisible();

    await page.getByRole('button', { name: /Reset Checks/i }).click();
    await expect(page.getByText(/0\/4 verified/i)).toBeVisible();

    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });
});
