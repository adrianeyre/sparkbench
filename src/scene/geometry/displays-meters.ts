import {
  AdditiveBlending,
  BoxGeometry,
  CircleGeometry,
  Color,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  MeshBasicNodeMaterial,
  PlaneGeometry,
  Shape,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import {
  brushed,
  cavity,
  fibreglass,
  goldPlate,
  lightMaterial,
  metal,
  moulded,
  nickel,
  plastic,
  solderMask,
  tin,
  translucent,
} from '../materials';
import { SILK, headerSpacers, modulePcb, pcbPrint, silkText, solderJoint } from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderX, cylinderY, mesh } from './helpers';
import { Kit, chip, chips, gullPackage, roundedBox, sot223, sot23 } from './parts';
import { flatBoard, pinNames, pinsDown, screenPlane } from './screens';

/**
 * Procedural models for the #284 displays and meters (ADR-0080, ADR-0101):
 * the bare 4-digit 7-segment and the 16-segment LED displays (each segment a
 * `light:<primitive>` mesh that glows with its own current), the IN-14-style
 * nixie tube on its socket board (each cathode a `light:glow<n>` wire) and
 * its high-voltage supply, the IV-6-style VFD tube, the ST7789, round GC9A01
 * and ST7920 screens (a `screen-pixels` mesh each), the APA102 strip
 * (instanced `led-dies` and `led-halos`, as `applyLeds` expects), and the
 * moving-coil and digital panel meters. Generic look-alikes: no logos or
 * makers' names.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;

/** A straight tinned lead from down in a Pin's Hole up to `top`. */
function lead(cache: GeometryCache, key: string, x: number, z: number, top: number): Object3D {
  return mesh(
    cache.part(`${key}:lead:${x}:${z}:${top}`, () =>
      bentLeg([
        [x, D, z],
        [x, top / 2, z],
        [x, top, z],
      ]),
    ),
    tin(),
    'leg',
  );
}

/** A flat bar with pointed ends from (x0, z0) to (x1, z1), `w` wide and `h` tall, standing on y = 0. */
function bar(x0: number, z0: number, x1: number, z1: number, w: number, h: number): BufferGeometry {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const half = w / 2;
  const tip = Math.min(half, len / 2);
  const shape = new Shape();
  shape.moveTo(-len / 2, 0);
  shape.lineTo(-len / 2 + tip, -half);
  shape.lineTo(len / 2 - tip, -half);
  shape.lineTo(len / 2, 0);
  shape.lineTo(len / 2 - tip, half);
  shape.lineTo(-len / 2 + tip, half);
  shape.closePath();
  const g = new ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  // The shape's y became −z: turn it to run along the stroke.
  g.rotateY(-Math.atan2(z1 - z0, x1 - x0));
  g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  return g;
}

/** A segment's stroke, slanted forward by 8% as real digits are. */
const slant = (x: number, z: number): [number, number] => [x - z * 0.08, z];

// ---------------------------------------------------------------------------
// 7-segment strokes (a 7 × 10 mm digit, centred) and 16-segment strokes
// ---------------------------------------------------------------------------

type Stroke = readonly [number, number, number, number];

const SEVEN_STROKES: Readonly<Record<string, Stroke>> = {
  a: [-1.7, -4.2, 1.7, -4.2],
  b: [2.1, -3.8, 2.1, -0.4],
  c: [2.1, 0.4, 2.1, 3.8],
  d: [-1.7, 4.2, 1.7, 4.2],
  e: [-2.1, 0.4, -2.1, 3.8],
  f: [-2.1, -3.8, -2.1, -0.4],
  g: [-1.7, 0, 1.7, 0],
};

/** The 16 strokes in a 10 × 18 mm character (see `SIXTEEN_SEGMENTS`). */
const SIXTEEN_STROKES: Readonly<Record<string, Stroke>> = {
  a1: [-4.2, -9, -0.5, -9],
  a2: [0.5, -9, 4.2, -9],
  b: [5, -8.2, 5, -0.8],
  c: [5, 0.8, 5, 8.2],
  d1: [-4.2, 9, -0.5, 9],
  d2: [0.5, 9, 4.2, 9],
  e: [-5, 0.8, -5, 8.2],
  f: [-5, -8.2, -5, -0.8],
  g1: [-4.2, 0, -0.5, 0],
  g2: [0.5, 0, 4.2, 0],
  h: [-3.9, -7.6, -1.1, -1.4],
  i: [0, -8.2, 0, -0.8],
  j: [3.9, -7.6, 1.1, -1.4],
  k: [-1.1, 1.4, -3.9, 7.6],
  l: [0, 0.8, 0, 8.2],
  m: [1.1, 1.4, 3.9, 7.6],
};

/** Adds one glowing segment mesh, `light:<id>`, its stroke scaled by `s` about (cx, cz). */
function segmentMesh(
  g: Group,
  cache: GeometryCache,
  key: string,
  id: string,
  stroke: Stroke,
  at: { cx: number; cz: number; y: number; s: number; w: number },
  colours: { off: number; lit: number },
): void {
  const [x0, z0] = slant(stroke[0] * at.s, stroke[1] * at.s);
  const [x1, z1] = slant(stroke[2] * at.s, stroke[3] * at.s);
  g.add(
    mesh(
      cache.part(`${key}:seg:${id}`, () => {
        const geo = bar(x0, z0, x1, z1, at.w, 0.1);
        geo.translate(at.cx, at.y, at.cz);
        return geo;
      }),
      lightMaterial(colours.off, colours.lit),
      `light:${id}`,
    ),
  );
}

