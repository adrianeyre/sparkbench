import {
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Path,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
import {
  PITCH_MM as P,
  type ComponentDefinition,
  type PinDefinition,
  type Settings,
} from '../../model';
import {
  brushed,
  cavity,
  ceramic,
  fibreglass,
  goldPlate,
  metal,
  moulded,
  nickel,
  plastic,
  solderMask,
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
import { LEAD_DEPTH, box, cylinderY, mesh } from './helpers';
import { marking } from './marking';
import { Kit, chip, chips, gullPackage, qfn, roundedBox, sot23 } from './parts';

/**
 * A round metal sheath along +z from `z0`, `len` long, radius `r`, its far
 * end rounded and (optionally) a crimp groove near its open end: the steel
 * tube of a temperature probe.
 */
function sheath(r: number, len: number, crimp: boolean): BufferGeometry {
  const pts: Vector2[] = [new Vector2(0, 0), new Vector2(r * 0.92, 0), new Vector2(r, 0.3)];
  if (crimp) {
    pts.push(new Vector2(r, 4), new Vector2(r * 0.88, 4.6), new Vector2(r * 0.88, 5.6));
    pts.push(new Vector2(r, 6.2));
  }
  const body = len - r;
  pts.push(new Vector2(r, body));
  // The rounded tip: a quarter circle.
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * (Math.PI / 2);
    pts.push(new Vector2(r * Math.cos(a), body + r * Math.sin(a)));
  }
  const g = new LatheGeometry(pts, 48);
  // Lathe is about y: lay it along +z.
  g.rotateX(Math.PI / 2);
  return g;
}

/**
 * Procedural models for the body, temperature and air sensors (#281,
 * ADR-0080, ADR-0101): the optical pulse sensor on its three-wire cable,
 * the single-lead heart monitor board with its electrode jack, the
 * non-contact thermometer (a TO-39 can), the 8 × 8 thermal camera, the RTD
 * amplifier with its PT100 probe, the laser particle sensor's metal box on
 * its adapter board, the optical dust sensor with its air hole, the gold
 * infrared CO₂ chamber and the small photoacoustic CO₂ sensor.
 *
 * Generic look-alikes at their datasheet sizes, built from the parts kit:
 * solder mask over glass fibre with copper traces and vias under it, the
 * real packages placed on it, soldered header joints, silkscreen Pin names
 * and a pin-1 mark. Pin names and generic codes only: no logos or makers'
 * names (ADR-0065). Each Pin's leg goes straight down into its Hole, named
 * `leg-<pin>`; boards lie flat on a header along their near edge (z = 0)
 * and reach towards +z, while the cabled parts (the pulse sensor, the dust
 * sensor) lie on the Board beyond their leads, towards −z.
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

type Xyz = readonly [number, number, number];

/** A straight leg for each Pin, from inside its Hole up to `top`. */
function legs(
  g: Group,
  cache: GeometryCache,
  key: string,
  pins: readonly PinDefinition[],
  top: number,
  material: Material = goldPlate(),
  radius = 0.32,
): void {
  for (const pin of pins)
    g.add(
      mesh(
        cache.part(`body:${key}:leg:${pin.offset.x}:${top}`, () => {
          const geo = cylinderY(radius, top - D, 16);
          geo.translate(pin.offset.x * P, D, pin.offset.z * P);
          return geo;
        }),
        material,
        `leg-${pin.id}`,
      ),
    );
}

/** A flexible insulated wire (or a cable) through `points`, smoothly curved. */
function wire(points: readonly Xyz[], r: number, segments = 48, radial = 12): BufferGeometry {
  const curve = new CatmullRomCurve3(
    points.map(([x, y, z]) => new Vector3(x, y, z)),
    false,
    'centripetal',
  );
  return new TubeGeometry(curve, segments, r, radial, false);
}

/** A cylinder along z, centred on the origin. */
function cylinderZ(r: number, len: number, segments = 48): BufferGeometry {
  const g = new CylinderGeometry(r, r, len, segments);
  g.rotateX(Math.PI / 2);
  return g;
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
  const mark = marking(`body:${key}`, lines, size, at, { colour });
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

// ---------------------------------------------------------------------------
// The board's print
// ---------------------------------------------------------------------------

/** Copper traces and vias under the mask, then the silkscreen, in model mm. */
interface Print {
  readonly traces?: readonly (readonly (readonly [number, number])[])[];
  readonly vias?: readonly (readonly [number, number])[];
  /** Outlines round parts (x, z, w, d). */
  readonly outlines?: readonly (readonly [number, number, number, number])[];
  /** Silkscreen circles (x, z, r). */
  readonly circles?: readonly (readonly [number, number, number])[];
  /** Extra silkscreen words (text, x, z, size). */
  readonly words?: readonly (readonly [string, number, number, number])[];
}

type At = (x: number, z: number) => [number, number];

function drawPrint(ctx: CanvasRenderingContext2D, mm: (v: number) => number, at: At, p: Print) {
  ctx.strokeStyle = COPPER;
  ctx.lineWidth = mm(0.3);
  for (const path of p.traces ?? []) {
    ctx.beginPath();
    path.forEach(([x, z], i) => (i === 0 ? ctx.moveTo(...at(x, z)) : ctx.lineTo(...at(x, z))));
    ctx.stroke();
  }
  for (const [x, z] of p.vias ?? []) {
    ctx.fillStyle = '#c9cdd1';
    ctx.beginPath();
    ctx.arc(...at(x, z), mm(0.32), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(...at(x, z), mm(0.15), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = SILK;
  ctx.lineWidth = mm(0.15);
  for (const [x, z, w, d] of p.outlines ?? []) {
    const [px, pz] = at(x - w / 2, z - d / 2);
    ctx.strokeRect(px, pz, mm(w), mm(d));
  }
  for (const [x, z, r] of p.circles ?? []) {
    ctx.beginPath();
    ctx.arc(...at(x, z), mm(r), 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const [text, x, z, s] of p.words ?? []) {
    const [px, pz] = at(x, z);
    silkText(ctx, mm, text, px / mm(1), pz / mm(1), s);
  }
}

/** The board's print with the Pin names, the header's box and pin 1's mark. */
function boardPrint(
  key: string,
  def: ComponentDefinition,
  size: { w: number; d: number },
  c: { x: number; z: number },
  print: Print,
): Object3D | null {
  const x0 = c.x - size.w / 2;
  const z0 = c.z - size.d / 2;
  return pcbPrint(`body:${key}`, size, { x: c.x, y: TOP + 0.012, z: c.z }, (ctx, mm) => {
    const at: At = (x, z) => [mm(x - x0), mm(z - z0)];
    drawPrint(ctx, mm, at, print);
    for (const pin of def.pins) {
      const x = pin.offset.x * P;
      silkText(ctx, mm, pin.name, x - x0, 2.3 - z0, pin.name.length > 3 ? 0.7 : 0.9);
    }
    const n = def.pins.length;
    ctx.strokeStyle = SILK;
    ctx.lineWidth = mm(0.15);
    ctx.strokeRect(mm(-1.4 - x0), mm(-1.4 - z0), mm((n - 1) * P + 2.8), mm(2.8));
    // Pin 1's mark: a filled bar beside its pad.
    ctx.fillStyle = SILK;
    ctx.fillRect(mm(-1.9 - x0), mm(-0.5 - z0), mm(0.4), mm(1));
  });
}

// ---------------------------------------------------------------------------
// The flat header boards
// ---------------------------------------------------------------------------

interface BoardStyle {
  /** Board size (mm): `w` along the header, `d` away from it (towards +z). */
  readonly w: number;
  readonly d: number;
  readonly colour: number;
  /** Mounting holes (x, z offsets from the board's centre). */
  readonly holes?: readonly (readonly [number, number])[];
  /** Where the Pins' traces run to (offset from the board's centre): the main chip. */
  readonly hub: readonly [number, number];
  /** Adds the board's parts on its top (y = TOP), round the board centre (cx, cz). */
  readonly parts: (kit: Kit, g: Group, cx: number, cz: number) => void;
  readonly print: (cx: number, cz: number) => Print;
}

/**
 * A board on its straight header: gold pins into the Holes, the moulded
 * spacers, the board (its header 1.3 mm in from the near edge), the solder
 * joints, mounting holes, its parts and its print.
 */
function headerBoard(
  cache: GeometryCache,
  def: ComponentDefinition,
  key: string,
  style: BoardStyle,
): { g: Group; cx: number; cz: number } {
  const n = def.pins.length;
  const cx = ((n - 1) * P) / 2;
  const cz = style.d / 2 - 1.3;
  const g = new Group();
  legs(g, cache, key, def.pins, TOP + 0.9);
  const header = new Kit();
  headerSpacers(
    header,
    def.pins.map((p) => [p.offset.x * P, 0] as const),
    HEADER,
  );
  header.into(g, cache, `body:${key}:header`, 'header');

  const board = new Kit();
  modulePcb(
    board,
    { w: style.w, d: style.d, h: PCB, r: 0.9, colour: style.colour },
    { x: cx, y: HEADER, z: cz },
  );
  for (const pin of def.pins) solderJoint(board, pin.offset.x * P, 0, TOP);
  for (const [hx, hz] of style.holes ?? []) mountingHole(board, cx + hx, cz + hz, TOP, 1.5);
  board.into(g, cache, `body:${key}:board`, 'pcb');
  const parts = new Kit();
  const inks = new Group();
  style.parts(parts, inks, cx, cz);
  parts.into(g, cache, `body:${key}:parts`, 'chip');
  g.add(inks);

  const [hx, hz] = style.hub;
  const own = style.print(cx, cz);
  const fanIn = def.pins.map((pin, i) => {
    const x = pin.offset.x * P;
    return [
      [x, 1.2],
      [x, 3.6],
      [cx + hx + (i - (n - 1) / 2) * 0.7, cz + hz],
    ] as const;
  });
  const print = boardPrint(
    key,
    def,
    { w: style.w, d: style.d },
    { x: cx, z: cz },
    { ...own, traces: [...fanIn, ...(own.traces ?? [])] },
  );
  if (print) g.add(print);
  return { g, cx, cz };
}

// ---- AD8232 single-lead heart monitor --------------------------------------------------

/** The heart monitor's 3.5 mm electrode jack (SMD, opening facing +z at the board's edge). */
function audioJack(kit: Kit, x: number, front: number): void {
  const body = moulded(0x141416, 0.45);
  const len = 12;
  kit.add(body, roundedBox(6, 5, len, 0.4, 0.25), { x, y: TOP, z: front - len / 2 });
  const collar = cylinderZ(3, 1.8, 64);
  collar.translate(x, TOP + 2.5, front + 0.9);
  kit.add(body, collar);
  const mouth = cylinderZ(1.8, 0.05, 48);
  mouth.translate(x, TOP + 2.5, front + 1.82);
  kit.add(cavity(), mouth);
  // The contact's tinned solder tabs along both sides.
  for (const side of [-1, 1])
    for (const dz of [-4.4, -0.6, 3.2]) {
      const tab = box(1, 0.2, 1.4);
      tab.translate(x + side * 3.4, TOP, front - len / 2 + dz);
      kit.add(tin(), tab);
    }
}

const AD8232: BoardStyle = {
  w: 35.5,
  d: 28.5,
  colour: 0xb01e28,
  holes: [
    [-15.1, 11.6],
    [15.1, 11.6],
  ],
  hub: [-1, -1.5],
  parts(kit, g, cx, cz) {
    // The front end: a 4 × 4 mm LFCSP-20 in the middle.
    qfn(kit, { w: 4, d: 4, h: 0.75, perSide: 5, pitch: 0.5 }, { x: cx - 1, y: TOP, z: cz - 1.5 });
    ink(g, 'ad8232', ['8232', 'ACPZ'], { w: 3.2, h: 2 }, { x: cx - 1, y: TOP + 0.77, z: cz - 1.5 });
    chips(
      kit,
      [
        [cx - 5.4, cz - 3.4, '0603', 'r', true],
        [cx - 5.4, cz - 0.4, '0603', 'c', true],
        [cx - 5.4, cz + 2.6, '0603', 'r', true],
        [cx + 3.4, cz - 3.4, '0603', 'r', true],
        [cx + 3.4, cz - 0.4, '0603', 'c', true],
        [cx + 3.4, cz + 2.6, '0603', 'r', true],
        [cx - 2.6, cz + 3.6, '0603', 'c'],
        [cx + 0.6, cz + 3.6, '0603', 'r'],
        [cx - 1, cz - 5.6, '0603', 'c'],
        [cx + 8.4, cz - 6.6, '0805', 'c', true],
        [cx - 9.4, cz - 6.6, '0603', 'r'],
        [cx - 9.4, cz + 5.6, '0603', 'r'],
        [cx - 9.4, cz + 7.6, '0603', 'r'],
        [cx + 1.6, cz + 7.6, '1206', 'c'],
      ],
      TOP,
    );
    // The heartbeat LED and its resistor, by the header.
    smdLed(kit, 0xff3b30, { x: cx + 12.5, y: TOP, z: cz - 7.6 });
    chip(kit, '0603', 'r', { x: cx + 12.5, y: TOP, z: cz - 5.6 });
    audioJack(kit, cx + 7, cz + 14.25);
    // The three electrode pads (RA, LA, RL) along the left edge.
    for (const dz of [-4, 0, 4]) mountingHole(kit, cx - 14.6, cz + dz, TOP, 0.9);
  },
  print: (cx, cz) => ({
    traces: [
      [
        [cx - 1, cz - 1.5],
        [cx + 7, cz + 4],
        [cx + 7, cz + 8],
      ],
      [
        [cx - 14.6, cz - 4],
        [cx - 9, cz - 3],
        [cx - 3, cz - 2],
      ],
      [
        [cx - 14.6, cz],
        [cx - 3, cz - 1],
      ],
      [
        [cx - 14.6, cz + 4],
        [cx - 9, cz + 3],
        [cx - 3, cz],
      ],
      [
        [cx + 12.5, cz - 7.6],
        [cx + 12.5, cz - 3],
        [cx + 1, cz - 1.5],
      ],
    ],
    vias: [
      [cx - 7.2, cz - 5],
      [cx + 5.6, cz + 5],
      [cx + 10.6, cz - 2.6],
      [cx - 3.8, cz + 6],
    ],
    outlines: [
      [cx - 1, cz - 1.5, 5.4, 5.4],
      [cx + 7, cz + 8.25, 7, 12.6],
    ],
    words: [
      ['RA', cx - 12, cz - 4, 1],
      ['LA', cx - 12, cz, 1],
      ['RL', cx - 12, cz + 4, 1],
      ['HEART MONITOR', cx - 6.4, cz + 11.2, 1.2],
      ['LED', cx + 15.2, cz - 7.6, 0.7],
      ['SENSOR', cx + 7, cz + 1, 0.7],
    ],
  }),
};

// ---- MLX90614 non-contact thermometer (GY-906 style) -----------------------------------

/** The TO-39 can (9.2 mm across its flange, 4 mm tall) with its dark infrared window. */
function to39(kit: Kit, x: number, z: number): void {
  const profile = [
    new Vector2(0, 0),
    new Vector2(4.6, 0),
    new Vector2(4.6, 0.45),
    new Vector2(4.15, 0.5),
  ];
  // The cap's wall and its rounded shoulder.
  profile.push(new Vector2(4.15, 3.7));
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    profile.push(new Vector2(3.85 + 0.3 * Math.cos(a), 3.7 + 0.3 * Math.sin(a)));
  }
  profile.push(new Vector2(0, 4));
  const can = new LatheGeometry(profile, 72);
  can.translate(x, TOP, z);
  kit.add(nickel(), can);
  // The window: a raised crimp ring round the dark silicon filter.
  const ring = new LatheGeometry(
    [new Vector2(2.6, 0), new Vector2(2.6, 0.12), new Vector2(2.25, 0.16), new Vector2(2.2, 0)],
    64,
  );
  ring.translate(x, TOP + 4, z);
  kit.add(nickel(), ring);
  const window = cylinderY(2.22, 0.06, 64);
  window.translate(x, TOP + 4, z);
  kit.add(metal(0x2b2f37, 0.1), window);
  // The orientation tab on the flange's rim.
  kit.add(nickel(), box(1, 0.45, 0.8), {
    x: x + 4.8 * Math.cos(Math.PI / 4),
    y: TOP,
    z: z - 4.8 * Math.sin(Math.PI / 4),
    turn: Math.PI / 4,
  });
}

const MLX90614: BoardStyle = {
  w: 11.5,
  d: 17,
  colour: 0x1f4fa8,
  hub: [0, -3.6],
  parts(kit, g, cx, cz) {
    to39(kit, cx, cz + 2.4);
    sot23(kit, { x: cx - 2.2, y: TOP, z: cz - 3.6 });
    ink(g, 'mlx:ldo', ['662K'], { w: 2.2, h: 0.9 }, { x: cx - 2.2, y: TOP + 1.07, z: cz - 3.6 });
    chips(
      kit,
      [
        [cx + 2.6, cz - 3.6, '0603', 'c'],
        [cx - 4.6, cz + 7.6, '0603', 'r'],
        [cx + 4.6, cz + 7.6, '0603', 'r'],
      ],
      TOP,
    );
  },
  print: (cx, cz) => ({
    vias: [
      [cx + 4.6, cz - 2],
      [cx - 4.8, cz - 2],
    ],
    circles: [[cx, cz + 2.4, 5]],
    words: [['IR', cx + 4.6, cz - 4.6, 0.7]],
  }),
};

// ---- AMG8833 thermal camera ------------------------------------------------------------

/** A spherical cap `h` tall over a base of radius `a`, its base at y = 0. */
function dome(a: number, h: number): BufferGeometry {
  const R = (a * a + h * h) / (2 * h);
  const g = new SphereGeometry(R, 64, 16, 0, Math.PI * 2, 0, Math.asin(a / R));
  g.translate(0, h - R, 0);
  return g;
}

const AMG8833: BoardStyle = {
  w: 25.8,
  d: 25.6,
  colour: 0x1a1b1e,
  holes: [
    [-10.4, -10.2],
    [10.4, -10.2],
    [-10.4, 10.3],
    [10.4, 10.3],
  ],
  hub: [0, -4],
  parts(kit, g, cx, cz) {
    const z = cz + 2.6;
    // The 11.6 × 8 mm sensor: a cream ceramic body, the lens holder and the silicon lens.
    kit.add(ceramic(0xe6dfcc), roundedBox(11.6, 1.6, 8, 0.4, 0.15), { x: cx, y: TOP, z });
    const holder = new LatheGeometry(
      [
        new Vector2(3.8, 0),
        new Vector2(3.8, 1.9),
        new Vector2(3.55, 2.1),
        new Vector2(2.9, 2.1),
        new Vector2(2.9, 1.9),
      ],
      72,
    );
    holder.translate(cx, TOP + 1.6, z);
    kit.add(brushed(0xbfc3c8, 0.25), holder);
    const lens = dome(2.9, 1.1);
    lens.translate(cx, TOP + 3.5, z);
    kit.add(metal(0x3b3e44, 0.08), lens);
    // The castellated pads along the ceramic's long edges.
    for (let i = 0; i < 7; i++)
      for (const side of [-1, 1]) {
        const pad = box(0.6, 1.2, 0.12);
        pad.translate(cx - 4.5 + i * 1.5, TOP + 0.2, z + side * 4.02);
        kit.add(goldPlate(), pad);
      }
    regulator(kit, g, 'amg', cx - 7, cz - 4.6, 'LDO');
    sot23(kit, { x: cx + 6.2, y: TOP, z: cz - 5.4 });
    sot23(kit, { x: cx + 6.2, y: TOP, z: cz - 2.6 });
    chips(
      kit,
      [
        [cx - 7, cz - 2, '0805', 'c'],
        [cx - 3.4, cz - 5.2, '0603', 'r'],
        [cx - 3.4, cz - 3.4, '0603', 'r'],
        [cx + 2.6, cz - 5.2, '0603', 'r'],
        [cx + 2.6, cz - 3.4, '0603', 'r'],
        [cx + 8.4, cz + 2.6, '0603', 'c', true],
        [cx - 8.4, cz + 2.6, '0603', 'c', true],
        [cx, cz + 8.6, '0603', 'r'],
      ],
      TOP,
    );
  },
  print: (cx, cz) => ({
    traces: [
      [
        [cx - 7, cz - 4.6],
        [cx - 7, cz + 1],
        [cx - 5.8, cz + 2],
      ],
      [
        [cx + 6.2, cz - 2.6],
        [cx + 6.2, cz + 1],
        [cx + 5.8, cz + 2],
      ],
    ],
    vias: [
      [cx - 9.6, cz - 1],
      [cx + 9.6, cz - 1],
      [cx - 4, cz + 8.6],
      [cx + 4, cz + 8.6],
    ],
    outlines: [[cx, cz + 2.6, 12.4, 8.8]],
    words: [['8x8 IR', cx, cz + 10.4, 1.1]],
  }),
};

// ---- MAX31865 RTD amplifier and its PT100 probe ----------------------------------------

/** The four-way 3.5 mm terminal block's pitch and where its screws sit. */
const WAY = 3.5;
const TERMINAL = { h: 8, d: 7 } as const;

/** A green four-way 3.5 mm screw terminal at (x, z), its wire entries facing +z. */
function smallTerminal(kit: Kit, ways: number, x: number, z: number): void {
  const green = plastic(0x2f8f4e, 0.42);
  const w = ways * WAY - 0.1;
  const at = { x, y: TOP, z };
  kit.add(green, roundedBox(w, TERMINAL.h - 2, TERMINAL.d, 0.35, 0.25), at);
  const tower = roundedBox(w, 2, TERMINAL.d * 0.6, 0.35, 0.25);
  tower.translate(0, TERMINAL.h - 2, -TERMINAL.d * 0.2);
  kit.add(green, tower, at);
  for (let i = 0; i < ways; i++) {
    const dx = (i - (ways - 1) / 2) * WAY;
    const well = cylinderY(1.4, 0.03, 40);
    well.translate(dx, TERMINAL.h, -TERMINAL.d * 0.2);
    const screw = cylinderY(1.15, 0.22, 40);
    screw.translate(dx, TERMINAL.h - 0.18, -TERMINAL.d * 0.2);
    const slot = box(2, 0.08, 0.36);
    slot.translate(dx, TERMINAL.h + 0.02, -TERMINAL.d * 0.2);
    kit.add(cavity(), well, at).add(nickel(), screw, at).add(cavity(), slot, at);
    const entry = box(2.5, 2.5, 0.06);
    entry.translate(dx, 1.6, TERMINAL.d / 2);
    const clamp = box(2, 0.55, 0.08);
    clamp.translate(dx, 1.8, TERMINAL.d / 2 + 0.01);
    kit.add(cavity(), entry, at).add(nickel(), clamp, at);
  }
}

const MAX31865_TERMINAL_Z = 7.9;

const MAX31865: BoardStyle = {
  w: 28,
  d: 25.4,
  colour: 0x4f2a8a,
  hub: [-3, -2],
  parts(kit, g, cx, cz) {
    qfn(kit, { w: 5, d: 5, h: 0.75, perSide: 5, pitch: 0.65 }, { x: cx - 3, y: TOP, z: cz - 2 });
    ink(g, 'max31865', ['31865', 'ATP'], { w: 4, h: 2.2 }, { x: cx - 3, y: TOP + 0.77, z: cz - 2 });
    // The 430 Ω reference: a 1206 marked "431".
    chip(kit, '1206', 'r', { x: cx + 4.2, y: TOP, z: cz - 2 });
    ink(
      g,
      'rref',
      ['431'],
      { w: 1.8, h: 1.2 },
      { x: cx + 4.2, y: TOP + 0.56, z: cz - 2 },
      '#eeeeea',
    );
    regulator(kit, g, 'max31865', cx - 10.2, cz - 6.2, '3V3');
    sot23(kit, { x: cx + 10, y: TOP, z: cz - 6.4 });
    sot23(kit, { x: cx + 10, y: TOP, z: cz - 3 });
    chips(
      kit,
      [
        [cx - 10.2, cz - 3, '0805', 'c'],
        [cx - 7.4, cz + 1.8, '0603', 'c'],
        [cx - 3, cz + 1.8, '0603', 'c'],
        [cx + 1, cz + 1.8, '0603', 'r'],
        [cx + 4.2, cz + 0.6, '0603', 'c'],
        [cx + 6.6, cz - 6.2, '0603', 'r', true],
        [cx + 6.6, cz - 3, '0603', 'r', true],
        [cx - 6.6, cz - 6.2, '0603', 'c', true],
      ],
      TOP,
    );
    // The wiring jumpers (2/3-wire, 2/4-wire): pairs of tinned pads.
    for (const [dx, dz] of [
      [-11, 2],
      [8.6, 1.8],
      [11.2, 1.8],
    ] as const)
      for (const s of [-1, 1]) {
        const pad = box(0.9, 0.04, 1.3);
        pad.translate(cx + dx + s * 0.6, TOP, cz + dz);
        kit.add(tin(), pad);
      }
    smallTerminal(kit, 4, cx, cz + MAX31865_TERMINAL_Z);
  },
  print: (cx, cz) => ({
    traces: [
      [
        [cx - 3, cz - 2],
        [cx - 5.25, cz + 4],
      ],
      [
        [cx - 3, cz - 2],
        [cx - 1.75, cz + 4],
      ],
      [
        [cx + 4.2, cz - 2],
        [cx + 1.75, cz + 4],
      ],
      [
        [cx + 4.2, cz - 2],
        [cx + 5.25, cz + 4],
      ],
    ],
    vias: [
      [cx - 8.6, cz - 1],
      [cx + 7.8, cz - 0.4],
      [cx - 0.4, cz - 6],
      [cx + 12.4, cz - 8.6],
    ],
    outlines: [[cx - 3, cz - 2, 6.4, 6.4]],
    words: [
      ['F+', cx - 1.5 * WAY, cz + 3.4, 0.75],
      ['RTD+', cx - 0.5 * WAY, cz + 3.4, 0.7],
      ['RTD−', cx + 0.5 * WAY, cz + 3.4, 0.7],
      ['F−', cx + 1.5 * WAY, cz + 3.4, 0.75],
      ['2/3W', cx - 11, cz + 3.6, 0.7],
      ['24', cx + 8.6, cz + 3.4, 0.7],
      ['43', cx + 11.2, cz + 3.4, 0.7],
      ['RTD', cx - 10.2, cz - 0.8, 0.9],
    ],
  }),
};

/** The PT100 probe's stainless sheath: 5 mm across, 50 mm long. */
export const PT100_PROBE = { r: 2.5, len: 50 } as const;

/**
 * The PT100 probe: three wires (white into RTD+, red into RTD− and F−) from
 * the terminal into a white PTFE cable, down to the Board and on to the
 * stainless sheath lying beyond the board.
 */
function pt100(cx: number, cz: number): Kit {
  const kit = new Kit();
  const y = TOP + 2.8;
  const entry = cz + MAX31865_TERMINAL_Z + TERMINAL.d / 2;
  const join: Xyz = [cx + WAY, y - 1, entry + 8];
  for (const [i, colour] of [
    [1, 0xf0efe9],
    [2, 0xc0262b],
    [3, 0xc0262b],
  ] as const) {
    const x = cx + (i - 1.5) * WAY;
    kit.add(
      plastic(colour, 0.5),
      wire(
        [
          [x, y, entry - 0.5],
          [x, y, entry + 2.5],
          [join[0] + (i - 2) * 0.8, join[1], join[2]],
        ],
        0.5,
        32,
      ),
    );
    kit.add(
      tin(),
      wire(
        [
          [x, y, entry - 1.5],
          [x, y, entry - 0.4],
        ],
        0.3,
        4,
      ),
    );
  }
  const r = PT100_PROBE.r;
  kit.add(
    plastic(0xe9e6dc, 0.4),
    wire(
      [
        [join[0], join[1], join[2] - 0.5],
        [join[0], join[1] - 1, join[2] + 6],
        [join[0] + 1.5, r + 0.6, join[2] + 18],
        [join[0] + 2, r, join[2] + 26],
      ],
      1.4,
      48,
      16,
    ),
  );
  const probe = sheath(r, PT100_PROBE.len, true);
  probe.translate(join[0] + 2, r, join[2] + 25.5);
  kit.add(brushed(0xc6c9cd, 0.24), probe);
  return kit;
}

// ---- SCD40 CO₂ sensor ------------------------------------------------------------------

const SCD40: BoardStyle = {
  w: 20,
  d: 23,
  colour: 0x1a1b1e,
  holes: [
    [-7.4, 8.9],
    [7.4, 8.9],
  ],
  hub: [0, -2],
  parts(kit, g, cx, cz) {
    const z = cz + 2.4;
    // The 10.1 × 10.1 × 6.5 mm sensor: its own small board and the stainless cap.
    kit.add(solderMask(0x2a5e3a), roundedBox(10.1, 0.8, 10.1, 0.3, 0.05), { x: cx, y: TOP, z });
    for (let i = 0; i < 5; i++)
      for (const side of [-1, 1]) {
        const pad = box(0.7, 0.82, 0.1);
        pad.translate(cx - 3.2 + i * 1.6, TOP, z + side * 5.06);
        kit.add(goldPlate(), pad);
      }
    kit.add(brushed(0xc3c7cc, 0.26), roundedBox(9.4, 5.7, 9.4, 0.6, 0.3), {
      x: cx,
      y: TOP + 0.8,
      z,
    });
    // The membrane-covered opening in the cap.
    const port = cylinderY(1.5, 0.03, 48);
    port.translate(cx + 1.8, TOP + 6.5, z - 1.8);
    kit.add(cavity(), port);
    const membrane = cylinderY(1.15, 0.05, 48);
    membrane.translate(cx + 1.8, TOP + 6.5, z - 1.8);
    kit.add(plastic(0xefede6, 0.85), membrane);
    regulator(kit, g, 'scd40', cx - 5.4, cz - 6.4, 'LDO');
    sot23(kit, { x: cx + 5.4, y: TOP, z: cz - 6.6 });
    chips(
      kit,
      [
        [cx - 1.6, cz - 6.6, '0603', 'r'],
        [cx + 1.6, cz - 6.6, '0603', 'r'],
        [cx - 8.2, cz - 2.6, '0603', 'c', true],
        [cx + 8.2, cz - 2.6, '0603', 'c', true],
        [cx - 2, cz + 9.4, '0805', 'c'],
        [cx + 2, cz + 9.4, '0603', 'c'],
      ],
      TOP,
    );
  },
  print: (cx, cz) => ({
    vias: [
      [cx - 7.6, cz + 1],
      [cx + 7.6, cz + 1],
      [cx, cz - 4.6],
    ],
    outlines: [[cx, cz + 2.4, 10.8, 10.8]],
    words: [['CO2', cx, cz - 4.4 + 0.2, 0.9]],
  }),
};

// ---- MH-Z19 infrared CO₂ sensor --------------------------------------------------------

const MHZ19: BoardStyle = {
  w: 33,
  d: 21,
  colour: 0x1d6b3a,
  hub: [0, -2],
  parts(kit, g, cx, cz) {
    const z = cz + 2.4;
    // The gas chamber: a gold-plated shell with rounded ends and two pressed ribs.
    kit.add(goldPlate(), roundedBox(26, 7.2, 14.2, 3, 0.8), { x: cx, y: TOP, z });
    for (const dx of [3, 6.6]) {
      const rib = roundedBox(1, 0.25, 12, 0.4, 0.1);
      rib.translate(cx + dx, TOP + 7.2, z);
      kit.add(goldPlate(), rib);
    }
    // The lamp and detector ends: rounded caps at each end of the chamber.
    for (const side of [-1, 1]) {
      const cap = new CylinderGeometry(2.6, 2.6, 1.2, 48);
      cap.rotateZ(Math.PI / 2);
      cap.translate(cx + side * 13.4, TOP + 3.6, z);
      kit.add(goldPlate(), cap);
    }
    // The white filter membrane over the gas inlet.
    kit.add(plastic(0xf3f2ec, 0.9), roundedBox(10, 0.18, 6.4, 0.6, 0.05), {
      x: cx - 5.6,
      y: TOP + 7.2,
      z,
    });
    ink(
      g,
      'mhz19',
      ['CO2 0-5000ppm'],
      { w: 9, h: 1.4 },
      { x: cx + 4.8, y: TOP + 7.48, z: z + 4.4 },
      '#4a3a16',
    );
    chips(
      kit,
      [
        [cx - 14.6, cz - 1.6, '0603', 'c', true],
        [cx - 14.6, cz + 4.8, '0603', 'r', true],
        [cx + 14.6, cz - 1.6, '0603', 'r', true],
        [cx + 14.6, cz + 4.8, '0603', 'c', true],
      ],
      TOP,
    );
  },
  print: (cx, cz) => ({
    vias: [
      [cx - 14.6, cz + 7.6],
      [cx + 14.6, cz + 7.6],
    ],
    words: [['CO2', cx - 13.2, cz - 6.6, 0.9]],
  }),
};

// ---- PMS5003 adapter board -------------------------------------------------------------

/** The particle sensor's box: 50 × 38 × 21 mm. */
export const PMS5003_BOX = { l: 50, w: 38, h: 21 } as const;
/** How far (mm) along +z the box's near face sits. */
const PMS_BOX_Z = 24;

/** The 8-way 1.25 mm socket, its mouth facing +z, at (x, z) on a top at height `y`. */
function picoSocket(kit: Kit, x: number, y: number, z: number): void {
  const body = plastic(0xeeebe2, 0.5);
  kit.add(body, roundedBox(11.4, 3.4, 4.4, 0.2, 0.1), { x, y, z });
  const mouth = box(9.6, 2, 0.05);
  mouth.translate(x, y + 0.6, z + 2.2);
  kit.add(cavity(), mouth);
  for (let i = 0; i < 8; i++) {
    const pin = box(0.3, 0.15, 1);
    pin.translate(x + (i - 3.5) * 1.25, y, z - 2.6);
    kit.add(tin(), pin);
  }
}

const PMS_ADAPTER: BoardStyle = {
  w: 18,
  d: 13,
  colour: 0x1d4f9a,
  hub: [0, 1.5],
  parts(kit, _g, cx, cz) {
    picoSocket(kit, cx, TOP, cz + 3.6);
    chips(
      kit,
      [
        [cx - 7.4, cz + 1, '0603', 'r', true],
        [cx + 7.4, cz + 1, '0603', 'c', true],
      ],
      TOP,
    );
  },
  print: (cx, cz) => ({
    vias: [
      [cx - 7.4, cz + 4.4],
      [cx + 7.4, cz + 4.4],
    ],
    words: [['PM', cx - 7.4, cz - 1.8, 0.8]],
  }),
};

/** The metal box: inlet and outlet grilles on its far face, the socket on its near face. */
function particleBox(cx: number): Kit {
  const kit = new Kit();
  const { l, w, h } = PMS5003_BOX;
  const z0 = PMS_BOX_Z;
  const zc = z0 + l / 2;
  const shell = brushed(0xb3b7bc, 0.34);
  kit.add(shell, roundedBox(w, h, l, 1.4, 0.7), { x: cx, z: zc });
  // The seam where the two halves of the shell meet.
  const seam = box(w + 0.04, 0.25, l - 2);
  seam.translate(cx, h * 0.45, zc);
  kit.add(cavity(), seam);
  // The label on top and the shell's four screws.
  kit.add(plastic(0xe8e8e3, 0.6), roundedBox(28, 0.03, 34, 1, 0.01), { x: cx, y: h, z: zc });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      // Flat heads, nearly flush with the shell.
      const at = { x: cx + sx * (w / 2 - 2.6), y: h - 0.25, z: zc + sz * (l / 2 - 2.6) };
      kit.add(nickel(), cylinderY(1.2, 0.3, 32), at);
      kit.add(cavity(), box(1.6, 0.02, 0.3), { ...at, y: h + 0.04 });
      kit.add(cavity(), box(0.3, 0.02, 1.6), { ...at, y: h + 0.04 });
    }
  // The far face: the small inlet and the fan's outlet, each a dark opening behind slats.
  const far = z0 + l;
  for (const [dx, gw, gh, y0] of [
    [-11, 9, 6, 4],
    [6.5, 19, 15, 3],
  ] as const) {
    const opening = box(gw, gh, 0.1);
    opening.translate(cx + dx, y0, far - 0.04);
    kit.add(cavity(), opening);
    for (let y = y0 + 1.2; y < y0 + gh - 0.5; y += 2.2) {
      const slat = box(gw, 0.7, 0.5);
      slat.translate(cx + dx, y, far - 0.2);
      kit.add(shell, slat);
    }
  }
  // The fan's hub just behind the outlet's slats.
  const hub = cylinderZ(3.2, 0.4, 48);
  hub.translate(cx + 6.5, 10.5, far - 0.6);
  kit.add(moulded(0x1d1e21, 0.5), hub);
  // The socket on the near face, by the bottom.
  kit.add(plastic(0xeeebe2, 0.5), roundedBox(11.4, 3.6, 1.6, 0.2, 0.1), {
    x: cx,
    y: 2,
    z: z0 - 0.7,
  });
  return kit;
}

/** The eight-way flat cable from the adapter's socket to the box. */
function ribbon(cx: number, cz: number): Kit {
  const kit = new Kit();
  const colours = [0xc0262b, 0x18181a, 0x3d3f44, 0x3d3f44, 0x3d3f44, 0x3d3f44, 0x3d3f44, 0x3d3f44];
  const from = cz + 3.6 + 2.2;
  colours.forEach((hex, i) => {
    const x = cx + (i - 3.5) * 1.25;
    kit.add(
      plastic(hex, 0.5),
      wire(
        [
          [x, TOP + 1.6, from - 0.6],
          [x, TOP + 2.2, from + 3],
          [x, 4.6, from + 9],
          [x, 3.8, PMS_BOX_Z - 1.2],
        ],
        0.45,
        40,
        8,
      ),
    );
  });
  return kit;
}

// ---- The cabled sensors: pulse sensor and dust sensor ----------------------------------

/** The pulse sensor's disc: 16 mm across, 1.2 mm thick, lying beyond its leads. */
export const PULSE_DISC = { r: 8, h: 1.2, z: -16 } as const;

function pulseSensor(cache: GeometryCache, def: ComponentDefinition): Object3D {
  const g = new Group();
  const cx = P;
  const { r, h, z } = PULSE_DISC;
  // A three-way male header: gold pins in a black housing, the wires out of its top.
  legs(g, cache, 'pulse', def.pins, 2.4);
  const kit = new Kit();
  kit.add(moulded(0x141416, 0.5), roundedBox(3 * P - 0.1, 2.6, P - 0.1, 0.3, 0.15), {
    x: cx,
    y: 0,
    z: 0,
  });
  // The wires: purple S, red +, black −, up out of the housing and over to the disc's edge.
  const colours = [0x6c3fa0, 0xc0262b, 0x18181a];
  def.pins.forEach((pin, i) => {
    const x = pin.offset.x * P;
    kit.add(
      plastic(colours[i] ?? 0x18181a, 0.45),
      wire(
        [
          [x, 2.4, 0],
          [x, 4.6, -0.8],
          [(x + cx) / 2, 5, -3.6],
          [cx + (i - 1) * 1.3, 1.4, z + r - 0.6],
        ],
        0.55,
        40,
        12,
      ),
    );
  });
  // The disc: a glass-fibre core between two solder-mask faces.
  const core = cylinderY(r - 0.03, h - 0.08, 96);
  core.translate(cx, 0.04, z);
  kit.add(fibreglass(), core);
  for (const y of [0, h - 0.05]) {
    const face = cylinderY(r, 0.05, 96);
    face.translate(cx, y, z);
    kit.add(solderMask(0x1e6a3c), face);
  }
  // Glue over the wires' joints at the disc's edge.
  kit.add(moulded(0x18181a, 0.4), roundedBox(4.6, 1.8, 2, 0.6, 0.5), {
    x: cx,
    y: 0.2,
    z: z + r - 0.8,
  });
  // The green LED (0805, its lens domed) and the ambient light sensor beside it.
  kit.add(plastic(0xf4f3ee, 0.45), box(2, 0.5, 1.25), { x: cx - 1.8, y: h, z });
  kit.add(translucent(0x34e06a, 0.85), roundedBox(1.4, 0.35, 1, 0.3, 0.15), {
    x: cx - 1.8,
    y: h + 0.5,
    z,
  });
  for (const s of [-1, 1]) {
    const end = box(0.35, 0.52, 1.27);
    end.translate(cx - 1.8 + s * 0.84, h, z);
    kit.add(tin(), end);
  }
  kit.add(translucent(0xe7d79a, 0.75), roundedBox(2, 0.65, 2, 0.15, 0.08), {
    x: cx + 1.8,
    y: h,
    z,
  });
  kit.add(metal(0x3b3f46, 0.25), box(0.9, 0.05, 0.9), { x: cx + 1.8, y: h + 0.3, z });
  kit.into(g, cache, 'body:pulse:body', 'body');
  // The clear round sticker over the face.
  g.add(
    mesh(
      cache.part('body:pulse:sticker', () => {
        const geo = cylinderY(r - 0.4, 0.08, 96);
        geo.translate(cx, h + 0.9, z);
        return geo;
      }),
      translucent(0xe9eef2, 0.22),
      'glass',
    ),
  );
  // The face's print: a heart outline, the sensor's ring and traces.
  const print = pcbPrint(
    'body:pulse',
    { w: 2 * r, d: 2 * r },
    { x: cx, y: h + 0.012, z },
    (ctx, mm) => {
      const at: At = (x, zz) => [mm(x - cx + r), mm(zz - z + r)];
      drawPrint(ctx, mm, at, {
        traces: [
          [
            [cx - 1.8, z],
            [cx - 4, z + 3],
            [cx - 1.3, z + 6.6],
          ],
          [
            [cx + 1.8, z],
            [cx + 4, z + 3],
            [cx + 1.3, z + 6.6],
          ],
        ],
        vias: [
          [cx - 4, z + 3],
          [cx + 4, z + 3],
          [cx, z + 5.6],
        ],
        circles: [[cx, z, r - 0.7]],
        words: [
          ['S', cx - 1.3, z + 5.2, 0.8],
          ['+', cx, z + 5.2, 0.9],
          ['−', cx + 1.3, z + 5.2, 0.9],
        ],
      });
      // The heart, beyond the LED.
      const [hx, hz] = at(cx, z - 3.2);
      const s = mm(1.6);
      ctx.strokeStyle = SILK;
      ctx.lineWidth = mm(0.22);
      ctx.beginPath();
      ctx.moveTo(hx, hz + s * 0.9);
      ctx.bezierCurveTo(hx - s * 1.6, hz - s * 0.1, hx - s * 0.9, hz - s * 1.3, hx, hz - s * 0.5);
      ctx.bezierCurveTo(hx + s * 0.9, hz - s * 1.3, hx + s * 1.6, hz - s * 0.1, hx, hz + s * 0.9);
      ctx.stroke();
    },
  );
  if (print) g.add(print);
  return g;
}

/** The dust sensor's case: 46 mm across its ears, 30 deep, 17.6 tall, a 9 mm air hole. */
export const DUST_CASE = { w: 46, body: 35, d: 30, h: 17.6, hole: 4.5, z: -10 } as const;

/** A flat outline (x across, z = −shape y) with round holes, extruded up `h` from y = 0. */
function extrudeWithHoles(
  outline: Shape,
  holes: readonly (readonly [number, number, number])[],
  h: number,
): BufferGeometry {
  for (const [x, z, r] of holes) {
    const hole = new Path();
    hole.absarc(x, -z, r, 0, Math.PI * 2, true);
    outline.holes.push(hole);
  }
  const g = new ExtrudeGeometry(outline, {
    depth: h,
    bevelEnabled: false,
    curveSegments: 48,
  });
  g.rotateX(-Math.PI / 2);
  return g;
}

function rectShape(cx: number, cz: number, w: number, d: number): Shape {
  const s = new Shape();
  s.moveTo(cx - w / 2, -(cz - d / 2));
  s.lineTo(cx + w / 2, -(cz - d / 2));
  s.lineTo(cx + w / 2, -(cz + d / 2));
  s.lineTo(cx - w / 2, -(cz + d / 2));
  s.closePath();
  return s;
}

function dustSensor(cache: GeometryCache, def: ComponentDefinition): Object3D {
  const g = new Group();
  const n = def.pins.length;
  const cx = ((n - 1) * P) / 2;
  const c = DUST_CASE;
  const zc = c.z - c.d / 2;
  legs(g, cache, 'dust', def.pins, 2.4, tin(), 0.3);
  const kit = new Kit();
  const body = moulded(0x1c1c1f, 0.5);
  // The case with the air hole straight through it, and its two mounting ears.
  const holeX = cx - 7;
  kit.add(body, extrudeWithHoles(rectShape(cx, zc, c.body, c.d), [[holeX, zc, c.hole]], c.h));
  kit.add(
    body,
    extrudeWithHoles(
      rectShape(cx, zc, c.w, 10),
      [
        [cx - 20, zc, 1.7],
        [cx + 20, zc, 1.7],
        [holeX, zc, c.hole],
      ],
      2,
    ),
  );
  // The lid's seam round the top and the darker lens windows inside the hole.
  const lidSeam = box(c.body + 0.04, 0.2, c.d + 0.04);
  lidSeam.translate(cx, c.h - 2.2, zc);
  kit.add(cavity(), lidSeam);
  for (const side of [-1, 1]) {
    const lens = cylinderY(1.3, 0.05, 32);
    lens.rotateZ(Math.PI / 2);
    lens.translate(holeX + side * (c.hole - 0.02), c.h / 2, zc);
    kit.add(plastic(0x2a3a52, 0.15), lens);
  }
  // The six-way socket on the face towards the leads.
  const sx = cx + 8;
  const front = c.z;
  kit.add(plastic(0xeeebe2, 0.5), roundedBox(10.2, 4.2, 3.4, 0.2, 0.1), {
    x: sx,
    y: 2.4,
    z: front + 1.6,
  });
  // The wires from the leads to the socket: blue, green, white, yellow, black, red.
  const colours = [0x2b5fc4, 0x2f9a4c, 0xf0efe9, 0xe7c21e, 0x18181a, 0xc0262b];
  def.pins.forEach((pin, i) => {
    const x = pin.offset.x * P;
    const end = sx + (i - 2.5) * 1.5;
    kit.add(
      plastic(colours[i] ?? 0x18181a, 0.45),
      wire(
        [
          [x, 2.2, 0],
          [x, 5, -0.6],
          [(x + end) / 2, 6.6, -3.2],
          [end, 4.4, front + 3.1],
        ],
        0.5,
        40,
        12,
      ),
    );
  });
  kit.into(g, cache, 'body:dust:body', 'body');
  ink(g, 'dust', ['DUST SENSOR'], { w: 14, h: 2 }, { x: cx + 7, y: c.h + 0.02, z: zc }, '#b9bcc2');
  return g;
}

// ---------------------------------------------------------------------------
// The builder
// ---------------------------------------------------------------------------

const BOARDS: Readonly<Record<string, BoardStyle>> = {
  ad8232: AD8232,
  mlx90614: MLX90614,
  amg8833: AMG8833,
  max31865: MAX31865,
  scd40: SCD40,
  mhz19: MHZ19,
  pms5003: PMS_ADAPTER,
};

/** The boards' sizes (mm), for the tests: `w` along the header, `d` away from it. */
export const BODY_BOARD_SIZES: Readonly<Record<string, { w: number; d: number }>> =
  Object.fromEntries(Object.entries(BOARDS).map(([k, s]) => [k, { w: s.w, d: s.d }]));

/** One of the #281 sensors, by `params.style`. */
export const bodySensorBuilder: Builder = (cache, _settings, def) => {
  const style = String(def.geometry.params?.style ?? '');
  if (style === 'pulse') return pulseSensor(cache, def);
  if (style === 'gp2y1010') return dustSensor(cache, def);
  const board = BOARDS[style];
  if (!board) throw new Error(`No body sensor model for style "${style}"`);
  const { g, cx, cz } = headerBoard(cache, def, style, board);
  if (style === 'max31865') pt100(cx, cz).into(g, cache, 'body:max31865:probe', 'probe');
  if (style === 'pms5003') {
    ribbon(cx, cz).into(g, cache, 'body:pms5003:ribbon', 'wire');
    particleBox(cx).into(g, cache, 'body:pms5003:box', 'body');
    const label = marking(
      'body:pms5003:label',
      ['PARTICLE SENSOR', 'PM1.0  PM2.5  PM10', '5V DC'],
      { w: 26, h: 10 },
      { x: cx, y: PMS5003_BOX.h + 0.08, z: PMS_BOX_Z + PMS5003_BOX.l / 2 },
      { colour: '#3a3c40' },
    );
    if (label) g.add(label);
  }
  return g;
};

export const BODY_AIR_SENSOR_BUILDERS: Readonly<Record<string, Builder>> = {
  bodySensor: bodySensorBuilder,
};
