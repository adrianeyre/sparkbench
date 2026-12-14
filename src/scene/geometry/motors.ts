import {
  CylinderGeometry,
  Group,
  LatheGeometry,
  Shape,
  ExtrudeGeometry,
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
} from '../materials';
import { headerSpacers, modulePcb, mountingHole, solderJoint } from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderY, mesh } from './helpers';
import { tmcStepStickBuilder } from './drivers';
import {
  boardArt,
  chips,
  dip,
  gullPackage,
  Kit,
  lotCode,
  maleHeader,
  type Net,
  packageMarking,
  qfn,
  roundedBox,
  servoCase,
  type ServoCase,
  spurGear,
  sticker,
} from './parts';

/**
 * 3D models for the motors and motor drivers (#243, ADR-0095), procedural and
 * unbranded like the rest (ADR-0080), modelled on the generic parts:
 *
 * - Motors on the Bench beside the breadboard, their leads ending in a plug
 *   of header pins in the Holes: the 28BYJ-48 (silver can, blue cover, five
 *   coloured wires), the NEMA 17 (black-and-silver block, four wires), the
 *   N20 (gearbox, can and encoder board, six-way ribbon) and the continuous
 *   servo (a micro servo with a round horn).
 * - The X27 gauge motor stands on its own four pins with a dial and pointer.
 * - Driver boards stand on header pins: the ULN2003 board (DIP-16, four LEDs,
 *   the motor socket), the A4988/DRV8825 carrier (heatsink, current pot),
 *   the TB6612FNG breakout and the PCA9685 board (16 servo headers).
 *
 * The part that turns is a group named `shaft` (or `servo-arm`), turned about
 * y by the scene from the Run's `angle` (`scene/motors.ts`).
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;
/** How far behind the plug a Bench motor sits (mm, toward +z), and its base below the board top. */
const BENCH_Z = 34;
const BENCH_Y = -9;

/** Pin spots (mm) of a definition. */
const spots = (def: ComponentDefinition) =>
  def.pins.map((pin) => [pin.offset.x * P, pin.offset.z * P] as const);

/** A gold header leg for every Pin, from inside its Hole up to `top`. */
function legs(cache: GeometryCache, key: string, def: ComponentDefinition, top = TOP + 0.6) {
  return def.pins.map((pin) =>
    mesh(
      cache.part(`${key}:leg:${pin.offset.x}:${pin.offset.z}:${top}`, () => {
        const geo = cylinderY(0.32, top - D, 12);
        geo.translate(pin.offset.x * P, D, pin.offset.z * P);
        return geo;
      }),
      goldPlate(),
      `leg-${pin.id}`,
    ),
  );
}

/**
 * A motor's lead: a plug of `n` pins in the Holes (x = 0 … n−1 pitches) and
 * its wires, one colour each, running back to (`toX`, `toY`, `toZ`).
 */
function plugAndWires(
  g: Group,
  cache: GeometryCache,
  key: string,
  colours: readonly number[],
  to: { x: number; y: number; z: number },
  housing = 0xf2f0e8,
): void {
  const n = colours.length;
  for (const leg of legs(
    cache,
    `${key}:plug`,
    {
      pins: colours.map((_, i) => ({ id: `${i}`, name: '', nameKey: '', offset: { x: i, z: 0 } })),
    } as unknown as ComponentDefinition,
    2.5,
  ))
    g.add(leg);
  const plug = new Kit();
  const shell = roundedBox(n * P - 0.1, 5.4, 3, 0.25, 0.15);
  shell.translate(((n - 1) * P) / 2, 0.6, 0);
  const latch = roundedBox(2.6, 2, 0.6, 0.15, 0.1);
  latch.translate(((n - 1) * P) / 2, 2.6, 1.7);
  plug.add(moulded(housing, 0.5), shell).add(moulded(housing, 0.5), latch);
  plug.into(g, cache, `${key}:plug`, 'connector');
  colours.forEach((hex, i) => {
    const spread = (i - (n - 1) / 2) * 1.1;
    g.add(
      mesh(
        cache.part(`${key}:wire:${i}`, () =>
          bentLeg(
            [
              [i * P, 5.6, 0],
              [i * P * 0.6 + ((n - 1) * P * 0.4) / 2, 9, 4],
              [to.x + spread, to.y + 6, (to.z * 2) / 3],
              [to.x + spread, to.y, to.z],
            ],
            0.5,
          ),
        ),
        plastic(hex, 0.4),
        `wire-${i}`,
      ),
    );
  });
}

/** A pointer arm on a shaft: a flat bar with a tip, in a group named `shaft` at (x, y, z). */
function pointer(
  cache: GeometryCache,
  key: string,
  at: { x: number; y: number; z: number },
  length: number,
  colour: number,
  width = 2,
): Group {
  const shaft = new Group();
  shaft.name = 'shaft';
  shaft.position.set(at.x, at.y, at.z);
  const kit = new Kit();
  const hub = cylinderY(width * 1.4, 1.6, 32);
  const bar = new Shape();
  bar.moveTo(0, -width / 2);
  bar.lineTo(length, -width / 4);
  bar.lineTo(length + width / 2, 0);
  bar.lineTo(length, width / 4);
  bar.lineTo(0, width / 2);
  bar.closePath();
  const arm = new ExtrudeGeometry(bar, { depth: 1, bevelEnabled: false });
  arm.rotateX(Math.PI / 2);
  arm.translate(0, 1.3, 0);
  kit.add(plastic(colour, 0.4), hub).add(plastic(colour, 0.4), arm);
  kit.into(shaft, cache, `${key}:pointer`, 'pointer');
  return shaft;
}

// ---------------------------------------------------------------------------
// 28BYJ-48 geared stepper
// ---------------------------------------------------------------------------

/** A solid of revolution about y from [radius, height] points. */
function lathe(points: readonly (readonly [number, number])[], segments = 48) {
  return new LatheGeometry(
    points.map(([r, y]) => new Vector2(Math.max(0, r), y)),
    segments,
  );
}