/** A display's point: a small disc `light:<id>`. */
function pointMesh(
  g: Group,
  cache: GeometryCache,
  key: string,
  id: string,
  x: number,
  z: number,
  y: number,
  r: number,
  colours: { off: number; lit: number },
): void {
  g.add(
    mesh(
      cache.part(`${key}:dot:${id}`, () => {
        const geo = cylinderY(r, 0.1, 32);
        geo.translate(x, y, z);
        return geo;
      }),
      lightMaterial(colours.off, colours.lit),
      `light:${id}`,
    ),
  );
}

const RED = { off: 0x5a2424, lit: 0xff2200 };

/** The face of an LED display block: pale moulded sides and the black face with its seam. */
function displayBlock(
  kit: Kit,
  w: number,
  d: number,
  h: number,
  at: { x: number; z: number; y: number },
): void {
  kit.add(plastic(0xf1efe8, 0.6), roundedBox(w, h - 0.6, d, 0.3, 0.1), at);
  kit.add(moulded(0x1d1d20, 0.7), roundedBox(w + 0.1, 0.8, d + 0.1, 0.3, 0.15), {
    ...at,
    y: at.y + h - 0.8,
  });
  // The moulding's ejector-pin marks on the pale sides.
  for (const sx of [-1, 1]) {
    const mark = cylinderX(0.6, 0.04, 20);
    mark.translate(at.x + sx * (w / 2 + 0.01), at.y + h / 2, at.z);
    kit.add(moulded(0xdedbd2, 0.7), mark);
  }
}

// ---------------------------------------------------------------------------
// 4-digit 7-segment display
// ---------------------------------------------------------------------------

const segmentDisplay4Builder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = 2.5 * P;
  const cz = -3 * P;
  const base = 1.5;
  const h = 8;
  const top = base + h;
  const key = 'seg4';
  const kit = new Kit();
  displayBlock(kit, 50.4, 19, h, { x: cx, y: base, z: cz });
  kit.into(g, cache, `${key}:body`, 'body');
  const pitch = 12.6;
  for (let n = 1; n <= 4; n++) {
    const dx = cx + (n - 2.5) * pitch - 0.6;
    for (const [s, stroke] of Object.entries(SEVEN_STROKES))
      segmentMesh(g, cache, key, `d${n}${s}`, stroke, { cx: dx, cz, y: top, s: 1.4, w: 1.2 }, RED);
    pointMesh(g, cache, key, `d${n}dp`, dx + 3.6 * 1.4 - 0.4, cz + 4.2 * 1.4, top, 0.65, RED);
  }
  for (const p of def.pins) g.add(lead(cache, key, p.offset.x * P, p.offset.z * P, base + 0.2));
  return g;
};

// ---------------------------------------------------------------------------
// 16-segment display
// ---------------------------------------------------------------------------

const sixteenSegmentBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = 4 * P;
  const cz = -3 * P;
  const base = 1.5;
  const h = 8;
  const top = base + h;
  const key = 'seg16';
  const kit = new Kit();
  displayBlock(kit, 24.5, 20.3, h, { x: cx, y: base, z: cz });
  kit.into(g, cache, `${key}:body`, 'body');
  for (const [s, stroke] of Object.entries(SIXTEEN_STROKES))
    segmentMesh(g, cache, key, s, stroke, { cx: cx - 0.6, cz, y: top, s: 0.95, w: 0.95 }, RED);
  pointMesh(g, cache, key, 'dp', cx + 6, cz + 8.5, top, 0.75, RED);
  for (const p of def.pins) g.add(lead(cache, key, p.offset.x * P, p.offset.z * P, base + 0.2));
  return g;
};

// ---------------------------------------------------------------------------
// Nixie tube (IN-14 style) on its socket board
// ---------------------------------------------------------------------------

/** Each numeral's cathode wire, in a 6 × 10 mm box (x across, y up from its foot). */
function ellipse(cx: number, cy: number, rx: number, ry: number, n = 20): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
}
const SIX: [number, number][] = [
  [2.5, 9.5],
  [0, 10],
  [-2.5, 8],
  [-3, 4],
  [-2.5, 1],
  [0, 0],
  [2.5, 1],
  [3, 3.2],
  [2, 5.6],
  [0, 6.2],
  [-2.4, 5.2],
  [-3, 3.5],
];
const NUMERALS: readonly (readonly [number, number][])[] = [
  ellipse(0, 5, 3, 5),
  [
    [-1.6, 8.4],
    [0.2, 10],
    [0.2, 0],
  ],
  [
    [-3, 7.5],
    [-2, 9.6],
    [0, 10],
    [2, 9.6],
    [3, 7.8],
    [2.5, 5.5],
    [-3, 0],
    [3, 0],
  ],
  [
    [-3, 10],
    [3, 10],
    [0, 6],
    [2, 5.6],
    [3, 3.5],
    [2.4, 0.8],
    [0, 0],
    [-3, 1],
  ],
  [
    [1.5, 0],
    [1.5, 10],
    [-3, 3],
    [3, 3],
  ],
  [
    [3, 10],
    [-2.5, 10],
    [-3, 5.5],
    [0, 6.2],
    [2.5, 5],
    [3, 2.5],
    [1.8, 0.4],
    [0, 0],
    [-3, 1],
  ],
  SIX,
  [
    [-3, 10],
    [3, 10],
    [-1, 0],
  ],
  [...ellipse(0, 2.8, 3, 2.8, 16), ...ellipse(0, 7.6, 2.4, 2.4, 16).slice(1)],
  SIX.map(([x, y]) => [-x, 10 - y] as [number, number]),
];
/** The order the cathodes stack from front to back in a real tube. */
const STACK = [1, 6, 2, 7, 5, 0, 4, 9, 8, 3];

const NEON = { off: 0x6f6c66, lit: 0xff6a1a };

const nixieTubeBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const key = 'nixie';
  const span = (def.pins.length - 1) * P;
  const board = { w: span + 5, d: 27, cx: span / 2, cz: 27 / 2 - 2.5, colour: 0x111214, holes: 2 };
  const kit = new Kit();
  const top = flatBoard(kit, def, board);
  const tx = board.cx;
  const tz = board.cz + 3;
  // The socket: a black ring of gold-plated contacts the tube's leads sit in.
  const socket = cylinderY(9.6, 3.2, 64);
  socket.translate(tx, top, tz);
  kit.add(moulded(0x151517, 0.45), socket);
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2;
    const c = cylinderY(0.45, 0.2, 12);
    c.translate(tx + 7.8 * Math.cos(a), top + 3.2, tz + 7.8 * Math.sin(a));
    kit.add(goldPlate(), c);
  }
  // The tube's glass foot (the pinch where its leads leave) and its black base paint.
  const base = top + 3.2;
  const foot = cylinderY(8.9, 3, 64);
  foot.translate(tx, base, tz);
  kit.add(moulded(0x202022, 0.35), foot);
  // The anode: a fine hexagonal mesh cage seen as a grey veil, on its two support rods.
  const cage = roundedBox(12.6, 26, 6.6, 1.2, 0.2);
  cage.translate(tx, base + 5, tz);
  kit.add(translucent(0x4a4e52, 0.42), cage);
  for (const sx of [-1, 1]) {
    const rod = cylinderY(0.35, 31, 16);
    rod.translate(tx + sx * 6.8, base + 3, tz - 2.8);
    kit.add(nickel(), rod);
    const rod2 = cylinderY(0.35, 31, 16);
    rod2.translate(tx + sx * 6.8, base + 3, tz + 2.8);
    kit.add(nickel(), rod2);
  }
  // Mica spacers top and bottom that hold the cathode stack.
  for (const y of [base + 4.2, base + 31.4]) {
    const mica = roundedBox(14.6, 0.3, 8.6, 1.5, 0.05);
    mica.translate(tx, y, tz);
    kit.add(translucent(0xe9e2cf, 0.55), mica);
  }
  // The glass envelope with its dome and the exhaust tip at the top.
  const glass = new LatheGeometry(
    [
      [0.01, 0],
      [8.9, 0],
      [9, 0.6],
      [9, 40],
      ...Array.from({ length: 10 }, (_, i) => {
        const a = ((i + 1) / 10) * (Math.PI / 2);
        return [9 * Math.cos(a), 40 + 6.5 * Math.sin(a)] as [number, number];
      }),
      [1.4, 46.6],
      [1.2, 49.2],
      [0.6, 50],
      [0.01, 50.1],
    ].map(([r, y]) => new Vector2(r, y)),
    64,
  );
  glass.translate(tx, base, tz);
  kit.add(translucent(0xdfe8ee, 0.16), glass);
  // The getter's silvery flash on the dome.
  const getter = cylinderY(4.2, 0.3, 48);
  getter.translate(tx, base + 44.6, tz);
  kit.add(metal(0xb8bcc0, 0.15), getter);
  kit.into(g, cache, key, 'body');
  pinsDown(g, cache, key, def, top + 0.9);
  const print = pinNames(key, def, { ...board, y: top - 0.01 }, 0.8);
  if (print) g.add(print);
  // The cathodes: each numeral a bent wire in its own plane of the stack, facing the viewer.
  const scale = 1.75;
  STACK.forEach((n, depth) => {
    const z = tz + 1.8 - depth * 0.4;
    g.add(
      mesh(
        cache.part(`${key}:digit:${n}`, () =>
          bentLeg(
            NUMERALS[n]!.map(([x, y]) => [tx + x * scale, base + 8 + y * scale, z]),
            0.14,
          ),
        ),
        lightMaterial(NEON.off, NEON.lit),
        `light:glow${n}`,
      ),
    );
  });
  for (const [id, sx] of [
    ['l', -1],
    ['r', 1],
  ] as const)
    g.add(
      mesh(
        cache.part(`${key}:point:${id}`, () => {
          const geo = new TorusGeometry(0.45, 0.13, 8, 20);
          geo.translate(tx + sx * 6.2, base + 8.4, tz + 2);
          return geo;
        }),
        lightMaterial(NEON.off, NEON.lit),
        `light:glow${id}`,
      ),
    );
  return g;
};

// ---------------------------------------------------------------------------
// The nixie's high-voltage supply module
// ---------------------------------------------------------------------------

const nixieSupplyBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const key = 'nixie-hv';
  const board = { w: 30, d: 21, cx: 1.5 * P, cz: 21 / 2 - 2.5, colour: 0x1d5d2a, holes: 2.2 };
  const kit = new Kit();
  const top = flatBoard(kit, def, board);
  const { cx, cz } = board;
  // The boost inductor: a shielded drum in its ferrite sleeve.
  kit.add(moulded(0x2a2a2c, 0.5), roundedBox(7.4, 3.6, 7.4, 1.2, 0.2), {
    x: cx - 7,
    y: top,
    z: cz + 3,
  });
  kit.add(metal(0x6d6f72, 0.45), cylinderY(2.6, 0.08, 40), { x: cx - 7, y: top + 3.6, z: cz + 3 });
  // The switching MOSFET, the controller and the fast diode.
  sot223(kit, { x: cx + 1.5, y: top, z: cz + 5 });
  gullPackage(
    kit,
    { w: 3, d: 3, h: 1.1, alongX: 4, pitch: 0.65 },
    { x: cx + 1, y: top, z: cz - 0.5 },
  );
  kit.add(moulded(0x18181a, 0.4), roundedBox(3.6, 1.1, 1.8, 0.2, 0.08), {
    x: cx + 7,
    y: top,
    z: cz + 5.5,
  });
  kit.add(metal(0xb8b8b2, 0.5), box(0.5, 1.12, 1.82), { x: cx + 8.4, y: top, z: cz + 5.5 });
  // The input and the high-voltage output capacitors: aluminium cans in printed sleeves.
  for (const [x, z, r, h, sleeve] of [
    [cx - 10.5, cz - 4, 2.5, 7, 0x1d2f6b],
    [cx + 9.5, cz - 3.5, 3.15, 7.7, 0x202022],
  ] as const) {
    kit.add(plastic(sleeve, 0.45), cylinderY(r, h - 0.5, 40), { x, y: top, z });
    kit.add(brushed(0xc7cacd, 0.25), cylinderY(r - 0.25, 0.55, 40), { x, y: top + h - 0.5, z });
    const vent = box(r * 1.2, 0.06, 0.18);
    vent.translate(x, top + h + 0.02, z);
    kit.add(cavity(), vent);
  }
  // The output-voltage trimmer: a blue cube with its brass screw.
  kit.add(plastic(0x2754b8, 0.5), roundedBox(4.8, 4.6, 4.8, 0.4, 0.15), {
    x: cx + 3.5,
    y: top,
    z: cz - 5,
  });
  kit.add(brushed(0xc8a44a, 0.3), cylinderY(1.1, 0.5, 24), {
    x: cx + 3.5,
    y: top + 4.6,
    z: cz - 5,
  });
  kit.add(cavity(), box(1.8, 0.06, 0.3), { x: cx + 3.5, y: top + 5.1, z: cz - 5 });
  chips(
    kit,
    [
      [cx - 2.5, cz + 2.5, '0805', 'r'],
      [cx - 2.5, cz + 4.6, '0805', 'r', true],
      [cx + 4, cz + 1.4, '1206', 'c'],
      [cx - 3.5, cz - 4.5, '0805', 'c', true],
      [cx - 1, cz - 4.8, '0603', 'r'],
    ],
    top,
  );
  kit.into(g, cache, key, 'body');
  pinsDown(g, cache, key, def, top + 0.9);
  const print = pcbPrint(
    key,
    { w: board.w, d: board.d },
    { x: cx, y: top + 0.012, z: cz },
    (ctx, mm) => {
      const x0 = cx - board.w / 2;
      const z0 = cz - board.d / 2;
      for (const p of def.pins) silkText(ctx, mm, p.name, p.offset.x * P - x0, 2.5 - z0, 1);
      // A high-voltage warning: a triangle round an exclamation mark, by the HV Pin.
      const tx = 3 * P - x0 + 4.5;
      const tz = 2.4 - z0;
      ctx.strokeStyle = SILK;
      ctx.lineWidth = mm(0.25);
      ctx.beginPath();
      ctx.moveTo(mm(tx), mm(tz - 1.9));
      ctx.lineTo(mm(tx + 2.1), mm(tz + 1.6));
      ctx.lineTo(mm(tx - 2.1), mm(tz + 1.6));
      ctx.closePath();
      ctx.stroke();
      silkText(ctx, mm, '!', tx, tz + 0.35, 2.2);
      silkText(ctx, mm, 'HIGH VOLTAGE', cx - x0 - 4, board.d - 1.6, 1.1);
    },
  );
  if (print) g.add(print);
  return g;
};

// ---------------------------------------------------------------------------
// VFD tube (IV-6 style)
// ---------------------------------------------------------------------------

const VFD_DARK = 0x0a0f0e;

const vfdTubeBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const key = 'vfd';
  const cx = 5 * P;
  const base = 7;
  const kit = new Kit();
  // The glass envelope: a 10 mm tube with a rounded top and its exhaust tip.
  const r = 5;
  const glass = new LatheGeometry(
    [
      [0.01, 0],
      [r - 0.6, 0],
      ...Array.from({ length: 5 }, (_, i) => {
        const a = -Math.PI / 2 + ((i + 1) / 5) * (Math.PI / 2);
        return [r - 0.6 + 0.6 * Math.cos(a), 0.6 + 0.6 * Math.sin(a)] as [number, number];
      }),
      [r, 36],
      ...Array.from({ length: 8 }, (_, i) => {
        const a = ((i + 1) / 8) * (Math.PI / 2);
        return [r * Math.cos(a), 36 + 3.2 * Math.sin(a)] as [number, number];
      }),
      [0.9, 39.8],
      [0.5, 41.2],
      [0.01, 41.3],
    ].map(([rr, y]) => new Vector2(rr, y)),
    64,
  );
  glass.translate(cx, base, 0);
  kit.add(translucent(0xe4f0ee, 0.18), glass);
  // The glass press at the foot where the leads come through, with its green phosphor-free tint.
  kit.add(translucent(0xc8dcd6, 0.45), roundedBox(8.6, 2.2, 3, 1.2, 0.3), { x: cx, y: base, z: 0 });
  // The black back plate behind the digit, the grid's fine mesh in front and the filament wires.
  kit.add(moulded(0x151816, 0.5), box(7.6, 13.5, 0.3), { x: cx, y: base + 14.6, z: -1.2 });
  const grid = new PlaneGeometry(7.4, 12.5);
  grid.translate(cx, base + 21.6, 0.75);
  kit.add(translucent(0x5d6562, 0.3), grid);
  for (const dx of [-0.8, 0.8]) {
    const wire = cylinderY(0.03, 14, 6);
    wire.translate(cx + dx, base + 14.2, 1.3);
    kit.add(nickel(), wire);
  }
  // Support rods and the getter ring at the top.
  for (const sx of [-1, 1]) {
    const rod = cylinderY(0.25, 25, 12);
    rod.translate(cx + sx * 4, base + 2, 0);
    kit.add(nickel(), rod);
  }
  const getter = new TorusGeometry(2.6, 0.35, 10, 40);
  getter.rotateX(Math.PI / 2);
  getter.translate(cx, base + 33, 0);
  kit.add(metal(0xb9bcbf, 0.2), getter);
  kit.into(g, cache, key, 'body');
  // The digit on the phosphor-coated anodes, facing the viewer.
  const screen = mesh(
    cache.part(`${key}:screen`, () => {
      const geo = new PlaneGeometry(6.6, 8.8);
      geo.translate(cx, base + 21.6, 0.2);
      return geo;
    }),
    plastic(VFD_DARK, 0.3),
    'screen-pixels',
  );
  screen.castShadow = false;
  screen.userData.pixels = { w: 48, h: 64 };
  screen.userData.dark = VFD_DARK;
  g.add(screen);
  // The 11 flexible leads fan in from their Holes to the press.
  def.pins.forEach((p, i) => {
    const x = p.offset.x * P;
    const ex = cx + (i - 5) * 0.75;
    g.add(
      mesh(
        cache.part(`${key}:lead:${i}`, () =>
          bentLeg(
            [
              [x, D, 0],
              [x, 1.5, 0],
              [x + (ex - x) * 0.6, 4.5, 0],
              [ex, base + 0.6, 0],
            ],
            0.25,
          ),
        ),
        tin(),
        'leg',
      ),
    );
  });
  return g;
};

