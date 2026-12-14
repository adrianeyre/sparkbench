import {
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Matrix4,
  MeshPhysicalNodeMaterial,
  Path,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
import { color } from 'three/tsl';
import {
  PITCH_MM as P,
  ROBOT_CHASSIS as R,
  ROBOT_SIDES,
  robotMotorKind,
  type ComponentDefinition,
  type RobotSide,
  type Settings,
} from '../../model';
import {
  brushed,
  cavity,
  fibreglass,
  goldPlate,
  metal,
  moulded,
  nickel,
  plastic,
  printed,
  solderMask,
  tin,
} from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, canvasTexture, cylinderX, cylinderY, mesh } from './helpers';
import { Kit, chip, gullPackage, roundedBar, roundedBox, type Place } from './parts';

/**
 * The Robot chassis (#206): a two-wheeled robot base standing on the Bench
 * beside the breadboard, modelled on the hobby kits it stands for: a
 * laser-cut acrylic plate, two yellow TT gearmotors with rubber tyres, a
 * ball castor, a 4 × AA battery holder, an SG90-size servo turning an
 * HC-SR04-style ultrasonic sensor, two lever microswitches as bumpers and a
 * header strip of terminals. With the `motors` Setting at N20, small metal
 * N20 gear motors with green encoder boards stand in for the TT motors
 * (ADR-0095 amendment). The model is drawn in the Component's own frame,
 * with its origin on the floor under the first terminal, as every Component
 * on the Bench is placed (the terminals' tops are `pinHeight` up, where a
 * Wire clips on), so the chassis frame (origin on the floor under the
 * plate's middle, ADR-0072) is shifted by the first terminal's position.
 *
 * Named children the scene controller moves during a Run:
 * `robot-wheel-left` and `robot-wheel-right` (turn about x; negative rolls the
 * robot forward) and `robot-head` (turns about y with the servo; 0 looks ahead).
 * Static pieces are merged per material (`Kit`), so the robot stays a few
 * dozen draw calls in the Arena.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

/** From the chassis frame to the model's own (mm). */
const X0 = -R.firstPin.x;
const Y0 = -R.pinHeight;
const Z0 = -R.firstPin.z;
const at = (x: number, y: number, z: number) => [x + X0, y + Y0, z + Z0] as const;
/** A `Place` in the model's frame from chassis coordinates. */
const spot = (x: number, y: number, z: number, turn = 0): Place => {
  const [mx, my, mz] = at(x, y, z);
  return { x: mx, y: my, z: mz, turn };
};

/** Terminal x positions (pitches from the first one), as in the definition. */
const TERMINAL_COUNT = 27;
/** The terminal block's top, just under the terminals' tips at y = 0. */
const BLOCK_TOP = -1.2;
const PLATE_TOP = R.plate.underside + R.plate.thickness;
/** The battery holder's middle (chassis z), behind the gearboxes. */
const HOLDER_Z = 36;

/** Glossy laser-cut acrylic. */
let acrylicMaterial: MeshPhysicalNodeMaterial | null = null;
function acrylic(): Material {
  if (!acrylicMaterial) {
    acrylicMaterial = new MeshPhysicalNodeMaterial();
    acrylicMaterial.name = 'robot:acrylic';
    acrylicMaterial.colorNode = color(0xd23a26);
    acrylicMaterial.roughness = 0.14;
    acrylicMaterial.clearcoat = 1;
    acrylicMaterial.clearcoatRoughness = 0.08;
  }
  return acrylicMaterial;
}

const rubber = () => plastic(0x1b1b1c, 0.88);
const yellow = () => plastic(0xf2c218, 0.42);

/** A solid of revolution about y from [radius, height] points. */
function lathe(points: readonly (readonly [number, number])[], segments = 48): BufferGeometry {
  return new LatheGeometry(
    points.map(([r, y]) => new Vector2(Math.max(0, r), y)),
    segments,
  );
}

/** A cylinder along z, centred on the origin. */
function cylinderZ(radius: number, length: number, segments = 24) {
  const g = new CylinderGeometry(radius, radius, length, segments);
  g.rotateX(Math.PI / 2);
  return g;
}

