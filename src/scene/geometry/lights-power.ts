import type { Mesh } from 'three/webgpu';
import {
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Path,
  Shape,
  SphereGeometry,
  Vector2,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import {
  PITCH_MM as P,
  benchWireHeight,
  type ComponentDefinition,
  type PinDefinition,
  type Settings,
} from '../../model';
import {
  brushed,
  cavity,
  ceramic,
  epoxy,
  goldPlate,
  LED_HEX,
  lightMaterial,
  moulded,
  nickel,
  plastic,
  solderMask,
  tin,
  translucent,
} from '../materials';
import {
  SILK,
  headerSpacers,
  modulePcb,
  mountingHole,
  pcbPrint,
  silkText,
  solderJoint,
} from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderX, cylinderY, mesh } from './helpers';
import { marking } from './marking';
import {
  CHIP_SIZES,
  Kit,
  TO220,
  chip,
  copperArt,
  dip,
  lotCode,
  mergeGeometries,
  packageMarking,
  relayCase,
  roundedBox,
  sot23,
  to220Body,
  traceColour,
  turnedProfile,
  type Place,
  type PrintDraw,
} from './parts';

/**
 * Procedural models for the light parts and the power control modules (#273, #244, ADR-0101):
 *
 * - the BPW34 photodiode: a flat clear package standing up, its big square die facing forward;
 * - the 5.6 mm laser diode: a TO-18-style can with a window, three leads, and its beam;
 * - the BB910 varactor: a DO-34 glass body with a cathode band;
 * - the NE-2 neon lamp: a glass tube with two electrodes (`light:glowA`, `light:glowB`);
 * - the grain-of-wheat bulb: a tiny glass bulb on thin leads (`light:filament`);
 * - the star power LED: an emitter on a 20 mm aluminium star (`light:d`);
 * - the slotted optical switch: a black U-shaped housing with a card for the blocked slot;
 * - the KY-008 laser module and the laser receiver module: small boards on headers,
 *   the laser's beam shown while it lases;
 * - the electromagnet module: a board with a round magnet beside it holding a steel puck;
 * - on the Bench, the 4-channel relay module, the solid-state relay and the IRF520 module,
 *   each taking Wires at its header pins and screw terminals (`terminal:<pin>`).
 *
 * Generic look-alikes: part numbers and silkscreen Pin names only, no logos.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;

/** How far a laser's beam is drawn (mm): across the bench to whatever it is aimed at. */
export const LASER_BEAM_LENGTH = 260;

function lathe(profile: readonly (readonly [number, number])[], segments = 40): BufferGeometry {
  return new LatheGeometry(
    profile.map(([r, y]) => new Vector2(Math.max(0, r), y)),
    segments,
  );
}

const pinAt = (def: ComponentDefinition, id: string): PinDefinition => {
  const found = def.pins.find((p) => p.id === id);
  if (!found) throw new Error(`${def.id} has no Pin "${id}"`);
  return found;
};

/** A lead from its Hole up to a body point, through `via` points. */
function lead(
  cache: GeometryCache,
  key: string,
  name: string,
  points: [number, number, number][],
  radius = 0.25,
  material = tin(),
): Object3D {
  return mesh(
    cache.part(key, () => bentLeg(points, radius)),
    material,
    name,
  );
}

/** A laser's beam: a thin glowing red rod, hidden until the scene sees it lasing. */
function laserBeam(
  cache: GeometryCache,
  key: string,
  from: { x: number; y: number; z: number },
  along: 'y' | '-z',
): Mesh {
  const geo = cache.part(`${key}:beam`, () => {
    const g = cylinderY(0.35, LASER_BEAM_LENGTH, 12);
    if (along === '-z') g.rotateX(-Math.PI / 2);
    g.translate(from.x, from.y, from.z);
    return g;
  });
  const material = lightMaterial(0xff3020, 0xff1a0a, { translucent: true });
  material.emissiveIntensity = 2.5;
  material.opacity = 0.55;
  const beam = mesh(geo, material, 'laser-beam');
  beam.castShadow = false;
  beam.receiveShadow = false;
  beam.visible = false;
  beam.userData.effect = true;
  return beam;
}

/** Geometry kinds with a laser beam, shown while the part lases. */
export const LASER_KINDS: ReadonlySet<string> = new Set(['laserDiode', 'ky008']);

/** Shows or hides a laser's beam (`laser-beam`). Returns true if it changed. */
export function applyLaserBeam(object: Object3D, lasing: boolean): boolean {
  const beam = object.getObjectByName('laser-beam');
  if (!beam || beam.visible === lasing) return false;
  beam.visible = lasing;
  return true;
}

/** How far the steel puck drops away from the magnet's face when the magnet lets go (mm). */
export const PUCK_DROP = 9;

/**
 * Puts the electromagnet module's steel puck on its face while it holds
 * (`energised`), or slid off beside it when it lets go. Returns true if it moved.
 */
export function applyPuck(object: Object3D, held: boolean): boolean {
  const puck = object.getObjectByName('puck');
  if (!puck) return false;
  const x = held ? 0 : PUCK_DROP;
  const tilt = held ? 0 : -0.35;
  if (puck.position.x === x && puck.rotation.z === tilt) return false;
  puck.position.x = x;
  puck.position.y = held ? 0 : -2.2;
  puck.rotation.z = tilt;
  return true;
}

/** Whether the puck is drawn held on the magnet (test hook). */
export function puckHeld(object: Object3D): boolean | undefined {
  const puck = object.getObjectByName('puck');
  return puck ? puck.position.x === 0 : undefined;
}

// ---------------------------------------------------------------------------
// BPW34 photodiode
// ---------------------------------------------------------------------------

/** The BPW34's package (mm): 5.4 wide, 4.3 tall, 3.2 thick, standing on its leads. */
const BPW34 = { w: 5.4, h: 4.3, t: 3.2, lift: 1.4, die: 2.65 } as const;

const bpw34Builder: Builder = (cache) => {
  const g = new Group();
  const cx = P;
  const y0 = BPW34.lift;
  const body = new Kit();
  body.add(epoxy(0xdfe3e6), roundedBox(BPW34.w, BPW34.h, BPW34.t, 0.25, 0.15), { x: cx, y: y0 });
  body.into(g, cache, 'bpw34:body', 'body');
  // Inside the clear epoxy: the lead frame and the big square die facing forward (+z).
  const inside = new Kit();
  const frame = box(4.2, 3.4, 0.25);
  frame.translate(cx, y0 + 0.4, -0.2);
  inside.add(nickel(), frame);
  const die = box(BPW34.die, BPW34.die, 0.2);
  die.translate(cx, y0 + 0.8, 0);
  inside.add(plastic(0x2a3448, 0.3), die);
  const pad = box(0.5, 0.5, 0.05);
  pad.translate(cx - 1, y0 + 0.8 + BPW34.die - 0.6, 0.2);
  inside.add(goldPlate(), pad);
  inside.add(
    goldPlate(),
    bentLeg(
      [
        [cx - 1, y0 + 0.8 + BPW34.die - 0.35, 0.25],
        [cx - 1.8, y0 + BPW34.h - 0.5, 0.5],
        [cx - 2.2, y0 + 0.9, 0.1],
      ],
      0.03,
    ),
  );
  inside.into(g, cache, 'bpw34:frame', 'lead-frame');
  // The cathode's lead has a small tab where it leaves the body.
  const tab = box(0.9, 0.4, 0.25);
  tab.translate(2 * P, y0 - 0.4, 0);
  g.add(
    mesh(
      cache.part('bpw34:tab', () => tab),
      tin(),
      'tab',
    ),
  );
  const mark = marking(
    'bpw34',
    ['BPW34'],
    { w: 3.2, h: 0.8 },
    { x: cx, y: y0 + 0.4, z: BPW34.t / 2 + 0.02 },
    {
      vertical: true,
      colour: 'rgba(60,62,70,0.8)',
    },
  );
  if (mark) g.add(mark);
  for (const [id, x] of [
    ['anode', 0],
    ['cathode', 2 * P],
  ] as const)
    g.add(
      lead(cache, `bpw34:${id}`, id, [
        [x, D, 0],
        [x, y0 + 0.6, 0],
      ]),
    );
  return g;
};

// ---------------------------------------------------------------------------
// 650 nm laser diode (5.6 mm can)
// ---------------------------------------------------------------------------

/** The 5.6 mm laser diode can (mm): flange 5.6 across, a 3.55 cap 3.5 tall with a window. */
const LD_CAN = { flange: 2.8, cap: 1.78, capH: 3.5, flangeH: 1.2, lift: 4 } as const;

const laserDiodeBuilder: Builder = (cache) => {
  const g = new Group();
  const cx = P;
  const y0 = LD_CAN.lift;
  const can = new Kit();
  const flange = cylinderY(LD_CAN.flange, LD_CAN.flangeH, 40);
  flange.translate(cx, y0, 0);
  can.add(brushed(0xd9c38a, 0.3), flange);
  const cap = lathe([
    [0, 0],
    [LD_CAN.cap, 0],
    [LD_CAN.cap, LD_CAN.capH - 0.25],
    [LD_CAN.cap - 0.25, LD_CAN.capH],
    [0.95, LD_CAN.capH],
    [0.95, LD_CAN.capH - 0.1],
  ]);
  cap.translate(cx, y0 + LD_CAN.flangeH, 0);
  can.add(nickel(), cap);
  // The flange's key notch.
  const notch = box(0.8, LD_CAN.flangeH + 0.02, 0.6);
  notch.translate(cx + LD_CAN.flange - 0.3, y0 - 0.01, 0);
  can.add(cavity(), notch);
  can.into(g, cache, 'laser-diode:can', 'body');
  const top = y0 + LD_CAN.flangeH + LD_CAN.capH;
  const glass = cylinderY(0.95, 0.08, 24);
  glass.translate(cx, top - 0.12, 0);
  g.add(
    mesh(
      cache.part('laser-diode:window', () => glass),
      epoxy(0xe8f0f4),
      'window',
    ),
  );
  // The laser chip under the window: lights with its current.
  g.add(
    mesh(
      cache.part('laser-diode:chip', () => {
        const c = box(0.5, 0.15, 0.3);
        c.translate(cx, top - 0.45, 0);
        return c;
      }),
      lightMaterial(0x502020, 0xff2010),
      'light:d',
    ),
  );
  g.add(laserBeam(cache, 'laser-diode', { x: cx, y: top, z: 0 }, 'y'));
  // Three leads on a 2 mm circle, fanning out to their Holes.
  const spots: [string, number, number, number][] = [
    ['ld', 0, cx - 1, 0],
    ['common', P, cx, 1],
    ['pd', 2 * P, cx + 1, 0],
  ];
  for (const [id, x, lx, lz] of spots)
    g.add(
      lead(
        cache,
        `laser-diode:${id}`,
        id,
        [
          [x, D, 0],
          [x, 1.2, 0],
          [lx, y0 - 1.2, lz],
          [lx, y0 + 0.1, lz],
        ],
        0.22,
      ),
    );
  return g;
};

// ---------------------------------------------------------------------------
// BB910 varactor (DO-34 glass)
// ---------------------------------------------------------------------------

