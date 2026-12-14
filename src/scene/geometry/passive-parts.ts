import {
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Path,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import {
  brushed,
  cavity,
  ceramic,
  metal,
  moulded,
  nickel,
  plastic,
  printed,
  tin,
} from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, box, canvasTexture, cylinderY, mesh } from './helpers';
import { Kit, mergeGeometries, roundedBox } from './parts';

/**
 * 3D models for the passives of #274: an HC-49/US quartz crystal, a
 * 32.768 kHz watch crystal, a 3-pin ceramic resonator and a full-size DIP-14
 * oscillator can; a 10 mm varistor, a two-electrode gas discharge tube and a
 * 9 mm inrush thermistor; a SIP-9 resistor array; a 5 mm ceramic trimmer and
 * an air-spaced tuning capacitor; a common-mode choke on its base, an EI-30
 * centre-tapped transformer and a miniature audio output transformer.
 *
 * Generic look-alikes at their datasheet sizes (ADR-0101), from the finishes
 * of `materials.ts`: nickel cans, dipped epoxy coats with their drips running
 * down the leads, laminated steel cores, enamelled copper and printed values
 * that follow the Settings. Static pieces are merged by material with the
 * parts `Kit`; every Pin's lead (`leg-<pin>`) is its own mesh down into its
 * Hole, so `tagPinLeads` finds it and a moved Pin bends it.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
/** Enamelled copper winding wire. */
const copper = () => metal(0xc06a32, 0.28);
/** Brass: shafts and solder tags. */
const brass = () => metal(0xc8a55a, 0.28);
/** Silicon-steel laminations: grey, a little rough, with faint rolling streaks. */
const steel = () => brushed(0x8a8f95, 0.42);

/** A Pin's spot on the Board (mm). */
function spot(def: ComponentDefinition, id: string): { x: number; z: number } {
  const pin = def.pins.find((p) => p.id === id);
  if (!pin) throw new Error(`${def.id} has no Pin ${id}`);
  return { x: pin.offset.x * P, z: pin.offset.z * P };
}

/** The middle of all the Pins' spots. */
function centreOf(def: ComponentDefinition): { x: number; z: number } {
  const xs = def.pins.map((p) => p.offset.x * P);
  const zs = def.pins.map((p) => p.offset.z * P);
  return {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    z: (Math.min(...zs) + Math.max(...zs)) / 2,
  };
}

// ---------------------------------------------------------------------------
// Leads
// ---------------------------------------------------------------------------

/** A round wire through `points` with smooth bends, 12 sides so it stays round close up. */
function wire(points: readonly (readonly [number, number, number])[], radius: number) {
  const curve = new CatmullRomCurve3(
    points.map(([x, y, z]) => new Vector3(x, y, z)),
    false,
    'catmullrom',
    0.15,
  );
  return new TubeGeometry(curve, Math.max(12, points.length * 10), radius, 12, false);
}

/** A Pin's lead: a wire from its Hole (the first point) up to where it leaves the body. */
function lead(
  cache: GeometryCache,
  key: string,
  pin: string,
  points: readonly (readonly [number, number, number])[],
  radius: number,
  material: Material = tin(),
): Object3D {
  return mesh(
    cache.part(`${key}:leg-${pin}`, () => wire(points, radius)),
    material,
    `leg-${pin}`,
  );
}

/** A straight round pin from inside its Hole up to `top`. */
function straightPin(
  cache: GeometryCache,
  key: string,
  pin: string,
  at: { x: number; z: number },
  top: number,
  radius: number,
  material: Material = tin(),
): Object3D {
  return mesh(
    cache.part(`${key}:leg-${pin}`, () => {
      const geo = cylinderY(radius, top - D, 16);
      geo.translate(at.x, D, at.z);
      return geo;
    }),
    material,
    `leg-${pin}`,
  );
}

/** A lead that kinks outward (`side` ±1 along x) above the Board, as on dipped discs. */
function kinkedLeadPoints(
  hole: { x: number; z: number },
  side: number,
  top: { x: number; y: number },
): [number, number, number][] {
  return [
    [hole.x, D, hole.z],
    [hole.x, 0.9, hole.z],
    [hole.x + side * 0.55, 1.55, hole.z],
    [hole.x, 2.2, hole.z],
    [top.x, Math.max(2.9, top.y - 1.2), hole.z],
    [top.x, top.y, hole.z],
  ];
}

// ---------------------------------------------------------------------------
// Shapes
// ---------------------------------------------------------------------------

/** A body of revolution about y from [radius, y] points. */
function latheY(profile: readonly (readonly [number, number])[], segments = 48): BufferGeometry {
  return new LatheGeometry(
    profile.map(([r, y]) => new Vector2(Math.max(0, r), y)),
    segments,
  );
}

/** A body of revolution about x from [x, radius] points. */
function latheX(profile: readonly (readonly [number, number])[], segments = 48): BufferGeometry {
  const g = latheY(
    profile.map(([x, r]) => [r, x] as const),
    segments,
  );
  g.rotateZ(-Math.PI / 2);
  return g;
}

/** Points on an arc centred on (cx, cy), from angle `from` to `to`, `n` steps. */
function arcPoints(
  cx: number,
  cy: number,
  r: number,
  from: number,
  to: number,
  n: number,
): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

/**
 * A rounded rectangle's outline (half sizes `hw` × `hh`, corner radius `r`),
 * anticlockwise, with points every `step` mm along the straight edges too, so
 * a drip can pull its bottom edge down smoothly.
 */
function roundedOutline(hw: number, hh: number, r: number, step = 0.25): [number, number][] {
  const c = Math.min(r, hw, hh);
  const pts: [number, number][] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let i = 0; i < n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);
  };
  const corner = (cx: number, cy: number, from: number) => {
    if (c <= 0) return;
    pts.push(...arcPoints(cx, cy, c, from, from + Math.PI / 2, 12).slice(0, -1));
  };
  edge(-hw + c, -hh, hw - c, -hh);
  corner(hw - c, -hh + c, -Math.PI / 2);
  edge(hw, -hh + c, hw, hh - c);
  corner(hw - c, hh - c, 0);
  edge(hw - c, hh, -hw + c, hh);
  corner(-hw + c, hh - c, Math.PI / 2);
  edge(-hw, hh - c, -hw, -hh + c);
  corner(-hw + c, -hh + c, Math.PI);
  return pts;
}

/** A drop of dip coating hanging from the outline's bottom at x, `depth` deep, `width` wide. */
interface Drip {
  readonly x: number;
  readonly depth: number;
  readonly width: number;
}

/** Pulls an outline's bottom edge down into drips (the coat running down the leads). */
function withDrips(points: readonly [number, number][], hh: number, drips: readonly Drip[]) {
  return points.map(([x, y]): [number, number] => {
    const low = Math.max(0, -y / hh) ** 1.5;
    const sag = drips.reduce((s, d) => s + d.depth * Math.exp(-(((x - d.x) / d.width) ** 2)), 0);
    return [x, y - sag * low];
  });
}

/**
 * A dipped (pillow-shaped) body: the outline in the x–y plane, `thick` along
 * z and centred on z = 0, its edges rounded over by `round` (mm). The front
 * and back faces are flat inside the outline, so printing lies on them.
 */
