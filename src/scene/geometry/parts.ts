import {
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Path,
  PlaneGeometry,
  Shape,
  type Material,
  type Mesh,
  type Object3D,
} from 'three/webgpu';
import { PITCH_MM as P } from '../../model';
import {
  cavity,
  ceramic,
  fibreglass,
  goldPlate,
  metal,
  moulded,
  nickel,
  plastic,
  printed,
  solderMask,
  tin,
  translucent,
} from '../materials';
import type { GeometryCache } from './cache';
import { box, canvasTexture, cylinderX, cylinderY, mesh } from './helpers';

/**
 * The parts kit: real electronic packages and hardware, modelled to their
 * datasheet sizes in millimetres — chip packages with their leads, SMD
 * resistors and capacitors, tactile switches, USB sockets, crystals, header
 * pins and sockets. A `Kit` gathers the pieces of one model by material and
 * merges each material's pieces into a single mesh, so a detailed board is
 * still only a handful of draw calls.
 *
 * Every piece stands on y = 0 at (x, z) and can be turned about y; a
 * connector's opening faces +x before turning.
 */

/** Where a piece goes: centre (x, z), base height y, turned `turn` radians about y. */
export interface Place {
  readonly x?: number;
  readonly y?: number;
  readonly z?: number;
  readonly turn?: number;
}

function place(g: BufferGeometry, at: Place): BufferGeometry {
  if (at.turn) g.rotateY(at.turn);
  g.translate(at.x ?? 0, at.y ?? 0, at.z ?? 0);
  return g;
}

/** One non-indexed geometry holding every piece's positions, normals and uvs. */
export function mergeGeometries(geos: readonly BufferGeometry[]): BufferGeometry {
  const parts = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  let count = 0;
  for (const g of parts) count += g.getAttribute('position').count;
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  let offset = 0;
  for (const g of parts) {
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const n = g.getAttribute('position').count;
    position.set(g.getAttribute('position').array as Float32Array, offset * 3);
    normal.set(g.getAttribute('normal').array as Float32Array, offset * 3);
    const uv = g.getAttribute('uv');
    if (uv) uvs.set(uv.array as Float32Array, offset * 2);
    offset += n;
  }
  const out = new BufferGeometry();
  out.setAttribute('position', new BufferAttribute(position, 3));
  out.setAttribute('normal', new BufferAttribute(normal, 3));
  out.setAttribute('uv', new BufferAttribute(uvs, 2));
  out.computeBoundingSphere();
  out.computeBoundingBox();
  return out;
}

/** Pieces of one model gathered by material, merged into one mesh per material. */
export class Kit {
  readonly #parts = new Map<Material, BufferGeometry[]>();

  /** Adds a piece (standing on y = 0 at the origin) at a place. */
  add(material: Material, geometry: BufferGeometry, at: Place = {}): this {
    const list = this.#parts.get(material) ?? [];
    list.push(place(geometry, at));
    this.#parts.set(material, list);
    return this;
  }

  get empty(): boolean {
    return this.#parts.size === 0;
  }

  /** One mesh per material, its geometry cached under `key`. */
  meshes(cache: GeometryCache, key: string, name: string): Mesh[] {
    return [...this.#parts].map(([material, geos]) =>
      mesh(
        cache.part(`${key}:${material.name || material.uuid}`, () => mergeGeometries(geos)),
        material,
        name,
      ),
    );
  }

  /** Adds the meshes to a group, each tagged with `userData` (e.g. a Board feature id). */
  into(
    group: Object3D,
    cache: GeometryCache,
    key: string,
    name: string,
    userData: Record<string, unknown> = {},
  ): Mesh[] {
    const out = this.meshes(cache, key, name);
    for (const m of out) {
      Object.assign(m.userData, userData);
      group.add(m);
    }
    return out;
  }

  /** A group of the meshes. */
  group(cache: GeometryCache, key: string, name: string): Group {
    const g = new Group();
    this.into(g, cache, key, name);
    return g;
  }
}

// ---------------------------------------------------------------------------
// Shapes
// ---------------------------------------------------------------------------

function roundedRect(shape: Shape, w: number, d: number, r: number): Shape {
  const hw = w / 2;
  const hd = d / 2;
  const c = Math.max(0.001, Math.min(r, hw - 0.001, hd - 0.001));
  shape.moveTo(-hw + c, -hd);
  shape.lineTo(hw - c, -hd);
  shape.absarc(hw - c, -hd + c, c, -Math.PI / 2, 0, false);
  shape.lineTo(hw, hd - c);
  shape.absarc(hw - c, hd - c, c, 0, Math.PI / 2, false);
  shape.lineTo(-hw + c, hd);
  shape.absarc(-hw + c, hd - c, c, Math.PI / 2, Math.PI, false);
  shape.lineTo(-hw, -hd + c);
  shape.absarc(-hw + c, -hd + c, c, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/**
 * A box with rounded vertical edges (radius `r`, seen from above) and a
 * softened top edge, standing on y = 0: a moulded body, a can, a shell.
 */
export function roundedBox(
  w: number,
  h: number,
  d: number,
  r = 0.3,
  bevel = Math.min(r * 0.5, h / 4, 0.25),
): BufferGeometry {
  const b = Math.max(0, Math.min(bevel, h / 2.5, w / 4, d / 4));
  const shape = roundedRect(new Shape(), w - 2 * b, d - 2 * b, Math.max(0.001, r - b));
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(0.001, h - 2 * b),
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: r > 1 ? 8 : 4,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, b, 0);
  return g;
}

/**
 * A tube of rounded-rectangle section running along x (length `len`), e.g. a
 * USB shell seen face on: `w` across z, `h` tall, corner radius `r`, standing on y = 0.
 */
export function roundedBar(len: number, w: number, h: number, r: number): BufferGeometry {
  const shape = roundedRect(new Shape(), w, h, r);
  const g = new ExtrudeGeometry(shape, {
    depth: len,
    bevelEnabled: false,
    curveSegments: 6,
  });
  // Shape x → z, shape y → y, extrusion → x.
  g.rotateY(Math.PI / 2);
  g.translate(-len / 2, h / 2, 0);
  return g;
}

// ---------------------------------------------------------------------------
// Leads
// ---------------------------------------------------------------------------

/**
 * A gull-wing lead running out along +x from x = 0: out of the body at height
 * `exit`, down to the board and along it in a foot, `len` long in all.
 */
function gullWing(len: number, width: number, exit: number, thick = 0.15): BufferGeometry[] {
  const shoulder = len * 0.38;
  const out = box(shoulder, thick, width);
  out.translate(shoulder / 2, exit - thick / 2, 0);
  const drop = box(thick, exit, width);
  drop.translate(shoulder - thick / 2, 0, 0);
  const foot = box(len - shoulder + thick, thick, width);
  foot.translate(shoulder - thick + (len - shoulder + thick) / 2, 0, 0);
  return [out, drop, foot];
}

/** Gull-wing leads in a row along an edge, turned to face out from the body. */
function leadRow(
  kit: Kit,
  material: Material,
  n: number,
  pitch: number,
  edge: number,
  turn: number,
  lead: { len: number; width: number; exit: number },
  at: Place,
): void {
  for (let i = 0; i < n; i++) {
    const along = (i - (n - 1) / 2) * pitch;
    for (const g of gullWing(lead.len, lead.width, lead.exit)) {
      g.translate(edge, 0, along);
      g.rotateY(turn);
      kit.add(material, g, at);
    }
  }
}

// ---------------------------------------------------------------------------
// Chip packages
// ---------------------------------------------------------------------------

export interface GullPackage {
  /** Body size: `w` along x, `d` along z, `h` tall (mm). */
  readonly w: number;
  readonly d: number;
  readonly h: number;
  /** Leads on each long (±z) edge, spread along x. */
  readonly alongX: number;
  /** Leads on each short (±x) edge, spread along z (0 for an SOIC). */
  readonly alongZ?: number;
  readonly pitch: number;
  /** How far each lead reaches out from the body (mm). */
  readonly lead?: number;
  readonly leadWidth?: number;
  /** Body colour; moulded black by default. */
  readonly body?: Material;
}

/**
 * A gull-wing chip package: QFP/LQFP/TQFP when it has leads on all four
 * edges, SOIC/SSOP/TSSOP when only on two, with a pin-1 dimple.
 */
export function gullPackage(kit: Kit, p: GullPackage, at: Place = {}): Kit {
  const standoff = 0.1;
  const body = roundedBox(p.w, p.h, p.d, 0.18, 0.12);
  body.translate(0, standoff, 0);
  kit.add(p.body ?? moulded(), body, at);
  const lead = {
    len: p.lead ?? 1,
    width: p.leadWidth ?? Math.min(0.45, p.pitch * 0.45),
    exit: standoff + p.h * 0.42,
  };
  const leadMat = tin();
  const sides: [number, number, number][] = [
    [p.alongX, p.d / 2, -Math.PI / 2],
    [p.alongX, p.d / 2, Math.PI / 2],
  ];
  if (p.alongZ) sides.push([p.alongZ, p.w / 2, 0], [p.alongZ, p.w / 2, Math.PI]);
  for (const [n, edge, turn] of sides) leadRow(kit, leadMat, n, p.pitch, edge, turn, lead, at);
  // Pin 1: a shallow round dimple by the first lead.
  const dot = cylinderY(Math.min(0.5, p.d * 0.09), 0.02, 16);
  dot.translate(
    -p.w / 2 + Math.min(1.2, p.w * 0.16),
    standoff + p.h,
    p.d / 2 - Math.min(1.2, p.d * 0.2),
  );
  kit.add(plastic(0x0b0b0c, 0.35), dot, at);
  return kit;
}

/** A leadless (QFN/DFN) package: a flat body with tinned pads showing at its edges. */
export function qfn(
  kit: Kit,
  p: { w: number; d: number; h: number; perSide: number; pitch: number; body?: Material },
  at: Place = {},
): Kit {
  kit.add(p.body ?? moulded(), roundedBox(p.w, p.h, p.d, 0.12, 0.06), at);
  const pad = tin();
  for (let i = 0; i < p.perSide; i++) {
    const along = (i - (p.perSide - 1) / 2) * p.pitch;
    for (const [x, z, w, d] of [
      [along, p.d / 2, p.pitch * 0.5, 0.5],
      [along, -p.d / 2, p.pitch * 0.5, 0.5],
      [p.w / 2, along, 0.5, p.pitch * 0.5],
      [-p.w / 2, along, 0.5, p.pitch * 0.5],
    ] as const) {
      const g = box(w, 0.2, d);
      g.translate(x, 0, z);
      kit.add(pad, g, at);
    }
  }
  const dot = cylinderY(Math.min(0.35, p.w * 0.06), 0.02, 12);
  dot.translate(-p.w / 2 + 0.8, p.h, p.d / 2 - 0.8);
  kit.add(plastic(0x0b0b0c, 0.35), dot, at);
  return kit;
}

/**
 * A through-hole DIP: a moulded body on stand-off shoulders, its notch and
 * pin-1 dimple at -x, and legs `below` mm down into the holes.
 */
export function dip(
  kit: Kit,
  p: { pins: number; row?: number; h?: number; below?: number; body?: Material; standoff?: number },
  at: Place = {},
): Kit {
  const pitch = 2.54;
  const row = p.row ?? 7.62;
  const per = p.pins / 2;
  // Body length from the MS-001 drawing where it has one (#310).
  const len = dipLength(p.pins, row);
  const width = row - 1.27;
  const h = p.h ?? 3.3;
  const standoff = p.standoff ?? 0.6;
  const below = p.below ?? 0;
  const parting = h * 0.38;
  const body = dipBody({ len, w: width, h, parting, notch: Math.min(0.75, width * 0.12) });
  body.translate(0, standoff, 0);
  kit.add(p.body ?? moulded(), body, at);
  // The pin-1 dimple, and an ejector-pin mark at the far end.
  const dimple = cylinderY(0.45, 0.02, 24);
  dimple.translate(-len / 2 + 1.5, standoff + h, width / 2 - 1.2);
  kit.add(plastic(0x0a0a0b, 0.3), dimple, at);
  const ejector = cylinderY(0.6, 0.01, 24);
  ejector.translate(len / 2 - 1.6, standoff + h, -width / 2 + 1.3);
  kit.add(moulded(0x232326, 0.75), ejector, at);
  const leg = tin();
  for (let i = 0; i < per; i++) {
    const x = (i - (per - 1) / 2) * pitch;
    for (const side of [-1, 1]) {
      const g = dipLeadGeometry({
        x,
        z: (side * row) / 2,
        edge: (side * width) / 2,
        exitY: standoff + parting,
        below,
        seat: Math.min(DIP_MS001.seat, standoff * 0.6),
      });
      kit.add(leg, g, at);
    }
  }
  return kit;
}

/** A SOT-223 regulator: body, its wide tab on one side and three legs on the other. */
export function sot223(kit: Kit, at: Place = {}): Kit {
  const body = roundedBox(6.5, 1.6, 3.5, 0.15, 0.1);
  body.translate(0, 0.08, 0);
  kit.add(moulded(), body, at);
  const lead = tin();
  for (const g of gullWing(1.6, 3, 0.8)) {
    g.translate(1.75, 0, 0);
    g.rotateY(-Math.PI / 2);
    kit.add(lead, g, at);
  }
  for (const x of [-2.3, 0, 2.3])
    for (const g of gullWing(1.6, 0.7, 0.8)) {
      g.translate(1.75, 0, x);
      g.rotateY(Math.PI / 2);
      kit.add(lead, g, at);
    }
  return kit;
}

/** A SOT-23 transistor or regulator: a tiny body, two legs one side and one the other. */
export function sot23(kit: Kit, at: Place = {}): Kit {
  const body = roundedBox(2.9, 1, 1.3, 0.1, 0.06);
  body.translate(0, 0.05, 0);
  kit.add(moulded(), body, at);
  const lead = tin();
  for (const [x, side] of [
    [-0.95, 1],
    [0.95, 1],
    [0, -1],
  ] as const)
    for (const g of gullWing(0.6, 0.4, 0.5, 0.1)) {
      g.translate(0.65, 0, -x * side);
      g.rotateY(side > 0 ? -Math.PI / 2 : Math.PI / 2);
      kit.add(lead, g, at);
    }
  return kit;
}

// ---------------------------------------------------------------------------
// Passives
// ---------------------------------------------------------------------------

/** Chip sizes (imperial codes) as length × width × height (mm). */
export const CHIP_SIZES = {
  '0402': [1, 0.5, 0.35],
  '0603': [1.6, 0.8, 0.45],
  '0805': [2, 1.25, 0.5],
  '1206': [3.2, 1.6, 0.55],
} as const;
export type ChipSize = keyof typeof CHIP_SIZES;

/**
 * An SMD chip resistor (black top coat) or capacitor (tan ceramic) with tin
 * end caps, lying along x.
 */
export function chip(kit: Kit, size: ChipSize, kind: 'r' | 'c', at: Place = {}): Kit {
  const [l, w, h] = CHIP_SIZES[size];
  const cap = l * 0.2;
  const body = box(l - 2 * cap + 0.02, h * 0.96, w * 0.98);
  kit.add(kind === 'r' ? moulded(0x18181a, 0.5) : ceramic(0xa88d66), body, at);
  for (const side of [-1, 1]) {
    const end = roundedBox(cap, h, w, 0.05, 0.04);
    end.translate((side * (l - cap)) / 2, 0, 0);
    kit.add(tin(), end, at);
  }
  return kit;
}

/** Scatters small chip parts at fixed spots (x, z, turned?) to fill a board as a real one is. */
export function chips(
  kit: Kit,
  spots: readonly (readonly [number, number, ChipSize, 'r' | 'c', boolean?])[],
  y: number,
): Kit {
  for (const [x, z, size, kind, turned] of spots)
    chip(kit, size, kind, { x, y, z, turn: turned ? Math.PI / 2 : 0 });
  return kit;
}

// ---------------------------------------------------------------------------
// Electromechanical
// ---------------------------------------------------------------------------

/**
 * A tactile switch: a moulded base, a stamped steel top plate and a round
 * plunger (`cap` colour), with four legs.
 */
export function tactile(
  kit: Kit,
  p: { w: number; d: number; h: number; cap?: Material; plunger?: number },
  at: Place = {},
): Kit {
  const baseH = p.h * 0.45;
  kit.add(moulded(0x232325), roundedBox(p.w, baseH, p.d, 0.2, 0.08), at);
  const plate = roundedBox(p.w * 0.96, 0.15, p.d * 0.96, 0.25, 0.05);
  plate.translate(0, baseH, 0);
  kit.add(nickel(), plate, at);
  const r = p.plunger ?? Math.min(p.w, p.d) * 0.3;
  const stem = cylinderY(r, p.h - baseH - 0.15, 24, r * 0.92);
  stem.translate(0, baseH + 0.15, 0);
  kit.add(p.cap ?? moulded(0x2a2a2c, 0.45), stem, at);
  const leg = tin();
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const g = box(0.6, 0.15, 0.9);
      g.translate((sx * p.w) / 2 + sx * 0.25, 0, (sz * p.d) / 2.6);
      kit.add(leg, g, at);
    }
  return kit;
}

/** A Micro-USB socket, opening towards +x: a nickel shell round a dark mouth and tongue. */
export function usbMicro(kit: Kit, at: Place = {}): Kit {
  return usbShell(kit, { len: 5.6, w: 7.5, h: 2.6, r: 0.9 }, at);
}

/** A USB-C socket, opening towards +x: a nickel stadium round a dark mouth and tongue. */
export function usbC(kit: Kit, at: Place = {}): Kit {
  return usbShell(kit, { len: 7.4, w: 8.9, h: 3.2, r: 1.55 }, at);
}

/** A Mini-USB socket, opening towards +x, sized to `len` × `w` × `h`. */
export function usbMini(kit: Kit, p: { len: number; w: number; h: number }, at: Place = {}): Kit {
  return usbShell(kit, { ...p, r: 0.8 }, at);
}

function usbShell(kit: Kit, s: { len: number; w: number; h: number; r: number }, at: Place): Kit {
  kit.add(nickel(), roundedBar(s.len, s.w, s.h, s.r), at);
  const mouth = roundedBar(0.4, s.w - 0.6, s.h - 0.6, Math.max(0.1, s.r - 0.3));
  mouth.translate(s.len / 2 - 0.15, 0.3, 0);
  kit.add(cavity(), mouth, at);
  const tongue = box(0.5, 0.6, s.w * 0.62);
  tongue.translate(s.len / 2 - 0.1, s.h / 2 - 0.3, 0);
  kit.add(moulded(0x202022, 0.4), tongue, at);
  // Solder tabs at the sides.
  for (const side of [-1, 1]) {
    const tab = box(1.2, 0.15, 0.8);
    tab.translate(-s.len * 0.15, 0, side * (s.w / 2 + 0.3));
    kit.add(tin(), tab, at);
  }
  return kit;
}

/**
 * A USB-B socket (an Uno's), opening towards +x: a big nickel box round a
 * square mouth with bevelled top corners and a white tongue.
 */
export function usbB(kit: Kit, p: { len: number; w: number; h: number }, at: Place = {}): Kit {
  kit.add(nickel(), roundedBox(p.len, p.h, p.w, 0.4, 0.3), at);
  const mouth = roundedBar(0.5, p.w * 0.72, p.h * 0.68, 1);
  mouth.translate(p.len / 2 - 0.2, p.h * 0.16, 0);
  kit.add(cavity(), mouth, at);
  const tongue = box(0.6, p.h * 0.26, p.w * 0.38);
  tongue.translate(p.len / 2 - 0.25, p.h * 0.36, 0);
  kit.add(plastic(0xece8de, 0.5), tongue, at);
  // Stamped ribs along the top.
  for (const z of [-p.w * 0.25, p.w * 0.25]) {
    const rib = roundedBox(p.len * 0.6, 0.12, 0.8, 0.3, 0.05);
    rib.translate(-p.len * 0.1, p.h, z);
    kit.add(nickel(), rib, at);
  }
  return kit;
}

/** A barrel (DC) jack, opening towards +x: a moulded body round a round bore and centre pin. */
export function barrelJack(
  kit: Kit,
  p: { len: number; w: number; h: number },
  at: Place = {},
): Kit {
  kit.add(moulded(0x18181a, 0.5), roundedBox(p.len, p.h, p.w, 0.6, 0.4), at);
  const bore = cylinderX(Math.min(p.w, p.h) * 0.33, 0.6, 32);
  bore.translate(p.len / 2 - 0.25, p.h * 0.55, 0);
  kit.add(cavity(), bore, at);
  const pin = cylinderX(0.9, 0.8, 16);
  pin.translate(p.len / 2 - 0.2, p.h * 0.55, 0);
  kit.add(tin(), pin, at);
  const ring = cylinderX(Math.min(p.w, p.h) * 0.4, 0.3, 32);
  ring.translate(p.len / 2, p.h * 0.55, 0);
  kit.add(moulded(0x101012, 0.35), ring, at);
  return kit;
}

/** An HC-49/S crystal: a flat oval nickel can on a dark seal, lying along x. */
export function hc49(kit: Kit, p: { len: number; w: number; h: number }, at: Place = {}): Kit {
  kit.add(moulded(0x1a1a1a, 0.6), roundedBox(p.len, 0.4, p.w, p.w / 2, 0.1), at);
  const can = roundedBox(p.len - 0.3, p.h - 0.4, p.w - 0.3, (p.w - 0.3) / 2, 0.3);
  can.translate(0, 0.4, 0);
  kit.add(nickel(), can, at);
  return kit;
}

/** An SMD crystal or oscillator: a nickel lid on a ceramic base. */
export function smdCrystal(
  kit: Kit,
  p: { len: number; w: number; h: number },
  at: Place = {},
): Kit {
  kit.add(ceramic(0xcbb38c), roundedBox(p.len, p.h * 0.4, p.w, 0.15, 0.05), at);
  const lid = roundedBox(p.len * 0.88, p.h * 0.6, p.w * 0.84, 0.3, 0.08);
  lid.translate(0, p.h * 0.4, 0);
  kit.add(nickel(), lid, at);
  return kit;
}

/** A female header socket strip: a moulded body with a square mouth per Pin, `rows` × `n`. */
export function femaleHeader(
  kit: Kit,
  p: { n: number; rows?: number; h: number; pitch?: number; mouths?: boolean },
  at: Place = {},
): Kit {
  const pitch = p.pitch ?? 2.54;
  const rows = p.rows ?? 1;
  kit.add(moulded(0x141416, 0.55), roundedBox(p.n * pitch, p.h, rows * pitch, 0.12, 0.1), at);
  if (p.mouths === false) return kit;
  for (let i = 0; i < p.n; i++)
    for (let r = 0; r < rows; r++) {
      const mouth = box(1, 0.04, 1);
      mouth.translate((i - (p.n - 1) / 2) * pitch, p.h, (r - (rows - 1) / 2) * pitch);
      kit.add(cavity(), mouth, at);
    }
  return kit;
}

/**
 * Male header pins: a moulded spacer `spacer` mm tall and gold square pins
 * standing `above` mm over the base (and `below` mm under it), with pointed tips.
 */
