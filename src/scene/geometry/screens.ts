import {
  AdditiveBlending,
  CircleGeometry,
  Color,
  DataTexture,
  ExtrudeGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  Matrix4,
  MeshBasicNodeMaterial,
  Path,
  PlaneGeometry,
  RGBAFormat,
  SRGBColorSpace,
  Shape,
  UnsignedByteType,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import {
  brushed,
  cavity,
  ceramic,
  fibreglass,
  goldPlate,
  metal,
  moulded,
  nickel,
  plastic,
  printed,
  solderMask,
  tin,
  translucent,
} from '../materials';
import { setIdleScreen } from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderY, mesh } from './helpers';
import {
  Kit,
  SILK,
  WS2812B,
  boardArt,
  chip,
  chipLed,
  chips,
  dip,
  femaleHeader,
  fpcTail,
  glassEdge,
  glassPanel,
  gullPackage,
  headerSpacers,
  jumperCap,
  lotCode,
  maleHeader,
  modulePcb,
  mountingHole,
  packageMarking,
  pcbPrint,
  polyimide,
  roundedBox,
  silkText,
  solderJoint,
  sot23,
  traceColour,
  trimmer3296,
  ws2812b,
  ws2812bDies,
  type BoardPen,
} from './parts';

/**
 * Procedural models for the screens and displays (#229–#233, ADR-0080):
 * generic look-alikes of the common modules, no logos or trademarked
 * names. Each lies flat on its header pins with its screen facing up and
 * its header along the top edge (towards −z), so text reads the right way
 * up from the default camera. A screen is an unlit `screen-pixels` mesh
 * whose texture `applyScreen` (bus-devices.ts) fills from each frame; an
 * addressable-LED part has instanced `led-dies` and additive `led-halos`
 * whose colours `applyLeds` sets.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
const HEADER = 2.5;
const PCB = 1.6;

/** Geometry kinds with a screen (the scene fills their pixels from the Run's frames). */
export const SCREEN_KINDS: ReadonlySet<string> = new Set([
  'oledScreen',
  'characterLcd',
  'oledModule',
  'nokiaLcd',
  'tftModule',
  'epaperModule',
  'max7219Module',
  'segmentModule',
  // #284 displays and meters
  'tftSquare',
  'tftRound',
  'graphicLcd',
  'vfdTube',
  'digitalPanelMeter',
]);
/** Geometry kinds that are chains of addressable LEDs. */
export const LED_CHAIN_KINDS: ReadonlySet<string> = new Set([
  'ledRing',
  'ledStrip',
  'ledMatrix',
  // #284: the APA102 strip
  'apa102Strip',
]);

/** Gold header pins from down in each Pin's Hole up through the board. */
export function pinsDown(
  group: Group,
  cache: GeometryCache,
  key: string,
  def: ComponentDefinition,
  top: number,
) {
  for (const pin of def.pins) {
    const x = pin.offset.x * P;
    const z = pin.offset.z * P;
    group.add(
      mesh(
        cache.part(`${key}:pin:${pin.id}:${top}`, () =>
          bentLeg(
            [
              [x, D, z],
              [x, top, z],
            ],
            0.32,
          ),
        ),
        goldPlate(),
        'leg',
      ),
    );
  }
}

export interface ScreenArea {
  /** Visible area (mm) and its centre. */
  readonly w: number;
  readonly d: number;
  readonly x: number;
  readonly z: number;
  /** Height of the pixels' plane. */
  readonly y: number;
  /** Texture size before the first frame. */
  readonly pixels: { readonly w: number; readonly h: number };
  /** The glass colour with nothing shown. */
  readonly dark: number;
  /** What the screen shows with nothing on it, at its pixel size (`idleImage`). */
  readonly idle?: Uint8Array;
}

/**
 * A screen's look with nothing shown, `w` × `h` pixels as RGBA in texture
 * order (row 0 at the bottom), `colour(x, y)` giving each pixel from the top.
 */
function idleImage(w: number, h: number, colour: (x: number, y: number) => number): Uint8Array {
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = colour(x, y);
      const at = ((h - 1 - y) * w + x) * 4;
      out[at] = (c >> 16) & 0xff;
      out[at + 1] = (c >> 8) & 0xff;
      out[at + 2] = c & 0xff;
      out[at + 3] = 0xff;
    }
  return out;
}

/** A colour lifted `k` of the way toward white. */
function lift(c: number, k: number): number {
  const ch = (s: number) => {
    const v = (c >> s) & 0xff;
    return Math.round(v + (255 - v) * k) << s;
  };
  return ch(16) | ch(8) | ch(0);
}

/** The unlit plane the frames are drawn on (showing its idle image until then). */
export function screenPlane(cache: GeometryCache, key: string, s: ScreenArea): Object3D {
  let material: Material = plastic(s.dark, 0.3);
  if (s.idle) {
    const tex = new DataTexture(s.idle, s.pixels.w, s.pixels.h, RGBAFormat, UnsignedByteType);
    tex.colorSpace = SRGBColorSpace;
    tex.magFilter = LinearFilter;
    tex.minFilter = LinearFilter;
    tex.needsUpdate = true;
    material = printed(tex, `screen-idle:${key}`);
  }
  const plane = mesh(
    cache.part(`${key}:screen`, () => {
      const g = new PlaneGeometry(s.w, s.d);
      g.rotateX(-Math.PI / 2);
      g.translate(s.x, s.y, s.z);
      return g;
    }),
    material,
    'screen-pixels',
  );
  plane.castShadow = false;
  plane.userData.pixels = s.pixels;
  plane.userData.dark = s.dark;
  if (s.idle) setIdleScreen(plane, s.idle);
  return plane;
}

// #284: the displays and meters print their Pin names with this.
/** Pin names in silkscreen beside the header, on a board whose centre is (cx, cz). */
export function pinNames(
  key: string,
  def: ComponentDefinition,
  board: { w: number; d: number; cx: number; cz: number; y: number },
  size = 1.05,
): Object3D | null {
  return pcbPrint(
    key,
    { w: board.w, d: board.d },
    { x: board.cx, y: board.y + 0.012, z: board.cz },
    (ctx, mm) => {
      const x0 = board.cx - board.w / 2;
      const z0 = board.cz - board.d / 2;
      for (const pin of def.pins) {
        const x = pin.offset.x * P;
        const z = pin.offset.z * P;
        // Beside each pin: below a header row, to the side of a header column.
        const column = def.pins.some((p) => p !== pin && p.offset.x === pin.offset.x);
        const tx = column ? x + (x > board.cx ? -3.2 : 3.2) : x;
        const tz = column ? z : z + 2.15;
        silkText(ctx, mm, pin.name, tx - x0, tz - z0, size);
      }
      ctx.strokeStyle = SILK;
      ctx.lineWidth = mm(0.15);
    },
  );
}

/** A board's outline: size, centre and solder mask colour. */
interface Board {
  readonly w: number;
  readonly d: number;
  readonly cx: number;
  readonly cz: number;
  readonly colour: number;
}

/**
 * A board's print: the copper under its mask (each Pin's trace running in
 * toward `to`, the point its signal heads for), the Pin names in silkscreen
 * beside the header, and whatever `extra` adds.
 */
function boardPrint(
  key: string,
  def: ComponentDefinition,
  board: Board & { readonly y: number },
  options: {
    readonly size?: number;
    readonly to?: (x: number, i: number) => readonly [number, number];
    readonly nets?: readonly (readonly (readonly [number, number])[])[];
    readonly parts?: readonly (readonly [number, number, number, number])[];
    readonly vias?: number;
    readonly names?: boolean;
    readonly extra?: (pen: BoardPen) => void;
  } = {},
): Object3D | null {
  const pinNets = options.to
    ? def.pins.map((pin, i) => {
        const x = pin.offset.x * P;
        const z = pin.offset.z * P;
        return [[x, z], [x, z + 2.6], options.to!(x, i)] as const;
      })
    : [];
  return boardArt(
    {
      key,
      w: board.w,
      d: board.d,
      cx: board.cx,
      cz: board.cz,
      y: board.y,
      mask: board.colour,
      nets: [...pinNets, ...(options.nets ?? [])],
      ...(options.parts && { parts: options.parts }),
      ...(options.vias !== undefined && { vias: options.vias }),
    },
    (pen) => {
      if (options.names !== false)
        for (const pin of def.pins) {
          const x = pin.offset.x * P;
          const z = pin.offset.z * P;
          // Beside each pin: below a header row, to the side of a header column.
          const column = def.pins.some((p) => p !== pin && p.offset.x === pin.offset.x);
          const tx = column ? x + (x > board.cx ? -3.2 : 3.2) : x;
          const tz = column ? z : z + 2.15;
          pen.text(pin.name, tx, tz, options.size ?? 1.05);
        }
      options.extra?.(pen);
    },
  );
}

