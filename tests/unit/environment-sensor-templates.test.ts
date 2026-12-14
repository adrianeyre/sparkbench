import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { parseItem } from '../../src/learning/content/schema';
import type { Template } from '../../src/learning/content/types';
import { SGP30_WARM_UP } from '../../src/model';
import { runCircuit } from '../../src/sim/testing/run-circuit';
import type { Sample } from '../../src/sim/transient';
import { resolve } from 'node:path';

/**
 * The weather and air sensor Templates (#238): each sample Program, in C and
 * in Python, runs and does what its words say, visibly, on its LEDs.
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

describe('weather and air sensor Templates (#238)', () => {
  it.each([
    ['bmp280-barometer', 'pressure', 1013.25, 990],
    ['pico-bmp280-barometer', 'pressure', 1013.25, 990],
    ['bme280-spi-weather', 'humidity', 50, 80],
    ['pico-bme280-weather', 'humidity', 50, 80],
    ['sht31-bathroom-fan', 'humidity', 50, 80],
    ['pico-sht31-humidity', 'humidity', 50, 80],
    ['aht20-thermometer', 'temperature', 20, 30],
    ['pico-aht20-thermometer', 'temperature', 20, 30],
  ] as const)(
    '%s lights its LED once the %s changes',
    (id, stimulus, calm, alarm) => {
      const run = runCircuit(template(id).circuit);
      run.stimulus('sensor', stimulus, calm);
      expect(lit(run.until(1.5), 'led')).toBe(false);
      run.stimulus('sensor', stimulus, alarm);
      expect(lit(run.until(3), 'led')).toBe(true);
      expect(run.faults()).toEqual([]);
    },
    60_000,
  );

  it.each(['sgp30-air-quality', 'pico-sgp30-air-quality'])(
    '%s shows fresh air while it warms up, then stuffy air',
    (id) => {
      const run = runCircuit(template(id).circuit);
      run.stimulus('sensor', 'eco2', 2000);
      let s = run.until(2);
      expect([lit(s, 'fresh'), lit(s, 'stuffy')]).toEqual([true, false]);
      s = run.until(SGP30_WARM_UP + 2);
      expect([lit(s, 'fresh'), lit(s, 'stuffy')]).toEqual([false, true]);
      expect(run.faults()).toEqual([]);
    },
    120_000,
  );
});