export function maleHeader(
  kit: Kit,
  p: {
    n: number;
    rows?: number;
    pitch?: number;
    spacer?: number;
    above: number;
    below?: number;
    pin?: Material;
  },
  at: Place = {},
): Kit {
  const pitch = p.pitch ?? 2.54;
  const rows = p.rows ?? 1;
  const spacer = p.spacer ?? 2.5;
  const below = p.below ?? 0;
  if (spacer > 0) {
    for (let i = 0; i < p.n; i++)
      for (let r = 0; r < rows; r++) {
        // Each pin's block, with the moulding's small chamfers.
        const g = roundedBox(pitch - 0.08, spacer, pitch - 0.08, 0.25, 0.12);
        g.translate((i - (p.n - 1) / 2) * pitch, 0, (r - (rows - 1) / 2) * pitch);
        kit.add(moulded(0x141416, 0.5), g, at);
      }
  }
  const metal = p.pin ?? goldPlate();
  for (let i = 0; i < p.n; i++)
    for (let r = 0; r < rows; r++) {
      const x = (i - (p.n - 1) / 2) * pitch;
      const z = (r - (rows - 1) / 2) * pitch;
      const shaft = box(0.64, p.above + below - 0.4, 0.64);
      shaft.translate(x, -below, z);
      const tip = cylinderY(0.45, 0.4, 4, 0.12);
      tip.rotateY(Math.PI / 4);
      tip.translate(x, p.above - 0.4, z);
      kit.add(metal, shaft, at).add(metal, tip, at);
    }
  return kit;
}

/** A moulded jumper cap over two pins, `along` x. */
export function jumperCap(kit: Kit, p: { h?: number; colour?: number }, at: Place = {}): Kit {
  const h = p.h ?? 6;
  kit.add(moulded(p.colour ?? 0x1c1c1e, 0.5), roundedBox(5, h, 2.5, 0.3, 0.2), at);
  return kit;
}

/** A metal RF shield can with a slightly darker folded rim. */
export function shieldCan(kit: Kit, p: { w: number; d: number; h: number }, at: Place = {}): Kit {
  kit.add(nickel(), roundedBox(p.w, p.h, p.d, 0.35, 0.15), at);
  return kit;
}

// ---------------------------------------------------------------------------
// Module boards (moved from bus-devices.ts, #266)
// ---------------------------------------------------------------------------

/** A module's printed circuit board: `w` × `d` (mm), `h` thick, in a solder mask colour. */
export interface ModulePcb {
  readonly w: number;
  readonly d: number;
  readonly h?: number;
  readonly r?: number;
  readonly colour: number;
}

/**
 * A module's printed circuit board, standing on y = 0: a glossy solder mask
 * top and bottom over a glass-fibre core whose pale cut edge shows.
 */
export function modulePcb(kit: Kit, p: ModulePcb, at: Place = {}): Kit {
  const h = p.h ?? 1.6;
  const r = p.r ?? 0.6;
  const skin = 0.05;
  const core = roundedBox(p.w - 0.05, h - 2 * skin + 0.02, p.d - 0.05, r, 0.01);
  core.translate(0, skin - 0.01, 0);
  kit.add(fibreglass(), core, at);
  for (const y of [0, h - skin]) {
    const layer = roundedBox(p.w, skin, p.d, r, 0.01);
    layer.translate(0, y, 0);
    kit.add(solderMask(p.colour), layer, at);
  }
  return kit;
}

/** A plated mounting hole on a board's top at height `y`: a tinned ring round a dark hole. */
export function mountingHole(kit: Kit, x: number, z: number, y: number, radius = 1.6): Kit {
  const ring = cylinderY(radius + 0.65, 0.03, 32);
  ring.translate(x, y, z);
  const hole = cylinderY(radius, 0.045, 32);
  hole.translate(x, y, z);
  return kit.add(tin(), ring).add(cavity(), hole);
}

/** A soldered through-hole joint on a board's top: a tinned pad and the cone of solder round a pin. */
export function solderJoint(kit: Kit, x: number, z: number, y: number, radius = 0.95): Kit {
  const pad = cylinderY(radius, 0.03, 20);
  pad.translate(x, y, z);
  const fillet = cylinderY(radius * 0.8, 0.32, 20, 0.36);
  fillet.translate(x, y, z);
  return kit.add(tin(), pad).add(tin(), fillet);
}

/** Moulded header spacer blocks, one per Pin, under a board (each `h` tall), at (x, z) spots. */
export function headerSpacers(
  kit: Kit,
  spots: readonly (readonly [number, number])[],
  h: number,
): Kit {
  for (const [x, z] of spots) {
    const g = roundedBox(P - 0.08, h, P - 0.08, 0.25, 0.12);
    g.translate(x, 0, z);
    kit.add(moulded(0x141416, 0.5), g);
  }
  return kit;
}

/** Millimetre drawing on a printed plane: `mm(v)` turns millimetres into canvas pixels. */
export type PrintDraw = (ctx: CanvasRenderingContext2D, mm: (v: number) => number) => void;

/**
 * Print on a board (silkscreen, the copper traces under the mask): a canvas
 * `w` × `d` mm drawn with millimetre coordinates from its top-left corner,
 * lying flat at `at` (or, `facing: 'front'`, standing in x–y facing +z).
 * Null without a DOM (unit tests).
 */
export function pcbPrint(
  key: string,
  size: { readonly w: number; readonly d: number },
  at: { readonly x: number; readonly y: number; readonly z: number },
  draw: PrintDraw,
  facing: 'up' | 'front' = 'up',
): Object3D | null {
  const scale = Math.min(40, 2048 / Math.max(size.w, size.d));
  const tex = canvasTexture(Math.round(size.w * scale), Math.round(size.d * scale), (ctx) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    draw(ctx, (v) => v * scale);
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(size.w, size.d);
  if (facing === 'up') geo.rotateX(-Math.PI / 2);
  geo.translate(at.x, at.y, at.z);
  const plane = mesh(geo, printed(tex, `print:${key}`), 'marking');
  plane.castShadow = false;
  plane.receiveShadow = false;
  plane.renderOrder = 1;
  return plane;
}

/** Silkscreen white. */
export const SILK = '#f4f4f0';

/** Centred silkscreen text at (x, y) mm, `size` mm tall. */
export function silkText(
  ctx: CanvasRenderingContext2D,
  mm: (v: number) => number,
  text: string,
  x: number,
  y: number,
  size = 1.1,
  colour = SILK,
): void {
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(mm(size))}px "Inter", system-ui, sans-serif`;
  ctx.fillText(text, mm(x), mm(y));
}

// ---------------------------------------------------------------------------
// Copper, markings and lot codes (#266, ADR-0101)
// ---------------------------------------------------------------------------

/** A small seeded random generator (mulberry32), so a model looks the same every time. */
export function seeded(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A plausible date and lot code for a part's marking, the same for the same
 * seed: a year-and-week code (`2234`) and a three-character lot (`A7K`).
 */
export function lotCode(seed: string): { readonly date: string; readonly lot: string } {
  const r = seeded(`lot:${seed}`);
  const year = 19 + Math.floor(r() * 6);
  const week = 1 + Math.floor(r() * 52);
  const letters = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  const pick = () => letters[Math.floor(r() * letters.length)]!;
  const digit = () => String(Math.floor(r() * 10));
  return { date: `${year}${String(week).padStart(2, '0')}`, lot: `${pick()}${digit()}${pick()}` };
}

/** A copper trace's colour seen through a solder mask of `mask`: the mask, a little lighter. */
export function traceColour(mask: number, lift = 0.22): string {
  const ch = (shift: number) => {
    const c = (mask >> shift) & 0xff;
    return Math.round(c + (255 - c) * lift);
  };
  return `rgba(${ch(16)}, ${ch(8)}, ${ch(0)}, 0.55)`;
}

export interface CopperArt {
  /** The board's size (mm), drawn from its top-left corner. */
  readonly w: number;
  readonly d: number;
  /** The solder mask colour the copper shows through. */
  readonly mask: number;
  /** Seed for the routing, so a board looks the same every time. */
  readonly seed: string;
  /** Pads (mm from the top-left) that traces join, in pairs or chains. */
  readonly nets?: readonly (readonly (readonly [number, number])[])[];
  /** How many stitching vias to scatter, clear of `keepOut` (default: one per 40 mm²). */
  readonly vias?: number;
  /** Rectangles (x, y, w, h mm) kept clear of scattered vias: parts, pads, text. */
  readonly keepOut?: readonly (readonly [number, number, number, number])[];
  /** Trace width (mm), 0.25 by default. */
  readonly width?: number;
}

/**
 * Draws a module's copper under the solder mask onto a `pcbPrint` canvas:
 * each net routed as 45°-cornered traces from pad to pad, with tented vias
 * where traces change layer, and stitching vias scattered clear of the parts.
 * Copper shows through the mask as a slightly lighter shade of it.
 */
export function copperArt(
  ctx: CanvasRenderingContext2D,
  mm: (v: number) => number,
  a: CopperArt,
): void {
  const r = seeded(`copper:${a.seed}`);
  const trace = traceColour(a.mask);
  const via = (x: number, y: number) => {
    ctx.fillStyle = traceColour(a.mask, 0.35);
    ctx.beginPath();
    ctx.arc(mm(x), mm(y), mm(0.42), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(10, 10, 12, 0.55)';
    ctx.beginPath();
    ctx.arc(mm(x), mm(y), mm(0.18), 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.strokeStyle = trace;
  ctx.lineWidth = mm(a.width ?? 0.25);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const net of a.nets ?? []) {
    for (let i = 1; i < net.length; i++) {
      const [x0, y0] = net[i - 1]!;
      const [x1, y1] = net[i]!;
      // Out along the longer axis, a 45° jog, then straight in.
      const dx = x1 - x0;
      const dy = y1 - y0;
      const jog = Math.min(Math.abs(dx), Math.abs(dy));
      ctx.beginPath();
      ctx.moveTo(mm(x0), mm(y0));
      if (Math.abs(dx) >= Math.abs(dy)) {
        const run = (Math.abs(dx) - jog) / 2;
        const mx = x0 + Math.sign(dx) * run;
        ctx.lineTo(mm(mx), mm(y0));
        ctx.lineTo(mm(mx + Math.sign(dx) * jog), mm(y1));
      } else {
        const run = (Math.abs(dy) - jog) / 2;
        const my = y0 + Math.sign(dy) * run;
        ctx.lineTo(mm(x0), mm(my));
        ctx.lineTo(mm(x1), mm(my + Math.sign(dy) * jog));
      }
      ctx.lineTo(mm(x1), mm(y1));
      ctx.stroke();
      if (net.length > 2 && i < net.length - 1 && r() < 0.35) via(x1, y1);
    }
  }
  const clear = (x: number, y: number) =>
    x > 1 &&
    y > 1 &&
    x < a.w - 1 &&
    y < a.d - 1 &&
    !(a.keepOut ?? []).some(
      ([kx, ky, kw, kh]) => x > kx - 0.6 && x < kx + kw + 0.6 && y > ky - 0.6 && y < ky + kh + 0.6,
    );
  const count = a.vias ?? Math.round((a.w * a.d) / 40);
  for (let i = 0, tries = 0; i < count && tries < count * 20; tries++) {
    const x = r() * a.w;
    const y = r() * a.d;
    if (!clear(x, y)) continue;
    via(x, y);
    i++;
  }
}

/**
 * Laser marking on a moulded package's top: part number, then date and lot
 * code, in a pale grey that reads on black epoxy without looking printed.
 * Each line is fitted to the face (never clipped). Null without a DOM.
 */
export function packageMarking(
  key: string,
  lines: readonly string[],
  size: { readonly w: number; readonly d: number },
  at: { readonly x: number; readonly y: number; readonly z: number },
  options: {
    readonly colour?: string;
    readonly turn?: number;
    readonly facing?: 'up' | 'front';
  } = {},
): Object3D | null {
  const scale = Math.min(64, 2048 / Math.max(size.w, size.d, 1));
  const w = Math.max(2, Math.round(size.w * scale));
  const h = Math.max(2, Math.round(size.d * scale));
  const tex = canvasTexture(w, h, (ctx) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = options.colour ?? '#9c9ca0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const family = '"Inter", system-ui, "Helvetica Neue", Arial, sans-serif';
    const row = h / Math.max(1, lines.length);
    for (const [i, line] of lines.entries()) {
      let px = row * 0.74;
      ctx.font = `500 ${px}px ${family}`;
      const width = ctx.measureText(line).width;
      if (width > w * 0.92) px *= (w * 0.92) / width;
      ctx.font = `500 ${px}px ${family}`;
      ctx.fillText(line, w / 2, (i + 0.5) * row);
    }
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(size.w, size.d);
  if ((options.facing ?? 'up') === 'up') geo.rotateX(-Math.PI / 2);
  if (options.turn) geo.rotateY(options.turn);
  geo.translate(at.x, at.y, at.z);
  const m = mesh(geo, printed(tex, `pkg:${key}:${lines.join('|')}`), 'marking');
  m.castShadow = false;
  m.receiveShadow = false;
  m.renderOrder = 1;
  return m;
}

// ---------------------------------------------------------------------------
// Pieces added by the model upgrades (#305–#313). Each upgrade adds its shared
// packages and hardware in its own section below, so they merge cleanly.
// ---------------------------------------------------------------------------

// --- Power sources and household fittings (#305, #306) ---

/**
 * A body of revolution about y from a [radius, y] profile, running bottom to top
 * so its faces look out. Normals follow the profile's curve; repeat a point to
 * make a sharp crease there. `uv` runs u round the axis and v along the profile
 * (by length). `from`/`span` turn only part of the way round (radians, 0 faces +z).
 */
export function turnedProfile(
  profile: readonly (readonly [number, number])[],
  segments = 48,
  from = 0,
  span = Math.PI * 2,
): BufferGeometry {
  const n = profile.length;
  const seg: ([number, number] | null)[] = [];
  const along = [0];
  for (let i = 0; i < n - 1; i++) {
    const [r0, y0] = profile[i]!;
    const [r1, y1] = profile[i + 1]!;
    const l = Math.hypot(r1 - r0, y1 - y0);
    seg.push(l < 1e-6 ? null : [(y1 - y0) / l, -(r1 - r0) / l]);
    along.push(along[i]! + l);
  }
  const total = along[n - 1] || 1;
  const normals = profile.map((_, i) => {
    const a = i > 0 ? seg[i - 1] : null;
    const b = i < n - 1 ? seg[i] : null;
    const nr = (a?.[0] ?? 0) + (b?.[0] ?? 0);
    const ny = (a?.[1] ?? 0) + (b?.[1] ?? 0);
    const l = Math.hypot(nr, ny) || 1;
    return [nr / l, ny / l] as const;
  });
  const position = new Float32Array((segments + 1) * n * 3);
  const normal = new Float32Array((segments + 1) * n * 3);
  const uvs = new Float32Array((segments + 1) * n * 2);
  for (let j = 0; j <= segments; j++) {
    const phi = from + (span * j) / segments;
    const s = Math.sin(phi);
    const c = Math.cos(phi);
    for (let i = 0; i < n; i++) {
      const [r, y] = profile[i]!;
      const k = j * n + i;
      position.set([Math.max(0, r) * s, y, Math.max(0, r) * c], k * 3);
      const [nr, ny] = normals[i]!;
      normal.set([nr * s, ny, nr * c], k * 3);
      uvs.set([j / segments, along[i]! / total], k * 2);
    }
  }
  const index: number[] = [];
  for (let j = 0; j < segments; j++)
    for (let i = 0; i < n - 1; i++) {
      const a = j * n + i;
      const b = a + n;
      index.push(a, b, a + 1, b + 1, a + 1, b);
    }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(position, 3));
  g.setAttribute('normal', new BufferAttribute(normal, 3));
  g.setAttribute('uv', new BufferAttribute(uvs, 2));
  g.setIndex(index);
  return g;
}

/** Points round a quarter (or any) arc, for profiles: centre (cx, cy), radius r, angles in radians. */
export function arcPoints(
  cx: number,
  cy: number,
  r: number,
  from: number,
  to: number,
  n = 6,
): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

/** A round wire of `radius` along a polyline (a spring, a strap), with parallel-transported rings. */
export function wireAlong(
  points: readonly (readonly [number, number, number])[],
  radius: number,
  radial = 8,
): BufferGeometry {
  const n = points.length;
  const sub = (a: readonly number[], b: readonly number[]) => [
    a[0]! - b[0]!,
    a[1]! - b[1]!,
    a[2]! - b[2]!,
  ];
  const norm = (v: number[]) => {
    const l = Math.hypot(v[0]!, v[1]!, v[2]!) || 1;
    return [v[0]! / l, v[1]! / l, v[2]! / l];
  };
  const cross = (a: number[], b: number[]) => [
    a[1]! * b[2]! - a[2]! * b[1]!,
    a[2]! * b[0]! - a[0]! * b[2]!,
    a[0]! * b[1]! - a[1]! * b[0]!,
  ];
  const dot = (a: number[], b: number[]) => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
  const tangents = points.map((_, i) =>
    norm(sub(points[Math.min(n - 1, i + 1)]!, points[Math.max(0, i - 1)]!)),
  );
  const t0 = tangents[0]!;
  let nrm = norm(cross(t0, Math.abs(t0[1]!) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  const position = new Float32Array(n * (radial + 1) * 3);
  const normal = new Float32Array(n * (radial + 1) * 3);
  for (let i = 0; i < n; i++) {
    const t = tangents[i]!;
    const d = dot(nrm, t);
    nrm = norm([nrm[0]! - t[0]! * d, nrm[1]! - t[1]! * d, nrm[2]! - t[2]! * d]);
    const bin = cross(t, nrm);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const v = [0, 1, 2].map((k) => Math.cos(a) * nrm[k]! + Math.sin(a) * bin[k]!);
      const k = i * (radial + 1) + j;
      normal.set(v, k * 3);
      position.set(
        [0, 1, 2].map((c) => points[i]![c]! + v[c]! * radius),
        k * 3,
      );
    }
  }
  const index: number[] = [];
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const b = a + radial + 1;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(position, 3));
  g.setAttribute('normal', new BufferAttribute(normal, 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(n * (radial + 1) * 2), 2));
  g.setIndex(index);
  return g;
}

/**
 * A rounded rectangle seen face on (x across, y up), `depth` deep behind z = 0,
 * with softened front edges, standing on y = 0: a panel, a snap, a plug's face.
 */
export function faceRounded(
  w: number,
  h: number,
  depth: number,
  r: number,
  bevel?: number,
): BufferGeometry {
  const g = roundedBox(w, depth, h, r, bevel);
  g.rotateX(Math.PI / 2);
  g.translate(0, h / 2, -depth);
  return g;
}

/** A cylindrical cell's size and build: IEC 60086-2 sizes (maximum), see `CYLINDRICAL_CELLS`. */
export interface CylindricalCell {
  /** Diameter and overall length including the + nub (mm). */
  readonly d: number;
  readonly len: number;
  /** The + nub's diameter and how far it stands proud of the shoulder (mm). */
  readonly nubD: number;
  readonly nubH: number;
  /**
   * Which end carries the rolled crimp that seals the can: alkaline cells are
   * sealed at the − end (the + nub is pressed into the can's base); NiMH and
   * lithium-ion cells are sealed at the + end under a vented cap.
   */
  readonly crimp: 'positive' | 'negative';
}

/**
 * Cell sizes: IEC 60086-2 maximum diameter × height for LR03 (AAA), LR6 (AA),
 * LR14 (C) and LR20 (D), with their + nub diameter and projection (minimum);
 * HR6 NiMH is the AA size; the 18650 is 18.6 × 65.0 mm (Li-ion cell data sheets,
 * e.g. ICR18650 "max 18.6 × 65.2").
 */
export const CYLINDRICAL_CELLS = {
  aaa: { d: 10.5, len: 44.5, nubD: 3.8, nubH: 0.8, crimp: 'negative' },
  aa: { d: 14.5, len: 50.5, nubD: 5.5, nubH: 1.0, crimp: 'negative' },
  c: { d: 26.2, len: 50.0, nubD: 7.5, nubH: 1.5, crimp: 'negative' },
  d: { d: 34.2, len: 61.5, nubD: 9.5, nubH: 1.5, crimp: 'negative' },
  nimhAa: { d: 14.5, len: 50.5, nubD: 5.5, nubH: 1.0, crimp: 'positive' },
  r18650: { d: 18.6, len: 65.0, nubD: 9.0, nubH: 0.9, crimp: 'positive' },
} as const satisfies Record<string, CylindricalCell>;

/** Lie a geometry built up the y axis along +z, resting on y = 0, centred on z = 0. */
function lieAlongZ(g: BufferGeometry, r: number, len: number): BufferGeometry {
  g.rotateX(Math.PI / 2);
  g.translate(0, r, -len / 2);
  return g;
}

/**
 * A cylindrical cell lying along z with its + end towards +z, resting on y = 0:
 * the printed shrink sleeve (in `sleeve`, its uv running u along the cell from
 * the − end and v round it, for `cellSleeveTexture`) rolled over both shoulders
 * with its overlap seam, the rolled crimp groove at the sealed end, the + nub
 * (or the vented cap and its insulating ring), and the − end disc.
 */
export function cylindricalCell(
  kit: Kit,
  c: CylindricalCell,
  mats: { readonly sleeve: Material; readonly ring?: Material },
  at: Place = {},
): Kit {
  const R = c.d / 2;
  const L = c.len;
  const top = L - c.nubH;
  const curl = Math.min(0.9, c.d * 0.045);
  const lip = curl + Math.min(1.2, c.d * 0.05);
  const steel = nickel();
  const ring = mats.ring ?? plastic(0xe4e1d8, 0.5);
  // The crimp groove, rolled into the can a little in from the sealed end.
  const gy = c.crimp === 'negative' ? Math.min(3.2, L * 0.06) : top - Math.min(3.4, L * 0.06);
  const gd = Math.min(0.45, c.d * 0.028);
  const groove: [number, number][] = [
    [R, gy - 1.1],
    [R - gd * 0.55, gy - 0.5],
    [R - gd, gy],
    [R - gd * 0.55, gy + 0.5],
    [R, gy + 1.1],
  ];
  const sleeveProfile: [number, number][] = [
    [R - lip, 0.02],
    ...arcPoints(R - curl, curl, curl, -Math.PI / 2, 0, 6),
    ...groove,
    ...arcPoints(R - curl, top - curl, curl, 0, Math.PI / 2, 6),
    [R - lip, top],
  ];
  const sleeve = turnedProfile(sleeveProfile, 64);
  // u along the cell, v round it (turned so the print reads the right way round).
  const uv = sleeve.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), 1 - uv.getX(i));
  kit.add(mats.sleeve, lieAlongZ(sleeve, R, L), at);
  // The sleeve's overlap seam: a thin lap along the cell, underneath.
  const seam = box(0.8, top - 2 * curl - 0.6, 0.06);
  seam.translate(0, curl + 0.3, R + 0.01);
  seam.rotateY(Math.PI * 0.7);
  const su = seam.getAttribute('uv');
  for (let i = 0; i < su.count; i++) su.setXY(i, 0.3, 0.02);
  kit.add(mats.sleeve, lieAlongZ(seam, R, L), at);
  if (c.crimp === 'negative') {
    // − end: the negative cap, ringed by the white seal the crimp holds.
    kit.add(
      steel,
      lieAlongZ(
        turnedProfile(
          [
            [0, 0.18],
            [R * 0.42, 0.16],
            [R * 0.48, 0.24],
            [R * 0.5, 0.24],
            [R - lip - 0.5, 0.2],
            [R - lip - 0.5, 0.2],
            [R - lip - 0.5, 0.45],
          ],
          48,
        ),
        R,
        L,
      ),
      at,
    );
    kit.add(
      ring,
      lieAlongZ(
        turnedProfile(
          [
            [R - lip - 0.55, 0.35],
            [R - lip + 0.1, 0.3],
            [R - lip + 0.1, 0.3],
            [R - lip + 0.1, 0.8],
          ],
          48,
        ),
        R,
        L,
      ),
      at,
    );
    // + end: the can's base, pressed out into the nub.
    const nr = c.nubD / 2;
    kit.add(
      steel,
      lieAlongZ(
        turnedProfile(
          [
            [R - lip + 0.1, top - 0.6],
            [R - lip + 0.1, top - 0.08],
            [R - lip + 0.1, top - 0.08],
            [nr + 0.5, top - 0.08],
            ...arcPoints(nr + 0.5, top + 0.42, 0.5, -Math.PI / 2, -Math.PI, 3).slice(1),
            [nr, L - 0.35],
            ...arcPoints(nr - 0.35, L - 0.35, 0.35, 0, Math.PI / 2, 4).slice(1),
            [0, L],
          ],
          48,
        ),
        R,
        L,
      ),
      at,
    );
  } else {
    // − end: the can's flat base.
    kit.add(
      steel,
      lieAlongZ(
        turnedProfile(
          [
            [0, 0.12],
            [R - lip + 0.1, 0.12],
            [R - lip + 0.1, 0.12],
            [R - lip + 0.1, 0.6],
          ],
          48,
        ),
        R,
        L,
      ),
      at,
    );
    // + end: the insulating ring round the vented cap.
    const nr = c.nubD / 2;
    kit.add(
      ring,
      lieAlongZ(
        turnedProfile(
          [
            [R - lip + 0.1, top - 0.6],
            [R - lip + 0.1, top - 0.05],
            [R - lip + 0.1, top - 0.05],
            [nr + 0.4, top - 0.05],
            [nr + 0.4, top - 0.05],
            [nr + 0.4, top - 0.4],
          ],
          48,
        ),
        R,
        L,
      ),
      at,
    );
    kit.add(
      steel,
      lieAlongZ(
        turnedProfile(
          [
            [nr + 0.4, top - 0.3],
            [nr, top - 0.3],
            [nr, top - 0.3],
            [nr, L - 0.3],
            ...arcPoints(nr - 0.3, L - 0.3, 0.3, 0, Math.PI / 2, 4).slice(1),
            [nr * 0.55, L],
            [nr * 0.5, L + 0.12],
            [0, L + 0.12],
          ],
          48,
        ),
        R,
        L,
      ),
      at,
    );
    // The vent openings round the cap's crown.
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const v = box(0.9, Math.max(0.3, c.nubH * 0.45), 0.25);
      v.translate(0, top + c.nubH * 0.2, nr + 0.02);
      v.rotateY(a);
      kit.add(cavity(), lieAlongZ(v, R, L), at);
    }
  }
  return kit;
}

/**
 * A cell's printed shrink sleeve as a texture, drawn in millimetres on a canvas
 * `len` along the cell (the − end at the left) by the cell's circumference
 * round it. Falls back to a plain plastic of `base` without a DOM (unit tests).
 */
export function cellSleeveMaterial(
  key: string,
  size: { readonly len: number; readonly d: number },
  base: number,
  draw: PrintDraw,
): Material {
  const around = Math.PI * size.d;
  const scale = Math.min(28, 2048 / Math.max(size.len, around));
  const tex = canvasTexture(Math.round(size.len * scale), Math.round(around * scale), (ctx) => {
    ctx.fillStyle = `#${base.toString(16).padStart(6, '0')}`;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    draw(ctx, (v) => v * scale);
  });
  if (!tex) return plastic(base, 0.32);
  const m = printed(tex, `cell-sleeve:${key}`);
  m.roughness = 0.32;
  return m;
}

