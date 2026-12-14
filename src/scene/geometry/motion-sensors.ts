import { Group, type Object3D } from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import {
  brushed,
  cavity,
  goldPlate,
  lightMaterial,
  metal,
  moulded,
  plastic,
  tin,
  translucent,
} from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderY, mesh } from './helpers';
import {
  Kit,
  SILK,
  boardArt,
  chip,
  chipLed,
  gullPackage,
  headerSpacers,
  latheY,
  lotCode,
  modulePcb,
  mountingHole,
  packageMarking,
  pcbPrint,
  qfn,
  roundedBox,
  solderJoint,
  sot23,
  traceColour,
  type BoardPen,
  type ChipSize,
  type Net,
} from './parts';

/**
 * Procedural models for the motion and position sensors (#239), to the
 * ADR-0101 bar (#317): the GY-521 (MPU-6050), GY-291 (ADXL345) and GY-271
 * (QMC5883L) breakouts, the GY-530 time-of-flight board (VL53L0X), the
 * Sharp-style GP2Y0A21 IR distance sensor, the RCWL-0516 radar board and the
 * SW-420 vibration module. Each lies flat on a straight header along one edge,
 * at its real size, with the copper under its mask, vias, silkscreen and its
 * real parts carrying their markings and lot codes. Generic look-alikes: no
 * logos or makers' names (ADR-0065). The SW-420's DO light is its own mesh
 * (`light:ind`), lit by the scene.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;

/**
 * A board under construction, in millimetres from its centre: `dx` along the
 * header, `dz` away from it (the header row is at `dz = pinZ`).
 */
interface Board {
  readonly key: string;
  readonly kit: Kit;
  readonly cx: number;
  readonly cz: number;
  /** The header row's `dz`, and each Pin's `dx`. */
  readonly pinZ: number;
  pin(i: number): readonly [number, number];
  /** Markings and other meshes that are not merged into the kit. */
  readonly extras: Object3D[];
  /** Copper nets, in board coordinates. */
  readonly nets: Net[];
  /** Parts kept clear of scattered vias: centre and size, in board coordinates. */
  readonly parts: (readonly [number, number, number, number])[];
  /** Silkscreen drawn over the copper, in board coordinates. */
  readonly silk: ((pen: BoardPen, at: (dx: number, dz: number) => [number, number]) => void)[];
}

interface Style {
  /** Board size (mm): `w` along the header, `d` away from it. */
  readonly w: number;
  readonly d: number;
  /** How far the header row sits in from the board's edge. */
  readonly inset: number;
  readonly colour: number;
  /** Ø3 mounting holes (centre in board coordinates). */
  readonly holes: readonly (readonly [number, number])[];
  readonly build: (b: Board) => void;
}

// ---------------------------------------------------------------------------
// Placing parts on a board
// ---------------------------------------------------------------------------

const place = (b: Board, dx: number, dz: number, turn = 0, y = TOP) => ({
  x: b.cx + dx,
  y,
  z: b.cz + dz,
  turn,
});

/** Laser marking on a package's top face at board (dx, dz). */
function mark(
  b: Board,
  id: string,
  lines: readonly string[],
  size: readonly [number, number],
  dx: number,
  dz: number,
  top: number,
  turn = 0,
): void {
  const m = packageMarking(
    `motion:${b.key}:${id}`,
    lines,
    { w: size[0], d: size[1] },
    { x: b.cx + dx, y: TOP + top + 0.012, z: b.cz + dz },
    { turn },
  );
  if (m) b.extras.push(m);
}

/** A SOT-23 with its two- or four-character marking, its single leg toward +dz (turn 0). */
function sot(b: Board, id: string, code: string, dx: number, dz: number, turn = 0): void {
  sot23(b.kit, place(b, dx, dz, turn));
  mark(b, id, [code], [2.2, 0.9], dx, dz, 1.05, turn);
  b.parts.push([dx, dz, 3, 2.6]);
}

/** An SMD chip resistor or capacitor, `turned` to run along dz. */
function smd(b: Board, size: ChipSize, kind: 'r' | 'c', dx: number, dz: number, turned = false) {
  chip(b.kit, size, kind, place(b, dx, dz, turned ? Math.PI / 2 : 0));
  b.parts.push([dx, dz, turned ? 1 : 1.8, turned ? 1.8 : 1]);
}

/** Several chip parts: [dx, dz, size, kind, turned?]. */
function smds(
  b: Board,
  spots: readonly (readonly [number, number, ChipSize, 'r' | 'c', boolean?])[],
): void {
  for (const [dx, dz, size, kind, turned] of spots) smd(b, size, kind, dx, dz, turned);
}

/** The XC6206-style 3.3 V regulator every one of these breakouts carries ("662K"). */
function regulator(b: Board, dx: number, dz: number, turn = 0): void {
  sot(b, 'reg', '662K', dx, dz, turn);
}

/** A 0603 chip LED with its silkscreen name. */
function powerLed(b: Board, dx: number, dz: number, colour: number, name = 'PWR'): void {
  chipLed(b.kit, { colour }, place(b, dx, dz));
  b.parts.push([dx, dz, 2, 1.2]);
  b.silk.push((pen) => pen.text(name, dx, dz + 1.3, 0.6));
}

