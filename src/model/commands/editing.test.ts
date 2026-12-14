import { describe, expect, it } from 'vitest';

import type { Circuit } from '../circuit';
import { builtInDefinitions as defs } from '../definitions';
import {
  copySelection,
  holeMapsFor,
  rotationInPlace,
  rotationsInPlace,
  shiftComponents,
  shiftCopies,
} from '../editing';
import { sequentialIds } from '../ids';
import { createCircuitStore } from '../store';
import { breadboardAt, circuit, hole, onBoard, pin, wire } from '../testing/builders';
import { applyCommand, CommandError, type Command } from './commands';
import { createHistory } from './history';
import { applyPatches } from './patches';

const PITCH = 2.54;

/** Two resistors, an LED, and Wires: one between the resistors, one to a Hole, one to the LED. */
function bench(): Circuit {
  return circuit({
    boards: [breadboardAt()],
    components: [
      onBoard('r1', 'resistor', { '1': 'a10', '2': 'a14' }),
      onBoard('r2', 'resistor', { '1': 'b20', '2': 'b24' }),
      onBoard('led', 'led', { anode: 'c30', cathode: 'c31' }),
    ],
    wires: [
      wire('inside', pin('r1', '2'), pin('r2', '1')),
      wire('toHole', pin('r1', '1'), hole('tp3')),
      wire('toLed', pin('r2', '2'), pin('led', 'anode')),
    ],
  });
}

/** Applying a command and then its inverse gives back a Circuit deep-equal to the original. */
function expectExactInverse(before: Circuit, command: Command): Circuit {
  const applied = applyCommand(before, command);
  expect(applied.circuit).not.toEqual(before);
  expect(applyPatches(applied.circuit, applied.inverse)).toEqual(before);
  expect(applyPatches(applyPatches(applied.circuit, applied.inverse), applied.forward)).toEqual(
    applied.circuit,
  );
  return applied.circuit;
}

describe('move, rotate and delete have exact inverses (#26)', () => {
  it('moveComponent', () => {
    const maps = holeMapsFor(bench(), defs);
    const shifted = shiftComponents(bench(), ['r1'], { dx: PITCH, dz: 0 }, maps)!;
    expect(shifted.valid).toBe(true);
    const [move] = shifted.moves;
    const after = expectExactInverse(bench(), { type: 'moveComponent', ...move! });
    expect(after.components[0]!.placement).toEqual(
      onBoard('r1', 'resistor', { '1': 'a11', '2': 'a15' }).placement,
    );
  });

  it('rotateComponent turns 90° about the first Pin', () => {
    const move = rotationInPlace(bench(), 'r1', defs)!;
    expect(move.rotation).toBe(90);
    // A quarter turn takes the second leg from along the row to across the rows, a → e.
    expect(move.placement).toEqual(onBoard('r1', 'resistor', { '1': 'a10', '2': 'e10' }).placement);
    expectExactInverse(bench(), { type: 'rotateComponent', ...move });
  });

  it('removeComponent', () => {
    expectExactInverse(bench(), { type: 'removeComponent', componentId: 'r2' });
  });

  it('rotation is refused when a target Hole is taken', () => {
    const blocked = circuit({
      ...bench(),
      components: [...bench().components, onBoard('r3', 'resistor', { '1': 'e10', '2': 'e14' })],
    });
    expect(rotationInPlace(blocked, 'r1', defs)).toBeNull();
    const forced = {
      type: 'rotateComponent',
      componentId: 'r1',
      placement: onBoard('r1', 'resistor', { '1': 'a10', '2': 'e10' }).placement,
      rotation: 90,
    } as const;
    expect(() => applyCommand(blocked, forced)).toThrow(CommandError);
  });

  it('a move onto a taken Hole is refused', () => {
    const command: Command = {
      type: 'moveComponent',
      componentId: 'r1',
      placement: onBoard('r1', 'resistor', { '1': 'b16', '2': 'b20' }).placement,
    };
    expect(() => applyCommand(bench(), command)).toThrow(CommandError);
  });

  it('a Hole with a Wire end in it is taken', () => {
    const command: Command = {
      type: 'moveComponent',
      componentId: 'led',
      placement: onBoard('led', 'led', { anode: 'tp3', cathode: 'tp4' }).placement,
    };
    expect(() => applyCommand(bench(), command)).toThrow(/Hole tp3/);
  });

  it('deleting a Component removes its Wires in the same command, and undo restores both', () => {
    const store = createCircuitStore(bench());
    const history = createHistory(store);
    history.apply({ type: 'removeComponent', componentId: 'r1' });
    expect(store.get().components.map((c) => c.id)).toEqual(['r2', 'led']);
    expect(store.get().wires.map((w) => w.id)).toEqual(['toLed']);
    expect(history.undo()).toBe(true);
    expect(store.get()).toEqual(bench());
    expect(history.canUndo()).toBe(false);
  });
});

