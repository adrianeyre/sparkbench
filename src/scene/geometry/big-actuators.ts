import {
  BufferGeometry,
  CatmullRomCurve3,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  LatheGeometry,
  Path,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type Mesh,
  type Object3D,
} from 'three/webgpu';
import {
  BODY_Z,
  PITCH_MM as P,
  type ComponentDefinition,
  type PinDefinition,
  type Settings,
} from '../../model';
import {
  brushed,
  cavity,
  ceramic,
  goldPlate,
  metal,
  moulded,
  nickel,
  plastic,
  tin,
  translucent,
} from '../materials';
import {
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
import { Kit, chips, gullPackage, roundedBox } from './parts';

/**
 * 3D models for the motors and actuators from bigger projects (#288),
 * procedural and unbranded (ADR-0080, ADR-0101), at the generic parts' real
 * sizes:
 *
 * - a 2212 outrunner (Ø27.5 mm bell over a 12-slot stator, cross mount, M5
 *   prop adapter, 3.5 mm bullet leads) with an optional 8 × 4.5 inch propeller;
 * - a 30 A ESC (45 × 24 × 9 mm in heat shrink) with its battery leads and
 *   XT60-style connector, motor leads with bullets and a servo lead;
 * - a 120 × 120 × 25 mm PWM fan with a 7-blade impeller;
 * - a 12 V linear actuator whose body grows with its stroke;
 * - a 12 V peristaltic dosing pump, face up under its clear cover;
 * - a ½" normally-closed solenoid valve and a 12 V cabinet lock;
 * - a DRV2605L haptic driver breakout;
 * - a TEC1-12706 Peltier module and a USB heating pad.
 *
 * Every Pin has a leg in its Hole: the big parts stand on the Bench behind a
 * plug of header pins (the #243 approach), their wires running back to them.
 * The scene moves named groups: `shaft` turns about its y axis, `rod` slides
 * along x from `userData.baseX`, and `plunger` moves by `userData.travel` while
 * energised.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;
type V3 = readonly [number, number, number];

const D = -LEAD_DEPTH;
/** The Bench top, below the breadboard's top (mm). */
const BENCH_Y = -9;
const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;
/** Laser-etched part numbers on a moulded package. */
const INK = '#a7a9ad';
/** Meshes the scene moves stay out of the static batches. */
const MOVING = { noBatch: true };

const RED = 0xc62828;
const BLACK = 0x1b1b1d;
const YELLOW = 0xf2cf2c;

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

/** A gold header leg for each Pin, from inside its Hole up to `top`. */
function legs(
  cache: GeometryCache,
  key: string,
  pins: readonly PinDefinition[],
  top: number,
): Mesh[] {
  return pins.map((pin) =>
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

/** A smooth round wire through `points`, with enough segments to stay round close up. */
function wireGeometry(points: readonly V3[], radius: number): BufferGeometry {
  const curve = new CatmullRomCurve3(
    points.map(([x, y, z]) => new Vector3(x, y, z)),
    false,
    'centripetal',
  );
  const length = curve.getLength();
  return new TubeGeometry(curve, Math.max(24, Math.ceil(length / 2)), radius, 12, false);
}

function wire(
  g: Group,
  cache: GeometryCache,
  key: string,
  points: readonly V3[],
  colour: number,
  radius = 0.55,
): void {
  g.add(
    mesh(
      cache.part(key, () => wireGeometry(points, radius)),
      plastic(colour, 0.4),
      'wire',
    ),
  );
}

/** A wire's path up out of a plug at Pin x, then on through `rest` to the body. */
const fromPlug = (x: number, rest: readonly V3[]): V3[] => [[x, 5.6, 0], [x, 9, 3.5], ...rest];

/**
 * A crimp-housing plug over a row of Pins (z = 0): a gold header leg into each
 * Hole, the moulded housing with its latch, and a retention window per contact.
 */
function plug(
  g: Group,
  cache: GeometryCache,
  key: string,
  pins: readonly PinDefinition[],
  housing = 0x18181a,
): void {
  for (const leg of legs(cache, key, pins, 2.5)) g.add(leg);
  const xs = pins.map((p) => p.offset.x * P);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const cx = (x0 + x1) / 2;
  const w = x1 - x0 + P - 0.1;
  const kit = new Kit();
  const shell = moulded(housing, 0.5);
  const body = roundedBox(w, 5.4, 3, 0.25, 0.15);
  body.translate(cx, 0.6, 0);
  const latch = roundedBox(Math.min(2.6, w * 0.6), 2, 0.6, 0.15, 0.1);
  latch.translate(cx, 2.6, 1.7);
  kit.add(shell, body).add(shell, latch);
  for (const x of xs) {
    const window = box(1.1, 1.6, 0.05);
    window.translate(x, 2.4, -1.52);
    kit.add(cavity(), window);
  }
  kit.into(g, cache, `${key}:plug`, 'connector');
}

/** A lathe profile ([radius, y] pairs) turned about y. Profiles going up face outward. */
function lathe(profile: readonly (readonly [number, number])[], segments = 64): BufferGeometry {
  return new LatheGeometry(
    profile.map(([r, y]) => new Vector2(r, y)),
    segments,
  );
}

/** A lathe lying along +x (the profile's y becomes x). */
function latheX(profile: readonly (readonly [number, number])[], segments = 64): BufferGeometry {
  const g = lathe(profile, segments);
  g.rotateZ(-Math.PI / 2);
  return g;
}

/** A helical thread of round wire `wire` on `radius`, `length` long up y from 0. */
function helix(radius: number, pitch: number, length: number, wire: number): BufferGeometry {
  const turns = length / pitch;
  const n = Math.ceil(turns * 24);
  const points: Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * turns * Math.PI * 2;
    points.push(new Vector3(radius * Math.cos(a), (i / n) * length, radius * Math.sin(a)));
  }
  return new TubeGeometry(new CatmullRomCurve3(points), Math.ceil(turns * 28), wire, 6, false);
}

/** A pan-head screw with a cross recess, standing on y = 0 at the origin. */
function panHead(kit: Kit, r: number, at: V3, material = nickel()): void {
  const head = lathe(
    [
      [0.001, 0],
      [r, 0],
      [r, r * 0.3],
      [r * 0.82, r * 0.58],
      [0.001, r * 0.68],
    ],
    32,
  );
  head.translate(at[0], at[1], at[2]);
  kit.add(material, head);
  for (const turn of [0, Math.PI / 2]) {
    const slot = box(r * 1.1, 0.05, r * 0.22);
    slot.rotateY(turn);
    slot.translate(at[0], at[1] + r * 0.66, at[2]);
    kit.add(cavity(), slot);
  }
}

/** A rounded rectangle path in a shape's plane, centred on (0, 0). */
function roundedRect(shape: Shape | Path, w: number, d: number, r: number): void {
  const hw = w / 2;
  const hd = d / 2;
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.absarc(hw - r, -hd + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(hw, hd - r);
  shape.absarc(hw - r, hd - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-hw + r, hd);
  shape.absarc(-hw + r, hd - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-hw, -hd + r);
  shape.absarc(-hw + r, -hd + r, r, Math.PI, Math.PI * 1.5, false);
}

/** A circular hole for a shape. */
function circle(x: number, y: number, r: number): Path {
  const hole = new Path();
  hole.absarc(x, y, r, 0, Math.PI * 2, false);
  return hole;
}

/** Extrudes a shape drawn in plan (x, z = −shape y) up y from 0 to `h`. */
function plate(shape: Shape, h: number, curveSegments = 24, bevel = 0): BufferGeometry {
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(0.001, h - 2 * bevel),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return g;
}

/**
 * A thin curved solid (a blade): the mid-surface `mid(u, v)` over the unit
 * square, `thick(u, v)` thick along its normal, closed round its rim.
 */
function sheet(
  nu: number,
  nv: number,
  mid: (u: number, v: number) => Vector3,
  thick: (u: number, v: number) => number,
): BufferGeometry {
  const e = 1e-3;
  const top: Vector3[][] = [];
  const bottom: Vector3[][] = [];
  const centre: Vector3[][] = [];
  for (let i = 0; i <= nu; i++) {
    const u = i / nu;
    top.push([]);
    bottom.push([]);
    centre.push([]);
    for (let j = 0; j <= nv; j++) {
      const v = j / nv;
      const p = mid(u, v);
      const du = mid(Math.min(1, u + e), v).sub(mid(Math.max(0, u - e), v));
      const dv = mid(u, Math.min(1, v + e)).sub(mid(u, Math.max(0, v - e)));
      const n = du.cross(dv).normalize();
      const t = thick(u, v) / 2;
      top[i]!.push(p.clone().addScaledVector(n, t));
      bottom[i]!.push(p.clone().addScaledVector(n, -t));
      centre[i]!.push(p);
    }
  }
  const tris: number[] = [];
  const push = (...vs: Vector3[]) => {
    for (const v of vs) tris.push(v.x, v.y, v.z);
  };
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const [a, b, c, d] = [top[i]![j]!, top[i + 1]![j]!, top[i]![j + 1]!, top[i + 1]![j + 1]!];
      push(a, b, c, b, d, c);
      const [e2, f, g2, h] = [
        bottom[i]![j]!,
        bottom[i + 1]![j]!,
        bottom[i]![j + 1]!,
        bottom[i + 1]![j + 1]!,
      ];
      push(e2, g2, f, f, g2, h);
    }
  // The rim, walked round the border; each quad faces away from the blade's middle.
  const rim: [number, number][] = [];
  for (let i = 0; i < nu; i++) rim.push([i, 0]);
  for (let j = 0; j < nv; j++) rim.push([nu, j]);
  for (let i = nu; i > 0; i--) rim.push([i, nv]);
  for (let j = nv; j > 0; j--) rim.push([0, j]);
  rim.forEach(([i, j], k) => {
    const [i2, j2] = rim[(k + 1) % rim.length]!;
    const p0 = top[i]![j]!;
    const p1 = top[i2]![j2]!;
    const q0 = bottom[i]![j]!;
    const q1 = bottom[i2]![j2]!;
    const inner = centre[Math.min(nu - 1, Math.max(1, i))]![Math.min(nv - 1, Math.max(1, j))]!;
    const out = p0.clone().add(p1).multiplyScalar(0.5).sub(inner);
    const n = q0.clone().sub(p0).cross(p1.clone().sub(p0));
    if (n.dot(out) >= 0) push(p0, q0, p1, p1, q0, q1);
    else push(p0, p1, q0, p1, q1, q0);
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(tris, 3));
  g.computeVertexNormals();
  return g;
}

/** A group the scene moves, at (x, y, z). */
function moving(name: string, x: number, y: number, z: number): Group {
  const g = new Group();
  g.name = name;
  g.position.set(x, y, z);
  return g;
}

function addMarking(
  g: Object3D,
  key: string,
  lines: readonly string[],
  size: { w: number; h: number },
  at: { x: number; y: number; z: number },
  options: { vertical?: boolean; colour?: string } = {},
): void {
  const label = marking(key, lines, size, at, options);
  if (label) {
    label.userData.noBatch = true;
    g.add(label);
  }
}

// ---------------------------------------------------------------------------
// 2212 brushless outrunner
// ---------------------------------------------------------------------------

/** An 8 × 4.5 inch two-blade propeller: 203 mm across, 114 mm pitch, about y. */
function propeller(kit: Kit, y: number): void {
  const black = plastic(0x18191b, 0.35);
  const hubR = 8;
  const R = 101.6;
  const pitch = 114.3;
  const hub = lathe(
    [
      [2.6, 0],
      [hubR - 0.6, 0],
      [hubR, 0.6],
      [hubR, 6.9],
      [hubR - 0.6, 7.5],
      [2.6, 7.5],
      [2.6, 0],
    ],
    48,
  );
  hub.translate(0, y - 3.75, 0);
  kit.add(black, hub);
  const chord = (u: number) =>
    (9 + 11 * Math.sin(Math.PI * (0.12 + 0.78 * u))) * Math.sqrt(Math.max(0, 1 - u ** 8));
  for (const side of [0, Math.PI]) {
    const blade = sheet(
      26,
      8,
      (u, v) => {
        const r = 6.5 + u * (R - 6.5);
        const c = Math.max(0.8, chord(u));
        const s = (v - 0.4) * c;
        const beta = Math.min(0.85, Math.atan(pitch / (2 * Math.PI * r)));
        const camber = 0.05 * c * (1 - (2 * v - 1) ** 2);
        return new Vector3(
          r,
          s * Math.sin(beta) + camber * Math.cos(beta),
          s * Math.cos(beta) - camber * Math.sin(beta),
        );
      },
      (u, v) => (0.6 + 2.8 * (1 - u) ** 1.6) * Math.sqrt(Math.max(0.06, 1 - (2 * v - 1) ** 2)),
    );
    blade.rotateY(side);
    blade.translate(0, y, 0);
    kit.add(black, blade);
  }
}

const brushlessBuilder: Builder = (cache, settings, def) => {
  const prop = String(settings.propeller ?? 'none') === '8x4.5';
  const g = new Group();
  const cx = P;
  const cz = BODY_Z + 8;
  const mountTop = BENCH_Y + 3;
  // The stamped aluminium cross mount, its slots for 16 and 19 mm screws, and the frame holes.
  const mount = new Kit();
  const alu = brushed(0xb4b8bd, 0.32);
  for (const a of [Math.PI / 4, -Math.PI / 4]) {
    const arm = roundedBox(38, 3, 7, 3.5, 0.4);
    arm.rotateY(a);
    arm.translate(cx, BENCH_Y, cz);
    mount.add(alu, arm);
  }
  const hubPlate = cylinderY(12, 3, 64);
  hubPlate.translate(cx, BENCH_Y, cz);
  mount.add(alu, hubPlate);
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    const slot = roundedBox(4.6, 0.05, 3.2, 1.55, 0);
    slot.rotateY(-a);
    slot.translate(cx + 8.75 * Math.cos(a), mountTop, cz + 8.75 * Math.sin(a));
    const hole = cylinderY(1.6, 0.05, 24);
    hole.translate(cx + 16 * Math.cos(a), mountTop, cz + 16 * Math.sin(a));
    mount.add(cavity(), slot).add(cavity(), hole);
  }
  // The stator base (dark anodised), its bearing tube, and the stator inside the bell.
  const dark = brushed(0x3b3e44, 0.35);
  const base = lathe([
    [3, 0],
    [12.5, 0],
    [13, 0.4],
    [13, 3.6],
    [12.6, 4],
    [4, 4],
  ]);
  base.translate(cx, mountTop, cz);
  mount.add(dark, base);
  const post = cylinderY(4, 25, 32);
  post.translate(cx, mountTop + 3, cz);
  mount.add(dark, post);
  const lamination = metal(0x5a5e63, 0.4);
  const copper = metal(0xb5652e, 0.32);
  const core = cylinderY(6.2, 12, 48);
  core.translate(cx, 4.5, cz);
  mount.add(lamination, core);
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6;
    const at = (r: number) => [cx + r * Math.cos(a), cz + r * Math.sin(a)] as const;
    const tooth = box(4.6, 12, 2.2);
    tooth.rotateY(-a);
    const [tx, tz] = at(8.3);
    tooth.translate(tx, 4.5, tz);
    const tip = box(0.8, 12, 5.2);
    tip.rotateY(-a);
    const [px, pz] = at(10.6);
    tip.translate(px, 4.5, pz);
    const winding = roundedBox(3.4, 15, 4.6, 1.2, 0.6);
    winding.rotateY(-a);
    const [wx, wz] = at(8.1);
    winding.translate(wx, 3, wz);
    mount.add(lamination, tooth).add(lamination, tip).add(copper, winding);
  }
  mount.into(g, cache, 'bldc:mount', 'body');

  // The bell: the turning part, with its magnets, prop adapter and (optionally) propeller.
  const bell = moving('shaft', cx, -1.4, cz);
  const can = new Kit();
  const silver = brushed(0xc8ccd1, 0.26);
  can.add(
    silver,
    lathe(
      [
        [12.9, 24.8],
        [12.9, 0.2],
        [13.3, 0],
        [13.75, 0.45],
        [13.75, 24.5],
        [13.45, 24.8],
        [12.9, 24.8],
      ],
      96,
    ),
  );
  // The top cap: a hub and five spokes, the windings showing through its windows.
  const cap = new Shape();
  cap.absarc(0, 0, 13.45, 0, Math.PI * 2, false);
  for (let k = 0; k < 5; k++) {
    const a0 = (k * 2 * Math.PI) / 5 + 0.2;
    const a1 = a0 + 0.86;
    const window = new Path();
    window.moveTo(11.4 * Math.cos(a0), 11.4 * Math.sin(a0));
    window.absarc(0, 0, 11.4, a0, a1, false);
    window.lineTo(5.6 * Math.cos(a1), 5.6 * Math.sin(a1));
    window.absarc(0, 0, 5.6, a1, a0, true);
    window.closePath();
    cap.holes.push(window);
  }
  const capGeo = plate(cap, 1.2, 48);
  capGeo.translate(0, 24.8, 0);
  can.add(silver, capGeo);
  const band = lathe(
    [
      [13.7, 3],
      [13.9, 3.2],
      [13.9, 7.8],
      [13.7, 8],
    ],
    96,
  );
  can.add(metal(0xb3262c, 0.34), band);
  can.into(bell, cache, 'bldc:bell', 'bell', MOVING);
  const inside = new Kit();
  for (let k = 0; k < 14; k++) {
    const a = (k * 2 * Math.PI) / 14;
    const magnet = box(1.9, 20, 5.2);
    magnet.rotateY(-a);
    magnet.translate(11.9 * Math.cos(a), 2.5, 11.9 * Math.sin(a));
    inside.add(nickel(), magnet);
  }
  // The prop adapter: a backplate, the M5 thread, a washer and a spinner nut.
  const steel = brushed(0xd0d3d6, 0.24);
  inside.add(
    steel,
    lathe([
      [2.5, 26],
      [6.5, 26],
      [6.5, 29.2],
      [6, 30],
      [2.5, 30],
    ]),
  );
  const rod = cylinderY(2.1, 15, 24);
  rod.translate(0, 30, 0);
  const thread = helix(2.2, 0.8, 14, 0.33);
  thread.translate(0, 30.4, 0);
  inside.add(steel, rod).add(steel, thread);
  const washer = cylinderY(6, 1, 48);
  washer.translate(0, 37.5, 0);
  const nut = lathe(
    [
      [2.4, 0],
      [4.6, 0],
      [4.6, 3],
      [4.2, 5],
      [3, 7],
      [1.5, 7.8],
      [0.001, 8],
    ],
    48,
  );
  nut.translate(0, 38.5, 0);
  inside.add(steel, washer).add(nickel(), nut);
  inside.into(bell, cache, 'bldc:inside', 'rotor', MOVING);
  if (prop) {
    const blades = new Kit();
    propeller(blades, 33.75);
    blades.into(bell, cache, 'bldc:propeller', 'propeller', MOVING);
    addMarking(
      bell,
      'bldc:prop',
      ['8x4.5'],
      { w: 9, h: 2.6 },
      { x: 0, y: 37.52, z: 0 },
      {
        colour: '#c9c9c4',
      },
    );
  }
  addMarking(
    bell,
    'bldc:label',
    ['2212', '1000KV'],
    { w: 8, h: 5 },
    { x: 0, y: 15, z: 13.95 },
    { vertical: true, colour: '#f2f2ee' },
  );
  g.add(bell);

  // Three leads from the base, each ending in a heat-shrunk 3.5 mm bullet on the Bench.
  const sleeveColours = [RED, YELLOW, BLACK];
  const bullets = new Kit();
  sleeveColours.forEach((colour, i) => {
    const dx = (i - 1) * 3;
    const bx = cx + (i - 1) * 6;
    const y = BENCH_Y + 2.3;
    wire(
      g,
      cache,
      `bldc:lead:${i}`,
      [
        [cx + dx, mountTop + 2, cz - 12.5],
        [cx + dx, mountTop + 1.2, cz - 15.5],
        [bx, BENCH_Y + 1, cz - 18.5],
        [bx, y, 24],
      ],
      BLACK,
      0.8,
    );
    const sleeve = latheX([
      [0.001, 0],
      [1.9, 0],
      [2.3, 0.6],
      [2.3, 7.6],
      [1.9, 8.4],
      [0.9, 8.6],
    ]);
    sleeve.rotateY(Math.PI / 2);
    sleeve.translate(bx, y, 24.6);
    bullets.add(plastic(colour, 0.3), sleeve);
    const pin = latheX([
      [0.9, 0],
      [1.75, 0.2],
      [1.75, 6.4],
      [1.4, 7],
      [0.001, 7.1],
    ]);
    pin.rotateY(Math.PI / 2);
    pin.translate(bx, y, 16.4);
    const split = box(0.25, 0.05, 4.2);
    split.translate(bx, y + 1.74, 11.2);
    bullets.add(goldPlate(), pin).add(cavity(), split);
    wire(
      g,
      cache,
      `bldc:jumper:${i}`,
      fromPlug(i * P, [
        [bx, BENCH_Y + 6, 7],
        [bx, y, 9.8],
      ]),
      colour,
      0.5,
    );
  });
  bullets.into(g, cache, 'bldc:bullets', 'connector');
  plug(g, cache, 'bldc', def.pins);
  return g;
};

// ---------------------------------------------------------------------------
// 30 A ESC
// ---------------------------------------------------------------------------

/** A mated pair of XT60-style connectors lying along x from `x0`, centred at (y, z). */
function xt60Pair(kit: Kit, x0: number, y: number, z: number): void {
  const yellow = plastic(0xf2c230, 0.45);
  const section = (w: number, h: number) => {
    // The keyed section: two corners chamfered on one side.
    const s = new Shape();
    const c = 2.2;
    s.moveTo(-w / 2, -h / 2);
    s.lineTo(w / 2 - c, -h / 2);
    s.lineTo(w / 2, -h / 2 + c);
    s.lineTo(w / 2, h / 2 - c);
    s.lineTo(w / 2 - c, h / 2);
    s.lineTo(-w / 2, h / 2);
    s.closePath();
    return s;
  };
  const body = (w: number, h: number, len: number, at: number) => {
    const g = new ExtrudeGeometry(section(w, h), {
      depth: len - 0.6,
      bevelEnabled: true,
      bevelThickness: 0.3,
      bevelSize: 0.3,
      bevelSegments: 2,
      curveSegments: 4,
    });
    g.rotateY(Math.PI / 2);
    g.translate(at + 0.3, y, z);
    return g;
  };
  kit.add(yellow, body(15.8, 8.2, 16, x0)).add(yellow, body(15.2, 7.8, 13, x0 + 16));
  // The grip ribs on the female half.
  for (let k = 0; k < 4; k++) {
    const rib = box(0.6, 0.4, 13);
    rib.translate(x0 + 3 + k * 2.4, y + 4.1, z);
    kit.add(yellow, rib);
  }
}

const escBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = 4.5 * P;
  const cz = BODY_Z + 4;
  const shrink = plastic(0x151618, 0.28);
  const body = new Kit();
  // The heat-shrunk board: a soft pillow 45 × 24 × 9 mm.
  const pillow = roundedBox(45, 9, 24, 3.5, 2.6);
  pillow.translate(cx, BENCH_Y, cz);
  body.add(shrink, pillow);
  const sticker = roundedBox(28, 0.12, 15, 1, 0.04);
  sticker.translate(cx, BENCH_Y + 9, cz);
  body.add(plastic(0xeeeeea, 0.5), sticker);
  body.into(g, cache, 'esc:body', 'body');
  const ends = new Kit();
  for (const side of [-1, 1]) {
    const neck = roundedBox(4, 6.6, 19, 2.4, 1.6);
    neck.translate(cx + side * 24.4, BENCH_Y + 1, cz);
    ends.add(shrink, neck);
  }
  ends.into(g, cache, 'esc:ends', 'sleeve');
  addMarking(
    g,
    'esc:label',
    ['30A', '2-3S  BEC 5V 2A'],
    { w: 26, h: 12 },
    { x: cx, y: BENCH_Y + 9.13, z: cz },
    { colour: '#202124' },
  );
  const left = cx - 26.4;
  const right = cx + 26.4;
  const byId = (id: string) => def.pins.find((p) => p.id === id)!;

  // Battery leads (12 AWG silicone) round to an XT60-style pair, then thin wires to BAT+ and BAT−.
  const xtY = BENCH_Y + 4.1;
  const xt = new Kit();
  xt60Pair(xt, -12, xtY, 16);
  xt.into(g, cache, 'esc:xt60', 'connector');
  wire(
    g,
    cache,
    'esc:battery:+',
    [
      [left + 0.5, BENCH_Y + 4.5, cz - 3],
      [-20, BENCH_Y + 1.6, cz - 4],
      [-25, BENCH_Y + 1.6, 24],
      [-20, xtY, 19.6],
      [-11.5, xtY, 19.6],
    ],
    RED,
    1.6,
  );
  wire(
    g,
    cache,
    'esc:battery:-',
    [
      [left + 0.5, BENCH_Y + 4.5, cz + 3],
      [-22, BENCH_Y + 1.6, cz + 2],
      [-29, BENCH_Y + 1.6, 22],
      [-22, xtY, 12.4],
      [-11.5, xtY, 12.4],
    ],
    BLACK,
    1.6,
  );
  for (const [id, colour, z] of [
    ['bplus', RED, 19.6],
    ['bminus', BLACK, 12.4],
  ] as const) {
    const x = byId(id).offset.x * P;
    wire(
      g,
      cache,
      `esc:bat:${id}`,
      fromPlug(x, [
        [19, 4, z - 3],
        [21.5, xtY, z],
        [16.6, xtY, z],
      ]),
      colour,
      0.6,
    );
  }
  plug(g, cache, 'esc:battery', [byId('bplus'), byId('bminus')], 0x18181a);

  // The servo lead: brown, red and white as a flat ribbon, to GND, 5V and SIG.
  const servo = ['gnd', 'bec', 'signal'].map(byId);
  [0x5d3a2a, RED, 0xeeeeea].forEach((colour, i) => {
    const o = (i - 1) * 1.05;
    wire(
      g,
      cache,
      `esc:servo:${i}`,
      fromPlug(servo[i]!.offset.x * P, [
        [-24 + o, 2, 8 + o],
        [-34 + o, BENCH_Y + 0.6, 18],
        [-34 + o, BENCH_Y + 0.6, 36],
        [-24, BENCH_Y + 0.6, 47 + o],
        [left + 0.5, BENCH_Y + 3, cz + 7 + o],
      ]),
      colour,
      0.5,
    );
  });
  plug(g, cache, 'esc:servo', servo, 0x18181a);

  // Three motor leads with heat-shrunk 3.5 mm female bullets, then jumpers to A, B and C.
  const phases = ['a', 'b', 'c'].map(byId);
  const bullets = new Kit();
  [RED, YELLOW, BLACK].forEach((colour, i) => {
    const bx = 38 + i * 5.5;
    const y = BENCH_Y + 2.4;
    const dz = (i - 1) * 5;
    wire(
      g,
      cache,
      `esc:motor:${i}`,
      [
        [right - 0.5, BENCH_Y + 4.5, cz + dz],
        [right + 4 + i * 2, BENCH_Y + 1.1, cz + dz],
        [bx, BENCH_Y + 1.2, 32],
        [bx, y, 25],
      ],
      BLACK,
      1.1,
    );
    const sleeve = latheX([
      [0.001, 0],
      [2.1, 0],
      [2.5, 0.6],
      [2.5, 10.4],
      [2.1, 11],
      [1.2, 11.2],
    ]);
    sleeve.rotateY(Math.PI / 2);
    sleeve.translate(bx, y, 25.5);
    const mouth = latheX([
      [1.5, 0],
      [2.05, 0],
      [2.05, 2.6],
      [1.5, 2.6],
      [1.5, 0.2],
    ]);
    mouth.rotateY(Math.PI / 2);
    mouth.translate(bx, y, 14.6);
    const bore = cylinderX(1.5, 0.05, 24);
    bore.rotateY(Math.PI / 2);
    bore.translate(bx, y, 13.2);
    bullets.add(plastic(0x2a5fbf, 0.3), sleeve).add(goldPlate(), mouth).add(cavity(), bore);
    wire(
      g,
      cache,
      `esc:phase:${i}`,
      fromPlug(phases[i]!.offset.x * P, [
        [bx, BENCH_Y + 7, 8],
        [bx, y, 12.2],
      ]),
      colour,
      0.5,
    );
  });
  bullets.into(g, cache, 'esc:bullets', 'connector');
  plug(g, cache, 'esc:phases', phases, 0x18181a);
  return g;
};

