import {
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  Shape,
  SphereGeometry,
  Vector2,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
import {
  BOARD_HEIGHTS,
  KEYPAD_LAYOUTS,
  PITCH_MM as P,
  benchWireHeight,
  keyStimulus,
  type ComponentDefinition,
  type KeypadLayout,
  type Settings,
} from '../../model';
import { brushed, cavity, goldPlate, metal, moulded, nickel, plastic, tin } from '../materials';
import {
  headerSpacers,
  modulePcb,
  mountingHole,
  pcbPrint,
  silkText,
  solderJoint,
} from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, box, cylinderY, mesh } from './helpers';
import { marking } from './marking';
import {
  Kit,
  chip,
  copperArt,
  lotCode,
  mergeGeometries,
  qfn,
  roundedBox,
  switchLathe,
  tactSwitch,
  threadedBushing,
} from './parts';

/**
 * 3D models for the input parts (#242): three membrane keypads, a KY-040-style
 * rotary encoder, a thumb joystick module, a 5-way navigation switch, a
 * 12-pad capacitive touch board and an AD keypad. Procedural and unbranded,
 * at the real parts' sizes.
 *
 * Everything you operate is its own mesh, named for what it does, so a press
 * on the Bench finds it (`#partAt`) and its Stimulus can move it:
 * - `press:<stimulus>`: a key, pad or button held while pressed (`key5`,
 *   `touch3`, `button2`, `navUp`), with `userData.press` saying how far it
 *   travels (or that it glows instead, for a touch pad). Its printed legend is
 *   a child of the same name, so a press on the legend presses the key.
 * - `encoder-knob`: the encoder's knob, turned and pressed.
 * - `stick`: the joystick's thumb cap and shaft, tilted and pressed.
 *
 * The modules that go on a breadboard stand on a row of header Pins down into
 * their Holes (`leg-<pin>`); the keypads and the touch board lie on the Bench
 * and take Wires at their connector (`socket-<pin>`, at `benchWireHeight`).
 */

/** Brass stand-offs, as under the boards on the Bench. */
const brass = () => metal(0xc8a55a, 0.28);

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

/** How a pressable part shows it is held (read by `applyInputVisuals`). */
export interface PressPart {
  readonly stimulus: string;
  /** How far down it goes (mm); 0 for a touch pad, which glows instead. */
  readonly depth: number;
  readonly glow?: boolean;
}

/** The mesh names of the moving parts. */
export const ENCODER_KNOB = 'encoder-knob';
export const JOYSTICK_STICK = 'stick';
/** The prefix of a pressable part's name: `press:key5`. */
export const PRESS_PREFIX = 'press:';

const D = -LEAD_DEPTH;
/** A breadboard module's header spacers, its board and the board's top. */
const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;

/** Pin spots (mm) of a definition. */
const spots = (def: ComponentDefinition) =>
  def.pins.map((pin) => [pin.offset.x * P, pin.offset.z * P] as const);

/** Centre (mm) of the Pin row along x. */
const rowCentre = (def: ComponentDefinition) => {
  const xs = def.pins.map((p) => p.offset.x * P);
  return (Math.min(...xs) + Math.max(...xs)) / 2;
};

/** A gold header leg for every Pin, from inside its Hole up through the board. */
function legs(cache: GeometryCache, key: string, def: ComponentDefinition): Object3D[] {
  return def.pins.map((pin) => {
    const x = pin.offset.x * P;
    const z = pin.offset.z * P;
    return mesh(
      cache.part(`${key}:leg:${pin.offset.x}:${pin.offset.z}`, () => {
        const geo = cylinderY(0.32, TOP + 0.6 - D, 12);
        geo.translate(x, D, z);
        return geo;
      }),
      goldPlate(),
      `leg-${pin.id}`,
    );
  });
}

/** A breadboard module's board on its header: the PCB, soldered joints and spacers. */
function moduleBoard(
  g: Group,
  cache: GeometryCache,
  key: string,
  def: ComponentDefinition,
  size: { w: number; d: number; colour: number; x: number; z: number },
  holes: readonly (readonly [number, number])[] = [],
): void {
  const board = new Kit();
  modulePcb(
    board,
    { w: size.w, d: size.d, h: PCB, r: 1, colour: size.colour },
    {
      x: size.x,
      y: HEADER,
      z: size.z,
    },
  );
  for (const [x, z] of spots(def)) solderJoint(board, x, z, TOP, 0.9);
  for (const [x, z] of holes) mountingHole(board, x, z, TOP, 1.5);
  board.into(g, cache, `${key}:board`, 'body');
  const header = new Kit();
  headerSpacers(header, spots(def), HEADER);
  header.into(g, cache, `${key}:header`, 'header');
  for (const leg of legs(cache, key, def)) g.add(leg);
}

/** Where a board's copper goes: nets and keep-outs in the model's own (x, z) mm. */
interface BoardArt {
  readonly mask: number;
  readonly nets?: readonly (readonly (readonly [number, number])[])[];
  readonly keepOut?: readonly (readonly [number, number, number, number])[];
  readonly vias?: number;
}

/**
 * The board's print: its copper traces and vias seen through the solder mask
 * (`copperArt`), then the silkscreen: Pin names beside the header row and any
 * other labels.
 */