/** A flat module: header spacers and joints, the board and its corner holes. */
export function flatBoard(
  kit: Kit,
  def: ComponentDefinition,
  board: Board & { readonly holes?: number; readonly hole?: number; readonly joints?: boolean },
): number {
  const top = HEADER + PCB;
  headerSpacers(
    kit,
    def.pins.map((p) => [p.offset.x * P, p.offset.z * P] as const),
    HEADER,
  );
  modulePcb(
    kit,
    { w: board.w, d: board.d, h: PCB, r: 1, colour: board.colour },
    {
      x: board.cx,
      y: HEADER,
      z: board.cz,
    },
  );
  if (board.joints !== false)
    for (const p of def.pins) solderJoint(kit, p.offset.x * P, p.offset.z * P, top);
  const inset = board.holes ?? 2.5;
  if (inset > 0)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        mountingHole(
          kit,
          board.cx + sx * (board.w / 2 - inset),
          board.cz + sz * (board.d / 2 - inset),
          top,
          board.hole ?? 1.25,
        );
  return top;
}

// ---------------------------------------------------------------------------
// Character LCDs (#229)
// ---------------------------------------------------------------------------

/**
 * Character LCD sizes (mm) from the 1602A and 2004A drawings: the board, the
 * metal bezel and the viewing window, holes 2.5 mm in from each corner.
 */
const LCD = {
  2: { board: { w: 80, d: 36 }, bezel: { w: 71.2, d: 25.2 }, window: { w: 64.5, d: 14.5 } },
  4: { board: { w: 98, d: 60 }, bezel: { w: 87, d: 42 }, window: { w: 76, d: 25.2 } },
} as const;
/** The bezel's height over the board (a 9.2 mm module less its board). */
const BEZEL_H = 7.6;
/** The PCF8574 I²C backpack board, 41.5 × 19 mm, and how far it holds the LCD above it. */
const BACKPACK = { w: 41.5, d: 19, gap: 8 } as const;

/**
 * A 1602 or 2004 character LCD: a green board with its copper and pin names,
 * the black steel bezel with its twist tabs round the glass, the backlight's
 * A and K tabs at its right end, and faint 5×8 character cells. The I²C
 * variants stand on a PCF8574 backpack (its chip, blue contrast trimmer and
 * backlight jumper in front of the LCD) joined to the LCD by a 16-pin header.
 */
export const characterLcdBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const columns = Number(def.geometry.params?.columns ?? 16);
  const rows = Number(def.geometry.params?.rows ?? 2);
  const backpack = def.geometry.params?.backpack === true;
  const spec = rows === 4 ? LCD[4] : LCD[2];
  const colour = 0x1d6b34;
  // Pin 1 sits 8 mm in from the board's left edge.
  const cx = spec.board.w / 2 - 8;
  const key = `lcd:${columns}x${rows}:${backpack}`;
  const kit = new Kit();
  let lcdY: number;
  let cz: number;
  if (backpack) {
    // The backpack: its header in front, the LCD's 16 pins along its back.
    const pack = { w: BACKPACK.w, d: BACKPACK.d, cx: 18, cz: -2.75 + BACKPACK.d / 2 };
    const top = flatBoard(kit, def, { ...pack, colour: 0x111214, holes: 0 });
    cz = 22.7;
    lcdY = top + BACKPACK.gap;
    const rowZ = cz - spec.board.d / 2 + 2.5;
    maleHeader(
      kit,
      { n: 16, spacer: BACKPACK.gap, above: BACKPACK.gap + PCB + 0.6 },
      {
        x: 7.5 * P,
        y: top,
        z: rowZ,
      },
    );
    for (let i = 0; i < 16; i++) solderJoint(kit, i * P, rowZ, top);
    // The PCF8574 (SOIC-16), the contrast trimmer, the backlight jumper and the pull-ups.
    gullPackage(
      kit,
      { w: 10.3, d: 7.5, h: 2.35, alongX: 8, pitch: 1.27 },
      { x: 22, y: top, z: 1.6 },
    );
    trimmer3296(kit, { x: 32.5, y: top, z: 0.6 });
    maleHeader(kit, { n: 2, above: 8.5 }, { x: 13.4, y: top, z: 0.4 });
    jumperCap(kit, { h: 6, colour: 0x1c1c1e }, { x: 13.4, y: top + 2.6, z: 0.4 });
    sot23(kit, { x: 10.6, y: top, z: 3.6 });
    chips(
      kit,
      [
        [16.6, -1.2, '0603', 'r'],
        [16.6, 0.4, '0603', 'r'],
        [16.6, 2, '0603', 'r'],
        [27.8, -1.6, '0603', 'c', true],
      ],
      top,
    );
    const print = boardPrint(
      key + ':pack',
      def,
      { ...pack, colour: 0x111214, y: top },
      {
        size: 1,
        to: (_x, i) => [16 + i * 1.2, 4.6],
        nets: [
          [
            [13.4 + P / 2, 0.4],
            [10.6, 2.4],
          ],
          [
            [22, 5.5],
            [22, 7.2],
          ],
        ],
        parts: [
          [22, 1.6, 12, 7.5],
          [32.5, 0.6, 9.5, 4.8],
          [13.4, 0.4, 5, 2.5],
        ],
        extra: (pen) => {
          pen.text('LED', 13.4, -1.9, 0.9);
          pen.outline(22, 1.6, 11, 6.4);
          pen.outline(1.5 * P, 0, 4 * P + 0.25, 2.8);
        },
      },
    );
    if (print) g.add(print);
    const mark = lotCode('PCF8574T');
    const chipMark = packageMarking(
      `${key}:pcf`,
      ['PCF8574T', `${mark.date} ${mark.lot}`],
      { w: 8.6, d: 3.2 },
      { x: 22, y: top + 2.46, z: 1.6 },
    );
    if (chipMark) g.add(chipMark);
  } else {
    cz = spec.board.d / 2 - 2.5;
    lcdY = HEADER;
    flatBoard(kit, def, { ...spec.board, cx, cz, colour });
  }
  if (backpack) {
    modulePcb(kit, { ...spec.board, h: PCB, r: 1, colour }, { x: cx, y: lcdY, z: cz });
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        mountingHole(
          kit,
          cx + sx * (spec.board.w / 2 - 2.5),
          cz + sz * (spec.board.d / 2 - 2.5),
          lcdY + PCB,
          1.25,
        );
    for (let i = 0; i < 16; i++) solderJoint(kit, i * P, cz - spec.board.d / 2 + 2.5, lcdY + PCB);
  }
  const top = lcdY + PCB;
  const bz = cz + 1.5;
  // The bezel: black steel round the window, its twist tabs into the board.
  const steel = metal(0x1a1b1d, 0.45);
  const side = (spec.bezel.w - spec.window.w) / 2;
  const end = (spec.bezel.d - spec.window.d) / 2;
  for (const s of [-1, 1]) {
    kit.add(steel, roundedBox(side, BEZEL_H, spec.bezel.d, 0.4, 0.25), {
      x: cx + s * (spec.window.w / 2 + side / 2),
      y: top,
      z: bz,
    });
    kit.add(steel, roundedBox(spec.window.w + 0.4, BEZEL_H, end, 0.2, 0.25), {
      x: cx,
      y: top,
      z: bz + s * (spec.window.d / 2 + end / 2),
    });
    for (const f of [-0.32, 0.32]) {
      kit.add(steel, box(2.2, 1.4, 0.3), {
        x: cx + f * spec.bezel.w,
        y: top - 0.05,
        z: bz + s * (spec.bezel.d / 2 + 0.15),
      });
      kit.add(cavity(), box(2.6, 0.03, 0.9), {
        x: cx + f * spec.bezel.w,
        y: top,
        z: bz + s * (spec.bezel.d / 2 + 0.45),
      });
    }
  }
  // The glass and its polariser, a little down inside the window.
  const glassTop = top + BEZEL_H - 0.5;
  kit.add(glassEdge(), box(spec.window.w + 0.2, BEZEL_H - 0.6, spec.window.d + 0.2), {
    x: cx,
    y: top + 0.05,
    z: bz,
  });
  // The backlight's anode and cathode tabs, soldered through at the right end.
  const tabX = cx + spec.bezel.w / 2 + 1.6;
  for (const dz of [-2.5, 2.5]) {
    kit.add(tin(), box(0.4, 3.2, 1.8), { x: tabX, y: top, z: bz + dz });
    solderJoint(kit, tabX, bz + dz, top, 1.1);
  }
  kit.into(g, cache, key, 'body');
  pinsDown(g, cache, key, def, HEADER + PCB + 0.9);
  const lcdBoard = { ...spec.board, cx, cz, colour, y: top };
  const lcdPrint = boardPrint(key, backpack ? { ...def, pins: [] } : def, lcdBoard, {
    size: 0.9,
    to: (x) => [cx + (x - cx) * 0.8, bz - spec.bezel.d / 2 + 2],
    nets: Array.from({ length: 6 }, (_, i) => [
      [cx - spec.bezel.w / 2 - 2.2, bz - 8 + i * 3],
      [cx - spec.bezel.w / 2 + 3, bz - 8 + i * 3],
    ]),
    parts: [[cx, bz, spec.bezel.w + 1, spec.bezel.d + 1]],
    extra: (pen) => {
      const row = cz - spec.board.d / 2 + 2.5;
      pen.text('1', -2.1, row, 1);
      pen.text('16', 15 * P + 2.6, row, 1);
      pen.text('A', tabX + 2.2, bz - 2.5, 1.1);
      pen.text('K', tabX + 2.2, bz + 2.5, 1.1);
      if (backpack) for (let i = 0; i < 16; i++) pen.outline(i * P, row, 1.9, 1.9, 0.12);
    },
  });
  if (lcdPrint) g.add(lcdPrint);
  // Faint 5×8 cells, each dot of a cell 4 pixels (as the panel draws its frames).
  const pixels = { w: (columns * 6 - 1) * 4, h: (rows * 9 - 1) * 4 };
  const dark = 0x0e1d45;
  const cell = lift(dark, 0.035);
  const idle = idleImage(pixels.w, pixels.h, (x, y) => {
    const dx = Math.floor(x / 4);
    const dy = Math.floor(y / 4);
    const inDot = x % 4 < 3 && y % 4 < 3;
    return inDot && dx % 6 < 5 && dy % 9 < 8 ? cell : dark;
  });
  g.add(
    screenPlane(cache, key, {
      w: spec.window.w - 0.4,
      d: spec.window.d - 0.4,
      x: cx,
      z: bz,
      y: glassTop + 0.01,
      pixels,
      dark,
      idle,
    }),
  );
  return g;
};