function pillow(
  outline: readonly [number, number][],
  thick: number,
  round: number,
  roundZ = Math.min(round * 1.15, thick * 0.45),
): BufferGeometry {
  const shape = new Shape(outline.map(([x, y]) => new Vector2(x, y)));
  const depth = Math.max(0.01, thick - 2 * roundZ);
  const g = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: roundZ,
    bevelSize: round,
    bevelSegments: 6,
    curveSegments: 1,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

/** A stadium (two half-circles joined by straight sides) seen from above. */
function stadiumShape(len: number, w: number): Shape {
  const r = w / 2;
  const s = new Shape();
  s.moveTo(-len / 2 + r, -r);
  s.lineTo(len / 2 - r, -r);
  s.absarc(len / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
  s.lineTo(-len / 2 + r, r);
  s.absarc(-len / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5, false);
  return s;
}

/** A flat shape (seen from above, shape y = −z) extruded up `h` from y = 0, top edge rounded by `bevel`. */
function extrudeUp(shape: Shape, h: number, bevel: number, segments = 32): BufferGeometry {
  const b = Math.min(bevel, h / 2.2);
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(0.001, h - (b > 0 ? 2 * b : 0)),
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b > 0 ? b : 0,
    bevelOffset: b > 0 ? -b : 0,
    bevelSegments: 4,
    curveSegments: segments,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, b, 0);
  g.computeVertexNormals();
  return g;
}

/**
 * A rounded rectangle `w` × `d` (seen from above) with corner radius `r`,
 * except the corner at −x, +z, which is square: an oscillator can's pin-1 corner.
 */
function oneSharpCorner(w: number, d: number, r: number): Shape {
  const hw = w / 2;
  const hd = d / 2;
  const s = new Shape();
  // Shape y is −z: the −x, +z corner is shape (−hw, −hd).
  s.moveTo(-hw, -hd);
  s.lineTo(hw - r, -hd);
  s.absarc(hw - r, -hd + r, r, -Math.PI / 2, 0, false);
  s.lineTo(hw, hd - r);
  s.absarc(hw - r, hd - r, r, 0, Math.PI / 2, false);
  s.lineTo(-hw + r, hd);
  s.absarc(-hw + r, hd - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, -hd);
  return s;
}

/** A plate in the x–y plane, `t` thick along z (from z = 0 to t), from a shape. */
function plate(shape: Shape, t: number, segments = 48): BufferGeometry {
  const g = new ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, curveSegments: segments });
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------------------
// Printing
// ---------------------------------------------------------------------------

/** Pixels per millimetre for printing, capped so no texture passes 2048 px. */
const pxPerMm = (w: number, h: number) => Math.min(72, 2048 / Math.max(w, h, 1));

/** Lines of text fitted into a canvas box; `weights` share out the height between lines. */
function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: readonly string[],
  w: number,
  h: number,
  options: { colour?: string; weight?: number; weights?: readonly number[] } = {},
): void {
  ctx.fillStyle = options.colour ?? '#d8d8d8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const family = 'system-ui, "Helvetica Neue", Arial, sans-serif';
  const weights = lines.map((_, i) => options.weights?.[i] ?? 1);
  const total = weights.reduce((a, b) => a + b, 0);
  let y = 0;
  lines.forEach((line, i) => {
    const lineH = (h * weights[i]!) / total;
    let size = lineH * 0.8;
    ctx.font = `${options.weight ?? 600} ${size}px ${family}`;
    const width = ctx.measureText(line).width;
    if (width > w * 0.94) size *= (w * 0.94) / width;
    ctx.font = `${options.weight ?? 600} ${size}px ${family}`;
    ctx.fillText(line, w / 2, y + lineH / 2);
    y += lineH;
  });
}

/**
 * Printing on a flat face: facing up, or with `vertical` an x–y plane facing
 * +z, then turned `turn` about y. Null without a DOM (unit tests).
 */
