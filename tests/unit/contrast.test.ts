import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * WCAG 2.2 AA contrast for the design tokens (ADR-0039): text at least 4.5:1
 * on every surface it sits on (1.4.3), and focus outlines and the edges of
 * fields at least 3:1 (1.4.11), in every Theme in both Modes (#110, ADR-0057), and in the
 * operating system's dark mode before the app sets one.
 */
const css = readFileSync(resolve(import.meta.dirname, '../../src/ui/theme/tokens.css'), 'utf8');

function tokens(block: string): Record<string, string> {
  return Object.fromEntries(
    [...block.matchAll(/--(color-[a-z0-9-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map(([, n, v]) => [
      n!,
      v!.toLowerCase(),
    ]),
  );
}

/** The declarations of the first rule whose selector starts at `selector`. */
function rule(selector: string): string {
  const start = css.indexOf(selector);
  if (start < 0) throw new Error(`${selector} not found in tokens.css`);
  return css.slice(start, css.indexOf('}', start));
}

const light = tokens(rule(':root {'));
/** Dark mode before the app sets one (no `data-mode` yet). */
const osDark = { ...light, ...tokens(rule(':root:not([data-mode]) {')) };
/** Workshop's dark palette, which every other Theme's dark palette builds on. */
const dark = { ...light, ...tokens(rule(":root[data-mode='dark'] {")) };

const THEMES = ['blueprint', 'circuit', 'copper', 'ultraviolet', 'graphite'];
const palettes: [string, Record<string, string>][] = [
  ['Workshop, light', light],
  ['Workshop, dark (the operating system’s, before the app sets a Mode)', osDark],
  ['Workshop, dark', dark],
  ...THEMES.flatMap((theme): [string, Record<string, string>][] => [
    [
      `${theme}, light`,
      { ...light, ...tokens(rule(`:root[data-theme='${theme}']:not([data-mode='dark']) {`)) },
    ],
    [
      `${theme}, dark`,
      { ...dark, ...tokens(rule(`:root[data-theme='${theme}'][data-mode='dark'] {`)) },
    ],
  ]),
];

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

const SURFACES = ['color-bg', 'color-surface', 'color-surface-2', 'color-accent-soft'];
const TEXT = [
  'color-text',
  'color-text-muted',
  'color-accent',
  'color-accent-hover',
  'color-success',
  'color-danger',
  'color-warning',
];

it('checks six Themes in two Modes', () => {
  expect(palettes).toHaveLength(13);
});

describe.each(palettes)('the %s palette meets WCAG 2.2 AA contrast', (_, theme) => {
  it.each(TEXT.flatMap((text) => SURFACES.map((surface) => [text, surface])))(
    '%s on %s is at least 4.5:1',
    (text, surface) => {
      expect(contrast(theme[text]!, theme[surface]!)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('text on the accent (filled buttons) is at least 4.5:1', () => {
    expect(contrast(theme['color-accent-text']!, theme['color-accent']!)).toBeGreaterThanOrEqual(
      4.5,
    );
    expect(
      contrast(theme['color-accent-text']!, theme['color-accent-hover']!),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it('text on a danger button is at least 4.5:1', () => {
    expect(contrast(theme['color-danger-text']!, theme['color-danger']!)).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it.each([...SURFACES.filter((s) => s !== 'color-accent-soft'), 'color-bench-bg'])(
    'the focus outline on %s is at least 3:1',
    (surface) => {
      expect(contrast(theme['color-focus']!, theme[surface]!)).toBeGreaterThanOrEqual(3);
    },
  );

  it.each(['color-bg', 'color-surface', 'color-surface-2'])(
    "a field's edge on %s is at least 3:1",
    (surface) => {
      expect(contrast(theme['color-border-strong']!, theme[surface]!)).toBeGreaterThanOrEqual(3);
    },
  );
});

// The Serial plotter's series lines (#250) are graphics that carry meaning: at least 3:1
// (1.4.11) on the surfaces the plot sits on, in every Theme and Mode.
describe.each(palettes)('the %s palette’s Serial plotter colours', (_, theme) => {
  it.each(
    Array.from({ length: 8 }, (_, i) => `color-plot-${i + 1}`).flatMap((series) =>
      ['color-surface', 'color-surface-2'].map((surface) => [series, surface]),
    ),
  )('%s on %s is at least 3:1', (series, surface) => {
    expect(contrast(theme[series]!, theme[surface]!)).toBeGreaterThanOrEqual(3);
  });
});