// ---------------------------------------------------------------------------
// Monochrome graphic screens (#230)
// ---------------------------------------------------------------------------

/**
 * OLED module sizes (mm): the board, the glass (with the bare ledge the
 * driver is bonded to and the flex leaves from) and the active area, from
 * the 0.91" 128×32, 1.3" SH1106 and 0.96" 128×64 drawings.
 */
const OLED = {
  '0.91': {
    board: { w: 38, d: 12 },
    glass: { w: 30, d: 11.5, h: 1.2, ledge: 3.5 },
    area: { w: 22.384, d: 5.584 },
    colour: 0x0f1012,
  },
  '1.3': {
    board: { w: 35.4, d: 33.5 },
    glass: { w: 34.5, d: 23, h: 1.5, ledge: 4.5 },
    area: { w: 29.42, d: 14.7 },
    colour: 0x163c93,
  },
  '0.96': {
    board: { w: 27.3, d: 27.8 },
    glass: { w: 26.7, d: 19.26, h: 1.45, ledge: 4 },
    area: { w: 21.744, d: 10.864 },
    colour: 0x163c93,
  },
} as const;

/** A small OLED module: 0.91" 128×32, 1.3" SH1106 or the 0.96" 7-pin SPI board. */
export const oledModuleBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const height = Number(def.geometry.params?.height ?? 64);
  const size = String(def.geometry.params?.size ?? '0.96');
  const spec = size === '0.91' ? OLED['0.91'] : size === '1.3' ? OLED['1.3'] : OLED['0.96'];
  const pins = def.pins.length;
  const span = (pins - 1) * P;
  const wide = size === '0.91';
  // The 0.91" board runs on to the right of its header, the glass beside it.
  const cx = wide ? spec.board.w / 2 - 1.4 : span / 2;
  const cz = spec.board.d / 2 - 2;
  const key = `oledModule:${size}:${pins}`;
  const kit = new Kit();
  const top = flatBoard(kit, def, {
    ...spec.board,
    cx,
    cz,
    colour: spec.colour,
    holes: wide ? 0 : 2,
    hole: 1,
  });
  const glass = new Kit();
  let glassX = cx;
  let glassZ: number;
  let areaZ: number;
  let areaX = cx;
  if (wide) {
    // Ledge and flex at the glass's left end, the flex lying on the board.
    glassX = span + 1.3 + spec.glass.d / 2 + 9.4;
    glassZ = cz;
    areaZ = cz;
    areaX = glassX + spec.glass.ledge / 2;
    glassPanel(
      glass,
      {
        w: spec.glass.d,
        d: spec.glass.w,
        h: spec.glass.h,
        ledge: -spec.glass.ledge,
        face: plastic(0x07080b, 0.08),
      },
      { x: glassX, y: top + 0.1, z: glassZ, turn: Math.PI / 2 },
    );
    const flexFrom = glassX - spec.glass.w / 2;
    const flex = box(6, 0.12, 2.2);
    kit.add(polyimide(), flex, { x: flexFrom - 0.9, y: top, z: cz, turn: Math.PI / 2 });
  } else {
    glassZ = 4 + spec.glass.d / 2 + (size === '1.3' ? 0.4 : 0);
    areaZ = glassZ - spec.glass.ledge / 2;
    glassPanel(
      glass,
      {
        w: spec.glass.w,
        d: spec.glass.d,
        h: spec.glass.h,
        ledge: spec.glass.ledge,
        face: plastic(0x07080b, 0.08),
      },
      { x: glassX, y: top + 0.1, z: glassZ },
    );
    const edge = cz + spec.board.d / 2;
    fpcTail(
      kit,
      {
        w: size === '1.3' ? 13 : 11,
        len: edge - (glassZ + spec.glass.d / 2),
        top,
        bottom: HEADER,
        under: 6,
      },
      { x: glassX, z: glassZ + spec.glass.d / 2 },
    );
  }
  // The foam tape under the glass.
  kit.add(
    moulded(0x1d1d20, 0.8),
    box(
      wide ? spec.glass.w - 2 : spec.glass.w - 2,
      0.1,
      wide ? spec.glass.d - 2 : spec.glass.d - 3,
    ),
    {
      x: glassX,
      y: top,
      z: glassZ,
    },
  );
  kit.into(g, cache, key, 'body');
  glass.into(g, cache, `${key}:glass`, 'glass');
  pinsDown(g, cache, key, def, top + 0.9);
  const print = boardPrint(
    key,
    def,
    { ...spec.board, cx, cz, colour: spec.colour, y: top },
    {
      to: wide
        ? (_x, i) => [span + 4 + i * 0.8, cz + 1.5]
        : (_x, i) => [glassX + (i - (pins - 1) / 2) * 1.4, 7],
      vias: wide ? 4 : 10,
      extra: (pen) => pen.outline(span / 2, 0, pins * P + 0.25, 2.8),
    },
  );
  if (print) g.add(print);
  g.add(
    screenPlane(cache, key, {
      w: wide ? spec.area.w : spec.area.w,
      d: spec.area.d,
      x: areaX,
      z: areaZ,
      y: top + 0.1 + spec.glass.h + 0.01,
      pixels: { w: 128, h: height },
      dark: 0x06070a,
    }),
  );
  return g;
};

