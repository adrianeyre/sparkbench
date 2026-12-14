import {
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  MeshBasicNodeMaterial,
  PlaneGeometry,
  Shape,
  Vector2,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import { texture, uv } from 'three/tsl';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import {
  brushed,
  cavity,
  ceramic,
  goldPlate,
  metal,
  moulded,
  nickel,
  plastic,
  printed,
  tin,
} from '../materials';
import { SILK, modulePcb, mountingHole, pcbPrint, silkText, solderJoint } from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, canvasTexture, cylinderY, mesh } from './helpers';
import { marking } from './marking';
import {
  cellCoat,
  chip,
  copperArt,
  dippedBead,
  flatDisc,
  GL55,
  gl55,
  gullPackage,
  hc49,
  Kit,
  lotCode,
  outlineSlab,
  packageMarking,
  type Place,
  reedCapsule,
  roundedBox,
  servoCase,
  type ServoCase,
  sticker,
} from './parts';

/**
 * Procedural models for the servo, the sensors and the function generator
 * (#63, #72, #73, #75), modelled on the real parts. Parts that react during
 * a Run carry named children the scene controller moves: `servo-arm`
 * (rotates), `stimulus-prop` (a magnet or obstacle, moved to the Stimulus
 * distance), `ldr-face` and `thermistor-bead` (tinted by light and
 * temperature).
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;

/** Along z: a cylinder lying front to back, centred on the origin. */
function cylinderZ(radius: number, length: number, segments = 24) {
  const g = new CylinderGeometry(radius, radius, length, segments);
  g.rotateX(Math.PI / 2);
  return g;
}

/** A lathe profile [radius, height] turned about y. */
function lathe(points: readonly (readonly [number, number])[], segments = 48): BufferGeometry {
  return new LatheGeometry(
    points.map(([r, y]) => new Vector2(r, y)),
    segments,
  );
}