/** A motor can's section: a circle of radius `r` with flats at ±`flat`. */
function flats(r: number, flat: number): Shape {
  const s = new Shape();
  const a = Math.asin(Math.min(1, flat / r));
  s.absarc(0, 0, r, -a, a, false);
  s.absarc(0, 0, r, Math.PI - a, Math.PI + a, false);
  s.closePath();
  return s;
}

/**
 * A square block with its corners chamfered `c` (seen from above) and its
 * top and bottom edges softened by `bevel`, exactly `w` across, standing on y = 0.
 */
function squareBlock(w: number, h: number, c: number, bevel = 0.3): BufferGeometry {
  const half = w / 2 - bevel;
  const k = c - bevel * 0.4;
  const s = new Shape();
  s.moveTo(-half + k, -half);
  s.lineTo(half - k, -half);
  s.lineTo(half, -half + k);
  s.lineTo(half, half - k);
  s.lineTo(half - k, half);
  s.lineTo(-half + k, half);
  s.lineTo(-half, half - k);
  s.lineTo(-half, -half + k);
  s.closePath();
  const b = Math.min(bevel, h / 3);
  const g = new ExtrudeGeometry(s, {
    depth: Math.max(0.01, h - 2 * b),
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: bevel,
    bevelSegments: 2,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, b, 0);
  return g;
}

const stepper28byj48Builder: Builder = (cache) => {
  const g = new Group();
  const cx = 2 * P;
  const cz = BENCH_Z + 8;
  // Blue, pink, yellow, orange and the red common, to a 5-way 2.5 mm housing.
  plugAndWires(g, cache, '28byj', [0x2a62c9, 0xf09ab8, 0xf2cf2c, 0xf08a24, 0xc62828], {
    x: cx,
    y: BENCH_Y + 8,
    z: cz - 17,
  });
  // The 28BYJ-48 drawing: a 28 mm can 19 high, a 0.8 mm flange 42 long with
  // 4.2 mm holes 35 apart, a 9 mm boss 1.5 high and a 5 mm shaft (3 mm
  // across its flats) 8 mm off centre, 9 mm out.
  const can = new Kit();
  const steel = brushed(0xc9ccd0, 0.32);
  const h = 19;
  can.add(
    steel,
    lathe(
      [
        [0, 0],
        [13.6, 0],
        [14, 0.4],
        [14, h - 1.4],
        [13.8, h - 1.1],
        [0, h - 1.1],
      ],
      96,
    ),
    { x: cx, y: BENCH_Y, z: cz },
  );
  // The gearbox cover pressed over the can: its rolled rim, crimped down in
  // six places (the seam), and its slightly raised middle.
  can.add(
    steel,
    lathe(
      [
        [13.75, h - 1.4],
        [14.3, h - 1.3],
        [14.3, h - 0.6],
        [14, h - 0.2],
        [10, h],
        [0, h + 0.1],
        [0, h - 1.4],
      ].reverse() as [number, number][],
      96,
    ),
    { x: cx, y: BENCH_Y, z: cz },
  );
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const crimp = box(1.6, 0.8, 0.5);
    crimp.translate(0, h - 1.5, 14.25);
    crimp.rotateY(a);
    can.add(cavity(), crimp, { x: cx, y: BENCH_Y, z: cz });
  }
  // The mounting flange (spot-welded to the cover) with its two holes.
  const flange = roundedBox(42, 0.8, 7, 3.5, 0.2);
  can.add(steel, flange, { x: cx, y: BENCH_Y + h - 0.4, z: cz });
  for (const side of [-1, 1]) {
    can.add(cavity(), cylinderY(2.1, 0.05, 32), {
      x: cx + side * 17.5,
      y: BENCH_Y + h + 0.41,
      z: cz,
    });
    for (const dz of [-2, 2])
      can.add(steel, cylinderY(0.7, 0.1, 16), {
        x: cx + side * 9,
        y: BENCH_Y + h + 0.4,
        z: cz + dz,
      });
  }
  // The output boss and shaft, double-flatted.
  can.add(steel, cylinderY(4.5, 1.5, 48), { x: cx, y: BENCH_Y + h + 0.1, z: cz - 8 });
  const d = new Shape();
  const fa = Math.asin(1.5 / 2.5);
  d.absarc(0, 0, 2.5, -fa, fa, false);
  d.absarc(0, 0, 2.5, Math.PI - fa, Math.PI + fa, false);
  d.closePath();
  const shaftGeo = new ExtrudeGeometry(d, { depth: 9, bevelEnabled: false, curveSegments: 16 });
  shaftGeo.rotateX(-Math.PI / 2);
  can.add(brushed(0xc9a86a, 0.3), shaftGeo, { x: cx, y: BENCH_Y + h + 1.6, z: cz - 8 });
  can.into(g, cache, '28byj:can', 'body');
  // The blue cover over the wires' entry, its moulded ribs and screw boss.
  const cover = new Kit();
  const blue = plastic(0x2a5fbf, 0.35);
  cover.add(blue, roundedBox(17, 16, 6, 1, 0.4), { x: cx, y: BENCH_Y + 1, z: cz - 15.5 });
  for (const dx of [-5, 0, 5])
    cover.add(blue, roundedBox(1.2, 14, 0.8, 0.3, 0.2), {
      x: cx + dx,
      y: BENCH_Y + 2,
      z: cz - 18.7,
    });
  // The wires' sleeve out of the cover.
  cover.add(blue, roundedBox(9, 3.4, 2.2, 1.2, 0.5), { x: cx, y: BENCH_Y + 6.3, z: cz - 19.4 });
  cover.into(g, cache, '28byj:cover', 'cover');
  const code = lotCode('stepper-28byj48');
  const label = sticker(
    '28byj',
    [
      ['28BYJ-48', 2.2, 800],
      ['5V DC   1/64', 1.4, 600],
      [`${code.date} ${code.lot}`, 1.1, 600],
    ],
    { w: 17, h: 8 },
    { x: cx + 1, y: BENCH_Y + h + 0.13, z: cz + 8.2 },
    { fg: '#3a3d42', facing: 'up' },
  );
  if (label) g.add(label);
  g.add(pointer(cache, '28byj', { x: cx, y: BENCH_Y + h + 7.6, z: cz - 8 }, 14, 0xe04a2a));
  return g;
};