/** A silkscreen outline round a part, in board coordinates. */
function outline(b: Board, dx: number, dz: number, w: number, d: number): void {
  b.silk.push((pen) => pen.outline(dx, dz, w, d, 0.12));
}

/** The IMU axis arrows printed on the board: X toward the header, Y to the left. */
function axes(b: Board, dx: number, dz: number, len = 3): void {
  b.silk.push((pen) => {
    const head = (tip: readonly [number, number], dir: readonly [number, number]) => {
      const [ux, uz] = dir;
      pen.line(
        [
          [tip[0] - ux * 0.7 - uz * 0.45, tip[1] - uz * 0.7 + ux * 0.45],
          tip,
          [tip[0] - ux * 0.7 + uz * 0.45, tip[1] - uz * 0.7 - ux * 0.45],
        ],
        0.15,
      );
    };
    pen.line(
      [
        [dx, dz - len],
        [dx, dz],
        [dx - len, dz],
      ],
      0.15,
    );
    head([dx, dz - len], [0, -1]);
    head([dx - len, dz], [-1, 0]);
    pen.text('+X', dx + 1, dz - len + 0.4, 0.6);
    pen.text('+Y', dx - len + 0.4, dz + 0.9, 0.6);
    pen.ctx.strokeStyle = SILK;
    pen.ctx.lineWidth = pen.mm(0.12);
    pen.ctx.beginPath();
    pen.ctx.arc(...pen.at(b.cx + dx, b.cz + dz), pen.mm(0.55), 0, Math.PI * 2);
    pen.ctx.stroke();
  });
}

/** An LGA package (no leads showing): a moulded body on its pads, with a pin-1 dot. */
function lga(
  b: Board,
  p: { readonly w: number; readonly d: number; readonly h: number },
  dx: number,
  dz: number,
): void {
  for (const side of [-1, 1])
    b.kit.add(tin(), box(p.w * 0.8, 0.06, 0.35), place(b, dx, dz + side * (p.d / 2 - 0.15)));
  b.kit.add(
    moulded(0x18181b, 0.42),
    roundedBox(p.w, p.h, p.d, 0.12, 0.05),
    place(b, dx, dz, 0, TOP + 0.05),
  );
  const dot = cylinderY(0.22, 0.02, 20);
  dot.translate(b.cx + dx - p.w / 2 + 0.45, TOP + 0.05 + p.h, b.cz + dz - p.d / 2 + 0.45);
  b.kit.add(plastic(0x0b0b0c, 0.35), dot);
  b.parts.push([dx, dz, p.w + 0.6, p.d + 0.6]);
}

/** Two pull-ups and a decoupling cap by the header, on the I²C lines. */
function i2cParts(b: Board, dx: number, dz: number, label = true): void {
  smds(b, [
    [dx, dz, '0603', 'r'],
    [dx + 2.2, dz, '0603', 'r'],
  ]);
  if (label) b.silk.push((pen) => pen.text('4K7', dx + 1.1, dz + 1, 0.5));
}

// ---------------------------------------------------------------------------
// The seven boards
// ---------------------------------------------------------------------------

