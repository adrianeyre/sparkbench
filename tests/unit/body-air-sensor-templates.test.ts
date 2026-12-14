import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { parseItem } from '../../src/learning/content/schema';
import type { Template } from '../../src/learning/content/types';
import { runCircuit } from '../../src/sim/testing/run-circuit';
import { TransientSimulation, type Sample } from '../../src/sim/transient';
import { buildElectricalNetlist } from '../../src/model/netlist/electrical';
import { builtInDefinitions } from '../../src/model/definitions';
import { resolve } from 'node:path';

/**
 * The body, temperature and air sensor Templates (#281): each sample
 * Program, in C and in Python, runs without a Fault and does what its words
 * say, visibly, on its LED.
 */

const ROOT = resolve(import.meta.dirname, '../..');
const folders = readContent(ROOT).filter((f) => f.kind === 'templates');

function template(id: string): Template {
  const parsed = parseItem('templates', folders.find((f) => f.id === id)?.json);
  if (!parsed.ok) throw new Error(`${id}: ${parsed.errors.join('; ')}`);
  return parsed.value;
}

const litAt = (s: Sample) => Math.abs(s.elements['led/d']?.current ?? 0) > 0.002;
const lit = (samples: readonly Sample[]) => litAt(samples.at(-1)!);
/** How many times the LED came on in these samples. */
const flashes = (samples: readonly Sample[]) =>
  samples.filter((s, i) => i > 0 && litAt(s) && !litAt(samples[i - 1]!)).length;

/** Template, sensor part, Stimulus, a quiet value, a value that lights the LED, seconds to settle. */
const CASES: readonly (readonly [string, string, string, number, number, number])[] = [
  ['mlx90614-thermometer', 'sensor', 'objectTemperature', 36.5, 39, 1],
  ['pico-mlx90614-thermometer', 'sensor', 'objectTemperature', 36.5, 39, 1],
  ['amg8833-thermal-camera', 'sensor', 'objectTemperature', 25, 35, 1],
  ['pico-amg8833-thermal-camera', 'sensor', 'objectTemperature', 25, 35, 1],
  ['max31865-pt100', 'sensor', 'temperature', 20, 120, 1.2],
  ['pico-max31865-pt100', 'sensor', 'temperature', 20, 120, 1.2],
  ['gp2y1010-dust', 'sensor', 'dust', 0.02, 0.3, 0.8],
  ['scd40-co2', 'sensor', 'co2', 600, 1500, 6],
  ['pico-scd40-co2', 'sensor', 'co2', 600, 1500, 6],
];

describe('body, temperature and air sensor Templates (#281)', () => {
  it.each(CASES)(
    '%s lights its LED only past its level',
    (id, sensor, stimulus, quiet, loud, settle) => {
      const run = runCircuit(template(id).circuit);
      run.stimulus(sensor, stimulus, quiet);
      expect(lit(run.until(settle))).toBe(false);
      run.stimulus(sensor, stimulus, loud);
      expect(lit(run.until(2 * settle + 0.5))).toBe(true);
      expect(run.faults()).toEqual([]);
    },
    300_000,
  );

  it.each(['pulse-sensor-heart-rate', 'pico-pulse-sensor-heart-rate'])(
    '%s flashes its LED with each beat, only with a finger on',
    (id) => {
      const run = runCircuit(template(id).circuit);
      expect(flashes(run.until(2))).toBe(0);
      run.stimulus('sensor', 'finger', true);
      run.stimulus('sensor', 'heartRate', 90);
      const during = run.until(6).filter((s) => s.time > 2);
      // 90 beats a minute: about six in four seconds.
      expect(flashes(during)).toBeGreaterThanOrEqual(5);
      expect(flashes(during)).toBeLessThanOrEqual(7);
      expect(run.faults()).toEqual([]);
    },
    300_000,
  );

  it.each(['ad8232-ecg', 'pico-ad8232-ecg'])(
    '%s flashes its LED on each R peak, and stops with the pads off',
    (id) => {
      const run = runCircuit(template(id).circuit);
      const on = run.until(3);
      expect(flashes(on)).toBeGreaterThanOrEqual(2);
      run.stimulus('sensor', 'electrodes', false);
      const off = run.until(5).filter((s) => s.time > 3.2);
      expect(flashes(off)).toBe(0);
      expect(run.faults()).toEqual([]);
    },
    300_000,
  );

  it.each(['pms5003-air-quality', 'pico-pms5003-air-quality'])(
    '%s lights its LED once the fan has settled in smoky air',
    (id) => {
      const run = runCircuit(template(id).circuit);
      run.stimulus('sensor', 'pm25', 100);
      run.stimulus('sensor', 'pm10', 120);
      // The fan takes 30 s to settle: the readings climb from 0.
      expect(lit(run.until(5))).toBe(false);
      expect(lit(run.until(16))).toBe(true);
      expect(run.faults()).toEqual([]);
    },
    300_000,
  );

  it.each(['mhz19-co2', 'pico-mhz19-co2'])(
    '%s reads 400 ppm while preheating, then lights its LED in a stuffy room',
    (id) => {
      // A minute of preheating: run without keeping every sample (advance is to a time).
      const sim = new TransientSimulation(
        buildElectricalNetlist(template(id).circuit, builtInDefinitions),
        { sampleInterval: 0.05 },
      );
      const ledLit = () => Math.abs(sim.values().elements['led/d']?.current ?? 0) > 0.002;
      sim.sense('sensor', 'co2', 1500);
      sim.advance(30);
      expect(ledLit()).toBe(false);
      sim.advance(64);
      expect(ledLit()).toBe(true);
      expect(sim.takeMessages().messages.filter((m) => m.type === 'error')).toEqual([]);
    },
    600_000,
  );

  it.each([
    ['mq2-smoke', 20, 3000],
    ['mq4-methane', 30, 8000],
    ['mq5-lpg', 20, 5000],
    ['mq8-hydrogen', 30, 3000],
    ['mq9-carbon-monoxide', 30, 1000],
  ] as const)(
    '%s stays quiet while its heater warms, then the gas sets off the alarm',
    (id, warmUp, gas) => {
      const run = runCircuit(template(id).circuit);
      run.stimulus('sensor', 'gas', gas);
      expect(lit(run.until(warmUp - 1))).toBe(false);
      expect(lit(run.until(warmUp + 3))).toBe(true);
      expect(run.faults()).toEqual([]);
    },
    300_000,
  );
});