// ---------------------------------------------------------------------------
// NEMA 17 stepper
// ---------------------------------------------------------------------------

const nema17Builder: Builder = (cache) => {
  const g = new Group();
  const cx = 1.5 * P;
  const cz = BENCH_Z + 14;
  // NEMA 17 drawing: a 42.3 mm square with 4 mm corner chamfers, 40 long,
  // M3 holes 31 mm apart, a 22 mm pilot 2 high and a 5 mm D-shaft 24 out.
  const h = 40;
  const w = 42.3;
  // A+ black, A− green, B+ red, B− blue, to the 6-way 2 mm socket on the back cap.
  plugAndWires(g, cache, 'nema17', [0x1b1b1d, 0x2e8b3e, 0xc62828, 0x2a62c9], {
    x: cx,
    y: BENCH_Y + 3.8,
    z: cz - w / 2 - 6,
  });
  const block = new Kit();
  const cap = moulded(0x1d1e20, 0.4);
  const steel = brushed(0xc4c8cc, 0.38);
  // The two die-cast end caps and the laminated stator stack between them,
  // its plates showing as fine grooves.
  block.add(cap, squareBlock(w, 8.5, 4, 0.5), { x: cx, y: BENCH_Y, z: cz });
  block.add(cap, squareBlock(w, 8.5, 4, 0.5), { x: cx, y: BENCH_Y + h - 8.5, z: cz });
  const stack = h - 17;
  const plates = 8;
  for (let i = 0; i < plates; i++) {
    const t = stack / plates;
    block.add(steel, squareBlock(w - 0.1, t - 0.25, 4, 0.08), {
      x: cx,
      y: BENCH_Y + 8.5 + i * t + 0.125,
      z: cz,
    });
  }
  block.add(moulded(0x2a2b2d, 0.6), squareBlock(w - 0.6, stack, 3.9, 0), {
    x: cx,
    y: BENCH_Y + 8.5,
    z: cz,
  });
  // The four long screws: their heads in the back cap's corners, tapped holes in the front.
  for (const [dx, dz] of [
    [-15.5, -15.5],
    [15.5, -15.5],
    [-15.5, 15.5],
    [15.5, 15.5],
  ] as const) {
    block.add(cavity(), cylinderY(1.5, 0.05, 24), {
      x: cx + dx,
      y: BENCH_Y + h + 0.01,
      z: cz + dz,
    });
    block.add(nickel(), cylinderY(2.7, 1.6, 24), { x: cx + dx, y: BENCH_Y - 1.5, z: cz + dz });
  }
  // The pilot boss and the front bearing in it.
  block.add(
    cap,
    lathe(
      [
        [0, 0],
        [11, 0],
        [11, 1.8],
        [10.8, 2],
        [0, 2],
      ],
      72,
    ),
    { x: cx, y: BENCH_Y + h, z: cz },
  );
  block.add(nickel(), cylinderY(4.2, 0.05, 40), { x: cx, y: BENCH_Y + h + 2, z: cz });
  // The wires' 6-way 2 mm socket on the back cap's side, the plug in it.
  block.add(moulded(0xf2f0e8, 0.5), roundedBox(14.5, 5.8, 5, 0.4, 0.2), {
    x: cx,
    y: BENCH_Y + 1.4,
    z: cz - w / 2 - 2.2,
  });
  block.add(moulded(0xe8e4d8, 0.5), roundedBox(13, 4.4, 3, 0.3, 0.2), {
    x: cx,
    y: BENCH_Y + 2.1,
    z: cz - w / 2 - 5.4,
  });
  // A 5 mm D-shaft.
  const d = new Shape();
  d.absarc(0, 0, 2.5, -1.1, Math.PI + 1.1, false);
  d.closePath();
  const rod = new ExtrudeGeometry(d, { depth: 22, bevelEnabled: false, curveSegments: 24 });
  rod.rotateX(-Math.PI / 2);
  block.add(brushed(0xd5d8dc, 0.25), rod, { x: cx, y: BENCH_Y + h + 2, z: cz });
  block.into(g, cache, 'nema17:body', 'body');
  const code = lotCode('nema17-stepper');
  const label = sticker(
    'nema17',
    [
      ['17HS4401', 2.6, 800],
      ['1.8°/STEP  1.7A', 1.8, 600],
      [`${code.date} ${code.lot}`, 1.4, 600],
    ],
    { w: 26, h: 10 },
    { x: cx, y: BENCH_Y + 8.5 + stack / 2, z: cz + w / 2 + 0.03 },
    { bg: '#e9e9e4', fg: '#1a1a1c', radius: 0.6 },
  );
  if (label) g.add(label);
  g.add(pointer(cache, 'nema17', { x: cx, y: BENCH_Y + h + 18, z: cz }, 20, 0xe04a2a, 3));
  return g;
};

// ---------------------------------------------------------------------------
// X27 gauge stepper
// ---------------------------------------------------------------------------

