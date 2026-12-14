/**
 * `pnpm models:sheet [--only id,id] [--out dir] [--port n]`: the model audit
 * contact sheet (#266, ADR-0101). Starts a private Vite dev server, opens
 * `scripts/model-sheet/index.html` in headless, muted Chromium and renders every
 * Catalogue entry at the Bench's closest zoom (highest Quality level), framed
 * whole, and as its parts-drawer thumbnail. Writes, under `--out`
 * (default `test-results/model-sheet`):
 *
 * - `index.html`: the sheet, grouped by drawer group, with each entry's
 *   triangle count and draw calls at each Quality level, flagging any over budget;
 * - `models.json`: the same figures, for scripts;
 * - `images/<id>-close.png`, `-whole.png`, `-thumb.png`;
 * - `groups/<group>-<n>.png`: each drawer group's entries a dozen at a time, for review.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

interface Cost {
  readonly drawCalls: number;
  readonly triangles: number;
}
interface Report {
  readonly id: string;
  readonly levels: { readonly low: Cost; readonly medium: Cost; readonly high: Cost };
  readonly lowFar: Cost;
  readonly budget: Cost;
  readonly overBudget: readonly string[];
}
interface Entry {
  readonly id: string;
  readonly category: string;
  readonly group: string;
  readonly kind: string;
}
interface Pictures {
  readonly close: string;
  readonly whole: string;
  readonly thumb: string;
  readonly report: Report;
}
interface Hooks {
  readonly backend: string;
  entries(): Entry[];
  render(id: string): Promise<Pictures>;
}

/** The drawer's group order (PartsDrawer.svelte). */
const GROUP_ORDER = [
  'power',
  'passives',
  'semiconductors',
  'ics',
  'logic',
  'indicators',
  'switches',
  'sensors',
  'actuators',
  'audio',
  'microcontrollers',
  'household',
];

const { values } = parseArgs({
  options: {
    only: { type: 'string' },
    out: { type: 'string', default: 'test-results/model-sheet' },
    // Not the e2e port or the dev port: other checkouts share those.
    port: { type: 'string', default: '5297' },
  },
});
const out = resolve(values.out);
const only = values.only ? new Set(values.only.split(',').map((s) => s.trim())) : null;
mkdirSync(join(out, 'images'), { recursive: true });
mkdirSync(join(out, 'groups'), { recursive: true });

const server = await createServer({
  configFile: resolve('vite.config.ts'),
  server: { port: Number(values.port), strictPort: true },
  logLevel: 'warn',
});
await server.listen();
const browser = await chromium.launch({
  args: [
    '--enable-unsafe-webgpu',
    '--enable-features=Vulkan',
    '--use-angle=default',
    '--mute-audio',
  ],
});

/** Entries in each review picture of `groups/`. */
const PAGE = 12;

const png = (url: string) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
const escape = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

