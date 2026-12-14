import { ExtrudeGeometry, Group, Shape, type BufferGeometry, type Object3D } from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import { brushed, cavity, metal, moulded, nickel, plastic, tin } from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderY, mesh } from './helpers';
import {
  Kit,
  flatLead,
  hexNut,
  lotCode,
  mergeGeometries,
  microswitchBody,
  packageMarking,
  relayCase,
  roundedBox,
  slideSwitchBody,
  solderLug,
  switchLathe,
  tactSwitch,
  threadedBushing,
  washer,
} from './parts';

/**
 * The switches and relays of #309, modelled on the real parts to their
 * datasheet sizes (ADR-0101): tactile switches with their stamped frames,
 * arcade and self-locking buttons, MTS-style bat toggles with their threaded
 * bushings, nuts, keyed washers and solder lugs, a KCD1 rocker, a key
 * switch with its lock and key, SS12D00-style slide switches, KW11-style
 * lever microswitches and sealed SRD-style sugar-cube relays.
 *
 * The parts that move keep their names: a button's `cap` (pressed by the
 * scene), a toggle's `lever`, a slide switch's `slider`, a microswitch's
 * lever (its `cap`) and the relay's `relay-armature`, sealed inside its case.
 * Every Pin's lead is its own mesh down into its Hole (`tagPinLeads`).
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;

/** A stamped flat lead standing in the Hole at (x, z), up to `top`, turned `turn` about y. */
function stampedLead(
  cache: GeometryCache,
  key: string,
  x: number,
  z: number,
  p: { w: number; t: number; top: number; turn?: number },
): Object3D {
  return mesh(
    cache.part(`sw:lead:${key}:${x}:${z}:${p.w}:${p.t}:${p.top}:${p.turn ?? 0}`, () => {
      const g = flatLead(p.w, p.t, p.top, D);
      if (p.turn) g.rotateY(p.turn);
      g.translate(x, 0, z);
      return g;
    }),
    tin(),
  );
}

/**
 * A solder lug (its width across z) standing on the Board over the Hole at
 * (x, z), up into a body at `top`, its cut-down tip into the Hole. The tip is
 * a plain box so the lead's bottom centre is exact (`tagPinLeads`).
 */
function lugLead(
  cache: GeometryCache,
  key: string,
  x: number,
  z: number,
  p: { w: number; t: number; top: number; hole: number },
): Object3D {
  return mesh(
    cache.part(`sw:lug:${key}:${x}:${z}:${p.w}:${p.top}`, () => {
      const tip = box(0.8, -D + 0.3, p.t);
      tip.translate(0, D, 0);
      const blade = solderLug(p.w, p.top, p.t, p.hole);
      const g = mergeGeometries([tip, blade]);
      g.rotateY(Math.PI / 2);
      g.translate(x, 0, z);
      return g;
    }),
    tin(),
  );
}

// ---------------------------------------------------------------------------
// Push buttons
// ---------------------------------------------------------------------------

/**
 * A 6 × 6 mm tact switch's leg at (x, z): out of the body's side (facing
 * `inward`, ±z) as a flat tab, then straight down into the Hole.
 */
function tactLeg(cache: GeometryCache, x: number, z: number, inward: number): Object3D {
  return mesh(
    cache.part(`sw:tactleg:${x}:${z}`, () => {
      const down = flatLead(0.7, 0.25, 0.8, D);
      const tab = box(0.7, 0.25, 1.35);
      tab.translate(0, 0.55, inward * (1.35 / 2 - 0.35));
      const g = mergeGeometries([down, tab]);
      g.translate(x, 0, z);
      return g;
    }),
    tin(),
  );
}

/** Generic 6 × 6 × 5 mm THT tact switch (TS-665-style drawing): base 3.45, cover 0.25, plunger Ø3.5 to 5.0. */
const TACT6 = { size: 6, baseH: 3.15, feet: 0.3, plungerR: 1.75, top: 5 } as const;
/** Generic 12 × 12 × 7.3 mm tact switch (TS-1212-style drawing) under an Ø11.6 round A24-style cap. */
const TACT12 = { size: 12, baseH: 3.4, feet: 0.3, top: 7.3, capR: 5.8 } as const;
/** A generic 24 mm arcade button: Ø27.5 bezel, Ø23.5 threaded housing 20 long, Ø19.5 plunger. */
const ARCADE = {
  bezelR: 13.75,
  housingR: 11.75,
  housingLen: 20,
  plungerR: 9.75,
  nutR: 14.6,
} as const;
/** A generic 8.5 × 8.5 mm self-locking push switch: body 9 tall, 2.4 mm square stem. */
const LATCH = { size: 8.5, h: 9, stem: 2.4, cap: 6.8 } as const;

