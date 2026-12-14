import {
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Path,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import {
  brushed,
  cavity,
  metal,
  moulded,
  nickel,
  plastic,
  printed,
  tin,
  translucent,
} from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, canvasTexture, mesh } from './helpers';
import { Kit, buzzerCan, lotCode, roundedBox, solderBlob, sticker } from './parts';
import { relayModel } from './switches';

/**
 * Procedural models for the DC motors (a 130 hobby motor with its
 * propeller, a micro gear motor, a cooling fan, a mini water pump, coin and
 * cylinder vibration motors), the relay and the buzzers (#74, #76), each
 * modelled on the real part. Parts that move during a Run are named children
 * the scene controller drives: `motor-rotor` (spins about z), `motor-direction`
 * (an arrow showing which way, flipped for anticlockwise) and `relay-armature`
 * (tilts when the coil is energised).
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;

/** Along z: a cylinder lying front to back, centred on the origin. */
function cylinderZ(radius: number, length: number, segments = 32) {
  const g = new CylinderGeometry(radius, radius, length, segments);
  g.rotateX(Math.PI / 2);
  return g;
}

/** A body of revolution about z (front to back) from (radius, z) points. */
function latheZ(points: readonly (readonly [number, number])[], segments = 48): BufferGeometry {
  const g = new LatheGeometry(
    points.map(([r, z]) => new Vector2(Math.max(0, r), z)),
    segments,
  );
  g.rotateX(Math.PI / 2);
  return g;
}

/** A profile extruded along z from `z0`, `len` long, with softened edges. */
function prism(shape: Shape, len: number, bevel = 0.4): BufferGeometry {
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(0.01, len - 2 * bevel),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 48,
  });
  g.translate(0, 0, bevel);
  return g;
}

/** A motor can's section: a circle of radius `r` with flats at ±`flat`. */
function flattedCircle(r: number, flat: number): Shape {
  const s = new Shape();
  const a = Math.asin(Math.min(1, flat / r));
  s.absarc(0, 0, r, -a, a, false);
  s.absarc(0, 0, r, Math.PI - a, Math.PI + a, false);
  s.closePath();
  return s;
}

/**
 * Printing lying flat on a top face (facing +y), each line shrunk to fit
 * the width, as pad printing is laid out on the real part.
 */