const bb910Builder: Builder = (cache) => {
  const g = new Group();
  const len = 3 * P;
  const cx = len / 2;
  const y = 1.6;
  const r = 0.9;
  const glass = new Kit();
  const body = cylinderX(r, 3, 32);
  body.translate(cx, y, 0);
  glass.add(epoxy(0xd6c8a8), body);
  glass.into(g, cache, 'bb910:glass', 'body');
  const inside = new Kit();
  const slug = cylinderX(0.45, 2.2, 16);
  slug.translate(cx, y, 0);
  inside.add(nickel(), slug);
  const dieGeo = box(0.4, 0.4, 0.4);
  dieGeo.translate(cx, y - 0.2, 0);
  inside.add(plastic(0x2c2a35, 0.4), dieGeo);
  inside.into(g, cache, 'bb910:inside', 'inside');
  // The cathode band at the cathode's end (+x).
  const band = cylinderX(r + 0.02, 0.45, 32);
  band.translate(cx + 1.05, y, 0);
  g.add(
    mesh(
      cache.part('bb910:band', () => band),
      plastic(0x15151a, 0.4),
      'band',
    ),
  );
  for (const [id, end] of [
    ['anode', 0],
    ['cathode', 1],
  ] as const) {
    const x = end * len;
    const s = end === 0 ? 1 : -1;
    g.add(
      lead(
        cache,
        `bb910:${id}`,
        id,
        [
          [x, D, 0],
          [x, y - 0.6, 0],
          [x + s * 0.6, y, 0],
          [cx - s * 1.4, y, 0],
        ],
        0.22,
      ),
    );
  }
  return g;
};

// ---------------------------------------------------------------------------
// NE-2 neon lamp
// ---------------------------------------------------------------------------

/** The NE-2's T-2 envelope (mm): 6.35 across, 19 long, standing on its pinched seal. */
const NE2 = { r: 3.1, len: 16, seal: 2.4, lift: 3 } as const;

const neonBuilder: Builder = (cache) => {
  const g = new Group();
  const cx = P / 2;
  const y0 = NE2.lift;
  const glass = lathe(
    [
      [0, 0],
      [1.6, 0],
      [1.8, NE2.seal],
      [NE2.r, NE2.seal + 1.2],
      [NE2.r, NE2.seal + NE2.len - NE2.r],
      [NE2.r * 0.85, NE2.seal + NE2.len - NE2.r * 0.45],
      [0.5, NE2.seal + NE2.len - 0.1],
      [0, NE2.seal + NE2.len + 0.3],
    ],
    40,
  );
  glass.translate(cx, y0, 0);
  g.add(
    mesh(
      cache.part('ne2:glass', () => glass),
      translucent(0xf2ece0, 0.3),
      'glass',
    ),
  );
  // The pinched seal at the bottom.
  const seal = roundedBox(3.2, NE2.seal, 1.4, 0.3, 0.2);
  seal.translate(cx, y0, 0);
  g.add(
    mesh(
      cache.part('ne2:seal', () => seal),
      translucent(0xe6e1d4, 0.65),
      'seal',
    ),
  );
  // The two flat electrodes side by side; each glows on its own.
  const electrodeH = 8;
  const ey = y0 + NE2.seal + 2.5;
  for (const [primitive, side] of [
    ['glowA', -1],
    ['glowB', 1],
  ] as const) {
    const x = cx + side * 0.9;
    const plate = box(1.2, electrodeH, 0.25);
    plate.translate(x, ey, 0);
    g.add(
      mesh(
        cache.part(`ne2:electrode:${side}`, () => plate),
        nickel(),
        'electrode',
      ),
    );
    const glow = roundedBox(1.6, electrodeH + 0.6, 0.9, 0.3, 0.2);
    glow.translate(x, ey - 0.3, 0);
    g.add(
      mesh(
        cache.part(`ne2:glow:${side}`, () => glow),
        lightMaterial(0x4a2a1a, 0xff5a10, { translucent: true }),
        `light:${primitive}`,
      ),
    );
  }
  for (const [id, x, side] of [
    ['a', 0, -1],
    ['b', P, 1],
  ] as const)
    g.add(
      lead(
        cache,
        `ne2:${id}`,
        id,
        [
          [x, D, 0],
          [x, y0 - 1.5, 0],
          [cx + side * 0.9, y0 + 0.4, 0],
          [cx + side * 0.9, ey + 0.2, 0],
        ],
        0.2,
        nickel(),
      ),
    );
  return g;
};

// ---------------------------------------------------------------------------
// Grain-of-wheat bulb
// ---------------------------------------------------------------------------

const grainOfWheatBuilder: Builder = (cache) => {
  const g = new Group();
  const cx = P;
  const y0 = 8;
  // A 3 mm bulb, 6 mm long, standing up on its two thin leads.
  const glass = lathe(
    [
      [0, 0],
      [0.9, 0],
      [1.4, 0.8],
      [1.5, 2.5],
      [1.4, 4.6],
      [0.8, 5.8],
      [0, 6.1],
    ],
    32,
  );
  glass.translate(cx, y0, 0);
  g.add(
    mesh(
      cache.part('gow:glass', () => glass),
      translucent(0xf6f2e6, 0.28),
      'glass',
    ),
  );
  const bead = cylinderY(0.7, 0.9, 16);
  bead.translate(cx, y0 + 0.4, 0);
  g.add(
    mesh(
      cache.part('gow:bead', () => bead),
      translucent(0xe8e4d8, 0.7),
      'bead',
    ),
  );
  // The coiled filament between the two support wires: glows with its heat.
  g.add(
    mesh(
      cache.part('gow:filament', () => {
        const coil = cylinderX(0.2, 1.6, 10);
        coil.translate(cx, y0 + 3.6, 0);
        return coil;
      }),
      lightMaterial(0x5a4a30, 0xffb060),
      'light:filament',
    ),
  );
  for (const [id, x, side] of [
    ['1', 0, -1],
    ['2', 2 * P, 1],
  ] as const) {
    g.add(
      lead(
        cache,
        `gow:support:${id}`,
        'support',
        [
          [cx + side * 0.4, y0 + 0.6, 0],
          [cx + side * 0.8, y0 + 3.6, 0],
        ],
        0.06,
        nickel(),
      ),
    );
    // Thin insulated wire leads, as the bulb is sold.
    g.add(
      lead(
        cache,
        `gow:${id}`,
        id,
        [
          [x, D, 0],
          [x, 2, 0],
          [cx + side * 0.4, y0 - 2, 0],
          [cx + side * 0.4, y0 + 0.4, 0],
        ],
        0.22,
        plastic(id === '1' ? 0xb02020 : 0x202024, 0.5),
      ),
    );
  }
  return g;
};

// ---------------------------------------------------------------------------
// Star power LED
// ---------------------------------------------------------------------------