function paint(
  key: string,
  size: { readonly w: number; readonly h: number },
  at: { readonly x: number; readonly y: number; readonly z: number },
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options: { readonly vertical?: boolean; readonly turn?: number } = {},
): Object3D | null {
  const s = pxPerMm(size.w, size.h);
  const w = Math.max(2, Math.round(size.w * s));
  const h = Math.max(2, Math.round(size.h * s));
  const tex = canvasTexture(w, h, (ctx) => {
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(size.w, size.h);
  if (!options.vertical) geo.rotateX(-Math.PI / 2);
  if (options.turn) geo.rotateY(options.turn);
  geo.translate(at.x, at.y, at.z);
  const m = mesh(geo, printed(tex, `passive:${key}`), 'marking');
  m.castShadow = false;
  m.renderOrder = 1;
  return m;
}

/** Text lines printed on a flat face. */
function ink(
  g: Group,
  key: string,
  lines: readonly string[],
  size: { readonly w: number; readonly h: number },
  at: { readonly x: number; readonly y: number; readonly z: number },
  options: {
    readonly vertical?: boolean;
    readonly turn?: number;
    readonly colour?: string;
    readonly weight?: number;
    readonly weights?: readonly number[];
  } = {},
): void {
  const m = paint(
    `${key}:${lines.join('|')}:${options.colour ?? ''}`,
    size,
    at,
    (ctx, w, h) => drawLines(ctx, lines, w, h, options),
    options,
  );
  if (m) g.add(m);
}

/**
 * Printing wrapped round a cylinder lying along x (radius `r`, `len` long),
 * text running along the axis, centred `angle` round from +z (positive turns
 * down, as `CylinderGeometry`'s theta does once laid along x).
 */
function wrapInk(
  g: Group,
  key: string,
  lines: readonly string[],
  c: { readonly r: number; readonly len: number; readonly angle: number; readonly span: number },
  at: { readonly x: number; readonly y: number; readonly z: number },
  options: { readonly colour?: string; readonly weights?: readonly number[] } = {},
): void {
  const around = c.r * c.span;
  const s = pxPerMm(around, c.len);
  const w = Math.max(2, Math.round(around * s));
  const h = Math.max(2, Math.round(c.len * s));
  const tex = canvasTexture(w, h, (ctx) => {
    ctx.clearRect(0, 0, w, h);
    // u runs round the cylinder and v along it: draw turned so the text reads along +x.
    ctx.save();
    ctx.translate(0, h);
    ctx.rotate(-Math.PI / 2);
    drawLines(ctx, lines, h, w, options);
    ctx.restore();
  });
  if (!tex) return;
  const geo = new CylinderGeometry(c.r, c.r, c.len, 48, 1, true, c.angle - c.span / 2, c.span);
  geo.rotateZ(-Math.PI / 2);
  geo.translate(at.x, at.y, at.z);
  const m = mesh(geo, printed(tex, `passive:wrap:${key}:${lines.join('|')}`), 'marking');
  m.castShadow = false;
  m.renderOrder = 1;
  g.add(m);
}

// ---------------------------------------------------------------------------
// Markings (exported for tests)
// ---------------------------------------------------------------------------

/** 16e6 → "16.000": an HC-49 crystal's frequency in MHz. */
export const crystalMarking = (hz: number) => (hz / 1e6).toFixed(3);

/** 16e6 → "16.00MG": a ceramic resonator's frequency and its built-in load capacitors. */
export const resonatorMarking = (hz: number) => `${(hz / 1e6).toFixed(2)}MG`;

/** 16e6 → "16.000 MHz" on an oscillator can. */
export const oscillatorMarking = (hz: number) => `${(hz / 1e6).toFixed(3)} MHz`;

/** The three-digit code of a value: two digits and a power of ten (470 → "471", 18 → "180"). */
export function threeDigitCode(value: number): string {
  const exp = Math.max(0, Math.floor(Math.log10(value)) - 1);
  return `${Math.round(value / 10 ** exp)}${exp}`;
}

/** 18 V → "10D180K": a 10 mm disc varistor's size, voltage code and 10% tolerance. */
export const varistorMarking = (volts: number) => `10D${threeDigitCode(volts)}K`;

/** 5 Ω → "5D-9", 2.5 Ω → "2R5D-9": an inrush thermistor's cold resistance and 9 mm disc. */
export const ntcMarking = (ohms: number) => `${String(ohms).replace('.', 'R')}D-9`;

/** 10 kΩ → "A103J": a bussed (A) SIP network's three-digit value, ±5% (J). */
export const sipMarking = (ohms: number) => `A${threeDigitCode(ohms)}J`;

const volts = (v: number) => String(Math.round(v * 10) / 10);

/** 230 V, 9 V → ["230V", "9-0-9V"]: a centre-tapped transformer's label. */
export const transformerLabel = (primary: number, secondary: number) => [
  `${volts(primary)}V`,
  `${volts(secondary)}-0-${volts(secondary)}V`,
];

// ---------------------------------------------------------------------------
// Crystals, resonator and oscillator
// ---------------------------------------------------------------------------

/** HC-49/US: footprint, seated height, lead pitch and diameter (mm). */
const HC49US = { len: 11.05, w: 4.65, h: 3.5, pitch: 4.88, lead: 0.43, standoff: 0.45 } as const;

/**
 * An HC-49/US crystal: a low-profile nickel can, rounded at its ends, welded
 * to a slightly wider base flange on a glass-sealed header, standing a little
 * off the Board on its two leads, its frequency stamped on top.
 */
const quartzCrystalBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const k = HC49US;
  const a = spot(def, '1');
  const b = spot(def, '2');
  const cx = (a.x + b.x) / 2;
  const y0 = k.standoff;
  const flange = 0.55;
  const kit = new Kit();
  // The glass-sealed header under the flange.
  kit.add(moulded(0x1d2320, 0.25), extrudeUp(stadiumShape(k.len - 0.7, k.w - 0.7), 0.3, 0), {
    x: cx,
    y: y0 - 0.25,
  });
  // The flange, then the welded seam (a fine dark groove) and the can.
  kit.add(nickel(), extrudeUp(stadiumShape(k.len, k.w), flange, 0.12), { x: cx, y: y0 });
  kit.add(cavity(), extrudeUp(stadiumShape(k.len - 0.3, k.w - 0.3), 0.06, 0), {
    x: cx,
    y: y0 + flange - 0.02,
  });
  kit.add(nickel(), extrudeUp(stadiumShape(k.len - 0.4, k.w - 0.4), k.h - flange - 0.04, 0.55), {
    x: cx,
    y: y0 + flange + 0.04,
  });
  kit.into(g, cache, 'hc49us', 'body');
  for (const [pin, hole, side] of [
    ['1', a, -1],
    ['2', b, 1],
  ] as const) {
    const x = cx + (side * k.pitch) / 2;
    g.add(
      lead(
        cache,
        'hc49us',
        pin,
        [
          [hole.x, D, 0],
          [hole.x, -0.6, 0],
          [x, y0 - 0.15, 0],
          [x, y0 + 0.3, 0],
        ],
        k.lead / 2,
      ),
    );
  }
  const hz = Number(settings.frequency);
  ink(
    g,
    'hc49us',
    [crystalMarking(hz), 'S 4K2'],
    { w: 8.2, h: 3.0 },
    { x: cx, y: y0 + k.h + 0.01, z: 0 },
    { colour: '#2c2d30', weights: [1, 0.62] },
  );
  return g;
};

/**
 * A 32.768 kHz watch crystal: a 2 × 6 mm cylindrical can lying on the Board,
 * crimped at its neck, its fine leads leaving a resin seal and turning down
 * into their Holes. Real ones are blank.
 */
const watchCrystalBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const a = spot(def, '1');
  const b = spot(def, '2');
  const cx = (a.x + b.x) / 2;
  const r = 1.0;
  const y = r + 0.02;
  const z0 = -1.6;
  const kit = new Kit();
  // Along the can from its seal end (u = 0) to its closed end (u = 6): [radius, u],
  // with the crimped neck where it closes on the seal.
  const can = latheY(
    [
      [0, 0],
      [0.9, 0],
      [0.96, 0.08],
      [0.97, 0.35],
      [0.84, 0.55],
      [0.82, 0.8],
      [0.95, 1.05],
      [r, 1.25],
      [r, 5.0],
      ...arcPoints(0, 5.0, r, 0, Math.PI / 2, 12).slice(1),
    ],
    48,
  );
  can.rotateX(-Math.PI / 2);
  kit.add(nickel(), can, { x: cx, y, z: z0 });
  // The resin seal round the leads, a little proud of the can's open end.
  const seal = latheY(
    [
      [0, -0.22],
      [0.78, -0.22],
      [0.86, -0.1],
      [0.88, 0.1],
    ],
    40,
  );
  seal.rotateX(-Math.PI / 2);
  kit.add(moulded(0x23281f, 0.3), seal, { x: cx, y, z: z0 });
  kit.into(g, cache, 'watch-xtal', 'body');
  for (const [pin, hole, side] of [
    ['1', a, -1],
    ['2', b, 1],
  ] as const) {
    const lx = cx + side * 0.36;
    g.add(
      lead(
        cache,
        'watch-xtal',
        pin,
        [
          [hole.x, D, 0],
          [hole.x, 0.15, 0],
          [hole.x + (lx - hole.x) * 0.35, 0.75, -0.45],
          [lx, y, z0 + 0.55],
          [lx, y, z0 - 0.1],
        ],
        0.14,
      ),
    );
  }
  return g;
};

/**
 * A 3-pin ceramic resonator: a flattened blue epoxy-dipped body, its coat
 * running down the three straight leads, with its frequency printed.
 */
const ceramicResonatorBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const pins = ['1', 'gnd', '2'].map((id) => spot(def, id));
  const cx = (pins[0]!.x + pins[2]!.x) / 2;
  const round = 1.05;
  const hw = 4.0 - round;
  const hh = 2.95 - round;
  const cy = 4.85;
  const thick = 3.5;
  g.add(
    mesh(
      cache.part('resonator:body', () => {
        const outline = withDrips(
          roundedOutline(hw, hh, 1.1),
          hh,
          pins.map((p) => ({ x: p.x - cx, depth: 0.55, width: 0.7 })),
        );
        const geo = pillow(outline, thick, round);
        geo.translate(cx, cy, 0);
        return geo;
      }),
      plastic(0x2f69b3, 0.38),
      'body',
    ),
  );
  ['1', 'gnd', '2'].forEach((id, i) => {
    const p = pins[i]!;
    g.add(
      lead(
        cache,
        'resonator',
        id,
        [
          [p.x, D, 0],
          [p.x, 0.4, 0],
          [p.x, cy - hh, 0],
        ],
        0.25,
      ),
    );
  });
  const hz = Number(settings.frequency);
  ink(
    g,
    'resonator',
    [resonatorMarking(hz), 'X 3'],
    { w: 6.0, h: 3.6 },
    { x: cx, y: cy + 0.15, z: thick / 2 + 0.01 },
    { vertical: true, colour: '#f0f1ec', weights: [1, 0.6] },
  );
  return g;
};