/** The Nokia 5110 module (mm): a 45 mm square red board and the LCD's steel frame. */
const NOKIA = { board: 45, frame: { w: 40, d: 34, h: 4.2 }, window: { w: 36, d: 27 } } as const;

/**
 * The Nokia 5110 on its red board: the white light guide under a stamped
 * steel frame whose four tabs fold down through slots in the board, the
 * grey-green glass in its window and the zebra strip showing in the slot
 * along the frame's top edge.
 */
export const nokiaLcdBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = 3.5 * P;
  const board = { w: NOKIA.board, d: NOKIA.board, cx, cz: NOKIA.board / 2 - 2.5, colour: 0xa8232a };
  const key = 'nokia5110';
  const kit = new Kit();
  const top = flatBoard(kit, def, { ...board, hole: 1 });
  const fz = board.cz + 2.5;
  const { frame, window } = NOKIA;
  // The light guide and its four white backlight LEDs.
  kit.add(plastic(0xefeee8, 0.45), roundedBox(frame.w - 0.8, 1.4, frame.d - 0.8, 0.3, 0.1), {
    x: cx,
    y: top,
    z: fz,
  });
  for (const dx of [-12, -4, 4, 12])
    chipLed(
      kit,
      { size: '0805', colour: 0xfff4d8 },
      { x: cx + dx, y: top, z: fz + frame.d / 2 + 1.4 },
    );
  // The steel frame: four walls and a lip round the window.
  const steel = nickel();
  const wall = 0.3;
  const lip = { side: (frame.w - window.w) / 2, end: (frame.d - window.d) / 2 };
  for (const s of [-1, 1]) {
    kit.add(steel, box(wall, frame.h, frame.d), {
      x: cx + s * (frame.w / 2 - wall / 2),
      y: top,
      z: fz,
    });
    kit.add(steel, box(lip.side, wall, frame.d), {
      x: cx + s * (window.w / 2 + lip.side / 2),
      y: top + frame.h - wall,
      z: fz,
    });
    kit.add(steel, box(window.w, wall, lip.end), {
      x: cx,
      y: top + frame.h - wall,
      z: fz + s * (window.d / 2 + lip.end / 2),
    });
    // The tabs, folded down through the board's slots.
    for (const dz of [-9, 9]) {
      kit.add(steel, box(0.3, 1.2, 2.6), {
        x: cx + s * (frame.w / 2 + 0.15),
        y: top - 0.6,
        z: fz + dz,
      });
      kit.add(cavity(), box(0.9, 0.03, 3.2), {
        x: cx + s * (frame.w / 2 + 0.35),
        y: top,
        z: fz + dz,
      });
    }
  }
  // The bottom wall whole; the top wall with its slot where the zebra strip shows.
  kit.add(steel, box(frame.w, frame.h, wall), { x: cx, y: top, z: fz + frame.d / 2 - wall / 2 });
  const slot = 30;
  for (const s of [-1, 1])
    kit.add(steel, box((frame.w - slot) / 2, frame.h, wall), {
      x: cx + s * (slot / 2 + (frame.w - slot) / 4),
      y: top,
      z: fz - frame.d / 2 + wall / 2,
    });
  kit.add(steel, box(slot, 1.4, wall), {
    x: cx,
    y: top + frame.h - 1.4,
    z: fz - frame.d / 2 + wall / 2,
  });
  // The zebra strip: grey elastomer with its fine dark conducting layers.
  const zebraZ = fz - frame.d / 2 + 1.1;
  kit.add(plastic(0xb9b6ae, 0.7), box(slot - 1, frame.h - 1.6, 1.6), {
    x: cx,
    y: top + 1.4,
    z: zebraZ,
  });
  for (let i = 0; i < 58; i++)
    kit.add(moulded(0x2a2a2c, 0.6), box(0.18, frame.h - 1.62, 1.62), {
      x: cx - (slot - 2) / 2 + i * ((slot - 2) / 57),
      y: top + 1.4,
      z: zebraZ,
    });
  // The glass on the light guide.
  glassPanel(
    kit,
    { w: window.w + 1.6, d: window.d + 3, h: 1.4, face: plastic(0x8f998a, 0.25), inset: 0.4 },
    { x: cx, y: top + 1.4, z: fz + 1 },
  );
  kit.into(g, cache, key, 'body');
  pinsDown(g, cache, key, def, top + 0.9);
  const print = boardPrint(
    key,
    def,
    { ...board, y: top },
    {
      to: (_x, i) => [cx - 13 + i * 3.7, fz - frame.d / 2 - 0.6],
      parts: [[cx, fz, frame.w + 2, frame.d + 2]],
      extra: (pen) => {
        pen.outline(cx, 0, 8 * P + 0.25, 2.8);
        pen.text('LCD 84x48', cx, board.cz + board.d / 2 - 2.6, 1.1);
      },
    },
  );
  if (print) g.add(print);
  g.add(
    screenPlane(cache, key, {
      w: 33,
      d: 24,
      x: cx,
      z: fz + 1,
      y: top + 1.4 + 1.4 + 0.01,
      pixels: { w: 84, h: 48 },
      dark: 0x8f998a,
    }),
  );
  return g;
};

// ---------------------------------------------------------------------------
// Colour TFTs and e-paper (#231)
// ---------------------------------------------------------------------------

/**
 * TFT module sizes (mm): the 1.8" ST7735 board (MSP1803: 34.5 × 58, glass
 * 34 × 45.83, active 28.03 × 35.04) and the 2.4" ILI9341 (MSP2402: 42.72 ×
 * 77.18, active 36.72 × 48.96).
 */
const TFT = {
  '1.8': {
    board: { w: 34.5, d: 58 },
    glass: { w: 34, d: 45.83, ledge: 5.4 },
    area: { w: 28.03, d: 35.04 },
  },
  '2.4': {
    board: { w: 42.72, d: 77.18 },
    glass: { w: 42.7, d: 60.3, ledge: 6.4 },
    area: { w: 36.72, d: 48.96 },
  },
} as const;

/**
 * A colour TFT on its red board: the white backlight frame under the glass
 * (its pale edge, the black face and the driver on the ledge), the flex
 * folding round the board's bottom edge, the regulator and passives by the
 * header, the SD card holder underneath, and on the 2.4" the touch film and
 * its own flex.
 */