/** Where a holder's cells lie, and where its wires leave. */
export interface CellHolderLayout {
  /** Outer size (mm): width across x, height, length along z. */
  readonly w: number;
  readonly h: number;
  readonly len: number;
  /** Each cell: centre (x, z), resting height y, and whether its + end faces −z. */
  readonly slots: readonly { x: number; y: number; z: number; flip: boolean }[];
  /** Where the red and black wires leave the front (−z) end wall. */
  readonly exits: {
    readonly pos: [number, number, number];
    readonly neg: [number, number, number];
  };
}

/**
 * The moulded holder for `count` cells side by side (two layers of them with
 * `layers: 2`, the 8 × AA box), cells along z. Each slot has a conical spring at
 * its − end and a dimpled button at its + end on stamped nickel contacts; the
 * contacts that join neighbouring cells are one strap, staked to the end wall
 * with rivets, and the wires leave through moulded exits in the front (−z) wall.
 * Sized as the common open holders: wall 1.1 mm, ribs between cells 1.0 mm, end
 * walls 2.0 mm, cell length + 4.5 mm inside (a 4 × AA holder is 63 × 59 × 16 mm).
 */
export function cellHolder(
  kit: Kit,
  p: { readonly d: number; readonly len: number; readonly count: number; readonly layers?: 1 | 2 },
  at: Place = {},
): CellHolderLayout {
  const { d, len, count } = p;
  const layers = p.layers ?? 1;
  const R = d / 2;
  const pitch = d + 1.0;
  const floor = 1.0;
  const w = count * pitch + 1.2;
  const inner = len + 4.5;
  const endWall = 2.0;
  const L = inner + 2 * endWall;
  const layerH = d + 1.0;
  const sideH = floor + (layers - 1) * layerH + d * 0.82;
  const endH = floor + (layers - 1) * layerH + d * 0.96;
  const h = endH;
  const body = moulded(0x161618, 0.55);
  const steel = nickel();
  const add = (g: BufferGeometry, m: Material) => kit.add(m, g, at);
  // Floor, side walls, end walls (with their draft-softened edges), and the ribs between cells.
  const base = roundedBox(w, floor, L, 1.2, 0.3);
  add(base, body);
  for (const sx of [-1, 1]) {
    const wall = roundedBox(1.1, sideH, L, 0.5, 0.3);
    wall.translate(sx * (w / 2 - 0.55), 0, 0);
    add(wall, body);
  }
  for (const sz of [-1, 1]) {
    const wall = roundedBox(w, endH, endWall, 0.9, 0.35);
    wall.translate(0, 0, sz * (L / 2 - endWall / 2));
    add(wall, body);
    // Moulded stiffening ribs on the outside of the end wall.
    for (const x of count > 1 ? [-w / 2 + 3, w / 2 - 3] : []) {
      const rib = roundedBox(1.4, endH - 2, 0.8, 0.3, 0.2);
      rib.translate(x, 0, sz * (L / 2 + 0.35));
      add(rib, body);
    }
  }
  if (layers === 2) {
    const deck = box(w - 2.2, 1.0, inner);
    deck.translate(0, floor + d + 0.1, 0);
    add(deck, body);
  }
  const yTop = floor + (layers - 1) * layerH;
  for (let i = 1; i < count; i++) {
    const rib = roundedBox(1.0, R * 0.95, inner - 1, 0.45, 0.3);
    rib.translate(-w / 2 + 0.6 + i * pitch, yTop, 0);
    add(rib, body);
  }
  // Cradle ribs across the floor under each cell.
  for (const z of [-inner * 0.3, inner * 0.3]) {
    const cradle = box(w - 2.4, 0.6, 1.2);
    cradle.translate(0, yTop, z);
    add(cradle, body);
  }
  const slots: { x: number; y: number; z: number; flip: boolean }[] = [];
  const plateZ = inner / 2;
  const plateS = Math.min(d * 0.78, 14);
  const cy = yTop + 0.6;
  for (let i = 0; i < count; i++) {
    const x = -w / 2 + 0.6 + (i + 0.5) * pitch;
    // Alternate cells point opposite ways, so they run in series.
    const flip = i % 2 === 1;
    const s = flip ? -1 : 1;
    // + end: nub against the button 0.9 mm in from its end wall.
    const zc = s * (plateZ - 0.9 - len / 2);
    slots.push({ x, y: cy, z: zc, flip });
    // The contact plates on both end walls.
    for (const end of [-1, 1]) {
      const plate = roundedBox(plateS, plateS, 0.35, 0.8, 0.1);
      plate.translate(x, cy + R - plateS / 2, end * (plateZ - 0.17));
      add(plate, steel);
    }
    // The + button: a pressed dimple on the plate.
    const dimple = turnedProfile(
      [[1.6, 0] as [number, number], ...arcPoints(0, -1.0, 1.55, Math.PI / 6, Math.PI / 2, 4)].map(
        ([r, y]) => [Math.max(0, r), Math.max(0, y)] as [number, number],
      ),
      24,
    );
    dimple.rotateX(s > 0 ? -Math.PI / 2 : Math.PI / 2);
    dimple.translate(x, cy + R, s * (plateZ - 0.35));
    add(dimple, steel);
    // The − spring: a conical coil from the plate to the cell's flat end.
    const z0 = -s * (plateZ - 0.35);
    const z1 = -s * (plateZ - 3.6);
    const turns = 4.5;
    const pts: [number, number, number][] = [];
    const steps = Math.round(turns * 24);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const a = t * turns * Math.PI * 2;
      const r = R * (0.62 - 0.3 * t);
      pts.push([x + r * Math.cos(a), cy + R + r * Math.sin(a), z0 + (z1 - z0) * t]);
    }
    add(wireAlong(pts, Math.max(0.22, d * 0.02), 8), steel);
  }
  // Straps joining neighbouring cells' contacts across a rib, staked with rivets.
  for (let i = 0; i < count - 1; i++) {
    const end = i % 2 === 0 ? 1 : -1;
    const x0 = slots[i]!.x;
    const strap = box(pitch, Math.min(3, d * 0.22), 0.35);
    strap.translate(x0 + pitch / 2, cy + R - Math.min(1.5, d * 0.11), end * (plateZ - 0.17));
    add(strap, steel);
  }
  // Rivets: the solder tabs of the end contacts staked through the front wall.
  const rivet = (x: number, y: number, z: number) => {
    const head = turnedProfile(
      [[0.85, -0.6], [0.85, -0.3], ...arcPoints(0, -0.3, 0.85, 0, Math.PI / 2, 4)],
      20,
    );
    head.rotateX(-Math.PI / 2);
    head.translate(x, y, z);
    add(head, steel);
  };
  const frontZ = -L / 2 - 0.02;
  // The wires leave beside the end cells: the negative by the first, the positive by the last.
  const xs = count === 1 ? [-2.6, 2.6] : [slots[0]!.x + 2.6, slots[count - 1]!.x - 2.6];
  for (const x of xs) rivet(x + (x < 0 ? 3 : -3), cy + R + 1.5, frontZ);
  // Wire exits: moulded slots in the top of the front wall with the wire's insulation in them.
  const exitY = endH - 0.8;
  for (const x of xs) {
    const hole = box(2.2, 1.3, endWall + 0.1);
    hole.translate(x, exitY - 0.6, -L / 2 + endWall / 2);
    add(hole, cavity());
  }
  const ox = at.x ?? 0;
  const oy = at.y ?? 0;
  const oz = at.z ?? 0;
  const exit = (x: number): [number, number, number] => [ox + x, oy + exitY, oz - L / 2 + 0.2];
  return { w, h, len: L, slots, exits: { pos: exit(xs[1]!), neg: exit(xs[0]!) } };
}

/**
 * A coin or button cell (CR2032 20 × 3.2 mm, LR44 11.6 × 5.4 mm, IEC 60086-2),
 * + side up: the stainless can with its rolled edge, and under it the dark
 * sealing gasket round the smaller − cap.
 */
export function coinCell(
  kit: Kit,
  c: { readonly d: number; readonly t: number },
  at: Place = {},
): Kit {
  const R = c.d / 2;
  const t = c.t;
  const roll = Math.min(0.45, t * 0.14);
  kit.add(
    nickel(),
    turnedProfile(
      [
        [R - 1.1, 0.3],
        [R - 0.45, 0.32],
        ...arcPoints(R - roll, 0.32 + roll, roll, -Math.PI * 0.75, 0, 4).slice(1),
        [R, t - roll - 0.15],
        ...arcPoints(R - roll - 0.1, t - roll - 0.15, roll + 0.1, 0, Math.PI / 2, 5).slice(1),
        [0, t],
      ],
      64,
    ),
    at,
  );
  kit.add(
    moulded(0x1e1e22, 0.45),
    turnedProfile(
      [
        [R * 0.72, 0.02],
        [R - 0.9, 0.06],
        [R - 0.9, 0.06],
        [R - 0.9, 0.42],
      ],
      48,
    ),
    at,
  );
  kit.add(
    nickel(),
    turnedProfile(
      [
        [0, 0],
        [R * 0.72, 0],
        [R * 0.72, 0],
        [R * 0.72, 0.15],
      ],
      48,
    ),
    at,
  );
  return kit;
}

/**
 * A coin-cell holder (the common moulded through-hole kind): a round cup open at
 * the front for the cell to slide in, a stamped nickel spring clip arching over
 * the + side from the back, and the − contact's dimple in the floor. Returns the
 * height the cell's base sits at.
 */
export function coinCellHolder(
  kit: Kit,
  c: { readonly d: number; readonly t: number },
  at: Place = {},
): number {
  const R = c.d / 2 + 0.3;
  const wall = 1.3;
  const floor = 1.0;
  const body = moulded(0x161618, 0.5);
  const h = floor + c.t * 0.75;
  kit.add(
    body,
    turnedProfile(
      [
        [0, 0],
        [R + wall - 0.3, 0],
        ...arcPoints(R + wall - 0.3, 0.3, 0.3, -Math.PI / 2, 0, 3).slice(1),
        [R + wall, floor],
        [R + wall, floor],
        [0, floor],
      ],
      64,
    ),
    at,
  );
  // The cup's wall, open across the front (+z) so the cell slides in.
  kit.add(
    body,
    turnedProfile(
      [
        [R, floor],
        [R, h - 0.25],
        ...arcPoints(R + 0.25, h - 0.25, 0.25, Math.PI, Math.PI / 2, 3).slice(1),
        [R + wall - 0.25, h],
        ...arcPoints(R + wall - 0.25, h - 0.25, 0.25, Math.PI / 2, 0, 3).slice(1),
        [R + wall, floor],
      ].reverse() as [number, number][],
      48,
      Math.PI * 0.28,
      Math.PI * 1.44,
    ),
    at,
  );
  // Locating lugs at the mouth.
  for (const side of [-1, 1]) {
    const lug = roundedBox(1.6, h, 2.4, 0.5, 0.25);
    const rl = R + wall / 2;
    lug.translate(side * rl * Math.sin(Math.PI * 0.28), 0, rl * Math.cos(Math.PI * 0.28));
    kit.add(body, lug, at);
  }
  // The − contact's dimple in the floor.
  const dimple = cylinderY(R * 0.3, 0.12, 24);
  dimple.translate(0, floor, 0);
  kit.add(nickel(), dimple, at);
  // The + spring clip: from a tab at the back, up over the wall and down onto the cell.
  const top = floor + c.t + 0.15;
  const clipW = Math.min(c.d * 0.3, 5);
  const strip = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const g = box(clipW, 0.25, len);
    g.translate(0, 0, len / 2);
    g.rotateX(-Math.atan2(y1 - y0, Math.hypot(z1 - z0, x1 - x0)));
    g.translate(x0, y0, z0);
    return g;
  };
  const back = -(R + wall);
  kit.add(nickel(), strip(0, h + 0.5, back - 0.3, 0, top + 0.35, back + wall + 0.6), at);
  kit.add(nickel(), strip(0, top + 0.35, back + wall + 0.6, 0, top, -R * 0.05), at);
  const riser = box(clipW, h + 0.5, 0.25);
  riser.translate(0, 0, back - 0.3);
  kit.add(nickel(), riser, at);
  // The contact pip pressed into the clip.
  const pip = cylinderY(0.9, 0.2, 16);
  pip.translate(0, top - 0.15, -R * 0.12);
  kit.add(nickel(), pip, at);
  return floor;
}

/**
 * A PP3 (9 V) battery snap, the I-type: a soft black moulding whose face meets
 * the battery's terminals at z = 0, the body behind it, standing on y = 0. The
 * nickel crowns of its two contacts show at the face, 12.7 mm apart (IEC 6LR61
 * terminal pitch); the wires leave its back.
 */
export function batterySnap(kit: Kit, at: Place = {}): Kit {
  const w = 25.5;
  const h = 15;
  const depth = 7.5;
  const body = moulded(0x111113, 0.62);
  kit.add(body, faceRounded(w, h, depth, 3.2, 0.9), at);
  // The parting line round its middle, and the raised polarity ridges on the back.
  const seam = roundedBox(w + 0.2, 0.3, depth - 1.2, 1.2, 0.05);
  seam.translate(0, h / 2 - 0.15, -depth / 2 - 0.2);
  kit.add(body, seam, at);
  for (const [x, plus] of [
    [-6.35, true],
    [6.35, false],
  ] as const) {
    const mark = box(2.4, 0.4, 0.3);
    mark.translate(x, h * 0.72, -depth - 0.1);
    kit.add(body, mark, at);
    if (plus) {
      const bar = box(0.4, 2.4, 0.3);
      bar.translate(x, h * 0.72 - 1, -depth - 0.1);
      kit.add(body, bar, at);
    }
    // The contacts' crowns at the face: the socket (for the battery's +) and the stud.
    const crown = cylinderY(plus ? 3.0 : 2.6, 0.5, 32);
    crown.rotateX(Math.PI / 2);
    crown.translate(x, h / 2, 0);
    kit.add(nickel(), crown, at);
    const bore = cylinderY(plus ? 1.9 : 1.2, 0.1, 24);
    bore.rotateX(Math.PI / 2);
    bore.translate(x, h / 2, 0.45);
    kit.add(cavity(), bore, at);
    // Strain-relief bosses where the wires leave the back.
    const boss = cylinderY(1.4, 1.4, 20);
    boss.rotateX(-Math.PI / 2);
    boss.translate(x * 0.4, h * 0.42, -depth);
    kit.add(body, boss, at);
  }
  return kit;
}

/**
 * A 4 mm binding post standing on y = 0 (or facing +z with `facing: 'front'`):
 * a nickel hex nut and washer, the threaded body, a coloured knurled cap with
 * its cross-hole, and the gold 4 mm socket in its top.
 */
export function bindingPost4mm(
  kit: Kit,
  colour: number,
  at: Place = {},
  options: {
    /** Standing up (default) or facing +z out of a panel. */
    readonly facing?: 'up' | 'front';
    /** Drawn smaller (a 2 mm post) or at an instrument's scale. */
    readonly scale?: number;
    /** Whether the cap has its 4 mm socket (an earth post's is solid). */
    readonly socket?: boolean;
  } = {},
): Kit {
  const socketed = options.socket ?? true;
  const pieces: [Material, BufferGeometry][] = [];
  pieces.push([nickel(), cylinderY(3.5, 1.6, 6)]);
  const washer = cylinderY(3.6, 0.3, 32);
  washer.translate(0, 1.6, 0);
  pieces.push([nickel(), washer]);
  const stud = cylinderY(2.0, 2.4, 24);
  stud.translate(0, 1.9, 0);
  pieces.push([nickel(), stud]);
  // The knurled cap: 24 ribs round a soft-edged cylinder.
  const ribs = 24;
  const cap = turnedProfile(
    [
      [0, 0],
      [3.8, 0],
      [3.8, 0],
      [4.1, 0.4],
      [4.1, 6.4],
      ...arcPoints(3.4, 6.4, 0.7, 0, Math.PI / 2, 4).slice(1),
      [2.4, 7.1],
      ...((socketed
        ? [
            [2.4, 7.1],
            [2.4, 6.6],
            [0, 6.6],
          ]
        : [[0, 7.1]]) as [number, number][]),
    ],
    ribs * 4,
  );
  const pos = cap.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 3.9 || y < 0.6 || y > 6.3) continue;
    const a = Math.atan2(z, x);
    const k = 1 - 0.06 * (0.5 + 0.5 * Math.cos(a * ribs));
    pos.setX(i, x * k);
    pos.setZ(i, z * k);
  }
  cap.computeVertexNormals();
  cap.translate(0, 4.3, 0);
  pieces.push([plastic(colour, 0.38), cap]);
  // The cross-hole for a bare wire, through the threaded neck.
  const hole = cylinderX(0.9, 4.3, 16);
  hole.translate(0, 3.2, 0);
  pieces.push([cavity(), hole]);
  if (socketed) {
    const socket = cylinderY(2.0, 0.2, 24);
    socket.translate(0, 4.3 + 6.55, 0);
    pieces.push([goldPlate(), socket]);
    const bore = cylinderY(1.0, 0.25, 20);
    bore.translate(0, 4.3 + 6.6, 0);
    pieces.push([cavity(), bore]);
  }
  const scale = options.scale ?? 1;
  for (const [m, g] of pieces) {
    if (scale !== 1) g.scale(scale, scale, scale);
    if (options.facing === 'front') g.rotateX(Math.PI / 2);
    kit.add(m, g, at);
  }
  return kit;
}

/** How tall a 4 mm binding post stands (mm). */
export const BINDING_POST_HEIGHT = 11.4;

/**
 * An instrument knob facing +z from z = 0, centred on (0, 0): a flared skirt
 * with a scale ring, a fluted grip and a soft top, with its white pointer line
 * running over the top and down the skirt (`pointer` material).
 */
export function skirtedKnob(
  kit: Kit,
  p: {
    readonly r: number;
    readonly h: number;
    readonly body: Material;
    readonly pointer: Material;
  },
  at: Place = {},
): Kit {
  const { r, h } = p;
  const skirtR = r * 1.32;
  const flutes = 18;
  const g = turnedProfile(
    [
      [0, 0],
      [skirtR, 0],
      [skirtR, 0],
      [skirtR, h * 0.12],
      [skirtR * 0.97, h * 0.22],
      [r * 1.04, h * 0.27],
      [r * 1.04, h * 0.27],
      [r, h * 0.3],
      [r * 0.96, h * 0.88],
      ...arcPoints(r * 0.96 - h * 0.12, h * 0.88, h * 0.12, 0, Math.PI / 2, 4).slice(1),
      [0, h],
    ],
    flutes * 4,
  );
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y < h * 0.32 || y > h * 0.86) continue;
    const a = Math.atan2(z, x);
    const k = 1 - 0.05 * Math.max(0, Math.cos(a * flutes)) ** 4;
    pos.setX(i, x * k);
    pos.setZ(i, z * k);
  }
  g.computeVertexNormals();
  g.rotateX(Math.PI / 2);
  kit.add(p.body, g, at);
  // The pointer: a line across the top face and a tick down the skirt.
  const line = box(r * 0.14, 0.06, r * 0.75);
  line.rotateX(Math.PI / 2);
  line.translate(0, r * 0.75 * 0.5 + r * 0.1, h + 0.01);
  kit.add(p.pointer, line, at);
  const tick = box(r * 0.12, skirtR - r * 1.06, 0.06);
  tick.translate(0, r * 1.06, h * 0.12 + 0.01);
  kit.add(p.pointer, tick, at);
  return kit;
}

/** A soft rubber foot under a case: a squat dome `r` across, `h` tall, standing on y = 0. */
export function rubberFoot(kit: Kit, r: number, h: number, at: Place = {}): Kit {
  kit.add(
    moulded(0x0f0f10, 0.9),
    turnedProfile(
      [
        [0, 0],
        [r * 0.88, 0],
        [r, h * 0.3],
        [r, h * 0.75],
        [r * 0.9, h],
        [0, h],
      ],
      32,
    ),
    at,
  );
  return kit;
}

/**
 * JST wire-to-board housings (the plug on a battery's leads), mating face +x,
 * wires leaving −x, standing on y = 0: PHR-n (2.0 mm pitch, 5.8 × 4.5 × 6.0 mm
 * for 2 ways, JST PH data sheet) and XHP-n (2.5 mm pitch, 9.8 × 5.7 × 7.75 mm for
 * 3 ways, JST XH data sheet), natural nylon with the crimp contacts showing
 * through the windows on top and the friction lock ramp.
 */