function silk(
  g: Group,
  key: string,
  def: ComponentDefinition,
  size: { w: number; d: number; x: number; z: number },
  y: number,
  labels: readonly (readonly [string, number, number, number])[] = [],
  art?: BoardArt,
): void {
  const x0 = size.x - size.w / 2;
  const z0 = size.z - size.d / 2;
  const local = ([x, z]: readonly [number, number]) => [x - x0, z - z0] as const;
  const print = pcbPrint(key, size, { x: size.x, y: y + 0.012, z: size.z }, (ctx, mm) => {
    if (art)
      copperArt(ctx, mm, {
        w: size.w,
        d: size.d,
        mask: art.mask,
        seed: key,
        nets: art.nets?.map((net) => net.map(local)),
        keepOut: [
          ...def.pins.map((pin) => [pin.offset.x * P - x0 - 1.3, -z0 - 3, 2.6, 4.4] as const),
          ...(art.keepOut ?? []).map(([x, z, w, d]) => [x - x0, z - z0, w, d] as const),
        ],
        vias: art.vias,
      });
    for (const pin of def.pins)
      silkText(ctx, mm, pin.name, pin.offset.x * P - x0, pin.offset.z * P - 2 - z0, 0.7);
    for (const [text, x, z, s] of labels) silkText(ctx, mm, text, x - x0, z - z0, s);
  });
  if (print) g.add(print);
}

/** A pressable mesh: its name, what it presses, and never batched (it moves). */
function pressable(geometry: BufferGeometry, material: Material, press: PressPart): Mesh {
  const m = mesh(geometry, material, `${PRESS_PREFIX}${press.stimulus}`);
  m.userData.press = press;
  m.userData.noBatch = true;
  return m;
}

/** A printed legend on a pressable part, named like it so a press on the legend presses it. */
function legend(
  parent: Mesh,
  key: string,
  text: string,
  size: { w: number; h: number },
  at: { x: number; y: number; z: number },
  colour: string,
): void {
  const label = marking(key, [text], size, at, { colour });
  if (!label) return;
  label.name = parent.name;
  parent.add(label);
}

/** Marks every mesh under `o` as moving, so the batcher leaves it out. */
function noBatch(o: Object3D): void {
  o.traverse((c) => {
    if (c instanceof Mesh) c.userData.noBatch = true;
  });
}

// ---------------------------------------------------------------------------
// Membrane keypads
// ---------------------------------------------------------------------------

/**
 * The membrane sheets (mm): 69.2 × 76.9 × 0.8 for the 4×4 and the 3×4
 * (ardushop.ro, Hobby Components listings), 69 × 20 for the 1×4; keys on the
 * real parts' grid, embossed out of the overlay.
 */
const SHEETS: Readonly<
  Record<
    KeypadLayout,
    { w: number; d: number; pitchX: number; pitchZ: number; keyW: number; keyD: number }
  >
> = {
  '4x4': { w: 69.2, d: 76.9, pitchX: 16.2, pitchZ: 16.6, keyW: 12.6, keyD: 12 },
  '3x4': { w: 69.2, d: 76.9, pitchX: 20.4, pitchZ: 16.6, keyW: 15.4, keyD: 12 },
  '1x4': { w: 69, d: 20, pitchX: 16.2, pitchZ: 0, keyW: 12.6, keyD: 12 },
};
/**
 * Ribbon from the connector to the sheet, and its thickness (mm). The real
 * tail is 85 mm with its connector; it is drawn shorter, so the sheet lies
 * beside the breadboard rather than across the Bench.
 */
const TAIL = 24;
const RIBBON_T = 0.25;
/** The female connector's housing, standing upright on the ribbon (mm). */
const CONNECTOR_H = 9.5;

function keyStyle(legendText: string): { key: number; ink: string } {
  if (/^[A-D]$/.test(legendText)) return { key: 0xc0392f, ink: '#ffffff' };
  if (legendText === '*' || legendText === '#') return { key: 0x2f5fb8, ink: '#ffffff' };
  return { key: 0xe2e4e8, ink: '#1b1d22' };
}

/**
 * The ribbon's side profile, in (−z, y): flat on the Bench from the sheet,
 * curving up into the bottom of the connector at z = 0.
 */
function ribbonGeometry(width: number, rise: number): BufferGeometry {
  const r = 3;
  const t = RIBBON_T;
  const outer: [number, number][] = [[-TAIL, 0]];
  const inner: [number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2);
    outer.push([-r + r * Math.cos(a), r + r * Math.sin(a)]);
    inner.unshift([-r + (r - t) * Math.cos(a), r + (r - t) * Math.sin(a)]);
  }
  outer.push([0, rise]);
  inner.unshift([-t, rise]);
  inner.push([-TAIL, t]);
  const shape = new Shape([...outer, ...inner].map(([z, y]) => new Vector2(-z, y)));
  const geo = new ExtrudeGeometry(shape, { depth: width, bevelEnabled: false, curveSegments: 1 });
  // Shape (u, v, w) = (−z, y, extrusion): turn the extrusion onto x.
  geo.rotateY(Math.PI / 2);
  geo.translate(-width / 2, 0, t / 2);
  return geo;
}

const membraneKeypadBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const layout = (def.geometry.params?.layout ?? '4x4') as KeypadLayout;
  const rows = KEYPAD_LAYOUTS[layout] ?? KEYPAD_LAYOUTS['4x4'];
  const sheetSize = SHEETS[layout] ?? SHEETS['4x4'];
  const cols = rows[0]!.length;
  const cx = rowCentre(def);
  const n = def.pins.length;
  const wireH = benchWireHeight(def);
  const rise = wireH - CONNECTOR_H;
  const sheet = { w: sheetSize.w, d: sheetSize.d, h: 0.8 };
  const sz = -TAIL - sheet.d / 2 + 1;
  const kit = new Kit();
  // The laminate: a white adhesive backing whose edge seal shows round the overlay.
  kit.add(plastic(0xefefea, 0.6), roundedBox(sheet.w, 0.3, sheet.d, 2.6, 0.05), { x: cx, z: sz });
  const overlay = roundedBox(sheet.w - 1.6, sheet.h - 0.3, sheet.d - 1.6, 2, 0.12);
  overlay.translate(0, 0.3, 0);
  kit.add(plastic(0x1b1d22, 0.4), overlay, { x: cx, z: sz });
  // The flat ribbon with its silver traces, up into the connector, and its stiffener.
  const width = n * P - 0.4;
  kit.add(plastic(0x8d9097, 0.3), ribbonGeometry(width, rise), { x: cx });
  for (let i = 0; i < n; i++) {
    const trace = box(1, 0.03, TAIL - 4);
    trace.translate(cx + (i - (n - 1) / 2) * P, RIBBON_T, -TAIL / 2 - 2.5);
    kit.add(brushed(0xc4c8cd, 0.35), trace);
  }
  const stiffener = box(width, 0.2, 5);
  stiffener.translate(cx, RIBBON_T, -TAIL + 3);
  kit.add(plastic(0x1b1d22, 0.4), stiffener);
  // The connector: a crimp housing, a window over each contact's latch, ribs between them.
  const housing = moulded(0x141416, 0.55);
  kit.add(housing, roundedBox(n * P, CONNECTOR_H, P + 0.3, 0.15, 0.1), { x: cx, y: rise });
  for (let i = 0; i < n; i++) {
    const x = cx + (i - (n - 1) / 2) * P;
    const window = box(1.1, 1.6, 0.05);
    window.translate(x, rise + 2.4, (P + 0.3) / 2);
    kit.add(cavity(), window);
    if (i > 0) {
      const groove = box(0.12, CONNECTOR_H - 1.4, 0.05);
      groove.translate(x - P / 2, rise + 0.7, (P + 0.3) / 2);
      kit.add(cavity(), groove);
    }
  }
  const latch = box(n * P * 0.6, 3, 0.5);
  latch.translate(cx, rise + 2, -(P + 0.3) / 2 - 0.25);
  kit.add(housing, latch);
  kit.into(g, cache, `keypad:${layout}:body`, 'body');
  for (const pin of def.pins) {
    const mouth = mesh(
      cache.part(`keypad:mouth:${wireH}`, () => {
        const geo = box(1.02, 0.06, 1.02);
        geo.translate(0, wireH - 0.04, 0);
        return geo;
      }),
      cavity(),
      `socket-${pin.id}`,
    );
    mouth.position.set(pin.offset.x * P, 0, pin.offset.z * P);
    g.add(mouth);
  }
  // The overlay's print: a fine border and the pin-1 mark on the tail.
  const face = pcbPrint(
    `keypad:${layout}:face`,
    { w: sheet.w - 1.6, d: sheet.d - 1.6 },
    { x: cx, y: sheet.h + 0.005, z: sz },
    (ctx, mm) => {
      ctx.strokeStyle = 'rgba(214, 216, 222, 0.7)';
      ctx.lineWidth = mm(0.3);
      ctx.beginPath();
      ctx.roundRect(mm(1.6), mm(1.6), mm(sheet.w - 4.8), mm(sheet.d - 4.8), mm(1.6));
      ctx.stroke();
    },
  );
  if (face) g.add(face);
  // The keys, embossed out of the overlay, each with its legend printed on it.
  const keyTop = sheet.h + 0.5;
  rows.forEach((legends, r) => {
    [...legends].forEach((text, c) => {
      const x = cx + (c - (cols - 1) / 2) * sheetSize.pitchX;
      const z = sz + (r - (rows.length - 1) / 2) * sheetSize.pitchZ;
      const style = keyStyle(text);
      const geo = cache.part(`keypad:key:${layout}:${x}:${z}`, () => {
        const k = roundedBox(sheetSize.keyW, 0.65, sheetSize.keyD, 2, 0.32);
        k.translate(x, sheet.h - 0.15, z);
        return k;
      });
      const key = pressable(geo, plastic(style.key, 0.38), {
        stimulus: keyStimulus(text),
        depth: 0.3,
      });
      legend(key, `keypad:${text}`, text, { w: 8, h: 7 }, { x, y: keyTop + 0.02, z }, style.ink);
      g.add(key);
    });
  });
  return g;
};

// ---------------------------------------------------------------------------
// KY-040-style rotary encoder
// ---------------------------------------------------------------------------

/** A knurled aluminium knob on the encoder's shaft (mm). */
const KNOB = { r: 6.5, h: 10, ridges: 30 } as const;

