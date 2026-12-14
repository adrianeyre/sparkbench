import { describe, expect, it } from 'vitest';
import {
  applyCommand,
  benchFootprint,
  benchPinHeight,
  benchPositionCentredAt,
  benchSpotFree,
  builtInDefinitions as definitions,
  deriveNetlist,
  freeBenchSpot,
  pinKey,
  suggestNextWire,
  type Circuit,
  type Component,
} from './index';
import { layoutPcb } from './pcb/layout';
import { layoutSchematic } from './schematic/layout';
import { breadboardAt, circuit, hole, onBoard, pin, wire } from './testing/builders';

/**
 * Boards on the Bench (#166): the Uno- and Mega-style boards sit beside the
 * breadboard, and Wire ends plug into their header sockets.
 */
const uno = definitions.requireComponent('uno-board');

function unoAt(x: number, z: number, rotation = 0): Component {
  return {
    id: 'uno',
    definitionId: 'uno-board',
    placement: { type: 'bench', position: { x, y: 0, z } },
    rotation,
    settings: {},
  };
}

/** An Uno beside the breadboard, D13 wired to a1, with an LED in a1–a2 back to GND. */
function wired(): Circuit {
  return circuit({
    boards: [breadboardAt()],
    components: [unoAt(-150, -60), onBoard('led', 'led', { anode: 'a1', cathode: 'a2' })],
    wires: [wire('w1', pin('uno', 'D13'), hole('b1')), wire('w2', hole('b2'), pin('uno', 'GND'))],
  });
}

describe('boards that sit on the Bench (#166)', () => {
  it('the Uno- and Mega-style boards sit on the Bench with header sockets', () => {
    for (const id of ['uno-board', 'mega-board']) {
      const def = definitions.requireComponent(id);
      expect(def.mount, id).toBe('bench');
      expect(def.headers, id).toBe('sockets');
      expect(benchPinHeight(def)).toBeGreaterThan(10);
    }
    // The breadboard boards don't.
    for (const id of [
      'microcontroller',
      'esp32-board',
      'esp32-s3-board',
      'nodemcu-board',
      'pico-board',
      'pico-w-board',
      'blue-pill-board',
    ])
      expect(definitions.requireComponent(id).mount, id).toBeUndefined();
  });

  it('a Wire from a header socket to a breadboard Hole joins the Pin’s Net', () => {
    const netlist = deriveNetlist(wired(), definitions);
    const d13 = netlist.pinNet.get(pinKey('uno', 'D13'));
    expect(d13).toBeDefined();
    expect(netlist.pinNet.get(pinKey('led', 'anode'))).toBe(d13);
    expect(netlist.pinNet.get(pinKey('led', 'cathode'))).toBe(
      netlist.pinNet.get(pinKey('uno', 'GND')),
    );
  });

  it('moving the board keeps its Wires attached', () => {
    const before = wired();
    const { circuit: after } = applyCommand(before, {
      type: 'moveComponent',
      componentId: 'uno',
      placement: { type: 'bench', position: { x: -200, y: 0, z: 40 } },
      rotation: 90,
    });
    expect(after.wires).toEqual(before.wires);
    const a = deriveNetlist(before, definitions);
    const b = deriveNetlist(after, definitions);
    expect(b.pinNet.get(pinKey('led', 'anode'))).toBe(b.pinNet.get(pinKey('uno', 'D13')));
    expect([...b.pinNet.entries()].sort()).toEqual([...a.pinNet.entries()].sort());
  });

  it('a spot on top of the breadboard is refused; one beside it is free', () => {
    const c = circuit({ boards: [breadboardAt()] });
    expect(benchSpotFree(c, definitions, uno, { x: 0, y: 0, z: 0 }, 0)).toBe(false);
    expect(benchSpotFree(c, definitions, uno, { x: -150, y: 0, z: -60 }, 0)).toBe(true);
  });

  it('two boards can’t share the same floor', () => {
    const c = circuit({ boards: [breadboardAt()], components: [unoAt(-150, -60)] });
    expect(benchSpotFree(c, definitions, uno, { x: -140, y: 0, z: -60 }, 0)).toBe(false);
    // Moving itself is fine.
    expect(benchSpotFree(c, definitions, uno, { x: -140, y: 0, z: -60 }, 0, new Set(['uno']))).toBe(
      true,
    );
  });

  it('turning the board turns its footprint', () => {
    const flat = benchFootprint(uno, { x: 0, y: 0, z: 0 }, 0);
    const turned = benchFootprint(uno, { x: 0, y: 0, z: 0 }, 90);
    expect(flat.maxX - flat.minX).toBeCloseTo(68.6, 1);
    expect(turned.maxZ - turned.minZ).toBeCloseTo(68.6, 1);
  });

  it('keyboard placement starts at the nearest free spot, on the grid', () => {
    const c = circuit({ boards: [breadboardAt()] });
    const spot = freeBenchSpot(c, definitions, uno, 0, { x: 0, z: 0 })!;
    expect(benchSpotFree(c, definitions, uno, spot, 0)).toBe(true);
    expect(Math.abs(spot.x / 2.54 - Math.round(spot.x / 2.54))).toBeLessThan(1e-9);
    const centred = benchPositionCentredAt(uno, { x: 10, z: 10 }, 0);
    const box = benchFootprint(uno, centred, 0);
    expect(Math.abs((box.minX + box.maxX) / 2 - 10)).toBeLessThan(2.6);
  });

  it('auto-wire assist suggests a header Pin when no rail is powered', () => {
    // An LED in a1–a2 and an Uno on the Bench: the cathode's strip goes to the Uno's GND.
    const c = circuit({
      boards: [breadboardAt()],
      components: [unoAt(-150, -60), onBoard('led', 'led', { anode: 'a1', cathode: 'a2' })],
    });
    const s = suggestNextWire(c, definitions);
    expect(s).toMatchObject({
      componentId: 'led',
      pinId: 'cathode',
      toPin: { componentId: 'uno', pinId: 'GND' },
    });
    // Once GND has a Wire, the next free ground is offered.
    const used = { ...c, wires: [wire('w', pin('uno', 'GND'), hole('j30'))] };
    expect(suggestNextWire(used, definitions)?.toPin).toEqual({
      componentId: 'uno',
      pinId: 'GND_2',
    });
  });

  it('the Schematic and PCB views show a board on the Bench and its Wires', () => {
    const c = wired();
    const schematic = layoutSchematic(c, definitions);
    expect(schematic.symbols.map((sym) => sym.componentId)).toContain('uno');
    const pcb = layoutPcb(c, definitions);
    const footprint = pcb.footprints.find((f) => f.componentId === 'uno');
    expect(footprint?.pads.length).toBe(uno.pins.length);
    // D13 and the LED's anode share a Net on the PCB, as on the Bench.
    const d13 = footprint!.pads.find((p) => p.pinId === 'D13')!.net;
    const anode = pcb.footprints
      .find((f) => f.componentId === 'led')!
      .pads.find((p) => p.pinId === 'anode')!.net;
    expect(d13).not.toBeNull();
    expect(d13).toBe(anode);
  });
});