export function jstHousing(
  kit: Kit,
  p: { readonly series: 'PH' | 'XH'; readonly ways: number },
  at: Place = {},
): Kit {
  const ph = p.series === 'PH';
  const pitch = ph ? 2.0 : 2.5;
  const across = (p.ways - 1) * pitch + (ph ? 3.8 : 4.8);
  const h = ph ? 4.5 : 5.7;
  const len = ph ? 6.0 : 7.75;
  const nylon = plastic(0xf1ede2, 0.55);
  const shell = roundedBox(len, h, across, 0.35, 0.2);
  kit.add(nylon, shell, at);
  for (let i = 0; i < p.ways; i++) {
    const z = (i - (p.ways - 1) / 2) * pitch;
    const window = box(len * 0.45, 0.06, pitch * 0.55);
    window.translate(-len * 0.12, h - 0.03, z);
    kit.add(cavity(), window, at);
    const contact = box(len * 0.4, 0.05, pitch * 0.35);
    contact.translate(-len * 0.12, h - 0.25, z);
    kit.add(tin(), contact, at);
    const mouth = box(0.06, pitch * 0.45, pitch * 0.45);
    mouth.translate(len / 2, h * 0.35, z);
    kit.add(cavity(), mouth, at);
  }
  const ramp = box(len * 0.35, 0.45, across * 0.4);
  ramp.translate(len * 0.22, h, 0);
  kit.add(nylon, ramp, at);
  return kit;
}

/**
 * A 5.5/2.1 mm DC barrel plug (EIAJ-style sizes: 5.5 mm sleeve, 2.1 mm bore,
 * 9.5 mm long) on a moulded grip with a strain relief, along +x from x = 0
 * (the cable end) with its axis at height `axis`.
 */
export function barrelPlug(kit: Kit, axis: number, at: Place = {}): Kit {
  const grip = moulded(0x161618, 0.5);
  const parts: [Material, BufferGeometry][] = [
    [
      grip,
      turnedProfile(
        [
          [0, 0],
          [1.9, 0],
          [2.4, 6],
          [3.6, 9],
          [4.0, 9.6],
          [4.0, 21],
          ...arcPoints(3.6, 21, 0.4, 0, Math.PI / 2, 3).slice(1),
          [2.9, 21.4],
          [0, 21.4],
        ],
        40,
      ),
    ],
    [
      nickel(),
      turnedProfile(
        [
          [0, 21.3],
          [2.75, 21.3],
          [2.75, 21.3],
          [2.75, 30.6],
          [2.6, 30.8],
          [1.05, 30.8],
          [1.05, 30.8],
          [1.05, 29],
        ],
        40,
      ),
    ],
  ];
  // Grip flutes.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = box(0.7, 8, 0.5);
    rib.translate(0, 11.5, 4.05);
    rib.rotateY(a);
    parts.push([grip, rib]);
  }
  for (const [m, g] of parts) {
    g.rotateZ(-Math.PI / 2);
    g.translate(0, axis, 0);
    kit.add(m, g, at);
  }
  return kit;
}

/**
 * The pins of a BS 1363 (UK) plug standing up from a face at y = 0: line and
 * neutral 4.0 × 6.35 mm, 17.7 mm long, 22.2 mm apart, with insulating sleeves
 * the first 9 mm; the earth pin 4.0 × 8.0 mm, 22.7 mm long, 22.2 mm behind them
 * (−z) (BS 1363-1 figure 4), in `earth` (a moulded ISOD pin on a Class II adapter).
 */
export function bs1363Pins(kit: Kit, earth: Material, at: Place = {}): Kit {
  const sleeve = moulded(0x121214, 0.45);
  for (const x of [-11.1, 11.1]) {
    const pin = roundedBox(6.35, 17.7, 4.0, 0.5, 0.6);
    pin.translate(x, 0, 0);
    kit.add(nickel(), pin, at);
    const ins = roundedBox(6.55, 9, 4.2, 0.55, 0.1);
    ins.translate(x, 0, 0);
    kit.add(sleeve, ins, at);
  }
  const e = roundedBox(4.0, 22.7, 8.0, 0.5, 0.8);
  e.translate(0, 0, -22.2);
  kit.add(earth, e, at);
  return kit;
}

/**
 * A USB-A receptacle, opening towards +x (USB 2.0 spec: 13.1 × 5.7 mm shell,
 * 14 mm deep), standing on y = 0, with its tongue and the shell's spring tabs.
 */
export function usbA(kit: Kit, at: Place = {}): Kit {
  const len = 14;
  kit.add(nickel(), roundedBar(len, 13.1, 5.7, 0.3), at);
  const mouth = roundedBar(0.4, 12.4, 5.0, 0.2);
  mouth.translate(len / 2 - 0.15, 0.35, 0);
  kit.add(cavity(), mouth, at);
  const tongue = box(len * 0.6, 1.84, 11.2);
  tongue.translate(len / 2 - len * 0.3 - 0.3, 3.1, 0);
  kit.add(plastic(0xece8de, 0.5), tongue, at);
  for (const z of [-3.5, 3.5]) {
    const tab = box(2.4, 0.1, 1.2);
    tab.translate(len * 0.25, 5.7, z);
    kit.add(cavity(), tab, at);
  }
  return kit;
}

/** A USB-A plug on a moulded overmould, its 12 × 4.5 mm shell running along +x from x = 0. */
export function usbAPlug(kit: Kit, colour: Material, at: Place = {}): Kit {
  const over = roundedBar(16, 15.5, 7.6, 1.6);
  over.translate(-8, 0, 0);
  kit.add(colour, over, at);
  const relief = cylinderX(2.4, 6, 24);
  relief.translate(-19, 3.8, 0);
  kit.add(colour, relief, at);
  const shell = roundedBar(12, 12, 4.5, 0.2);
  shell.translate(6, 1.55, 0);
  kit.add(nickel(), shell, at);
  return kit;
}

/**
 * A 2-way 5.0 mm pitch screw terminal block (the blue KF301 kind, 10 × 7.2 ×
 * 10 mm) standing on y = 0, wire entries facing +z: the moulded body with its
 * entry mouths, and slotted captive screws on top.
 */
export function screwTerminal(kit: Kit, ways: number, at: Place = {}): Kit {
  const pitch = 5.0;
  const w = ways * pitch;
  const blue = plastic(0x2468b8, 0.45);
  kit.add(blue, roundedBox(w, 7.2, 7.2, 0.4, 0.3), at);
  const back = roundedBox(w, 2.8, 3.2, 0.4, 0.3);
  back.translate(0, 7.2, -2);
  kit.add(blue, back, at);
  for (let i = 0; i < ways; i++) {
    const x = (i - (ways - 1) / 2) * pitch;
    const mouth = box(3.6, 3.2, 0.1);
    mouth.translate(x, 1.4, 3.6);
    kit.add(cavity(), mouth, at);
    const clamp = box(3.0, 0.6, 0.12);
    clamp.translate(x, 1.7, 3.6);
    kit.add(nickel(), clamp, at);
    const well = cylinderY(1.9, 0.1, 24);
    well.translate(x, 7.15, 1);
    kit.add(cavity(), well, at);
    const head = turnedProfile(
      [
        [0, 0],
        [1.7, 0],
        [1.7, 0.6],
        [1.4, 0.9],
        [0, 0.9],
      ],
      24,
    );
    head.translate(x, 6.3, 1);
    kit.add(nickel(), head, at);
    const slot = box(0.5, 0.1, 3.0);
    slot.rotateY(Math.PI / 5 + i);
    slot.translate(x, 7.17, 1);
    kit.add(cavity(), slot, at);
  }
  return kit;
}

// (household)
/**
 * Real sizes of UK wiring accessories (mm), from their standards and drawings:
 * - BS 4662 / BS EN 60670-1 flush and surface boxes: fixing lugs 60.3 mm
 *   apart; standard one-gang plates 86 × 86 mm; slimline surface pattress 16 mm deep.
 * - BS 1363-1 (13 A plugs and sockets): line and neutral pins 6.35 × 4.0 mm,
 *   17.7 mm long, centres 22.2 mm apart, insulating sleeves 9 mm long from the
 *   face; earth pin 7.9 × 3.95 mm, 22.7 mm long, its centre 22.2 mm from the
 *   line–neutral centre line.
 * - BS 1362 cartridge fuse: 6.3 mm across, 25.4 mm long.
 * - DIN 43880 and EN 60715: 17.5 mm module, 45 mm front (nose), 90 mm tall;
 *   TH35-7.5 top-hat rail 35 mm wide and 7.5 mm high.
 */
export const UK_FITTING = {
  plate: 86,
  lugs: 60.3,
  pattress: 16,
  line: { w: 6.35, t: 4.0, len: 17.7, sleeve: 9, pitch: 22.2 },
  earth: { w: 3.95, t: 7.9, len: 22.7, offset: 22.2 },
  fuse: { d: 6.3, len: 25.4 },
  module: 17.5,
  nose: 45,
  device: 90,
  rail: { w: 35, h: 7.5 },
} as const;

/** Places a piece at a local spot inside a composite piece that is itself placed `at`. */
function within(
  kit: Kit,
  at: Place,
  material: Material,
  g: BufferGeometry,
  x = 0,
  y = 0,
  z = 0,
): void {
  g.translate(x, y, z);
  kit.add(material, g, at);
}

/**
 * A moulded slab with a soft rounded edge of radius `edge` all round its top,
 * standing on y = 0 (its bottom edge hidden `sink` mm below y = 0): a wiring
 * accessory's plate, an appliance's case.
 */
export function cushion(
  w: number,
  h: number,
  d: number,
  r: number,
  edge: number,
  sink = 0,
): BufferGeometry {
  const total = h + sink;
  const b = Math.max(0.01, Math.min(edge, total / 2.05, w / 4, d / 4));
  const shape = roundedRect(new Shape(), w - 2 * b, d - 2 * b, Math.max(0.001, r - b));
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(0.001, total - 2 * b),
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 5,
    curveSegments: 10,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, b - sink, 0);
  return g;
}

/** A screw head's shape: rings of [radius, height] from its rim to its centre. */
export type HeadStyle = 'cheese' | 'pan' | 'raised';

function headRings(r: number, h: number, style: HeadStyle): [number, number][] {
  if (style === 'pan')
    return [
      [r, 0],
      [r, h * 0.3],
      [r * 0.94, h * 0.62],
      [r * 0.78, h * 0.86],
      [r * 0.5, h],
    ];
  if (style === 'raised')
    return [
      [r, 0],
      [r * 0.97, h * 0.25],
      [r * 0.85, h * 0.6],
      [r * 0.6, h * 0.88],
      [r * 0.3, h],
    ];
  return [
    [r, 0],
    [r, h * 0.8],
    [r * 0.9, h],
  ];
}

/**
 * A screw head standing on y = 0, `h` tall: cheese (flat top, chamfered rim),
 * pan (domed) or raised countersunk (a faceplate screw's shallow dome), built
 * from fine rings so it never looks faceted.
 */
export function screwHead(r: number, h: number, style: HeadStyle = 'cheese'): BufferGeometry {
  const rings = headRings(r, h, style);
  const parts: BufferGeometry[] = [];
  for (let i = 1; i < rings.length; i++) {
    const [r0, y0] = rings[i - 1]!;
    const [r1, y1] = rings[i]!;
    const band = cylinderY(r0, Math.max(0.001, y1 - y0), 36, r1);
    band.translate(0, y0, 0);
    parts.push(band);
  }
  return mergeGeometries(parts);
}

/** The head's surface height at `d` mm from its axis. */
function headHeight(rings: readonly [number, number][], d: number): number {
  for (let i = rings.length - 1; i > 0; i--) {
    const [r1, y1] = rings[i]!;
    const [r0, y0] = rings[i - 1]!;
    if (d <= r1) return y1;
    if (d <= r0) return y1 + ((y0 - y1) * (d - r1)) / (r0 - r1);
  }
  return rings[0]![1];
}

/**
 * The drive recess cut into a screw head (`screwHead` with the same r, h and
 * style), in the near-black of a hole: a slot across it (along x), a
 * Pozidriv cross with its four tick marks, or both (a combination head, as on
 * accessory terminals). The slot follows the dome, so it reads cut, not painted.
 */
export function screwDrive(
  kit: Kit,
  p: { r: number; h: number; style?: HeadStyle; drive: 'slot' | 'pozi' | 'combi' },
  at: Place = {},
): Kit {
  const rings = headRings(p.r, p.h, p.style ?? 'cheese');
  const dark = cavity();
  const lift = 0.012;
  if (p.drive !== 'pozi') {
    const width = p.r * 0.26;
    const depth = p.h * 0.55;
    const s = new Shape();
    const steps = 12;
    const reach = p.r * 0.98;
    s.moveTo(-reach, p.h - depth);
    s.lineTo(reach, p.h - depth);
    for (let i = 0; i <= steps; i++) {
      const x = reach - (2 * reach * i) / steps;
      s.lineTo(x, headHeight(rings, Math.abs(x)) + lift);
    }
    s.closePath();
    const g = new ExtrudeGeometry(s, { depth: width, bevelEnabled: false });
    g.translate(0, 0, -width / 2);
    kit.add(dark, g, at);
  }
  if (p.drive !== 'slot') {
    const arm = p.r * (p.drive === 'combi' ? 1.1 : 1.15);
    const w = p.r * 0.22;
    const top = headHeight(rings, 0);
    within(kit, at, dark, box(w, 0.05, arm), 0, top - 0.05 + lift, 0);
    if (p.drive === 'pozi') within(kit, at, dark, box(arm, 0.05, w), 0, top - 0.05 + lift, 0);
    // Pozidriv's four fine tick marks between the arms.
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      const tick = box(p.r * 0.05, 0.03, p.r * 0.32);
      tick.rotateY(a);
      within(
        kit,
        at,
        dark,
        tick,
        Math.sin(a) * p.r * 0.3,
        top - 0.02 + lift,
        Math.cos(a) * p.r * 0.3,
      );
    }
  }
  return kit;
}

/** A whole screw head with its drive: the head in `finish`, the recess dark. */
export function screw(
  kit: Kit,
  p: {
    r: number;
    h: number;
    style?: HeadStyle;
    drive: 'slot' | 'pozi' | 'combi';
    finish: Material;
  },
  at: Place = {},
): Kit {
  kit.add(p.finish, screwHead(p.r, p.h, p.style), at);
  return screwDrive(kit, p, at);
}

/**
 * A surface pattress box (BS 4662), `w` × `d`, `h` deep, standing on y = 0:
 * a moulded box with a slight draft and the round knockouts in its sides.
 */
export function pattress(
  kit: Kit,
  p: { w: number; d: number; h: number; finish: Material },
  at: Place = {},
): Kit {
  within(kit, at, p.finish, roundedBox(p.w, p.h, p.d, 3.5, 0.6));
  // Knockouts: thin round discs just proud of each side, 20 mm across.
  const seam = plastic(0xe6e3dc, 0.5);
  for (const side of [-1, 1]) {
    const k = cylinderX(10, 0.12, 40);
    within(kit, at, seam, k, side * (p.w / 2 + 0.02), p.h * 0.48, 0);
    const kz = cylinderX(10, 0.12, 40);
    kz.rotateY(Math.PI / 2);
    within(kit, at, seam, kz, 0, p.h * 0.48, side * (p.d / 2 + 0.02));
  }
  return kit;
}

/**
 * A one-gang 86 × 86 mm front plate lying face up, `h` thick at its centre,
 * with its soft bevelled edge, and its two raised-countersunk fixing screws
 * 60.3 mm apart across x (BS 4662 lugs).
 */
export function frontPlate(
  kit: Kit,
  p: {
    finish: Material;
    h?: number;
    w?: number;
    d?: number;
    screws?: Material;
    /** The fixing screws' centres (mm): 60.3 on one gang, 120.6 on a two-gang plate. */
    lugs?: number;
  },
  at: Place = {},
): Kit {
  const w = p.w ?? UK_FITTING.plate;
  const d = p.d ?? UK_FITTING.plate;
  const h = p.h ?? 8.5;
  within(kit, at, p.finish, cushion(w, h, d, 4, 3.2, 3));
  for (const sx of [-1, 1]) {
    const x = (sx * (p.lugs ?? UK_FITTING.lugs)) / 2;
    // The countersink the screw sits in, then the screw: M3.5 raised countersunk.
    within(kit, at, plastic(0xe4e1da, 0.4), cylinderY(3.6, 0.1, 40, 3.3), x, h - 0.08, 0);
    screw(
      kit,
      { r: 3.15, h: 1.1, style: 'raised', drive: 'slot', finish: p.screws ?? nickel() },
      offset(at, x, h - 0.05, 0, Math.PI / 4),
    );
  }
  return kit;
}

/** x of a local (x, z) after turning by `at.turn`. */
function rotX(at: Place, x: number, z: number): number {
  const t = at.turn ?? 0;
  return x * Math.cos(t) + z * Math.sin(t);
}
/** z of a local (x, z) after turning by `at.turn`. */
function rotZ(at: Place, x: number, z: number): number {
  const t = at.turn ?? 0;
  return -x * Math.sin(t) + z * Math.cos(t);
}

/** `at` moved by a local (x, y, z) offset, keeping its turn. */
export function offset(at: Place, x: number, y: number, z: number, turn = 0): Place {
  return {
    x: (at.x ?? 0) + rotX(at, x, z),
    y: (at.y ?? 0) + y,
    z: (at.z ?? 0) + rotZ(at, x, z),
    turn: (at.turn ?? 0) + turn,
  };
}

/**
 * A wiring accessory's rocker, `w` across x and `d` along z, in its recess:
 * a dark gap round it, the rocker tipped to its ON side (the +z half pressed
 * in), with a gentle valley at its pivot.
 */
export function rocker(
  kit: Kit,
  p: { w: number; d: number; finish: Material; mark?: Material },
  at: Place = {},
): Kit {
  within(kit, at, cavity(), roundedBox(p.w + 1.2, 0.04, p.d + 1.2, 1.2, 0.01), 0, -0.02, 0);
  const s = new Shape();
  const hd = p.d / 2;
  const high = 3.4;
  const low = 1.6;
  s.moveTo(-hd, 0);
  s.lineTo(hd, 0);
  s.lineTo(hd, low);
  s.quadraticCurveTo(hd * 0.4, low + 0.25, 0, (high + low) / 2 - 0.1);
  s.quadraticCurveTo(-hd * 0.4, high + 0.05, -hd, high);
  s.closePath();
  const g = new ExtrudeGeometry(s, {
    depth: p.w - 0.8,
    bevelEnabled: true,
    bevelThickness: 0.4,
    bevelSize: 0.4,
    bevelSegments: 3,
    curveSegments: 16,
  });
  // Profile in (z, y), extruded along x.
  g.rotateY(Math.PI / 2);
  g.translate(-(p.w - 0.8) / 2, 0, 0);
  within(kit, at, p.finish, g, 0, 0, 0);
  if (p.mark) {
    // A small red ON flash on the pressed half.
    const flash = roundedBox(p.w * 0.35, 0.3, 1.4, 0.4, 0.05);
    within(kit, at, p.mark, flash, 0, low + 0.55, hd * 0.55);
  }
  return kit;
}

/**
 * The face of a BS 1363 socket outlet lying face up, its earth at -z: the
 * line and neutral apertures 22.2 mm apart, the earth aperture 22.2 mm above
 * them, each with its shutter seen down in it. (0, 0) is the centre of the
 * three; `boss` raises a moulded pad round them.
 */
export function socketApertures(
  kit: Kit,
  p: { finish: Material; shutter?: Material },
  at: Place = {},
): Kit {
  const { line, earth } = UK_FITTING;
  const lnZ = earth.offset / 2;
  const holes: [number, number, number, number][] = [
    [-line.pitch / 2, lnZ, line.w + 1, line.t + 0.9],
    [line.pitch / 2, lnZ, line.w + 1, line.t + 0.9],
    [0, -lnZ, earth.w + 0.9, earth.t + 1],
  ];
  const shutter = p.shutter ?? plastic(0x5b5e63, 0.55);
  for (const [x, z, w, d] of holes) {
    // The aperture's chamfered lead-in, then the dark well and the shutter in it.
    within(
      kit,
      at,
      plastic(0xdedbd3, 0.4),
      roundedBox(w + 1.1, 0.06, d + 1.1, 0.5, 0.02),
      x,
      -0.03,
      z,
    );
    within(kit, at, cavity(), roundedBox(w, 0.06, d, 0.25, 0.02), x, 0.0, z);
    within(kit, at, shutter, box(w - 1.2, 0.02, d - 1.3), x, 0.05, z + 0.15);
  }
  return kit;
}

/**
 * A BS 1363 13 A plug lying on its back, pins up, its earth pin towards -z:
 * the moulded body with finger grips, the sleeved line and neutral pins and
 * the earth pin to their real sizes, the fuse carrier, and the cord grip
 * where the flex leaves at +z. (0, 0) is the centre of the pins.
 */
export function plug13A(
  kit: Kit,
  p: { finish: Material; pin?: Material; sleeve?: Material },
  at: Place = {},
): Kit {
  const { line, earth } = UK_FITTING;
  const bodyH = 23;
  const lnZ = earth.offset / 2;
  // The body: 51 mm wide, 54 mm long, a softly rounded moulding.
  within(kit, at, p.finish, cushion(51, bodyH, 54, 9, 4.5), 0, 0, 2.5);
  // Finger grips: shallow ribbed recesses down each side.
  for (const sx of [-1, 1])
    for (let i = 0; i < 6; i++)
      within(kit, at, p.finish, roundedBox(0.8, 9, 2.2, 0.35, 0.3), sx * 25.6, 7, -6 + i * 3.6);
  const pin = p.pin ?? nickel();
  const sleeve = p.sleeve ?? moulded(0x141416, 0.5);
  for (const sx of [-1, 1]) {
    const x = (sx * line.pitch) / 2;
    within(kit, at, sleeve, roundedBox(line.w, line.sleeve, line.t, 0.5, 0.05), x, bodyH, lnZ);
    within(
      kit,
      at,
      pin,
      roundedBox(line.w, line.len - line.sleeve, line.t, 0.45, 0.5),
      x,
      bodyH + line.sleeve,
      lnZ,
    );
  }
  within(kit, at, pin, roundedBox(earth.w, earth.len, earth.t, 0.45, 0.6), 0, bodyH, -lnZ);
  // The fuse carrier on the pin face, along x below the pins.
  within(kit, at, cavity(), roundedBox(31, 0.05, 9.6, 1.6, 0.01), 0, bodyH - 0.02, lnZ + 11);
  within(kit, at, p.finish, roundedBox(30, 1.1, 8.8, 1.5, 0.4), 0, bodyH - 0.6, lnZ + 11);
  // The cord grip: a tapered boot round the flex, leaving at +z.
  const boot = cylinderY(5.2, 12, 40, 4.3);
  boot.rotateX(Math.PI / 2);
  within(kit, at, p.finish, boot, 0, 8.5, 29);
  return kit;
}

/**
 * A TH35-7.5 top-hat DIN rail (EN 60715) lying along x, `len` long, standing
 * on y = 0: its flanges, the raised top and its long mounting slots.
 */
export function dinRail(kit: Kit, len: number, at: Place = {}): Kit {
  const steel = tin();
  const { w, h } = UK_FITTING.rail;
  for (const sz of [-1, 1]) {
    within(kit, at, steel, box(len, 1, 5), 0, h - 1, sz * (w / 2 - 2.5));
    within(kit, at, steel, box(len, h, 1), 0, 0, sz * (w / 2 - 5.5));
  }
  within(kit, at, steel, box(len, 1, 10), 0, 0, 0);
  for (let x = -len / 2 + 12; x < len / 2 - 8; x += 25)
    within(kit, at, cavity(), roundedBox(15, 0.05, 5.2, 2.5, 0.01), x + 7.5, 1, 0);
  return kit;
}

