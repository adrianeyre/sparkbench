import { expect, test } from '@playwright/test';
import { dragPart, waitForBench } from './helpers';

// The empty Bench's start card (ADR-0116): what to do first, and two ways in.
test.describe('start card (ADR-0116)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/?test-hooks');
    await waitForBench(page);
  });

  test('says how to begin on an empty Bench, and goes once a Component is placed', async ({
    page,
  }) => {
    const card = page.getByTestId('start-card');
    await expect(card.getByRole('heading', { name: 'Start building' })).toBeVisible();
    await expect(card).toContainText('Drag a Component from Parts onto the breadboard');
    await dragPart(page, 'resistor', 'i10', 'i14');
    await expect(card).toHaveCount(0);
  });

  test('steps aside while a Component is being placed, so it never covers where it goes', async ({
    page,
  }) => {
    const card = page.getByTestId('start-card');
    await expect(card).toBeVisible();
    // Tap-to-place: pick the Component; the Bench then waits for the spot.
    await page.getByTestId('parts-drawer').locator('button[data-definition="led"]').click();
    await expect(page.getByTestId('bench-status')).toContainText('Placing');
    await expect(card).toHaveCount(0);
    // Cancel, as the status bar says: the card comes back.
    await page.getByTestId('cancel-pending').click();
    await expect(card).toBeVisible();
  });

  test('Try a Mission opens the Missions page', async ({ page }) => {
    await page.getByTestId('start-card-mission').click();
    await expect(page).toHaveURL(/\/missions(\?|$)/);
    await expect(page.getByRole('heading', { level: 1, name: 'Missions' })).toBeVisible();
  });

  test('Open a Template opens the Templates picker, and focus comes back to the card', async ({
    page,
  }) => {
    const opener = page.getByTestId('start-card-template');
    await opener.click();
    const dialog = page.getByTestId('templates-dialog');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('Hide this tip hides it', async ({ page }) => {
    await page.getByRole('button', { name: 'Hide this tip' }).click();
    await expect(page.getByTestId('start-card')).toHaveCount(0);
  });

  test('is not shown while a Mission is open', async ({ page }) => {
    await page.goto('/missions');
    await page.getByTestId('mission-start').first().click();
    await expect(page.getByTestId('mission-step-counter')).toBeVisible();
    await expect(page.getByTestId('start-card')).toHaveCount(0);
  });
});

test.describe('start card on a phone (ADR-0116)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('says to tap, and Parts and Properties float at the foot of the Bench', async ({ page }) => {
    await page.goto('/?test-hooks');
    await waitForBench(page);
    await expect(page.getByTestId('start-card')).toContainText('Tap Parts, choose a Component');
    const parts = page.getByRole('button', { name: 'Parts', exact: true });
    const statusbar = page.locator('[data-region="statusbar"]');
    const partsBox = (await parts.boundingBox())!;
    const statusBox = (await statusbar.boundingBox())!;
    // Just above the status bar, over the Bench, not in a row of their own under the toolbars.
    expect(partsBox.y + partsBox.height).toBeLessThanOrEqual(statusBox.y);
    expect(statusBox.y - (partsBox.y + partsBox.height)).toBeLessThan(40);
  });
});
