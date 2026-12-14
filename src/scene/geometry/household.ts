import {
  CatmullRomCurve3,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  MeshPhysicalNodeMaterial,
  MeshStandardNodeMaterial,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  SplineCurve,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
import { float, materialColor, mx_noise_float, positionLocal, vec3 } from 'three/tsl';
import {
  PITCH_MM as P,
  TERMINAL_HEIGHT,
  type ComponentDefinition,
  type PinDefinition,
  type Settings,
} from '../../model';
import {
  brushed,
  cavity,
  ceramic,
  metal,
  moulded,
  nickel,
  plastic,
  printed,
  translucent,
} from '../materials';
import type { GeometryCache } from './cache';
import { box, canvasTexture, cylinderX, cylinderY, mesh } from './helpers';
import {
  ceilingRoseFitting,
  contactorFitting,
  fusedSpurFitting,
  immersionFitting,
  lampBulb,
  shaverFitting,
  smokeAlarmFitting,
  usbSocketFitting,
} from './household-fittings';
import {
  Kit,
  UK_FITTING,
  cushion,
  dinDevice,
  dinRail,
  frontPlate,
  lotCode,
  mergeGeometries,
  offset,
  pattress,
  plug13A,
  rocker,
  roundedBox,
  screw,
  screwDrive,
  screwHead,
  socketApertures,
  type Place,
} from './parts';

/**
 * 3D models for the household wiring Components (#192–#198, #202; ADR-0067,
 * ADR-0101). Each is a trainer-board fitting: a white laminated board on the
 * Bench with a row of screw terminal blocks along its front edge, one per
 * Pin, where Wire ends land, and the real accessory mounted behind them at
 * its real size. Terminal blocks for live, neutral and earth are moulded
 * brown, blue and green-and-yellow, and every terminal is printed with its
 * name on the board and named in the UI, so colour is never the only cue.
 *
 * The accessories are UK ones to their standards (sizes in `UK_FITTING`): an
 * 86 × 86 mm switch plate on its pattress box, a BS 1363 socket and plug, a
 * B22 batten lamp holder with the lamp its `bulb` Setting names, DIN-rail
 * breakers in a consumer unit, an EI-cored mains transformer, a meter with its
 * sealed terminal cover; and #291's fittings (household-fittings.ts): a smoke
 * alarm, a fused spur, a USB socket, a ceiling rose, a contactor, an immersion
 * heater and a shaver socket.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

export { TERMINAL_HEIGHT };

const BODY_WHITE = 0xf1efe9;
const BRASS = 0xd2ab55;
const COPPER = 0xb8682c;

/** The trainer board's top (mm): the terminal blocks and fittings stand on it. */
export const BOARD_TOP = 2.6;
/** A terminal block's depth along z (mm), and its moulded top. */
export const BLOCK_D = 8;
const BLOCK_TOP = 5;
/** The terminal screw's head: an M3.5 combination head, its top at TERMINAL_HEIGHT. */
const HEAD_H = 0.8;

// ---------------------------------------------------------------------------
// Finishes and shared pieces (also used by household-power.ts)
// ---------------------------------------------------------------------------

const finishes = new Map<string, Material>();

/**
 * Glossy moulded plastic, as on wiring accessories (urea or polycarbonate):
 * a clear sheen over the colour that picks up the studio's highlights.
 */
export function gloss(hex: number, roughness = 0.3): Material {
  const key = `household:gloss:${hex}:${roughness}`;
  let m = finishes.get(key);
  if (!m) {
    const p = new MeshPhysicalNodeMaterial();
    p.color.setHex(hex);
    p.roughness = roughness;
    p.metalness = 0;
    p.clearcoat = 0.6;
    p.clearcoatRoughness = 0.22;
    p.name = key;
    m = p;
    finishes.set(key, m);
  }
  return m;
}

/**
 * Satin stainless steel (an appliance's case, a float switch's stem): light,
 * with fine brushing streaks along x.
 */
export function steel(hex = 0xd3d6da): Material {
  const key = `household:steel:${hex}`;
  let m = finishes.get(key);
  if (!m) {
    const s = new MeshStandardNodeMaterial();
    const streak = mx_noise_float(positionLocal.mul(vec3(0.1, 12, 12)));
    s.color.setHex(hex);
    s.colorNode = materialColor.add(streak.mul(0.03));
    s.roughnessNode = float(0.32).add(streak.mul(0.08));
    s.metalness = 0.65;
    s.name = key;
    m = s;
    finishes.set(key, m);
  }
  return m;
}

/** Brass of a screw terminal. */
export const brass = (): Material => metal(BRASS, 0.24);

/** Enamelled copper winding wire. */
const copperWire = (): Material => metal(COPPER, 0.3);

/** The white of wiring accessories, and the board's satin melamine. */
export const accessory = (): Material => gloss(BODY_WHITE, 0.28);
const boardFace = (): Material => plastic(0xf3f2ee, 0.48);

/**
 * One half of a slotted screw head's top, the half on +z, `gap` mm from the
 * slot's centre line, standing on y = 0 and `h` tall.
 */
function headHalf(r: number, h: number, gap: number): BufferGeometry {
  const a = Math.asin(Math.min(0.95, gap / r));
  const shape = new Shape();
  shape.absarc(0, 0, r, a, Math.PI - a, false);
  shape.closePath();
  const b = Math.min(0.08, h / 3);
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(0.01, h - 2 * b),
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b * 0.5,
    bevelSegments: 2,
    curveSegments: 18,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, b, 0);
  return g;
}

/**
 * A cheese-head screw with a real slot across it (along x), its top at y = h:
 * a full disc up to the slot's floor, then two half discs either side of the
 * slot (force-sensors.ts uses it for its terminal screws).
 */
export function slottedHead(r: number, h: number, slot = 0.5): BufferGeometry {
  const floor = h * 0.45;
  const lower = cylinderY(r, floor, 24);
  const north = headHalf(r - 0.04, h - floor, slot / 2);
  north.translate(0, floor, 0);
  const south = headHalf(r - 0.04, h - floor, slot / 2);
  south.rotateY(Math.PI);
  south.translate(0, floor, 0);
  return mergeGeometries([lower, north, south]);
}

/**
 * A canvas-painted plane: flat (facing up) at `at`, or with `vertical` facing
 * +z. Null without a DOM (unit tests).
 */
