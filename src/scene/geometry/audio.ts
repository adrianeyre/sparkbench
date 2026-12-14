import {
  CylinderGeometry,
  Group,
  LatheGeometry,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import {
  brushed,
  cavity,
  epoxy,
  fibreglass,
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
import { LEAD_DEPTH, bentLeg, box, canvasTexture, cylinderY, mesh } from './helpers';
import { marking } from './marking';
import {
  Kit,
  PIEZO_SIZES,
  brassFinish,
  buzzerCan,
  chip,
  copperArt,
  piezoElement,
  roundedBox,
  solderBlob,
  sot23,
  speakerDriver,
  sticker,
  tactile,
  type Place,
} from './parts';

/**
 * 3D models for the sound and music Components (ADR-0058): a speaker, a
 * piezo disc, an earphone, and the sound modules: a small upright board on
 * edge-clip header pins, with what makes each one recognisable on its face
 * (a speaker, a bell, piano keys, an antenna, a drum pad …), its name and
 * Pin names in silkscreen, and its driver chip and passives on the back.
 * Procedural like every other model; every lead ends down in its Hole.
 *
 * Static pieces are gathered in a `Kit` (one mesh per material); the parts
 * on a module's face are modelled lying face up and stood up by a rotated
 * group, so the parts kit's packages can be used there as on a flat board.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;

/** Brass: the parts kit's finish (gongs, the music box's cylinder). */
const brass = (): Material => brassFinish();

function lead(
  cache: GeometryCache,
  x: number,
  z: number,
  top: number,
  key: string,
  material: Material = tin(),
): Object3D {
  return mesh(
    cache.part(`${key}:${x}:${z}:${top}`, () =>
      bentLeg([
        [x, D, z],
        [x, top / 2, z],
        [x, top, z],
      ]),
    ),
    material,
  );
}

/** A solid of revolution about y from an outline of [radius, height] points. */
function lathe(points: readonly (readonly [number, number])[], segments = 48): BufferGeometry {
  return new LatheGeometry(
    points.map(([r, y]) => new Vector2(Math.max(0, r), y)),
    segments,
  );
}

/** An outline with each corner rounded off (Chaikin), so turned parts look moulded. */
function smooth(points: readonly (readonly [number, number])[], passes = 2): [number, number][] {
  let pts = points.map(([a, b]) => [a, b] as [number, number]);
  for (let n = 0; n < passes; n++) {
    const out: [number, number][] = [pts[0]!];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i]!;
      const [bx, by] = pts[i + 1]!;
      out.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25]);
      out.push([ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    out.push(pts[pts.length - 1]!);
    pts = out;
  }
  return pts;
}

/** A ring of half-round section (a speaker's surround, a rolled rim), radius `r`, tube `t`. */
function halfRoll(r: number, t: number, y: number, segments = 64): BufferGeometry {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    pts.push([r + t * Math.cos(a), y + t * Math.sin(a)]);
  }
  return lathe(pts, segments);
}

/** A dome (a dust cap, an LED lens) of radius `r` and height `h`, base at y. */
function dome(r: number, h: number, y = 0, segments = 32): BufferGeometry {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    pts.push([r * Math.cos(a), y + h * Math.sin(a)]);
  }
  return lathe(pts, segments);
}

/** Pin offsets in millimetres. */
const pinSpots = (def: ComponentDefinition) =>
  def.pins.map((p) => ({ x: p.offset.x * P, z: p.offset.z * P }));

/** Text and lines printed on a canvas, on a plane lying face up; null without a DOM. */
function silkscreen(
  key: string,
  size: { readonly w: number; readonly h: number },
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
): Object3D | null {
  const s = Math.min(48, 2048 / Math.max(size.w, size.h));
  const tex = canvasTexture(Math.round(size.w * s), Math.round(size.h * s), (ctx) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    draw(ctx, s);
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(size.w, size.h);
  geo.rotateX(-Math.PI / 2);
  const m = mesh(geo, printed(tex, `silk:${key}`), 'marking');
  m.castShadow = false;
  m.renderOrder = 1;
  return m;
}

// ---------------------------------------------------------------------------
// Speaker: a driver lying face up behind its leads, tags toward the viewer
// ---------------------------------------------------------------------------

/** Each speaker's driver (mm) and the rating on its tag strip. */
const SPEAKERS: Readonly<Record<string, { readonly d: number; readonly rating: string }>> = {
  speaker: { d: 40, rating: '8Ω 0.5W' },
  'speaker-4ohm': { d: 57, rating: '4Ω 3W' },
  'speaker-16ohm': { d: 36, rating: '16Ω 0.25W' },
  'mini-speaker': { d: 28, rating: '8Ω 0.25W' },
};

const speakerBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const spots = pinSpots(def);
  const size = SPEAKERS[def.id] ?? SPEAKERS.speaker!;
  const cx = (spots[0]!.x + spots[1]!.x) / 2;
  const r = size.d / 2;
  // Behind the pins, so the tags' eyes are just behind the Holes.
  const cz = -(r * 0.86 + 2.2) - 2.4;
  const kit = new Kit();
  const base = 0.3;
  const { depth, tags } = speakerDriver(
    kit,
    { d: size.d, tags: true, holes: size.d >= 50 },
    { x: cx, y: base, z: cz },
  );
  // Each lead's joint on its tag.
  for (const [x, y, z] of tags) solderBlob(kit, 0.8, 0.5, { x, y, z });
  kit.into(g, cache, `speaker:${size.d}`, 'body');
  const fy = base + depth - 0.45;
  const rating = sticker(
    `speaker:${def.id}`,
    [[size.rating, 1.1, 700]],
    { w: 9, h: 1.6 },
    { x: cx, y: fy - 0.39, z: cz + r * 0.86 + 0.3 },
    { fg: '#f3efe6', facing: 'up' },
  );
  if (rating) g.add(rating);
  const plus = marking(
    'speaker:plus',
    ['+'],
    { w: 1.6, h: 1.6 },
    { x: tags[0]![0] - 2.2, y: fy - 0.38, z: cz + r * 0.86 + 1.6 },
    { colour: '#f3efe6' },
  );
  if (plus) g.add(plus);
  for (const [i, s] of spots.entries()) {
    const [tx, ty, tz] = tags[i]!;
    g.add(
      mesh(
        cache.part(`speaker:leg:${size.d}:${i}:${s.x}`, () =>
          bentLeg([
            [s.x, D, s.z],
            [s.x, 1.5, s.z],
            [(s.x + tx) / 2, ty + 2.5, (s.z + tz) / 2],
            [tx, ty + 1.2, tz],
            [tx, ty - 0.6, tz],
          ]),
        ),
        tin(),
      ),
    );
  }
  return g;
};

