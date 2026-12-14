import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { parseItem } from '../../src/learning/content/schema';
import type { Template } from '../../src/learning/content/types';
import { COLOUR_PRESETS } from '../../src/model';
import { runCircuit } from '../../src/sim/testing/run-circuit';
import type { Sample } from '../../src/sim/transient';
import { resolve } from 'node:path';

/**
 * The light and colour sensor Templates (#237): each sample Program, in C
 * and in Python, runs and does what its words say, visibly, on its LEDs.
 */

const ROOT = resolve(import.meta.dirname, '../..');
const folders = readContent(ROOT).filter((f) => f.kind === 'templates');

function template(id: string): Template {
  const parsed = parseItem('templates', folders.find((f) => f.id === id)?.json);
  if (!parsed.ok) throw new Error(`${id}: ${parsed.errors.join('; ')}`);
  return parsed.value;
}

const lit = (samples: readonly Sample[], led: string) =>
  Math.abs(samples.at(-1)!.elements[`${led}/d`]?.current ?? 0) > 0.002;

const colour = (id: string) => COLOUR_PRESETS.find((p) => p.id === id)!.value;

describe('light and colour sensor Templates (#237)', () => {
  it.each(['bh1750-light-meter', 'pico-bh1750-light-meter'])(
    '%s lights its LED only in the dark',
    (id) => {
      const run = runCircuit(template(id).circuit);
      expect(lit(run.until(1.2), 'led')).toBe(false);
      run.stimulus('meter', 'light', 10);
      expect(lit(run.until(2.4), 'led')).toBe(true);
      expect(run.faults()).toEqual([]);
    },
  );

  it.each([
    'tcs34725-colour-reader',
    'pico-tcs34725-colour',
    'tcs3200-colour-sensor',
    'pico-tcs3200-colour',
  ])(
    '%s lights the LED of the colour in front of it',
    (id) => {
      const run = runCircuit(template(id).circuit);
      run.stimulus('sensor', 'colour', colour('red'));
      let s = run.until(1.5);
      expect([lit(s, 'red'), lit(s, 'green'), lit(s, 'blue')]).toEqual([true, false, false]);
      run.stimulus('sensor', 'colour', colour('blue'));
      s = run.until(3);
      expect([lit(s, 'red'), lit(s, 'green'), lit(s, 'blue')]).toEqual([false, false, true]);
      expect(run.faults()).toEqual([]);
    },
    60_000,
  );

  it.each(['apds9960-gestures', 'pico-apds9960-gestures'])(
    '%s lights the LED of each swipe',
    (id) => {
      const run = runCircuit(template(id).circuit);
      run.until(0.3);
      run.stimulus('sensor', 'swipeLeft', true);
      let s = run.until(0.6);
      expect(lit(s, 'left')).toBe(true);
      run.stimulus('sensor', 'swipeLeft', false);
      run.stimulus('sensor', 'swipeRight', true);
      s = run.until(0.9);
      expect([lit(s, 'left'), lit(s, 'right'), lit(s, 'up')]).toEqual([false, true, false]);
      expect(run.faults()).toEqual([]);
    },
  );
});