/**
 * A DIN-rail device (an MCB, an RCD, a main switch, a time switch) standing
 * on its rail with its front up: `modules` × 17.5 mm wide, 90 mm tall along
 * z, the 45 mm nose rising from its shoulders, a box-clamp terminal at each
 * end with its screw down a hole in the shoulder, and a toggle in a window on
 * the nose (on: towards -z). (0, 0) is its centre; it stands on y = 0.
 */
export function dinDevice(
  kit: Kit,
  p: {
    modules: number;
    finish: Material;
    toggle?: Material;
    test?: Material;
    shoulder?: number;
    front?: number;
    noToggle?: boolean;
    /** Leave out the end terminals (hidden under a consumer unit's cover). */
    noTerminals?: boolean;
  },
  at: Place = {},
): Kit {
  const w = p.modules * UK_FITTING.module - 0.4;
  const half = UK_FITTING.device / 2;
  const shoulder = p.shoulder ?? 46;
  const front = p.front ?? 66;
  const nose = UK_FITTING.nose;
  within(kit, at, p.finish, roundedBox(w, shoulder, UK_FITTING.device, 1.2, 0.8));
  within(kit, at, p.finish, cushion(w, front - shoulder, nose, 1.4, 1.2, 0.5), 0, shoulder, 0);
  // Moulding seams where the two case halves meet.
  within(kit, at, plastic(0xc9c6bf, 0.6), box(w + 0.04, 0.25, UK_FITTING.device - 2), 0, 14, 0);
  const screws = p.modules >= 2 ? [-w / 4, w / 4] : [0];
  for (const sz of p.noTerminals ? [] : [-1, 1]) {
    const z = sz * (half - 9);
    for (const x of screws) {
      // The screw down its access hole, and the wire entry in the end face.
      within(kit, at, cavity(), cylinderY(3.4, 0.05, 36), x, shoulder - 0.02, z);
      screw(
        kit,
        { r: 2.9, h: 1, style: 'cheese', drive: 'combi', finish: nickel() },
        offset(at, x, shoulder - 0.95, z),
      );
      within(
        kit,
        at,
        cavity(),
        roundedBox(Math.min(8, w - 3), 7.5, 0.05, 1, 0.01),
        x,
        12,
        sz * (half + 0.01),
      );
      within(
        kit,
        at,
        nickel(),
        roundedBox(Math.min(6.5, w - 4.5), 1.2, 0.06, 0.5, 0.01),
        x,
        13.5,
        sz * (half + 0.03),
      );
    }
  }
  if (!p.noToggle) {
    const tw = Math.min(9.5, w - 6);
    within(
      kit,
      at,
      cavity(),
      roundedBox(tw + 2, 0.05, 18, 1, 0.01),
      p.test ? -w / 2 + tw / 2 + 3 : 0,
      front - 0.02,
      -11,
    );
    const lever = roundedBox(tw, 9, 6, 1.2, 1);
    lever.rotateX(-0.45);
    within(
      kit,
      at,
      p.toggle ?? moulded(0x1d1e21, 0.45),
      lever,
      p.test ? -w / 2 + tw / 2 + 3 : 0,
      front - 3.5,
      -14,
    );
  }
  if (p.test) {
    within(kit, at, cavity(), roundedBox(6.6, 0.05, 6.6, 1, 0.01), w / 2 - 6, front - 0.02, -12);
    within(kit, at, p.test, roundedBox(6, 1.6, 6, 0.9, 0.5), w / 2 - 6, front - 0.5, -12);
  }
  return kit;
}

/**
 * A screw-down binding post (a battery or DC terminal): a knurled plastic
 * cap in `cap` on a threaded brass stud with its hex nut, standing on y = 0.
 */
export function bindingPost(
  kit: Kit,
  p: { cap: Material; stud?: Material; h?: number },
  at: Place = {},
): Kit {
  const h = p.h ?? 14;
  const stud = p.stud ?? goldPlate();
  within(kit, at, stud, cylinderY(4.2, 1.6, 6), 0, 0, 0);
  within(kit, at, stud, cylinderY(2, h * 0.45, 24), 0, 1.6, 0);
  within(kit, at, p.cap, cylinderY(5, h * 0.55, 40, 4.6), 0, h * 0.45, 0);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const rib = box(0.5, h * 0.42, 0.5);
    within(kit, at, p.cap, rib, Math.cos(a) * 4.95, h * 0.5, Math.sin(a) * 4.95);
  }
  return kit;
}

// --- Passives (#307) ---

import {
  CurvePath,
  LatheGeometry,
  LineCurve3,
  QuadraticBezierCurve3,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three/webgpu';

/** A point of a lead's path (mm). */
export type LeadPoint = readonly [number, number, number];

/**
 * A formed lead: a round wire along a polyline whose corners are bent to
 * radius `bend`, the way leads are formed on a bending tool (no kinks, no
 * overshoot). A `TubeGeometry`, so `tagPinLeads` finds the end in the Hole.
 */
export function formedLead(
  points: readonly LeadPoint[],
  radius = 0.3,
  bend = Math.max(0.5, radius * 2.2),
  radial = 12,
): TubeGeometry {
  const v = points.map(([x, y, z]) => new Vector3(x, y, z));
  const path = new CurvePath<Vector3>();
  let from = v[0]!.clone();
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i - 1]!;
    const b = v[i]!;
    const c = v[i + 1]!;
    const into = b.clone().sub(a);
    const out = c.clone().sub(b);
    const lenIn = into.length();
    const lenOut = out.length();
    into.normalize();
    out.normalize();
    const turn = Math.acos(Math.max(-1, Math.min(1, into.dot(out))));
    if (turn < 1e-3 || lenIn < 1e-6 || lenOut < 1e-6) continue;
    const t = Math.min(bend * Math.tan(turn / 2), lenIn * 0.49, lenOut * 0.49);
    const p1 = b.clone().addScaledVector(into, -t);
    const p2 = b.clone().addScaledVector(out, t);
    if (from.distanceTo(p1) > 1e-5) path.add(new LineCurve3(from, p1));
    path.add(new QuadraticBezierCurve3(p1, b.clone(), p2));
    from = p2;
  }
  path.add(new LineCurve3(from, v.at(-1)!.clone()));
  const length = path.getLength();
  return new TubeGeometry(path, Math.max(16, Math.ceil(length / 0.22)), radius, radial, false);
}

/** A body of revolution about x from [x, radius] points (mm), `segments` round. */
export function revolveX(
  profile: readonly (readonly [number, number])[],
  segments = 48,
): BufferGeometry {
  const g = new LatheGeometry(
    profile.map(([x, r]) => new Vector2(Math.max(0, r), x)),
    segments,
  );
  g.rotateZ(-Math.PI / 2);
  return g;
}

/** A body of revolution about y from [radius, y] points (mm), standing where the points say. */
export function revolveY(
  profile: readonly (readonly [number, number])[],
  segments = 48,
): BufferGeometry {
  return new LatheGeometry(
    profile.map(([r, y]) => new Vector2(Math.max(0, r), y)),
    segments,
  );
}

/**
 * A threaded bushing or screw: a saw-tooth lathe `len` long standing on y = 0,
 * major radius `r`, thread `pitch` (an M7 × 0.75 pot bushing, a fuse holder's thread).
 */
export function threaded(r: number, len: number, pitch: number, segments = 48): BufferGeometry {
  const depth = pitch * 0.54;
  const pts: [number, number][] = [
    [0, 0],
    [r - depth, 0],
  ];
  const turns = Math.floor(len / pitch);
  for (let i = 0; i < turns; i++) {
    const y = i * pitch;
    pts.push([r - depth, y + pitch * 0.1]);
    pts.push([r, y + pitch * 0.4]);
    pts.push([r, y + pitch * 0.6]);
    pts.push([r - depth, y + pitch * 0.9]);
  }
  pts.push([r - depth, len - 0.15], [r - depth - 0.15, len], [0, len]);
  return revolveY(pts, segments);
}

/**
 * Aluminium electrolytic case size (diameter × length, lead pitch and lead
 * diameter, mm) for a capacitance and rated voltage, from the case-size tables
 * of general-purpose 105 °C radial series (Nichicon VZ/PW, Panasonic FC/EEU-FR,
 * Rubycon YXF): 100 µF 25 V is 6.3 × 11, 470 µF 25 V is 10 × 16, 1000 µF 25 V
 * is 10 × 20. Picked by the CV product, as the tables are.
 */
export function electrolyticCase(
  farads: number,
  volts: number,
): { readonly d: number; readonly l: number; readonly pitch: number; readonly lead: number } {
  const cv = farads * 1e6 * volts;
  const sizes: readonly [number, number, number, number, number][] = [
    // [max CV, diameter, length, pitch, lead]
    [1100, 5, 11, 2.0, 0.5],
    [2600, 6.3, 11, 2.5, 0.5],
    [5600, 8, 11.5, 3.5, 0.6],
    [8000, 10, 12.5, 5.0, 0.6],
    [12000, 10, 16, 5.0, 0.6],
    [25000, 10, 20, 5.0, 0.6],
    [40000, 12.5, 20, 5.0, 0.6],
    [Infinity, 16, 25, 7.5, 0.8],
  ];
  const [, d, l, pitch, lead] = sizes.find(([max]) => cv <= max)!;
  return { d, l, pitch, lead };
}

// --- Semiconductors and LEDs (#308) ---

/**
 * Through-hole transistor and regulator packages, standing upright: the body's
 * base on y = 0, centred on x, its leads in the plane z = 0 and its marked face
 * toward +z. The leads are drawn by the builder (each Pin's lead is its own
 * mesh); these constants say where they leave the body.
 */

/**
 * JEDEC TO-92 (onsemi case 29, straight lead): body 4.45–5.20 wide, 4.32–5.33
 * tall, 3.18–4.19 deep; leads 0.41–0.53 × 0.39–0.50 at 1.27 pitch.
 */
export const TO92 = {
  w: 4.8,
  h: 4.7,
  /** Radius of the rounded back; the flat face is `flat` in front of the lead plane. */
  back: 2.4,
  flat: 1.35,
  pitch: 1.27,
  lead: 0.45,
  leadThick: 0.4,
} as const;

/** A shape's outline, its holes, extruded `depth` along +z with softened edges. */
function packageSlab(shape: Shape, depth: number, bevel: number, curve = 32): BufferGeometry {
  return new ExtrudeGeometry(shape, {
    depth: Math.max(0.001, depth - 2 * bevel),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: curve,
  }).translate(0, 0, bevel);
}

/** A round dimple (an ejector-pin mark) on a face looking along +z, at (x, y, z). */
function ejectorMark(kit: Kit, at: Place, x: number, y: number, z: number, r = 0.4): void {
  const g = cylinderY(r, 0.02, 24);
  g.rotateX(Math.PI / 2);
  g.translate(x, y, z + 0.01);
  kit.add(moulded(0x101012, 0.32), g, at);
}

/**
 * A TO-92 body: the D-shaped moulding (flat face toward +z, the round back
 * behind the leads) with softened top and bottom edges, the mould's parting
 * line down each side in the lead plane and an ejector-pin mark on the flat.
 */
export function to92Body(kit: Kit, at: Place = {}): Kit {
  const { w, h, back, flat } = TO92;
  const b = 0.22;
  const r = back - b;
  const f = flat - b;
  const a = Math.asin(f / r);
  const shape = new Shape();
  // Shape y is −z after the turn below: the flat face sits at shape y = −f.
  shape.moveTo(-r * Math.cos(a), -f);
  shape.lineTo(r * Math.cos(a), -f);
  shape.absarc(0, 0, r, -a, Math.PI + a, false);
  shape.closePath();
  const body = new ExtrudeGeometry(shape, {
    depth: h - 2 * b,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 3,
    curveSegments: 48,
  });
  body.rotateX(-Math.PI / 2);
  body.translate(0, b, 0);
  const piece = { add: (m: Material, g: BufferGeometry) => kit.add(m, g, at) };
  piece.add(moulded(0x1b1b1d, 0.45), body);
  // The parting line: a hair of flash down each side where the mould halves met.
  for (const side of [-1, 1]) {
    const seam = box(0.08, h - 0.6, 0.06);
    seam.translate((side * w) / 2, 0.3, 0);
    piece.add(moulded(0x232326, 0.38), seam);
  }
  ejectorMark(kit, at, 0, h * 0.2, flat, 0.38);
  return kit;
}

/**
 * JEDEC TO-220AB (ST TO-220 mechanical data): body 10.0 wide, 8.9 tall
 * (D 15.25–15.75 less H1 6.2–6.6), 4.4 thick over the tab (A 4.40–4.60); tab
 * 1.27 thick (F 1.23–1.32), 10.2 wide, its Ø3.8 hole (ØP 3.75–3.85) 2.8 below
 * its top (Q 2.65–2.95); leads 0.8 × 0.5 (b 0.61–0.88, c 0.48–0.70) at 2.54
 * (e 2.40–2.70), 2.55 in front of the tab's back (J1 2.40–2.72), each with a
 * 1.4 wide shoulder (b1 1.14–1.70) under the body.
 */
export const TO220 = {
  w: 10,
  h: 8.9,
  tabW: 10.2,
  tabTop: 15.4,
  tabThick: 1.27,
  hole: 3.8,
  holeFromTop: 2.8,
  /** The tab's back face (z) and the body's front face, the leads in z = 0. */
  back: -2.55,
  front: 1.85,
  lead: 0.8,
  leadThick: 0.5,
  shoulder: 1.4,
  shoulderLen: 3.2,
} as const;

/** A tab outline (x across, y up) with locking notches in its sides and a round hole. */
function tabShape(
  w: number,
  top: number,
  notchY: number,
  hole: { y: number; r: number },
  bottom = 0,
): Shape {
  const s = new Shape();
  const hw = w / 2;
  s.moveTo(-hw, bottom);
  s.lineTo(hw, bottom);
  s.lineTo(hw, notchY - 0.55);
  s.absarc(hw, notchY, 0.55, -Math.PI / 2, Math.PI / 2, true);
  s.lineTo(hw, top - 0.35);
  s.lineTo(hw - 0.35, top);
  s.lineTo(-hw + 0.35, top);
  s.lineTo(-hw, top - 0.35);
  s.lineTo(-hw, notchY + 0.55);
  s.absarc(-hw, notchY, 0.55, Math.PI / 2, -Math.PI / 2, true);
  s.closePath();
  const h = new Shape();
  h.absarc(0, hole.y, hole.r, 0, Math.PI * 2, true);
  s.holes.push(h);
  return s;
}

/**
 * A TO-220: the tin-plated copper tab across the whole back, with its hole and
 * the side notches that lock it into the moulding, and the moulded body in
 * front with its chamfered top, ejector-pin marks and the step where the
 * moulding meets the tab.
 */
export function to220Body(kit: Kit, at: Place = {}): Kit {
  const t = TO220;
  const piece = { add: (m: Material, g: BufferGeometry) => kit.add(m, g, at) };
  const tab = packageSlab(
    // The bevel grows the outline, so draw it that much inside the drawing's size.
    tabShape(
      t.tabW - 0.12,
      t.tabTop - 0.06,
      t.h + 1.5,
      { y: t.tabTop - t.holeFromTop, r: t.hole / 2 + 0.06 },
      0.06,
    ),
    t.tabThick,
    0.06,
    48,
  );
  tab.translate(0, 0, t.back);
  piece.add(tin(), tab);
  // The moulding: a front block with a chamfered top edge, standing on the tab.
  const depth = t.front - (t.back + t.tabThick);
  const s = new Shape();
  const c = 1.1;
  const b = 0.18;
  s.moveTo(-depth / 2 + b, b);
  s.lineTo(depth / 2 - b, b);
  s.lineTo(depth / 2 - b, t.h - c);
  s.lineTo(depth / 2 - b - c * 0.6, t.h - b);
  s.lineTo(-depth / 2 + b, t.h - b);
  s.closePath();
  // Profile in (z, y), extruded across x.
  const body = packageSlab(s, t.w, b, 4);
  body.rotateY(-Math.PI / 2);
  body.translate(t.w / 2, 0, t.back + t.tabThick + depth / 2);
  piece.add(moulded(0x18181a, 0.5), body);
  ejectorMark(kit, at, -t.w / 2 + 2, 1.9, t.front, 0.55);
  ejectorMark(kit, at, t.w / 2 - 2, 1.9, t.front, 0.55);
  return kit;
}

/**
 * TO-126 / SOT32 (NXP SOT32 outline): body 7.5 wide (E 7.2–7.8), 10.8 tall
 * (D 10.5–11.1), 2.5 thick (A 2.3–2.7); Ø3.1 hole (P 3.0–3.2) 3.75 below the
 * top (P1 3.6–3.9); leads 0.77 × 0.52 (bp 0.65–0.88, c 0.45–0.60) at 2.29
 * (e1), wider for the first 2.0 under the body (L1 ≤ 2.54).
 */
export const TO126 = {
  w: 7.5,
  h: 10.8,
  thick: 2.5,
  back: -1.0,
  hole: 3.1,
  holeFromTop: 3.75,
  pitch: 2.29,
  lead: 0.77,
  leadThick: 0.52,
  shoulder: 1.25,
  shoulderLen: 2.0,
} as const;

/**
 * A TO-126: an all-moulded body with a through hole (countersunk ring on the
 * front), the exposed metal heat-spreader in a recess on its back, and
 * ejector-pin marks.
 */
export function to126Body(kit: Kit, at: Place = {}): Kit {
  const t = TO126;
  const piece = { add: (m: Material, g: BufferGeometry) => kit.add(m, g, at) };
  const s = new Shape();
  const b = 0.15;
  const hw = t.w / 2 - b;
  const c = 0.5;
  s.moveTo(-hw, b);
  s.lineTo(hw, b);
  s.lineTo(hw, t.h - b - c);
  s.lineTo(hw - c, t.h - b);
  s.lineTo(-hw + c, t.h - b);
  s.lineTo(-hw, t.h - b - c);
  s.closePath();
  const hole = new Shape();
  hole.absarc(0, t.h - t.holeFromTop, t.hole / 2 + b, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const body = packageSlab(s, t.thick, b, 48);
  body.translate(0, 0, t.back);
  piece.add(moulded(0x1a1a1c, 0.5), body);
  // The countersink round the hole on the front.
  const ring = new Shape();
  ring.absarc(0, 0, t.hole / 2 + 0.7, 0, Math.PI * 2, false);
  const inner = new Shape();
  inner.absarc(0, 0, t.hole / 2 + 0.02, 0, Math.PI * 2, true);
  ring.holes.push(inner);
  const sink = new ExtrudeGeometry(ring, { depth: 0.03, bevelEnabled: false, curveSegments: 48 });
  sink.translate(0, t.h - t.holeFromTop, t.back + t.thick + 0.005);
  piece.add(moulded(0x111113, 0.35), sink);
  // The heat spreader showing through the back: a tin-plated plate below the hole.
  const plate = box(t.w - 2.2, t.h - t.holeFromTop - t.hole / 2 - 1.6, 0.04);
  plate.translate(0, 0.9, t.back - 0.015);
  piece.add(tin(), plate);
  ejectorMark(kit, at, -hw + 1.3, 1.2, t.back + t.thick, 0.45);
  return kit;
}

/**
 * SOT-223 (JEDEC TO-261AA, e.g. the AMS1117 drawing): body 6.5 × 3.5 × 1.6
 * (6.3–6.7, 3.3–3.7, 1.5–1.7), 7.0 across the leads (6.7–7.3); three 0.7 wide
 * leads (0.6–0.84) at 2.3 and the 3.0 wide tab (2.9–3.1) opposite, 0.26 thick.
 * Lying flat on y = 0, its three leads toward +z.
 */
export const SOT223 = { w: 6.5, d: 3.5, h: 1.6, span: 7, pitch: 2.3, lead: 0.7, tab: 3 } as const;

/** A gull-wing lead out along +z from the body's edge at `edge`, `w` wide. */
function gullLead(
  x: number,
  edge: number,
  reach: number,
  w: number,
  exit: number,
): BufferGeometry[] {
  const t = 0.26;
  const out = reach * 0.4;
  const a = box(w, t, out);
  a.translate(x, exit - t / 2, edge + out / 2);
  const drop = box(w, exit, t);
  drop.translate(x, 0, edge + out - t / 2);
  const foot = box(w, t, reach - out + t);
  foot.translate(x, 0, edge + out - t + (reach - out + t) / 2);
  return [a, drop, foot];
}

/** A SOT-223 lying on a board: body, three gull-wing leads, the wide tab and a pin-1 dot. */
export function sot223Package(kit: Kit, at: Place = {}): Kit {
  const p = SOT223;
  const piece = { add: (m: Material, g: BufferGeometry) => kit.add(m, g, at) };
  const standoff = 0.06;
  const body = roundedBox(p.w, p.h, p.d, 0.15, 0.12);
  body.translate(0, standoff, 0);
  piece.add(moulded(0x1b1b1d, 0.5), body);
  const reach = (p.span - p.d) / 2;
  for (const i of [-1, 0, 1])
    for (const g of gullLead(i * p.pitch, p.d / 2, reach, p.lead, 0.8)) piece.add(tin(), g);
  for (const g of gullLead(0, p.d / 2, reach, p.tab, 0.8)) piece.add(tin(), g.rotateY(Math.PI));
  const dot = cylinderY(0.3, 0.02, 20);
  dot.translate(-p.w / 2 + 0.8, standoff + p.h, p.d / 2 - 0.7);
  piece.add(moulded(0x0b0b0c, 0.3), dot);
  return kit;
}

// --- Chips: DIP packages (#310) ---

/**
 * Plastic DIP body lengths (mm) on the 7.62 mm row, by pin count. Nominal
 * values of JEDEC MS-001 as drawn in TI's "P" (PDIP-8, 9.81) and "N"
 * (PDIP-14/16 19.30, PDIP-18 22.86, PDIP-20 26.04) package outlines; the
 * 4-pin optocoupler from the PC817/LTV-817 drawing (4.58) and the 6-pin from
 * the 4N25/4N35 drawing (8.50).
 */
export const DIP_LENGTH: Readonly<Record<number, number>> = {
  4: 4.58,
  6: 8.5,
  8: 9.81,
  14: 19.3,
  16: 19.3,
  18: 22.86,
  20: 26.04,
  // Microchip's 28-lead skinny PDIP (SP): D nominal 1.365 in (MCP23017).
  28: 34.67,
};

/**
 * JEDEC MS-001 (TI "N"/"P") nominal sizes (mm): body width E1 6.35, body
 * thickness A2 3.30, body clear of the seating plane A1 0.51, lead b 0.46
 * wide into the hole, shoulder b1 1.52 wide, lead frame c 0.25 thick. `seat`
 * is how far above the board the shoulder's taper lifts the seating plane.
 */
export const DIP_MS001 = {
  width: 6.35,
  height: 3.3,
  standoff: 0.51,
  pin: 0.46,
  shoulder: 1.52,
  lead: 0.25,
  seat: 0.45,
} as const;

/** The body length (mm) of a DIP of `pins` pins on a `row` mm row. */
export function dipLength(pins: number, row = 7.62): number {
  const table = row === 7.62 ? DIP_LENGTH[pins] : undefined;
  return table ?? (pins / 2) * 2.54 - 0.3;
}

/**
 * The outline of one ring of a moulded body seen from above: a rectangle
 * `len` along x by `w` along z with corners of radius `r`, counter-clockwise
 * in (x, z), with a semicircular notch of radius `notch` cut into its -x end.
 * The notch's ends are doubled so the groove keeps sharp edges.
 */
function bodyOutline(len: number, w: number, r: number, notch: number): [number, number][] {
  const hx = len / 2;
  const hz = w / 2;
  const c = Math.max(0.02, Math.min(r, hx - 0.01, hz - 0.01));
  const pts: [number, number][] = [];
  const arc = (cx: number, cz: number, rad: number, a0: number, a1: number, n: number) => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push([cx + rad * Math.cos(a), cz + rad * Math.sin(a)]);
    }
  };
  const seg = 6;
  arc(hx - c, -hz + c, c, -Math.PI / 2, 0, seg);
  arc(hx - c, hz - c, c, 0, Math.PI / 2, seg);
  arc(-hx + c, hz - c, c, Math.PI / 2, Math.PI, seg);
  if (notch > 0) {
    pts.push([-hx, notch]);
    arc(-hx, 0, notch, Math.PI / 2, -Math.PI / 2, 16);
    pts.push([-hx, -notch]);
  }
  arc(-hx + c, -hz + c, c, Math.PI, Math.PI * 1.5, seg);
  return pts;
}

