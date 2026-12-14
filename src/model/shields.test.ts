import { describe, expect, it } from 'vitest';

import { AssemblyTarget, assemblyProgress, disassemble } from './assembly';
import type { Board, Circuit, Component } from './circuit';
import { applyCommand, CommandError } from './commands/commands';
import { builtInDefinitions as defs } from './definitions';
import { prototypingShield, SHIELD_STACK_HEIGHT, unoHeaderHoles } from './definitions/shields';
import { HoleMap } from './boards/holes';
import { deriveNetlist, pinKey } from './netlist/deriveNetlist';
import { fixturesForVersion } from './persistence/fixtures/fixtures';
import { migrateV11ToV12 } from './persistence/migrations';
import { deserialise, serialise } from './persistence/serialise';
import { layoutSchematic } from './schematic/layout';
import { shieldFits, shieldPose, shieldTargets } from './shields';
import { breadboardAt, circuit, hole, joint, onBoard, pin, wire } from './testing/builders';
import { pinOffsetsMm } from './placement';

/** Shields stack on a Microcontroller board's headers (#267, ADR-0096). */

const uno = (id = 'uno', x = 0, z = -120, rotation = 0): Component => ({
  id,
  definitionId: 'uno-board',
  placement: { type: 'bench', position: { x, y: 0, z } },
  rotation,
  settings: {},
});
const mega = (id = 'mega'): Component => ({ ...uno(id, 120), definitionId: 'mega-board' });
const shield = (stackedOn?: string, id = 'proto'): Board => ({
  id,
  kind: 'prototyping-shield',
  position: { x: 0, y: 0, z: 0 },
  rotation: 0,
  ...(stackedOn !== undefined && { stackedOn }),
});

const apply = (c: Circuit, ...commands: Parameters<typeof applyCommand>[1][]) =>
  commands.reduce((acc, cmd) => applyCommand(acc, cmd).circuit, c);

/** An Uno with the prototyping shield stacked on it. */
const stacked = (rotation = 0): Circuit =>
  apply(circuit({ boards: [breadboardAt()], components: [uno('uno', 0, -120, rotation)] }), {
    type: 'addBoard',
    board: shield('uno'),
  });

describe('the Shield definition', () => {
  it('[unit] has a stacking-header Hole over every Uno header Pin, joined to that Pin', () => {
    const header = unoHeaderHoles();
    expect(header.map((h) => h.id)).toEqual(expect.arrayContaining(['D13', 'A0', '5V', 'GND']));
    expect(header).toHaveLength(31);
    for (const h of header) expect(prototypingShield.shield!.joins[h.id]).toBe(h.id);
  });

  it('[unit] fits Uno- and Mega-style boards only', () => {
    expect(shieldFits(prototypingShield, defs.requireComponent('uno-board'))).toBe(true);
    expect(shieldFits(prototypingShield, defs.requireComponent('mega-board'))).toBe(true);
    for (const other of ['microcontroller', 'esp32-board', 'pico-board', 'pi-board', 'resistor'])
      expect(shieldFits(prototypingShield, defs.requireComponent(other))).toBe(false);
  });
});