export const tftModuleBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const big = def.geometry.params?.size === '2.4';
  const touch = def.geometry.params?.touch === true;
  const pixels = {
    w: Number(def.geometry.params?.width ?? 128),
    h: Number(def.geometry.params?.height ?? 160),
  };
  const spec = big ? TFT['2.4'] : TFT['1.8'];
  const span = (def.pins.length - 1) * P;
  const board = {
    ...spec.board,
    cx: span / 2,
    cz: spec.board.d / 2 - 2.5,
    colour: 0xa8232a,
  };
  const key = `tft:${big ? '2.4' : '1.8'}`;
  const kit = new Kit();
  const top = flatBoard(kit, def, { ...board, holes: 2.4, hole: 1.5 });
  const gz = 6 + spec.glass.d / 2;
  // The backlight: a white frame the glass sits in.
  kit.add(
    plastic(0xe9e9e4, 0.4),
    roundedBox(spec.glass.w, 1.3, spec.glass.d - spec.glass.ledge, 0.4, 0.15),
    {
      x: board.cx,
      y: top,
      z: gz - spec.glass.ledge / 2,
    },
  );
  const faceTop = glassPanel(
    kit,
    {
      w: spec.glass.w - 0.3,
      d: spec.glass.d,
      h: 1.1,
      ledge: spec.glass.ledge,
      face: plastic(0x050506, 0.06),
      inset: 0.6,
    },
    { x: board.cx, y: top + 1.3, z: gz },
  );
  const areaZ = gz - spec.glass.ledge / 2 - 1;
  let screenY = faceTop + 0.01;
  if (touch) {
    kit.add(
      translucent(0xf4f6f8, 0.18),
      box(spec.glass.w - 0.6, 0.25, spec.glass.d - spec.glass.ledge - 0.4),
      {
        x: board.cx,
        y: faceTop,
        z: areaZ + 1,
      },
    );
    screenY = faceTop + 0.26;
    // The touch film's own narrow flex, beside the display's.
    fpcTail(
      kit,
      {
        w: 4,
        len: board.cz + board.d / 2 - (gz + spec.glass.d / 2),
        top,
        bottom: HEADER,
        under: 5,
        traces: 4,
      },
      { x: board.cx + 12, z: gz + spec.glass.d / 2 },
    );
  }
  fpcTail(
    kit,
    {
      w: big ? 16 : 13,
      len: board.cz + board.d / 2 - (gz + spec.glass.d / 2),
      top,
      bottom: HEADER,
      under: 7,
    },
    { x: board.cx - (touch ? 3 : 0), z: gz + spec.glass.d / 2 },
  );
  // The 3.3 V regulator, its capacitors and the backlight resistor by the header.
  const partsZ = 4.2;
  sot23(kit, { x: board.cx + board.w / 2 - 5, y: top, z: partsZ });
  chips(
    kit,
    [
      [board.cx + board.w / 2 - 8.4, partsZ, '0805', 'c', true],
      [board.cx + board.w / 2 - 2.6, partsZ - 0.8, '0603', 'c', true],
      [board.cx - board.w / 2 + 3.6, partsZ, '0805', 'r'],
    ],
    top,
  );
  kit.into(g, cache, key, 'body');
  // The SD card holder under the board's far end.
  const under = new Kit();
  under.add(nickel(), box(24, 1.8, 26), {
    x: board.cx,
    y: HEADER - 1.82,
    z: board.cz + board.d / 2 - 14,
  });
  under.into(g, cache, `${key}:sd`, 'sd-card');
  pinsDown(g, cache, key, def, top + 0.9);
  const print = boardPrint(
    key,
    def,
    { ...board, y: top },
    {
      size: 0.75,
      to: (_x, i) => [board.cx + (i - (def.pins.length - 1) / 2) * 1.3, 6.4],
      parts: [[board.cx, gz, spec.glass.w, spec.glass.d]],
      extra: (pen) => {
        pen.outline(span / 2, 0, def.pins.length * P + 0.25, 2.8);
        pen.text('J1', board.cx - board.w / 2 + 6.2, partsZ, 0.8);
      },
    },
  );
  if (print) g.add(print);
  const regMark = packageMarking(
    `${key}:reg`,
    ['662K'],
    { w: 2.4, d: 1 },
    { x: board.cx + board.w / 2 - 5, y: top + 1.06, z: partsZ },
  );
  if (regMark) g.add(regMark);
  g.add(
    screenPlane(cache, key, {
      w: spec.area.w,
      d: spec.area.d,
      x: board.cx,
      z: areaZ,
      y: screenY,
      pixels,
      dark: 0x050506,
    }),
  );
  return g;
};

/** The 2.9" e-paper module (mm): board 89.5 × 38, glass 79 × 36.7, active 66.89 × 29.05. */
const EPAPER = {
  board: { w: 89.5, d: 38 },
  glass: { w: 79, d: 36.7, h: 1.05, ledge: 7 },
  area: { w: 66.89, d: 29.05 },
} as const;

/**
 * A 2.9" e-paper module: a black board under the pale paper-white panel, the
 * flex leaving its right end and folding round the board's edge. Its header
 * is underneath, so its pins stop inside the board.
 */
export const epaperModuleBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const span = (def.pins.length - 1) * P;
  const board = {
    ...EPAPER.board,
    cx: span / 2 + 30,
    cz: EPAPER.board.d / 2 - 2.5,
    colour: 0x111214,
  };
  const key = 'epaper29';
  const kit = new Kit();
  const top = flatBoard(kit, def, { ...board, holes: 2.6, hole: 1.5, joints: false });
  const left = board.cx - board.w / 2 + 0.5;
  const gx = left + EPAPER.glass.w / 2;
  const faceTop = glassPanel(
    kit,
    {
      w: EPAPER.glass.d,
      d: EPAPER.glass.w,
      h: EPAPER.glass.h,
      ledge: EPAPER.glass.ledge,
      face: plastic(0xe6e6df, 0.85),
      inset: 0.4,
    },
    { x: gx, y: top + 0.1, z: board.cz, turn: Math.PI / 2 },
  );
  kit.add(moulded(0x1d1d20, 0.8), box(EPAPER.glass.w - 4, 0.1, EPAPER.glass.d - 4), {
    x: gx,
    y: top,
    z: board.cz,
  });
  fpcTail(
    kit,
    {
      w: 14,
      len: board.cx + board.w / 2 - (gx + EPAPER.glass.w / 2),
      top,
      bottom: HEADER,
      under: 8,
    },
    { x: gx + EPAPER.glass.w / 2, z: board.cz, turn: Math.PI / 2 },
  );
  kit.into(g, cache, key, 'body');
  pinsDown(g, cache, key, def, top - 0.2);
  const print = boardPrint(
    key,
    def,
    { ...board, y: top },
    {
      names: false,
      parts: [[gx, board.cz, EPAPER.glass.w, EPAPER.glass.d]],
      vias: 6,
      extra: (pen) =>
        pen.text('2.9inch e-Paper', board.cx + board.w / 2 - 5, board.cz - 12, 1, SILK),
    },
  );
  if (print) g.add(print);
  g.add(
    screenPlane(cache, key, {
      w: EPAPER.area.w,
      d: EPAPER.area.d,
      x: gx - EPAPER.glass.ledge / 2,
      z: board.cz,
      y: faceTop + 0.01,
      pixels: { w: 296, h: 128 },
      // Paper white, which is how it looks with no image and no power.
      dark: 0xd9d9d0,
    }),
  );
  return g;
};

// ---------------------------------------------------------------------------
// LED matrix and segment drivers (#232)
// ---------------------------------------------------------------------------

/** An 8×8 matrix's pixels (8 per dot, as the MAX7219 panel draws them) and its unlit dots. */
const MATRIX_DOT = 8;
const MATRIX_BG = 0x111114;
const MATRIX_OFF = 0x3a0d0b;

/**
 * A MAX7219 8×8 module: a 50 × 32 mm blue board, the DIP-24 driver on it
 * under a 32 × 32 × 8 mm 1088AS-style matrix block standing on two socket
 * strips, the matrix's 64 round 3 mm dots on its face, and the supply
 * capacitors and the current-set resistor at the board's ends.
 */
