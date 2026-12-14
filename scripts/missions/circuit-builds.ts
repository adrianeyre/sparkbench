/**
 * Hand-built Circuits for the stripboard, the small breadboards and the
 * connectors (#268, #290), shared by their Missions and Templates. The
 * breadboard auto-layout (ADR-0052) knows only the one full-size breadboard,
 * so these name their Holes and Pads themselves.
 */
import type { Board, Circuit, Component, SettingValue, Wire } from '../../src/model/circuit';
import { builtInDefinitions } from '../../src/model/definitions';
import { defaultSettings } from '../../src/model/definitions/params';

const COLOURS = ['#4433ee', '#88ee22', '#f0a020', '#f0f0f0', '#9b30d0', '#20b0c0', '#e060a0'];

export const board = (id: string, kind: string, x = 0, z = 0): Board => ({
  id,
  kind,
  position: { x, y: 0, z },
  rotation: 0,
});

/** A Component with its Pins in Holes (or, on a pad-only Board, on Pads). */
export function part(
  id: string,
  def: string,
  boardId: string,
  pins: Readonly<Record<string, string>>,
  rotation = 0,
  settings: Readonly<Record<string, SettingValue>> = {},
  pads = false,
): Component {
  const definition = builtInDefinitions.component(def);
  if (!definition) throw new Error(`Unknown definition ${def}`);
  return {
    id,
    definitionId: def,
    placement: {
      type: 'board',
      boardId,
      pins: Object.fromEntries(
        Object.entries(pins).map(([pin, at]) => [
          pin,
          pads ? { type: 'pad', padId: at } : { type: 'hole', holeId: at },
        ]),
      ),
    },
    rotation,
    settings: { ...defaultSettings(definition), ...settings },
  };
}

/** A Component lying on the Bench (a crocodile clip lead). */
export function benchPart(id: string, def: string, x: number, z: number): Component {
  const definition = builtInDefinitions.component(def)!;
  return {
    id,
    definitionId: def,
    placement: { type: 'bench', position: { x, y: 0, z } },
    rotation: 0,
    settings: defaultSettings(definition),
  };
}

let colour = 0;
/** A Wire between two Holes (or Pads) of one Board. */
export function wire(id: string, boardId: string, from: string, to: string, pads = false): Wire {
  const end = (at: string) =>
    pads
      ? ({ type: 'pad', boardId, padId: at } as const)
      : ({ type: 'hole', boardId, holeId: at } as const);
  return {
    id,
    from: end(from),
    to: end(to),
    bendPoints: [],
    colour: COLOURS[colour++ % COLOURS.length]!,
  };
}

/** A Wire from a stripboard's Pad to a Hole of another Board. */
export function across(
  id: string,
  padBoard: string,
  pad: string,
  boardId: string,
  hole: string,
): Wire {
  return {
    id,
    from: { type: 'pad', boardId: padBoard, padId: pad },
    to: { type: 'hole', boardId, holeId: hole },
    bendPoints: [],
    colour: COLOURS[colour++ % COLOURS.length]!,
  };
}

/** A crocodile clip's jaw on a Hole: a Wire from the Hole to the clip's end. */
export function clip(id: string, boardId: string, hole: string, lead: string, end: string): Wire {
  return {
    id,
    from: { type: 'hole', boardId, holeId: hole },
    to: { type: 'pin', componentId: lead, pinId: end },
    bendPoints: [],
    colour: '#d62828',
  };
}

/** Every Pin of these Components soldered to its Pad. */
export const soldered = (...components: Component[]) =>
  components
    .flatMap((c) =>
      Object.keys(c.placement.type === 'board' ? c.placement.pins : {}).map((pinId) => ({
        componentId: c.id,
        pinId,
      })),
    )
    // Named as a save from before Solder joints names them on loading (`joint-1`, …).
    .map((j, i) => ({ id: `joint-${i + 1}`, ...j }));

// ---- Move a circuit to stripboard (#268) ----------------------------------------

/**
 * An LED and its resistor on a mini breadboard, and the same circuit on a
 * stripboard: the resistor lies along strip d, so the strip shorts it until it
 * is cut at d8. A 9 V battery snap is soldered to strips b (+) and a (−).
 */