/**
 * A full-size crystal oscillator can (DIP-14 footprint, four pins): a nickel
 * can with rounded corners but a square pin-1 corner, crimped onto its
 * glass-sealed header standing on the glass beads round its pins.
 */
const crystalOscillatorBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const c = centreOf(def);
  const w = 20.8;
  const d = 13.2;
  const r = 1.4;
  const kit = new Kit();
  const at = { x: c.x, z: c.z };
  // Glass beads (stand-offs) round each pin, the dark header, then the crimped lip and the can.
  for (const pin of def.pins) {
    const p = spot(def, pin.id);
    kit.add(
      plastic(0x26302b, 0.15),
      latheY(
        [
          [0, 0],
          [0.72, 0],
          [0.6, 0.5],
          [0, 0.5],
        ],
        32,
      ),
      {
        x: p.x,
        z: p.z,
      },
    );
  }
  kit.add(moulded(0x1b1d1c, 0.35), extrudeUp(oneSharpCorner(w - 0.8, d - 0.8, r), 0.12, 0), {
    ...at,
    y: 0.45,
  });
  kit.add(nickel(), extrudeUp(oneSharpCorner(w, d, r), 0.4, 0.12), { ...at, y: 0.5 });
  kit.add(cavity(), extrudeUp(oneSharpCorner(w - 0.35, d - 0.35, r - 0.1), 0.05, 0), {
    ...at,
    y: 0.88,
  });
  kit.add(nickel(), extrudeUp(oneSharpCorner(w - 0.4, d - 0.4, r - 0.15), 4.7, 0.6), {
    ...at,
    y: 0.92,
  });
  // The pin-1 dot, printed by the square corner.
  const top = 0.92 + 4.7;
  kit.add(plastic(0x1e1f21, 0.5), cylinderY(0.55, 0.02, 32), {
    x: c.x - w / 2 + 2.1,
    y: top,
    z: c.z + d / 2 - 2.1,
  });
  kit.into(g, cache, 'xo-dip14', 'body');
  for (const pin of def.pins)
    g.add(straightPin(cache, 'xo-dip14', pin.id, spot(def, pin.id), 0.6, 0.225));
  const hz = Number(settings.frequency);
  ink(
    g,
    'xo-dip14',
    [oscillatorMarking(hz), 'OSC 5V', '2347'],
    { w: 14.5, h: 7.4 },
    { x: c.x + 0.6, y: top + 0.01, z: c.z },
    { colour: '#2a2b2e', weights: [1, 0.8, 0.6] },
  );
  return g;
};

// ---------------------------------------------------------------------------
// Surge and inrush protection
// ---------------------------------------------------------------------------

/**
 * A disc dipped in epoxy standing on edge (varistor, inrush thermistor): the
 * coat's drips down both kinked leads, a value printed on its face.
 */
function dippedDisc(
  cache: GeometryCache,
  def: ComponentDefinition,
  p: {
    key: string;
    /** Overall diameter and thickness with the coat (mm). */
    dia: number;
    thick: number;
    /** Lead spacing where the leads leave the coat, and their diameter (mm). */
    spacing: number;
    lead: number;
    body: Material;
    text: readonly string[];
    ink: string;
  },
): Group {
  const g = new Group();
  const a = spot(def, '1');
  const b = spot(def, '2');
  const cx = (a.x + b.x) / 2;
  const R = p.dia / 2;
  const round = Math.min(p.thick * 0.42, R * 0.3);
  const r0 = R - round;
  const half = p.spacing / 2;
  // How far below the centre the coat's outline is at the leads, and its drips there.
  const drip = 0.9;
  const low = Math.sqrt(Math.max(0, r0 * r0 - half * half));
  const cy = 3.1 + low + round + drip * 0.4;
  g.add(
    mesh(
      cache.part(`${p.key}:body:${p.thick}`, () => {
        const outline = withDrips(roundedOutline(r0, r0, r0, 0.2), r0, [
          { x: -half, depth: drip, width: 0.9 },
          { x: half, depth: drip, width: 0.9 },
        ]);
        const geo = pillow(outline, p.thick, round);
        geo.translate(cx, cy, 0);
        return geo;
      }),
      p.body,
      'body',
    ),
  );
  for (const [pin, hole, side] of [
    ['1', a, -1],
    ['2', b, 1],
  ] as const)
    g.add(
      lead(
        cache,
        p.key,
        pin,
        kinkedLeadPoints(hole, side, { x: cx + side * half, y: cy - low + 0.3 }),
        p.lead / 2,
      ),
    );
  ink(
    g,
    `${p.key}:face`,
    p.text,
    { w: r0 * 1.55, h: r0 * 0.95 },
    { x: cx, y: cy + 0.2, z: p.thick / 2 + 0.01 },
    { vertical: true, colour: p.ink, weights: [1, 0.55] },
  );
  return g;
}

/** A 10D varistor's thickness (mm): about 3.8 at 18 V, rising to 5.8 at 470 V. */
export const varistorThickness = (volts: number) =>
  Math.round((3.8 + (2 * Math.min(452, Math.max(0, volts - 18))) / 452) * 10) / 10;

/** A 10 mm disc varistor (10D): blue epoxy, thicker for a higher voltage. */
const varistorBuilder: Builder = (cache, settings, def) => {
  const v = Number(settings.varistorVoltage);
  return dippedDisc(cache, def, {
    key: 'varistor',
    dia: 11.5,
    thick: varistorThickness(v),
    spacing: 7.5,
    lead: 0.8,
    body: plastic(0x1f5fa6, 0.4),
    text: [varistorMarking(v), '2347'],
    ink: '#eef1f4',
  });
};

/** A 9 mm inrush thermistor (5D-9 style): black epoxy, its cold resistance printed in white. */
const inrushNtcBuilder: Builder = (cache, settings, def) =>
  dippedDisc(cache, def, {
    key: 'inrush-ntc',
    dia: 10.5,
    thick: 5,
    spacing: 5.0,
    lead: 0.6,
    body: moulded(0x141416, 0.4),
    text: [ntcMarking(Number(settings.resistance)), 'NTC'],
    ink: '#e9eaec',
  });

/**
 * A two-electrode gas discharge tube on radial leads: a light ceramic tube
 * lying along x between nickel end caps, a lead welded under each cap, its
 * spark-over voltage printed round the ceramic.
 */
const gasDischargeTubeBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const a = spot(def, '1');
  const b = spot(def, '2');
  const cx = (a.x + b.x) / 2;
  const half = 3.0;
  const capW = 1.1;
  const rc = 3.8;
  const R = 4.0;
  const cy = 1.25 + R;
  const kit = new Kit();
  kit.add(
    ceramic(0xe4e1da),
    latheX([
      [-half + 0.2, 0],
      [-half + 0.2, rc],
      [half - 0.2, rc],
      [half - 0.2, 0],
    ]),
    { x: cx, y: cy },
  );
  // The +x cap's profile, [x, radius] with x rising along its outside; the −x cap mirrors it.
  const capProfile: [number, number][] = [
    [half - capW, rc + 0.04],
    [half - capW + 0.06, R],
    [half - 0.35, R],
    ...arcPoints(half - 0.35, R - 0.35, 0.35, Math.PI / 2, 0, 8).slice(1),
    [half, 0],
  ];
  kit.add(nickel(), latheX(capProfile, 64), { x: cx, y: cy });
  kit.add(nickel(), latheX(capProfile.map(([x, r]) => [-x, r] as [number, number]).reverse(), 64), {
    x: cx,
    y: cy,
  });
  // The weld under each cap.
  for (const hole of [a, b]) {
    const weld = new SphereGeometry(0.55, 20, 12);
    weld.scale(1.2, 0.6, 1);
    kit.add(tin(), weld, { x: hole.x, y: cy - R + 0.08 });
  }
  kit.into(g, cache, 'gdt', 'body');
  for (const [pin, hole] of [
    ['1', a],
    ['2', b],
  ] as const)
    g.add(
      lead(
        cache,
        'gdt',
        pin,
        [
          [hole.x, D, 0],
          [hole.x, 0, 0],
          [hole.x, cy - R + 0.35, 0],
        ],
        0.4,
      ),
    );
  wrapInk(
    g,
    'gdt',
    [String(Number(settings.sparkoverVoltage)), 'G2 47'],
    { r: rc + 0.01, len: 2 * (half - capW) - 0.3, angle: -0.45, span: 1.7 },
    { x: cx, y: cy, z: 0 },
    { colour: '#2a2b2d', weights: [1, 0.55] },
  );
  return g;
};

// ---------------------------------------------------------------------------
// Resistor network
// ---------------------------------------------------------------------------

/**
 * A SIP-9 bussed resistor array: a flat conformal-coated body whose coat runs
 * a little down each flat pin, the common pin's dot and its value printed on
 * the front.
 */
const sipResistorArrayBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const c = centreOf(def);
  const round = 0.75;
  const hw = 11.2 - round;
  const hh = 2.5 - round;
  const cy = 0.95 + 2.5;
  const thick = 2.5;
  const xs = def.pins.map((p) => p.offset.x * P - c.x);
  g.add(
    mesh(
      cache.part('sip9:body', () => {
        const outline = withDrips(
          roundedOutline(hw, hh, 0.6, 0.15),
          hh,
          xs.map((x) => ({ x, depth: 0.3, width: 0.45 })),
        );
        const geo = pillow(outline, thick, round);
        geo.translate(c.x, cy, c.z);
        return geo;
      }),
      plastic(0xd6ae3e, 0.45),
      'body',
    ),
  );
  // Flat pins: 0.5 × 0.25 mm into the Hole, widening to a 1 mm shoulder the body sits on.
  for (const pin of def.pins) {
    const p = spot(def, pin.id);
    g.add(
      mesh(
        cache.part(`sip9:leg-${pin.id}`, () => {
          const shaft = box(0.5, 1.4 - D, 0.25);
          shaft.translate(p.x, D, p.z);
          const shoulder = box(1.0, 1.3, 0.25);
          shoulder.translate(p.x, 0.3, p.z);
          const taper = cylinderY(0.36, 0.3, 4, 0.71);
          taper.rotateY(Math.PI / 4);
          taper.scale(1, 1, 0.25);
          taper.translate(p.x, 0, p.z);
          return mergeGeometries([shaft, shoulder, taper]);
        }),
        tin(),
        `leg-${pin.id}`,
      ),
    );
  }
  const text = sipMarking(Number(settings.resistance));
  const face = paint(
    `sip9:${text}`,
    { w: 2 * hw, h: 2 * hh + 0.4 },
    { x: c.x, y: cy, z: c.z + thick / 2 + 0.01 },
    (ctx, w, h) => {
      const mm = w / (2 * hw);
      // The common pin's dot, over pin 1.
      ctx.fillStyle = '#1d1d1f';
      ctx.beginPath();
      ctx.arc((xs[0]! + hw) * mm, h / 2, 0.45 * mm, 0, Math.PI * 2);
      ctx.fill();
      // The value in the middle, a date code towards the far end.
      ctx.save();
      ctx.translate(w * 0.25, h * 0.08);
      drawLines(ctx, [text], w * 0.5, h * 0.84, { colour: '#1d1d1f', weight: 700 });
      ctx.restore();
      ctx.save();
      ctx.translate(w * 0.76, h * 0.22);
      drawLines(ctx, ['2347'], w * 0.18, h * 0.56, { colour: '#1d1d1f', weight: 500 });
      ctx.restore();
    },
    { vertical: true },
  );
  if (face) g.add(face);
  return g;
};

// ---------------------------------------------------------------------------
// Trimmer and tuning capacitors
// ---------------------------------------------------------------------------

/** Where a capacitance sits in its Setting's range, 0–1. */
function travel(def: ComponentDefinition, settings: Settings): number {
  const s = def.settings.capacitance;
  const min = s && 'min' in s && typeof s.min === 'number' ? s.min : 0;
  const max = s && 'max' in s && typeof s.max === 'number' ? s.max : 1;
  const c = Number(settings.capacitance);
  return Math.min(1, Math.max(0, (c - min) / (max - min || 1)));
}

/** The name of a model's turning part, whose angle shows its Setting. */
export const ROTOR = 'rotor';

/**
 * A 5 mm ceramic trimmer capacitor: a brown moulded base, a white ceramic
 * stator and a plated rotor with a screwdriver slot, turned half a turn from
 * least to most capacitance, on two formed leads.
 */
const trimmerCapacitorBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const a = spot(def, '1');
  const b = spot(def, '2');
  const cx = (a.x + b.x) / 2;
  const w = 5.0;
  const d = 4.5;
  const base = 0.5;
  const bodyH = 1.6;
  const kit = new Kit();
  kit.add(plastic(0x6e3b22, 0.5), roundedBox(w, bodyH, d, 0.45, 0.2), { x: cx, y: base });
  // The ejector-pin mark on the base's top and the moulding's parting line round it.
  kit.add(plastic(0x5f321c, 0.55), cylinderY(0.35, 0.02, 24), {
    x: cx + 1.8,
    y: base + bodyH,
    z: 1.55,
  });
  kit.add(ceramic(0xece7dc), cylinderY(2.15, 0.45, 64), { x: cx, y: base + bodyH });
  // The spring contact from the rotor to lead 1.
  const strap = box(1.6, 0.12, 0.9);
  kit.add(tin(), strap, { x: cx - 1.9, y: base + bodyH + 0.45, z: -1.6 });
  kit.into(g, cache, 'trimmer', 'body');
  const rotorKit = new Kit();
  const top = base + bodyH + 0.45;
  rotorKit.add(tin(), cylinderY(1.75, 0.5, 64), { y: 0 });
  rotorKit.add(cavity(), box(3.0, 0.06, 0.5), { y: 0.47 });
  // The pointer notch at one end of the slot.
  rotorKit.add(cavity(), cylinderY(0.22, 0.06, 16), { x: 1.35, y: 0.47 });
  const rotor = rotorKit.group(cache, 'trimmer:rotor', ROTOR);
  rotor.name = ROTOR;
  rotor.position.set(cx, top, 0);
  rotor.rotation.y = -travel(def, settings) * Math.PI;
  g.add(rotor);
  for (const [pin, hole, side] of [
    ['1', a, -1],
    ['2', b, 1],
  ] as const)
    g.add(
      lead(
        cache,
        'trimmer',
        pin,
        [
          [hole.x, D, 0],
          [hole.x, 0.4, 0],
          [hole.x, base + 0.5, 0],
          [hole.x - side * 0.7, base + 0.75, 0],
        ],
        0.3,
      ),
    );
  return g;
};