describe('stacking a Shield', () => {
  it('[unit] snaps onto its board: over its origin, turned with it, on top of its sockets', () => {
    const c = apply(circuit({ components: [uno('uno', 25.4, -100, 90)] }), {
      type: 'addBoard',
      board: shield('uno'),
    });
    expect(c.boards[0]).toMatchObject({
      stackedOn: 'uno',
      position: { x: 25.4, y: SHIELD_STACK_HEIGHT, z: -100 },
      rotation: 90,
    });
  });

  it('[unit] each header Hole sits right over the board Pin it plugs into', () => {
    const c = stacked(90);
    const holes = new HoleMap(c.boards[1]!, prototypingShield);
    for (const id of ['D13', 'A0', 'GND_2', 'IOREF']) {
      const above = holes.worldPosition(id)!;
      const offset = pinOffsetsMm(defs.requireComponent('uno-board'), 90, 2.54)[id]!;
      expect(above.x).toBeCloseTo(0 + offset.x, 6);
      expect(above.z).toBeCloseTo(-120 + offset.z, 6);
      expect(above.y).toBeGreaterThan(SHIELD_STACK_HEIGHT);
    }
  });

  it('[unit] is refused on a board it does not fit, a missing board, or one that has a Shield', () => {
    const nano: Component = { ...uno('nano'), definitionId: 'microcontroller' };
    const base = circuit({ components: [uno(), nano] });
    expect(() => applyCommand(base, { type: 'addBoard', board: shield('nano') })).toThrow(
      CommandError,
    );
    expect(() => applyCommand(base, { type: 'addBoard', board: shield('gone') })).toThrow(
      CommandError,
    );
    const once = apply(base, { type: 'addBoard', board: shield('uno') });
    expect(() => applyCommand(once, { type: 'addBoard', board: shield('uno', 'p2') })).toThrow(
      /already carries a Shield/,
    );
    // A breadboard can't stack.
    expect(() =>
      applyCommand(base, { type: 'addBoard', board: { ...breadboardAt('b2'), stackedOn: 'uno' } }),
    ).toThrow(/not a Shield/);
  });

  it('[unit] offers the boards it could stack onto, the selected one first', () => {
    const c = circuit({ components: [uno('u1'), mega('m1'), uno('u2', 240)] });
    expect(shieldTargets(c, defs, 'prototyping-shield').map((b) => b.id)).toEqual([
      'u1',
      'm1',
      'u2',
    ]);
    expect(shieldTargets(c, defs, 'prototyping-shield', ['m1'])[0]!.id).toBe('m1');
    const taken = apply(c, { type: 'addBoard', board: shield('u1') });
    expect(shieldTargets(taken, defs, 'prototyping-shield').map((b) => b.id)).toEqual(['m1', 'u2']);
    expect(shieldTargets(c, defs, 'breadboard')).toEqual([]);
  });

  it('[unit] takes off and stacks back on as undoable commands', () => {
    const c = stacked();
    const off = applyCommand(c, { type: 'stackShield', boardId: 'proto', onto: null });
    expect(off.circuit.boards[1]!.stackedOn).toBeUndefined();
    expect(off.circuit.boards[1]!.position.y).toBe(0);
    const on = applyCommand(off.circuit, { type: 'stackShield', boardId: 'proto', onto: 'uno' });
    expect(on.circuit.boards[1]).toEqual(c.boards[1]);
  });
});

describe('a stacked Shield in the netlist', () => {
  it('[unit] joins each header Hole to the board Pin under it, with no Wire', () => {
    const netlist = deriveNetlist(stacked(), defs);
    expect(netlist.netOf.get('hole:proto:D13')).toBe(netlist.pinNet.get(pinKey('uno', 'D13')));
    expect(netlist.netOf.get('hole:proto:A0')).toBe(netlist.pinNet.get(pinKey('uno', 'A0')));
    expect(netlist.netOf.get('hole:proto:D13')).not.toBe(netlist.netOf.get('hole:proto:D12'));
  });

  it('[unit] joins nothing once the Shield is taken off', () => {
    const off = apply(stacked(), { type: 'stackShield', boardId: 'proto', onto: null });
    const netlist = deriveNetlist(off, defs);
    expect(netlist.netOf.get('hole:proto:D13')).not.toBe(netlist.pinNet.get(pinKey('uno', 'D13')));
  });

  it('[unit] Components fit on it like any Board: the mini breadboard strips and the 5V rail', () => {
    const c = apply(
      stacked(),
      {
        type: 'placeComponent',
        componentId: 'r1',
        definitionId: 'resistor',
        placement: onBoard('r1', 'resistor', { '1': 'a3', '2': 'a7' }, {}, 'proto').placement,
        rotation: 0,
        settings: { resistance: 330 },
      },
      { type: 'addWire', wire: wire('w1', hole('D13', 'proto'), hole('e3', 'proto')) },
    );
    const netlist = deriveNetlist(c, defs);
    // D13 → a Wire → column 3's strip → the resistor.
    expect(netlist.pinNet.get(pinKey('r1', '1'))).toBe(netlist.pinNet.get(pinKey('uno', 'D13')));
    // The rail Pads join the 5V header.
    expect(netlist.netOf.get('pad:proto:5v1')).toBe(netlist.pinNet.get(pinKey('uno', '5V')));
    expect(netlist.netOf.get('pad:proto:gnd17')).toBe(netlist.pinNet.get(pinKey('uno', 'GND')));
  });

  it('[unit] its prototyping area works like the perfboard: a Pin joins its Pad once soldered', () => {
    const resistor: Component = {
      ...onBoard('r2', 'resistor', {}, {}, 'proto'),
      placement: {
        type: 'board',
        boardId: 'proto',
        pins: { '1': { type: 'pad', padId: '5v2' }, '2': { type: 'pad', padId: 'r1c1' } },
      },
    };
    const placed = apply(stacked(), { type: 'addComponent', component: resistor });
    const five = (c: Circuit) => deriveNetlist(c, defs).pinNet.get(pinKey('uno', '5V'));
    const pinNet = (c: Circuit) => deriveNetlist(c, defs).pinNet.get(pinKey('r2', '1'));
    expect(pinNet(placed)).not.toBe(five(placed));
    expect(deriveNetlist(placed, defs).unsolderedPins).toHaveLength(2);
    const soldered = apply(placed, { type: 'solder', joints: [joint('j1', 'r2', '1')] });
    expect(pinNet(soldered)).toBe(five(soldered));
  });
});