/** A pan-head screw seen from above: a nickel dome with a cross recess. */
function screw(kit: Kit, at: Place, r = 2.6): void {
  kit.add(
    nickel(),
    lathe(
      [
        [0, 0],
        [r, 0],
        [r * 0.95, 0.75],
        [r * 0.6, 1.15],
        [0, 1.2],
      ],
      24,
    ),
    at,
  );
  for (const turn of [0, Math.PI / 2]) {
    const slot = box(r * 1.1, 0.1, 0.45);
    slot.translate(0, 1.13, 0);
    kit.add(cavity(), slot, { ...at, turn: (at.turn ?? 0) + turn });
  }
}

/**
 * A kit that lays its pieces into another through a transform: parts-kit
 * packages modelled face up, placed on a face that isn't.
 */
class TurnedKit extends Kit {
  readonly #into: Kit;
  readonly #matrix: Matrix4;
  constructor(into: Kit, matrix: Matrix4) {
    super();
    this.#into = into;
    this.#matrix = matrix;
  }

  override add(material: Material, geometry: BufferGeometry, at: Place = {}): this {
    if (at.turn) geometry.rotateY(at.turn);
    geometry.translate(at.x ?? 0, at.y ?? 0, at.z ?? 0);
    geometry.applyMatrix4(this.#matrix);
    this.#into.add(material, geometry);
    return this;
  }
}

/** Text drawn on a canvas, on a plane facing up; null without a DOM. */
function print(
  key: string,
  size: { readonly w: number; readonly h: number },
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
): Object3D | null {
  const s = Math.min(32, 2048 / Math.max(size.w, size.h));
  const tex = canvasTexture(Math.round(size.w * s), Math.round(size.h * s), (ctx) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    draw(ctx, s);
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(size.w, size.h);
  geo.rotateX(-Math.PI / 2);
  const m = mesh(geo, printed(tex, `robot:${key}`), 'marking');
  m.castShadow = false;
  m.renderOrder = 1;
  return m;
}

// ---------------------------------------------------------------------------
// The plate
// ---------------------------------------------------------------------------

/** The acrylic plate: chamfered corners, mounting holes and wire slots, cut through. */
function plateGeometry(): BufferGeometry {
  const w = R.plate.width / 2;
  const l = R.plate.length / 2;
  const c = 12;
  const shape = new Shape();
  shape.moveTo(-w + c, -l);
  shape.lineTo(w - c, -l);
  shape.lineTo(w, -l + c);
  shape.lineTo(w, l - c);
  shape.lineTo(w - c, l);
  shape.lineTo(-w + c, l);
  shape.lineTo(-w, l - c);
  shape.lineTo(-w, -l + c);
  shape.closePath();
  const hole = (x: number, y: number, r: number) => {
    const p = new Path();
    p.absarc(x, y, r, 0, Math.PI * 2, true);
    shape.holes.push(p);
  };
  const slot = (x: number, y: number, len: number, r: number) => {
    const p = new Path();
    p.moveTo(x - r, y - len / 2);
    p.absarc(x, y - len / 2, r, Math.PI, 0, false);
    p.lineTo(x + r, y + len / 2);
    p.absarc(x, y + len / 2, r, 0, Math.PI, false);
    p.closePath();
    shape.holes.push(p);
  };
  // Shape y is -z: the front of the plate (z < 0) is at +y.
  for (const sx of [-1, 1]) {
    for (const y of [-55, -35, 20, 40, 66]) hole(sx * 42, y, 1.6);
    slot(sx * 24, 2, 16, 2.2);
    hole(sx * 14, 44, 1.6);
  }
  for (const y of [-70, 70]) hole(0, y, 1.6);
  const g = new ExtrudeGeometry(shape, {
    depth: R.plate.thickness - 0.6,
    bevelEnabled: true,
    bevelThickness: 0.3,
    bevelSize: 0.3,
    bevelSegments: 2,
    curveSegments: 16,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0.3, 0);
  return g;
}

// ---------------------------------------------------------------------------
// Wheels
// ---------------------------------------------------------------------------

/**
 * A tread block: a rounded rectangle in plan with straight sides, cheap
 * enough that 72 of them round each tyre stay within the budget.
 */
function treadLug(w: number, h: number, d: number): BufferGeometry {
  const r = 0.6;
  const s = new Shape();
  const hw = w / 2 - r;
  const hd = d / 2 - r;
  s.moveTo(-hw, -d / 2);
  s.lineTo(hw, -d / 2);
  s.absarc(hw, -hd, r, -Math.PI / 2, 0, false);
  s.lineTo(w / 2, hd);
  s.absarc(hw, hd, r, 0, Math.PI / 2, false);
  s.lineTo(-hw, d / 2);
  s.absarc(-hw, hd, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-w / 2, -hd);
  s.absarc(-hw, -hd, r, Math.PI, Math.PI * 1.5, false);
  const g = new ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 2 });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** A TT-motor wheel: a yellow spoked rim in a treaded rubber tyre, turning about x. */
function wheel(cache: GeometryCache, side: RobotSide): Object3D {
  const sign = side === 'left' ? -1 : 1;
  const group = new Group();
  group.name = `robot-wheel-${side}`;
  group.position.set(...at((sign * R.trackWidth) / 2, R.wheelRadius, R.axleZ));
  const rw = R.wheelRadius;
  const half = R.wheelWidth / 2;
  const kit = new Kit();
  // Lathed about y, then laid along x.
  const along = (g: BufferGeometry) => g.rotateZ(Math.PI / 2);
  const tread = rw - 0.9;
  kit.add(
    rubber(),
    along(
      lathe(
        [
          [rw - 7, -half + 0.6],
          [tread - 1.6, -half],
          [tread - 0.4, -half + 0.6],
          [tread, -half + 2.2],
          [tread, half - 2.2],
          [tread - 0.4, half - 0.6],
          [tread - 1.6, half],
          [rw - 7, half - 0.6],
        ],
        72,
      ),
    ),
  );
  // Tread blocks in two staggered rows.
  const lugs = 36;
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < lugs; i++) {
      const a = ((i + row * 0.5) / lugs) * Math.PI * 2;
      const lug = treadLug(9, 1.1, 4.2);
      lug.translate((row ? 1 : -1) * (half / 2 - 0.2), tread - 0.2, 0);
      lug.rotateX(a);
      kit.add(rubber(), lug);
    }
  // The rim: an outer ring, a web, six spokes and the hub.
  const rim = yellow();
  kit.add(
    rim,
    along(
      lathe(
        [
          [rw - 11, -half + 1.5],
          [rw - 7, -half + 1.5],
          [rw - 7, half - 1.5],
          [rw - 11, half - 1.5],
          [rw - 11, -half + 1.5],
        ],
        64,
      ),
    ),
  );
  const web = cylinderX(rw - 10.5, 1.6, 48);
  web.translate(-sign * 3, 0, 0);
  kit.add(rim, web);
  for (let i = 0; i < 6; i++) {
    // Radial, from the hub out to the ring, standing proud of the web on the outer side.
    const spoke = roundedBox(5, rw - 16.5, 2.8, 0.6, 0.3);
    spoke.translate(sign * 1, 6, 0);
    spoke.rotateX((i * Math.PI) / 3);
    kit.add(rim, spoke);
  }
  kit.add(rim, cylinderX(6.5, half * 2 - 1, 32));
  // The screw holding the wheel on its shaft.
  const head = cylinderX(2.6, 1.4, 24);
  head.translate(sign * (half - 0.2), 0, 0);
  kit.add(nickel(), head);
  const recess = box(0.15, 3, 0.5);
  recess.translate(sign * (half + 0.55), -1.5, 0);
  // The cross recess, in the tyre's black so the wheel stays four draw calls.
  kit.add(rubber(), recess);
  kit.into(group, cache, 'robot:wheel', 'tyre');
  return group;
}

// ---------------------------------------------------------------------------
// Gearmotors, castor, battery holder
// ---------------------------------------------------------------------------

/** A yellow TT gearmotor: the gearbox, its silver motor can and end cap, standing on the plate. */
function gearmotor(kit: Kit, side: RobotSide): void {
  const sign = side === 'left' ? -1 : 1;
  const x = sign * 38;
  const y = R.wheelRadius - 9;
  const z = R.axleZ;
  // The gearbox, its axle hub on the outer face and the two clamp screws through it.
  kit.add(yellow(), roundedBox(22, 18, 37, 1.6, 0.6), spot(x, y, z + 6.5));
  const shaft = cylinderX(2.7, 8, 24);
  shaft.translate(sign * 15, 9, 0);
  kit.add(plastic(0xf2f1ea, 0.45), shaft, spot(x, y, z));
  const boss = cylinderX(4.2, 1.2, 28);
  boss.translate(sign * 11.4, 9, 0);
  kit.add(yellow(), boss, spot(x, y, z));
  for (const dz of [10, 20]) {
    const hole = cylinderX(1.6, 22.2, 16);
    hole.translate(0, 4, 0);
    kit.add(cavity(), hole, spot(x, y, z + dz));
  }
  // The motor can, flat on two sides, out of the back of the gearbox.
  const can = roundedBar(23, 15, 20, 7.4);
  can.rotateY(Math.PI / 2);
  kit.add(brushed(0xc9cdd2, 0.28), can, spot(x, R.wheelRadius - 10, z + 25 + 11.5));
  const cap = roundedBar(2.2, 15.4, 20.4, 7.5);
  cap.rotateY(Math.PI / 2);
  kit.add(plastic(0xf0eee6, 0.5), cap, spot(x, R.wheelRadius - 10.2, z + 49.1));
  for (const dx of [-4, 4])
    kit.add(tin(), box(1.6, 3, 0.4), spot(x + dx, R.wheelRadius + 9.5, z + 49.6));
}

/**
 * An N20 gear motor lying along the axle: its gearbox against the wheel, the
 * can inboard of it and the encoder board, with its magnet disc, at the end.
 */
function n20Gearmotor(kit: Kit, side: RobotSide): void {
  const sign = side === 'left' ? -1 : 1;
  const y = R.wheelRadius;
  const z = R.axleZ;
  kit.add(brushed(0xd8c7a0, 0.3), roundedBox(1, 10, 12, 0.5, 0.2), spot(sign * 53, y - 5, z));
  kit.add(brushed(0xd0d3d7, 0.3), roundedBox(8, 10, 12, 0.6, 0.2), spot(sign * 48.5, y - 5, z));
  kit.add(brushed(0xd5d8dc, 0.25), cylinderX(1.5, 4, 20), spot(sign * 55, y, z));
  const can = cylinderX(6, 15, 40);
  can.scale(1, 10 / 12, 1);
  kit.add(brushed(0xc4c8cd, 0.28), can, spot(sign * 37, y, z));
  kit.add(plastic(0x1f6b3a, 0.4), cylinderX(6.5, 1, 40), spot(sign * 29, y, z));
  kit.add(plastic(0x2b2b2e, 0.5), cylinderX(3, 1.2, 24), spot(sign * 27.9, y, z));
  // A bracket holding it down to the plate.
  kit.add(plastic(0x1c1c1e, 0.5), roundedBox(10, 2, 16, 0.5, 0.2), spot(sign * 40, PLATE_TOP, z));
}

/** Red and black leads from each motor's tabs to the terminal strip. */
function motorWires(kit: Kit, def: ComponentDefinition, n20: boolean): void {
  const terminalX = (id: string) => {
    const pin = def.pins.find((p) => p.id === id);
    return pin ? pin.offset.x * P - X0 : 0;
  };
  for (const side of ROBOT_SIDES) {
    const sign = side === 'left' ? -1 : 1;
    const ends = side === 'left' ? ['leftPlus', 'leftMinus'] : ['rightPlus', 'rightMinus'];
    for (const [i, hex] of [0xc62a1f, 0x18181a].entries()) {
      const x = sign * 38 + (i ? 4 : -4);
      const tx = terminalX(ends[i]!);
      const top = R.wheelRadius + 12.5;
      // A TT motor's tabs are on its end cap; an N20's on its encoder board.
      const start: [number, number, number][] = n20
        ? [
            [...at(sign * 28.4, R.wheelRadius + 4, R.axleZ + (i ? 2 : -2))],
            [...at(sign * 25, top, R.axleZ + 10)],
          ]
        : [[...at(x, top, R.axleZ + 49.6)], [...at(x, top + 2.5, R.axleZ + 53)]];
      // Merged into the chassis by colour: two draw calls for the four leads.
      kit.add(
        plastic(hex, 0.4),
        bentLeg(
          [
            ...start,
            [...at((x + tx) / 2, top + 1, HOLDER_Z + 10)],
            [...at(tx, top, HOLDER_Z + 29.5)],
            [...at(tx, PLATE_TOP + 2, R.firstPin.z - 2.6)],
          ],
          0.65,
        ),
      );
    }
  }
}

/** The ball castor: a nickel housing under the plate round a chrome ball. */
function castor(kit: Kit): void {
  kit.add(
    nickel(),
    lathe(
      [
        [R.castor.radius - 2, 0],
        [R.castor.radius + 1.2, 0],
        [R.castor.radius + 2.2, 3.5],
        [R.castor.radius + 2.2, 5],
        [R.castor.radius + 7, 5],
        [R.castor.radius + 7, 6],
        [0, 6],
      ],
      56,
    ),
    spot(0, R.plate.underside - 6, R.castor.z),
  );
  const ball = new SphereGeometry(R.castor.radius, 40, 28);
  ball.translate(0, R.castor.radius, 0);
  kit.add(metal(0xe8eaec, 0.06), ball, spot(0, 0, R.castor.z));
}

/** A 4 × AA holder on the plate, its cells showing. */
function batteryHolder(kit: Kit): void {
  // Behind the gearboxes, between the motor cans, its end against the terminal strip.
  const z = HOLDER_Z;
  const base = PLATE_TOP;
  const dark = plastic(0x1c1c1e, 0.55);
  const pitch = 14.2;
  const r = 7;
  kit.add(dark, roundedBox(59.2, 1.6, 58, 1.2, 0.4), spot(0, base, z));
  for (const sx of [-1, 1]) kit.add(dark, roundedBox(1.2, 9, 58, 0.5, 0.3), spot(sx * 29, base, z));
  for (const sz of [-1, 1])
    kit.add(dark, roundedBox(59.2, 12, 2.6, 0.8, 0.4), spot(0, base, z + sz * 27.7));
  // Ribs between the cells.
  for (const x of [-pitch, 0, pitch])
    kit.add(dark, roundedBox(1, 5, 50, 0.4, 0.2), spot(x, base, z));
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * pitch;
    const flip = i % 2 ? 1 : -1;
    const cy = 1.6 + r;
    const cell = cylinderZ(r, 44, 40);
    cell.translate(0, cy, 0);
    kit.add(plastic(0x1f5fb0, 0.25), cell, spot(x, base, z));
    // Nickel ends: the flat negative and the positive nub.
    const neg = cylinderZ(r - 0.5, 1, 32);
    neg.translate(0, cy, (-flip * 44.5) / 2);
    kit.add(nickel(), neg, spot(x, base, z));
    const pos = cylinderZ(r - 1.1, 1, 32);
    pos.translate(0, cy, (flip * 44.5) / 2);
    kit.add(nickel(), pos, spot(x, base, z));
    const nub = cylinderZ(2.6, 1.4, 20);
    nub.translate(0, cy, flip * 23.6);
    kit.add(nickel(), nub, spot(x, base, z));
    // The spring at the negative end.
    const spring = new TorusGeometry(3.2, 0.35, 6, 20);
    spring.translate(0, cy, -flip * 24.6);
    kit.add(nickel(), spring, spot(x, base, z));
    // A gold band on the wrapper at the positive end.
    const band = cylinderZ(r + 0.05, 3, 40);
    band.translate(0, cy, flip * 16);
    kit.add(plastic(0xd9b13b, 0.3), band, spot(x, base, z));
  }
}

