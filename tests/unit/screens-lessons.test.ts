import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { parseItem } from '../../src/learning/content/schema';
import type { Lesson } from '../../src/learning/content/types';
import { findChip, textOf } from '../../src/model/value-chips';
import { frameFromBase64 } from '../../src/sim/devices';
import type { DigitalMessage } from '../../src/sim/digital';
import { runCircuit } from '../../src/sim/testing/run-circuit';

/**
 * The Screens and displays Lessons (#253) draw what their words say on the
 * OLED screen, and their value chips (#251) find their values.
 */
const ROOT = resolve(import.meta.dirname, '../..');
const lessons = readContent(ROOT).flatMap((f) => {
  if (f.kind !== 'lessons') return [];
  const parsed = parseItem('lessons', f.json);
  return parsed.ok ? [parsed.value as Lesson] : [];
});
const lesson = (id: string) => lessons.find((l) => l.id === id)!;

/** The last frame the OLED screen showed after `seconds` of the Lesson's Run. */
function lastFrame(id: string, seconds: number) {
  const run = runCircuit(lesson(id).circuit);
  const messages: DigitalMessage[] = [];
  for (let t = 0.1; t <= seconds + 1e-9; t += 0.1) {
    run.until(t);
    messages.push(...run.run.takeMessages().messages);
  }
  expect(run.faults()).toEqual([]);
  const screens = messages.filter((m) => m.type === 'screen' && m.component === 'screen');
  const last = screens.at(-1);
  if (last?.type !== 'screen') throw new Error('no screen message');
  const frame = frameFromBase64(last.frame);
  return {
    message: last,
    lit: (x: number, y: number) => ((frame[x + (y >> 3) * 128]! >> (y & 7)) & 1) === 1,
  };
}

describe('Screens and displays Lessons (#253)', () => {
  const ids = ['pixels-and-frame-buffers', 'drawing-text-and-shapes'];

  it.each(ids)(
    '%s is in the screens-and-displays topic, with value chips that find their values',
    (id) => {
      const l = lesson(id);
      expect(l.topic).toBe('screens-and-displays');
      const board = l.circuit.components.find((c) => c.valueChips)!;
      const program = typeof board.program === 'string' ? board.program : '';
      expect(board.valueChips!.length).toBeGreaterThanOrEqual(3);
      for (const chip of board.valueChips!) expect(findChip(textOf(program), chip)).not.toBeNull();
    },
  );

  it('pixels-and-frame-buffers shows a filled box and one dot', () => {
    const { message, lit } = lastFrame('pixels-and-frame-buffers', 0.5);
    expect(message.on).toBe(true);
    // fill_rect(10, 20, 40, 24, 1): inside lit, just outside dark.
    expect(lit(10, 20) && lit(49, 43) && lit(30, 30)).toBe(true);
    expect(lit(50, 30) || lit(9, 30)).toBe(false);
    // pixel(100, 32, 1), alone.
    expect(lit(100, 32)).toBe(true);
    expect(lit(101, 32) || lit(100, 33)).toBe(false);
  });

  it('drawing-text-and-shapes shows a heading, a line under it and a count that goes up', () => {
    const { message, lit } = lastFrame('drawing-text-and-shapes', 1.2);
    expect(message.on).toBe(true);
    // hline(0, 10, 128, 1) runs right across the screen.
    expect(lit(0, 10) && lit(64, 10) && lit(127, 10)).toBe(true);
    // Twice a second: 0, 1, 2 by 1.2 s.
    expect(message.text).toContain('Count');
    expect(message.text).toContain('2');
  });
});