function knobGeometry(): BufferGeometry {
  const kit: BufferGeometry[] = [];
  const body = new LatheGeometry(
    [
      new Vector2(0, 0),
      new Vector2(KNOB.r, 0),
      new Vector2(KNOB.r, KNOB.h - 1.2),
      new Vector2(KNOB.r - 0.6, KNOB.h - 0.3),
      new Vector2(KNOB.r - 1.2, KNOB.h),
      new Vector2(0, KNOB.h),
    ],
    48,
  );
  kit.push(body);
  for (let i = 0; i < KNOB.ridges; i++) {
    const a = (i / KNOB.ridges) * Math.PI * 2;
    const ridge = box(0.5, KNOB.h - 2.2, 0.45);
    ridge.translate(0, 0.4, 0);
    ridge.translate(KNOB.r, 0, 0);
    ridge.rotateY(a);
    kit.push(ridge);
  }
  return mergeGeometries(kit);
}

/**
 * KY-040: a 19 × 26.5 mm board (32 × 19 with its header; kitsguru.com,
 * datasheethub.com) with Ø2.75 mounting holes 13.75 apart. The encoder is
 * EC11-style: a 12 × 12.5 body 6.5 to its mounting face, an M7 × 0.75
 * bushing 7 long and a Ø6 D-shaft.
 */
const KY040 = { w: 19, d: 26.5, holes: 13.75, ez: -15.2 } as const;

const rotaryEncoderBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = rowCentre(def);
  const size = { w: KY040.w, d: KY040.d, colour: 0x1d1d20, x: cx, z: 1.3 - KY040.d / 2 };
  const ez = KY040.ez;
  moduleBoard(g, cache, 'encoder', def, size, [
    [cx - KY040.holes / 2, size.z - 10],
    [cx + KY040.holes / 2, size.z - 10],
  ]);
  const parts = new Kit();
  const at = { x: cx, y: TOP, z: ez };
  // The encoder: a moulded base under a stamped steel frame, clinched at its corners,
  // its two mounting tabs folded down through the board.
  parts.add(moulded(0x1a1a1c, 0.5), roundedBox(11.6, 3.5, 12.2, 0.4, 0.15), at);
  const steel = nickel();
  const frame = roundedBox(12, 3, 12.5, 0.4, 0.1);
  frame.translate(0, 3.5, 0);
  parts.add(steel, frame, at);
  for (const sx of [-1, 1]) {
    const tab = box(0.4, 3.6, 2.4);
    tab.translate(sx * 6.1, 0, 0);
    parts.add(steel, tab, at);
    for (const sz of [-1, 1]) {
      const clinch = box(1.4, 0.3, 1.2);
      clinch.translate(sx * 5.3, 3.2, sz * 5.6);
      parts.add(steel, clinch, at);
    }
  }
  // The M7 × 0.75 bushing and the D-flatted shaft up into the knob.
  const bushing = threadedBushing({ r: 3.5, len: 7, pitch: 0.75, bore: 3.05, segments: 48 });
  bushing.translate(cx, TOP + 6.5, ez);
  parts.add(brushed(0xbfc3c8, 0.3), bushing);
  const shaft = cylinderY(3, 3.4, 40);
  shaft.translate(cx, TOP + 13.2, ez);
  parts.add(brushed(0xc9ccd0, 0.25), shaft);
  // Two pull-ups (and the empty footprint for a third), the encoder's legs soldered.
  chip(parts, '0603', 'r', { x: cx - 5.2, y: TOP, z: -4.6, turn: Math.PI / 2 });
  chip(parts, '0603', 'r', { x: cx - 2.6, y: TOP, z: -4.6, turn: Math.PI / 2 });
  for (const dz of [-0.75, 0.75]) {
    const pad = box(0.8, 0.03, 0.7);
    pad.translate(cx + 2.6, TOP, -4.6 + dz);
    parts.add(tin(), pad);
  }
  for (const dx of [-2.5, 0, 2.5]) solderJoint(parts, cx + dx, ez + 7.5, TOP, 0.7);
  for (const dx of [-2.5, 2.5]) solderJoint(parts, cx + dx, ez - 7, TOP, 0.7);
  parts.into(g, cache, 'encoder:parts', 'encoder');
  // The knob on its shaft, turned about its axis by `turn` (see applyInputVisuals).
  const knob = mesh(
    cache.part('encoder:knob', knobGeometry),
    brushed(0xb8bcc2, 0.32),
    ENCODER_KNOB,
  );
  const knobY = TOP + 15;
  knob.position.set(cx, knobY, ez);
  knob.userData.baseY = knobY;
  const mark = mesh(
    cache.part('encoder:knob-mark', () => {
      const geo = box(0.7, 0.05, KNOB.r - 1.6);
      geo.translate(0, KNOB.h, -(KNOB.r - 1.6) / 2 - 0.4);
      return geo;
    }),
    cavity(),
    ENCODER_KNOB,
  );
  knob.add(mark);
  noBatch(knob);
  g.add(knob);
  const pinX = (i: number) => i * P;
  silk(
    g,
    'encoder',
    def,
    size,
    TOP,
    [
      ['R2', cx - 5.2, -6.8, 0.7],
      ['R3', cx - 2.6, -6.8, 0.7],
      ['R1', cx + 2.6, -6.8, 0.7],
      ['KY-040', cx, size.z - size.d / 2 + 1.6, 0.9],
    ],
    {
      mask: size.colour,
      nets: [
        [
          [pinX(0), 0],
          [pinX(0), -3],
          [cx - 2.5, ez + 7.5],
        ],
        [
          [pinX(1), 0],
          [pinX(1), -2.4],
          [cx + 2.5, ez + 7.5],
        ],
        [
          [pinX(4), 0],
          [pinX(4), -2],
          [cx, ez + 7.5],
        ],
        [
          [pinX(3), 0],
          [cx - 5.2, -3.8],
          [cx - 2.6, -3.8],
        ],
        [
          [cx - 5.2, -5.4],
          [cx - 2.5, ez + 7.5],
        ],
        [
          [pinX(2), 0],
          [cx + 6.6, -6],
          [cx + 6.6, ez - 7],
          [cx + 2.5, ez - 7],
        ],
        [
          [cx - 2.5, ez - 7],
          [cx - 6.6, ez - 7],
          [cx - 6.6, ez + 7.5],
        ],
      ],
      keepOut: [[cx - 6.3, ez - 6.5, 12.6, 13]],
      vias: 6,
    },
  );
  return g;
};