/** The tuning capacitor's sizes (mm). */
const TUNING = {
  w: 20,
  h: 17.6,
  plateT: 0.8,
  shaftY: 9.4,
  front: -1.2,
  len: 17.2,
  rotorR: 7.4,
  statorR: 8.6,
  hub: 3.2,
  shaftR: 3,
  plates: 13,
} as const;

/**
 * A single-gang air-spaced tuning capacitor (AM radio style): an aluminium
 * frame of two end plates and tie bars, stator plates on two rods insulated
 * from the frame, interleaved half-disc rotor plates on a brass shaft whose
 * flatted end sticks out of the front. The rotor turns into the stator as the
 * capacitance rises: fully meshed at the most.
 */
const tuningCapacitorBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const t = TUNING;
  const a = spot(def, '1');
  const b = spot(def, '2');
  const cx = (a.x + b.x) / 2;
  const alu = brushed(0xc9cdd2, 0.32);
  const kit = new Kit();
  // The end plates, with a hole for the shaft.
  const endPlate = () => {
    const s = new Shape();
    const hw = t.w / 2;
    const r = 1.2;
    s.moveTo(-hw, 0);
    s.lineTo(hw, 0);
    s.lineTo(hw, t.h - r);
    s.absarc(hw - r, t.h - r, r, 0, Math.PI / 2, false);
    s.lineTo(-hw + r, t.h);
    s.absarc(-hw + r, t.h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(-hw, 0);
    const hole = new Path();
    hole.absarc(0, t.shaftY, 2.2, 0, Math.PI * 2, true);
    s.holes.push(hole);
    return plate(s, t.plateT, 32);
  };
  kit.add(alu, endPlate(), { x: cx, z: t.front - t.plateT / 2 });
  kit.add(alu, endPlate(), { x: cx, z: t.front - t.len - t.plateT / 2 });
  // Tie bars at the corners.
  for (const [x, y] of [
    [-8.6, 0.4],
    [8.6, 0.4],
    [-8.6, t.h - 1.8],
    [8.6, t.h - 1.8],
  ] as const) {
    const bar = box(1.4, 1.4, t.len);
    kit.add(alu, bar, { x: cx + x, y, z: t.front - t.len / 2 });
  }
  // Stator plates: lower half-annuli on two rods.
  const statorShape = () => {
    const s = new Shape();
    s.moveTo(-t.statorR, 0);
    s.absarc(0, 0, t.statorR, Math.PI, Math.PI * 2, false);
    s.lineTo(t.hub + 0.6, 0);
    s.absarc(0, 0, t.hub + 0.6, Math.PI * 2, Math.PI, true);
    s.lineTo(-t.statorR, 0);
    return s;
  };
  const z0 = t.front - 1.4;
  const pitch = (t.len - 2.8) / (t.plates - 1);
  const plateT = 0.3;
  for (let i = 1; i < t.plates; i += 2) {
    const p = plate(statorShape(), plateT, 48);
    kit.add(alu, p, { x: cx, y: t.shaftY, z: z0 - i * pitch - plateT / 2 });
  }
  const rodAt = (s: number) => ({
    x: cx + s * Math.SQRT1_2 * 8,
    y: t.shaftY - Math.SQRT1_2 * 8,
  });
  for (const s of [-1, 1]) {
    const r = rodAt(s);
    const rod = new CylinderGeometry(0.6, 0.6, t.len + 1.7, 20);
    rod.rotateX(Math.PI / 2);
    kit.add(tin(), rod, { x: r.x, y: r.y, z: t.front - t.len / 2 + 0.45 });
    // Ceramic bushes insulating the rods from the back plate.
    const bush = new CylinderGeometry(1.25, 1.25, 1.6, 32);
    bush.rotateX(Math.PI / 2);
    kit.add(ceramic(0xeae5d9), bush, { x: r.x, y: r.y, z: t.front - t.len });
  }
  // The ceramic insulator bar on the front plate, holding both stator rods.
  kit.add(ceramic(0xeae5d9), roundedBox(14.4, 2.3, 0.7, 0.3, 0.15), {
    x: cx,
    y: rodAt(1).y - 1.15,
    z: t.front + t.plateT / 2 + 0.35,
  });
  // The shaft's threaded bush and nut on the front plate.
  const bushing = new CylinderGeometry(4.2, 4.2, 1.8, 6);
  bushing.rotateX(Math.PI / 2);
  kit.add(nickel(), bushing, { x: cx, y: t.shaftY, z: t.front + t.plateT / 2 + 0.9 });
  const thread = new CylinderGeometry(3.6, 3.6, 1.2, 48);
  thread.rotateX(Math.PI / 2);
  kit.add(brass(), thread, { x: cx, y: t.shaftY, z: t.front + t.plateT / 2 + 2.4 });
  kit.into(g, cache, 'tuning-cap', 'body');

  // The rotor: half-disc plates on the shaft, the shaft's flatted front end.
  const rotorKit = new Kit();
  const rotorShape = () => {
    const s = new Shape();
    s.moveTo(-t.rotorR, 0);
    s.absarc(0, 0, t.rotorR, Math.PI, Math.PI * 2, false);
    s.lineTo(t.hub, 0);
    s.absarc(0, 0, t.hub, 0, Math.PI, false);
    s.lineTo(-t.rotorR, 0);
    return s;
  };
  for (let i = 0; i < t.plates; i += 2)
    rotorKit.add(alu, plate(rotorShape(), plateT, 48), { z: z0 - i * pitch - plateT / 2 });
  const spindle = new CylinderGeometry(2, 2, t.len + 1.2, 40);
  spindle.rotateX(Math.PI / 2);
  rotorKit.add(brass(), spindle, { z: t.front - t.len / 2 });
  const flatted = new Shape();
  const flatY = 1.9;
  const fa = Math.asin(flatY / t.shaftR);
  flatted.moveTo(Math.cos(fa) * t.shaftR, flatY);
  flatted.absarc(0, 0, t.shaftR, fa, Math.PI - fa, true);
  flatted.lineTo(Math.cos(fa) * t.shaftR, flatY);
  const stubLen = 7.5;
  const stub = plate(flatted, stubLen, 48);
  rotorKit.add(brass(), stub, { z: t.front + t.plateT / 2 + 3.0 });
  const rotor = rotorKit.group(cache, 'tuning-cap:rotor', ROTOR);
  rotor.name = ROTOR;
  rotor.position.set(cx, t.shaftY, 0);
  // Fully meshed (rotor plates down in the stator) at the most capacitance.
  rotor.rotation.z = (1 - travel(def, settings)) * Math.PI;
  g.add(rotor);

  // The stator's tag from its left rod, and the frame's (rotor's) tag off the front plate.
  const rod = rodAt(-1);
  g.add(
    lead(
      cache,
      'tuning-cap',
      '1',
      [
        [a.x, D, a.z],
        [a.x, 0.9, a.z],
        [a.x + (rod.x - a.x) * 0.6, rod.y - 1.1, a.z - 0.05],
        [rod.x, rod.y, t.front + t.plateT / 2 + 0.75],
      ],
      0.4,
      brass(),
    ),
  );
  g.add(
    lead(
      cache,
      'tuning-cap',
      '2',
      [
        [b.x, D, b.z],
        [b.x, 0.5, b.z],
        [b.x, 1.4, t.front + 0.55],
        [b.x, 2.2, t.front],
      ],
      0.4,
      brass(),
    ),
  );
  return g;
};

