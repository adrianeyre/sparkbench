import { describe, expect, it } from 'vitest';

import type { Circuit } from './circuit';
import { HoleMap } from './boards/holes';
import { applyCommand, CommandError, findBridge } from './commands/commands';
import { createHistory } from './commands/history';
import { builtInDefinitions as definitions, padsAdjacent, perfboard } from './definitions';
import { rotationInPlace } from './editing';
import { checkConnections } from './netlist/check';
import { deriveNetlist, pinKey } from './netlist/deriveNetlist';
import { fixturesForVersion } from './persistence/fixtures/fixtures';
import { pack, unpack } from './persistence/pack';
import { deserialise, parseSavedCircuit, serialise } from './persistence/serialise';
import { decodeSharePayload, encodeSharePayload, toBase64Url } from './persistence/share';
import { candidateFromAnchorHole, toPlacement } from './placement';
import { createCircuitStore } from './store';
import {
  bridge,
  circuit,
  joint,
  onBench,
  onPads,
  pad,
  perfboardAt,
  pin,
  wire,
} from './testing/builders';

/** Two resistors on a perfboard, their facing Pins on neighbouring Pads a5 and a6, all soldered. */
function twoOnPads(parts: Partial<Circuit> = {}): Circuit {
  return circuit({
    boards: [perfboardAt()],
    components: [
      onPads('r1', 'resistor', { '1': 'a1', '2': 'a5' }),
      onPads('r2', 'resistor', { '1': 'a6', '2': 'a10' }),
    ],
    joints: [joint('j1', 'r1', '1'), joint('j2', 'r1', '2'), joint('j3', 'r2', '1')],
    ...parts,
  });
}

const netOfPin = (c: Circuit, componentId: string, pinId: string) =>
  deriveNetlist(c, definitions).pinNet.get(pinKey(componentId, pinId));

const soldered = fixturesForVersion(2).find((f) => f.name === 'perfboard-soldered')!.data as {
  circuit: Circuit;
};

describe('perfboard definition (#104)', () => {
  it('is a 30 × 20 grid of Pads with no internal connections', () => {
    expect(perfboard.pads).toHaveLength(600);
    expect(perfboard.holes).toHaveLength(0);
    expect(perfboard.connectionGroups).toHaveLength(0);
  });

  it('knows which Pads are neighbours', () => {
    expect(padsAdjacent(perfboard.layout, 'a5', 'a6')).toBe(true);
    expect(padsAdjacent(perfboard.layout, 'a5', 'b5')).toBe(true);
    expect(padsAdjacent(perfboard.layout, 'a5', 'b6')).toBe(false);
    expect(padsAdjacent(perfboard.layout, 'a5', 'a7')).toBe(false);
    expect(padsAdjacent(perfboard.layout, 'a5', 'a5')).toBe(false);
    expect(padsAdjacent(perfboard.layout, 'a5', 'zz')).toBe(false);
  });

  it('seats a Component placed on it on Pads', () => {
    const c = circuit({ boards: [perfboardAt()] });
    const holes = new HoleMap(c.boards[0]!, perfboard);
    const resistor = definitions.requireComponent('resistor');
    const candidate = candidateFromAnchorHole(c, holes, resistor, 0, 'c3')!;
    expect(candidate.valid).toBe(true);
    expect(toPlacement('pb', candidate, holes)).toEqual({
      type: 'board',
      boardId: 'pb',
      pins: { '1': { type: 'pad', padId: 'c3' }, '2': { type: 'pad', padId: 'c7' } },
    });
  });

  it('refuses a Pad that already holds a Pin', () => {
    const c = twoOnPads();
    const holes = new HoleMap(c.boards[0]!, perfboard);
    const resistor = definitions.requireComponent('resistor');
    expect(candidateFromAnchorHole(c, holes, resistor, 0, 'a2')!.valid).toBe(false);
  });

  it('turns a Component on Pads in place', () => {
    const move = rotationInPlace(twoOnPads(), 'r1', definitions)!;
    expect(move.placement).toMatchObject({
      pins: { '1': { type: 'pad', padId: 'a1' } },
    });
  });
});