// ---------------------------------------------------------------------------
// Piezo disc: a bender standing on its leads, facing the viewer
// ---------------------------------------------------------------------------

/** Which bender each entry is (7BB sizes), and whether it sits in a tweeter's horn. */
const PIEZOS: Readonly<Record<string, { readonly size: 20 | 27 | 35; readonly horn?: boolean }>> = {
  'piezo-disc': { size: 27 },
  'large-piezo-disc': { size: 35 },
  'piezo-tweeter': { size: 20, horn: true },
};

const piezoDiscBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const spots = pinSpots(def);
  const look = PIEZOS[def.id] ?? PIEZOS['piezo-disc']!;
  const s = PIEZO_SIZES[look.size];
  const cx = (spots[0]!.x + spots[1]!.x) / 2;
  const R = s.plate / 2;
  // The disc's middle: high enough that it clears the board, behind the pins.
  const cy = R + (look.horn ? 5 : 3);
  const z0 = look.horn ? -9 : -2.5;
  // The bender, modelled face up and stood up to face +z.
  const disc = new Group();
  disc.position.set(cx, cy, z0);
  disc.rotation.x = Math.PI / 2;
  const kit = new Kit();
  piezoElement(kit, look.size, { y: -s.total });
  // In the disc's frame (face up, +y is toward the viewer, −z is up the disc):
  // red on the silver electrode, black on the brass rim.
  const red: [number, number] = [-s.electrode * 0.18, s.electrode * 0.2];
  const black: [number, number] = [-R * 0.62, R * 0.62];
  solderBlob(kit, 1.1, 0.45, { x: red[0], y: 0, z: red[1] });
  solderBlob(kit, 1.2, 0.5, { x: black[0], y: -s.total + s.brass, z: black[1] });
  kit.into(disc, cache, `piezo:${look.size}`, 'body');
  g.add(disc);
  // Where the joints are in the model's frame.
  const joint = ([x, z]: [number, number], h: number): [number, number, number] => [
    cx + x,
    cy - z,
    z0 + h,
  ];
  // A tweeter's leads come out of the back of its cup.
  const cupBack = z0 - s.total - 4.5;
  const ends: [number, number, number][] = look.horn
    ? [
        [cx - 2, cy - R * 0.4, cupBack],
        [cx + 2, cy - R * 0.4, cupBack],
      ]
    : [joint(red, 0.3), joint(black, -s.total + s.brass + 0.3)];
  if (look.horn) {
    // A tweeter's moulded horn flaring out in front of the disc, and its cup behind.
    const horn = new Kit();
    const black_ = moulded(0x18181a, 0.4);
    const flare: [number, number][] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      flare.push([R * 0.62 + (R * 1.6 - R * 0.62) * t * t, 1 + 13 * t]);
    }
    const outer = flare.map(([r, y]) => [r + 0.9, y] as [number, number]).reverse();
    horn.add(black_, lathe([...flare, ...outer, flare[0]!].reverse(), 72));
    horn.add(
      black_,
      lathe(
        [
          [R + 0.4, -3.5],
          [R + 1.4, -3.5],
          [R + 1.4, 1.2],
          [R * 0.62, 1.2],
          [R * 0.62, 1],
          [R + 0.4, 1],
          [R + 0.4, -3.5],
        ],
        72,
      ),
    );
    horn.add(black_, cylinderY(R + 1.4, 1, 72), { y: -4.5 });
    const g2 = new Group();
    g2.position.set(cx, cy, z0 - s.total);
    // Turned about y, then stood up so the horn opens toward +z.
    g2.rotation.x = Math.PI / 2;
    horn.into(g2, cache, 'piezo:horn', 'body');
    g.add(g2);
    // Its foot on the board.
    const foot = new Kit();
    foot.add(black_, roundedBox(16, cy - R * 0.9, 6, 1, 0.4), { x: cx, z: z0 - 2 });
    foot.into(g, cache, 'piezo:horn-foot', 'body');
  }
  // Stranded leads, red and black, from the Holes to the joints.
  for (const [i, sp] of spots.entries()) {
    const end = ends[i]!;
    const back = look.horn ? cupBack - 3 : -1.2;
    g.add(
      mesh(
        cache.part(`piezo:wire:${def.id}:${i}:${sp.x}`, () =>
          bentLeg(
            [
              [sp.x, D, sp.z],
              [sp.x, 1.2, sp.z],
              [sp.x, 3, back + 1],
              [(sp.x + end[0]) / 2, (3 + end[1]) / 2, back],
              [end[0], end[1], end[2] + (look.horn ? -1.2 : 0.9)],
              [end[0], end[1], end[2] + (look.horn ? 0.4 : 0)],
            ],
            0.45,
          ),
        ),
        plastic(i === 0 ? 0xc62a1f : 0x18181a, 0.38),
        'wire',
      ),
    );
  }
  return g;
};

