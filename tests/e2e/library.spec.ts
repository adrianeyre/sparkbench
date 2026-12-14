import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { waitForBench, choose, hasWebGL } from './helpers';

/** Datasheet cards, the Components index and the compare table (#79). */

async function openLibrary(page: Page) {
  await page.goto('/library');
  await expect(page.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible();
  await expect(page.getByTestId('compare-table')).toBeVisible();
}

const entry = (page: Page, id: string) =>
  page.locator(`[data-testid="index-entry"][data-definition="${id}"]`);

test.describe('datasheet cards (#79)', () => {
  test('the resistor card decodes the bands entered', async ({ page }) => {
    await openLibrary(page);
    const resistor = entry(page, 'resistor');
    const toggle = resistor.getByRole('button', { name: 'Datasheet' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const card = resistor.getByTestId('datasheet');
    await expect(card.getByRole('img', { name: /Pinout of the Resistor/ })).toBeVisible();
    await expect(card.getByText('Maximum power')).toBeVisible();

    const decoder = card.getByTestId('colour-decoder');
    const value = decoder.getByTestId('decoded-value');
    await expect(value).toHaveText('220 Ω ±5%');
    // Yellow, violet, red, gold: 4.7 kΩ ±5%.
    await choose(decoder.getByLabel('First band (first digit)'), 'yellow');
    await choose(decoder.getByLabel('Second band (second digit)'), 'violet');
    await choose(decoder.getByLabel('Third band (multiplier)'), 'red');
    await expect(value).toHaveText('4.7 kΩ ±5%');
    await choose(decoder.getByLabel('Fourth band (tolerance)'), 'silver');
    await expect(value).toHaveText('4.7 kΩ ±10%');
  });

  test('only the resistor card has a colour-band decoder', async ({ page }) => {
    await openLibrary(page);
    const led = entry(page, 'led');
    await led.getByRole('button', { name: 'Datasheet' }).click();
    await expect(led.getByTestId('datasheet')).toBeVisible();
    await expect(led.getByTestId('colour-decoder')).toHaveCount(0);
  });

  test('index entries link to the Lessons that use the Component', async ({ page }) => {
    await openLibrary(page);
    const button = entry(page, 'push-button');
    const link = button.getByRole('link', { name: /push button/i }).first();
    await link.click();
    await expect(page).toHaveURL(/\/lessons$/);
    await expect(page.getByRole('heading', { level: 1, name: /push button/i })).toBeVisible();
  });
});

test.describe('placing from the Library (#79)', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Drives the 3D Bench');

  test("'Place on Bench' from the index starts placing the Component on the Bench", async ({
    page,
  }) => {
    await openLibrary(page);
    test.skip(!(await hasWebGL(page)), 'Placing needs the 3D Bench');
    await entry(page, 'led').getByRole('button', { name: 'Place on Bench' }).click();
    await expect(page).toHaveURL(/\/$/);
    await waitForBench(page);
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.placing())).toBe(true);
    await expect(page.getByRole('status').filter({ hasText: 'Placing LED' })).toBeVisible();
    await expect(page.locator('canvas.bench-canvas')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect
      .poll(() =>
        page.evaluate(() => window.__sparkbench!.circuit().components.map((c) => c.definitionId)),
      )
      .toEqual(['led']);
  });

  test('choosing a row in the compare table places that Component', async ({ page }) => {
    await openLibrary(page);
    test.skip(!(await hasWebGL(page)), 'Placing needs the 3D Bench');
    await page
      .getByTestId('compare-table')
      .locator('tr[data-definition="resistor"] td')
      .first()
      .click();
    await waitForBench(page);
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.placing())).toBe(true);
    await page.keyboard.press('Enter');
    await expect
      .poll(() =>
        page.evaluate(() => window.__sparkbench!.circuit().components.map((c) => c.definitionId)),
      )
      .toEqual(['resistor']);
  });
});