/** A six-point aluminium star board (mm), 20 across and 1.6 thick, standing on y = 0. */
function starOutline(): BufferGeometry {
  const shape = new Shape();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
    const r = i % 2 === 0 ? 10 : 7.6;
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();
  const g = new ExtrudeGeometry(shape, {
    depth: 1.4,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.1,
    bevelSegments: 1,
    curveSegments: 1,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0.1, 0);
  return g;
}

const starLedBuilder: Builder = (cache, settings) => {
  const g = new Group();
  const cx = 2 * P;
  /** The star sits behind its leads, so Wires can reach the Holes in front. */
  const cz = -11;
  const y0 = 4;
  const top = y0 + 1.6;
  const board = new Kit();
  const star = cache.part('star:board', () => {
    const s = starOutline();
    s.translate(cx, y0, cz);
    return s;
  });
  board.add(brushed(0xc9ccd0, 0.35), star);
  // The white solder mask on top with the two pads either side.
  const mask = cylinderY(9.6, 0.05, 12);
  mask.translate(cx, top, cz);
  board.add(plastic(0xf2f2ee, 0.5), mask);
  for (const side of [-1, 1]) {
    const pad = roundedBox(3, 0.06, 2.4, 0.4, 0.02);
    pad.translate(cx + side * 6.6, top, cz);
    board.add(tin(), pad);
  }
  // The emitter: a white ceramic base with its silicone dome.
  const base = roundedBox(3.5, 1, 3.5, 0.3, 0.15);
  base.translate(cx, top, cz);
  board.add(ceramic(0xf4f2ea), base);
  board.into(g, cache, 'star:kit', 'body');
  const colour = String(settings.colour ?? 'white');
  const hex = LED_HEX[colour] ?? 0xf8f9ff;
  g.add(
    mesh(
      cache.part('star:dome', () => {
        const d = new SphereGeometry(2.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
        d.translate(cx, top + 1, cz);
        return d;
      }),
      lightMaterial(0xe8e8e0, hex, { translucent: true }),
      'light:d',
    ),
  );
  const print = pcbPrint('star', { w: 18, d: 18 }, { x: cx, y: top + 0.07, z: cz }, (ctx, mm) => {
    silkText(ctx, mm, '+', 9 - 6.6, 9 - 2.4, 2, '#202020');
    silkText(ctx, mm, '−', 9 + 6.6, 9 - 2.4, 2, '#202020');
  });
  if (print) g.add(print);
  // Two stiff wire leads soldered to the pads and down into the Holes.
  for (const [id, x, side] of [
    ['anode', 0, -1],
    ['cathode', 4 * P, 1],
  ] as const)
    g.add(
      lead(
        cache,
        `star:${id}`,
        id,
        [
          [x, D, 0],
          [x, 1.5, 0],
          [x, 1.5, -2],
          [cx + side * 6.6, y0 - 1, cz],
          [cx + side * 6.6, top + 0.3, cz],
        ],
        0.3,
      ),
    );
  return g;
};

// ---------------------------------------------------------------------------
// Slotted optical switch
// ---------------------------------------------------------------------------

/** The housing (mm): two towers 10.8 tall either side of a 3.2 mm slot. */
const SLOT = { tower: 4.2, slot: 3.2, h: 10.8, d: 6.3, base: 3 } as const;

const slottedSwitchBuilder: Builder = (cache) => {
  const g = new Group();
  const cx = 1.5 * P;
  const cz = -1.5 * P;
  const lift = 0.8;
  const span = SLOT.slot + 2 * SLOT.tower;
  const shell = moulded(0x161618, 0.6);
  const body = new Kit();
  body.add(shell, roundedBox(span, SLOT.base, SLOT.d, 0.3, 0.15), { x: cx, y: lift, z: cz });
  for (const side of [-1, 1]) {
    body.add(shell, roundedBox(SLOT.tower, SLOT.h - SLOT.base, SLOT.d, 0.3, 0.2), {
      x: cx + side * (SLOT.slot / 2 + SLOT.tower / 2),
      y: lift + SLOT.base,
      z: cz,
    });
  }
  // The emitter's and detector's small windows, facing each other across the slot.
  for (const side of [-1, 1]) {
    const w = box(0.06, 1.2, 1.6);
    w.translate(cx + side * (SLOT.slot / 2 + 0.02), lift + SLOT.h - 3.2, cz);
    body.add(cavity(), w);
  }
  body.into(g, cache, 'slot:body', 'body');
  const mark = marking(
    'slot',
    ['H21A1'],
    { w: 6, h: 1.4 },
    { x: cx, y: lift + SLOT.base + 1.5, z: cz + SLOT.d / 2 + 0.02 },
    { vertical: true, colour: 'rgba(200,200,200,0.6)' },
  );
  if (mark) g.add(mark);
  // A card in the slot while it is blocked.
  const card = mesh(
    cache.part('slot:card', () => {
      const c = box(0.5, 14, 12);
      c.translate(cx, lift + SLOT.base + 1, cz);
      return c;
    }),
    plastic(0xd8b45a, 0.7),
    'beam-block',
  );
  card.visible = false;
  card.userData.noBatch = true;
  g.add(card);
  const legs: [string, number, number][] = [
    ['a', 0, 0],
    ['k', 0, -3 * P],
    ['c', 3 * P, 0],
    ['e', 3 * P, -3 * P],
  ];
  for (const [id, x, z] of legs) {
    const fromX = cx + Math.sign(x - cx) * (SLOT.slot / 2 + SLOT.tower / 2);
    const fromZ = cz + Math.sign(z - cz) * (SLOT.d / 2 - 1);
    g.add(
      lead(cache, `slot:${id}`, id, [
        [x, D, z],
        [x, 0.1, z],
        [fromX, lift + 0.3, fromZ],
      ]),
    );
  }
  return g;
};

// ---------------------------------------------------------------------------
// Pieces shared by the power control and output modules (#317, ADR-0101)
// ---------------------------------------------------------------------------

/** Laser marking on black epoxy, and the white ink printed on relay and SSR cases. */
const LASER_INK = '#a8a8ac';
const CASE_INK = '#eef2f8';

/** A region of a model (mm) that a printed plane covers: its −x/−z corner and its size. */
interface Region {
  readonly x0: number;
  readonly z0: number;
  readonly w: number;
  readonly d: number;
}

type Mm = (v: number) => number;

/** Text centred at (x, y) mm on a printed plane, `size` mm tall, shrunk to `fit` mm wide. */
function ink(
  ctx: CanvasRenderingContext2D,
  mm: Mm,
  text: string,
  x: number,
  y: number,
  size: number,
  colour: string,
  o: { readonly turn?: number; readonly fit?: number; readonly weight?: number } = {},
): void {
  ctx.save();
  ctx.translate(mm(x), mm(y));
  if (o.turn) ctx.rotate(o.turn);
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const font = (px: number) =>
    `${o.weight ?? 600} ${Math.max(1, px)}px "Inter", system-ui, sans-serif`;
  let px = Math.round(mm(size));
  ctx.font = font(px);
  if (o.fit) {
    const width = ctx.measureText(text).width;
    if (width > mm(o.fit)) {
      px = Math.floor((px * mm(o.fit)) / width);
      ctx.font = font(px);
    }
  }
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/**
 * A transparent printed plane over `r` at height `y`: the markings on every
 * part whose top is at `y`, drawn in one call. `draw` works in mm from the
 * region's −x/−z corner.
 */
function printOver(key: string, r: Region, y: number, draw: PrintDraw): Object3D | null {
  return pcbPrint(key, { w: r.w, d: r.d }, { x: r.x0 + r.w / 2, y, z: r.z0 + r.d / 2 }, draw);
}

/** A silkscreen outline (mm from the canvas's top-left corner). */
function silkBox(
  ctx: CanvasRenderingContext2D,
  mm: Mm,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.strokeStyle = SILK;
  ctx.lineWidth = mm(0.15);
  ctx.strokeRect(mm(x), mm(y), mm(w), mm(h));
}

/** A silkscreen dot: a part's pin-1 or polarity mark. */
function silkDot(ctx: CanvasRenderingContext2D, mm: Mm, x: number, y: number, r = 0.3) {
  ctx.fillStyle = SILK;
  ctx.beginPath();
  ctx.arc(mm(x), mm(y), mm(r), 0, Math.PI * 2);
  ctx.fill();
}

/** A tinned land (mm, centred) showing round a part's end. */
function land(ctx: CanvasRenderingContext2D, mm: Mm, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = '#b9bdc1';
  ctx.fillRect(mm(x - w / 2), mm(y - h / 2), mm(w), mm(h));
}

/** A chip resistor's three-digit value code: 1 kΩ is "102". */
function resistorCode(ohms: number): string {
  const digits = String(Math.round(ohms));
  return `${digits.slice(0, 2)}${digits.length - 2}`;
}

/** Heights of the small parts' tops above the board, where their markings print. */
const TOPS = {
  r0603: CHIP_SIZES['0603'][2] * 0.96 + 0.012,
  r0805: CHIP_SIZES['0805'][2] * 0.96 + 0.012,
  sot23: 1.05 + 0.012,
  sma: 2.1 + 0.012,
} as const;

/**
 * An 0805 chip LED: a white body with tinned ends added to `kit`, and its
 * lens returned as a mesh lit as `light:<primitive>`.
 */
function litChipLed(
  kit: Kit,
  cache: GeometryCache,
  key: string,
  primitive: string,
  at: { readonly x: number; readonly y: number; readonly z: number; readonly turn?: number },
): Mesh {
  const [l, w, h] = CHIP_SIZES['0805'];
  kit.add(plastic(0xf1efe8, 0.45), box(l * 0.6, h * 0.8, w * 0.98), at);
  for (const side of [-1, 1]) {
    const end = roundedBox(l * 0.2, h, w, 0.04, 0.03);
    end.translate(side * l * 0.4, 0, 0);
    kit.add(tin(), end, at);
  }
  return mesh(
    cache.part(`${key}:led:${primitive}`, () => {
      const lens = roundedBox(l * 0.58, h * 0.4, w * 0.84, 0.12, 0.08);
      lens.translate(0, h * 0.78, 0);
      if (at.turn) lens.rotateY(at.turn);
      lens.translate(at.x, at.y, at.z);
      return lens;
    }),
    lightMaterial(0x5a1010, 0xff2a1a, { translucent: true }),
    `light:${primitive}`,
  );
}

/**
 * An SMA (DO-214AC) rectifier along x: a 4.3 × 2.6 × 2.0 mm moulded body
 * with its grey cathode band at +x, and the J-bent tabs folded under each end.
 */
function smaDiode(kit: Kit, at: Place): void {
  const body = roundedBox(4.3, 2.0, 2.6, 0.2, 0.15);
  body.translate(0, 0.1, 0);
  kit.add(moulded(0x1d1d20, 0.55), body, at);
  const band = box(0.7, 0.02, 2.4);
  band.translate(1.45, 2.1, 0);
  kit.add(plastic(0x9a9ca2, 0.5), band, at);
  for (const side of [-1, 1]) {
    const riser = box(0.2, 1.0, 1.45);
    riser.translate(side * 2.25, 0, 0);
    kit.add(tin(), riser, at);
    const foot = box(1.1, 0.15, 1.45);
    foot.translate(side * 1.75, 0, 0);
    kit.add(tin(), foot, at);
  }
}

/**
 * A KF301-style screw terminal block on 5.08 mm pitch for the screws at `xs`
 * (their heads are the Pins' terminals, drawn apart): a moulded body with its
 * wire mouths and clamps facing −z, sloping down from the screw wells to the
 * mouths, the moulded divisions between the ways, the screws' wells and
 * slots. Its top sits just under the screw heads' tops at `top`.
 */
function kf301(
  kit: Kit,
  xs: readonly number[],
  z: number,
  base: number,
  top: number,
  o: { readonly colour?: number; readonly heads?: boolean } = {},
): void {
  const pitch = 5.08;
  const colour = o.colour ?? 0x2464c8;
  const blue = plastic(colour, 0.42);
  const h = top - base - 0.45;
  const w = xs.length * pitch - 0.1;
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  // The side profile (s = −z from the block's centre, y up), extruded across x.
  const back = 3.7;
  const front = 3.9;
  const s = new Shape();
  s.moveTo(-back, 0);
  s.lineTo(front, 0);
  s.lineTo(front, h - 3.2);
  s.lineTo(front - 1.6, h - 0.9);
  s.lineTo(front - 2.4, h);
  s.lineTo(-back + 0.3, h);
  s.lineTo(-back, h - 0.3);
  s.closePath();
  const body = new ExtrudeGeometry(s, {
    depth: w - 0.3,
    bevelEnabled: true,
    bevelThickness: 0.15,
    bevelSize: 0.12,
    bevelSegments: 1,
    curveSegments: 1,
  });
  body.rotateY(Math.PI / 2);
  body.translate(cx - (w - 0.3) / 2, base, z);
  kit.add(blue, body);
  const zc = z;
  for (const [i, x] of xs.entries()) {
    // The screw's well round its head, and the wire mouth with its clamp.
    const well = cylinderY(1.95, 0.02, 40);
    well.translate(x, base + h + 0.13, zc);
    kit.add(cavity(), well);
    const mouth = box(3.5, 3.0, 0.08);
    mouth.translate(x, base + 0.9, zc - front - 0.1);
    kit.add(cavity(), mouth);
    const clamp = box(3.1, 0.5, 0.1);
    clamp.translate(x, base + 2.2, zc - front - 0.12);
    kit.add(nickel(), clamp);
    // The moulded division between this way and the next.
    if (i < xs.length - 1) {
      const groove = box(0.25, h - 3.4, 0.08);
      groove.translate(x + pitch / 2, base + 0.2, zc - front - 0.1);
      kit.add(cavity(), groove);
    }
    // The screw head itself, where it is not a Pin's terminal drawn apart.
    if (o.heads) {
      const head = turnedProfile(
        [
          [0, 0],
          [1.6, 0],
          [1.6, 0.6],
          [1.44, 0.92],
          [1.28, 1],
          [0, 1],
        ],
        40,
      );
      head.translate(x, top - 1, zc);
      kit.add(nickel(), head);
    }
    // The cross slot across the screw head.
    for (const turn of [0.35, 0.35 + Math.PI / 2]) {
      const slot = box(2.5, 0.04, 0.45);
      slot.rotateY(turn);
      slot.translate(x, top - 0.035, zc);
      kit.add(cavity(), slot);
    }
  }
}

/** A module's board on the Bench: its underside clear of the bench on brass standoffs. */
const BENCH_PCB = { y: 3, h: 1.6 } as const;

/**
 * A header pin standing up from a board to `top`, its tip chamfered: a Wire
 * lands on its tip (`terminal:<pin>`).
 */
function benchHeaderPin(cache: GeometryCache, key: string, pin: PinDefinition, top: number): Mesh {
  const x = pin.offset.x * P;
  const z = pin.offset.z * P;
  return mesh(
    cache.part(`${key}:hp:${pin.id}:${top}`, () => {
      const shaft = box(0.64, top - 0.4 - BENCH_PCB.y, 0.64);
      shaft.translate(0, BENCH_PCB.y, 0);
      const tip = cylinderY(0.45, 0.4, 4, 0.14);
      tip.rotateY(Math.PI / 4);
      tip.translate(0, top - 0.4, 0);
      const g = mergeGeometries([shaft, tip]);
      g.translate(x, 0, z);
      return g;
    }),
    goldPlate(),
    `terminal:${pin.id}`,
  );
}

/**
 * A terminal's screw head, a nickel-plated cheese head with a softened rim:
 * a Wire lands on it, its top at `top` (`terminal:<pin>`).
 */
function screwHead(
  cache: GeometryCache,
  key: string,
  pin: PinDefinition,
  top: number,
  r = 1.6,
  h = 1.0,
): Mesh {
  const x = pin.offset.x * P;
  const z = pin.offset.z * P;
  return mesh(
    cache.part(`${key}:screw:${pin.id}:${top}`, () => {
      const g = turnedProfile(
        [
          [0, 0],
          [r, 0],
          [r, h * 0.6],
          [r * 0.9, h * 0.92],
          [r * 0.8, h],
          [0, h],
        ],
        40,
      );
      g.translate(x, top - h, z);
      return g;
    }),
    nickel(),
    `terminal:${pin.id}`,
  );
}

/** Brass M3 hex standoffs (5.5 mm across flats) under a Bench module's mounting holes. */
function standoffs(kit: Kit, spots: readonly (readonly [number, number])[]): void {
  for (const [x, z] of spots) {
    const hex = cylinderY(5.5 / Math.sqrt(3), BENCH_PCB.y, 6);
    hex.rotateY(Math.PI / 6);
    hex.translate(x, 0, z);
    kit.add(brushed(0xc9a94a, 0.32), hex);
  }
}

// ---------------------------------------------------------------------------
// Small modules on 3-pin headers
// ---------------------------------------------------------------------------

/** A small module board (mm) lifted on its 3-pin header along x from (0, 0), reaching toward −z. */
interface SmallBoard {
  readonly key: string;
  readonly w: number;
  readonly d: number;
  readonly colour: number;
}

const SMALL = { header: 2.5, pcb: 1.6 } as const;

/** One straight gold header pin standing from its Hole up to `top`. */
function headerPin(cache: GeometryCache, key: string, x: number, top: number): Object3D {
  return mesh(
    cache.part(`${key}:pin:${x}:${top}`, () => {
      const shaft = box(0.64, top - 0.3 - D, 0.64);
      shaft.translate(0, D, 0);
      const tip = cylinderY(0.45, 0.3, 4, 0.16);
      tip.rotateY(Math.PI / 4);
      tip.translate(0, top - 0.3, 0);
      const g = mergeGeometries([shaft, tip]);
      g.translate(x, 0, 0);
      return g;
    }),
    goldPlate(),
    'leg',
  );
}

/**
 * The header, the board, its solder joints and its print; `extra` adds the
 * parts, and `art` draws copper and silkscreen in mm from the board's
 * top-left corner. Returns the board's top and centre.
 */
function smallBoard(
  g: Group,
  cache: GeometryCache,
  def: ComponentDefinition,
  b: SmallBoard,
  extra: (kit: Kit, top: number, cx: number, cz: number) => void,
  art: (
    ctx: CanvasRenderingContext2D,
    mm: Mm,
    u: (x: number) => number,
    v: (z: number) => number,
  ) => void,
): { top: number; cx: number; cz: number } {
  const count = def.pins.length;
  const cx = ((count - 1) * P) / 2;
  const cz = -(b.d / 2 - 2);
  const top = SMALL.header + SMALL.pcb;
  const header = new Kit();
  headerSpacers(
    header,
    def.pins.map((_, i) => [i * P, 0] as const),
    SMALL.header,
  );
  header.into(g, cache, `${b.key}:spacer`, 'header');
  for (let i = 0; i < count; i++) g.add(headerPin(cache, b.key, i * P, top + 0.9));
  const kit = new Kit();
  modulePcb(
    kit,
    { w: b.w, d: b.d, h: SMALL.pcb, r: 1, colour: b.colour },
    { x: cx, y: SMALL.header, z: cz },
  );
  for (let i = 0; i < count; i++) solderJoint(kit, i * P, 0, top);
  extra(kit, top, cx, cz);
  kit.into(g, cache, `${b.key}:board`, 'pcb');
  const names = def.pins.map((p) => p.name);
  const u = (x: number) => x - (cx - b.w / 2);
  const v = (z: number) => z - (cz - b.d / 2);
  const print = pcbPrint(b.key, { w: b.w, d: b.d }, { x: cx, y: top + 0.012, z: cz }, (ctx, mm) => {
    art(ctx, mm, u, v);
    names.forEach((name, i) => silkText(ctx, mm, name, u(i * P), v(-2.3), 0.85));
    silkBox(ctx, mm, u(-1.4), v(-1.3), count * P + 0.25, 2.6);
  });
  if (print) g.add(print);
  return { top, cx, cz };
}

/** The KY-008's laser head (mm): a Ø6 × 10.5 brass barrel lying on the board. */
const KY008_HEAD = { r: 3, len: 10.5 } as const;

/**
 * The KY-008-style laser module: an 18.5 × 15 mm black board on its 3-pin
 * header, its brass laser head (lens collar, window, groove, potted back with
 * its two leads) lying on the board and pointing away (−z) past the edge, its
 * 100 Ω resistor, copper and silkscreen.
 */
const ky008Builder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const b = { key: 'ky008', w: 15, d: 18.5, colour: 0x101012 } as const;
  const mask = b.colour;
  const back = -6.6;
  const front = back - KY008_HEAD.len;
  const rx = -3.5 + P;
  const rz = -5.2;
  const cz = -(b.d / 2 - 2);
  const cx = ((def.pins.length - 1) * P) / 2;
  const { top } = smallBoard(
    g,
    cache,
    def,
    b,
    (kit, t, x, z) => {
      chip(kit, '0805', 'r', { x: rx, y: t, z: rz, turn: Math.PI / 2 });
      mountingHole(kit, x + 5.2, z - 5.6, t, 1.5);
      // The head's two lead pads and their solder.
      for (const side of [-1, 1]) solderJoint(kit, x + side * 1.27, back + 1.6, t, 0.7);
    },
    (ctx, mm, u, v) => {
      copperArt(ctx, mm, {
        w: b.w,
        d: b.d,
        mask,
        seed: 'ky008',
        width: 0.4,
        vias: 3,
        keepOut: [
          [u(cx - 3.4), v(front), 6.8, KY008_HEAD.len + 1],
          [u(cx + 5.2) - 2.3, v(cz - 5.6) - 2.3, 4.6, 4.6],
        ],
        nets: [
          [
            [u(0), v(0)],
            [u(rx), v(rz + 1.2)],
          ],
          [
            [u(rx), v(rz - 1.2)],
            [u(cx - 1.27), v(back + 1.6)],
          ],
          [
            [u(2 * P), v(0)],
            [u(cx + 1.27), v(back + 1.6)],
          ],
        ],
      });
      land(ctx, mm, u(rx), v(rz + 0.9), 1.3, 0.7);
      land(ctx, mm, u(rx), v(rz - 0.9), 1.3, 0.7);
      ink(ctx, mm, 'KY-008', u(cx + 6.4), v(-6.6), 1.0, SILK, { turn: -Math.PI / 2, weight: 700 });
      silkText(ctx, mm, 'R1', u(rx - 1.6), v(rz), 0.7);
      silkBox(ctx, mm, u(cx - 3.3), v(back) - 0.2, 6.6, 3.4);
    },
  );
  // The head: a turned brass barrel from its potted back (z = back) to the lens collar.
  const head = new Kit();
  const brass = brushed(0xc9a55c, 0.3);
  const r = KY008_HEAD.r;
  const L = KY008_HEAD.len;
  const barrel = turnedProfile(
    [
      [0, 0],
      [r - 0.45, 0],
      [r - 0.45, 0],
      [r - 0.45, 0.15],
      [r - 0.45, 0.15],
      [r - 0.2, 0.15],
      [r, 0.35],
      [r, 0.35],
      [r, 3.4],
      [r, 3.4],
      [r - 0.25, 3.55],
      [r - 0.25, 3.95],
      [r, 4.1],
      [r, 4.1],
      [r, L - 1.6],
      [r, L - 1.6],
      [r - 0.3, L - 1.3],
      [r - 0.3, L - 1.3],
      [r - 0.55, L - 1.3],
      [r - 0.55, L - 1.3],
      [r - 0.55, L - 0.15],
      [r - 0.7, L],
      [r - 0.7, L],
      [1.5, L],
      [1.5, L],
      [1.5, L - 0.35],
      [1.5, L - 0.35],
      [0, L - 0.35],
    ],
    64,
  );
  barrel.rotateX(-Math.PI / 2);
  barrel.translate(cx, top + r, back);
  head.add(brass, barrel);
  // The diode's small driver board closing the back, round the leads.
  const potting = cylinderY(r - 0.5, 0.08, 48);
  potting.rotateX(-Math.PI / 2);
  potting.translate(cx, top + r, back + 0.06);
  head.add(solderMask(0x1d5a30), potting);
  // The window over the diode, with the dark aperture in it.
  const window = cylinderY(1.5, 0.06, 40);
  window.rotateX(-Math.PI / 2);
  window.translate(cx, top + r, front + 0.36);
  head.add(epoxy(0x3a1414), window);
  head.into(g, cache, 'ky008:head', 'head');
  for (const side of [-1, 1])
    g.add(
      lead(
        cache,
        `ky008:headlead:${side}`,
        'wire',
        [
          [cx + side * 1.27, top + r - side * 0.2, back + 0.1],
          [cx + side * 1.27, top + r - 0.4, back + 1.1],
          [cx + side * 1.27, top + 0.9, back + 1.6],
          [cx + side * 1.27, top, back + 1.6],
        ],
        0.25,
      ),
    );
  const aperture = cylinderY(0.6, 0.05, 24);
  aperture.rotateX(-Math.PI / 2);
  aperture.translate(cx, top + r, front + 0.3);
  g.add(
    mesh(
      cache.part('ky008:aperture', () => aperture),
      lightMaterial(0x501010, 0xff2010),
      'light:d',
    ),
  );
  const code = printOver(
    'ky008:chips',
    { x0: rx - 1, z0: rz - 1.2, w: 2, d: 2.4 },
    top + TOPS.r0805,
    (ctx, mm) => ink(ctx, mm, resistorCode(100), 1, 1.2, 0.7, '#e4e4e4', { turn: Math.PI / 2 }),
  );
  if (code) g.add(code);
  g.add(laserBeam(cache, 'ky008', { x: cx, y: top + r, z: front }, '-z'));
  return g;
};

/**
 * The laser receiver module: a 19 × 15 mm blue board on its 3-pin header,
 * with its receiver head (a black moulded can with a flange and a dark glass
 * window facing −z, its leads bent down to the board), the SOT-23 output
 * transistor with its pull-up and base resistors and a decoupling capacitor,
 * copper and silkscreen.
 */
const laserReceiverBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const b = { key: 'laser-rx', w: 15, d: 19, colour: 0x1b3f9a } as const;
  const sensorZ = -(b.d - 4);
  const q = { x: P * 0.4, z: -4.6 };
  const rs = [
    { x: 2 * P + 1.2, z: -3.6, code: resistorCode(10e3) },
    { x: 2 * P + 1.2, z: -6.0, code: resistorCode(1e3) },
  ];
  const c = { x: -1.2, z: -6.4 };
  const back = sensorZ + 5.2;
  const cx = ((def.pins.length - 1) * P) / 2;
  const { top } = smallBoard(
    g,
    cache,
    def,
    b,
    (kit, t) => {
      sot23(kit, { x: q.x, y: t, z: q.z });
      for (const r of rs) chip(kit, '0603', 'r', { x: r.x, y: t, z: r.z });
      chip(kit, '0603', 'c', { x: c.x, y: t, z: c.z, turn: Math.PI / 2 });
      for (const side of [-1, 1]) solderJoint(kit, P + side * 1.27, back + 2, t, 0.7);
    },
    (ctx, mm, u, v) => {
      copperArt(ctx, mm, {
        w: b.w,
        d: b.d,
        mask: b.colour,
        seed: 'laser-rx',
        width: 0.35,
        vias: 4,
        keepOut: [[u(P - 3.6), v(sensorZ - 4), 7.2, 11]],
        nets: [
          [
            [u(0), v(0)],
            [u(q.x - 0.95), v(q.z + 1.1)],
          ],
          [
            [u(P), v(0)],
            [u(rs[0]!.x - 0.8), v(rs[0]!.z)],
            [u(c.x), v(c.z - 0.8)],
          ],
          [
            [u(rs[1]!.x - 0.8), v(rs[1]!.z)],
            [u(q.x), v(q.z - 1.1)],
          ],
          [
            [u(rs[1]!.x + 0.8), v(rs[1]!.z)],
            [u(P + 1.27), v(back + 2)],
          ],
          [
            [u(2 * P), v(0)],
            [u(P - 1.27), v(back + 2)],
          ],
        ],
      });
      for (const r of rs) {
        land(ctx, mm, u(r.x - 0.75), v(r.z), 0.6, 0.9);
        land(ctx, mm, u(r.x + 0.75), v(r.z), 0.6, 0.9);
      }
      silkText(ctx, mm, 'Q1', u(q.x - 2.6), v(q.z), 0.7);
      silkText(ctx, mm, 'R1', u(rs[0]!.x + 2.2), v(rs[0]!.z), 0.7);
      silkText(ctx, mm, 'R2', u(rs[1]!.x + 2.2), v(rs[1]!.z), 0.7);
      silkText(ctx, mm, 'C1', u(c.x - 1.6), v(c.z), 0.7);
      silkBox(ctx, mm, u(P - 3.1), v(sensorZ - 0.6), 6.2, 6.4);
    },
  );
  // The receiver: a black moulded can with a flange, its glass window facing away (−z).
  const head = new Kit();
  const can = turnedProfile(
    [
      [0, 0],
      [2.3, 0],
      [2.3, 0.6],
      [2.75, 0.6],
      [2.75, 1.4],
      [2.5, 1.6],
      [2.5, 5.0],
      [2.35, 5.2],
      [1.9, 5.2],
      [1.9, 5.1],
      [0, 5.1],
    ],
    56,
  );
  can.rotateX(-Math.PI / 2);
  can.translate(cx, top + 2.8, back);
  head.add(moulded(0x18181c, 0.45), can);
  const window = cylinderY(1.9, 0.12, 48);
  window.rotateX(-Math.PI / 2);
  window.translate(cx, top + 2.8, back - 5.05);
  head.add(epoxy(0x2a2238), window);
  head.into(g, cache, 'laser-rx:head', 'head');
  for (const side of [-1, 1])
    g.add(
      lead(
        cache,
        `laser-rx:lead:${side}`,
        'wire',
        [
          [cx + side * 1.27, top + 2.8, back + 0.1],
          [cx + side * 1.27, top + 2.6, back + 1.4],
          [cx + side * 1.27, top + 0.8, back + 2],
          [cx + side * 1.27, top, back + 2],
        ],
        0.22,
      ),
    );
  const marks = printOver(
    'laser-rx:marks',
    { x0: -1, z0: -8, w: 2 * P + 3, d: 5 },
    top + TOPS.sot23,
    (ctx, mm) => ink(ctx, mm, '1AM', q.x + 1, q.z + 8, 0.6, LASER_INK),
  );
  if (marks) g.add(marks);
  const codes = printOver(
    'laser-rx:codes',
    { x0: 2 * P, z0: -7, w: 2.4, d: 4.4 },
    top + TOPS.r0603,
    (ctx, mm) => {
      for (const r of rs) ink(ctx, mm, r.code, 1.2, r.z + 7, 0.5, '#e4e4e4');
    },
  );
  if (codes) g.add(codes);
  // A card held in front of the window while the beam is blocked.
  const card = mesh(
    cache.part('laser-rx:card', () => {
      const cardGeo = box(14, 16, 0.6);
      cardGeo.translate(cx, 0.5, sensorZ - 9);
      return cardGeo;
    }),
    plastic(0xd8b45a, 0.7),
    'beam-block',
  );
  card.visible = false;
  card.userData.noBatch = true;
  g.add(card);
  return g;
};

/** The electromagnet (mm): a Ø20 × 15 steel pot, its potted coil and core on the face. */
const MAGNET = { r: 10, h: 15, core: 4.4, coil: 8.6 } as const;

/**
 * The electromagnet module: a 22 × 20 mm black driver board on its 3-pin
 * header (SOT-23 driver, SMA flyback diode, base and LED resistors, a lit
 * chip LED and a two-way screw terminal for the coil), and beside it the
 * 20 × 15 mm lifting magnet standing face up, its leads into the terminal,
 * holding a steel puck.
 */
const electromagnetModuleBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const b = { key: 'magnet', w: 22, d: 20, colour: 0x101012 } as const;
  const q = { x: -2.6, z: -5.4 };
  const dio = { x: 2 * P + 2.4, z: -8.2 };
  const rs = [
    { x: -2.6, z: -8.6, code: resistorCode(1000) },
    { x: 2 * P + 3, z: -4.4, code: resistorCode(1000) },
  ];
  const ledAt = { x: 2 * P + 7, z: -4.4 };
  const termZ = -b.d + 2 + 4.2;
  const lit: Mesh[] = [];
  const cx = ((def.pins.length - 1) * P) / 2;
  const { top, cz } = smallBoard(
    g,
    cache,
    def,
    b,
    (kit, t, x) => {
      sot23(kit, { x: q.x, y: t, z: q.z });
      for (const r of rs) chip(kit, '0603', 'r', { x: r.x, y: t, z: r.z });
      smaDiode(kit, { x: dio.x, y: t, z: dio.z, turn: Math.PI });
      lit.push(litChipLed(kit, cache, 'magnet', 'led', { x: ledAt.x, y: t, z: ledAt.z }));
      // The coil's two-way terminal at the back edge, its mouths facing the magnet.
      kf301(kit, [x - 2.54, x + 2.54], termZ, t, t + 8.4, { heads: true });
      for (const side of [-1, 1]) mountingHole(kit, x + side * 8.4, termZ + 0.4, t, 1.5);
    },
    (ctx, mm, u, v) => {
      copperArt(ctx, mm, {
        w: b.w,
        d: b.d,
        mask: b.colour,
        seed: 'magnet',
        width: 0.4,
        vias: 5,
        keepOut: [
          [u(cx - 5.4), v(termZ - 4), 10.8, 8.4],
          [u(dio.x - 2.6), v(dio.z - 1.6), 5.2, 3.2],
        ],
        nets: [
          [
            [u(0), v(0)],
            [u(rs[0]!.x), v(rs[0]!.z + 2)],
            [u(rs[0]!.x - 0.8), v(rs[0]!.z)],
          ],
          [
            [u(rs[0]!.x + 0.8), v(rs[0]!.z)],
            [u(q.x - 0.95), v(q.z - 1.1)],
          ],
          [
            [u(0), v(0)],
            [u(rs[1]!.x - 0.8), v(rs[1]!.z)],
          ],
          [
            [u(rs[1]!.x + 0.8), v(rs[1]!.z)],
            [u(ledAt.x - 0.9), v(ledAt.z)],
          ],
          [
            [u(q.x), v(q.z + 1.1)],
            [u(cx - 2.54), v(termZ + 3)],
          ],
          [
            [u(P), v(0)],
            [u(dio.x - 2), v(dio.z)],
            [u(cx + 2.54), v(termZ + 3)],
          ],
          [
            [u(2 * P), v(0)],
            [u(q.x + 0.95), v(q.z - 1.1)],
          ],
        ],
      });
      for (const r of rs) {
        land(ctx, mm, u(r.x - 0.75), v(r.z), 0.6, 0.9);
        land(ctx, mm, u(r.x + 0.75), v(r.z), 0.6, 0.9);
      }
      silkText(ctx, mm, 'Q1', u(q.x - 2.7), v(q.z), 0.7);
      silkText(ctx, mm, 'R1', u(rs[0]!.x - 2.3), v(rs[0]!.z), 0.7);
      silkText(ctx, mm, 'R2', u(rs[1]!.x), v(rs[1]!.z + 1.3), 0.7);
      silkText(ctx, mm, 'D1', u(dio.x), v(dio.z + 2.1), 0.7);
      silkText(ctx, mm, 'LED', u(ledAt.x), v(ledAt.z + 1.4), 0.7);
      silkDot(ctx, mm, u(dio.x - 2.7), v(dio.z), 0.25);
    },
  );
  for (const m of lit) g.add(m);
  const marks = printOver(
    'magnet:marks',
    { x0: -6, z0: -12, w: 18, d: 10 },
    top + TOPS.sot23,
    (ctx, mm) => ink(ctx, mm, 'Y1', q.x + 6, q.z + 12, 0.6, LASER_INK),
  );
  if (marks) g.add(marks);
  const sma = printOver(
    'magnet:sma',
    { x0: dio.x - 2.2, z0: dio.z - 1.3, w: 4.4, d: 2.6 },
    top + TOPS.sma,
    (ctx, mm) => ink(ctx, mm, 'M7', 1.6, 1.3, 1.0, LASER_INK),
  );
  if (sma) g.add(sma);
  const codes = printOver(
    'magnet:codes',
    { x0: -4, z0: -10, w: 14, d: 7 },
    top + TOPS.r0603,
    (ctx, mm) => {
      for (const r of rs) ink(ctx, mm, r.code, r.x + 4, r.z + 10, 0.5, '#e4e4e4');
    },
  );
  if (codes) g.add(codes);
  // The magnet: a Ø20 × 15 mm steel pot beside the board with its face up.
  const mx = cx;
  const mz = cz - b.d / 2 - 14;
  const pot = new Kit();
  const shell = turnedProfile(
    [
      [0, 0],
      [MAGNET.r - 0.4, 0],
      [MAGNET.r, 0.4],
      [MAGNET.r, MAGNET.h - 0.4],
      [MAGNET.r - 0.4, MAGNET.h],
      [MAGNET.coil + 0.4, MAGNET.h],
      [MAGNET.coil + 0.2, MAGNET.h - 0.4],
      [0, MAGNET.h - 0.4],
    ],
    72,
  );
  shell.translate(mx, 0, mz);
  pot.add(nickel(), shell);
  // The coil's potting ring between the core and the pot's wall.
  const potting = turnedProfile(
    [
      [MAGNET.coil + 0.2, MAGNET.h - 0.25],
      [MAGNET.core, MAGNET.h - 0.25],
    ],
    72,
  );
  potting.translate(mx, 0, mz);
  pot.add(epoxy(0x1e1a18), potting);
  // The ground steel core, a touch proud of the potting.
  const core = turnedProfile(
    [
      [MAGNET.core, MAGNET.h - 0.4],
      [MAGNET.core, MAGNET.h - 0.05],
      [MAGNET.core - 0.2, MAGNET.h],
      [0, MAGNET.h],
    ],
    64,
  );
  core.translate(mx, 0, mz);
  pot.add(brushed(0xc2c6cb, 0.22), core);
  // The leads' grommet low on the pot's side, facing the board.
  const grommet = cylinderY(1.6, 0.8, 32);
  grommet.rotateX(Math.PI / 2);
  grommet.translate(mx, 2.6, mz + MAGNET.r - 0.2);
  pot.add(moulded(0x1a1a1c, 0.6), grommet);
  pot.into(g, cache, 'magnet:pot', 'magnet');
  // The coil's leads from the grommet to the board's terminal mouths.
  const mouthY = top + 2.4;
  const mouthZ = termZ - 4;
  for (const side of [-1, 1])
    g.add(
      lead(
        cache,
        `magnet:wire:${side}`,
        'wire',
        [
          [mx + side * 0.7, 2.6, mz + MAGNET.r + 0.4],
          [mx + side * 1.6, 2.2, mz + MAGNET.r + 4],
          [cx + side * 2.54, mouthY - 0.6, mouthZ - 4],
          [cx + side * 2.54, mouthY, mouthZ + 0.6],
        ],
        0.5,
        plastic(side < 0 ? 0x1c1c1e : 0xb02020, 0.5),
      ),
    );
  // The steel puck it holds: on the face, or slid off beside it once let go.
  const puckGroup = new Group();
  puckGroup.name = 'puck';
  const puck = mesh(
    cache.part('magnet:puck', () => {
      const p = turnedProfile(
        [
          [0, 0],
          [7.7, 0],
          [8, 0.3],
          [8, 2.7],
          [7.7, 3],
          [0, 3],
        ],
        64,
      );
      p.translate(mx, MAGNET.h, mz);
      return p;
    }),
    brushed(0x9ca2a8, 0.4),
    'puck-disc',
  );
  puck.userData.noBatch = true;
  puckGroup.add(puck);
  g.add(puckGroup);
  return g;
};

