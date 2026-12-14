import { describe, expect, it } from 'vitest';

import type { Circuit } from '../model';
import { deserialise } from '../model/persistence/serialise';
import { fixturesForVersion } from '../model/persistence/fixtures/fixtures';
import { runCircuit } from './testing/run-circuit';

/** A Program runs through a stacked Shield (#267, ADR-0096). */

const stackedFixture = (): Circuit => {
  const data = fixturesForVersion(12).find((f) => f.name === 'shield-stacked')!.data;
  const loaded = deserialise(data);
  if (!loaded.ok) throw new Error('fixture did not load');
  return loaded.value;
};

const ledPowerAt = (circuit: Circuit, t: number): number => {
  const run = runCircuit(circuit);
  const samples = run.until(t);
  // A Shield off its board floats: the Run stops with a Fault, and nothing lights.
  return samples.at(-1)?.components['led1']?.power ?? 0;
};

describe('a Program through a stacked Shield', () => {
  it('[unit] Blink on D13 lights an LED on the Shield, with no Wire to the board', () => {
    const circuit = stackedFixture();
    // D13 HIGH for the first half second, LOW for the next.
    expect(ledPowerAt(circuit, 0.25)).toBeGreaterThan(1e-3);
    expect(ledPowerAt(circuit, 0.75)).toBeLessThan(1e-6);
  });

  it('[unit] the LED stays dark once the Shield is taken off the board', () => {
    const circuit = stackedFixture();
    const { stackedOn: _off, ...lifted } = circuit.boards[1]!;
    const off: Circuit = { ...circuit, boards: [circuit.boards[0]!, lifted] };
    expect(ledPowerAt(off, 0.25)).toBeLessThan(1e-6);
  });
});