// ---------------------------------------------------------------------------
// Colour TFTs: 1.3" square ST7789, 1.28" round GC9A01
// ---------------------------------------------------------------------------

/** The panel's flex tail folding round the board's edge, amber polyimide. */
function flexTail(kit: Kit, x: number, z: number, y: number, w: number): void {
  kit.add(translucent(0xc9862a, 0.85), box(w, 0.12, 3), { x, y, z });
}

const tftSquareBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const key = 'tft-st7789';
  const span = (def.pins.length - 1) * P;
  const board = { w: 27.8, d: 39, cx: span / 2, cz: 39 / 2 - 2.5, colour: 0x1b4fa8, holes: 0 };
  const kit = new Kit();
  const top = flatBoard(kit, def, board);
  const z = board.cz + 4;
  const area = 23.4;
  kit.add(plastic(0xe9e9e4, 0.4), roundedBox(area + 2.4, 1.6, area + 6, 0.4, 0.2), {
    x: board.cx,
    y: top,
    z,
  });
  kit.add(plastic(0x050506, 0.06), box(area + 2, 0.5, area + 5.4), {
    x: board.cx,
    y: top + 1.6,
    z,
  });
  flexTail(kit, board.cx, z + area / 2 + 4.5, top - 0.06, 10);
  // The 3.3 V regulator and the backlight transistor beside the header.
  sot23(kit, { x: board.cx - 7, y: top, z: 5.2, turn: Math.PI / 2 });
  sot23(kit, { x: board.cx + 7, y: top, z: 5.2, turn: Math.PI / 2 });
  chips(
    kit,
    [
      [board.cx - 3, 5.2, '0603', 'c'],
      [board.cx + 3, 5.2, '0603', 'r'],
    ],
    top,
  );
  kit.into(g, cache, key, 'body');
  pinsDown(g, cache, key, def, top + 0.9);
  const print = pinNames(key, def, { ...board, y: top - 0.01 }, 0.8);
  if (print) g.add(print);
  g.add(
    screenPlane(cache, key, {
      w: area,
      d: area,
      x: board.cx,
      z,
      y: top + 2.12,
      pixels: { w: 240, h: 240 },
      dark: 0x050506,
    }),
  );
  return g;
};

const tftRoundBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const key = 'tft-gc9a01';
  const span = (def.pins.length - 1) * P;
  const cx = span / 2;
  const tab = { w: span + 4.5, d: 8 };
  const r = 19;
  const cz = tab.d / 2 - 2.5 + r - 1;
  const kit = new Kit();
  headerSpacers(
    kit,
    def.pins.map((p) => [p.offset.x * P, p.offset.z * P] as const),
    HEADER,
  );
  modulePcb(
    kit,
    { ...tab, h: PCB, r: 1, colour: 0x111214 },
    { x: cx, y: HEADER, z: tab.d / 2 - 2.5 },
  );
  // The round board: glass-fibre core between two solder-mask skins.
  kit.add(fibreglass(), cylinderY(r - 0.03, PCB - 0.08, 96), { x: cx, y: HEADER + 0.04, z: cz });
  for (const y of [HEADER, TOP - 0.05])
    kit.add(solderMask(0x111214), cylinderY(r, 0.05, 96), { x: cx, y, z: cz });
  for (const p of def.pins) solderJoint(kit, p.offset.x * P, p.offset.z * P, TOP);
  // The round panel: its black bezel ring and the glass.
  kit.add(plastic(0x0b0b0c, 0.3), cylinderY(17.4, 1.7, 96), { x: cx, y: TOP, z: cz });
  kit.add(plastic(0x050506, 0.06), cylinderY(16.9, 0.25, 96), { x: cx, y: TOP + 1.7, z: cz });
  flexTail(kit, cx, cz - 15.5, TOP + 0.02, 9);
  sot23(kit, { x: cx - 8, y: TOP, z: tab.d / 2 - 0.4 });
  kit.into(g, cache, key, 'body');
  pinsDown(g, cache, key, def, TOP + 0.9);
  const print = pinNames(
    key,
    def,
    { w: tab.w, d: tab.d, cx, cz: tab.d / 2 - 2.5, y: TOP - 0.01 },
    0.75,
  );
  if (print) g.add(print);
  const screen = mesh(
    cache.part(`${key}:screen`, () => {
      const geo = new CircleGeometry(16.25, 96);
      geo.rotateX(-Math.PI / 2);
      geo.translate(cx, TOP + 1.97, cz);
      return geo;
    }),
    plastic(0x050506, 0.3),
    'screen-pixels',
  );
  screen.castShadow = false;
  screen.userData.pixels = { w: 240, h: 240 };
  screen.userData.dark = 0x050506;
  g.add(screen);
  return g;
};