// ---------------------------------------------------------------------------
// Bench modules: Wires land on header pins and screw terminals
// ---------------------------------------------------------------------------

/** The 4-channel relay module's board (mm), 75 × 55, and where its relays stand. */
const RELAY_BOARD = { w: 75, d: 55, front: 3.7, mask: 0x1d4fb0, relayFront: -37.4 } as const;

/**
 * The 4-channel 5 V relay module: a 75 × 55 mm blue board on brass standoffs,
 * four sealed SRD-style relays (19.2 × 15.5 × 15.4 mm) with their printed
 * ratings and lot codes, each channel's KF301 three-way terminal, PC817
 * optocoupler, SOT-23 driver, SMA flyback diode, resistors and lit chip LED,
 * the input and JD-VCC headers with the jumper, milled isolation slots,
 * copper, vias and silkscreen.
 */
const relayModuleBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const top = benchWireHeight(def);
  const pcbTop = BENCH_PCB.y + BENCH_PCB.h;
  const B = RELAY_BOARD;
  const xs = def.pins.map((p) => p.offset.x * P);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const zFront = B.front;
  const cz = zFront - B.d / 2;
  const x0 = cx - B.w / 2;
  const z0 = cz - B.d / 2;
  const u = (x: number) => x - x0;
  const v = (z: number) => z - z0;
  const board = new Kit();
  modulePcb(
    board,
    { w: B.w, d: B.d, h: BENCH_PCB.h, r: 1.2, colour: B.mask },
    { x: cx, y: BENCH_PCB.y, z: cz },
  );
  const termZ = pinAt(def, 'com1').offset.z * P;
  const holes = [
    [x0 + 2.6, zFront - 2.8],
    [x0 + B.w - 2.6, zFront - 2.8],
    [x0 + 2.6, B.relayFront - 2.5],
    [x0 + B.w - 2.6, B.relayFront - 2.5],
  ] as const;
  for (const [x, z] of holes) mountingHole(board, x, z, pcbTop, 1.55);
  standoffs(board, holes);
  // The input header (GND, IN1–IN4, VCC) and the relay supply header (GND, VCC, JD-VCC).
  for (const p of def.pins.filter((pp) => pp.offset.z === 0)) {
    const spacer = roundedBox(P - 0.08, 2.5, P - 0.08, 0.25, 0.12);
    spacer.translate(p.offset.x * P, pcbTop, 0);
    board.add(moulded(0x141416, 0.5), spacer);
  }
  const relayZ = B.relayFront + 9.6;
  const leds: Mesh[] = [];
  const channel = (n: number) => {
    const x = pinAt(def, `com${n}`).offset.x * P;
    return {
      x,
      opto: { x: x - 3.6, z: -11.5 },
      q: { x: x + 3.4, z: -14.2 },
      dio: { x: x + 3.6, z: -10.2 },
      rIn: { x: x - 3.6, z: -5.6 },
      rB: { x: x + 3.4, z: -6.6 },
      led: { x: x + 0.4, z: -4.2 },
    };
  };
  const channels = [1, 2, 3, 4].map(channel);
  for (const [i, c] of channels.entries()) {
    const n = i + 1;
    kf301(board, [c.x - 5.08, c.x, c.x + 5.08], termZ, pcbTop, top);
    relayCase(board, { colour: 0x1b56b8 }, { x: c.x, y: pcbTop, z: relayZ, turn: Math.PI / 2 });
    dip(board, { pins: 4, h: 3.5, standoff: 0.5 }, { x: c.opto.x, y: pcbTop, z: c.opto.z });
    sot23(board, { x: c.q.x, y: pcbTop, z: c.q.z });
    smaDiode(board, { x: c.dio.x, y: pcbTop, z: c.dio.z });
    chip(board, '0805', 'r', { x: c.rIn.x, y: pcbTop, z: c.rIn.z });
    chip(board, '0805', 'r', { x: c.rB.x, y: pcbTop, z: c.rB.z });
    leds.push(
      litChipLed(board, cache, 'relay-module', `ind${n}`, {
        x: c.led.x,
        y: pcbTop,
        z: c.led.z,
        turn: Math.PI / 2,
      }),
    );
    // The milled slot isolating this channel's contacts from the next.
    if (n < 4) {
      const slot = box(1.0, BENCH_PCB.h + 0.03, 12);
      slot.translate(c.x + (7 * P) / 2, BENCH_PCB.y - 0.015, B.relayFront + 7);
      board.add(cavity(), slot);
    }
  }
  const power = { x: -16.4, z: -3.2 };
  const rPower = { x: -16.4, z: -6.4 };
  leds.push(
    litChipLed(board, cache, 'relay-module', 'power', {
      x: power.x,
      y: pcbTop,
      z: power.z,
      turn: Math.PI / 2,
    }),
  );
  chip(board, '0805', 'r', { x: rPower.x, y: pcbTop, z: rPower.z, turn: Math.PI / 2 });
  board.into(g, cache, 'relay-module:board', 'pcb');
  for (const led of leds) g.add(led);
  // Wires land on the header pins' tips and the screw heads.
  for (const p of def.pins) {
    if (p.offset.z === 0) g.add(benchHeaderPin(cache, 'relay-module', p, top));
    else g.add(screwHead(cache, 'relay-module', p, top));
  }
  // The JD-VCC jumper across VCC and JD-VCC, while it is fitted.
  if (settings.jdVccJumper !== false) {
    const vcc2 = pinAt(def, 'vcc2');
    const jd = pinAt(def, 'jdvcc');
    const x = ((vcc2.offset.x + jd.offset.x) / 2) * P;
    g.add(
      mesh(
        cache.part('relay-module:jumper', () => {
          const cap = roundedBox(5.0, 6.0, 2.5, 0.35, 0.25);
          const grip = box(4.2, 0.6, 2.56);
          grip.translate(0, 4.6, 0);
          const j = mergeGeometries([cap, grip]);
          j.translate(x, pcbTop + 2.6, 0);
          return j;
        }),
        moulded(0xd8c020, 0.5),
        'jumper',
      ),
    );
  }
  // Each relay's printed legend (part number, ratings, date and lot code) on its top.
  const relayTop = pcbTop + 15.4 + 0.015;
  const legends = printOver(
    'relay-module:legends',
    { x0, z0: B.relayFront, w: B.w, d: 19.2 },
    relayTop,
    (ctx, mm) => {
      for (const [i, c] of channels.entries()) {
        const { date, lot } = lotCode(`relay-module:${i}`);
        const lx = c.x - x0;
        ink(ctx, mm, 'SRD-05VDC-SL-C', lx, 4.2, 1.6, CASE_INK, { fit: 13.6, weight: 700 });
        ink(ctx, mm, '10A 250VAC 10A 125VAC', lx, 7.4, 1.15, CASE_INK, { fit: 13.4 });
        ink(ctx, mm, '10A 30VDC 10A 28VDC', lx, 9.6, 1.15, CASE_INK, { fit: 13.4 });
        ink(ctx, mm, `${date}  ${lot}`, lx, 13.6, 1.0, CASE_INK);
      }
    },
  );
  if (legends) g.add(legends);
  // The optocouplers' laser marking, and the drivers', diodes' and resistors' codes.
  const optoTop = pcbTop + 0.5 + 3.5 + 0.015;
  const optos = printOver(
    'relay-module:optos',
    { x0, z0: -15, w: B.w, d: 7 },
    optoTop,
    (ctx, mm) => {
      for (const [i, c] of channels.entries()) {
        const { date } = lotCode(`relay-module:opto:${i}`);
        ink(ctx, mm, 'PC817', u(c.opto.x), c.opto.z + 15 - 0.9, 0.85, LASER_INK, { fit: 4.2 });
        ink(ctx, mm, `C ${date}`, u(c.opto.x), c.opto.z + 15 + 0.5, 0.75, LASER_INK, { fit: 4.2 });
      }
    },
  );
  if (optos) g.add(optos);
  const strip = { x0, z0: -16, w: B.w, d: 13 };
  const sots = printOver('relay-module:sot', strip, pcbTop + TOPS.sot23, (ctx, mm) => {
    for (const c of channels) ink(ctx, mm, 'J3Y', u(c.q.x), c.q.z + 16, 0.6, LASER_INK);
  });
  if (sots) g.add(sots);
  const smas = printOver('relay-module:sma', strip, pcbTop + TOPS.sma, (ctx, mm) => {
    for (const c of channels) ink(ctx, mm, 'M7', u(c.dio.x) - 0.4, c.dio.z + 16, 1.0, LASER_INK);
  });
  if (smas) g.add(smas);
  const codes = printOver('relay-module:chips', strip, pcbTop + TOPS.r0805, (ctx, mm) => {
    for (const c of channels) {
      ink(ctx, mm, resistorCode(1000), u(c.rIn.x), c.rIn.z + 16, 0.7, '#e4e4e4');
      ink(ctx, mm, resistorCode(1000), u(c.rB.x), c.rB.z + 16, 0.7, '#e4e4e4');
    }
    ink(ctx, mm, resistorCode(1000), u(rPower.x), rPower.z + 16, 0.7, '#e4e4e4', {
      turn: Math.PI / 2,
    });
  });
  if (codes) g.add(codes);
  // The board's copper, lands and silkscreen.
  const print = pcbPrint(
    'relay-module',
    { w: B.w, d: B.d },
    { x: cx, y: pcbTop + 0.012, z: cz },
    (ctx, mm) => {
      const nets: [number, number][][] = [];
      for (const [i, c] of channels.entries()) {
        const inPin = pinAt(def, `in${i + 1}`).offset.x * P;
        nets.push(
          [
            [u(inPin), v(0)],
            [u(c.rIn.x + 1), v(c.rIn.z)],
          ],
          [
            [u(c.rIn.x - 1), v(c.rIn.z)],
            [u(c.opto.x - 1.27), v(c.opto.z + 3.8)],
          ],
          [
            [u(c.opto.x + 1.27), v(c.opto.z - 3.8)],
            [u(c.q.x - 0.95), v(c.q.z + 1.1)],
          ],
          [
            [u(c.q.x), v(c.q.z - 1.1)],
            [u(c.x - 6), v(B.relayFront + 2)],
          ],
          [
            [u(c.dio.x + 2), v(c.dio.z)],
            [u(c.x + 6), v(B.relayFront + 2)],
          ],
          [
            [u(c.rB.x), v(c.rB.z - 0.8)],
            [u(c.q.x + 0.95), v(c.q.z + 1.1)],
          ],
        );
      }
      copperArt(ctx, mm, {
        w: B.w,
        d: B.d,
        mask: B.mask,
        seed: 'relay-module',
        width: 0.4,
        vias: 26,
        keepOut: [
          [0, v(B.relayFront) - 0.5, B.w, 20],
          [0, v(termZ) - 4.4, B.w, 8.6],
          ...channels.map((c) => [u(c.x) - 6, v(-16.5), 12, 14] as const),
        ],
        nets: [
          ...nets,
          [
            [u(pinAt(def, 'vcc2').offset.x * P), v(0)],
            [u(power.x), v(power.z - 1)],
          ],
        ],
      });
      // Lands round the chip parts' ends and the diodes' tabs.
      for (const c of channels) {
        for (const r of [c.rIn, c.rB]) {
          land(ctx, mm, u(r.x - 0.95), v(r.z), 0.7, 1.4);
          land(ctx, mm, u(r.x + 0.95), v(r.z), 0.7, 1.4);
        }
        land(ctx, mm, u(c.dio.x - 2.0), v(c.dio.z), 1.5, 1.7);
        land(ctx, mm, u(c.dio.x + 2.0), v(c.dio.z), 1.5, 1.7);
        // Silkscreen: outlines, designators and the pin-1 marks.
        const n = channels.indexOf(c) + 1;
        silkBox(ctx, mm, u(c.opto.x - 2.6), v(c.opto.z - 4.4), 5.2, 8.8);
        silkDot(ctx, mm, u(c.opto.x - 3.3), v(c.opto.z + 4.2));
        silkText(ctx, mm, `U${n}`, u(c.opto.x - 3.8), v(c.opto.z - 3.2), 0.8);
        silkText(ctx, mm, `Q${n}`, u(c.q.x + 2.5), v(c.q.z), 0.75);
        silkText(ctx, mm, `D${n}`, u(c.dio.x), v(c.dio.z + 2.2), 0.75);
        silkText(ctx, mm, `R${2 * n - 1}`, u(c.rIn.x), v(c.rIn.z + 1.5), 0.7);
        silkText(ctx, mm, `R${2 * n}`, u(c.rB.x), v(c.rB.z + 1.5), 0.7);
        silkText(ctx, mm, `IN${n}`, u(c.led.x + 1.9), v(c.led.z), 0.7);
        silkText(ctx, mm, `K${n}`, u(c.x), v(B.relayFront + 19.2 + 1.1), 1.0);
        for (const [id, text] of [
          ['no', 'NO'],
          ['com', 'COM'],
          ['nc', 'NC'],
        ] as const) {
          const p = pinAt(def, `${id}${n}`);
          silkText(ctx, mm, text, u(p.offset.x * P), v(B.relayFront - 2.4), 0.9);
        }
      }
      for (const p of def.pins.filter((pp) => pp.offset.z === 0))
        ink(ctx, mm, p.name, u(p.offset.x * P), v(2.35), 0.75, SILK, { fit: 2.4, weight: 700 });
      silkBox(ctx, mm, u(-1.45), v(-1.45), 6 * P + 0.35, 2.9);
      silkBox(ctx, mm, u(-5 * P - 1.45), v(-1.45), 3 * P + 0.35, 2.9);
      silkText(ctx, mm, 'PWR', u(power.x - 2.2), v(power.z), 0.7);
      silkText(ctx, mm, '4 RELAY MODULE', u(28.5), v(1.4), 1.3);
    },
  );
  if (print) g.add(print);
  return g;
};