// ---------------------------------------------------------------------------
// Earphone and headphones on a two-pin plug
// ---------------------------------------------------------------------------

/** The two-pin plug on the Holes and the cable out of its top, up to `top` (mm). */
function earPlug(kit: Kit, cx: number, span: number): void {
  const black = plastic(0x18181a, 0.45);
  kit.add(black, roundedBox(span + 3.4, 3, 3.4, 0.9, 0.5), { x: cx, y: 0.2 });
  // The plug's moulded grip ribs and its strain-relief collar.
  for (const side of [-1, 1])
    kit.add(black, roundedBox(0.5, 2.2, 3.6, 0.2, 0.15), {
      x: cx + side * (span / 2 + 1.2),
      y: 0.6,
    });
  kit.add(
    black,
    lathe(
      smooth([
        [1.4, 3.1],
        [1.3, 4.2],
        [1.05, 5],
        [0, 5],
      ]),
      32,
    ).translate(0, 0, 0),
    {
      x: cx,
    },
  );
}

/**
 * A 10 mm in-ear bud standing at `at` with its cable coming up out of the plug:
 * ribbed strain relief, two-part housing with its seam and vent, a chrome trim
 * ring, the nozzle and a translucent silicone tip.
 */
function earBud(kit: Kit, at: { x: number; z?: number }): void {
  const z = at.z ?? 0;
  const shell = plastic(0x16161a, 0.22);
  // A short length of cable into the bud's strain relief.
  kit.add(plastic(0x1c1c1e, 0.5), cylinderY(1, 4.2, 24), { ...at, y: 4.6 });
  kit.add(
    shell,
    lathe(
      smooth([
        [1.25, 8.6],
        [1.45, 11.5],
        [1.9, 12.6],
        [3, 13.6],
        [4.4, 14.2],
        [5, 15.2],
        [5.05, 17.6],
        [4.9, 18.2],
        [0, 18.3],
      ]),
      64,
    ),
    at,
  );
  for (let i = 0; i < 5; i++)
    kit.add(shell, halfRoll(1.28 + i * 0.04, 0.14, 8.9 + i * 0.5, 24), at);
  kit.add(moulded(0x0c0c0e, 0.6), halfRoll(5.04, 0.06, 15.9, 64), at);
  kit.add(
    metal(0xe6e8ea, 0.08),
    new TorusGeometry(4.95, 0.16, 10, 64).rotateX(Math.PI / 2).translate(0, 17.2, 0),
    at,
  );
  const vent = cylinderY(0.5, 0.2, 20);
  vent.rotateZ(Math.PI / 2);
  kit.add(cavity(), vent, { x: at.x - 5.05, y: 16.4, z });
  kit.add(plastic(0x34363a, 0.45), cylinderY(2.4, 2.4, 40), { ...at, y: 18 });
  kit.add(
    translucent(0x6e737a, 0.75),
    lathe(
      smooth([
        [2.3, 19],
        [4.4, 19.4],
        [5.4, 20.8],
        [5.1, 22.4],
        [3.8, 23.2],
        [2.1, 23.3],
        [2, 23.3],
      ]),
      64,
    ),
    at,
  );
  kit.add(moulded(0x101012, 0.7), cylinderY(1.95, 0.05, 32), { ...at, y: 23.25 });
}

/** The moulded L or R on a bud's housing. */
function budMark(g: Group, side: 'L' | 'R', x: number, z: number): void {
  const mark = marking(
    `earphone:${side}`,
    [side],
    { w: 1.6, h: 1.6 },
    { x: x + 2.6, y: 15.6, z: z + 4.2 },
    { vertical: true, colour: '#c8c8cc' },
  );
  if (mark) g.add(mark);
}

const earphoneBuilder: Builder = (cache, _settings, def) => {
  const spots = pinSpots(def);
  const g = new Group();
  const cx = (spots[0]!.x + spots[1]!.x) / 2;
  const span = Math.abs(spots[1]!.x - spots[0]!.x);
  const kit = new Kit();
  earPlug(kit, cx, span);
  if (def.id === 'headphones') {
    // In-ear headphones: a pair of buds, L and R, standing either side of the
    // plug on the two legs of the Y-split cable, which join in a moulded
    // splitter just above the plug.
    const cable = plastic(0x1c1c1e, 0.5);
    kit.add(plastic(0x18181a, 0.45), roundedBox(3.2, 3.6, 2.6, 0.9, 0.5), { x: cx, y: 5 });
    for (const side of [-1, 1]) {
      const x = cx + side * 9;
      kit.add(
        cable,
        bentLeg(
          [
            [cx + side * 0.8, 6.6, 0],
            [cx + side * 4, 7.6, 0],
            [x, 7.2, 0],
            [x, 8.8, 0],
          ],
          0.9,
        ),
      );
      earBud(kit, { x, z: 0 });
    }
    kit.into(g, cache, 'headphones', 'body');
    budMark(g, 'L', cx - 9, 0);
    budMark(g, 'R', cx + 9, 0);
  } else {
    earBud(kit, { x: cx });
    kit.into(g, cache, 'earphone', 'body');
    budMark(g, 'L', cx, 0);
  }
  for (const [i, s] of spots.entries()) g.add(lead(cache, s.x, s.z, 2.4, `earphone:pin:${i}`));
  return g;
};

