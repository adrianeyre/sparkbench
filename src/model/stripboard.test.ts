import { describe, expect, it } from 'vitest';

import type { Circuit } from './circuit';
import { applyCommand, CommandError, findCut } from './commands/commands';
import { createHistory } from './commands/history';
import {
  builtInDefinitions as definitions,
  halfSizeBreadboard,
  miniBreadboard,
  stripboard,
  stripOfHole,
} from './definitions';
import { boardDefinitions } from './definitions/catalogue';
import { checkConnections } from './netlist/check';
import { deriveNetlist, pinKey } from './netlist/deriveNetlist';
import { fixturesForVersion } from './persistence/fixtures/fixtures';
import { CURRENT_VERSION, migrateV9ToV10 } from './persistence/migrations';
import { pack, unpack } from './persistence/pack';
import { deserialise, serialise } from './persistence/serialise';
import { createCircuitStore } from './store';
import {
  breadboardAt,
  circuit,
  cut,
  joint,
  onBoard,
  onPads,
  stripboardAt,
} from './testing/builders';

/**
 * The stripboard and its Track cuts (#268, ADR-0097), and the half-size and
 * mini breadboards.
 */

/** Two resistors end to end along strip c of a stripboard, every Pin soldered. */
function alongStrip(parts: Partial<Circuit> = {}): Circuit {
  return circuit({
    boards: [stripboardAt()],
    components: [
      onPads('r1', 'resistor', { '1': 'c1', '2': 'c5' }, {}, 'sb'),
      onPads('r2', 'resistor', { '1': 'c7', '2': 'c11' }, {}, 'sb'),
    ],
    joints: [
      joint('j1', 'r1', '1'),
      joint('j2', 'r1', '2'),
      joint('j3', 'r2', '1'),
      joint('j4', 'r2', '2'),
    ],
    ...parts,
  });
}

const netOfPin = (c: Circuit, componentId: string, pinId: string) =>
  deriveNetlist(c, definitions).pinNet.get(pinKey(componentId, pinId));

describe('the stripboard definition (#268)', () => {
  it('is 24 copper strips of 37 Holes, every Hole a Pad, each strip in order along it', () => {
    expect(stripboard.pads).toHaveLength(24 * 37);
    expect(stripboard.holes).toHaveLength(0);
    expect(stripboard.connectionGroups).toHaveLength(24);
    expect(stripboard.connectionGroups[2]).toEqual(
      Array.from({ length: 37 }, (_, i) => `c${i + 1}`),
    );
    expect(stripboard.trackCuts).toBe(true);
    expect(stripOfHole('c12')).toBe('c');
    // A real 95 × 64 mm board at 2.54 mm pitch.
    expect(stripboard.layout.size.x).toBeCloseTo(95.25, 1);
    const a1 = stripboard.layout.pads.find((p) => p.id === 'a1')!;
    const a2 = stripboard.layout.pads.find((p) => p.id === 'a2')!;
    const b1 = stripboard.layout.pads.find((p) => p.id === 'b1')!;
    expect(a2.x - a1.x).toBeCloseTo(2.54, 6);
    expect(a1.z - b1.z).toBeCloseTo(2.54, 6);
    expect(boardDefinitions.get('stripboard')?.trackCuts).toBe(true);
    expect(boardDefinitions.get('perfboard')?.trackCuts).toBe(false);
  });
});

