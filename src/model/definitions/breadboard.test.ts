import { describe, expect, it } from 'vitest';
import { breadboard, BREADBOARD_RAIL_LENGTH } from './breadboard';
import { validateBoardDefinition } from './validate';
import { HoleMap } from '../boards/holes';
import { deriveNetlist } from '../netlist/deriveNetlist';
import { definitions } from './index';
import { createDefaultCircuit } from '../circuit';
import { sequentialIds } from '../ids';

const BOARD = 'board-1';
const newCircuit = () => createDefaultCircuit(sequentialIds('board'));

const circuit = newCircuit();
const board = circuit.boards[0]!;

describe('breadboard Board (#22)', () => {
  it('has 630 terminal Holes plus 4 rails × 50 Holes, each with a unique id', () => {
    const terminal = breadboard.holes.filter((h) => /^[a-j]\d+$/.test(h));
    const rails = breadboard.holes.filter((h) => /^(tp|tn|bp|bn)\d+$/.test(h));
    expect(terminal).toHaveLength(630);
    expect(BREADBOARD_RAIL_LENGTH).toBe(50);
    expect(rails).toHaveLength(200);
    expect(breadboard.holes).toHaveLength(830);
    expect(new Set(breadboard.holes).size).toBe(830);
    expect(validateBoardDefinition(breadboard)).toEqual([]);
  });

  it('Hole ids are stable', () => {
    expect(breadboard.holes[0]).toBe('a1');
    expect(breadboard.holes).toContain('j63');
    expect(breadboard.holes).toContain('bp50');
    expect(breadboard.layout.holes.map((h) => h.id)).toEqual(breadboard.holes);
  });

  it('Net derivation on an empty breadboard yields 126 terminal strips + 4 rail strips', () => {
    const netlist = deriveNetlist(circuit, definitions);
    expect(netlist.nets).toHaveLength(130);
    const railNets = netlist.nets.filter((n) =>
      n.members.some((p) => /:(tp|tn|bp|bn)\d+$/.test(p)),
    );
    expect(railNets).toHaveLength(4);
    expect(railNets.every((n) => n.members.length === 50)).toBe(true);
    expect(netlist.nets.filter((n) => n.members.length === 5)).toHaveLength(126);
  });

  it('same strip joins; a5/f5 and Holes across the centre gap never join', () => {
    const { netOf } = deriveNetlist(circuit, definitions);
    const net = (hole: string) => netOf.get(`hole:${BOARD}:${hole}`);
    expect(net('a5')).toBe(net('e5'));
    expect(net('b5')).toBe(net('c5'));
    expect(net('a5')).not.toBe(net('f5'));
    expect(net('a5')).not.toBe(net('a6'));
    for (let c = 1; c <= 63; c++) {
      for (const near of ['a', 'b', 'c', 'd', 'e']) {
        expect(net(`${near}${c}`)).not.toBe(net(`f${c}`));
        expect(net(`${near}${c}`)).not.toBe(net(`j${c}`));
      }
    }
    expect(net('tp1')).toBe(net('tp50'));
    expect(net('tp1')).not.toBe(net('tn1'));
  });
});

describe('Hole lookup (#22)', () => {
  const holes = new HoleMap(board, breadboard);

  it('maps Hole id ↔ world position', () => {
    const p = holes.worldPosition('c10');
    expect(p).not.toBeNull();
    expect(holes.nearestHole(p!)).toBe('c10');
    expect(p!.y).toBe(breadboard.layout.size.y);
  });

  it('returns the correct Hole within half a pitch and null beyond the snap radius', () => {
    const p = holes.worldPosition('e20')!;
    expect(holes.nearestHole({ x: p.x + 0.85, z: p.z - 0.85 })).toBe('e20');
    expect(holes.nearestHole({ x: p.x + 1.25, z: p.z })).toBe('e20');
    expect(holes.nearestHole({ x: 500, z: 500 })).toBeNull();
    // Middle of the centre gap is more than half a pitch from any Hole.
    expect(holes.nearestHole({ x: p.x, z: 0 })).toBeNull();
  });

  it('respects Board rotation and position', () => {
    const turned = new HoleMap(
      { ...board, position: { x: 100, y: 0, z: -50 }, rotation: 90 },
      breadboard,
    );
    const p = turned.worldPosition('a1')!;
    expect(turned.nearestHole(p)).toBe('a1');
    const local = breadboard.layout.holes[0]!;
    expect(p.x).toBeCloseTo(100 + local.z);
    expect(p.z).toBeCloseTo(-50 - local.x);
  });
});