describe('multi-select (#27)', () => {
  it('moving several Components is one command, and one undo restores every Component', () => {
    const maps = holeMapsFor(bench(), defs);
    const shifted = shiftComponents(bench(), ['r1', 'r2', 'led'], { dx: 0, dz: -PITCH }, maps)!;
    expect(shifted.valid).toBe(true);
    const store = createCircuitStore(bench());
    const history = createHistory(store);
    history.apply({ type: 'moveComponents', moves: shifted.moves });
    expect(store.get().components.map((c) => c.placement)).toEqual([
      onBoard('r1', 'resistor', { '1': 'b10', '2': 'b14' }).placement,
      onBoard('r2', 'resistor', { '1': 'c20', '2': 'c24' }).placement,
      onBoard('led', 'led', { anode: 'd30', cathode: 'd31' }).placement,
    ]);
    expect(history.undo()).toBe(true);
    expect(store.get()).toEqual(bench());
    expect(history.canUndo()).toBe(false);
  });

  it('Components moving together may take each other’s Holes', () => {
    const maps = holeMapsFor(bench(), defs);
    const both = circuit({
      boards: [breadboardAt()],
      components: [
        onBoard('x', 'resistor', { '1': 'a10', '2': 'a14' }),
        onBoard('y', 'resistor', { '1': 'a15', '2': 'a19' }),
      ],
    });
    const shifted = shiftComponents(both, ['x', 'y'], { dx: PITCH * 5, dz: 0 }, maps)!;
    expect(shifted.valid).toBe(true);
    expect(() =>
      applyCommand(both, { type: 'moveComponents', moves: shifted.moves }),
    ).not.toThrow();
    expect(shiftComponents(both, ['x'], { dx: PITCH * 5, dz: 0 }, maps)!.valid).toBe(false);
  });

  it('a move off the Board is impossible', () => {
    const maps = holeMapsFor(bench(), defs);
    expect(shiftComponents(bench(), ['r1'], { dx: -PITCH * 20, dz: 0 }, maps)).toBeNull();
  });

  it('rotating several Components is one command with an exact inverse', () => {
    const moves = rotationsInPlace(bench(), ['r1', 'led'], defs)!;
    expect(moves).toHaveLength(2);
    expectExactInverse(bench(), { type: 'rotateComponents', moves });
  });

  it('deleting several Components removes them and their Wires in one undo step', () => {
    const store = createCircuitStore(bench());
    const history = createHistory(store);
    history.apply({ type: 'removeComponents', componentIds: ['r1', 'led'] });
    expect(store.get().components.map((c) => c.id)).toEqual(['r2']);
    expect(store.get().wires).toEqual([]);
    history.undo();
    expect(store.get()).toEqual(bench());
  });

  it('duplicating two Components and the Wire between them makes new ids and keeps only the internal Wire', () => {
    const original = bench();
    const copies = copySelection(original, ['r1', 'r2'], sequentialIds('copy'));
    const placed = shiftCopies(copies, { dx: 0, dz: -PITCH * 2 }, holeMapsFor(original, defs))!;
    expect(placed.components.map((c) => c.id)).toEqual(['copy-1', 'copy-2']);
    expect(placed.wires).toEqual([
      { ...original.wires[0]!, id: 'copy-3', from: pin('copy-1', '2'), to: pin('copy-2', '1') },
    ]);
    // 'toHole' (to a Hole) and 'toLed' (to the unselected LED) are not copied.
    expect(placed.components.map((c) => c.placement)).toEqual([
      onBoard('copy-1', 'resistor', { '1': 'c10', '2': 'c14' }).placement,
      onBoard('copy-2', 'resistor', { '1': 'd20', '2': 'd24' }).placement,
    ]);

    const store = createCircuitStore(original);
    const history = createHistory(store);
    history.apply({ type: 'duplicateComponents', ...placed });
    const ids = store.get().components.map((c) => c.id);
    expect(ids).toEqual(['r1', 'r2', 'led', 'copy-1', 'copy-2']);
    expect(new Set(ids).size).toBe(ids.length);
    expect(store.get().wires.map((w) => w.id)).toEqual(['inside', 'toHole', 'toLed', 'copy-3']);
    history.undo();
    expect(store.get()).toEqual(original);
  });

  it('a duplicate on top of the originals is refused', () => {
    const copies = copySelection(bench(), ['r1'], sequentialIds('copy'));
    expect(() => applyCommand(bench(), { type: 'duplicateComponents', ...copies })).toThrow(
      CommandError,
    );
  });
});

describe('moving a Wire end', () => {
  it('editWire moves one end to another Hole, with an exact inverse', () => {
    const after = expectExactInverse(bench(), {
      type: 'editWire',
      wireId: 'toHole',
      to: hole('tp7'),
    });
    const moved = after.wires.find((w) => w.id === 'toHole')!;
    expect(moved.from).toEqual(pin('r1', '1'));
    expect(moved.to).toEqual(hole('tp7'));
  });

  it('can move an end from a Pin onto a Hole', () => {
    const after = expectExactInverse(bench(), {
      type: 'editWire',
      wireId: 'toLed',
      from: hole('j40'),
    });
    expect(after.wires.find((w) => w.id === 'toLed')!.from).toEqual(hole('j40'));
  });

  it('refuses an end on the same connection point as the other end', () => {
    expect(() =>
      applyCommand(bench(), { type: 'editWire', wireId: 'toHole', from: hole('tp3') }),
    ).toThrow(CommandError);
  });

  it('refuses an end on a Board that is not there', () => {
    expect(() =>
      applyCommand(bench(), {
        type: 'editWire',
        wireId: 'toHole',
        to: { type: 'hole', boardId: 'missing', holeId: 'a1' },
      }),
    ).toThrow(CommandError);
  });
});
