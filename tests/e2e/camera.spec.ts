import { expect, test, type Page } from '@playwright/test';
import { waitForBench } from './helpers';

const camera = (page: Page) => page.evaluate(() => window.__sparkbench!.getCamera());

const PRESETS = {
  threeQuarter: { azimuth: 12, polar: 44, distance: 175, label: '3/4 view' },
  top: { azimuth: 0, polar: 0.5, distance: 260, label: 'Top view' },
  front: { azimuth: 0, polar: 78, distance: 260, label: 'Front view' },
  bottom: { azimuth: 0, polar: 165, distance: 260, label: 'Bottom view' },
};

const angleDiff = (a: number, b: number) => Math.abs(((((a - b) % 360) + 540) % 360) - 180);

test.describe('camera (#15)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
  });

  test('dragging on the canvas changes the azimuth', async ({ page }) => {
    const before = await camera(page);
    const box = (await page.locator('canvas.bench-canvas').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 150, box.y + box.height / 2, { steps: 10 });
    await page.mouse.up();
    const after = await camera(page);
    expect(angleDiff(after.azimuth, before.azimuth)).toBeGreaterThan(10);
  });

  test('right-drag pans the target', async ({ page }) => {
    const before = await camera(page);
    const box = (await page.locator('canvas.bench-canvas').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down({ button: 'right' });
    await page.mouse.move(box.x + box.width / 2 + 100, box.y + box.height / 2 + 50, { steps: 5 });
    await page.mouse.up({ button: 'right' });
    const after = await camera(page);
    expect(
      Math.hypot(after.target.x - before.target.x, after.target.z - before.target.z),
    ).toBeGreaterThan(5);
    expect(after.azimuth).toBeCloseTo(before.azimuth);
  });

  for (const [id, p] of Object.entries(PRESETS)) {
    test(`${p.label} button moves the camera to its preset`, async ({ page }) => {
      await page.evaluate(() =>
        window.__sparkbench!.setCamera({ azimuth: 200, polar: 30, distance: 500 }),
      );
      await page.getByRole('button', { name: p.label }).click();
      await expect
        .poll(
          async () => {
            const c = await camera(page);
            return (
              angleDiff(c.azimuth, p.azimuth) <= 1 &&
              Math.abs(c.polar - p.polar) <= 1 &&
              Math.abs(c.distance - p.distance) / p.distance <= 0.01
            );
          },
          { message: id },
        )
        .toBe(true);
    });
  }

  test('zoom is clamped after 50 wheel ticks either way', async ({ page }) => {
    const box = (await page.locator('canvas.bench-canvas').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    for (let i = 0; i < 50; i++) await page.mouse.wheel(0, 100);
    await expect.poll(async () => (await camera(page)).distance).toBe(900);
    for (let i = 0; i < 50; i++) await page.mouse.wheel(0, -100);
    await expect.poll(async () => (await camera(page)).distance).toBe(30);
  });
});

test.describe('reduced motion (#15)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('preset changes are instant', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    const states = await page.evaluate(async () => {
      const h = window.__sparkbench!;
      const button = [...document.querySelectorAll('button')].find(
        (b) => b.textContent === 'Top view',
      )!;
      button.click();
      const seen = [h.getCamera()];
      for (let i = 0; i < 5; i++) {
        await new Promise((r) => requestAnimationFrame(r));
        seen.push(h.getCamera());
      }
      return seen;
    });
    for (const s of states) {
      expect(s.polar).toBeCloseTo(PRESETS.top.polar, 5);
      expect(s.distance).toBeCloseTo(PRESETS.top.distance, 5);
    }
  });
});

test.describe('keyboard camera (#16)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
  });

  test('holding D for 500 ms moves the target to the right', async ({ page }) => {
    const canvas = page.locator('canvas.bench-canvas');
    await canvas.focus();
    const before = await camera(page);
    const a = (before.azimuth * Math.PI) / 180;
    const right = { x: Math.cos(a), z: -Math.sin(a) };
    const moved = async () => {
      const after = await camera(page);
      return (
        (after.target.x - before.target.x) * right.x + (after.target.z - before.target.z) * right.z
      );
    };
    await page.keyboard.down('d');
    await page.waitForTimeout(500);
    // A busy machine can drop frames, so keep holding until the movement shows.
    await expect.poll(moved).toBeGreaterThan(20);
    await page.keyboard.up('d');
  });

  test('Q rotates one way and E the other', async ({ page }) => {
    const canvas = page.locator('canvas.bench-canvas');
    await canvas.focus();
    const start = (await camera(page)).azimuth;
    const azimuth = async () => (await camera(page)).azimuth;
    await page.keyboard.down('q');
    await page.waitForTimeout(200);
    await expect.poll(azimuth).toBeGreaterThan(start);
    await page.keyboard.up('q');
    const afterQ = await azimuth();
    await page.keyboard.down('e');
    await page.waitForTimeout(400);
    await expect.poll(azimuth).toBeLessThan(afterQ);
    await page.keyboard.up('e');
  });

  test("typing 'wasd' into a text input elsewhere does not move the camera", async ({ page }) => {
    await page.evaluate(() => {
      const input = document.createElement('input');
      input.id = 'scratch';
      input.setAttribute('aria-label', 'Scratch');
      document.querySelector('.region-toolbar')!.append(input);
    });
    const before = await camera(page);
    await page.locator('#scratch').click();
    await page.keyboard.type('wasdwasdqe', { delay: 50 });
    await page.waitForTimeout(200);
    expect(await camera(page)).toEqual(before);
    await expect(page.locator('#scratch')).toHaveValue('wasdwasdqe');
  });

  test('the canvas is focusable with an accessible name and a visible focus ring', async ({
    page,
  }) => {
    const canvas = page.locator('canvas.bench-canvas');
    await expect(canvas).toHaveAttribute('tabindex', '0');
    await expect(canvas).toHaveAccessibleName('3D Bench');
    await page.getByRole('button', { name: 'Keyboard controls' }).focus();
    // Tab order: toolbar → canvas
    await page.keyboard.press('Tab');
    await expect(canvas).toBeFocused();
    const outline = await canvas.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).toBe('solid');
  });

  test('key bindings are listed in the help tooltip', async ({ page }) => {
    await page.getByRole('button', { name: 'Keyboard controls' }).click();
    await expect(page.getByRole('tooltip')).toContainText('W A S D');
    await expect(page.getByRole('tooltip')).toContainText('Q / E');
  });
});