export const max7219ModuleBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = 6 * P;
  const cz = 32 / 2 - 2.5;
  const board = { w: 50, d: 32, cx, cz, colour: 0x163c93 };
  const key = 'max7219';
  const kit = new Kit();
  const top = flatBoard(kit, def, { ...board, holes: 2.6, hole: 1.6 });
  const socket = 8.5;
  dip(kit, { pins: 24, row: 15.24 }, { x: cx, y: top, z: cz });
  for (const dz of [-13.97, 13.97])
    femaleHeader(kit, { n: 8, h: socket, mouths: false }, { x: cx, y: top, z: cz + dz });
  // The matrix block, with the moulding's parting line round its sides.
  const block = moulded(0x161618, 0.5);
  kit.add(block, roundedBox(32, 8, 32, 0.3, 0.15), { x: cx, y: top + socket, z: cz });
  kit.add(moulded(0x0c0c0d, 0.6), box(32.04, 0.15, 32.04), { x: cx, y: top + socket + 3, z: cz });
  // The 10 µF and 100 nF supply capacitors and the 10 kΩ current-set resistor.
  const elec = cylinderY(2.5, 5.4, 40);
  elec.translate(cx + 20.5, top, cz - 6);
  kit.add(plastic(0x1a2c6c, 0.35), elec);
  const can = cylinderY(2.1, 0.04, 40);
  can.translate(cx + 20.5, top + 5.4, cz - 6);
  kit.add(brushed(0xc9cdd2, 0.3), can);
  chips(
    kit,
    [
      [cx + 20.5, cz + 2, '0805', 'c', true],
      [cx - 20.5, cz - 4, '0805', 'r', true],
    ],
    top,
  );
  kit.into(g, cache, key, 'body');
  pinsDown(g, cache, key, def, top + 0.9);
  const print = boardPrint(
    key,
    def,
    { ...board, y: top },
    {
      size: 0.9,
      to: (_x, i) => [cx - 6 + (i % 5) * 3, cz - 4],
      parts: [[cx, cz, 32, 32]],
      extra: (pen) => {
        pen.text('IN', cx - 21, cz + 8, 1.4);
        pen.text('OUT', cx + 21, cz + 8, 1.4);
        pen.text('C1', cx + 20.5, cz - 1, 0.9);
        pen.text('R1', cx - 20.5, cz - 1, 0.9);
      },
    },
  );
  if (print) g.add(print);
  const side = packageMarking(
    'max7219:1088as',
    ['1088AS', lotCode('1088AS').date],
    { w: 12, d: 3.2 },
    { x: cx, y: top + socket + 5.4, z: cz + 16.02 },
    { facing: 'front', colour: '#8a8a8e' },
  );
  if (side) g.add(side);
  const pixels = { w: 8 * MATRIX_DOT, h: 8 * MATRIX_DOT };
  const r = MATRIX_DOT * 0.4;
  const idle = idleImage(pixels.w, pixels.h, (x, y) => {
    const dx = (x % MATRIX_DOT) + 0.5 - MATRIX_DOT / 2;
    const dy = (y % MATRIX_DOT) + 0.5 - MATRIX_DOT / 2;
    return dx * dx + dy * dy <= r * r ? MATRIX_OFF : MATRIX_BG;
  });
  g.add(
    screenPlane(cache, key, {
      w: 32,
      d: 32,
      x: cx,
      z: cz,
      y: top + socket + 8.01,
      pixels,
      dark: MATRIX_BG,
      idle,
    }),
  );
  return g;
};

type Stroke = readonly [number, number, number, number];
/**
 * Segment shapes in a 20 × 32 cell, the same as the segment panels draw
 * their frames with (`segmentBitmap` in sim/panels.ts), so the unlit
 * segments sit where the lit ones will.
 */
const SEVEN: readonly Stroke[] = [
  [5, 3, 15, 3],
  [16, 4, 15.5, 14.5],
  [15.5, 17.5, 15, 28],
  [4, 29, 14, 29],
  [4.5, 17.5, 4, 28],
  [5, 4, 4.5, 14.5],
  [5, 16, 15, 16],
];
const FOURTEEN: readonly Stroke[] = [
  ...SEVEN.slice(0, 6),
  [5, 16, 10, 16],
  [10, 16, 15, 16],
  [5.5, 4.5, 9, 14.5],
  [10, 4, 10, 14.5],
  [14.5, 4.5, 11, 14.5],
  [9, 17.5, 5.5, 27.5],
  [10, 17.5, 10, 28],
  [11, 17.5, 14.5, 27.5],
];
const SEGMENT_BG = 0x0d0d0f;
const SEGMENT_OFF = 0x2a0b09;

/** The unlit segments of four characters (and a colon after the second), as the panels draw them. */
function segmentIdle(
  strokes: readonly Stroke[],
  colon: boolean,
): { w: number; h: number; idle: Uint8Array } {
  const cell = 24;
  const scale = 2;
  const w = (4 * cell + (colon ? 8 : 0)) * scale;
  const h = 32 * scale;
  const near = (px: number, py: number, [x0, y0, x1, y1]: Stroke) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const t = Math.max(
      0,
      Math.min(1, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1)),
    );
    return Math.hypot(px - (x0 + t * dx), py - (y0 + t * dy));
  };
  const idle = idleImage(w, h, (x, y) => {
    let lx = x / scale;
    const ly = y / scale;
    if (colon && lx >= 2 * cell) {
      if (lx < 2 * cell + 8) {
        const ccx = 2 * cell + 4;
        return [11, 21].some((cy) => (lx - ccx) ** 2 + (ly - cy) ** 2 <= 2.2 ** 2)
          ? SEGMENT_OFF
          : SEGMENT_BG;
      }
      lx -= 8;
    }
    const i = Math.floor(lx / cell);
    if (i >= 4) return SEGMENT_BG;
    const sx = lx - i * cell + 2 + (ly - 16) * 0.12;
    if (strokes.some((s) => near(sx, ly, s) <= 1.4)) return SEGMENT_OFF;
    return (sx - 18.5) ** 2 + (ly - 29) ** 2 <= 1.6 ** 2 ? SEGMENT_OFF : SEGMENT_BG;
  });
  return { w, h, idle };
}

/**
 * A TM1637 4-digit module (a 42 × 24 mm blue board, a 0.36" 30 × 14 × 7.2 mm
 * display with a colon) or an HT16K33 14-segment backpack (51 × 28 mm, two
 * 0.54" dual-character displays 25 × 21 × 7 mm): the displays' black faces
 * with their unlit segments, the driver chip on the board's back.
 */
export const segmentModuleBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const alpha = def.geometry.params?.style === 'alphanumeric';
  const span = (def.pins.length - 1) * P;
  const board = alpha
    ? { w: 51, d: 28, cx: span / 2 + 10, cz: 28 / 2 - 2.5, colour: 0x111214 }
    : { w: 42, d: 24, cx: span / 2 + 8, cz: 24 / 2 - 2.5, colour: 0x163c93 };
  const face = alpha ? { w: 25, d: 21, h: 7, n: 2 } : { w: 30, d: 14, h: 7.2, n: 1 };
  const fz = alpha ? board.cz + 3.5 : board.cz + 1.5;
  const fx = alpha ? board.cx : board.cx + 3;
  const key = `segments:${alpha ? 'alpha' : 'tm1637'}`;
  const kit = new Kit();
  const top = flatBoard(kit, def, { ...board, holes: alpha ? 0 : 2.2, hole: 1.1 });
  for (let i = 0; i < face.n; i++) {
    const x = fx + (i - (face.n - 1) / 2) * face.w;
    kit.add(plastic(0x2b2b2e, 0.5), roundedBox(face.w - 0.1, face.h - 0.3, face.d, 0.25, 0.1), {
      x,
      y: top,
      z: fz,
    });
    kit.add(moulded(0x101012, 0.35), box(face.w - 0.3, 0.3, face.d - 0.2), {
      x,
      y: top + face.h - 0.3,
      z: fz,
    });
  }
  kit.into(g, cache, key, 'body');
  // The driver on the board's back.
  const back = new Kit();
  gullPackage(
    back,
    alpha
      ? { w: 17.9, d: 7.5, h: 2.35, alongX: 14, pitch: 1.27 }
      : { w: 12.8, d: 7.5, h: 2.35, alongX: 10, pitch: 1.27 },
    // Turned over with the board's back: z runs the other way.
    { x: fx, y: 0, z: -fz },
  );
  const underside = new Group();
  underside.rotation.x = Math.PI;
  underside.position.y = HEADER;
  back.into(underside, cache, `${key}:back`, 'chip');
  g.add(underside);
  pinsDown(g, cache, key, def, top + 0.9);
  const print = boardPrint(
    key,
    def,
    { ...board, y: top },
    {
      to: (_x, i) => [fx - (face.n * face.w) / 2 + 2 + i * 2.2, fz - face.d / 2 + 1.5],
      parts: [[fx, fz, face.n * face.w, face.d]],
      vias: alpha ? 6 : 8,
      extra: (pen) => pen.outline(span / 2, 0, def.pins.length * P + 0.25, 2.8),
    },
  );
  if (print) g.add(print);
  const strokes = segmentIdle(alpha ? FOURTEEN : SEVEN, !alpha);
  const plane = alpha ? { w: 48, d: 16 } : { w: 29, d: 11 };
  g.add(
    screenPlane(cache, key, {
      ...plane,
      x: fx,
      z: fz,
      y: top + face.h + 0.01,
      pixels: { w: strokes.w, h: strokes.h },
      dark: SEGMENT_BG,
      idle: strokes.idle,
    }),
  );
  return g;
};

