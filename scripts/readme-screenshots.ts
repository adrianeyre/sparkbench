/**
 * `node scripts/readme-screenshots.ts [url]`: retakes the README screenshots in
 * `docs/images/` from a running copy of the app (`pnpm dev` by default). Each
 * shot uses a fresh page with the tour marked as seen, so nothing covers it.
 */
import { chromium, type Browser, type Page } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:5173/';
const OUT = 'docs/images';
const DESKTOP = { width: 1280, height: 800 };

async function open(
  browser: Browser,
  options: { mode?: string; viewport?: { width: number; height: number }; scale?: number } = {},
): Promise<Page> {
  const context = await browser.newContext({
    viewport: options.viewport ?? DESKTOP,
    deviceScaleFactor: options.scale ?? 1,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.addInitScript((mode) => {
    localStorage.setItem('sparkbench.tour.seen', 'true');
    // Light or Dark (ADR-0057); the Workshop bench Theme, the default, either way.
    localStorage.setItem('sparkbench.mode', mode);
  }, options.mode ?? 'light');
  await page.goto(BASE);
  await page.waitForLoadState('networkidle');
  return page;
}

async function nav(page: Page, name: string): Promise<void> {
  await page.getByRole('navigation').getByRole('link', { name, exact: true }).first().click();
  await page.waitForTimeout(800);
}

/** The Bench running the traffic light Template, toasts dismissed. */
async function bench(page: Page): Promise<void> {
  await page.getByTestId('templates-button').click();
  const dialog = page.getByTestId('templates-dialog');
  await dialog.getByTestId('templates-search').fill('traffic light');
  await dialog.locator('li[data-template="traffic-light"]').getByRole('button').click();
  await page.waitForTimeout(1500);
  for (const dismiss of await page.getByRole('button', { name: 'Dismiss' }).all())
    await dismiss.click().catch(() => {});
  // By its test id: a name match would also find drawer entries whose descriptions say "runs".
  await page.getByTestId('run-toggle').click();
  await page.waitForTimeout(3500);
  // The "running slowly" offer is about the headless browser, not the app.
  await page
    .getByRole('button', { name: 'Not now' })
    .click({ timeout: 1000 })
    .catch(() => {});
  await page.waitForTimeout(300);
}

const browser = await chromium.launch();
try {
  let page = await open(browser);
  await bench(page);
  await page.screenshot({ path: `${OUT}/bench.png` });

  for (const [name, file] of [
    ['Missions', 'missions'],
    ['Lessons', 'lessons'],
    ['Quiz', 'quiz'],
    ['Library', 'library'],
  ] as const) {
    await nav(page, name);
    await page.screenshot({ path: `${OUT}/${file}.png` });
  }
  await page.context().close();

  page = await open(browser, { mode: 'dark' });
  await bench(page);
  await page.screenshot({ path: `${OUT}/bench-dark.png` });
  await page.context().close();

  page = await open(browser, { viewport: { width: 390, height: 844 }, scale: 2 });
  await nav(page, 'Missions');
  await page.screenshot({ path: `${OUT}/phone.png` });
  await page.context().close();
} finally {
  await browser.close();
}
console.log(`Screenshots written to ${OUT}/.`);