interface BodyRing {
  readonly y: number;
  readonly len: number;
  readonly w: number;
  readonly r: number;
}

/**
 * A solid lofted through rings of the same outline: smooth-shaded walls in
 * bands between rings (sharp at each ring, so drafts and chamfers read), and
 * flat caps fanned from the centre (the outline is star-shaped about it).
 */
function loftBody(
  rings: readonly BodyRing[],
  notch: number,
  caps: { top: boolean; bottom: boolean },
): BufferGeometry {
  const outlines = rings.map((r) => bodyOutline(r.len, r.w, r.r, notch));
  const parts: BufferGeometry[] = [];
  const n = outlines[0]!.length;
  for (let k = 0; k + 1 < rings.length; k++) {
    const a = outlines[k]!;
    const b = outlines[k + 1]!;
    const pos: number[] = [];
    for (let i = 0; i < n; i++) pos.push(a[i]![0], rings[k]!.y, a[i]![1]);
    for (let i = 0; i < n; i++) pos.push(b[i]![0], rings[k + 1]!.y, b[i]![1]);
    const idx: number[] = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      idx.push(i, n + j, j, i, n + i, n + j);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    parts.push(g);
  }
  const cap = (k: number, up: boolean) => {
    const o = outlines[k]!;
    const y = rings[k]!.y;
    const pos: number[] = [];
    for (let i = 0; i < n; i++) {
      const p = o[i]!;
      const q = o[(i + 1) % n]!;
      if (up) pos.push(0, y, 0, q[0], y, q[1], p[0], y, p[1]);
      else pos.push(0, y, 0, p[0], y, p[1], q[0], y, q[1]);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    const normal = new Float32Array(pos.length);
    for (let i = 1; i < normal.length; i += 3) normal[i] = up ? 1 : -1;
    g.setAttribute('normal', new BufferAttribute(normal, 3));
    parts.push(g);
  };
  if (caps.bottom) cap(0, false);
  if (caps.top) cap(rings.length - 1, true);
  return mergeGeometries(parts);
}

/**
 * A moulded DIP body standing on y = 0, centred on x and z: drafted walls
 * below and above the mould's parting line (`parting` mm up), a slight flash
 * lip along that line, a chamfered top edge, and the semicircular pin-1 notch
 * moulded into the upper half of its -x end (`notch` radius; 0 for none).
 */
export function dipBody(p: {
  readonly len: number;
  readonly w: number;
  readonly h: number;
  readonly parting?: number;
  readonly notch?: number;
  readonly r?: number;
}): BufferGeometry {
  const parting = p.parting ?? p.h * 0.38;
  const r = p.r ?? 0.3;
  const notch = p.notch ?? 0;
  // About 6° of draft on the moulded walls, as on the MS-001 drawing.
  const draft = 0.1;
  const lower = parting * draft;
  const upper = (p.h - parting) * draft;
  const ch = Math.min(0.14, p.h * 0.05);
  const lip = 0.035;
  const bottom = loftBody(
    [
      { y: 0, len: p.len - 2 * lower, w: p.w - 2 * lower, r },
      { y: parting, len: p.len + 2 * lip, w: p.w + 2 * lip, r: r + lip },
    ],
    0,
    { top: true, bottom: true },
  );
  const top = loftBody(
    [
      { y: parting, len: p.len, w: p.w, r },
      { y: parting + 0.06, len: p.len, w: p.w, r },
      { y: p.h - ch, len: p.len - 2 * upper, w: p.w - 2 * upper, r },
      {
        y: p.h,
        len: p.len - 2 * (upper + ch),
        w: p.w - 2 * (upper + ch),
        r: Math.max(0.05, r - ch),
      },
    ],
    notch,
    { top: true, bottom: false },
  );
  return mergeGeometries([bottom, top]);
}

/**
 * One stamped DIP lead in its hole at (x, z), as one geometry: the narrow pin
 * (`pin` wide, MS-001 b) from `below` mm under the board, a taper up to the
 * wide shoulder (`shoulder`, b1) that seats the package `seat` mm up, the
 * shoulder up to a bend at `exitY`, and the lead frame running in to the
 * body's side at z = `edge`. With `under` set the body overhangs the row and
 * the lead runs straight up into its underside at that height instead.
 */
export function dipLeadGeometry(o: {
  readonly x: number;
  readonly z: number;
  readonly edge: number;
  readonly exitY: number;
  readonly below: number;
  readonly under?: number;
  readonly pin?: number;
  readonly shoulder?: number;
  readonly seat?: number;
}): BufferGeometry {
  const t = DIP_MS001.lead;
  const pin = o.pin ?? DIP_MS001.pin;
  const sh = o.shoulder ?? DIP_MS001.shoulder;
  const seat = o.seat ?? DIP_MS001.seat;
  const bendR = 0.22 + t / 2;
  const top = o.under !== undefined ? o.under + 0.1 : o.exitY - bendR;
  // The lead seen face on (x across, y up), stamped from the frame `t` thick.
  const s = new Shape();
  const pointed = o.below > 0.5;
  const tip = Math.min(0.12, pin / 4);
  const foot = pointed ? -o.below + 0.35 : 0;
  if (pointed) {
    s.moveTo(-pin / 2 + tip, -o.below);
    s.lineTo(pin / 2 - tip, -o.below);
    s.lineTo(pin / 2, foot);
  } else s.moveTo(pin / 2, foot);
  if (sh > pin) {
    if (pointed) s.lineTo(pin / 2, 0);
    s.lineTo(sh / 2, seat);
    s.lineTo(sh / 2, top);
    s.lineTo(-sh / 2, top);
    s.lineTo(-sh / 2, seat);
    if (pointed) s.lineTo(-pin / 2, 0);
  } else {
    s.lineTo(pin / 2, top);
    s.lineTo(-pin / 2, top);
  }
  s.lineTo(-pin / 2, foot);
  s.closePath();
  const face = new ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
  face.translate(0, 0, -t / 2);
  const parts: BufferGeometry[] = [face];
  if (o.under === undefined) {
    // Built with the body towards -z, then turned to face the real side.
    const reach = Math.abs(o.z - o.edge);
    const bend = new Shape();
    const ri = bendR - t / 2;
    const ro = bendR + t / 2;
    const segs = 10;
    for (let i = 0; i <= segs; i++) {
      const a = (Math.PI / 2) * (i / segs);
      const px = ro * Math.cos(a);
      const py = ro * Math.sin(a);
      if (i === 0) bend.moveTo(px, py);
      else bend.lineTo(px, py);
    }
    for (let i = segs; i >= 0; i--) {
      const a = (Math.PI / 2) * (i / segs);
      bend.lineTo(ri * Math.cos(a), ri * Math.sin(a));
    }
    bend.closePath();
    // Shape (u, v) → (z, y); extruded along x across the lead's width.
    const bg = new ExtrudeGeometry(bend, { depth: sh, bevelEnabled: false, curveSegments: 1 });
    bg.rotateY(-Math.PI / 2);
    bg.translate(sh / 2, 0, 0);
    bg.translate(0, top, -bendR);
    const run = Math.max(0.05, reach + 0.15 - bendR);
    const frame = box(sh, t, run);
    frame.translate(0, o.exitY - t / 2, -bendR - run / 2);
    parts.push(bg, frame);
  }
  const g = mergeGeometries(parts);
  if (o.edge > o.z && o.under === undefined) g.rotateY(Math.PI);
  g.translate(o.x, 0, o.z);
  return g;
}

// --- Switches and inputs (#309) ---

// Imported here rather than at the top so the lanes' sections merge cleanly.
import { LatheGeometry as SwitchLathe, Vector2 as SwitchV2 } from 'three/webgpu';

/** A body of revolution about y from [radius, y] points, bottom to top. */
export function switchLathe(
  profile: readonly (readonly [number, number])[],
  segments = 48,
): BufferGeometry {
  return new SwitchLathe(
    profile.map(([r, y]) => new SwitchV2(Math.max(0, r), y)),
    segments,
  );
}

/**
 * A threaded bushing standing on y = 0: `len` tall, outer radius `r`, its
 * thread cut at `pitch` (mm) with a chamfered top round a bore of `bore`.
 */
export function threadedBushing(p: {
  r: number;
  len: number;
  pitch: number;
  bore?: number;
  segments?: number;
}): BufferGeometry {
  const depth = Math.min(0.35, p.pitch * 0.45);
  const pts: [number, number][] = [
    [0, 0],
    [p.r - depth, 0],
  ];
  const turns = Math.floor((p.len - 0.6) / p.pitch);
  for (let i = 0; i < turns; i++) {
    const y = 0.2 + i * p.pitch;
    pts.push([p.r - depth, y], [p.r, y + p.pitch * 0.4], [p.r, y + p.pitch * 0.55]);
  }
  pts.push([p.r - depth, p.len - 0.25], [p.r - depth - 0.25, p.len]);
  const bore = p.bore ?? p.r * 0.55;
  pts.push([bore, p.len], [bore, p.len - 1.2], [0, p.len - 1.2]);
  return switchLathe(pts, p.segments ?? 48);
}

function polygonShape(n: number, r: number, turn = 0): Shape {
  const s = new Shape();
  for (let i = 0; i <= n; i++) {
    const a = turn + (i / n) * Math.PI * 2;
    if (i === 0) s.moveTo(r * Math.cos(a), r * Math.sin(a));
    else s.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  return s;
}

function circlePath(r: number, x = 0, y = 0): Shape {
  const s = new Shape();
  s.absarc(x, y, r, 0, Math.PI * 2, true);
  return s;
}

/** A flat shape extruded `h` up from y = 0, with a small bevel on its edges. */
function slab(shape: Shape, h: number, bevel = 0.12, curve = 32): BufferGeometry {
  const b = Math.min(bevel, h / 3);
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(0.001, h - 2 * b),
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: curve,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, b, 0);
  return g;
}

/** A hex nut standing on y = 0: `af` across the flats, `h` thick, round a `hole`. */
export function hexNut(af: number, h: number, hole: number): BufferGeometry {
  const s = polygonShape(6, af / Math.sqrt(3), Math.PI / 6);
  s.holes.push(circlePath(hole));
  return slab(s, h, Math.min(0.25, h * 0.2), 40);
}

/** A flat washer standing on y = 0, with a key tab (`tab` mm out at +x) when keyed. */
export function washer(od: number, id: number, t: number, tab = 0): BufferGeometry {
  const s = new Shape();
  if (tab > 0) {
    const a = Math.asin(0.9 / (od / 2));
    s.absarc(0, 0, od / 2, a, Math.PI * 2 - a, false);
    s.lineTo(od / 2 + tab, -0.9);
    s.lineTo(od / 2 + tab, 0.9);
    s.closePath();
  } else s.absarc(0, 0, od / 2, 0, Math.PI * 2, false);
  s.holes.push(circlePath(id / 2));
  return slab(s, t, 0.05, 48);
}

/**
 * A stamped solder lug standing on y = 0 in the x–y plane: `w` wide, `len`
 * tall, `t` thick, with a round solder hole near its top and a cut tip.
 */
export function solderLug(w: number, len: number, t: number, hole = 0): BufferGeometry {
  const s = new Shape();
  s.moveTo(-w * 0.3, 0);
  s.lineTo(w * 0.3, 0);
  s.lineTo(w / 2, Math.min(0.8, len * 0.2));
  s.lineTo(w / 2, len);
  s.lineTo(-w / 2, len);
  s.lineTo(-w / 2, Math.min(0.8, len * 0.2));
  s.closePath();
  if (hole > 0) s.holes.push(circlePath(hole / 2, 0, len * 0.62));
  const g = new ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 16 });
  g.translate(0, 0, -t / 2);
  return g;
}

/**
 * A stamped, flat through-hole lead standing in its Hole at the origin: from
 * `bottom` (in the Hole) up to `top`, `w` × `t` mm, its tip chamfered. One
 * geometry, so a Pin's lead stays a single mesh (`tagPinLeads`).
 */
export function flatLead(w: number, t: number, top: number, bottom = -3): BufferGeometry {
  const s = new Shape();
  s.moveTo(-w * 0.25, bottom);
  s.lineTo(w * 0.25, bottom);
  s.lineTo(w / 2, bottom + w * 0.5);
  s.lineTo(w / 2, top);
  s.lineTo(-w / 2, top);
  s.lineTo(-w / 2, bottom + w * 0.5);
  s.closePath();
  const g = new ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 4 });
  g.translate(0, 0, -t / 2);
  return g;
}

export interface TactSwitch {
  /** Body side (mm): 6 for a 6 × 6, 12 for a 12 × 12. */
  readonly size: number;
  /** Height of the moulded base (mm) and of the stand-off feet under it. */
  readonly baseH: number;
  readonly feet?: number;
}

/**
 * A through-hole tactile switch's body (6 × 6 or 12 × 12 mm), standing on
 * its feet: a moulded black base and the stamped steel cover over it, its
 * tabs folded down the two sides without legs (±x) to clip under the base,
 * four embossed dimples and a raised collar round the plunger hole. The
 * plunger and legs are the builder's (the plunger moves). Returns the
 * cover's top height.
 */
export function tactSwitch(kit: Kit, p: TactSwitch, at: Place = {}): number {
  const s = p.size;
  const feet = p.feet ?? 0.3;
  const base = roundedBox(s, p.baseH, s, 0.25, 0.12);
  base.translate(0, feet, 0);
  kit.add(moulded(0x1b1b1d, 0.55), base, at);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const foot = cylinderY(s * 0.06, feet + 0.05, 16);
      foot.translate(sx * s * 0.36, 0, sz * s * 0.36);
      kit.add(moulded(0x1b1b1d, 0.55), foot, at);
    }
  const top = feet + p.baseH;
  const t = s > 8 ? 0.3 : 0.25;
  const cover = roundedBox(s - 0.05, t, s - 0.05, 0.3, 0.06);
  cover.translate(0, top, 0);
  const steel = nickel();
  kit.add(steel, cover, at);
  // Tabs: down each side without legs, a slot in each at the base's latch.
  const tabs = s > 8 ? [-s * 0.27, s * 0.27] : [0];
  const tabW = s > 8 ? 2.6 : 2.4;
  for (const side of [-1, 1])
    for (const z of tabs) {
      const tab = box(t, p.baseH - 0.2, tabW);
      tab.translate(side * (s / 2 + t / 2), feet + 0.2, z);
      kit.add(steel, tab, at);
      const slot = box(0.04, p.baseH * 0.35, tabW * 0.5);
      slot.translate(side * (s / 2 + t + 0.01), feet + p.baseH * 0.35, z);
      kit.add(cavity(), slot, at);
    }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const dimple = switchLathe(
        [
          [0, 0],
          [s * 0.07, 0],
          [s * 0.05, 0.08],
          [0, 0.1],
        ],
        24,
      );
      dimple.translate(sx * s * 0.36, top + t, sz * s * 0.36);
      kit.add(steel, dimple, at);
    }
  const collar = switchLathe(
    [
      [s * 0.3, 0],
      [s * 0.34, 0],
      [s * 0.33, 0.12],
      [s * 0.3, 0.15],
    ],
    48,
  );
  collar.translate(0, top + t, 0);
  kit.add(steel, collar, at);
  return top + t;
}

/**
 * A sealed sugar-cube power relay's case (SRD-style, 19.2 × 15.5 × 15.4 mm,
 * x × z × y): an opaque moulded cover over a black epoxy-sealed base, on four
 * stand-off ribs, with the moulding's soft edges, its parting seam, an
 * ejector-pin mark and the sealed vent nib on top. Its legend is printed by
 * the builder. Returns the top's height.
 */
export function relayCase(kit: Kit, p: { colour: number }, at: Place = {}): number {
  const W = 19.2;
  const D = 15.5;
  const H = 15.4;
  const lift = 0.4;
  const shell = moulded(p.colour, 0.38);
  kit.add(shell, roundedBox(W, H - lift, D, 0.55, 0.45), { ...at, y: (at.y ?? 0) + lift });
  // The epoxy seal filling the open base, just inside the cover's rim.
  const seal = roundedBox(W - 0.9, 0.12, D - 0.9, 0.3, 0.03);
  seal.translate(0, lift - 0.06, 0);
  kit.add(moulded(0x121214, 0.3), seal, at);
  for (const x of [-W / 2 + 1.2, W / 2 - 1.2]) {
    const rib = box(1.2, lift, D - 2);
    rib.translate(x, 0, 0);
    kit.add(moulded(0x121214, 0.5), rib, at);
  }
  // The parting seam a little above the base, all round.
  const seam = roundedBox(W + 0.02, 0.06, D + 0.02, 0.55, 0.01);
  seam.translate(0, lift + 1.6, 0);
  kit.add(moulded(p.colour - 0x0a0a0a, 0.5), seam, at);
  // The sealed vent nib and an ejector-pin mark on the top.
  const nib = cylinderY(0.55, 0.35, 24, 0.4);
  nib.translate(W / 2 - 1.6, H, -D / 2 + 1.6);
  kit.add(shell, nib, at);
  const pin = cylinderY(0.9, 0.02, 32);
  pin.translate(-W / 2 + 2.2, H, D / 2 - 2.2);
  kit.add(moulded(p.colour - 0x060606, 0.6), pin, at);
  return H;
}

/**
 * A subminiature lever microswitch's moulded body (KW11-style, 12.8 × 6.5 ×
 * 5.8 mm, x × y × z), standing on y = 0: two halves riveted together with
 * the seam between them, two mounting holes through, and the plunger
 * showing at the top (`plungerX` along x). Returns the body's top height.
 */
export function microswitchBody(
  kit: Kit,
  p: { w?: number; h?: number; d?: number; plungerX?: number },
  at: Place = {},
): number {
  const w = p.w ?? 12.8;
  const h = p.h ?? 6.5;
  const d = p.d ?? 5.8;
  const body = moulded(0x1a1a1c, 0.45);
  for (const side of [-1, 1]) {
    const half = roundedBox(w, h, d / 2 - 0.03, 0.4, 0.25);
    half.translate(0, 0, (side * (d / 2 + 0.03)) / 2);
    kit.add(body, half, at);
  }
  const seam = box(w - 0.6, h - 0.6, 0.06);
  seam.translate(0, 0.3, 0);
  kit.add(cavity(), seam, at);
  // Mounting holes 6.5 mm apart (KW11 drawing), right through, with a raised boss each side.
  for (const dx of [-3.25, 3.25]) {
    const hole = cylinderY(1.15, d + 0.06, 32);
    hole.rotateX(Math.PI / 2);
    hole.translate(dx, h * 0.38, -(d / 2 + 0.03));
    kit.add(cavity(), hole, at);
    for (const side of [-1, 1]) {
      const boss = switchLathe(
        [
          [1.15, 0],
          [1.75, 0],
          [1.6, 0.12],
          [1.15, 0.12],
        ],
        32,
      );
      boss.rotateX((side * Math.PI) / 2);
      boss.translate(dx, h * 0.38, side * (d / 2));
      kit.add(body, boss, at);
    }
  }
  const plunger = roundedBox(1.6, 0.9, 2.2, 0.3, 0.15);
  plunger.translate(p.plungerX ?? 2.2, h - 0.2, 0);
  kit.add(plastic(0xb8332a, 0.4), plunger, at);
  return h;
}

/**
 * An SS12D00-style slide switch's body (8.6 × 3.6 mm footprint), standing on
 * its moulded stand-offs: the black base, the stamped steel frame folded
 * over it with its slot and the crimp tabs at both long sides. `k` scales it
 * for the subminiature one. Returns the frame's top height.
 */
export function slideSwitchBody(
  kit: Kit,
  p: { len: number; w: number; h: number },
  at: Place = {},
): number {
  const standoff = 0.4;
  const base = roundedBox(p.len - 0.3, p.h * 0.45, p.w - 0.2, 0.15, 0.08);
  base.translate(0, standoff, 0);
  const plastic0 = moulded(0x1b1b1d, 0.5);
  kit.add(plastic0, base, at);
  for (const x of [-p.len / 2 + 0.6, p.len / 2 - 0.6]) {
    const foot = box(0.8, standoff + 0.05, p.w - 0.6);
    foot.translate(x, 0, 0);
    kit.add(plastic0, foot, at);
  }
  const steel = nickel();
  const t = 0.2;
  const topY = standoff + p.h;
  const plate = roundedBox(p.len, t, p.w, 0.12, 0.04);
  plate.translate(0, topY - t, 0);
  kit.add(steel, plate, at);
  for (const side of [-1, 1]) {
    const end = box(t, p.h - 0.3, p.w);
    end.translate(side * (p.len / 2 - t / 2), standoff + 0.3, 0);
    kit.add(steel, end, at);
    // Crimp tabs folded under the base at each long side.
    for (const x of [-p.len * 0.28, p.len * 0.28]) {
      const tab = box(1.2, p.h * 0.62, t);
      tab.translate(x, standoff + p.h * 0.38 - 0.2, side * (p.w / 2 + t / 2));
      kit.add(steel, tab, at);
    }
  }
  const slot = roundedBox(p.len * 0.52, 0.03, p.w * 0.5, 0.2, 0.01);
  slot.translate(0, topY, 0);
  kit.add(cavity(), slot, at);
  return topY;
}

// --- Modules and displays (#310, #311) ---

/** A copper net: pads (model x, z in mm) joined in a chain by traces. */
export type Net = readonly (readonly [number, number])[];

/** A pen for a module board's print, in the model's own millimetres (x, z). */
export interface BoardPen {
  readonly ctx: CanvasRenderingContext2D;
  readonly mm: (v: number) => number;
  /** Model (x, z) to canvas pixels. */
  at(x: number, z: number): [number, number];
  /** Centred silkscreen text at model (x, z), `size` mm tall. */
  text(text: string, x: number, z: number, size?: number, colour?: string): void;
  /** A silkscreen outline of a part, a rectangle centred at model (x, z). */
  outline(x: number, z: number, w: number, d: number, width?: number): void;
  /** A silkscreen line through model points. */
  line(points: readonly (readonly [number, number])[], width?: number): void;
}

/** A module board's print: its size, centre and top, and the copper under its mask. */
export interface BoardArt {
  readonly key: string;
  /** Board size (mm) along x and z, its centre and the height of its top face. */
  readonly w: number;
  readonly d: number;
  readonly cx: number;
  readonly cz: number;
  readonly y: number;
  /** The solder mask colour (copper shows through it a little lighter). */
  readonly mask: number;
  /** Nets in model (x, z): each a chain of pads joined by traces. */
  readonly nets?: readonly Net[];
  /** Parts kept clear of scattered vias: centre (x, z) and size (w, d) in model mm. */
  readonly parts?: readonly (readonly [number, number, number, number])[];
  /** Stitching vias to scatter (default: one per 40 mm²). */
  readonly vias?: number;
  /** Trace width (mm). */
  readonly width?: number;
}