const STYLES: Readonly<Record<string, Style>> = {
  // GY-521: 21.2 × 16.4 mm, blue, two Ø3 holes at the far corners; the MPU-6050
  // (QFN-24, 4 × 4 × 0.9 mm) in the middle, its regulator and power LED beside.
  mpu6050: {
    w: 21.2,
    d: 16.4,
    inset: 1.6,
    colour: 0x163c93,
    holes: [
      [-8.1, 5.7],
      [8.1, 5.7],
    ],
    build(b) {
      qfn(b.kit, { w: 4, d: 4, h: 0.9, perSide: 6, pitch: 0.5 }, place(b, 0, 0.4));
      const lot = lotCode('mpu6050');
      mark(b, 'imu', ['MPU-6050', `${lot.lot}${lot.date}`, 'K'], [3.4, 2.8], 0, 0.4, 0.9);
      b.parts.push([0, 0.4, 5, 5]);
      outline(b, 0, 0.4, 5.4, 5.4);
      regulator(b, -6.6, -1.5);
      powerLed(b, 6.6, 1.5, 0xff4a3a);
      smds(b, [
        [-6.6, 1.5, '0805', 'c', true],
        [-4.4, 1.5, '0603', 'c', true],
        [-3.7, -2.2, '0603', 'c'],
        [-2.9, 0.6, '0603', 'c', true],
        [2.9, 0.6, '0603', 'c', true],
        [0, 3.6, '0603', 'c'],
        [6.6, -0.2, '0603', 'r'],
      ]);
      i2cParts(b, 3.5, -2.3);
      axes(b, 4.3, 6.7, 2.6);
      b.silk.push((pen) => pen.text('GY-521', -3.4, 5.8, 1));
      b.nets.push(
        [b.pin(0), [b.pin(0)[0], -3.6], [-8, -1.6]],
        [b.pin(1), [-6.35, -3.4], [-4.4, -2.2]],
        [b.pin(2), [-3.81, -4.8], [-1.6, -3.2], [-0.6, -1.6]],
        [b.pin(3), [-1.27, -4.4], [0.4, -1.6]],
        [b.pin(4), [1.27, -4.4], [2, -1.2]],
        [b.pin(5), [3.81, -4.8], [5.2, -3.4], [5.2, -1], [2, 0.2]],
        [b.pin(6), [6.35, -4.6], [8.2, -2.6], [8.2, 1.4], [4.6, 3.2], [0.8, 2.4]],
        [b.pin(7), [8.89, -4.8], [9.6, -3.8], [9.6, 2.6], [5.6, 3.6], [1.4, 3.6]],
        [
          [-5.2, -1.5],
          [-4.4, 0.6],
        ],
        [
          [-6.6, -0.3],
          [-6.6, 0.6],
        ],
        [
          [-2.9, -0.2],
          [-2, -0.6],
        ],
      );
    },
  },
  // GY-291: 20.3 × 15.2 mm, a dark purple board, two Ø3 holes; the ADXL345
  // (LGA-14, 3 × 5 × 1 mm) near its middle, a regulator and pull-ups.
  adxl345: {
    w: 20.3,
    d: 15.2,
    inset: 1.4,
    colour: 0x3b1f6e,
    holes: [
      [-7.7, 5.1],
      [7.7, 5.1],
    ],
    build(b) {
      lga(b, { w: 3, d: 5, h: 1 }, 0, 0);
      const lot = lotCode('adxl345');
      mark(b, 'accel', ['345B', `#${lot.date}`, lot.lot], [2.6, 3.6], 0, 0, 1.05, -Math.PI / 2);
      outline(b, 0, 0, 4, 6);
      regulator(b, -5.4, -1.3);
      powerLed(b, 4.2, 1.3, 0xff4a3a);
      smds(b, [
        [-5.4, 1.5, '0805', 'c', true],
        [-3.2, 1.5, '0603', 'c', true],
        [2.4, 1.6, '0603', 'c', true],
        [4.2, -0.4, '0603', 'r'],
        [-2.7, -2.2, '0603', 'r'],
      ]);
      i2cParts(b, 3, -2.2, false);
      axes(b, -0.8, 6.4, 2.2);
      b.silk.push((pen) => pen.text('GY-291', 2.8, 5.9, 0.95));
      b.nets.push(
        [b.pin(0), [b.pin(0)[0], -3.4], [-6.8, -1.3]],
        [b.pin(1), [-6.35, -3.6], [-4.4, -2.4], [-4.0, -1.3]],
        [b.pin(2), [-3.81, -4.4], [-2.7, -3]],
        [b.pin(3), [-1.27, -4], [-0.6, -2.8]],
        [b.pin(4), [1.27, -4], [0.6, -2.8]],
        [b.pin(5), [3.81, -4.6], [2.2, -3.2], [1.6, -1.6]],
        [b.pin(6), [6.35, -4.6], [6.6, -2.8], [6.6, -1.2], [1.6, 0]],
        [b.pin(7), [8.89, -4.6], [9, -2.6], [9, 2.4], [6.2, 2.6], [1.6, 1.6]],
        [
          [-4, -1.3],
          [-3.2, 0.6],
        ],
      );
    },
  },
  // GY-271: 14.4 × 13.2 mm, blue, two Ø3 holes; the QMC5883L (LGA-16, 3 × 3 ×
  // 0.9 mm) with its set/reset capacitor, a regulator and pull-ups.
  qmc5883l: {
    w: 14.4,
    d: 13.2,
    inset: 1.4,
    colour: 0x163c93,
    holes: [
      [-4.7, 4.1],
      [4.7, 4.1],
    ],
    build(b) {
      lga(b, { w: 3, d: 3, h: 0.9 }, -0.4, 0.2);
      const lot = lotCode('qmc5883l');
      mark(b, 'compass', ['5883', lot.lot], [2.6, 2.2], -0.4, 0.2, 0.95);
      outline(b, -0.4, 0.2, 3.9, 3.9);
      regulator(b, -4.6, -0.5);
      smds(b, [
        [-2.9, 1.5, '0402', 'c', true],
        [2.8, 0.9, '0603', 'c'],
        [5, 0.9, '0603', 'c'],
      ]);
      i2cParts(b, 2.8, -0.9, false);
      axes(b, 0.6, 4.4, 1.6);
      b.silk.push((pen) => pen.text('GY-271', 0, 6.05, 0.8));
      b.nets.push(
        [b.pin(0), [b.pin(0)[0], -2.4], [-6, -0.5]],
        [b.pin(1), [-2.54, -2.6], [-3.2, -1.2]],
        [b.pin(2), [0, -2.6], [-0.8, -1.4]],
        [b.pin(3), [2.54, -2.6], [0, -1.4]],
        [b.pin(4), [5.08, -2.4], [6.4, -1.4], [6.4, 0.2], [5.8, 0.9]],
        [
          [2, 0.9],
          [1.1, 0.6],
        ],
        [
          [-3.2, -0.5],
          [-2.9, 0.8],
        ],
      );
    },
  },
  // GY-530: 25 × 10.7 mm, purple, a Ø3 hole at each end; the VL53L0X (an
  // optical LGA, 4.4 × 2.4 × 1 mm) by the far edge, its emitter and receiver windows up.
  vl53l0x: {
    w: 25,
    d: 10.7,
    inset: 1.4,
    colour: 0x4a1f7a,
    holes: [
      [-9.8, 0.6],
      [9.8, 0.6],
    ],
    build(b) {
      const z = 2.9;
      for (const side of [-1, 1])
        b.kit.add(tin(), box(3.6, 0.06, 0.4), place(b, 0, z + side * 1.05));
      b.kit.add(moulded(0x0c0c0e, 0.3), roundedBox(4.4, 1, 2.4, 0.18, 0.08), {
        x: b.cx,
        y: TOP + 0.05,
        z: b.cz + z,
      });
      // The receiver's round window and the laser's square one, flush in the top.
      const rx = cylinderY(0.42, 0.04, 32);
      rx.translate(b.cx - 1.1, TOP + 1.04, b.cz + z);
      b.kit.add(translucent(0x8a6f9e, 0.65), rx);
      const ring = cylinderY(0.6, 0.03, 32);
      ring.translate(b.cx - 1.1, TOP + 1.035, b.cz + z);
      b.kit.add(metal(0x8c8f93, 0.35), ring);
      b.kit.add(translucent(0x6e5a80, 0.7), box(0.6, 0.04, 0.6), {
        x: b.cx + 0.9,
        y: TOP + 1.04,
        z: b.cz + z,
      });
      const lot = lotCode('vl53l0x');
      mark(b, 'tof', [lot.lot], [1.2, 0.6], 1.75, z - 0.6, 1.05);
      b.parts.push([0, z, 5, 3]);
      outline(b, 0, z, 5.2, 3.2);
      regulator(b, -4.8, 2.5, Math.PI / 2);
      sot(b, 'q1', 'K1N', 4.8, 2.5, Math.PI / 2);
      smds(b, [
        [-2.6, 0.3, '0603', 'c'],
        [-7, 3.8, '0603', 'c', true],
        [7, 3.8, '0603', 'r', true],
      ]);
      i2cParts(b, -0.2, 0.3, false);
      b.silk.push((pen) => {
        pen.text('GY-530', -9.8, 3.9, 0.75);
        pen.text('VL53L0X', 9.8, 3.9, 0.65);
      });
      b.nets.push(
        [b.pin(0), [b.pin(0)[0], -1.8], [-6.2, 2.5]],
        [b.pin(1), [-3.81, -1.6], [-2.6, -0.4]],
        [b.pin(2), [-1.27, -1.6], [-0.2, -0.4]],
        [b.pin(3), [1.27, -1.6], [2, -0.4]],
        [b.pin(4), [3.81, -1.4], [3.2, 0.6], [1.2, 1.6]],
        [b.pin(5), [6.35, -0.6], [7, 2.9]],
        [
          [-3.4, 2.5],
          [-2.2, 2.6],
        ],
        [
          [3.4, 2.5],
          [2.2, 3.2],
        ],
      );
    },
  },
  // The Sharp-style sensor (29.5 × 13 × 13.5 mm case, ears to Ø3.2 holes 37 mm
  // apart, lenses 20 mm apart) lying lens-up on a small dark adapter board that
  // carries its three-way JST PH socket and the header.
  gp2y0a21: {
    w: 14,
    d: 13,
    inset: 1.4,
    colour: 0x26282c,
    holes: [],
    build(b) {
      smds(b, [
        [-4.8, -1.4, '0805', 'c'],
        [4.8, -1.4, '0805', 'c'],
      ]);
      b.silk.push((pen) => {
        pen.text('C1', -4.8, -0.2, 0.55);
        pen.text('C2', 4.8, -0.2, 0.55);
      });
      for (const [i, x] of [-2, 0, 2].entries()) b.nets.push([b.pin(i), [x, -2.6], [x, 0.4]]);
    },
  },
  // RCWL-0516: 17.3 × 35.9 mm, blue, five pads along a short end (3V3 GND OUT
  // VIN CDS). The RCWL-9196 (SOP-16) by the pads, the regulator and passives,
  // then the RF end: the oscillator transistor in its printed inductor and
  // capacitor plate; the ring resonator and the three empty footprints underneath.
  rcwl0516: {
    w: 17.3,
    d: 35.9,
    inset: 1.6,
    colour: 0x1b4f9c,
    holes: [],
    build(b) {
      const icZ = -8.4;
      gullPackage(
        b.kit,
        { w: 9.9, d: 3.9, h: 1.5, alongX: 8, pitch: 1.27, lead: 1.05 },
        place(b, 0, icZ),
      );
      const lot = lotCode('rcwl0516');
      mark(b, 'ic', ['RCWL-9196', `${lot.date} ${lot.lot}`], [8.4, 2.7], 0, icZ, 1.6);
      b.parts.push([0, icZ, 11, 6.2]);
      outline(b, 0, icZ, 10.6, 6.6);
      regulator(b, 5.6, -2.4);
      smds(b, [
        [-6.2, -4, '0805', 'c', true],
        [-4.4, -4, '0603', 'r', true],
        [-2.6, -4, '0603', 'c', true],
        [-0.8, -4, '0603', 'r', true],
        [1, -4, '0603', 'c', true],
        [2.8, -4, '0603', 'r', true],
        [-6, -0.6, '0805', 'c'],
        [-3.2, -0.6, '0603', 'r'],
        [-0.6, -0.6, '0603', 'c'],
        [2, -0.6, '0603', 'r'],
        [5.6, 0.6, '0805', 'c'],
        [-3, 2.6, '0603', 'r', true],
        [3.6, 2.6, '0603', 'c', true],
        [0.4, 13.6, '0603', 'c'],
      ]);
      // The RF end: Q1 (MMBR941-type) in its S-curve inductor and the capacitor plate.
      sot(b, 'q1', 'R2', 0, 7.6);
      b.silk.push((pen, at) => {
        pen.text('Q1', 2.4, 7.6, 0.6);
        pen.text('RCWL-0516', 0, 16.6, 1.1);
        const { ctx, mm } = pen;
        // The RF copper under the mask: the S-curve inductor and the plate beside it.
        const copper = traceColour(0x1b4f9c, 0.42);
        ctx.strokeStyle = copper;
        ctx.lineWidth = mm(0.5);
        ctx.beginPath();
        ctx.moveTo(...at(0, 9));
        ctx.bezierCurveTo(...at(0, 11.5), ...at(4.6, 10.2), ...at(4.4, 12.4));
        ctx.bezierCurveTo(...at(4.2, 14.6), ...at(-1.6, 13.8), ...at(-1.8, 15.6));
        ctx.stroke();
        ctx.fillStyle = copper;
        ctx.fillRect(...at(-7, 9.6), mm(4.2), mm(5.4));
        ctx.lineWidth = mm(0.6);
        ctx.beginPath();
        ctx.moveTo(...at(-0.9, 6.3));
        ctx.lineTo(...at(-4.9, 6.3));
        ctx.lineTo(...at(-4.9, 9.6));
        ctx.stroke();
      });
      b.parts.push([0, 11.6, 14, 10]);
      b.nets.push(
        [b.pin(0), [b.pin(0)[0], -13.2], [-7.6, -11.6], [-7.6, -5.2], [-6.2, -4.9]],
        [b.pin(1), [-2.54, -13.2], [-1.9, -11.6]],
        [b.pin(2), [0, -13.2], [0.6, -11.6]],
        [b.pin(3), [2.54, -13.2], [7.6, -10], [7.6, -3.6], [6.9, -2.4]],
        [b.pin(4), [5.08, -13.2], [4.4, -11.6]],
        [
          [4.3, -2.4],
          [2, -1.4],
          [2, -0.6],
        ],
        [
          [-0.8, -4.9],
          [-0.6, -5.4],
        ],
        [
          [5.6, -1.2],
          [5.6, 0.6],
          [3.6, 1.6],
          [0.95, 6.3],
        ],
        [
          [-3, 3.6],
          [-0.95, 6.3],
        ],
        [
          [-0.6, 0.2],
          [-3, 1.6],
        ],
      );
    },
  },
  // SW-420 module: 14 × 32 mm, blue, one Ø3 hole at the far end; the spring
  // switch can across the far end, the LM393 (SOIC-8), the 3362-style
  // sensitivity trimmer, the power and DO lights.
  sw420: {
    w: 14,
    d: 32,
    inset: 1.6,
    colour: 0x1d55a8,
    holes: [[0, 13]],
    build(b) {
      // The SW-420: a nickel can on a green moulded end seal, its two leads down at the seal end.
      const canZ = 7.4;
      const can = latheY(
        [
          [0, 0],
          [2.05, 0],
          [2.3, 0.25],
          [2.3, 8.4],
          [2.15, 8.7],
          [1.3, 8.9],
          [0, 8.9],
        ],
        48,
      );
      can.rotateZ(Math.PI / 2);
      can.translate(b.cx + 3.4, TOP + 2.5, b.cz + canZ);
      b.kit.add(brushed(0xc9ccd0, 0.28), can);
      const seal = latheY(
        [
          [0, 0],
          [2.25, 0],
          [2.4, 0.2],
          [2.4, 2.4],
          [2.2, 2.6],
          [0, 2.6],
        ],
        48,
      );
      seal.rotateZ(-Math.PI / 2);
      seal.translate(b.cx + 3.4, TOP + 2.5, b.cz + canZ);
      b.kit.add(moulded(0x2b6e3a, 0.45), seal);
      for (const dz of [-1.27, 1.27])
        b.kit.add(
          tin(),
          bentLeg(
            [
              [b.cx + 4.8, TOP + 2.5, b.cz + canZ + dz * 0.6],
              [b.cx + 5.2, TOP + 1.4, b.cz + canZ + dz],
              [b.cx + 5.2, TOP - 1.7, b.cz + canZ + dz],
            ],
            0.25,
          ),
        );
      outline(b, -0.2, canZ, 12.4, 5.4);
      b.parts.push([-0.2, canZ, 12.4, 5.4]);
      // The LM393 comparator.
      const icZ = -6.6;
      gullPackage(
        b.kit,
        { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27, lead: 1.05 },
        place(b, -1.6, icZ, Math.PI / 2),
      );
      const lot = lotCode('sw420:lm393');
      mark(b, 'cmp', ['LM393', lot.date], [3.8, 2.4], -1.6, icZ, 1.6, Math.PI / 2);
      b.parts.push([-1.6, icZ, 6.2, 5.2]);
      outline(b, -1.6, icZ, 6.6, 5.6);
      // The 3362-style trimmer: a blue body, its cream rotor with a cross slot.
      const tz = 0.4;
      b.kit.add(plastic(0x2a5fcf, 0.42), roundedBox(6.6, 4.5, 7, 0.45, 0.25), place(b, -1.6, tz));
      const rotor = cylinderY(2.6, 0.7, 40);
      rotor.translate(b.cx - 1.6, TOP + 4.5, b.cz + tz);
      b.kit.add(plastic(0xefe6cf, 0.45), rotor);
      for (const turn of [0.5, 0.5 + Math.PI / 2]) {
        const slot = box(3.4, 0.08, 0.5);
        slot.rotateY(turn);
        slot.translate(b.cx - 1.6, TOP + 5.15, b.cz + tz);
        b.kit.add(cavity(), slot);
      }
      const potMark = packageMarking(
        'motion:sw420:pot',
        ['103'],
        { w: 2.6, d: 1.2 },
        { x: b.cx - 1.6, y: TOP + 2.6, z: b.cz + tz + 3.512 },
        { facing: 'front', colour: '#e8edf8' },
      );
      if (potMark) b.extras.push(potMark);
      b.parts.push([-1.6, tz, 7, 7.4]);
      powerLed(b, 4.6, -4, 0xff4a3a);
      smds(b, [
        [4.6, -1.6, '0603', 'r'],
        [4.6, 0.6, '0603', 'r'],
        [4.6, 2.8, '0603', 'c'],
        [-5.6, 1, '0603', 'r', true],
        [-5.6, -3.6, '0603', 'c', true],
        [1.8, -10.6, '0603', 'r'],
      ]);
      b.silk.push((pen) => {
        pen.text('DO', SW420_LIGHT.x, SW420_LIGHT.z + 1.3, 0.6);
        pen.text('SW-420', -4.2, 11.6, 0.9);
      });
      b.nets.push(
        [b.pin(0), [b.pin(0)[0], -10.4], [-5.6, -8.6], [-5.6, -4.6]],
        [b.pin(1), [0, -10.6], [0.8, -10.6]],
        [b.pin(2), [2.54, -11.6], [SW420_LIGHT.x, -11.6], [SW420_LIGHT.x, SW420_LIGHT.z]],
        [
          [-5.6, -2.6],
          [-5.6, 0],
        ],
        [
          [-5.6, 2],
          [-5.6, 6],
          [5.2, 6.1],
        ],
        [
          [0.3, -4.7],
          [4.6, -2.4],
        ],
        [
          [-1.6, -3.9],
          [-1.6, -3.1],
        ],
        [
          [4.6, -3.2],
          [4.6, -2.4],
        ],
        [
          [4.6, 1.4],
          [4.6, 2],
          [1.6, 0.4],
        ],
      );
    },
  },
};

