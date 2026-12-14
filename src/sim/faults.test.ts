import { describe, expect, it } from 'vitest';

import { buildElectricalNetlist, builtInDefinitions, type Circuit } from '../model';
import { deserialise, serialise } from '../model/persistence/serialise';
import {
  breadboardAt,
  circuit,
  hole,
  ledCircuit,
  onBench,
  onBoard,
  pin,
  wire,
} from '../model/testing/builders';
import { nextE12AtLeast, type Fault } from './faults';
import { Run } from './run';

const runOf = (c: Circuit) => new Run(buildElectricalNetlist(c, builtInDefinitions));
const ledFault = (faults: readonly Fault[]) => faults.find((f) => f.components.includes('led'));

/** Battery → resistor → capacitor, with the capacitor's − leg towards the battery's +. */
function reversedElectrolytic(): Circuit {
  return circuit({
    boards: [breadboardAt()],
    components: [
      onBench('bat', 'battery'),
      onBoard('r1', 'resistor', { '1': 'a5', '2': 'a10' }, { resistance: 1000 }),
      onBoard('c1', 'capacitor', { negative: 'b10', positive: 'b15' }, { capacitance: 100e-6 }),
    ],
    wires: [
      wire('w1', pin('bat', 'positive'), hole('tp1')),
      wire('w2', pin('bat', 'negative'), hole('tn1')),
      wire('w3', hole('tp2'), hole('c5')),
      wire('w4', hole('c15'), hole('tn2')),
    ],
  });
}

