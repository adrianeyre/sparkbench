import type { BufferGeometry } from 'three/webgpu';
import {
  Group,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
import {
  BOARD_HEIGHTS,
  PITCH_MM as P,
  boardTop,
  boxContains,
  type BoardBody,
  type BoardFeature,
  type ComponentDefinition,
  type FeatureBox,
  type Settings,
} from '../../model';
import {
  cavity,
  fibreglass,
  goldPlate,
  lightMaterial,
  maskPrint,
  metal,
  moulded,
  nickel,
  plastic,
  printed,
  solderMask,
  tin,
} from '../materials';
// #279 microcontroller boards
import { PIN_FOOTED_BOARDS, QFN_CHIPS, benchPinFoot, swdPads, usbPlugTab } from './boards-more';
import {
  WIRELESS_DECOR,
  WIRELESS_GOLD_PADS,
  drawWirelessTop,
  onEdgePads,
  pinInSocket,
  wirelessCorner,
  wirelessExtras,
  wirelessFeature,
  wirelessFeet,
  wirelessHoles,
  wirelessLedName,
} from './boards-wireless';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, box, canvasTexture, cylinderY, mesh } from './helpers';
import {
  Kit,
  barrelJack,
  chip,
  dip,
  femaleHeader,
  gullPackage,
  hc49,
  jumperCap,
  maleHeader,
  mergeGeometries,
  qfn,
  rj45,
  roundedBox,
  shieldCan,
  smdCrystal,
  sot223,
  sot23,
  tactile,
  usbAStack,
  usbB,
  usbC,
  usbMicro,
  usbMini,
  type ChipSize,
  type Place,
} from './parts';

/**
 * Every Microcontroller board's 3D model (ADR-0065, #180), built from its
 * definition the way the real board is built:
 *
 * - A glass-fibre board with a glossy solder mask on both faces. Its top is
 *   printed from a canvas: copper traces and vias under the mask, plated
 *   holes and castellations, and a white silkscreen of part outlines, Pin
 *   names, button and LED names and header titles.
 * - Each Board feature as the real package it is: a DIP, QFP or QFN chip with
 *   its leads and laser marking, a shielded radio module with its printed
 *   antenna, SOT-223 regulators, crystals, tactile switches, USB and barrel
 *   sockets, header pins and sockets. Each is its own pickable meshes, tagged
 *   `userData.feature` and named `feature:<id>`, except the two small LEDs,
 *   named `light:ledL` and `light:ledPower` so the scene lights them.
 * - The small parts every real board carries (chip resistors and capacitors,
 *   SOT-23 transistors, electrolytic capacitors; on the Pi-style board its
 *   ports), placed clear of the features from a seed of the board's id, so
 *   the board looks the same every time. They are not Board features.
 *
 * Nothing carries a logo or a trademarked name: the silkscreen names Pins and
 * parts, and chips show their part numbers.
 *
 * - A breadboard board (Nano-, ESP32-, NodeMCU-, Pico-, Blue Pill-style) sits
 *   on black header spacers, a gold pin into each Hole, soldered on top.
 * - A board on the Bench (Uno-, Mega-style) stands on brass stand-offs, with
 *   black header sockets on top for Wire ends.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
/** Canvas pixels per millimetre for a board's printed top, and the largest side. */
const PX_PER_MM = 28;
const MAX_TEXTURE = 2900;
const SILK = '#f3f3ee';
const brass = () => metal(0xc8a55a, 0.28);

// ---------------------------------------------------------------------------
// Layout: where things are on a board, in board-local millimetres
// ---------------------------------------------------------------------------

interface Rect {
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
}

/** A small part the board carries that isn't a Board feature. */
interface Decor {
  readonly kind: 'r' | 'c' | 'sot23' | 'elec';
  readonly size?: ChipSize;
  readonly x: number;
  readonly z: number;
  readonly turned: boolean;
  readonly label: string;
}

interface Layout {
  readonly def: ComponentDefinition;
  readonly body: BoardBody;
  readonly bench: boolean;
  readonly x0: number;
  readonly z0: number;
  readonly w: number;
  readonly d: number;
  readonly corner: number;
  readonly pins: readonly { id: string; name: string; x: number; z: number; first: boolean }[];
  readonly holes: readonly { x: number; z: number; r: number }[];
  readonly decor: readonly Decor[];
  /** Fixed extras (ports, a RAM chip…) that sit in the way of decor. */
  readonly extras: readonly Rect[];
}

/** A small deterministic random source, seeded by a string. */
function seeded(seed: string): () => number {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 1_000_003) / 1_000_003;
  };
}

/** A feature box's footprint seen from above, as an axis-aligned rectangle. */
function footprint(b: FeatureBox): Rect {
  if (!b.rotate) return { x: b.x, z: b.z, w: b.w, d: b.d };
  const s = (b.w + b.d) * Math.SQRT1_2;
  return { x: b.x, z: b.z, w: s, d: s };
}

const overlaps = (a: Rect, b: Rect, margin = 0): boolean =>
  Math.abs(a.x - b.x) * 2 < a.w + b.w + 2 * margin &&
  Math.abs(a.z - b.z) * 2 < a.d + b.d + 2 * margin;

/** How many small parts each board carries, and their usual size. */
const DECOR: Readonly<
  Record<string, { count: number; size: ChipSize; sot: number; elec: number }>
> = {
  microcontroller: { count: 16, size: '0603', sot: 1, elec: 0 },
  'uno-board': { count: 30, size: '0603', sot: 3, elec: 2 },
  'mega-board': { count: 40, size: '0603', sot: 3, elec: 2 },
  'esp32-board': { count: 20, size: '0603', sot: 2, elec: 0 },
  'nodemcu-board': { count: 16, size: '0603', sot: 1, elec: 0 },
  'pico-board': { count: 16, size: '0402', sot: 1, elec: 0 },
  'pico-w-board': { count: 18, size: '0402', sot: 1, elec: 0 },
  'esp32-s3-board': { count: 24, size: '0402', sot: 2, elec: 0 },
  'blue-pill-board': { count: 18, size: '0603', sot: 0, elec: 0 },
  'pi-board': { count: 36, size: '0402', sot: 3, elec: 0 },
  // #279 microcontroller boards
  'pro-mini-board': { count: 14, size: '0603', sot: 0, elec: 0 },
  'pro-micro-board': { count: 16, size: '0603', sot: 1, elec: 0 },
  'due-board': { count: 44, size: '0603', sot: 3, elec: 2 },
  'xiao-board': { count: 8, size: '0402', sot: 1, elec: 0 },
  'black-pill-board': { count: 20, size: '0402', sot: 1, elec: 0 },
  'digispark-board': { count: 4, size: '0805', sot: 0, elec: 0 },
  ...WIRELESS_DECOR, // #279
};