// ---------------------------------------------------------------------------
// Choke and transformers
// ---------------------------------------------------------------------------

/** A sign-keeping power: rounds a circle towards a square for `e` < 1. */
const spow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;

/**
 * A through-hole common-mode choke: a dark ferrite toroid lying on a moulded
 * base with a divider through its hole, one enamelled copper winding on each
 * half (1–2 on the left, 3–4 on the right), their ends down to the base's
 * four pins.
 */
const commonModeChokeBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const c = centreOf(def);
  const baseH = 2.2;
  const feet = 0.4;
  const od = 12.5;
  const id = 7.5;
  const ch = 5;
  const wireR = 0.28;
  const coreY = feet + baseH + 0.7;
  const kit = new Kit();
  const base = moulded(0x1f1f22, 0.55);
  kit.add(base, roundedBox(13.4, baseH, 13.4, 1.2, 0.3), { x: c.x, y: feet, z: c.z });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      kit.add(base, cylinderY(0.7, feet + 0.05, 20), {
        x: c.x + sx * 5.6,
        z: c.z + sz * 5.6,
      });
  // Ejector-pin marks on the base's top, in the corners the toroid leaves clear.
  for (const sx of [-1, 1])
    kit.add(moulded(0x18181a, 0.6), cylinderY(0.45, 0.02, 24), {
      x: c.x + sx * 5.5,
      y: feet + baseH,
      z: c.z + 5.5,
    });
  // The divider through the toroid's hole, keeping the windings apart.
  kit.add(base, roundedBox(0.9, ch + 1.2, id - 1.2, 0.2, 0.15), {
    x: c.x,
    y: feet + baseH,
    z: c.z,
  });
  // The ferrite core: a rounded-rectangle section lathed round y.
  const ri = id / 2;
  const ro = od / 2;
  const e = 0.5;
  const core = latheY(
    [
      [ri + e, 0],
      [ro - e, 0],
      ...arcPoints(ro - e, e, e, -Math.PI / 2, 0, 5).slice(1),
      [ro, ch - e],
      ...arcPoints(ro - e, ch - e, e, 0, Math.PI / 2, 5).slice(1),
      [ri + e, ch],
      ...arcPoints(ri + e, ch - e, e, Math.PI / 2, Math.PI, 5).slice(1),
      [ri, e],
      ...arcPoints(ri + e, e, e, Math.PI, Math.PI * 1.5, 5).slice(1),
    ],
    72,
  );
  kit.add(moulded(0x2b2c2f, 0.5), core, { x: c.x, y: coreY, z: c.z });
  // Each winding: a helix of close turns round the core's section, over half the ring.
  const Rc = (ri + ro) / 2;
  const ra = (ro - ri) / 2 + wireR + 0.02;
  const rb = ch / 2 + wireR + 0.02;
  const turns = 11;
  const gap = (28 * Math.PI) / 180;
  const pointAt = (phi: number, psi: number) => {
    const radial = Rc + ra * spow(Math.cos(psi), 0.45);
    return new Vector3(
      c.x + radial * Math.cos(phi),
      coreY + ch / 2 + rb * spow(Math.sin(psi), 0.45),
      c.z - radial * Math.sin(phi),
    );
  };
  const ends: Vector3[][] = [];
  for (const [from, to] of [
    [Math.PI / 2 + gap, (Math.PI * 3) / 2 - gap],
    [-Math.PI / 2 + gap, Math.PI / 2 - gap],
  ] as const) {
    const n = turns * 32;
    const pts: Vector3[] = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      pts.push(pointAt(from + (to - from) * s, -Math.PI / 2 + s * turns * Math.PI * 2));
    }
    const helix = new TubeGeometry(new CatmullRomCurve3(pts), n, wireR, 6, false);
    kit.add(copper(), helix);
    ends.push([pts[0]!, pts[n]!]);
  }
  // Each winding's ends down the outside to their pins' tops.
  const pinTop = feet + baseH + 0.6;
  const toPin = (from: Vector3, pin: { x: number; z: number }) => {
    const out = wire(
      [
        [from.x, from.y, from.z],
        [from.x + (pin.x - from.x) * 0.5, from.y - 0.4, from.z + (pin.z - from.z) * 0.5],
        [pin.x, pinTop + 0.6, pin.z],
        [pin.x, pinTop - 0.1, pin.z],
      ],
      wireR,
    );
    kit.add(copper(), out);
  };
  // Winding A, on the left: its turns run from the front (pin 1) to the back (pin 2).
  toPin(ends[0]![0]!, spot(def, '2'));
  toPin(ends[0]![1]!, spot(def, '1'));
  toPin(ends[1]![0]!, spot(def, '3'));
  toPin(ends[1]![1]!, spot(def, '4'));
  // Solder on each pin where the wire is wrapped.
  for (const pin of def.pins) {
    const p = spot(def, pin.id);
    kit.add(
      tin(),
      latheY(
        [
          [0, 0],
          [0.75, 0],
          [0.45, 0.5],
          [0, 0.65],
        ],
        24,
      ),
      {
        x: p.x,
        y: feet + baseH - 0.05,
        z: p.z,
      },
    );
  }
  kit.into(g, cache, 'cm-choke', 'body');
  for (const pin of def.pins)
    g.add(straightPin(cache, 'cm-choke', pin.id, spot(def, pin.id), pinTop, 0.35));
  return g;
};

/** An EI-core transformer's sizes (mm). */
interface EiCore {
  readonly key: string;
  /** Lamination width (x) and height (y, E and I together), and the outer leg's width. */
  readonly w: number;
  readonly h: number;
  readonly leg: number;
  /** Stack depth (z) and the lamination pitch. */
  readonly stack: number;
  readonly sheet: number;
  /** The core's bottom above the Board. */
  readonly y0: number;
  /** How far (z, from the middle) the winding bulges out of the stack. */
  readonly bulge: number;
  readonly flange: number;
  readonly wrap: Material;
  readonly bobbin: Material;
  readonly pinR: number;
}

/**
 * An EI-core transformer standing on its bobbin's two rows of pins: a stack
 * of steel laminations (each E and I sheet visible as a fine line), a steel
 * clamp frame over its faces, the bobbin's flanges and pin blocks, and the
 * winding wrapped in tape where it comes out of the core's windows.
 */
