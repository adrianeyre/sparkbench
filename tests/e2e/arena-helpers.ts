import { expect, type Page } from '@playwright/test';
import type { ArenaTestHooks } from '../../src/ui/arena/test-hooks';

/** Helpers for the Arena specs (#208, #210). */
declare global {
  interface Window {
    __sparkbenchArena?: ArenaTestHooks;
  }
}

/** Opens the Robot chassis Template from the Templates picker. */
export async function openRobotTemplate(page: Page): Promise<void> {
  await page.getByTestId('templates-button').click();
  const dialog = page.getByTestId('templates-dialog');
  await dialog.getByTestId('templates-search').fill('robot chassis');
  await dialog.locator('li[data-template="robot-chassis"]').getByRole('button').click();
  await expect(dialog).toBeHidden();
}

/** Chooses the Arena and waits for its scene to draw. */
export async function showArena(page: Page): Promise<void> {
  await page.getByTestId('view-arena').click();
  await expect(page.getByTestId('arena-view')).toBeVisible();
  await page.waitForFunction(() => (window.__sparkbenchArena?.frames().renders ?? 0) > 0, null, {
    timeout: 30_000,
  });
}

export const drawnRobot = (page: Page) =>
  page.evaluate(() => window.__sparkbenchArena!.robotPose());

/** Waits until the physics engine has loaded and the robot has moved from where it started. */
export async function waitUntilDriving(page: Page, from: { x: number; z: number }): Promise<void> {
  await expect
    .poll(
      async () => {
        const p = await drawnRobot(page);
        return p ? Math.hypot(p.x - from.x, p.z - from.z) : 0;
      },
      { timeout: 45_000 },
    )
    .toBeGreaterThan(0.03);
}