// ---------------------------------------------------------------------------
// ST7920 128×64 graphic LCD ("12864")
// ---------------------------------------------------------------------------

/** The glass with nothing shown, by the colour Setting. */
const LCD_GLASS: Readonly<Record<string, number>> = { blue: 0x1a2f8a, green: 0x6f9a2c };

const graphicLcdBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const colour = String(settings.colour ?? 'blue');
  const key = `lcd12864:${colour}`;
  const board = { w: 93, d: 70, cx: -9 + 93 / 2, cz: 70 / 2 - 2.5, colour: 0x1f7a34, holes: 2.5 };
  const kit = new Kit();
  const top = flatBoard(kit, def, board);
  const z = board.cz + 3;
  // The black metal bezel over the glass, with its folded tabs, and the backlight's white edge.
  kit.add(plastic(0xf0f0ec, 0.5), box(80, 3.6, 51), { x: board.cx, y: top, z });
  kit.add(metal(0x18191b, 0.4), roundedBox(78, 5.6, 52, 0.6, 0.2), {
    x: board.cx,
    y: top + 3.6,
    z,
  });
  kit.add(plastic(0x0d0d0e, 0.08), box(74, 0.3, 44), { x: board.cx, y: top + 9.2, z });
  for (const sx of [-1, 1])
    kit.add(metal(0x18191b, 0.4), box(3, 0.5, 4), { x: board.cx + sx * 39.6, y: top, z: z - 18 });
  chips(
    kit,
    [
      [board.cx + 30, 6, '1206', 'r'],
      [board.cx + 34, 6, '0805', 'c'],
    ],
    top,
  );
  kit.into(g, cache, key, 'body');
  pinsDown(g, cache, key, def, top + 0.9);
  const print = pcbPrint(
    key,
    { w: board.w, d: 6 },
    { x: board.cx, y: top + 0.012, z: 2.6 },
    (ctx, mm) => {
      const x0 = board.cx - board.w / 2;
      silkText(ctx, mm, '1', -x0, 3, 1.4);
      silkText(ctx, mm, '20', 19 * P - x0, 3, 1.4);
    },
  );
  if (print) g.add(print);
  g.add(
    screenPlane(cache, key, {
      w: 72,
      d: 40,
      x: board.cx,
      z,
      y: top + 9.52,
      pixels: { w: 128, h: 64 },
      dark: LCD_GLASS[colour] ?? LCD_GLASS.blue!,
    }),
  );
  return g;
};

// ---------------------------------------------------------------------------
// APA102 strip
// ---------------------------------------------------------------------------

const DIE_OFF = 0x3a3428;
const HALO = 4.5;

const apa102StripBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const count = Math.max(4, Math.min(60, Math.round(Number(settings.length ?? 8))));
  const key = `apa102:${count}`;
  const spots = Array.from({ length: count }, (_, i) => ({ x: 4 * P + 8 + i * 16.6, z: 0 }));
  const kit = new Kit();
  headerSpacers(
    kit,
    def.pins.map((p) => [p.offset.x * P, p.offset.z * P] as const),
    HEADER,
  );
  for (const p of def.pins) solderJoint(kit, p.offset.x * P, 0, TOP);
  modulePcb(kit, { w: 4 * P + 3, d: 6, h: PCB, colour: 0x111214 }, { x: 1.5 * P, y: HEADER, z: 0 });
  const length = count * 16.6 + 4;
  // The black flexible strip, its copper bus showing at each cut line.
  kit.add(plastic(0x161617, 0.45), box(length, 0.3, 12), {
    x: 4 * P + length / 2 + 2,
    y: TOP - 0.3,
    z: 0,
  });
  for (let i = 0; i <= count; i++) {
    const x = 4 * P + 8 - 8.3 + i * 16.6;
    for (const dz of [-4.2, -1.4, 1.4, 4.2])
      kit.add(tin(), box(1.4, 0.04, 1.6), { x, y: TOP, z: dz });
  }
  for (const s of spots) {
    // The 5050 package with its six pads, and its decoupling capacitor.
    kit.add(plastic(0xf4f2ea, 0.45), roundedBox(5, 1.5, 5, 0.3, 0.1), { x: s.x, y: TOP, z: s.z });
    for (const dx of [-2.6, 2.6])
      for (const dz of [-1.6, 0, 1.6])
        kit.add(tin(), box(0.5, 0.6, 0.9), { x: s.x + dx, y: TOP, z: s.z + dz });
    chip(kit, '0603', 'c', { x: s.x + 5, y: TOP, z: s.z + 3.6 });
  }
  kit.into(g, cache, key, 'body');
  pinsDown(g, cache, 'apa102', def, TOP + 0.9);
  const print = pcbPrint(
    'apa102',
    { w: 4 * P + 3, d: 6 },
    { x: 1.5 * P, y: TOP + 0.012, z: 0 },
    (ctx, mm) => {
      for (const p of def.pins) silkText(ctx, mm, p.name, p.offset.x * P + 1.5, 4.4, 0.9);
    },
  );
  if (print) g.add(print);
  const dieGeo = cache.part('led:die', () => {
    const geo = new BoxGeometry(3.2, 0.2, 3.2);
    geo.translate(0, 0.1, 0);
    return geo;
  });
  const dies = new InstancedMesh(dieGeo, new MeshBasicNodeMaterial(), count);
  dies.name = 'led-dies';
  const haloGeo = cache.part('led:halo', () => {
    const geo = new CircleGeometry(HALO, 24);
    geo.rotateX(-Math.PI / 2);
    return geo;
  });
  const haloMaterial = new MeshBasicNodeMaterial();
  haloMaterial.transparent = true;
  haloMaterial.blending = AdditiveBlending;
  haloMaterial.depthWrite = false;
  const halos = new InstancedMesh(haloGeo, haloMaterial, count);
  halos.name = 'led-halos';
  halos.userData.effect = true;
  halos.renderOrder = 3;
  halos.castShadow = false;
  const m = new Matrix4();
  const off = new Color(DIE_OFF);
  const black = new Color(0);
  spots.forEach((s, i) => {
    dies.setMatrixAt(i, m.makeTranslation(s.x, TOP + 1.5, s.z));
    dies.setColorAt(i, off);
    halos.setMatrixAt(i, m.makeTranslation(s.x, TOP + 1.75, s.z));
    halos.setColorAt(i, black);
  });
  dies.castShadow = false;
  g.add(dies, halos);
  return g;
};

