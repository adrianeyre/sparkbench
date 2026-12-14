import {
  CylinderGeometry,
  Group,
  LatheGeometry,
  Mesh,
  TorusGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
import {
  PITCH_MM as P,
  benchWireHeight,
  type ComponentDefinition,
  type Settings,
} from '../../model';
import { brushed, cavity, goldPlate, metal, moulded, nickel, plastic, tin } from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, box, cylinderX, cylinderY, mesh } from './helpers';
import { decal, flex, gloss, lathe, placed, text, trainerBoard, type Role } from './household';
import type { PressPart } from './input-parts';
import { marking } from './marking';
import { Kit, cushion, mergeGeometries, roundedBox, screw, type Place } from './parts';

/**
 * 3D models for the switch styles of #289: a 1-pole 12-way rotary selector, a
 * BCD thumbwheel, an alarm pressure mat, a latching emergency stop and a
 * footswitch. Procedural and unbranded.
 *
 * Everything you operate is its own object, named for what it does, so a
 * press on the Bench finds it (`#partAt`) and its Stimulus can move it (see
 * `scene/input-operate.ts`):
 * - `press:pressed`: the mat's top sheet and the footswitch's pedal, held
 *   down while pressed (`userData.press`, as the input parts' keys).
 * - `latch:stopped`: the emergency stop's mushroom head, which a press
 *   latches down and the next press releases (`userData.latch`).
 * - `selector-knob`: the rotary selector's knob, turned to its `position`.
 * - `thumbwheel-drum`: the thumbwheel's numbered drum, turned to its `digit`;
 *   `step:digit:1` and `step:digit:-1` are its + and − buttons.
 *
 * The selector (real size) stands on the Bench with its solder tags bent out
 * to its Pins (`terminal:<pin>`, an eyelet at `benchWireHeight`); the
 * thumbwheel (real size) stands in the breadboard on a leg per Pin
 * (`leg-<pin>`). The mat, the emergency stop and the footswitch stand at
 * their real size on a trainer board, as the household fittings do
 * (household.ts, ADR-0101), their cable run to its screw terminal blocks.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

/** The mesh names of the moving parts. */
export const SELECTOR_KNOB = 'selector-knob';
export const THUMBWHEEL_DRUM = 'thumbwheel-drum';
/** The prefix of a latching part's name: `latch:stopped`. */
export const LATCH_PREFIX = 'latch:';
/** The prefix of a stepping button's name: `step:digit:1`. */
export const STEP_PREFIX = 'step:';

/** How a latching part shows it is latched (read by `applyInputVisuals`). */
export interface LatchPart {
  readonly stimulus: string;
  /** How far down it goes when latched (mm). */
  readonly depth: number;
}

/** Marks every mesh under `o` as moving, so the batcher leaves it out. */
function noBatch(o: Object3D): void {
  o.traverse((c) => {
    if (c instanceof Mesh) c.userData.noBatch = true;
  });
}

/** A printed label on a moving part, named like it so a press on the label works the part. */
function labelOn(parent: Object3D, label: Object3D | null): void {
  if (!label) return;
  label.name = parent.name;
  parent.add(label);
}

/** A held-down part: `press:<stimulus>`, its geometry where it rests, moved down by `depth` while held. */
function pressable(geometry: BufferGeometry, material: Material, press: PressPart): Mesh {
  const m = mesh(geometry, material, `press:${press.stimulus}`);
  m.userData.press = press;
  m.userData.noBatch = true;
  return m;
}

// ---------------------------------------------------------------------------
// Rotary selector switch, 1 pole 12 ways
// ---------------------------------------------------------------------------

/** The selector's body and the heights of its parts (mm). */
const SELECTOR = {
  /** Body and wafer radius. */
  body: 10.5,
  wafer: 11.8,
  /** Its dial plate's radius. */
  dial: 14.5,
  /** The wafer's top, where the tags are. */
  waferTop: 3,
  housingTop: 14,
  dialY: 16.2,
  knobY: 16.8,
  knob: 9.5,
} as const;