// ---------------------------------------------------------------------------
// Thumb joystick module
// ---------------------------------------------------------------------------

/** How far the stick tilts at full deflection (radians). */
export const STICK_TILT = (25 * Math.PI) / 180;

function thumbCap(): BufferGeometry {
  // A dished thumb cap with a ribbed rim, as a lathed profile.
  return new LatheGeometry(
    [
      new Vector2(0, 0),
      new Vector2(3.2, 0),
      new Vector2(3.6, 2.5),
      new Vector2(8.6, 3.2),
      new Vector2(9.2, 4.2),
      new Vector2(9.4, 5.8),
      new Vector2(8.9, 6.6),
      new Vector2(6, 6.1),
      new Vector2(0, 5.4),
    ],
    48,
  );
}

const joystickModuleBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = rowCentre(def);
  const size = { w: 26, d: 34, colour: 0x1d1d20, x: cx, z: 1.3 - 17 };
  const gz = size.z - 3;
  moduleBoard(g, cache, 'joystick', def, size, [
    [cx - 10, size.z - 13.5],
    [cx + 10, size.z - 13.5],
    [cx - 10, size.z + 10],
    [cx + 10, size.z + 10],
  ]);
  const parts = new Kit();
  // The gimbal: a black base, two potentiometers on its sides, a stamped steel frame.
  parts.add(moulded(0x18181a, 0.5), roundedBox(16, 5, 16, 0.6, 0.2), { x: cx, y: TOP, z: gz });
  // The two 10 kΩ pots on the gimbal's sides: moulded housings, their rotor bosses
  // and three legs each, soldered.
  const potBody = moulded(0x1e1e21, 0.45);
  for (const [px, pz, along] of [
    [cx + 9.7, gz, 'z'],
    [cx, gz + 9.7, 'x'],
  ] as const) {
    const housing =
      along === 'z' ? roundedBox(3.4, 7.4, 10.4, 0.3, 0.12) : roundedBox(10.4, 7.4, 3.4, 0.3, 0.12);
    parts.add(potBody, housing, { x: px, y: TOP, z: pz });
    const boss = cylinderY(2.4, 0.8, 40);
    if (along === 'z') boss.rotateZ(-Math.PI / 2);
    else boss.rotateX(Math.PI / 2);
    boss.translate(px + (along === 'z' ? 1.7 : 0), TOP + 3.9, pz + (along === 'x' ? 1.7 : 0));
    parts.add(plastic(0xdedcd4, 0.5), boss);
    for (const k of [-1, 0, 1])
      solderJoint(
        parts,
        px + (along === 'z' ? 2.5 : k * 2.5),
        pz + (along === 'x' ? 2.5 : k * 2.5),
        TOP,
        0.6,
      );
  }
  const frame = roundedBox(17, 0.5, 17, 1, 0.1);
  frame.translate(0, 5, 0);
  parts.add(nickel(), frame, { x: cx, y: TOP, z: gz });
  for (const sx of [-1, 1]) {
    const strap = box(0.5, 4, 8);
    strap.translate(sx * 8.3, 5.5, 0);
    parts.add(nickel(), strap, { x: cx, y: TOP, z: gz });
  }
  // The slotted steel arch over the ball: two strips either side of the stick's slot.
  for (const side of [-1, 1]) {
    const strip = new CylinderGeometry(9, 9, 1.4, 32, 1, true, 0, Math.PI);
    // Axis along x makes an arch over x = 0; turn it so it spans x, its axis on z.
    strip.rotateZ(Math.PI / 2);
    strip.rotateY(Math.PI / 2);
    strip.translate(cx, TOP + 1.5, gz + side * 2.6);
    parts.add(nickel(), strip);
  }
  // The push switch under the gimbal and its pull-down resistor pads.
  chip(parts, '0805', 'r', { x: cx - 8, y: TOP, z: -4 });
  parts.into(g, cache, 'joystick:parts', 'gimbal');
  // The stick: shaft, ball and thumb cap, pivoting at the gimbal's centre.
  const pivotY = TOP + 6;
  const stick = new Group();
  stick.name = JOYSTICK_STICK;
  stick.position.set(cx, pivotY, gz);
  stick.userData.baseY = pivotY;
  const ball = mesh(
    cache.part(
      'joystick:ball',
      () => new SphereGeometry(4.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    ),
    moulded(0x202023, 0.4),
    JOYSTICK_STICK,
  );
  const shaft = mesh(
    cache.part('joystick:shaft', () => cylinderY(1.8, 9, 24)),
    moulded(0x202023, 0.4),
    JOYSTICK_STICK,
  );
  const cap = mesh(
    cache.part('joystick:cap', () => {
      const geo = thumbCap();
      geo.translate(0, 8, 0);
      return geo;
    }),
    plastic(0x1b1b1e, 0.62),
    JOYSTICK_STICK,
  );
  stick.add(ball, shaft, cap);
  noBatch(stick);
  g.add(stick);
  const pinX = (i: number) => i * P;
  silk(
    g,
    'joystick',
    def,
    size,
    TOP,
    [
      ['VRx', cx + 9.7, gz - 7.8, 0.7],
      ['VRy', cx - 7, gz + 9.7, 0.7],
    ],
    {
      mask: size.colour,
      nets: [
        [
          [pinX(0), 0],
          [cx - 10.5, -6],
          [cx - 10.5, gz + 9.7],
          [cx - 2.5, gz + 12.2],
        ],
        [
          [pinX(1), 0],
          [cx + 12.2, -5],
          [cx + 12.2, gz + 2.5],
        ],
        [
          [pinX(2), 0],
          [cx + 12.2, gz],
        ],
        [
          [pinX(3), 0],
          [cx, gz + 12.2],
        ],
        [
          [pinX(4), 0],
          [cx - 8, -4],
        ],
        [
          [cx + 12.2, gz - 2.5],
          [cx + 2.5, gz + 12.2],
        ],
      ],
      keepOut: [[cx - 9, gz - 9, 22, 22]],
      vias: 8,
    },
  );
  return g;
};