// ---------------------------------------------------------------------------
// Moving-coil panel meter (85C1 style)
// ---------------------------------------------------------------------------

/** The needle's swing (radians) from 0 to full scale, centred on straight up the dial. */
export const NEEDLE_SWING = Math.PI / 2;

/** The full-scale number and its unit from a range Setting such as '15 V' or '100 mA'. */
function rangeOf(label: string): { max: number; unit: string } {
  const [n, unit] = label.split(' ');
  return { max: Number(n) || 1, unit: unit ?? '' };
}

const panelMeterBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const ammeter = def.geometry.params?.type === 'ammeter';
  const range = String(settings.fullScale ?? (ammeter ? '1 A' : '15 V'));
  const key = `meter:${ammeter ? 'a' : 'v'}:${range}`;
  const cx = 2 * P;
  const cz = -33;
  const kit = new Kit();
  // The round rear case with its two terminal studs underneath, then the square front.
  kit.add(moulded(0x18181a, 0.55), cylinderY(25.5, 13, 96), { x: cx, y: 2, z: cz });
  const front = 15;
  kit.add(moulded(0x141416, 0.4), roundedBox(64, 3, 56, 2.5, 0.6), { x: cx, y: front, z: cz });
  // The clear moulded window that is the meter's face.
  kit.add(translucent(0xf6f8fa, 0.14), roundedBox(60, 7, 52, 2, 0.8), {
    x: cx,
    y: front + 3,
    z: cz,
  });
  // The white dial plate, the movement's black arc mask and the zero-adjust screw.
  kit.add(plastic(0xf6f5ef, 0.55), box(56, 0.4, 48), { x: cx, y: front + 3, z: cz });
  const pivotZ = cz + 14;
  kit.add(moulded(0x1a1a1c, 0.45), roundedBox(16, 1.2, 8, 1, 0.3), {
    x: cx,
    y: front + 3.4,
    z: pivotZ + 2,
  });
  kit.add(moulded(0x1f1f22, 0.4), cylinderY(2.2, 1.4, 40), { x: cx, y: front + 3, z: cz + 22 });
  kit.add(cavity(), box(3, 0.08, 0.5), { x: cx, y: front + 4.42, z: cz + 22 });
  // The four mounting screws' heads in the corners of the front.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      kit.add(nickel(), cylinderY(1.6, 0.5, 32), {
        x: cx + sx * 27.5,
        y: front + 3,
        z: cz + sz * 23.5,
      });
  // Under the case: the brass studs and their nuts the leads are soldered to.
  for (const sx of [-1, 1]) {
    kit.add(brushed(0xc8a44a, 0.3), cylinderY(2, 1.6, 24), { x: cx + sx * 9, y: 0.4, z: cz + 16 });
    kit.add(brushed(0xc8a44a, 0.3), cylinderY(1.6, 2.2, 6), { x: cx + sx * 9, y: 0.2, z: cz + 16 });
  }
  kit.into(g, cache, key, 'body');
  // The scale: ticks round the arc, numbers, the unit and "DC".
  const { max, unit } = rangeOf(range);
  const print = pcbPrint(key, { w: 56, d: 48 }, { x: cx, y: front + 3.42, z: cz }, (ctx, mm) => {
    const px = 28;
    const pz = pivotZ - cz + 24;
    ctx.strokeStyle = '#141414';
    ctx.fillStyle = '#141414';
    ctx.lineWidth = mm(0.25);
    ctx.beginPath();
    ctx.arc(
      mm(px),
      mm(pz),
      mm(30),
      -Math.PI / 2 - NEEDLE_SWING / 2,
      -Math.PI / 2 + NEEDLE_SWING / 2,
    );
    ctx.stroke();
    for (let i = 0; i <= 50; i++) {
      const a = -Math.PI / 2 - NEEDLE_SWING / 2 + (i / 50) * NEEDLE_SWING;
      const major = i % 10 === 0;
      const len = major ? 3 : i % 5 === 0 ? 2 : 1.2;
      ctx.lineWidth = mm(major ? 0.35 : 0.2);
      ctx.beginPath();
      ctx.moveTo(mm(px + 30 * Math.cos(a)), mm(pz + 30 * Math.sin(a)));
      ctx.lineTo(mm(px + (30 + len) * Math.cos(a)), mm(pz + (30 + len) * Math.sin(a)));
      ctx.stroke();
      if (major) {
        const v = (max * i) / 50;
        const text = Number.isInteger(v) ? String(v) : v.toFixed(1);
        silkText(ctx, mm, text, px + 35.5 * Math.cos(a), pz + 35.5 * Math.sin(a), 2.6, '#141414');
      }
    }
    silkText(ctx, mm, unit, px, pz - 14, 5, '#141414');
    silkText(ctx, mm, 'DC', px - 15, pz - 6, 2.2, '#141414');
    silkText(ctx, mm, 'Class 2.5', px + 15, pz - 6, 1.8, '#141414');
  });
  if (print) g.add(print);
  // The needle: a black spear on its pivot, turned by `applyNeedle`.
  const needle = new Group();
  needle.name = 'meter-needle';
  needle.position.set(cx, front + 3.9, pivotZ);
  needle.add(
    mesh(
      cache.part('meter:needle', () => {
        const geo = bar(0, -3, 0, -31, 0.5, 0.12);
        return geo;
      }),
      moulded(0x0c0c0d, 0.4),
    ),
    mesh(
      cache.part('meter:needle:pivot', () => cylinderY(1.4, 0.5, 32)),
      brushed(0x2c2c2e, 0.3),
    ),
  );
  needle.rotation.y = NEEDLE_SWING / 2;
  g.add(needle);
  // The leads from the studs forward to the Pins.
  def.pins.forEach((p, i) => {
    const x = p.offset.x * P;
    const sx = cx + (i === 0 ? -9 : 9);
    g.add(
      mesh(
        cache.part(`meter:lead:${i}`, () =>
          bentLeg(
            [
              [x, D, 0],
              [x, 1, 0],
              [x + (sx - x) * 0.5, 1.2, -6],
              [sx, 1.2, cz + 16],
            ],
            0.35,
          ),
        ),
        tin(),
        'leg',
      ),
    );
  });
  return g;
};