/** Where the SW-420's DO light sits, in board coordinates. */
const SW420_LIGHT = { x: 4.6, z: -9.2 } as const;

// ---------------------------------------------------------------------------
// The GP2Y0A21's case
// ---------------------------------------------------------------------------

/** GP2Y0A21 outline (mm): case, ears, lens pods and lens centres. */
const GP2Y = {
  w: 29.5,
  d: 13,
  h: 13.5,
  base: 7.2,
  ear: 7.5,
  earT: 1.6,
  holePitch: 37,
  hole: 3.2,
  pod: [9.2, 8.4] as const,
  lensPitch: 20,
} as const;

/** The case lying lens-up on the adapter board, centred at (x, z) on height y. */
function gp2yCase(kit: Kit, extras: Object3D[], x: number, y: number, z: number): void {
  const body = moulded(0x1d1d20, 0.6);
  kit.add(body, roundedBox(GP2Y.w, GP2Y.base, GP2Y.d, 0.8, 0.3), { x, y, z });
  // The ears with their Ø3.2 holes: a stadium plate flush with the case's back.
  for (const side of [-1, 1]) {
    const ex = x + (side * GP2Y.holePitch) / 2;
    const len = GP2Y.holePitch / 2 - GP2Y.w / 2 + 1;
    const tab = roundedBox(len, GP2Y.earT, GP2Y.ear, 0.3, 0.2);
    tab.translate(x + side * (GP2Y.w / 2 - 1 + len / 2), y, z);
    kit.add(body, tab);
    const end = cylinderY(GP2Y.ear / 2, GP2Y.earT, 48);
    end.translate(ex, y, z);
    kit.add(body, end);
    const hole = cylinderY(GP2Y.hole / 2, GP2Y.earT + 0.02, 40);
    hole.translate(ex, y - 0.01, z);
    kit.add(cavity(), hole);
  }
  // The moulding seam round the case, where the cover meets the lens housing.
  const seam = box(GP2Y.w + 0.04, 0.12, GP2Y.d + 0.04);
  seam.translate(x, y + 2.6, z);
  kit.add(plastic(0x08080a, 0.7), seam);
  // The two lens pods: rounded towers with a domed window each (emitter at −x).
  for (const side of [-1, 1]) {
    const px = x + (side * GP2Y.lensPitch) / 2;
    kit.add(body, roundedBox(GP2Y.pod[0], GP2Y.h - GP2Y.base, GP2Y.pod[1], 1.6, 0.4), {
      x: px,
      y: y + GP2Y.base - 0.05,
      z,
    });
    const rim = latheY(
      [
        [3.3, 0],
        [3.3, 0.06],
        [2.9, 0.06],
        [2.9, -0.5],
      ],
      64,
    );
    rim.translate(px, y + GP2Y.h, z);
    kit.add(plastic(0x0a0a0b, 0.4), rim);
    const lens = latheY(
      [
        [0, -0.25],
        [2.9, -0.5],
        [2.9, -0.35],
        [2.4, -0.1],
        [1.4, 0.02],
        [0, 0.05],
      ],
      64,
    );
    lens.translate(px, y + GP2Y.h, z);
    kit.add(translucent(side < 0 ? 0x2e1b26 : 0x1a2230, 0.82), lens);
  }
  // The type and lot stamped on the case between the pods.
  const lot = lotCode('gp2y0a21');
  const m = packageMarking(
    'motion:gp2y0a21:case',
    ['GP2Y0A21', `${lot.date}${lot.lot}`],
    { w: 9, d: 3.2 },
    { x, y: y + GP2Y.base + 0.012, z: z + 2.6 },
  );
  if (m) extras.push(m);
}

