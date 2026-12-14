import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { parseSections } from '../../src/learning/content/markdown';
import { parseItem } from '../../src/learning/content/schema';
import type { Challenge } from '../../src/learning/content/types';
import { buildElectricalNetlist, type Circuit } from '../../src/model';
import { evaluateCheck, type Check } from '../../src/model/checks';
import { builtInDefinitions as definitions } from '../../src/model/definitions';
import { LED_MIN_CURRENT, LED_RATED_CURRENT } from '../../src/scene/led-brightness';
import type { Sample } from '../../src/sim/transient';
import type { WorkerToPage } from '../../src/sim/worker/protocol';
import { SimulationRunner } from '../../src/sim/worker/runner';

/** #55 and #56: the starter Challenges in the content folder. */
const ROOT = resolve(import.meta.dirname, '../..');
const folders = readContent(ROOT).filter((i) => i.kind === 'challenges');

function load(id: string): { item: Challenge; text: Record<string, string> } {
  const folder = folders.find((f) => f.id === id);
  if (!folder) throw new Error(`no challenge ${id}`);
  const parsed = parseItem('challenges', folder.json);
  if (!parsed.ok) throw new Error(parsed.errors.join('; '));
  return { item: parsed.value, text: parseSections(folder.markdown.en ?? '').sections };
}

const TARGET = ['led-half-brightness', 'divider-3v', 'capacitor-5v-2s'];
const DEBUG = ['debug-led-wrong-row', 'debug-led-reversed', 'debug-short-battery'];

/** Every key anywhere in a JSON value. */
function keys(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(keys);
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([k, v]) => [k, ...keys(v)]);
  return [];
}

/** The leaves of a check that compare a measurement. */
function measurements(check: Check): Check[] {
  switch (check.type) {
    case 'all':
    case 'any':
      return check.checks.flatMap(measurements);
    case 'not':
      return measurements(check.check);
    case 'measure':
    case 'timeToReach':
      return [check];
    default:
      return [];
  }
}

/** Runs a Circuit in the worker's runner (fake clock) for `seconds` of simulated time. */
function run(circuit: Circuit, seconds: number): Sample[] {
  const samples: Sample[] = [];
  let clock = 0;
  const queue: (() => void)[] = [];
  const runner = new SimulationRunner({
    post: (message: WorkerToPage) => {
      if (message.type === 'snapshot') samples.push(...message.samples);
    },
    now: () => clock,
    schedule: (callback) => queue.push(callback),
    wait: () => {},
  });
  runner.handle({ type: 'load', netlist: buildElectricalNetlist(circuit, definitions) });
  runner.handle({ type: 'start' });
  while (queue.length > 0 && (samples.at(-1)?.time ?? 0) < seconds) {
    clock += 16;
    queue.shift()!();
  }
  return samples;
}

const check = (item: Challenge, circuit: Circuit, seconds: number) =>
  evaluateCheck(item.check, { circuit, definitions, samples: run(circuit, seconds) });

describe('starter Challenges (#55, #56)', () => {
  it('has three target and three Debug-this Challenges, with a title, goal and symptom', () => {
    for (const id of TARGET) expect(load(id).item.type, id).toBe('target');
    for (const id of DEBUG) {
      const { item, text } = load(id);
      expect(item.type, id).toBe('debug');
      // A Debug-this Challenge's summary is its symptom.
      expect(text.summary, id).toMatch(/\S/);
    }
    for (const id of [...TARGET, ...DEBUG]) {
      const { item, text } = load(id);
      expect(text.title, id).toMatch(/\S/);
      expect(text.goal, id).toMatch(/\S/);
      expect(item.allowedComponents.length, id).toBeGreaterThan(0);
    }
  });

  it.each([...TARGET, ...DEBUG])('%s compares measurements with tolerance bands only', (id) => {
    const { item } = load(id);
    // No exact targets and no exact Hole positions (ADR-0003, ADR-0017).
    expect(keys(item.check)).not.toContain('value');
    expect(keys(item.check)).not.toContain('equals');
    expect(keys(item.check)).not.toContain('holeId');
    const leaves = measurements(item.check);
    expect(leaves.length).toBeGreaterThan(0);
    for (const leaf of leaves) {
      const band = (leaf as { band: { min?: number; max?: number } }).band;
      expect(band.min, `${id}: ${leaf.type}`).toBeDefined();
      expect(band.max, `${id}: ${leaf.type}`).toBeGreaterThan(band.min!);
    }
  });

  it('the half-brightness band is ±10% of the current that shows the LED at half brightness', () => {
    // ledBrightness is sqrt((I − min) / (rated − min)); 0.5 a quarter of the way up.
    const half = LED_MIN_CURRENT + 0.25 * (LED_RATED_CURRENT - LED_MIN_CURRENT);
    const leaf = measurements(load('led-half-brightness').item.check)[0] as {
      band: { min: number; max: number };
    };
    expect(leaf.band.min).toBeCloseTo(half * 0.9, 5);
    expect(leaf.band.max).toBeCloseTo(half * 1.1, 5);
  });

  it.each(DEBUG)('%s starts with no damage or other Run state', (id) => {
    const json = folders.find((f) => f.id === id)!.json as { circuit: unknown };
    const found = keys(json.circuit).filter((k) =>
      /damage|fault|burn|stimul|pressed|time|running/i.test(k),
    );
    expect(found).toEqual([]);
  });

  it('rejects a starting Circuit that carries damage (strict save format)', () => {
    const json = structuredClone(folders.find((f) => f.id === 'debug-led-reversed')!.json) as {
      circuit: { circuit: { components: Record<string, unknown>[] } };
    };
    json.circuit.circuit.components[0]!.damaged = true;
    expect(parseItem('challenges', json).ok).toBe(false);
  });

  it.each([...TARGET, ...DEBUG])('%s: its starting Circuit does not pass on a Run', (id) => {
    const { item } = load(id);
    const result = check(item, item.circuit, id === 'capacitor-5v-2s' ? 1 : 0.1);
    expect(result.pass).toBe(false);
  });

  it('the capacitor starting Circuit reaches 5 V too soon; RC ≈ 2.46 s reaches it in about 2 s', () => {
    const { item } = load('capacitor-5v-2s');
    const start = check(item, item.circuit, 1);
    expect(start.pass ? null : start.reason).toBe('too-soon');
    // 9 V through R onto 100 µF: 5 V at t = −RC·ln(1 − 5/9) ≈ 0.811·RC.
    const fixed = {
      ...item.circuit,
      components: item.circuit.components.map((c) =>
        c.definitionId === 'resistor'
          ? { ...c, settings: { ...c.settings, resistance: 24_600 } }
          : c,
      ),
    };
    expect(check(item, fixed, 2.1)).toEqual({ pass: true });
  });

  it('half brightness passes with about 1.3 kΩ and fails too bright with the starting 220 Ω', () => {
    const { item } = load('led-half-brightness');
    const start = check(item, item.circuit, 0.1);
    expect(start.pass ? null : start.reason).toBe('too-bright');
    const results = [1200, 1300, 1400].map((resistance) =>
      check(
        item,
        {
          ...item.circuit,
          components: item.circuit.components.map((c) =>
            c.definitionId === 'resistor' ? { ...c, settings: { ...c.settings, resistance } } : c,
          ),
        },
        0.1,
      ),
    );
    expect(results.some((r) => r.pass)).toBe(true);
  });
});