export function stripboardMove(): Circuit {
  const snap = part(
    'snap',
    'battery-snap-9v',
    'sb',
    { positive: 'b2', negative: 'a2' },
    0,
    {},
    true,
  );
  const resistor = part('resistor', 'resistor', 'sb', { '1': 'd6', '2': 'd10' }, 0, {}, true);
  const led = part('led', 'led', 'sb', { anode: 'd12', cathode: 'e12' }, 90, {}, true);
  return {
    boards: [board('mini', 'mini-breadboard', -75), board('sb', 'stripboard', 45)],
    components: [
      part('prototype-resistor', 'resistor', 'mini', { '1': 'b2', '2': 'b6' }),
      part('prototype-led', 'led', 'mini', { anode: 'd6', cathode: 'd7' }),
      snap,
      resistor,
      led,
    ],
    wires: [
      wire('prototype-return', 'mini', 'e7', 'e1'),
      // The prototype runs from the stripboard's battery snap, so it is one Circuit.
      across('prototype-plus', 'sb', 'b1', 'mini', 'a2'),
      across('prototype-minus', 'sb', 'a1', 'mini', 'a1'),
      wire('feed', 'sb', 'b4', 'd4', true),
      wire('return', 'sb', 'e14', 'a14', true),
    ],
    joints: soldered(snap),
  };
}

/**
 * The same LED circuit built on a stripboard with the cut made and every lead
 * soldered: the finished board.
 */
export function stripboardDone(): Circuit {
  const c = stripboardMove();
  const onBoard = c.components.filter(
    (x) => x.placement.type === 'board' && x.placement.boardId === 'sb',
  );
  return {
    boards: [board('sb', 'stripboard')],
    components: onBoard,
    wires: c.wires.filter((w) => w.from.type === 'pad' && w.to.type === 'pad'),
    joints: soldered(...onBoard),
    cuts: [{ id: 'cut-1', boardId: 'sb', hole: 'd8' }],
  };
}

/** An LED and resistor on a half-size breadboard, powered by a 9 V battery on its rails. */
export function halfSizeLed(): Circuit {
  return {
    boards: [board('half', 'half-size-breadboard')],
    components: [
      part('battery', 'battery', 'half', { positive: 'tp1', negative: 'tn1' }),
      part('resistor', 'resistor', 'half', { '1': 'h8', '2': 'h12' }, 0, { resistance: 470 }),
      part('led', 'led', 'half', { anode: 'f12', cathode: 'f13' }, 0, { colour: 'green' }),
    ],
    wires: [wire('w1', 'half', 'j8', 'tp6'), wire('w2', 'half', 'j13', 'tn11')],
  };
}

/** An LED and resistor on a mini breadboard, powered by a 9 V battery snap. */
export function miniLed(): Circuit {
  return {
    boards: [board('mini', 'mini-breadboard')],
    components: [
      part('snap', 'battery-snap-9v', 'mini', { positive: 'a2', negative: 'a1' }, 270),
      part('resistor', 'resistor', 'mini', { '1': 'b2', '2': 'b6' }),
      part('led', 'led', 'mini', { anode: 'd6', cathode: 'd7' }, 0, { colour: 'yellow' }),
    ],
    wires: [wire('w1', 'mini', 'e7', 'e1')],
  };
}

// ---- Make it removable: socket the chip and use terminals (#290) -----------------

/**
 * A 555 flasher on a breadboard with the 555 in a 16-pin IC socket (Pins 1–4
 * in socket contacts 1–4, Pins 5–8 in contacts 13–16), a 9 V battery snap on
 * the top rails and a 2-way screw terminal on the bottom rails for power in.
 */
export function socketed555(): Circuit {
  const bb = 'bb';
  return {
    boards: [board(bb, 'breadboard')],
    components: [
      part('snap', 'battery-snap-9v', bb, { positive: 'tp1', negative: 'tn1' }),
      part(
        'socket',
        'dip-ic-socket',
        bb,
        Object.fromEntries(
          Array.from({ length: 16 }, (_, i) => [
            String(i + 1),
            i < 8 ? `e${30 + i}` : `f${30 + 15 - i}`,
          ]),
        ),
      ),
      part('timer', 'timer-555', bb, {
        '1': 'e30',
        '2': 'e31',
        '3': 'e32',
        '4': 'e33',
        '5': 'f33',
        '6': 'f32',
        '7': 'f31',
        '8': 'f30',
      }),
      part('r1', 'resistor', bb, { '1': 'j27', '2': 'j31' }, 0, { resistance: 1000 }),
      part('r2', 'resistor', bb, { '1': 'h28', '2': 'h32' }, 0, { resistance: 68000 }),
      part('timing-cap', 'capacitor', bb, { positive: 'c31', negative: 'c30' }, 180, {
        capacitance: 10e-6,
      }),
      part('led-resistor', 'resistor', bb, { '1': 'a32', '2': 'a28' }, 180, { resistance: 470 }),
      part('led', 'led', bb, { anode: 'c28', cathode: 'c27' }, 180),
      part('terminal', 'screw-terminal-2', bb, { '1': 'a10', '2': 'a12' }),
    ],
    wires: [
      wire('plus-link', bb, 'tp2', 'bp2'),
      wire('minus-link', bb, 'tn3', 'bn3'),
      wire('vcc', bb, 'i30', 'tp25'),
      wire('r1-feed', bb, 'i27', 'tp22'),
      wire('discharge', bb, 'g28', 'g31'),
      wire('trigger', bb, 'd31', 'g32'),
      wire('ground', bb, 'b30', 'bn25'),
      wire('reset', bb, 'b33', 'bp27'),
      wire('led-return', bb, 'b27', 'bn22'),
      wire('terminal-plus', bb, 'b10', 'bp8'),
      wire('terminal-minus', bb, 'b12', 'bn10'),
    ],
  };
}