const x27GaugeBuilder: Builder = (cache) => {
  const g = new Group();
  const cx = 1.5 * P;
  // The pins come out of the case's front edge; the case and dial stand behind them.
  const cz = -10.6;
  // The X27.168 case: two moulded halves clipped together, a seam round the
  // middle, the shaft's boss, two locating pegs and stand-offs under the pins.
  const case_ = new Kit();
  const dark = moulded(0x2b2c30, 0.5);
  case_.add(dark, roundedBox(31, 4.1, 21, 3, 0.4), { x: cx, y: 1, z: cz });
  case_.add(dark, roundedBox(31, 4.1, 21, 3, 0.4), { x: cx, y: 5.1, z: cz });
  case_.add(moulded(0x101012, 0.8), roundedBox(30.7, 0.2, 20.7, 2.85, 0), { x: cx, y: 5, z: cz });
  // The clips holding the halves, at the ends.
  for (const side of [-1, 1])
    case_.add(dark, roundedBox(1, 4.6, 6, 0.3, 0.2), { x: cx + side * 15.6, y: 2.8, z: cz });
  // Moulded lettering panel recess and ejector marks on the lid.
  case_.add(moulded(0x232428, 0.6), roundedBox(10, 0.05, 6, 1, 0), {
    x: cx - 8,
    y: 9.2,
    z: cz + 4,
  });
  for (const [dx, dz] of [
    [-11, -6.5],
    [11, 6.5],
  ] as const)
    case_.add(moulded(0x232428, 0.6), cylinderY(0.9, 0.03, 20), { x: cx + dx, y: 9.2, z: cz + dz });
  // Two locating pegs under the case and a stand-off under each pin.
  for (const side of [-1, 1])
    case_.add(dark, cylinderY(0.9, 1, 20), { x: cx + side * 11, y: 0, z: cz - 3 });
  for (let i = 0; i < 4; i++)
    case_.add(dark, roundedBox(1.6, 0.6, 1.6, 0.3, 0.2), { x: i * P, y: 0.4, z: 0 });
  case_.add(dark, roundedBox(4 * P, 1, 3, 0.6, 0.3), { x: cx, y: 1, z: -0.4 });
  case_.into(g, cache, 'x27:case', 'body');
  // A white dial: ticks every 45° over the 315° sweep, drawn round the shaft.
  const shaftX = cx + 5;
  const shaftZ = cz - 1;
  const dial = new Kit();
  dial.add(plastic(0xf3f3ef, 0.6), cylinderY(10, 0.6, 96), { x: shaftX, y: 12, z: shaftZ });
  for (let i = 0; i <= 7; i++) {
    // 0° along +x, turning anticlockwise seen from above, as the pointer does (rotation about +y).
    const a = (i * 45 * Math.PI) / 180;
    const tick = box(2.4, 0.05, 0.5);
    tick.translate(8.2, 12.6, 0);
    tick.rotateY(a);
    tick.translate(shaftX, 0, shaftZ);
    dial.add(plastic(0x1d1e22, 0.5), tick);
  }
  dial.into(g, cache, 'x27:dial', 'dial');
  // The shaft's boss on the lid, the 1 mm shaft and the dial's stand-off tube.
  const post = new Kit();
  post.add(dark, cylinderY(2.6, 0.8, 40), { x: shaftX, y: 9.2, z: shaftZ });
  post.add(moulded(0x18181a, 0.5), cylinderY(1.5, 2, 32), { x: shaftX, y: 10, z: shaftZ });
  post.add(brushed(0xd5d8dc, 0.25), cylinderY(0.5, 3.4, 16), { x: shaftX, y: 9.6, z: shaftZ });
  post.into(g, cache, 'x27:stem', 'stem');
  g.add(pointer(cache, 'x27', { x: shaftX, y: 12.7, z: shaftZ }, 8.5, 0xe2341d, 1.2));
  for (const leg of legs(
    cache,
    'x27',
    { pins: [0, 1, 2, 3].map((x) => ({ offset: { x, z: 0 } })) } as unknown as ComponentDefinition,
    1.2,
  ))
    g.add(leg);
  return g;
};

// ---------------------------------------------------------------------------
// ULN2003 driver board
// ---------------------------------------------------------------------------

const uln2003BoardBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const columns = 13;
  const cx = ((columns - 1) * P) / 2;
  const size = { w: 35, d: 32 };
  const cz = 1.3 - size.d / 2;
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 1, colour: 0x2f7d3a }, { x: cx, y: HEADER, z: cz });
  for (const [x, z] of spots(def)) solderJoint(board, x, z, TOP, 0.9);
  for (const [x, z] of [
    [cx - 14.5, cz - 13],
    [cx + 14.5, cz - 13],
  ] as const)
    mountingHole(board, x, z, TOP, 1.5);
  board.into(g, cache, 'uln:board', 'body');
  const header = new Kit();
  headerSpacers(header, spots(def), HEADER);
  header.into(g, cache, 'uln:header', 'header');
  const parts = new Kit();
  dip(parts, { pins: 16, h: 3.3 }, { x: cx - 4, y: TOP, z: cz - 2, turn: Math.PI / 2 });
  // The white five-way motor socket at the back.
  const socket = roundedBox(12.5, 6, 6, 0.4, 0.2);
  socket.translate(cx + 7, TOP, cz - 11);
  parts.add(plastic(0xf2f0e8, 0.5), socket);
  for (let i = 0; i < 5; i++) {
    const mouth = box(1.2, 0.05, 1.6);
    mouth.translate(cx + 7 + (i - 2) * 2.5, TOP + 6, cz - 11);
    parts.add(cavity(), mouth);
  }
  chips(
    parts,
    [
      [cx + 9, cz + 3, '0805', 'r', true],
      [cx + 11, cz + 3, '0805', 'r', true],
      [cx + 13, cz + 3, '0805', 'r', true],
      [cx + 15, cz + 3, '0805', 'r', true],
      [cx + 12, cz - 3, '1206', 'c'],
    ],
    TOP,
  );
  parts.into(g, cache, 'uln:parts', 'chip');
  // The four channel LEDs, lit by each channel's current.
  for (let i = 0; i < 4; i++) {
    g.add(
      mesh(
        cache.part(`uln:led:${i}`, () => {
          const geo = roundedBox(1.8, 1.2, 1.2, 0.3, 0.2);
          geo.translate(cx + 9 + i * 2, TOP, cz + 7);
          return geo;
        }),
        lightMaterial(0x6a2020, 0xff2a2a),
        `light:led${i + 1}`,
      ),
    );
  }
  // The DIP-16 lies along z: its inputs on the −x row, its outputs on the +x row.
  const dipPin = (side: number, i: number) =>
    [cx - 4 + side * 3.81, cz - 2 + (i - 3.5) * P] as const;
  const print = boardArt(
    {
      key: 'uln',
      ...size,
      cx,
      cz,
      y: TOP,
      mask: 0x2f7d3a,
      nets: [
        ...def.pins.map((pin, i): Net => [
          [pin.offset.x * P, 0],
          [pin.offset.x * P, -2.6],
          dipPin(i < 4 ? -1 : 1, i < 4 ? 7 - i : 7),
        ]),
        ...[0, 1, 2, 3].map((i): Net => [
          dipPin(1, 7 - i),
          [cx + 9 + i * 2, cz + 5],
          [cx + 9 + i * 2, cz + 7],
        ]),
        ...[0, 1, 2, 3, 4].map((i): Net => [dipPin(1, 2 + i), [cx + 7 + (i - 2) * 2.5, cz - 8]]),
      ],
      parts: [
        [cx - 4, cz - 2, 8, 20],
        [cx + 7, cz - 11, 12.5, 6],
        [cx + 12, cz + 3, 9, 4],
      ],
      vias: 12,
    },
    (pen) => {
      def.pins.forEach((pin) => pen.text(pin.name, pin.offset.x * P, -2, 0.75));
      ['A', 'B', 'C', 'D'].forEach((text, i) => pen.text(text, cx + 9 + i * 2, cz + 9, 0.8));
      pen.text('5-12V', cx + 7, cz - 6.5, 0.9);
      pen.outline(cx - 4, cz - 2, 8.6, 21);
      pen.text('ULN2003', cx - 4, cz + 10.4, 1);
    },
  );
  const ulnMark = packageMarking(
    'uln:chip',
    ['ULN2003APG', `${lotCode('ULN2003').date} ${lotCode('ULN2003').lot}`],
    { w: 16, d: 4.2 },
    { x: cx - 4, y: TOP + 0.6 + 3.3 + 0.01, z: cz - 2 },
    { turn: Math.PI / 2 },
  );
  if (ulnMark) g.add(ulnMark);
  if (print) g.add(print);
  for (const leg of legs(cache, 'uln', def)) g.add(leg);
  return g;
};