// ---------------------------------------------------------------------------
// 5-way navigation switch
// ---------------------------------------------------------------------------

/** Where each direction's segment of the cap points (radians about y from +z). */
const NAV_SEGMENTS: readonly (readonly [string, number])[] = [
  ['navUp', Math.PI],
  ['navDown', 0],
  ['navRight', Math.PI / 2],
  ['navLeft', -Math.PI / 2],
];

const navSwitchBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = rowCentre(def);
  const size = { w: 20, d: 22, colour: 0x1d1d20, x: cx, z: 1.3 - 11 };
  const sz = -12.5;
  moduleBoard(g, cache, 'nav', def, size, [
    [cx - 7.2, size.z - 8],
    [cx + 7.2, size.z - 8],
  ]);
  const parts = new Kit();
  parts.add(moulded(0x18181a, 0.5), roundedBox(10, 3, 10, 0.4, 0.15), { x: cx, y: TOP, z: sz });
  const frame = roundedBox(10.4, 0.4, 10.4, 0.6, 0.1);
  frame.translate(0, 3, 0);
  parts.add(nickel(), frame, { x: cx, y: TOP, z: sz });
  const stem = cylinderY(1.4, 2.6, 24);
  stem.translate(cx, TOP + 3.4, sz);
  parts.add(moulded(0x2a2a2c, 0.45), stem);
  // Its six gull-wing legs, soldered to their pads, and the frame's clinched corners.
  const navLegs = [-3.2, 0, 3.2].flatMap((dz) => [
    [-5.6, dz],
    [5.6, dz],
  ]) as [number, number][];
  for (const [dx, dz] of navLegs) {
    const pad = box(2, 0.04, 1.3);
    pad.translate(cx + dx * 1.05, TOP, sz + dz);
    parts.add(tin(), pad);
    const leg = box(1.4, 0.2, 0.7);
    leg.translate(cx + dx, TOP + 0.04, sz + dz);
    parts.add(tin(), leg);
  }
  for (const sx of [-1, 1])
    for (const szn of [-1, 1]) {
      const clinch = box(1.2, 1.6, 0.3);
      clinch.translate(cx + sx * 4.2, TOP + 1.6, sz + szn * 5.2);
      parts.add(nickel(), clinch);
    }
  parts.into(g, cache, 'nav:parts', 'switch');
  // The cap on the stick: four direction segments round a centre button.
  const capY = TOP + 6;
  for (const [stimulus, angle] of NAV_SEGMENTS) {
    const segment = pressable(
      cache.part(`nav:segment:${stimulus}`, () => {
        const span = Math.PI / 2 - 0.16;
        const geo = new CylinderGeometry(6, 6.2, 1.8, 16, 1, false, angle - span / 2, span);
        geo.translate(cx, capY + 0.9, sz);
        return geo;
      }),
      plastic(0x2a2a2d, 0.5),
      { stimulus, depth: 0.5 },
    );
    g.add(segment);
    const arrow = mesh(
      cache.part(`nav:arrow:${stimulus}`, () => {
        const shape = new Shape([new Vector2(-1, 0), new Vector2(1, 0), new Vector2(0, 1.3)]);
        const geo = new ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false });
        geo.rotateX(-Math.PI / 2);
        // Point outwards: the triangle's tip is at +(−z) before turning.
        geo.rotateY(angle + Math.PI);
        geo.translate(cx + 4.3 * Math.sin(angle), capY + 1.8, sz + 4.3 * Math.cos(angle));
        return geo;
      }),
      plastic(0xe6e6e6, 0.5),
      segment.name,
    );
    segment.add(arrow);
  }
  const centre = pressable(
    cache.part('nav:centre', () => {
      const geo = cylinderY(2.4, 2.4, 32, 2.2);
      geo.translate(cx, capY, sz);
      return geo;
    }),
    plastic(0x3a3a3e, 0.45),
    { stimulus: 'navCentre', depth: 0.5 },
  );
  g.add(centre);
  const legSpots = navLegs.map(([dx, dz]) => [cx + dx * 1.1, sz + dz] as [number, number]);
  silk(g, 'nav', def, size, TOP, [], {
    mask: size.colour,
    nets: def.pins.map((pin, i) => [[pin.offset.x * P, 0], [pin.offset.x * P, -3], legSpots[i]!]),
    keepOut: [[cx - 5.5, sz - 5.5, 11, 11]],
    vias: 5,
  });
  return g;
};