describe('moving and deleting the board', () => {
  it('[unit] moving or turning the board moves the Shield with it (undo puts it back)', () => {
    const c = stacked();
    const moved = applyCommand(c, {
      type: 'moveComponent',
      componentId: 'uno',
      placement: { type: 'bench', position: { x: 50.8, y: 0, z: -150 } },
    });
    expect(moved.circuit.boards[1]).toMatchObject({
      position: { x: 50.8, y: SHIELD_STACK_HEIGHT, z: -150 },
      rotation: 0,
    });
    const turned = applyCommand(moved.circuit, {
      type: 'rotateComponents',
      moves: [
        {
          componentId: 'uno',
          placement: { type: 'bench', position: { x: 50.8, y: 0, z: -150 } },
          rotation: 270,
        },
      ],
    });
    expect(turned.circuit.boards[1]!.rotation).toBe(270);
    expect(shieldPose(turned.circuit.components[0]!)!.rotation).toBe(270);
    // Undo the turn.
    const back = apply(turned.circuit, { type: 'replaceCircuit', circuit: moved.circuit });
    expect(back.boards[1]!.rotation).toBe(0);
  });

  it('[unit] deleting the board deletes its Shield and everything on it, unless kept', () => {
    const c = apply(
      stacked(),
      {
        type: 'addComponent',
        component: onBoard('led', 'led', { anode: 'a5', cathode: 'a6' }, {}, 'proto'),
      },
      { type: 'addWire', wire: wire('w1', hole('D13', 'proto'), hole('b5', 'proto')) },
    );
    const gone = applyCommand(c, { type: 'removeComponent', componentId: 'uno' }).circuit;
    expect(gone.boards.map((b) => b.id)).toEqual(['bb']);
    expect(gone.components).toEqual([]);
    expect(gone.wires).toEqual([]);

    const kept = applyCommand(c, {
      type: 'removeComponents',
      componentIds: ['uno'],
      shields: 'keep',
    }).circuit;
    const lifted = kept.boards.find((b) => b.id === 'proto')!;
    expect(lifted.stackedOn).toBeUndefined();
    expect(lifted.position.y).toBe(0);
    expect(kept.components.map((x) => x.id)).toEqual(['led']);
    expect(kept.wires.map((w) => w.id)).toEqual(['w1']);
  });
});

describe('Assembly with a Shield (#267)', () => {
  const built = () =>
    apply(stacked(), {
      type: 'addComponent',
      component: onBoard('r1', 'resistor', { '1': 'a3', '2': 'a7' }, {}, 'proto'),
    });

  it('[unit] takes the Shield off its board, and is complete only once it is back on', () => {
    const c = built();
    const target = new AssemblyTarget(c, defs);
    const apart = disassemble(c);
    expect(apart.boards[1]!.stackedOn).toBeUndefined();
    expect(apart.components.find((x) => x.id === 'r1')!.placement.type).toBe('bench');
    // The resistor back in its Holes, but the Shield still off.
    const back = apply(apart, {
      type: 'moveComponent',
      componentId: 'r1',
      placement: c.components.find((x) => x.id === 'r1')!.placement,
    });
    const soldered = new Set(['r1:1', 'r1:2']);
    let progress = assemblyProgress(target, back, defs, soldered);
    expect(progress).toMatchObject({ stacked: 0, shields: 1, placed: 1, complete: false });
    const restacked = apply(back, { type: 'stackShield', boardId: 'proto', onto: 'uno' });
    progress = assemblyProgress(target, restacked, defs, soldered);
    expect(progress).toMatchObject({ stacked: 1, shields: 1, complete: true });
  });

  it('[unit] checks a Component on the Shield against the Nets with the Shield stacked', () => {
    const c = built();
    const target = new AssemblyTarget(c, defs);
    // Column 3 is the same strip as a3, wherever the Shield lies meanwhile.
    expect(
      target.check('r1', onBoard('r1', 'resistor', { '1': 'e3', '2': 'e7' }, {}, 'proto').placement)
        .ok,
    ).toBe(true);
  });
});