// ---------------------------------------------------------------------------
// A4988 / DRV8825 carrier
// ---------------------------------------------------------------------------

const stepStickBuilder: Builder = (cache, settings, def) => {
  // The TMC2208's SilentStepStick-style carrier is its own model (drivers.ts).
  if (def.geometry.params?.style === 'tmc') return tmcStepStickBuilder(cache, settings, def);
  const chipName = String(def.geometry.params?.chip ?? 'A4988');
  const drv = chipName === 'DRV8825';
  const g = new Group();
  const cx = 3.5 * P;
  const cz = -2.5 * P;
  // The StepStick carrier: 0.6 × 0.8 in (15.24 × 20.32 mm).
  const size = { w: 15.24, d: 20.32 };
  const board = new Kit();
  // Real carriers come in many colours: green for one, purple for the other here.
  modulePcb(
    board,
    { w: size.d, d: size.w, h: PCB, r: 0.6, colour: drv ? 0x5a2d82 : 0x1f6b3a },
    { x: cx, y: HEADER, z: cz },
  );
  for (const [x, z] of spots(def)) solderJoint(board, x, z, TOP, 0.8);
  board.into(g, cache, `stepstick:${chipName}:board`, 'body');
  const header = new Kit();
  headerSpacers(header, spots(def), HEADER);
  header.into(g, cache, 'stepstick:header', 'header');
  const parts = new Kit();
  if (drv)
    gullPackage(
      parts,
      { w: 6.5, d: 4.4, h: 1.1, alongX: 14, pitch: 0.65 },
      { x: cx, y: TOP, z: cz + 1 },
    );
  else qfn(parts, { w: 5, d: 5, h: 0.9, perSide: 7, pitch: 0.65 }, { x: cx, y: TOP, z: cz + 1 });
  chips(
    parts,
    [
      [cx - 6, cz - 4.5, '1206', 'r'],
      [cx + 6, cz - 4.5, '1206', 'r'],
      [cx - 7, cz + 4, '0805', 'c', true],
      [cx + 7, cz + 4, '0805', 'c', true],
      [cx - 4, cz - 5.5, '0603', 'r'],
    ],
    TOP,
  );
  // The current-limit pot: a small square trimmer with a cross slot.
  const pot = roundedBox(3.6, 1.2, 3.6, 0.3, 0.15);
  pot.translate(cx + 2.5, TOP, cz - 4.5);
  const knob = cylinderY(1.3, 0.5, 24);
  knob.translate(cx + 2.5, TOP + 1.2, cz - 4.5);
  parts.add(plastic(0xf1f0ea, 0.5), pot).add(metal(0xc0a46a, 0.3), knob);
  for (const turn of [0, Math.PI / 2]) {
    const slot = box(1.8, 0.05, 0.3);
    slot.rotateY(turn);
    slot.translate(cx + 2.5, TOP + 1.7, cz - 4.5);
    parts.add(cavity(), slot);
  }
  // The stick-on heatsink over the chip, with its fins.
  const sink = roundedBox(9, 2, 9, 0.4, 0.2);
  sink.translate(cx, TOP + 1.2, cz + 1);
  parts.add(brushed(0xb8bcc2, 0.35), sink);
  for (let i = 0; i < 5; i++) {
    const fin = box(9, 4, 0.8);
    fin.translate(cx, TOP + 3.2, cz + 1 - 3.6 + i * 1.8);
    parts.add(brushed(0xb8bcc2, 0.35), fin);
  }
  parts.into(g, cache, `stepstick:${chipName}:parts`, 'chip');
  const print = boardArt(
    {
      key: `stepstick:${chipName}`,
      w: size.d,
      d: size.w,
      cx,
      cz,
      y: TOP,
      mask: drv ? 0x5a2d82 : 0x1f6b3a,
      nets: def.pins.map((pin, i): Net => {
        const x = pin.offset.x * P;
        const z = pin.offset.z * P;
        const toward = z < cz ? -1 : 1;
        return [
          [x, z],
          [x, z - toward * 2.4],
          [cx + ((i % 8) - 3.5) * 0.65, cz + 1 + toward * 2.6],
        ];
      }),
      parts: [
        [cx, cz + 1, 9.4, 9.4],
        [cx + 2.5, cz - 4.5, 3.8, 3.8],
      ],
      vias: 10,
    },
    (pen) => {
      for (const pin of def.pins) {
        const x = pin.offset.x * P;
        const z = pin.offset.z * P;
        pen.text(pin.name, x, z + (z < cz ? 1.5 : -1.5), 0.6);
      }
    },
  );
  if (print) g.add(print);
  for (const leg of legs(cache, 'stepstick', def)) g.add(leg);
  return g;
};

