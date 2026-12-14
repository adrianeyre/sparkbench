import { Group, type Object3D } from 'three/webgpu';
import { PITCH_MM as P } from '../../model';
import { cavity, goldPlate, moulded, plastic, tin } from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, box, cylinderX, cylinderY, mesh } from './helpers';
import {
  Kit,
  boardArt,
  chip,
  chipLed,
  gullPackage,
  headerSpacers,
  lotCode,
  mergeGeometries,
  modulePcb,
  mountingHole,
  packageMarking,
  roundedBox,
  solderJoint,
  type BoardPen,
  type ChipSize,
  type Net,
  type Place,
} from './parts';

/**
 * Shared pieces for the flat breakout modules of #317 (the clock, GPS, RFID
 * and microSD boards, ADR-0101): a `Face` collects one side of a board (its
 * parts, markings, copper nets, keep-outs and silkscreen) in the board's own
 * millimetres, and `assemble` turns the two faces into the solder-mask PCB
 * with copper, vias and silk on both sides. The board's top is at y = 0 and x,
 * z are the model's own; the back face is the board turned over about z, so
 * its parts are given in the same (x, z) and land mirrored underneath.
 */

/** One side of a module board. */
export class Face {
  readonly kit = new Kit();
  readonly extras: Object3D[] = [];
  readonly nets: Net[] = [];
  readonly parts: (readonly [number, number, number, number])[] = [];
  readonly draws: ((pen: BoardPen) => void)[] = [];
  #marks = 0;

  constructor(
    readonly key: string,
    readonly back = false,
  ) {}

  /** A board x on this face (seen from below, the back runs the other way). */
  x(x: number): number {
    return this.back ? -x : x;
  }

  /** A part's place on this face at board (x, z), turned `turn` (as seen from its own side). */
  at(x: number, z: number, turn = 0, y = 0): Place {
    return { x: this.x(x), y, z, turn: this.back ? -turn : turn };
  }

  /** Keeps a part's footprint (centred at x, z; w × d) clear of scattered vias. */
  keep(x: number, z: number, w: number, d: number): this {
    this.parts.push([this.x(x), z, w, d]);
    return this;
  }

  /** A copper trace under the mask joining board points. */
  net(...points: (readonly [number, number])[]): this {
    this.nets.push(points.map(([x, z]) => [this.x(x), z] as const));
    return this;
  }

  /** Silkscreen text centred at (x, z), `size` mm tall. */
  text(text: string, x: number, z: number, size = 0.8): this {
    this.draws.push((pen) => pen.text(text, this.x(x), z, size));
    return this;
  }

  /** A silkscreen outline round a part centred at (x, z). */
  outline(x: number, z: number, w: number, d: number, width = 0.15): this {
    this.keep(x, z, w, d);
    this.draws.push((pen) => pen.outline(this.x(x), z, w, d, width));
    return this;
  }

  /** A silkscreen line through board points. */
  line(points: readonly (readonly [number, number])[], width = 0.15): this {
    this.draws.push((pen) =>
      pen.line(
        points.map(([x, z]) => [this.x(x), z] as const),
        width,
      ),
    );
    return this;
  }

  /** A filled silkscreen dot (a pin-1 or polarity mark). */
  dot(x: number, z: number, r = 0.3): this {
    this.draws.push((pen) => {
      const [u, v] = pen.at(this.x(x), z);
      pen.ctx.fillStyle = 'rgba(244,244,240,0.95)';
      pen.ctx.beginPath();
      pen.ctx.arc(u, v, pen.mm(r), 0, Math.PI * 2);
      pen.ctx.fill();
    });
    return this;
  }

  /** Laser marking (or a printed label) on a part's top at height `y`. */
  mark(
    lines: readonly string[],
    w: number,
    d: number,
    x: number,
    y: number,
    z: number,
    turn = 0,
    colour?: string,
  ): this {
    const m = packageMarking(
      `${this.key}:${this.back ? 'b' : 'f'}${this.#marks++}`,
      lines,
      { w, d },
      { x: this.x(x), y, z },
      { turn: this.back ? -turn : turn, ...(colour && { colour }) },
    );
    if (m) this.extras.push(m);
    return this;
  }
}

/** SOIC bodies (JEDEC MS-012 / MS-013): w along the leads' rows, d across, h tall, span tip to tip. */
const SOIC = {
  8: { w: 4.9, d: 3.9, h: 1.5, span: 6 },
  14: { w: 8.65, d: 3.9, h: 1.5, span: 6 },
  // The wide 300-mil body of the DS3231SN (MS-013).
  16: { w: 10.3, d: 7.5, h: 2.3, span: 10.3 },
} as const;