describe('the Schematic', () => {
  it('[unit] shows the joined Nets: a Component on the Shield on the board Pin', () => {
    const c = apply(
      stacked(),
      {
        type: 'addComponent',
        component: onBoard('r1', 'resistor', { '1': 'a3', '2': 'a7' }, {}, 'proto'),
      },
      { type: 'addWire', wire: wire('w1', hole('D13', 'proto'), hole('b3', 'proto')) },
    );
    const layout = layoutSchematic(c, defs);
    const net = layout.nets.find((n) => n.pins.includes('r1:1'));
    expect(net?.pins).toContain('uno:D13');
  });
});

describe('the save format (version 12)', () => {
  it('[unit] the v11 → v12 step changes nothing, and every v11 save opens as its v12 counterpart', () => {
    for (const { name, data } of fixturesForVersion(11)) {
      const circuit = (data as { circuit: unknown }).circuit;
      expect(migrateV11ToV12(circuit)).toEqual(circuit);
      const loaded = deserialise(data);
      expect(loaded.ok).toBe(true);
      const v12 = fixturesForVersion(12).find((f) => f.name === name)!.data as {
        circuit: Circuit;
      };
      if (loaded.ok) expect(loaded.value).toEqual(v12.circuit);
    }
  });

  it('[unit] saves a Shield with the id of the board it stacks on', () => {
    const fixture = fixturesForVersion(12).find((f) => f.name === 'shield-stacked')!.data as {
      circuit: Circuit;
    };
    const loaded = deserialise(fixture);
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    expect(loaded.value.boards[1]!.stackedOn).toBe('uno');
    expect(serialise(loaded.value).circuit.boards[1]).toHaveProperty('stackedOn', 'uno');
    const netlist = deriveNetlist(loaded.value, defs);
    expect(netlist.pinNet.get(pinKey('r1', '1'))).toBe(netlist.pinNet.get(pinKey('uno', 'D13')));
    expect(netlist.pinNet.get(pinKey('led1', 'cathode'))).toBe(
      netlist.pinNet.get(pinKey('uno', 'GND')),
    );
  });

  it('[unit] rejects a Shield on a missing board, a board it does not fit, or two on one board', () => {
    const fixture = fixturesForVersion(12).find((f) => f.name === 'shield-stacked')!.data as {
      format: string;
      version: number;
      circuit: Circuit;
    };
    const withBoards = (boards: Board[], components = fixture.circuit.components) =>
      deserialise({ ...fixture, circuit: { ...fixture.circuit, boards, components } });
    const proto = fixture.circuit.boards[1]!;
    const missing = withBoards([fixture.circuit.boards[0]!, { ...proto, stackedOn: 'gone' }]);
    expect(missing.ok ? 'ok' : missing.error.code).toBe('broken-reference');
    const two = withBoards([...fixture.circuit.boards, { ...proto, id: 'proto2' }]);
    expect(two.ok ? 'ok' : two.error.code).toBe('invalid-data');
    const onLed = withBoards([fixture.circuit.boards[0]!, { ...proto, stackedOn: 'r2' }]);
    expect(onLed.ok ? 'ok' : onLed.error.code).toBe('invalid-data');
    const breadboard = withBoards([{ ...fixture.circuit.boards[0]!, stackedOn: 'uno' }, proto]);
    expect(breadboard.ok ? 'ok' : breadboard.error.code).toBe('invalid-data');
  });
});

describe('placement around a stacked Shield', () => {
  it('[unit] a new Board goes behind the Boards, ignoring a stacked Shield', async () => {
    const { nextBoardPosition } = await import('./placement');
    const c = stacked();
    expect(nextBoardPosition(c, 60).z).toBe(
      nextBoardPosition({ ...c, boards: [c.boards[0]!] }, 60).z,
    );
  });

  it('[unit] a pin reference to a Shield header is the same Net as the board Pin', () => {
    const c = apply(stacked(), {
      type: 'addWire',
      wire: wire('w', pin('uno', '5V'), hole('a1', 'proto')),
    });
    const netlist = deriveNetlist(c, defs);
    expect(netlist.netOf.get('hole:proto:5V')).toBe(netlist.netOf.get('hole:proto:a1'));
  });
});