/** The solid-state relay (mm): a 62.5 × 45 × 22.5 case on a 3 mm aluminium base plate. */
const SSR_CASE = {
  w: 62.5,
  d: 45,
  h: 22.5,
  plate: 3,
  pocket: 9.2,
  floor: 20.6,
  holeAcross: 47.6,
} as const;

/** A rounded rectangle outline (mm) centred on (x, y), for shapes and their holes. */
function rectPath(path: Shape | Path, x: number, y: number, w: number, d: number, r: number): void {
  const hw = w / 2;
  const hd = d / 2;
  path.moveTo(x - hw + r, y - hd);
  path.lineTo(x + hw - r, y - hd);
  path.absarc(x + hw - r, y - hd + r, r, -Math.PI / 2, 0, false);
  path.lineTo(x + hw, y + hd - r);
  path.absarc(x + hw - r, y + hd - r, r, 0, Math.PI / 2, false);
  path.lineTo(x - hw + r, y + hd);
  path.absarc(x - hw + r, y + hd - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(x - hw, y - hd + r);
  path.absarc(x - hw + r, y - hd + r, r, Math.PI, Math.PI * 1.5, false);
}

/** A flat slab from a shape in (x, z) plan, `h` thick, standing on y = 0. */
function plan(shape: Shape, h: number, bevel = 0): BufferGeometry {
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(0.001, h - 2 * bevel),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 16,
  });
  // Shape y → −z after the turn; flip so plan y is +z.
  g.rotateX(Math.PI / 2);
  g.translate(0, h - bevel, 0);
  return g;
}