/**
 * An SOIC chip at (x, z) with its laser marking and lot code; `turn` π/2 runs
 * its rows of leads along z. A silkscreen dot marks pin 1.
 */
export function soic(
  f: Face,
  pins: keyof typeof SOIC,
  x: number,
  z: number,
  part: string,
  turn = 0,
): void {
  const s = SOIC[pins];
  gullPackage(
    f.kit,
    { w: s.w, d: s.d, h: s.h, alongX: pins / 2, pitch: 1.27, lead: (s.span - s.d) / 2 },
    f.at(x, z, turn),
  );
  const lot = lotCode(`${f.key}:${part}:${x}:${z}`);
  f.mark([part, `${lot.date} ${lot.lot}`], s.w * 0.78, s.d * 0.56, x, 0.1 + s.h + 0.008, z, turn);
  const across = turn ? s.span + 0.6 : s.w + 0.6;
  const along = turn ? s.w + 0.6 : s.span + 0.6;
  f.keep(x, z, across, along);
  // Pin 1 by the first lead (at −x, +z of the package, turned with it).
  const t = f.back ? -turn : turn;
  const px = -s.w / 2 - 0.2;
  const pz = s.span / 2 + 0.4;
  const lx = px * Math.cos(t) + pz * Math.sin(t);
  const lz = -px * Math.sin(t) + pz * Math.cos(t);
  f.dot(f.x(f.x(x) + lx), z + lz, 0.28);
}

/** Small chip parts at (x, z, size, kind, turned?), each kept clear of vias. */
export function smd(
  f: Face,
  spots: readonly (readonly [number, number, ChipSize, 'r' | 'c', boolean?])[],
): void {
  for (const [x, z, size, kind, turned] of spots) {
    chip(f.kit, size, kind, f.at(x, z, turned ? Math.PI / 2 : 0));
    f.keep(x, z, turned ? 1.6 : 2.2, turned ? 2.2 : 1.6);
  }
}

/** An 0603 chip LED with its silk outline. */
export function led(f: Face, x: number, z: number, colour: number, turned = false): void {
  chipLed(f.kit, { colour }, f.at(x, z, turned ? Math.PI / 2 : 0));
  f.outline(x, z, turned ? 1.4 : 2.2, turned ? 2.2 : 1.4, 0.12);
}

/** A plated through-hole pad left open (no pin in it): tinned ring, dark bore. */
export function openPad(f: Face, x: number, z: number, square = false): void {
  const ring = square ? box(1.7, 0.03, 1.7) : cylinderY(0.85, 0.03, 24);
  ring.translate(f.x(x), 0, z);
  f.kit.add(tin(), ring);
  const bore = cylinderY(0.5, 0.04, 20);
  bore.translate(f.x(x), 0, z);
  f.kit.add(cavity(), bore);
  f.keep(x, z, 1.8, 1.8);
}

/** A plated mounting hole, through both faces. */
export function hole(front: Face, back: Face, x: number, z: number, r = 1.6): void {
  mountingHole(front.kit, front.x(x), z, 0, r);
  mountingHole(back.kit, back.x(x), z, 0, r);
  front.keep(x, z, 2 * r + 1.4, 2 * r + 1.4);
  back.keep(x, z, 2 * r + 1.4, 2 * r + 1.4);
}

/**
 * A SOD-80 (MiniMELF, LL-34) glass diode lying along x: the amber glass body
 * (3.5 × ⌀1.5 mm) between its tinned end caps, a black cathode band at +x.
 */
export function miniMelf(f: Face, x: number, z: number): void {
  const glass = cylinderX(0.7, 2.5, 32);
  glass.translate(f.x(x), 0.75, z);
  f.kit.add(plastic(0xc0571c, 0.2), glass);
  for (const side of [-1, 1]) {
    const cap = cylinderX(0.75, 0.5, 32);
    cap.translate(f.x(x + side * 1.5), 0.75, z);
    f.kit.add(tin(), cap);
  }
  const band = cylinderX(0.71, 0.35, 32);
  band.translate(f.x(x + 0.9), 0.75, z);
  f.kit.add(moulded(0x101012, 0.4), band);
  f.keep(x, z, 4.2, 2);
}

/**
 * A 4-resistor array (1206 size, 3.2 × 1.6 mm, convex terminations): a black
 * body with four tinned terminals down each long side, its value printed.
 */