/** A rounded box standing on y = 0 turned to stand out of a front face along +z from z = 0. */
function faceBox(w: number, h: number, depth: number, r = 0.4): BufferGeometry {
  const g = roundedBox(w, depth, h, r, Math.min(0.25, depth / 3));
  g.rotateX(Math.PI / 2);
  return g;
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

/** How a Stimulus prop maps a value to a position: z = origin + value × scale (mm). */
export interface PropAxis {
  readonly stimulus: string;
  readonly origin: number;
  readonly scale: number;
  readonly min: number;
}

/**
 * A nickel-plated neodymium block magnet (10 × 5 × 3 mm, a stock size) to
 * bring near a reed switch or Hall sensor: its north half carries a small
 * etched N, as suppliers mark the pole.
 */
function magnetProp(cache: GeometryCache, x: number, y: number): Object3D {
  const prop = new Group();
  prop.name = 'stimulus-prop';
  const axis: PropAxis = { stimulus: 'magnetDistance', origin: 0, scale: 1, min: 3 };
  prop.userData.axis = axis;
  prop.position.set(x, y, 50);
  for (const [name, side] of [
    ['magnet-north', -1],
    ['magnet-south', 1],
  ] as const) {
    prop.add(
      mesh(
        cache.part(`magnet:block:${name}`, () => {
          // Each half of the block, its outer corners softly chamfered like a plated magnet's.
          const g = roundedBox(5, 3, 5, 0.25, 0.2);
          g.translate(side * 2.5, -1.5, 0);
          return g;
        }),
        nickel(),
        name,
      ),
    );
  }
  const letter = marking(
    'magnet:n',
    ['N'],
    { w: 1.6, h: 1.6 },
    { x: -2.6, y: 1.52, z: 0 },
    { colour: 'rgba(70,72,76,0.85)' },
  );
  if (letter) prop.add(letter);
  return prop;
}

// ---------------------------------------------------------------------------
// Servo
// ---------------------------------------------------------------------------

const SERVO_Z = 38;
/** The case's bottom, below the board top (the servo stands on the Bench). */
const SERVO_Y = -9;

/**
 * The three servos' cases (mm), from their drawings: the SG90 (22.2 × 11.8,
 * 22.7 to the top cover, 31 to the spline's top, 32.2 across the tabs, holes
 * 27.5 apart), the MG90S (22.8 × 12.2 × 28.5, tabs 32.5) and the MG996R
 * (40.7 × 19.7 × 42.9, tabs 53.6, holes 49.5 × 10, 25-tooth spline).
 */
const SERVOS: Readonly<
  Record<
    string,
    {
      readonly body: ServoCase;
      readonly label: readonly (readonly [string, number, number?])[];
      readonly sticker: string;
      readonly ink: string;
      readonly horn: number;
    }
  >
> = {
  servo: {
    body: {
      l: 22.2,
      w: 11.8,
      h: 22.7,
      bottom: 3.6,
      lid: 4.3,
      tabAt: 15.9,
      tab: 2.5,
      span: 32.2,
      holes: 27.5,
      shaft: 5.2,
      tower: 5.9,
      towerH: 4.3,
      spline: 4.8,
      splineH: 4,
      colour: 0x1f5fc8,
    },
    label: [
      ['SG90', 2.6, 800],
      ['9g MICRO SERVO', 1.25, 600],
    ],
    sticker: '#f2f2ee',
    ink: '#1d2a44',
    horn: 15.5,
  },
  'micro-servo-mg90s': {
    body: {
      l: 22.8,
      w: 12.2,
      h: 22.5,
      bottom: 3.6,
      lid: 4.1,
      tabAt: 15.9,
      tab: 2.5,
      span: 32.5,
      holes: 27.8,
      shaft: 5.5,
      tower: 6.1,
      towerH: 2.8,
      spline: 4.8,
      splineH: 3.2,
      colour: 0x1a1a1c,
    },
    label: [
      ['MG90S', 2.4, 800],
      ['METAL GEAR', 1.25, 600],
    ],
    sticker: '#c9a24a',
    ink: '#141414',
    horn: 15.5,
  },
  'servo-mg996r': {
    body: {
      l: 40.7,
      w: 19.7,
      h: 37,
      bottom: 6,
      lid: 7.9,
      tabAt: 26.6,
      tab: 2.5,
      span: 53.6,
      holes: 49.5,
      pairs: 10,
      shaft: 10.35,
      tower: 9.85,
      towerH: 2.6,
      spline: 5.9,
      splineH: 3.3,
      colour: 0x161618,
    },
    label: [
      ['MG996R', 3.6, 800],
      ['HIGH TORQUE · METAL GEAR', 1.5, 600],
      ['4.8–7.2 V', 1.5, 600],
    ],
    sticker: '#d6d8dc',
    ink: '#141414',
    horn: 22,
  },
};

/**
 * A hobby servo on the Bench (SG90, MG90S or MG996R by id): its case with
 * the split lines, case screws, tabs and label; the splined output with a
 * horn on it (`servo-arm`, turned by the scene); and its three-wire ribbon,
 * through a moulded strain relief at the end, to a black three-pin plug.
 */
const servoBuilder: Builder = (cache, _settings, def) => {
  const look = SERVOS[def.id] ?? SERVOS.servo!;
  const c = look.body;
  const g = new Group();
  const key = `servo:${def.id in SERVOS ? def.id : 'servo'}`;
  // The case's middle (x), so the output shaft sits a little right of the plug's middle.
  const bx = P + 6 - c.shaft + (c.l > 30 ? 6 : 0);
  // Three header pins in a black Dupont housing.
  for (let i = 0; i < 3; i += 1) g.add(straightLead(cache, i * P, 0, 2.5, 'servo:pin'));
  const housing = new Kit();
  const shell = roundedBox(3 * P - 0.1, 5.2, 2.6, 0.25, 0.15);
  shell.translate(P, 0.6, 0);
  const latch = roundedBox(3, 2.2, 0.5, 0.15, 0.1);
  latch.translate(P, 2.4, 1.45);
  housing.add(moulded(0x18181a, 0.5), shell).add(moulded(0x18181a, 0.5), latch);
  for (let i = 0; i < 3; i++) {
    const window_ = box(0.9, 1.2, 0.05);
    window_.translate(i * P, 3.6, 1.31);
    housing.add(cavity(), window_);
  }
  housing.into(g, cache, 'servo:connector', 'connector');
  const body = new Kit();
  const top = servoCase(body, c, { x: bx, y: SERVO_Y, z: SERVO_Z });
  // The strain relief where the ribbon leaves the end of the middle case.
  const exitX = bx - c.l / 2;
  const exitY = SERVO_Y + c.bottom + 1.6;
  const boot = roundedBox(3.2, 2.2, Math.min(6, c.w * 0.45), 0.5, 0.3);
  boot.translate(exitX - 1.2, exitY - 1.1, SERVO_Z);
  body.add(plastic(c.colour, 0.32), boot);
  body.into(g, cache, `${key}:body`, 'body');
  // Brown (GND), red (V+) and orange (signal): a bonded ribbon from the boot to the plug.
  const colours = [0x5d3a2a, 0xc62828, 0xef8a17];
  colours.forEach((hex, i) => {
    const dz = (i - 1) * 1.05;
    g.add(
      mesh(
        cache.part(`${key}:wire:${i}`, () =>
          bentLeg(
            [
              [i * P, 5.4, 0],
              [i * P * 0.7 + P * 0.3, 8.5, 3],
              [exitX - 9 + dz * 0.3, exitY + 3, SERVO_Z - 16],
              [exitX - 6, exitY + 0.4, SERVO_Z + dz - 3],
              [exitX - 2.6, exitY, SERVO_Z + dz],
            ],
            0.5,
          ),
        ),
        plastic(hex, 0.38),
        `wire-${i}`,
      ),
    );
  });
  // The label on the front of the middle case.
  const labelH = Math.min(c.tabAt - c.bottom - 1.2, c.l > 30 ? 13 : 8.5);
  const text = sticker(
    key,
    look.label,
    { w: c.l - 3, h: labelH },
    { x: bx, y: SERVO_Y + c.bottom + 0.6 + labelH / 2, z: SERVO_Z + c.w / 2 + 0.03 },
    { bg: look.sticker, fg: look.ink },
  );
  if (text) g.add(text);
  // The horn on the spline turns about it: 0° points along +x, 90° to the back, 180° along −x.
  const shaftX = bx + c.shaft;
  const arm = new Group();
  arm.name = 'servo-arm';
  arm.position.set(shaftX, top - 1.6, SERVO_Z);
  const horn = new Kit();
  const nylon = plastic(0xf6f6f2, 0.42);
  const reach = look.horn;
  const hubR = c.spline / 2 + 1.1;
  const outline = new Shape();
  outline.moveTo(0, -hubR + 0.2);
  outline.lineTo(reach, -1.9);
  outline.absarc(reach, 0, 1.9, -Math.PI / 2, Math.PI / 2, false);
  outline.lineTo(0, hubR - 0.2);
  outline.absarc(0, 0, hubR - 0.2, Math.PI / 2, Math.PI * 1.5, false);
  const plate = new ExtrudeGeometry(outline, {
    depth: 1.2,
    bevelEnabled: true,
    bevelThickness: 0.2,
    bevelSize: 0.2,
    bevelSegments: 2,
    curveSegments: 24,
  });
  plate.rotateX(-Math.PI / 2);
  plate.translate(0, 1.6, 0);
  // The hub round the spline, its moulding draft and a rib down the arm.
  const hub = lathe(
    [
      [c.spline / 2 + 0.05, 0],
      [hubR + 0.2, 0],
      [hubR, 3.2],
      [(c.spline / 2) * 0.5, 3.2],
      [(c.spline / 2) * 0.5, 2.6],
      [c.spline / 2 + 0.05, 2.6],
      [c.spline / 2 + 0.05, 0],
    ],
    48,
  );
  const rib = roundedBox(reach - hubR - 1, 0.6, 1, 0.3, 0.2);
  rib.translate((reach + hubR - 1) / 2, 3, 0);
  horn.add(nylon, plate).add(nylon, hub).add(nylon, rib);
  for (let i = 0; i < 5; i++) {
    const hole = cylinderY(0.42, 0.04, 16);
    hole.translate(reach - i * 2.2, 3.02, 0);
    horn.add(cavity(), hole);
  }
  // The horn screw: a pan head with its cross recess.
  const screw = lathe(
    [
      [0, 0],
      [1.3, 0],
      [1.25, 0.3],
      [0.9, 0.65],
      [0, 0.7],
    ],
    24,
  );
  screw.translate(0, 3.2, 0);
  horn.add(nickel(), screw);
  for (const turn of [0, Math.PI / 2]) {
    const slot = box(1.7, 0.06, 0.3);
    slot.rotateY(turn);
    slot.translate(0, 3.86, 0);
    horn.add(cavity(), slot);
  }
  horn.into(arm, cache, `${key}:horn`, 'arm');
  g.add(arm);
  return g;
};

// ---------------------------------------------------------------------------
// Sensors
// ---------------------------------------------------------------------------

/** Comb fingers per GL55 type: more fingers make the longer, narrower track of a darker-resistance cell. */
const GL55_FINGERS: Readonly<Record<string, number>> = { 'ldr-gl5516': 5, 'ldr-gl5539': 9 };

/**
 * A GL55-series 5 mm photoresistor (GL5516, GL5528, GL5539): the white
 * ceramic body, its orange CdS face between two silvered comb electrodes, a
 * clear epoxy coat and the lead heads, on Ø0.5 leads 3.4 mm apart that kink
 * out to the Holes (sizes: `GL55` in the parts kit).
 */
const ldrBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const fingers = GL55_FINGERS[def.id] ?? 7;
  const y0 = 4;
  for (const [x, dir] of [
    [0, 1],
    [2 * P, -1],
  ] as const) {
    const xe = P - dir * (GL55.leadPitch / 2);
    g.add(
      mesh(
        cache.part(`ldr:lead:${x}`, () =>
          bentLeg(
            [
              [x, D, 0],
              [x, 0.5, 0],
              [x + (xe - x) * 0.5, 1.5, 0],
              [xe, 2.5, 0],
              [xe, y0 + 0.3, 0],
            ],
            GL55.leadRadius,
          ),
        ),
        tin(),
        'leg',
      ),
    );
  }
  const piece = (part: keyof ReturnType<typeof gl55>) =>
    cache.part(`ldr:${part}:${fingers}`, () => {
      const geo = gl55(fingers)[part];
      geo.translate(P, y0, 0);
      return geo;
    });
  g.add(mesh(piece('body'), ceramic(0xf1ece0), 'body'));
  g.add(mesh(piece('face'), plastic(0xc8501c, 0.42), 'ldr-face'));
  g.add(mesh(piece('electrodes'), metal(0xd4d6d8, 0.38), 'track'));
  // The clear coat answers a drag like the body under it, and a press on the
  // face goes through it to the track.
  const coat = mesh(piece('coat'), cellCoat(), 'body');
  coat.userData.pickThrough = true;
  g.add(coat);
  return g;
};