try {
  const page = await browser.newPage({ viewport: { width: 800, height: 800 } });
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.goto(`http://localhost:${values.port}/scripts/model-sheet/index.html`);
  await page.waitForFunction(
    () => document.body.dataset.ready || document.body.dataset.error,
    null,
    {
      timeout: 120_000,
    },
  );
  const error = await page.evaluate(() => document.body.dataset.error);
  if (error) throw new Error(error);
  const backend = await page.evaluate(
    () => (window as unknown as { __modelSheet: Hooks }).__modelSheet.backend,
  );
  const entries = (
    await page.evaluate(() => (window as unknown as { __modelSheet: Hooks }).__modelSheet.entries())
  ).filter((e) => !only || only.has(e.id));
  console.log(`Rendering ${entries.length} Catalogue entries (${backend})`);

  const reports: (Entry & Report)[] = [];
  for (const [i, entry] of entries.entries()) {
    const pictures = await page.evaluate(
      (id) => (window as unknown as { __modelSheet: Hooks }).__modelSheet.render(id),
      entry.id,
    );
    for (const view of ['close', 'whole', 'thumb'] as const)
      writeFileSync(join(out, 'images', `${entry.id}-${view}.png`), png(pictures[view]));
    reports.push({ ...entry, ...pictures.report });
    if ((i + 1) % 25 === 0) console.log(`  ${i + 1} / ${entries.length}`);
  }
  writeFileSync(join(out, 'models.json'), `${JSON.stringify(reports, null, 2)}\n`);

  const groups = [...new Set(reports.map((r) => r.group))].sort(
    (a, b) => GROUP_ORDER.indexOf(a) - GROUP_ORDER.indexOf(b),
  );
  const cost = (c: Cost) => `${c.triangles.toLocaleString('en-GB')} ▲ · ${c.drawCalls} draws`;
  const card = (r: Entry & Report) => {
    const over = r.overBudget.length > 0;
    return `<figure class="${over ? 'over' : ''}" id="${r.id}">
  <div class="views">
    <img src="images/${r.id}-close.png" alt="${r.id} at the closest zoom" width="256" height="256">
    <img src="images/${r.id}-whole.png" alt="${r.id} framed whole" width="256" height="256">
    <img class="thumb" src="images/${r.id}-thumb.png" alt="${r.id} drawer thumbnail" width="96" height="96">
  </div>
  <figcaption><b>${escape(r.id)}</b> <span>${escape(r.category)} · ${escape(r.kind)}</span>
    <table>
      <tr><th>high</th><td>${cost(r.levels.high)}</td></tr>
      <tr><th>medium</th><td>${cost(r.levels.medium)}</td></tr>
      <tr><th>low</th><td>${cost(r.levels.low)}${over ? ` <strong>over budget (${r.overBudget.join(', ')})</strong>` : ''}</td></tr>
      <tr><th>low, far</th><td>${cost(r.lowFar)}</td></tr>
    </table>
  </figcaption>
</figure>`;
  };
  const overCount = reports.filter((r) => r.overBudget.length > 0).length;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Part model audit sheet</title>
<style>
body { font: 13px/1.4 system-ui, sans-serif; margin: 16px; background: #f4f5f7; color: #1b1d21; }
h2 { margin: 24px 0 8px; }
section { display: grid; grid-template-columns: repeat(auto-fill, minmax(620px, 1fr)); gap: 12px; }
figure { margin: 0; background: #fff; border: 1px solid #d5d8de; border-radius: 6px; padding: 8px; }
figure.over { border-color: #c62828; box-shadow: 0 0 0 2px #c6282855; }
.views { display: flex; gap: 6px; align-items: flex-start; }
.views img { border-radius: 4px; }
figcaption span { color: #5a606b; }
table { border-collapse: collapse; margin-top: 4px; }
th { text-align: left; padding-right: 8px; font-weight: 600; color: #5a606b; }
strong { color: #c62828; }
</style></head><body>
<h1>Part model audit sheet</h1>
<p>${reports.length} Catalogue entries, rendered on ${backend}. Close-up: the Bench's closest zoom (${'30'} mm) at the highest Quality level. Budgets apply at the lowest Quality level: ${overCount} over budget.</p>
${groups
  .map(
    (g) =>
      `<h2 id="group-${g}">${escape(g)} (${reports.filter((r) => r.group === g).length})</h2>\n<section data-group="${g}">\n${reports
        .filter((r) => r.group === g)
        .map(card)
        .join('\n')}\n</section>`,
  )
  .join('\n')}
</body></html>
`;
  writeFileSync(join(out, 'index.html'), html);

  const sheet = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await sheet.goto(`file://${join(out, 'index.html')}`, { timeout: 300_000 });
  // Each group in pages of a dozen entries, small enough to look over one at a time.
  for (const g of groups) {
    const count = reports.filter((r) => r.group === g).length;
    for (let first = 0, n = 1; first < count; first += PAGE, n += 1) {
      await sheet.evaluate(
        ({ g, first, page }) => {
          document
            .querySelectorAll<HTMLElement>(`section[data-group="${g}"] figure`)
            .forEach((f, i) => {
              f.style.display = i >= first && i < first + page ? '' : 'none';
            });
        },
        { g, first, page: PAGE },
      );
      await sheet
        .locator(`section[data-group="${g}"]`)
        .screenshot({ path: join(out, 'groups', `${g}-${n}.png`) });
    }
  }
  console.log(`Wrote ${join(out, 'index.html')}: ${overCount} over budget`);
} finally {
  await browser.close();
  await server.close();
}