function print(
  key: string,
  lines: readonly { text: string; size: number; weight?: number }[],
  w: number,
  h: number,
  at: { x: number; y: number; z: number },
  colour: string,
): Object3D | null {
  const s = Math.min(64, 2048 / Math.max(w, h));
  const tex = canvasTexture(Math.round(w * s), Math.round(h * s), (ctx) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = colour;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const total = lines.reduce((sum, l) => sum + l.size * 1.3, 0);
    let y = (h - total) / 2;
    for (const line of lines) {
      ctx.font = `${line.weight ?? 600} ${line.size * s}px system-ui, sans-serif`;
      y += line.size * 0.65;
      ctx.fillText(line.text, (w / 2) * s, y * s, w * 0.94 * s);
      y += line.size * 0.65;
    }
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(w, h);
  geo.rotateX(-Math.PI / 2);
  geo.translate(at.x, at.y, at.z);
  const m = mesh(geo, printed(tex, `actuators:${key}`), 'marking');
  m.castShadow = false;
  m.renderOrder = 1;
  return m;
}

function straightLead(cache: GeometryCache, x: number, z: number, top: number, key: string) {
  return mesh(
    cache.part(`${key}:${x}:${z}:${top}`, () =>
      bentLeg([
        [x, D, z],
        [x, top / 2, z],
        [x, top, z],
      ]),
    ),
    tin(),
  );
}

// ---------------------------------------------------------------------------
// DC motors
// ---------------------------------------------------------------------------

/** The motor lies in front of the Board, its shaft pointing at the viewer. */
const MOTOR_X = 1.5 * P;
const MOTOR_Y = 1;
const MOTOR_BACK = 22;
const MOTOR_LENGTH = 25;
const MOTOR_RADIUS = 10;
const SHAFT_END = MOTOR_BACK + MOTOR_LENGTH + 9;

/** Where each motor's two tabs sit (x offset, y offset from the axis), for the leads. */
interface MotorLook {
  /** The tabs' x offsets either side of the axis and their height above it. */
  readonly tabs: { readonly dx: number; readonly dy: number };
  /** The top of the body above the axis, for the direction arrow. */
  readonly top: number;
  /** z of the front, where the arrow sits. */
  readonly front: number;
  /** False where the leads run into the part rather than to solder eyes. */
  readonly joints?: boolean;
}

/** The red (+) and black (−) leads from the Holes up to the motor's tabs. */
function motorLeads(g: Group, cache: GeometryCache, id: string, look: MotorLook) {
  const leads: [number, number][] = [
    [0, 0xc62828],
    [3 * P, 0x1d1d1d],
  ];
  leads.forEach(([x, hex], i) => {
    g.add(straightLead(cache, x, 0, 2, 'motor:pin'));
    const tx = MOTOR_X + (i === 0 ? -look.tabs.dx : look.tabs.dx);
    const ty = MOTOR_Y + look.tabs.dy;
    g.add(
      mesh(
        cache.part(`motor:lead:${id}:${i}`, () =>
          bentLeg(
            [
              [x, 2, 0],
              [x, 5, 6],
              [tx, ty, MOTOR_BACK - 6],
              [tx, ty, MOTOR_BACK - 0.5],
            ],
            0.55,
          ),
        ),
        plastic(hex, 0.45),
        `lead-${i}`,
      ),
    );
  });
  if (look.joints === false) return;
  // Each lead's tinned end soldered through its terminal's eye.
  const joints = new Kit();
  for (const side of [-1, 1]) {
    const blob = new SphereGeometry(0.85, 16, 10);
    blob.scale(1, 1, 0.7);
    joints.add(tin(), blob, {
      x: MOTOR_X + side * look.tabs.dx,
      y: MOTOR_Y + look.tabs.dy,
      z: MOTOR_BACK - 0.5,
    });
  }
  joints.into(g, cache, `motor:joints:${id}`, 'joint');
}

/**
 * The end-bell details every small brushed motor shares: two tabs of the
 * can's rim crimped down over the plastic end bell (at the flats, ±`flat`
 * above and below the axis), the brass brush terminals standing out of the
 * bell with their solder eyes, and the rear bearing boss.
 */
function endBell(
  kit: Kit,
  p: {
    readonly flat: number;
    readonly can: number;
    readonly bell: number;
    readonly tabs: { readonly dx: number; readonly dy: number };
    readonly boss: number;
    readonly tab?: { readonly w: number; readonly h: number };
    /** The end bell's plastic. */
    readonly colour?: number;
    /** The axis's height, when not the usual (the terminals stay relative to the usual). */
    readonly axis?: number;
  },
) {
  const ay = p.axis ?? MOTOR_Y;
  const nylon = p.colour === undefined ? plastic(0xe2dccb, 0.5) : moulded(p.colour, 0.5);
  const steel = brushed(0xc7cbd0, 0.28);
  for (const side of [-1, 1]) {
    // A crimp tab: a tongue of the can bent back over the bell's edge.
    const tongue = box(2.4, 0.3, p.can - p.bell + 0.2);
    tongue.translate(
      MOTOR_X,
      ay + side * p.flat - (side > 0 ? 0.05 : 0.25),
      MOTOR_BACK + p.bell - 0.1,
    );
    kit.add(steel, tongue);
    const lip = box(2.4, 0.7, 0.3);
    lip.translate(MOTOR_X, ay + side * (p.flat - 0.35) - 0.35, MOTOR_BACK + p.bell - 0.1);
    kit.add(steel, lip);
  }
  const tab = p.tab ?? { w: 1.8, h: 4.2 };
  for (const side of [-1, 1]) {
    const tx = MOTOR_X + side * p.tabs.dx;
    const ty = MOTOR_Y + p.tabs.dy;
    const t = roundedBox(tab.w, tab.h, 0.3, Math.min(0.5, tab.w / 2 - 0.05), 0.05);
    t.translate(tx, ty - tab.h / 2 - 0.6, MOTOR_BACK - 0.65);
    kit.add(metal(0xcfa75a, 0.3), t);
    const eye = cylinderZ(Math.min(0.5, tab.w * 0.28), 0.34, 16);
    eye.translate(tx, ty, MOTOR_BACK - 0.5);
    kit.add(cavity(), eye);
    // The tab's root, where it is staked into the bell.
    const root = box(tab.w + 0.8, 0.9, 0.6);
    root.translate(tx, ty - tab.h - 0.9, MOTOR_BACK - 0.6);
    kit.add(nylon, root);
  }
  const boss = latheZ([
    [0, 0],
    [p.boss, 0],
    [p.boss, 0.9],
    [p.boss - 0.4, 1.3],
    [0, 1.3],
  ]);
  boss.rotateY(Math.PI);
  boss.translate(MOTOR_X, ay, MOTOR_BACK - 0.4);
  kit.add(nylon, boss);
}

/** The curved arrow over the motor that shows which way it turns (shape, not just motion). */
function directionArrow(cache: GeometryCache, look: MotorLook): Group {
  const arrow = new Group();
  arrow.name = 'motor-direction';
  arrow.position.set(MOTOR_X, MOTOR_Y + look.top + 3, look.front - 2);
  arrow.visible = false;
  arrow.add(
    mesh(
      cache.part('motor:arrow:arc', () =>
        bentLeg(
          [
            [-6, -1.5, 0],
            [-3, 0.6, 0],
            [0, 1.2, 0],
            [3, 0.6, 0],
            [5, -0.6, 0],
          ],
          0.55,
        ),
      ),
      plastic(0x1f6fd1, 0.4),
      'arrow-arc',
    ),
  );
  arrow.add(
    mesh(
      cache.part('motor:arrow:head', () => {
        const geo = new CylinderGeometry(0, 1.6, 3.2, 16);
        geo.rotateZ(-Math.PI / 2 - 0.45);
        geo.translate(6, -1.3, 0);
        return geo;
      }),
      plastic(0x1f6fd1, 0.4),
      'arrow-head',
    ),
  );
  return arrow;
}

/** A blade outline (a propeller's or fan's) along +y from the hub, extruded thin and pitched. */
function blade(length: number, root: number, tip: number, thick: number, pitch: number) {
  const s = new Shape();
  s.moveTo(-root / 2, 0);
  s.bezierCurveTo(-tip * 0.7, length * 0.45, -tip / 2, length * 0.9, 0, length);
  s.bezierCurveTo(tip * 0.65, length * 0.92, tip * 0.6, length * 0.4, root / 2, 0);
  s.closePath();
  const g = new ExtrudeGeometry(s, {
    depth: thick,
    bevelEnabled: true,
    bevelThickness: thick * 0.3,
    bevelSize: thick * 0.3,
    bevelSegments: 2,
    curveSegments: 16,
  });
  g.translate(0, 0, -thick / 2);
  g.rotateY(pitch);
  return g;
}

/**
 * A 130-size hobby motor (FA-130 drawing: a can 20.1 wide, 15.1 over the
 * flats, 25 long to the end bell, a 6.15 mm front bearing boss, a 2 mm
 * shaft 8 mm out): the flatted steel can with its vent windows, the nylon
 * end bell crimped on, brass brush terminals, and a propeller.
 */
function hobbyMotor(g: Group, cache: GeometryCache) {
  const kit = new Kit();
  const steel = brushed(0xc7cbd0, 0.28);
  const can = prism(flattedCircle(10.05, 7.55), MOTOR_LENGTH - 2.4, 0.5);
  can.translate(MOTOR_X, MOTOR_Y, MOTOR_BACK + 2.4);
  kit.add(steel, can);
  const bell = prism(flattedCircle(9.85, 7.35), 3, 0.5);
  bell.translate(MOTOR_X, MOTOR_Y, MOTOR_BACK - 0.4);
  kit.add(plastic(0xe2dccb, 0.5), bell);
  endBell(kit, { flat: 7.55, can: 2.4, bell: 2.6, tabs: { dx: 4, dy: 4 }, boss: 2.6 });
  // The bell's two vents, and a red dot by the + terminal.
  for (const side of [-1, 1]) {
    const vent = box(1.2, 3.2, 0.2);
    vent.translate(MOTOR_X + side * 6.5, MOTOR_Y - 1.6, MOTOR_BACK - 0.5);
    kit.add(cavity(), vent);
  }
  const dot = cylinderZ(0.6, 0.12, 20);
  dot.translate(MOTOR_X - 6.6, MOTOR_Y + 3, MOTOR_BACK - 0.46);
  kit.add(plastic(0xc62828, 0.5), dot);
  // Vent windows in the can's curved sides, over the commutator.
  for (const side of [-1, 1]) {
    const win = box(0.3, 3.6, 2.4);
    win.translate(MOTOR_X + side * 9.95, MOTOR_Y - 1.8, MOTOR_BACK + 5.2);
    kit.add(cavity(), win);
  }
  // Front: the stamped boss round the bearing and two M2 mounting holes.
  const boss = latheZ([
    [0, 0],
    [3.075, 0],
    [3.075, 0.9],
    [2.4, 1.5],
    [0, 1.5],
  ]);
  boss.translate(MOTOR_X, MOTOR_Y, MOTOR_BACK + MOTOR_LENGTH);
  kit.add(steel, boss);
  const bearing = cylinderZ(1.6, 0.1, 24);
  bearing.translate(MOTOR_X, MOTOR_Y, MOTOR_BACK + MOTOR_LENGTH + 1.52);
  kit.add(metal(0xb08a4a, 0.35), bearing);
  for (const side of [-1, 1]) {
    const hole = cylinderZ(0.8, 0.2, 20);
    hole.translate(MOTOR_X + side * 6.25, MOTOR_Y, MOTOR_BACK + MOTOR_LENGTH + 0.05);
    kit.add(cavity(), hole);
  }
  const shaft = cylinderZ(1, 9, 24);
  shaft.translate(MOTOR_X, MOTOR_Y, MOTOR_BACK + MOTOR_LENGTH + 4.5);
  kit.add(metal(0xe0e3e6, 0.15), shaft);
  kit.into(g, cache, 'motor:130', 'can');
  // The rotor: a two-blade propeller with one bright blade, so the turning is easy to follow.
  const rotor = new Group();
  rotor.name = 'motor-rotor';
  rotor.position.set(MOTOR_X, MOTOR_Y, SHAFT_END);
  rotor.add(
    mesh(
      cache.part('motor:hub', () =>
        latheZ([
          [0, -1.6],
          [2.4, -1.6],
          [2.4, 0.6],
          [1.6, 1.6],
          [0, 2],
        ]),
      ),
      plastic(0xf2f2f2, 0.35),
      'hub',
    ),
  );
  for (const [i, colour, name] of [
    [0, 0xf2a516, 'blade-marked'],
    [1, 0xf2f2f2, 'blade'],
  ] as const)
    rotor.add(
      mesh(
        cache.part(`motor:blade:${i}`, () => {
          const geo = blade(12, 3.2, 4.2, 0.6, 0.38);
          geo.rotateZ(i * Math.PI);
          return geo;
        }),
        plastic(colour, 0.4),
        name,
      ),
    );
  g.add(rotor);
  return { tabs: { dx: 4, dy: 4 }, top: MOTOR_RADIUS, front: MOTOR_BACK + MOTOR_LENGTH };
}

/** A micro metal gear motor (N20 style): small can, open spur gearbox, D-shaft. */
function gearMotor(g: Group, cache: GeometryCache) {
  const kit = new Kit();
  const canLen = 15;
  const can = prism(flattedCircle(6, 5), canLen, 0.4);
  can.translate(MOTOR_X, MOTOR_Y, MOTOR_BACK + 1);
  kit.add(brushed(0xc7cbd0, 0.28), can);
  const cap = prism(flattedCircle(5.8, 4.8), 1.4, 0.3);
  cap.translate(MOTOR_X, MOTOR_Y, MOTOR_BACK - 0.2);
  kit.add(moulded(0x1a1a1c, 0.5), cap);
  endBell(kit, {
    flat: 5,
    can: 1,
    bell: 1.2,
    tabs: { dx: 2.6, dy: 2.4 },
    boss: 1.6,
    tab: { w: 1.4, h: 2.2 },
    colour: 0x1a1a1c,
  });
  // The gearbox: two plates on pillars with brass and steel spur gears between.
  const z0 = MOTOR_BACK + 1 + canLen;
  for (const z of [z0, z0 + 8.2]) {
    const plate = roundedBox(12, 1, 10, 0.6, 0.15);
    plate.rotateX(Math.PI / 2);
    plate.translate(MOTOR_X, MOTOR_Y, z + 1);
    kit.add(brushed(0xbfc3c8, 0.3), plate);
  }
  for (const [dx, dy] of [
    [-4.6, -3.6],
    [4.6, -3.6],
    [-4.6, 3.6],
    [4.6, 3.6],
  ] as const) {
    const pillar = cylinderZ(0.45, 7.4, 12);
    pillar.translate(MOTOR_X + dx, MOTOR_Y + dy, z0 + 4.6);
    kit.add(nickel(), pillar);
  }
  for (const [dx, dy, r, z, brass] of [
    [0, 0, 4.4, z0 + 2.2, true],
    [-1.8, 1.2, 3, z0 + 3.8, false],
    [1.6, -1.4, 3.6, z0 + 5.4, true],
    [0, 0, 4.2, z0 + 7, false],
  ] as const) {
    // Trapezoidal teeth: root, flank, tip, flank round the rim.
    const teeth = Math.round(r * 5);
    const gs = new Shape();
    const step = (Math.PI * 2) / teeth;
    for (let t = 0; t < teeth; t++) {
      const a = t * step;
      const pts: [number, number][] = [
        [a, r - 0.5],
        [a + step * 0.2, r - 0.5],
        [a + step * 0.35, r],
        [a + step * 0.65, r],
        [a + step * 0.8, r - 0.5],
      ];
      pts.forEach(([pa, pr], k) =>
        gs[t === 0 && k === 0 ? 'moveTo' : 'lineTo'](Math.cos(pa) * pr, Math.sin(pa) * pr),
      );
    }
    gs.closePath();
    const bore = new Path();
    bore.absarc(0, 0, 0.5, 0, Math.PI * 2, true);
    gs.holes.push(bore);
    const gear = new ExtrudeGeometry(gs, { depth: 1, bevelEnabled: false, curveSegments: 12 });
    gear.translate(MOTOR_X + dx, MOTOR_Y + dy, z);
    kit.add(brass ? metal(0xd2ac5c, 0.3) : nickel(), gear);
  }
  // The output bearing: a sintered bronze bush in the front plate, and the plates' rivets.
  const bush = latheZ([
    [0, 0],
    [2.2, 0],
    [2.2, 0.6],
    [1.9, 0.8],
    [0, 0.8],
  ]);
  bush.translate(MOTOR_X, MOTOR_Y, z0 + 9.2);
  kit.add(metal(0xb08a4a, 0.35), bush);
  for (const [dx, dy] of [
    [-4.6, -3.6],
    [4.6, -3.6],
    [-4.6, 3.6],
    [4.6, 3.6],
  ] as const) {
    const rivet = latheZ([
      [0, 0],
      [0.8, 0],
      [0.7, 0.3],
      [0, 0.4],
    ]);
    rivet.translate(MOTOR_X + dx, MOTOR_Y + dy, z0 + 9.2);
    kit.add(nickel(), rivet);
  }
  kit.into(g, cache, 'motor:n20', 'can');
  // The rotor: the D-shaped output shaft, its flat catching the light as it turns.
  const shaftZ = z0 + 9.2;
  const rotor = new Group();
  rotor.name = 'motor-rotor';
  rotor.position.set(MOTOR_X, MOTOR_Y, shaftZ);
  const d = new Shape();
  d.absarc(0, 0, 1.5, -1.1, Math.PI + 1.1, false);
  d.closePath();
  rotor.add(
    mesh(
      cache.part('motor:n20:shaft', () => prism(d, 10, 0.1)),
      metal(0xe0e3e6, 0.15),
      'shaft',
    ),
  );
  g.add(rotor);
  return { tabs: { dx: 2.6, dy: 2.4 }, top: 6, front: shaftZ };
}

/**
 * A 30 mm cooling fan (3010: 30 × 30 × 10, holes 24 mm apart, 3.3 mm):
 * the square frame with its corner flanges and holes, the motor mount on
 * three struts, seven pitched blades on a hub with its round label.
 */
function fan(g: Group, cache: GeometryCache) {
  const size = 30;
  const depth = 10;
  const h = size / 2;
  // Standing on the Bench, 10 mm below the axis of the other motors.
  const cy = MOTOR_Y - MOTOR_RADIUS + h;
  const kit = new Kit();
  const black = moulded(0x18181a, 0.5);
  const outline = (r: number) => {
    const s = new Shape();
    s.moveTo(-h + r, -h);
    s.lineTo(h - r, -h);
    s.absarc(h - r, -h + r, r, -Math.PI / 2, 0, false);
    s.lineTo(h, h - r);
    s.absarc(h - r, h - r, r, 0, Math.PI / 2, false);
    s.lineTo(-h + r, h);
    s.absarc(-h + r, h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(-h, -h + r);
    s.absarc(-h + r, -h + r, r, Math.PI, Math.PI * 1.5, false);
    return s;
  };
  const corners = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const;
  // The two corner flanges (front and back) and the round venturi wall between them.
  for (const z of [0, depth - 2.2]) {
    const flange = outline(2);
    const opening = new Path();
    opening.absarc(0, 0, h - 1.2, 0, Math.PI * 2, true);
    flange.holes.push(opening);
    for (const [sx, sy] of corners) {
      const hole = new Path();
      hole.absarc(sx * 12, sy * 12, 1.65, 0, Math.PI * 2, true);
      flange.holes.push(hole);
    }
    const plate = prism(flange, 2.2, 0.25);
    plate.translate(MOTOR_X, cy, MOTOR_BACK + z);
    kit.add(black, plate);
  }
  const wall = latheZ(
    [
      [h - 1.2, 0],
      [h - 0.2, 0],
      [h - 0.2, depth],
      [h - 1.2, depth],
      [h - 1.2, 0],
    ],
    72,
  );
  wall.translate(MOTOR_X, cy, MOTOR_BACK);
  kit.add(black, wall);
  // The motor mount at the back: a disc on three struts, the lead channel along one.
  const mount = cylinderZ(7, 1.6, 48);
  mount.translate(MOTOR_X, cy, MOTOR_BACK + 0.8);
  kit.add(black, mount);
  for (let i = 0; i < 3; i++) {
    const strut = box(1.4, h - 7, 1.6);
    strut.translate(0, 6.8, 0);
    strut.rotateZ((i / 3) * Math.PI * 2 + Math.PI);
    strut.translate(MOTOR_X, cy, MOTOR_BACK);
    kit.add(black, strut);
  }
  kit.into(g, cache, 'motor:fan', 'frame');
  const rotor = new Group();
  rotor.name = 'motor-rotor';
  rotor.position.set(MOTOR_X, cy, MOTOR_BACK + depth / 2 + 0.6);
  const rotorKit = new Kit();
  const hub = latheZ(
    [
      [0, -3.6],
      [6.6, -3.6],
      [6.6, 3.4],
      [6.3, 3.9],
      [0, 3.9],
    ],
    64,
  );
  rotorKit.add(moulded(0x1c1c1e, 0.42), hub);
  for (let i = 0; i < 7; i++) {
    const b = blade(h - 8, 4.8, 7.4, 0.55, 0.55);
    b.translate(0, 6.2, 0);
    b.rotateZ((i / 7) * Math.PI * 2);
    rotorKit.add(moulded(0x1c1c1e, 0.42), b);
  }
  rotorKit.into(rotor, cache, 'motor:fan:rotor', 'blade');
  // The hub's round label (generic: the rating), with a stripe so the turning shows.
  const label = sticker(
    'motor:fan',
    [
      ['DC 5V', 1.5, 800],
      ['0.10A', 1.2, 600],
      [lotCode('mini-fan').date, 0.9, 600],
    ],
    { w: 10.8, h: 10.8 },
    { x: 0, y: 0, z: 3.93 },
    { bg: '#efeee8', fg: '#222224', radius: 6 },
  );
  if (label) rotor.add(label);
  const stripe = new Kit();
  const mark = box(0.9, 2.2, 0.06);
  mark.translate(0, 4.2, 3.9);
  stripe.add(plastic(0xf2a516, 0.4), mark);
  stripe.into(rotor, cache, 'motor:fan:mark', 'blade');
  g.add(rotor);
  return {
    tabs: { dx: 1.2, dy: cy - MOTOR_Y - 5 },
    top: cy - MOTOR_Y + h + 1,
    front: MOTOR_BACK + depth,
    joints: false,
  };
}

/** A mini submersible pump: black body, outlet spout, smoky front with its impeller. */
function pump(g: Group, cache: GeometryCache) {
  const kit = new Kit();
  const r = 9.7;
  const body = latheZ([
    [0, 0],
    [r - 1, 0],
    [r, 1],
    [r, 23],
    [r - 0.8, 24],
    [0, 24],
  ]);
  body.translate(MOTOR_X, MOTOR_Y, MOTOR_BACK);
  kit.add(moulded(0x1a1a1c, 0.42), body);
  // A seam ring and the outlet spout on the front.
  const seam = new TorusGeometry(r, 0.3, 8, 64);
  seam.translate(MOTOR_X, MOTOR_Y, MOTOR_BACK + 11);
  kit.add(moulded(0x111113, 0.3), seam);
  const spout = latheZ([
    [0, 0],
    [3, 0],
    [3, 1.6],
    [2.3, 2.2],
    [2.3, 7.4],
    [2.6, 7.8],
    [2.6, 8.6],
    [0, 8.6],
  ]);
  spout.translate(MOTOR_X + 4.4, MOTOR_Y + 3.2, MOTOR_BACK + 26.8);
  kit.add(moulded(0x1a1a1c, 0.42), spout);
  const bore = cylinderZ(1.6, 0.2, 20);
  bore.translate(MOTOR_X + 4.4, MOTOR_Y + 3.2, MOTOR_BACK + 35.35);
  kit.add(cavity(), bore);
  // The rubber grommet sealing the leads into the back, and the inlet holes
  // round the front of the impeller chamber.
  const grommet = latheZ(
    [
      [0, -2.2],
      [2.2, -2.2],
      [2.6, -1.4],
      [2.6, 0],
      [0, 0],
    ],
    40,
  );
  grommet.translate(MOTOR_X, MOTOR_Y, MOTOR_BACK);
  kit.add(plastic(0x222224, 0.85), grommet);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const inlet = cylinderZ(0.9, 0.1, 16);
    inlet.translate(MOTOR_X + Math.cos(a) * 6.6, MOTOR_Y + Math.sin(a) * 6.6, MOTOR_BACK + 27.62);
    kit.add(cavity(), inlet);
  }
  kit.into(g, cache, 'motor:pump', 'can');
  // The smoky front chamber, through which the impeller shows.
  g.add(
    mesh(
      cache.part('motor:pump:chamber', () => {
        const c = latheZ([
          [0, 0],
          [r - 0.6, 0],
          [r - 0.6, 3],
          [r - 1.6, 4],
          [0, 4],
        ]);
        c.translate(MOTOR_X, MOTOR_Y, MOTOR_BACK + 23.6);
        return c;
      }),
      translucent(0x2a2e33, 0.62),
      'chamber',
    ),
  );
  const rotor = new Group();
  rotor.name = 'motor-rotor';
  rotor.position.set(MOTOR_X, MOTOR_Y, MOTOR_BACK + 25.4);
  const imp = new Kit();
  imp.add(plastic(0xe9e6dc, 0.4), cylinderZ(2, 1.6, 24));
  for (let i = 0; i < 6; i++) {
    const vane = box(0.7, 5.6, 1.2);
    vane.translate(0, 1.6, 0);
    vane.rotateZ((i / 6) * Math.PI * 2);
    imp.add(i === 0 ? plastic(0xf2a516, 0.4) : plastic(0xe9e6dc, 0.4), vane);
  }
  imp.into(rotor, cache, 'motor:pump:impeller', 'impeller');
  g.add(rotor);
  return { tabs: { dx: 0.8, dy: 0 }, top: r, front: MOTOR_BACK + 24, joints: false };
}

/** A coin vibration motor: a sealed nickel disc with its adhesive back. */
function coinMotor(g: Group, cache: GeometryCache) {
  const kit = new Kit();
  const r = 5;
  const cy = MOTOR_Y + 5;
  const can = latheZ([
    [0, 0],
    [r - 0.3, 0],
    [r, 0.3],
    [r, 2.4],
    [r - 0.4, 2.8],
    [0, 2.8],
  ]);
  can.translate(MOTOR_X, cy, MOTOR_BACK + 0.6);
  kit.add(nickel(), can);
  // A 10 × 2.7 mm (1027) coin: the rolled rim of its lid, the adhesive foam
  // on its back, and the polyimide tab the leads are soldered to.
  const rim = new TorusGeometry(r - 0.15, 0.16, 8, 64);
  rim.translate(MOTOR_X, cy, MOTOR_BACK + 3.25);
  kit.add(nickel(), rim);
  const foam = cylinderZ(r - 0.1, 0.6, 48);
  foam.translate(MOTOR_X, cy, MOTOR_BACK + 0.3);
  kit.add(plastic(0xf1efe8, 0.9), foam);
  const fpc = roundedBox(4.4, 4.6, 0.12, 0.8, 0.02);
  fpc.translate(MOTOR_X, cy + r - 2, MOTOR_BACK + 0.4);
  kit.add(plastic(0xc8861e, 0.35), fpc);
  for (const side of [-1, 1]) {
    const pad = roundedBox(1.3, 1.4, 0.05, 0.3, 0.01);
    pad.translate(MOTOR_X + side * 1.2, cy + r + 0.8, MOTOR_BACK + 0.32);
    kit.add(metal(0xc98b55, 0.3), pad);
  }
  kit.into(g, cache, 'motor:coin', 'can');
  // The eccentric mass is sealed inside; the rotor turns out of sight.
  const rotor = new Group();
  rotor.name = 'motor-rotor';
  rotor.position.set(MOTOR_X, cy, MOTOR_BACK + 2);
  g.add(rotor);
  return { tabs: { dx: 1.2, dy: 5 + r + 1.5 }, top: r + 6, front: MOTOR_BACK + 3.4 };
}

/** A cylinder vibration motor: a small can with a brass half-moon weight on its shaft. */
function cylinderVibration(g: Group, cache: GeometryCache) {
  const kit = new Kit();
  // A 6 × 12 mm vibration motor: its can, end cap, terminals, a 0.8 mm shaft.
  const r = 3;
  const len = 12;
  const cy = MOTOR_Y + 4;
  const can = latheZ([
    [0, 0],
    [r - 0.4, 0],
    [r, 0.4],
    [r, len - 0.4],
    [r - 0.4, len],
    [0, len],
  ]);
  can.translate(MOTOR_X, cy, MOTOR_BACK);
  kit.add(nickel(), can);
  const cap = cylinderZ(r - 0.2, 1, 32);
  cap.translate(MOTOR_X, cy, MOTOR_BACK - 0.3);
  kit.add(moulded(0x1a1a1c, 0.5), cap);
  endBell(kit, {
    flat: r,
    can: 0.3,
    bell: 0.5,
    tabs: { dx: 1.2, dy: 4 + 1.6 },
    boss: 0.9,
    tab: { w: 1, h: 1.4 },
    colour: 0x1a1a1c,
    axis: cy,
  });
  const front = latheZ(
    [
      [0, 0],
      [1.1, 0],
      [1.1, 0.5],
      [0.8, 0.7],
      [0, 0.7],
    ],
    32,
  );
  front.translate(MOTOR_X, cy, MOTOR_BACK + len);
  kit.add(nickel(), front);
  const shaft = cylinderZ(0.4, 2.5, 16);
  shaft.translate(MOTOR_X, cy, MOTOR_BACK + len + 1.2);
  kit.add(metal(0xe0e3e6, 0.15), shaft);
  kit.into(g, cache, 'motor:cylinder', 'can');
  const rotor = new Group();
  rotor.name = 'motor-rotor';
  rotor.position.set(MOTOR_X, cy, MOTOR_BACK + len + 2.4);
  const half = new Shape();
  half.absarc(0, 0, 2.6, 0, Math.PI, false);
  half.closePath();
  rotor.add(
    mesh(
      cache.part('motor:cylinder:weight', () => prism(half, 3, 0.25)),
      metal(0xcfa75a, 0.28),
      'weight',
    ),
  );
  g.add(rotor);
  return { tabs: { dx: 1.2, dy: 4 + 1.6 }, top: r + 5, front: MOTOR_BACK + len + 5 };
}

const motorBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const look =
    def.id === 'gear-motor'
      ? gearMotor(g, cache)
      : def.id === 'mini-fan'
        ? fan(g, cache)
        : def.id === 'water-pump'
          ? pump(g, cache)
          : def.id === 'vibration-motor'
            ? coinMotor(g, cache)
            : def.id === 'vibration-motor-cylinder'
              ? cylinderVibration(g, cache)
              : hobbyMotor(g, cache);
  motorLeads(g, cache, def.id, look);
  g.add(directionArrow(cache, look));
  return g;
};

