import { describe, expect, it } from 'vitest';
import { applyCommand } from './commands/commands';
import { createDefaultCircuit } from './circuit';
import { sequentialIds } from './ids';
import { definitions } from './definitions';
import { HoleMap } from './boards/holes';
import { candidateFromAnchorHole, snapPlacement, toPlacement } from './placement';
import { builtInComponents as allComponents } from './definitions/builtins';

const BOARD = 'board-1';
const newCircuit = () => createDefaultCircuit(sequentialIds('board'));

const circuit = newCircuit();
const holes = new HoleMap(circuit.boards[0]!, definitions.requireBoard('breadboard'));
const resistor = definitions.requireComponent('resistor');

describe('placement snapping', () => {
  it('puts a resistor anchored at a10 into a10 and a14', () => {
    const c = candidateFromAnchorHole(circuit, holes, resistor, 0, 'a10')!;
    expect(c.valid).toBe(true);
    expect(c.pins).toEqual({ 1: 'a10', 2: 'a14' });
    expect(toPlacement(BOARD, c)).toEqual({
      type: 'board',
      boardId: BOARD,
      pins: { 1: { type: 'hole', holeId: 'a10' }, 2: { type: 'hole', holeId: 'a14' } },
    });
  });

  it('snaps from the pointer at the footprint centre', () => {
    const a = holes.worldPosition('c20')!;
    const b = holes.worldPosition('c24')!;
    const c = snapPlacement(
      circuit,
      holes,
      resistor,
      0,
      { x: (a.x + b.x) / 2 + 0.6, z: a.z - 0.5 },
      2.54,
    )!;
    expect(c.pins).toEqual({ 1: 'c20', 2: 'c24' });
  });

  it('rotates the footprint by 90°', () => {
    const c = candidateFromAnchorHole(
      circuit,
      holes,
      definitions.requireComponent('led'),
      90,
      'c20',
    )!;
    expect(c.pins).toEqual({ anode: 'c20', cathode: 'd20' });
  });

  it('is invalid off the board edge and on occupied Holes', () => {
    expect(candidateFromAnchorHole(circuit, holes, resistor, 0, 'a62')!.valid).toBe(false);
    const placed = applyCommand(circuit, {
      type: 'placeComponent',
      componentId: 'r1',
      definitionId: 'resistor',
      placement: {
        type: 'board',
        boardId: BOARD,
        pins: { 1: { type: 'hole', holeId: 'a10' }, 2: { type: 'hole', holeId: 'a14' } },
      },
      rotation: 0,
      settings: {},
    }).circuit;
    const c = candidateFromAnchorHole(placed, holes, resistor, 0, 'a6')!;
    expect(c.pins['2']).toBe('a10');
    expect(c.valid).toBe(false);
    expect(toPlacement(BOARD, c)).toBeNull();
  });

  it('every Component fits breadboard Holes somewhere', () => {
    for (const def of allComponents) {
      // Boards that sit on the Bench (#166) are wired with jumpers instead.
      if (def.mount === 'bench') continue;
      // Push buttons and DIP ICs straddle the centre gap from row e.
      // Wide boards (an ESP32 DevKit) straddle it from row a instead.
      const straddles = def.pins.some((p) => p.offset.z < 0);
      // Wide boards (the ESP32 DevKit- and NodeMCU-style) straddle it from row a.
      const wide = def.pins.some((p) => p.offset.z < -7);
      const anchor = wide ? 'a30' : straddles ? 'e30' : 'c30';
      // A breadboard power module (the MB102) plugs into the rails at one end.
      const fits = [anchor, 'tp1'].some(
        (hole) => candidateFromAnchorHole(circuit, holes, def, 0, hole)?.valid,
      );
      expect(fits, def.id).toBe(true);
    }
  });

  it('a push button straddles the centre gap', () => {
    const c = candidateFromAnchorHole(
      circuit,
      holes,
      definitions.requireComponent('push-button'),
      0,
      'e30',
    )!;
    expect(c.pins).toEqual({ 1: 'e30', 2: 'e32', '1b': 'f30', '2b': 'f32' });
  });
});
