import { SphereGeometry, type Object3D } from 'three/webgpu';
import {
  BOARD_HEIGHTS,
  MICROBIT_EDGE_PINS,
  PITCH_MM as P,
  boxContains,
  microbitLedPosition,
  type BoardBody,
  type BoardFeature,
  type ComponentDefinition,
  type FeatureBox,
} from '../../model';
import {
  brushed,
  cavity,
  ceramic,
  epoxy,
  goldPlate,
  lightMaterial,
  moulded,
  nickel,
  plastic,
  solderMask,
  tin,
  translucent,
} from '../materials';
import type { GeometryCache } from './cache';
import { box, cylinderY, mesh } from './helpers';
import { Kit, qfn, roundedBox, usbC, usbMicro, usbMini, type ChipSize, type Place } from './parts';

/**
 * The 3D models' own parts of the #279 boards (ESP-01-, D1 mini-, ESP32-C3-,
 * Pico 2-, micro:bit-, ESP32-CAM- and Pi Zero-style), which the board
 * builder in boards.ts asks for through a few small hooks:
 *
 * - Their antennas: a meandered copper trace printed under the mask, a
 *   ceramic chip antenna with silvered ends, or a u.FL socket.
 * - Radios under a shield can soldered straight on the board, and the Pi
 *   Zero-style board's system-in-package under its nickel lid.
 * - The micro:bit-style board's 5 × 5 matrix of red SMD LEDs (each lens a
 *   `light:led<i>` mesh, so the scene lights it), its LGA motion sensor, its
 *   battery socket, and its gold edge connector with the five big rings.
 * - The ESP32-CAM-style board's camera (lens barrel, holder and flex), its
 *   microSD slot and its white flash LED (`light:ledFlash`).
 * - Connectors on whichever edge they sit nearest, the leadless (QFN) chips
 *   with their markings, and the silkscreen only these boards carry.
 *
 * Sizes are from the datasheets (ADR-0101); nothing carries a logo or a
 * trademarked name: chips show their part numbers.
 */

const ESP01 = 'esp01-board';
const D1_MINI = 'd1-mini-board';
const ESP32_C3 = 'esp32-c3-board';
const PICO2 = 'pico2-board';
const MICROBIT = 'microbit-board';
const ESP32_CAM = 'esp32-cam-board';
const PI_ZERO = 'pi-zero-board';

const WIRELESS_BOARD_IDS: ReadonlySet<string> = new Set([
  ESP01,
  D1_MINI,
  ESP32_C3,
  PICO2,
  MICROBIT,
  ESP32_CAM,
  PI_ZERO,
]);

const SILK = '#f3f3ee';

/** What the hooks need of a board's layout (boards.ts's `Layout`). */
export interface BoardPlan {
  readonly def: ComponentDefinition;
  readonly body: BoardBody;
  readonly x0: number;
  readonly z0: number;
  readonly w: number;
  readonly d: number;
}

interface Rect {
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
}

// ---------------------------------------------------------------------------
// Layout hooks
// ---------------------------------------------------------------------------

/** How many small parts each board carries, and their usual size. */
export const WIRELESS_DECOR: Readonly<
  Record<string, { count: number; size: ChipSize; sot: number; elec: number }>
> = {
  [ESP01]: { count: 9, size: '0402', sot: 0, elec: 0 },
  [D1_MINI]: { count: 14, size: '0603', sot: 2, elec: 0 },
  [ESP32_C3]: { count: 10, size: '0402', sot: 0, elec: 0 },
  [PICO2]: { count: 18, size: '0402', sot: 1, elec: 0 },
  [MICROBIT]: { count: 14, size: '0402', sot: 1, elec: 0 },
  [ESP32_CAM]: { count: 16, size: '0402', sot: 2, elec: 0 },
  [PI_ZERO]: { count: 26, size: '0402', sot: 2, elec: 0 },
};

/** Boards with gold (ENIG) pads. */
export const WIRELESS_GOLD_PADS: ReadonlySet<string> = new Set([
  ESP32_C3,
  PICO2,
  MICROBIT,
  ESP32_CAM,
  PI_ZERO,
]);

/** A board's corner radius, where it isn't the builder's default. */
export function wirelessCorner(def: ComponentDefinition): number | undefined {
  return { [ESP01]: 0.6, [MICROBIT]: 3, [PI_ZERO]: 3 }[def.id];
}