// ---------------------------------------------------------------------------
// MPR121-style capacitive touch board
// ---------------------------------------------------------------------------

/** Touch pads: size and pitch (mm), three across and four down. */
const PAD = { size: 9, pitch: 11, cols: 3, rows: 4 } as const;
const TOUCH_MASK = 0x1a4f8f;

const touchKeypadBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = rowCentre(def);
  const foot = BOARD_HEIGHTS.benchStandoff;
  const top = foot + BOARD_HEIGHTS.pcb;
  const size = { w: 40, d: 56 };
  const cz = 1.6 - size.d / 2;
  const holes = [
    [cx - 16.5, cz - 24.5],
    [cx + 16.5, cz - 24.5],
    [cx - 16.5, cz + 24.5],
    [cx + 16.5, cz + 24.5],
  ] as const;
  const board = new Kit();
  modulePcb(
    board,
    { ...size, h: BOARD_HEIGHTS.pcb, r: 1.5, colour: TOUCH_MASK },
    {
      x: cx,
      y: foot,
      z: cz,
    },
  );
  for (const [x, z] of holes) {
    mountingHole(board, x, z, top, 1.5);
    const standoff = cylinderY(2.4, foot, 6);
    standoff.translate(x, 0, z);
    board.add(brass(), standoff);
    const head = cylinderY(2.6, 1.1, 32, 2.2);
    head.translate(x, top, z);
    board.add(nickel(), head);
  }
  for (const [x, z] of spots(def)) solderJoint(board, x, z, top, 0.9);
  board.into(g, cache, 'touch:board', 'body');
  // The controller and its parts by the header.
  const parts = new Kit();
  qfn(parts, { w: 3, d: 3, h: 0.65, perSide: 5, pitch: 0.5 }, { x: cx, y: top, z: -6.5 });
  for (const dx of [-6, -4, 4, 6]) chip(parts, '0603', 'r', { x: cx + dx, y: top, z: -6.5 });
  chip(parts, '0603', 'c', { x: cx + 2.4, y: top, z: -6.5, turn: Math.PI / 2 });
  // Male header pins standing up for Wires, on their black spacer.
  const lift = benchWireHeight(def) - top;
  parts.into(g, cache, 'touch:parts', 'controller');
  const spacerKit = new Kit();
  for (const [x, z] of spots(def)) {
    const s = roundedBox(P - 0.08, 2.5, P - 0.08, 0.25, 0.12);
    s.translate(x, top, z);
    spacerKit.add(moulded(0x141416, 0.5), s);
  }
  spacerKit.into(g, cache, 'touch:spacers', 'header');
  for (const pin of def.pins) {
    const p = mesh(
      cache.part(`touch:pin:${lift}`, () => {
        const shaft = box(0.64, lift - 0.4, 0.64);
        const tip = cylinderY(0.45, 0.4, 4, 0.12);
        tip.rotateY(Math.PI / 4);
        tip.translate(0, lift - 0.4, 0);
        return mergeGeometries([shaft, tip]);
      }),
      goldPlate(),
      `socket-${pin.id}`,
    );
    p.position.set(pin.offset.x * P, top, pin.offset.z * P);
    g.add(p);
  }
  // The pads, gold through the mask, each numbered: they glow while touched.
  const gridZ = cz - 4;
  for (let i = 0; i < PAD.cols * PAD.rows; i++) {
    const c = i % PAD.cols;
    const r = Math.floor(i / PAD.cols);
    const x = cx + (c - (PAD.cols - 1) / 2) * PAD.pitch;
    const z = gridZ + (r - (PAD.rows - 1) / 2) * PAD.pitch;
    const pad = pressable(
      cache.part(`touch:pad:${i}`, () => {
        const geo = roundedBox(PAD.size, 0.05, PAD.size, 1.2, 0.01);
        geo.translate(x, top, z);
        return geo;
      }),
      goldPlate(),
      { stimulus: `touch${i}`, depth: 0, glow: true },
    );
    legend(pad, `touch:${i}`, String(i), { w: 5, h: 4 }, { x, y: top + 0.07, z }, '#5a4a1c');
    g.add(pad);
  }
  const print = pcbPrint('touch', size, { x: cx, y: top + 0.012, z: cz }, (ctx, mm) => {
    const x0 = cx - size.w / 2;
    const z0 = cz - size.d / 2;
    const local = (x: number, z: number) => [x - x0, z - z0] as const;
    // Each electrode's trace to the controller, and the header's to it.
    const padNets = Array.from({ length: PAD.cols * PAD.rows }, (_, i) => {
      const x = cx + ((i % PAD.cols) - (PAD.cols - 1) / 2) * PAD.pitch;
      const z = gridZ + (Math.floor(i / PAD.cols) - (PAD.rows - 1) / 2) * PAD.pitch;
      const lane = cx + (i - 5.5) * 0.55;
      return [
        local(x + PAD.size / 2 + 0.6, z),
        local(lane + 2.2, z - 4.8),
        local(lane, -9),
        local(cx + (i - 5.5) * 0.25, -7.6),
      ];
    });
    copperArt(ctx, mm, {
      w: size.w,
      d: size.d,
      mask: TOUCH_MASK,
      seed: 'touch',
      width: 0.2,
      nets: [
        ...padNets,
        ...def.pins.map((pin) => [
          local(pin.offset.x * P, 0),
          local(pin.offset.x * P, -3),
          local(cx, -6.5),
        ]),
      ],
      keepOut: [
        [0, 0, size.w, 9],
        ...Array.from({ length: 12 }, (_, i) => {
          const [x, z] = local(
            cx + ((i % PAD.cols) - (PAD.cols - 1) / 2) * PAD.pitch,
            gridZ + (Math.floor(i / PAD.cols) - (PAD.rows - 1) / 2) * PAD.pitch,
          );
          return [x - PAD.size / 2, z - PAD.size / 2, PAD.size, PAD.size] as const;
        }),
      ],
      vias: 10,
    });
    silkText(ctx, mm, 'MPR121', cx - x0, -9.6 - z0, 0.9);
    for (const pin of def.pins) silkText(ctx, mm, pin.name, pin.offset.x * P - x0, -2.4 - z0, 0.7);
    silkText(ctx, mm, 'ADDR', cx + 12 - x0, -4 - z0, 0.8);
  });
  if (print) g.add(print);
  return g;
};