/**
 * Each thermistor as its real part: MF52 dipped-epoxy beads (10 kΩ: Cantherm
 * A2, D 3.0 × T 2.5, Ø0.45 legs 2.2 apart; 4.7 kΩ: style A, D 3.8 × T 2.5,
 * Ø0.5 legs 2.5 apart), an MF58 glass DO-35 bead (100 kΩ, Ø1.9 × 3.8) and a
 * KTY81-110 silicon PTC in SOD70 (NXP: 4.6 × 5.1 × 3.9, legs 2.54 apart).
 */
const MF52: Readonly<
  Record<string, { d: number; t: number; lead: number; spread: number; neck: number }>
> = {
  thermistor: { d: 3, t: 2.5, lead: 0.225, spread: 2.2, neck: 1.5 },
  'ntc-thermistor-4k7': { d: 3.8, t: 2.5, lead: 0.25, spread: 2.5, neck: 2.2 },
};

const thermistorBuilder: Builder = (cache, _settings, def) => {
  if (def.id === 'ptc-thermistor') return sod70Thermistor(cache, def);
  if (def.id === 'ntc-thermistor-100k') return glassThermistor(cache);
  const g = new Group();
  const p = MF52[def.id] ?? MF52.thermistor!;
  const y0 = 4.2;
  for (const [x, dir] of [
    [0, 1],
    [2 * P, -1],
  ] as const) {
    const xe = P - dir * (p.spread / 2);
    g.add(
      mesh(
        cache.part(`thermistor:leg:${def.id}:${x}`, () =>
          bentLeg(
            [
              [x, D, 0],
              [x, 0.6, 0],
              [x + (xe - x) * 0.5, 1.9, 0],
              [xe, 3.1, 0],
              [xe, y0 + p.neck + p.d * 0.6, 0],
            ],
            p.lead,
          ),
        ),
        tin(),
        'leg',
      ),
    );
  }
  g.add(
    mesh(
      cache.part(`thermistor:bead:${def.id}`, () => {
        const geo = dippedBead(p);
        geo.translate(P, y0, 0);
        return geo;
      }),
      moulded(0x131315, 0.2),
      'thermistor-bead',
    ),
  );
  return g;
};

/** The MF58 glass bead: a clear DO-35 tube round the dark thermistor chip between dumet slugs. */
function glassThermistor(cache: GeometryCache): Object3D {
  const g = new Group();
  const len = 3.8;
  const r = 0.95;
  const y = 2.4;
  const kit = new Kit();
  const tube = lathe(
    [
      [0.26, -len / 2],
      [0.7, -len / 2 + 0.12],
      [r, -len / 2 + 0.45],
      [r, len / 2 - 0.45],
      [0.7, len / 2 - 0.12],
      [0.26, len / 2],
    ],
    32,
  );
  tube.rotateZ(Math.PI / 2);
  tube.translate(P, y, 0);
  kit.add(cellCoat(), tube);
  for (const side of [-1, 1]) {
    // A dumet slug sealed into each end, red-copper clad.
    const slug = lathe(
      [
        [0, 0],
        [0.6, 0],
        [0.6, 1.05],
        [0, 1.05],
      ],
      24,
    );
    slug.rotateZ((side * Math.PI) / 2);
    slug.translate(P + side * (len / 2 - 0.1), y, 0);
    kit.add(metal(0x8a4a2c, 0.42), slug);
  }
  kit.into(g, cache, 'thermistor:mf58', 'body');
  g.add(
    mesh(
      cache.part('thermistor:mf58:chip', () => {
        const chipGeo = roundedBox(0.9, 0.7, 0.7, 0.12, 0.08);
        chipGeo.translate(P, y - 0.35, 0);
        return chipGeo;
      }),
      moulded(0x1d1a18, 0.4),
      'thermistor-bead',
    ),
  );
  for (const x of [0, 2 * P])
    g.add(
      mesh(
        cache.part(`thermistor:mf58:leg:${x}`, () => {
          const dir = x < P ? 1 : -1;
          const end = P - dir * (len / 2 - 0.05);
          return bentLeg(
            [
              [x, D, 0],
              [x, y - 1.3, 0],
              [x + dir * 0.15, y - 0.35, 0],
              [x + dir * 0.55, y, 0],
              [end, y, 0],
            ],
            0.25,
          );
        }),
        tin(),
        'leg',
      ),
    );
  return g;
}

/**
 * A D-section single-ended package outline (TO-92 family) seen from above: a
 * round back and a flat front face `front` mm ahead of the round's centre,
 * centred front to back.
 */
function dSection(w: number, t: number): [number, number][] {
  const r = w / 2;
  const front = t - r;
  return flatDisc(r, r, 96).map(([x, y]) => [x, Math.max(-front, y) - (r - front) / 2]);
}

