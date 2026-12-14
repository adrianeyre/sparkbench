import { describe, expect, it } from 'vitest';

import type { Circuit } from '../circuit';
import { builtInDefinitions as defs } from '../definitions';
import {
  copySelection,
  holeMapsFor,
  rotationsInPlace,
  shiftComponents,
  shiftCopies,
} from '../editing';
import { sequentialIds } from '../ids';
import { createCircuitStore } from '../store';
import { breadboardAt, circuit, hole, onBoard } from '../testing/builders';
import { applyCommand, CommandError, type Command } from './commands';
import { createHistory } from './history';

/** Small seeded PRNG (mulberry32), so a failure can be replayed. */
function prng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PITCH = 2.54;
const ROWS = 'abcdefghij';

/** A random command that is valid for `c`, or null if the one picked doesn't fit. */
function randomCommand(c: Circuit, rand: () => number, id: () => string): Command | null {
  const pick = <T>(items: readonly T[]): T | undefined => items[Math.floor(rand() * items.length)];
  const component = pick(c.components);
  const kind = Math.floor(rand() * 9);
  switch (kind) {
    case 0:
    case 1: {
      const row = ROWS[Math.floor(rand() * ROWS.length)]!;
      const col = 1 + Math.floor(rand() * 55);
      const placed = onBoard(id(), 'resistor', { '1': `${row}${col}`, '2': `${row}${col + 4}` });
      return {
        type: 'placeComponent',
        componentId: placed.id,
        definitionId: 'resistor',
        placement: placed.placement,
        rotation: 0,
        settings: placed.settings,
      };
    }
    case 2: {
      if (!component) return null;
      const offset = {
        dx: (Math.floor(rand() * 5) - 2) * PITCH,
        dz: (Math.floor(rand() * 3) - 1) * PITCH,
      };
      const shifted = shiftComponents(c, [component.id], offset, holeMapsFor(c, defs));
      return shifted?.valid ? { type: 'moveComponent', ...shifted.moves[0]! } : null;
    }
    case 3: {
      const moves = component ? rotationsInPlace(c, [component.id], defs) : null;
      return moves ? { type: 'rotateComponent', ...moves[0]! } : null;
    }
    case 4:
      return component ? { type: 'removeComponent', componentId: component.id } : null;
    case 5: {
      const ids = c.components.slice(0, 2).map((x) => x.id);
      if (ids.length === 0) return null;
      const copies = shiftCopies(
        copySelection(c, ids, id),
        { dx: 0, dz: -PITCH },
        holeMapsFor(c, defs),
      );
      return copies ? { type: 'duplicateComponents', ...copies } : null;
    }
    case 6: {
      const a = `${pick([...ROWS])}${1 + Math.floor(rand() * 60)}`;
      const b = `tp${1 + Math.floor(rand() * 50)}`;
      return {
        type: 'addWire',
        wire: { id: id(), from: hole(a), to: hole(b), bendPoints: [], colour: '#d62828' },
      };
    }
    case 7: {
      const w = pick(c.wires);
      return w ? { type: 'editWire', wireId: w.id, colour: '#4433ee' } : null;
    }
    default: {
      return component
        ? {
            type: 'changeSetting',
            componentId: component.id,
            settingId: 'resistance',
            value: Math.round(rand() * 1000) + 1,
          }
        : null;
    }
  }
}

describe('undo/redo fuzz (#29)', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    it(`seed ${seed}: undoing then redoing 50 random commands returns to the same Circuit`, () => {
      const rand = prng(seed);
      const id = sequentialIds(`s${seed}`);
      const start = circuit({ boards: [breadboardAt()] });
      const store = createCircuitStore(start);
      const history = createHistory(store);
      const snapshots: Circuit[] = [start];
      let applied = 0;
      for (let attempts = 0; applied < 50 && attempts < 5000; attempts++) {
        const command = randomCommand(store.get(), rand, id);
        if (!command) continue;
        try {
          applyCommand(store.get(), command);
        } catch (error) {
          if (error instanceof CommandError) continue;
          throw error;
        }
        history.apply(command);
        snapshots.push(store.get());
        applied++;
      }
      expect(applied).toBe(50);
      const end = store.get();

      for (let i = 49; i >= 0; i--) {
        expect(history.undo()).toBe(true);
        expect(store.get()).toEqual(snapshots[i]);
      }
      expect(history.canUndo()).toBe(false);
      expect(store.get()).toEqual(start);

      for (let i = 1; i <= 50; i++) {
        expect(history.redo()).toBe(true);
        expect(store.get()).toEqual(snapshots[i]);
      }
      expect(store.get()).toEqual(end);
      expect(history.canRedo()).toBe(false);
    });
  }

  it('a new command after an undo clears the redo stack', () => {
    const store = createCircuitStore(circuit({ boards: [breadboardAt()] }));
    const history = createHistory(store);
    const place = (holeA: string, holeB: string, cid: string): Command => {
      const p = onBoard(cid, 'resistor', { '1': holeA, '2': holeB });
      return {
        type: 'placeComponent',
        componentId: cid,
        definitionId: 'resistor',
        placement: p.placement,
        rotation: 0,
        settings: p.settings,
      };
    };
    history.apply(place('a1', 'a5', 'r1'));
    history.apply(place('b1', 'b5', 'r2'));
    history.undo();
    history.undo();
    expect(history.canRedo()).toBe(true);
    history.apply(place('c1', 'c5', 'r3'));
    expect(history.canRedo()).toBe(false);
    expect(history.redo()).toBe(false);
    expect(store.get().components.map((c) => c.id)).toEqual(['r3']);
  });

  it('the history holds at most 200 commands; the oldest are dropped', () => {
    const store = createCircuitStore(circuit({ boards: [breadboardAt()] }));
    const history = createHistory(store);
    const id = sequentialIds('w');
    for (let i = 0; i < 250; i++) {
      history.apply({
        type: 'addWire',
        wire: {
          id: id(),
          from: hole(`a${(i % 60) + 1}`),
          to: hole(`tp${(i % 50) + 1}`),
          bendPoints: [],
          colour: '#d62828',
        },
      });
      // Remove it again so Holes stay free for the next Wire.
      history.apply({ type: 'removeWire', wireId: store.get().wires.at(-1)!.id });
    }
    let undone = 0;
    while (history.undo()) undone++;
    expect(undone).toBe(200);
    // The 300 oldest steps were dropped, so the first 150 Wires stay added and removed again.
    expect(store.get().wires).toEqual([]);
  });
});