// ---------------------------------------------------------------------------
// Head: the servo and the ultrasonic sensor
// ---------------------------------------------------------------------------

function head(cache: GeometryCache, kit: Kit): Object3D {
  // The servo, standing on the plate with its output shaft under the head's pivot.
  const sx = 5.4;
  const blue = plastic(0x2c63c8, 0.3);
  const servoTop = R.head.height - 12 - 2;
  const bodyH = servoTop - PLATE_TOP - 3.2;
  kit.add(blue, roundedBox(22.8, bodyH, 12.4, 0.8, 0.4), spot(sx, PLATE_TOP, R.head.z));
  // Its mounting ears, a screw in each.
  kit.add(blue, roundedBox(32.4, 2.5, 12.4, 0.8, 0.4), spot(sx, PLATE_TOP + bodyH - 6, R.head.z));
  for (const ex of [-14, 14]) {
    const hole = cylinderY(1.1, 0.1, 16);
    kit.add(cavity(), hole, spot(sx + ex, PLATE_TOP + bodyH - 3.45, R.head.z));
  }
  // The gear tower and the output spline.
  kit.add(blue, roundedBox(22.8, 1.2, 12.4, 0.8, 0.3), spot(sx, PLATE_TOP + bodyH, R.head.z));
  kit.add(blue, cylinderY(6, 2, 40), spot(0, PLATE_TOP + bodyH + 1.2, R.head.z));
  kit.add(
    plastic(0xf2f1ea, 0.4),
    cylinderY(2.4, servoTop - (PLATE_TOP + bodyH + 3.2), 20),
    spot(0, PLATE_TOP + bodyH + 3.2, R.head.z),
  );
  // Its lead out of the side.
  const label = print('servo', { w: 10, h: 2.6 }, (ctx, s) => {
    ctx.fillStyle = '#e8eef8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(1.6 * s)}px system-ui, sans-serif`;
    ctx.fillText('9g SERVO', 5 * s, 1.3 * s);
  });
  if (label) {
    label.rotation.x = Math.PI / 2;
    label.position.set(...at(sx, PLATE_TOP + bodyH / 2, R.head.z + 6.25));
    label.position.z += 0.03;
  }

  // The ultrasonic sensor turns on the servo's shaft.
  const turn = new Group();
  turn.name = 'robot-head';
  turn.position.set(...at(0, R.head.height - 12, R.head.z));
  const hk = new Kit();
  // The servo horn and an acrylic bracket out to the sensor board.
  hk.add(plastic(0xf2f1ea, 0.45), roundedBox(4.6, 1.4, 17, 2.2, 0.4), { y: -2 });
  hk.add(plastic(0xf2f1ea, 0.45), cylinderY(3.4, 1.4, 24), { y: -2 });
  hk.add(acrylic(), roundedBox(18, 2, 9, 1, 0.3), { y: -0.6, z: -1.3 });
  hk.add(acrylic(), roundedBox(18, 14, 2, 1, 0.3), { y: -0.6, z: -4.2 });
  screw(hk, { y: 1.4, z: 0 }, 1.6);
  // The sensor board, its transducers facing ahead (−z).
  const board = { y: 4, z: -6 };
  hk.add(fibreglass(), roundedBox(45, 20, 1.6, 0.6, 0.1), { y: board.y, z: board.z });
  for (const face of [-1, 1])
    hk.add(solderMask(0x1a5fa8), roundedBox(44.9, 19.9, 0.04, 0.6, 0.01), {
      y: board.y + 0.05,
      z: board.z + face * 0.82,
    });
  for (const x of [-13, 13]) {
    // A silver can with a black mesh face.
    const can = cylinderZ(8, 12, 48);
    can.translate(x, 14, -12.8);
    hk.add(brushed(0xc9cdd2, 0.22), can);
    const lip = new TorusGeometry(7.6, 0.45, 10, 48);
    lip.translate(x, 14, -18.8);
    hk.add(brushed(0xc9cdd2, 0.22), lip);
    const face = cylinderZ(7.1, 0.2, 48);
    face.translate(x, 14, -18.9);
    hk.add(plastic(0x18191b, 0.95), face);
  }
  // The crystal between them, and the four header pins at the bottom edge.
  const crystal = roundedBox(10.5, 3.6, 4.4, 2.2, 0.4);
  crystal.rotateX(-Math.PI / 2);
  crystal.translate(0, 16, -6.8);
  hk.add(nickel(), crystal);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 2.54;
    hk.add(moulded(), roundedBox(2.46, 2.5, 2.46, 0.25, 0.12), { x, y: 1.5, z: -8 });
    hk.add(goldPlate(), box(0.64, 6.5, 0.64), { x, y: -3, z: -8 });
  }
  // The back: the driver chips and a few passives, laid on the board's back
  // face and merged into the head's kit by material.
  const bk = new TurnedKit(
    hk,
    new Matrix4()
      .makeTranslation(0, board.y + 10, board.z + 0.86)
      .multiply(new Matrix4().makeRotationX(Math.PI / 2)),
  );
  gullPackage(bk, { w: 8.7, d: 3.9, h: 1.45, alongX: 7, pitch: 1.27 }, { x: -8, z: 2.5 });
  gullPackage(bk, { w: 8.7, d: 3.9, h: 1.45, alongX: 7, pitch: 1.27 }, { x: 8, z: 2.5 });
  gullPackage(bk, { w: 4.9, d: 3.9, h: 1.45, alongX: 4, pitch: 1.27 }, { x: 0, z: -4 });
  chip(bk, '0603', 'r', { x: -8, z: -3.5 });
  chip(bk, '0603', 'r', { x: -8, z: -5.5 });
  chip(bk, '0603', 'c', { x: 8, z: -3.5 });
  chip(bk, '0805', 'c', { x: 8, z: -5.5 });
  hk.into(turn, cache, 'robot:head', 'sonar-board');
  const silk = print('sonar', { w: 44, h: 19 }, (ctx, s) => {
    ctx.fillStyle = '#f2f4f6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(1.6 * s)}px system-ui, sans-serif`;
    // Seen from the front, so x runs the other way from the board's.
    ctx.fillText('T', (22 - 13) * s, 18.3 * s);
    ctx.fillText('R', (22 + 13) * s, 18.3 * s);
    ctx.font = `700 ${Math.round(1.3 * s)}px system-ui, sans-serif`;
    ctx.fillText('ULTRASONIC', 22 * s, 1.4 * s);
    ctx.font = `600 ${Math.round(1.1 * s)}px system-ui, sans-serif`;
    ['Vcc', 'Trig', 'Echo', 'GND'].forEach((t, i) =>
      ctx.fillText(t, (22 + (i - 1.5) * 2.7) * s, 18.3 * s),
    );
  });
  if (silk) {
    silk.rotation.set(Math.PI / 2, Math.PI, 0, 'YXZ');
    silk.position.set(0, board.y + 10, board.z - 0.86);
    turn.add(silk);
  }
  const g = new Group();
  g.add(turn);
  if (label) g.add(label);
  return g;
}