describe('Nets on a stripboard (#268)', () => {
  it('[unit] soldered Pins on one strip share a Net; unsoldered ones do not join it', () => {
    const c = alongStrip();
    expect(netOfPin(c, 'r1', '2')).toBe(netOfPin(c, 'r2', '1'));
    const loose = alongStrip({ joints: [joint('j1', 'r1', '1'), joint('j4', 'r2', '2')] });
    // Every Pin on strip c, but only the outer two soldered: they join through the strip.
    expect(netOfPin(loose, 'r1', '1')).toBe(netOfPin(loose, 'r2', '2'));
    expect(netOfPin(loose, 'r1', '2')).not.toBe(netOfPin(loose, 'r2', '1'));
    expect(deriveNetlist(loose, definitions).unsolderedPins).toHaveLength(2);
  });

  it('[unit] a Track cut between two Pins splits the strip into two Nets', () => {
    const c = alongStrip({ cuts: [cut('k1', 'c6')] });
    expect(netOfPin(c, 'r1', '2')).not.toBe(netOfPin(c, 'r2', '1'));
    const netlist = deriveNetlist(c, definitions);
    // Each side keeps its own Holes; the cut Hole joins neither.
    expect(netlist.netOf.get('pad:sb:c5')).toBe(netlist.netOf.get('pad:sb:c4'));
    expect(netlist.netOf.get('pad:sb:c7')).toBe(netlist.netOf.get('pad:sb:c8'));
    expect(netlist.netOf.get('pad:sb:c6')).not.toBe(netlist.netOf.get('pad:sb:c5'));
    expect(netlist.netOf.get('pad:sb:c6')).not.toBe(netlist.netOf.get('pad:sb:c7'));
  });

  it('a cut at a Pin’s own Hole cuts that Pin off both sides', () => {
    const c = alongStrip({ cuts: [cut('k1', 'c5')] });
    expect(netOfPin(c, 'r1', '2')).not.toBe(netOfPin(c, 'r2', '1'));
    const netlist = deriveNetlist(c, definitions);
    expect(netlist.netOf.get('pad:sb:c4')).not.toBe(netOfPin(c, 'r1', '2'));
  });

  it('a cut on one strip leaves the others whole', () => {
    const c = alongStrip({ cuts: [cut('k1', 'd6')] });
    expect(netOfPin(c, 'r1', '2')).toBe(netOfPin(c, 'r2', '1'));
  });

  it('a battery, resistor and LED soldered across a cut strip light the LED path', () => {
    const c = circuit({
      boards: [stripboardAt()],
      components: [
        onPads('bat', 'battery', { positive: 'a2', negative: 'h2' }, {}, 'sb'),
        onPads('r', 'resistor', { '1': 'a4', '2': 'a8' }, { resistance: 470 }, 'sb'),
        onPads('led', 'led', { anode: 'a10', cathode: 'h10' }, {}, 'sb'),
      ],
      joints: [
        joint('j1', 'bat', 'positive'),
        joint('j2', 'bat', 'negative'),
        joint('j3', 'r', '1'),
        joint('j4', 'r', '2'),
        joint('j5', 'led', 'anode'),
        joint('j6', 'led', 'cathode'),
      ],
    });
    // Uncut, strip a shorts the resistor out.
    expect(netOfPin(c, 'r', '1')).toBe(netOfPin(c, 'r', '2'));
    const fixed = applyCommand(c, { type: 'addCut', cut: cut('k1', 'a6') }).circuit;
    expect(netOfPin(fixed, 'r', '1')).not.toBe(netOfPin(fixed, 'r', '2'));
    expect(netOfPin(fixed, 'r', '2')).toBe(netOfPin(fixed, 'led', 'anode'));
    expect(checkConnections(fixed, definitions)).toEqual([]);
  });
});

describe('Track cut commands (#268, ADR-0007)', () => {
  it('[unit] cut, undo, redo and mend: the netlist follows each step', () => {
    const store = createCircuitStore(alongStrip());
    const history = createHistory(store);
    const joined = () => netOfPin(store.get(), 'r1', '2') === netOfPin(store.get(), 'r2', '1');
    expect(joined()).toBe(true);

    history.apply({ type: 'addCut', cut: cut('k1', 'c6') });
    expect(store.get().cuts).toEqual([cut('k1', 'c6')]);
    expect(findCut(store.get(), 'sb', 'c6')?.id).toBe('k1');
    expect(joined()).toBe(false);

    history.undo();
    expect(store.get().cuts).toBeUndefined();
    expect(joined()).toBe(true);
    history.redo();
    expect(joined()).toBe(false);

    history.apply({ type: 'removeCut', cutId: 'k1' });
    expect(store.get().cuts).toBeUndefined();
    expect(joined()).toBe(true);
    history.undo();
    expect(store.get().cuts).toHaveLength(1);
  });

  it('refuses a cut off a stripboard, at a Hole that is not on it, or twice at one Hole', () => {
    const c = alongStrip({ boards: [stripboardAt(), breadboardAt()] });
    expect(() =>
      applyCommand(c, { type: 'addCut', cut: { id: 'k', boardId: 'bb', hole: 'a1' } }),
    ).toThrow(CommandError);
    expect(() => applyCommand(c, { type: 'addCut', cut: cut('k', 'z99') })).toThrow(CommandError);
    const once = applyCommand(c, { type: 'addCut', cut: cut('k', 'c6') }).circuit;
    expect(() => applyCommand(once, { type: 'addCut', cut: cut('k2', 'c6') })).toThrow(
      /already cut/,
    );
    expect(() => applyCommand(once, { type: 'removeCut', cutId: 'nope' })).toThrow(CommandError);
  });

  it('removing the stripboard removes its cuts, and undo puts them back', () => {
    const store = createCircuitStore(alongStrip({ cuts: [cut('k1', 'c6'), cut('k2', 'd3')] }));
    const history = createHistory(store);
    history.apply({ type: 'removeBoard', boardId: 'sb' });
    expect(store.get().cuts).toBeUndefined();
    expect(store.get().joints).toBeUndefined();
    history.undo();
    expect(store.get().cuts?.map((c) => c.id)).toEqual(['k1', 'k2']);
  });
});