test.describe('compare table (#79)', () => {
  test('search filters the rows by name', async ({ page }) => {
    await openLibrary(page);
    const table = page.getByTestId('compare-table');
    const rows = table.locator('tbody tr');
    const total = await rows.count();
    expect(total).toBeGreaterThan(30);
    await page.getByLabel('Search by name').fill('diode');
    await expect(rows).toHaveCount(21);
    await expect(table.getByRole('rowheader')).toHaveText([
      'Diode',
      'Fast recovery diode (UF4007)',
      'Germanium diode (1N34A)',
      'Laser diode (650 nm, 5 mW)',
      'Photodiode (BPW34)',
      'Rectifier diode (1N4004)',
      'Rectifier diode (1N4007)',
      'Rectifier diode (1N5408)',
      'Schottky diode (1N5819)',
      'Schottky diode (1N5822)',
      'Signal diode (1N914)',
      'Small Schottky diode (BAT85)',
      'TVS diode (15 V)',
      'Varactor diode (BB910)',
      'Zener diode',
      'Zener diode (12 V)',
      'Zener diode (3.3 V)',
      'Zener diode (4.7 V)',
      'Zener diode (5.1 V)',
      'Zener diode (6.2 V)',
      'Zener diode (9.1 V)',
    ]);
    await expect(page.getByTestId('compare-count')).toHaveText(`Showing 21 of ${total} Components`);
    await page.getByLabel('Search by name').fill('nothing like this');
    await expect(rows).toHaveCount(0);
    await expect(page.getByText('No Component matches')).toBeVisible();
  });

  test('has column and row headers, sorts by keyboard and is navigable with the keyboard', async ({
    page,
  }) => {
    await openLibrary(page);
    const table = page.getByTestId('compare-table');
    await expect(table.locator('caption')).toHaveText(/Key specs of every Component/);
    const headers = table.getByRole('columnheader');
    await expect(headers).toHaveCount(7);
    for (const name of ['Name', 'Group', 'Pins', 'Max current', 'Max voltage', 'Max power'])
      await expect(table.getByRole('columnheader', { name })).toHaveAttribute('scope', 'col');
    await expect(table.getByRole('rowheader').first()).toHaveAttribute('scope', 'row');
    const nameHeader = table.getByRole('columnheader', { name: 'Name' });
    await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');

    // Keyboard only: from the search box, Tab reaches the first sort button.
    await page.getByLabel('Search by name').focus();
    await page.keyboard.press('Tab');
    await expect(table.getByRole('button', { name: 'Name' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(nameHeader).toHaveAttribute('aria-sort', 'descending');

    // Sort by Pins: most Pins last when ascending.
    const pins = table.getByRole('button', { name: 'Pins' });
    await pins.focus();
    await page.keyboard.press('Enter');
    await expect(table.getByRole('columnheader', { name: 'Pins' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    await expect(nameHeader).not.toHaveAttribute('aria-sort', /.+/);
    await expect(table.getByRole('rowheader').first()).toHaveText('IR remote');
    await expect(table.getByRole('rowheader').last()).toHaveText('Due-style board (SAM3X8E)');

    // Up and down arrows move between the rows' Place on Bench buttons.
    const place = table.getByRole('button', { name: 'Place on Bench' });
    await place.first().focus();
    await page.keyboard.press('ArrowDown');
    await expect(place.nth(1)).toBeFocused();
    await page.keyboard.press('End');
    await expect(place.last()).toBeFocused();
    await page.keyboard.press('Home');
    await expect(place.first()).toBeFocused();
  });

  test('the Library has no serious or critical axe violations', async ({ page }) => {
    await openLibrary(page);
    await entry(page, 'resistor').getByRole('button', { name: 'Datasheet' }).click();
    await expect(entry(page, 'resistor').getByTestId('colour-decoder')).toBeVisible();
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
});

test.describe('Library on a phone (#79)', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test('no horizontal page scroll at 360 px, with a datasheet open', async ({ page }) => {
    await openLibrary(page);
    await entry(page, 'op-amp').getByRole('button', { name: 'Datasheet' }).click();
    await entry(page, 'resistor').getByRole('button', { name: 'Datasheet' }).click();
    await expect(entry(page, 'resistor').getByTestId('colour-decoder')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