// ---------------------------------------------------------------------------
// Bumpers and terminals
// ---------------------------------------------------------------------------

/** A lever microswitch under a front corner, merged into the chassis kit. */
function bumpSwitch(kit: Kit, side: RobotSide): void {
  const sign = side === 'left' ? -1 : 1;
  const y = R.plate.underside - 6.4;
  // Body, plunger, three tags.
  kit.add(
    plastic(0x1c1c1e, 0.45),
    roundedBox(10.2, 6.4, 20, 0.6, 0.3),
    spot(sign * R.bump.x, y, R.bump.z + 8),
  );
  kit.add(
    plastic(0xd8322a, 0.4),
    roundedBox(2.4, 1.2, 1.4, 0.3, 0.2),
    spot(sign * (R.bump.x - 5.6), y + 3.2, R.bump.z + 2.4, Math.PI / 2),
  );
  for (const dz of [-6.5, 0, 6.5])
    kit.add(tin(), box(3.2, 0.5, 2.8), spot(sign * R.bump.x, y + 0.6, R.bump.z + 8 + dz));
  for (const dz of [-5.5, 5.5]) {
    const hole = cylinderX(1.25, 10.3, 16);
    hole.translate(0, 3.2, 0);
    kit.add(cavity(), hole, spot(sign * R.bump.x, y, R.bump.z + 8 + dz));
  }
  const [lx, ly, lz] = at(sign * R.bump.x, R.plate.underside - 3, R.bump.z - 2);
  kit.add(
    nickel(),
    bentLeg(
      [
        [0, 0, 0],
        [sign * -2, 0, -8],
        [sign * -10, 0, -12],
      ],
      0.8,
    ),
    { x: lx, y: ly, z: lz },
  );
  // The lever's roller.
  const roller = cylinderY(2.2, 2.4, 24);
  roller.translate(sign * -10.4, -1.2, -13.2);
  kit.add(plastic(0xece9e0, 0.4), roller, { x: lx, y: ly, z: lz });
}