// ---------------------------------------------------------------------------
// 120 mm PWM PC fan
// ---------------------------------------------------------------------------

const FAN = 120;

const pcFanBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = 1.5 * P;
  const cz = 12 + FAN / 2;
  const black = moulded(0x161618, 0.52);
  const frame = new Kit();
  const flange = () => {
    const s = new Shape();
    // The bevel adds 0.4 mm all round.
    roundedRect(s, FAN - 0.8, FAN - 0.8, 4.1);
    s.holes.push(circle(0, 0, 58.8));
    for (const [hx, hz] of [
      [-52.5, -52.5],
      [52.5, -52.5],
      [-52.5, 52.5],
      [52.5, 52.5],
    ] as const)
      s.holes.push(circle(hx, hz, 2.65));
    return plate(s, 4, 48, 0.4);
  };
  for (const y of [BENCH_Y, BENCH_Y + 21]) {
    const f = flange();
    f.translate(cx, y, cz);
    frame.add(black, f);
  }
  // The venturi: a ring wall between the flanges, its parting seam round the middle.
  const shroud = lathe(
    [
      [58.4, 25],
      [58.4, 0],
      [59.9, 0],
      [59.9, 25],
      [58.4, 25],
    ],
    128,
  );
  shroud.translate(cx, BENCH_Y, cz);
  const seam = lathe(
    [
      [59.9, 12.3],
      [60.05, 12.4],
      [60.05, 12.6],
      [59.9, 12.7],
    ],
    128,
  );
  seam.translate(cx, BENCH_Y, cz);
  frame.add(black, shroud).add(black, seam);
  // The motor hub's plate and four struts on the exhaust side.
  const hubPlate = cylinderY(20, 3, 64);
  hubPlate.translate(cx, BENCH_Y, cz);
  frame.add(black, hubPlate);
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 12 + (k * Math.PI) / 2;
    const strut = roundedBox(40, 3, 3.2, 0.8, 0.3);
    strut.translate(39, 0, 0);
    strut.rotateY(-a);
    strut.translate(cx, BENCH_Y, cz);
    frame.add(black, strut);
  }
  // Ejector-pin marks on the top flange's corners.
  for (const [ex, ez] of [
    [-45, -56],
    [45, -56],
    [-45, 56],
    [45, 56],
  ] as const) {
    const mark = cylinderY(1.4, 0.04, 20);
    mark.translate(cx + ex, BENCH_Y + 25, cz + ez);
    frame.add(plastic(0x0e0e10, 0.6), mark);
  }
  frame.into(g, cache, 'fan:frame', 'body');

  // The impeller: a hub cup and seven swept blades, turning about y.
  const rotor = moving('shaft', cx, BENCH_Y + 4.5, cz);
  const impeller = new Kit();
  const blade = moulded(0x18181a, 0.42);
  impeller.add(
    blade,
    lathe(
      [
        [0.001, 0],
        [18.6, 0],
        [19, 0.4],
        [19, 18.9],
        [18.5, 19.7],
        [17.5, 20],
        [0.001, 20],
      ],
      96,
    ),
  );
  for (let k = 0; k < 7; k++) {
    const a0 = (k * 2 * Math.PI) / 7;
    impeller.add(
      blade,
      sheet(
        14,
        6,
        (u, v) => {
          const r = 18.5 + u * 39;
          const a = a0 + 0.42 * u ** 1.3 + (0.62 - 0.3 * u) * (v - 0.5);
          return new Vector3(r * Math.cos(a), 1.2 + v * 17, r * Math.sin(a));
        },
        (u) => 1.4 - 0.4 * u,
      ),
    );
  }
  const sticker = cylinderY(14, 0.08, 64);
  sticker.translate(0, 20, 0);
  impeller.add(plastic(0x2a2b2e, 0.3), sticker);
  impeller.into(rotor, cache, 'fan:impeller', 'impeller', MOVING);
  addMarking(
    rotor,
    'fan:hub',
    ['DC 12V 0.25A'],
    { w: 22, h: 4 },
    { x: 0, y: 20.1, z: 0 },
    {
      colour: '#d6d6d2',
    },
  );
  g.add(rotor);

  // The lead: black, yellow, green and blue out of the frame's side, to the 4-pin plug.
  [BLACK, YELLOW, 0x2e8b3e, 0x2a62c9].forEach((colour, i) => {
    const x = def.pins[i]!.offset.x * P;
    const ex = cx - 6 + i * 1.2;
    wire(
      g,
      cache,
      `fan:wire:${i}`,
      fromPlug(x, [
        [ex, BENCH_Y + 9, 8],
        [ex, BENCH_Y + 5.5, 12.6],
      ]),
      colour,
      0.55,
    );
  });
  plug(g, cache, 'fan', def.pins, 0xf2f0e8);
  return g;
};