export function decal(
  key: string,
  size: { readonly w: number; readonly h: number },
  at: { readonly x: number; readonly y: number; readonly z: number },
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options: { readonly vertical?: boolean; readonly tilt?: number; readonly turn?: number } = {},
): Object3D | null {
  const scale = Math.min(64, 2048 / Math.max(size.w, size.h));
  const w = Math.round(size.w * scale);
  const h = Math.round(size.h * scale);
  const tex = canvasTexture(w, h, (ctx) => {
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(size.w, size.h);
  if (!options.vertical) geo.rotateX(-Math.PI / 2);
  if (options.tilt) geo.rotateX(options.tilt);
  if (options.turn) geo.rotateY(options.turn);
  geo.translate(at.x, at.y, at.z);
  const label = mesh(geo, printed(tex, `decal:${key}`), 'marking');
  label.castShadow = false;
  label.renderOrder = 1;
  return label;
}

/** Text centred on a canvas, in a font `px` tall. */
export function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  px: number,
  fill: string,
  weight = 600,
): void {
  ctx.fillStyle = fill;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${Math.round(px)}px "Inter", system-ui, sans-serif`;
  ctx.fillText(s, x, y);
}

/** A black-edged yellow warning triangle with a lightning flash, `s` px tall, centred at (cx, cy). */
export function shockTriangle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy - s / 2);
  ctx.lineTo(cx + s * 0.58, cy + s / 2);
  ctx.lineTo(cx - s * 0.58, cy + s / 2);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.fillStyle = '#f3c614';
  ctx.fill();
  ctx.lineWidth = s * 0.08;
  ctx.strokeStyle = '#111';
  ctx.stroke();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  const u = s / 10;
  const y = cy + s * 0.1;
  ctx.moveTo(cx + u * 0.9, y - u * 3.2);
  ctx.lineTo(cx - u * 1.4, y + u * 0.5);
  ctx.lineTo(cx + u * 0.1, y + u * 0.3);
  ctx.lineTo(cx - u * 0.9, y + u * 3);
  ctx.lineTo(cx + u * 1.6, y - u * 0.7);
  ctx.lineTo(cx + u * 0.1, y - u * 0.5);
  ctx.closePath();
  ctx.fill();
}

// ---------------------------------------------------------------------------
// The trainer board and its terminal blocks
// ---------------------------------------------------------------------------

/** What a terminal carries: its block's colour. */
export type Role = 'live' | 'neutral' | 'earth' | 'positive' | 'negative' | null;

/** Which conductor a household Pin carries, from its id (L, N, E and their variants). */
function conductor(pinId: string): Role {
  const tail = pinId.replace(/^(pin|out\d?)/, '').replace(/\d+$/, '');
  if (/^L(in|out)?$/.test(tail) || tail === 'P1') return 'live';
  if (/^N(in|out)?$/.test(tail) || tail === 'P2') return 'neutral';
  if (/^E(in|out)?$/.test(tail)) return 'earth';
  // A ceiling rose's switched live is a live conductor (brown, sleeved in the real thing).
  if (tail === 'SL') return 'live';
  // A USB socket's extra-low-voltage output.
  if (pinId === 'usb5v') return 'positive';
  if (pinId === 'usbGnd') return 'negative';
  return null;
}

const BLOCK: Readonly<Record<string, number>> = {
  live: 0x74482a,
  neutral: 0x2a5bb4,
  earth: 0x3e8e3b,
  positive: 0xc42b25,
  negative: 0x1c1c1f,
  none: 0xbfc2c5,
};

/** A terminal block's moulded polyamide. */
const blockFinish = (role: Role): Material =>
  role === 'negative' ? moulded(BLOCK.negative!, 0.5) : plastic(BLOCK[role ?? 'none']!, 0.5);

interface Extent {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export function extent(def: ComponentDefinition): Extent {
  const xs = def.pins.map((p) => p.offset.x * P);
  const zs = def.pins.map((p) => p.offset.z * P);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minZ: Math.min(...zs),
    maxZ: Math.max(...zs),
  };
}

/** The closest two Pins in a row (mm), which sets how wide a terminal block can be. */
function pitchOf(def: ComponentDefinition): number {
  let best = 3 * P;
  for (const a of def.pins)
    for (const b of def.pins)
      if (a !== b && a.offset.z === b.offset.z)
        best = Math.min(best, Math.abs(a.offset.x - b.offset.x) * P);
  return best;
}

/** Where a fitting stands behind the terminals: its centre on the board top. */
export interface Fitting {
  /** Its footprint (mm) and where its centre goes. */
  readonly w: number;
  readonly d: number;
  readonly at: Place;
}

/** A board's printed terminal names and any extra print, drawn in board millimetres. */
type BoardDraw = (
  ctx: CanvasRenderingContext2D,
  mm: (v: number) => number,
  toX: (x: number) => number,
  toZ: (z: number) => number,
) => void;

/**
 * The trainer board under a fitting: a white laminated board, its edge,
 * corner screws, a terminal block at every Pin (its brass screw named
 * `terminal:<pin>` for Wires to land on) with the terminals' names printed in
 * front, and the fitting's footprint behind them, `gap` mm back.
 */
export function trainerBoard(
  cache: GeometryCache,
  def: ComponentDefinition,
  key: string,
  options: {
    readonly fit: {
      readonly w: number;
      readonly d: number;
      readonly dx?: number;
      readonly gap?: number;
    };
    readonly role: (pin: PinDefinition, index: number) => Role;
    readonly label: (pin: PinDefinition, index: number) => string;
    readonly gap?: number;
    readonly print?: BoardDraw;
  },
): { readonly objects: Object3D[]; readonly fitting: Fitting } {
  const e = extent(def);
  const pitch = pitchOf(def);
  const bw = Math.min(6.6, pitch - 0.5);
  const gap = options.gap ?? options.fit.gap ?? 8;
  const cx = (e.minX + e.maxX) / 2;
  const fitZ = e.minZ - BLOCK_D / 2 - gap - options.fit.d / 2;
  const fitX = cx + (options.fit.dx ?? 0);
  const front = e.maxZ + BLOCK_D / 2 + 6.5;
  const back = fitZ - options.fit.d / 2 - 7;
  const left = Math.min(e.minX - bw / 2 - 7, fitX - options.fit.w / 2 - 7);
  const right = Math.max(e.maxX + bw / 2 + 7, fitX + options.fit.w / 2 + 7);
  const W = right - left;
  const D = front - back;
  const bx = (left + right) / 2;
  const bz = (front + back) / 2;

  const kit = new Kit();
  kit.add(boardFace(), cushion(W, BOARD_TOP - 0.4, D, 5, 0.7), { x: bx, y: 0.4, z: bz });
  // The board's dark edge band under its white face, and its corner fixing screws.
  kit.add(plastic(0x8d9095, 0.6), roundedBox(W - 0.3, 0.6, D - 0.3, 4.9, 0.15), {
    x: bx,
    y: 0,
    z: bz,
  });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      screw(
        kit,
        { r: 2.6, h: 1, style: 'pan', drive: 'pozi', finish: nickel() },
        { x: bx + sx * (W / 2 - 5), y: BOARD_TOP, z: bz + sz * (D / 2 - 5) },
      );

  const objects: Object3D[] = [];
  const yellow = plastic(0xe7c31c, 0.45);
  def.pins.forEach((pin, i) => {
    const x = pin.offset.x * P;
    const z = pin.offset.z * P;
    const role = options.role(pin, i);
    const finish = blockFinish(role);
    // The moulded block, its chamfered top and the well round the clamp.
    kit.add(finish, roundedBox(bw, BLOCK_TOP - BOARD_TOP, BLOCK_D, 0.7, 0.35), {
      x,
      y: BOARD_TOP,
      z,
    });
    if (role === 'earth')
      for (const sz of [-1, 1])
        kit.add(yellow, box(bw + 0.04, 2.1, 1.2), { x, y: BOARD_TOP + 0.1, z: z + sz * 2.6 });
    kit.add(cavity(), roundedBox(bw * 0.84, 0.05, bw * 0.84, 0.6, 0.01), {
      x,
      y: BLOCK_TOP - 0.02,
      z,
    });
    // The wire entry in the block's front face, the brass box clamp showing in it.
    kit.add(cavity(), roundedBox(bw * 0.56, 1.7, 0.05, 0.4, 0.01), {
      x,
      y: BOARD_TOP + 0.55,
      z: z + BLOCK_D / 2 + 0.01,
    });
    kit.add(brass(), box(bw * 0.46, 0.35, 0.05), {
      x,
      y: BOARD_TOP + 1.75,
      z: z + BLOCK_D / 2 + 0.02,
    });
    screwDrive(
      kit,
      { r: headR(bw), h: HEAD_H, style: 'cheese', drive: 'combi' },
      { x, y: TERMINAL_HEIGHT - HEAD_H, z },
    );
    // The clamp plate and the screw: one mesh per Pin, where its Wires land.
    objects.push(
      mesh(
        cache.part(`household:terminal:${bw}:${x}:${z}`, () => {
          const plate = roundedBox(bw * 0.74, 0.5, bw * 0.74, 0.5, 0.12);
          plate.translate(x, BLOCK_TOP - 0.3, z);
          const head = screwHead(headR(bw), HEAD_H, 'cheese');
          head.translate(x, TERMINAL_HEIGHT - HEAD_H, z);
          return mergeGeometries([plate, head]);
        }),
        brass(),
        `terminal:${pin.id}`,
      ),
    );
  });
  objects.push(...kit.meshes(cache, `household:board:${key}`, 'board'));

  const toX = (x: number) => x - left;
  const toZ = (z: number) => z - back;
  const print = decal(
    `household:board:${key}`,
    { w: W, h: D },
    { x: bx, y: BOARD_TOP + 0.012, z: bz },
    (ctx, pw) => {
      const s = pw / W;
      const mm = (v: number) => v * s;
      def.pins.forEach((pin, i) => {
        const x = pin.offset.x * P;
        const z = pin.offset.z * P;
        text(
          ctx,
          options.label(pin, i),
          mm(toX(x)),
          mm(toZ(z + BLOCK_D / 2 + 2.4)),
          mm(pitch < 6 ? 2 : 2.6),
          '#3b3d40',
          700,
        );
      });
      options.print?.(ctx, mm, toX, toZ);
    },
  );
  if (print) objects.push(print);
  return {
    objects,
    fitting: { w: options.fit.w, d: options.fit.d, at: { x: fitX, y: BOARD_TOP, z: fitZ } },
  };
}

/** The terminal screw's head radius for a block `bw` wide. */
const headR = (bw: number) => Math.min(2.3, bw * 0.36);

/** A terminal's printed name: L, N and E for its conductor, else its Pin's name. */
function terminalName(pin: PinDefinition): string {
  if (/^SL\d*$/.test(pin.id)) return 'SL';
  if (pin.id === 'usb5v') return '5V';
  if (pin.id === 'usbGnd') return '0V';
  const role = conductor(pin.id);
  if (role === 'live') return 'L';
  if (role === 'neutral') return 'N';
  if (role === 'earth') return 'E';
  return pin.name;
}

/**
 * A three-core flex from `from` (where it leaves a fitting, heading `dir`)
 * across the board to the backs of terminal blocks: a white PVC sheath, cut
 * back near the blocks, its brown, blue and green-and-yellow cores fanning out.
 */
export function flex(
  kit: Kit,
  from: Vector3,
  dir: Vector3,
  to: readonly { x: number; z: number; role: Role }[],
  sheath: Material,
  /** Each core's colour, in place of its role's (a control cable's cores). */
  cores?: readonly number[],
  radius = 3.4,
): void {
  const cx = to.reduce((a, t) => a + t.x, 0) / to.length;
  const z0 = Math.min(...to.map((t) => t.z)) - BLOCK_D / 2;
  const cut = new Vector3(cx, BOARD_TOP + radius, z0 - 9);
  const path = new CatmullRomCurve3([
    from,
    from.clone().add(dir.clone().multiplyScalar(10)),
    new Vector3((from.x + cut.x) / 2, BOARD_TOP + radius + 0.2, (from.z + cut.z) / 2),
    cut,
  ]);
  kit.add(sheath, new TubeGeometry(path, 64, radius, 20, false));
  kit.add(
    sheath,
    cylinderY(radius, 0.05, 20)
      .rotateX(Math.PI / 2)
      .translate(cut.x, cut.y, cut.z + 0.02),
  );
  const coreHex: Record<string, number> = {
    live: 0x7a4a26,
    neutral: 0x2f5fb3,
    earth: 0x3f9a3a,
    positive: 0xc42b25,
    negative: 0x1f1f22,
  };
  to.forEach((t, i) => {
    const sx =
      (i - (to.length - 1) / 2) * Math.min(1.6, (radius * 2 - 1) / Math.max(1, to.length - 1));
    const core = new CatmullRomCurve3([
      new Vector3(cut.x + sx, cut.y, cut.z - 0.5),
      new Vector3(cut.x + sx, cut.y, cut.z + 2.5),
      new Vector3((t.x + cut.x + sx) / 2, BOARD_TOP + 2.6, z0 - 3.5),
      new Vector3(t.x, BOARD_TOP + 1.6, z0 - 0.3),
    ]);
    const own = cores?.[i];
    kit.add(
      gloss(own ?? coreHex[t.role ?? 'earth'] ?? 0x3f9a3a, 0.35),
      new TubeGeometry(core, 24, Math.min(1.35, radius * 0.4), 12, false),
    );
    if (own === undefined && t.role === 'earth')
      // The yellow stripe along the top of the earth core.
      kit.add(
        gloss(0xe7c31c, 0.35),
        new TubeGeometry(core, 24, 0.7, 8, false).translate(0, 0.85, 0),
      );
  });
}

/**
 * A Kit that stands its pieces up: each piece, placed as usual (face up),
 * is tipped by `tilt` about x and then moved to `origin`, so a fitting built
 * lying face up (a socket, a switch) can go on a vertical panel facing +z.
 */
export class Tilted extends Kit {
  readonly #target: Kit;
  readonly #tilt: number;
  readonly #origin: Place;

  constructor(target: Kit, origin: Place, tilt = Math.PI / 2) {
    super();
    this.#target = target;
    this.#tilt = tilt;
    this.#origin = origin;
  }

  override add(material: Material, geometry: BufferGeometry, at: Place = {}): this {
    if (at.turn) geometry.rotateY(at.turn);
    geometry.translate(at.x ?? 0, at.y ?? 0, at.z ?? 0);
    geometry.rotateX(this.#tilt);
    if (this.#origin.turn) geometry.rotateY(this.#origin.turn);
    geometry.translate(this.#origin.x ?? 0, this.#origin.y ?? 0, this.#origin.z ?? 0);
    this.#target.add(material, geometry);
    return this;
  }
}

// ---------------------------------------------------------------------------
// The fittings
// ---------------------------------------------------------------------------

/** Each style's fitting footprint (mm), behind the terminals. */
const FIT: Readonly<Record<string, { w: number; d: number; dx?: number; gap?: number }>> = {
  mainsSupply: { w: 86, d: 86 },
  lampHolder: { w: 72, d: 72 },
  wallSwitch: { w: 86, d: 86 },
  dimmer: { w: 86, d: 86 },
  socket: { w: 86, d: 86 },
  plug: { w: 54, d: 74, gap: 26 },
  appliance: { w: 160, d: 100, gap: 26 },
  extensionLead: { w: 256, d: 140 },
  mcb: { w: 40, d: 92 },
  rcd: { w: 56, d: 92 },
  consumerUnit: { w: 196, d: 230 },
  transformer: { w: 84, d: 66 },
  electromagnet: { w: 92, d: 54 },
  fanMotor: { w: 170, d: 130 },
  floatSwitch: { w: 44, d: 44 },
  electricityMeter: { w: 132, d: 200 },
  smokeAlarm: { w: 122, d: 122 },
  fusedSpur: { w: 86, d: 86 },
  usbSocket: { w: 86, d: 86 },
  ceilingRose: { w: 88, d: 88 },
  contactor: { w: 72, d: 92 },
  immersionHeater: { w: 100, d: 340, gap: 10 },
  shaverSocket: { w: 146, d: 86 },
};

export const part = (cache: GeometryCache, key: string, make: () => BufferGeometry) =>
  cache.part(`household:${key}`, make);

/**
 * A switch plate on its pattress box (one-gang 86 × 86 mm, or `gangs` 2:
 * 146 × 86 mm with its lugs 120.6 mm apart): returns the plate's top height.
 */
export function plateOnBox(kit: Kit, at: Place, h = 8.5, gangs: 1 | 2 = 1): number {
  const w = gangs === 2 ? 146 : UK_FITTING.plate;
  pattress(kit, { w: w - 1, d: 85, h: UK_FITTING.pattress, finish: accessory() }, at);
  frontPlate(
    kit,
    { finish: accessory(), h, w, lugs: gangs === 2 ? 120.6 : UK_FITTING.lugs },
    offset(at, 0, UK_FITTING.pattress, 0),
  );
  return (at.y ?? 0) + UK_FITTING.pattress + h;
}

/** A pear-shaped (A60) bulb's outline, from the neck up, for a lathe: `radius` at its widest. */
export function bulbProfile(radius: number, neck: number): Vector2[] {
  const curve = new SplineCurve(
    [
      [neck, 0],
      [neck * 1.04, 0.25 * radius],
      [0.62 * radius, 0.55 * radius],
      [0.82 * radius, 0.9 * radius],
      [0.96 * radius, 1.2 * radius],
      [radius, 1.5 * radius],
      [0.96 * radius, 1.8 * radius],
      [0.84 * radius, 2.05 * radius],
      [0.62 * radius, 2.27 * radius],
      [0.34 * radius, 2.42 * radius],
      [0, 2.47 * radius],
    ].map(([r, y]) => new Vector2(r!, y!)),
  );
  const pts = curve.getPoints(48);
  pts[pts.length - 1] = new Vector2(0.001, 2.47 * radius);
  return pts;
}

/** A lathe from [radius, height] pairs. */
export function lathe(
  points: readonly (readonly [number, number])[],
  segments = 64,
): BufferGeometry {
  return new LatheGeometry(
    points.map(([r, y]) => new Vector2(Math.max(0.001, r), y)),
    segments,
  );
}

export interface Build {
  readonly cache: GeometryCache;
  readonly def: ComponentDefinition;
  readonly settings: Settings;
  readonly at: Place;
  /** Terminal positions and roles, for flex cords. */
  readonly pins: readonly { id: string; x: number; z: number; role: Role }[];
}

/** The fitting for each style, standing on the board at `b.at`. */
function fitting(style: string, b: Build): Object3D[] {
  const { cache, def, settings } = b;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const id = def.id;
  const kit = new Kit();
  const out: Object3D[] = [];
  const done = (name: string, variant = '') => [
    ...kit.meshes(cache, `household:${id}:${name}:${variant}`, name),
    ...out,
  ];
  switch (style) {
    case 'mainsSupply': {
      // A 20 A double-pole switch with its neon, as feeds a trainer board.
      const top = plateOnBox(kit, b.at);
      rocker(
        kit,
        { w: 24, d: 36, finish: accessory(), mark: gloss(0xc62a1e, 0.3) },
        { x, y: top, z: z + 6 },
      );
      kit.add(cavity(), roundedBox(9, 0.05, 5, 1, 0.01), { x, y: top - 0.01, z: z - 23 });
      out.push(
        mesh(
          part(cache, `${id}:neon`, () =>
            placed(roundedBox(8, 1, 4, 1, 0.45), x, top - 0.4, z - 23),
          ),
          gloss(0xd8281c, 0.12),
          'bolt',
        ),
      );
      const supply = String(settings.supply ?? '230V50Hz');
      const rating = supply === '120V60Hz' ? ['120 V ~', '60 Hz'] : ['230 V ~', '50 Hz'];
      const label = decal(
        `${id}:legend:${supply}`,
        { w: 30, h: 8 },
        { x: x + 20, y: top + 0.01, z: z + 33 },
        (ctx, w, h) => {
          text(ctx, 'DP 20 A', w * 0.3, h * 0.5, h * 0.42, '#8f8c85', 700);
          text(ctx, rating[0]!, w * 0.75, h * 0.32, h * 0.34, '#8f8c85', 700);
          text(ctx, rating[1]!, w * 0.75, h * 0.72, h * 0.3, '#8f8c85', 600);
        },
      );
      if (label) out.push(label);
      return done('switch');
    }
    case 'lampHolder': {
      // A B22 batten holder (base 70 mm across) and the lamp its `bulb` Setting names.
      const white = accessory();
      kit.add(
        white,
        lathe([
          [0, 0],
          [35, 0],
          [35, 3],
          [34.2, 6],
          [31.5, 10.5],
          [26, 14.5],
          [19, 17],
          [15.5, 18.5],
          [15, 19],
          [15, 40],
          [14, 40],
          [0, 40],
        ]),
        b.at,
      );
      // The shade ring screwed on the barrel, its grip ribs.
      kit.add(
        white,
        lathe([
          [0, 0],
          [18, 0],
          [18.5, 0.6],
          [18.5, 5.4],
          [18, 6],
          [0, 6],
        ]),
        offset(b.at, 0, 36, 0),
      );
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        kit.add(
          white,
          roundedBox(0.9, 4.6, 0.9, 0.3, 0.2),
          offset(b.at, Math.cos(a) * 18.5, 36.7, Math.sin(a) * 18.5),
        );
      }
      // Base fixing screws in their recesses.
      for (const sx of [-1, 1]) {
        kit.add(cavity(), cylinderY(3.2, 0.05, 32), offset(b.at, sx * 24, 9.4, 0));
        screw(
          kit,
          { r: 2.8, h: 0.9, style: 'pan', drive: 'slot', finish: nickel() },
          offset(b.at, sx * 24, 8.6, 0, Math.PI / 3),
        );
      }
      // The lamp the `bulb` Setting names, its B22 cap in the holder's 46 mm-high mouth.
      out.push(...lampBulb(b, kit, 46));
      return done('holder', String(settings.bulb ?? 'incandescent'));
    }
    case 'wallSwitch': {
      const way = String(def.geometry.params?.way ?? 'one');
      const top = plateOnBox(kit, b.at);
      const white = accessory();
      if (way === 'timerSwitch') {
        // An electronic time-lag switch: a large push button, its time-set pot and a locator LED.
        kit.add(
          white,
          lathe(
            [
              [0, 0],
              [13.6, 0],
              [13.6, 1.4],
              [0, 1.4],
            ],
            64,
          ),
          { x, y: top - 0.3, z: z + 4 },
        );
        kit.add(cavity(), cylinderY(12.9, 0.05, 64), { x, y: top + 1.1, z: z + 4 });
        kit.add(
          white,
          lathe(
            [
              [0, 0],
              [12.4, 0],
              [12.4, 1.6],
              [12, 2.6],
              [8, 3.2],
              [0, 3.3],
            ],
            64,
          ),
          { x, y: top + 0.6, z: z + 4 },
        );
        kit.add(cavity(), cylinderY(2.4, 0.05, 32), { x: x + 24, y: top - 0.02, z: z - 24 });
        screw(
          kit,
          { r: 2.1, h: 0.6, style: 'cheese', drive: 'slot', finish: plastic(0xd6d3cb, 0.5) },
          { x: x + 24, y: top - 0.5, z: z - 24, turn: 0.7 },
        );
        out.push(
          mesh(
            part(cache, `${id}:led`, () =>
              placed(cylinderY(1.2, 0.6, 24, 1), x, top - 0.1, z - 24),
            ),
            gloss(0x2fb34a, 0.15),
            'button',
          ),
        );
      } else if (way === 'pirSwitch') {
        // A PIR switch: the faceted Fresnel dome over the sensor, with TIME and LUX pots.
        out.push(
          mesh(
            part(cache, `${id}:sensor`, () => {
              const dome = new SphereGeometry(
                13,
                18,
                7,
                0,
                Math.PI * 2,
                0,
                Math.PI / 2,
              ).toNonIndexed();
              dome.scale(1, 0.78, 1);
              dome.computeVertexNormals();
              dome.translate(x, top + 0.8, z - 6);
              return dome;
            }),
            translucent(0xf4f2ec, 0.88),
            'lens',
          ),
        );
        kit.add(
          white,
          lathe(
            [
              [0, 0],
              [15.5, 0],
              [15.5, 0.8],
              [13.2, 1.1],
              [0, 1.1],
            ],
            64,
          ),
          { x, y: top - 0.3, z: z - 6 },
        );
        kit.add(moulded(0x2b2d31, 0.4), cylinderY(4.8, 2, 32), { x, y: top + 0.8, z: z - 6 });
        for (const sx of [-1, 1]) {
          kit.add(cavity(), cylinderY(2.4, 0.05, 32), { x: x + sx * 9, y: top - 0.02, z: z + 22 });
          screw(
            kit,
            { r: 2.1, h: 0.6, style: 'cheese', drive: 'slot', finish: plastic(0xd6d3cb, 0.5) },
            { x: x + sx * 9, y: top - 0.5, z: z + 22, turn: sx * 0.6 },
          );
        }
        const pots = decal(
          `${id}:pots`,
          { w: 34, h: 6 },
          { x, y: top + 0.01, z: z + 28.5 },
          (ctx, w, h) => {
            text(ctx, 'TIME', w * 0.24, h / 2, h * 0.5, '#9a978f', 700);
            text(ctx, 'LUX', w * 0.76, h / 2, h * 0.5, '#9a978f', 700);
          },
        );
        if (pots) out.push(pots);
      } else {
        rocker(kit, { w: 22, d: 34, finish: white }, { x, y: top, z });
        if (way !== 'one') {
          // Two-way and intermediate switches look the same from the front: a tiny moulded legend.
          const mark = decal(
            `${id}:way:${way}`,
            { w: 16, h: 4 },
            { x, y: top + 0.01, z: z + 25 },
            (ctx, w, h) =>
              text(ctx, way === 'two' ? '2 WAY' : 'INT', w / 2, h / 2, h * 0.62, '#aaa79f', 700),
          );
          if (mark) out.push(mark);
        }
      }
      return done('switch', way);
    }
    case 'dimmer': {
      const top = plateOnBox(kit, b.at);
      kit.add(
        accessory(),
        lathe(
          [
            [0, 0],
            [17.5, 0],
            [17.5, 0.8],
            [16.5, 1.2],
            [0, 1.2],
          ],
          64,
        ),
        { x, y: top - 0.3, z },
      );
      // A rotary dimmer knob, 32 mm across, with its fine grip ribs and pointer.
      out.push(
        mesh(
          part(cache, `${id}:knob`, () => {
            const geos: BufferGeometry[] = [
              lathe(
                [
                  [0, 0],
                  [15.6, 0],
                  [15.8, 0.6],
                  [15.6, 11],
                  [15, 12.6],
                  [12, 13.4],
                  [0, 13.6],
                ],
                72,
              ),
            ];
            for (let i = 0; i < 48; i++) {
              const a = (i / 48) * Math.PI * 2;
              const rib = roundedBox(0.8, 9.8, 0.8, 0.35, 0.3);
              rib.rotateY(-a);
              rib.translate(Math.cos(a) * 15.75, 1, Math.sin(a) * 15.75);
              geos.push(rib);
            }
            return placed(mergeGeometries(geos), x, top + 0.9, z);
          }),
          accessory(),
          'knob',
        ),
        mesh(
          part(cache, `${id}:pointer-line`, () =>
            placed(roundedBox(1.2, 0.2, 8, 0.5, 0.05), x, top + 14.42, z - 6.5),
          ),
          plastic(0x8f8c85, 0.5),
          'knob',
        ),
      );
      return done('plate');
    }
    case 'socket': {
      // A BS 1363 switched single socket: apertures to the left, the switch at top right.
      const top = plateOnBox(kit, b.at);
      socketApertures(kit, { finish: accessory() }, { x: x - 9, y: top - 0.02, z: z + 3 });
      rocker(
        kit,
        { w: 13, d: 19, finish: accessory(), mark: gloss(0xc62a1e, 0.3) },
        { x: x + 25, y: top, z: z - 18 },
      );
      const mark = decal(
        `${id}:mark`,
        { w: 18, h: 4 },
        { x: x + 25, y: top + 0.01, z: z + 30 },
        (ctx, w, h) => text(ctx, '13 A', w / 2, h / 2, h * 0.7, '#aaa79f', 700),
      );
      if (mark) out.push(mark);
      return done('socket');
    }
    case 'plug': {
      // A 13 A plug on its back, pins up, its flex running to the L, N and E terminals.
      plug13A(kit, { finish: moulded(0x1d1e21, 0.45) }, { x, y, z: z - 6 });
      const back = b.pins.filter((p) => p.z < 0);
      flex(
        kit,
        new Vector3(x, y + 8.5, z - 6 + 41),
        new Vector3(0, 0, 1),
        back,
        moulded(0x1d1e21, 0.45),
      );
      const amps = Number(settings.fuse ?? 13);
      kit.add(ceramic(0xece6d6), cylinderX(UK_FITTING.fuse.d / 2, 18, 32), {
        x,
        y: y + 24.2,
        z: z - 6 + 22.1,
      });
      for (const sx of [-1, 1])
        kit.add(nickel(), cylinderX(UK_FITTING.fuse.d / 2 + 0.1, 3.7, 32), {
          x: x + sx * 10.85,
          y: y + 24.2,
          z: z - 6 + 22.1,
        });
      const fuseMark = decal(
        `${id}:fuse:${amps}`,
        { w: 14, h: 4 },
        { x, y: y + 27.36, z: z - 6 + 22.1 },
        (ctx, w, h) =>
          text(
            ctx,
            `${amps}A  BS1362`,
            w / 2,
            h / 2,
            h * 0.55,
            amps === 13 ? '#b3261e' : amps === 5 ? '#222' : '#c9a21a',
            800,
          ),
      );
      if (fuseMark) out.push(fuseMark);
      return done('plug');
    }
    case 'appliance': {
      // A Class I metal-cased appliance: a brushed steel case bonded to its earth.
      const kind = String(settings.kind ?? 'kettle');
      const power = Number(settings.power ?? 2000);
      const caseH = 110;
      kit.add(steel(), cushion(150, caseH, 92, 10, 5), b.at);
      for (const sx of [-1, 1])
        kit.add(
          moulded(0x1d1e21, 0.45),
          cushion(8, caseH + 2, 96, 4, 3),
          offset(b.at, sx * 75, 0, 0),
        );
      // Louvred vents across the top, a rocker and its neon on the front.
      for (let i = 0; i < 9; i++)
        kit.add(
          cavity(),
          roundedBox(84, 0.05, 2.2, 1.1, 0.01),
          offset(b.at, -16, caseH - 0.01, -34 + i * 6),
        );
      kit.add(
        moulded(0x1d1e21, 0.4),
        roundedBox(30, 1.2, 50, 3, 0.5),
        offset(b.at, 46, caseH - 0.6, -8),
      );
      rocker(
        kit,
        { w: 14, d: 22, finish: moulded(0x1d1e21, 0.4) },
        offset(b.at, 46, caseH + 0.6, -12),
      );
      out.push(
        mesh(
          part(cache, `${id}:lamp`, () =>
            placed(roundedBox(6, 1.2, 4, 1, 0.5), x + 46, y + caseH + 0.4, z + 10),
          ),
          gloss(0xd0281c, 0.12),
          'indicator',
        ),
      );
      // The earth bonding stud on the side: a brass stud, nut and washer.
      kit.add(brass(), cylinderX(3.8, 1, 6), offset(b.at, 79.5, 20, 30));
      kit.add(brass(), cylinderX(1.8, 5, 24), offset(b.at, 81, 20, 30));
      flex(
        kit,
        new Vector3(x + 20, y + 6, z + 46),
        new Vector3(0, 0, 1),
        b.pins,
        plastic(0xefeee9, 0.45),
      );
      const plate = decal(
        `${id}:rating:${kind}:${power}`,
        { w: 44, h: 26 },
        { x: x - 30, y: y + 22, z: z + 46.02 },
        (ctx, w, h) => {
          ctx.fillStyle = 'rgba(236,236,232,0.95)';
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#555';
          ctx.lineWidth = h * 0.02;
          ctx.strokeRect(h * 0.03, h * 0.03, w - h * 0.06, h - h * 0.06);
          text(ctx, kind.toUpperCase(), w / 2, h * 0.18, h * 0.15, '#222', 800);
          text(ctx, `230 V ~ 50 Hz   ${power} W`, w / 2, h * 0.42, h * 0.12, '#222', 600);
          text(ctx, 'CLASS I   IPX4', w / 2, h * 0.62, h * 0.11, '#333', 600);
          const lot = lotCode(`${id}:${kind}`);
          text(ctx, `S/N ${lot.date}-${lot.lot}`, w / 2, h * 0.82, h * 0.1, '#444', 500);
        },
        { vertical: true },
      );
      if (plate) out.push(plate);
      return done('case', kind);
    }
    case 'extensionLead': {
      // A 4-gang extension lead: the socket strip, its neon, and its flex to a 13 A plug.
      const white = accessory();
      const L = 252;
      const sz = z + 40;
      kit.add(white, cushion(L, 36, 56, 14, 7), { x, y, z: sz });
      // The seam where the strip's top cover meets its base.
      kit.add(plastic(0xd9d6cf, 0.55), box(L - 4, 0.4, 56.2), { x, y: y + 13, z: sz });
      for (let i = 0; i < 4; i++) {
        const gx = x - L / 2 + 32 + i * 50;
        kit.add(white, cushion(44, 1.2, 46, 6, 0.8), { x: gx, y: y + 35.4, z: sz });
        socketApertures(kit, { finish: white }, { x: gx, y: y + 36.58, z: sz, turn: Math.PI / 2 });
      }
      kit.add(cavity(), roundedBox(10, 0.05, 6, 1, 0.01), {
        x: x + L / 2 - 20,
        y: y + 35.99,
        z: sz,
      });
      out.push(
        mesh(
          part(cache, `${id}:neon`, () =>
            placed(roundedBox(9, 1, 5, 1, 0.45), x + L / 2 - 20, y + 35.4, sz),
          ),
          gloss(0xd8281c, 0.12),
          'indicator',
        ),
      );
      // The flex out of the strip's end and round to its plug, lying behind it.
      const px = x - L / 2 + 50;
      const pz = z - 38;
      const cord = new CatmullRomCurve3([
        new Vector3(x - L / 2 - 4, y + 14, sz),
        new Vector3(x - L / 2 - 14, y + 5, sz - 2),
        new Vector3(x - L / 2 - 12, y + 3.6, z + 6),
        new Vector3(px - 14, y + 4, pz + 46),
        new Vector3(px, y + 8.5, pz + 41),
        new Vector3(px, y + 8.5, pz + 34),
      ]);
      kit.add(white, new TubeGeometry(cord, 96, 3.4, 20, false));
      const boot = cylinderY(4.8, 10, 40, 3.8).rotateZ(Math.PI / 2);
      kit.add(white, boot, { x: x - L / 2 + 6, y: y + 9.2, z: sz });
      plug13A(kit, { finish: white }, { x: px, y, z: pz });
      const rating = Number(settings.rating ?? 13);
      const mark = decal(
        `${id}:rating:${rating}`,
        { w: 36, h: 7 },
        { x: x + L / 2 - 20, y: y + 36.01, z: sz + 15 },
        (ctx, w, h) => text(ctx, `${rating} A  250 V ~`, w / 2, h / 2, h * 0.5, '#9a978f', 700),
      );
      if (mark) out.push(mark);
      return done('lead');
    }
    case 'mcb':
    case 'rcd':
    case 'consumerUnit':
      return breakers(style, b, kit, out, done);
    case 'smokeAlarm':
      return smokeAlarmFitting(b, kit, out, done);
    case 'fusedSpur':
      return fusedSpurFitting(b, kit, out, done);
    case 'usbSocket':
      return usbSocketFitting(b, kit, out, done);
    case 'ceilingRose':
      return ceilingRoseFitting(b, kit, out, done);
    case 'contactor':
      return contactorFitting(b, kit, out, done);
    case 'immersionHeater':
      return immersionFitting(b, kit, out, done);
    case 'shaverSocket':
      return shaverFitting(b, kit, out, done);
    case 'transformer':
      return transformerFitting(b, kit, out, done);
    case 'electromagnet':
      return electromagnetFitting(b, kit, out, done);
    case 'fanMotor':
      return fanFitting(b, kit, out, done);
    case 'floatSwitch':
      return floatFitting(b, kit, out, done);
    case 'electricityMeter':
      return meterFitting(b, kit, out, done);
    default:
      return [];
  }
}

export type Done = (name: string, variant?: string) => Object3D[];

export const placed = (geo: BufferGeometry, x: number, y: number, z: number) => {
  geo.translate(x, y, z);
  return geo;
};

/** An MCB, an RCD or a consumer unit's row of devices on their DIN rail. */
function breakers(style: string, b: Build, kit: Kit, out: Object3D[], done: Done): Object3D[] {
  const { def, settings } = b;
  const id = def.id;
  const x = b.at.x ?? 0;
  const z = b.at.z ?? 0;
  const white = plastic(0xf0efea, 0.42);
  const black = moulded(0x1d1e21, 0.42);
  const rail = UK_FITTING.rail.h;
  let base = b.at.y ?? 0;
  type Device = { modules: number; toggle: Material; test?: boolean; lines: string[] };
  const devices: Device[] = [];
  if (style === 'mcb') {
    const a = Number(settings.rating ?? 16);
    devices.push({ modules: 1, toggle: black, lines: [`B${a}`, '6000', '230/400V~'] });
  } else if (style === 'rcd') {
    devices.push({
      modules: 2,
      toggle: gloss(0x2f5fb3, 0.35),
      test: true,
      lines: ['63A', 'IΔn 30mA', 'TYPE A'],
    });
  } else {
    devices.push({ modules: 2, toggle: gloss(0xc62a1e, 0.35), lines: ['100A', 'MAIN', 'SWITCH'] });
    devices.push({
      modules: 2,
      toggle: gloss(0x2f5fb3, 0.35),
      test: true,
      lines: ['63A', 'IΔn 30mA', 'RCD'],
    });
    for (const n of [1, 2, 3]) {
      const a = Number(settings[`mcb${n}`] ?? [32, 16, 6][n - 1]);
      devices.push({ modules: 1, toggle: black, lines: [`B${a}`, '6000', `${n}`] });
    }
  }
  const modules = devices.reduce((s, d) => s + d.modules, 0);
  const rowW = modules * UK_FITTING.module;
  const unitH = 88;
  if (style === 'consumerUnit') {
    // The enclosure: a moulded case round the rail, a dead-front cover over it with the devices through it.
    kit.add(white, roundedBox(194, 6, 228, 6, 2), { x, y: base, z });
    for (const [w, d, dx, dz] of [
      [194, 4, 0, -112],
      [194, 4, 0, 112],
      [4, 228, -95, 0],
      [4, 228, 95, 0],
    ] as const)
      kit.add(white, roundedBox(w, unitH - 6, d, 1.5, 0.6), { x: x + dx, y: base + 6, z: z + dz });
    const cover = new Shape();
    const rr = (s: Shape, w: number, d: number, r: number) => {
      s.moveTo(-w / 2 + r, -d / 2);
      s.lineTo(w / 2 - r, -d / 2);
      s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
      s.lineTo(w / 2, d / 2 - r);
      s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
      s.lineTo(-w / 2 + r, d / 2);
      s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
      s.lineTo(-w / 2, -d / 2 + r);
      s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
      return s;
    };
    rr(cover, 194, 228, 6);
    const hole = new Shape();
    hole.moveTo(-rowW / 2 - 1, -23.5);
    hole.lineTo(rowW / 2 + 1, -23.5);
    hole.lineTo(rowW / 2 + 1, 23.5);
    hole.lineTo(-rowW / 2 - 1, 23.5);
    hole.closePath();
    cover.holes.push(hole);
    const coverGeo = new ExtrudeGeometry(cover, {
      depth: 2.5,
      bevelEnabled: true,
      bevelThickness: 0.8,
      bevelSize: 0.8,
      bevelSegments: 3,
      curveSegments: 8,
    });
    coverGeo.rotateX(-Math.PI / 2);
    kit.add(white, coverGeo, { x, y: base + unitH - 3.3, z: z + 10 });
    // The cover's four fixing screws, and the earth and neutral bars' covers' labels go on the print.
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        screw(
          kit,
          { r: 3, h: 1, style: 'pan', drive: 'pozi', finish: nickel() },
          { x: x + sx * 85, y: base + unitH, z: z + 10 + sz * 100 },
        );
    base += 6;
  }
  dinRail(kit, rowW + 14, { x, y: base, z: z + (style === 'consumerUnit' ? 10 : 0) });
  const devY = base + rail;
  const devZ = z + (style === 'consumerUnit' ? 10 : 0);
  const shoulder = style === 'consumerUnit' ? unitH - 6 - rail - 2 : 46;
  const front = shoulder + 20;
  let cursor = x - rowW / 2;
  const marks: { x: number; w: number; lines: string[]; test?: boolean }[] = [];
  for (const d of devices) {
    const w = d.modules * UK_FITTING.module;
    const dx = cursor + w / 2;
    cursor += w;
    dinDevice(
      kit,
      {
        modules: d.modules,
        finish: white,
        toggle: d.toggle,
        test: d.test ? gloss(0xe3b71c, 0.3) : undefined,
        shoulder,
        front,
        noTerminals: style === 'consumerUnit',
      },
      { x: dx, y: devY, z: devZ },
    );
    marks.push({ x: dx, w, lines: d.lines, test: d.test });
  }
  const frontY = devY + front + 0.012;
  const print = decal(
    `${id}:fronts:${marks.map((m) => m.lines.join('/')).join('|')}`,
    { w: rowW, h: 20 },
    { x, y: frontY, z: devZ + 11.5 },
    (ctx, w, h) => {
      const s = w / rowW;
      for (const m of marks) {
        const cx = (m.x - (x - rowW / 2)) * s;
        const mw = m.w * s;
        const lot = lotCode(`${id}:${m.x}`);
        text(
          ctx,
          m.lines[0]!,
          cx - (m.test ? mw * 0.18 : 0),
          h * 0.16,
          Math.min(mw * 0.26, h * 0.17),
          '#2c2c2c',
          800,
        );
        ctx.strokeStyle = '#2c2c2c';
        ctx.lineWidth = s * 0.25;
        const bw = Math.min(mw * 0.64, s * 11);
        ctx.strokeRect(cx - bw / 2, h * 0.32, bw, h * 0.16);
        text(ctx, m.lines[1]!, cx, h * 0.4, Math.min(mw * 0.16, h * 0.11), '#2c2c2c', 700);
        text(ctx, m.lines[2]!, cx, h * 0.62, Math.min(mw * 0.14, h * 0.09), '#3a3a3a', 600);
        text(ctx, lot.date, cx, h * 0.82, Math.min(mw * 0.12, h * 0.08), '#5a5a5a', 500);
      }
    },
  );
  if (print) out.push(print);
  return done('devices', marks.map((m) => m.lines[0]).join('-'));
}

/** A 50 VA mains transformer on an EI66 core (66 × 55 mm, a 35 mm stack) in its steel frame. */
function transformerFitting(b: Build, kit: Kit, out: Object3D[], done: Done): Object3D[] {
  const { cache, def, settings } = b;
  const id = def.id;
  const x = b.at.x ?? 0;
  const y = (b.at.y ?? 0) + 2;
  const z = b.at.z ?? 0;
  // Laminations: 0.5 mm plates, stacked along z, the E and I joint showing as a fine line.
  const stack = 35;
  const n = 70;
  const plateA = metal(0x585c61, 0.45);
  const plateB = metal(0x4b4f54, 0.5);
  for (let i = 0; i < n; i++) {
    const pz = z - stack / 2 + (i + 0.5) * (stack / n);
    const m = i % 2 ? plateA : plateB;
    // The E's yoke and outer limbs, then the I, the centre limb hidden in the bobbin.
    kit.add(m, box(66, 11, 0.46), { x, y: y + 44, z: pz });
    for (const sx of [-1, 1]) kit.add(m, box(11, 33, 0.46), { x: x + sx * 27.5, y: y + 11, z: pz });
    kit.add(m, box(66, 10.8, 0.46), { x, y, z: pz });
  }
  kit.add(cavity(), box(66.1, 0.2, stack + 0.1), { x, y: y + 10.85, z });
  // The bobbin: flanges top and bottom, the winding wrapped in cream polyester tape.
  const bobbin = moulded(0x24252a, 0.5);
  for (const fy of [11.2, 42])
    kit.add(bobbin, roundedBox(46, 1.6, stack + 26, 1.5, 0.5), { x, y: y + fy - 0.8, z });
  kit.add(plastic(0xe9dcae, 0.55), cushion(42, 29, stack + 22, 6, 3), { x, y: y + 12.4, z });
  // Solder tags along the bobbin's lower flange, front and back, and the leads to the terminals.
  for (const sz of [-1, 1])
    for (let i = 0; i < 4; i++)
      kit.add(metal(0xdcdfe2, 0.22), box(2.2, 5, 0.4), {
        x: x - 12 + i * 8,
        y: y + 8.5,
        z: z + sz * (stack / 2 + 13.2),
      });
  // The steel mounting frame: angle clamps along the top and bottom yokes, with feet and bolts.
  const frame = brushed(0x9aa0a6, 0.32);
  for (const sz of [-1, 1]) {
    kit.add(frame, box(70, 12.5, 1), { x, y: y + 42, z: z + sz * (stack / 2 + 0.5) });
    kit.add(frame, box(70, 12.5, 1), { x, y: y - 1.6, z: z + sz * (stack / 2 + 0.5) });
    kit.add(frame, box(84, 1, 12), { x, y: y - 2, z: z + sz * (stack / 2 + 6) });
  }
  for (const bx of [-30, 30])
    for (const by of [5, 49]) {
      const bolt = cylinderX(1.6, stack + 6, 24).rotateY(Math.PI / 2);
      kit.add(nickel(), bolt, { x: x + bx, y: y + by - 1.6, z });
      for (const sz of [-1, 1])
        kit.add(nickel(), cylinderX(2.9, 2.4, 6).rotateY(Math.PI / 2), {
          x: x + bx,
          y: y + by - 2.9,
          z: z + sz * (stack / 2 + 2.2),
        });
    }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      screw(
        kit,
        { r: 3, h: 1.4, style: 'pan', drive: 'pozi', finish: nickel() },
        { x: x + sx * 37, y: y - 1, z: z + sz * (stack / 2 + 6) },
      );
  const secondary = Math.round(
    (230 * Number(settings.secondaryTurns ?? 12)) /
      Math.max(1, Number(settings.primaryTurns ?? 230)),
  );
  const label = decal(
    `${id}:label:${secondary}`,
    { w: 38, h: 22 },
    { x, y: y + 27, z: z + stack / 2 + 11.02 },
    (ctx, w, h) => {
      ctx.fillStyle = 'rgba(250,248,240,0.96)';
      ctx.fillRect(0, 0, w, h);
      const lot = lotCode(`${id}`);
      text(ctx, '50 VA', w / 2, h * 0.17, h * 0.15, '#222', 800);
      text(ctx, 'PRI 0-230 V', w / 2, h * 0.38, h * 0.12, '#222', 600);
      text(ctx, `SEC 0-${secondary} V`, w / 2, h * 0.56, h * 0.12, '#222', 600);
      text(ctx, 'Ta 40°C  CLASS B', w / 2, h * 0.74, h * 0.1, '#333', 500);
      text(ctx, `${lot.date} ${lot.lot}`, w / 2, h * 0.9, h * 0.09, '#555', 500);
    },
    { vertical: true },
  );
  if (label) out.push(label);
  void cache;
  return done('core');
}

/** A lab electromagnet: a copper coil on a black bobbin round a soft-iron core, on a steel bracket, with its armature contact. */
function electromagnetFitting(b: Build, kit: Kit, out: Object3D[], done: Done): Object3D[] {
  const { cache, def } = b;
  const id = def.id;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const axisY = y + 24;
  const cx = x - 10;
  // The steel L-bracket: a base plate screwed down and an upright the core passes through.
  const frame = brushed(0x8d9298, 0.3);
  kit.add(frame, roundedBox(70, 2, 44, 2, 0.4), { x: cx, y, z });
  kit.add(frame, roundedBox(3, 44, 44, 1.5, 0.5), { x: cx - 33.5, y: y + 2, z });
  for (const sz of [-1, 1])
    screw(
      kit,
      { r: 3.2, h: 1.6, style: 'pan', drive: 'pozi', finish: nickel() },
      { x: cx + 10, y: y + 2, z: z + sz * 14 },
    );
  // The bobbin's flanges and its winding: rows of turns of enamelled wire.
  const bobbin = moulded(0x1d1e21, 0.45);
  for (const sx of [-1, 1]) kit.add(bobbin, cylinderX(20, 2, 64), { x: cx + sx * 25, y: axisY, z });
  const turns: BufferGeometry[] = [];
  for (let i = 0; i < 40; i++) {
    const t = new TorusGeometry(17.4, 0.62, 6, 48);
    t.rotateY(Math.PI / 2);
    t.translate(cx - 23.4 + (i + 0.5) * 1.17, axisY, z);
    turns.push(t);
  }
  const fill = cylinderX(17.2, 47, 64);
  fill.translate(cx, axisY, z);
  turns.push(fill);
  out.push(
    mesh(
      part(cache, `${id}:coil`, () => mergeGeometries(turns)),
      copperWire(),
      'coil',
    ),
  );
  // The core through the bracket, its ground pole face, and the hinged armature with its contacts.
  kit.add(brushed(0xa4a9ae, 0.25), cylinderX(6, 67, 48), { x: cx - 2.5, y: axisY, z });
  kit.add(frame, roundedBox(2.5, 40, 30, 1, 0.4), { x: cx + 37, y: y + 4, z });
  kit.add(frame, box(12, 2, 30), { x: cx + 37, y: y + 2, z });
  kit.add(metal(0xb7b7b2, 0.22), roundedBox(16, 0.6, 6, 0.8, 0.2), { x: cx + 49, y: y + 40, z });
  kit.add(metal(0xc9ccd0, 0.18), cylinderX(1.8, 1.6, 24), { x: cx + 39, y: y + 41, z });
  kit.add(metal(0xc9ccd0, 0.18), cylinderX(1.8, 1.6, 24), { x: cx + 42, y: y + 41, z });
  kit.add(plastic(0xe4d8b0, 0.5), roundedBox(8, 38, 14, 1, 0.4), { x: cx + 54, y, z });
  return done('frame');
}

/** A 6-inch desk fan: round foot, pillar, motor housing, three blades and its wire guard. */
function fanFitting(b: Build, kit: Kit, out: Object3D[], done: Done): Object3D[] {
  const { cache, def } = b;
  const id = def.id;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const hy = y + 112;
  const hz = z + 24;
  const hub = new Group();
  hub.name = 'fan-rotor';
  hub.position.set(x, hy, hz);
  hub.add(
    mesh(
      part(cache, `${id}:hub`, () => {
        const g = lathe(
          [
            [0, 16],
            [8, 15],
            [13, 11],
            [15, 4],
            [15, 0],
            [0, 0],
          ],
          48,
        );
        g.rotateX(Math.PI / 2);
        return g;
      }),
      gloss(0x2a2c30, 0.3),
      'hub',
    ),
  );
  for (let i = 0; i < 3; i++) {
    hub.add(
      mesh(
        part(cache, `${id}:blade:${i}`, () => {
          const s = new Shape();
          s.moveTo(-7, 11);
          s.bezierCurveTo(-18, 36, -16, 64, -4, 74);
          s.bezierCurveTo(8, 80, 19, 58, 15, 36);
          s.bezierCurveTo(13, 22, 9, 13, 7, 11);
          s.closePath();
          const g = new ExtrudeGeometry(s, {
            depth: 1,
            bevelEnabled: true,
            bevelThickness: 0.4,
            bevelSize: 0.4,
            bevelSegments: 3,
            curveSegments: 24,
          });
          g.rotateY(0.45);
          g.translate(0, 0, 6);
          g.rotateZ((i * 2 * Math.PI) / 3);
          return g;
        }),
        translucent(0x8fb3cc, 0.82),
        'blade',
      ),
    );
  }
  const body = gloss(0xf1f0ec, 0.32);
  // Foot (a weighted disc with its control knob), pillar and tilt yoke.
  kit.add(
    body,
    lathe(
      [
        [0, 0],
        [62, 0],
        [62, 3],
        [58, 12],
        [48, 16],
        [12, 17],
        [0, 17],
      ],
      72,
    ),
    { x, y, z: z - 6 },
  );
  kit.add(body, cylinderY(9, 70, 48, 7.5), { x, y: y + 16, z: z - 6 });
  kit.add(moulded(0x2a2c30, 0.4), cylinderY(8, 6, 40, 7.6), { x: x + 32, y: y + 15, z: z + 22 });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    kit.add(moulded(0x2a2c30, 0.4), box(0.8, 5, 0.8), {
      x: x + 32 + Math.cos(a) * 7.9,
      y: y + 15.5,
      z: z + 22 + Math.sin(a) * 7.9,
    });
  }
  // The motor: a rounded can behind the hub, its cooling slots, and the shaft.
  const can = lathe(
    [
      [0, 0],
      [30, 0],
      [36, 6],
      [38, 20],
      [36, 34],
      [30, 40],
      [0, 40],
    ],
    72,
  );
  can.rotateX(-Math.PI / 2);
  kit.add(body, can, { x, y: hy, z: hz - 6 });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const slot = roundedBox(2, 0.06, 18, 0.9, 0.01);
    slot.rotateZ(a - Math.PI / 2);
    kit.add(cavity(), slot, {
      x: x + Math.cos(a) * 38.02,
      y: hy + Math.sin(a) * 38.02,
      z: hz - 26,
    });
  }
  kit.add(nickel(), cylinderX(3, 10, 24).rotateY(Math.PI / 2), { x, y: hy, z: hz - 3 });
  // The guard: rings and radial wires front and back, joined by a rim.
  const wire = steel(0xd9dcdf);
  for (const [r, gz] of [
    [20, 22],
    [40, 21],
    [62, 19],
    [80, 16],
    [80, -8],
    [60, -9],
  ] as const) {
    const ring = new TorusGeometry(r, 0.6, 8, 120);
    kit.add(wire, ring, { x, y: hy, z: hz + gz });
  }
  kit.add(wire, new TorusGeometry(82, 1.2, 10, 128), { x, y: hy, z: hz + 4 });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const spoke = new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(Math.cos(a) * 14, Math.sin(a) * 14, 22.5),
        new Vector3(Math.cos(a) * 50, Math.sin(a) * 50, 20.5),
        new Vector3(Math.cos(a) * 78, Math.sin(a) * 78, 15),
        new Vector3(Math.cos(a) * 82, Math.sin(a) * 82, 4),
        new Vector3(Math.cos(a) * 78, Math.sin(a) * 78, -8),
        new Vector3(Math.cos(a) * 42, Math.sin(a) * 42, -9.5),
      ]),
      32,
      0.55,
      6,
    );
    kit.add(wire, spoke, { x, y: hy, z: hz });
  }
  // The badge disc at the guard's centre.
  kit.add(body, cylinderX(13, 2, 48).rotateY(Math.PI / 2), { x, y: hy, z: hz + 23.5 });
  out.push(hub);
  return done('housing');
}

/** A vertical float switch (M10 body): stem, float with its magnet ring, nut and its clip, through a bracket. */
function floatFitting(b: Build, kit: Kit, out: Object3D[], done: Done): Object3D[] {
  const { cache, def, settings } = b;
  const id = def.id;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const level = Number(settings.level ?? 0);
  const up = level > 50;
  const pp = plastic(0xf0efe9, 0.42);
  // The bracket it is mounted through, the M10 thread and its hex nut (17 mm across flats) and washer.
  kit.add(brushed(0xb9bdc2, 0.3), roundedBox(40, 1.5, 40, 3, 0.4), b.at);
  for (const sx of [-1, 1])
    screw(
      kit,
      { r: 2.8, h: 1.2, style: 'pan', drive: 'pozi', finish: nickel() },
      { x: x + sx * 14, y: y + 1.5, z: z + 14 * sx },
    );
  kit.add(pp, cylinderY(10, 1, 48), { x, y: y + 1.5, z });
  kit.add(pp, cylinderY(9.8, 7, 6), { x, y: y + 2.5, z });
  const thread: BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const t = new TorusGeometry(4.7, 0.42, 8, 40);
    t.rotateX(Math.PI / 2);
    t.translate(0, 10 + i * 1.5, 0);
    thread.push(t);
  }
  thread.push(cylinderY(4.6, 9, 40).translate(0, 9.5, 0));
  kit.add(pp, mergeGeometries(thread), b.at);
  // The stem, its top stop and circlip.
  kit.add(pp, cylinderY(4, 52, 40), { x, y: y + 18, z });
  kit.add(pp, cylinderY(5.5, 2, 40), { x, y: y + 70, z });
  out.push(
    mesh(
      part(cache, `${id}:float:${up ? 'up' : 'down'}`, () => {
        const g = lathe(
          [
            [5, 0],
            [10, 0],
            [12, 2],
            [12.2, 11],
            [12, 20],
            [10, 22],
            [5, 22],
          ],
          64,
        );
        g.translate(x, y + (up ? 46 : 22), z);
        return g;
      }),
      translucent(0xf4f3ee, 0.72),
      'float',
    ),
    mesh(
      part(cache, `${id}:magnet:${up ? 'up' : 'down'}`, () => {
        const t = new TorusGeometry(7.2, 1.6, 16, 48);
        t.rotateX(Math.PI / 2);
        t.translate(x, y + (up ? 57 : 33), z);
        return t;
      }),
      metal(0x5a5d62, 0.4),
      'magnet',
    ),
  );
  return done('body');
}

/** A single-phase electricity meter: case, display window, buttons, pulse LED and the sealed terminal cover. */
function meterFitting(b: Build, kit: Kit, out: Object3D[], done: Done): Object3D[] {
  const { cache, def } = b;
  const id = def.id;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const h = 62;
  const grey = gloss(0xe4e5e1, 0.42);
  kit.add(grey, cushion(130, h, 150, 8, 4), { x, y, z: z - 24 });
  // The terminal cover below the main case, its two sealing screws and their wire seals.
  kit.add(gloss(0xd5d6d2, 0.45), cushion(130, 40, 46, 6, 3), { x, y, z: z + 76 });
  for (const sx of [-1, 1]) {
    kit.add(cavity(), cylinderY(3.6, 0.05, 32), { x: x + sx * 50, y: y + 39.98, z: z + 80 });
    screw(
      kit,
      { r: 3, h: 1, style: 'cheese', drive: 'slot', finish: nickel() },
      { x: x + sx * 50, y: y + 39.2, z: z + 80 },
    );
    const sealWire = new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(x + sx * 50, y + 40.3, z + 80),
        new Vector3(x + sx * 47, y + 42, z + 86),
        new Vector3(x + sx * 44, y + 38, z + 95),
      ]),
      20,
      0.25,
      6,
    );
    kit.add(steel(0xc4c7cb), sealWire);
    kit.add(gloss(0xc22a24, 0.4), roundedBox(4.5, 3.2, 6, 1, 0.5), {
      x: x + sx * 44,
      y: y + 36.5,
      z: z + 95.5,
    });
  }
  // The display window, its LCD behind clear glass, the two buttons and the pulse LED.
  kit.add(cavity(), roundedBox(72, 0.05, 28, 3, 0.01), { x, y: y + h - 0.02, z: z - 54 });
  kit.add(plastic(0x9bb294, 0.35), box(66, 0.3, 22), { x, y: y + h - 0.5, z: z - 54 });
  for (const bx of [32, 46]) {
    kit.add(cavity(), cylinderY(5.8, 0.05, 40), { x: x + bx, y: y + h - 0.02, z: z - 10 });
    kit.add(
      gloss(0x3a3d42, 0.35),
      lathe(
        [
          [0, 0],
          [5.2, 0],
          [5.2, 1.2],
          [4.6, 1.8],
          [0, 1.9],
        ],
        40,
      ),
      { x: x + bx, y: y + h - 0.8, z: z - 10 },
    );
  }
  kit.add(cavity(), cylinderY(2.4, 0.05, 32), { x: x - 40, y: y + h - 0.02, z: z - 10 });
  out.push(
    mesh(
      part(cache, `${id}:pulse`, () =>
        placed(cylinderY(2, 0.6, 32, 1.8), x - 40, y + h - 0.5, z - 10),
      ),
      gloss(0xd0281c, 0.12),
      'pulse',
    ),
    mesh(
      part(cache, `${id}:glass`, () =>
        placed(roundedBox(70, 0.6, 26, 2.6, 0.2), x, y + h - 0.35, z - 54),
      ),
      translucent(0xe8f0f4, 0.22),
      'display',
    ),
  );
  const lot = lotCode(id);
  const face = decal(
    `${id}:face`,
    { w: 126, h: 104 },
    { x, y: y + h + 0.012, z: z - 34 },
    (ctx, w) => {
      // Canvas millimetres from the decal's back-left corner (z - 86).
      const s = w / 126;
      ctx.fillStyle = 'rgba(30,40,28,0.9)';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.font = `600 ${Math.round(s * 13)}px ui-monospace, "SF Mono", Menlo, monospace`;
      ctx.fillText('01482.6', s * 88, s * 32);
      text(ctx, 'kWh', s * 95, s * 36, s * 4.4, 'rgba(30,40,28,0.9)', 700);
      ctx.fillStyle = '#26282b';
      for (let i = 0; i < 30; i++)
        ctx.fillRect(s * (36 + i * 1.8), s * 49, s * (i % 3 ? 0.6 : 1.1), s * 6);
      text(ctx, `No. ${lot.date}${lot.lot}0427`, s * 63, s * 58.5, s * 3.4, '#4a4c4f', 600);
      text(ctx, '230 V  5(100) A  50 Hz', s * 63, s * 64, s * 4.2, '#3c3e41', 700);
      text(ctx, 'CLASS 1   IP51', s * 63, s * 70, s * 3.4, '#4a4c4f', 600);
      text(ctx, '1000 imp/kWh', s * 23, s * 83, s * 3.4, '#55575a', 600);
    },
  );
  if (face) out.push(face);
  return done('case');
}

const householdBuilder: Builder = (cache, settings, def) => {
  const style = String(def.geometry.params?.style ?? '');
  const fit = FIT[style] ?? { w: 60, d: 60 };
  const g = new Group();
  const supply = String(settings.supply ?? '230V50Hz');
  const board = trainerBoard(cache, def, `${def.id}:${supply}`, {
    fit,
    role: (pin) => conductor(pin.id),
    label: terminalName,
    print:
      style === 'mainsSupply'
        ? (ctx, mm, toX, toZ) => {
            const e = extent(def);
            const cx = toX(e.maxX + 22);
            const cz = toZ((e.minZ + e.maxZ) / 2 - 2);
            shockTriangle(ctx, mm(cx - 10), mm(cz), mm(11));
            text(
              ctx,
              supply === '120V60Hz' ? '120 V ~' : '230 V ~',
              mm(cx + 6),
              mm(cz - 2.5),
              mm(3.6),
              '#1d1d1d',
              800,
            );
            text(
              ctx,
              supply === '120V60Hz' ? '60 Hz' : '50 Hz',
              mm(cx + 6),
              mm(cz + 2.5),
              mm(3),
              '#333',
              700,
            );
          }
        : undefined,
  });
  for (const o of board.objects) g.add(o);
  const pins = def.pins.map((p) => ({
    id: p.id,
    x: p.offset.x * P,
    z: p.offset.z * P,
    role: conductor(p.id),
  }));
  const back = pins.filter((p) => p.z === Math.min(...pins.map((q) => q.z)));
  for (const o of fitting(style, {
    cache,
    def,
    settings,
    at: board.fitting.at,
    pins: style === 'plug' ? back : pins,
  }))
    g.add(o);
  return g;
};

export const HOUSEHOLD_BUILDERS: Readonly<Record<string, Builder>> = {
  household: householdBuilder,
};