/** The terminal strip at the back of the plate: one gold pin per terminal, tips at y = 0. */
function terminals(cache: GeometryCache, kit: Kit, def: ComponentDefinition): Object3D {
  const g = new Group();
  const blockTop = PLATE_TOP;
  const length = (TERMINAL_COUNT - 1) * P + 6;
  const height = BLOCK_TOP - (blockTop + Y0);
  // The block, merged into the chassis (the battery holder's black). Off the
  // terminal line a little, so its bottom is never taken for a lead.
  kit.add(plastic(0x1c1c1e, 0.55), roundedBox(length, height, 7, 0.6, 0.35), {
    x: ((TERMINAL_COUNT - 1) * P) / 2,
    y: blockTop + Y0,
    z: 1.6,
  });
  const pinMetal = goldPlate();
  for (const pin of def.pins) {
    const x = pin.offset.x * P;
    g.add(
      mesh(
        cache.part(`robot:terminal:${x}`, () =>
          bentLeg([
            [x, -LEAD_DEPTH, 0],
            [x, 0, 0],
            [x, 2.5, 0],
          ]),
        ),
        pinMetal,
        `terminal-${pin.id}`,
      ),
    );
  }
  // The terminals' names on the strip's back face.
  const label = print(
    `terminals:${def.pins.length}`,
    { w: length - 1, h: height - 1 },
    (ctx, s) => {
      ctx.fillStyle = '#f2f2ee';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const px = Math.min(1.3, (height - 1) * 0.6);
      for (const pin of def.pins) {
        // Each name fits its own 2.54 mm pitch.
        ctx.font = `700 ${Math.round(px * s)}px system-ui, sans-serif`;
        const fit = Math.min(1, (P * 0.92 * s) / ctx.measureText(pin.name).width);
        ctx.font = `700 ${Math.round(px * s * fit)}px system-ui, sans-serif`;
        ctx.fillText(pin.name, (pin.offset.x * P + 2.5) * s, ((height - 1) / 2) * s);
      }
    },
  );
  if (label) {
    label.rotation.x = Math.PI / 2;
    label.position.set(((TERMINAL_COUNT - 1) * P) / 2, blockTop + Y0 + height / 2, 1.6 + 3.53);
    g.add(label);
  }
  return g;
}