export const pushButtonModel: Builder = (cache, settings, def) => {
  const g = new Group();
  const cx = P;
  const cz = -1.5 * P;
  const look = def.id;
  const body = new Kit();
  const cap = new Group();
  cap.name = 'cap';
  const capKit = new Kit();
  const at = { x: cx, z: cz };
  const pins: [number, number][] = [
    [0, 0],
    [2 * P, 0],
    [0, -3 * P],
    [2 * P, -3 * P],
  ];
  if (look === 'arcade-button') {
    // A panel button: too big to plug in, so it stands on the Bench beside its
    // Holes (towards −x, clear of their strips) on flying wires to its microswitch.
    const ax = -(ARCADE.nutR + 2.2);
    // The KW11-style microswitch clipped under the housing, its terminals down.
    const swY = 1.6;
    const swH = microswitchBody(body, { plungerX: 0 }, { x: ax, y: swY, z: cz });
    for (const dx of [-4.4, 0, 4.4]) {
      body.add(tin(), solderLug(1.6, 1.7, 0.5, 0.6), { x: ax + dx, y: 0.1, z: cz });
    }
    // The housing's clip frame round the microswitch.
    const frameY = swY + swH * 0.35;
    for (const side of [-1, 1]) {
      const arm = box(9, swH * 0.65 + 1.2, 0.8);
      arm.translate(0, 0, side * 3.35);
      body.add(moulded(0x18181a, 0.5), arm, { x: ax, y: frameY, z: cz });
    }
    const housingY = swY + swH + 0.6;
    const housing = threadedBushing({
      r: ARCADE.housingR,
      len: ARCADE.housingLen,
      pitch: 1.5,
      bore: 9,
      segments: 72,
    });
    body.add(moulded(0x161618, 0.45), housing, { x: ax, y: housingY, z: cz });
    // The ribbed ring nut.
    const nutY = housingY + 6;
    body.add(
      moulded(0x141416, 0.5),
      switchLathe(
        [
          [ARCADE.housingR + 0.1, 0],
          [ARCADE.nutR, 0],
          [ARCADE.nutR, 3.2],
          [ARCADE.housingR + 0.1, 3.2],
        ],
        72,
      ),
      { x: ax, y: nutY, z: cz },
    );
    for (let i = 0; i < 16; i++) {
      const rib = box(1, 3.2, 1.2);
      rib.translate(ARCADE.nutR + 0.4, 0, 0);
      rib.rotateY((i / 16) * Math.PI * 2);
      body.add(moulded(0x141416, 0.5), rib, { x: ax, y: nutY, z: cz });
    }
    const bezelY = housingY + ARCADE.housingLen;
    body.add(
      moulded(0x161618, 0.35),
      switchLathe(
        [
          [ARCADE.housingR - 0.5, 0],
          [ARCADE.bezelR, 0],
          [ARCADE.bezelR, 1.4],
          [ARCADE.bezelR - 0.5, 2.6],
          [ARCADE.bezelR - 1.4, 3.1],
          [ARCADE.plungerR + 0.5, 3.1],
          [ARCADE.plungerR + 0.3, 1.5],
        ],
        72,
      ),
      { x: ax, y: bezelY, z: cz },
    );
    // The plunger: a shallow dome inside the bezel.
    const r = ARCADE.plungerR;
    capKit.add(
      plastic(0xc8211b, 0.28),
      switchLathe(
        [
          [0, 0],
          [r, 0],
          [r, 3.4],
          [r - 0.6, 4.4],
          [r * 0.7, 5],
          [r * 0.35, 5.3],
          [0, 5.35],
        ],
        72,
      ),
      { x: ax, y: bezelY + 0.6, z: cz },
    );
    // Flying wires from each Hole up to the microswitch's COM and NO terminals.
    for (const [x, z] of pins) {
      const tx = ax + (x === 0 ? -4.4 : 4.4);
      g.add(
        mesh(
          cache.part(`sw:arcade:wire:${x}:${z}`, () =>
            bentLeg(
              [
                [x, D, z],
                [x, 0.6, z],
                [x - 1.6, 1.4, z + (cz - z) * 0.3],
                [tx + (x - tx) * 0.45, 1.2, cz + (z - cz) * 0.5],
                [tx, 0.5, cz + Math.sign(z - cz) * 0.4],
              ],
              0.3,
            ),
          ),
          tin(),
        ),
      );
    }
  } else if (look === 'latching-push-button') {
    // The moulded housing, held in a stamped steel U-frame, on four straight legs.
    const s = LATCH.size;
    body.add(moulded(0x2a2a2d, 0.5), roundedBox(s, LATCH.h, s, 0.3, 0.2), { ...at, y: 0.3 });
    const steel = nickel();
    const strapW = 4.2;
    const plate = box(s + 0.6, 0.3, strapW);
    plate.translate(0, LATCH.h + 0.3, 0);
    body.add(steel, plate, at);
    for (const side of [-1, 1]) {
      const strap = box(0.3, LATCH.h - 1.2, strapW);
      strap.translate(side * (s / 2 + 0.15), 1.5, 0);
      body.add(steel, strap, at);
      // The folded tab clinched under the housing.
      const tab = box(1.4, 0.3, strapW * 0.6);
      tab.translate(side * (s / 2 - 0.4), 0.3, 0);
      body.add(steel, tab, at);
      const window = box(0.04, 2.2, strapW * 0.5);
      window.translate(side * (s / 2 + 0.31), LATCH.h * 0.45, 0);
      body.add(cavity(), window, at);
    }
    const hole = box(LATCH.stem + 0.6, 0.04, LATCH.stem + 0.6);
    hole.translate(0, LATCH.h + 0.6, 0);
    body.add(cavity(), hole, at);
    // The stem and the square cap pushed onto it; latched on, it stays down.
    const stem = box(LATCH.stem, 3.2, LATCH.stem);
    stem.translate(0, LATCH.h + 0.5, 0);
    capKit.add(plastic(0xf2f0ea, 0.5), stem, at);
    const top = roundedBox(LATCH.cap, 4, LATCH.cap, 0.9, 0.6);
    top.translate(0, LATCH.h + 3.4, 0);
    capKit.add(plastic(0xf2f0ea, 0.42), top, at);
    cap.position.y = settings.on === true ? -1.6 : 0;
    for (const [x, z] of pins)
      g.add(stampedLead(cache, 'latch', x, z, { w: 0.8, t: 0.3, top: 0.8 }));
  } else if (look === 'tactile-button-12mm') {
    const top = tactSwitch(body, TACT12, at);
    // The plunger's round boss and square stem, under the round cap.
    const boss = cylinderY(3.3, 1.2, 48);
    boss.translate(0, top - 0.2, 0);
    capKit.add(moulded(0x1d1d1f, 0.45), boss, at);
    const stem = box(3.6, TACT12.top - top - 0.6, 3.6);
    stem.translate(0, top + 0.6, 0);
    capKit.add(moulded(0x1d1d1f, 0.45), stem, at);
    const r = TACT12.capR;
    capKit.add(
      plastic(0x2a5bc8, 0.35),
      switchLathe(
        [
          [0, 0],
          [r, 0],
          [r, 4.2],
          [r - 0.25, 4.85],
          [r - 0.8, 5.1],
          [r * 0.5, 4.95],
          [0, 4.9],
        ],
        64,
      ),
      { ...at, y: top + 1.6 },
    );
    for (const [x, z] of pins)
      g.add(stampedLead(cache, 'tact12', x, z, { w: 1, t: 0.3, top: TACT12.feet + 0.6 }));
  } else {
    const top = tactSwitch(body, TACT6, at);
    capKit.add(
      moulded(0x141416, 0.4),
      switchLathe(
        [
          [0, 0],
          [TACT6.plungerR, 0],
          [TACT6.plungerR, TACT6.top - top + 0.3 - 0.2],
          [TACT6.plungerR - 0.2, TACT6.top - top + 0.3],
          [0, TACT6.top - top + 0.3],
        ],
        48,
      ),
      { ...at, y: top - 0.3 },
    );
    for (const [x, z] of pins) g.add(tactLeg(cache, x, z, z === 0 ? -1 : 1));
  }
  body.into(g, cache, `sw:button:${look}:body`, 'body');
  for (const m of capKit.meshes(cache, `sw:button:${look}:cap`, 'cap')) cap.add(m);
  g.add(cap);
  return g;
};