// ---------------------------------------------------------------------------
// Relay
// ---------------------------------------------------------------------------

/** The armature's tilt (radians) when the coil is energised. */
export const RELAY_PULLED_IN = -0.22;

/** A sealed SRD-style relay (#309): see `switches.ts`. */
const relayBuilder: Builder = (cache, settings, def) => relayModel(cache, settings, def);

// ---------------------------------------------------------------------------
// Buzzers
// ---------------------------------------------------------------------------

/**
 * The buzzers' bodies from their drawings (mm): 12 × 9.5 active (sealed,
 * with the wash label over the port) and 12 × 8.5 passive (open bottom), a
 * 12 × 9.5 magnetic transducer and a 9 × 5.5 mini piezo; leads 7.6 apart
 * (TMB12A05 and similar).
 */
const BUZZERS: Readonly<
  Record<string, { readonly d: number; readonly h: number; readonly volts?: string }>
> = {
  'active-buzzer': { d: 12, h: 9.5, volts: '5V' },
  'active-buzzer-12v': { d: 12, h: 9.5, volts: '12V' },
  'active-buzzer-3v': { d: 12, h: 9.5, volts: '3V' },
  'passive-buzzer': { d: 12, h: 8.5 },
  'magnetic-buzzer': { d: 12, h: 9.5 },
  'mini-piezo-buzzer': { d: 9, h: 5.5 },
};