// ---------------------------------------------------------------------------
// Sound modules
// ---------------------------------------------------------------------------

/** Board colour and printed name for each module style. */
const MODULE_LOOKS: Readonly<Record<string, { readonly pcb: number; readonly label: string }>> = {
  siren: { pcb: 0x1d5fa8, label: 'SIREN' },
  sounder: { pcb: 0x1b1b1b, label: '12V ALARM' },
  bell: { pcb: 0x7a1f1f, label: 'BELL' },
  ringer: { pcb: 0x1e7a3a, label: 'RINGER' },
  chime: { pcb: 0x1d5fa8, label: 'CHIME' },
  musicBox: { pcb: 0x6b3fa0, label: 'MUSIC BOX' },
  note: { pcb: 0x1e7a3a, label: 'TONE' },
  noise: { pcb: 0x3a3d42, label: 'NOISE' },
  metronome: { pcb: 0x1d5fa8, label: 'METRONOME' },
  drum: { pcb: 0x7a1f1f, label: 'DRUM' },
  effects: { pcb: 0x6b3fa0, label: 'SFX' },
  keys: { pcb: 0x1b1b1b, label: 'KEYS' },
  theremin: { pcb: 0x1e7a3a, label: 'THEREMIN' },
  vco: { pcb: 0x1b1b1b, label: 'VCO' },
  sequencer: { pcb: 0x1d5fa8, label: 'SEQUENCER' },
};

/** The board's bottom edge, its height and thickness (mm). */
const BOARD_BASE = 4.5;
const BOARD_HEIGHT = 24;
const THICK = 1.6;
const FACE = THICK / 2;
/** The middle of the face, where each module's part sits. */
const MID = BOARD_BASE + 16.6;
/** The row of small parts under each module's part: R1, C1 and the driver transistor Q1. */
const ROW = BOARD_BASE + 7.4;
/** Where the small parts sit across the face (x from the middle). */
const SMD = { r: -5.2, c: -1.6, q: 4.4 } as const;

/**
 * Where something goes on the module's front (`front`) or back face, given
 * as x across from the board's middle, world height y and `h` mm off the
 * face. The face groups stand the parts kit's face-up pieces on the board.
 */
const onFace = (dx: number, y: number, h = 0): Place => ({ x: dx, y: h, z: -y });
const onBack = (dx: number, y: number, h = 0): Place => ({ x: -dx, y: h, z: -y });

function faceGroup(cx: number, front: boolean): Group {
  const g = new Group();
  // Just proud of the solder mask (0.05 mm) on that face.
  g.position.set(cx, 0, front ? FACE + 0.05 : -FACE - 0.05);
  if (front) g.rotation.x = Math.PI / 2;
  else g.rotation.set(Math.PI / 2, Math.PI, 0, 'YXZ');
  return g;
}

const soundModuleBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const spots = pinSpots(def);
  const first = spots[0]!.x;
  const last = spots[spots.length - 1]!.x;
  const cx = (first + last) / 2;
  const width = Math.max(18, last - first + 5);
  const style = String(def.geometry.params?.style ?? 'note');
  const base = MODULE_LOOKS[style] ?? MODULE_LOOKS.note!;
  const printedLabel = def.geometry.params?.label;
  const look = typeof printedLabel === 'string' ? { ...base, label: printedLabel } : base;
  const key = `sound:${style}:${width}`;

  // The board itself, in world space: a glass-fibre core with solder mask on
  // both faces, so its edges show the board's real colour.
  const board = new Kit();
  const core = roundedBox(width, BOARD_HEIGHT, THICK, 0.25, 0.05);
  board.add(fibreglass(), core, { x: cx, y: BOARD_BASE, z: 0 });
  const mask = (front: boolean) => {
    const m = roundedBox(width - 0.12, BOARD_HEIGHT - 0.12, 0.05, 0.22, 0.01);
    m.translate(0, 0, front ? FACE : -FACE - 0.05);
    return m;
  };
  board.add(solderMask(look.pcb), mask(true), { x: cx, y: BOARD_BASE + 0.06 });
  board.add(solderMask(look.pcb), mask(false), { x: cx, y: BOARD_BASE + 0.06 });
  // A moulded header spacer under the board, and a tinned edge clip on each Pin.
  board.add(moulded(0x141416, 0.5), roundedBox(last - first + P, 2.4, 2, 0.25, 0.15), {
    x: cx,
    y: BOARD_BASE - 2.4,
  });
  for (const s of spots) {
    board.add(tin(), roundedBox(1.3, 1.9, THICK + 0.5, 0.2, 0.1), { x: s.x, y: BOARD_BASE - 0.2 });
    // Solder fillets on both faces.
    for (const side of [1, -1]) {
      const fillet = dome(0.9, 0.22, 0, 16);
      fillet.rotateX((side * Math.PI) / 2);
      board.add(tin(), fillet, { x: s.x, y: BOARD_BASE + 0.8, z: side * (FACE + 0.03) });
    }
  }
  board.into(g, cache, `${key}:board`, 'pcb');

  // Front: the module's part, mounting holes and silkscreen.
  const front = faceGroup(cx, true);
  const face = new Kit();
  // Mounting holes in the top corners, where the face leaves room for them.
  const crowded = [
    'keys',
    'sequencer',
    'chime',
    'ringer',
    'vco',
    'siren',
    'sounder',
    'bell',
    'metronome',
  ];
  if (!crowded.includes(style))
    for (const side of [-1, 1])
      mountingHole(face, onFace(side * (width / 2 - 2.1), BOARD_BASE + BOARD_HEIGHT - 2.1));
  const knobs: Object3D[] = [];
  moduleFace(cache, face, style, width, knobs);
  // The small parts every module carries: a base resistor, a decoupling
  // capacitor and the transistor driving the part, with their pads.
  chip(face, '0805', 'r', onFace(SMD.r, ROW));
  chip(face, '0603', 'c', onFace(SMD.c, ROW));
  sot23(face, onFace(SMD.q, ROW));
  face.into(front, cache, `${key}:face`, 'face');
  for (const k of knobs) front.add(k);
  const silk = silkscreen(
    `${style}:${look.label}:${width}:${def.pins.length}`,
    {
      w: width - 0.4,
      h: BOARD_HEIGHT - 0.4,
    },
    (ctx, s) => {
      ctx.fillStyle = '#f4f4f0';
      ctx.strokeStyle = '#f4f4f0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const toX = (dx: number) => (dx + (width - 0.4) / 2) * s;
      const toY = (y: number) => (BOARD_BASE + 0.2 + BOARD_HEIGHT - 0.4 - y) * s;
      // The copper under the mask: each Pin up to the small parts and the part.
      const at = (dx: number, y: number) =>
        [dx + (width - 0.4) / 2, BOARD_BASE + 0.2 + BOARD_HEIGHT - 0.4 - y] as const;
      const pinAt = (i: number) => at(spots[i]!.x - cx, BOARD_BASE + 1);
      copperArt(ctx, (v) => v * s, {
        w: width - 0.4,
        d: BOARD_HEIGHT - 0.4,
        mask: look.pcb,
        seed: `${style}:${def.pins.length}`,
        nets: [
          [pinAt(0), at(SMD.r - 1.2, ROW), at(SMD.r - 1.2, MID - 2)],
          [pinAt(1), at(SMD.q, ROW - 1.4)],
          [at(SMD.r + 1.2, ROW), at(SMD.q - 1, ROW + 0.8)],
          [at(SMD.c - 0.8, ROW), at(SMD.r - 1.2, ROW)],
          [at(SMD.c + 0.8, ROW), at(SMD.c + 0.8, ROW - 2.6), at(SMD.q, ROW - 2.6)],
          [at(SMD.q + 1, ROW + 0.8), at(SMD.q + 1, MID - 2)],
          // Signal Pins drop through vias to the chip on the back.
          ...def.pins.slice(2).map((_, i) => {
            const [px, py] = pinAt(i + 2);
            return [
              [px, py],
              [px, py - 2.4],
              [px + 0.9, py - 3.3],
            ] as const;
          }),
        ],
        vias: Math.round((width * BOARD_HEIGHT) / 60),
        keepOut: [
          [0, BOARD_HEIGHT - 0.4 - 8.2, width, 8.2],
          [0.5, 0.5, width - 1, BOARD_HEIGHT - 10],
        ],
      });
      ctx.fillStyle = '#f4f4f0';
      // Reference designators over the small parts.
      ctx.font = `600 ${Math.round(0.75 * s)}px system-ui, sans-serif`;
      ctx.fillText('R1', toX(SMD.r), toY(ROW + 1.4));
      ctx.fillText('C1', toX(SMD.c), toY(ROW + 1.4));
      ctx.fillText('Q1', toX(SMD.q + 2.7), toY(ROW));
      // The module's name.
      const fit = Math.min(1.9 * s, ((width - 7) * s * 1.55) / Math.max(look.label.length, 1));
      ctx.font = `700 ${Math.round(fit)}px system-ui, sans-serif`;
      ctx.fillText(look.label, toX(0), toY(BOARD_BASE + 4.5));
      // Each Pin's name over its clip.
      ctx.font = `600 ${Math.round(0.95 * s)}px system-ui, sans-serif`;
      for (const [i, p] of def.pins.entries())
        ctx.fillText(p.name, toX(spots[i]!.x - cx), toY(BOARD_BASE + 2.5));
      // A keep-out outline round the part.
      ctx.lineWidth = 0.14 * s;
      ctx.strokeRect(
        toX(-width / 2 + 0.9),
        toY(BOARD_BASE + BOARD_HEIGHT - 0.9),
        (width - 1.8) * s,
        (BOARD_HEIGHT - 10) * s,
      );
    },
  );
  if (silk) {
    silk.position.set(0, 0.03, -(BOARD_BASE + BOARD_HEIGHT / 2));
    front.add(silk);
  }
  g.add(front);

  // Back: the sound chip bonded straight to the board under a black epoxy
  // glob top, as on real sound modules, and its reference designator.
  const back = faceGroup(cx, false);
  const rear = new Kit();
  rear.add(moulded(0x0e0e10, 0.32), dome(3.4, 0.5, 0, 64), onBack(-1.5, MID));
  chip(rear, '0603', 'r', onBack(4.2, MID + 2));
  chip(rear, '0603', 'c', onBack(4.2, MID - 1));
  chip(rear, '0805', 'c', onBack(-1.5, ROW));
  for (const side of [-1, 1])
    mountingHole(rear, onBack(side * (width / 2 - 2.1), BOARD_BASE + BOARD_HEIGHT - 2.1));
  rear.into(back, cache, `${key}:back`, 'back');
  const refs = silkscreen(
    `sound:back:${style}:${width}`,
    { w: width - 0.4, h: BOARD_HEIGHT - 0.4 },
    (ctx, s) => {
      ctx.fillStyle = '#f4f4f0';
      ctx.strokeStyle = '#f4f4f0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 ${Math.round(0.9 * s)}px system-ui, sans-serif`;
      // The back is seen from behind: x runs the other way.
      const toX = (dx: number) => (-dx + (width - 0.4) / 2) * s;
      const toY = (y: number) => (BOARD_BASE + 0.2 + BOARD_HEIGHT - 0.4 - y) * s;
      const at = (dx: number, y: number) =>
        [-dx + (width - 0.4) / 2, BOARD_BASE + 0.2 + BOARD_HEIGHT - 0.4 - y] as const;
      // The chip's bond pads fan out from under the glob top to the parts and Pins.
      const nets: (readonly [number, number])[][] = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        nets.push([
          at(-1.5 + Math.cos(a) * 2.6, MID + Math.sin(a) * 2.6),
          at(-1.5 + Math.cos(a) * 5.2, MID + Math.sin(a) * 4.6),
        ]);
      }
      nets.push([at(4.2, MID + 2), at(4.2, ROW), at(spots[0]!.x - cx, BOARD_BASE + 1)]);
      nets.push([at(-1.5, ROW), at(spots[1]!.x - cx, BOARD_BASE + 1)]);
      copperArt(ctx, (v) => v * s, {
        w: width - 0.4,
        d: BOARD_HEIGHT - 0.4,
        mask: look.pcb,
        seed: `back:${style}`,
        nets,
        keepOut: [
          [(width - 0.4) / 2 + 1.5 - 4, BOARD_HEIGHT - 0.4 - MID + BOARD_BASE + 0.2 - 4, 8, 8],
        ],
      });
      ctx.fillStyle = '#f4f4f0';
      ctx.fillText('U1', toX(-1.5), toY(MID + 4.6));
      ctx.fillText('R2', toX(4.2), toY(MID + 3.4));
      ctx.fillText('C2', toX(4.2), toY(MID - 2.4));
      ctx.fillText('C3', toX(-1.5), toY(ROW + 1.4));
      ctx.lineWidth = 0.12 * s;
      ctx.beginPath();
      ctx.arc(toX(-1.5), toY(MID), 3.8 * s, 0, Math.PI * 2);
      ctx.stroke();
    },
  );
  if (refs) {
    refs.position.set(0, 0.03, -(BOARD_BASE + BOARD_HEIGHT / 2));
    back.add(refs);
  }
  g.add(back);

  for (const [i, s] of spots.entries())
    g.add(lead(cache, s.x, s.z, BOARD_BASE - 0.1, `sound:pin:${i}`));
  return g;
};

