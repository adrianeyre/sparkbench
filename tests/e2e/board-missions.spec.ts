import { readFileSync } from 'node:fs';

import { expect, test, type Page } from '@playwright/test';
import { circuitNow, dragPart, startMission } from './helpers';

/**
 * The Microcontroller boards Missions (#185): "Two boards talking" completed
 * end to end through the UI, following each Step's Ghost hint (read from the
 * Mission's JSON): parts from the drawer, Wires between Holes, Wires from a
 * Hole to a header Pin of the board on the Bench, then a Run.
 */
type GhostJson =
  | { type: 'component'; definitionId: string; pins: Record<string, string> }
  | { type: 'wire'; from: string; to: string }
  | { type: 'headerWire'; from: string; definitionId: string; pin: string };
interface MissionJson {
  steps: { id: string; ghost: GhostJson[] }[];
}

const ID = 'two-boards-talking';
const mission = JSON.parse(
  readFileSync(new URL(`../../content/missions/${ID}/${ID}.json`, import.meta.url), 'utf8'),
) as MissionJson;

// A tall window: the Mission panel leaves the Bench little room at 720 px.
test.use({ viewport: { width: 1280, height: 1100 } });

const counter = (page: Page) => page.getByTestId('mission-step-counter');

async function boardOnBench(page: Page): Promise<string> {
  return page.evaluate(() => window.__sparkbench!.circuit().boards[0]!.id);
}

/** Points the camera straight down at a point. */
async function lookAt(page: Page, at: { x: number; z: number }, distance: number) {
  await page.evaluate(
    ([t, d]) =>
      window.__sparkbench!.setCamera({
        target: { x: t.x, y: 8, z: t.z },
        azimuth: 0,
        polar: 0.3,
        distance: d,
      }),
    [at, distance] as const,
  );
  await page.waitForTimeout(300);
  await expect.poll(() => page.evaluate(() => window.__sparkbench!.tweeningCount())).toBe(0);
}

/** Closes in on a Hole, or a header Pin of a Component, and clicks it. */
async function clickPoint(
  page: Page,
  point: { hole: string } | { componentId: string; pin: string },
): Promise<void> {
  const bb = await boardOnBench(page);
  const world = await page.evaluate(
    ([p, b]) =>
      'hole' in p
        ? window.__sparkbench!.holeWorldPosition(b, p.hole)
        : window.__sparkbench!.connectionPointWorldPosition({
            type: 'pin',
            componentId: p.componentId,
            pinId: p.pin,
          }),
    [point, bb] as const,
  );
  if (!world) throw new Error(`No point ${JSON.stringify(point)}`);
  await lookAt(page, world, 110);
  const client = await page.evaluate(
    ([p, b]) =>
      'hole' in p
        ? window.__sparkbench!.holeClientPosition(b, p.hole)
        : window.__sparkbench!.pinClientPosition(p.componentId, p.pin),
    [point, bb] as const,
  );
  if (!client) throw new Error(`Can't see ${JSON.stringify(point)}`);
  await page.mouse.click(client.x, client.y);
}

/** Presses Hint, then places what each Ghost shows. */
async function followHint(page: Page, ghosts: readonly GhostJson[]): Promise<void> {
  const hint = page.getByTestId('mission-hint');
  await hint.click();
  await expect(hint).toHaveAttribute('aria-pressed', 'true');
  await expect
    .poll(() => page.evaluate(() => window.__sparkbench!.ghostCount()))
    .toBeGreaterThan(0);
  const tool = page.getByTestId('wire-tool');
  for (const ghost of ghosts) {
    const before = await circuitNow(page);
    if (ghost.type === 'component') {
      const column = (hole: string) => Number(hole.replace(/^\D+/, ''));
      const holes = Object.values(ghost.pins).sort((a, b) => column(a) - column(b));
      const bb = await boardOnBench(page);
      const at = await page.evaluate(([b, h]) => window.__sparkbench!.holeWorldPosition(b, h), [
        bb,
        holes[0]!,
      ] as const);
      await lookAt(page, at!, 140);
      await dragPart(page, ghost.definitionId, holes[0]!, holes.at(-1)!);
      await expect
        .poll(async () => (await circuitNow(page)).components.length)
        .toBe(before.components.length + 1);
      const added = (await circuitNow(page)).components.at(-1)!;
      expect(added.placement).toMatchObject({
        pins: Object.fromEntries(
          Object.entries(ghost.pins).map(([pin, holeId]) => [pin, { type: 'hole', holeId }]),
        ),
      });
      continue;
    }
    if ((await tool.getAttribute('aria-pressed')) !== 'true') await tool.click();
    await clickPoint(page, { hole: ghost.from });
    if (ghost.type === 'wire') await clickPoint(page, { hole: ghost.to });
    else {
      const board = before.components.find((c) => c.definitionId === ghost.definitionId)!;
      await clickPoint(page, { componentId: board.id, pin: ghost.pin });
    }
    await tool.click(); // The Wire tool off again.
    await expect
      .poll(async () => (await circuitNow(page)).wires.length)
      .toBe(before.wires.length + 1);
  }
}

async function run(page: Page): Promise<void> {
  await page.getByTestId('run-toggle').click();
  const anyway = page.getByRole('button', { name: 'Run anyway' });
  const running = page.locator('[data-testid="run-state"][data-state="running"]');
  await expect(anyway.or(running)).toBeVisible();
  if (await anyway.isVisible()) await anyway.click();
  await expect(running).toBeVisible();
}

test('Two boards talking: wired from its Ghost hints, then Run until complete (#185)', async ({
  page,
}) => {
  await startMission(page, ID);
  const total = mission.steps.length;
  for (const [i, step] of mission.steps.entries()) {
    await expect(counter(page)).toHaveText(`Step ${i + 1} of ${total}`, { timeout: 15_000 });
    if (step.ghost.length > 0) await followHint(page, step.ghost);
    else {
      // The last Step has nothing to place: its tip says to Run.
      const hint = page.getByTestId('mission-hint');
      await hint.click();
      await expect(page.getByTestId('mission-tip')).toBeVisible();
      await hint.click();
      await run(page);
    }
  }
  await expect(page.getByTestId('mission-complete')).toBeVisible({ timeout: 20_000 });

  // The sender's characters reached the listener: its LED blinks.
  const circuit = await circuitNow(page);
  const led = circuit.components.find((c) => c.definitionId === 'led')!.id;
  const ledLevel = () => page.evaluate((c) => window.__sparkbench!.ledLevel(c), led);
  await expect.poll(ledLevel, { timeout: 10_000 }).toBeGreaterThan(0.3);
  await expect.poll(ledLevel, { timeout: 10_000 }).toBeLessThan(0.05);
});