/**
 * A 1-pole 12-way wafer switch standing on the Bench, shaft up: a black body
 * with a brown phenolic wafer whose tinned solder tags splay out to the
 * Pins, a threaded bushing and nut, a dial plate numbered 1–12 and a fluted
 * knob with a white pointer (`selector-knob`, turned to its way).
 */
const rotarySelector: Builder = (cache, _settings, def) => {
  const g = new Group();
  const S = SELECTOR;
  const wireY = benchWireHeight(def);
  const body = new Kit();
  // Body under the wafer (it stands on this), the wafer, and the housing above.
  body.add(moulded(0x1b1c1f), cylinderY(S.body, S.waferTop - 0.8, 48));
  body.add(plastic(0x7a4a24, 0.6), cylinderY(S.wafer, 0.8, 48), { y: S.waferTop - 0.8 });
  body.add(moulded(0x1b1c1f), cylinderY(S.body, S.housingTop - S.waferTop, 48), {
    y: S.waferTop,
  });
  // Its two clamping rods down the side, the bushing with its shaft, a nut on the dial.
  for (const s of [-1, 1])
    body.add(nickel(), cylinderY(0.7, S.housingTop + 0.4, 12), { x: s * (S.body - 1.2) });
  body.add(brushed(0xc2c6cb, 0.3), cylinderY(4.76, S.dialY - S.housingTop + 2.5, 40), {
    y: S.housingTop,
  });
  body.add(nickel(), cylinderY(6, 1.8, 6), { y: S.dialY + 0.4, turn: Math.PI / 6 });
  body.add(metal(0xb8bcc2, 0.3), cylinderY(3.175, 4, 32), { y: S.housingTop + 3 });
  body.into(g, cache, 'switch:selector:body', 'body');

  // The dial plate, a tick at each way and the numbers 1–12.
  const dial = new Kit();
  const ring = new LatheGeometry(
    [
      new Vector2(5, 0),
      new Vector2(S.dial, 0),
      new Vector2(S.dial, 0.4),
      new Vector2(5, 0.4),
      new Vector2(5, 0),
    ],
    72,
  );
  dial.add(moulded(0x222326, 0.5), ring, { y: S.dialY });
  for (let i = 0; i < 12; i++) {
    const tick = box(0.35, 0.05, 1.1);
    tick.translate(0, 0, -(S.dial - 0.9));
    tick.rotateY((-i * Math.PI) / 6);
    dial.add(plastic(0xf2f2f2, 0.5), tick, { y: S.dialY + 0.4 });
  }
  dial.into(g, cache, 'switch:selector:dial', 'dial');
  for (let i = 0; i < 12; i++) {
    // Way i + 1 is i·30° clockwise from the back (−z), as its tag.
    const a = (i * Math.PI) / 6;
    const r = S.dial - 3;
    const label = marking(
      `switch:selector:${i + 1}`,
      [String(i + 1)],
      { w: 2.2, h: 1.6 },
      { x: Math.sin(a) * r, y: S.dialY + 0.42, z: -Math.cos(a) * r },
      { colour: '#f2f2f2' },
    );
    if (label) g.add(label);
  }

  // The solder tags: a tinned strip from the wafer out to each Pin, an eyelet where the Wire lands.
  const tags: BufferGeometry[] = [];
  for (const pin of def.pins) {
    const x = pin.offset.x * P;
    const z = pin.offset.z * P;
    const r = Math.hypot(x, z);
    const a = Math.atan2(x, -z);
    const inner = S.wafer - 2.2;
    const strip = box(1.6, 0.3, r - inner);
    strip.translate(0, wireY - 0.3, -(inner + r) / 2);
    strip.rotateY(-a);
    tags.push(strip);
    g.add(
      mesh(
        cache.part(`switch:selector:eyelet:${x}:${z}:${wireY}`, () => {
          const eyelet = new TorusGeometry(0.75, 0.3, 8, 20);
          eyelet.rotateX(Math.PI / 2);
          eyelet.translate(x, wireY - 0.3, z);
          return eyelet;
        }),
        tin(),
        `terminal:${pin.id}`,
      ),
    );
  }
  g.add(
    mesh(
      cache.part(`switch:selector:tags:${wireY}`, () => mergeGeometries(tags)),
      tin(),
      'tags',
    ),
  );

  // The knob: fluted, with a skirt and a white pointer, turned about the shaft.
  const knob = mesh(
    cache.part('switch:selector:knob', () => {
      const shape = new LatheGeometry(
        [
          new Vector2(0.001, 0),
          new Vector2(S.knob + 1.2, 0),
          new Vector2(S.knob + 1.2, 1.4),
          new Vector2(S.knob, 2),
          new Vector2(S.knob - 0.6, 10),
          new Vector2(S.knob - 1.4, 11),
          new Vector2(0.001, 11.2),
        ],
        64,
      );
      const flutes: BufferGeometry[] = [shape];
      for (let i = 0; i < 18; i++) {
        const a = ((i + 0.5) * Math.PI * 2) / 18;
        const flute = new CylinderGeometry(0.7, 0.7, 7.6, 10);
        flute.translate(Math.sin(a) * (S.knob - 0.4), 6, Math.cos(a) * (S.knob - 0.4));
        flutes.push(flute);
      }
      return mergeGeometries(flutes);
    }),
    moulded(0x18191b, 0.45),
    SELECTOR_KNOB,
  );
  knob.position.set(0, S.knobY, 0);
  knob.userData.baseY = S.knobY;
  // The pointer: a white line across the top to the edge, and a tick on the skirt, towards way 1.
  const pointer = mesh(
    cache.part('switch:selector:pointer', () => {
      const line = box(0.8, 0.12, S.knob - 2.2);
      line.translate(0, 11.1, -(S.knob - 2.2) / 2 - 0.6);
      const tip = box(1.2, 1.4, 0.12);
      tip.translate(0, 0, -(S.knob + 1.22));
      return mergeGeometries([line, tip]);
    }),
    plastic(0xf4f4f4, 0.45),
    SELECTOR_KNOB,
  );
  knob.add(pointer);
  noBatch(knob);
  g.add(knob);
  return g;
};