// ---------------------------------------------------------------------------
// AD keypad
// ---------------------------------------------------------------------------

const BUTTON_PITCH = 10.5;

const adKeypadBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = rowCentre(def);
  const size = { w: 58, d: 22, colour: 0x1d4f2a, x: cx, z: 1.3 - 11 };
  const bz = -12;
  moduleBoard(g, cache, 'adkeypad', def, size, [
    [cx - 26, size.z - 6],
    [cx + 26, size.z - 6],
  ]);
  const parts = new Kit();
  const bx = (i: number) => cx + (i - 2) * BUTTON_PITCH;
  for (let i = 0; i < 5; i++) {
    // A 6 × 6 × 5 mm tact switch: moulded base, stamped steel cover, legs soldered.
    tactSwitch(parts, { size: 6, baseH: 3.15, feet: 0.3 }, { x: bx(i), y: TOP, z: bz });
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) solderJoint(parts, bx(i) + sx * 2.25, bz + sz * 3.25, TOP, 0.55);
    if (i < 4)
      chip(parts, '0805', 'r', {
        x: bx(i) + BUTTON_PITCH / 2,
        y: TOP,
        z: bz + 4.5,
        turn: Math.PI / 2,
      });
  }
  chip(parts, '0805', 'r', { x: cx - 4, y: TOP, z: -3.5 });
  parts.into(g, cache, 'adkeypad:parts', 'switch');
  for (let i = 0; i < 5; i++) {
    // The switch's round plunger, chamfered at its top: what you press.
    const button = pressable(
      cache.part(`adkeypad:cap:${i}`, () => {
        const geo = switchLathe(
          [
            [0, 0],
            [1.75, 0],
            [1.75, 1.4],
            [1.55, 1.6],
            [0, 1.6],
          ],
          48,
        );
        geo.translate(bx(i), TOP + 3.4, bz);
        return geo;
      }),
      moulded(0x141416, 0.4),
      { stimulus: `button${i + 1}`, depth: 0.6 },
    );
    g.add(button);
  }
  const { date } = lotCode('ad-keypad');
  silk(
    g,
    'adkeypad',
    def,
    size,
    TOP,
    [
      ...[0, 1, 2, 3, 4].map((i) => [`SW${i + 1}`, bx(i), bz - 5.2, 0.9] as const),
      ...[0, 1, 2, 3].map((i) => [`R${i + 2}`, bx(i) + BUTTON_PITCH / 2, bz + 7, 0.7] as const),
      ['R1', cx - 4, -5, 0.7],
      [`AD KEY ${date}`, cx + 18, -3.6, 0.8],
    ],
    {
      mask: size.colour,
      nets: [
        [
          [0, 0],
          [cx - 4 - 1, -3.5],
        ],
        [
          [P, 0],
          [P, -2],
          [cx - 4 + 1, -3.5],
        ],
        [
          [2 * P, 0],
          [2 * P, -2.6],
          [bx(4) + 2.25, -2.6],
          [bx(4) + 2.25, bz - 3.25],
        ],
        ...[0, 1, 2, 3].map((i): [number, number][] => [
          [bx(i) + 2.25, bz + 3.25],
          [bx(i) + BUTTON_PITCH / 2, bz + 3.5],
          [bx(i + 1) - 2.25, bz + 3.25],
        ]),
        [
          [cx - 4 - 1, -3.5],
          [bx(0) - 2.25, bz + 3.25],
        ],
      ],
      keepOut: [0, 1, 2, 3, 4].map((i) => [bx(i) - 3.5, bz - 3.5, 7, 7] as const),
      vias: 8,
    },
  );
  return g;
};

export const INPUT_PART_BUILDERS: Readonly<Record<string, Builder>> = {
  membraneKeypad: membraneKeypadBuilder,
  rotaryEncoder: rotaryEncoderBuilder,
  joystickModule: joystickModuleBuilder,
  navSwitch: navSwitchBuilder,
  touchKeypad: touchKeypadBuilder,
  adKeypad: adKeypadBuilder,
};
