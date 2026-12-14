import { describe, expect, it } from 'vitest';

import type { Circuit } from '../../model/circuit';
import { definitions } from '../../model/definitions';
import type { Fault } from '../../sim/faults';
import { faultVisuals } from './fault-visuals';

const hole = (holeId: string) => ({ type: 'hole' as const, boardId: 'bb', holeId });
const wire = (
  id: string,
  from: Circuit['wires'][number]['from'],
  to: Circuit['wires'][number]['to'],
) => ({
  id,
  from,
  to,
  bendPoints: [],
  colour: '#000000',
});

const circuit: Circuit = {
  boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
  components: [
    {
      id: 'supply',
      definitionId: 'battery',
      placement: { type: 'bench', position: { x: -60, y: 0, z: 30 } },
      rotation: 0,
      settings: { voltage: 9 },
    },
    {
      id: 'resistor',
      definitionId: 'resistor',
      placement: {
        type: 'board',
        boardId: 'bb',
        pins: { 1: { type: 'hole', holeId: 'a10' }, 2: { type: 'hole', holeId: 'a14' } },
      },
      rotation: 0,
      settings: { resistance: 470 },
    },
  ],
  wires: [
    wire('lead-plus', { type: 'pin', componentId: 'supply', pinId: 'positive' }, hole('tp1')),
    wire('lead-minus', { type: 'pin', componentId: 'supply', pinId: 'negative' }, hole('tn1')),
    wire('feed', hole('tp2'), hole('e10')),
    wire('return', hole('e14'), hole('tn2')),
    wire('short', hole('tp20'), hole('tn20')),
  ],
} as unknown as Circuit;

const short: Fault = {
  id: 'short:supply',
  kind: 'shortCircuit',
  severity: 'damage',
  components: ['supply'],
} as unknown as Fault;

describe('faultVisuals', () => {
  it('highlights only the Wires on the route of a short, not every Wire on its Nets', () => {
    const state = faultVisuals([short], circuit, definitions, null);
    expect(state.shorts).toHaveLength(1);
    expect([...state.shorts[0]!.wires].sort()).toEqual(['lead-minus', 'lead-plus', 'short']);
    expect(state.shorts[0]!.components).toEqual(['supply']);
    expect(state.shorts[0]!.points).toContainEqual(hole('tp20'));
  });

  it('with no Faults (after Reset) the state is empty', () => {
    expect(faultVisuals([], circuit, definitions, null)).toEqual({
      damaged: [],
      warnings: [],
      shorts: [],
    });
  });

  it('splits damage and warnings', () => {
    const faults = [
      { id: 'a', kind: 'overCurrent', severity: 'damage', components: ['led'] },
      { id: 'b', kind: 'overPower', severity: 'warning', components: ['resistor'] },
    ] as unknown as Fault[];
    expect(faultVisuals(faults, circuit, definitions, null)).toMatchObject({
      damaged: ['led'],
      warnings: ['resistor'],
    });
  });
});
