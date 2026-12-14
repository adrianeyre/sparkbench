import { describe, expect, it } from 'vitest';
import { applyCommand } from '../commands/commands';
import { createDefaultCircuit } from '../circuit';
import { sequentialIds } from '../ids';
import { definitions } from '../definitions';
import { deriveNetlist } from './deriveNetlist';

const BOARD = 'board-1';
const newCircuit = () => createDefaultCircuit(sequentialIds('board'));

describe('deriveNetlist', () => {
  it('a resistor from a10 to a14 puts columns 10 and 14 in different Nets joined only through it', () => {
    const circuit = applyCommand(newCircuit(), {
      type: 'placeComponent',
      componentId: 'r1',
      definitionId: 'resistor',
      placement: {
        type: 'board',
        boardId: BOARD,
        pins: { 1: { type: 'hole', holeId: 'a10' }, 2: { type: 'hole', holeId: 'a14' } },
      },
      rotation: 0,
      settings: { resistance: 220 },
    }).circuit;
    const n = deriveNetlist(circuit, definitions);
    const hole = (h: string) => n.netOf.get(`hole:${BOARD}:${h}`);
    expect(n.pinNet.get('pin:r1:1')).toBe(hole('e10'));
    expect(n.pinNet.get('pin:r1:2')).toBe(hole('e14'));
    expect(hole('a10')).not.toBe(hole('a14'));
    expect(n.unconnectedPins).toEqual([]);
    expect(deriveNetlist(circuit, definitions)).toBe(n);
  });

  it('joins a push button’s paired legs and reports unconnected Pins', () => {
    const circuit = applyCommand(newCircuit(), {
      type: 'placeComponent',
      componentId: 'b1',
      definitionId: 'push-button',
      placement: { type: 'bench', position: { x: 0, y: 0, z: 200 } },
      rotation: 0,
      settings: {},
    }).circuit;
    const n = deriveNetlist(circuit, definitions);
    expect(n.pinNet.get('pin:b1:1')).toBe(n.pinNet.get('pin:b1:1b'));
    expect(n.pinNet.get('pin:b1:1')).not.toBe(n.pinNet.get('pin:b1:2'));
    expect(n.unconnectedPins).toHaveLength(4);
  });
});