// ---------------------------------------------------------------------------
// 12 V linear actuator
// ---------------------------------------------------------------------------

/** A clevis lug in the x–y plane: a rounded end round a Ø6.4 hole at `hx`, 10 thick. */
function lug(x0: number, hx: number, toward: 1 | -1): BufferGeometry {
  const s = new Shape();
  s.moveTo(x0, -7);
  s.lineTo(hx, -7);
  s.absarc(hx, 0, 7, -Math.PI / 2, Math.PI / 2, toward < 0);
  s.lineTo(x0, 7);
  s.closePath();
  s.holes.push(circle(hx, 0, 3.2));
  const g = new ExtrudeGeometry(s, {
    depth: 9.4,
    bevelEnabled: true,
    bevelThickness: 0.3,
    bevelSize: 0.3,
    bevelSegments: 2,
    curveSegments: 32,
  });
  g.translate(0, 0, -4.7);
  return g;
}

/** Where the actuator's parts sit along x for a stroke `s` (mm). */
export function actuatorLayout(stroke: number) {
  const housing = { x0: 28, x1: 73 };
  const tubeEnd = housing.x1 + stroke + 25;
  return { housing, tubeEnd, baseX: tubeEnd + 8, rearHole: 19 };
}

const linearActuatorBuilder: Builder = (cache, settings, def) => {
  const stroke = Number(settings.stroke ?? 100) || 100;
  const key = `lact:${stroke}`;
  const g = new Group();
  const { housing, tubeEnd, baseX, rearHole } = actuatorLayout(stroke);
  const y = BENCH_Y + 17;
  const tz = 24;
  const mz = 56;
  const black = moulded(0x1b1c1e, 0.5);
  const alu = brushed(0xd5d8dc, 0.3);
  const body = new Kit();
  // The gearbox housing: a stadium round the tube and the motor, in two moulded halves.
  const stadium = new Shape();
  const r = 15.5;
  stadium.moveTo(0, -r);
  stadium.absarc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
  stadium.lineTo(-(mz - tz), r);
  stadium.absarc(-(mz - tz), 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);
  stadium.closePath();
  const len = housing.x1 - housing.x0;
  const shell = new ExtrudeGeometry(stadium, {
    depth: len - 3,
    bevelEnabled: true,
    bevelThickness: 1.5,
    bevelSize: 1.5,
    bevelSegments: 3,
    curveSegments: 48,
  });
  // Shape x → −z, shape y → y, extrusion → x.
  shell.rotateY(Math.PI / 2);
  shell.translate(housing.x0 + 1.5, y, tz);
  body.add(black, shell);
  for (const z of [tz - 17.05, mz + 17.05]) {
    const seam = box(len - 2, 0.35, 0.3);
    seam.translate((housing.x0 + housing.x1) / 2, y - 0.17, z);
    body.add(black, seam);
  }
  body.add(black, lug(housing.x0 + 1, rearHole, -1).translate(0, y, tz));
  const screws = new Kit();
  for (const x of [housing.x0 + 5, housing.x1 - 5])
    panHead(screws, 2.6, [x, y + 17, (tz + mz) / 2], brushed(0x2a2b2e, 0.35));
  // The outer tube, its front cap and rod seal.
  const tube = cylinderX(14.25, tubeEnd - housing.x1 + 1, 64);
  tube.translate((tubeEnd + housing.x1 - 1) / 2, y, tz);
  body.add(alu, tube);
  const capGeo = latheX([
    [10, 0],
    [14.6, 0],
    [14.6, 7],
    [13.8, 8],
    [10.6, 8],
    [10.6, 8.6],
    [10, 8.6],
  ]);
  capGeo.translate(tubeEnd, y, tz);
  body.add(black, capGeo);
  // The motor beside the tube: a steel can and a black end cap.
  const canGeo = cylinderX(15, 46, 64);
  canGeo.translate(housing.x1 + 23, y, mz);
  body.add(brushed(0x9da2a8, 0.3), canGeo);
  const motorCap = latheX([
    [15, 0],
    [15, 6],
    [14, 7.6],
    [11, 8.4],
    [0.001, 8.6],
  ]);
  motorCap.translate(housing.x1 + 46, y, mz);
  body.add(black, motorCap);
  body.into(g, cache, `${key}:body`, 'body');
  screws.into(g, cache, `${key}:screws`, 'screw');
  // The wires' grommet on the housing's back.
  const grommet = new Kit();
  const boot = latheX([
    [3.2, 0],
    [3.2, 2.5],
    [2.4, 4],
    [1.6, 4.2],
  ]);
  boot.rotateY(Math.PI);
  boot.translate(housing.x0 + 0.5, y, mz);
  grommet.add(moulded(0x101012, 0.7), boot);
  grommet.into(g, cache, 'lact:grommet', 'connector');
  addMarking(
    g,
    `${key}:label`,
    ['12V DC', `${stroke} mm`],
    { w: 18, h: 9 },
    { x: (housing.x0 + housing.x1) / 2, y: y + 17.02, z: (tz + mz) / 2 },
    { colour: '#cfd0cc' },
  );

  // The rod, drawn retracted; the scene slides it out by its travel.
  const rod = moving('rod', baseX, y, tz);
  rod.userData.baseX = baseX;
  const rodKit = new Kit();
  const steel = brushed(0xdfe2e5, 0.18);
  const shaftLen = stroke + 26;
  const shaft = latheX([
    [0.001, 0],
    [9.3, 0],
    [9.75, 0.5],
    [9.75, shaftLen - 0.5],
    [9.3, shaftLen],
    [0.001, shaftLen],
  ]);
  shaft.translate(-(stroke + 10), 0, 0);
  rodKit.add(steel, shaft);
  rodKit.add(steel, lug(15, 25, 1));
  rodKit.into(rod, cache, `${key}:rod`, 'rod', MOVING);
  g.add(rod);

  [RED, BLACK].forEach((colour, i) => {
    const x = def.pins[i]!.offset.x * P;
    wire(
      g,
      cache,
      `lact:wire:${i}`,
      fromPlug(x, [
        [x + 2, 16, 18],
        [8, 14, 40],
        [housing.x0 - 9, y + 1, mz - 2 + i * 2],
        [housing.x0 - 3.5, y, mz - 0.7 + i * 1.4],
      ]),
      colour,
      0.7,
    );
  });
  plug(g, cache, 'lact', def.pins);
  return g;
};