/** The Pi-style board's ports and chips that aren't Board features. */
function piExtras(l: { x0: number; z0: number; w: number; d: number }): Rect[] {
  const x1 = l.x0 + l.w;
  const z1 = l.z0 + l.d;
  return [
    { x: x1 - 7.5, z: l.z0 + 10.25, w: 21, d: 16 }, // Ethernet
    { x: x1 - 5.5, z: l.z0 + 29, w: 17, d: 13.5 }, // USB stack
    { x: x1 - 5.5, z: l.z0 + 47, w: 17, d: 13.5 }, // USB stack
    { x: l.x0 + 11.2, z: z1 - 2.6, w: 9, d: 7.4 }, // USB-C power
    { x: l.x0 + 26, z: z1 - 3, w: 7.5, d: 6.5 }, // micro HDMI
    { x: l.x0 + 39.5, z: z1 - 3, w: 7.5, d: 6.5 }, // micro HDMI
    { x: l.x0 + 53.5, z: z1 - 6, w: 7, d: 12 }, // audio jack
    { x: 48, z: 30.5, w: 10, d: 14 }, // RAM
    { x: 7, z: 24, w: 10, d: 12 }, // radio shield
    { x: 10, z: 40, w: 7, d: 7 }, // power manager
    { x: -3.5, z: 32, w: 3.2, d: 22 }, // display connector
    { x: l.x0 + 46.5, z: z1 - 13, w: 22, d: 3.2 }, // camera connector
    { x: 54, z: 5.5, w: 5, d: 5 }, // PoE header
  ];
}

/** Boards with the Uno's mounting holes. */
const UNO_HOLES = new Set(['uno-board', 'mega-board']);

function layout(def: ComponentDefinition): Layout {
  const body = def.boardBody!;
  const bench = def.mount === 'bench';
  const w = body.size.x;
  const d = body.size.z;
  const x0 = body.centre.x - w / 2;
  const z0 = body.centre.z - d / 2;
  const pins = def.pins.map((pin, i, all) => ({
    id: pin.id,
    name: pin.name,
    x: pin.offset.x * P,
    z: pin.offset.z * P,
    // The first Pin of each row has a square pad.
    first: i === 0 || all[i - 1]!.offset.z !== pin.offset.z,
  }));
  const corner = wirelessCorner(def) ?? (def.id === 'pi-board' ? 3 : bench ? 2 : 1); // #279
  // Mounting holes: under the stand-offs of a Bench board, at the corners of the Pi- and Pico-style boards.
  // #279: a board that lies on its own pins has no holes.
  const inset = PIN_FOOTED_BOARDS.has(def.id) ? 0 : bench ? 3.5 : def.id === 'pi-board' ? 3.5 : 0;
  const holes =
    wirelessHoles(def) ??
    (UNO_HOLES.has(def.id)
      ? // The Uno's real hole pattern (the Mega-style board shares its first four).
        [
          [13.5, 2.5],
          [13.97, 50.76],
          [66.04, 45.7],
          [66.04, 17.7],
        ].map(([x, z]) => ({ x: x0 + x!, z: z0 + z!, r: 1.6 }))
      : inset > 0
        ? [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ].map(([sx, sz]) => ({
            x: body.centre.x + sx! * (w / 2 - inset),
            z: body.centre.z + sz! * (d / 2 - inset),
            r: bench ? 1.6 : 1.1,
          }))
        : []);
  const extras =
    def.id === 'pi-board'
      ? piExtras({ x0, z0, w, d })
      : wirelessExtras(def, { def, body, x0, z0, w, d }); // #279
  const keepouts: Rect[] = [
    ...body.features.flatMap((f) => f.boxes.map(footprint)),
    ...pins.map((p) => ({ x: p.x, z: p.z, w: 2.6, d: 2.6 })),
    ...holes.map((h) => ({ x: h.x, z: h.z, w: 5.5, d: 5.5 })),
    ...extras,
    // The silkscreen beside each Pin: its name (and a Bench board's header titles).
    ...pins.map((p) => {
      const inward = Math.sign(body.centre.z - p.z) || 1;
      const reach = bench ? 9 : 4.6;
      return { x: p.x, z: p.z + inward * (reach / 2 + 0.8), w: 2.3, d: reach };
    }),
  ];
  const plan = DECOR[def.id] ?? { count: Math.round((w * d) / 120), size: '0603', sot: 0, elec: 0 };
  const random = seeded(def.id);
  const decor: Decor[] = [];
  const counters = { r: 0, c: 0, sot23: 0, elec: 0 };
  // Electrolytic capacitors sit by the power input, as on a real board.
  const power = body.features.filter((f) => f.kind === 'dcJack' || f.kind === 'regulator');
  const tryPlace = (kind: Decor['kind'], fw: number, fd: number, near: number): boolean => {
    const anchors = kind === 'elec' && power.length ? power : body.features;
    for (let attempt = 0; attempt < 400; attempt++) {
      const turned = random() < 0.4;
      const rw = turned ? fd : fw;
      const rd = turned ? fw : fd;
      const x = x0 + 1.6 + rw / 2 + random() * (w - 3.2 - rw);
      const z = z0 + 1.6 + rd / 2 + random() * (d - 3.2 - rd);
      const r = { x, z, w: rw, d: rd };
      if (keepouts.some((k) => overlaps(k, r, 0.5))) continue;
      // Small parts cluster round the chips they serve, as on a real board.
      const nearest = Math.min(
        ...anchors.map((f) => {
          const b = footprint(f.boxes[0]!);
          return Math.max(Math.abs(b.x - x) - b.w / 2, Math.abs(b.z - z) - b.d / 2);
        }),
      );
      if (nearest > near && attempt < 300) continue;
      keepouts.push(r);
      const n = ++counters[kind];
      const prefix = { r: 'R', c: 'C', sot23: 'Q', elec: 'C' }[kind];
      decor.push({
        kind,
        x,
        z,
        turned,
        label: `${prefix}${kind === 'elec' ? 20 + n : n}`,
        ...(kind === 'r' || kind === 'c' ? { size: plan.size } : {}),
      });
      return true;
    }
    return false;
  };
  for (let i = 0; i < plan.elec; i++) tryPlace('elec', 6.6, 6.6, 4);
  for (let i = 0; i < plan.sot; i++) tryPlace('sot23', 3, 2.6, 4);
  const [cl, cw] = plan.size === '0402' ? [1, 0.5] : plan.size === '0805' ? [2, 1.25] : [1.6, 0.8];
  for (let i = 0; i < plan.count; i++)
    tryPlace(random() < 0.55 ? 'c' : 'r', cl + 0.6, cw + 0.8, 3.5);
  return { def, body, bench, x0, z0, w, d, corner, pins, holes, decor, extras };
}

// ---------------------------------------------------------------------------
// The printed top: copper under the mask, pads and silkscreen
// ---------------------------------------------------------------------------

const css = (hex: number) => `#${hex.toString(16).padStart(6, '0')}`;