describe('Nets on a perfboard (#104)', () => {
  it('[unit] two Pins on unbridged Pads are in different Nets; after bridging the Pads they share one Net', () => {
    const before = twoOnPads({ joints: [joint('j2', 'r1', '2'), joint('j3', 'r2', '1')] });
    expect(netOfPin(before, 'r1', '2')).not.toBe(netOfPin(before, 'r2', '1'));

    const after = applyCommand(before, {
      type: 'addBridge',
      bridge: bridge('b1', 'a5', 'a6'),
    }).circuit;
    expect(netOfPin(after, 'r1', '2')).toBe(netOfPin(after, 'r2', '1'));
    expect(netOfPin(after, 'r1', '2')).toBe(
      deriveNetlist(after, definitions).netOf.get('pad:pb:a6'),
    );
  });

  it('joins a Pin to its Pad only once it is soldered', () => {
    const c = twoOnPads({ joints: [] });
    const netlist = deriveNetlist(c, definitions);
    expect(netlist.netOf.get('pad:pb:a5')).not.toBe(netlist.pinNet.get(pinKey('r1', '2')));
    expect(netlist.unsolderedPins).toHaveLength(4);
    expect(netlist.unconnectedPins).toHaveLength(4);

    const joined = twoOnPads();
    const n2 = deriveNetlist(joined, definitions);
    expect(n2.netOf.get('pad:pb:a5')).toBe(n2.pinNet.get(pinKey('r1', '2')));
    expect(n2.unsolderedPins).toEqual([{ type: 'pin', componentId: 'r2', pinId: '2' }]);
  });

  it('a bridge does not join Pins that are not soldered', () => {
    const c = twoOnPads({ joints: [], bridges: [bridge('b1', 'a5', 'a6')] });
    expect(netOfPin(c, 'r1', '2')).not.toBe(netOfPin(c, 'r2', '1'));
  });

  it('a Wire ending on a Pad joins that Pad’s Net with no joint needed', () => {
    const c = twoOnPads({
      components: [...twoOnPads().components, onBench('bat', 'battery')],
      wires: [wire('w', pin('bat', 'positive'), pad('b5'))],
      bridges: [bridge('b1', 'a5', 'b5')],
    });
    expect(netOfPin(c, 'bat', 'positive')).toBe(netOfPin(c, 'r1', '2'));
  });

  it('the soldered fixture is one loop: battery, resistor, LED', () => {
    const c = soldered.circuit;
    expect(netOfPin(c, 'battery-1', 'positive')).toBe(netOfPin(c, 'resistor-1', '1'));
    expect(netOfPin(c, 'resistor-1', '2')).toBe(netOfPin(c, 'led-1', 'anode'));
    expect(netOfPin(c, 'led-1', 'cathode')).toBe(netOfPin(c, 'battery-1', 'negative'));
    expect(checkConnections(c, definitions)).toEqual([]);
  });
});

describe('connection check (#104)', () => {
  it('[unit] an unsoldered Pin is reported by the connection check', () => {
    const c = soldered.circuit;
    const unsoldered: Circuit = { ...c, joints: c.joints!.filter((j) => j.id !== 'joint-4') };
    const faults = checkConnections(unsoldered, definitions);
    const fault = faults.find((f) => f.kind === 'unsolderedPin');
    expect(fault).toEqual({
      id: 'unsolderedPin:led-1:cathode',
      kind: 'unsolderedPin',
      severity: 'warning',
      components: ['led-1'],
      pins: [{ type: 'pin', componentId: 'led-1', pinId: 'cathode' }],
      wires: [],
    });
    // Reported once, as unsoldered, not again as unconnected.
    expect(
      faults.filter((f) => f.kind === 'unconnectedPin' && f.components.includes('led-1')),
    ).toEqual([]);
  });
});