// ---------------------------------------------------------------------------
// BCD thumbwheel switch
// ---------------------------------------------------------------------------

/** The thumbwheel module (mm): its housing, window and the drum's axle. */
const WHEEL = {
  bottom: 1,
  top: 24,
  back: -14,
  front: 1.5,
  windowLow: 10,
  windowHigh: 16.5,
  axleY: 13.25,
  axleZ: -4,
  r: 5.5,
} as const;

/**
 * A single-digit BCD thumbwheel switch: a black moulded module standing in
 * the breadboard on its five legs, its numbered drum (`thumbwheel-drum`)
 * showing one digit in the front window, a + button above and a − below.
 */
const bcdThumbwheel: Builder = (cache, _settings, def) => {
  const g = new Group();
  const W = WHEEL;
  const xs = def.pins.map((p) => p.offset.x * P);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const width = Math.max(...xs) - Math.min(...xs) + 2.6;
  const body = moulded(0x1d1e21, 0.5);
  const kit = new Kit();
  // The housing behind the drum's axle, and the front frame round its window.
  kit.add(body, roundedBox(width, W.top - W.bottom, W.axleZ - W.back, 0.5, 0.2), {
    x: cx,
    y: W.bottom,
    z: (W.back + W.axleZ) / 2,
  });
  const frontD = W.front - W.axleZ;
  const frontZ = (W.front + W.axleZ) / 2;
  kit.add(body, roundedBox(width, W.windowLow - W.bottom, frontD, 0.5, 0.2), {
    x: cx,
    y: W.bottom,
    z: frontZ,
  });
  kit.add(body, roundedBox(width, W.top - W.windowHigh, frontD, 0.5, 0.2), {
    x: cx,
    y: W.windowHigh,
    z: frontZ,
  });
  for (const s of [-1, 1])
    kit.add(body, box(1.3, W.windowHigh - W.windowLow, frontD), {
      x: cx + s * (width / 2 - 0.65),
      y: W.windowLow,
      z: frontZ,
    });
  // The reading line across the window, and the module's side end-plates.
  kit.add(plastic(0xc8382c, 0.4), box(width - 2.6, 0.25, 0.3), {
    x: cx,
    y: (W.windowLow + W.windowHigh) / 2 - 0.12,
    z: W.front - 0.15,
  });
  for (const s of [-1, 1])
    kit.add(plastic(0x2c2e33, 0.55), box(0.4, W.top - W.bottom + 1, W.front - W.back + 1), {
      x: cx + s * (width / 2 + 0.2),
      y: W.bottom - 0.5,
      z: (W.front + W.back) / 2,
    });
  kit.into(g, cache, 'switch:thumbwheel:housing', 'housing');

  // A gold leg for every Pin, from inside its Hole up into the housing.
  for (const pin of def.pins) {
    const x = pin.offset.x * P;
    const z = pin.offset.z * P;
    g.add(
      mesh(
        cache.part(`switch:thumbwheel:leg:${pin.offset.x}:${pin.offset.z}`, () => {
          const geo = cylinderY(0.32, W.bottom + 1.2 + LEAD_DEPTH, 12);
          geo.translate(x, -LEAD_DEPTH, z);
          return geo;
        }),
        goldPlate(),
        `leg-${pin.id}`,
      ),
    );
  }

  // The drum: white, a digit every 36°, turned about x so its digit faces the window.
  const drum = mesh(
    cache.part('switch:thumbwheel:drum', () => cylinderX(W.r, width - 3, 40)),
    plastic(0xeeeeea, 0.5),
    THUMBWHEEL_DRUM,
  );
  drum.position.set(cx, W.axleY, W.axleZ);
  for (let digit = 0; digit < 10; digit++) {
    const label = marking(
      `switch:thumbwheel:${digit}`,
      [String(digit)],
      { w: 3, h: 3 },
      { x: 0, y: 0, z: W.r + 0.02 },
      { vertical: true, colour: '#1b1d22' },
    );
    if (!label) continue;
    // Digit k sits at +36k° about x, so turning the drum by k·36° brings it to the front.
    label.rotation.x = (-digit * Math.PI) / 5;
    labelOn(drum, label);
  }
  noBatch(drum);
  g.add(drum);

  // The + button above the window and the − button below it.
  for (const [delta, y, sign] of [
    [1, (W.windowHigh + W.top) / 2, '+'],
    [-1, (W.bottom + W.windowLow) / 2 + 0.5, '−'],
  ] as const) {
    const button = mesh(
      cache.part(`switch:thumbwheel:button:${delta}`, () => {
        const b = roundedBox(width - 3.4, 1.2, 3.4, 0.6, 0.3);
        b.rotateX(Math.PI / 2);
        b.translate(cx, y, W.front);
        return b;
      }),
      plastic(0x34363b, 0.45),
      `${STEP_PREFIX}digit:${delta}`,
    );
    labelOn(
      button,
      marking(
        `switch:thumbwheel:sign:${delta}`,
        [sign],
        { w: 2.4, h: 2.4 },
        { x: cx, y, z: W.front + 1.22 },
        { vertical: true, colour: '#f0f0f0' },
      ),
    );
    g.add(button);
  }
  return g;
};