/**
 * A panel-mount solid-state relay (SSR-25 DA style, generic): a 62.5 × 45 ×
 * 22.5 mm black case on its aluminium base plate, four M4 screw terminals with
 * saddle clamps in moulded pockets, two counterbored Ø4.5 mounting holes on
 * 47.6 mm centres, the printed legend, terminal numbers and lot code, the
 * input LED, and the hinged clear cover with access holes over the screws.
 */
const solidStateRelayBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const top = benchWireHeight(def);
  const C = SSR_CASE;
  const xs = def.pins.map((p) => p.offset.x * P);
  const zs = def.pins.map((p) => p.offset.z * P);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
  const body = new Kit();
  const black = moulded(0x1a1a1d, 0.55);
  // The aluminium base plate and the case on it, up to the pockets' floor.
  body.add(brushed(0xc4c8cd, 0.35), roundedBox(C.w, C.plate, C.d, 1.2, 0.3), { x: cx, z: cz });
  body.add(black, roundedBox(C.w - 0.6, C.floor - C.plate + 0.2, C.d - 0.6, 1.6, 0.05), {
    x: cx,
    y: C.plate - 0.2,
    z: cz,
  });
  // The top rim round the pockets and mounting counterbores (plan x → x, plan y → z).
  const holes = [-1, 1].map((side) => ({ x: cx + (side * C.holeAcross) / 2, z: cz }));
  const rim = new Shape();
  rectPath(rim, 0, 0, C.w - 0.6, C.d - 0.6, 1.6);
  for (const p of def.pins) {
    const pocket = new Path();
    rectPath(pocket, p.offset.x * P - cx, p.offset.z * P - cz, C.pocket, C.pocket, 0.8);
    rim.holes.push(pocket);
  }
  for (const hole of holes) {
    const bore = new Path();
    bore.absarc(hole.x - cx, 0, 3.6, 0, Math.PI * 2, true);
    rim.holes.push(bore);
  }
  body.add(black, plan(rim, C.h - C.floor, 0.3), { x: cx, y: C.floor, z: cz });
  // The mounting holes through, at the counterbores' floors.
  for (const hole of holes) {
    const bore = cylinderY(2.25, 0.03, 40);
    bore.translate(hole.x, C.floor + 0.01, hole.z);
    body.add(cavity(), bore);
  }
  // The moulding's parting seam round the case, a little under the rim.
  body.add(moulded(0x101012, 0.6), roundedBox(C.w - 0.5, 0.08, C.d - 0.5, 1.6, 0.01), {
    x: cx,
    y: C.plate + 4,
    z: cz,
  });
  // Each terminal: the square saddle clamp on the pocket floor, and the screw's slots.
  for (const p of def.pins) {
    const x = p.offset.x * P;
    const z = p.offset.z * P;
    body.add(nickel(), roundedBox(7.4, 0.7, 7.4, 0.4, 0.1), { x, y: C.floor, z });
    for (const turn of [0.6, 0.6 + Math.PI / 2]) {
      const slot = box(5.2, 0.05, 0.7);
      slot.rotateY(turn);
      slot.translate(x, top - 0.04, z);
      body.add(cavity(), slot);
    }
  }
  // The hinged clear cover over the top, with access holes over the screws.
  const cover = new Shape();
  rectPath(cover, 0, 0, C.w - 3, C.d - 3, 1.4);
  for (const p of def.pins) {
    const hole = new Path();
    hole.absarc(p.offset.x * P - cx, p.offset.z * P - cz, 4.1, 0, Math.PI * 2, true);
    cover.holes.push(hole);
  }
  body.add(translucent(0x8a969e, 0.1), plan(cover, 0.8, 0.2), { x: cx, y: C.h + 0.05, z: cz });
  for (const side of [-1, 1]) {
    const knuckle = cylinderX(0.9, 8, 24);
    knuckle.translate(cx + side * 12, C.h + 0.6, cz - C.d / 2 + 1.6);
    body.add(translucent(0x8a969e, 0.1), knuckle);
  }
  body.into(g, cache, 'ssr:body', 'body');
  for (const p of def.pins) g.add(screwHead(cache, 'ssr', p, top, 3.5, 2.6));
  g.add(
    mesh(
      cache.part('ssr:led', () => {
        const lens = cylinderY(1.2, 0.4, 32, 1.0);
        lens.translate(cx - 15, C.h, cz + 3.5);
        return lens;
      }),
      lightMaterial(0x5a1010, 0xff2a1a, { translucent: true }),
      'light:led',
    ),
  );
  const { date, lot } = lotCode('solid-state-relay');
  const label = printOver(
    'ssr:label',
    { x0: cx - C.w / 2, z0: cz - C.d / 2, w: C.w, d: C.d },
    C.h + 0.012,
    (ctx, mm) => {
      const mx = C.w / 2;
      const my = C.d / 2;
      ink(ctx, mm, 'SSR-25 DA', mx, my - 6.2, 3.0, CASE_INK, { weight: 800, fit: 26 });
      ink(ctx, mm, 'SOLID STATE RELAY', mx, my - 2.6, 1.5, CASE_INK, { fit: 26 });
      ink(ctx, mm, 'INPUT 3-32VDC', mx, my + 0.6, 1.5, CASE_INK, { fit: 26 });
      ink(ctx, mm, 'OUTPUT 24-380VAC 25A', mx, my + 3.2, 1.5, CASE_INK, { fit: 26 });
      ink(ctx, mm, `${date} ${lot}`, mx, my + 6.6, 1.2, CASE_INK);
      ctx.strokeStyle = CASE_INK;
      ctx.lineWidth = mm(0.2);
      ctx.strokeRect(mm(mx - 14), mm(my - 9.4), mm(28), mm(18.2));
      ink(ctx, mm, 'IN', mx - 15, my + 6, 1.0, CASE_INK);
      for (const p of def.pins) {
        const px = p.offset.x * P - (cx - C.w / 2);
        const pz = p.offset.z * P - (cz - C.d / 2);
        const inward = p.offset.x * P < cx ? 1 : -1;
        const name = p.name.replace(' ', '');
        const sign = p.id.startsWith('load') ? '~' : '';
        ink(ctx, mm, `${name}${sign}`, px + inward * 7.4, pz, 2.0, CASE_INK, { weight: 700 });
      }
    },
  );
  if (label) g.add(label);
  return g;
};