// ---------------------------------------------------------------------------
// The builder
// ---------------------------------------------------------------------------

/** One of the seven modules, by `params.style`. */
export const motionSensorModuleBuilder: Builder = (cache, _settings, def) => {
  const key = String(def.geometry.params?.style ?? 'mpu6050');
  const style = STYLES[key] ?? STYLES.mpu6050!;
  const n = def.pins.length;
  const cx = ((n - 1) * P) / 2;
  const cz = style.d / 2 - style.inset;
  const g = new Group();

  // One straight gold pin per Pin, down into its Hole (a lead the Bench can move).
  for (let i = 0; i < n; i++)
    g.add(
      mesh(
        cache.part(`motion:pin:${i}`, () =>
          bentLeg(
            [
              [i * P, -LEAD_DEPTH, 0],
              [i * P, TOP + 0.9, 0],
            ],
            0.32,
          ),
        ),
        goldPlate(),
        'leg',
      ),
    );
  const header = new Kit();
  headerSpacers(
    header,
    Array.from({ length: n }, (_, i) => [i * P, 0] as const),
    HEADER,
  );
  header.into(g, cache, `motion:${key}:header`, 'header');

  const kit = new Kit();
  modulePcb(
    kit,
    { w: style.w, d: style.d, h: PCB, r: 0.6, colour: style.colour },
    { x: cx, y: HEADER, z: cz },
  );
  for (let i = 0; i < n; i++) solderJoint(kit, i * P, 0, TOP, 0.85);
  for (const [dx, dz] of style.holes) mountingHole(kit, cx + dx, cz + dz, TOP, 1.5);
  const b: Board = {
    key,
    kit,
    cx,
    cz,
    pinZ: -cz,
    pin: (i) => [i * P - cx, -cz] as const,
    extras: [],
    nets: [],
    parts: [],
    silk: [],
  };
  style.build(b);
  kit.into(g, cache, `motion:${key}:board`, 'pcb');
  for (const m of b.extras) g.add(m);

  if (key === 'gp2y0a21') {
    // The sensor's own case, lying lens-up across the far end of its adapter board.
    const body = new Kit();
    const extras: Object3D[] = [];
    gp2yCase(body, extras, cx, TOP, 11.85);
    body.into(g, cache, 'motion:gp2y0a21:case', 'body');
    for (const m of extras) g.add(m);
  }

  if (key === 'sw420') {
    // The DO light: its own mesh so the scene can light it.
    const x = cx + SW420_LIGHT.x;
    const z = cz + SW420_LIGHT.z;
    const body = new Kit();
    chipLed(body, { colour: 0x2aff4a }, { x, y: TOP, z });
    body.into(g, cache, 'motion:sw420:ind-body', 'pcb');
    g.add(
      mesh(
        cache.part('motion:sw420:ind', () => {
          const lens = roundedBox(0.8, 0.12, 0.56, 0.08, 0.04);
          lens.translate(x, TOP + 0.45, z);
          return lens;
        }),
        lightMaterial(0x0f3a14, 0x2aff4a, { translucent: true }),
        'light:ind',
      ),
    );
    b.parts.push([SW420_LIGHT.x, SW420_LIGHT.z, 2, 1.2]);
  }

  const names = def.pins.map((p) => p.name);
  const toModel = (net: Net): Net => net.map(([dx, dz]) => [cx + dx, cz + dz] as const);
  const print = boardArt(
    {
      key: `motion:${key}`,
      w: style.w,
      d: style.d,
      cx,
      cz,
      y: TOP,
      mask: style.colour,
      nets: b.nets.map(toModel),
      parts: [
        ...b.parts.map(([dx, dz, w, d]) => [cx + dx, cz + dz, w, d] as const),
        ...style.holes.map(([dx, dz]) => [cx + dx, cz + dz, 4.6, 4.6] as const),
        [cx, 2.2, n * P, 1.4] as const,
      ],
      vias: Math.round((style.w * style.d) / 30),
      width: 0.3,
    },
    (pen) => {
      const at = (dx: number, dz: number) => pen.at(cx + dx, cz + dz);
      names.forEach((name, i) =>
        pen.text(name, i * P, 2.1, name.length > 4 ? 0.62 : name.length > 3 ? 0.75 : 0.9),
      );
      pen.outline(((n - 1) * P) / 2, 0, n * P + 0.25, 2.8);
      // Pin 1's square pad mark.
      pen.outline(0, 0, 2, 2, 0.12);
      for (const draw of b.silk) draw(boardPen(pen, cx, cz), at);
    },
  );
  if (print) g.add(print);
  if (key === 'rcwl0516') {
    const back = rcwlBack(style, cx, cz, n);
    if (back) g.add(back);
  }
  return g;
};