// ---- Plug-in power and test leads (#290) ---------------------------------------

/**
 * Two LED circuits on one breadboard: a red one on the near half powered by a
 * DC barrel jack (9 V adapter), with 4 mm banana sockets across its supply for
 * a meter, and a green one on the far half fed from a USB-C breakout by a
 * crocodile clip lead from the Bench. Both share one ground.
 */
export function plugInPower(): Circuit {
  const bb = 'bb';
  return {
    boards: [board(bb, 'breadboard')],
    components: [
      part('jack', 'dc-barrel-jack', bb, { tip: 'c3', sleeve: 'c5', switch: 'a4' }),
      part('r1', 'resistor', bb, { '1': 'c9', '2': 'c13' }, 0, { resistance: 470 }),
      part('led1', 'led', bb, { anode: 'a13', cathode: 'a14' }, 0, { colour: 'red' }),
      part('banana', 'banana-sockets', bb, { red: 'a40', black: 'a48' }),
      part('usb', 'usb-c-breakout', bb, {
        vbus: 'j3',
        gnd: 'j4',
        cc1: 'j5',
        cc2: 'j6',
        dp: 'j7',
        dm: 'j8',
      }),
      part('r2', 'resistor', bb, { '1': 'g10', '2': 'g14' }),
      part('led2', 'led', bb, { anode: 'j14', cathode: 'j15' }, 0, { colour: 'green' }),
      benchPart('croc', 'crocodile-clip-leads', 10, 60),
    ],
    wires: [
      wire('jack-feed', bb, 'd3', 'd9'),
      wire('jack-return', bb, 'e14', 'e5'),
      wire('meter-feed', bb, 'b9', 'b40'),
      wire('meter-return', bb, 'c48', 'c14'),
      wire('green-return', bb, 'i15', 'i4'),
      // One ground for both halves: separate Circuits need a shared 0 V.
      wire('common-ground', bb, 'g4', 'd5'),
      clip('clip-usb', bb, 'f3', 'croc', 'end1'),
      clip('clip-resistor', bb, 'f10', 'croc', 'end2'),
    ],
  };
}

/** A JST-XH lead and 3-way screw terminal carrying an LED's supply across a breadboard. */
export function leadsAndTerminals(): Circuit {
  const bb = 'bb';
  return {
    boards: [board(bb, 'breadboard')],
    components: [
      part('battery', 'battery', bb, { positive: 'tp1', negative: 'tn1' }),
      part('terminal', 'screw-terminal-3', bb, { '1': 'j10', '2': 'j12', '3': 'j14' }),
      part('jst', 'jst-xh-leads', bb, { '1': 'e20', '2': 'e21', lead1: 'g20', lead2: 'g21' }),
      part('resistor', 'resistor', bb, { '1': 'a20', '2': 'a24' }),
      part('led', 'led', bb, { anode: 'd24', cathode: 'd25' }, 0, { colour: 'blue' }),
      // A spare 2-way block beside the 3-way one: the same part, one way fewer.
      part('terminal-2', 'screw-terminal-2', bb, { '1': 'a40', '2': 'a42' }),
    ],
    wires: [
      wire('plus', bb, 'tp8', 'i10'),
      wire('minus', bb, 'tn10', 'i12'),
      wire('to-jst', bb, 'h10', 'h20'),
      wire('jst-return', bb, 'f21', 'g12'),
      wire('led-return', bb, 'e25', 'd21'),
    ],
  };
}
