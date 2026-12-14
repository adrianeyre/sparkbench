import { describe, expect, it } from 'vitest';

import { builtInDefinitions } from '../definitions';
import {
  breadboardAt,
  circuit,
  hole,
  ledCircuit,
  onBench,
  onBoard,
  pin,
  wire,
} from '../testing/builders';
import { checkConnections } from './check';

const check = (c: Parameters<typeof checkConnections>[0]) =>
  checkConnections(c, builtInDefinitions);

describe('pre-power connection check (#37)', () => {
  it('a correct battery + resistor + LED Circuit produces no Faults', () => {
    expect(check(ledCircuit(220))).toEqual([]);
  });

  it('an LED with one leg in an otherwise empty strip is reported as an unconnected Pin', () => {
    // Battery + rail → resistor → LED anode; the LED's cathode sits alone in column 30.
    const good = ledCircuit(220);
    const c = {
      ...good,
      components: good.components.map((x) =>
        x.id === 'led' ? onBoard('led', 'led', { anode: 'b10', cathode: 'c30' }) : x,
      ),
    };
    const faults = check(c);
    // The battery − is left with nothing on it too; the LED's own Fault is its cathode.
    const unconnected = faults.filter(
      (f) => f.kind === 'unconnectedPin' && f.components.includes('led'),
    );
    expect(unconnected).toHaveLength(1);
    expect(unconnected[0]).toMatchObject({
      severity: 'warning',
      components: ['led'],
      pins: [{ type: 'pin', componentId: 'led', pinId: 'cathode' }],
    });
    expect(faults.some((f) => f.kind === 'floatingNet')).toBe(false);
  });

  it('a Wire straight across battery + and − is a blocking short with both Pins identified', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [onBench('bat', 'battery')],
      wires: [wire('short', pin('bat', 'positive'), pin('bat', 'negative'))],
    });
    const [first] = check(c);
    expect(first).toMatchObject({
      kind: 'shortedSource',
      severity: 'blocking',
      components: ['bat'],
      wires: ['short'],
    });
    expect(first!.pins).toEqual([
      { type: 'pin', componentId: 'bat', pinId: 'positive' },
      { type: 'pin', componentId: 'bat', pinId: 'negative' },
    ]);
  });

  it('finds a short made through the breadboard rails too, and lists it first', () => {
    const good = ledCircuit(220);
    const c = { ...good, wires: [...good.wires, wire('bridge', hole('tp10'), hole('tn10'))] };
    const faults = check(c);
    expect(faults[0]?.kind).toBe('shortedSource');
    expect(faults[0]?.wires).toContain('bridge');
  });

  it('reports Components joined to each other but to no source as floating', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [
        onBoard('r1', 'resistor', { '1': 'a10', '2': 'a14' }),
        onBoard('led', 'led', { anode: 'b14', cathode: 'b15' }),
        onBoard('r2', 'resistor', { '1': 'c15', '2': 'c10' }),
      ],
    });
    const floating = check(c).filter((f) => f.kind === 'floatingNet');
    expect(floating).toHaveLength(1);
    expect(floating[0]!.components).toEqual(['led', 'r1', 'r2']);
    expect(floating[0]!.severity).toBe('warning');
  });

  it('warns, without blocking, when nothing marks 0 V', () => {
    // A Circuit with Components but no source or Ground at all.
    const c = circuit({
      boards: [breadboardAt()],
      components: [onBoard('r1', 'resistor', { '1': 'a10', '2': 'a14' })],
    });
    const ground = check(c).find((f) => f.kind === 'missingGround');
    expect(ground?.severity).toBe('warning');
    // A battery's − is an obvious reference, so the LED Circuit has no such warning.
    expect(check(ledCircuit(220)).some((f) => f.kind === 'missingGround')).toBe(false);
  });

  it('only shorts block', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [onBoard('led', 'led', { anode: 'a10', cathode: 'a11' })],
    });
    expect(check(c).every((f) => f.severity === 'warning')).toBe(true);
  });

  describe('ICs (#67)', () => {
    /** A 74HC08 with Pin 1 in e20: Pins 1–7 in e20–e26, Pins 8–14 in f26–f20. */
    const gateCircuit = (powered: boolean) => {
      const base = ledCircuit(220);
      const pins = Object.fromEntries(
        Array.from({ length: 14 }, (_, i) => {
          const n = i + 1;
          return [String(n), n <= 7 ? `e${19 + n}` : `f${34 - n}`];
        }),
      );
      return circuit({
        ...base,
        components: [...base.components, onBoard('u1', 'and-gate', pins)],
        wires: powered
          ? [
              ...base.wires,
              wire('vcc', hole('tp10'), hole('g20')),
              wire('gnd', hole('tn10'), hole('a26')),
            ]
          : base.wires,
      });
    };

    it('an IC with no power connected produces a pre-power warning naming its supply Pins', () => {
      const faults = check(gateCircuit(false)).filter((f) => f.components.includes('u1'));
      expect(faults).toEqual([
        expect.objectContaining({
          kind: 'unpoweredIc',
          severity: 'warning',
          components: ['u1'],
          pins: [
            { type: 'pin', componentId: 'u1', pinId: '14' },
            { type: 'pin', componentId: 'u1', pinId: '7' },
          ],
        }),
      ]);
    });

    it('a powered IC with spare gates has no warnings: unused gate Pins may stay unconnected', () => {
      expect(check(gateCircuit(true)).filter((f) => f.components.includes('u1'))).toEqual([]);
    });

    it('a board on the Bench powers itself from USB: no supply warning (#178)', () => {
      const base = ledCircuit(220);
      const pi = {
        id: 'pi',
        definitionId: 'pi-board',
        placement: { type: 'bench' as const, position: { x: -60, y: 0, z: -80 } },
        rotation: 0,
        settings: {},
      };
      const faults = check(circuit({ ...base, components: [...base.components, pi] }));
      expect(faults.filter((f) => f.components.includes('pi'))).toEqual([]);
    });
  });
});