// ---------------------------------------------------------------------------
// TB6612FNG breakout
// ---------------------------------------------------------------------------

const tb6612BoardBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = 3.5 * P;
  const cz = -3 * P;
  // The breakout: 0.8 in square (20.32 mm).
  const size = { w: 8 * P, d: 8 * P };
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 0.6, colour: 0xb8232b }, { x: cx, y: HEADER, z: cz });
  for (const [x, z] of spots(def)) solderJoint(board, x, z, TOP, 0.85);
  board.into(g, cache, 'tb6612:board', 'body');
  const header = new Kit();
  headerSpacers(header, spots(def), HEADER);
  header.into(g, cache, 'tb6612:header', 'header');
  const parts = new Kit();
  gullPackage(parts, { w: 7.8, d: 5.6, h: 1.3, alongX: 12, pitch: 0.65 }, { x: cx, y: TOP, z: cz });
  chips(
    parts,
    [
      [cx - 6.5, cz + 2.5, '1206', 'c', true],
      [cx + 6.5, cz + 2.5, '0805', 'c', true],
      [cx + 6.5, cz - 2.5, '0805', 'c', true],
    ],
    TOP,
  );
  parts.into(g, cache, 'tb6612:parts', 'chip');
  const print = boardArt(
    {
      key: 'tb6612',
      ...size,
      cx,
      cz,
      y: TOP,
      mask: 0xb8232b,
      nets: def.pins.map((pin, i): Net => {
        const x = pin.offset.x * P;
        const z = pin.offset.z * P;
        const toward = z < cz ? -1 : 1;
        return [
          [x, z],
          [x, z - toward * 2.2],
          [cx + ((i % 12) - 5.5) * 0.65, cz + toward * 3.4],
        ];
      }),
      parts: [[cx, cz, 9.8, 7.6]],
      vias: 10,
    },
    (pen) => {
      for (const pin of def.pins) {
        const x = pin.offset.x * P;
        const z = pin.offset.z * P;
        pen.text(pin.name, x, z + (z < cz ? 1.5 : -1.5), 0.65);
      }
    },
  );
  const tbLot = lotCode('TB6612FNG');
  const tbMark = packageMarking(
    'tb6612:chip',
    ['TB6612', `${tbLot.date} ${tbLot.lot}`],
    { w: 6.6, d: 4.4 },
    { x: cx, y: TOP + 0.1 + 1.3 + 0.01, z: cz },
  );
  if (tbMark) g.add(tbMark);
  if (print) g.add(print);
  for (const leg of legs(cache, 'tb6612', def)) g.add(leg);
  return g;
};

// ---------------------------------------------------------------------------
// PCA9685 servo driver board
// ---------------------------------------------------------------------------

const pca9685BoardBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const columns = 23;
  const cx = ((columns - 1) * P) / 2;
  // The 16-channel board: 62.5 × 25.4 mm, holes on 55.88 × 19.05 mm centres.
  const size = { w: 62.5, d: 25.4 };
  const cz = 1.3 - size.d / 2;
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 1.2, colour: 0x2253a6 }, { x: cx, y: HEADER, z: cz });
  for (const [x, z] of spots(def)) solderJoint(board, x, z, TOP, 0.85);
  for (const x of [cx - 27.94, cx + 27.94])
    for (const z of [cz - 9.525, cz + 9.525]) mountingHole(board, x, z, TOP, 1.25);
  board.into(g, cache, 'pca9685:board', 'body');
  const header = new Kit();
  headerSpacers(header, spots(def), HEADER);
  header.into(g, cache, 'pca9685:header', 'header');
  const parts = new Kit();
  gullPackage(
    parts,
    { w: 9.7, d: 4.4, h: 1.1, alongX: 14, pitch: 0.65 },
    { x: cx - 18, y: TOP, z: cz + 1 },
  );
  // Sixteen 3-pin servo headers (signal, V+, ground) in four groups of four.
  maleHeader(parts, { n: 16, rows: 3, above: 8.5 }, { x: cx + 7, y: TOP, z: cz - 6 });
  // The green V+ screw terminal.
  const terminal = roundedBox(7.6, 8, 7, 0.4, 0.3);
  terminal.translate(cx - 26, TOP, cz - 5);
  parts.add(plastic(0x2f8f4a, 0.45), terminal);
  for (const dx of [-1.9, 1.9]) {
    const screw = cylinderY(1.3, 0.3, 24);
    screw.translate(cx - 26 + dx, TOP + 8, cz - 5);
    parts.add(nickel(), screw);
  }
  chips(
    parts,
    [
      [cx - 18, cz + 6, '0603', 'r'],
      [cx - 15, cz + 6, '0603', 'r'],
      [cx - 12, cz + 6, '0603', 'c'],
      [cx - 9, cz - 1, '1206', 'c', true],
    ],
    TOP,
  );
  const elec = new CylinderGeometry(3, 3, 6, 32);
  elec.translate(cx - 18, TOP + 3, cz - 6);
  parts.add(plastic(0x1a2c6c, 0.35), elec);
  parts.into(g, cache, 'pca9685:parts', 'chip');
  const print = boardArt(
    {
      key: 'pca9685',
      ...size,
      cx,
      cz,
      y: TOP,
      mask: 0x2253a6,
      nets: [
        ...def.pins.map((pin, i): Net => [
          [pin.offset.x * P, 0],
          [pin.offset.x * P, -2.6],
          [cx - 18 + (Math.min(i, 13) - 6.5) * 0.65, cz + 3.4],
        ]),
        ...Array.from({ length: 16 }, (_, i): Net => [
          [cx - 18 + (i - 7.5) * 0.65, cz - 1.4],
          [cx + 7 + (i - 7.5) * P, cz - 3.2],
          [cx + 7 + (i - 7.5) * P, cz - 6 - P],
        ]),
      ],
      parts: [
        [cx - 18, cz + 1, 11, 7],
        [cx + 7, cz - 6, 41, 8],
        [cx - 26, cz - 5, 8, 7.5],
      ],
      vias: 16,
    },
    (pen) => {
      def.pins.forEach((pin, i) =>
        pen.text(i >= 6 ? `${i - 6}` : pin.name, pin.offset.x * P, -2, 0.7),
      );
      pen.text('V+', cx - 26, cz - 10, 1);
      pen.text('PWM V+ GND', cx + 7, cz - 10.6, 0.9);
      for (let q = 0; q < 4; q++)
        pen.text(`${q * 4}-${q * 4 + 3}`, cx + 7 + (q - 1.5) * 4 * P, cz - 1.6, 0.8);
    },
  );
  const pcaLot = lotCode('PCA9685PW');
  const pcaMark = packageMarking(
    'pca9685:chip',
    ['PCA9685PW', `${pcaLot.date} ${pcaLot.lot}`],
    { w: 8.6, d: 3.6 },
    { x: cx - 18, y: TOP + 0.1 + 1.1 + 0.01, z: cz + 1 },
  );
  if (pcaMark) g.add(pcaMark);
  if (print) g.add(print);
  for (const leg of legs(cache, 'pca9685', def)) g.add(leg);
  return g;
};