export function resArray(f: Face, x: number, z: number, value: string, turned = false): void {
  const at = f.at(x, z, turned ? Math.PI / 2 : 0);
  f.kit.add(moulded(0x16161a, 0.5), roundedBox(3.2, 0.45, 1.6, 0.08, 0.04), at);
  for (let i = 0; i < 4; i++)
    for (const side of [-1, 1]) {
      const t = roundedBox(0.45, 0.47, 0.35, 0.08, 0.04);
      t.translate((i - 1.5) * 0.8, 0, side * 0.72);
      f.kit.add(tin(), t, at);
    }
  f.mark([value], 2, 0.9, x, 0.462, z, turned ? Math.PI / 2 : 0, '#d9d9db');
  f.keep(x, z, turned ? 2 : 3.6, turned ? 3.6 : 2);
}

/** A ferrite chip inductor (1210, 3.2 × 2.5 × 2 mm): grey-black body, tinned ends. */
export function chipInductor(f: Face, x: number, z: number, turned = false): void {
  const at = f.at(x, z, turned ? Math.PI / 2 : 0);
  f.kit.add(moulded(0x2b2b2e, 0.62), roundedBox(2.4, 1.9, 2.5, 0.12, 0.08), at);
  for (const side of [-1, 1]) {
    const end = roundedBox(0.5, 2, 2.5, 0.1, 0.08);
    end.translate(side * 1.35, 0, 0);
    f.kit.add(tin(), end, at);
  }
  f.keep(x, z, turned ? 2.8 : 3.6, turned ? 3.6 : 2.8);
}

/**
 * A straight male header under a flat module: one square gold pin per Pin
 * (the lead the Bench draws into its Hole, named `leg`), its moulded spacer
 * under the board, and the solder joint on the board's top at `top`.
 */
export function straightHeader(
  g: Group,
  front: Face,
  cache: GeometryCache,
  key: string,
  n: number,
  spacer: number,
  top: number,
): void {
  for (let i = 0; i < n; i++)
    g.add(
      mesh(
        cache.part(`brk:pin:${i}:${top}`, () => {
          const shaft = box(0.64, top + 0.75 + LEAD_DEPTH, 0.64);
          shaft.translate(i * P, -LEAD_DEPTH, 0);
          const tip = cylinderY(0.45, 0.45, 4, 0.14);
          tip.rotateY(Math.PI / 4);
          tip.translate(i * P, top + 0.75, 0);
          return mergeGeometries([shaft, tip]);
        }),
        goldPlate(),
        'leg',
      ),
    );
  const header = new Kit();
  headerSpacers(
    header,
    Array.from({ length: n }, (_, i) => [i * P, 0] as const),
    spacer,
  );
  header.into(g, cache, `${key}:header:${n}`, 'header');
  for (let i = 0; i < n; i++) {
    solderJoint(front.kit, i * P, 0, 0, 0.85);
    front.keep(i * P, 0, 1.9, 1.9);
  }
}

/** A board's outline and mask: `w` × `d` mm centred at (cx, cz), `h` thick. */
export interface BoardSpec {
  readonly key: string;
  readonly w: number;
  readonly d: number;
  readonly cx: number;
  readonly cz: number;
  readonly h: number;
  readonly colour: number;
  readonly r?: number;
  /** Stitching vias scattered on each face (default: one per 60 mm²). */
  readonly vias?: number;
}

/**
 * The board with its two faces: the solder-mask PCB, the front's parts and
 * print (copper, vias and silkscreen) on top at y = 0, and the back's turned
 * over under it. Geometry is cached under `spec.key` (which must name the variant).
 */
export function assemble(cache: GeometryCache, spec: BoardSpec, front: Face, back: Face): Group {
  const g = new Group();
  g.name = 'pcb';
  modulePcb(
    front.kit,
    { w: spec.w, d: spec.d, h: spec.h, r: spec.r ?? 1, colour: spec.colour },
    { x: spec.cx, y: -spec.h, z: spec.cz },
  );
  const vias = spec.vias ?? Math.round((spec.w * spec.d) / 60);
  const side = (face: Face, parent: Group, cx: number, name: string) => {
    if (!face.kit.empty) face.kit.into(parent, cache, `${spec.key}:${name}`, 'pcb');
    for (const e of face.extras) parent.add(e);
    const art = boardArt(
      {
        key: `${spec.key}:${name}`,
        w: spec.w,
        d: spec.d,
        cx,
        cz: spec.cz,
        y: 0,
        mask: spec.colour,
        nets: face.nets,
        parts: face.parts,
        vias,
      },
      (pen) => {
        for (const d of face.draws) d(pen);
      },
    );
    if (art) parent.add(art);
  };
  side(front, g, spec.cx, 'front');
  const under = new Group();
  under.rotation.z = Math.PI;
  under.position.y = -spec.h;
  side(back, under, -spec.cx, 'back');
  g.add(under);
  return g;
}