/** A KTY81-110 silicon PTC in its SOD70 body, marked with its type and date code. */
function sod70Thermistor(cache: GeometryCache, def: ComponentDefinition): Object3D {
  const g = new Group();
  const w = 4.6;
  const h = 5.1;
  const t = 3.9;
  const y0 = 3.2;
  g.add(
    mesh(
      cache.part('thermistor:sod70', () => {
        const geo = outlineSlab(dSection(w, t), h, 0.12);
        geo.translate(P, y0, 0);
        return geo;
      }),
      moulded(0x1b1b1d, 0.5),
      'thermistor-bead',
    ),
  );
  const lot = lotCode(def.id);
  const text = packageMarking(
    'kty81',
    ['KTY81', '110', lot.date],
    { w: 3.4, d: 3.4 },
    { x: P, y: y0 + h / 2, z: t / 2 + 0.02 },
    { facing: 'front' },
  );
  if (text) g.add(text);
  for (const [x, dir] of [
    [0, 1],
    [2 * P, -1],
  ] as const) {
    const xe = P - dir * 1.27;
    g.add(
      mesh(
        cache.part(`thermistor:sod70:leg:${x}`, () =>
          bentLeg(
            [
              [x, D, 0],
              [x, 0.5, 0],
              [x + (xe - x) * 0.5, 1.4, 0],
              [xe, 2.3, 0],
              [xe, y0 + 0.4, 0],
            ],
            0.22,
          ),
        ),
        tin(),
        'leg',
      ),
    );
  }
  return g;
}

/** The reed capsule: 2 × 14 mm glass (as the MKA-14 series) on Ø0.5 leads. */
const REED = { len: 14, dia: 2, y: 3.4 } as const;

/**
 * A glass reed switch: the 2 × 14 mm capsule with its overlapping reeds,
 * held over the Board by its leads, which leave the glass ends and loop back
 * down into the Holes. The magnetic door switch is the white two-part
 * surface contact instead, with the magnet half as its prop.
 */
const reedSwitchBuilder: Builder = (cache, _settings, def) => {
  if (def.id === 'magnetic-door-switch') return doorSwitch(cache);
  const g = new Group();
  const cx = 2 * P;
  const kit = new Kit();
  reedCapsule(kit, { len: REED.len, dia: REED.dia }, { x: cx, y: REED.y });
  kit.into(g, cache, 'reed:capsule', 'glass');
  const h = REED.len / 2;
  for (const [x, dir] of [
    [0, -1],
    [4 * P, 1],
  ] as const) {
    const end = cx + dir * h;
    g.add(
      mesh(
        cache.part(`reed:leg:${x}`, () =>
          bentLeg(
            [
              [x, D, 0],
              [x, 0.4, 0],
              [x + dir * 0.9, 1.4, 0],
              [end + dir * 0.9, 2.4, 0],
              [end + dir * 0.75, REED.y - 0.1, 0],
              [end + dir * 0.2, REED.y, 0],
              [end - dir * 0.6, REED.y, 0],
            ],
            0.25,
          ),
        ),
        tin(),
        'leg',
      ),
    );
  }
  g.add(magnetProp(cache, cx, REED.y + 1.5));
  return g;
};

/**
 * An MC-38-style surface door contact (27.5 × 13.6 × 9 mm halves, M3 screw
 * lugs 18.2 mm apart): the white switch half on its two leads, and the white
 * magnet half as the prop.
 */
function doorSwitch(cache: GeometryCache): Object3D {
  const g = new Group();
  const cx = 2 * P;
  const L = 27.5;
  const W = 13.6;
  const H = 9;
  const y0 = 3;
  // The switch half sits just in front of its two Holes (+z, towards the magnet
  // half), clear of the strips behind them, its reed's leads running back into them.
  const sz = W / 2 + 1.8;
  const white = plastic(0xf1efe9, 0.5);
  const half = (kit: Kit, at: Place) => {
    // A tall rounded body on a thin flange whose ends carry the screw lugs.
    const flange = roundedBox(L, 1.4, W, 2.2, 0.3);
    kit.add(white, flange, at);
    const body = roundedBox(14, H, W - 0.6, 1.6, 0.8);
    kit.add(white, body, at);
    for (const side of [-1, 1]) {
      const hole = cylinderY(1.6, 0.06, 32);
      hole.translate(side * 9.1, 1.4, 0);
      kit.add(cavity(), hole, at);
      const sink = cylinderY(2.8, 0.05, 32, 1.7);
      sink.translate(side * 9.1, 1.36, 0);
      kit.add(moulded(0xdedbd2, 0.6), sink, at);
    }
  };
  const sw = new Kit();
  half(sw, { x: cx, y: y0, z: sz });
  // The reed's two leads leave the switch half's underside through a sealed boss.
  const boss = roundedBox(8, 0.8, 3.4, 0.8, 0.3);
  boss.translate(cx, y0 - 0.8, sz);
  sw.add(moulded(0xdedbd2, 0.55), boss);
  sw.into(g, cache, 'door:switch', 'body');
  for (const x of [0, 4 * P])
    g.add(
      mesh(
        cache.part(`door:leg:${x}`, () => {
          const xe = cx + (x < cx ? -2.54 : 2.54);
          return bentLeg(
            [
              [x, D, 0],
              [x, 0.4, 0],
              [x + (xe - x) * 0.5, 1.4, sz * 0.5],
              [xe, 2.2, sz],
              [xe, y0 - 0.3, sz],
            ],
            0.3,
          );
        }),
        tin(),
        'leg',
      ),
    );
  // The magnet half: the same white case, its two halves named for the drag.
  const prop = new Group();
  prop.name = 'stimulus-prop';
  const axis: PropAxis = {
    stimulus: 'magnetDistance',
    origin: W + sz,
    scale: 1,
    min: W + sz + 0.5,
  };
  prop.userData.axis = axis;
  prop.position.set(cx, y0, 50 + sz);
  for (const [name, side] of [
    ['magnet-north', -1],
    ['magnet-south', 1],
  ] as const) {
    const m = new Kit();
    const flange = roundedBox(L / 2, 1.4, W, 2.2, 0.3);
    flange.translate(side * (L / 4), 0, 0);
    m.add(white, flange);
    if (side < 0) m.add(white, roundedBox(14, H, W - 0.6, 1.6, 0.8));
    const hole = cylinderY(1.6, 0.06, 32);
    hole.translate(side * 9.1, 1.4, 0);
    m.add(cavity(), hole);
    for (const mm of m.meshes(cache, `door:magnet:${name}`, name)) prop.add(mm);
  }
  g.add(prop);
  return g;
}

/** TO-92S (UA) Hall sensor body: 4.06 × 3.05 × 1.5 mm with chamfered front corners (TDK TO92UA drawing). */
const TO92S = { w: 4.06, h: 3.05, t: 1.5, chamfer: 0.55, pitch: 1.27 } as const;