// ---------------------------------------------------------------------------
// Toggle, rocker and key switches
// ---------------------------------------------------------------------------

/** A bat-handle toggle's sizes (mm). */
interface BatToggle {
  /** Body: `w` along x, `d` along z, `h` tall. */
  readonly w: number;
  readonly d: number;
  readonly h: number;
  /** Bushing radius, length and thread pitch; nut across flats and thickness; washer OD. */
  readonly bushR: number;
  readonly bushLen: number;
  readonly pitch: number;
  readonly nutAf: number;
  readonly nutH: number;
  readonly washer: number;
  /** Bat length from the bushing top, and its radius at the root and tip. */
  readonly bat: number;
  readonly batR: number;
  readonly tipR: number;
}

/**
 * MTS-102-style miniature toggle: body 13 × 7.8 × 9.5, M6 × 0.75 bushing 9
 * long, lever ≈ 10 (xuruiswitch.com MTS-102 drawing; hobbyelectronica.nl:
 * lever 9.5 × Ø3, 6 mm hole). Hex nut 8 AF × 2, keyed washer Ø10.
 */
const MTS: BatToggle = {
  w: 13,
  d: 7.8,
  h: 9.5,
  bushR: 3,
  bushLen: 9,
  pitch: 0.75,
  nutAf: 8,
  nutH: 2,
  washer: 10,
  bat: 10,
  batR: 1.2,
  tipR: 1.5,
};
/** A subminiature toggle (SMTS-style): body 8 × 6 × 7, M5 × 0.5 bushing 5 long, lever 7. */
const SUB: BatToggle = {
  w: 8,
  d: 6,
  h: 7,
  bushR: 2.5,
  bushLen: 5,
  pitch: 0.5,
  nutAf: 7,
  nutH: 1.6,
  washer: 8.2,
  bat: 7,
  batR: 0.9,
  tipR: 1.15,
};