/**
 * A board's mounting holes, where they aren't the builder's: none on the
 * ESP-01-style module and the micro:bit-style board (they rest on their pins
 * and on rubber feet), and the Pi Zero-style board's four 2.75 mm holes 3.5 mm in.
 */
export function wirelessHoles(
  def: ComponentDefinition,
): readonly { x: number; z: number; r: number }[] | undefined {
  if (def.id === ESP01 || def.id === MICROBIT) return [];
  if (def.id !== PI_ZERO || !def.boardBody) return undefined;
  const { centre, size } = def.boardBody;
  return [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].map(([sx, sz]) => ({
    x: centre.x + sx! * (size.x / 2 - 3.5),
    z: centre.z + sz! * (size.z / 2 - 3.5),
    r: 1.375,
  }));
}

/** A board with no headers on the Bench, whose Wires meet pads on its edge (the micro:bit-style board). */
export function onEdgePads(def: ComponentDefinition): boolean {
  return def.mount === 'bench' && def.headers === undefined && def.boardBody !== undefined;
}

/** A Pin that is a socket on the board (the Pi Zero-style board's USB), with no header pin of its own. */
export function pinInSocket(def: ComponentDefinition, x: number, z: number): boolean {
  if (!WIRELESS_BOARD_IDS.has(def.id)) return false;
  return (def.boardBody?.features ?? []).some(
    (f) => f.kind === 'usb' && f.boxes.some((b) => boxContains(b, x, z)),
  );
}

/** The Pi Zero-style board's unpopulated RUN and TV pads (each two holes, 2.54 mm apart). */
const ZERO_PADS: readonly { name: string; x: number; z: number }[] = [
  { name: 'RUN', x: 51.8, z: -2.6 },
  { name: 'TV', x: 12, z: 20.4 },
];

/** Areas of a board's top that small parts keep clear of: silkscreen and pads drawn by `drawWirelessTop`. */
export function wirelessExtras(def: ComponentDefinition, l: BoardPlan): Rect[] {
  if (def.id === MICROBIT) {
    const out: Rect[] = [
      // The edge connector and the ring names above it.
      { x: l.x0 + l.w / 2, z: l.z0 + l.d - 5, w: l.w, d: 10 },
    ];
    for (const f of l.body.features) {
      if (f.id !== 'buttonA' && f.id !== 'buttonB') continue;
      const b = f.boxes[0]!;
      out.push({ x: b.x, z: b.z + b.d / 2 + 2.4, w: 4, d: 3.6 });
    }
    return out;
  }
  if (def.id === PI_ZERO)
    return ZERO_PADS.map((pad) => ({ x: pad.x + P / 2, z: pad.z - 1, w: 6.5, d: 5.5 }));
  return [];
}

/** An LED's silkscreen name, where it isn't the builder's ('' for none). */
export function wirelessLedName(def: ComponentDefinition, f: BoardFeature): string | undefined {
  if (def.id === PI_ZERO && f.id === 'ledBuiltin') return 'ACT';
  if (f.id === 'ledFlash') return '';
  return undefined;
}

/** Drawing tools for the printed top, in board millimetres. */
export interface TopPen {
  readonly X: (x: number) => number;
  readonly Z: (z: number) => number;
  readonly mm: (v: number) => number;
  readonly label: (text: string, x: number, z: number, size: number) => void;
}