// ---------------------------------------------------------------------------
// Peristaltic pump
// ---------------------------------------------------------------------------

const peristalticPumpBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = P / 2;
  const cz = BODY_Z + 6;
  const head = { w: 52, d: 40 };
  const rx = cx - 6;
  const track = 17.5;
  const black = moulded(0x1c1d20, 0.5);
  const y0 = BENCH_Y;
  const motor = new Kit();
  // The motor standing on its end cap, its terminals toward the plug.
  const endCap = lathe([
    [0.001, 0],
    [13, 0],
    [13.5, 0.5],
    [13.5, 2.5],
    [12, 2.5],
  ]);
  endCap.translate(cx, y0, cz);
  motor.add(moulded(0x202124, 0.55), endCap);
  const can = cylinderY(13.5, 27.5, 64);
  can.translate(cx, y0 + 2.5, cz);
  motor.add(brushed(0xc2c6cb, 0.28), can);
  for (const side of [-1, 1]) {
    const tab = box(2.8, 0.4, 5);
    tab.translate(cx + side * 4, y0 + 1.2, cz - 14.5);
    motor.add(tin(), tab);
  }
  const dot = cylinderY(0.7, 0.05, 16);
  dot.translate(cx - 4, y0 + 2.5, cz - 10.5);
  motor.add(plastic(RED, 0.4), dot);
  motor.into(g, cache, 'pump:motor', 'motor');
  const mount = new Kit();
  const flange = new Shape();
  roundedRect(flange, 59.4, 43.4, 2.7);
  flange.holes.push(circle(-27, 0, 1.8), circle(27, 0, 1.8));
  const flangeGeo = plate(flange, 3, 24, 0.3);
  flangeGeo.translate(cx, y0 + 30, cz);
  mount.add(black, flangeGeo);
  mount.into(g, cache, 'pump:flange', 'flange');
  const body = new Kit();
  const floor = roundedBox(head.w, 2, head.d, 3, 0.3);
  floor.translate(cx, y0 + 33, cz);
  body.add(black, floor);
  // The roller track: a U-shaped recess in the head, open toward the hose barbs.
  const wall = new Shape();
  roundedRect(wall, head.w, head.d, 3);
  const u = new Path();
  const ox = rx - cx;
  const reach = head.w / 2 - 3;
  u.moveTo(ox, -track);
  u.lineTo(reach, -track);
  u.lineTo(reach, track);
  u.lineTo(ox, track);
  u.absarc(ox, 0, track, Math.PI / 2, (Math.PI * 3) / 2, false);
  wall.holes.push(u);
  const wallGeo = plate(wall, 18, 48);
  wallGeo.translate(cx, y0 + 35, cz);
  body.add(black, wallGeo);
  const seam = box(head.w + 0.3, 0.35, 0.3);
  seam.translate(cx, y0 + 43, cz - head.d / 2 - 0.05);
  body.add(black, seam);
  body.into(g, cache, 'pump:head', 'body');
  // Hose barbs on the right face, inlet and outlet.
  const barbs = new Kit();
  for (const side of [-1, 1]) {
    const barb = latheX([
      [1.2, 0],
      [2.8, 0],
      [2.8, 1.5],
      [1.7, 1.6],
      [1.7, 4],
      [2.5, 4.2],
      [1.7, 6.2],
      [1.7, 7],
      [2.5, 7.2],
      [1.7, 9.2],
      [1.7, 11],
      [1.2, 11],
    ]);
    barb.translate(cx + head.w / 2, y0 + 41.9, cz + side * 15.2);
    barbs.add(plastic(0xeeece6, 0.45), barb);
    const bore = cylinderX(1.15, 0.05, 20);
    bore.translate(cx + head.w / 2 + 10.98, y0 + 41.9, cz + side * 15.2);
    barbs.add(cavity(), bore);
  }
  barbs.into(g, cache, 'pump:barbs', 'fitting');
  // The silicone tube: in at one barb, round the rollers, out at the other.
  const tubePts: V3[] = [];
  const ty = y0 + 41.9;
  const tr = 15.2;
  for (let k = 0; k <= 4; k++)
    tubePts.push([cx + reach + 1.5 - (k / 4) * (cx + reach + 1.5 - rx), ty, cz - tr]);
  for (let k = 1; k < 24; k++) {
    const a = -Math.PI / 2 - (k / 24) * Math.PI;
    tubePts.push([rx + tr * Math.cos(a), ty, cz + tr * Math.sin(a)]);
  }
  for (let k = 0; k <= 4; k++) tubePts.push([rx + (k / 4) * (cx + reach + 1.5 - rx), ty, cz + tr]);
  g.add(
    mesh(
      cache.part('pump:tube', () => wireGeometry(tubePts, 2.35)),
      translucent(0xf1ede2, 0.8),
      'tube',
    ),
  );
  // The clear cover, held by four screws.
  const cover = new Kit();
  const lid = roundedBox(head.w, 2.5, head.d, 3, 0.4);
  lid.translate(cx, y0 + 53, cz);
  cover.add(translucent(0xd8e4ea, 0.32), lid);
  cover.into(g, cache, 'pump:cover', 'cover');
  const screws = new Kit();
  for (const [sx, sz] of [
    [-21.5, -17.6],
    [-21.5, 17.6],
    [24.8, -18.7],
    [24.8, 18.7],
  ] as const)
    panHead(screws, 1.3, [cx + sx, y0 + 55.5, cz + sz]);
  screws.into(g, cache, 'pump:screws', 'screw');

  // The rotor: two lobed plates carrying three rollers, turning about y.
  const rotor = moving('shaft', rx, y0 + 35, cz);
  const rotorKit = new Kit();
  const lobes = new Shape();
  for (let k = 0; k <= 96; k++) {
    const a = (k / 96) * Math.PI * 2;
    const rr = 7 + 4.4 * (0.5 + 0.5 * Math.cos(3 * a)) ** 4;
    if (k === 0) lobes.moveTo(rr * Math.cos(a), rr * Math.sin(a));
    else lobes.lineTo(rr * Math.cos(a), rr * Math.sin(a));
  }
  const pom = plastic(0xf0efe9, 0.4);
  const steel = brushed(0xc9ccd0, 0.25);
  for (const py of [0.5, 12]) {
    const p = plate(lobes, 1.2, 24, 0.2);
    p.translate(0, py, 0);
    rotorKit.add(steel, p);
  }
  const boss = cylinderY(4, 14, 32);
  rotorKit.add(steel, boss);
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * Math.PI) / 3;
    const roller = lathe([
      [1.4, 0],
      [3.7, 0],
      [4, 0.3],
      [4, 10],
      [3.7, 10.3],
      [1.4, 10.3],
    ]);
    roller.translate(9.5 * Math.cos(a), 1.7, 9.5 * Math.sin(a));
    const axle = cylinderY(1.4, 0.3, 16);
    axle.translate(9.5 * Math.cos(a), 13.2, 9.5 * Math.sin(a));
    rotorKit.add(pom, roller).add(nickel(), axle);
  }
  const screw = cylinderY(1.6, 0.3, 20);
  screw.translate(0, 14, 0);
  rotorKit.add(nickel(), screw);
  rotorKit.into(rotor, cache, 'pump:rotor', 'rotor', MOVING);
  g.add(rotor);

  [RED, BLACK].forEach((colour, i) => {
    const x = def.pins[i]!.offset.x * P;
    const tx = cx + (i === 0 ? -4 : 4);
    wire(
      g,
      cache,
      `pump:wire:${i}`,
      fromPlug(x, [
        [tx, BENCH_Y + 5, 18],
        [tx, y0 + 1.4, cz - 16.5],
      ]),
      colour,
      0.55,
    );
  });
  plug(g, cache, 'pump', def.pins);
  return g;
};