/**
 * A bat toggle's fixed parts on `kit`, its body's bottom at `y`: the moulded
 * case, the steel frame folded down its ends, the threaded bushing, the keyed
 * washer and the hex nut. Returns the bushing's top height.
 */
function batToggleBody(kit: Kit, t: BatToggle, at: { x: number; y: number; z: number }): number {
  kit.add(moulded(0x1b1b1d, 0.5), roundedBox(t.w, t.h, t.d, 0.35, 0.25), at);
  const steel = brushed(0xc9cdd2, 0.22);
  const frameY = at.y + t.h;
  kit.add(steel, roundedBox(t.w + 0.2, 0.5, t.d + 0.3, 0.3, 0.08), { ...at, y: frameY });
  for (const side of [-1, 1]) {
    const strap = box(0.4, t.h * 0.45, t.d * 0.55);
    strap.translate(side * (t.w / 2 + 0.2), frameY - t.h * 0.45, 0);
    kit.add(steel, strap, { x: at.x, z: at.z });
  }
  const bushY = frameY + 0.5;
  // The bushing's hex shoulder, then the thread.
  kit.add(steel, hexNut(t.bushR * 2.5, 0.8, t.bushR * 0.6), { ...at, y: bushY });
  kit.add(
    nickel(),
    threadedBushing({ r: t.bushR, len: t.bushLen - 0.8, pitch: t.pitch, bore: t.bushR * 0.62 }),
    { ...at, y: bushY + 0.8 },
  );
  const washerY = bushY + 0.8;
  kit.add(steel, washer(t.washer, t.bushR * 2 + 0.15, 0.5, 1.2), { ...at, y: washerY });
  // The washer's key, bent up to locate in the panel.
  const key = box(0.5, 1.1, 1.8);
  key.translate(t.washer / 2 + 0.95, 0.5, 0);
  kit.add(steel, key, { x: at.x, y: washerY, z: at.z });
  kit.add(nickel(), hexNut(t.nutAf, t.nutH, t.bushR + 0.05), { ...at, y: washerY + 0.5 });
  return bushY + t.bushLen;
}

/** A bat lever about its pivot (y = 0), inside the bushing, out to its ball tip. */
function batGeometry(t: BatToggle, below: number): BufferGeometry {
  const tip = t.tipR;
  const pts: [number, number][] = [
    [0, -below],
    [t.batR * 1.05, -below],
    [t.batR * 1.05, 0.4],
    [t.batR * 0.9, 1.4],
    [tip, t.bat - tip],
  ];
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push([tip * Math.cos(a), t.bat - tip + tip * Math.sin(a) * 0.9]);
  }
  return switchLathe(pts, 32);
}