// ---------------------------------------------------------------------------
// Bench parts on a trainer board: the mat, the emergency stop, the footswitch
// ---------------------------------------------------------------------------

/**
 * The trainer board a bench switch stands on, as the household fittings do
 * (household.ts): a screw terminal block at every Pin, named on the board,
 * and the part's footprint behind them. Returns where the part goes and the
 * terminals its cable's cores run to.
 */
function boardFor(
  g: Group,
  cache: GeometryCache,
  def: ComponentDefinition,
  fit: { readonly w: number; readonly d: number; readonly gap?: number },
): { at: Place; pins: { x: number; z: number; role: Role }[] } {
  const board = trainerBoard(cache, def, `switch:${def.id}`, {
    fit,
    role: () => null,
    label: (pin) => pin.name,
  });
  for (const o of board.objects) g.add(o);
  return {
    at: board.fitting.at,
    pins: def.pins.map((p) => ({ x: p.offset.x * P, z: p.offset.z * P, role: null })),
  };
}

/** Alarm cable's cores, and a control flex's. */
const ALARM_CORES = [0xc0392b, 0x1e1f22, 0xf0f0f0, 0xe7c31c];
const CONTROL_CORES = [0x7a4a26, 0x2f5fb3, 0x1e1f22];

// ---------------------------------------------------------------------------
// Pressure mat
// ---------------------------------------------------------------------------

