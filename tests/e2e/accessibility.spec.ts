import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { reveal } from './helpers';
import { TEMPLATE_COUNT } from './content-counts';

/** Every WCAG 2.0, 2.1 and 2.2 rule at Levels A and AA that axe-core checks. */
const WCAG_22_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function expectNoViolations(page: Page, include?: string): Promise<void> {
  // The section illustrations (ADR-0047) loop their story, so a scan could catch a label
  // mid-fade. With reduced motion they hold their poster frame: check the colours at rest.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.ss-stage')].every((s) => s.hasAttribute('data-still')),
  );
  let axe = new AxeBuilder({ page }).withTags(WCAG_22_AA);
  if (include) axe = axe.include(include);
  const results = await axe.analyze();
  expect(
    results.violations.map(
      (v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.map((n) => n.target).join(', ')}`,
    ),
  ).toEqual([]);
}

test('the home page has no serious or critical axe violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  const blocking = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(
    blocking.map(
      (v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.map((n) => n.target).join(', ')}`,
    ),
  ).toEqual([]);
});

// WCAG 2.2 Level AA (ADR-0039): every section and every footer dialog, in System mode on a
// light and a dark device (Workshop), and in Blueprint (whose old saved value means dark mode).
// themes.spec.ts checks colour contrast in every Theme and Mode (ADR-0057).
for (const [label, colorScheme, theme] of [
  ['light', 'light', null],
  ['dark', 'dark', null],
  ['Blueprint', 'light', 'blueprint'],
] as const) {
  test.describe(`WCAG 2.2 AA, ${label} theme`, () => {
    test.use({ colorScheme });
    if (theme)
      test.beforeEach(async ({ page }) => {
        await page.addInitScript((t) => localStorage.setItem('sparkbench.theme', t), theme);
      });

    for (const path of ['/', '/missions', '/lessons', '/quiz', '/library', '/settings']) {
      test(`${path} has no violations`, async ({ page }) => {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
        await expect(page.getByRole('status').filter({ hasText: 'Loading' })).toHaveCount(0);
        await expectNoViolations(page);
      });
    }

    test('the footer dialogs have no violations', async ({ page }) => {
      await page.goto('/library');
      for (const name of [
        'Privacy Policy',
        'Terms and Conditions',
        'Cookie Policy',
        'Accessibility',
        /^Version: /,
      ]) {
        await page.getByRole('contentinfo').getByRole('button', { name }).click();
        const dialog = page.getByRole('dialog');
        await expect(dialog.getByRole('region')).not.toContainText('Loading');
        // Colours are checked once the dialog has finished fading in.
        await dialog.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        await expectNoViolations(page, 'dialog');
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
      }
    });

    test('the Help menu and its Keyboard controls dialog have no violations (ADR-0116)', async ({
      page,
    }) => {
      await page.goto('/library');
      await page.getByTestId('help-button').click();
      await expectNoViolations(page, '#help-menu');
      await page.getByTestId('help-keys').click();
      const dialog = page.getByRole('dialog');
      await dialog.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      await expectNoViolations(page, 'dialog');
    });

    test('the Templates picker has no violations (#97)', async ({ page }) => {
      await page.goto('/');
      await page.getByTestId('templates-button').click();
      const dialog = page.getByTestId('templates-dialog');
      await expect(dialog.locator('li[data-template]')).toHaveCount(TEMPLATE_COUNT);
      await dialog.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      await expectNoViolations(page, '[data-testid="templates-dialog"]');
    });
  });
}

