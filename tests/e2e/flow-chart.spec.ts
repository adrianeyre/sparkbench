import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun, runState, selectInList } from './circuits';
import {
  choose,
  componentIn,
  expectNoSeriousAxeViolations,
  loadParts,
  reveal,
  waitForBench,
} from './helpers';

/**
 * The Flow chart of a Program (#189): a tab in the Code panel, drawn from the
 * Program, with the running block highlighted during a Run.
 */

/** The Board on the breadboard, D13 in column 10 (see microcontroller.spec.ts). */
const NEAR = ['D13', '3V3', '', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', '', '', '5V', '', 'GND', 'VIN'];
const FAR = [
  'D12',
  'D11',
  'D10',
  'D9',
  'D8',
  'D7',
  'D6',
  'D5',
  'D4',
  'D3',
  'D2',
  'GND2',
  '',
  'D0',
  'D1',
];

function board(program?: string) {
  const pins: Record<string, string> = {};
  NEAR.forEach((p, i) => p && (pins[p] = `d${10 + i}`));
  FAR.forEach((p, i) => p && (pins[p] = `h${10 + i}`));
  const component = componentIn('mcu', 'microcontroller', pins);
  return program === undefined ? component : { ...component, program };
}

/** Blink with short delays, so a slow Run moves between blocks several times a second. */
const QUICK_BLINK = `void setup() {
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, HIGH);
  delay(40);
  digitalWrite(13, LOW);
  delay(40);
}
`;

async function openFlowChart(page: Page, program?: string): Promise<void> {
  await openWithHooks(page);
  await loadParts(page, { components: [board(program)] });
  await selectInList(page, 'mcu');
  await page.getByTestId('code-tab-flow').click();
  await expect(page.getByTestId('flow-chart')).toBeVisible();
}

const flowBlocks = (page: Page) => page.getByTestId('flow-block');

/** The line of the highlighted block, or null when none is. */
const runningLine = (page: Page) =>
  page.evaluate(
    () =>
      document
        .querySelector('[data-testid="flow-block"][data-running]')
        ?.getAttribute('data-line') ?? null,
  );

test.describe('Flow chart (#189)', () => {
  test('[e2e] opening the Flow chart tab for the blink example shows setup and loop charts', async ({
    page,
  }) => {
    await openWithHooks(page);
    await loadParts(page, { components: [board()] });
    await selectInList(page, 'mcu');
    await choose(page.getByTestId('code-example-select'), 'blink');
    await page.getByTestId('code-example-open').click();
    await expect(page.getByTestId('code-panel')).toBeVisible();

    // The chart is its own lazy chunk, loaded when the tab is first opened.
    const flowChunks = () =>
      page.evaluate(() =>
        performance
          .getEntriesByType('resource')
          .map((e) => e.name)
          .filter((n) => /\/FlowChartView-[\w-]+\.js$/.test(n)),
      );
    expect(await flowChunks()).toEqual([]);
    await page.getByTestId('code-tab-flow').click();
    await expect(page.getByTestId('code-tab-flow')).toHaveAttribute('aria-selected', 'true');

    const setup = page.getByTestId('flow-chart-setup');
    const loop = page.getByTestId('flow-chart-loop');
    await expect(setup.getByRole('heading', { name: /setup\(\)/ })).toBeVisible();
    await expect(loop.getByRole('heading', { name: /loop\(\)/ })).toBeVisible();
    await expect(setup.getByTestId('flow-block')).toHaveText([/pinMode\(13, OUTPUT\);/]);
    await expect(loop.getByTestId('flow-block')).toHaveText([
      /digitalWrite\(13, HIGH\);/,
      /delay\(500\);/,
      /digitalWrite\(13, LOW\);/,
      /delay\(500\);/,
    ]);
    expect((await flowChunks()).length).toBeGreaterThan(0);

    // A Program that doesn't compile shows its error instead.
    await page.getByTestId('code-tab-code').click();
    await page.getByTestId('code-editor-content').click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.insertText('void setup() {\n  pinMode(13, OUTPUT)\n}\nvoid loop() {}\n');
    await page.getByTestId('code-tab-flow').click();
    await expect(page.getByTestId('flow-chart-error')).toContainText(/Line 3/);
    await expect(flowBlocks(page)).toHaveCount(0);
  });

  test('[e2e] during a Run at a slow Time scale the highlighted block changes as the Program runs', async ({
    page,
  }) => {
    await openFlowChart(page, QUICK_BLINK);
    expect(await runningLine(page)).toBeNull();
    await choose(
      page
        .getByRole('toolbar', { name: 'Run controls' })
        .getByRole('combobox', { name: 'Time scale' }),
      '0.1',
    );
    await pressRun(page);
    await expect.poll(() => runState(page)).toBe('running');

    // delay(40) at 0.1× is 400 ms a block: the highlight moves between lines 6 and 8.
    const seen = new Set<string>();
    await expect
      .poll(
        async () => {
          const line = await runningLine(page);
          if (line) seen.add(line);
          return [...seen].sort();
        },
        { timeout: 15_000, intervals: [50] },
      )
      .toEqual(expect.arrayContaining(['6', '8']));
    // The highlighted block says so in words, not only colour.
    const running = page.locator('[data-testid="flow-block"][data-running]');
    await expect(running).toHaveCount(1);
    await expect(running).toContainText('Running');
    await expect(running).toHaveAttribute('aria-current', 'step');
    await expect(running).toHaveAccessibleName(/Running now/);
  });

  test('[e2e] clicking a block selects its lines in the editor', async ({ page }) => {
    await openFlowChart(page, QUICK_BLINK);
    await page.getByTestId('flow-chart-loop').getByTestId('flow-block').nth(2).click();
    // The Code tab opens with line 7 selected.
    await expect(page.getByTestId('code-tab-code')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('code-editor-content')).toBeFocused();
    await expect
      .poll(() => page.evaluate(() => document.getSelection()?.toString().trim()))
      .toBe('digitalWrite(13, LOW);');
  });

  test('[e2e] the chart can be explored with a keyboard and screen reader, and meets WCAG 2.2 AA contrast in every Theme', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    // Colours are checked at rest: with reduced motion nothing fades between Themes.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openWithHooks(page);
    await loadParts(page, {
      components: [
        board(`int count = 0;
void flash() {
  digitalWrite(13, HIGH);
  delay(40);
  digitalWrite(13, LOW);
}
void setup() {
  pinMode(13, OUTPUT);
}
void loop() {
  if (count < 3) {
    flash();
  } else {
    delay(40);
  }
  for (int i = 0; i < 2; i++) count++;
}
`),
      ],
    });
    await selectInList(page, 'mcu');

    // The tabs: Tab to the selected one, arrow keys to move.
    await page.getByTestId('code-tab-code').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('code-tab-flow')).toBeFocused();
    await expect(page.getByTestId('code-tab-flow')).toHaveAttribute('aria-selected', 'true');

    // Tab into the chart: each block is a button named by its text equivalent.
    const first = flowBlocks(page).first();
    await expect(first).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(first).toBeFocused();
    await expect(first).toHaveAccessibleName('Line 8: pinMode(13, OUTPUT);');
    const decision = page.getByRole('button', { name: 'Line 11, decision: if (count < 3)' });
    await expect(decision).toBeVisible();
    await expect(
      page.getByRole('button', { name: /^Line 16, loop: for \(int i = 0/ }),
    ).toBeVisible();
    // Branches are labelled groups.
    await expect(page.getByRole('group', { name: 'Yes', exact: true })).toBeVisible();
    await expect(page.getByRole('group', { name: 'No', exact: true })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Yes: do this, then test again' })).toBeVisible();

    // A call opens to its function's chart from the keyboard.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const open = page.getByRole('button', { name: 'Open flash()' });
    await expect(open).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Close flash()' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    const inside = page.getByRole('region', { name: 'Inside flash()' });
    await expect(inside.getByTestId('flow-block')).toHaveCount(3);

    // Enter on a block selects its lines.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('code-editor-content')).toBeFocused();
    await page.getByTestId('code-tab-flow').click();

    // A Run highlights blocks; pause with one lit and check every Theme and Mode.
    await pressRun(page);
    await expect.poll(() => runningLine(page), { timeout: 15_000 }).not.toBeNull();
    await page.getByTestId('run-toggle').click();
    await expect.poll(() => runState(page)).toBe('paused');
    await expect(page.locator('[data-testid="flow-block"][data-running]')).toHaveCount(1);

    const scan = () => new AxeBuilder({ page }).include('[data-testid="code-panel"]').analyze();
    await expectNoSeriousAxeViolations(await scan());
    for (const theme of ['workshop', 'blueprint', 'circuit', 'copper', 'ultraviolet', 'graphite']) {
      for (const mode of ['light', 'dark']) {
        await page.evaluate(
          ([t, m]) => {
            document.documentElement.dataset.theme = t;
            document.documentElement.dataset.mode = m;
          },
          [theme, mode],
        );
        const results = await new AxeBuilder({ page })
          .include('[data-testid="flow-chart"]')
          .withRules(['color-contrast'])
          .analyze();
        expect(
          results.violations.flatMap((v) =>
            v.nodes.map((n) => `${theme}/${mode}: ${n.target.join(' ')}`),
          ),
        ).toEqual([]);
      }
    }
  });

  test("works in Exam mode: it draws the learner's own Program and highlights during a Run", async ({
    page,
  }) => {
    await page.goto('/missions?test-hooks');
    const toggle = page.getByTestId('exam-toggle');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await reveal(page, '[data-mission="light-an-led"]');
    await page.locator('[data-mission="light-an-led"]').getByTestId('mission-start').click();
    await expect(page.getByTestId('mission-mode')).toHaveText('Exam mode: no hints');
    await waitForBench(page);
    await page.waitForFunction(() => window.__sparkbenchSim !== undefined);

    await loadParts(page, { components: [board(QUICK_BLINK)] });
    await selectInList(page, 'mcu');
    await page.getByTestId('code-tab-flow').click();
    await expect(page.getByTestId('flow-chart-setup')).toBeVisible();
    await expect(page.getByTestId('flow-chart-loop').getByTestId('flow-block')).toHaveCount(4);

    await pressRun(page);
    await expect.poll(() => runningLine(page), { timeout: 15_000 }).not.toBeNull();
    await expect(page.getByTestId('mission-mode')).toHaveText('Exam mode: no hints');
  });
});