// ---------------------------------------------------------------------------
// N20 gear motor with Hall encoder
// ---------------------------------------------------------------------------

const n20MotorBuilder: Builder = (cache) => {
  const g = new Group();
  const cx = 2.5 * P;
  const cz = BENCH_Z + 4;
  // M1 red, GND black, C1 yellow, C2 green, VCC blue, M2 white: a six-way ribbon.
  plugAndWires(
    g,
    cache,
    'n20',
    [0xc62828, 0x1b1b1d, 0xf2cf2c, 0x2e8b3e, 0x2a62c9, 0xeeeeea],
    { x: cx, y: BENCH_Y + 2.6, z: cz - 8.4 },
    0xf2f0e8,
  );
  // Standing up (N20 drawing: a 12 × 10 can 15 long, a 9 mm gearbox, a 3 mm
  // D-shaft 10 out), the encoder board at the bottom.
  const body = new Kit();
  const y0 = BENCH_Y;
  // The encoder board: a round-ended green board, its 6-way 1 mm socket,
  // two Hall sensors either side of the magnet disc.
  const pcb = roundedBox(17, 1, 12, 5.9, 0.1);
  body.add(fibreglass(), pcb, { x: cx, y: y0 + 1.6, z: cz - 2.5 });
  body.add(solderMask(0x1f6b3a), roundedBox(17.04, 0.04, 12.04, 5.9, 0), {
    x: cx,
    y: y0 + 2.6,
    z: cz - 2.5,
  });
  body.add(moulded(0xf2f0e8, 0.5), roundedBox(8, 1.5, 3, 0.2, 0.1), {
    x: cx,
    y: y0 + 0.1,
    z: cz - 7,
  });
  for (const dx of [-4.2, 4.2]) {
    body.add(moulded(), roundedBox(1.6, 0.9, 2.9, 0.1, 0.05), { x: cx + dx, y: y0 + 2.64, z: cz });
    for (const side of [-1, 1])
      body.add(tin(), box(0.4, 0.3, 0.6), { x: cx + dx + side * 0.5, y: y0 + 2.64, z: cz + 1.6 });
  }
  body.add(moulded(0x2b2b2e, 0.5), cylinderY(3, 1.2, 40), { x: cx, y: y0 + 2.7, z: cz });
  body.add(nickel(), cylinderY(0.9, 1.4, 16), { x: cx, y: y0 + 2.6, z: cz });
  // The can, its end cap, crimp tabs and brush terminals soldered to the board.
  const canGeo = new ExtrudeGeometry(flats(6, 5), {
    depth: 15,
    bevelEnabled: true,
    bevelThickness: 0.35,
    bevelSize: 0.35,
    bevelSegments: 2,
    curveSegments: 48,
  });
  canGeo.rotateX(-Math.PI / 2);
  body.add(brushed(0xc4c8cd, 0.28), canGeo, { x: cx, y: y0 + 5.2, z: cz });
  const capGeo = new ExtrudeGeometry(flats(5.8, 4.8), {
    depth: 1.4,
    bevelEnabled: false,
    curveSegments: 48,
  });
  capGeo.rotateX(-Math.PI / 2);
  body.add(moulded(0x1a1a1c, 0.5), capGeo, { x: cx, y: y0 + 3.9, z: cz });
  for (const side of [-1, 1]) {
    body.add(brushed(0xc4c8cd, 0.28), box(0.3, 1.6, 2.2), {
      x: cx + side * 5.95,
      y: y0 + 4.2,
      z: cz,
    });
    body.add(metal(0xcfa75a, 0.3), box(1.4, 2, 0.3), {
      x: cx + side * 2.6,
      y: y0 + 2.4,
      z: cz + 3.4,
    });
    body.add(tin(), cylinderY(0.7, 0.5, 16), { x: cx + side * 2.6, y: y0 + 2.6, z: cz + 3.4 });
  }
  // The gearbox: two plates on four pillars with the gear train between them.
  const plateY = y0 + 20.9;
  for (const y of [plateY, plateY + 7.9]) {
    body.add(brushed(0xd0d3d7, 0.3), roundedBox(12, 1, 10, 0.6, 0.15), { x: cx, y, z: cz });
  }
  for (const [dx, dz] of [
    [-5, -4],
    [5, -4],
    [-5, 4],
    [5, 4],
  ] as const)
    body.add(nickel(), cylinderY(0.45, 7, 12), { x: cx + dx, y: plateY + 0.95, z: cz + dz });
  for (const [dx, dz, r, y, brass] of [
    [0, 0, 4.2, 1.4, true],
    [-1.8, 1.4, 2.9, 3.1, false],
    [1.6, -1.2, 3.6, 4.7, true],
    [0, 0, 4.1, 6.3, false],
  ] as const)
    body.add(brass ? metal(0xd2ac5c, 0.3) : nickel(), spurGear(r, Math.round(r * 5), 0.9), {
      x: cx + dx,
      y: plateY + y,
      z: cz + dz,
    });
  body.add(metal(0xb08a4a, 0.35), cylinderY(2, 0.8, 32), { x: cx + 2, y: plateY + 8.9, z: cz });
  // The 3 mm D-shaft.
  const d = new Shape();
  d.absarc(0, 0, 1.5, -1.1, Math.PI + 1.1, false);
  d.closePath();
  const shaft = new ExtrudeGeometry(d, { depth: 10, bevelEnabled: false, curveSegments: 24 });
  shaft.rotateX(-Math.PI / 2);
  body.add(brushed(0xd5d8dc, 0.25), shaft, { x: cx + 2, y: plateY + 8.9, z: cz });
  body.into(g, cache, 'n20:body', 'body');
  g.add(pointer(cache, 'n20', { x: cx + 2, y: plateY + 15.5, z: cz }, 10, 0xe04a2a, 1.6));
  return g;
};