// ---------------------------------------------------------------------------
// ½" solenoid water valve
// ---------------------------------------------------------------------------

const solenoidValveBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = P / 2;
  const cz = BODY_Z + 4;
  const y0 = BENCH_Y;
  const axis = y0 + 12.5;
  const nylon = moulded(0xe6e3da, 0.55);
  const body = new Kit();
  const block = roundedBox(44, 25, 30, 3, 0.8);
  block.translate(cx, y0, cz);
  body.add(nylon, block);
  // Each port: a hex collar, then a G½ male thread (Ø20.96 mm, 1.814 mm pitch) round the bore.
  for (const side of [-1, 1]) {
    const hex = cylinderY(14, 6, 6);
    hex.translate(0, -3, 0);
    hex.rotateZ(Math.PI / 2);
    hex.translate(cx + side * 25, axis, cz);
    const core = latheX([
      [7.5, 14],
      [7.5, 0],
      [9.4, 0],
      [9.4, 13.3],
      [9, 14],
      [7.5, 14],
    ]);
    const thread = helix(9.55, 1.814, 11.5, 0.92);
    thread.rotateZ(-Math.PI / 2);
    thread.translate(0.8, 0, 0);
    const bore = cylinderX(7.5, 0.05, 32);
    bore.translate(9, 0, 0);
    for (const geo of [core, thread, bore]) {
      if (side < 0) geo.rotateY(Math.PI);
      geo.translate(cx + side * 28, axis, cz);
    }
    body.add(nylon, hex).add(nylon, core).add(nylon, thread).add(cavity(), bore);
  }
  // The flow arrow moulded on both faces.
  const arrow = new Shape();
  arrow.moveTo(-9, -1.5);
  arrow.lineTo(3, -1.5);
  arrow.lineTo(3, -3.5);
  arrow.lineTo(9, 0);
  arrow.lineTo(3, 3.5);
  arrow.lineTo(3, 1.5);
  arrow.lineTo(-9, 1.5);
  arrow.closePath();
  for (const z of [cz + 15, cz - 15.5]) {
    const geo = new ExtrudeGeometry(arrow, { depth: 0.5, bevelEnabled: false });
    geo.translate(cx, axis, z);
    body.add(nylon, geo);
  }
  body.into(g, cache, 'valve:body', 'body');
  // The coil's square housing, its parting seam, the armature nut and the spade terminals.
  const coil = new Kit();
  const glossy = moulded(0x151517, 0.4);
  const housing = roundedBox(32, 30, 32, 2.5, 0.8);
  housing.translate(cx, y0 + 25, cz);
  const seam = roundedBox(32.3, 0.4, 32.3, 2.6, 0.1);
  seam.translate(cx, y0 + 39.8, cz);
  const bossGeo = cylinderY(8, 2, 48);
  bossGeo.translate(cx, y0 + 55, cz);
  coil.add(glossy, housing).add(glossy, seam).add(glossy, bossGeo);
  const nut = cylinderY(7, 4, 6);
  nut.translate(cx, y0 + 57, cz);
  coil.add(nickel(), nut);
  for (const side of [-1, 1]) {
    const x = cx + side * 11.5;
    const post = roundedBox(4, 3, 9, 0.6, 0.3);
    post.translate(x, y0 + 55, cz);
    const tab = box(0.8, 9, 6.3);
    tab.translate(x, y0 + 58, cz);
    const sleeve = roundedBox(3.6, 8, 8.4, 1.2, 0.6);
    sleeve.translate(x, y0 + 61, cz);
    coil.add(glossy, post).add(tin(), tab).add(plastic(0xb52a2a, 0.35), sleeve);
  }
  coil.into(g, cache, 'valve:coil', 'coil');
  addMarking(
    g,
    'valve:label',
    ['DC 12V', 'N/C  G1/2"'],
    { w: 22, h: 9 },
    { x: cx, y: y0 + 46, z: cz + 16.05 },
    { vertical: true, colour: '#e8e8e4' },
  );
  // The plunger's end in the armature tube: it lifts while the coil pulls.
  const plunger = moving('plunger', cx, y0 + 61, cz);
  plunger.userData.travel = { x: 0, y: 2, z: 0 };
  const pin = new Kit();
  pin.add(
    brushed(0xd8dadd, 0.22),
    lathe(
      [
        [0.001, 0],
        [2.6, 0],
        [2.6, 2.6],
        [2.1, 3.2],
        [0.001, 3.4],
      ],
      32,
    ),
  );
  pin.into(plunger, cache, 'valve:plunger', 'plunger', MOVING);
  g.add(plunger);
  [RED, BLACK].forEach((colour, i) => {
    const x = def.pins[i]!.offset.x * P;
    const tx = cx + (i === 0 ? -11.5 : 11.5);
    wire(
      g,
      cache,
      `valve:wire:${i}`,
      fromPlug(x, [
        [x + (tx - x) * 0.5, 30, 14],
        [tx, y0 + 74, cz - 6],
        [tx, y0 + 68.5, cz],
      ]),
      colour,
      0.6,
    );
  });
  plug(g, cache, 'valve', def.pins);
  return g;
};