/** The mat (mm): a small 300 × 200 alarm mat, its envelope, top sheet and how far it gives. */
const MAT = { w: 300, d: 200, base: 2, sheet: 2.4, travel: 1.2 } as const;

/**
 * An alarm pressure mat lying on the trainer board: a grey PVC envelope with
 * its welded seam, the ribbed top sheet (`press:pressed`) that goes down
 * when stood on, its printed label, and its four-core alarm cable to the
 * terminals.
 */
const pressureMat: Builder = (cache, _settings, def) => {
  const g = new Group();
  const { at, pins } = boardFor(g, cache, def, { w: MAT.w, d: MAT.d, gap: 30 });
  const cx = at.x ?? 0;
  const y = at.y ?? 0;
  const mz = at.z ?? 0;
  const kit = new Kit();
  kit.add(plastic(0x6f747a, 0.75), roundedBox(MAT.w, MAT.base, MAT.d, 8, 0.8), at);
  // The welded seam: a pressed groove just inside the edge.
  for (const [w, d, dx, dz] of [
    [MAT.w - 8, 1, 0, MAT.d / 2 - 4],
    [MAT.w - 8, 1, 0, -(MAT.d / 2 - 4)],
    [1, MAT.d - 8, MAT.w / 2 - 4, 0],
    [1, MAT.d - 8, -(MAT.w / 2 - 4), 0],
  ] as const)
    kit.add(cavity(), box(w, 0.05, d), { x: cx + dx, y: y + MAT.base, z: mz + dz });
  // The cable's moulded exit at the front edge.
  kit.add(plastic(0x6f747a, 0.75), roundedBox(16, 4.6, 10, 3, 1.6), {
    x: cx,
    y,
    z: mz + MAT.d / 2 + 2,
  });
  flex(
    kit,
    new Vector3(cx, y + 2.2, mz + MAT.d / 2 + 7),
    new Vector3(0, 0, 1),
    pins,
    plastic(0xefeee9, 0.5),
    ALARM_CORES,
    2.2,
  );
  kit.into(g, cache, `switch:mat:envelope:${def.id}`, 'mat');
  const sheet = pressable(
    cache.part(`switch:mat:sheet:${def.id}`, () => {
      const parts: BufferGeometry[] = [
        placed(roundedBox(MAT.w - 16, MAT.sheet, MAT.d - 16, 6, 0.8), cx, y + MAT.base, mz),
      ];
      // A non-slip rib pattern across it.
      for (let i = 0; i < 34; i++) {
        const rib = roundedBox(MAT.w - 26, 0.6, 2, 0.8, 0.25);
        rib.translate(
          cx,
          y + MAT.base + MAT.sheet,
          mz - (MAT.d - 30) / 2 + (i * (MAT.d - 30)) / 33,
        );
        parts.push(rib);
      }
      return mergeGeometries(parts);
    }),
    plastic(0x80858c, 0.8),
    { stimulus: 'pressed', depth: MAT.travel },
  );
  labelOn(
    sheet,
    decal(
      `switch:mat:label:${def.id}`,
      { w: 60, h: 14 },
      { x: cx + MAT.w / 2 - 50, y: y + MAT.base + MAT.sheet + 0.62, z: mz + MAT.d / 2 - 16 },
      (ctx, w, h) => {
        ctx.fillStyle = 'rgba(240,240,236,0.95)';
        ctx.fillRect(0, 0, w, h);
        text(ctx, 'PRESSURE MAT', w / 2, h * 0.3, h * 0.3, '#222', 800);
        text(ctx, 'N/O  ALARM + TAMPER', w / 2, h * 0.72, h * 0.22, '#333', 700);
      },
    ),
  );
  g.add(sheet);
  return g;
};

// ---------------------------------------------------------------------------
// Emergency stop
// ---------------------------------------------------------------------------

