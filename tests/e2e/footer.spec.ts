import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { choose } from './helpers';

const { version } = JSON.parse(
  readFileSync(resolve(import.meta.dirname, '../../package.json'), 'utf8'),
) as { version: string };

const policies = [
  { button: 'Privacy Policy', title: 'Privacy Policy', text: 'runs entirely in your browser' },
  { button: 'Terms and Conditions', title: 'Terms and Conditions', text: 'No warranty' },
  { button: 'Cookie Policy', title: 'Cookie Policy', text: 'sets no cookies at all' },
  { button: 'Accessibility', title: 'Accessibility Statement', text: 'WCAG) 2.2' },
];

test.describe('site footer (ADR-0039, ADR-0116)', () => {
  test('ends every content page, and scrolls with it', async ({ page }) => {
    for (const path of ['/missions', '/lessons', '/quiz', '/library', '/settings']) {
      await page.goto(path);
      // The page loads its content on demand: let it arrive before scrolling to its end.
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByRole('status').filter({ hasText: 'Loading' })).toHaveCount(0);
      const footer = page.getByRole('contentinfo');
      // Not pinned: at the end of the page, so not on screen until the page is scrolled.
      await expect(footer).toBeVisible();
      await page.locator('.scroller').evaluate((e) => e.scrollTo(0, e.scrollHeight));
      await expect(footer).toBeInViewport();
      const box = (await footer.boundingBox())!;
      const viewport = page.viewportSize()!;
      // At the foot of the screen once scrolled to the end (within a pixel of scroll rounding).
      expect(Math.abs(box.y + box.height - viewport.height), path).toBeLessThanOrEqual(1);
    }
  });

  test('is pinned under the Bench on wide screens', async ({ page }) => {
    test.skip(page.viewportSize()!.width < 768, 'Phones keep the footer in the Help menu');
    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    await expect(footer).toBeVisible();
    const box = (await footer.boundingBox())!;
    expect(Math.round(box.y + box.height)).toBe(page.viewportSize()!.height);
  });

  test('credits the design with a link to the source that opens in a new tab', async ({ page }) => {
    await page.goto('/library');
    const link = page
      .getByRole('navigation', { name: 'About Sparkbench' })
      .getByRole('link', { name: /Website design/ });
    await expect(link).toHaveAttribute('href', 'https://github.com/adrianeyre/sparkbench');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAccessibleName(/opens in a new tab/);
  });

  test("shows package.json's version, which opens the changelog", async ({ page }) => {
    await page.goto('/library');
    const button = page.getByRole('button', {
      name: new RegExp(`^Version: ${version.replace(/\./g, '\\.')}\\s*, changelog$`),
    });
    await button.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Changelog' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('semantic-release');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
  });

  for (const policy of policies) {
    test(`opens the ${policy.title} in a modal dialog`, async ({ page }) => {
      await page.goto('/library');
      const opener = page.getByRole('contentinfo').getByRole('button', { name: policy.button });
      await expect(opener).toHaveAttribute('aria-haspopup', 'dialog');
      // From the keyboard, so focus has somewhere to go back to in every engine.
      await opener.focus();
      await page.keyboard.press('Enter');
      const dialog = page.getByRole('dialog', { name: policy.title });
      await expect(dialog).toBeVisible();
      await expect(dialog).toContainText(policy.text);
      // Focus starts on the close button, inside the dialog.
      await expect(dialog.getByRole('button', { name: `Close ${policy.title}` })).toBeFocused();
      // The page behind is inert while it is open.
      expect(
        await page.evaluate(
          () => document.querySelector('dialog[open]')?.matches(':modal') ?? false,
        ),
      ).toBe(true);
      await dialog.getByRole('button', { name: 'Close', exact: true }).click();
      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();
    });
  }

  test('keeps focus inside the open dialog', async ({ page }) => {
    await page.goto('/library');
    await page.getByRole('button', { name: 'Privacy Policy' }).click();
    const dialog = page.getByRole('dialog', { name: 'Privacy Policy' });
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      expect(
        await page.evaluate(
          () =>
            document.activeElement?.closest('dialog') !== null ||
            document.activeElement === document.body,
        ),
      ).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('closes when the backdrop is clicked', async ({ page }) => {
    await page.goto('/library');
    await page.getByRole('button', { name: 'Cookie Policy' }).click();
    const dialog = page.getByRole('dialog', { name: 'Cookie Policy' });
    await expect(dialog).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(dialog).toBeHidden();
  });

  test('speaks the reader’s language', async ({ page }) => {
    await page.goto('/library');
    await choose(page.getByLabel('Language'), 'de');
    await page.getByRole('button', { name: 'Datenschutzerklärung' }).click();
    const dialog = page.getByRole('dialog', { name: 'Datenschutzerklärung' });
    await expect(dialog).toContainText('läuft vollständig in deinem Browser');
    await expect(dialog.getByRole('button', { name: 'Schließen', exact: true })).toBeVisible();
  });

  test('is not shown in the Embed view, which sits inside another site', async ({ page }) => {
    await page.goto('/embed');
    await expect(page.getByTestId('site-footer')).toHaveCount(0);
  });
});

test.describe('on a phone (ADR-0116)', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the Bench has no footer, and Help holds its links', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('site-footer')).toHaveCount(0);
    await page.getByTestId('help-button').click();
    const about = page.getByTestId('help-about');
    await expect(about.getByRole('link', { name: /Website design/ })).toHaveAttribute(
      'href',
      'https://github.com/adrianeyre/sparkbench',
    );
    for (const policy of policies) {
      await expect(about.getByRole('button', { name: policy.button })).toBeVisible();
    }
    await about.getByRole('button', { name: 'Privacy Policy' }).click();
    const dialog = page.getByRole('dialog', { name: 'Privacy Policy' });
    await expect(dialog).toContainText('runs entirely in your browser');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    // Focus goes back to Help, the menu's button.
    await expect(page.getByTestId('help-button')).toBeFocused();
  });

  test('content pages still end with the footer', async ({ page }) => {
    await page.goto('/missions');
    await expect(page.getByTestId('site-footer')).toHaveCount(1);
  });
});

test.describe('Help menu (ADR-0116)', () => {
  test('opens the keyboard controls in a dialog', async ({ page }) => {
    await page.goto('/library');
    await page.getByTestId('help-button').click();
    // On a wide screen the footer is on the page, so Help doesn't repeat its links.
    if (page.viewportSize()!.width >= 768)
      await expect(page.getByTestId('help-about')).toHaveCount(0);
    await page.getByTestId('help-keys').click();
    const dialog = page.getByRole('dialog', { name: /Keyboard controls/ });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByTestId('help-keys-list').getByRole('listitem')).toHaveCount(17);
    await expect(dialog).toContainText('Space: Run or Pause');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId('help-button')).toBeFocused();
  });
});