/**
 * A buzzer standing on its leads: the moulded can (sealed and potted for
 * an active one, open underneath showing its board for a passive one), the
 * sound port, and on an active one the removable wash label.
 */
const buzzerBuilder: Builder = (cache, _settings, def) => {
  const active = def.geometry.params?.active === true;
  const size = BUZZERS[def.id] ?? (active ? BUZZERS['active-buzzer']! : BUZZERS['passive-buzzer']!);
  const g = new Group();
  const x = 1.5 * P;
  const r = size.d / 2;
  // Active: on three 0.4 mm feet; passive: its rim on 0.3 mm of lead shoulder.
  const lift = active ? 0.4 : 0.3;
  g.add(straightLead(cache, 0, 0, lift + 1, 'buzzer:pin'));
  g.add(straightLead(cache, 3 * P, 0, lift + 1, 'buzzer:pin'));
  const kit = new Kit();
  buzzerCan(kit, { d: size.d, h: size.h, active, port: size.d < 10 ? 1.8 : 2.5 }, { x, y: lift });
  if (!active) {
    // Under the open bottom: the leads' solder joints on the board.
    for (const lx of [0, 3 * P]) solderBlob(kit, 0.75, 0.35, { x: lx, y: lift + 0.4, z: 0 });
  }
  kit.into(g, cache, `buzzer:${def.id}`, 'body');
  const top = lift + size.h;
  if (active) {
    const code = lotCode(def.id);
    const label = sticker(
      `buzzer:${def.id}`,
      [
        ['REMOVE SEAL', 1.05, 800],
        ['AFTER WASHING', 1.05, 800],
        [`${size.volts ?? ''} ${code.date}`, 0.8, 600],
      ],
      { w: size.d - 2.2, h: size.d - 2.2 },
      { x, y: top + 0.2, z: 0 },
      { bg: '#f3f1ea', fg: '#202020', facing: 'up', radius: size.d },
    );
    if (label) g.add(label);
  }
  // The + moulded beside the positive lead.
  const plus = print(
    `buzzer:plus:${size.d}:${active}`,
    [{ text: '+', size: 1.6, weight: 700 }],
    1.8,
    1.8,
    { x: x - r * 0.68, y: top + 0.01, z: -r * 0.3 },
    '#5a5a5e',
  );
  if (plus) g.add(plus);
  return g;
};

export const ACTUATOR_BUILDERS: Readonly<Record<string, Builder>> = {
  dcMotor: motorBuilder,
  relay: relayBuilder,
  buzzer: buzzerBuilder,
};
