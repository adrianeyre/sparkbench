/**
 * `pnpm docs:parts [--port n]`: the Component catalogue in `docs/parts/`. It has
 * a picture of every Catalogue entry's 3D model, with its name, its drawer
 * description, its full description (`content/parts/<id>/en.md`), typical use,
 * Pins and ratings, one page per drawer group, plus an index.
 *
 * It renders the models the way `pnpm models:sheet` does (ADR-0101): it starts
 * a private Vite dev server and opens `scripts/model-sheet/index.html` in
 * headless Chromium. Each model is framed whole, then re-encoded in the page as
 * a small WebP image (`docs/parts/images/<id>.webp`), so the repository stays
 * light. The words come from the app's own modules, served by the same Vite
 * server, so the catalogue says exactly what the Library and drawer say. Boards
 * (the breadboard and friends) have no Catalogue model, so their picture is the
 * parts drawer's own render of them.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium, type Page } from '@playwright/test';
import { createServer } from 'vite';

interface Fact {
  readonly label: string;
  readonly value: string;
}
interface Part {
  readonly id: string;
  readonly group: string;
  readonly groupName: string;
  readonly name: string;
  readonly description: string;
  readonly use: string | null;
  readonly pins: readonly string[];
  readonly ratings: readonly Fact[];
}

const { values } = parseArgs({
  options: {
    // Not the e2e, dev or model sheet port: other checkouts share those.
    port: { type: 'string', default: '5298' },
    size: { type: 'string', default: '320' },
    quality: { type: 'string', default: '0.82' },
  },
});

const OUT = resolve('docs/parts');
const IMAGES = join(OUT, 'images');
const SIZE = Number(values.size);
const QUALITY = Number(values.quality);

/** The drawer's group order (src/ui/library/datasheets.ts), with the Boards first. */
const GROUP_ORDER = [
  'boards',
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
  'instruments',
  'connectors',
  'household',
];

rmSync(OUT, { recursive: true, force: true });
mkdirSync(IMAGES, { recursive: true });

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

const base = `http://localhost:${values.port}`;

/** A PNG data URL, scaled to `size` square and re-encoded as WebP, in the page. */
async function toWebp(page: Page, png: string): Promise<Buffer> {
  const url = await page.evaluate(
    async ({ png, size, quality }) => {
      const image = new Image();
      image.src = png;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext('2d')!;
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, 0, 0, size, size);
      return canvas.toDataURL('image/webp', quality);
    },
    { png, size: SIZE, quality: QUALITY },
  );
  if (!url.startsWith('data:image/webp')) throw new Error('This browser cannot encode WebP');
  return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
}

/** The smallest share of a whole-model picture the model must cover, else the close view is used. */
const MIN_COVERAGE = 0.02;

/** The share of the picture that isn't the backdrop (its corner colour). */
async function coverage(page: Page, png: string): Promise<number> {
  return page.evaluate(async (png) => {
    const image = new Image();
    image.src = png;
    await image.decode();
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0, size, size);
    const { data } = context.getImageData(0, 0, size, size);
    const [r, g, b] = [data[0]!, data[1]!, data[2]!];
    let covered = 0;
    for (let i = 0; i < data.length; i += 4)
      if (Math.abs(data[i]! - r) + Math.abs(data[i + 1]! - g) + Math.abs(data[i + 2]! - b) > 30)
        covered++;
    return covered / (size * size);
  }, png);
}

