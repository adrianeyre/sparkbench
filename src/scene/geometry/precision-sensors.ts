import { Group, type Material, type Object3D } from 'three/webgpu';
import {
  PITCH_MM as P,
  type ComponentDefinition,
  type PinDefinition,
  type Settings,
} from '../../model';
import {
  brushed,
  cavity,
  epoxy,
  goldPlate,
  metal,
  moulded,
  nickel,
  plastic,
  tin,
  translucent,
} from '../materials';
import {
  SILK,
  headerSpacers,
  modulePcb,
  mountingHole,
  pcbPrint,
  silkText,
  solderJoint,
} from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, box, cylinderX, cylinderY, mesh } from './helpers';
import { marking } from './marking';
import { Kit, chips, gullPackage, qfn, roundedBox, smdCrystal, sot23 } from './parts';

/**
 * 3D models for the light, motion and distance sensors of #282: the TSL2561,
 * VEML7700, GUVA-S12SD and AS7341 light boards, the GY-9250 (MPU9250),
 * BNO055, GY-61 (ADXL335) and PAJ7620 boards, the JSN-SR04T's control board
 * with its waterproof probe, the TF-Luna lidar on its six-way cable, a
 * slotted speed sensor with its 20-slot encoder wheel and an INA226 board.
 *
 * Generic look-alikes at the real modules' sizes (ADR-0080, ADR-0101), built
 * from the parts kit as the #239 boards are (`motion-sensors.ts`): solder
 * mask over glass fibre with copper traces and vias showing, the real chips
 * with their part numbers, regulators, passives, LEDs, plated holes,
 * soldered header joints and silkscreen Pin names. No logos or makers'
 * names. The boards lie flat on a straight header along their near edge;
 * each Pin's leg goes down into its Hole, named `leg-<pin>`. The TF-Luna
 * stands on its cable's pins, its lenses facing the viewer.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;
const CHIP_INK = '#a9abaf';
const COPPER = 'rgba(255,255,255,0.13)';
const BLUE = 0x1c4ab0;
const PURPLE = 0x5b2a86;
const BLACK = 0x18191c;

/** A straight gold leg for each Pin, from inside its Hole up to `top`. */
function legs(cache: GeometryCache, key: string, pins: readonly PinDefinition[], top: number) {
  return pins.map((pin) =>
    mesh(
      cache.part(`precision:${key}:leg:${pin.offset.x}:${pin.offset.z}:${top}`, () => {
        const geo = cylinderY(0.32, top - D, 16);
        geo.translate(pin.offset.x * P, D, pin.offset.z * P);
        return geo;
      }),
      goldPlate(),
      `leg-${pin.id}`,
    ),
  );
}

/** Part numbers printed on a package's top at height `y`. */
function ink(
  g: Group,
  key: string,
  lines: readonly string[],
  size: { w: number; h: number },
  at: { x: number; y: number; z: number },
): void {
  const mark = marking(`precision:${key}`, lines, size, at, { colour: CHIP_INK });
  if (mark) g.add(mark);
}

/** A clear-lens 0603 SMD LED lying along x, `hex` its colour when lit. */
function smdLed(kit: Kit, hex: number, at: { x: number; y: number; z: number; turn?: number }) {
  kit.add(plastic(0xf2f1ec, 0.45), box(1.6, 0.35, 0.8), at);
  for (const side of [-1, 1]) {
    const end = box(0.3, 0.36, 0.82);
    end.translate(side * 0.65, 0, 0);
    kit.add(tin(), end, at);
  }
  const lens = roundedBox(0.95, 0.3, 0.7, 0.1, 0.08);
  lens.translate(0, 0.35, 0);
  kit.add(translucent(hex, 0.8), lens, at);
}

/** A small LDO (SOT-23-5) with its code. */
function regulator(kit: Kit, g: Group, key: string, x: number, z: number, code: string): void {
  gullPackage(
    kit,
    { w: 2.9, d: 1.6, h: 1.1, alongX: 3, pitch: 0.95, lead: 0.55 },
    { x, y: TOP, z },
  );
  ink(g, `${key}:ldo`, [code], { w: 2.2, h: 0.9 }, { x, y: TOP + 1.22, z });
}

/** A clear-moulded optical package (a light sensor's window): the die shows through it. */
function clearChip(
  kit: Kit,
  p: { w: number; d: number; h: number; die: number },
  at: { x: number; z: number },
): void {
  kit.add(moulded(0x141416, 0.4), box(p.w, 0.15, p.d), { x: at.x, y: TOP, z: at.z });
  kit.add(translucent(0xe9e2c0, 0.45), roundedBox(p.w, p.h - 0.15, p.d, 0.12, 0.06), {
    x: at.x,
    y: TOP + 0.15,
    z: at.z,
  });
  // The die and its gold bond wires' pad, seen through the clear top.
  kit.add(plastic(0x2a2440, 0.3), box(p.die, 0.08, p.die), { x: at.x, y: TOP + 0.3, z: at.z });
  kit.add(goldPlate(), box(p.die * 0.4, 0.04, p.die * 0.4), {
    x: at.x,
    y: TOP + 0.38,
    z: at.z,
  });
}

/** An SOIC-8 or MSOP with its part number. */
function soic(
  kit: Kit,
  g: Group,
  key: string,
  label: string,
  at: { x: number; z: number },
  small = false,
): void {
  const p = small
    ? { w: 3, d: 3, h: 1, alongX: 5, pitch: 0.5, lead: 0.9 }
    : { w: 4.9, d: 3.9, h: 1.45, alongX: 4, pitch: 1.27, lead: 1 };
  gullPackage(kit, p, { x: at.x, y: TOP, z: at.z });
  ink(
    g,
    `${key}:soic`,
    [label],
    { w: p.w * 0.8, h: small ? 1 : 1.3 },
    { x: at.x, y: TOP + p.h + 0.12, z: at.z },
  );
}

