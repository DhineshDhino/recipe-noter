import { expect, test } from '@playwright/test';
import {
  assertNoHorizontalOverflow,
  buildMockBenchmarkResponse,
  buildMockVoiceRecipeResponse,
  trackErrors,
} from './helpers';

test.describe('Recipe Noter Studio, AI Voice Pipeline & Voice Lab', () => {
  test('Studio Setup: Master Registry, Media Bin Presets, Translation Drawer, Step Details & Draft Reload Persistence', async ({
    page,
  }, testInfo) => {
    const errors = trackErrors(page);
    await page.goto('/editor');

    if (testInfo.project.name === 'mobile-375') {
      await page.getByRole('button', { name: /Full View/i }).click();
    }

    // Fill recipe title and verify draft persists after reload
    await page.getByPlaceholder(/e\.g\., Adai/i).fill('Saffron Ghee Pongal');

    // Add Master Ingredient
    await page.getByPlaceholder(/Ingredient Name/i).fill('Cardamom Pods');
    await page.getByPlaceholder(/Tamil Name/i).fill('Elakkai');
    await page.getByRole('button', { name: /\+ Add to Registry/i }).click();
    await expect(page.getByText('Cardamom Pods')).toBeVisible();
    await expect(page.getByText('(Elakkai)')).toBeVisible();

    // Load Media Bin Sample Presets & verify Auto-Translate drawer exists
    await page.getByText(/Sample Presets/i).click();
    await expect(page.locator('input[value*="Soaked mixed dals"]').first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Auto-Translate \(Tamil \/ Hindi\)/i })).toBeVisible();

    // Switch to Prep Phase -> add step -> reveal Step actions -> expand Step details
    await page.getByRole('tab', { name: /Prep Phase/i }).click();
    await page.getByPlaceholder(/e\.g\., Wash all ingredients thoroughly/i).fill('Wash rice and dal cleanly');
    await page.getByRole('button', { name: /\+ Add Step/i }).first().click();
    await page.getByRole('button', { name: /Step actions/i }).first().click();
    await page.getByTitle(/Step details/i).first().click();
    await expect(page.getByText(/Scales with servings \(yield\)/i)).toBeVisible();

    // Reload page and confirm Studio draft persisted in localStorage
    await page.reload();
    await expect(page.getByPlaceholder(/e\.g\., Adai/i)).toHaveValue('Saffron Ghee Pongal');

    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });

  test('Studio Guided One-at-a-Time Mode, Split Preview & Publish to Reader', async ({
    page,
  }, testInfo) => {
    const errors = trackErrors(page);
    await page.goto('/editor');

    if (testInfo.project.name === 'mobile-375') {
      // Mobile defaults automatically to One-at-a-Time guided mode
      await expect(page.getByText('1. Dish Basics & Station Gear')).toBeVisible();
    } else {
      await page.getByRole('button', { name: /One-at-a-Time/i }).click();
      await expect(page.getByText('1. Dish Basics & Station Gear')).toBeVisible();
    }
    await page.getByRole('button', { name: /Next Section/i }).click();
    await expect(page.getByText('2. Meal Slots & Dietary Tags')).toBeVisible();

    await page.getByRole('tab', { name: /Prep Phase/i }).click();
    await expect(page.getByLabel(/One-at-a-Time Guided Step Editor/i)).toBeVisible();
    await page.getByLabel(/New step instruction/i).fill('Rinse soaked lentils twice');
    await page.getByRole('button', { name: /\+ Add New Step/i }).click();
    await expect(page.locator('#guided-step-text')).toHaveValue('Rinse soaked lentils twice');

    if (testInfo.project.name === 'desktop-1440') {
      await page.getByRole('button', { name: /More studio actions/i }).click();
      await page.getByRole('button', { name: /Split Preview/i }).click();
      await expect(page.getByLabel(/Live Split Preview/i)).toBeVisible();
    }

    await page.getByPlaceholder(/e\.g\., Adai/i).fill('E2E Test Pesarattu');
    await page.getByRole('button', { name: /Publish & Cook/i }).click();
    await page.waitForURL('/');
    await expect(page.getByRole('heading', { name: 'E2E Test Pesarattu' })).toBeVisible();

    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });

  test('Studio AI Voice button: upload audio, edit transcript, Re-Extract, Run in Background & Load into Studio (mocked 0-token AI)', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    let callCount = 0;
    let releaseFirstCall: (() => void) | undefined;
    const firstCallGate = new Promise<void>((resolve) => {
      releaseFirstCall = resolve;
    });

    await page.route('**/api/ai/voice-to-recipe', async (route) => {
      callCount += 1;
      const body = route.request().postDataJSON() as { transcriptHint?: string } | null;
      if (callCount === 1) {
        await firstCallGate;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(buildMockVoiceRecipeResponse({ name: 'E2E Voice Pongal' })),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(
            buildMockVoiceRecipeResponse({
              name: 'Re-Extracted Pepper Pongal',
              tanglishScript: body?.transcriptHint || 'Edited transcript',
            })
          ),
        });
      }
    });

    await page.goto('/editor');
    await page.getByRole('button', { name: /AI Voice/i }).click();
    await expect(page.getByText('Tamil Voice Note to Recipe AI')).toBeVisible();

    // Upload synthetic MP3 buffer & run in background deterministically
    const fileInput = page.getByTestId('voice-audio-file-input');
    await fileInput.setInputFiles({
      name: 'kitchen-note.mp3',
      mimeType: 'audio/mpeg',
      buffer: Buffer.from('ID3\x03\x00\x00\x00\x00\x00\x00'),
    });

    const bgBtn = page.getByRole('button', { name: /Run in Background/i });
    await expect(bgBtn).toBeVisible();
    await bgBtn.click();

    const pill = page.getByTestId('navbar-voice-task-pill');
    await expect(pill).toBeVisible();

    // Release the mocked server response & wait for Ready pill
    releaseFirstCall?.();
    await expect(pill).toContainText(/Ready|E2E Voice Pongal/i, { timeout: 5000 });
    await pill.click();

    await expect(page.getByLabel('Editable Tamil transcript')).toBeVisible({ timeout: 5000 });
    await expect(page.getByLabel('Editable Tanglish transcript')).toBeVisible();
    await expect(page.getByText(/E2E Voice Pongal/i).first()).toBeVisible();

    // Edit Tanglish transcript & Re-Extract
    await page.getByLabel('Editable Tanglish transcript').fill('1 cup rice, 1/2 cup dal, extra black pepper');
    await page.getByRole('button', { name: /Re-Extract Recipe from Edited Transcript/i }).click();
    await expect(page.getByText(/Re-Extracted Pepper Pongal/i).first()).toBeVisible();

    // Load extracted recipe directly into Studio
    await page.getByRole('button', { name: /Load Extracted Recipe in Studio/i }).click();
    await expect(page.getByPlaceholder(/e\.g\., Adai/i)).toHaveValue('Re-Extracted Pepper Pongal');

    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });

  test('Voice Lab: 3-combo benchmark, blind rating reveal & Leaderboard promotion (mocked 0-token AI)', async ({
    page,
  }) => {
    const errors = trackErrors(page);

    await page.route('**/api/ai/benchmark', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(buildMockBenchmarkResponse()),
      });
    });

    await page.goto('/voice-lab');
    await expect(page.getByText(/Voice.*Lab|Benchmark/i).first()).toBeVisible();

    await page.getByRole('button', { name: /Run \d+-Combo Benchmark/i }).click();
    await expect(page.getByText(/Option A/i).first()).toBeVisible();
    await expect(page.getByText(/Option B/i).first()).toBeVisible();
    await expect(page.getByText(/Option C/i).first()).toBeVisible();

    // Pick Option A as winner & reveal models
    await page.getByRole('button', { name: /Pick .* as Winner/i }).first().click();
    await page.getByRole('button', { name: /Submit Rating & Reveal Models/i }).click();
    await expect(page.getByText(/Open Winner in Studio/i)).toBeVisible();
    await assertNoHorizontalOverflow(page);

    // Check leaderboard & Promote to Tamil AI
    await page.goto('/voice-lab/leaderboard');
    await expect(page.getByText(/Leaderboard/i).first()).toBeVisible();
    await page.getByRole('button', { name: /Promote to Tamil AI/i }).first().click();
    await expect(page.getByText(/Active in Tamil AI/i).first()).toBeVisible();
    await assertNoHorizontalOverflow(page);

    expect(errors).toEqual([]);
  });

  test('Studio 3-Path Fast Start parses pasted plain-text recipe into builder cleanly', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.goto('/editor');

    await expect(page.getByLabel('Studio Fast Start')).toBeVisible();
    await page.getByRole('button', { name: /Paste Text Recipe/i }).click();
    await page.getByRole('button', { name: /Try sample/i }).click();
    await page.getByRole('button', { name: /Parse into Recipe Builder/i }).click();

    await expect(page.getByPlaceholder(/e\.g\., Adai/i)).toHaveValue('Crispy Onion Rava Dosa');
    await expect(page.getByLabel('Studio Fast Start')).toHaveCount(0);

    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });
});

