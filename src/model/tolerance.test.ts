import { describe, expect, it } from 'vitest';
import { builtInDefinitions } from './definitions';
import { buildElectricalNetlist } from './netlist';
import { pack, unpack } from './persistence/pack';
import { deserialise, serialise } from './persistence/serialise';
import { circuit, onBench, pin, wire } from './testing/builders';
import { actualSettings, toleranceDeviation, toleranceValues } from './tolerance';
import type { Circuit } from './circuit';

/** Component tolerances (#78). */

const resistor = builtInDefinitions.component('resistor')!;

describe('toleranceDeviation', () => {
  it('the same seed and id always give the same value', () => {
    for (const [seed, id] of [
      [0, 'r1'],
      [42, 'r1'],
      [0xffffffff, 'a-much-longer-component-id'],
    ] as const) {
      const first = toleranceDeviation(seed, id, 0.05);
      for (let i = 0; i < 5; i += 1) expect(toleranceDeviation(seed, id, 0.05)).toBe(first);
    }
  });

  it('a different seed or id gives a different value', () => {
    const base = toleranceDeviation(1, 'r1', 0.05);
    expect(toleranceDeviation(2, 'r1', 0.05)).not.toBe(base);
    expect(toleranceDeviation(1, 'r2', 0.05)).not.toBe(base);
  });

  it('10,000 draws stay within the tolerance and use most of it', () => {
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < 10_000; i += 1) {
      const d = toleranceDeviation(i % 97, `c${i}`, 0.05);
      expect(d).toBeGreaterThanOrEqual(-0.05);
      expect(d).toBeLessThanOrEqual(0.05);
      min = Math.min(min, d);
      max = Math.max(max, d);
    }
    // Uniform, not clustered: both ends of the band are reached.
    expect(min).toBeLessThan(-0.045);
    expect(max).toBeGreaterThan(0.045);
  });
});

describe('actual values', () => {
  const r = onBench('r1', 'resistor', { resistance: 1000 });

  it('actual is the nominal value scaled within tolerance', () => {
    const values = toleranceValues(r, resistor, 7)!;
    expect(values).toMatchObject({ setting: 'resistance', nominal: 1000, fraction: 0.05 });
    expect(values.actual).not.toBe(1000);
    expect(Math.abs(values.actual - 1000)).toBeLessThanOrEqual(50);
    expect(actualSettings(r, resistor, 7).resistance).toBe(values.actual);
  });

  it('Components without a tolerance keep their Settings', () => {
    const battery = builtInDefinitions.component('battery')!;
    const b = onBench('b', 'battery');
    expect(toleranceValues(b, battery, 7)).toBeUndefined();
    expect(actualSettings(b, battery, 7)).toBe(b.settings);
  });

  const divider = (seed?: number): Circuit => ({
    ...circuit({
      components: [
        onBench('bat', 'battery'),
        onBench('r1', 'resistor', { resistance: 10_000 }),
        onBench('r2', 'resistor', { resistance: 10_000 }),
      ],
      wires: [
        wire('w1', pin('bat', 'positive'), pin('r1', '1')),
        wire('w2', pin('r1', '2'), pin('r2', '1')),
        wire('w3', pin('r2', '2'), pin('bat', 'negative')),
      ],
    }),
    ...(seed !== undefined && { seed }),
  });
  const resistances = (c: Circuit, tolerances: boolean) =>
    buildElectricalNetlist(c, builtInDefinitions, undefined, { tolerances })
      .elements.filter((e) => e.kind === 'resistor')
      .map((e) => (e.kind === 'resistor' ? e.resistance : NaN));

  it('with tolerances off, actual equals nominal', () => {
    expect(resistances(divider(123), false)).toEqual([10_000, 10_000]);
    expect(resistances(divider(), false)).toEqual([10_000, 10_000]);
  });

  it('with tolerances on, values differ from nominal but are the same every time', () => {
    const on = resistances(divider(123), true);
    expect(on).not.toEqual([10_000, 10_000]);
    expect(on[0]).not.toBe(on[1]);
    expect(resistances(divider(123), true)).toEqual(on);
  });

  it('the seed survives saving and share links, so values match on reload', () => {
    const original = divider(123);
    const saved = deserialise(JSON.parse(JSON.stringify(serialise(original))));
    const shared = deserialise(unpack(JSON.parse(JSON.stringify(pack(original, 1)))));
    for (const loaded of [saved, shared]) {
      expect(loaded.ok).toBe(true);
      if (!loaded.ok) continue;
      expect(loaded.value.seed).toBe(123);
      expect(resistances(loaded.value, true)).toEqual(resistances(original, true));
    }
  });

  it('a Circuit without a seed saves and packs without one', () => {
    expect(pack(divider(), 1)).toHaveLength(5);
    const loaded = deserialise(unpack(pack(divider(), 1)));
    expect(loaded.ok && loaded.value.seed).toBeUndefined();
  });

  it('rejects a seed that is not a 32-bit unsigned integer', () => {
    for (const seed of [-1, 1.5, 2 ** 32]) {
      expect(deserialise(serialise({ ...divider(), seed })).ok).toBe(false);
    }
  });
});