// ---------------------------------------------------------------------------
// The board's print
// ---------------------------------------------------------------------------

interface Print {
  readonly traces?: readonly (readonly (readonly [number, number])[])[];
  readonly vias?: readonly (readonly [number, number])[];
  readonly label?: { readonly text: string; readonly x: number; readonly z: number };
  readonly axes?: { readonly x: number; readonly z: number };
  readonly outlines?: readonly (readonly [number, number, number, number])[];
  readonly words?: readonly (readonly [string, number, number, number])[];
}

function boardPrint(
  key: string,
  def: ComponentDefinition,
  size: { w: number; d: number },
  c: { x: number; z: number },
  print: Print,
): Object3D | null {
  const x0 = c.x - size.w / 2;
  const z0 = c.z - size.d / 2;
  return pcbPrint(`precision:${key}`, size, { x: c.x, y: TOP + 0.012, z: c.z }, (ctx, mm) => {
    const at = (x: number, z: number): [number, number] => [mm(x - x0), mm(z - z0)];
    ctx.strokeStyle = COPPER;
    ctx.lineWidth = mm(0.3);
    for (const path of print.traces ?? []) {
      ctx.beginPath();
      path.forEach(([x, z], i) => (i === 0 ? ctx.moveTo(...at(x, z)) : ctx.lineTo(...at(x, z))));
      ctx.stroke();
    }
    for (const [x, z] of print.vias ?? []) {
      ctx.fillStyle = '#c9cdd1';
      ctx.beginPath();
      ctx.arc(...at(x, z), mm(0.32), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.arc(...at(x, z), mm(0.15), 0, Math.PI * 2);
      ctx.fill();
    }
    def.pins.forEach((pin) => {
      const x = pin.offset.x * P;
      silkText(ctx, mm, pin.name, x - x0, 2.3 - z0, pin.name.length > 3 ? 0.7 : 0.95);
    });
    ctx.strokeStyle = SILK;
    ctx.lineWidth = mm(0.15);
    const n = def.pins.length;
    ctx.strokeRect(mm(-1.4 - x0), mm(-1.4 - z0), mm((n - 1) * P + 2.8), mm(2.8));
    // Pin 1: a filled square in the header outline.
    ctx.fillStyle = SILK;
    ctx.fillRect(mm(-1.35 - x0), mm(1.0 - z0), mm(0.5), mm(0.35));
    for (const [x, z, w, d] of print.outlines ?? [])
      ctx.strokeRect(mm(x - w / 2 - x0), mm(z - d / 2 - z0), mm(w), mm(d));
    if (print.label)
      silkText(ctx, mm, print.label.text, print.label.x - x0, print.label.z - z0, 1.1);
    for (const [text, x, z, s] of print.words ?? []) silkText(ctx, mm, text, x - x0, z - z0, s);
    if (print.axes) {
      const [ax, az] = at(print.axes.x, print.axes.z);
      const arrow = (dx: number, dz: number, name: string) => {
        const len = mm(3.2);
        const ex = ax + dx * len;
        const ez = az + dz * len;
        ctx.beginPath();
        ctx.moveTo(ax, az);
        ctx.lineTo(ex, ez);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ex, ez);
        ctx.lineTo(ex - dx * mm(0.8) - dz * mm(0.5), ez - dz * mm(0.8) - dx * mm(0.5));
        ctx.lineTo(ex - dx * mm(0.8) + dz * mm(0.5), ez - dz * mm(0.8) + dx * mm(0.5));
        ctx.closePath();
        ctx.fillStyle = SILK;
        ctx.fill();
        silkText(ctx, mm, name, (ex + dx * mm(1)) / mm(1), (ez + dz * mm(1)) / mm(1), 0.9);
      };
      ctx.lineWidth = mm(0.18);
      arrow(1, 0, 'X');
      arrow(0, -1, 'Y');
    }
  });
}

/** Traces from each header Pin (by index) up to a point on the board. */
const fromPins = (
  ends: readonly (readonly [number, number, number])[],
): (readonly (readonly [number, number])[])[] =>
  ends.map(([i, x, z]) => [
    [i * P, 0] as const,
    [i * P, 3 + (i % 3) * 0.4] as const,
    [x, z] as const,
  ]);

// ---------------------------------------------------------------------------
// The flat breakout boards
// ---------------------------------------------------------------------------

interface Style {
  /** Board size (mm): `w` along the header, `d` away from it (towards +z). */
  readonly w: number;
  readonly d: number;
  readonly colour: number;
  readonly holes: readonly (readonly [number, number])[];
  /** Adds the board's parts round its parts centre (cx, cz), at y = TOP. */
  readonly parts: (kit: Kit, g: Group, key: string, cx: number, cz: number) => void;
  readonly print: (cx: number, cz: number) => Print;
  /** Pieces off the board (a probe, a wheel), in the same frame. */
  readonly extra?: (kit: Kit, g: Group, key: string, cx: number, cz: number) => void;
}