/** The bat-toggle switch and its lever, its lugs into the Holes at `pins`. */
function batToggle(
  g: Group,
  cache: GeometryCache,
  key: string,
  t: BatToggle,
  p: {
    cx: number;
    lift: number;
    on: boolean;
    pins: readonly number[];
    pcb?: boolean;
    name: string;
  },
): void {
  const body = new Kit();
  const top = batToggleBody(body, t, { x: p.cx, y: p.lift, z: 0 });
  body.into(g, cache, `sw:${key}:body`, 'body');
  for (const x of p.pins)
    g.add(
      p.pcb
        ? stampedLead(cache, key, x, 0, { w: 0.8, t: 0.4, top: p.lift + 0.5 })
        : lugLead(cache, key, x, 0, { w: 2, t: 0.8, top: p.lift + 0.6, hole: 1 }),
    );
  const below = 2.2;
  const lever = mesh(
    cache.part(`sw:${key}:bat`, () => batGeometry(t, below)),
    metal(0xe6e9ec, 0.1),
    p.name,
  );
  lever.position.set(p.cx, top - 1.4, 0);
  lever.rotation.z = p.on ? -0.32 : 0.32;
  g.add(lever);
}

/** KCD1-101 rocker: 21 × 15 bezel, 19.2 × 13 snap-in body (envistiamall.com: cutout 19.2 × 13.2). */
const KCD1 = { bezelW: 21, bezelD: 15, bezelH: 2.6, w: 19, d: 12.8, h: 11.5 } as const;

