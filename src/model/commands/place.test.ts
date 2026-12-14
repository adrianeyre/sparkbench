import { describe, expect, it } from 'vitest';
import { applyCommand, CommandError, type Command } from './commands';
import { applyPatches } from './patches';
import { createHistory } from './history';
import { createCircuitStore } from '../store';
import { createDefaultCircuit, type Placement } from '../circuit';
import { sequentialIds } from '../ids';

const BOARD = 'board-1';
const newCircuit = () => createDefaultCircuit(sequentialIds('board'));
const holes = (pins: Record<string, string>): Placement => ({
  type: 'board',
  boardId: BOARD,
  pins: Object.fromEntries(
    Object.entries(pins).map(([pin, holeId]) => [pin, { type: 'hole', holeId }]),
  ),
});

const place = (id: string, pins: Record<string, string>): Command => ({
  type: 'placeComponent',
  componentId: id,
  definitionId: 'resistor',
  placement: holes(pins),
  rotation: 0,
  settings: { resistance: 220 },
});

describe('placeComponent (#25)', () => {
  it("sets each Pin's Hole; its inverse removes the Component exactly", () => {
    const before = newCircuit();
    const applied = applyCommand(before, place('r1', { 1: 'a10', 2: 'a14' }));
    expect(applied.circuit.components).toHaveLength(1);
    expect(applied.circuit.components[0]?.placement).toEqual(holes({ 1: 'a10', 2: 'a14' }));
    expect(applied.inverse).toEqual([{ op: 'remove', collection: 'components', id: 'r1' }]);
    expect(applyPatches(applied.circuit, applied.inverse)).toEqual(before);
  });

  it('is rejected when any Pin would use a Hole already holding another Pin', () => {
    const first = applyCommand(newCircuit(), place('r1', { 1: 'a10', 2: 'a14' })).circuit;
    expect(() => applyCommand(first, place('r2', { 1: 'a14', 2: 'a18' }))).toThrow(CommandError);
    expect(() => applyCommand(first, place('r3', { 1: 'b10', 2: 'b14' }))).not.toThrow();
    expect(() => applyCommand(first, place('r4', { 1: 'c1', 2: 'c1' }))).toThrow(CommandError);
  });

  it('is rejected on a Board that does not exist', () => {
    const command = {
      ...place('r1', { 1: 'a10', 2: 'a14' }),
      placement: { ...holes({ 1: 'a1' }), boardId: 'nope' },
    };
    expect(() => applyCommand(newCircuit(), command)).toThrow(CommandError);
  });

  it('is JSON-serialisable and re-applies identically', () => {
    const command = place('r1', { 1: 'a10', 2: 'a14' });
    const copy = JSON.parse(JSON.stringify(command)) as Command;
    expect(applyCommand(newCircuit(), copy).circuit).toEqual(
      applyCommand(newCircuit(), command).circuit,
    );
  });

  it('undoes and redoes through the history', () => {
    const store = createCircuitStore(newCircuit());
    const history = createHistory(store);
    history.apply(place('r1', { 1: 'a10', 2: 'a14' }));
    expect(store.get().components).toHaveLength(1);
    expect(history.nextUndo()?.type).toBe('placeComponent');
    history.undo();
    expect(store.get()).toEqual(newCircuit());
    expect(history.canRedo()).toBe(true);
    history.redo();
    expect(store.get().components).toHaveLength(1);
  });
});

describe('addBoard / removeBoard (#22)', () => {
  const board = {
    id: 'board-2',
    kind: 'breadboard',
    position: { x: 0, y: 0, z: -80 },
    rotation: 0,
  };

  it('adds a Board and its inverse removes it exactly', () => {
    const before = newCircuit();
    const applied = applyCommand(before, { type: 'addBoard', board });
    expect(applied.circuit.boards.map((b) => b.id)).toEqual(['board-1', 'board-2']);
    expect(applyPatches(applied.circuit, applied.inverse)).toEqual(before);
  });

  it('removeBoard takes its Components with it, and undo puts everything back', () => {
    const used = applyCommand(newCircuit(), place('r1', { 1: 'a1', 2: 'a5' })).circuit;
    const removed = applyCommand(used, { type: 'removeBoard', boardId: 'board-1' });
    expect(removed.circuit.boards).toEqual([]);
    expect(removed.circuit.components).toEqual([]);
    expect(applyPatches(removed.circuit, removed.inverse)).toEqual(used);
  });

  it('rejects a duplicate Board id', () => {
    expect(() =>
      applyCommand(newCircuit(), { type: 'addBoard', board: { ...board, id: 'board-1' } }),
    ).toThrow(CommandError);
  });
});