/** A pen whose shapes take board coordinates (from the board's centre). */
function boardPen(pen: BoardPen, cx: number, cz: number): BoardPen {
  return {
    ctx: pen.ctx,
    mm: pen.mm,
    at: pen.at,
    text: (text, x, z, size, colour) => pen.text(text, cx + x, cz + z, size, colour),
    outline: (x, z, w, d, width) => pen.outline(cx + x, cz + z, w, d, width),
    line: (points, width) =>
      pen.line(
        points.map(([x, z]) => [cx + x, cz + z] as const),
        width,
      ),
  };
}

/**
 * The RCWL-0516's back, facing down: the printed ring resonator under the
 * mask, the module's name and pad names, and the empty C-TM, R-GN and R-CDS
 * footprints a user can fill.
 */
function rcwlBack(style: Style, cx: number, cz: number, n: number): Object3D | null {
  const { w, d, colour } = style;
  // Seen from below the board turns over about x: canvas (u, v) lands on model
  // (cx − w/2 + u, cz + d/2 − v).
  const u = (x: number) => x - (cx - w / 2);
  const v = (z: number) => cz + d / 2 - z;
  const plane = pcbPrint('motion:rcwl0516:back', { w, d }, { x: 0, y: 0, z: 0 }, (ctx, mm) => {
    ctx.strokeStyle = traceColour(colour, 0.32);
    ctx.lineWidth = mm(1.1);
    ctx.beginPath();
    ctx.arc(mm(u(cx)), mm(v(cz + 11.6)), mm(4.2), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = traceColour(colour, 0.2);
    ctx.fillRect(mm(1), mm(v(cz + 6)), mm(w - 2), mm(v(cz - 6) - v(cz + 6)));
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = 'rgba(214, 216, 220, 0.95)';
      ctx.beginPath();
      ctx.arc(mm(u(i * P)), mm(v(0)), mm(0.85), 0, Math.PI * 2);
      ctx.fill();
    }
    for (const [x, z, name] of [
      [-5, -4, 'C-TM'],
      [0, -4, 'R-GN'],
      [5, -4, 'R-CDS'],
    ] as const) {
      silkTextAt(ctx, mm, name, u(cx + x), v(cz + z) - 1.6, 0.75);
      ctx.fillStyle = 'rgba(214, 216, 220, 0.95)';
      for (const dx of [-1, 1])
        ctx.fillRect(mm(u(cx + x + dx) - 0.45), mm(v(cz + z) - 0.65), mm(0.9), mm(1.3));
    }
    silkTextAt(ctx, mm, 'RCWL-0516', u(cx), v(cz - 9), 1.6);
  });
  if (!plane) return null;
  plane.rotation.x = Math.PI;
  plane.position.set(cx, HEADER - 0.012, cz);
  return plane;
}

function silkTextAt(
  ctx: CanvasRenderingContext2D,
  mm: (v: number) => number,
  text: string,
  x: number,
  y: number,
  size: number,
): void {
  ctx.fillStyle = SILK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(mm(size))}px "Inter", system-ui, sans-serif`;
  ctx.fillText(text, mm(x), mm(y));
}

export const MOTION_SENSOR_BUILDERS: Readonly<Record<string, Builder>> = {
  motionSensorModule: motionSensorModuleBuilder,
};