test('the page reflows at 320 CSS px without scrolling sideways (WCAG 1.4.10)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ['/lessons', '/library']) {
    await page.goto(path);
    await expect(page.getByRole('contentinfo')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('every footer control is at least 24 × 24 CSS px (WCAG 2.5.8)', async ({ page }) => {
  // A content page: it ends with the footer at every width (ADR-0116).
  await page.goto('/library');
  const controls = page.getByRole('contentinfo').locator('a, button');
  expect(await controls.count()).toBe(6);
  for (const control of await controls.all()) {
    const box = (await control.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(24);
    expect(box.width).toBeGreaterThanOrEqual(24);
  }
});

/**
 * Touch targets on a phone (#106, WCAG 2.5.8): every visible control is at
 * least 24 × 24 CSS px, counting the label a checkbox or radio sits in, or
 * is spaced so a 24 px circle on it touches no other target.
 */
test.describe('touch targets on a phone (#106)', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true });

  const undersized = (page: Page) =>
    page.evaluate(() => {
      const selector =
        'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=switch], [role=checkbox], [role=radio], [role=slider], [tabindex]:not([tabindex="-1"])';
      const targets = [...document.querySelectorAll<HTMLElement>(selector)].filter((e) => {
        const r = e.getBoundingClientRect();
        const style = getComputedStyle(e);
        return (
          r.width > 0 &&
          r.height > 0 &&
          style.visibility !== 'hidden' &&
          e.tagName !== 'CANVAS' &&
          !e.closest('[aria-hidden=true], [inert]') &&
          // Links inside a sentence are exempt (WCAG 2.5.8 "inline").
          !(e.tagName === 'A' && style.display === 'inline' && e.closest('p, li'))
        );
      });
      const boxes = targets.map((e) => {
        const own = e.getBoundingClientRect();
        const label = e.closest('label')?.getBoundingClientRect();
        return label && label.width >= own.width && label.height >= own.height ? label : own;
      });
      const small = (r: DOMRect) => r.width < 24 || r.height < 24;
      return targets.flatMap((e, i) => {
        const r = boxes[i]!;
        if (!small(r)) return [];
        const cx = r.x + r.width / 2;
        const cy = r.y + r.height / 2;
        const spaced = boxes.every((o, j) => {
          if (j === i) return true;
          if (small(o))
            return Math.hypot(cx - (o.x + o.width / 2), cy - (o.y + o.height / 2)) >= 24;
          const dx = Math.max(o.x - cx, 0, cx - o.right);
          const dy = Math.max(o.y - cy, 0, cy - o.bottom);
          return Math.hypot(dx, dy) >= 12;
        });
        if (spaced) return [];
        const name = e.getAttribute('aria-label') ?? e.textContent?.trim() ?? '';
        return [
          `${e.tagName.toLowerCase()} "${name.slice(0, 40)}" ${Math.round(r.width)}×${Math.round(r.height)}`,
        ];
      });
    });

  for (const path of ['/', '/missions', '/lessons', '/quiz', '/library', '/settings']) {
    test(`${path} has no undersized targets`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
      await expect(page.getByRole('status').filter({ hasText: 'Loading' })).toHaveCount(0);
      expect(await undersized(page)).toEqual([]);
    });
  }

  test('an open Mission, Lesson, Quiz and the Templates picker have no undersized targets', async ({
    page,
  }) => {
    await page.goto('/missions');
    await reveal(page, '[data-mission="light-an-led"]');
    await page.locator('[data-mission="light-an-led"]').getByTestId('mission-start').click();
    await expect(page.getByTestId('mission-panel')).toBeVisible();
    expect(await undersized(page)).toEqual([]);

    await page.goto('/lessons');
    await reveal(page, '[data-lesson="ohms-law"]');
    await page.locator('[data-lesson="ohms-law"]').click();
    await expect(page.getByRole('tab').first()).toBeVisible();
    expect(await undersized(page)).toEqual([]);

    await page.goto('/quiz');
    await reveal(page, '[data-quiz="find-the-part"]');
    await page.locator('[data-quiz="find-the-part"]').click();
    await expect(page.getByRole('heading', { level: 1, name: 'Find the part' })).toBeVisible();
    expect(await undersized(page)).toEqual([]);

    await page.goto('/');
    await page.getByTestId('templates-button').click();
    await expect(page.getByTestId('templates-dialog').locator('li[data-template]')).toHaveCount(
      TEMPLATE_COUNT,
    );
    expect(await undersized(page)).toEqual([]);
  });
});