function eiTransformer(cache: GeometryCache, def: ComponentDefinition, s: EiCore): Group {
  const g = new Group();
  const c = centreOf(def);
  const zs = def.pins.map((p) => p.offset.z * P);
  const row = (Math.max(...zs) - Math.min(...zs)) / 2;
  const xs = def.pins.map((p) => p.offset.x * P);
  const kit = new Kit();
  const at = { x: c.x, z: c.z };
  // Laminations: E sheets over I sheets, a hair apart, round a dark core showing in the gaps.
  const n = Math.round(s.stack / s.sheet);
  const pitch = s.stack / n;
  const gapY = 0.05;
  for (let i = 0; i < n; i++) {
    const z = c.z - s.stack / 2 + (i + 0.5) * pitch;
    kit.add(steel(), box(s.w, s.leg, pitch * 0.9), { x: c.x, y: s.y0, z });
    kit.add(steel(), box(s.w, s.h - s.leg - gapY, pitch * 0.9), {
      x: c.x,
      y: s.y0 + s.leg + gapY,
      z,
    });
  }
  kit.add(cavity(), box(s.w - 0.1, s.h - 0.1, s.stack - 0.04), { ...at, y: s.y0 + 0.05 });
  // Bobbin flanges in the windows, and its pin blocks out at each row.
  const win = s.w / 2 - s.leg;
  const bottom = s.y0 + s.leg;
  const top = s.y0 + s.h - s.leg;
  kit.add(s.bobbin, roundedBox(2 * win - 0.1, s.flange, 2 * s.bulge + 1.2, 0.4, 0.15), {
    ...at,
    y: bottom,
  });
  kit.add(s.bobbin, roundedBox(2 * win - 0.1, s.flange, 2 * s.bulge + 1.2, 0.4, 0.15), {
    ...at,
    y: top - s.flange,
  });
  const blockW = Math.max(2 * win - 0.1, Math.max(...xs) - Math.min(...xs) + 3.2);
  const blockD = Math.min(3.0, 2 * (row - s.bulge) + 1.4);
  for (const side of [-1, 1]) {
    const z = c.z + side * row;
    kit.add(s.bobbin, roundedBox(blockW, bottom + s.flange - 0.5, blockD, 0.35, 0.2), {
      x: c.x,
      y: 0.5,
      z,
    });
    // Its stand-off feet and the ejector-pin mark on its outer face.
    for (const sx of [-1, 1])
      kit.add(s.bobbin, cylinderY(0.5, 0.55, 20), {
        x: c.x + sx * (blockW / 2 - 0.8),
        z,
      });
    const mark = new CylinderGeometry(0.4, 0.4, 0.02, 20);
    mark.rotateX(Math.PI / 2);
    kit.add(moulded(0x101012, 0.6), mark, {
      x: c.x,
      y: 0.5 + (bottom + s.flange - 0.5) / 2,
      z: z + side * (blockD / 2 + 0.01),
    });
  }
  // The winding, taped, out of both faces of the stack.
  const windH = top - bottom - 2 * s.flange - 0.1;
  kit.add(s.wrap, roundedBox(2 * win - 0.5, windH, 2 * s.bulge, Math.min(2, win * 0.4), 0.5), {
    ...at,
    y: bottom + s.flange + 0.05,
  });
  // The clamp frame over each face of the stack: a steel plate with the winding's window cut out.
  const frame = () => {
    const sh = new Shape();
    const hw = s.w / 2 + 0.3;
    sh.moveTo(-hw, s.y0 - 0.2);
    sh.lineTo(hw, s.y0 - 0.2);
    sh.lineTo(hw, s.y0 + s.h + 0.2);
    sh.lineTo(-hw, s.y0 + s.h + 0.2);
    sh.lineTo(-hw, s.y0 - 0.2);
    const hole = new Path();
    hole.moveTo(-win - 0.15, bottom - 0.25);
    hole.lineTo(-win - 0.15, top + 0.25);
    hole.lineTo(win + 0.15, top + 0.25);
    hole.lineTo(win + 0.15, bottom - 0.25);
    hole.lineTo(-win - 0.15, bottom - 0.25);
    sh.holes.push(hole);
    return plate(sh, 0.45, 4);
  };
  const clamp = brushed(0x9aa0a6, 0.3);
  kit.add(clamp, frame(), { x: c.x, z: c.z + s.stack / 2 });
  kit.add(clamp, frame(), { x: c.x, z: c.z - s.stack / 2 - 0.45 });
  kit.into(g, cache, s.key, 'body');
  for (const pin of def.pins)
    g.add(straightPin(cache, s.key, pin.id, spot(def, pin.id), 1.4, s.pinR));
  return g;
}

/**
 * A PCB-mount EI-30 centre-tapped transformer: open frame, laminated core,
 * yellow-taped winding with its white rating sticker, in a steel clamp frame.
 */
const centreTapTransformerBuilder: Builder = (cache, settings, def) => {
  const s: EiCore = {
    key: 'ei30',
    w: 30,
    h: 25,
    leg: 5,
    stack: 12.5,
    sheet: 0.5,
    y0: 0.8,
    bulge: 9.6,
    flange: 1.2,
    wrap: plastic(0xe9c64a, 0.42),
    bobbin: moulded(0x1d1d20, 0.5),
    pinR: 0.45,
  };
  const g = eiTransformer(cache, def, s);
  const c = centreOf(def);
  const lines = transformerLabel(
    Number(settings.primaryVoltage),
    Number(settings.secondaryVoltage),
  );
  const y = s.y0 + s.h / 2;
  const sticker = paint(
    `ei30:${lines.join('|')}`,
    { w: 15, h: 9.5 },
    { x: c.x, y, z: c.z + s.bulge + 0.01 },
    (ctx, w, h) => {
      ctx.fillStyle = '#f4f3ee';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#2a2a2c';
      ctx.lineWidth = Math.max(1, h * 0.02);
      ctx.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1);
      ctx.save();
      ctx.translate(0, h * 0.08);
      drawLines(ctx, ['PRI ' + lines[0]!, 'SEC ' + lines[1]!, '3VA 50/60Hz'], w, h * 0.84, {
        colour: '#1d1d1f',
        weight: 700,
        weights: [1, 1, 0.7],
      });
      ctx.restore();
    },
    { vertical: true },
  );
  if (sticker) g.add(sticker);
  return g;
};

/**
 * A miniature audio output transformer: an EI-14 core in a steel clamp, a red
 * taped winding with its ratio printed, on five pins.
 */
const audioTransformerBuilder: Builder = (cache, _settings, def) => {
  const s: EiCore = {
    key: 'ei14',
    w: 14,
    h: 10,
    leg: 14 / 6,
    stack: 5,
    sheet: 0.35,
    y0: 0.8,
    bulge: 3.7,
    flange: 0.6,
    wrap: plastic(0xb32a2c, 0.45),
    bobbin: moulded(0x1d1d20, 0.5),
    pinR: 0.3,
  };
  const g = eiTransformer(cache, def, s);
  const c = centreOf(def);
  ink(
    g,
    'ei14',
    ['1K:8', '2347'],
    { w: 7.4, h: 3.6 },
    { x: c.x, y: s.y0 + s.h / 2, z: c.z + s.bulge + 0.01 },
    { vertical: true, colour: '#f2efe6', weights: [1, 0.6] },
  );
  return g;
};

export const PASSIVE_PART_BUILDERS: Readonly<Record<string, Builder>> = {
  quartzCrystal: quartzCrystalBuilder,
  watchCrystal: watchCrystalBuilder,
  ceramicResonator: ceramicResonatorBuilder,
  crystalOscillator: crystalOscillatorBuilder,
  varistor: varistorBuilder,
  gasDischargeTube: gasDischargeTubeBuilder,
  inrushNtc: inrushNtcBuilder,
  sipResistorArray: sipResistorArrayBuilder,
  trimmerCapacitor: trimmerCapacitorBuilder,
  tuningCapacitor: tuningCapacitorBuilder,
  commonModeChoke: commonModeChokeBuilder,
  centreTapTransformer: centreTapTransformerBuilder,
  audioTransformer: audioTransformerBuilder,
};