/** The needle's rotation for a fraction of full scale (its stops at −0.04 and 1.08). */
const needleAngle = (fraction: number) =>
  (0.5 - Math.max(-0.04, Math.min(1.08, fraction))) * NEEDLE_SWING;

/** Turns a panel meter's needle to `fraction` of full scale. True if it moved. */
export function applyNeedle(object: Object3D, fraction: number): boolean {
  const needle = object.getObjectByName('meter-needle');
  if (!needle) return false;
  const angle = needleAngle(Number.isFinite(fraction) ? fraction : 0);
  if (Math.abs(needle.rotation.y - angle) < 1e-4) return false;
  needle.rotation.y = angle;
  return true;
}

/** Where a panel meter's needle points, as a fraction of full scale (test hook). */
export function needleFraction(object: Object3D): number | null {
  const needle = object.getObjectByName('meter-needle');
  return needle ? 0.5 - needle.rotation.y / NEEDLE_SWING : null;
}

// ---------------------------------------------------------------------------
// Digital panel voltmeter/ammeter
// ---------------------------------------------------------------------------

/** Its wires' insulation: VCC red, V+ yellow, GND black, LOAD black (thick). */
const WIRE_COLOURS = [0xc8251f, 0xe0b81c, 0x18181a, 0x18181a];

const digitalPanelMeterBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const key = 'dpm';
  const cx = 2 * P;
  const cz = -22;
  const kit = new Kit();
  // The case behind the panel and the bezel with its two snap clips.
  kit.add(moulded(0x161618, 0.55), roundedBox(45.5, 17, 26.5, 1, 0.3), { x: cx, y: 2, z: cz });
  kit.add(moulded(0x101012, 0.35), roundedBox(48, 2.4, 29, 1.2, 0.5), { x: cx, y: 19, z: cz });
  for (const sx of [-1, 1])
    kit.add(moulded(0x161618, 0.55), box(1.4, 8, 10), { x: cx + sx * 23.5, y: 6, z: cz });
  // The red filter window over the digits.
  kit.add(translucent(0x3a0a0a, 0.55), box(40, 0.3, 21), { x: cx, y: 21.2, z: cz });
  kit.into(g, cache, key, 'body');
  g.add(
    screenPlane(cache, key, {
      w: 36,
      d: 19,
      x: cx - 1.5,
      z: cz,
      y: 21.1,
      pixels: { w: 144, h: 128 },
      dark: 0x0b0b0d,
    }),
  );
  const print = pcbPrint(key, { w: 48, d: 29 }, { x: cx, y: 21.52, z: cz }, (ctx, mm) => {
    silkText(ctx, mm, 'V', 44.6, 9.5, 3);
    silkText(ctx, mm, 'A', 44.6, 19.5, 3);
  });
  if (print) g.add(print);
  // Its wires leave the back of the case and run forward to the Pins.
  def.pins.forEach((p, i) => {
    const x = p.offset.x * P;
    const thick = p.id === 'load' || p.id === 'gnd';
    const ex = cx - 6 + i * 4;
    g.add(
      mesh(
        cache.part(`${key}:wire:${i}`, () =>
          bentLeg(
            [
              [x, D, 0],
              [x, 1.2, 0],
              [x + (ex - x) * 0.5, 2.5, -4],
              [ex, 6, cz + 13.4],
            ],
            thick ? 0.75 : 0.5,
          ),
        ),
        plastic(WIRE_COLOURS[i] ?? 0x18181a, 0.5),
        'leg',
      ),
    );
  });
  return g;
};

export const DISPLAY_METER_BUILDERS: Readonly<Record<string, Builder>> = {
  segmentDisplay4: segmentDisplay4Builder,
  sixteenSegment: sixteenSegmentBuilder,
  nixieTube: nixieTubeBuilder,
  nixieSupply: nixieSupplyBuilder,
  vfdTube: vfdTubeBuilder,
  tftSquare: tftSquareBuilder,
  tftRound: tftRoundBuilder,
  graphicLcd: graphicLcdBuilder,
  apa102Strip: apa102StripBuilder,
  panelMeter: panelMeterBuilder,
  digitalPanelMeter: digitalPanelMeterBuilder,
};