/** The IRF520 driver module's board (mm): 33.4 × 24, black. */
const IRF520_BOARD = { w: 33.4, d: 24, front: 2.2, mask: 0x111113 } as const;

/**
 * The IRF520 MOSFET driver module: a 33.4 × 24 mm black board on brass
 * standoffs, the IRF520N standing in its TO-220 (tab, hole, notches, formed
 * leads, laser marking and lot code), two KF301 two-way terminals (V+/V− to
 * the load, VIN/GND from its supply), the SIG/VCC/GND header, the gate and
 * LED resistors and the lit chip LED, copper, vias and silkscreen.
 */
const irf520ModuleBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const top = benchWireHeight(def);
  const pcbTop = BENCH_PCB.y + BENCH_PCB.h;
  const B = IRF520_BOARD;
  const xs = def.pins.map((p) => p.offset.x * P);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cz = B.front - B.d / 2;
  const x0 = cx - B.w / 2;
  const z0 = cz - B.d / 2;
  const u = (x: number) => x - x0;
  const v = (z: number) => z - z0;
  const board = new Kit();
  modulePcb(
    board,
    { w: B.w, d: B.d, h: BENCH_PCB.h, r: 1.0, colour: B.mask },
    { x: cx, y: BENCH_PCB.y, z: cz },
  );
  const holes = [
    [x0 + 3, B.front - 3],
    [x0 + B.w - 3, B.front - 3],
  ] as const;
  for (const [x, z] of holes) mountingHole(board, x, z, pcbTop, 1.5);
  standoffs(board, [...holes, [x0 + 3, z0 + 6], [x0 + B.w - 3, z0 + 6]]);
  for (const p of def.pins.filter((pp) => pp.offset.z === 0)) {
    const spacer = roundedBox(P - 0.08, 2.5, P - 0.08, 0.25, 0.12);
    spacer.translate(p.offset.x * P, pcbTop, 0);
    board.add(moulded(0x141416, 0.5), spacer);
  }
  const termZ = pinAt(def, 'vplus').offset.z * P;
  for (const pair of [
    ['vplus', 'vminus'],
    ['vin', 'gndIn'],
  ] as const)
    kf301(
      board,
      pair.map((id) => pinAt(def, id).offset.x * P),
      termZ,
      pcbTop,
      top,
    );
  // The IRF520N in its TO-220, standing with its tab to the back (−z) and its leads formed down.
  const to = { x: 2.54, z: -8.4, lift: 3.4 };
  to220Body(board, { x: to.x, y: pcbTop + to.lift, z: to.z });
  for (const dx of [-2.54, 0, 2.54]) {
    const shoulder = box(TO220.shoulder, 1.4, TO220.leadThick);
    shoulder.translate(to.x + dx, pcbTop + to.lift - 1.4, to.z);
    board.add(tin(), shoulder);
    const leg = box(TO220.lead, to.lift - 1.4 + 0.02, TO220.leadThick);
    leg.translate(to.x + dx, pcbTop, to.z);
    board.add(tin(), leg);
    solderJoint(board, to.x + dx, to.z, pcbTop, 0.85);
  }
  const rGate = { x: -6.4, z: -4.2 };
  const rDown = { x: -6.4, z: -7.2 };
  const rLed = { x: 10.6, z: -4.2 };
  const ledAt = { x: 10.6, z: -7.4 };
  for (const r of [rGate, rDown, rLed]) chip(board, '0805', 'r', { x: r.x, y: pcbTop, z: r.z });
  const led = litChipLed(board, cache, 'irf520', 'led', { x: ledAt.x, y: pcbTop, z: ledAt.z });
  board.into(g, cache, 'irf520:board', 'pcb');
  g.add(led);
  const { date, lot } = lotCode('irf520-module');
  const name = packageMarking(
    'irf520:name',
    ['IRF520N', `${date} ${lot}`],
    { w: 7.6, d: 3.4 },
    { x: to.x, y: pcbTop + to.lift + 4.6, z: to.z + TO220.front + 0.012 },
    { facing: 'front', colour: LASER_INK },
  );
  if (name) g.add(name);
  const codes = printOver(
    'irf520:codes',
    { x0, z0: -9, w: B.w, d: 6 },
    pcbTop + TOPS.r0805,
    (ctx, mm) => {
      ink(ctx, mm, resistorCode(1000), u(rGate.x), rGate.z + 9, 0.7, '#e4e4e4');
      ink(ctx, mm, resistorCode(10e3), u(rDown.x), rDown.z + 9, 0.7, '#e4e4e4');
      ink(ctx, mm, resistorCode(1000), u(rLed.x), rLed.z + 9, 0.7, '#e4e4e4');
    },
  );
  if (codes) g.add(codes);
  for (const p of def.pins) {
    if (p.offset.z === 0) g.add(benchHeaderPin(cache, 'irf520', p, top));
    else g.add(screwHead(cache, 'irf520', p, top));
  }
  const pin = (id: string) => pinAt(def, id).offset.x * P;
  const print = pcbPrint(
    'irf520',
    { w: B.w, d: B.d },
    { x: cx, y: pcbTop + 0.012, z: cz },
    (ctx, mm) => {
      copperArt(ctx, mm, {
        w: B.w,
        d: B.d,
        mask: B.mask,
        seed: 'irf520',
        width: 0.4,
        vias: 8,
        keepOut: [
          [u(to.x - 5.4), v(to.z - 3), 10.8, 5],
          [0, v(termZ) - 4.4, B.w, 8.6],
        ],
        nets: [
          [
            [u(pin('sig')), v(0)],
            [u(rGate.x + 1), v(rGate.z)],
          ],
          [
            [u(rGate.x - 1), v(rGate.z)],
            [u(rDown.x - 1), v(rDown.z)],
            [u(to.x - 2.54), v(to.z)],
          ],
          [
            [u(pin('sig')), v(0)],
            [u(rLed.x - 1), v(rLed.z)],
          ],
          [
            [u(rLed.x + 1), v(rLed.z)],
            [u(ledAt.x + 1), v(ledAt.z)],
          ],
          [
            [u(pin('gnd')), v(0)],
            [u(to.x + 2.54), v(to.z)],
          ],
        ],
      });
      // The wide load traces: drain to V−, source to GND, and VIN across to V+.
      ctx.strokeStyle = traceColour(B.mask);
      ctx.lineCap = 'round';
      ctx.lineWidth = mm(1.6);
      const wide = (pts: readonly (readonly [number, number])[]) => {
        ctx.beginPath();
        pts.forEach(([x, z], i) =>
          i ? ctx.lineTo(mm(u(x)), mm(v(z))) : ctx.moveTo(mm(u(x)), mm(v(z))),
        );
        ctx.stroke();
      };
      wide([
        [to.x, to.z],
        [to.x, -12.4],
        [-3, -12.4],
        [pin('vminus'), -14.5],
        [pin('vminus'), termZ],
      ]);
      wide([
        [to.x + 2.54, to.z],
        [to.x + 5.06, -10.9],
        [13, -10.9],
        [pin('gndIn'), -13.1],
        [pin('gndIn'), termZ],
      ]);
      // VIN and V+ are joined on the bottom layer, through a via at each.
      wide([
        [pin('vplus'), termZ],
        [pin('vplus'), -13],
      ]);
      wide([
        [pin('vin'), termZ],
        [pin('vin'), -13],
      ]);
      for (const x of [pin('vplus'), pin('vin')]) {
        ctx.fillStyle = traceColour(B.mask, 0.35);
        ctx.beginPath();
        ctx.arc(mm(u(x)), mm(v(-13)), mm(0.7), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(10, 10, 12, 0.6)';
        ctx.beginPath();
        ctx.arc(mm(u(x)), mm(v(-13)), mm(0.3), 0, Math.PI * 2);
        ctx.fill();
      }
      for (const r of [rGate, rDown, rLed]) {
        land(ctx, mm, u(r.x - 0.95), v(r.z), 0.7, 1.4);
        land(ctx, mm, u(r.x + 0.95), v(r.z), 0.7, 1.4);
      }
      for (const p of def.pins) {
        const z = p.offset.z === 0 ? -2.3 : termZ + 5.4;
        silkText(ctx, mm, p.name, u(p.offset.x * P), v(z), 0.85);
      }
      silkBox(ctx, mm, u(-1.45), v(-1.45), 3 * P + 0.35, 2.9);
      silkBox(ctx, mm, u(to.x - 5.3), v(to.z - 2.9), 10.6, 5.0);
      silkText(ctx, mm, 'Q1', u(to.x), v(to.z - 3.8), 0.8);
      silkText(ctx, mm, 'R1', u(rGate.x - 2.3), v(rGate.z), 0.7);
      silkText(ctx, mm, 'R2', u(rDown.x - 2.3), v(rDown.z), 0.7);
      silkText(ctx, mm, 'R3', u(rLed.x + 2.3), v(rLed.z), 0.7);
      silkText(ctx, mm, 'D1', u(ledAt.x + 2.3), v(ledAt.z), 0.7);
    },
  );
  if (print) g.add(print);
  return g;
};

export const LIGHT_POWER_BUILDERS: Readonly<Record<string, Builder>> = {
  bpw34: bpw34Builder,
  laserDiode: laserDiodeBuilder,
  bb910: bb910Builder,
  neonLamp: neonBuilder,
  grainOfWheat: grainOfWheatBuilder,
  starLed: starLedBuilder,
  slottedSwitch: slottedSwitchBuilder,
  ky008: ky008Builder,
  laserReceiver: laserReceiverBuilder,
  electromagnetModule: electromagnetModuleBuilder,
  relayModule: relayModuleBuilder,
  solidStateRelay: solidStateRelayBuilder,
  irf520Module: irf520ModuleBuilder,
};