const STYLES: Readonly<Record<string, Style>> = {
  // A small purple board: the 6-lead clear TSL2561 package, ADDR pads and pull-ups. No regulator.
  tsl2561: {
    w: 19,
    d: 14,
    colour: PURPLE,
    holes: [
      [-6.8, 4.4],
      [6.8, 4.4],
    ],
    parts(kit, g, key, cx, cz) {
      clearChip(kit, { w: 2.6, d: 3.8, h: 1.35, die: 1.1 }, { x: cx, z: cz + 1.4 });
      for (let i = 0; i < 3; i++)
        for (const side of [-1, 1])
          kit.add(tin(), box(0.5, 0.2, 0.4), { x: cx + side * 1.5, y: TOP, z: cz + 0.4 + i });
      chips(
        kit,
        [
          [cx - 3.4, cz - 2.2, '0603', 'r'],
          [cx - 1.2, cz - 2.2, '0603', 'r'],
          [cx + 1.2, cz - 2.2, '0603', 'r'],
          [cx + 3.6, cz + 1.4, '0603', 'c', true],
          [cx - 3.6, cz + 1.4, '0603', 'c', true],
        ],
        TOP,
      );
      // The ADDR solder jumper's three pads.
      for (const dx of [-0.9, 0, 0.9])
        kit.add(tin(), box(0.7, 0.03, 1), { x: cx + 5.4 + dx, y: TOP, z: cz + 2.6 });
      ink(g, `${key}:chip`, ['2561'], { w: 2.4, h: 0.8 }, { x: cx, y: TOP + 1.37, z: cz + 3 });
    },
    print: (cx, cz) => ({
      traces: fromPins([
        [2, cx - 0.6, cz + 0.6],
        [3, cx + 0.6, cz + 0.6],
        [4, cx + 5.4, cz + 2],
        [5, cx + 1.5, cz + 2.2],
      ]),
      vias: [
        [cx - 2.4, cz + 3.6],
        [cx + 2.6, cz + 3.6],
      ],
      label: { text: 'TSL2561', x: cx - 4, z: cz + 4.8 },
      words: [['ADDR', cx + 5.4, cz + 4.2, 0.6]],
      outlines: [[cx, cz + 1.4, 3.4, 4.6]],
    }),
  },
  // A blue board: the tiny clear VEML7700, its regulator and level-shifting FETs.
  veml7700: {
    w: 25.4,
    d: 17.8,
    colour: BLUE,
    holes: [
      [-10.2, 5.8],
      [10.2, 5.8],
    ],
    parts(kit, g, key, cx, cz) {
      clearChip(kit, { w: 6.8, d: 2.35, h: 1, die: 0.9 }, { x: cx, z: cz + 2.4 });
      regulator(kit, g, key, cx - 6.2, cz - 2.4, 'LDO');
      sot23(kit, { x: cx + 4.4, y: TOP, z: cz - 2.4 });
      sot23(kit, { x: cx + 7.4, y: TOP, z: cz - 2.4 });
      smdLed(kit, 0x4ade80, { x: cx - 8.6, y: TOP, z: cz + 2.6 });
      chips(
        kit,
        [
          [cx - 3, cz - 2.4, '0603', 'c', true],
          [cx - 1.4, cz - 2.4, '0603', 'r', true],
          [cx + 0.2, cz - 2.4, '0603', 'r', true],
          [cx + 1.8, cz - 2.4, '0603', 'r', true],
          [cx + 5.6, cz + 2.4, '0603', 'c'],
          [cx - 6, cz + 2.6, '0805', 'c', true],
        ],
        TOP,
      );
    },
    print: (cx, cz) => ({
      traces: fromPins([
        [0, cx - 6.2, cz - 3.4],
        [3, cx + 4.4, cz - 3.4],
        [4, cx + 7.4, cz - 3.4],
      ]),
      vias: [
        [cx - 2.4, cz + 4.4],
        [cx + 2.4, cz + 4.4],
        [cx + 8.4, cz + 1],
      ],
      label: { text: 'VEML7700 LUX', x: cx, z: cz + 6 },
      outlines: [[cx, cz + 2.4, 7.6, 3.2]],
    }),
  },
  // A small board: the UV photodiode in its round can, the op-amp that amplifies its current.
  guvaS12sd: {
    w: 24.4,
    d: 15,
    colour: BLACK,
    holes: [[-8.4, 4.6]],
    parts(kit, g, key, cx, cz) {
      // The photodiode: a nickel TO-46-style can with a quartz window, on the board's far side.
      const can = cylinderY(2.7, 2.6, 48);
      can.translate(cx + 4, TOP, cz + 2.2);
      kit.add(nickel(), can);
      const rim = cylinderY(2.85, 0.4, 48);
      rim.translate(cx + 4, TOP, cz + 2.2);
      kit.add(nickel(), rim);
      const window = cylinderY(1.3, 0.06, 40);
      window.translate(cx + 4, TOP + 2.6, cz + 2.2);
      kit.add(translucent(0xb9c9e8, 0.55), window);
      const die = cylinderY(0.5, 0.03, 24);
      die.translate(cx + 4, TOP + 2.58, cz + 2.2);
      kit.add(plastic(0x3b3420, 0.4), die);
      // The op-amp (SOT-23-5) and its gain resistor.
      gullPackage(
        kit,
        { w: 2.9, d: 1.6, h: 1.1, alongX: 3, pitch: 0.95, lead: 0.55 },
        { x: cx - 3, y: TOP, z: cz - 1.6 },
      );
      ink(g, `${key}:amp`, ['8521'], { w: 2.2, h: 0.9 }, { x: cx - 3, y: TOP + 1.22, z: cz - 1.6 });
      chips(
        kit,
        [
          [cx - 3, cz + 1.2, '0603', 'r'],
          [cx - 6, cz - 1.6, '0603', 'c', true],
          [cx - 0.4, cz - 1.6, '0603', 'r', true],
          [cx - 6, cz + 1.6, '0603', 'c', true],
        ],
        TOP,
      );
    },
    print: (cx, cz) => ({
      traces: fromPins([
        [1, cx - 6, cz - 2.6],
        [2, cx - 0.4, cz - 2.6],
      ]),
      vias: [[cx - 7.4, cz + 3]],
      label: { text: 'UV', x: cx - 5, z: cz + 3.6 },
      words: [['240-370nm', cx + 4, cz + 5.8, 0.6]],
      outlines: [[cx + 4, cz + 2.2, 6.4, 6.4]],
    }),
  },
  // A square blue board: the AS7341 in its glass-topped package, a white LED beside it.
  as7341: {
    w: 25.4,
    d: 25.4,
    colour: BLUE,
    holes: [
      [-10.2, 9.4],
      [10.2, 9.4],
    ],
    parts(kit, g, key, cx, cz) {
      clearChip(kit, { w: 3.1, d: 2, h: 1, die: 1.2 }, { x: cx, z: cz + 4 });
      // The filter mosaic on the die: a grid of tinted squares.
      const tints = [
        0x7c3aed, 0x2563eb, 0x06b6d4, 0x22c55e, 0xeab308, 0xf97316, 0xef4444, 0x7f1d1d,
      ];
      tints.forEach((hex, i) => {
        kit.add(translucent(hex, 0.8), box(0.26, 0.02, 0.26), {
          x: cx - 0.45 + (i % 4) * 0.3,
          y: TOP + 0.39,
          z: cz + 3.85 + Math.floor(i / 4) * 0.3,
        });
      });
      // The white LED (a 3528 package) for lighting the target.
      kit.add(plastic(0xf2f1ec, 0.45), roundedBox(3.5, 1.9, 2.8, 0.2, 0.1), {
        x: cx + 6.4,
        y: TOP,
        z: cz + 4,
      });
      const phosphor = cylinderY(1.1, 0.04, 32);
      phosphor.translate(cx + 6.4, TOP + 1.9, cz + 4);
      kit.add(translucent(0xf6e27a, 0.85), phosphor);
      regulator(kit, g, key, cx - 7, cz - 4, 'LDO');
      sot23(kit, { x: cx + 3, y: TOP, z: cz - 4 });
      sot23(kit, { x: cx + 6, y: TOP, z: cz - 4 });
      smdLed(kit, 0x4ade80, { x: cx - 7.6, y: TOP, z: cz + 4 });
      chips(
        kit,
        [
          [cx - 3.4, cz - 4, '0603', 'c', true],
          [cx - 1.6, cz - 4, '0603', 'r', true],
          [cx + 0.2, cz - 4, '0603', 'r', true],
          [cx - 2.6, cz + 4, '0603', 'c', true],
          [cx + 2.8, cz + 4, '0603', 'c', true],
          [cx + 6.4, cz + 7.4, '0603', 'r'],
        ],
        TOP,
      );
    },
    print: (cx, cz) => ({
      traces: fromPins([
        [0, cx - 7, cz - 5],
        [3, cx + 3, cz - 5],
        [4, cx + 6, cz - 5],
        [5, cx + 1, cz + 2.6],
      ]),
      vias: [
        [cx - 2.4, cz + 7.6],
        [cx + 2.4, cz + 7.6],
        [cx - 8.6, cz],
        [cx + 8.6, cz],
      ],
      label: { text: 'AS7341 11-CH', x: cx, z: cz + 10.4 },
      words: [['LED', cx + 6.4, cz + 6.2, 0.6]],
      outlines: [
        [cx, cz + 4, 3.8, 2.8],
        [cx + 6.4, cz + 4, 4.2, 3.4],
      ],
    }),
  },
  // GY-9250: a blue board, the 3 × 3 mm QFN, regulator and LED, ten Pins.
  mpu9250: {
    w: 26.2,
    d: 15.8,
    colour: BLUE,
    holes: [
      [-10.6, 4.9],
      [10.6, 4.9],
    ],
    parts(kit, g, key, cx, cz) {
      qfn(kit, { w: 3, d: 3, h: 1, perSide: 6, pitch: 0.4 }, { x: cx, y: TOP, z: cz + 1.2 });
      ink(
        g,
        `${key}:chip`,
        ['MP92', '1834'],
        { w: 2.6, h: 1.4 },
        { x: cx, y: TOP + 1.02, z: cz + 1.2 },
      );
      regulator(kit, g, key, cx - 6, cz - 2.2, '662K');
      smdLed(kit, 0x4ade80, { x: cx + 7.6, y: TOP, z: cz - 2.2 });
      chips(
        kit,
        [
          [cx - 3, cz + 3.4, '0603', 'c', true],
          [cx + 3, cz + 3.4, '0603', 'c', true],
          [cx - 3, cz + 0.4, '0603', 'c', true],
          [cx + 3, cz + 0.4, '0603', 'r', true],
          [cx - 2.4, cz - 2.2, '0603', 'r'],
          [cx, cz - 2.2, '0603', 'r'],
          [cx + 2.4, cz - 2.2, '0603', 'r'],
          [cx + 4.8, cz - 2.2, '0603', 'r'],
          [cx - 9.4, cz - 0.4, '0805', 'c', true],
        ],
        TOP,
      );
    },
    print: (cx, cz) => ({
      traces: fromPins([
        [0, cx - 6, cz - 3.2],
        [2, cx - 0.6, cz - 0.4],
        [3, cx + 0.6, cz - 0.4],
        [6, cx + 2.4, cz - 3.2],
        [7, cx + 4.8, cz - 3.2],
        [8, cx + 1.6, cz - 0.4],
      ]),
      vias: [
        [cx - 2.4, cz + 4.8],
        [cx + 2.4, cz + 4.8],
        [cx - 7.4, cz + 2.6],
      ],
      label: { text: 'GY-9250', x: cx - 6.4, z: cz + 4.6 },
      axes: { x: cx + 5, z: cz + 5.4 },
      outlines: [[cx, cz + 1.2, 4.2, 4.2]],
    }),
  },
  // A purple board: the 3.8 × 5.2 mm LGA fusion chip, its 32 kHz crystal and regulator.
  bno055: {
    w: 26.7,
    d: 20.3,
    colour: PURPLE,
    holes: [
      [-10.6, 7.1],
      [10.6, 7.1],
    ],
    parts(kit, g, key, cx, cz) {
      kit.add(moulded(0x141416, 0.4), roundedBox(5.2, 1.1, 3.8, 0.15, 0.08), {
        x: cx,
        y: TOP,
        z: cz + 2.2,
      });
      ink(
        g,
        `${key}:chip`,
        ['BNO055', '1924'],
        { w: 4.4, h: 2.2 },
        { x: cx, y: TOP + 1.12, z: cz + 2.2 },
      );
      smdCrystal(kit, { len: 3.2, w: 1.5, h: 0.9 }, { x: cx + 5.4, y: TOP, z: cz + 2.2 });
      regulator(kit, g, key, cx - 6.4, cz - 2.6, 'LDO');
      sot23(kit, { x: cx + 3.6, y: TOP, z: cz - 2.6 });
      smdLed(kit, 0x4ade80, { x: cx - 7.6, y: TOP, z: cz + 2.6 });
      chips(
        kit,
        [
          [cx - 3.4, cz + 2.2, '0603', 'c', true],
          [cx + 3.2, cz + 4.8, '0603', 'c'],
          [cx + 7.4, cz + 2.2, '0603', 'c', true],
          [cx - 2.8, cz - 2.6, '0603', 'r', true],
          [cx - 1.2, cz - 2.6, '0603', 'r', true],
          [cx + 0.4, cz - 2.6, '0603', 'r', true],
          [cx + 6.4, cz - 2.6, '0603', 'r', true],
        ],
        TOP,
      );
    },
    print: (cx, cz) => ({
      traces: fromPins([
        [0, cx - 6.4, cz - 3.6],
        [2, cx - 1, cz + 0.2],
        [3, cx + 1, cz + 0.2],
        [4, cx + 3.6, cz - 3.6],
        [6, cx + 6.4, cz - 3.6],
      ]),
      vias: [
        [cx - 2.8, cz + 5.6],
        [cx + 2.8, cz + 5.6],
        [cx - 9, cz - 1],
        [cx + 9, cz - 1],
      ],
      label: { text: 'BNO055 9-DOF', x: cx - 3, z: cz + 7.4 },
      axes: { x: cx + 6.4, z: cz + 7.8 },
      outlines: [[cx, cz + 2.2, 6.4, 5]],
    }),
  },
  // GY-61: a blue board, the 4 × 4 mm LFCSP accelerometer, its regulator and three filter capacitors.
  adxl335: {
    w: 20.8,
    d: 15.8,
    colour: BLUE,
    holes: [
      [-8, 5.1],
      [8, 5.1],
    ],
    parts(kit, g, key, cx, cz) {
      qfn(kit, { w: 4, d: 4, h: 1.45, perSide: 4, pitch: 0.65 }, { x: cx, y: TOP, z: cz + 1.4 });
      ink(
        g,
        `${key}:chip`,
        ['ADXL', '335'],
        { w: 3.4, h: 1.6 },
        { x: cx, y: TOP + 1.47, z: cz + 1.4 },
      );
      regulator(kit, g, key, cx - 5.4, cz - 2.4, '662K');
      smdLed(kit, 0x4ade80, { x: cx + 6, y: TOP, z: cz - 2.4 });
      chips(
        kit,
        [
          [cx - 1.6, cz - 2.2, '0603', 'c'],
          [cx + 0.4, cz - 2.2, '0603', 'c'],
          [cx + 2.4, cz - 2.2, '0603', 'c'],
          [cx - 3.6, cz + 1.4, '0603', 'c', true],
          [cx + 3.6, cz + 1.4, '0603', 'r', true],
          [cx - 7.8, cz - 0.2, '0805', 'c', true],
        ],
        TOP,
      );
    },
    print: (cx, cz) => ({
      traces: fromPins([
        [0, cx - 5.4, cz - 3.4],
        [1, cx - 1.6, cz - 3],
        [2, cx + 0.4, cz - 3],
        [3, cx + 2.4, cz - 3],
      ]),
      vias: [
        [cx - 2.6, cz + 4.4],
        [cx + 2.6, cz + 4.4],
      ],
      label: { text: 'GY-61', x: cx - 5, z: cz + 5.6 },
      axes: { x: cx + 3.2, z: cz + 6 },
      outlines: [[cx, cz + 1.4, 5.2, 5.2]],
    }),
  },
  // A small blue board: the gesture sensor's black module with its lens and IR LED window.
  paj7620: {
    w: 20,
    d: 15,
    colour: BLUE,
    holes: [
      [-7.6, 4.6],
      [7.6, 4.6],
    ],
    parts(kit, g, key, cx, cz) {
      kit.add(moulded(0x101012, 0.35), roundedBox(4.6, 1.8, 3.3, 0.25, 0.12), {
        x: cx,
        y: TOP,
        z: cz + 1.6,
      });
      // The camera's lens and the IR LED's window.
      const lens = cylinderY(0.75, 0.15, 40);
      lens.translate(cx - 0.9, TOP + 1.8, cz + 1.6);
      kit.add(epoxy(0x1a1c22), lens);
      const led = cylinderY(0.55, 0.12, 32);
      led.translate(cx + 1.2, TOP + 1.8, cz + 1.6);
      kit.add(translucent(0x4a2030, 0.7), led);
      regulator(kit, g, key, cx - 5.6, cz - 2.2, 'LDO');
      sot23(kit, { x: cx + 4.4, y: TOP, z: cz - 2.2 });
      chips(
        kit,
        [
          [cx - 2.4, cz - 2.2, '0603', 'c', true],
          [cx - 0.6, cz - 2.2, '0603', 'r', true],
          [cx + 1.2, cz - 2.2, '0603', 'r', true],
          [cx + 4.4, cz + 1.6, '0603', 'c', true],
          [cx - 4.4, cz + 1.6, '0603', 'c', true],
        ],
        TOP,
      );
      ink(g, `${key}:chip`, ['7620'], { w: 2, h: 0.7 }, { x: cx, y: TOP + 1.82, z: cz + 2.8 });
    },
    print: (cx, cz) => ({
      traces: fromPins([
        [0, cx - 5.6, cz - 3.2],
        [2, cx - 0.6, cz - 3],
        [3, cx + 1.2, cz - 3],
        [4, cx + 4.4, cz - 3.2],
      ]),
      vias: [
        [cx - 2.8, cz + 4.2],
        [cx + 2.8, cz + 4.2],
      ],
      label: { text: 'PAJ7620U2', x: cx, z: cz + 5.2 },
      outlines: [[cx, cz + 1.6, 5.4, 4.1]],
    }),
  },
  // The JSN-SR04T's control board: an MCU, a driver, a transformer and a crystal; the sealed probe beside it.
  jsnSr04t: {
    w: 41,
    d: 28.5,
    colour: 0x1b6b3a,
    holes: [
      [-17.5, 10.8],
      [17.5, 10.8],
      [-17.5, -6],
      [17.5, -6],
    ],
    parts(kit, g, key, cx, cz) {
      soic(kit, g, `${key}:mcu`, 'N76E003', { x: cx - 7, z: cz + 1 });
      soic(kit, g, `${key}:drv`, 'LM324', { x: cx + 1, z: cz + 1 });
      // The transformer that drives the transducer: a ferrite drum with its winding.
      kit.add(moulded(0x202022, 0.6), roundedBox(7.4, 4.8, 7.4, 1, 0.3), {
        x: cx + 11,
        y: TOP,
        z: cz + 3,
      });
      const drum = cylinderY(2.6, 0.6, 40);
      drum.translate(cx + 11, TOP + 4.8, cz + 3);
      kit.add(brushed(0xb87333, 0.35), drum);
      gullPackage(
        kit,
        { w: 2.9, d: 1.6, h: 1.1, alongX: 3, pitch: 0.95, lead: 0.55 },
        { x: cx - 13, y: TOP, z: cz - 3 },
      );
      smdCrystal(kit, { len: 3.2, w: 2.5, h: 0.9 }, { x: cx - 2.4, z: cz + 6, y: TOP });
      // The probe's two-way socket on the far edge.
      kit.add(plastic(0xece9e1, 0.5), roundedBox(6, 5.6, 4.6, 0.3, 0.15), {
        x: cx + 11,
        y: TOP,
        z: cz + 10,
      });
      // The electrolytic capacitor.
      const cap = cylinderY(2.5, 5.4, 40);
      cap.translate(cx - 12, TOP, cz + 6);
      kit.add(brushed(0x1d2f6b, 0.4), cap);
      const capTop = cylinderY(2.3, 0.05, 40);
      capTop.translate(cx - 12, TOP + 5.4, cz + 6);
      kit.add(metal(0xc8ccd0, 0.35), capTop);
      chips(
        kit,
        [
          [cx - 3, cz - 3, '0603', 'r'],
          [cx - 1, cz - 3, '0603', 'r'],
          [cx + 1, cz - 3, '0603', 'c'],
          [cx + 3, cz - 3, '0603', 'r'],
          [cx + 5.4, cz + 1, '0603', 'c', true],
          [cx + 6.8, cz + 1, '0603', 'r', true],
          [cx + 5, cz + 6, '0805', 'c'],
          [cx - 7, cz + 5, '0603', 'r'],
          [cx - 9, cz - 3, '0805', 'c', true],
        ],
        TOP,
      );
      ink(g, `${key}:ldo`, ['7533'], { w: 2.2, h: 0.9 }, { x: cx - 13, y: TOP + 1.22, z: cz - 3 });
    },
    print: (cx, cz) => ({
      traces: fromPins([
        [0, cx - 13, cz - 4],
        [1, cx - 8.9, cz - 1],
        [2, cx - 7.6, cz - 1],
        [3, cx - 3, cz - 4],
      ]),
      vias: [
        [cx - 4.4, cz + 9],
        [cx + 4.4, cz + 9],
        [cx + 6, cz - 4],
        [cx - 15, cz + 2],
      ],
      label: { text: 'JSN-SR04T-2.0', x: cx - 4, z: cz + 11.4 },
      words: [['R27', cx + 1, cz - 4.6, 0.6]],
      outlines: [
        [cx + 11, cz + 3, 8.2, 8.2],
        [cx + 11, cz + 10, 7, 5.4],
      ],
    }),
    extra(kit, _g, _key, cx, cz) {
      // The waterproof probe lying on the Bench beyond the board, facing +x, with its cable stub.
      const px = cx + 34;
      const pz = cz + 4;
      const probe = cylinderX(11, 19, 64);
      probe.translate(px, 11, pz);
      kit.add(plastic(0x202124, 0.5), probe);
      const face = cylinderX(10, 0.6, 64);
      face.translate(px + 9.8, 11, pz);
      kit.add(brushed(0x8c9096, 0.45), face);
      const flange = cylinderX(12.6, 3, 64);
      flange.translate(px - 4, 11, pz);
      kit.add(plastic(0x202124, 0.5), flange);
      const gland = cylinderX(3.4, 8, 32);
      gland.translate(px - 13, 11, pz);
      kit.add(plastic(0x202124, 0.5), gland);
      // The cable stub curving down towards the board's socket.
      const cable = cylinderX(1.8, 9, 24);
      cable.translate(px - 21, 6, pz);
      kit.add(plastic(0x111113, 0.6), cable);
    },
  },
  // A slotted opto sensor board: the black U-shaped housing, an LM393, and the encoder wheel in the slot.
  speedSensor: {
    w: 13.8,
    d: 32,
    colour: BLUE,
    holes: [[0, 9.8]],
    parts(kit, g, key, cx, cz) {
      soic(kit, g, key, 'LM393', { x: cx - 2.2, z: cz - 7 });
      smdLed(kit, 0xef4444, { x: cx + 4.4, y: TOP, z: cz - 8.6, turn: Math.PI / 2 });
      smdLed(kit, 0x4ade80, { x: cx + 4.4, y: TOP, z: cz - 5.4, turn: Math.PI / 2 });
      chips(
        kit,
        [
          [cx + 2.4, cz - 8.6, '0603', 'r', true],
          [cx + 2.4, cz - 5.4, '0603', 'r', true],
          [cx - 4.4, cz - 2.6, '0603', 'r', true],
          [cx - 2.4, cz - 2.6, '0603', 'r', true],
          [cx + 2.4, cz - 2.6, '0603', 'c', true],
        ],
        TOP,
      );
      // The U housing: two uprights 5 mm apart across x, the slot between them.
      const housing = moulded(0x141416, 0.5);
      kit.add(housing, roundedBox(10.4, 3.2, 6, 0.4, 0.2), { x: cx, y: TOP, z: cz + 4.6 });
      for (const side of [-1, 1])
        kit.add(housing, roundedBox(2.7, 8.4, 6, 0.4, 0.2), {
          x: cx + side * 3.85,
          y: TOP + 3.2,
          z: cz + 4.6,
        });
      // The emitter's and detector's windows facing each other across the slot.
      for (const side of [-1, 1]) {
        const w = box(0.04, 1.2, 0.9);
        w.translate(cx + side * 2.48, TOP + 8.4, cz + 4.6);
        kit.add(translucent(0x2b2f38, 0.7), w);
      }
    },
    print: (cx, cz) => ({
      traces: fromPins([
        [0, cx - 4.4, cz - 3.6],
        [1, cx - 2.4, cz - 3.6],
        [2, cx + 2.4, cz - 7],
      ]),
      vias: [[cx - 5, cz + 0.6]],
      words: [
        ['PWR', cx + 4.4, cz - 10.4, 0.6],
        ['OUT', cx + 4.4, cz - 3.6, 0.6],
      ],
      outlines: [[cx, cz + 4.6, 11.2, 6.8]],
    }),
    extra(kit, _g, _key, cx, cz) {
      // The 20-slot encoder wheel standing in the slot: a black disc in the y-z plane.
      const r = 12.5;
      const y = TOP + 9.4;
      const z = cz + 4.6;
      const wheel = moulded(0x1a1a1c, 0.55);
      const hub = cylinderX(3, 3.6, 40);
      hub.translate(cx, y, z);
      kit.add(wheel, hub);
      const web = cylinderX(r - 3.2, 1.2, 64);
      web.translate(cx, y, z);
      kit.add(wheel, web);
      const bore = cylinderX(1.5, 3.7, 24);
      bore.translate(cx, y, z);
      kit.add(cavity(), bore);
      // Twenty vanes round the rim, with slots between them.
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const vane = box(1.2, 3.4, 2.2);
        vane.translate(0, -1.7, 0);
        vane.rotateX(a);
        vane.translate(cx, y + Math.cos(a) * (r - 1.7), z + Math.sin(a) * (r - 1.7));
        kit.add(wheel, vane);
      }
    },
  },
  // CJMCU-226-style: the MSOP-10 INA226, the R100 shunt, address pads.
  ina226: {
    w: 22.4,
    d: 16.2,
    colour: PURPLE,
    holes: [
      [-8.6, 5.2],
      [8.6, 5.2],
    ],
    parts(kit, g, key, cx, cz) {
      soic(kit, g, key, 'I226', { x: cx - 2.4, z: cz + 1.4 }, true);
      // The 2512 shunt resistor, with R100 on it.
      kit.add(moulded(0x18181a, 0.5), box(5.2, 0.6, 3.1), { x: cx + 5.6, y: TOP, z: cz + 1.4 });
      for (const side of [-1, 1])
        kit.add(tin(), roundedBox(0.9, 0.62, 3.12, 0.05, 0.04), {
          x: cx + 5.6 + side * 2.6,
          y: TOP,
          z: cz + 1.4,
        });
      ink(
        g,
        `${key}:shunt`,
        ['R100'],
        { w: 3, h: 1.4 },
        { x: cx + 5.6, y: TOP + 0.62, z: cz + 1.4 },
      );
      // A0 and A1 solder pads.
      for (const z of [cz - 2.4, cz - 1])
        for (const dx of [-0.8, 0, 0.8])
          kit.add(tin(), box(0.6, 0.03, 0.8), { x: cx - 7.6 + dx, y: TOP, z });
      chips(
        kit,
        [
          [cx - 2.6, cz - 2.2, '0603', 'r'],
          [cx - 0.6, cz - 2.2, '0603', 'r'],
          [cx + 1.4, cz - 2.2, '0603', 'r'],
          [cx - 5.4, cz + 1.4, '0603', 'c', true],
        ],
        TOP,
      );
    },
    print: (cx, cz) => ({
      traces: [
        ...fromPins([
          [2, cx - 2.4, cz - 0.2],
          [3, cx - 1.4, cz - 0.2],
          [4, cx + 1.4, cz - 3.2],
        ]),
        [
          [6 * P, 0],
          [6 * P, 2.8],
          [cx + 3, cz + 1.4],
        ],
        [
          [7 * P, 0],
          [7 * P, 2.8],
          [cx + 8.2, cz + 1.4],
        ],
      ],
      vias: [
        [cx - 2.4, cz + 4.4],
        [cx + 2.4, cz + 4.4],
      ],
      label: { text: 'INA226', x: cx - 3, z: cz + 5.6 },
      words: [
        ['A0', cx - 9.6, cz - 2.4, 0.6],
        ['A1', cx - 9.6, cz - 1, 0.6],
      ],
      outlines: [[cx + 5.6, cz + 1.4, 6.4, 3.8]],
    }),
  },
};