describe('fault detection during a Run', () => {
  it('raises an over-current Fault for a red LED straight across 9 V within the first simulated millisecond, and the LED goes open', () => {
    const run = runOf(ledCircuit(null));
    const { faults } = run.advance(0.001);
    const fault = ledFault(faults ?? [])!;
    expect(fault).toMatchObject({ kind: 'overCurrent', severity: 'damage', definitionId: 'led' });
    expect(fault.time).toBeLessThanOrEqual(0.001);
    expect(fault.values.current).toBeGreaterThan(1); // Amps
    expect(run.isDamaged('led')).toBe(true);

    run.advance(0.01);
    expect(Math.abs(run.values().elements['led/d']!.current)).toBeLessThan(1e-6);
  });

  it('raises no Fault for a red LED + 220 Ω across 9 V, and only a warning with 100 Ω', () => {
    const safe = runOf(ledCircuit(220));
    safe.advance(0.05);
    expect(safe.faults).toEqual([]);

    const warm = runOf(ledCircuit(100));
    warm.advance(0.05);
    expect(warm.faults.length).toBeGreaterThan(0);
    expect(warm.faults.every((f) => f.severity === 'warning')).toBe(true);
    expect(ledFault(warm.faults)).toMatchObject({ kind: 'overCurrent', severity: 'warning' });
    expect(warm.isDamaged('led')).toBe(false);
    expect(warm.isDamaged('r1')).toBe(false);
  });

  it('raises an over-voltage Fault for a reverse-biased electrolytic capacitor', () => {
    const run = runOf(reversedElectrolytic());
    run.advance(0.1);
    const fault = run.faults.find((f) => f.components.includes('c1'))!;
    expect(fault).toMatchObject({
      kind: 'overVoltage',
      severity: 'damage',
      values: { reverse: true, rating: 1 },
    });
  });

  it('after Reset the damaged LED conducts normally again, and the saved Circuit never contains damage', () => {
    const layout = ledCircuit(10);
    const snapshot = structuredClone(layout);
    const run = runOf(layout);
    run.advance(0.005);
    expect(run.isDamaged('led')).toBe(true);

    // Swap in a sensible resistor during the Run: the burnt LED stays open...
    run.setElements([
      {
        id: 'r1/r',
        kind: 'resistor',
        component: 'r1',
        nodes: nodesOf(layout, 'r1/r'),
        resistance: 1000,
      },
    ]);
    run.advance(0.02);
    expect(Math.abs(run.values().elements['led/d']!.current)).toBeLessThan(1e-6);

    // ...until Reset, which clears the damage.
    run.reset();
    expect(run.isDamaged('led')).toBe(false);
    expect(run.faults).toEqual([]);
    run.advance(0.02);
    expect(run.values().elements['led/d']!.current).toBeCloseTo((9 - 1.75) / 1001, 3);
    expect(run.faults).toEqual([]);

    // The Circuit was never touched, and its saved form has no trace of damage.
    expect(layout).toEqual(snapshot);
    const saved = serialise(layout);
    expect(JSON.stringify(saved)).not.toMatch(/damage/i);
    expect(deserialise(JSON.parse(JSON.stringify(saved)))).toEqual({ ok: true, value: layout });
  });

  it('computes the suggested resistor from the actual supply voltage', () => {
    const nine = runOf(ledCircuit(null, 9));
    const fault9 = ledFault(nine.advance(0.001).faults ?? [])!;
    expect(fault9.values.supplyVoltage).toBe(9);
    // (9 V − 1.8 V) / 20 mA = 360 Ω → next E12 value 390 Ω.
    expect(fault9.values.suggestedResistance).toBe(390);

    const five = runOf(ledCircuit(null, 5));
    const fault5 = ledFault(five.advance(0.001).faults ?? [])!;
    expect(fault5.values.supplyVoltage).toBe(5);
    // (5 V − 1.8 V) / 20 mA = 160 Ω → 180 Ω.
    expect(fault5.values.suggestedResistance).toBe(180);
  });

  it('raises an over-power Fault for a resistor straight across 9 V, suggesting a value from the voltage', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [
        onBench('bat', 'battery'),
        onBoard('r1', 'resistor', { '1': 'a5', '2': 'a10' }, { resistance: 47 }),
      ],
      wires: [
        wire('w1', pin('bat', 'positive'), hole('b5')),
        wire('w2', pin('bat', 'negative'), hole('b10')),
      ],
    });
    const run = runOf(c);
    run.advance(0.001);
    const fault = run.faults.find((f) => f.components.includes('r1'))!;
    expect(fault).toMatchObject({ kind: 'overPower', severity: 'damage', values: { rating: 0.5 } });
    // About 8.9 V across it: 8.9² / 0.5 W ≈ 159 Ω → 180 Ω.
    expect(fault.values.suggestedResistance).toBe(180);
  });

  it('raises a short-circuit Fault for a Wire straight across the battery', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [onBench('bat', 'battery')],
      wires: [
        wire('w1', pin('bat', 'positive'), hole('tp1')),
        wire('w2', pin('bat', 'negative'), hole('tn1')),
        wire('w3', hole('tp5'), hole('tn5')),
      ],
    });
    const run = runOf(c);
    run.advance(0.001);
    expect(run.faults).toEqual([
      expect.objectContaining({ kind: 'shortCircuit', severity: 'error', components: ['bat'] }),
    ]);
  });

  it('reports a Circuit that cannot be solved as a Fault naming the Components', () => {
    const run = new Run({
      ground: '0',
      elements: [
        { id: 'v', kind: 'voltageSource', component: 'bat', nodes: ['a', '0'], voltage: 9 },
        { id: 'r', kind: 'resistor', component: 'r1', nodes: ['a', '0'], resistance: 100 },
        { id: 'island', kind: 'resistor', component: 'r2', nodes: ['x', 'y'], resistance: 100 },
        { id: 'i', kind: 'currentSource', component: 'src', nodes: ['x', 'y'], current: 1e-3 },
      ],
    });
    expect(run.ok).toBe(false);
    expect(run.faults).toEqual([
      expect.objectContaining({
        kind: 'singular',
        severity: 'error',
        components: ['r2', 'src'],
        values: { floatingNodes: ['x', 'y'] },
      }),
    ]);
  });

  it('rounds up to E12 values', () => {
    expect(nextE12AtLeast(360)).toBe(390);
    expect(nextE12AtLeast(330)).toBe(330);
    expect(nextE12AtLeast(160)).toBe(180);
    expect(nextE12AtLeast(8300)).toBe(10000);
    expect(nextE12AtLeast(0.9)).toBe(1);
  });
});

function nodesOf(c: Circuit, elementId: string): readonly [string, string] {
  const element = buildElectricalNetlist(c, builtInDefinitions).elements.find(
    (e) => e.id === elementId,
  )!;
  if (element.kind === 'bjt' || element.kind === 'mosfet')
    throw new Error('not a two-terminal element');
  return element.nodes;
}