// ---------------------------------------------------------------------------
// Continuous-rotation servo
// ---------------------------------------------------------------------------

const SERVO_Z = 38;
const SERVO_SHAFT_X = P + 6;

const continuousServoBuilder: Builder = (cache) => {
  const g = new Group();
  const bx = P + 3;
  // Brown, red and orange wires to a black three-pin plug, as on the angle servo.
  plugAndWires(
    g,
    cache,
    'servo360',
    [0x5d3a2a, 0xc62828, 0xef8a17],
    { x: P + 3 - 11.1 - 3.2, y: -3.6, z: SERVO_Z },
    0x18181a,
  );
  // An SG90-size case (22.2 × 11.8 × 22.7 to the top cover, tabs 32.2, holes
  // 27.5 apart, 4.8 mm 21-tooth spline: the FS90R-style drawing) in black.
  const c: ServoCase = {
    l: 22.2,
    w: 11.8,
    h: 22.7,
    bottom: 3.6,
    lid: 4.3,
    tabAt: 15.9,
    tab: 2.5,
    span: 32.2,
    holes: 27.5,
    shaft: SERVO_SHAFT_X - bx,
    tower: 5.9,
    towerH: 4.3,
    spline: 4.8,
    splineH: 2.2,
    colour: 0x1d1e21,
  };
  const y0 = -9;
  const body = new Kit();
  const top = servoCase(body, c, { x: bx, y: y0, z: SERVO_Z });
  // The ribbon's strain relief, and the trim pot's access hole in the bottom cover's side.
  const boot = roundedBox(3.2, 2.2, 5.3, 0.5, 0.3);
  boot.translate(bx - c.l / 2 - 1.2, y0 + c.bottom + 0.5, SERVO_Z);
  body.add(plastic(c.colour, 0.32), boot);
  const access = cylinderY(1.3, 0.05, 24);
  access.rotateX(Math.PI / 2);
  access.translate(bx - 6.5, y0 + 1.8, SERVO_Z + c.w / 2 + 0.01);
  body.add(cavity(), access);
  body.into(g, cache, 'servo360:body', 'body');
  const label = sticker(
    'servo360',
    [
      ['360° CONTINUOUS', 1.6, 800],
      ['4.8–6 V · 9 g', 1.2, 600],
    ],
    { w: 19, h: 8.5 },
    { x: bx, y: y0 + c.bottom + 0.6 + 4.25 + 0.6, z: SERVO_Z + c.w / 2 + 0.03 },
    { bg: '#e9e9e4', fg: '#141414' },
  );
  if (label) g.add(label);
  // A round horn, with a mark so its turning shows.
  const horn = new Group();
  horn.name = 'shaft';
  horn.position.set(SERVO_SHAFT_X, top - 1, SERVO_Z);
  const kit = new Kit();
  const disc = cylinderY(9, 1.6, 64);
  const hub = cylinderY(3, 2.6, 32);
  kit.add(plastic(0xf6f6f2, 0.42), disc).add(plastic(0xf6f6f2, 0.42), hub);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const hole = cylinderY(0.6, 0.04, 12);
    hole.translate(Math.cos(a) * 6.5, 1.6, Math.sin(a) * 6.5);
    kit.add(cavity(), hole);
  }
  const mark = box(6, 0.05, 1.2);
  mark.translate(5, 1.61, 0);
  kit.add(plastic(0xe04a2a, 0.4), mark);
  kit.into(horn, cache, 'servo360:horn', 'horn');
  g.add(horn);
  return g;
};

export const MOTOR_BUILDERS: Readonly<Record<string, Builder>> = {
  stepper28byj48: stepper28byj48Builder,
  uln2003Board: uln2003BoardBuilder,
  nema17: nema17Builder,
  x27Gauge: x27GaugeBuilder,
  stepStick: stepStickBuilder,
  tb6612Board: tb6612BoardBuilder,
  pca9685Board: pca9685BoardBuilder,
  n20Motor: n20MotorBuilder,
  continuousServo: continuousServoBuilder,
};