/**
 * The emergency stop (mm): a 72 mm yellow box 62 tall, the 22 mm operator's
 * black bezel, and its 40 mm mushroom head, which latches 4 mm down.
 */
const ESTOP = { box: 72, height: 62, bezel: 16, head: 20, travel: 4 } as const;

/**
 * An emergency stop on the trainer board: a yellow polycarbonate box with
 * its lid screws, the round "EMERGENCY STOP" label, the black bezel and the
 * red mushroom head (`latch:stopped`) that latches down when pressed, with a
 * cable gland and its two-core flex to the terminals.
 */
const emergencyStop: Builder = (cache, _settings, def) => {
  const g = new Group();
  const { at, pins } = boardFor(g, cache, def, { w: ESTOP.box, d: ESTOP.box, gap: 30 });
  const cx = at.x ?? 0;
  const y = at.y ?? 0;
  const bz = at.z ?? 0;
  const top = y + ESTOP.height;
  const kit = new Kit();
  const yellow = gloss(0xf2c21b, 0.4);
  kit.add(yellow, roundedBox(ESTOP.box, ESTOP.height - 6, ESTOP.box, 6, 1), at);
  // The lid, its seam and its four captive screws.
  kit.add(yellow, cushion(ESTOP.box, 6, ESTOP.box, 6, 2), { x: cx, y: top - 6, z: bz });
  kit.add(cavity(), roundedBox(ESTOP.box + 0.1, 0.3, ESTOP.box + 0.1, 6, 0.01), {
    x: cx,
    y: top - 6.2,
    z: bz,
  });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      screw(
        kit,
        { r: 2.6, h: 0.9, style: 'pan', drive: 'pozi', finish: gloss(0xe9b812, 0.4) },
        { x: cx + sx * (ESTOP.box / 2 - 6), y: top - 0.3, z: bz + sz * (ESTOP.box / 2 - 6) },
      );
  // The 22 mm operator's bezel: a black ring nut and its collar.
  kit.add(
    moulded(0x1b1c1f, 0.45),
    lathe(
      [
        [0, 0],
        [ESTOP.bezel, 0],
        [ESTOP.bezel, 2.4],
        [ESTOP.bezel - 1.2, 3.4],
        [13, 4],
        [13, 9],
        [12, 9.6],
        [0, 9.6],
      ],
      72,
    ),
    { x: cx, y: top - 0.1, z: bz },
  );
  // The M20 cable gland on the front, towards the terminals.
  const gland = new Kit();
  const glandAt = { x: cx, y: y + 16, z: bz + ESTOP.box / 2 };
  for (const [r, len, from, sides] of [
    [12.6, 4, 0, 6],
    [10, 10, 4, 48],
    [11.5, 4, 14, 6],
    [7, 4, 18, 32],
  ] as const) {
    const part = cylinderY(r, len, sides, sides === 32 ? 5.2 : r);
    part.rotateX(Math.PI / 2);
    gland.add(moulded(0x1b1c1f, 0.5), part, { ...glandAt, z: glandAt.z + from });
  }
  gland.into(g, cache, `switch:estop:gland:${def.id}`, 'gland');
  flex(
    kit,
    new Vector3(cx, y + 16, bz + ESTOP.box / 2 + 21),
    new Vector3(0, -0.4, 1).normalize(),
    pins,
    moulded(0x26272a, 0.55),
    CONTROL_CORES,
    3,
  );
  kit.into(g, cache, `switch:estop:box:${def.id}`, 'box');
  const legend = decal(
    'switch:estop:legend',
    { w: 62, h: 62 },
    { x: cx, y: top + 0.012, z: bz },
    (ctx, w, h) => {
      const s = w / 62;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, s * 30, 0, Math.PI * 2);
      ctx.fillStyle = '#f7d23a';
      ctx.fill();
      ctx.lineWidth = s * 0.5;
      ctx.strokeStyle = '#1a1a1a';
      ctx.stroke();
      arcText(ctx, 'EMERGENCY', w / 2, h / 2, s * 24.5, s * 4.6, Math.PI * 0.62);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(Math.PI);
      arcText(ctx, 'STOP', 0, 0, s * 24.5, s * 4.6, Math.PI * 0.3);
      ctx.restore();
    },
  );
  if (legend) g.add(legend);

  // The mushroom head on its plunger, latched down by `travel` when stopped.
  const headY = top + 9.4;
  const head = mesh(
    cache.part(`switch:estop:head:${def.id}`, () => {
      const plunger = cylinderY(10, 6, 48);
      plunger.translate(cx, headY - 4, bz);
      const dome = new LatheGeometry(
        [
          new Vector2(0.001, 0),
          new Vector2(ESTOP.head - 6, 0),
          new Vector2(ESTOP.head - 1, 1.2),
          new Vector2(ESTOP.head, 3),
          new Vector2(ESTOP.head, 7.5),
          new Vector2(ESTOP.head - 2.4, 11.5),
          new Vector2(ESTOP.head * 0.55, 14),
          new Vector2(0.001, 14.6),
        ].map((p) => new Vector2(Math.max(0.001, p.x), p.y)),
        96,
      );
      dome.translate(cx, headY + 2, bz);
      // Grip ribs round the rim.
      const ribs: BufferGeometry[] = [plunger, dome];
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const rib = roundedBox(1.4, 4, 1.4, 0.5, 0.4);
        rib.translate(cx + Math.cos(a) * ESTOP.head, headY + 5, bz + Math.sin(a) * ESTOP.head);
        ribs.push(rib);
      }
      return mergeGeometries(ribs);
    }),
    gloss(0xc81e1e, 0.3),
    `${LATCH_PREFIX}stopped`,
  );
  labelOn(
    head,
    decal(
      'switch:estop:twist',
      { w: 18, h: 18 },
      { x: cx, y: headY + 16.63, z: bz },
      (ctx, w, h) => {
        // Twist-to-release arrows, moulded white on the head's crown.
        ctx.strokeStyle = 'rgba(250,250,250,0.9)';
        ctx.fillStyle = 'rgba(250,250,250,0.9)';
        ctx.lineWidth = w * 0.06;
        for (const start of [0.15, 1.15]) {
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, w * 0.34, start * Math.PI, (start + 0.6) * Math.PI);
          ctx.stroke();
          const a = (start + 0.6) * Math.PI;
          const px = w / 2 + Math.cos(a) * w * 0.34;
          const py = h / 2 + Math.sin(a) * w * 0.34;
          ctx.beginPath();
          ctx.moveTo(px + Math.cos(a) * w * 0.08, py + Math.sin(a) * w * 0.08);
          ctx.lineTo(px - Math.cos(a) * w * 0.08, py - Math.sin(a) * w * 0.08);
          ctx.lineTo(px - Math.sin(a) * w * 0.12, py + Math.cos(a) * w * 0.12);
          ctx.closePath();
          ctx.fill();
        }
      },
    ),
  );
  head.userData.latch = { stimulus: 'stopped', depth: ESTOP.travel } satisfies LatchPart;
  noBatch(head);
  g.add(head);
  return g;
};