/** A plated mounting hole: a tinned ring round a dark hole. */
function mountingHole(kit: Kit, at: Place): void {
  kit.add(
    tin(),
    lathe(
      [
        [0.8, 0],
        [1.35, 0],
        [1.35, 0.05],
        [0.8, 0.05],
        [0.8, 0],
      ],
      32,
    ),
    at,
  );
  kit.add(cavity(), cylinderY(0.8, 0.03, 24), at);
}

/** An 0805 chip LED: a white body with a coloured epoxy top. */
function chipLed(kit: Kit, at: Place, hex: number): void {
  kit.add(plastic(0xf1efe8, 0.5), roundedBox(2, 0.4, 1.25, 0.1, 0.05), at);
  kit.add(epoxy(hex), roundedBox(1.5, 0.35, 1.1, 0.25, 0.15), { ...at, y: (at.y ?? 0) + 0.4 });
  for (const side of [-1, 1])
    kit.add(tin(), box(0.35, 0.42, 1.25), { ...at, x: (at.x ?? 0) + side * 0.85 });
}

/** A micro speaker (frame `r` mm in radius) glued face out on the module's face. */
function faceSpeaker(kit: Kit, at: Place, r: number): void {
  speakerDriver(kit, { d: 2 * r, depth: Math.max(3, r * 0.75) }, at);
}

/** A potentiometer knob: a knurled black cap with a white pointer line. */
function knob(cache: GeometryCache, key: string, at: Place, out: Object3D[]): Kit {
  const kit = new Kit();
  // The pot body under it.
  kit.add(plastic(0x1e2f6b, 0.5), roundedBox(6.5, 1, 6.5, 0.3), at);
  kit.add(nickel(), cylinderY(1.8, 0.5, 24), { ...at, y: (at.y ?? 0) + 1 });
  const cap = new CylinderGeometry(2.4, 2.6, 1.9, 36, 1);
  const pos = cap.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 2) continue;
    const a = Math.atan2(z, x);
    const k = 1 + 0.035 * Math.cos(a * 18);
    pos.setX(i, x * k);
    pos.setZ(i, z * k);
  }
  cap.computeVertexNormals();
  cap.translate(0, 0.95, 0);
  kit.add(plastic(0x1a1a1c, 0.42), cap, { ...at, y: (at.y ?? 0) + 1.35 });
  kit.add(plastic(0xf2f2f2, 0.5), box(0.35, 0.05, 1.8), {
    x: at.x,
    y: (at.y ?? 0) + 3.24,
    z: (at.z ?? 0) - 1,
  });
  out.push(...kit.meshes(cache, `sound:knob:${key}`, 'knob'));
  return kit;
}