export const robotChassisBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const n20 = robotMotorKind(settings) === 'n20';
  const kit = new Kit();
  const plate = mesh(cache.part('robot:plate', plateGeometry), acrylic(), 'body');
  plate.position.set(...at(0, R.plate.underside, 0));
  g.add(plate);
  for (const side of ROBOT_SIDES) {
    g.add(wheel(cache, side));
    if (n20) n20Gearmotor(kit, side);
    else gearmotor(kit, side);
    bumpSwitch(kit, side);
    // Screws holding the motor brackets and the bumpers.
    const sign = side === 'left' ? -1 : 1;
    for (const z of [-66, -40, -20]) screw(kit, spot(sign * 42, PLATE_TOP, z));
  }
  castor(kit);
  batteryHolder(kit);
  g.add(head(cache, kit));
  motorWires(kit, def, n20);
  g.add(terminals(cache, kit, def));
  kit.into(g, cache, n20 ? 'robot:chassis:n20' : 'robot:chassis', 'chassis');
  // Built with the terminals' tops at y = 0; the origin goes down to the floor.
  for (const child of g.children) child.position.y += R.pinHeight;
  return g;
};

export const ROBOT_BUILDERS: Readonly<Record<string, Builder>> = {
  robotChassis: robotChassisBuilder,
};