describe('Track cuts in the save format (version 10, #268)', () => {
  const cuts = fixturesForVersion(10).find((f) => f.name === 'stripboard-cuts')!.data as {
    circuit: Circuit;
  };

  it('[unit] saves as { id, boardId, hole } and round-trips through a file and a Share link', () => {
    const circuit = cuts.circuit;
    expect(circuit.cuts).toEqual([
      { id: 'cut-1', boardId: 'sb', hole: 'c4' },
      { id: 'cut-2', boardId: 'sb', hole: 'c9' },
    ]);
    expect(serialise(circuit).version).toBe(CURRENT_VERSION);
    expect(deserialise(JSON.parse(JSON.stringify(serialise(circuit))))).toEqual({
      ok: true,
      value: circuit,
    });
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, CURRENT_VERSION))))).toEqual(
      serialise(circuit),
    );
  });

  it('the v9 → v10 step changes nothing, and every v9 save opens as its v10 counterpart', () => {
    for (const { name, data } of fixturesForVersion(9)) {
      const { circuit } = data as { circuit: unknown };
      expect(migrateV9ToV10(circuit)).toEqual(circuit);
      const loaded = deserialise(data);
      expect(loaded.ok, name).toBe(true);
      const v10 = fixturesForVersion(10).find((f) => f.name === name)!.data as {
        circuit: Circuit;
      };
      if (loaded.ok) expect(loaded.value).toEqual(v10.circuit);
    }
  });

  it('rejects a cut on a Board that is not a stripboard, off the Board, twice, or dangling', () => {
    const load = (patch: Partial<Circuit>) =>
      deserialise({ ...serialise(cuts.circuit), circuit: { ...cuts.circuit, ...patch } });
    const bad = (patch: Partial<Circuit>) => {
      const result = load(patch);
      return result.ok ? null : result.error.code;
    };
    expect(bad({ cuts: [{ id: 'k', boardId: 'half', hole: 'a1' }] })).toBe('invalid-data');
    expect(bad({ cuts: [{ id: 'k', boardId: 'sb', hole: 'z1' }] })).toBe('invalid-data');
    expect(bad({ cuts: [cut('k', 'c4'), cut('k2', 'c4')] })).toBe('invalid-data');
    expect(bad({ cuts: [{ id: 'k', boardId: 'gone', hole: 'c4' }] })).toBe('broken-reference');
    expect(bad({ cuts: [{ id: 'k', boardId: 'sb', hole: 'c4', extra: 1 } as never] })).toBe(
      'invalid-data',
    );
  });

  it('an older app that reads only version 9 is told the file is newer', () => {
    const result = deserialise(serialise(cuts.circuit), {
      currentVersion: 9,
      migrations: [],
    });
    expect(result.ok ? null : result.error.code).toBe('newer-version');
  });
});

describe('the half-size and mini breadboards (#268)', () => {
  it('[unit] a half-size breadboard: 30 columns of two five-Hole strips and four 25-Hole rails', () => {
    expect(halfSizeBreadboard.holes).toHaveLength(400);
    expect(halfSizeBreadboard.connectionGroups).toHaveLength(64);
    const rails = halfSizeBreadboard.connectionGroups.filter((g) => g.length === 25);
    expect(rails.map((g) => g[0])).toEqual(['tp1', 'tn1', 'bp1', 'bn1']);
    // Rail Holes stay on the board's columns.
    const xs = halfSizeBreadboard.layout.holes.map((h) => Math.abs(h.x));
    expect(Math.max(...xs)).toBeLessThan(halfSizeBreadboard.layout.size.x / 2);
  });

  it('[unit] a mini breadboard has 170 Holes in 34 five-Hole strips and no rails', () => {
    expect(miniBreadboard.holes).toHaveLength(170);
    expect(miniBreadboard.connectionGroups).toHaveLength(34);
    expect(miniBreadboard.connectionGroups.every((g) => g.length === 5)).toBe(true);
    expect(miniBreadboard.holes.some((h) => h.startsWith('t'))).toBe(false);
  });

  it('joins a column’s five Holes and keeps the two banks apart, as the full-size one does', () => {
    for (const kind of ['half-size-breadboard', 'mini-breadboard']) {
      const c = circuit({
        boards: [{ id: 'm', kind, position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
        components: [
          onBoard('r1', 'resistor', { '1': 'a1', '2': 'a5' }, {}, 'm'),
          onBoard('r2', 'resistor', { '1': 'e5', '2': 'f5' }, {}, 'm'),
        ],
      });
      expect(netOfPin(c, 'r1', '2'), kind).toBe(netOfPin(c, 'r2', '1'));
      expect(netOfPin(c, 'r2', '1'), kind).not.toBe(netOfPin(c, 'r2', '2'));
    }
  });
});