/** The full description: the `## about` section of the part's English Markdown. */
function about(id: string): string {
  const file = resolve('content/parts', id, 'en.md');
  if (!existsSync(file)) return '';
  const text = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const start = text.indexOf('## about');
  const body = start === -1 ? text : text.slice(start + '## about'.length);
  return body.replace(/\n## [\s\S]*$/, '').trim();
}

/** GitHub's heading anchor for `text`: lower case, punctuation dropped, spaces as hyphens. */
function slug(text: string, used: Map<string, number>): string {
  const base = text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replace(/ /g, '-');
  const count = used.get(base) ?? 0;
  used.set(base, count + 1);
  return count === 0 ? base : `${base}-${count}`;
}

const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');

try {
  // ---- The Components: words from the app's modules, pictures from the model sheet harness.
  const page = await browser.newPage({ viewport: { width: 800, height: 800 } });
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.goto(`${base}/scripts/model-sheet/index.html`);
  await page.waitForFunction(
    () => document.body.dataset.ready || document.body.dataset.error,
    null,
    {
      timeout: 120_000,
    },
  );
  const error = await page.evaluate(() => document.body.dataset.error);
  if (error) throw new Error(error);

  const components: Part[] = await page.evaluate(async () => {
    const load = (path: string) => import(/* @vite-ignore */ path);
    const [{ builtInComponents }, labels, text, sheets, pins, units, numbers, { m }] =
      await Promise.all([
        load('/src/model/definitions/builtins.ts'),
        load('/src/ui/labels.ts'),
        load('/src/ui/componentText.ts'),
        load('/src/ui/library/datasheets.ts'),
        load('/src/ui/pinText.ts'),
        load('/src/ui/settings/setting-text.ts'),
        load('/src/ui/number-format.ts'),
        load('/src/paraglide/messages.js'),
      ]);
    const ratingNames: Record<string, () => string> = {
      maxCurrent: m['library.rating.maxCurrent'],
      continuousCurrent: m['library.rating.continuousCurrent'],
      maxVoltage: m['library.rating.maxVoltage'],
      maxReverseVoltage: m['library.rating.maxReverseVoltage'],
      maxPower: m['library.rating.maxPower'],
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the app's modules, loaded untyped in the page
    return builtInComponents.map((d: any) => ({
      id: d.id,
      group: d.group,
      groupName: sheets.GROUP_NAMES[d.group]?.() ?? d.group,
      name: labels.componentName(d.id),
      description: text.text(d.descriptionKey),
      use: sheets.datasheetFor(d.id)?.use() ?? null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      pins: d.pins.map((p: any) => pins.pinName(d.id, p.id)),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ratings: sheets.ratingValues(d).map((r: any) => ({
        label: ratingNames[r.id]!(),
        value: numbers.formatSi(r.value, units.unitSymbol(r.unit), 3, 'en').trim(),
      })),
    }));
  });
  console.log(`Rendering ${components.length} Components`);
  const closeUps: string[] = [];
  for (const [i, part] of components.entries()) {
    const pictures = await page.evaluate(
      (id) =>
        (
          window as unknown as {
            __modelSheet: { render(id: string): Promise<{ whole: string; close: string }> };
          }
        ).__modelSheet.render(id),
      part.id,
    );
    // A model with a long reach (a laser's beam) can frame itself as a speck: then use the
    // close view, if that shows more of it.
    const whole = await coverage(page, pictures.whole);
    const speck = whole < MIN_COVERAGE && (await coverage(page, pictures.close)) > whole;
    if (speck) closeUps.push(part.id);
    writeFileSync(
      join(IMAGES, `${part.id}.webp`),
      await toWebp(page, speck ? pictures.close : pictures.whole),
    );
    if ((i + 1) % 50 === 0) console.log(`  ${i + 1} / ${components.length}`);
  }

  if (closeUps.length > 0) console.log(`  close views for: ${closeUps.join(', ')}`);

  // ---- The Boards: the parts drawer's own pictures and words.
  const app = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await app.addInitScript(() => localStorage.setItem('sparkbench.tour.seen', 'true'));
  await app.goto(`${base}/`);
  const boardButtons = app.locator('[data-testid="parts-drawer"] button[data-board]');
  await boardButtons.first().waitFor({ state: 'attached' });
  const known = new Set(components.map((c) => c.id));
  const listed = (
    await boardButtons.evaluateAll((buttons) =>
      buttons.map((b) => ({
        id: b.getAttribute('data-board')!,
        name: b.querySelector('.name')?.textContent?.trim() ?? '',
        description: b.querySelector('.description')?.textContent?.trim() ?? '',
      })),
    )
  ).filter((b) => !known.has(b.id));
  // The same large render the ? dialog shows, from the Bench's own thumbnail renderer.
  const pictures = await app.evaluate(
    async ({ ids, size }) => {
      const { bench } = await import(
        /* @vite-ignore */ String('/src/ui/bench/benchState.svelte.ts')
      );
      for (let i = 0; i < 600 && !bench.controller; i++)
        await new Promise((r) => setTimeout(r, 100));
      const urls: Map<string, string> = await bench.controller.renderThumbnails(ids, size);
      return Object.fromEntries(urls);
    },
    { ids: listed.map((b) => b.id), size: 2 * SIZE },
  );
  const boards = listed.map((b) => ({ ...b, thumb: pictures[b.id] ?? '' }));
  const boardsName = await app.evaluate(async () => {
    const { m } = await import(/* @vite-ignore */ String('/src/paraglide/messages.js'));
    return m['drawer.group.boards']() as string;
  });
  const parts: Part[] = [];
  for (const board of boards) {
    writeFileSync(join(IMAGES, `${board.id}.webp`), await toWebp(app, board.thumb));
    parts.push({
      id: board.id,
      group: 'boards',
      groupName: boardsName,
      name: board.name,
      description: board.description,
      use: null,
      pins: [],
      ratings: [],
    });
  }
  parts.push(...components);
  console.log(`  and ${boards.length} Boards`);

  // ---- The pages: one per drawer group, and an index.
  const groups = [...new Set(parts.map((p) => p.group))].sort(
    (a, b) =>
      (GROUP_ORDER.indexOf(a) + 1 || 99) - (GROUP_ORDER.indexOf(b) + 1 || 99) || a.localeCompare(b),
  );
  const notice =
    '<!-- Generated by `pnpm docs:parts` (scripts/parts-catalogue.ts). Do not edit by hand: change the part, its words or content/parts/<id>/en.md, then run it again. -->';
  const index: string[] = [
    notice,
    '',
    '# Component catalogue',
    '',
    `Every part in Sparkbench: ${parts.length} in all, with a picture of its 3D model and its full description. The pictures are the models the Bench draws. The words are the ones the parts drawer, the **?** dialog and the Library show, in English. There is one page per drawer group.`,
    '',
    '| Group | Parts |',
    '| ----- | ----: |',
  ];
  for (const group of groups) {
    const members = parts
      .filter((p) => p.group === group)
      .sort((a, b) => a.name.localeCompare(b.name, 'en'));
    const title = members[0]!.groupName;
    index.push(`| [${cell(title)}](${group}.md) | ${members.length} |`);

    const used = new Map<string, number>();
    const anchors = members.map((p) => slug(p.name, used));
    const lines: string[] = [
      notice,
      '',
      `# ${title}`,
      '',
      `[All groups](README.md) · ${members.length} parts`,
      '',
      members.map((p, i) => `[${p.name}](#${anchors[i]})`).join(' · '),
      '',
    ];
    for (const part of members) {
      lines.push('---', '', `## ${part.name}`, '');
      lines.push(
        `<img src="images/${part.id}.webp" alt="The ${part.name.replace(/"/g, '&quot;')} as the Bench draws it" width="${SIZE / 1.6}" height="${SIZE / 1.6}">`,
        '',
      );
      lines.push(`_${part.description}_`, '');
      const text = about(part.id);
      if (text) lines.push(text, '');
      if (part.use) lines.push(`**Typical use:** ${part.use}`, '');
      if (part.pins.length > 0)
        lines.push(`**Pins (${part.pins.length}):** ${part.pins.join(', ')}`, '');
      if (part.ratings.length > 0)
        lines.push(
          `**Ratings:** ${part.ratings.map((r) => `${r.label} ${r.value}`).join(' · ')}`,
          '',
        );
      lines.push(`<sub>Catalogue id: \`${part.id}\`</sub>`, '');
    }
    writeFileSync(join(OUT, `${group}.md`), `${lines.join('\n').trimEnd()}\n`);
  }
  index.push(
    '',
    'To regenerate these pages after changing a part, run `pnpm docs:parts`. It needs the browsers the end-to-end tests use (see [Contributing](../../CONTRIBUTING.md)).',
  );
  writeFileSync(join(OUT, 'README.md'), `${index.join('\n')}\n`);
  console.log(`Catalogue written to ${OUT}/ (${parts.length} parts, ${groups.length} groups).`);
} finally {
  await browser.close();
  await server.close();
}
