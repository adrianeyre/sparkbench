import { describe, expect, it } from 'vitest';
import { readContent } from '../../scripts/content-files.ts';
import { componentsIn } from '../../scripts/content-plugin.ts';
import { parseItem } from '../../src/learning/content/schema';
import { frameColours, type ScreenFrame } from '../../src/model';
import type { DigitalMessage } from '../../src/sim/digital';
import { runCircuit } from '../../src/sim/testing/run-circuit';
import { resolve } from 'node:path';

/**
 * Every Screens and displays Template and Lesson (#229–#233, #254, #253)
 * shows something when it Runs: a lit screen or lit LEDs, with no error from
 * its Program. Between them they use every new display part, so the parts
 * index (ADR-0081) links each one to the topic.
 */

const ROOT = resolve(import.meta.dirname, '../..');
const files = readContent(ROOT);
const templates = files
  .filter((f) => f.kind === 'templates')
  .flatMap((f) => {
    const parsed = parseItem('templates', f.json);
    return parsed.ok && parsed.value.topic === 'screens-and-displays' ? [parsed.value] : [];
  });
const lessons = files
  .filter((f) => f.kind === 'lessons')
  .flatMap((f) => {
    const parsed = parseItem('lessons', f.json);
    return parsed.ok && parsed.value.topic === 'screens-and-displays' ? [parsed.value] : [];
  });
const topicJson = files.filter(
  (f) =>
    (f.kind === 'templates' || f.kind === 'lessons' || f.kind === 'quizzes') &&
    (f.json as { topic?: string }).topic === 'screens-and-displays',
);

/** The display parts added for #229–#233. */
const NEW_PARTS = [
  'lcd-1602',
  'lcd-1602-i2c',
  'lcd-2004-i2c',
  'oled-128x32',
  'oled-sh1106',
  'oled-spi',
  'nokia-5110',
  'tft-st7735',
  'tft-ili9341',
  'epaper-29',
  'max7219-matrix',
  'tm1637-display',
  'ht16k33-alphanumeric',
  'led-ring-12',
  'led-ring-16',
  'led-strip',
  'led-matrix-8x8',
];

// #284 displays and meters: LED digits, a nixie and needles show no screen or LED chain;
// tests/unit/displays-meters.test.ts checks their glow and needles instead.
const NOT_SCREENS = new Set([
  'multiplex-four-digits-cc',
  'multiplex-four-digits-ca',
  'sixteen-segment-letter',
  'nixie-glow',
  'panel-voltmeter-knob',
  'panel-ammeter-series',
]);

/** How long each needs: the e-paper takes about 2 s to refresh. */
const SECONDS: Readonly<Record<string, number>> = { 'epaper-kept-image': 2.6 };

function shows(messages: readonly DigitalMessage[]): boolean {
  const screens = messages.filter((m) => m.type === 'screen') as (ScreenFrame & {
    text?: string;
  })[];
  const last = new Map(screens.map((s) => [(s as { component?: string }).component, s]));
  for (const frame of last.values()) {
    if (frame.text) return true;
    const colours = frameColours(frame);
    if (frame.on && colours && new Set(colours).size > 1) return true;
  }
  return messages.some((m) => m.type === 'leds' && m.colours.some((c) => c !== 0));
}

describe('Screens and displays Templates and Lessons', () => {
  it('there are 23 (and 16 for #284), one or more for each new part', () => {
    expect(templates).toHaveLength(23 + 16);
  });

  it('the topic’s Templates, Lessons and Quiz use every new display part', () => {
    const used = new Set(topicJson.flatMap((f) => componentsIn(f.json as Record<string, unknown>)));
    for (const id of NEW_PARTS) expect(used, id).toContain(id);
  });

  it.each([...templates, ...lessons].map((t) => [t.id, t] as const))(
    '%s shows something when it Runs',
    (id, t) => {
      const run = runCircuit(t.circuit);
      const messages: DigitalMessage[] = [];
      const seconds = SECONDS[id] ?? 1;
      for (let at = 0.25; at <= seconds + 1e-9; at += 0.25) {
        run.until(at);
        messages.push(...run.run.takeMessages().messages);
      }
      expect(messages.filter((m) => m.type === 'error')).toEqual([]);
      expect(run.faults().filter((f) => f.severity === 'damage')).toEqual([]);
      if (!NOT_SCREENS.has(id)) expect(shows(messages)).toBe(true);
    },
  );
});