// ---------------------------------------------------------------------------
// Addressable RGB LEDs (#233)
// ---------------------------------------------------------------------------

/** An unlit 5050 LED's die, and the halo radius (mm). */
const DIE_OFF = 0x3a3428;
const HALO = 4.5;
/** A 60-per-metre strip's LED pitch (mm). */
const STRIP_PITCH = 1000 / 60;

/** Where each LED of the chain sits (in chain order) on the part. */
function ledSpots(def: ComponentDefinition, settings: Settings): { x: number; z: number }[] {
  const kind = def.geometry.kind;
  if (kind === 'ledRing') {
    const count = Number(def.geometry.params?.count ?? 12);
    const { r } = ringOf(count);
    const cz = r + 6;
    return Array.from({ length: count }, (_, i) => {
      // LED 0 at the bottom (nearest the header), going round clockwise seen from above.
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / count;
      return { x: 1.5 * P + r * Math.cos(a), z: cz - r * Math.sin(a) };
    });
  }
  if (kind === 'ledStrip') {
    const count = Math.max(8, Math.min(60, Math.round(Number(settings.length ?? 8))));
    return Array.from({ length: count }, (_, i) => ({ x: 4 * P + 8 + i * STRIP_PITCH, z: 0 }));
  }
  const serpentine = (settings.order ?? 'serpentine') === 'serpentine';
  return Array.from({ length: 64 }, (_, i) => {
    const row = Math.floor(i / 8);
    const c = i % 8;
    const col = serpentine && row % 2 === 1 ? 7 - c : c;
    return { x: 1.5 * P - 28 + col * 8, z: 8 + row * 8 };
  });
}

/**
 * A chain of WS2812B-style LEDs: the ring, strip or panel board with its
 * copper, each 5050 LED (frame, cup, resin, terminals) and its 100 nF
 * capacitor, and the dies and their glow.
 */
export const ledChainBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const kind = def.geometry.kind;
  const spots = ledSpots(def, settings);
  const key = `${def.id}:${spots.length}:${String(settings.order ?? '')}`;
  const kit = new Kit();
  const top = HEADER + PCB;
  // Plain boards carrying many LEDs draw each one with fewer triangles.
  const lite = kind === 'ledMatrix' || spots.length > 24;
  headerSpacers(
    kit,
    def.pins.map((p) => [p.offset.x * P, p.offset.z * P] as const),
    HEADER,
  );
  for (const p of def.pins) solderJoint(kit, p.offset.x * P, 0, top);
  const tab = { w: 4 * P + 3, d: 6, x: 1.5 * P, z: kind === 'ledStrip' ? 0 : 1.2 };
  modulePcb(
    kit,
    { w: tab.w, d: tab.d, h: PCB, colour: 0x111214 },
    { x: tab.x, y: HEADER, z: tab.z },
  );
  let print: Object3D | null = null;
  if (kind === 'ledRing') {
    const ring = ringOf(spots.length);
    const cz = ring.r + 6;
    ringBoard(kit, ring, { x: 1.5 * P, y: HEADER, z: cz });
    spots.forEach((s, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / spots.length;
      ws2812b(kit, { x: s.x, y: top, z: s.z, turn: a }, lite);
      // The LED's capacitor, between it and the next one round the ring.
      const b = a + Math.PI / spots.length;
      chip(kit, '0402', 'c', {
        x: 1.5 * P + ring.r * Math.cos(b),
        y: top,
        z: cz - ring.r * Math.sin(b),
        turn: b,
      });
    });
    print = ringPrint(def, ring, cz, top);
  } else if (kind === 'ledStrip') {
    const pitch = STRIP_PITCH;
    const length = spots.length * pitch + 4;
    const x0 = 4 * P + 2;
    kit.add(plastic(0xf3f3ee, 0.5), box(length, 0.3, 10), {
      x: x0 + length / 2,
      y: top - 0.3,
      z: 0,
    });
    // The power and ground copper along the edges, faint through the white mask.
    for (const z of [-3.6, 3.6])
      kit.add(plastic(0xe6dcc2, 0.5), box(length - 1, 0.01, 1.6), {
        x: x0 + length / 2,
        y: top,
        z,
      });
    for (const [i, s] of spots.entries()) {
      ws2812b(kit, { x: s.x, y: top, z: s.z }, lite);
      chipStrip(kit, s.x + 4.4, top, 0);
      // The cut between LEDs: copper pads either side of a cut line and an arrow along the data.
      const cut = s.x + pitch / 2;
      if (i < spots.length - 1) {
        for (const dz of [-3, 0, 3])
          for (const dx of [-1.1, 1.1])
            kit.add(goldPlate(), box(1.6, 0.04, 2), { x: cut + dx, y: top, z: dz });
        kit.add(moulded(0x1a1a1c, 0.6), box(0.15, 0.02, 10), { x: cut, y: top, z: 0 });
      }
      kit.add(moulded(0x1a1a1c, 0.6), arrow(), { x: s.x - 4.6, y: top, z: 3.9 });
    }
  } else {
    const panel = { w: 65, d: 65, cx: 1.5 * P, cz: 34.5 };
    modulePcb(
      kit,
      { w: panel.w, d: panel.d, h: PCB, r: 1.5, colour: 0x111214 },
      { x: panel.cx, y: HEADER, z: panel.cz },
    );
    for (const s of spots) {
      ws2812b(kit, { x: s.x, y: top, z: s.z }, true);
      chipStrip(kit, s.x + 3.4, top, s.z + 1.6, true);
    }
    // The chain's data runs LED to LED in the order the Setting gives.
    const chain = spots.map((s) => [s.x, s.z] as const);
    print = boardArt(
      {
        key: def.id,
        ...panel,
        y: top,
        mask: 0x111214,
        nets: [chain],
        parts: spots.map((s) => [s.x, s.z, 5.4, 5.4] as const),
        vias: 30,
        width: 0.3,
      },
      (pen) => {
        pen.text('DIN', 1.5 * P - 28, 3.4, 1);
        pen.text('8x8 WS2812B', 1.5 * P + 20, panel.cz + panel.d / 2 - 2, 1.1);
      },
    );
  }
  kit.into(g, cache, key, 'body');
  pinsDown(g, cache, def.id, def, top + 0.9);
  const names = pcbPrint(
    def.id,
    { w: tab.w, d: tab.d },
    { x: tab.x, y: top + 0.014, z: tab.z },
    (ctx, mm) => {
      for (const p of def.pins) silkText(ctx, mm, p.name, p.offset.x * P + 1.5, 4.4, 0.9);
    },
  );
  if (names) g.add(names);
  if (print) g.add(print);
  // The dies and their glow: one instanced mesh each, a colour per LED.
  const dieGeo = cache.part('led:dies', () => ws2812bDies());
  const dies = new InstancedMesh(dieGeo, new MeshBasicNodeMaterial(), spots.length);
  dies.name = 'led-dies';
  const haloGeo = cache.part('led:halo', () => {
    const geo = new CircleGeometry(HALO, 24);
    geo.rotateX(-Math.PI / 2);
    return geo;
  });
  const haloMaterial = new MeshBasicNodeMaterial();
  haloMaterial.transparent = true;
  haloMaterial.blending = AdditiveBlending;
  haloMaterial.depthWrite = false;
  const halos = new InstancedMesh(haloGeo, haloMaterial, spots.length);
  halos.name = 'led-halos';
  halos.userData.effect = true;
  halos.renderOrder = 3;
  halos.castShadow = false;
  const m = new Matrix4();
  const off = new Color(DIE_OFF);
  const black = new Color(0);
  spots.forEach((s, i) => {
    dies.setMatrixAt(i, m.makeTranslation(s.x, top + WS2812B.h - 0.4, s.z));
    dies.setColorAt(i, off);
    halos.setMatrixAt(i, m.makeTranslation(s.x, top + 1.75, s.z));
    halos.setColorAt(i, black);
  });
  dies.castShadow = false;
  g.add(dies, halos);
  return g;
};