/** What sits on the front of each module, lying face up in the face group's frame. */
function moduleFace(
  cache: GeometryCache,
  kit: Kit,
  style: string,
  width: number,
  knobs: Object3D[],
): void {
  const y = MID;
  const F = onFace;
  switch (style) {
    case 'siren': {
      // A 9 × 5.5 mm magnetic transducer between a red and a blue flasher LED.
      buzzerCan(kit, { d: 9, h: 5.5, active: false, port: 1.8 }, F(0, y + 1.5, 0.3));
      chipLed(kit, F(-7.4, y + 3), 0xff3b30);
      chipLed(kit, F(7.4, y + 3), 0x2f6bff);
      return;
    }
    case 'sounder': {
      // A 12 V piezo sounder: a black drum with a flange and a sound port.
      kit.add(
        plastic(0x141416, 0.45),
        lathe(
          [
            [0.0, 0.0],
            [5.76, 0.0],
            [5.76, 0.72],
            [4.8, 0.88],
            [4.72, 4.16],
            [4.32, 4.56],
            [1.76, 4.56],
            [1.44, 5.12],
            [1.2, 5.12],
            [1.2, 4.16],
            [0.0, 4.16],
          ],
          56,
        ),
        F(0, y + 1.4),
      );
      kit.add(cavity(), cylinderY(1.2, 0.05, 24), F(0, y + 1.4, 5.1));
      return;
    }
    case 'bell': {
      // A brass gong on a pillar and a solenoid striker below it.
      kit.add(
        brass(),
        lathe(
          smooth([
            [0, 4.2],
            [2.6, 3.9],
            [4.6, 2.6],
            [5.6, 0.8],
            [5.7, 0.5],
            [5.3, 0.5],
            [4.3, 2.2],
            [0, 3.6],
          ]),
          56,
        ),
        F(0, y + 1.5, 1),
      );
      kit.add(nickel(), cylinderY(0.9, 1.2, 20), F(0, y + 1.5));
      kit.add(nickel(), cylinderY(1, 0.6, 6), F(0, y + 1.5, 4.95));
      kit.add(
        metal(0x9aa0a6, 0.3),
        cylinderY(1.5, 4, 24)
          .rotateZ(Math.PI / 2)
          .translate(0, 1.6, 0),
        F(4, y - 4.6),
      );
      kit.add(
        brushed(0xb87333, 0.35),
        cylinderY(1.35, 3, 24)
          .rotateZ(Math.PI / 2)
          .translate(-0.5, 1.6, 0),
        F(4.2, y - 4.6),
      );
      kit.add(
        metal(0xd4d7da, 0.25),
        new SphereGeometry(0.9, 16, 12).translate(0, 1.6, 0),
        F(1.6, y - 4.6),
      );
      return;
    }
    case 'ringer': {
      for (const side of [-1, 1]) {
        kit.add(
          metal(0xc2c6ca, 0.16),
          lathe(
            smooth([
              [0, 2.4],
              [1.8, 2.3],
              [3.2, 1.5],
              [3.7, 0.3],
              [3.35, 0.3],
              [2.9, 1.2],
              [0, 2],
            ]),
            48,
          ),
          F(side * 4.3, y + 1, 0.4),
        );
        // The nut holding the gong.
        kit.add(nickel(), cylinderY(0.9, 0.45, 6), F(side * 4.3, y + 1, 2.7));
        kit.add(nickel(), cylinderY(0.7, 0.5, 16), F(side * 4.3, y + 1));
      }
      kit.add(metal(0xd4d7da, 0.3), box(0.5, 0.5, 6), F(0, y - 2.5, 0.4));
      kit.add(
        brushed(0x777b80, 0.35),
        new SphereGeometry(1.1, 16, 12).translate(0, 1.1, 0),
        F(0, y + 0.8, 0.3),
      );
      return;
    }
    case 'chime': {
      // Three tubular chimes hanging from a bar, beside a small speaker.
      kit.add(metal(0x8a8f95, 0.3), roundedBox(9, 0.8, 1.2, 0.3), F(-2.4, y + 4.6, 0.6));
      [0, 1, 2].forEach((i) => {
        const len = 9 - i * 1.6;
        const tube = new CylinderGeometry(0.85, 0.85, len, 24);
        tube.rotateX(Math.PI / 2);
        tube.translate(0, 1.4, len / 2);
        kit.add(metal(0xe8eaec, 0.1), tube, F(-5.4 + i * 3, y + 4.2));
        kit.add(metal(0x8a8f95, 0.3), cylinderY(0.25, 1.4, 8), F(-5.4 + i * 3, y + 4.4, 0.6));
      });
      faceSpeaker(kit, F(5.4, y - 1), 2.8);
      return;
    }
    case 'musicBox': {
      // A brass pinned cylinder over its steel comb, the teeth just touching the pins.
      const mx = 0.6;
      const drum = new CylinderGeometry(2, 2, 9, 36);
      drum.rotateZ(Math.PI / 2);
      drum.translate(0, 2.05, 0);
      kit.add(brass(), drum, F(mx, y + 2.6));
      for (const side of [-1, 1])
        kit.add(nickel(), roundedBox(1, 2.4, 2.2, 0.3), F(mx + side * 5, y + 2.6));
      for (let i = 0; i < 18; i++) {
        const pin = cylinderY(0.12, 0.3, 6);
        pin.rotateX(Math.PI / 2);
        pin.translate(0, 0, 1.95);
        pin.rotateX(i * 2.3);
        pin.translate(-4 + (i % 9), 2.05, 0);
        kit.add(metal(0xe4e6e8, 0.2), pin, F(mx, y + 2.6));
      }
      kit.add(brushed(0xb5b9be, 0.2), roundedBox(10, 0.6, 2.4, 0.2), F(mx, y - 4.6, 0.6));
      for (let i = 0; i < 9; i++) {
        const len = 4.6 - i * 0.25;
        const tooth = box(0.72, 0.3, len);
        tooth.translate(0, 0, -len / 2);
        kit.add(brushed(0xd4d7da, 0.15), tooth, F(mx - 4 + i, y - 3.6, 1.1));
      }
      for (const side of [-1, 1])
        kit.add(nickel(), cylinderY(0.5, 0.6, 12), F(mx + side * 5.6, y - 4.6, 1.2));
      return;
    }
    case 'noise': {
      // A perforated steel grille over a speaker.
      kit.add(brushed(0x9aa0a6, 0.4), roundedBox(13, 1, 10, 1), F(0, y));
      for (let r = 0; r < 5; r++)
        for (let c = 0; c < 7; c++) {
          if ((r === 0 || r === 4) && (c === 0 || c === 6)) continue;
          kit.add(cavity(), cylinderY(0.55, 0.05, 12), F(-4.8 + c * 1.6, y + 3.2 - r * 1.6, 1));
        }
      return;
    }
    case 'metronome': {
      kit.add(plastic(0x18181a, 0.5), cylinderY(1.1, 1.2, 20), F(-3, y + 4));
      const rod = box(0.6, 0.6, 9);
      rod.translate(0, 0.9, 4.5);
      rod.rotateY(0.35);
      kit.add(brushed(0xd4d7da, 0.2), rod, F(-3, y + 4));
      const weight = roundedBox(2.4, 1, 1.8, 0.3);
      weight.translate(0, 0.3, 3.6);
      weight.rotateY(0.35);
      kit.add(brass(), weight, F(-3, y + 4));
      faceSpeaker(kit, F(4, y + 1.5), 2.8);
      chipLed(kit, F(4, y - 4.2), 0xff3b30);
      chip(kit, '0603', 'r', F(6.4, y - 4.2));
      return;
    }
    case 'drum': {
      const r = 5.2;
      kit.add(plastic(0x2a2a2c, 0.9), cylinderY(r, 1.5, 56), F(0, y + 1));
      kit.add(metal(0xd8dbde, 0.12), halfRoll(r + 0.05, 0.45, 1.3, 56), F(0, y + 1));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        kit.add(
          metal(0xd8dbde, 0.12),
          roundedBox(1, 1.2, 0.8, 0.2),
          F(Math.cos(a) * (r + 0.6), y + 1 + Math.sin(a) * (r + 0.6)),
        );
      }
      return;
    }
    case 'effects': {
      // A 6 mm tactile switch under a round yellow cap, beside a micro speaker.
      tactile(kit, { w: 6, d: 6, h: 3.5, plunger: 1.75 }, F(-3.2, y + 1));
      kit.add(
        plastic(0xe8b923, 0.3),
        lathe(
          [
            [0, 0],
            [3.4, 0],
            [3.3, 1.6],
            [2.6, 2.3],
            [0, 2.5],
          ],
          48,
        ),
        F(-3.2, y + 1, 3.5),
      );
      faceSpeaker(kit, F(4.6, y + 1), 3.2);
      return;
    }
    case 'keys': {
      const keyWidth = Math.min(2.6, (width - 3) / 8);
      const left = -(keyWidth * 8) / 2 + keyWidth / 2;
      kit.add(plastic(0x101012, 0.5), roundedBox(keyWidth * 8 + 1, 0.6, 9.4, 0.25), F(0, y - 0.9));
      for (let i = 0; i < 8; i++)
        kit.add(
          plastic(0xf7f6f0, 0.32),
          roundedBox(keyWidth - 0.22, 1.1, 8.8, 0.25, 0.2),
          F(left + i * keyWidth, y - 1.1, 0.5),
        );
      for (const i of [0, 1, 3, 4, 5])
        kit.add(
          plastic(0x0d0d0f, 0.3),
          roundedBox(keyWidth * 0.58, 0.8, 5.2, 0.2, 0.2),
          F(left + (i + 0.5) * keyWidth, y + 0.7, 1.5),
        );
      return;
    }
    case 'theremin': {
      // A telescopic antenna rising from a swivel, and a speaker.
      kit.add(nickel(), roundedBox(3, 1.6, 3, 0.5), F(3.6, BOARD_BASE + BOARD_HEIGHT - 2.4));
      const segs = [0.65, 0.55, 0.45, 0.38];
      segs.forEach((r, i) => {
        const seg = new CylinderGeometry(r, r, 6.2, 20);
        seg.rotateX(Math.PI / 2);
        seg.translate(0, 0.9, -3.1 - i * 6);
        kit.add(metal(0xe0e3e6, 0.1), seg, F(3.6, BOARD_BASE + BOARD_HEIGHT - 1.2));
      });
      kit.add(
        metal(0xe0e3e6, 0.1),
        new SphereGeometry(0.75, 16, 12).translate(0, 0.9, -24.4),
        F(3.6, BOARD_BASE + BOARD_HEIGHT - 1.2),
      );
      faceSpeaker(kit, F(-2, y), 3.6);
      return;
    }
    case 'vco':
      knob(cache, 'vco', F(-3.5, y + 1), knobs);
      chipLed(kit, F(4.2, y + 4.2), 0xff3b30);
      faceSpeaker(kit, F(4.2, y - 1.6), 2.3);
      return;
    case 'sequencer':
      for (let i = 0; i < 8; i++)
        chipLed(kit, F(-7 + i * 2, y + 4.2), i === 0 ? 0xff3b30 : 0x34c759);
      knob(cache, 'sequencer', F(-4, y - 1.8), knobs);
      faceSpeaker(kit, F(4.4, y - 1.8), 2.4);
      return;
    default:
      faceSpeaker(kit, F(0, y), 6);
  }
}

export const AUDIO_BUILDERS: Readonly<Record<string, Builder>> = {
  speaker: speakerBuilder,
  piezoDisc: piezoDiscBuilder,
  earphone: earphoneBuilder,
  soundModule: soundModuleBuilder,
};