/** One of the flat breakout boards, by `params.style`. */
function flatModule(cache: GeometryCache, def: ComponentDefinition, key: string): Object3D {
  const style = STYLES[key] ?? STYLES['tsl2561'];
  if (!style) throw new Error(`No precision sensor style ${key}`);
  const n = def.pins.length;
  const cx = ((n - 1) * P) / 2;
  const cz = style.d / 2 - 1.3;
  const g = new Group();
  for (const leg of legs(cache, key, def.pins, TOP + 0.9)) g.add(leg);
  const header = new Kit();
  headerSpacers(
    header,
    def.pins.map((p) => [p.offset.x * P, 0] as const),
    HEADER,
  );
  header.into(g, cache, `precision:${key}:header`, 'header');

  const board = new Kit();
  modulePcb(
    board,
    { w: style.w, d: style.d, h: PCB, r: 0.9, colour: style.colour },
    { x: cx, y: HEADER, z: cz },
  );
  for (const pin of def.pins) solderJoint(board, pin.offset.x * P, 0, TOP);
  for (const [hx, hz] of style.holes) mountingHole(board, cx + hx, cz + hz, TOP, 1.5);
  const parts = new Group();
  style.parts(board, parts, key, cx, cz + 1.5);
  board.into(g, cache, `precision:${key}:board`, 'pcb');
  if (style.extra) {
    const extra = new Kit();
    style.extra(extra, parts, key, cx, cz + 1.5);
    extra.into(g, cache, `precision:${key}:extra`, 'body');
  }
  g.add(parts);

  const print = boardPrint(
    key,
    def,
    { w: style.w, d: style.d },
    { x: cx, z: cz },
    style.print(cx, cz + 1.5),
  );
  if (print) g.add(print);
  return g;
}

