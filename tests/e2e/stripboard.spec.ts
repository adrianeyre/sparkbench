import { expect, test, type Page } from '@playwright/test';

import type { Circuit } from '../../src/model/circuit';
import { load, openWithHooks } from './circuits';

/**
 * #268: the Underside button in the edit toolbar turns the view to look up at
 * the stripboard's copper side, and back again.
 */
const withStripboard: Circuit = {
  boards: [
    { id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 },
    { id: 'sb', kind: 'stripboard', position: { x: 120, y: 0, z: -40 }, rotation: 90 },
  ],
  components: [],
  wires: [],
};

const camera = (page: Page) => page.evaluate(() => window.__sparkbench!.getCamera());

test.describe('stripboard Underside view (#268)', () => {
  test('the Underside button looks up at the stripboard, and pressed again turns back', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, withStripboard);
    const underside = page.getByTestId('underside');
    await expect(underside).toHaveAttribute('aria-pressed', 'false');

    await underside.click();
    await expect(underside).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(async () => (await camera(page)).polar).toBeCloseTo(168, 0);
    const below = await camera(page);
    expect(below.target).toEqual({ x: 120, y: 0, z: -40 });
    expect(below.azimuth).toBeCloseTo(90, 0);

    await underside.click();
    await expect(underside).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(async () => (await camera(page)).polar, { timeout: 5000 }).toBeCloseTo(44, 0);
  });
});