// ---------------------------------------------------------------------------
// 12 V solenoid cabinet lock
// ---------------------------------------------------------------------------

const solenoidLockBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = P / 2;
  const cz = BODY_Z + 4;
  const y0 = BENCH_Y;
  const axis = y0 + 13.5;
  const zinc = brushed(0xc5c9cc, 0.3);
  const frame = new Kit();
  // A folded steel frame 55 × 41 × 27 mm, open at the sides over the coil.
  const base = roundedBox(55, 1.5, 41, 1, 0.2);
  base.translate(cx, y0, cz);
  const top = roundedBox(55, 1.5, 41, 1, 0.2);
  top.translate(cx, y0 + 25.5, cz);
  const front = roundedBox(1.5, 24, 41, 0.2, 0.1);
  front.translate(cx + 26.75, y0 + 1.5, cz);
  const back = roundedBox(1.5, 24, 41, 0.2, 0.1);
  back.translate(cx - 26.75, y0 + 1.5, cz);
  frame.add(zinc, base).add(zinc, top).add(zinc, front).add(zinc, back);
  for (const [hx, hz] of [
    [-20, -14],
    [20, -14],
    [-20, 14],
    [20, 14],
  ] as const) {
    const ring = cylinderY(2.3, 0.04, 32);
    ring.translate(cx + hx, y0 + 27, cz + hz);
    const hole = cylinderY(1.7, 0.06, 32);
    hole.translate(cx + hx, y0 + 27, cz + hz);
    frame.add(brushed(0xaeb2b6, 0.4), ring).add(cavity(), hole);
  }
  const opening = box(0.05, 11, 13);
  opening.translate(cx + 27.53, axis - 5.5, cz);
  frame.add(cavity(), opening);
  frame.into(g, cache, 'lock:frame', 'body');
  // The coil: a black bobbin wound and taped in yellow.
  const coil = new Kit();
  const tape = cylinderX(10.4, 31, 64);
  tape.translate(cx - 5, axis, cz);
  const tapeEdge = box(31, 0.12, 0.3);
  tapeEdge.translate(cx - 5, axis + 10.38, cz + 2);
  coil.add(plastic(0xe7c22b, 0.45), tape).add(plastic(0xe7c22b, 0.45), tapeEdge);
  for (const x of [cx - 21.3, cx + 11.3]) {
    const flange = cylinderX(11, 1.5, 64);
    flange.translate(x, axis, cz);
    coil.add(moulded(0x18181a, 0.5), flange);
  }
  coil.into(g, cache, 'lock:coil', 'coil');
  addMarking(
    g,
    'lock:label',
    ['DC 12V', '0.8A'],
    { w: 16, h: 7 },
    { x: cx, y: y0 + 27.02, z: cz },
    {
      colour: '#3a3d42',
    },
  );
  // The slanted latch bolt and its plunger: pulled in about 6 mm while energised.
  const plunger = moving('plunger', 0, 0, 0);
  plunger.userData.travel = { x: -6, y: 0, z: 0 };
  const bolt = new Kit();
  const outline = new Shape();
  outline.moveTo(14, 6);
  outline.lineTo(39.5, 6);
  outline.lineTo(39.5, 3.5);
  outline.lineTo(30.5, -6);
  outline.lineTo(14, -6);
  outline.closePath();
  const tongue = plate(outline, 10, 4, 0.4);
  tongue.translate(cx, axis - 5, cz);
  const core = cylinderX(4.5, 30, 48);
  core.translate(cx - 1, axis, cz);
  const shoulder = cylinderX(6, 1.5, 48);
  shoulder.translate(cx + 13.4, axis, cz);
  const steel = brushed(0xd3d6d9, 0.22);
  bolt.add(steel, tongue).add(steel, core).add(steel, shoulder);
  bolt.into(plunger, cache, 'lock:bolt', 'bolt', MOVING);
  g.add(plunger);
  [RED, BLACK].forEach((colour, i) => {
    const x = def.pins[i]!.offset.x * P;
    const wz = cz - 6 + i * 2.5;
    wire(
      g,
      cache,
      `lock:wire:${i}`,
      fromPlug(x, [
        [-30, 4, 10],
        [-34, BENCH_Y + 2, 22],
        [-32, y0 + 6, wz],
        [cx - 26.5, y0 + 8, wz],
      ]),
      colour,
      0.65,
    );
  });
  plug(g, cache, 'lock', def.pins);
  return g;
};