// ---------------------------------------------------------------------------
// TF-Luna
// ---------------------------------------------------------------------------

/** The TF-Luna's housing (mm): 35 wide, 21.25 tall, 13.5 deep, with its two lenses. */
export const TF_LUNA_CASE = { w: 35, h: 21.25, d: 13.5, lens: 4.6 } as const;

/**
 * The TF-Luna standing on its six-way cable: the wires (red 5 V, white
 * RXD, green TXD, black GND, blue CONFIG, yellow MUX) rise from the Pins into
 * the housing's socket underneath; the black housing's front (+z) has the
 * VCSEL's and the receiver's round lenses.
 */
function tfLunaModel(cache: GeometryCache, def: ComponentDefinition): Object3D {
  const c = TF_LUNA_CASE;
  const g = new Group();
  const n = def.pins.length;
  const cx = ((n - 1) * P) / 2;
  const base = 8;
  for (const leg of legs(cache, 'tfluna', def.pins, 2.4)) g.add(leg);
  const kit = new Kit();
  const colours: readonly Material[] = [
    plastic(0xc2261f, 0.5),
    plastic(0xecebe6, 0.5),
    plastic(0x22a04a, 0.5),
    plastic(0x18181a, 0.5),
    plastic(0x2563eb, 0.5),
    plastic(0xe7c21e, 0.5),
  ];
  // The header strip the cable ends in, and each wire up from it.
  kit.add(moulded(0x141416, 0.5), roundedBox(n * P, 2.4, P, 0.3, 0.12), { x: cx, y: 0, z: 0 });
  def.pins.forEach((pin, i) => {
    const wire = cylinderY(0.55, base - 2.4, 16);
    wire.translate(pin.offset.x * P, 2.4, 0);
    kit.add(colours[i % colours.length]!, wire);
  });
  // The socket under the housing.
  kit.add(plastic(0xece9e1, 0.5), roundedBox(n * 1.25 + 2, 2.6, 3.6, 0.3, 0.15), {
    x: cx,
    y: base - 1.6,
    z: 0,
  });
  // The housing: a black box with a flange round its front.
  const body = plastic(0x17181b, 0.42);
  kit.add(body, roundedBox(c.w, c.h, c.d - 1.2, 1.2, 0.5), {
    x: cx,
    y: base + 1,
    z: (c.d - 1.2) / 2 - 2,
  });
  const bezel = roundedBox(c.w, c.h, 1.2, 1.4, 0.4);
  bezel.translate(0, -c.h / 2, 0);
  bezel.rotateX(Math.PI / 2);
  bezel.translate(cx, base + 1 + c.h / 2, c.d - 3.2);
  kit.add(body, bezel);
  // The two lenses: the emitter's (left) and the larger receiver's (right).
  for (const [dx, r, mat] of [
    [-7.6, c.lens / 2, translucent(0x3b2f45, 0.8)],
    [7.6, c.lens / 2 + 1.2, epoxy(0x16181f)],
  ] as const) {
    const ring = cylinderY(r + 1, 0.8, 48);
    ring.rotateX(Math.PI / 2);
    ring.translate(cx + dx, base + 1 + c.h / 2, c.d - 2);
    kit.add(metal(0x2a2b2e, 0.4), ring);
    const glass = cylinderY(r, 0.6, 48);
    glass.rotateX(Math.PI / 2);
    glass.translate(cx + dx, base + 1 + c.h / 2, c.d - 1.6);
    kit.add(mat, glass);
  }
  // Two mounting holes through the flange.
  for (const side of [-1, 1]) {
    const hole = cylinderY(1, 0.05, 24);
    hole.rotateX(Math.PI / 2);
    hole.translate(cx + side * 14.5, base + 1 + c.h - 3, c.d - 1.95);
    kit.add(cavity(), hole);
  }
  kit.into(g, cache, 'precision:tfluna:body', 'body');
  const mark = marking(
    'precision:tfluna',
    ['LIDAR 0.2-8m'],
    { w: 12, h: 1.6 },
    { x: cx, y: base + 1 + c.h + 0.02, z: (c.d - 1.2) / 2 - 2 },
    { colour: '#b9bcc2' },
  );
  if (mark) g.add(mark);
  return g;
}

/** A #282 sensor module, by `params.style`. */
export const precisionSensorModuleBuilder: Builder = (cache, _settings, def) => {
  const key = String(def.geometry.params?.style ?? def.id);
  if (key === 'tfLuna') return tfLunaModel(cache, def);
  return flatModule(cache, def, key);
};

export const PRECISION_SENSOR_BUILDERS: Readonly<Record<string, Builder>> = {
  precisionSensorModule: precisionSensorModuleBuilder,
};

/** For tests: the board sizes (mm) each flat style is drawn at. */
export const PRECISION_BOARD_SIZES: Readonly<Record<string, { w: number; d: number }>> =
  Object.fromEntries(Object.entries(STYLES).map(([k, s]) => [k, { w: s.w, d: s.d }]));