/** A 3144-type Hall-effect switch in TO-92S: the flat body, its marking and date code, on three jogged legs. */
const hallSensorBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const y0 = 3.4;
  for (let i = 0; i < 3; i += 1) {
    const x = i * P;
    const xe = P + (i - 1) * TO92S.pitch;
    g.add(
      mesh(
        cache.part(`hall:leg:${i}`, () =>
          bentLeg(
            i === 1
              ? [
                  [x, D, 0],
                  [x, y0 / 2, 0],
                  [x, y0 + 0.3, 0],
                ]
              : [
                  [x, D, 0],
                  [x, 0.5, 0],
                  [x + (xe - x) * 0.5, 1.4, 0],
                  [xe, 2.3, 0],
                  [xe, y0 + 0.3, 0],
                ],
            0.21,
          ),
        ),
        tin(),
        'leg',
      ),
    );
  }
  g.add(
    mesh(
      cache.part('hall:body', () => {
        // Seen from above; the front (+z) is the outline's −y.
        const hw = TO92S.w / 2;
        const ht = TO92S.t / 2;
        const c = TO92S.chamfer;
        const geo = outlineSlab(
          [
            [-hw, ht],
            [hw, ht],
            [hw, -ht + c],
            [hw - c, -ht],
            [-hw + c, -ht],
            [-hw, -ht + c],
          ],
          TO92S.h,
          0.06,
        );
        geo.translate(P, y0, 0);
        return geo;
      }),
      moulded(0x1e1f22, 0.5),
      'body',
    ),
  );
  const lot = lotCode(def.id);
  const text = packageMarking(
    'hall',
    ['44E', lot.date],
    { w: TO92S.w - 2 * TO92S.chamfer, d: 2.2 },
    { x: P, y: y0 + TO92S.h / 2 + 0.1, z: TO92S.t / 2 + 0.01 },
    { facing: 'front' },
  );
  if (text) g.add(text);
  g.add(magnetProp(cache, P, y0 + TO92S.h / 2 + 1.5));
  return g;
};

const ULTRASONIC_FRONT = 6;

/**
 * An acoustic grille: a fine stainless square weave (canvas texture) with
 * the dark felt behind showing through its holes.
 */
