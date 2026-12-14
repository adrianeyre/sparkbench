import { Group, type Object3D } from 'three/webgpu';
import {
  PITCH_MM as P,
  type ComponentDefinition,
  type PinDefinition,
  type Settings,
} from '../../model';
import {
  brushed,
  cavity,
  goldPlate,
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
import {
  Kit,
  chips,
  gullPackage,
  jumperCap,
  maleHeader,
  qfn,
  roundedBox,
  smdCrystal,
  sot223,
  tactile,
} from './parts';

/**
 * 3D models for the audio modules (#287): the red ISD1820 voice recorder
 * board, the small MAX98357 I2S amplifier breakout and the VS1053 MP3
 * decoder board with its microSD slot and headphone socket.
 *
 * Generic look-alikes of the real modules at their real sizes (ADR-0080,
 * ADR-0101), built from the parts kit: solder mask over glass fibre with
 * copper traces and vias showing through, the real chips with their part
 * numbers, the electret microphone, buttons, LED, jumpers, speaker
 * connector and screw terminal, crystal, regulator and passives, plated
 * holes, soldered header joints and silkscreen Pin names. No logos or
 * makers' names. The boards lie flat on a straight header along their near
 * edge, as the other sensor modules do; each Pin's leg goes down into its
 * Hole, named `leg-<pin>`.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;
/** Laser-etched part numbers on a moulded package. */
const CHIP_INK = '#a9abaf';
/** Copper under the mask: a lighter shade of the board's colour. */
const COPPER = 'rgba(255,255,255,0.13)';

/** A straight gold leg for each Pin, from inside its Hole up to `top`. */
function legs(cache: GeometryCache, key: string, pins: readonly PinDefinition[], top: number) {
  return pins.map((pin) =>
    mesh(
      cache.part(`audio:${key}:leg:${pin.offset.x}:${pin.offset.z}:${top}`, () => {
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
  colour = CHIP_INK,
): void {
  const mark = marking(`audio:${key}`, lines, size, at, { colour });
  if (mark) g.add(mark);
}

/** A clear-lens 0603 SMD LED lying along x, `hex` its colour when lit. */
function smdLed(kit: Kit, hex: number, at: { x: number; y: number; z: number }) {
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

/** An SMD aluminium electrolytic: a black plastic base, a sleeved can with its stripe and scored top. */
function smdElectrolytic(kit: Kit, x: number, z: number, r: number, h: number): void {
  kit.add(moulded(0x1a1a1c, 0.6), roundedBox(2 * r + 0.3, 0.5, 2 * r + 0.3, 0.3, 0.05), {
    x,
    y: TOP,
    z,
  });
  const can = cylinderY(r, h - 0.5, 40);
  can.translate(x, TOP + 0.5, z);
  kit.add(brushed(0xbfc3c8, 0.35), can);
  // The polarity stripe: a dark band on one side of the can.
  const stripe = cylinderY(r + 0.01, h - 0.7, 40);
  stripe.scale(0.35, 1, 1);
  stripe.translate(x - r * 0.68, TOP + 0.6, z);
  kit.add(plastic(0x1d2a52, 0.4), stripe);
  const score = box(r * 1.2, 0.03, 0.18);
  score.translate(x, TOP + h, z);
  kit.add(cavity(), score);
}

/**
 * The board's print: copper traces and vias under the mask, then the
 * silkscreen (Pin names over the header, outlines, words), in model mm.
 */
interface Print {
  readonly traces?: readonly (readonly (readonly [number, number])[])[];
  readonly vias?: readonly (readonly [number, number])[];
  /** Outlines round parts (x, z, w, d). */
  readonly outlines?: readonly (readonly [number, number, number, number])[];
  /** Circles round parts (x, z, r). */
  readonly rings?: readonly (readonly [number, number, number])[];
  /** Silkscreen words (text, x, z, size). */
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
  return pcbPrint(`audio:${key}`, size, { x: c.x, y: TOP + 0.012, z: c.z }, (ctx, mm) => {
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
    // Pin names above the header, in a box round it.
    def.pins.forEach((pin) => {
      const x = pin.offset.x * P;
      silkText(ctx, mm, pin.name, x - x0, 2.3 - z0, pin.name.length > 3 ? 0.72 : 0.95);
    });
    ctx.strokeStyle = SILK;
    ctx.lineWidth = mm(0.15);
    const n = def.pins.length;
    ctx.strokeRect(mm(-1.4 - x0), mm(-1.4 - z0), mm((n - 1) * P + 2.8), mm(2.8));
    for (const [x, z, w, d] of print.outlines ?? [])
      ctx.strokeRect(mm(x - w / 2 - x0), mm(z - d / 2 - z0), mm(w), mm(d));
    for (const [x, z, r] of print.rings ?? []) {
      ctx.beginPath();
      ctx.arc(...at(x, z), mm(r), 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const [text, x, z, s] of print.words ?? []) silkText(ctx, mm, text, x - x0, z - z0, s);
  });
}

interface Style {
  /** Board size (mm): `w` along the header, `d` away from it (towards +z). */
  readonly w: number;
  readonly d: number;
  readonly colour: number;
  /** Mounting holes (x, z offsets from the board's centre) and their radius. */
  readonly holes: readonly (readonly [number, number])[];
  readonly hole: number;
  /** Adds the board's parts on its top (y = TOP), round the board centre (cx, cz). */
  readonly parts: (kit: Kit, g: Group, key: string, cx: number, cz: number) => void;
  readonly print: (cx: number, cz: number) => Print;
}

// ---------------------------------------------------------------------------
// ISD1820: the red recorder board
// ---------------------------------------------------------------------------

/** The electret microphone: a 9.7 mm aluminium can with its black felt face. */
function electretMic(kit: Kit, x: number, z: number): void {
  const can = cylinderY(4.85, 6.4, 48);
  can.translate(x, TOP, z);
  kit.add(brushed(0xb9bdc2, 0.32), can);
  const felt = cylinderY(4.3, 0.25, 48);
  felt.translate(x, TOP + 6.4, z);
  kit.add(moulded(0x111113, 0.95), felt);
  const lip = cylinderY(4.85, 0.2, 48, 4.4);
  lip.translate(x, TOP + 6.4, z);
  kit.add(brushed(0xb9bdc2, 0.32), lip);
}

/** A 2-way JST-PH-style socket (2 mm pitch): white body with its two contacts showing. */
function speakerSocket(kit: Kit, x: number, z: number): void {
  kit.add(plastic(0xf0eee6, 0.5), roundedBox(6, 4.5, 4.5, 0.25, 0.15), { x, y: TOP, z });
  for (const dx of [-1, 1]) {
    const mouth = box(1.1, 0.05, 1.5);
    mouth.translate(x + dx, TOP + 4.5, z);
    kit.add(cavity(), mouth);
    const pin = box(0.5, 0.06, 0.5);
    pin.translate(x + dx, TOP + 4.52, z);
    kit.add(tin(), pin);
  }
}

const ISD1820: Style = {
  w: 38,
  d: 42.5,
  colour: 0xa3161b,
  holes: [
    [-16, 17.5],
    [16, 17.5],
    [-16, -15.5],
    [16, -15.5],
  ],
  hole: 1.5,
  parts(kit, g, key, cx, cz) {
    // The ISD1820 in its 28-pin SOP, along x in the middle.
    gullPackage(
      kit,
      { w: 17.9, d: 7.5, h: 2.35, alongX: 14, pitch: 1.27, lead: 1.05 },
      { x: cx, y: TOP, z: cz + 2 },
    );
    ink(
      g,
      `${key}:chip`,
      ['ISD1820PY', '2215'],
      { w: 12, h: 3.2 },
      { x: cx, y: TOP + 2.47, z: cz + 2 },
    );
    electretMic(kit, cx + 12, cz + 13.5);
    // REC, PLAYE and PLAYL buttons along the far edge.
    for (const [dx, cap] of [
      [-12, 0xd9342b],
      [-3, 0x2a2a2c],
      [6, 0x2a2a2c],
    ] as const)
      tactile(
        kit,
        { w: 6, d: 6, h: 5, cap: moulded(cap, 0.45), plunger: 1.75 },
        { x: cx + dx, y: TOP, z: cz + 14 },
      );
    smdLed(kit, 0xff2a1a, { x: cx - 12, y: TOP, z: cz + 8.5 });
    speakerSocket(kit, cx + 14, cz - 7);
    // P-E (repeat) and FT jumper headers, one with its jumper on.
    maleHeader(kit, { n: 3, spacer: 2.5, above: 8.2 }, { x: cx - 11, y: TOP, z: cz - 8 });
    jumperCap(kit, { h: 6, colour: 0x1c1c1e }, { x: cx - 12.27, y: TOP + 2.5, z: cz - 8 });
    smdElectrolytic(kit, cx + 5, cz - 7.5, 2.5, 5.4);
    smdElectrolytic(kit, cx - 2, cz - 8, 2, 4.5);
    chips(
      kit,
      [
        [cx - 7, cz + 7.5, '0805', 'r'],
        [cx - 3, cz + 7.5, '0805', 'r', false],
        [cx + 1, cz + 7.5, '0805', 'c'],
        [cx + 5, cz + 7.5, '0805', 'c'],
        [cx + 11, cz + 3, '0805', 'r', true],
        [cx + 11, cz - 1, '0805', 'c', true],
        [cx - 11, cz + 3, '0805', 'c', true],
        [cx - 11, cz - 1, '0805', 'r', true],
        [cx + 9, cz - 2.8, '0805', 'r'],
        [cx + 15.5, cz + 4.5, '1206', 'c', true],
      ],
      TOP,
    );
  },
  print: (cx, cz) => ({
    traces: [
      [
        [0, 0],
        [0, 4],
        [cx - 6, cz - 2],
      ],
      [
        [2 * P, 0],
        [2 * P, 5],
        [cx - 3, cz - 1.5],
      ],
      [
        [3 * P, 0],
        [3 * P, 5.5],
        [cx, cz - 1.5],
      ],
      [
        [4 * P, 0],
        [4 * P, 5],
        [cx + 3, cz - 1.5],
      ],
      [
        [cx + 9, cz + 2],
        [cx + 12, cz + 9],
      ],
      [
        [cx - 9, cz + 5],
        [cx - 12, cz + 11],
      ],
    ],
    vias: [
      [cx - 9.5, cz + 9],
      [cx + 9.5, cz + 9],
      [cx + 2, cz + 11],
      [cx - 6, cz - 4.5],
    ],
    outlines: [
      [cx, cz + 2, 20, 10],
      [cx + 14, cz - 7, 7, 5.5],
    ],
    rings: [[cx + 12, cz + 13.5, 5.4]],
    words: [
      ['REC', cx - 12, cz + 18.6, 1.1],
      ['PLAYE', cx - 3, cz + 18.6, 1.1],
      ['PLAYL', cx + 6, cz + 18.6, 1.1],
      ['MIC', cx + 12, cz + 7.2, 1.1],
      ['SP+  SP-', cx + 14, cz - 10.6, 0.9],
      ['P-E  FT', cx - 11, cz - 11.6, 0.9],
      ['ISD1820', cx, cz - 3.8, 1.4],
    ],
  }),
};

// ---------------------------------------------------------------------------
// MAX98357: the I2S amplifier breakout
// ---------------------------------------------------------------------------

/** A 2-way 3.5 mm screw terminal: a moulded block, two screw heads and two wire mouths facing +z. */
function screwTerminal(kit: Kit, x: number, z: number, colour: number): void {
  kit.add(plastic(colour, 0.45), roundedBox(7, 8.5, 6.6, 0.3, 0.2), { x, y: TOP, z });
  for (const dx of [-1.75, 1.75]) {
    const screw = cylinderY(1.25, 0.6, 32);
    screw.translate(x + dx, TOP + 8.5, z - 0.6);
    kit.add(nickel(), screw);
    const slot = box(2, 0.1, 0.35);
    slot.translate(x + dx, TOP + 9.06, z - 0.6);
    kit.add(cavity(), slot);
    const mouth = box(2.2, 2.4, 0.2);
    mouth.translate(x + dx, TOP + 1.6, z + 3.25);
    kit.add(cavity(), mouth);
    const clamp = box(2.0, 0.4, 0.3);
    clamp.translate(x + dx, TOP + 3.8, z + 3.2);
    kit.add(nickel(), clamp);
  }
}

const MAX98357: Style = {
  w: 19.4,
  d: 17.8,
  colour: 0x101826,
  holes: [
    [-7.4, 6.6],
    [7.4, 6.6],
  ],
  hole: 1.25,
  parts(kit, g, key, cx, cz) {
    // The 3 × 3 mm TQFN amplifier, centred.
    qfn(kit, { w: 3, d: 3, h: 0.75, perSide: 4, pitch: 0.5 }, { x: cx - 1.5, y: TOP, z: cz });
    ink(
      g,
      `${key}:chip`,
      ['98357', 'A'],
      { w: 2.6, h: 1.4 },
      { x: cx - 1.5, y: TOP + 0.77, z: cz },
    );
    screwTerminal(kit, cx + 3.6, cz + 3.4, 0x2f6fd6);
    // Two ferrite beads on the speaker outputs, and the supply capacitors.
    for (const dz of [-2, 0.4]) {
      kit.add(moulded(0x2a2a2c, 0.65), roundedBox(1.6, 0.8, 0.8, 0.1, 0.05), {
        x: cx + 1.6,
        y: TOP,
        z: cz + dz,
      });
    }
    chips(
      kit,
      [
        [cx - 5.5, cz - 1.4, '0805', 'c', true],
        [cx - 5.5, cz + 2, '0805', 'c', true],
        [cx - 3.2, cz + 3, '0603', 'r'],
        [cx - 1.2, cz - 3, '0603', 'r'],
        [cx + 0.8, cz - 3, '0603', 'c'],
        [cx - 7.2, cz + 0.4, '1206', 'c', true],
      ],
      TOP,
    );
  },
  print: (cx, cz) => ({
    traces: [
      [
        [0, 0],
        [0, 2.4],
        [cx - 2.4, cz - 1],
      ],
      [
        [P, 0],
        [P, 2.6],
        [cx - 2, cz - 1.2],
      ],
      [
        [2 * P, 0],
        [2 * P, 2.8],
        [cx - 1.5, cz - 1.4],
      ],
      [
        [4 * P, 0],
        [4 * P, 3.2],
        [cx - 0.6, cz - 1.4],
      ],
      [
        [cx, cz],
        [cx + 1.6, cz - 1.9],
        [cx + 1.8, cz + 2],
      ],
    ],
    vias: [
      [cx - 3, cz + 1.6],
      [cx - 0.2, cz + 1.8],
      [cx - 6.8, cz - 3],
    ],
    outlines: [[cx + 3.6, cz + 3.4, 7.4, 7]],
    words: [
      ['+', cx + 1.85, cz + 7.6, 1.2],
      ['-', cx + 5.35, cz + 7.6, 1.2],
      ['I2S 3W', cx - 5, cz + 4.8, 0.9],
      ['CLASS D', cx - 5, cz + 6.1, 0.9],
    ],
  }),
};

// ---------------------------------------------------------------------------
// VS1053: the MP3 decoder board
// ---------------------------------------------------------------------------

/** A push-push microSD socket: a nickel shell, the card's mouth facing +z and a card half in. */
function microSdSocket(kit: Kit, x: number, z: number): void {
  kit.add(nickel(), roundedBox(14, 1.8, 15.2, 0.3, 0.1), { x, y: TOP, z });
  const mouth = box(11.2, 1.1, 0.2);
  mouth.translate(x, TOP + 0.3, z + 7.55);
  kit.add(cavity(), mouth);
  // Its embossed ribs.
  for (const dx of [-4, 0, 4]) {
    const rib = box(0.6, 0.06, 9);
    rib.translate(x + dx, TOP + 1.8, z - 1);
    kit.add(nickel(), rib);
  }
}

/** A 3.5 mm stereo socket at the board's edge, its barrel facing +z. */
function headphoneSocket(kit: Kit, x: number, z: number): void {
  kit.add(moulded(0x18181a, 0.5), roundedBox(6, 5, 12, 0.4, 0.3), { x, y: TOP, z });
  const barrel = cylinderX(3, 2.4, 40);
  barrel.rotateY(Math.PI / 2);
  barrel.translate(x, TOP + 2.6, z + 7.1);
  kit.add(moulded(0x18181a, 0.5), barrel);
  const bore = cylinderX(1.8, 0.4, 40);
  bore.rotateY(Math.PI / 2);
  bore.translate(x, TOP + 2.6, z + 8.2);
  kit.add(cavity(), bore);
}

const VS1053_BOARD: Style = {
  w: 32,
  d: 44,
  colour: 0x14532d,
  holes: [
    [-13, 18.5],
    [13, 18.5],
    [-13, -16],
    [13, -16],
  ],
  hole: 1.5,
  parts(kit, g, key, cx, cz) {
    // The decoder in its 48-pin LQFP, 7 × 7 mm.
    gullPackage(
      kit,
      { w: 7, d: 7, h: 1.4, alongX: 12, alongZ: 12, pitch: 0.5, lead: 0.75 },
      { x: cx - 5, y: TOP, z: cz - 3 },
    );
    ink(
      g,
      `${key}:chip`,
      ['VS1053B', 'LQFP-48'],
      { w: 5.6, h: 2.4 },
      { x: cx - 5, y: TOP + 1.52, z: cz - 3 },
    );
    smdCrystal(kit, { len: 5, w: 3.2, h: 1.1 }, { x: cx - 5, y: TOP, z: cz + 3.6 });
    ink(
      g,
      `${key}:xtal`,
      ['12.288'],
      { w: 3.6, h: 1 },
      { x: cx - 5, y: TOP + 1.12, z: cz + 3.6 },
      '#5c5f64',
    );
    // The 3.3 V regulator and its capacitor, near the supply Pins.
    sot223(kit, { x: cx - 11, y: TOP, z: cz - 14 });
    ink(
      g,
      `${key}:ldo`,
      ['1117', '3.3'],
      { w: 4.6, h: 1.8 },
      { x: cx - 11, y: TOP + 1.72, z: cz - 13.6 },
    );
    smdElectrolytic(kit, cx - 4, cz - 14, 2, 4.5);
    microSdSocket(kit, cx + 7.5, cz + 0.5);
    headphoneSocket(kit, cx - 7, cz + 14.5);
    smdLed(kit, 0x22c55e, { x: cx + 12.5, y: TOP, z: cz - 13 });
    chips(
      kit,
      [
        [cx - 11, cz - 6, '0603', 'c', true],
        [cx - 11, cz - 3, '0603', 'c', true],
        [cx - 11, cz, '0603', 'c', true],
        [cx + 1, cz - 6, '0603', 'r', true],
        [cx + 1, cz - 3, '0603', 'c', true],
        [cx + 1, cz, '0603', 'r', true],
        [cx - 1, cz + 6.5, '0805', 'c'],
        [cx + 3, cz + 10, '0805', 'r'],
        [cx + 3, cz + 13, '0805', 'r'],
        [cx + 8, cz - 10.5, '0603', 'r'],
        [cx + 11, cz - 10.5, '0603', 'r'],
        [cx + 5, cz - 13, '0603', 'r'],
        [cx + 1, cz + 16, '1206', 'c', true],
      ],
      TOP,
    );
  },
  print: (cx, cz) => ({
    traces: [
      [
        [2 * P, 0],
        [2 * P, 4],
        [cx - 8, cz - 7],
      ],
      [
        [3 * P, 0],
        [3 * P, 4.5],
        [cx - 6, cz - 7],
      ],
      [
        [4 * P, 0],
        [4 * P, 5],
        [cx - 4.5, cz - 7],
      ],
      [
        [5 * P, 0],
        [5 * P, 5.5],
        [cx - 3, cz - 7],
      ],
      [
        [7 * P, 0],
        [7 * P, 6],
        [cx + 3, cz - 6],
        [cx + 3, cz - 5],
      ],
      [
        [cx - 1, cz - 3],
        [cx + 1, cz - 1],
      ],
      [
        [cx - 5, cz + 1],
        [cx - 7, cz + 8.5],
      ],
    ],
    vias: [
      [cx - 9.5, cz - 7.5],
      [cx - 0.5, cz - 7.5],
      [cx - 9.5, cz + 1.5],
      [cx - 0.5, cz + 1.5],
      [cx + 3.5, cz + 6.5],
    ],
    outlines: [
      [cx - 5, cz - 3, 10, 10],
      [cx + 7.5, cz + 0.5, 15, 16],
    ],
    words: [
      ['VS1053 MP3', cx - 4, cz + 8.2, 1.3],
      ['microSD', cx + 7.5, cz - 8.6, 1],
      ['LINE OUT', cx - 7, cz + 6.6, 0.85],
      ['3V3-5V', cx - 11, cz - 9.4, 0.85],
    ],
  }),
};

const STYLES: Readonly<Record<string, Style>> = {
  isd1820: ISD1820,
  max98357: MAX98357,
  vs1053: VS1053_BOARD,
};

/** An audio module, by `params.style`: a flat board on its header. */
export const audioModuleBuilder: Builder = (cache, _settings, def) => {
  const key = String(def.geometry.params?.style ?? def.id);
  const style = STYLES[key] ?? ISD1820;
  const n = def.pins.length;
  const cx = ((n - 1) * P) / 2;
  // The header sits 1.3 mm in from the near edge, as on the real boards.
  const cz = style.d / 2 - 1.3;
  const g = new Group();
  for (const leg of legs(cache, key, def.pins, TOP + 0.9)) g.add(leg);
  const header = new Kit();
  headerSpacers(
    header,
    def.pins.map((p) => [p.offset.x * P, 0] as const),
    HEADER,
  );
  header.into(g, cache, `audio:${key}:header`, 'header');

  const board = new Kit();
  modulePcb(
    board,
    { w: style.w, d: style.d, h: PCB, r: 1, colour: style.colour },
    { x: cx, y: HEADER, z: cz },
  );
  for (const pin of def.pins) solderJoint(board, pin.offset.x * P, 0, TOP);
  for (const [hx, hz] of style.holes) mountingHole(board, cx + hx, cz + hz, TOP, style.hole);
  const parts = new Group();
  style.parts(board, parts, key, cx, cz + 1.5);
  board.into(g, cache, `audio:${key}:board`, 'pcb');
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
};

export const AUDIO_MODULE_BUILDERS: Readonly<Record<string, Builder>> = {
  audioModule: audioModuleBuilder,
};

/** For tests: the board sizes (mm) each style is drawn at. */
export const AUDIO_BOARD_SIZES: Readonly<Record<string, { w: number; d: number }>> =
  Object.fromEntries(Object.entries(STYLES).map(([k, s]) => [k, { w: s.w, d: s.d }]));
