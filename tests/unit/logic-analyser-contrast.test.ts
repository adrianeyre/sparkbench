import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

/**
 * The logic analyser's colours (#249) on its dark screen, the same in every
 * Theme and Mode like the oscilloscope's: text at least 4.5:1 (WCAG 1.4.3),
 * traces, byte boxes and cursors at least 3:1 (1.4.11).
 */
const css = readFileSync(resolve(import.meta.dirname, '../../src/ui/theme/tokens.css'), 'utf8');
const token = (name: string): string => {
  const match = new RegExp(`--${name}:\\s*(#[0-9a-f]{6})\\s*;`, 'i').exec(css);
  if (!match) throw new Error(`--${name} not found`);
  return match[1]!.toLowerCase();
};

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(token(a)), luminance(token(b))].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

it('channel names and byte labels are at least 4.5:1 on what they sit on', () => {
  expect(contrast('color-logic-label', 'color-scope-bg')).toBeGreaterThanOrEqual(4.5);
  expect(contrast('color-logic-byte-text', 'color-logic-byte')).toBeGreaterThanOrEqual(4.5);
  expect(contrast('color-logic-cursor', 'color-scope-bg')).toBeGreaterThanOrEqual(4.5);
});

it('traces, byte boxes and cursors are at least 3:1 on the screen', () => {
  for (const graphic of ['color-logic-trace', 'color-logic-byte-edge', 'color-logic-cursor'])
    expect(contrast(graphic, 'color-scope-bg'), graphic).toBeGreaterThanOrEqual(3);
  expect(contrast('color-logic-trace', 'color-scope-grid')).toBeGreaterThanOrEqual(3);
});