/**
 * A module board's print in one plane: the copper traces and vias under the
 * mask (`copperArt`, its nets joining the real pads and parts) and then the
 * silkscreen `draw` adds, all in model millimetres. Null without a DOM.
 */
export function boardArt(a: BoardArt, draw?: (pen: BoardPen) => void): Object3D | null {
  const x0 = a.cx - a.w / 2;
  const z0 = a.cz - a.d / 2;
  return pcbPrint(a.key, { w: a.w, d: a.d }, { x: a.cx, y: a.y + 0.012, z: a.cz }, (ctx, mm) => {
    const keepOut: (readonly [number, number, number, number])[] = (a.parts ?? []).map(
      ([x, z, w, d]) => [x - w / 2 - x0, z - d / 2 - z0, w, d] as const,
    );
    for (const net of a.nets ?? [])
      for (const [x, z] of net) keepOut.push([x - x0 - 0.9, z - z0 - 0.9, 1.8, 1.8]);
    copperArt(ctx, mm, {
      w: a.w,
      d: a.d,
      mask: a.mask,
      seed: a.key,
      nets: (a.nets ?? []).map((net) => net.map(([x, z]) => [x - x0, z - z0] as const)),
      keepOut,
      ...(a.vias !== undefined && { vias: a.vias }),
      ...(a.width !== undefined && { width: a.width }),
    });
    const at = (x: number, z: number): [number, number] => [mm(x - x0), mm(z - z0)];
    draw?.({
      ctx,
      mm,
      at,
      text: (text, x, z, size = 0.8, colour = SILK) =>
        silkText(ctx, mm, text, x - x0, z - z0, size, colour),
      outline: (x, z, w, d, width = 0.15) => {
        ctx.strokeStyle = SILK;
        ctx.lineWidth = mm(width);
        ctx.strokeRect(...at(x - w / 2, z - d / 2), mm(w), mm(d));
      },
      line: (points, width = 0.15) => {
        ctx.strokeStyle = SILK;
        ctx.lineWidth = mm(width);
        ctx.beginPath();
        points.forEach(([x, z], i) =>
          i === 0 ? ctx.moveTo(...at(x, z)) : ctx.lineTo(...at(x, z)),
        );
        ctx.stroke();
      },
    });
  });
}

/** Amber polyimide of a display's flex cable. */
export function polyimide(): Material {
  return plastic(0xb8680f, 0.32);
}

/** The bare edge of a display's glass: pale green, a little see-through. */
export function glassEdge(): Material {
  return translucent(0x8fb3aa, 0.32);
}

/**
 * A display's flex (FPC) tail, `w` wide: an amber strip lying on the board's
 * top (height `top`) for `len` mm from the glass to the board's edge, bending
 * round that edge and running `under` mm back beneath the board (whose
 * underside is at `bottom`), its copper traces showing. It starts at (x, z)
 * of `at` and runs along +z before turning by `at.turn`.
 */
export function fpcTail(
  kit: Kit,
  p: {
    readonly w: number;
    readonly len: number;
    readonly top: number;
    readonly bottom: number;
    readonly under?: number;
    readonly traces?: number;
  },
  at: Place = {},
): Kit {
  const t = 0.12;
  const film = polyimide();
  const where: Place = { x: at.x ?? 0, z: at.z ?? 0, turn: at.turn ?? 0 };
  const flat = box(p.w, t, p.len);
  flat.translate(0, p.top, p.len / 2);
  kit.add(film, flat, where);
  // The bend: half a tube round the board's edge.
  const r = (p.top + t - p.bottom + 0.1) / 2;
  for (const radius of [r, r - t]) {
    const bend = new CylinderGeometry(radius, radius, p.w, 24, 1, true, -Math.PI / 2, Math.PI);
    bend.rotateZ(Math.PI / 2);
    bend.translate(0, p.bottom - 0.1 + r, p.len);
    kit.add(film, bend, where);
  }
  const under = p.under ?? 4;
  const back = box(p.w, t, under);
  back.translate(0, p.bottom - 0.1, p.len - under / 2);
  kit.add(film, back, where);
  // Copper traces under the film's cover layer.
  const n = p.traces ?? Math.max(4, Math.round(p.w / 0.8));
  for (let i = 0; i < n; i++) {
    const line = box(0.16, 0.01, p.len - 0.3);
    line.translate((i - (n - 1) / 2) * ((p.w - 1) / Math.max(1, n - 1)), p.top + t, p.len / 2);
    kit.add(goldPlate(), line, where);
  }
  return kit;
}

/**
 * A display's glass, standing at `at`: the substrate `w` × `d` × `h`, its
 * pale edge showing, with a `ledge` left bare at +z (−z when `ledge` < 0)
 * carrying the driver chip bonded to the glass, and the face `face` laid in
 * from the edge by `inset` over the rest. Returns the height of the face.
 */
export function glassPanel(
  kit: Kit,
  p: {
    readonly w: number;
    readonly d: number;
    readonly h: number;
    readonly ledge?: number;
    readonly face: Material;
    readonly inset?: number;
    readonly chip?: boolean;
  },
  at: Place = {},
): number {
  const ledge = p.ledge ?? 0;
  const sub = p.h * 0.5;
  kit.add(glassEdge(), roundedBox(p.w, sub, p.d, 0.15, 0.03), at);
  const coverD = p.d - Math.abs(ledge);
  const cover = roundedBox(p.w, p.h - sub - 0.05, coverD, 0.15, 0.03);
  cover.translate(0, sub, -ledge / 2);
  kit.add(glassEdge(), cover, at);
  const inset = p.inset ?? 0.25;
  const face = box(p.w - 2 * inset, 0.05, coverD - 2 * inset);
  face.translate(0, p.h - 0.05, -ledge / 2);
  kit.add(p.face, face, at);
  if (ledge !== 0 && (p.chip ?? true)) {
    // The driver chip bonded to the bare ledge (chip on glass).
    const ic = roundedBox(
      Math.min(p.w * 0.6, 18),
      0.3,
      Math.min(1.2, Math.abs(ledge) * 0.45),
      0.05,
      0.03,
    );
    ic.translate(0, sub, (p.d / 2) * Math.sign(ledge) - ledge / 2);
    kit.add(moulded(0x26262a, 0.4), ic, at);
  }
  return (at.y ?? 0) + p.h;
}

/** WS2812B 5050 package size (mm), from its datasheet: 5.0 × 5.0 × 1.6. */
export const WS2812B = { w: 5, h: 1.6, cup: 1.95 } as const;

/**
 * A WS2812B-style 5050 addressable LED standing at `at`: the white moulded
 * frame with its pin-1 corner cut, the round reflector cup filled with clear
 * resin, the controller die and the bond pads seen through it, and the four
 * tinned terminals at its sides. `lite` keeps it to a few dozen triangles
 * for boards carrying dozens of them. The three LED dies themselves are the
 * caller's (`ws2812bDies`), so they can light up.
 */
export function ws2812b(kit: Kit, at: Place = {}, lite = false): Kit {
  const { w, h, cup } = WS2812B;
  const white = plastic(0xf3f1ea, 0.42);
  const depth = 0.4;
  kit.add(white, lite ? box(w, h - depth, w) : roundedBox(w, h - depth, w, 0.2, 0.06), at);
  // The frame's top round the cup.
  const frame = roundedRect(new Shape(), w, w, lite ? 0.01 : 0.2);
  const hole = new Path();
  hole.absarc(0, 0, cup, 0, Math.PI * 2, true);
  frame.holes.push(hole);
  const top = new ExtrudeGeometry(frame, {
    depth,
    bevelEnabled: false,
    curveSegments: lite ? 10 : 28,
  });
  top.rotateX(-Math.PI / 2);
  top.translate(0, h - depth, 0);
  kit.add(white, top, at);
  // The cup's floor: the lead frame, nickel-bright, with the controller die.
  const floor = cylinderY(cup, 0.02, lite ? 16 : 40);
  floor.translate(0, h - depth, 0);
  kit.add(nickel(), floor, at);
  const ic = box(0.9, 0.1, 0.6);
  ic.translate(-0.7, h - depth, 0.55);
  kit.add(moulded(0x202024, 0.4), ic, at);
  // The clear resin filling the cup, a hair under the frame's top.
  const resin = cylinderY(cup, 0.02, lite ? 16 : 40);
  resin.translate(0, h - 0.05, 0);
  kit.add(translucent(0xfff8e6, 0.22), resin, at);
  if (!lite) {
    // Pin 1: the frame's corner cut on the diagonal.
    const notch = new Shape();
    notch.moveTo(-w / 2 + 0.05, -w / 2 + 0.05);
    notch.lineTo(-w / 2 + 1, -w / 2 + 0.05);
    notch.lineTo(-w / 2 + 0.05, -w / 2 + 1);
    notch.closePath();
    const mark = new ExtrudeGeometry(notch, { depth: 0.02, bevelEnabled: false });
    mark.rotateX(-Math.PI / 2);
    mark.translate(0, h, 0);
    kit.add(moulded(0x8c887e, 0.5), mark, at);
    // The bond pads of the three LED dies and their gold wires.
    for (const z of [-0.7, 0, 0.7]) {
      const pad = box(0.5, 0.02, 0.35);
      pad.translate(-0.25, h - depth, z * 0.9 - 0.2);
      kit.add(goldPlate(), pad, at);
    }
  }
  // The terminals: two a side, wrapped up the frame's sides.
  for (const sx of [-1, 1])
    for (const z of lite ? [0] : [-1.6, 1.6]) {
      const tab = box(0.5, lite ? 0.3 : 0.6, lite ? 3.8 : 1);
      tab.translate(sx * (w / 2 + 0.05), 0, z);
      kit.add(tin(), tab, at);
    }
  return kit;
}

/** The three LED dies (red, green, blue) in a WS2812B's cup, for an instanced mesh. */
export function ws2812bDies(): BufferGeometry {
  const dies = [-0.7, 0, 0.7].map((z) => {
    const g = box(0.45, 0.08, 0.45);
    g.translate(0.45, 0, z);
    return g;
  });
  return mergeGeometries(dies);
}

/**
 * A 3296W-style multi-turn trimmer standing at `at`: a blue box 9.5 × 4.8 ×
 * 10 mm (its datasheet size) with the brass adjusting screw on its top at +x.
 */
export function trimmer3296(kit: Kit, at: Place = {}): Kit {
  kit.add(plastic(0x2a5fcf, 0.42), roundedBox(9.5, 10, 4.8, 0.3, 0.2), at);
  const screw = cylinderY(1.1, 0.6, 24);
  screw.translate(3, 10, 0);
  kit.add(metal(0xc9a45a, 0.3), screw, at);
  const slot = box(1.8, 0.06, 0.3);
  slot.translate(3, 10.6, 0);
  kit.add(cavity(), slot, at);
  return kit;
}

/**
 * A chip LED (0603 by default) lying along x: its white frame, the coloured
 * die window on top and its two tinned ends.
 */
export function chipLed(
  kit: Kit,
  p: { readonly size?: ChipSize; readonly colour?: number } = {},
  at: Place = {},
): Kit {
  const [l, w, h] = CHIP_SIZES[p.size ?? '0603'];
  kit.add(plastic(0xf1efe8, 0.45), box(l * 0.62, h, w * 0.98), at);
  const lens = box(l * 0.5, 0.04, w * 0.7);
  lens.translate(0, h, 0);
  kit.add(translucent(p.colour ?? 0xff4a3a, 0.75), lens, at);
  for (const side of [-1, 1]) {
    const end = roundedBox(l * 0.2, h, w, 0.04, 0.03);
    end.translate(side * l * 0.4, 0, 0);
    kit.add(tin(), end, at);
  }
  return kit;
}

// --- Sensors (#311) ---
// This section's own imports, kept here so the upgrades' import edits don't collide.
import { LatheGeometry as SensorLathe, Vector2 as SensorV2 } from 'three/webgpu';
import { translucent as clearResin } from '../materials';

/** A body of revolution about y from [radius, height] points. */
export function latheY(
  points: readonly (readonly [number, number])[],
  segments = 48,
): BufferGeometry {
  return new SensorLathe(
    points.map(([r, y]) => new SensorV2(Math.max(0, r), y)),
    segments,
  );
}

/** A slab standing on y = 0 from an outline seen from above (shape y is world −z), `h` tall. */
export function outlineSlab(
  points: readonly (readonly [number, number])[],
  h: number,
  bevel = 0,
): BufferGeometry {
  const shape = new Shape();
  points.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  const b = Math.min(bevel, h / 3);
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(0.001, h - 2 * b),
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, b, 0);
  if (b > 0) {
    // The bevel grows the outline by `b`: bring it back to the outline's own size.
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
    const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
    const mx = (x0 + x1) / 2;
    const mz = -(y0 + y1) / 2;
    g.translate(-mx, 0, -mz);
    g.scale((x1 - x0) / (x1 - x0 + 2 * b), 1, (y1 - y0) / (y1 - y0 + 2 * b));
    g.translate(mx, 0, mz);
  }
  return g;
}

/** A circle of radius `r` with two flats `half` either side of its x axis, as an outline. */
export function flatDisc(r: number, half: number, n = 96): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    out.push([r * Math.cos(a), Math.max(-half, Math.min(half, r * Math.sin(a)))]);
  }
  return out;
}

/**
 * GL55-series 5 mm photoresistor, from the Senba GL55 mechanical drawing
 * (handsontec.com/dataspecs/sensor/GL55-LDR.pdf): Ø5.1 ± 0.2 across the leads,
 * 4.3 ± 0.2 across the flats, a 1.8 ± 0.1 ceramic body under a 0.2 mm clear
 * epoxy coat, Ø0.5 leads 3.4 ± 0.1 apart.
 */
export const GL55 = {
  across: 5.1,
  flats: 4.3,
  body: 1.8,
  coat: 0.2,
  leadRadius: 0.25,
  leadPitch: 3.4,
} as const;

/** The pieces of a GL55 cell standing on y = 0 with its leads along x (each its own finish). */
export interface Gl55Pieces {
  /** The white ceramic substrate. */
  readonly body: BufferGeometry;
  /** The orange CdS film the light falls on. */
  readonly face: BufferGeometry;
  /** The two interdigitated comb electrodes and the lead heads. */
  readonly electrodes: BufferGeometry;
  /** The clear epoxy coat over the face. */
  readonly coat: BufferGeometry;
}

/**
 * A GL55 cell: `fingers` comb fingers between the two electrode pads (more
 * fingers, a longer and narrower CdS track: GL5516 has fewer, GL5539 more).
 */
export function gl55(fingers: number): Gl55Pieces {
  const r = GL55.across / 2;
  const half = GL55.flats / 2;
  const top = GL55.body;
  const body = outlineSlab(flatDisc(r, half), top, 0.12);
  const face = outlineSlab(flatDisc(r - 0.18, half - 0.12), 0.04);
  face.translate(0, top - 0.01, 0);
  // Electrode pads: the face beyond ±x0, then the fingers reaching across.
  const x0 = 1.3;
  const parts: BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    const pad = outlineSlab(
      flatDisc(r - 0.3, half - 0.25).map(([x, y]) => [
        side > 0 ? Math.max(x, x0) : Math.min(x, -x0),
        y,
      ]),
      0.03,
    );
    pad.translate(0, top + 0.02, 0);
    parts.push(pad);
    // The lead's head showing through the pad (0.2 ± 0.1 proud in the drawing).
    const head = cylinderY(0.36, 0.16, 24, 0.3);
    head.translate(side * (GL55.leadPitch / 2), top + 0.03, 0);
    parts.push(head);
  }
  const span = 3.3;
  const step = span / fingers;
  const gap = Math.min(0.16, step * 0.32);
  const len = 2 * x0 - 0.3;
  for (let k = 0; k < fingers; k++) {
    const side = k % 2 === 0 ? 1 : -1;
    const z = -span / 2 + step * (k + 0.5);
    const f = box(len, 0.03, step - gap);
    f.translate(side * (x0 - len / 2), top + 0.02, z);
    parts.push(f);
  }
  const electrodes = mergeGeometries(parts);
  const coat = outlineSlab(flatDisc(r - 0.05, half - 0.02), GL55.coat + 0.04, 0.1);
  coat.translate(0, top - 0.04, 0);
  return { body, face, electrodes, coat };
}

/** The GL55's clear epoxy coat. */
export function cellCoat() {
  return clearResin(0xfff3df, 0.22);
}

/**
 * A dipped-epoxy bead thermistor's coating standing on y = 0: a pear-shaped
 * head `d` across and `t` thick, and the coating run `neck` mm down each of
 * the two legs `spread` apart as a thin tapering sleeve (MF52 drawings:
 * Cantherm A2 D 3.0, T 2.5; style A D 3.8, T 2.5).
 */
export function dippedBead(p: {
  readonly d: number;
  readonly t: number;
  readonly neck: number;
  readonly spread: number;
  readonly lead?: number;
}): BufferGeometry {
  const R = p.d / 2;
  const lead = p.lead ?? 0.25;
  // The head: round on top, drawn down to a blunt point where the legs enter.
  const pts: [number, number][] = [[0, 0]];
  for (let i = 1; i <= 32; i++) {
    const a = (i / 32) * Math.PI;
    const y = a < Math.PI / 2 ? 1.25 * R * (1 - Math.cos(a)) : 1.25 * R - R * Math.cos(a);
    pts.push([R * Math.sin(a), y]);
  }
  const head = latheY(pts, 48);
  head.scale(1, 1, p.t / p.d);
  head.translate(0, p.neck, 0);
  const parts = [head];
  for (const side of [-1, 1]) {
    const sleeve = cylinderY(lead + 0.08, p.neck + R * 0.6, 16, lead + 0.22);
    sleeve.translate((side * p.spread) / 2, 0, 0);
    parts.push(sleeve);
  }
  return mergeGeometries(parts);
}

/**
 * A glass reed capsule lying along x, its axis at y = 0 and centred on x = 0:
 * a `len` × Ø`dia` envelope sealed round the wires at both ends, and the two
 * flattened reeds overlapping at its middle with their plated contact tips
 * (a 2 × 14 mm capsule, as the MKA-14 series).
 */
export function reedCapsule(
  kit: Kit,
  p: { readonly len: number; readonly dia: number; readonly wire?: number },
  at: Place = {},
): Kit {
  const h = p.len / 2;
  const r = p.dia / 2;
  const w = p.wire ?? 0.25;
  const glass = latheY(
    [
      [w + 0.04, -h],
      [w + 0.22, -h + 0.25],
      [r * 0.62, -h + 0.8],
      [r * 0.92, -h + 1.5],
      [r, -h + 2.2],
      [r, h - 2.2],
      [r * 0.92, h - 1.5],
      [r * 0.62, h - 0.8],
      [w + 0.22, h - 0.25],
      [w + 0.04, h],
    ],
    40,
  );
  glass.rotateZ(-Math.PI / 2);
  kit.add(clearResin(0xe6f2f2, 0.3), glass, at);
  const overlap = Math.min(1.6, p.len * 0.12);
  for (const side of [-1, 1]) {
    // The wire sealed into the glass, then the flattened reed.
    const wire = cylinderY(w, 2.4, 16);
    wire.rotateZ(Math.PI / 2);
    wire.translate(side * (h - 1.2), 0, 0);
    kit.add(nickel(), wire, at);
    const blade = h - 2.4 + overlap / 2;
    const reed = box(blade, 0.16, 0.62);
    reed.translate(side * (h - 2.4 - blade / 2), side * 0.09 - 0.08, 0);
    kit.add(nickel(), reed, at);
    // The plated contact faces where the reeds overlap.
    const tip = box(overlap, 0.17, 0.6);
    tip.translate(0, side * 0.09 - 0.085, 0);
    kit.add(goldPlate(), tip, at);
  }
  return kit;
}

// --- Actuators, sound and household loads (#312) ---

// Imported here, not at the top, so this section merges cleanly with the others.
import { LatheGeometry as ActLathe, Vector2 as ActVec2 } from 'three/webgpu';
import { brushed as actBrushed, metal as actMetal } from '../materials';

/** A solid of revolution about y from [radius, height] points, over `arc` radians from `from`. */
function turnedY(
  points: readonly (readonly [number, number])[],
  segments = 48,
  from = 0,
  arc = Math.PI * 2,
): BufferGeometry {
  return new ActLathe(
    points.map(([r, y]) => new ActVec2(Math.max(0, r), y)),
    segments,
    from,
    arc,
  );
}

/** Stamped, zinc-plated steel: a speaker basket, a pole plate, a motor end plate. */
export const zincSteel = (): Material => actBrushed(0xb4b9bf, 0.34);
/** Brass: piezo plates, motor brush terminals, gongs. */
export const brassFinish = (): Material => actMetal(0xd2ab5e, 0.3);

/** A miniature speaker driver (sizes in mm). */
export interface SpeakerDriver {
  /** Outside diameter of the frame: 28, 40, 57 … */
  readonly d: number;
  /** Overall depth, magnet bottom to flange top; 0.4 × d by default. */
  readonly depth?: number;
  /** Solder tags on a phenolic strip at the frame's edge (toward +z). */
  readonly tags?: boolean;
  /** Mounting holes through the flange (large drivers). */
  readonly holes?: boolean;
}

/**
 * A miniature speaker driver lying face up, standing on its magnet (y = 0)
 * with its flange's top at `depth`: a ferrite ring between zinc-plated pole
 * plates, a stamped steel basket of four spokes (the paper cone's back shows
 * through the windows between them), the flat flange with its gasket, a
 * rolled rubber surround, the paper cone and its dust cap. Proportions follow
 * the usual mini driver drawings (40 mm: 16 mm deep, 22 mm magnet; 57 mm:
 * 23 mm deep, 31 mm magnet). Returns its depth and where its tags' eyes are.
 */
