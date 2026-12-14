import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { drawnRobot, openRobotTemplate, showArena, waitUntilDriving } from './arena-helpers';
import { ledCircuit, load, openWithHooks, pressRun, runState, simTime } from './circuits';
import { circuitNow } from './helpers';

/**
 * The Arena view (#208, ADR-0074): the Robot chassis driving in 3D, with a
 * camera above and a chase camera, and a readout in words.
 */
test.use({ viewport: { width: 1280, height: 860 } });
// Rapier (1.6 MB of WebAssembly) loads the first time an Arena Run starts.
test.setTimeout(90_000);

test.describe('Arena view (#208)', () => {
  test('[e2e] the Arena choice appears only when the Circuit has a Robot chassis', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    await expect(page.getByTestId('view-bench')).toBeVisible();
    await expect(page.getByTestId('view-arena')).toHaveCount(0);

    await openRobotTemplate(page);
    await expect(page.getByTestId('view-arena')).toBeVisible();
    await showArena(page);
    await expect(page.getByTestId('view-arena')).toHaveAttribute('aria-pressed', 'true');

    // Without its chassis the Circuit has no Arena, and the Bench comes back.
    await page.evaluate(() =>
      window.__sparkbenchSim!.apply({ type: 'removeComponent', componentId: 'robot' }),
    );
    await expect(page.getByTestId('view-arena')).toHaveCount(0);
    await expect(page.getByTestId('view-bench')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('arena-view')).toBeHidden();
  });

  test('[e2e] during a Run of the chassis Template the robot moves in the Arena and the readout changes', async ({
    page,
  }) => {
    await openWithHooks(page);
    await openRobotTemplate(page);
    await showArena(page);
    const start = (await drawnRobot(page))!;
    expect(start.x).toBeCloseTo(0, 3);
    expect(start.z).toBeCloseTo(0, 3);
    const position = page.getByTestId('arena-readout-position');
    await expect(position).toHaveText('Position: x 0.00 m, z 0.00 m');
    await expect(page.getByTestId('arena-readout-speed')).toHaveText('Speed: 0.00 m/s');

    await pressRun(page);
    await waitUntilDriving(page, start);
    // Forwards is −z: the robot drives up the arena first.
    await expect.poll(async () => (await drawnRobot(page))!.z).toBeLessThan(-0.03);
    await expect(position).not.toHaveText('Position: x 0.00 m, z 0.00 m');
    await expect(page.getByTestId('arena-readout-speed')).not.toHaveText('Speed: 0.00 m/s');
    // Then the head turns (servo at 45°: right).
    await expect(page.getByTestId('arena-readout-head')).toHaveText(/to the right/, {
      timeout: 15_000,
    });
  });

  test('[e2e] switching to the Bench and back keeps the Run going', async ({ page }) => {
    await openWithHooks(page);
    await openRobotTemplate(page);
    await showArena(page);
    const start = (await drawnRobot(page))!;
    await pressRun(page);
    await waitUntilDriving(page, start);

    await page.getByTestId('view-bench').click();
    await expect(page.getByTestId('arena-view')).toBeHidden();
    const t = await simTime(page);
    await expect.poll(() => simTime(page)).toBeGreaterThan(t + 0.2);
    expect(await runState(page)).toBe('running');
    // On the Bench the multimeter still reads the Circuit: the robot's wheels still turn there.
    await expect
      .poll(
        async () =>
          (await page.evaluate(() => window.__sparkbench!.robotPose('robot')))?.wheels.left
            .turnsPerSecond ?? 0,
      )
      .not.toBe(0);
    // The Arena Run carries on: still poses in the samples.
    expect(await page.evaluate(() => window.__sparkbenchSim!.robotPose('robot'))).not.toBeNull();

    const before = (await drawnRobot(page))!;
    await page.getByTestId('view-arena').click();
    await expect(page.getByTestId('arena-view')).toBeVisible();
    expect(await runState(page)).toBe('running');
    await expect
      .poll(async () => {
        const p = (await drawnRobot(page))!;
        return Math.hypot(p.x - before.x, p.z - before.z) + Math.abs(p.heading - before.heading);
      })
      .toBeGreaterThan(0.01);
    expect((await circuitNow(page)).components.some((c) => c.id === 'robot')).toBe(true);
  });

  test('[e2e] the chase camera follows the robot, and is unavailable with reduced motion', async ({
    page,
  }) => {
    await openWithHooks(page);
    await openRobotTemplate(page);
    await showArena(page);
    const chase = page.getByTestId('arena-camera-chase');
    await expect(chase).toBeEnabled();
    await chase.click();
    await expect(chase).toHaveAttribute('aria-pressed', 'true');
    await expect
      .poll(() => page.evaluate(() => window.__sparkbenchArena!.cameraMode()))
      .toBe('chase');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(chase).toBeDisabled();
    await expect(chase).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('arena-camera-overhead')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('arena-chase-off')).toHaveText(
      'The chase camera is off while motion is reduced.',
    );
    await expect
      .poll(() => page.evaluate(() => window.__sparkbenchArena!.cameraMode()))
      .toBe('overhead');
  });

  test('a Bench Run says so in the Arena, and can be run again there', async ({ page }) => {
    await openWithHooks(page);
    await openRobotTemplate(page);
    await pressRun(page);
    await showArena(page);
    // This Run started before the Arena was opened: the robot is propped up on the Bench.
    await expect(page.getByTestId('arena-bench-run')).toBeVisible();
    const start = (await drawnRobot(page))!;
    await page.getByTestId('arena-restart').click();
    await expect(page.getByTestId('arena-bench-run')).toBeHidden();
    await waitUntilDriving(page, start);
  });
});

test.describe('Arena accessibility (#208)', () => {
  const THEMES = ['workshop', 'blueprint', 'circuit', 'copper', 'ultraviolet', 'graphite'] as const;
  for (const theme of THEMES)
    test(`[e2e] axe passes on the Arena in the ${theme} Theme, light and dark`, async ({
      page,
    }) => {
      for (const mode of ['light', 'dark'] as const) {
        await page.addInitScript(
          ([t, md]) => {
            localStorage.setItem('sparkbench.theme', t);
            localStorage.setItem('sparkbench.mode', md);
          },
          [theme, mode] as const,
        );
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await openWithHooks(page);
        await openRobotTemplate(page);
        await showArena(page);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .include('[data-testid="arena-view"]')
          .include('[data-testid="view-toggle"]')
          .analyze();
        expect(
          results.violations.map(
            (v) => `${mode}: ${v.id}: ${v.help} — ${v.nodes.map((n) => n.target).join(', ')}`,
          ),
        ).toEqual([]);
      }
    });
});