// ---------------------------------------------------------------------------
// DRV2605L haptic driver breakout
// ---------------------------------------------------------------------------

const DRV_BOARD = { w: 17.8, d: 20.3 };

const drv2605BoardBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = 2 * P;
  const cz = P - DRV_BOARD.d / 2;
  const spots = def.pins.map((pin) => [pin.offset.x * P, pin.offset.z * P] as const);
  const board = new Kit();
  modulePcb(board, { ...DRV_BOARD, h: PCB, r: 1, colour: 0x1d3f8c }, { x: cx, y: HEADER, z: cz });
  for (const [x, z] of spots) solderJoint(board, x, z, TOP, 0.85);
  for (const x of [cx - 6.8, cx + 6.8]) mountingHole(board, x, -15.9, TOP, 1.1);
  board.into(g, cache, 'drv2605:board', 'body');
  const header = new Kit();
  headerSpacers(header, spots, HEADER);
  header.into(g, cache, 'drv2605:header', 'header');
  const parts = new Kit();
  // The DRV2605L in its VSSOP-10: 3 × 3 mm, 0.5 mm pitch, 4.9 mm over the leads.
  const chipZ = -7.6;
  gullPackage(
    parts,
    { w: 3, d: 3, h: 0.95, alongX: 5, pitch: 0.5, lead: 0.95, leadWidth: 0.25 },
    { x: cx, y: TOP, z: chipZ },
  );
  chips(
    parts,
    [
      [cx - 5.4, -5.2, '0603', 'r'],
      [cx - 5.4, -7.2, '0603', 'r'],
      [cx + 5.4, -5.2, '0603', 'c'],
      [cx + 5.4, -7.2, '0603', 'c'],
      [cx + 5.2, -9.6, '0805', 'c'],
      [cx - 5.4, -9.4, '0603', 'r'],
    ],
    TOP,
  );
  parts.into(g, cache, 'drv2605:parts', 'chip');
  addMarking(
    g,
    'drv2605:chip',
    ['2605L', '6AK'],
    { w: 2.6, h: 2 },
    { x: cx, y: TOP + 1.06, z: chipZ },
    { colour: INK },
  );
  const x0 = cx - DRV_BOARD.w / 2;
  const z0 = cz - DRV_BOARD.d / 2;
  const print = pcbPrint('drv2605', DRV_BOARD, { x: cx, y: TOP + 0.012, z: cz }, (ctx, mm) => {
    const at = (x: number, z: number) => [mm(x - x0), mm(z - z0)] as const;
    // Copper traces under the mask, from the header and to the motor pads.
    ctx.strokeStyle = 'rgba(96, 140, 236, 0.45)';
    ctx.lineWidth = mm(0.3);
    const trace = (pts: readonly (readonly [number, number])[]) => {
      ctx.beginPath();
      pts.forEach(([x, z], i) => (i ? ctx.lineTo(...at(x, z)) : ctx.moveTo(...at(x, z))));
      ctx.stroke();
    };
    trace([
      [0, 0],
      [0, -3.6],
      [cx - 5.4, -4.4],
      [cx - 2.4, -6.6],
    ]);
    trace([
      [2 * P, 0],
      [2 * P, -3.4],
      [cx - 0.5, -5.4],
    ]);
    trace([
      [3 * P, 0],
      [3 * P, -3.4],
      [cx + 0.5, -5.4],
    ]);
    trace([
      [4 * P, 0],
      [4 * P, -3.6],
      [cx + 5.4, -4.2],
      [cx + 2.4, -6.6],
    ]);
    trace([
      [cx - 1, -9.9],
      [P, -12],
      [P, -15.24],
    ]);
    trace([
      [cx + 1, -9.9],
      [3 * P, -12],
      [3 * P, -15.24],
    ]);
    ctx.lineWidth = mm(0.6);
    trace([
      [P, 0],
      [P, -2.6],
      [-2, -4],
      [-2, -11],
      [cx - 1.5, -11.2],
    ]);
    // Vias: tinned rings round a dark drill.
    for (const [x, z] of [
      [-2, -4],
      [-2, -11],
      [cx + 7.2, -4],
      [cx + 3, -11.4],
    ] as const) {
      const [px, pz] = at(x, z);
      ctx.fillStyle = '#cfd3d6';
      ctx.beginPath();
      ctx.arc(px, pz, mm(0.36), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(px, pz, mm(0.16), 0, Math.PI * 2);
      ctx.fill();
    }
    for (const pin of def.pins) {
      const x = pin.offset.x * P;
      const z = pin.offset.z * P;
      silkText(ctx, mm, pin.name, x - x0, (z === 0 ? -2.3 : z + 2.2) - z0, 0.7);
    }
    silkText(ctx, mm, 'DRV2605L', cx - x0, -11.3 - z0, 0.8);
    // The outline round the chip, its pin-1 dot.
    ctx.strokeStyle = '#f4f4f0';
    ctx.lineWidth = mm(0.12);
    ctx.strokeRect(mm(cx - 2.6 - x0), mm(chipZ - 2.6 - z0), mm(5.2), mm(5.2));
    ctx.fillStyle = '#f4f4f0';
    ctx.beginPath();
    ctx.arc(mm(cx - 3.2 - x0), mm(chipZ + 3.1 - z0), mm(0.25), 0, Math.PI * 2);
    ctx.fill();
  });
  if (print) g.add(print);
  for (const leg of legs(cache, 'drv2605', def.pins, TOP + 0.6)) g.add(leg);
  return g;
};

// ---------------------------------------------------------------------------
// TEC1-12706 Peltier module
// ---------------------------------------------------------------------------

/** Where the heat parts' bodies sit: their `warmsNearby.centre` (mm from the first Pin). */
const HEAT_CENTRE = { x: P / 2, z: BODY_Z };

const peltierBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const { x: cx, z: cz } = HEAT_CENTRE;
  const y0 = BENCH_Y;
  const plates = new Kit();
  const alumina = ceramic(0xf2f0ea);
  // Two 0.8 mm alumina plates; the marked (cold) one on top, 3.8 mm over all.
  for (const y of [y0, y0 + 3]) {
    const p = roundedBox(40, 0.8, 40, 0.4, 0.15);
    p.translate(cx, y, cz);
    plates.add(alumina, p);
  }
  plates.into(g, cache, 'tec:plates', 'body');
  // The outer two rings of bismuth-telluride pellets, joined in pairs by copper strips.
  const pellets = new Kit();
  const bite = metal(0x8a8d92, 0.45);
  const copper = metal(0xb87333, 0.3);
  const ring = (inset: number, count: number, strips: boolean) => {
    const at = 20 - inset;
    const step = 2.2;
    const first = -((count - 1) / 2) * step;
    for (let k = 0; k < count; k++) {
      const t = first + k * step;
      const spots: [number, number][] = [
        [t, -at],
        [t, at],
      ];
      if (k > 0 && k < count - 1) spots.push([-at, t], [at, t]);
      for (const [px, pz] of spots) {
        const pellet = box(1.2, 1.9, 1.2);
        pellet.translate(cx + px, y0 + 0.95, cz + pz);
        pellets.add(bite, pellet);
      }
      if (!strips || k === count - 1) continue;
      const y = k % 2 === 0 ? y0 + 0.8 : y0 + 2.85;
      for (const [px, pz, alongX] of [
        [t + step / 2, -at, true],
        [t + step / 2, at, true],
        [-at, t + step / 2, false],
        [at, t + step / 2, false],
      ] as const) {
        const strip = alongX ? box(3.4, 0.15, 1.3) : box(1.3, 0.15, 3.4);
        strip.translate(cx + px, y, cz + pz);
        pellets.add(copper, strip);
      }
    }
  };
  ring(1.4, 17, true);
  ring(3.6, 15, false);
  pellets.into(g, cache, 'tec:pellets', 'pellets');
  // Silicone sealant round the edge, the pellets showing through it.
  const seal = new Kit();
  const rtv = translucent(0xe9e7e0, 0.55);
  for (const side of [-1, 1]) {
    const a = box(40, 2.2, 0.8);
    a.translate(cx, y0 + 0.8, cz + side * 19.6);
    const b = box(0.8, 2.2, 38.4);
    b.translate(cx + side * 19.6, y0 + 0.8, cz);
    seal.add(rtv, a).add(rtv, b);
  }
  seal.into(g, cache, 'tec:seal', 'sealant');
  const blobs = new Kit();
  const leadX = [cx - 15, cx - 11.5];
  for (const x of leadX) {
    const blob = new SphereGeometry(1.5, 24, 12);
    blob.scale(1.2, 0.75, 1.1);
    blob.translate(x, y0 + 1.9, cz - 20);
    blobs.add(plastic(0xf1efe8, 0.6), blob);
  }
  blobs.into(g, cache, 'tec:blobs', 'sealant');
  addMarking(
    g,
    'tec:label',
    ['TEC1-12706'],
    { w: 26, h: 4.5 },
    { x: cx, y: y0 + 3.81, z: cz + 6 },
    { colour: '#2a2b2e' },
  );
  [RED, BLACK].forEach((colour, i) => {
    const x = def.pins[i]!.offset.x * P;
    const lx = leadX[i]!;
    wire(
      g,
      cache,
      `tec:wire:${i}`,
      fromPlug(x, [
        [lx * 0.5 + x * 0.5, BENCH_Y + 5, 9],
        [lx, y0 + 1.9, 12.5],
        [lx, y0 + 1.9, cz - 19.2],
      ]),
      colour,
      0.65,
    );
  });
  plug(g, cache, 'tec', def.pins);
  return g;
};

// ---------------------------------------------------------------------------
// USB heating pad
// ---------------------------------------------------------------------------

const PAD = { w: 100, d: 80, h: 2.4 };

const heatingPadBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const { x: cx, z: cz } = HEAT_CENTRE;
  const y0 = BENCH_Y;
  const pad = new Kit();
  const fleece = moulded(0x50545b, 0.95);
  const slab = roundedBox(PAD.w - 1, PAD.h, PAD.d - 1, 7.5, 1);
  slab.translate(cx, y0, cz);
  pad.add(fleece, slab);
  pad.into(g, cache, 'pad:slab', 'body');
  // The bound edge: piping round the outline.
  const edge: V3[] = [];
  const hw = PAD.w / 2 - 1.3;
  const hd = PAD.d / 2 - 1.3;
  const r = 6.5;
  for (const [ccx, ccz, a0] of [
    [hw - r, hd - r, 0],
    [-hw + r, hd - r, Math.PI / 2],
    [-hw + r, -hd + r, Math.PI],
    [hw - r, -hd + r, (Math.PI * 3) / 2],
  ] as const)
    for (let k = 0; k <= 8; k++) {
      const a = a0 + (k / 8) * (Math.PI / 2);
      edge.push([cx + ccx + r * Math.cos(a), y0 + 1.25, cz + ccz + r * Math.sin(a)]);
    }
  g.add(
    mesh(
      cache.part('pad:piping', () => {
        const curve = new CatmullRomCurve3(
          edge.map(([x, y, z]) => new Vector3(x, y, z)),
          true,
          'centripetal',
        );
        return new TubeGeometry(curve, 240, 1.25, 12, true);
      }),
      plastic(0x2a2c30, 0.85),
      'body',
    ),
  );
  // Quilting: diamond rows of stitches.
  const stitches = new Kit();
  const thread = plastic(0x34373c, 0.8);
  const ix = PAD.w / 2 - 6;
  const iz = PAD.d / 2 - 6;
  for (const dir of [1, -1]) {
    for (let c = -84; c <= 84; c += 14) {
      for (let t = -80; t <= 80; t += 2.6) {
        const x = t / Math.SQRT2 + c / 2;
        const z = dir * (t / Math.SQRT2) - (dir * c) / 2;
        if (Math.abs(x) > ix || Math.abs(z) > iz) continue;
        const dash = box(1.6, 0.12, 0.32);
        dash.rotateY(-dir * (Math.PI / 4));
        dash.translate(cx + x, y0 + PAD.h - 0.06, cz + z);
        stitches.add(thread, dash);
      }
    }
  }
  stitches.into(g, cache, 'pad:stitches', 'stitches');
  addMarking(
    g,
    'pad:label',
    ['USB 5V  5W'],
    { w: 22, h: 4 },
    { x: cx + 30, y: y0 + PAD.h + 0.02, z: cz + 30 },
    { colour: '#c9cbcf' },
  );
  // The lead: a moulded strain relief, the round USB cable, a split sleeve and red/black wires.
  const lead = new Kit();
  const relief = roundedBox(12, 5, 10, 2, 0.8);
  relief.translate(cx - PAD.w / 2, y0, 24);
  const boot = latheX([
    [2.6, 0],
    [2.6, 2],
    [2.1, 5],
    [1.95, 6],
  ]);
  boot.rotateY(Math.PI);
  boot.translate(cx - PAD.w / 2 - 6, y0 + 2.5, 24);
  const split = latheX([
    [1.6, 0],
    [2.3, 0.4],
    [2.3, 5.6],
    [1.6, 6],
  ]);
  split.translate(-30.5, 6.5, 6);
  const rubber = moulded(0x141416, 0.6);
  lead.add(rubber, relief).add(rubber, boot).add(plastic(0x141416, 0.3), split);
  lead.into(g, cache, 'pad:lead', 'connector');
  wire(
    g,
    cache,
    'pad:cable',
    [
      [cx - PAD.w / 2 - 11.5, y0 + 2.5, 24],
      [cx - PAD.w / 2 - 15, y0 + 2, 21],
      [cx - PAD.w / 2 - 13, 0, 13],
      [-40, 5.5, 7],
      [-30, 6.5, 6],
    ],
    BLACK,
    1.8,
  );
  [RED, BLACK].forEach((colour, i) => {
    const x = def.pins[i]!.offset.x * P;
    wire(
      g,
      cache,
      `pad:wire:${i}`,
      fromPlug(x, [
        [-16, 8, 5],
        [-25.5, 6.5, 6 + (i - 0.5) * 1.4],
      ]),
      colour,
      0.55,
    );
  });
  plug(g, cache, 'pad', def.pins);
  return g;
};

export const BIG_ACTUATOR_BUILDERS: Readonly<Record<string, Builder>> = {
  brushlessMotor: brushlessBuilder,
  esc: escBuilder,
  pcFan: pcFanBuilder,
  linearActuator: linearActuatorBuilder,
  peristalticPump: peristalticPumpBuilder,
  solenoidValve: solenoidValveBuilder,
  solenoidLock: solenoidLockBuilder,
  drv2605Board: drv2605BoardBuilder,
  peltier: peltierBuilder,
  heatingPad: heatingPadBuilder,
};
