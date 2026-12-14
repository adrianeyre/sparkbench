import { describe, expect, it } from 'vitest';
import { defaultStamps, stampConductance, type StampTable } from '../src/sim/mna';
import { compareWithFixture, loadReferenceSet } from './harness';

describe('reference harness', () => {
  it('fails, naming the circuit and quantity, when the resistor stamp is broken', () => {
    // A resistor stamp 5% too conductive.
    const broken: StampTable = {
      ...defaultStamps,
      resistor(c, state, ctx) {
        if (state.element.kind === 'resistor')
          stampConductance(ctx, c.a, c.b, 1.05 / state.element.resistance);
      },
    };
    const divider = loadReferenceSet().find((entry) => entry.circuit.name === 'voltage-divider')!;
    expect(compareWithFixture(divider.circuit, divider.fixture!)).toEqual([]);

    const mismatches = compareWithFixture(divider.circuit, divider.fixture!, { stamps: broken });
    expect(mismatches.length).toBeGreaterThan(0);
    expect(mismatches.map((m) => m.quantity)).toContain('I(V1)');
    expect(mismatches[0]!.message).toMatch(
      /^voltage-divider: I\(V1\) = .* A, ngspice gives .* A \(.*% off\)$/,
    );
  });

  it('accepts values within the absolute floor near zero', () => {
    const reverse = loadReferenceSet().find(
      (entry) => entry.circuit.name === 'led-reverse-biased',
    )!;
    // The reverse leakage current is a few pA: compared with the 1 nA floor.
    expect(Math.abs(reverse.fixture!.op!.currents['D1']!)).toBeLessThan(1e-9);
    expect(compareWithFixture(reverse.circuit, reverse.fixture!)).toEqual([]);
  });
});
