/**
 * Compares our solver against committed ngspice fixtures (ADR-0019): 1%
 * relative tolerance, with an absolute floor for values near zero.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { solveDc } from '../src/sim/dc';
import type { StampTable } from '../src/sim/mna';
import { TransientSimulation } from '../src/sim/transient';
import type { ReferenceCircuit, ReferenceFixture } from './types';

export const RELATIVE_TOLERANCE = 0.01;
export const VOLTAGE_FLOOR = 1e-6;
export const CURRENT_FLOOR = 1e-9;

export interface Mismatch {
  readonly circuit: string;
  /** e.g. 'V(mid)', 'I(R1)', 'V(out) at t=0.25 s'. */
  readonly quantity: string;
  readonly actual: number;
  readonly expected: number;
  readonly message: string;
}

export interface CompareOptions {
  /** Replace solver stamps, to check the harness catches a broken stamp. */
  readonly stamps?: StampTable;
}

function within(actual: number, expected: number, floor: number): boolean {
  return (
    Number.isFinite(actual) &&
    Math.abs(actual - expected) <= Math.max(RELATIVE_TOLERANCE * Math.abs(expected), floor)
  );
}

function mismatch(
  circuit: string,
  quantity: string,
  actual: number,
  expected: number,
  unit: string,
): Mismatch {
  const percent =
    expected !== 0
      ? ` (${((Math.abs(actual - expected) / Math.abs(expected)) * 100).toFixed(3)}% off)`
      : '';
  return {
    circuit,
    quantity,
    actual,
    expected,
    message: `${circuit}: ${quantity} = ${actual} ${unit}, ngspice gives ${expected} ${unit}${percent}`,
  };
}

export function compareWithFixture(
  circuit: ReferenceCircuit,
  fixture: ReferenceFixture,
  options: CompareOptions = {},
): Mismatch[] {
  const mismatches: Mismatch[] = [];
  const name = circuit.name;
  const voltageFloor = circuit.voltageFloor ?? VOLTAGE_FLOOR;

  if (fixture.op) {
    const result = solveDc(circuit.netlist, { stamps: options.stamps });
    if (result.status !== 'ok') {
      return [
        {
          circuit: name,
          quantity: 'solve',
          actual: NaN,
          expected: NaN,
          message: `${name}: solver returned ${result.status}`,
        },
      ];
    }
    for (const [node, expected] of Object.entries(fixture.op.nodeVoltages)) {
      const actual = result.nodeVoltages[node] ?? NaN;
      if (!within(actual, expected, voltageFloor))
        mismatches.push(mismatch(name, `V(${node})`, actual, expected, 'V'));
    }
    for (const [id, expected] of Object.entries(fixture.op.currents)) {
      const actual = result.elements[id]?.current ?? NaN;
      if (!within(actual, expected, CURRENT_FLOOR))
        mismatches.push(mismatch(name, `I(${id})`, actual, expected, 'A'));
    }
  }

  if (fixture.tran && circuit.compare?.type === 'timing') {
    const { times, nodeVoltages, sampleInterval } = fixture.tran;
    const sim = new TransientSimulation(circuit.netlist, {
      sampleInterval,
      stamps: options.stamps,
    });
    const samples = sim.advance(times[times.length - 1]!);
    if (sim.result.status !== 'ok') {
      return [
        {
          circuit: name,
          quantity: 'solve',
          actual: NaN,
          expected: NaN,
          message: `${name}: solver returned ${sim.result.status}`,
        },
      ];
    }
    const { node, threshold, tolerance } = circuit.compare;
    const ours = timing(
      samples.map((s) => s.time),
      samples.map((s) => s.nodeVoltages[node] ?? NaN),
      threshold,
    );
    const theirs = timing(times, nodeVoltages[node] ?? [], threshold);
    for (const key of ['period', 'highTime'] as const) {
      const actual = ours[key];
      const expected = theirs[key];
      if (expected === undefined) continue;
      if (
        actual === undefined ||
        !(Math.abs(actual - expected) <= tolerance * Math.abs(expected))
      ) {
        mismatches.push(mismatch(name, `${key} of V(${node})`, actual ?? NaN, expected, 's'));
      }
    }
    return mismatches;
  }

  if (fixture.tran) {
    const { times, nodeVoltages, sampleInterval } = fixture.tran;
    const sim = new TransientSimulation(circuit.netlist, {
      sampleInterval,
      stamps: options.stamps,
    });
    const samples = sim.advance(times[times.length - 1]!);
    if (sim.result.status !== 'ok') {
      return [
        {
          circuit: name,
          quantity: 'solve',
          actual: NaN,
          expected: NaN,
          message: `${name}: solver returned ${sim.result.status}`,
        },
      ];
    }
    for (const [node, expectedValues] of Object.entries(nodeVoltages)) {
      times.forEach((time, i) => {
        const sample = samples[Math.round(time / sampleInterval)];
        const actual = sample?.nodeVoltages[node] ?? NaN;
        const expected = expectedValues[i]!;
        if (!within(actual, expected, voltageFloor)) {
          mismatches.push(mismatch(name, `V(${node}) at t=${time} s`, actual, expected, 'V'));
        }
      });
    }
  }
  return mismatches;
}

/** Times a waveform crosses `threshold` upwards and downwards (linear interpolation). */
export function crossings(
  times: readonly number[],
  values: readonly number[],
  threshold: number,
): { rises: number[]; falls: number[] } {
  const rises: number[] = [];
  const falls: number[] = [];
  for (let i = 1; i < times.length; i += 1) {
    const a = values[i - 1]! - threshold;
    const b = values[i]! - threshold;
    const at = times[i - 1]! + ((times[i]! - times[i - 1]!) * -a) / (b - a);
    if (a < 0 && b >= 0) rises.push(at);
    else if (a >= 0 && b < 0) falls.push(at);
  }
  return { rises, falls };
}

/**
 * Mean period (rise to rise, skipping the first cycle, which starts from a
 * discharged capacitor) and mean high time of a waveform; a single pulse has
 * only a high time.
 */
export function timing(
  times: readonly number[],
  values: readonly number[],
  threshold: number,
): { period?: number; highTime?: number } {
  const { rises, falls } = crossings(times, values, threshold);
  const steady = rises.length >= 3 ? rises.slice(1) : rises;
  const periods = steady.slice(1).map((t, i) => t - steady[i]!);
  const highs = steady.flatMap((rise) => {
    const fall = falls.find((f) => f > rise);
    return fall === undefined ? [] : [fall - rise];
  });
  const mean = (xs: number[]) =>
    xs.length > 0 ? xs.reduce((a, b) => a + b, 0) / xs.length : undefined;
  return { period: mean(periods), highTime: mean(highs) };
}

const here = import.meta.dirname;

export function loadReferenceSet(): {
  circuit: ReferenceCircuit;
  fixture: ReferenceFixture | undefined;
}[] {
  return readdirSync(join(here, 'circuits'))
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((file) => {
      const circuit = JSON.parse(
        readFileSync(join(here, 'circuits', file), 'utf8'),
      ) as ReferenceCircuit;
      let fixture: ReferenceFixture | undefined;
      try {
        fixture = JSON.parse(
          readFileSync(join(here, 'fixtures', file), 'utf8'),
        ) as ReferenceFixture;
      } catch {
        fixture = undefined;
      }
      return { circuit, fixture };
    });
}