function wovenMesh(key: string): Object3D | null {
  const tex = canvasTexture(512, 512, (ctx) => {
    ctx.fillStyle = '#16171a';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i <= 512; i += 6) {
      // Each wire shaded across its width, over and under at every crossing.
      for (const [dx, a] of [
        [0, 0.75],
        [1.2, 0.5],
        [-1.2, 0.35],
      ] as const) {
        ctx.strokeStyle = `rgba(196,200,206,${a})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(i + dx, 0);
        ctx.lineTo(i + dx, 512);
        ctx.moveTo(0, i + dx);
        ctx.lineTo(512, i + dx);
        ctx.stroke();
      }
    }
  });
  if (!tex) return null;
  const disc = new CircleGeometry(6.6, 64);
  return mesh(disc, printed(tex, `woven:${key}`), 'mesh');
}

/** HC-SR04 sizes: a 45 × 20 mm board, Ø16 transducers 26 mm apart standing 12 mm proud. */
const SONAR = { w: 45, d: 20, can: 8, canH: 12.05, spacing: 26, back: 2.4 } as const;

/**
 * An HC-SR04 ultrasonic module: a blue 45 × 20 mm board on its right-angle
 * header, two aluminium transducer cans with woven grilles, the crystal
 * between them, traces, vias and silkscreen on both faces, and the driver
 * chips (a MAX232, an LM324 and the controller) marked on the back.
 */
const ultrasonicBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = 1.5 * P;
  const pinTop = 5.27;
  for (let i = 0; i < 4; i += 1) g.add(straightLead(cache, i * P, 0, pinTop + 0.32, 'sonar:pin'));
  // Everything but the pins sits behind the header's elbow.
  const mod = new Group();
  mod.position.z = -SONAR.back;
  g.add(mod);
  // The board, built lying down and stood up: kit y is out of the front, kit z is down.
  const front = new Group();
  front.rotation.x = Math.PI / 2;
  const board = new Kit();
  modulePcb(
    board,
    { w: SONAR.w, d: SONAR.d, h: 1.6, r: 0.8, colour: 0x1b5aa8 },
    { x: cx, y: -0.8, z: -14 },
  );
  for (const sx of [-1, 1])
    for (const z of [-5.6, -22.4]) mountingHole(board, cx + sx * 20.6, z, 0.8, 0.9);
  hc49(board, { len: 10.5, w: 4.4, h: 3.4 }, { x: cx, y: 0.8, z: -21 });
  // Each transducer's two legs soldered under its can.
  for (const side of [-1, 1])
    for (const dx of [-2.5, 2.5]) solderJoint(board, cx + side * 13 + dx, -14 + 5.2, 0.8, 0.7);
  board.into(front, cache, 'sonar:board', 'pcb');
  const lot = lotCode(def.id);
  const xtal = packageMarking(
    'sonar:xtal',
    ['4.000', lot.lot],
    { w: 7, d: 2.6 },
    { x: cx, y: 0.8 + 3.42, z: -21 },
  );
  if (xtal) front.add(xtal);
  mod.add(front);
  // The right-angle header: a moulded strip on the front at the elbows, the
  // pins' short arms back through the board to be soldered on its back.
  const header = new Kit();
  const strip = roundedBox(4 * P - 0.1, 2.5, 2.5, 0.2, 0.15);
  strip.translate(cx, pinTop - 1.25, -0.35);
  header.add(moulded(0x141416, 0.5), strip);
  for (let i = 0; i < 4; i += 1) {
    const arm = box(0.64, 0.64, 4.02);
    arm.translate(i * P, pinTop - 0.32, -1.69);
    header.add(goldPlate(), arm);
  }
  header.into(g, cache, 'sonar:header', 'header');
  // Driver chips and passives on the back: kit y is out of the back, kit z is up.
  const backSide = new Group();
  backSide.rotation.x = -Math.PI / 2;
  const back = new Kit();
  const chipsAt: [string, number, number, number, number][] = [
    ['MAX232', 9.9, 8, cx - 9, 15],
    ['LM324', 8.65, 7, cx + 8, 15],
    ['153S', 4.9, 4, cx + 14, 9],
  ];
  for (const [name, w, n, x, z] of chipsAt) {
    gullPackage(back, { w, d: 3.9, h: 1.5, alongX: n, pitch: 1.27 }, { x, y: 0.8, z });
    const m = packageMarking(
      `sonar:${name}`,
      [name, `${lotCode(`${def.id}:${name}`).date} ${lotCode(`${def.id}:${name}`).lot}`],
      { w: w - 1.4, d: 2.4 },
      { x, y: 0.8 + 0.1 + 1.5 + 0.01, z },
      { turn: Math.PI },
    );
    if (m) backSide.add(m);
  }
  for (const [x, z, k] of [
    [-6, 9, 'r'],
    [-3, 9, 'c'],
    [0, 9, 'r'],
    [3, 9, 'r'],
    [6, 9, 'c'],
    [-14, 10, 'c'],
    [-17, 13, 'r'],
    [17, 15, 'c'],
    [-12, 19, 'r'],
    [-9, 19, 'r'],
    [10, 9, 'c'],
  ] as const)
    chip(back, '0805', k, { x: cx + x, y: 0.8, z, turn: Math.PI / 2 });
  for (let i = 0; i < 4; i += 1) solderJoint(back, i * P, pinTop, 0.8, 0.85);
  back.into(backSide, cache, 'sonar:back', 'parts');
  mod.add(backSide);
  const backPrint = pcbPrint(
    'sonar:back',
    { w: SONAR.w, d: SONAR.d },
    { x: cx, y: 0.81, z: 14 },
    (ctx, mm) => {
      // Drawn turned half round, so it reads upright from behind.
      ctx.translate(mm(SONAR.w), mm(SONAR.d));
      ctx.rotate(Math.PI);
      const x0 = cx - SONAR.w / 2;
      const u = (x: number) => SONAR.w - (x - x0);
      const v = (y: number) => 24 - y;
      copperArt(ctx, mm, {
        w: SONAR.w,
        d: SONAR.d,
        mask: 0x1b5aa8,
        seed: 'sonar:back',
        nets: [
          [
            [u(cx - 9 - 4.4), v(15 - 3)],
            [u(cx - 6), v(9)],
            [u(cx + 8 - 3.8), v(15 - 3)],
          ],
          [
            [u(cx + 8 + 3.8), v(15 + 3)],
            [u(cx + 14), v(9 + 3)],
          ],
          [
            [u(0), v(pinTop)],
            [u(cx - 3), v(9)],
          ],
          [
            [u(3 * P), v(pinTop)],
            [u(cx + 10), v(9)],
          ],
        ],
        keepOut: chipsAt.map(([, w, , x, z]) => [u(x) - w / 2 - 1, v(z) - 3, w + 2, 6] as const),
      });
      silkText(ctx, mm, 'HC-SR04', u(cx + 8), v(20.6), 1.3);
    },
  );
  if (backPrint) backSide.add(backPrint);
  // The silkscreen: T and R beside the cans, the pin names above the header.
  const names = def.pins.map((pin) => pin.name);
  const print = pcbPrint(
    'sonar',
    { w: SONAR.w, d: SONAR.d },
    { x: cx, y: 14, z: 0.82 },
    (ctx, mm) => {
      const x0 = cx - SONAR.w / 2;
      const v = (y: number) => 24 - y;
      copperArt(ctx, mm, {
        w: SONAR.w,
        d: SONAR.d,
        mask: 0x1b5aa8,
        seed: 'sonar:front',
        nets: [
          [
            [0 - x0, v(pinTop)],
            [cx - 13 + 2.5 - x0, v(8.8)],
          ],
          [
            [3 * P - x0, v(pinTop)],
            [cx + 13 - 2.5 - x0, v(8.8)],
          ],
          [
            [cx - 4 - x0, v(21)],
            [cx - x0, v(12)],
            [cx + 4 - x0, v(21)],
          ],
        ],
        keepOut: [
          [cx - 13 - 8 - x0, v(22), 16, 16],
          [cx + 13 - 8 - x0, v(22), 16, 16],
          [cx - 6 - x0, v(23.5), 12, 5],
        ],
      });
      silkText(ctx, mm, 'T', 1.3, 1.5, 1.5);
      silkText(ctx, mm, 'R', SONAR.w - 1.3, 1.5, 1.5);
      names.forEach((name, i) => silkText(ctx, mm, name, i * P - x0, v(pinTop) - 2.6, 0.95));
      silkText(ctx, mm, 'HC-SR04', SONAR.w / 2, v(17.4), 1.2);
      ctx.strokeStyle = SILK;
      ctx.lineWidth = mm(0.15);
      ctx.strokeRect(mm(-1.4 - x0), mm(v(pinTop) - 1.5), mm(4 * P + 0.3), mm(3));
    },
    'front',
  );
  if (print) mod.add(print);
  for (const side of [-1, 1]) {
    const x = cx + side * (SONAR.spacing / 2);
    const can = mesh(
      cache.part('sonar:can', () => {
        // An aluminium can with a rolled rim, its axis along z from the board.
        const geo = lathe(
          [
            [7.7, 0],
            [8, 0.4],
            [8, 11.3],
            [7.95, 11.65],
            [7.75, 11.95],
            [7.4, 12.05],
            [7.05, 11.95],
            [6.85, 11.7],
            [6.8, 11.2],
            [6.75, 10.9],
          ],
          72,
        );
        geo.rotateX(Math.PI / 2);
        return geo;
      }),
      brushed(0xcfd3d8, 0.26),
      'transducer',
    );
    can.position.set(x, 14, 0.8);
    mod.add(can);
    const well = mesh(
      cache.part('sonar:well', () => {
        const geo = cylinderZ(6.8, 0.3, 64);
        geo.translate(0, 0, 10.9);
        return geo;
      }),
      cavity(),
      'mesh',
    );
    well.position.set(x, 14, 0.8);
    mod.add(well);
    const woven = wovenMesh('sonar');
    if (woven) {
      woven.position.set(x, 14, 0.8 + 11.1);
      mod.add(woven);
    }
  }
  // The obstacle the sensor measures: a wall in front of it, 0.5 mm per cm.
  const wall = new Group();
  wall.name = 'stimulus-prop';
  const axis: PropAxis = {
    stimulus: 'distance',
    origin: ULTRASONIC_FRONT + 6,
    scale: 0.5,
    min: ULTRASONIC_FRONT + 8,
  };
  wall.userData.axis = axis;
  wall.position.set(cx, 4, axis.origin + 100 * axis.scale);
  wall.add(
    mesh(
      cache.part('sonar:wall', () => roundedBox(46, 28, 3, 0.8, 0.5)),
      plastic(0xd9d3c6, 0.85),
      'obstacle',
    ),
  );
  g.add(wall);
  return g;
};

// ---------------------------------------------------------------------------
// Function generator
// ---------------------------------------------------------------------------

/** The instrument's colour screen: a waveform and its settings, drawn once (unlit). */
const screens = new Map<string, MeshBasicNodeMaterial>();
function screenMaterial(): MeshBasicNodeMaterial | null {
  const key = 'fgen';
  const cached = screens.get(key);
  if (cached) return cached;
  const W = 1200;
  const H = 600;
  const tex = canvasTexture(W, H, (ctx) => {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0b1626');
    bg.addColorStop(1, '#06101c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // Header bar.
    ctx.fillStyle = '#1b3a63';
    ctx.fillRect(0, 0, W, 86);
    ctx.fillStyle = '#ffd34a';
    ctx.font = '700 52px "Inter", system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('CH1', 26, 45);
    ctx.fillStyle = '#e6eef8';
    ctx.font = '600 46px "Inter", system-ui, sans-serif';
    ctx.fillText('Square', 170, 45);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#7fe07f';
    ctx.fillText('ON', W - 26, 45);
    // Grid.
    const top = 110;
    const bottom = 440;
    ctx.strokeStyle = 'rgba(120,150,190,0.25)';
    ctx.lineWidth = 2;
    for (let x = 40; x <= W - 40; x += 112) {
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
    }
    for (let y = top; y <= bottom; y += 82) {
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(W - 40, y);
      ctx.stroke();
    }
    // The square wave.
    ctx.strokeStyle = '#ffd34a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    const hi = top + 60;
    const lo = bottom - 60;
    ctx.moveTo(40, lo);
    for (let x = 40, up = true; x < W - 40; x += 140, up = !up) {
      ctx.lineTo(x, up ? hi : lo);
      ctx.lineTo(Math.min(x + 140, W - 40), up ? hi : lo);
    }
    ctx.stroke();
    // Settings.
    ctx.textAlign = 'left';
    ctx.fillStyle = '#9fb4cc';
    ctx.font = '500 40px "Inter", system-ui, sans-serif';
    ctx.fillText('Freq', 30, 500);
    ctx.fillText('Ampl', 620, 500);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 56px "Inter", system-ui, sans-serif';
    ctx.fillText('1.000 kHz', 30, 560);
    ctx.fillText('5.00 Vpp', 620, 560);
  });
  if (!tex) return null;
  const material = new MeshBasicNodeMaterial();
  material.colorNode = texture(tex, uv());
  material.name = 'fgen:screen';
  screens.set(key, material);
  return material;
}

/** A knurled knob along +z from z = 0: a ribbed skirt and a domed cap. */
import { BINDING_POST_HEIGHT, bindingPost4mm, faceRounded, rubberFoot, skirtedKnob } from './parts';

/** Panel hardware drawn at the instrument's scale (about a third of a real DDS generator's). */
const FGEN_PANEL_SCALE = 0.62;

/**
 * A bench DDS function generator in front of the board, modelled at about a
 * third of the common 2:1 desktop generators' size: a painted case with vent
 * slots and louvred sides on rubber feet, a moulded bezel with a raised rim
 * round the panel, the screen, soft keys, keypad and waveform keys with their
 * legends, a skirted encoder knob, and knurled output posts with banana plugs
 * whose red and black leads run to the board.
 */
const functionGeneratorBuilder: Builder = (cache) => {
  const g = new Group();
  const bz = 60;
  const face = bz + 19.4;
  const shell = new Kit();
  const caseBody = roundedBox(64, 30, 36, 2.6, 1.2);
  caseBody.translate(0, -8.5, bz - 1);
  shell.add(plastic(0xb3b8bf, 0.42), caseBody);
  // Vent slots in the top, towards the back.
  for (let i = 0; i < 9; i++) {
    const slot = roundedBox(0.9, 0.05, 11, 0.45, 0.01);
    slot.translate(-16 + i * 4, 21.48, bz - 9);
    shell.add(moulded(0x2a2c30, 0.8), slot);
  }
  // Louvred vents in both sides.
  for (const sx of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const z = bz - 14 + i * 3.4;
      const slot = box(0.1, 12, 1.1);
      slot.translate(sx * 32.01, -2, z);
      shell.add(cavity(), slot);
      const lip = box(0.5, 12, 0.45);
      lip.translate(sx * 32.2, -2, z - 0.7);
      shell.add(plastic(0xb3b8bf, 0.42), lip);
    }
  for (const x of [-26, 26])
    for (const z of [bz - 15, bz + 13]) rubberFoot(shell, 2.8, 1, { x, y: -9.5, z });
  shell.into(g, cache, 'fgen:case', 'case');
  // The dark front bezel, its keys, the output posts and the power key.
  const panel = new Kit();
  const bezel = roundedBox(64.6, 30.6, 2.6, 2.8, 0.7);
  bezel.translate(0, -8.8, bz + 18);
  panel.add(moulded(0x2b2e33, 0.5), bezel);
  // The bezel's raised rim round the panel.
  for (const [x, y, w, h] of [
    [0, -8.8, 64.6, 1.3],
    [0, 20.5, 64.6, 1.3],
    [-31.65, -8.8, 1.3, 30.6],
    [31.65, -8.8, 1.3, 30.6],
  ] as const)
    panel.add(moulded(0x2b2e33, 0.5), faceRounded(w, h, 0.7, 0.5, 0.2), { x, y, z: face + 0.7 });
  const glass = faceBox(31.6, 16.6, 0.3, 0.6);
  glass.translate(-13, 11.5, face - 0.05);
  panel.add(moulded(0x0c0d10, 0.12), glass);
  const key = (x: number, y: number, w: number, h: number, hex: number, d = 1.1) => {
    const k = faceBox(w, h, d, Math.min(w, h) * 0.3);
    k.translate(x, y, face);
    panel.add(plastic(hex, 0.45), k);
  };
  // Soft keys under the screen.
  for (let i = 0; i < 5; i++) key(-26 + i * 6.5, 1, 4.8, 1.9, 0x9aa1a9);
  // The keypad to the right of the screen.
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) key(7 + c * 4.6, 18 - r * 3.4, 3.8, 2.6, 0xc9ced4);
  // Waveform keys.
  for (let i = 0; i < 3; i++) key(24, 18 - i * 3.4, 6, 2.6, 0x5b6470);
  // Output enable (lit green) and power.
  key(28, -4.5, 4.2, 2.6, 0x3fae49);
  const power = cylinderY(2.1, 1, 32);
  power.rotateX(Math.PI / 2);
  power.translate(-27, -4.5, face);
  panel.add(plastic(0x4a4f57, 0.4), power);
  const usb = faceBox(5.2, 2.2, 0.05, 0.3);
  usb.translate(-19, -4.5, face);
  panel.add(cavity(), usb);
  // Knurled output posts, a banana plug in each.
  const postTip = BINDING_POST_HEIGHT * FGEN_PANEL_SCALE;
  for (const [x, hex] of [
    [12, 0xc62828],
    [20, 0x1b1b1b],
  ] as const) {
    bindingPost4mm(
      panel,
      hex,
      { x, y: -4.5, z: face },
      { facing: 'front', scale: FGEN_PANEL_SCALE },
    );
    const plug = lathe(
      [
        [0.9, 0],
        [1.6, 0.3],
        [1.6, 2.6],
        [1.3, 3.2],
        [0, 3.3],
      ],
      24,
    );
    plug.rotateX(Math.PI / 2);
    plug.translate(x, -4.5, face + postTip);
    panel.add(moulded(hex === 0x1b1b1b ? 0x202022 : 0xb52323, 0.45), plug);
  }
  panel.into(g, cache, 'fgen:panel', 'panel');
  const screen = screenMaterial();
  g.add(
    mesh(
      cache.part('fgen:display', () => {
        const geo = new PlaneGeometry(29.6, 14.8);
        geo.translate(-13, 11.5, face + 0.27);
        return geo;
      }),
      screen ?? plastic(0x0b1626, 0.2),
      'display',
    ),
  );
  const knob = new Kit();
  skirtedKnob(
    knob,
    { r: 3.0, h: 4.2, body: moulded(0x1d1e21, 0.38), pointer: plastic(0xeeeeee, 0.4) },
    { x: 16, y: 4, z: face },
  );
  knob.into(g, cache, 'fgen:knob', 'knob');
  // Legends on the panel: soft keys, keypad, waveforms, the output and power.
  const legends = (
    key: string,
    z: number,
    ink: string,
    draw: (at: (x: number, y: number, s: string, size?: number, colour?: string) => void) => void,
  ) =>
    pcbPrint(
      key,
      { w: 62, d: 28 },
      { x: 0, y: 6.4, z },
      (ctx, mm) => {
        // mm from the panel's top-left: x + 31, 20.4 − y.
        const at = (x: number, y: number, s: string, size = 0.9, colour = ink) => {
          ctx.fillStyle = colour;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `600 ${mm(size)}px "Inter", system-ui, sans-serif`;
          ctx.fillText(s, mm(x + 31), mm(20.4 - y));
        };
        draw(at);
      },
      'front',
    );
  const onPanel = legends('fgen:legends', face + 0.03, '#c9ced6', (at) => {
    ['WAVE', 'FREQ', 'AMPL', 'OFFS', 'DUTY'].forEach((s, i) => at(-26 + i * 6.5, -1.1, s, 0.75));
    at(-27, -1.6, 'POWER', 0.7);
    at(-19, -1.6, 'USB', 0.7);
    at(28, -1.6, 'ON', 0.7);
    at(8.6, -4.5, '+', 1.4);
    at(16.6, -4.5, '−', 1.4);
  });
  if (onPanel) g.add(onPanel);
  // On the keys' faces, 1.1 mm proud of the panel.
  const onKeys = legends('fgen:keys', face + 1.13, '#2b2e33', (at) => {
    ['7', '8', '9', '4', '5', '6', '1', '2', '3'].forEach((s, i) =>
      at(7 + (i % 3) * 4.6, 18 - Math.floor(i / 3) * 3.4, s, 1.1),
    );
    ['SINE', 'SQR', 'TRI'].forEach((s, i) => at(24, 18 - i * 3.4, s, 0.8, '#e8ebef'));
  });
  if (onKeys) g.add(onKeys);
  // The rating sticker on the top.
  const sticker = pcbPrint(
    'fgen:sticker',
    { w: 26, d: 12 },
    { x: -4, y: 21.51, z: bz + 7 },
    (ctx, mm) => {
      ctx.fillStyle = '#eceae4';
      ctx.fillRect(0, 0, mm(26), mm(12));
      ctx.fillStyle = '#2b2e33';
      ctx.fillRect(0, 0, mm(26), mm(2.6));
      const line = (y: number, s: string, size: number, colour: string) => {
        ctx.fillStyle = colour;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `600 ${mm(size)}px "Inter", system-ui, sans-serif`;
        ctx.fillText(s, mm(13), mm(y));
      };
      line(1.3, 'DDS FUNCTION GENERATOR', 1.2, '#ffffff');
      line(4.4, '1 µHz – 20 MHz   2 CH   250 MSa/s', 1.15, '#2b2b2e');
      line(6.5, 'POWER: DC 5V ⎓ 2A', 1.1, '#2b2b2e');
      line(8.5, 'OUTPUT 50Ω · DO NOT APPLY EXTERNAL VOLTAGE', 0.85, '#2b2b2e');
      line(10.6, 'S/N 2213K7Q0582', 0.95, '#55565a');
    },
  );
  if (sticker) g.add(sticker);
  const labels = marking(
    'fgen:labels',
    ['WAVEFORM GENERATOR'],
    { w: 26, h: 1.6 },
    { x: -13, y: 20.6, z: face + 0.02 },
    { vertical: true, colour: '#c9ced6' },
  );
  if (labels) g.add(labels);
  const output = marking(
    'fgen:output',
    ['OUTPUT'],
    { w: 10, h: 1.3 },
    { x: 16, y: -1.2, z: face + 0.02 },
    { vertical: true, colour: '#c9ced6' },
  );
  if (output) g.add(output);
  // The leads drape from the plugs over the instrument to the board.
  for (const [x, hex, name, end, o] of [
    [12, 0xc62828, 'lead-positive', 0, 0],
    [20, 0x1b1b1b, 'lead-negative', P, 1.8],
  ] as const) {
    g.add(
      mesh(
        cache.part(`fgen:${name}`, () =>
          bentLeg(
            [
              [x, -4.5, face + 10.2],
              [x + 1, -4.8, face + 12.6],
              [x + 4, -5 + o, face + 14],
              [22 + o, -4.5 + o, face + 13],
              [31 + o, -3 + o, face + 8],
              [36 + o, 2 + o, face - 2],
              [37 + o, 9 + o, bz],
              [36 + o, 18 + o, bz - 14],
              [30 + o, 24 + o, bz - 28],
              [16 + o, 22 + o, bz - 40],
              [8, 14, 14 + end],
              [0, 5, end + 3],
              [0, 1, end],
              [0, D, end],
            ],
            0.7,
          ),
        ),
        plastic(hex, 0.45),
        name,
      ),
    );
  }
  return g;
};

/** DIP ICs use the shared `dip` builder in components.ts. */
export const LOGIC_SENSOR_BUILDERS: Readonly<Record<string, Builder>> = {
  servo: servoBuilder,
  ldr: ldrBuilder,
  thermistor: thermistorBuilder,
  reedSwitch: reedSwitchBuilder,
  hallSensor: hallSensorBuilder,
  ultrasonic: ultrasonicBuilder,
  functionGenerator: functionGeneratorBuilder,
};