describe('solder commands (#104)', () => {
  it('solders several Pins as one undo step, and undo removes the last joint', () => {
    const store = createCircuitStore(twoOnPads({ joints: [] }));
    const history = createHistory(store);
    history.apply({ type: 'solder', joints: [joint('j1', 'r1', '1'), joint('j2', 'r1', '2')] });
    history.apply({ type: 'solder', joints: [joint('j3', 'r2', '1')] });
    expect(store.get().joints?.map((j) => j.id)).toEqual(['j1', 'j2', 'j3']);
    history.undo();
    expect(store.get().joints?.map((j) => j.id)).toEqual(['j1', 'j2']);
    history.undo();
    expect(store.get().joints).toBeUndefined();
    history.redo();
    expect(store.get().joints?.map((j) => j.id)).toEqual(['j1', 'j2']);
  });

  it('desolders, and undo puts the joint back in place', () => {
    const store = createCircuitStore(twoOnPads());
    const history = createHistory(store);
    history.apply({ type: 'desolder', jointIds: ['j2'] });
    expect(store.get().joints?.map((j) => j.id)).toEqual(['j1', 'j3']);
    history.undo();
    expect(store.get().joints?.map((j) => j.id)).toEqual(['j1', 'j2', 'j3']);
  });

  it.each([
    ['a Pin already soldered', [joint('x', 'r1', '1')]],
    ['a Pin in a Hole or off the Board', [joint('x', 'nope', '1')]],
    ['a joint id already used', [joint('j1', 'r2', '2')]],
    ['the same id twice', [joint('x', 'r2', '2'), joint('x', 'r2', '2')]],
    ['nothing', []],
  ])('refuses to solder %s', (_, joints) => {
    expect(() => applyCommand(twoOnPads(), { type: 'solder', joints })).toThrow(CommandError);
  });

  it('refuses a bridge between Pads that are not neighbours, or already bridged', () => {
    const c = twoOnPads({ bridges: [bridge('b1', 'a5', 'a6')] });
    const add = (b: ReturnType<typeof bridge>) => () =>
      applyCommand(c, { type: 'addBridge', bridge: b });
    expect(add(bridge('b2', 'a5', 'a7'))).toThrow(CommandError);
    expect(add(bridge('b2', 'a6', 'a5'))).toThrow(CommandError);
    expect(add(bridge('b2', 'a5', 'a6', 'missing'))).toThrow(CommandError);
    expect(findBridge(c, 'pb', 'a6', 'a5')?.id).toBe('b1');
    const removed = applyCommand(c, { type: 'removeBridge', bridgeId: 'b1' }).circuit;
    expect(removed.bridges).toBeUndefined();
  });

  it('moving a soldered Component desolders it; removing it or its Board removes its solder', () => {
    const c = twoOnPads({ bridges: [bridge('b1', 'a5', 'a6')] });
    const moved = applyCommand(c, {
      type: 'moveComponent',
      componentId: 'r1',
      placement: onPads('r1', 'resistor', { '1': 'c1', '2': 'c5' }).placement,
    }).circuit;
    expect(moved.joints?.map((j) => j.id)).toEqual(['j3']);
    expect(moved.bridges).toHaveLength(1);

    const removed = applyCommand(c, { type: 'removeComponent', componentId: 'r2' }).circuit;
    expect(removed.joints?.map((j) => j.id)).toEqual(['j1', 'j2']);

    const store = createCircuitStore(c);
    const history = createHistory(store);
    history.apply({ type: 'removeBoard', boardId: 'pb' });
    expect(store.get()).toEqual({ boards: [], components: [], wires: [] });
    history.undo();
    expect(store.get()).toEqual(c);
  });
});

describe('saving solder (#104)', () => {
  it('[unit] save, reload and share round-trip keeps all solder joints and bridges', async () => {
    const c = soldered.circuit;
    expect(c.joints).toHaveLength(4);
    expect(c.bridges).toHaveLength(3);

    // Save and reload (JSON file, local save, auto-save).
    const reloaded = parseSavedCircuit(JSON.stringify(serialise(c)));
    expect(reloaded).toEqual({ ok: true, value: c });

    // Share link.
    const shared = await decodeSharePayload(await encodeSharePayload(c));
    expect(shared).toEqual({ ok: true, value: c });
  });

  it('packs joints and bridges with a null seed placeholder, and drops them when empty', () => {
    const c = soldered.circuit;
    const packed = pack(c, 2);
    expect(packed[5]).toBeNull();
    expect(unpack(JSON.parse(JSON.stringify(packed)))).toEqual({
      format: 'sparkbench-circuit',
      version: 2,
      circuit: c,
    });
    const withSeed = { ...c, seed: 42 };
    expect((unpack(pack(withSeed, 2)) as { circuit: Circuit }).circuit).toEqual(withSeed);
    const plain = { boards: c.boards, components: c.components, wires: c.wires };
    expect(pack(plain, 2)).toHaveLength(5);
  });

  it('still opens a version-1 share link', async () => {
    const v1 = fixturesForVersion(1).find((f) => f.name === 'led-with-resistor')!.data as {
      circuit: Circuit;
    };
    const json = new TextEncoder().encode(JSON.stringify(pack(v1.circuit, 1)));
    const stream = new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    expect(await decodeSharePayload(toBase64Url(bytes))).toEqual({ ok: true, value: v1.circuit });
  });

  it.each<[string, (c: Circuit) => Circuit]>([
    [
      'a joint on a Pin in no Pad',
      (c) => ({ ...c, joints: [joint('x', 'battery-1', 'positive')] }),
    ],
    [
      'a Pin soldered twice',
      (c) => ({ ...c, joints: [...c.joints!, joint('x', 'led-1', 'anode')] }),
    ],
    [
      'a joint id used twice',
      (c) => ({ ...c, joints: [...c.joints!, joint('wire-1', 'led-1', 'anode')] }),
    ],
    ['a bridge on a missing Board', (c) => ({ ...c, bridges: [bridge('x', 'a1', 'a2', 'nope')] })],
    [
      'a bridge between Pads that are not neighbours',
      (c) => ({ ...c, bridges: [bridge('x', 'a1', 'a3')] }),
    ],
    [
      'a Pad pair bridged twice',
      (c) => ({ ...c, bridges: [...c.bridges!, bridge('x', 'b1', 'a1')] }),
    ],
  ])('refuses to load %s', (_, edit) => {
    const result = deserialise({ ...serialise(edit(soldered.circuit)) });
    expect(result.ok).toBe(false);
  });
});
