import { describe, expect, it } from 'vitest';
import type { ReferenceCircuit } from '../reference/types';
import { parsePrintOutput, parseWrdata, toFixture, toSpiceDeck } from './spice-deck';

const circuit: ReferenceCircuit = {
  name: 'demo',
  description: 'everything',
  op: true,
  tran: { stop: 1, sampleInterval: 0.01 },
  netlist: {
    ground: 'gnd',
    elements: [
      { id: 'B', kind: 'voltageSource', nodes: ['p', 'gnd'], voltage: 9, seriesResistance: 1 },
      { id: 'R', kind: 'resistor', nodes: ['p', 'a'], resistance: 330 },
      {
        id: 'D',
        kind: 'diode',
        nodes: ['a', 'k'],
        saturationCurrent: 1e-18,
        emissionCoefficient: 2,
        seriesResistance: 2,
      },
      { id: 'S', kind: 'switch', nodes: ['k', 'c'], closed: true },
      { id: 'C', kind: 'capacitor', nodes: ['c', 'gnd'], capacitance: 1e-4, initialVoltage: 1 },
      { id: 'I', kind: 'currentSource', nodes: ['gnd', 'c'], current: 1e-3 },
    ],
  },
};

describe('toSpiceDeck', () => {
  it('converts every primitive and asks ngspice for each Node voltage and element current', () => {
    const deck = toSpiceDeck(circuit);
    expect(deck.text).toContain('RS1 n1 x1 1\nV1 x1 0 DC 9');
    expect(deck.text).toContain('R2 n1 n2 330');
    expect(deck.text).toContain('D3 n2 n3 dmod3');
    expect(deck.text).toContain('.model dmod3 D(IS=1e-18 N=2 RS=2)');
    expect(deck.text).toContain('R4 n3 n4 0.001');
    expect(deck.text).toContain('C5 n4 0 0.0001 IC=1');
    expect(deck.text).toContain('I6 0 n4 DC 0.001');
    expect(deck.text).toContain('print v(n1) v(n2) v(n3) v(n4) i(v1) @r2[i] @d3[id] @r4[i] @c5[i]');
    expect(deck.text).toContain('tran 0.01 1 0 0.01 uic');
    expect(deck.nodes.get('gnd')).toBe('0');
  });

  it('builds a fixture from ngspice output', () => {
    const deck = toSpiceDeck({ ...circuit, tran: { stop: 0.01, sampleInterval: 0.01 } });
    const printed = parsePrintOutput(
      [
        'v(n1) = 8.9',
        'v(n2) = 1.8',
        'v(n3) = 1.0',
        'v(n4) = 1.0',
        'i(v1) = -1e-3',
        '@r2[i] = 1e-3',
        '@d3[id] = 1e-3',
        '@r4[i] = 1e-3',
        '@c5[i] = 0',
      ].join('\n'),
    );
    const tran = parseWrdata(' time v(n1) v(n2) v(n3) v(n4)\n 0 9 1 1 1\n 1e-2 9 2 2 2\n');
    const fixture = toFixture(circuit, deck, 'ngspice-47', printed, tran);
    expect(fixture.op!.nodeVoltages).toEqual({ p: 8.9, a: 1.8, k: 1, c: 1 });
    expect(fixture.op!.currents).toEqual({ B: -1e-3, R: 1e-3, D: 1e-3, S: 1e-3, C: 0 });
    expect(fixture.tran!.times).toEqual([0, 0.01]);
    expect(fixture.tran!.nodeVoltages['a']).toEqual([1, 2]);
  });
});