/** The flat arrow printed along a strip, pointing the way the data runs (+x). */
function arrow(): BufferGeometry {
  const s = new Shape();
  s.moveTo(-1.2, -0.25);
  s.lineTo(0.4, -0.25);
  s.lineTo(0.4, -0.6);
  s.lineTo(1.2, 0);
  s.lineTo(0.4, 0.6);
  s.lineTo(0.4, 0.25);
  s.lineTo(-1.2, 0.25);
  s.closePath();
  const geo = new ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/** A 0603 capacitor across z at (x, z): plain boxes, for boards with dozens of them. */
function chipStrip(kit: Kit, x: number, y: number, z: number, lite = false): void {
  if (!lite) {
    chip(kit, '0603', 'c', { x, y, z, turn: Math.PI / 2 });
    return;
  }
  kit.add(ceramic(0xa88d66), box(0.8, 0.43, 0.9), { x, y, z });
  for (const s of [-1, 1]) kit.add(tin(), box(0.8, 0.45, 0.35), { x, y, z: z + s * 0.62 });
}

/** A ring board's centre radius and width (mm): 12 LEDs 37 × 23.3 mm, 16 LEDs 44.5 × 31.7. */
function ringOf(count: number): { r: number; w: number } {
  return count === 12 ? { r: 15.08, w: 6.85 } : { r: 19.05, w: 6.4 };
}

/** An annulus of board: mask top and bottom over the glass-fibre core, edges round. */
function ringBoard(
  kit: Kit,
  ring: { r: number; w: number },
  at: { x: number; y: number; z: number },
): void {
  const annulus = (h: number, inset: number) => {
    const s = new Shape();
    s.absarc(0, 0, ring.r + ring.w / 2 - inset, 0, Math.PI * 2, false);
    const hole = new Path();
    hole.absarc(0, 0, ring.r - ring.w / 2 + inset, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const geo = new ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 48 });
    geo.rotateX(-Math.PI / 2);
    return geo;
  };
  const skin = 0.05;
  const core = annulus(PCB - 2 * skin + 0.02, 0.02);
  core.translate(at.x, at.y + skin - 0.01, at.z);
  kit.add(fibreglass(), core);
  for (const y of [0, PCB - skin]) {
    const layer = annulus(skin, 0);
    layer.translate(at.x, at.y + y, at.z);
    kit.add(solderMask(0x111214), layer);
  }
}

/** A ring's copper: the supply rings either side of the LEDs, the data hops between them, and vias. */
function ringPrint(
  def: ComponentDefinition,
  ring: { r: number; w: number },
  cz: number,
  top: number,
): Object3D | null {
  const outer = ring.r + ring.w / 2;
  const size = 2 * outer;
  const cx = 1.5 * P;
  const count = Number(def.geometry.params?.count ?? 12);
  return pcbPrint(
    `ring:${count}`,
    { w: size, d: size },
    { x: cx, y: top + 0.012, z: cz },
    (ctx, mm) => {
      const c = mm(outer);
      const trace = traceColour(0x111214, 0.3);
      ctx.strokeStyle = trace;
      ctx.lineWidth = mm(0.5);
      for (const r of [ring.r - ring.w / 2 + 0.7, ring.r + ring.w / 2 - 0.7]) {
        ctx.beginPath();
        ctx.arc(c, c, mm(r), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.lineWidth = mm(0.25);
      for (let i = 0; i < count; i++) {
        // Canvas angles run clockwise seen from above, as the LEDs go.
        const a = Math.PI / 2 + (i * 2 * Math.PI) / count;
        ctx.beginPath();
        ctx.arc(c, c, mm(ring.r + 1.6), a + 0.12, a + (2 * Math.PI) / count - 0.12);
        ctx.stroke();
        for (const r of [ring.r - ring.w / 2 + 0.7, ring.r + ring.w / 2 - 0.7]) {
          const v = a + Math.PI / count + 0.18;
          ctx.fillStyle = traceColour(0x111214, 0.4);
          ctx.beginPath();
          ctx.arc(c + mm(r * Math.cos(v)), c + mm(r * Math.sin(v)), mm(0.4), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(10, 10, 12, 0.6)';
          ctx.beginPath();
          ctx.arc(c + mm(r * Math.cos(v)), c + mm(r * Math.sin(v)), mm(0.17), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Each LED's number in silkscreen, just outside it.
      for (let i = 0; i < count; i++) {
        const a = Math.PI / 2 - (i * 2 * Math.PI) / count - (Math.PI / count) * 0.62;
        silkText(
          ctx,
          mm,
          String(i + 1),
          outer + (ring.r + 2.2) * Math.cos(a),
          outer + (ring.r + 2.2) * Math.sin(a),
          0.75,
        );
      }
    },
  );
}

/** Each placed chain's own LED colours (a clone of the template shares them until then). */
const owned = new WeakSet<InstancedMesh>();
const shownLeds = new WeakMap<Object3D, string>();

/** A colour as the die shows it: its hue at least half bright, so dim LEDs still read. */
function dieColour(c: number, out: Color): Color {
  const r = (c >> 16) & 0xff;
  const g = (c >> 8) & 0xff;
  const b = c & 0xff;
  const peak = Math.max(r, g, b);
  if (peak === 0) return out.setHex(DIE_OFF);
  const k = 0.5 + (0.5 * peak) / 255;
  return out.setRGB((r / peak) * k, (g / peak) * k, (b / peak) * k);
}

/**
 * Shows a chain's colours (null: dark, the Run reset) on its dies and halos.
 * Returns true if anything changed.
 */
export function applyLeds(object: Object3D, colours: readonly number[] | null): boolean {
  const dies = object.getObjectByName('led-dies');
  const halos = object.getObjectByName('led-halos');
  if (!(dies instanceof InstancedMesh) || !(halos instanceof InstancedMesh)) return false;
  const key = colours === null ? '' : colours.join(',');
  if ((shownLeds.get(object) ?? '') === key) return false;
  shownLeds.set(object, key);
  for (const mesh of [dies, halos]) {
    if (owned.has(mesh) || !mesh.instanceColor) continue;
    mesh.instanceColor = new InstancedBufferAttribute(
      new Float32Array(mesh.instanceColor.array),
      3,
    );
    owned.add(mesh);
  }
  const c = new Color();
  for (let i = 0; i < dies.count; i++) {
    const colour = colours?.[i] ?? 0;
    dies.setColorAt(i, dieColour(colour, c));
    // The glow follows the real brightness.
    halos.setColorAt(
      i,
      c
        .setRGB(((colour >> 16) & 0xff) / 255, ((colour >> 8) & 0xff) / 255, (colour & 0xff) / 255)
        .multiplyScalar(0.8),
    );
  }
  dies.instanceColor!.needsUpdate = true;
  halos.instanceColor!.needsUpdate = true;
  return true;
}

/** What a chain shows now: '' when dark, else its colours (test hook). */
export function ledsShown(object: Object3D): string | null {
  return object.getObjectByName('led-dies') ? (shownLeds.get(object) ?? '') : null;
}

export const SCREEN_BUILDERS: Readonly<Record<string, Builder>> = {
  characterLcd: characterLcdBuilder,
  oledModule: oledModuleBuilder,
  nokiaLcd: nokiaLcdBuilder,
  tftModule: tftModuleBuilder,
  epaperModule: epaperModuleBuilder,
  max7219Module: max7219ModuleBuilder,
  segmentModule: segmentModuleBuilder,
  ledRing: ledChainBuilder,
  ledStrip: ledChainBuilder,
  ledMatrix: ledChainBuilder,
};

/**
 * Where a press on a touch screen lands, as its touch Stimuli (#254): X runs
 * left to right and Y top to bottom across the screen, 0 to 4095 as the
 * touch controller reads them. `uv` is the hit on the `screen-pixels` mesh.
 */
export function touchAt(uv: { readonly x: number; readonly y: number }): {
  touchX: number;
  touchY: number;
} {
  const scale = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 4095);
  return { touchX: scale(uv.x), touchY: scale(1 - uv.y) };
}