/** A colour `amount` (−1…1) lighter or darker. */
function shade(hex: number, amount: number): string {
  const ch = (s: number) => {
    const v = (hex >> s) & 0xff;
    return Math.round(amount >= 0 ? v + (255 - v) * amount : v * (1 + amount));
  };
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

/** The Pico- and Pico W-style boards: castellated edges, as the real ones have. */
const PICO_LIKE: ReadonlySet<string> = new Set([
  'pico-board',
  'pico-w-board',
  // #279: the XIAO-style board is castellated too.
  'xiao-board',
  'pico2-board',
]);

/** Pads finish: gold (ENIG) on the Pico-, ESP32- and Pi-style boards, tinned on the rest. */
const goldPads = (def: ComponentDefinition) =>
  PICO_LIKE.has(def.id) ||
  def.id === 'pi-board' ||
  def.id === 'esp32-board' ||
  def.id === 'esp32-s3-board' ||
  WIRELESS_GOLD_PADS.has(def.id); // #279

const BUTTON_NAMES: Readonly<Record<string, string>> = {
  reset: 'RESET',
  boot: 'BOOT',
  en: 'EN',
  bootsel: 'BOOTSEL',
  flashButton: 'FLASH',
  // #279 microcontroller boards
  erase: 'ERASE',
  key: 'KEY',
};
const HEADER_TITLES: Readonly<Record<string, string>> = {
  headerDigital: 'DIGITAL (PWM ~)',
  headerAnalog: 'ANALOG IN',
  headerPower: 'POWER',
  headerCommunication: 'COMMUNICATION',
};

function drawTop(ctx: CanvasRenderingContext2D, s: number, l: Layout): void {
  const { body, def } = l;
  const X = (x: number) => (x - l.x0) * s;
  const Z = (z: number) => (z - l.z0) * s;
  const mm = (v: number) => v * s;
  const random = seeded(`${def.id}:traces`);
  ctx.fillStyle = css(body.colour);
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  // A faint copper pour, its edge showing a little lighter, as through a real mask.
  ctx.strokeStyle = shade(body.colour, 0.06);
  ctx.lineWidth = mm(0.5);
  ctx.strokeRect(mm(1.2), mm(1.2), mm(l.w - 2.4), mm(l.d - 2.4));

  // Copper traces under the mask: from each Pin inward, a 45° jog, then along to a part.
  const trace = shade(body.colour, 0.13);
  const vias: [number, number][] = [];
  ctx.strokeStyle = trace;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const targets = body.features.filter((f) => f.kind !== 'header' && f.kind !== 'led');
  const midZ = body.centre.z;
  for (const pin of l.pins) {
    if (random() < 0.18 || targets.length === 0) continue;
    const target = footprint(targets[Math.floor(random() * targets.length)]!.boxes[0]!);
    const inward = Math.sign(midZ - pin.z) || 1;
    const run = 1.4 + random() * 2.2;
    const z1 = pin.z + inward * run;
    const tx = Math.min(
      Math.max(target.x + (random() - 0.5) * target.w * 0.6, l.x0 + 2),
      l.x0 + l.w - 2,
    );
    const jog = Math.min(Math.abs(tx - pin.x), 2 + random() * 3);
    const z2 = z1 + inward * jog;
    const x2 = pin.x + Math.sign(tx - pin.x) * jog;
    ctx.lineWidth = mm(random() < 0.15 ? 0.6 : 0.25);
    ctx.beginPath();
    ctx.moveTo(X(pin.x), Z(pin.z));
    ctx.lineTo(X(pin.x), Z(z1));
    ctx.lineTo(X(x2), Z(z2));
    ctx.lineTo(X(tx), Z(z2));
    ctx.stroke();
    vias.push([tx, z2]);
  }
  // Short links from each small part to its nearest chip.
  for (const part of l.decor) {
    const f = targets.length
      ? targets.reduce((a, b) =>
          Math.hypot(a.boxes[0]!.x - part.x, a.boxes[0]!.z - part.z) <
          Math.hypot(b.boxes[0]!.x - part.x, b.boxes[0]!.z - part.z)
            ? a
            : b,
        )
      : null;
    if (!f) continue;
    const b = f.boxes[0]!;
    const corner = Math.abs(b.x - part.x) > Math.abs(b.z - part.z);
    ctx.lineWidth = mm(0.25);
    ctx.beginPath();
    ctx.moveTo(X(part.x), Z(part.z));
    if (corner) ctx.lineTo(X(b.x + Math.sign(part.x - b.x) * (b.w / 2)), Z(part.z));
    else ctx.lineTo(X(part.x), Z(b.z + Math.sign(part.z - b.z) * (b.d / 2)));
    ctx.stroke();
    if (random() < 0.35)
      vias.push([part.x + (part.turned ? 0 : 1.6), part.z + (part.turned ? 1.6 : 0)]);
  }
  // Vias: a ring under the mask round a dark drill.
  for (const [x, z] of vias) {
    ctx.fillStyle = shade(body.colour, 0.2);
    ctx.beginPath();
    ctx.arc(X(x), Z(z), mm(0.38), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#121212';
    ctx.beginPath();
    ctx.arc(X(x), Z(z), mm(0.17), 0, Math.PI * 2);
    ctx.fill();
  }

  // Plated holes for the Pins (a breadboard board's are soldered; sockets cover a Bench board's).
  const pad = goldPads(def) ? '#d9b25c' : '#c9ccd0';
  if (!l.bench) {
    for (const pin of l.pins) {
      ctx.fillStyle = pad;
      if (PICO_LIKE.has(def.id)) {
        // Castellations: the pad runs out to a half hole in the board edge.
        const edge = pin.z > midZ ? l.z0 + l.d : l.z0;
        ctx.fillRect(X(pin.x - 0.8), Z(Math.min(pin.z, edge)), mm(1.6), mm(Math.abs(edge - pin.z)));
        ctx.fillStyle = '#0d0d0d';
        ctx.beginPath();
        ctx.arc(X(pin.x), Z(edge), mm(0.5), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pad;
      }
      ctx.beginPath();
      if (pin.first) ctx.rect(X(pin.x - 0.85), Z(pin.z - 0.85), mm(1.7), mm(1.7));
      else ctx.arc(X(pin.x), Z(pin.z), mm(0.85), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Mounting holes.
  for (const h of l.holes) {
    ctx.fillStyle = l.bench ? '#c9ccd0' : pad;
    ctx.beginPath();
    ctx.arc(X(h.x), Z(h.z), mm(h.r + (l.bench ? 1.1 : 0.5)), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0b0b0b';
    ctx.beginPath();
    ctx.arc(X(h.x), Z(h.z), mm(h.r), 0, Math.PI * 2);
    ctx.fill();
  }

  // Silkscreen.
  ctx.strokeStyle = SILK;
  ctx.fillStyle = SILK;
  ctx.lineWidth = mm(0.15);
  const label = (text: string, x: number, z: number, size: number, turn = 0) => {
    ctx.save();
    ctx.translate(X(x), Z(z));
    if (turn) ctx.rotate(turn);
    ctx.font = `700 ${mm(size)}px Inter, 'Helvetica Neue', Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  };
  for (const f of body.features) {
    for (const b of f.boxes) {
      // #279 A display (the LED matrix) has no outline.
      if (f.kind === 'led' || f.kind === 'display' || (f.kind === 'header' && l.bench)) continue;
      const m = f.kind === 'header' ? 0.1 : 0.45;
      ctx.save();
      ctx.translate(X(b.x), Z(b.z));
      if (b.rotate) ctx.rotate(Math.PI / 4);
      ctx.strokeRect(mm(-b.w / 2 - m), mm(-b.d / 2 - m), mm(b.w + 2 * m), mm(b.d + 2 * m));
      if (f.kind === 'chip' || f.kind === 'usbSerial' || f.kind === 'flash') {
        // Pin 1.
        ctx.beginPath();
        ctx.arc(mm(-b.w / 2 - m - 0.6), mm(b.d / 2 + m + 0.6), mm(0.3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    const b = f.boxes[0]!;
    const name = BUTTON_NAMES[f.id];
    if (f.kind === 'button' && name) {
      const below = b.z + b.d / 2 + 1.3 < l.z0 + l.d - 0.8;
      label(name, b.x, below ? b.z + b.d / 2 + 1.1 : b.z - b.d / 2 - 1.1, 0.95);
    }
    if (f.kind === 'led') {
      ctx.strokeRect(X(b.x - b.w / 2 - 0.3), Z(b.z - b.d / 2 - 0.3), mm(b.w + 0.6), mm(b.d + 0.6));
      const name =
        wirelessLedName(def, f) ?? // #279
        (f.id === 'ledPower' ? 'ON' : f.id === 'ledRgb' ? 'RGB' : 'L');
      if (name) label(name, b.x + b.w / 2 + 1.2 + (name.length - 1) * 0.5, b.z, 0.9);
    }
    const title = HEADER_TITLES[f.id];
    if (title) {
      const inward = Math.sign(body.centre.z - b.z) || 1;
      label(title, b.x, b.z + inward * 7.2, 1.5);
    }
  }
  // Pin names, read inward from each pad (gold-ish for 5 V tolerant ones).
  const fiveVolt = new Set(
    (def.board?.io ?? []).filter((io) => io.fiveVoltTolerant).map((io) => io.pin),
  );
  const nameSize = l.bench ? 1.15 : 1.0;
  ctx.font = `700 ${mm(nameSize)}px Inter, 'Helvetica Neue', Arial, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  // #279 An edge connector's strips carry no names (its rings are named by drawWirelessTop).
  for (const pin of onEdgePads(def) ? [] : l.pins) {
    const inward = Math.sign(midZ - pin.z) || 1;
    ctx.fillStyle = fiveVolt.has(pin.id) ? '#ffe39a' : SILK;
    ctx.save();
    ctx.translate(X(pin.x), Z(pin.z + inward * (l.bench ? 1.75 : 1.45)));
    ctx.rotate(inward > 0 ? Math.PI / 2 : -Math.PI / 2);
    const max = mm(l.bench ? 4 : 3.6);
    const width = ctx.measureText(pin.name).width;
    if (width > max) ctx.scale(max / width, 1);
    ctx.fillText(pin.name, 0, 0);
    ctx.restore();
  }
  // Each small part's outline and designator.
  for (const part of l.decor) {
    const [pw, pd] =
      part.kind === 'elec'
        ? [6.6, 6.6]
        : part.kind === 'sot23'
          ? [3.2, 2.8]
          : part.size === '0402'
            ? [1.6, 1]
            : [2.4, 1.4];
    const rw = part.turned ? pd : pw;
    const rd = part.turned ? pw : pd;
    ctx.lineWidth = mm(0.12);
    if (part.kind !== 'r' && part.kind !== 'c')
      ctx.strokeRect(X(part.x - rw / 2), Z(part.z - rd / 2), mm(rw), mm(rd));
    if (random() < 0.6 || part.kind !== 'r')
      label(
        part.label,
        part.x + (part.turned ? rw / 2 + 0.9 : 0),
        part.z + (part.turned ? 0 : -rd / 2 - 0.55),
        0.6,
      );
  }
  drawWirelessTop(ctx, l, { X, Z, mm, label }); // #279
}

/** The underside: mask, Pin pads and a few traces. */
function drawBottom(ctx: CanvasRenderingContext2D, s: number, l: Layout): void {
  const X = (x: number) => (x - l.x0) * s;
  // Seen from below, the far edge is at the top of the canvas the other way round.
  const Z = (z: number) => (l.z0 + l.d - z) * s;
  ctx.fillStyle = css(l.body.colour);
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.strokeStyle = shade(l.body.colour, 0.12);
  ctx.lineWidth = 0.3 * s;
  const random = seeded(`${l.def.id}:bottom`);
  for (const pin of l.pins) {
    if (random() < 0.5) continue;
    const inward = Math.sign(l.body.centre.z - pin.z) || 1;
    ctx.beginPath();
    ctx.moveTo(X(pin.x), Z(pin.z));
    ctx.lineTo(X(pin.x), Z(pin.z + inward * 2));
    ctx.lineTo(X(pin.x + 2), Z(pin.z + inward * 4));
    ctx.stroke();
  }
  ctx.fillStyle = goldPads(l.def) ? '#d9b25c' : '#c9ccd0';
  for (const pin of onEdgePads(l.def) ? [] : l.pins) {
    ctx.beginPath();
    ctx.arc(X(pin.x), Z(pin.z), 0.9 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const h of l.holes) {
    ctx.fillStyle = '#0b0b0b';
    ctx.beginPath();
    ctx.arc(X(h.x), Z(h.z), h.r * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A board-outline face (rounded corners) with uvs across the board, facing up or down. */
function outlineFace(l: Layout, y: number, down: boolean): BufferGeometry {
  const shape = new Shape();
  const hw = l.w / 2;
  const hd = l.d / 2;
  const c = l.corner;
  shape.moveTo(-hw + c, -hd);
  shape.lineTo(hw - c, -hd);
  shape.absarc(hw - c, -hd + c, c, -Math.PI / 2, 0, false);
  shape.lineTo(hw, hd - c);
  shape.absarc(hw - c, hd - c, c, 0, Math.PI / 2, false);
  shape.lineTo(-hw + c, hd);
  shape.absarc(-hw + c, hd - c, c, Math.PI / 2, Math.PI, false);
  shape.lineTo(-hw, -hd + c);
  shape.absarc(-hw + c, -hd + c, c, Math.PI, Math.PI * 1.5, false);
  const g = new ShapeGeometry(shape, 6);
  const pos = g.getAttribute('position');
  const uv = g.getAttribute('uv');
  for (let i = 0; i < pos.count; i++)
    uv.setXY(i, (pos.getX(i) + hw) / l.w, (pos.getY(i) + hd) / l.d);
  g.rotateX(down ? Math.PI / 2 : -Math.PI / 2);
  g.translate(l.body.centre.x, y, l.body.centre.z);
  return g;
}

/** The printed board: a glass-fibre core between two solder-mask faces. */
function printedBoard(cache: GeometryCache, l: Layout, base: number): Object3D[] {
  const top = base + BOARD_HEIGHTS.pcb;
  const out: Object3D[] = [];
  out.push(
    mesh(
      cache.part(`board:${l.def.id}:core`, () => {
        const g = roundedBox(l.w, BOARD_HEIGHTS.pcb, l.d, l.corner, 0.05);
        g.translate(l.body.centre.x, base, l.body.centre.z);
        return g;
      }),
      fibreglass(),
      'body',
    ),
  );
  const scale = Math.min(PX_PER_MM, MAX_TEXTURE / Math.max(l.w, l.d));
  const faces: [boolean, (ctx: CanvasRenderingContext2D, s: number, l: Layout) => void][] = [
    [false, drawTop],
    [true, drawBottom],
  ];
  for (const [down, draw] of faces) {
    const tex = canvasTexture(Math.round(l.w * scale), Math.round(l.d * scale), (ctx) =>
      draw(ctx, scale, l),
    );
    const material: Material = tex
      ? maskPrint(tex, `board:${l.def.id}:${down ? 'bottom' : 'top'}`)
      : solderMask(l.body.colour);
    const face = mesh(
      cache.part(`board:${l.def.id}:face:${down}`, () =>
        outlineFace(l, down ? base - 0.01 : top + 0.01, down),
      ),
      material,
      'body',
    );
    face.castShadow = false;
    out.push(face);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Laser marking
// ---------------------------------------------------------------------------

/** Laser-etched text on a part's top at height `y`; null without a DOM (unit tests). */
function etched(
  key: string,
  lines: readonly string[],
  size: { readonly w: number; readonly h: number },
  at: { readonly x: number; readonly y: number; readonly z: number },
  options: { turn?: number; colour?: string; weight?: number } = {},
): Object3D | null {
  const scale = 48;
  const tex = canvasTexture(Math.round(size.w * scale), Math.round(size.h * scale), (ctx) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = options.colour ?? 'rgba(178,180,184,0.82)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lineH = (size.h * scale) / lines.length;
    for (const [i, line] of lines.entries()) {
      const px = Math.min(
        lineH * (i === 0 ? 0.72 : 0.6),
        (size.w * scale * 1.55) / Math.max(line.length, 1),
      );
      ctx.font = `${options.weight ?? 600} ${Math.round(px)}px 'DejaVu Sans Mono', Menlo, Consolas, monospace`;
      ctx.fillText(line, (size.w * scale) / 2, (i + 0.5) * lineH);
    }
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(size.w, size.h);
  geo.rotateX(-Math.PI / 2);
  if (options.turn) geo.rotateY(options.turn);
  geo.translate(at.x, at.y, at.z);
  const label = mesh(geo, printed(tex, `board:etch:${key}`), 'marking');
  label.castShadow = false;
  label.receiveShadow = false;
  label.renderOrder = 1;
  return label;
}

/** A lot code that looks like a real one, the same each time for a part. */
function lotCode(part: string): string {
  const r = seeded(part);
  const week = 10 + Math.floor(r() * 40);
  const year = 19 + Math.floor(r() * 5);
  return `${year}${week} ${String.fromCharCode(65 + Math.floor(r() * 20))}${Math.floor(r() * 90 + 10)}`;
}

// ---------------------------------------------------------------------------
// Board features as real parts
// ---------------------------------------------------------------------------

/** Pin-1 corner and turn of a box, as the kit's `Place`. */
const at = (b: FeatureBox, y: number, turn = 0): Place => ({
  x: b.x,
  y,
  z: b.z,
  turn: (b.rotate ? Math.PI / 4 : 0) + turn,
});

/** Which way a connector at the board's end should face: out of the nearer end. */
const outward = (l: Layout, b: FeatureBox) => (b.x < l.body.centre.x ? Math.PI : 0);

function featureKit(
  l: Layout,
  f: BoardFeature,
  b: FeatureBox,
  top: number,
): {
  kit: Kit;
  marks: (Object3D | null)[];
} {
  const kit = new Kit();
  const marks: (Object3D | null)[] = [];
  const part = f.nameParams?.part ?? '';
  const leads = f.leads?.count ?? 0;
  const mark = (lines: string[], w: number, d: number, y: number, colour?: string) =>
    marks.push(
      etched(
        `${l.def.id}:${f.id}`,
        lines,
        { w, h: d },
        { x: b.x, y, z: b.z },
        {
          turn: b.rotate ? Math.PI / 4 : 0,
          ...(colour && { colour }),
        },
      ),
    );
  switch (f.kind) {
    case 'chip': {
      if (l.bench && leads <= 40 && b.w > 20) {
        // A DIP in the Uno-style board.
        dip(kit, { pins: leads, h: b.h - 0.9 }, at(b, top));
        mark([part.toUpperCase(), lotCode(part)], b.w * 0.6, 4.2, top + b.h - 0.88);
      } else if (leads <= 8) {
        // #279: an SOIC-8 (the ATtiny85), its leads on the long sides.
        const turn = b.d > b.w ? Math.PI / 2 : 0;
        const len = Math.max(b.w, b.d);
        const wide = Math.min(b.w, b.d) - 2;
        gullPackage(
          kit,
          { w: len, d: wide, h: b.h, alongX: 4, pitch: 1.27, lead: 1 },
          at(b, top, turn),
        );
        marks.push(
          etched(
            `${l.def.id}:${f.id}`,
            [part.toUpperCase(), lotCode(part)],
            { w: len * 0.8, h: wide * 0.7 },
            { x: b.x, y: top + b.h + 0.11, z: b.z },
            { turn },
          ),
        );
      } else if (part === 'RP2040' || QFN_CHIPS.has(part)) {
        const s = Math.min(b.w, b.d);
        qfn(
          kit,
          {
            w: s,
            d: s,
            h: b.h,
            perSide: Math.max(4, Math.round(leads / 4)),
            pitch: (s * 0.82) / Math.max(4, Math.round(leads / 4)),
          },
          at(b, top),
        );
        mark(
          [part === 'RP2040' ? 'RP2-B2' : part.toUpperCase(), lotCode(part)],
          s * 0.7,
          s * 0.5,
          top + b.h + 0.01,
        );
      } else {
        const per = Math.max(4, Math.round(leads / 4));
        const lead = Math.min(1, Math.min(b.w, b.d) * 0.12);
        const s = Math.min(b.w, b.d) - 2 * lead;
        gullPackage(
          kit,
          { w: s, d: s, h: b.h, alongX: per, alongZ: per, pitch: (s * 0.84) / per, lead },
          at(b, top),
        );
        mark([part.toUpperCase(), lotCode(part)], s * 0.82, s * 0.5, top + b.h + 0.11);
      }
      break;
    }
    case 'usbSerial':
    case 'flash': {
      const long = Math.max(b.w, b.d) / Math.min(b.w, b.d) > 1.15 || f.kind === 'flash';
      if (long) {
        // SOIC: leads on the long sides.
        const lead = 1;
        const alongX = Math.max(4, Math.round(leads / 2) || 4);
        const turn = b.d > b.w ? Math.PI / 2 : 0;
        const len = Math.max(b.w, b.d);
        const wide = Math.min(b.w, b.d) - 2 * lead;
        gullPackage(
          kit,
          { w: len, d: wide, h: b.h + 0.5, alongX, pitch: (len * 0.86) / alongX, lead },
          at(b, top, turn),
        );
        marks.push(
          etched(
            `${l.def.id}:${f.id}`,
            [part.toUpperCase() || 'W25Q16', lotCode(part)],
            { w: len * 0.8, h: wide * 0.7 },
            { x: b.x, y: top + b.h + 0.61, z: b.z },
            { turn },
          ),
        );
      } else {
        const s = Math.min(b.w, b.d);
        const per = Math.max(4, Math.round(leads / 4));
        qfn(
          kit,
          { w: s, d: s, h: Math.max(0.85, b.h), perSide: per, pitch: (s * 0.8) / per },
          at(b, top),
        );
        mark(
          [part.toUpperCase(), lotCode(part)],
          s * 0.8,
          s * 0.55,
          top + Math.max(0.85, b.h) + 0.01,
        );
      }
      break;
    }
    case 'module': {
      if (part === 'BCM2711') {
        // A system-on-chip under a nickel heat spreader.
        kit.add(plastic(0x2a5a32, 0.6), roundedBox(b.w, 0.45, b.d, 0.3, 0.05), at(b, top));
        const lid = roundedBox(b.w - 2, b.h - 0.45, b.d - 2, 0.8, 0.15);
        lid.translate(0, 0.45, 0);
        kit.add(nickel(), lid, at(b, top));
        mark(
          ['BCM2711ZPKFSB06B0T', lotCode(part), 'TAIWAN'],
          b.w - 5,
          5,
          top + b.h + 0.01,
          'rgba(60,62,66,0.75)',
        );
        break;
      }
      if (part === 'CYW43439') {
        // A Wi-Fi chip under a shield can on the board itself, its antenna printed at the
        // board's end, away from the USB socket (the Pico W-style board).
        const usb = l.body.features.find((u) => u.kind === 'usb')?.boxes[0];
        const away = usb && usb.x > b.x ? -1 : 1;
        const antenna = Math.min(5, b.w * 0.36);
        const canW = b.w - antenna - 1;
        shieldCan(
          kit,
          { w: canW, d: b.d, h: b.h },
          { x: b.x - (away * (antenna + 1)) / 2, y: top, z: b.z },
        );
        marks.push(
          antennaPrint(
            `${l.def.id}:${f.id}`,
            { w: antenna, d: b.d - 0.8 },
            { x: b.x + (away * (b.w - antenna)) / 2, y: top + 0.01, z: b.z },
          ),
        );
        break;
      }
      // A radio module: its own small board, a shield can and the printed antenna at the far end.
      const antenna = Math.min(6.5, b.w * 0.26);
      const carrier = roundedBox(b.w, 0.8, b.d, 0.4, 0.05);
      kit.add(solderMask(0x16161a), carrier, at(b, top));
      const canW = b.w - antenna - 1;
      const awayFromUsb = -1; // The antenna is at the end away from the USB socket (−x).
      shieldCan(
        kit,
        { w: canW, d: b.d - 1.2, h: b.h - 0.8 },
        {
          x: b.x - (awayFromUsb * (antenna + 0.2)) / 2 + 0.3,
          y: top + 0.8,
          z: b.z,
        },
      );
      // Castellated pads along the long sides and the end.
      const pads = tin();
      const side = Math.round((leads - 10) / 2) || 9;
      for (const sz of [-1, 1])
        for (let i = 0; i < side; i++) {
          const g = box(0.9, 0.82, 0.5);
          g.translate(
            b.x + b.w / 2 - 1.5 - i * ((b.w - antenna - 2) / side),
            0,
            b.z + sz * (b.d / 2 - 0.2),
          );
          kit.add(pads, g, { y: top });
        }
      marks.push(
        etched(
          `${l.def.id}:${f.id}`,
          [part, lotCode(part)],
          { w: canW * 0.78, h: 4.4 },
          {
            x: b.x + (antenna + 0.2) / 2 + 0.3,
            y: top + b.h + 0.01,
            z: b.z,
          },
          { colour: 'rgba(70,72,76,0.7)' },
        ),
        antennaPrint(
          `${l.def.id}:${f.id}`,
          { w: antenna, d: b.d - 0.8 },
          {
            x: b.x - b.w / 2 + antenna / 2 + 0.2,
            y: top + 0.81,
            z: b.z,
          },
        ),
      );
      break;
    }
    case 'regulator': {
      if (b.d >= 6 && b.w >= 6) sot223(kit, at(b, top, Math.PI));
      else if (b.w >= 5) {
        gullPackage(
          kit,
          { w: 4.5, d: b.d - 1.2, h: b.h, alongX: 3, pitch: 1.5, lead: 0.6 },
          at(b, top),
        );
      } else sot23(kit, at(b, top));
      if (b.w >= 5)
        marks.push(
          etched(
            `${l.def.id}:${f.id}`,
            [part.toUpperCase(), b.d >= 6 ? '5.0  ' + lotCode(part).slice(0, 4) : '3.3'],
            { w: Math.min(5.6, b.w * 0.85), h: Math.min(3, b.d * 0.6) },
            {
              x: b.x,
              y: top + b.h + 0.09,
              z: b.d >= 6 ? b.z + 0.9 : b.z,
            },
          ),
        );
      break;
    }
    case 'crystal': {
      if (b.h >= 3) {
        hc49(kit, { len: b.w, w: b.d, h: b.h }, at(b, top));
        mark(
          [`${f.nameParams?.frequency ?? '16'}.000`],
          b.w * 0.6,
          b.d * 0.5,
          top + b.h + 0.01,
          'rgba(60,62,66,0.8)',
        );
      } else {
        smdCrystal(kit, { len: b.w, w: b.d, h: b.h }, at(b, top));
        if (b.w >= 3.2)
          mark(
            [f.nameParams?.frequency ? `${f.nameParams.frequency}.000` : '12.000'],
            b.w * 0.75,
            b.d * 0.5,
            top + b.h + 0.01,
            'rgba(60,62,66,0.75)',
          );
      }
      break;
    }
    case 'button': {
      const big = b.w >= 5;
      tactile(
        kit,
        {
          w: b.w,
          d: b.d,
          h: b.h,
          cap: big
            ? moulded(f.id === 'reset' ? 0xb53a2e : 0x2a2a2c, 0.45)
            : moulded(f.id === 'bootsel' ? 0xeeeae2 : 0x2b2b2d, 0.45),
          plunger: big ? Math.min(b.w, b.d) * 0.3 : Math.min(b.w, b.d) * 0.26,
        },
        at(b, top),
      );
      break;
    }
    case 'usb': {
      // #279: the Digispark-style board's plug is printed on the board.
      if (f.id === 'usbPlug') {
        usbPlugTab(kit, b, top, l.body.colour);
        break;
      }
      const turn = outward(l, b);
      if (b.h >= 8) usbB(kit, { len: b.w, w: b.d, h: b.h }, at(b, top, turn));
      else if (b.w >= 8) usbMini(kit, { len: b.w, w: b.d, h: b.h }, at(b, top, turn));
      else if (b.d >= 8.5) usbC(kit, at(b, top, turn));
      else usbMicro(kit, at(b, top, turn));
      break;
    }
    case 'dcJack':
      barrelJack(kit, { len: b.w, w: b.d, h: b.h }, at(b, top, outward(l, b)));
      break;
    case 'icsp': {
      // 2 × 3 male pins standing up.
      const cols = Math.round(b.w / P);
      const rows = Math.round(b.d / P);
      maleHeader(kit, { n: rows, rows: cols, above: b.h, spacer: 2.5 }, at(b, top, Math.PI / 2));
      break;
    }
    case 'jumper': {
      const cols = Math.max(1, Math.round(b.w / P));
      const rows = Math.max(1, Math.round(b.d / P));
      maleHeader(
        kit,
        { n: rows, rows: cols, above: b.h - 1, spacer: 2.5 },
        at(b, top, Math.PI / 2),
      );
      // Two jumper caps, BOOT0 and BOOT1 to ground.
      for (const r of [0, rows - 1])
        jumperCap(
          kit,
          { h: b.h - 3, colour: 0x1d1d1f },
          {
            x: b.x,
            y: top + 2.6,
            z: b.z + (r - (rows - 1) / 2) * P,
          },
        );
      break;
    }
    case 'header': {
      // #279: the Black Pill-style board's SWD pads.
      if (f.id === 'swd') {
        swdPads(kit, b, top);
        break;
      }
      if (l.bench && l.def.headers === 'pins') {
        // Spacer blocks for the male pins (the pins themselves are drawn per Pin).
        const n = Math.round(b.w / P);
        const rows = Math.max(1, Math.round(b.d / P));
        for (let i = 0; i < n; i++)
          for (let r = 0; r < rows; r++) {
            const g = roundedBox(P - 0.08, 2.5, P - 0.08, 0.25, 0.12);
            g.translate(b.x + (i - (n - 1) / 2) * P, 0, b.z + (r - (rows - 1) / 2) * P);
            kit.add(moulded(0x141416, 0.5), g, { y: top });
          }
      } else if (l.bench) {
        femaleHeader(
          kit,
          { n: Math.round(b.w / P), rows: Math.max(1, Math.round(b.d / P)), h: b.h, mouths: false },
          at(b, top),
        );
      }
      // A breadboard board's header is its pins, spacers and solder: drawn per Pin.
      break;
    }
    default:
      kit.add(moulded(), roundedBox(b.w, b.h, b.d, 0.3), at(b, top));
  }
  return { kit, marks };
}

/** A radio module's printed meander antenna. */
function antennaPrint(
  key: string,
  size: { w: number; d: number },
  at: { x: number; y: number; z: number },
): Object3D | null {
  const s = 40;
  const tex = canvasTexture(Math.round(size.w * s), Math.round(size.d * s), (ctx) => {
    ctx.fillStyle = '#16161a';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.strokeStyle = '#c99a4a';
    ctx.lineWidth = 0.5 * s;
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    const steps = 7;
    const left = 0.8 * s;
    const right = (size.w - 0.8) * s;
    let x = right;
    ctx.moveTo(right, ctx.canvas.height);
    for (let i = 0; i <= steps; i++) {
      const y = ctx.canvas.height - (0.9 + (i * (size.d - 2)) / steps) * s;
      ctx.lineTo(x, y);
      x = x === right ? left : right;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(size.w, size.d);
  geo.rotateX(-Math.PI / 2);
  geo.translate(at.x, at.y, at.z);
  const m = mesh(geo, maskPrint(tex, `board:antenna:${key}`), 'marking');
  m.castShadow = false;
  return m;
}

/** The meshes of one Board feature, each tagged with its id. */
function featureMeshes(cache: GeometryCache, l: Layout, f: BoardFeature, top: number): Object3D[] {
  const out: Object3D[] = [];
  const def = l.def;
  f.boxes.forEach((b, i) => {
    const key = `board:${def.id}:${f.id}:${i}`;
    // #279 The wireless boards' own parts (antennas, cans, the LED matrix, the camera…).
    const own = wirelessFeature(cache, l, f, b, top, { etched, lotCode });
    if (own) {
      if (!own.kit.empty) out.push(...own.kit.meshes(cache, key, `feature:${f.id}`));
      for (const m of [...own.marks, ...own.lights]) if (m) out.push(m);
      return;
    }
    if (f.kind === 'led') {
      // An SMD LED: a white package with tinned ends, and its lit lens on top.
      const body = new Kit();
      const pkg = box(b.w * 0.62, 0.28, b.d * 0.95);
      pkg.translate(b.x, top, b.z);
      body.add(plastic(0xf1efe8, 0.4), pkg);
      for (const side of [-1, 1]) {
        const end = box(b.w * 0.2, 0.3, b.d * 0.95);
        end.translate(b.x + side * b.w * 0.4, top, b.z);
        body.add(tin(), end);
      }
      out.push(...body.meshes(cache, key, `feature:${f.id}`));
      const on = f.id === 'ledPower';
      const colour = on ? ledColour(def, 'ledPower', 0x22ff44) : ledColour(def); // #279
      const led = mesh(
        cache.part(`${key}:lens`, () => {
          const g = roundedBox(b.w * 0.6, 0.3, b.d * 0.82, 0.12, 0.08);
          g.translate(b.x, top + 0.26, b.z);
          return g;
        }),
        lightMaterial(dim(colour), colour, { translucent: true }),
        on ? 'light:ledPower' : 'light:ledL',
      );
      out.push(led);
      return;
    }
    const { kit, marks } = featureKit(l, f, b, top);
    if (!kit.empty) out.push(...kit.meshes(cache, key, `feature:${f.id}`));
    for (const m of marks) if (m) out.push(m);
  });
  for (const o of out) o.userData.feature = f.id;
  return out;
}

function ledColour(def: ComponentDefinition, primitive = 'ledL', fallback = 0xffc400): number {
  const light = def.lights?.find((l) => l.primitive === primitive);
  if (typeof light?.colour !== 'string') return fallback;
  return (
    { yellow: 0xffc400, green: 0x22ff44, blue: 0x3a7bff, red: 0xff3030, white: 0xf4f6ff }[
      light.colour
    ] ?? fallback
  );
}

/** The unlit look of an LED of a colour. */
const dim = (hex: number) =>
  ((((hex >> 16) & 0xff) * 0.55) << 16) |
  ((((hex >> 8) & 0xff) * 0.55) << 8) |
  ((hex & 0xff) * 0.55);

// ---------------------------------------------------------------------------
// The small parts and the Pi-style board's ports
// ---------------------------------------------------------------------------

/** A surface-mount aluminium electrolytic: a can on a black base, a dark polarity segment on top. */
function smdElectrolytic(kit: Kit, at: Place): void {
  kit.add(moulded(0x1a1a1c, 0.6), roundedBox(6.6, 1.2, 6.6, 0.4, 0.1), at);
  const can = cylinderY(3.15, 5.4, 40);
  can.translate(0, 1.2, 0);
  kit.add(nickel(), can, at);
  const stripe = cylinderY(3.16, 0.04, 40);
  stripe.scale(1, 1, 0.42);
  stripe.translate(0, 6.6, -1.8);
  kit.add(plastic(0x101012, 0.4), stripe, at);
  // The pressure vent cross.
  for (const turn of [0, Math.PI / 2]) {
    const v = box(4, 0.05, 0.25);
    v.rotateY(turn);
    v.translate(0, 6.6, 0);
    kit.add(plastic(0x8a8d91, 0.5), v, at);
  }
}

function decorMeshes(cache: GeometryCache, l: Layout, top: number): Object3D[] {
  const kit = new Kit();
  for (const part of l.decor) {
    const place = { x: part.x, y: top, z: part.z, turn: part.turned ? Math.PI / 2 : 0 };
    if (part.kind === 'elec') smdElectrolytic(kit, place);
    else if (part.kind === 'sot23') sot23(kit, place);
    else chip(kit, part.size ?? '0603', part.kind, place);
  }
  const out: Object3D[] = kit.meshes(cache, `board:${l.def.id}:decor`, 'decor');
  if (l.def.id === 'pi-board') out.push(...piPorts(cache, l, top));
  return out;
}

function piPorts(cache: GeometryCache, l: Layout, top: number): Object3D[] {
  const kit = new Kit();
  const [eth, usb1, usb2, power, hdmi0, hdmi1, audio, ram, radio, pmic, dsi, csi, poe] = l.extras;
  const y = top;
  // Ethernet (a MagJack, 21.3 × 16 × 13.5 mm) and the two USB-A stacks (17.3 × 13.1 × 16 mm):
  // the top stack USB 3.0 (blue tongues), the other USB 2.0 (black).
  rj45(kit, { len: eth!.w, w: eth!.d, h: 13.5 }, { x: eth!.x, y, z: eth!.z });
  usbAStack(
    kit,
    { len: usb1!.w, w: usb1!.d, h: 16, tongues: [0x1b1b1d, 0x1b1b1d] },
    { x: usb1!.x, y, z: usb1!.z },
  );
  usbAStack(
    kit,
    { len: usb2!.w, w: usb2!.d, h: 16, tongues: [0x2457c5, 0x2457c5] },
    { x: usb2!.x, y, z: usb2!.z },
  );
  usbC(kit, { x: power!.x, y, z: power!.z, turn: -Math.PI / 2 });
  for (const h of [hdmi0!, hdmi1!])
    usbMini(kit, { len: h.d, w: h.w, h: 3.2 }, { x: h.x, y, z: h.z, turn: -Math.PI / 2 });
  // Audio jack: a black body with a round collar out of the edge.
  kit.add(moulded(0x161618, 0.5), roundedBox(audio!.w, 5.5, audio!.d, 0.4, 0.2), {
    x: audio!.x,
    y,
    z: audio!.z,
  });
  const collar = cylinderY(3, 2.5, 32);
  collar.rotateX(Math.PI / 2);
  collar.translate(audio!.x, y + 3, audio!.z + audio!.d / 2 + 0.6);
  kit.add(moulded(0x161618, 0.45), collar);
  const bore = cylinderY(1.8, 0.2, 24);
  bore.rotateX(Math.PI / 2);
  bore.translate(audio!.x, y + 3, audio!.z + audio!.d / 2 + 3.2);
  kit.add(cavity(), bore);
  qfn(kit, { w: ram!.w, d: ram!.d, h: 1, perSide: 0, pitch: 1 }, { x: ram!.x, y, z: ram!.z });
  shieldCan(kit, { w: radio!.w, d: radio!.d, h: 1.6 }, { x: radio!.x, y, z: radio!.z });
  qfn(
    kit,
    { w: pmic!.w, d: pmic!.d, h: 0.9, perSide: 12, pitch: 0.5 },
    { x: pmic!.x, y, z: pmic!.z },
  );
  for (const fpc of [dsi!, csi!]) {
    kit.add(plastic(0xeeeae0, 0.5), roundedBox(fpc.w, 2.5, fpc.d, 0.2, 0.1), {
      x: fpc.x,
      y,
      z: fpc.z,
    });
    const latch = box(fpc.w > fpc.d ? fpc.w - 1 : 1, 0.6, fpc.w > fpc.d ? 1 : fpc.d - 1);
    latch.translate(fpc.x, y + 2.5, fpc.z);
    kit.add(moulded(0x1a1a1c, 0.5), latch);
  }
  maleHeader(kit, { n: 2, rows: 2, above: 8.5 }, { x: poe!.x, y, z: poe!.z });
  const out: Object3D[] = kit.meshes(cache, `board:${l.def.id}:ports`, 'decor');
  const marks = [
    etched(
      'pi:ram',
      ['D9ZCV', lotCode('ram'), '4GB LPDDR4'],
      { w: 8, h: 5.5 },
      { x: ram!.x, y: y + 1.01, z: ram!.z },
      { turn: Math.PI / 2 },
    ),
  ];
  for (const m of marks) if (m) out.push(m);
  return out;
}

// ---------------------------------------------------------------------------
// The board
// ---------------------------------------------------------------------------

/** One gold header pin with a pointed tip, from `from` up to `to`. */
function headerPin(from: number, to: number): BufferGeometry {
  const shaft = box(0.64, to - from - 0.45, 0.64);
  shaft.translate(0, from, 0);
  const tip = cylinderY(0.45, 0.45, 4, 0.14);
  tip.rotateY(Math.PI / 4);
  tip.translate(0, to - 0.45, 0);
  return mergeGeometries([shaft, tip]);
}

/** The header feature whose boxes hold a Pin, so the pin, spacer and solder belong to it. */
function headerOf(body: BoardBody, x: number, z: number): string | undefined {
  return body.features.find(
    (f) =>
      f.kind === 'header' &&
      f.boxes.some((b) => boxContains({ ...b, w: b.w + 0.5, d: b.d + 0.5 }, x, z)),
  )?.id;
}

export const boardBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const body = def.boardBody;
  if (!body) return g;
  const l = layout(def);
  const bench = l.bench;
  const base = bench ? BOARD_HEIGHTS.benchStandoff : BOARD_HEIGHTS.breadboardHeader;
  const top = boardTop(def);
  for (const o of printedBoard(cache, l, base)) g.add(o);

  if (bench) {
    // Brass hex stand-offs under the mounting holes, a screw head over each.
    for (const [i, h] of l.holes.entries()) {
      const foot = mesh(
        cache.part(`board:standoff:${base}`, () => cylinderY(2.4, base, 6)),
        brass(),
        'foot',
      );
      foot.position.set(h.x, 0, h.z);
      g.add(foot);
      const head = mesh(
        cache.part('board:screw-head', () => cylinderY(2.6, 1.1, 32, 2.2)),
        nickel(),
        'foot',
      );
      head.position.set(h.x, top, h.z);
      g.add(head);
      const slot = mesh(
        cache.part('board:screw-slot', () => box(3.6, 0.3, 0.5)),
        cavity(),
        'foot',
      );
      slot.position.set(h.x, top + 0.86, h.z);
      slot.rotation.y = (i * Math.PI) / 3;
      g.add(slot);
    }
    for (const o of wirelessFeet(cache, l, base)) g.add(o); // #279
  }

  for (const pin of l.pins) {
    // #279 An edge connector's pads and a socket's Pin (the Pi Zero's USB) have no header pin.
    if (onEdgePads(def) || pinInSocket(def, pin.x, pin.z)) continue;
    const header = headerOf(body, pin.x, pin.z);
    const tagged: Object3D[] = [];
    if (bench) {
      if (def.headers === 'pins') {
        const lift = BOARD_HEIGHTS.pins;
        const p = mesh(
          cache.part(`board:pin:${lift}`, () => headerPin(0, lift)),
          goldPlate(),
          `socket-${pin.id}`,
        );
        p.position.set(pin.x, top, pin.z);
        tagged.push(p);
        // #279: a board that lies on its own pins.
        if (PIN_FOOTED_BOARDS.has(def.id)) tagged.push(...benchPinFoot(cache, pin.x, pin.z, top));
      } else {
        // The socket's square mouth, dark against the black housing.
        const mouth = mesh(
          cache.part('board:socket-mouth', () => {
            const geo = box(1.02, 0.06, 1.02);
            geo.translate(0, BOARD_HEIGHTS.socket - 0.04, 0);
            return geo;
          }),
          cavity(),
          `socket-${pin.id}`,
        );
        mouth.position.set(pin.x, top, pin.z);
        tagged.push(mouth);
      }
    } else {
      // A gold pin down into the Hole through a black spacer, soldered on top.
      const leg = mesh(
        cache.part(`board:leg:${top}`, () => headerPin(D, top + 1.5)),
        goldPlate(),
        `leg-${pin.id}`,
      );
      leg.position.set(pin.x, 0, pin.z);
      const spacer = mesh(
        cache.part(`board:spacer:${base}`, () => roundedBox(P - 0.06, base, P - 0.06, 0.3, 0.15)),
        moulded(0x141416, 0.5),
        'header',
      );
      spacer.position.set(pin.x, 0, pin.z);
      const fillet = mesh(
        cache.part('board:fillet', () => cylinderY(0.95, 0.55, 24, 0.4)),
        tin(),
        'pad',
      );
      fillet.position.set(pin.x, top, pin.z);
      tagged.push(leg, spacer, fillet);
    }
    for (const o of tagged) {
      if (header) {
        o.userData.feature = header;
      }
      g.add(o);
    }
  }
  for (const f of body.features) for (const o of featureMeshes(cache, l, f, top)) g.add(o);
  for (const o of decorMeshes(cache, l, top)) g.add(o);
  return g;
};