/** What these boards print on their top beyond the builder's silkscreen. */
export function drawWirelessTop(ctx: CanvasRenderingContext2D, l: BoardPlan, pen: TopPen): void {
  ctx.fillStyle = SILK;
  if (l.def.id === MICROBIT) {
    // The big rings' names, above each ring, and the buttons' A and B.
    for (const e of MICROBIT_EDGE_PINS) {
      if (!e.ring) continue;
      pen.label(e.id.replace(/^P/, ''), e.x * P, -5.3, e.id === 'GND' ? 2 : 2.4);
    }
    for (const f of l.body.features) {
      if (f.id !== 'buttonA' && f.id !== 'buttonB') continue;
      const b = f.boxes[0]!;
      pen.label(f.id === 'buttonA' ? 'A' : 'B', b.x, b.z + b.d / 2 + 2.4, 3);
    }
  }
  if (l.def.id === PI_ZERO) {
    // The unpopulated RUN and TV pads: two plated holes each, named.
    for (const pad of ZERO_PADS) {
      for (const dx of [0, P]) {
        ctx.fillStyle = '#d9b25c';
        ctx.beginPath();
        ctx.arc(pen.X(pad.x + dx), pen.Z(pad.z), pen.mm(0.8), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0b0b0b';
        ctx.beginPath();
        ctx.arc(pen.X(pad.x + dx), pen.Z(pad.z), pen.mm(0.45), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = SILK;
      pen.label(pad.name, pad.x + P / 2, pad.z - 1.9, 1.1);
    }
  }
}

/** Rubber feet under a board that rests on the Bench with no stand-offs (the micro:bit-style board). */
export function wirelessFeet(cache: GeometryCache, l: BoardPlan, base: number): Object3D[] {
  if (l.def.id !== MICROBIT) return [];
  const out: Object3D[] = [];
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const) {
    // Clear domed bumpers, 8 mm across.
    const foot = mesh(
      cache.part(`board:bumper:${base}`, () => cylinderY(4, base, 48, 3.4)),
      translucent(0xe4ecef, 0.55),
      'foot',
    );
    foot.position.set(
      l.body.centre.x + sx * (l.w / 2 - 7),
      0,
      l.body.centre.z + sz * (l.d / 2 - 9),
    );
    out.push(foot);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Board features
// ---------------------------------------------------------------------------

/** What boards.ts lends for laser marking. */
export interface FeatureTools {
  readonly etched: (
    key: string,
    lines: readonly string[],
    size: { readonly w: number; readonly h: number },
    at: { readonly x: number; readonly y: number; readonly z: number },
    options?: { turn?: number; colour?: string },
  ) => Object3D | null;
  readonly lotCode: (part: string) => string;
}

/** A feature's model: its merged parts, its laser marking and any lamps (`light:<primitive>`). */
export interface FeatureModel {
  readonly kit: Kit;
  readonly marks: (Object3D | null)[];
  readonly lights: Object3D[];
}

/** Leadless chips, with their markings and pads per side. */
const QFN_PARTS: Readonly<Record<string, { lines: (lot: string) => string[]; per: number }>> = {
  ESP8266EX: { lines: (lot) => ['ESP8266EX', lot], per: 8 },
  'ESP32-C3': { lines: (lot) => ['ESP32-C3', 'FH4', lot], per: 8 },
  nRF52833: { lines: (lot) => ['N52833', 'QDAAB0', lot], per: 12 },
  RP2350: { lines: (lot) => ['RP2350A', lot], per: 15 },
  MxL7704: { lines: (lot) => ['MXL7704', lot], per: 8 },
};

const at = (b: FeatureBox, y: number, turn = 0): Place => ({
  x: b.x,
  y,
  z: b.z,
  turn: (b.rotate ? Math.PI / 4 : 0) + turn,
});

/** Which way a connector faces: out of the board edge nearest to it (+x before turning). */
function edgeTurn(l: BoardPlan, b: FeatureBox): number {
  const reach: [number, number][] = [
    [l.x0 + l.w - b.x, 0],
    [b.x - l.x0, Math.PI],
    [b.z - l.z0, Math.PI / 2],
    [l.z0 + l.d - b.z, -Math.PI / 2],
  ];
  return reach.reduce((a, c) => (c[0] < a[0] ? c : a))[1];
}

/** A colour `amount` of the way to white. */
function lighten(hex: number, amount: number): number {
  const ch = (s: number) => {
    const v = (hex >> s) & 0xff;
    return Math.round(v + (255 - v) * amount) << s;
  };
  return ch(16) | ch(8) | ch(0);
}

/** The unlit look of an LED of a colour. */
const dim = (hex: number) =>
  (Math.round(((hex >> 16) & 0xff) * 0.55) << 16) |
  (Math.round(((hex >> 8) & 0xff) * 0.55) << 8) |
  Math.round((hex & 0xff) * 0.55);

/**
 * A meandered copper antenna under the mask (a printed inverted-F): the trace
 * runs along the box's long side and folds back across it, raised a little
 * under the solder mask so it catches the light as on a real board.
 */
function meander(kit: Kit, b: FeatureBox, y: number, maskHex: number): void {
  const copper = solderMask(lighten(maskHex, 0.16));
  const alongX = b.w >= b.d;
  const long = (alongX ? b.w : b.d) - 1;
  const short = (alongX ? b.d : b.w) - 1;
  const rungs = Math.max(3, Math.floor(short / 1.1));
  const step = short / (rungs - 1);
  const t = 0.45;
  const piece = (u: number, v: number, lu: number, lv: number) => {
    const g = alongX ? box(lu, 0.04, lv) : box(lv, 0.04, lu);
    g.translate(alongX ? b.x + u : b.x + v, y, alongX ? b.z + v : b.z + u);
    kit.add(copper, g);
  };
  for (let i = 0; i < rungs; i++) {
    const v = -short / 2 + i * step;
    piece(0, v, long, t);
    if (i < rungs - 1) {
      // The fold at alternate ends.
      const u = (i % 2 === 0 ? 1 : -1) * (long / 2 - t / 2);
      piece(u, v + step / 2, t, step + t);
    }
  }
  // The feed and the short to ground at the start of the trace.
  piece(-long / 2 + 0.4, -short / 2 - 0.5, t, 1);
  piece(-long / 2 + 1.6, -short / 2 - 0.5, t, 1);
}

/** A shield can soldered on the board, its folded skirt and a row of fillets round its foot. */
function solderedCan(kit: Kit, b: FeatureBox, y: number, w = b.w, d = b.d, cx = b.x): void {
  const steel = brushed(0xc9cdd2, 0.26);
  kit.add(steel, roundedBox(w - 0.25, b.h, d - 0.25, 0.4, 0.12), { x: cx, y, z: b.z });
  kit.add(steel, roundedBox(w, 0.35, d, 0.45, 0.05), { x: cx, y, z: b.z });
  const solder = tin();
  for (const sz of [-1, 1])
    for (let u = -w / 2 + 1.2; u < w / 2 - 0.8; u += 2.2) {
      const g = box(1.1, 0.18, 0.35);
      g.translate(cx + u, y, b.z + sz * (d / 2 + 0.1));
      kit.add(solder, g);
    }
}

/** A micro:bit-style LED: a white 0603 package with tinned ends. */
function matrixLed(kit: Kit, x: number, z: number, y: number): void {
  const pkg = box(0.85, 0.3, 1.1);
  pkg.translate(x, y, z);
  kit.add(plastic(0xf1efe8, 0.4), pkg);
  for (const side of [-1, 1]) {
    const end = box(0.86, 0.32, 0.26);
    end.translate(x, y, z + side * 0.68);
    kit.add(tin(), end);
  }
}

/** Board features drawn here (null: the builder draws it). */
export function wirelessFeature(
  cache: GeometryCache,
  l: BoardPlan,
  f: BoardFeature,
  b: FeatureBox,
  top: number,
  tools: FeatureTools,
): FeatureModel | null {
  const def = l.def;
  const key = f.nameKey.slice('feature.'.length);
  const part = f.nameParams?.part ?? '';
  const kit = new Kit();
  const marks: (Object3D | null)[] = [];
  const lights: Object3D[] = [];
  const done = (): FeatureModel => ({ kit, marks, lights });
  const mark = (lines: readonly string[], w: number, d: number, y: number, colour?: string) =>
    marks.push(
      tools.etched(
        `${def.id}:${f.id}`,
        lines,
        { w, h: d },
        { x: b.x, y, z: b.z },
        { turn: b.rotate ? Math.PI / 4 : 0, ...(colour && { colour }) },
      ),
    );

  // Leadless chips: the radio SoCs, the nRF52833, the RP2350 and the Pi Zero's PMIC.
  const qfnPart = QFN_PARTS[part];
  if ((f.kind === 'chip' || f.kind === 'regulator') && qfnPart) {
    const s = Math.min(b.w, b.d);
    qfn(
      kit,
      { w: s, d: s, h: b.h, perSide: qfnPart.per, pitch: (s * 0.82) / qfnPart.per },
      at(b, top),
    );
    mark(qfnPart.lines(tools.lotCode(part)), s * 0.74, s * 0.58, top + b.h + 0.01);
    return done();
  }

  switch (f.kind) {
    case 'antenna': {
      if (key === 'chipAntenna') {
        // A ceramic chip antenna (3216-size family), its silvered terminations at the ends.
        const alongZ = b.d > b.w;
        const len = alongZ ? b.d : b.w;
        const w = alongZ ? b.w : b.d;
        const turn = alongZ ? Math.PI / 2 : 0;
        kit.add(ceramic(0xeceae3), roundedBox(len - 1, b.h, w, 0.12, 0.05), at(b, top, turn));
        for (const side of [-1, 1]) {
          const end = roundedBox(0.55, b.h + 0.02, w + 0.02, 0.1, 0.05);
          end.translate(side * (len / 2 - 0.28), 0, 0);
          kit.add(tin(), end, at(b, top, turn));
        }
        const dot = cylinderY(0.2, 0.02, 16);
        dot.translate(-len / 2 + 1, b.h, 0);
        kit.add(plastic(0x2a2a2c, 0.4), dot, at(b, top, turn));
        return done();
      }
      if (key === 'antennaSocket') {
        // A u.FL (IPEX) socket: a beige base, a gold ring round its centre pin.
        kit.add(plastic(0xe6dcc4, 0.5), roundedBox(b.w, 0.35, b.d, 0.2, 0.05), at(b, top));
        const ring = cylinderY(1.0, b.h - 0.35, 48);
        ring.translate(0, 0.35, 0);
        kit.add(goldPlate(), ring, at(b, top));
        const bore = cylinderY(0.72, 0.02, 40);
        bore.translate(0, b.h, 0);
        kit.add(cavity(), bore, at(b, top));
        const pin = cylinderY(0.22, b.h - 0.3, 20);
        pin.translate(0, 0.32, 0);
        kit.add(goldPlate(), pin, at(b, top));
        for (const side of [-1, 1]) {
          const tab = box(0.8, 0.15, 0.5);
          tab.translate(side * (b.w / 2 + 0.25), 0, 0);
          kit.add(tin(), tab, at(b, top));
        }
        return done();
      }
      meander(kit, b, top, l.body.colour);
      return done();
    }
    case 'module': {
      if (key === 'wifiCan' || key === 'wifiRadio') {
        // The radio and its flash under a can soldered straight on the board.
        solderedCan(kit, b, top);
        mark(
          part === 'ESP8266EX'
            ? [part, '4MB FLASH', tools.lotCode(part)]
            : [part, tools.lotCode(part)],
          b.w * 0.72,
          Math.min(b.d * 0.42, 5.5),
          top + b.h + 0.01,
          'rgba(70,72,76,0.72)',
        );
        return done();
      }
      if (key === 'soc') {
        // A system-in-package: a substrate under a nickel lid.
        kit.add(plastic(0x2f4a2b, 0.6), roundedBox(b.w, 0.45, b.d, 0.3, 0.05), at(b, top));
        const lid = roundedBox(b.w - 0.9, b.h - 0.45, b.d - 0.9, 0.7, 0.15);
        lid.translate(0, 0.45, 0);
        kit.add(nickel(), lid, at(b, top));
        mark(
          ['RP3A0-AU', tools.lotCode(part), '512MB'],
          b.w - 3,
          4.5,
          top + b.h + 0.01,
          'rgba(60,62,66,0.75)',
        );
        return done();
      }
      if (def.id !== ESP32_CAM) return null;
      // The ESP32-S module: its own black board, a can, and the printed antenna at +x.
      const antenna = 6.5;
      kit.add(solderMask(0x141417), roundedBox(b.w, 0.8, b.d, 0.4, 0.05), at(b, top));
      const canW = b.w - antenna - 0.8;
      const canX = b.x - b.w / 2 + 0.4 + canW / 2;
      solderedCan(kit, { ...b, h: b.h - 0.8 }, top + 0.8, canW, b.d - 1.2, canX);
      meander(
        kit,
        { x: b.x + b.w / 2 - antenna / 2 - 0.2, z: b.z, w: antenna - 0.6, d: b.d - 1.4, h: 0 },
        top + 0.8,
        0x141417,
      );
      // Castellated pads along the long sides.
      const pads = goldPlate();
      for (const sz of [-1, 1])
        for (let i = 0; i < 9; i++) {
          const g = box(0.9, 0.82, 0.5);
          g.translate(b.x - b.w / 2 + 1.5 + i * ((canW - 2) / 8), 0, b.z + sz * (b.d / 2 - 0.2));
          kit.add(pads, g, { y: top });
        }
      marks.push(
        tools.etched(
          `${def.id}:${f.id}`,
          [part, 'WiFi+BT', tools.lotCode(part)],
          { w: canW * 0.72, h: 5 },
          { x: canX, y: top + b.h + 0.01, z: b.z + b.d * 0.2 },
          { colour: 'rgba(70,72,76,0.7)' },
        ),
      );
      return done();
    }
    case 'display': {
      // The 5 × 5 matrix: a red SMD LED at each place, its lens a lamp.
      const lens = cache.part('board:matrix-led-lens', () => {
        const g = roundedBox(0.7, 0.16, 0.86, 0.12, 0.05);
        g.translate(0, 0.28, 0);
        return g;
      });
      for (let i = 0; i < 25; i++) {
        const p = microbitLedPosition(i);
        matrixLed(kit, p.x, p.z, top);
        const lamp = mesh(
          lens,
          lightMaterial(dim(0xff2a20), 0xff2a20, { translucent: true }),
          `light:led${i}`,
        );
        lamp.position.set(p.x, top, p.z);
        lamp.castShadow = false;
        lights.push(lamp);
      }
      return done();
    }
    case 'sensor': {
      // An LGA package: pads at its edges, pin 1 dotted.
      qfn(kit, { w: b.w, d: b.d, h: b.h, perSide: 3, pitch: 0.5 }, at(b, top));
      mark([part.replace(/^LSM303/, '')], b.w * 0.8, b.d * 0.4, top + b.h + 0.01);
      return done();
    }
    case 'camera': {
      if (key === 'cameraConnector') {
        // A 22-way 0.5 mm FPC connector: a black body, its latch along the board edge.
        const outer = Math.sign(l.x0 + l.w / 2 - b.x) < 0 ? 1 : -1;
        const bodyW = b.w * 0.6;
        const g = roundedBox(bodyW, b.h, b.d, 0.15, 0.06);
        g.translate(b.x - (outer * (b.w - bodyW)) / 2, top, b.z);
        kit.add(moulded(0x141416, 0.5), g);
        const latch = roundedBox(b.w - bodyW, b.h * 0.85, b.d - 0.6, 0.15, 0.05);
        latch.translate(b.x + outer * (bodyW / 2), top, b.z);
        kit.add(moulded(0x3b3029, 0.5), latch);
        const slot = box(0.3, b.h * 0.35, b.d - 1.6);
        slot.translate(b.x + outer * (b.w / 2 - 0.1), top + b.h * 0.3, b.z);
        kit.add(cavity(), slot);
        for (let i = 0; i < 22; i++) {
          const lead = box(0.6, 0.12, 0.25);
          lead.translate(b.x - outer * (b.w / 2 + 0.2), top, b.z + (i - 10.5) * 0.5);
          kit.add(tin(), lead);
        }
        for (const side of [-1, 1]) {
          const tab = box(1.2, 0.2, 0.6);
          tab.translate(b.x, top, b.z + side * (b.d / 2 + 0.3));
          kit.add(tin(), tab);
        }
        return done();
      }
      // The OV2640 camera: on foam on the module's can, its flex folded down to a socket.
      const under = Math.max(
        0,
        ...l.body.features
          .filter((o) => o !== f)
          .flatMap((o) => o.boxes)
          .filter((o) => boxContains(o, b.x, b.z))
          .map((o) => o.h),
      );
      const y = top + under;
      const foam = box(b.w - 0.8, 0.25, b.d - 0.8);
      foam.translate(b.x, y, b.z);
      kit.add(moulded(0x2b2b2e, 0.9), foam);
      const flex = plastic(0xc8802c, 0.35);
      kit.add(flex, roundedBox(b.w, 0.3, b.d, 0.3, 0.05), { x: b.x, y: y + 0.25, z: b.z });
      kit.add(moulded(0x111113, 0.5), roundedBox(b.w - 0.4, 1.6, b.d - 0.4, 0.5, 0.15), {
        x: b.x,
        y: y + 0.55,
        z: b.z,
      });
      const barrelTop = top + b.h;
      const barrelBase = y + 2.15;
      const barrel = cylinderY(3.3, barrelTop - barrelBase - 0.4, 56);
      barrel.translate(b.x, barrelBase, b.z);
      kit.add(moulded(0x161618, 0.45), barrel);
      // The knurled focus ring, a dark bore and the coated glass.
      const knurl = cylinderY(3.45, 0.4, 56);
      knurl.translate(b.x, barrelTop - 0.4, b.z);
      kit.add(moulded(0x1d1d20, 0.4), knurl);
      const bore = cylinderY(2.5, 0.02, 48);
      bore.translate(b.x, barrelTop, b.z);
      kit.add(cavity(), bore);
      const glass = cylinderY(2.05, 0.04, 48);
      glass.translate(b.x, barrelTop + 0.01, b.z);
      kit.add(epoxy(0x3a4f8a), glass);
      // The flex down from the holder's −x side into its socket on the board.
      const fx = b.x - b.w / 2;
      const drop = box(0.12, y + 0.55 - top, 5.4);
      drop.translate(fx - 0.06, top + 0.9, b.z);
      kit.add(flex, drop);
      const socket = roundedBox(1.6, 1, 7, 0.15, 0.06);
      socket.translate(fx - 0.1, top, b.z);
      kit.add(moulded(0x141416, 0.5), socket);
      return done();
    }
    case 'sdCard': {
      // A push-push microSD slot: a stainless cover over a black frame, its mouth at the edge.
      const turn = edgeTurn(l, b);
      const side = Math.abs(Math.sin(turn)) > 0.5;
      const len = side ? b.d : b.w;
      const w = side ? b.w : b.d;
      const place = at(b, top, turn);
      kit.add(moulded(0x1a1a1c, 0.55), roundedBox(len, 0.35, w, 0.2, 0.05), place);
      const cover = roundedBox(len, b.h - 0.35, w, 0.25, 0.08);
      cover.translate(0, 0.35, 0);
      kit.add(brushed(0xc4c8cd, 0.24), cover, place);
      const mouth = box(0.3, 1.0, w * 0.8);
      mouth.translate(len / 2 - 0.12, 0.3, 0);
      kit.add(cavity(), mouth, place);
      for (const sz of [-0.25, 0.25]) {
        const rib = box(len * 0.45, 0.04, 0.7);
        rib.translate(-len * 0.1, b.h, sz * w);
        kit.add(brushed(0xb2b6bb, 0.3), rib, place);
      }
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          const tab = box(1.1, 0.15, 0.7);
          tab.translate(sx * (len / 2 - 1.2), 0, sz * (w / 2 + 0.3));
          kit.add(tin(), tab, place);
        }
      for (let i = 0; i < 8; i++) {
        const lead = box(0.6, 0.12, 0.7);
        lead.translate(-len / 2 - 0.25, 0, (i - 3.5) * 1.1);
        kit.add(tin(), lead, place);
      }
      return done();
    }
    case 'dcJack': {
      if (key !== 'batteryJst') return null;
      // A 2-way 2 mm side-entry battery socket: white nylon, its mouth at the edge.
      const turn = edgeTurn(l, b);
      const side = Math.abs(Math.sin(turn)) > 0.5;
      const len = side ? b.d : b.w;
      const w = side ? b.w : b.d;
      const place = at(b, top, turn);
      const nylon = plastic(0xf2efe6, 0.5);
      kit.add(nylon, roundedBox(len, b.h - 0.4, w, 0.25, 0.1), place);
      const ramp = box(len * 0.4, 0.4, w * 0.35);
      ramp.translate(len * 0.15, b.h - 0.4, 0);
      kit.add(nylon, ramp, place);
      const mouth = box(0.3, (b.h - 0.4) * 0.6, w * 0.78);
      mouth.translate(len / 2 - 0.12, 0.9, 0);
      kit.add(cavity(), mouth, place);
      for (const sz of [-1, 1]) {
        const contact = box(0.3, 0.6, 0.64);
        contact.translate(len / 2 - 0.2, 1.4, sz);
        kit.add(tin(), contact, place);
        const tab = box(1.4, 0.2, 0.5);
        tab.translate(-len * 0.1, 0, sz * (w / 2 + 0.25));
        kit.add(tin(), tab, place);
        const lead = box(0.6, 0.12, 0.8);
        lead.translate(-len / 2 - 0.3, 0, sz);
        kit.add(tin(), lead, place);
      }
      return done();
    }
    case 'led': {
      if (f.id !== 'ledFlash') return null;
      // A 3535 white power LED: a white ceramic base under a phosphor dome.
      kit.add(ceramic(0xf3f1ea), roundedBox(b.w, 0.75, b.d, 0.25, 0.08), at(b, top));
      for (const side of [-1, 1]) {
        const pad = box(0.5, 0.2, b.d * 0.7);
        pad.translate(side * (b.w / 2 + 0.1), 0, 0);
        kit.add(tin(), pad, at(b, top));
      }
      const notch = box(0.5, 0.02, 0.5);
      notch.translate(-b.w / 2 + 0.45, 0.75, b.d / 2 - 0.45);
      kit.add(plastic(0x2d6b3a, 0.5), notch, at(b, top));
      const dome = mesh(
        cache.part(`board:${def.id}:flash-dome`, () => {
          const g = new SphereGeometry(
            Math.min(b.w, b.d) * 0.4,
            40,
            16,
            0,
            Math.PI * 2,
            0,
            Math.PI / 2,
          );
          g.scale(1, (b.h - 0.75) / (Math.min(b.w, b.d) * 0.4), 1);
          g.translate(b.x, top + 0.75, b.z);
          return g;
        }),
        lightMaterial(0xe9dc8e, 0xffffff, { translucent: true }),
        'light:ledFlash',
      );
      dome.castShadow = false;
      lights.push(dome);
      return done();
    }
    case 'usb': {
      if (!WIRELESS_BOARD_IDS.has(def.id)) return null;
      // The connector opens out of the edge it sits on.
      const turn = edgeTurn(l, b);
      const side = Math.abs(Math.sin(turn)) > 0.5;
      const len = side ? b.d : b.w;
      const w = side ? b.w : b.d;
      if (key === 'usbC') usbC(kit, at(b, top, turn));
      else if (key === 'miniHdmi') {
        usbMini(kit, { len, w, h: b.h }, at(b, top, turn));
        for (const sz of [-1, 1]) {
          // The shell's through-hole legs.
          const leg = box(1.4, 0.2, 0.9);
          leg.translate(-len * 0.25, 0, sz * (w / 2 + 0.4));
          kit.add(tin(), leg, at(b, top, turn));
        }
      } else usbMicro(kit, at(b, top, turn));
      return done();
    }
    case 'header': {
      if (def.id === ESP01) {
        // The header's spacer under the module, its pins standing on the Bench, soldered on top.
        const base = top - BOARD_HEIGHTS.pcb;
        const n = Math.round(b.w / P);
        for (let i = 0; i < n; i++) {
          const x = b.x + (i - (n - 1) / 2) * P;
          const spacer = roundedBox(P - 0.08, 2.5, P - 0.08, 0.25, 0.12);
          spacer.translate(x, base - 2.5, b.z);
          kit.add(moulded(0x141416, 0.5), spacer);
          const leg = box(0.64, base - 0.3, 0.64);
          leg.translate(x, 0.3, b.z);
          const tip = cylinderY(0.32, 0.3, 4, 0.12);
          tip.rotateZ(Math.PI);
          tip.rotateY(Math.PI / 4);
          tip.translate(x, 0.3, b.z);
          kit.add(goldPlate(), leg).add(goldPlate(), tip);
          const fillet = cylinderY(0.95, 0.55, 24, 0.4);
          fillet.translate(x, top, b.z);
          kit.add(tin(), fillet);
        }
        return done();
      }
      if (f.id === 'edgeConnector' && def.id === MICROBIT) {
        // Gold strips at 1.27 mm and the five big rings, on both faces.
        const base = top - BOARD_HEIGHTS.pcb;
        const edge = l.z0 + l.d;
        const gold = goldPlate();
        for (const e of MICROBIT_EDGE_PINS) {
          const x = e.x * P;
          for (const [y, down] of [
            [top, false],
            [base - 0.04, true],
          ] as const) {
            if (e.ring) {
              const pad = roundedBox(6, 0.04, 6.6, 1.4, 0);
              pad.translate(x, y, edge - 3.3);
              kit.add(gold, pad);
              const hole = cylinderY(2, 0.02, 48);
              hole.translate(x, down ? y - 0.02 : y + 0.04, 0);
              kit.add(cavity(), hole);
            } else {
              const strip = box(0.85, 0.04, 4.6);
              strip.translate(x, y, edge - 2.3);
              kit.add(gold, strip);
            }
          }
        }
        return done();
      }
      return null;
    }
    default:
      return null;
  }
}