/** Text round the top of a circle on a canvas, `r` out from (cx, cy), in near-black. */
function arcText(
  ctx: CanvasRenderingContext2D,
  words: string,
  cx: number,
  cy: number,
  r: number,
  px: number,
  sweep: number,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  [...words].forEach((ch, i) => {
    ctx.save();
    ctx.rotate(-sweep / 2 + (i * sweep) / Math.max(1, words.length - 1));
    text(ctx, ch, 0, -r, px, '#141414', 800);
    ctx.restore();
  });
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Footswitch
// ---------------------------------------------------------------------------

/**
 * The footswitch (mm): a 96 × 160 mm cast base 14 tall, and the 84 × 132
 * pedal hinged at its heel, its toe raised 0.12 rad, going 4 mm down when pressed.
 */
const PEDAL = { w: 84, d: 132, base: 14, h: 8, travel: 4, tilt: 0.12 } as const;
const PEDAL_BASE = { w: 96, d: 160 } as const;

/**
 * A footswitch on the trainer board: a cast base with rubber feet and a
 * hinge at its heel, the pedal (`press:pressed`) with its rubber tread,
 * rising to the toe, and its cable out of a gland at the heel to the terminals.
 */
const footswitch: Builder = (cache, _settings, def) => {
  const g = new Group();
  const { at, pins } = boardFor(g, cache, def, { w: PEDAL_BASE.w, d: PEDAL_BASE.d, gap: 30 });
  const cx = at.x ?? 0;
  const y = at.y ?? 0;
  const pz = at.z ?? 0;
  const heel = pz + PEDAL_BASE.d / 2 - 12;
  const kit = new Kit();
  const cast = metal(0x3c4a5c, 0.45);
  kit.add(cast, cushion(PEDAL_BASE.w, PEDAL.base, PEDAL_BASE.d, 10, 3), {
    x: cx,
    y: y + 1.5,
    z: pz,
  });
  // The rubber feet under the corners.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      kit.add(moulded(0x141416, 0.8), cylinderY(6, 1.6, 32, 5.4), {
        x: cx + sx * (PEDAL_BASE.w / 2 - 10),
        y,
        z: pz + sz * (PEDAL_BASE.d / 2 - 12),
      });
  // The hinge: its pin through two knuckles at the heel.
  kit.add(brushed(0xb9bdc2, 0.3), cylinderX(2.6, PEDAL.w - 6, 32), {
    x: cx,
    y: y + 1.5 + PEDAL.base + 2.6,
    z: heel,
  });
  for (const sx of [-1, 1])
    kit.add(cast, cylinderX(5, 8, 32), {
      x: cx + sx * (PEDAL.w / 2 - 6),
      y: y + 1.5 + PEDAL.base + 2.6,
      z: heel,
    });
  // The cable gland in the heel, towards the terminals.
  const gland = cylinderY(5.5, 9, 32, 4.2);
  gland.rotateX(Math.PI / 2);
  kit.add(moulded(0x1b1c1f, 0.5), gland, { x: cx, y: y + 9, z: pz + PEDAL_BASE.d / 2 - 1 });
  flex(
    kit,
    new Vector3(cx, y + 9, pz + PEDAL_BASE.d / 2 + 8),
    new Vector3(0, -0.4, 1).normalize(),
    pins,
    moulded(0x26272a, 0.55),
    CONTROL_CORES,
    2.8,
  );
  kit.into(g, cache, `switch:footswitch:base:${def.id}`, 'base');

  // The pedal: hinged at the heel (+z, by the terminals), rising to the toe, with its rubber tread.
  const pedalY = y + 1.5 + PEDAL.base + 1;
  const pedalGeo = (key: string, make: () => BufferGeometry[]) =>
    cache.part(`switch:footswitch:${key}:${def.id}`, () => {
      const geo = mergeGeometries(make());
      // Turned about the hinge so the toe (−z) lifts.
      geo.rotateX(PEDAL.tilt);
      geo.translate(cx, pedalY, heel);
      return geo;
    });
  const pedal = pressable(
    pedalGeo('pedal', () => {
      const plate = cushion(PEDAL.w, PEDAL.h, PEDAL.d, 8, 2.4);
      plate.translate(0, 0, -PEDAL.d / 2 + 6);
      return [plate];
    }),
    metal(0x4b5d73, 0.4),
    { stimulus: 'pressed', depth: PEDAL.travel },
  );
  const tread = pressable(
    pedalGeo('tread', () => {
      const parts: BufferGeometry[] = [];
      for (let i = 0; i < 16; i++) {
        const rib = roundedBox(PEDAL.w - 20, 1.4, 3, 1.2, 0.5);
        rib.translate(0, PEDAL.h - 0.2, -14 - i * 6.6);
        parts.push(rib);
      }
      return parts;
    }),
    moulded(0x18191b, 0.85),
    { stimulus: 'pressed', depth: PEDAL.travel },
  );
  g.add(pedal, tread);
  return g;
};

export const SWITCH_PART_BUILDERS: Readonly<Record<string, Builder>> = {
  rotarySelector,
  bcdThumbwheel,
  pressureMat,
  emergencyStop,
  footswitch,
};