function rocker(g: Group, cache: GeometryCache, cx: number, on: boolean): void {
  const lift = 3;
  const body = new Kit();
  const black = moulded(0x161618, 0.45);
  body.add(black, roundedBox(KCD1.w, KCD1.h, KCD1.d, 0.6, 0.3), { x: cx, y: lift });
  // The snap-in clips on the long sides: sprung wedges standing proud of the body.
  for (const side of [-1, 1]) {
    const clip = new Shape();
    clip.moveTo(-3, 0);
    clip.lineTo(3, 0);
    clip.lineTo(3, 0.25);
    clip.lineTo(0, 1.3);
    clip.lineTo(-3, 0.25);
    clip.closePath();
    const wedge = new ExtrudeGeometry(clip, { depth: 6.5, bevelEnabled: false });
    // Shape x → x, shape y → out from the face (z), extrusion → up (y).
    wedge.rotateX(-Math.PI / 2);
    wedge.scale(1, 1, -side);
    wedge.translate(cx, lift + KCD1.h - 8.5, side * (KCD1.d / 2));
    body.add(black, wedge);
    const slot = box(6.6, 5, 0.05);
    slot.translate(cx, lift + KCD1.h - 9, side * (KCD1.d / 2 + 0.01));
    body.add(cavity(), slot);
  }
  const bezelY = lift + KCD1.h;
  body.add(black, roundedBox(KCD1.bezelW, KCD1.bezelH, KCD1.bezelD, 1.2, 0.6), {
    x: cx,
    y: bezelY,
  });
  body.add(cavity(), roundedBox(KCD1.bezelW - 3, 0.05, KCD1.bezelD - 3, 0.6, 0.02), {
    x: cx,
    y: bezelY + KCD1.bezelH - 0.04,
  });
  body.into(g, cache, 'sw:rocker:body', 'body');
  for (const x of [0, 2 * P])
    g.add(lugLead(cache, 'rocker', x, 0, { w: 2.1, t: 0.8, top: lift + 0.6, hole: 1.2 }));
  // The rocker: pivoting in the bezel, its I end and O end.
  const lever = new Group();
  lever.name = 'lever';
  const shape = new Shape();
  const half = (KCD1.bezelW - 4) / 2;
  shape.moveTo(-half, -1);
  shape.lineTo(half, -1);
  shape.lineTo(half, 1.6);
  shape.quadraticCurveTo(half * 0.4, 1.5, 0, 2.6);
  shape.quadraticCurveTo(-half * 0.5, 1.9, -half, 1.1);
  shape.closePath();
  const rockerKit = new Kit();
  const depth = KCD1.bezelD - 3.4;
  const geo = new ExtrudeGeometry(shape, {
    depth: depth - 0.6,
    bevelEnabled: true,
    bevelThickness: 0.3,
    bevelSize: 0.3,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geo.translate(0, 0, -(depth - 0.6) / 2);
  rockerKit.add(moulded(0x1d1d20, 0.4), geo);
  // Printed marks: a bar (I) on the raised end, a ring (O) on the other.
  const bar = box(0.7, 0.06, 4);
  bar.rotateZ(-0.05);
  bar.translate(half * 0.5, 2.08, 0);
  rockerKit.add(plastic(0xf0f0ec, 0.5), bar);
  const ring = switchLathe(
    [
      [1.3, 0],
      [1.85, 0],
      [1.85, 0.06],
      [1.3, 0.06],
    ],
    40,
  );
  ring.rotateZ(0.16);
  ring.translate(-half * 0.55, 2.22, 0);
  rockerKit.add(plastic(0xf0f0ec, 0.5), ring);
  for (const m of rockerKit.meshes(cache, 'sw:rocker:cap', 'lever')) lever.add(m);
  lever.position.set(cx, bezelY + KCD1.bezelH - 1.2, 0);
  lever.rotation.z = on ? -0.1 : 0.1;
  g.add(lever);
}

/**
 * A key switch (generic M12 two-position lock): the rear contact block on
 * its lugs, the M12 × 1 threaded barrel, its hex nut and lock washer, the
 * Ø16 face with its plug, and the key in it, turned by the Setting.
 */
function keySwitch(g: Group, cache: GeometryCache, cx: number, on: boolean): void {
  const lift = 3;
  // A panel part: it stands on the Bench behind its two Holes (−z), clear of
  // their strips, on flying wires to the contact block's lugs.
  const kz = -13;
  const body = new Kit();
  body.add(moulded(0x1c1c1e, 0.5), roundedBox(11, 7, 11, 0.6, 0.3), { x: cx, y: lift, z: kz });
  const steel = brushed(0xcfd2d6, 0.2);
  const barrelY = lift + 7;
  body.add(nickel(), threadedBushing({ r: 6, len: 12, pitch: 1, bore: 4.4, segments: 64 }), {
    x: cx,
    y: barrelY,
    z: kz,
  });
  body.add(nickel(), hexNut(15, 2.4, 6.05), { x: cx, y: barrelY + 3, z: kz });
  body.add(steel, washer(16, 12.2, 0.6), { x: cx, y: barrelY + 2.4, z: kz });
  const faceY = barrelY + 12;
  body.add(
    steel,
    switchLathe(
      [
        [0, 0],
        [8, 0],
        [8, 1.6],
        [7.6, 2.3],
        [6.8, 2.5],
        [4.8, 2.5],
        [4.8, 2.2],
      ],
      72,
    ),
    { x: cx, y: faceY, z: kz },
  );
  // The plug: brass, slightly proud, with its keyway.
  body.add(metal(0xc9a65a, 0.3), cylinderY(4.6, 2.7, 64), { x: cx, y: faceY, z: kz });
  const way = box(0.9, 0.05, 6.4);
  way.translate(cx, faceY + 2.7, kz);
  body.add(cavity(), way);
  // The contact block's two solder lugs under its front edge, and a flying
  // wire from each Hole up to its lug.
  for (const [i, x] of [0, 2 * P].entries()) {
    const lx = cx + (i === 0 ? -2.6 : 2.6);
    const lz = kz + 5.5 + 0.4;
    body.add(tin(), solderLug(1.8, 2.2, 0.5, 0.6), { x: lx, y: lift - 1.6, z: lz });
    g.add(
      mesh(
        cache.part(`sw:key:wire:${i}`, () =>
          bentLeg(
            [
              [x, D, 0],
              [x, 0.6, 0],
              [x + (lx - x) * 0.5, 1.4, -2.2],
              [lx, lift - 1.2, lz + 0.6],
            ],
            0.3,
          ),
        ),
        tin(),
      ),
    );
  }
  body.into(g, cache, 'sw:key:body', 'body');
  // The key: blade into the plug, a shoulder and a flat bow with its hole.
  const lever = new Group();
  lever.name = 'lever';
  const keyKit = new Kit();
  const shoulder = roundedBox(1.6, 2.2, 6.6, 0.4, 0.2);
  keyKit.add(nickel(), shoulder);
  const bow = new Shape();
  bow.moveTo(-3.3, 0);
  bow.lineTo(3.3, 0);
  bow.quadraticCurveTo(8.2, 2.2, 7.6, 8);
  bow.quadraticCurveTo(7, 13, 0, 13.4);
  bow.quadraticCurveTo(-7, 13, -7.6, 8);
  bow.quadraticCurveTo(-8.2, 2.2, -3.3, 0);
  const hole = new Shape();
  hole.absarc(0, 9.6, 1.8, 0, Math.PI * 2, true);
  bow.holes.push(hole);
  const bowGeo = new ExtrudeGeometry(bow, {
    depth: 1,
    bevelEnabled: true,
    bevelThickness: 0.3,
    bevelSize: 0.3,
    bevelSegments: 2,
    curveSegments: 32,
  });
  bowGeo.translate(0, 0, -0.5);
  bowGeo.rotateY(Math.PI / 2);
  bowGeo.translate(0, 2.2, 0);
  keyKit.add(nickel(), bowGeo);
  for (const m of keyKit.meshes(cache, 'sw:key:key', 'lever')) lever.add(m);
  lever.position.set(cx, faceY + 2.7, kz);
  lever.rotation.y = on ? Math.PI / 2 : 0;
  g.add(lever);
}

export const toggleSwitchModel: Builder = (cache, settings, def) => {
  const g = new Group();
  const cx = P;
  const on = settings.on === true;
  if (def.id === 'rocker-switch') rocker(g, cache, cx, on);
  else if (def.id === 'key-switch') keySwitch(g, cache, cx, on);
  else if (def.id === 'mini-toggle-switch')
    batToggle(g, cache, 'subtoggle', SUB, { cx, lift: 2.5, on, pins: [0, 2 * P], name: 'lever' });
  else batToggle(g, cache, 'mts', MTS, { cx, lift: 3, on, pins: [0, 2 * P], name: 'lever' });
  return g;
};

// ---------------------------------------------------------------------------
// Slide switches, the PCB toggle and the lever microswitches
// ---------------------------------------------------------------------------

/** SS12D00G4: body 8.6 × 3.6, frame top 4.0, handle 4 to 8.0 above the board, 2 mm travel. */
const SS12 = {
  len: 8.6,
  w: 3.6,
  h: 3.6,
  handle: 4,
  handleW: 1.5,
  handleD: 1.8,
  travel: 1,
} as const;
/** A subminiature 1P2T slide (SK12D07-style): body 7 × 3, handle 2, 1.5 mm travel. */
const SK12 = { len: 7, w: 3, h: 3, handle: 2, handleW: 1.2, handleD: 1.4, travel: 0.75 } as const;
/** KW11-3Z-style microswitch: 12.8 × 6.5 × 5.8, hinge lever 16.5 long, Ø4.8 roller. */
const KW11 = { w: 12.8, h: 6.5, d: 5.8, lever: 16.5, roller: 2.4 } as const;

export const slideSwitchModel: Builder = (cache, settings, def) => {
  const g = new Group();
  const xs = def.pins.map((p) => p.offset.x * P);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const on = settings.on === true;
  if (def.geometry.params?.lever === true) {
    microswitch(g, cache, def, cx, xs);
    return g;
  }
  if (def.id === 'spdt-toggle-switch') {
    batToggle(g, cache, 'pcbtoggle', SUB, { cx, lift: 1, on, pins: xs, pcb: true, name: 'slider' });
    return g;
  }
  const s = def.id === 'mini-slide-switch' ? SK12 : SS12;
  const body = new Kit();
  const top = slideSwitchBody(body, s, { x: cx });
  body.into(g, cache, `sw:slide:${def.id}`, 'body');
  for (const x of xs)
    g.add(stampedLead(cache, `slide:${def.id}`, x, 0, { w: 0.6, t: 0.3, top: 0.8 }));
  const handle = mesh(
    cache.part(`sw:slide:handle:${def.id}`, () => {
      const post = roundedBox(s.handleW, s.handle + 1.2, s.handleD, 0.15, 0.1);
      post.translate(0, -1.2, 0);
      const ribs = [-0.35, 0.35].map((dx) => {
        const rib = box(0.18, 0.08, s.handleD);
        rib.translate(dx * s.handleW, s.handle, 0);
        return rib;
      });
      return mergeGeometries([post, ...ribs]);
    }),
    moulded(0x18181a, 0.42),
    'slider',
  );
  handle.position.set(cx + (on ? s.travel : -s.travel), top, 0);
  g.add(handle);
  return g;
};

function microswitch(
  g: Group,
  cache: GeometryCache,
  def: ComponentDefinition,
  cx: number,
  xs: readonly number[],
): void {
  const roller = def.id === 'roller-microswitch';
  const lift = 1.2;
  const body = new Kit();
  const top = lift + microswitchBody(body, { plungerX: 1.6 }, { x: cx, y: lift });
  // The hinge: the lever's folded end hooked into a slot at the body's end.
  const hx = cx - KW11.w / 2 + 1.1;
  const slot = box(1.4, 0.05, 4.2);
  slot.translate(hx, top, 0);
  body.add(cavity(), slot);
  body.into(g, cache, `sw:micro:${def.id}`, 'body');
  for (const x of xs)
    g.add(stampedLead(cache, 'micro', x, 0, { w: 1.6, t: 0.5, top: lift + 0.6, turn: 0 }));
  const { date } = lotCode(def.id);
  const legend = packageMarking(
    `micro:${def.id}`,
    ['KW11-3Z  5A 250VAC', date],
    { w: 10, d: 1.9 },
    { x: cx, y: lift + 5.25, z: KW11.d / 2 + 0.015 },
    { facing: 'front', colour: '#c9c9cc' },
  );
  if (legend) g.add(legend);
  // The lever (pressed as a button's cap): a stainless strip from the hinge.
  const arm = new Kit();
  const tilt = 0.13;
  const len = roller ? KW11.lever - 2.5 : KW11.lever;
  const strip = roundedBox(len, 0.3, 4, 0.5, 0.05);
  strip.translate(len / 2, 0, 0);
  const hook = box(0.3, 1.4, 4);
  hook.translate(0, -1.2, 0);
  const lever = mergeGeometries([strip, hook]);
  lever.rotateZ(tilt);
  lever.translate(hx, top + 0.9, 0);
  arm.add(brushed(0xdfe2e6, 0.18), lever);
  if (roller) {
    const ex = hx + Math.cos(tilt) * (len - 1.2);
    const ey = top + 0.9 + Math.sin(tilt) * (len - 1.2);
    const r = KW11.roller;
    const wheel = switchLathe(
      [
        [0.5, -1.25],
        [r - 0.25, -1.25],
        [r, -1],
        [r, 1],
        [r - 0.25, 1.25],
        [0.5, 1.25],
      ],
      40,
    );
    wheel.rotateX(Math.PI / 2);
    wheel.translate(ex, ey + 2.1, 0);
    arm.add(plastic(0x1c1c1e, 0.35), wheel);
    const axle = cylinderY(0.5, 3.4, 20);
    axle.translate(0, -1.7, 0);
    axle.rotateX(Math.PI / 2);
    axle.translate(ex, ey + 2.1, 0);
    arm.add(nickel(), axle);
    for (const side of [-1, 1]) {
      const fork = box(2.4, 2.4, 0.3);
      fork.translate(ex, ey + 0.2, side * 1.5);
      arm.add(brushed(0xdfe2e6, 0.18), fork);
    }
  }
  arm.into(g, cache, `sw:micro:lever:${def.id}`, 'cap');
}

// ---------------------------------------------------------------------------
// Relays
// ---------------------------------------------------------------------------

/** The relay's case centre: over its five Pins. */
const RELAY_X = 2 * P;
const RELAY_Z = -1.5 * P;

/** Coil voltage in each relay's part number. */
const RELAY_VOLTS: Readonly<Record<string, string>> = {
  'relay-3v': '03',
  'relay-12v': '12',
  'relay-24v': '24',
};

/**
 * A sealed SRD-style sugar-cube relay (19.2 × 15.5 × 15.4 mm, LCSC C35449
 * datasheet; 15.6 × 15.8 max outline): an opaque blue case with its moulded
 * legend (part number with the coil voltage, contact ratings, date and lot
 * code; no maker's mark), on its five flat pins. The armature
 * (`relay-armature`) still tilts when the coil pulls in, out of sight inside
 * the sealed case as on the real part.
 */
export const relayModel: Builder = (cache, _settings, def) => {
  const g = new Group();
  for (const pin of def.pins) {
    const coil = pin.id.startsWith('coil');
    g.add(
      stampedLead(cache, 'relay', pin.offset.x * P, pin.offset.z * P, {
        w: coil ? 0.8 : 1.1,
        t: 0.5,
        top: 0.7,
      }),
    );
  }
  const kit = new Kit();
  const top = relayCase(kit, { colour: 0x1b56b8 }, { x: RELAY_X, z: RELAY_Z });
  kit.into(g, cache, 'sw:relay:case', 'case');
  // The armature, hinged on the yoke inside the case.
  const armature = new Group();
  armature.name = 'relay-armature';
  armature.position.set(RELAY_X - 7, 11.5, RELAY_Z);
  const arm = new Kit();
  const plate = roundedBox(12, 0.8, 5, 0.3, 0.1);
  plate.translate(6, -0.4, 0);
  arm.add(brushed(0xa3abb4, 0.3), plate);
  arm.into(armature, cache, 'sw:relay:armature', 'armature');
  g.add(armature);
  const volts = RELAY_VOLTS[def.id] ?? '05';
  const { date, lot } = lotCode(def.id);
  const legend = packageMarking(
    `relay:${def.id}`,
    [`SRD-${volts}VDC-SL-C`, '10A 250VAC  10A 125VAC', '10A 30VDC  10A 28VDC', `${date}  ${lot}`],
    { w: 15.6, d: 10.4 },
    { x: RELAY_X, y: top + 0.015, z: RELAY_Z + 0.4 },
    { colour: '#eef2f8' },
  );
  if (legend) g.add(legend);
  return g;
};
