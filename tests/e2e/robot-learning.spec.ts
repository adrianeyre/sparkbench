import { expect, test, type Page } from '@playwright/test';
import { drawnRobot, openRobotTemplate, showArena } from './arena-helpers';
import { openWithHooks, pressRun, simTime } from './circuits';
import { circuitNow, startMission } from './helpers';

/**
 * Robots in the Arena (#211, carrying #209's avoider check): the obstacle
 * avoider stops before a wall, the "Obstacle avoider" Mission completes in
 * the Arena, and a goal zone can be added with the keyboard and Undone.
 */
test.use({ viewport: { width: 1280, height: 860 } });
// Rapier (1.6 MB of WebAssembly) loads the first time an Arena Run starts.
test.setTimeout(120_000);

const doStep = (page: Page) => page.getByRole('button', { name: 'Do this Step', exact: true });

/** Opens a Template by id from the Templates picker. */
async function openTemplate(page: Page, search: string, id: string): Promise<void> {
  await page.getByTestId('templates-button').click();
  const dialog = page.getByTestId('templates-dialog');
  await dialog.getByTestId('templates-search').fill(search);
  await dialog.locator(`li[data-template="${id}"]`).getByRole('button').click();
  await expect(dialog).toBeHidden();
}

test.describe('Robots in the Arena (#211)', () => {
  test('[e2e] An obstacle-avoider Template stops before a wall in the Arena', async ({ page }) => {
    await openWithHooks(page);
    await openTemplate(page, 'obstacle avoider', 'obstacle-avoider');
    await showArena(page);
    await pressRun(page);

    // The wall's near face is at z = −0.80. Watch the robot for 4 s of simulated time:
    // it drives at the wall, stops short of it and turns away.
    let nearest = 0;
    await expect
      .poll(
        async () => {
          const pose = await drawnRobot(page);
          if (pose) nearest = Math.min(nearest, pose.z);
          return simTime(page);
        },
        { timeout: 90_000, intervals: [50] },
      )
      .toBeGreaterThan(4);
    expect(nearest).toBeLessThan(-0.4);
    expect(nearest).toBeGreaterThan(-0.8);
    await expect(page.getByTestId('arena-readout-collision')).toHaveText('Latest collision: none');
  });

  test('[e2e] the Obstacle avoider Mission completes in the Arena', async ({ page }) => {
    await startMission(page, 'avoid-the-wall');
    const counter = page.getByTestId('mission-step-counter');
    await expect(counter).toHaveText('Step 1 of 2');
    await doStep(page).click();
    await expect(counter).toHaveText('Step 2 of 2');

    await page.getByTestId('view-arena').click();
    await expect(page.getByTestId('arena-view')).toBeVisible();
    // The goal zone is drawn, and said in words in the readout.
    await expect(page.getByTestId('arena-readout-goal')).toHaveText('Goal zone: not on one');
    await pressRun(page);
    await expect(page.getByTestId('mission-complete')).toBeVisible({ timeout: 90_000 });
    await expect(page.getByTestId('arena-readout-collision')).toHaveText('Latest collision: none');
  });

  test('[e2e] a goal zone is added from the keyboard, said in the readout, and Undo removes it', async ({
    page,
  }) => {
    await openWithHooks(page);
    await openRobotTemplate(page);
    await showArena(page);
    await expect(page.getByTestId('arena-readout-goal')).toHaveCount(0);

    const add = page.getByTestId('arena-add-goal');
    await add.focus();
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await circuitNow(page)).arena?.goals?.length ?? 0).toBe(1);
    await expect(page.getByTestId('arena-goal-item')).toHaveText('Goal 1');
    await expect(page.getByTestId('arena-readout-goal')).toHaveText('Goal zone: not on one');

    await page.getByRole('button', { name: /^Undo/ }).click();
    await expect.poll(async () => (await circuitNow(page)).arena?.goals?.length ?? 0).toBe(0);
    await expect(page.getByTestId('arena-goal-item')).toHaveCount(0);
  });
});