export function speakerDriver(
  kit: Kit,
  p: SpeakerDriver,
  at: Place = {},
): { readonly depth: number; readonly tags: readonly (readonly [number, number, number])[] } {
  const r = p.d / 2;
  const depth = p.depth ?? p.d * 0.4;
  const y0 = at.y ?? 0;
  const lift = (dy: number): Place => ({ ...at, y: y0 + dy });
  const mag = Math.max(r * 0.55, 3.5);
  const plate = Math.max(0.5, r * 0.04);
  const ferrite = depth * 0.34;
  const magTop = 2 * plate + ferrite;
  const seg = Math.max(48, Math.round(p.d * 2));
  const steel = zincSteel();
  // The magnet: back plate, ferrite ring, front plate, the pole piece's vent.
  kit.add(steel, cylinderY(mag, plate, seg), at);
  kit.add(ceramic(0x3a3b3e), cylinderY(mag - 0.15, ferrite, seg), lift(plate));
  kit.add(steel, cylinderY(mag - 0.25, plate, seg), lift(plate + ferrite));
  kit.add(cavity(), cylinderY(Math.max(0.5, r * 0.07), 0.03, 24), lift(-0.02));
  // The flange: a flat stamped ring at the top, a black gasket on it.
  const fy = depth - 0.45;
  kit.add(
    steel,
    turnedY(
      [
        [r * 0.84, fy],
        [r, fy],
        [r, depth - 0.05],
        [r * 0.97, depth],
        [r * 0.84, depth],
        [r * 0.84, fy],
      ],
      seg,
    ),
    at,
  );
  kit.add(
    plastic(0x141414, 0.85),
    turnedY(
      [
        [r * 0.86, depth],
        [r * 0.985, depth],
        [r * 0.985, depth + 0.25],
        [r * 0.86, depth + 0.25],
        [r * 0.86, depth],
      ],
      seg,
    ),
    at,
  );
  // Four stamped spokes from the front plate up to the flange, and the ring
  // at their foot spot-welded to the plate.
  const foot = mag * 0.9;
  kit.add(
    steel,
    turnedY(
      [
        [foot - 0.6, magTop],
        [foot + 0.4, magTop],
        [foot + 0.4, magTop + 1.1],
        [foot - 0.6, magTop + 1.1],
        [foot - 0.6, magTop],
      ],
      seg,
    ),
    at,
  );
  const t = 0.4;
  const spoke: [number, number][] = [
    [foot + 0.4, magTop + 0.5],
    [r * 0.88, fy],
    [r * 0.88, fy + t],
    [foot + 0.4 - t, magTop + 0.5 + t],
    [foot + 0.4, magTop + 0.5],
  ];
  const width = Math.min(0.6, 6 / r);
  for (let i = 0; i < 4; i++)
    kit.add(steel, turnedY(spoke, 6, (i + 0.5) * (Math.PI / 2) - width / 2, width), at);
  // The paper cone (its back shows between the spokes) and the voice-coil former.
  const coil = r * 0.3;
  const outer = r * 0.76;
  const top = depth - 0.15;
  const bottom = magTop + 1.3;
  const front: [number, number][] = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    front.push([outer - (outer - coil) * k, top - (top - bottom) * Math.pow(k, 0.8)]);
  }
  const back = front.map(([a, b]) => [a + 0.05, b - 0.22] as [number, number]).reverse();
  kit.add(plastic(0x2a2724, 0.92), turnedY([...front, ...back, front[0]!], seg), at);
  kit.add(
    plastic(0xd9c9a0, 0.7),
    turnedY(
      [
        [coil, magTop + 0.1],
        [coil + 0.25, magTop + 0.1],
        [coil + 0.25, bottom],
        [coil, bottom],
        [coil, magTop + 0.1],
      ],
      seg,
    ),
    at,
  );
  // The rolled surround between the cone and the flange.
  const roll = (r * 0.86 - outer) / 2;
  const surround: [number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * Math.PI;
    surround.push([outer + roll - roll * Math.cos(a), top + roll * 0.9 * Math.sin(a)]);
  }
  surround.push([r * 0.86, top - 0.15], [outer, top - 0.15], [outer, top]);
  kit.add(plastic(0x111113, 0.6), turnedY(surround.reverse(), seg), at);
  // The dust cap.
  const cap: [number, number][] = [[0, bottom]];
  for (let i = 10; i >= 0; i--) {
    const a = (i / 10) * (Math.PI / 2);
    cap.push([coil * 1.15 * Math.cos(a), bottom + r * 0.13 * Math.sin(a)]);
  }
  kit.add(plastic(0x18181a, 0.4), turnedY(cap.reverse(), seg), at);
  // Mounting holes through the flange of a large driver.
  if (p.holes)
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2);
      const hole = cylinderY(Math.max(0.9, r * 0.055), 0.03, 20);
      hole.translate(Math.cos(a) * r * 0.93, depth + 0.26, Math.sin(a) * r * 0.93);
      kit.add(cavity(), hole, at);
    }
  // Solder tags on a phenolic strip riveted under the flange, toward +z.
  const tags: [number, number, number][] = [];
  if (p.tags) {
    const span = Math.min(8, r * 0.55);
    const ax = at.x ?? 0;
    const az = at.z ?? 0;
    kit.add(plastic(0x6e4a2a, 0.7), roundedBox(span + 5, 0.8, 4.6, 0.6, 0.15), {
      x: ax,
      y: y0 + fy - 0.8,
      z: az + r * 0.86,
    });
    for (const side of [-1, 1]) {
      const x = ax + (side * span) / 2;
      kit.add(tin(), roundedBox(1.6, 0.25, 4.4, 0.5, 0.06), {
        x,
        y: y0 + fy,
        z: az + r * 0.86 + 1,
      });
      kit.add(cavity(), cylinderY(0.45, 0.04, 16), {
        x,
        y: y0 + fy + 0.25,
        z: az + r * 0.86 + 2.2,
      });
      kit.add(tin(), cylinderY(0.7, 0.3, 16), { x, y: y0 + fy + 0.15, z: az + r * 0.86 - 0.6 });
      tags.push([x, y0 + fy + 0.25, az + r * 0.86 + 2.2]);
    }
  }
  return { depth, tags };
}

/**
 * A 12 mm magnetic or piezo buzzer (9 mm for the small one), standing on
 * y = 0: the moulded can with its rounded top edge, a moulding seam and an
 * ejector-pin mark, the sound port with its raised lip, and underneath either
 * black potting with stand-off feet (active: the oscillator is sealed in) or
 * the open bottom showing the green board (passive). Sizes from the
 * 12 × 9.5 mm (active) and 12 × 8.5 mm (passive) drawings, 2.5 mm port
 * (e.g. TMB12A05).
 */
export function buzzerCan(
  kit: Kit,
  p: { readonly d: number; readonly h: number; readonly active: boolean; readonly port?: number },
  at: Place = {},
): Kit {
  const r = p.d / 2;
  const h = p.h;
  const port = (p.port ?? 2.5) / 2;
  const y0 = at.y ?? 0;
  // Glossy black PBT, smooth (no grain) as the moulded cans are.
  const body = plastic(0x141416, 0.38);
  const seam = moulded(0x0d0d0f, 0.5);
  kit.add(
    body,
    turnedY(
      [
        [r - 0.45, 0.35],
        [r - 0.05, 0.05],
        [r, 0.3],
        [r - 0.04, h - 0.7],
        [r - 0.2, h - 0.22],
        [r - 0.55, h],
        [port + 0.85, h],
        [port + 0.6, h + 0.18],
        [port + 0.12, h + 0.18],
        [port, h - 0.35],
        [0, h - 0.35],
      ],
      72,
    ),
    at,
  );
  kit.add(cavity(), cylinderY(port, 0.04, 32), { ...at, y: y0 + h - 0.34 });
  kit.add(
    seam,
    turnedY(
      [
        [r - 0.02, h * 0.45 - 0.06],
        [r + 0.035, h * 0.45],
        [r - 0.02, h * 0.45 + 0.06],
      ],
      72,
    ),
    at,
  );
  const ejector = cylinderY(0.6, 0.015, 20);
  ejector.translate(-r * 0.5, h, r * 0.25);
  kit.add(seam, ejector, at);
  if (p.active) {
    kit.add(moulded(0x0b0b0c, 0.75), cylinderY(r - 0.45, 0.35, 72), at);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
      const foot = cylinderY(0.6, 0.4, 16);
      foot.translate(Math.cos(a) * (r - 1.6), -0.4, Math.sin(a) * (r - 1.6));
      kit.add(body, foot, at);
    }
  } else {
    kit.add(solderMask(0x1f6b35), cylinderY(r - 0.5, 0.8, 72), { ...at, y: y0 + 0.45 });
    kit.add(cavity(), cylinderY(r - 0.45, 0.05, 72), { ...at, y: y0 + 0.4 });
  }
  return kit;
}

/**
 * Piezo bender sizes from the 7BB series drawings (mm): 20 mm (14 mm
 * ceramic, 12.8 mm electrode, 0.42 mm thick), 27 mm (19.7 / 18.2, 0.54 mm)
 * and 35 mm (25 / 23, 0.53 mm), on 0.2–0.3 mm brass.
 */
export const PIEZO_SIZES = {
  20: { plate: 20, ceramic: 14, electrode: 12.8, brass: 0.2, total: 0.42 },
  27: { plate: 27, ceramic: 19.7, electrode: 18.2, brass: 0.3, total: 0.54 },
  35: { plate: 35, ceramic: 25, electrode: 23, brass: 0.3, total: 0.53 },
} as const;

/**
 * A piezo bender standing on y = 0, facing +y: the brass plate, the white
 * ceramic and the silver electrode fired on it.
 */
export function piezoElement(kit: Kit, size: keyof typeof PIEZO_SIZES, at: Place = {}): Kit {
  const s = PIEZO_SIZES[size];
  const y0 = at.y ?? 0;
  kit.add(brassFinish(), cylinderY(s.plate / 2, s.brass, 96), at);
  kit.add(ceramic(0xeae6dc), cylinderY(s.ceramic / 2, s.total - s.brass - 0.02, 96), {
    ...at,
    y: y0 + s.brass,
  });
  kit.add(actMetal(0xc9ccd0, 0.42), cylinderY(s.electrode / 2, 0.02, 96), {
    ...at,
    y: y0 + s.total - 0.02,
  });
  return kit;
}

/** A hand-soldered joint on a flat face: a low, slumped dome of bright solder. */
export function solderBlob(kit: Kit, r: number, h: number, at: Place = {}): Kit {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    pts.push([r * Math.cos(a) * (1 - 0.12 * Math.sin(a)), h * Math.pow(Math.sin(a), 0.7)]);
  }
  kit.add(tin(), turnedY(pts, 24), at);
  return kit;
}

/**
 * A hobby servo's case, standing on y = 0 with its long side along x and the
 * output shaft at x = `shaft`: the bottom cover, the middle case and the
 * top cover with the split lines between them, the mounting tabs (a grommet
 * hole and a slot in each), the four case screws in the bottom cover's
 * corners, the gear tower and the splined output. Returns the spline's top.
 */
export interface ServoCase {
  /** Body length (x), width (z), height to the top cover's top. */
  readonly l: number;
  readonly w: number;
  readonly h: number;
  /** Bottom cover and top cover heights; the tabs' underside and thickness. */
  readonly bottom: number;
  readonly lid: number;
  readonly tabAt: number;
  readonly tab: number;
  /** Across the tabs, and the screw holes' spacing (one per tab, or two when `pairs`). */
  readonly span: number;
  readonly holes: number;
  readonly pairs?: number;
  /** The output shaft's offset from the middle (x), the gear tower's radius and height. */
  readonly shaft: number;
  readonly tower: number;
  readonly towerH: number;
  /** The spline's diameter and height above the tower. */
  readonly spline: number;
  readonly splineH: number;
  readonly colour: number;
}

export function servoCase(kit: Kit, c: ServoCase, at: Place = {}): number {
  const y0 = at.y ?? 0;
  const x0 = at.x ?? 0;
  const z0 = at.z ?? 0;
  const p = (x: number, y: number, z = 0): Place => ({ x: x0 + x, y: y0 + y, z: z0 + z });
  const shell = plastic(c.colour, 0.32);
  const gap = 0.18;
  // Three shells, each a hair smaller at its joint, so the split lines read.
  kit.add(shell, roundedBox(c.l, c.bottom - gap / 2, c.w, 0.9, 0.3), p(0, 0));
  const midH = c.h - c.lid - c.bottom;
  kit.add(shell, roundedBox(c.l, midH - gap, c.w, 0.9, 0.12), p(0, c.bottom + gap / 2));
  kit.add(shell, roundedBox(c.l, c.lid - gap / 2, c.w, 0.9, 0.4), p(0, c.h - c.lid + gap / 2));
  const line = moulded(0x070708, 0.9);
  for (const y of [c.bottom, c.h - c.lid])
    kit.add(line, roundedBox(c.l - 0.3, gap, c.w - 0.3, 0.75, 0), p(0, y - gap / 2));
  // The tabs, moulded on the middle case, with a hole and a slot out to the end.
  const tabs = roundedBox(c.span, c.tab, c.w, 0.9, 0.25);
  kit.add(shell, tabs, p(0, c.tabAt));
  const rows = c.pairs ? [-c.pairs / 2, c.pairs / 2] : [0];
  const holeR = c.pairs ? 2.25 : 1;
  for (const side of [-1, 1])
    for (const dz of rows) {
      kit.add(cavity(), cylinderY(holeR, 0.04, 32), p((side * c.holes) / 2, c.tabAt + c.tab, dz));
      if (!c.pairs) {
        const slot = box((c.span - c.holes) / 2, 0.04, 1.1);
        slot.translate((side * (c.span + c.holes)) / 4, 0, 0);
        kit.add(cavity(), slot, p(0, c.tabAt + c.tab, dz));
      }
    }
  // The four case screws, their heads in the bottom cover's corners.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const head = cylinderY(0.95, 0.4, 20);
      head.rotateX(Math.PI);
      kit.add(zincSteel(), head, p(sx * (c.l / 2 - 1.6), 0.02, sz * (c.w / 2 - 1.5)));
      const recess = box(1.2, 0.05, 0.28);
      kit.add(cavity(), recess, p(sx * (c.l / 2 - 1.6), -0.42, sz * (c.w / 2 - 1.5)));
      const rc = box(0.28, 0.05, 1.2);
      kit.add(cavity(), rc, p(sx * (c.l / 2 - 1.6), -0.42, sz * (c.w / 2 - 1.5)));
    }
  // The gear tower over the output gear, and the small boss of the idler beside it.
  kit.add(
    shell,
    turnedY(
      [
        [0, 0],
        [c.tower, 0],
        [c.tower, c.towerH - 0.4],
        [c.tower - 0.4, c.towerH],
        [0, c.towerH],
      ],
      64,
    ),
    p(c.shaft, c.h),
  );
  kit.add(shell, cylinderY(c.w * 0.24, c.towerH * 0.55, 40), p(c.shaft - c.tower - 0.8, c.h));
  // The splined output: fine teeth round a bore, and its screw hole.
  const r = c.spline / 2;
  const teeth = c.spline > 5.5 ? 25 : 21;
  const shape = new Shape();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r : r - 0.22;
    if (i === 0) shape.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else shape.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  shape.closePath();
  const spline = new ExtrudeGeometry(shape, { depth: c.splineH, bevelEnabled: false });
  spline.rotateX(-Math.PI / 2);
  kit.add(actMetal(0xd9d2c0, 0.3), spline, p(c.shaft, c.h + c.towerH));
  kit.add(cavity(), cylinderY(r * 0.38, 0.04, 20), p(c.shaft, c.h + c.towerH + c.splineH));
  return y0 + c.h + c.towerH + c.splineH;
}

/**
 * A printed sticker (a servo's or a motor's label): a rounded rectangle of
 * `bg` with lines of text, on a plane facing +z (`front`) or +y (`up`) at
 * `at`. Each line is `[text, size mm, weight]`, fitted to the width. Null
 * without a DOM.
 */
export function sticker(
  key: string,
  lines: readonly (readonly [string, number, number?])[],
  size: { readonly w: number; readonly h: number },
  at: { readonly x: number; readonly y: number; readonly z: number },
  options: {
    readonly bg?: string;
    readonly fg?: string;
    readonly facing?: 'front' | 'up';
    readonly radius?: number;
  } = {},
): Object3D | null {
  const s = Math.min(64, 2048 / Math.max(size.w, size.h));
  const tex = canvasTexture(Math.round(size.w * s), Math.round(size.h * s), (ctx) => {
    const w = size.w * s;
    const h = size.h * s;
    ctx.clearRect(0, 0, w, h);
    if (options.bg) {
      const r = (options.radius ?? 0.8) * s;
      ctx.fillStyle = options.bg;
      ctx.beginPath();
      ctx.roundRect(0, 0, w, h, r);
      ctx.fill();
    }
    ctx.fillStyle = options.fg ?? '#1a1a1c';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const total = lines.reduce((sum, [, px]) => sum + px * 1.25, 0);
    let y = (size.h - total) / 2;
    for (const [text, px, weight] of lines) {
      y += px * 0.625;
      ctx.font = `${weight ?? 600} ${px * s}px "Inter", system-ui, sans-serif`;
      ctx.fillText(text, w / 2, y * s, w * 0.92);
      y += px * 0.625;
    }
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(size.w, size.h);
  if ((options.facing ?? 'front') === 'up') geo.rotateX(-Math.PI / 2);
  geo.translate(at.x, at.y, at.z);
  const m = mesh(geo, printed(tex, `sticker:${key}`), 'marking');
  m.castShadow = false;
  m.receiveShadow = false;
  m.renderOrder = 1;
  return m;
}

/**
 * A spur gear lying flat (axis along y), standing on y = 0: `teeth`
 * trapezoidal teeth round radius `r` (tip), a bore of `bore`, `thick` thick.
 */
export function spurGear(r: number, teeth: number, thick: number, bore = 0.5): BufferGeometry {
  const s = new Shape();
  const step = (Math.PI * 2) / teeth;
  const root = r - Math.min(0.6, (Math.PI * r) / teeth);
  for (let t = 0; t < teeth; t++) {
    const a = t * step;
    const pts: [number, number][] = [
      [a, root],
      [a + step * 0.2, root],
      [a + step * 0.35, r],
      [a + step * 0.65, r],
      [a + step * 0.8, root],
    ];
    pts.forEach(([pa, pr], k) =>
      s[t === 0 && k === 0 ? 'moveTo' : 'lineTo'](Math.cos(pa) * pr, Math.sin(pa) * pr),
    );
  }
  s.closePath();
  const hole = new Shape();
  hole.absarc(0, 0, bore, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 16 });
  g.rotateX(-Math.PI / 2);
  return g;
}

// --- Microcontroller boards (#313) ---

/**
 * A stacked pair of USB-A sockets (a Single-board computer's), opening towards
 * +x: a stamped nickel shell `len` × `w` × `h` with its seams, vent holes and
 * grounding fingers, each mouth framed by the shell's folded lip round a
 * tongue (one colour per level, bottom first) carrying four gold contacts.
 */
export function usbAStack(
  kit: Kit,
  p: { len: number; w: number; h: number; tongues: readonly number[] },
  at: Place = {},
): Kit {
  const shell = nickel();
  kit.add(shell, roundedBox(p.len, p.h, p.w, 0.4, 0.25), at);
  const front = p.len / 2;
  // Each socket: 13.1 × 5.6 mm mouth (USB 2.0 drawing), 2 mm deep tongue 1.84 thick.
  const mouthW = Math.min(13.1, p.w - 0.8);
  const mouthH = 5.6;
  const levels = p.tongues.length;
  const pitch = (p.h - 1.4) / levels;
  p.tongues.forEach((colour, i) => {
    const y = 0.9 + i * pitch + (pitch - mouthH) / 2;
    const mouth = box(0.6, mouthH, mouthW);
    mouth.translate(front - 0.25, y, 0);
    kit.add(cavity(), mouth, at);
    // The folded lip: a thin frame proud of the face.
    for (const [w, h, dy, dz] of [
      [0.25, 0.35, mouthH, 0],
      [0.25, 0.35, -0.35, 0],
    ] as const) {
      const lip = box(w, h, mouthW + 0.7);
      lip.translate(front + 0.05, y + dy, dz);
      kit.add(shell, lip, at);
    }
    for (const side of [-1, 1]) {
      const lip = box(0.25, mouthH + 0.7, 0.35);
      lip.translate(front + 0.05, y - 0.35, side * (mouthW / 2 + 0.17));
      kit.add(shell, lip, at);
    }
    const tongue = box(0.7, 1.84, mouthW - 2.6);
    tongue.translate(front - 0.2, y + mouthH - 1.84 - 0.95, 0);
    kit.add(plastic(colour, 0.42), tongue, at);
    for (let c = 0; c < 4; c++) {
      const contact = box(0.75, 0.06, 1);
      contact.translate(front - 0.28, y + mouthH - 0.95 - 1.84 - 0.03, (c - 1.5) * 2.5);
      kit.add(goldPlate(), contact, at);
    }
    // Grounding fingers stamped into the shell above and below the mouth.
    for (const side of [-1, 1]) {
      const finger = box(1.6, 0.12, 1.1);
      finger.translate(front - 1.2, y + (side > 0 ? mouthH + 0.02 : -0.14), side * 3.2);
      kit.add(cavity(), finger, at);
    }
  });
  // Top: the shell's lengthwise seam, a row of vent holes and two embossed ribs.
  const seam = box(p.len - 1.2, 0.03, 0.14);
  seam.translate(-0.3, p.h, 0);
  kit.add(cavity(), seam, at);
  for (let i = 0; i < 3; i++) {
    const hole = cylinderY(0.55, 0.03, 20);
    hole.translate(-p.len / 2 + 3 + i * 2.2, p.h, -p.w / 2 + 2.4);
    kit.add(cavity(), hole, at);
  }
  for (const z of [-p.w * 0.22, p.w * 0.22]) {
    const rib = roundedBox(p.len * 0.45, 0.12, 1.2, 0.5, 0.05);
    rib.translate(p.len * 0.12, p.h, z);
    kit.add(shell, rib, at);
  }
  // Side spring tabs and the shell's legs down to the board.
  for (const side of [-1, 1]) {
    const tab = box(2.4, 3, 0.18);
    tab.translate(-p.len * 0.15, p.h * 0.35, side * (p.w / 2 + 0.06));
    kit.add(shell, tab, at);
    const leg = box(1, 0.3, 0.6);
    leg.translate(-p.len * 0.3, 0, side * (p.w / 2 + 0.3));
    kit.add(tin(), leg, at);
  }
  return kit;
}

/**
 * An RJ45 jack with its magnetics (a MagJack), opening towards +x: a nickel
 * shield `len` × `w` × `h` with stamped ribs and EMI fingers round a black
 * moulded face, the 11.7 × 8 mm mouth with its latch slot and eight gold
 * contacts, and a green and an amber lamp in the face's corners.
 */
export function rj45(kit: Kit, p: { len: number; w: number; h: number }, at: Place = {}): Kit {
  const shell = nickel();
  kit.add(shell, roundedBox(p.len, p.h, p.w, 0.4, 0.25), at);
  const front = p.len / 2;
  const face = box(0.4, p.h - 0.8, p.w - 0.8);
  face.translate(front - 0.1, 0.4, 0);
  kit.add(moulded(0x161618, 0.5), face, at);
  const mouthY = 1.6;
  const mouth = box(0.5, 8, 11.7);
  mouth.translate(front + 0.02, mouthY, 0);
  kit.add(cavity(), mouth, at);
  // The latch slot under the mouth (the Pi's jack has its latch down).
  const slot = box(0.5, 1.4, 6.4);
  slot.translate(front + 0.03, mouthY - 1.2, 0);
  kit.add(cavity(), slot, at);
  for (let c = 0; c < 8; c++) {
    const contact = box(0.6, 0.1, 0.45);
    contact.translate(front - 0.05, mouthY + 7.3, (c - 3.5) * 1.02);
    kit.add(goldPlate(), contact, at);
  }
  // Lamps in the bottom corners of the face.
  for (const [side, hex] of [
    [-1, 0x2fbf4f],
    [1, 0xf2a11c],
  ] as const) {
    const lamp = box(0.3, 1.6, 2.6);
    lamp.translate(front + 0.12, 0.8, side * (p.w / 2 - 2.2));
    kit.add(plastic(hex, 0.25), lamp, at);
  }
  // EMI fingers folded round the front edge, and stamped ribs on the top.
  for (const z of [-5, -1.7, 1.7, 5]) {
    const finger = box(1.8, 0.15, 1.6);
    finger.translate(front - 0.9, p.h, z);
    kit.add(shell, finger, at);
    const gap = box(2.2, 0.02, 0.18);
    gap.translate(front - 1.1, p.h + 0.01, z + 0.95);
    kit.add(cavity(), gap, at);
  }
  for (const z of [-p.w * 0.25, 0, p.w * 0.25]) {
    const rib = roundedBox(p.len * 0.5, 0.12, 1.4, 0.6, 0.05);
    rib.translate(-p.len * 0.12, p.h, z);
    kit.add(shell, rib, at);
  }
  for (const side of [-1, 1]) {
    const tab = box(3, 4, 0.18);
    tab.translate(-p.len * 0.1, p.h * 0.3, side * (p.w / 2 + 0.06));
    kit.add(shell, tab, at);
  }
  return kit;
}
