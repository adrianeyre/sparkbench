import {
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  TubeGeometry,
  Vector3,
  type Material,
  type Object3D,
} from 'three/webgpu';
import {
  PITCH_MM as P,
  type ComponentDefinition,
  type PinDefinition,
  type Settings,
} from '../../model';
import {
  brushed,
  cavity,
  goldPlate,
  lightMaterial,
  moulded,
  nickel,
  plastic,
  tin,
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
import { LEAD_DEPTH, box, cylinderY, mesh } from './helpers';
import { slottedHead } from './household';
import { marking } from './marking';
import {
  Kit,
  chips,
  femaleHeader,
  gullPackage,
  hc49,
  jumperCap,
  maleHeader,
  qfn,
  roundedBar,
  roundedBox,
  sot23,
  usbMini,
  type Place,
} from './parts';

/**
 * 3D models for the #278 interface and motor driver modules, generic
 * look-alikes of the real boards at their real sizes (ADR-0080, ADR-0101):
 *
 * - the CH340G USB-serial dongle (blue, a USB-A plug at one end) and the
 *   FT232RL board (red, a Mini-USB socket, the six-pin FTDI header), each
 *   with its 5 V / 3.3 V jumper and its power, TX and RX LEDs;
 * - the DRV8833 and L9110S dual H-bridge modules;
 * - the BTS7960 43 A module on its finned heatsink, too big for the
 *   breadboard: it sits on the Bench behind, wired to plugs in the Holes
 *   (as the #243 motors);
 * - the TMC2208 step-stick (SilentStepStick-style carrier, used by the
 *   `stepStick` builder for `style: 'tmc'`).
 *
 * Solder mask over glass fibre with traces, vias and silkscreen, the real
 * packages with their part numbers, soldered header joints, and every Pin's
 * own leg down into its Hole so `tagPinLeads` finds it. LED lenses are
 * `light:<primitive>` meshes, lit by the definition's `lights`.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
/** Height of the moulded header spacers under a flat module. */
const HEADER = 2.5;
const PCB = 1.6;
/** The top face of a flat module's board. */
const TOP = HEADER + PCB;
/** Laser-etched part numbers on a moulded package. */
const CHIP_INK = '#a7a9ad';
/** How far behind the plug the BTS7960 sits on the Bench (mm, +z), and the Bench below the board top. */
const BENCH_Z = 34;
const BENCH_Y = -9;

const spotsOf = (pins: readonly PinDefinition[]) =>
  pins.map((pin) => [pin.offset.x * P, pin.offset.z * P] as const);

/** A straight leg for each Pin, from inside its Hole up to `top`. */
function legs(
  cache: GeometryCache,
  key: string,
  pins: readonly PinDefinition[],
  top = TOP + 0.6,
  material: Material = goldPlate(),
): Object3D[] {
  return pins.map((pin) => {
    const x = pin.offset.x * P;
    const z = pin.offset.z * P;
    return mesh(
      cache.part(`${key}:leg:${pin.offset.x}:${pin.offset.z}:${top}`, () => {
        const geo = cylinderY(0.32, top - D, 12);
        geo.translate(x, D, z);
        return geo;
      }),
      material,
      `leg-${pin.id}`,
    );
  });
}

/** Part numbers printed on a package's top at height `y`. */
function ink(
  g: Group,
  key: string,
  lines: readonly string[],
  size: { w: number; h: number },
  at: { x: number; y: number; z: number },
): void {
  const mark = marking(`drivers:${key}`, lines, size, at, { colour: CHIP_INK });
  if (mark) g.add(mark);
}

interface Pen {
  readonly ctx: CanvasRenderingContext2D;
  readonly mm: (v: number) => number;
  /** Centred silkscreen text at model (x, z). */
  text(text: string, x: number, z: number, size?: number): void;
  /** Model (x, z) to canvas pixels. */
  at(x: number, z: number): [number, number];
  /** A copper trace under the mask through model (x, z) points. */
  trace(points: readonly (readonly [number, number])[], width?: number): void;
  /** A tented via: a plated ring round a small drill. */
  via(x: number, z: number): void;
  /** A silkscreen outline. */
  outline(x: number, z: number, w: number, d: number): void;
}

/** Print over a board `size` centred at (c.x, c.z), drawn in model millimetres. */
function print(
  key: string,
  size: { readonly w: number; readonly d: number },
  c: { readonly x: number; readonly z: number },
  y: number,
  draw: (pen: Pen) => void,
): Object3D | null {
  const x0 = c.x - size.w / 2;
  const z0 = c.z - size.d / 2;
  return pcbPrint(`drivers:${key}`, size, { x: c.x, y, z: c.z }, (ctx, mm) => {
    const at = (x: number, z: number): [number, number] => [mm(x - x0), mm(z - z0)];
    const pen: Pen = {
      ctx,
      mm,
      at,
      text: (text, x, z, s = 0.8) => silkText(ctx, mm, text, x - x0, z - z0, s),
      trace: (points, width = 0.3) => {
        ctx.strokeStyle = 'rgba(255,255,255,0.13)';
        ctx.lineWidth = mm(width);
        ctx.beginPath();
        points.forEach(([x, z], i) =>
          i === 0 ? ctx.moveTo(...at(x, z)) : ctx.lineTo(...at(x, z)),
        );
        ctx.stroke();
      },
      via: (x, z) => {
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.arc(...at(x, z), mm(0.32), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#121212';
        ctx.beginPath();
        ctx.arc(...at(x, z), mm(0.15), 0, Math.PI * 2);
        ctx.fill();
      },
      outline: (x, z, w, d) => {
        ctx.strokeStyle = SILK;
        ctx.lineWidth = mm(0.15);
        ctx.strokeRect(...at(x - w / 2, z - d / 2), mm(w), mm(d));
      },
    };
    draw(pen);
  });
}

/** LED lens colours (off, lit) by the colour a definition's light has. */
const LENS: Readonly<Record<string, readonly [number, number]>> = {
  red: [0x6a2020, 0xff2a2a],
  green: [0x1f4a22, 0x2bd94a],
  blue: [0x1a2a6a, 0x3a7bff],
};

/**
 * A 0603 SMD LED lying along x (or z, `turned`): its white body and tinned
 * ends in `kit`, and its lens as its own `light:<primitive>` mesh.
 */
function smdLed(
  g: Group,
  kit: Kit,
  cache: GeometryCache,
  key: string,
  primitive: string,
  colour: string,
  at: { x: number; z: number; y?: number; turned?: boolean },
): void {
  const y = at.y ?? TOP;
  const where: Place = { x: at.x, y, z: at.z, turn: at.turned ? Math.PI / 2 : 0 };
  const body = box(1.0, 0.4, 0.78);
  kit.add(plastic(0xf1efe8, 0.4), body, where);
  for (const side of [-1, 1]) {
    const end = roundedBox(0.3, 0.42, 0.8, 0.05, 0.04);
    end.translate(side * 0.65, 0, 0);
    kit.add(tin(), end, where);
  }
  const [off, on] = LENS[colour] ?? LENS.red!;
  g.add(
    mesh(
      cache.part(`drivers:${key}:led:${primitive}`, () => {
        const geo = roundedBox(0.95, 0.3, 0.72, 0.12, 0.08);
        geo.translate(0, 0.4, 0);
        if (at.turned) geo.rotateY(Math.PI / 2);
        geo.translate(at.x, y, at.z);
        return geo;
      }),
      lightMaterial(off, on),
      `light:${primitive}`,
    ),
  );
}

/** The light colour a definition gives a primitive (red by default). */
const lightColour = (def: ComponentDefinition, primitive: string): string => {
  const colour = def.lights?.find((l) => l.primitive === primitive)?.colour;
  return typeof colour === 'string' ? colour : 'red';
};

/** A flexible insulated wire through `points`, smoothly curved. */
function wireGeometry(points: readonly (readonly [number, number, number])[], r = 0.55) {
  const curve = new CatmullRomCurve3(
    points.map(([x, y, z]) => new Vector3(x, y, z)),
    false,
    'centripetal',
  );
  return new TubeGeometry(curve, 72, r, 10, false);
}

/** A radial electrolytic capacitor: a sleeved can with a stripe and a scored aluminium top. */
function electrolytic(kit: Kit, x: number, y: number, z: number, r: number, h: number): void {
  const sleeve = new CylinderGeometry(r, r, h - 0.5, 48);
  sleeve.translate(x, y + (h - 0.5) / 2, z);
  const shoulder = cylinderY(r, 0.5, 48, r - 0.35);
  shoulder.translate(x, y + h - 0.5, z);
  kit.add(plastic(0x1a2c6c, 0.35), sleeve).add(plastic(0x1a2c6c, 0.35), shoulder);
  const stripe = new CylinderGeometry(r + 0.02, r + 0.02, h - 1.2, 12, 1, true, -0.5, 1);
  stripe.translate(x, y + (h - 1.2) / 2 + 0.3, z);
  kit.add(plastic(0x9fb2dd, 0.4), stripe);
  const top = cylinderY(r - 0.4, 0.04, 40);
  top.translate(x, y + h - 0.02, z);
  kit.add(brushed(0xc9cdd2, 0.3), top);
  for (const turn of [0, Math.PI / 2]) {
    const score = box(r * 1.1, 0.03, 0.18);
    score.rotateY(turn);
    score.translate(x, y + h + 0.02, z);
    kit.add(cavity(), score);
  }
  // The rubber bung's rim at the bottom.
  const bung = cylinderY(r - 0.15, 0.3, 40);
  bung.translate(x, y, z);
  kit.add(moulded(0x18181a, 0.7), bung);
}

/**
 * A screw terminal block of `ways` at `pitch`, standing on `y`, centred at
 * (x, z), its wire entries facing +z before `turn`: a raised screw tower at
 * the back with slotted screws in wells, square entries with their clamps.
 */
function screwTerminal(
  kit: Kit,
  p: { ways: number; pitch: number; d: number; h: number; colour: number },
  at: { x: number; y: number; z: number; turn: number },
): void {
  const shell = plastic(p.colour, 0.42);
  const w = p.ways * p.pitch - 0.1;
  const where: Place = at;
  kit.add(shell, roundedBox(w, p.h * 0.75, p.d, 0.4, 0.3), where);
  const tower = roundedBox(w, p.h * 0.25, p.d * 0.62, 0.4, 0.3);
  tower.translate(0, p.h * 0.75, -p.d * 0.19);
  kit.add(shell, tower, where);
  const r = p.pitch * 0.32;
  for (let i = 0; i < p.ways; i++) {
    const x = (i - (p.ways - 1) / 2) * p.pitch;
    const well = cylinderY(r + 0.35, 0.03, 32);
    well.translate(x, p.h, -p.d * 0.19);
    const screw = slottedHead(r, 0.5, r * 0.28);
    screw.translate(x, p.h - 0.45, -p.d * 0.19);
    kit.add(cavity(), well, where).add(nickel(), screw, where);
    const entry = box(p.pitch * 0.64, p.h * 0.33, 0.06);
    entry.translate(x, p.h * 0.18, p.d / 2);
    const clamp = box(p.pitch * 0.52, p.h * 0.07, 0.08);
    clamp.translate(x, p.h * 0.22, p.d / 2 + 0.01);
    kit.add(cavity(), entry, where).add(nickel(), clamp, where);
    // The interlocking dovetail between ways, a thin seam down the front.
    if (i > 0) {
      const seam = box(0.08, p.h * 0.7, 0.05);
      seam.translate(x - p.pitch / 2, 0.1, p.d / 2 + 0.01);
      kit.add(cavity(), seam, where);
    }
  }
}

// ---------------------------------------------------------------------------
// USB-serial modules: CH340G and FT232RL
// ---------------------------------------------------------------------------

/**
 * A PCB-mounted USB-A plug along z, its tip at `tip` (towards −z), its back at
 * `back`, centred on height `y`: a nickel shell with its latch windows, the
 * dark mouth, the white tongue and its four gold contacts.
 */
function usbAPlug(kit: Kit, x: number, y: number, back: number, tip: number): void {
  const len = back - tip;
  const w = 12;
  const h = 4.5;
  const shell = roundedBar(len, w, h, 0.45);
  shell.rotateY(Math.PI / 2);
  shell.translate(x, y - h / 2, (back + tip) / 2);
  kit.add(nickel(), shell);
  const mouth = box(w - 0.7, h - 0.7, 0.05);
  mouth.translate(x, y - (h - 0.7) / 2, tip - 0.03);
  kit.add(cavity(), mouth);
  const tongue = box(w - 1.6, 1.7, 0.06);
  tongue.translate(x, y + 0.05, tip - 0.06);
  kit.add(plastic(0xf2f0e8, 0.45), tongue);
  for (const dx of [-3.75, -1.25, 1.25, 3.75]) {
    const contact = box(dx === -3.75 || dx === 3.75 ? 1.1 : 0.9, 0.12, 0.07);
    contact.translate(x + dx, y - 0.04, tip - 0.08);
    kit.add(goldPlate(), contact);
  }
  // The latch windows top and bottom, and the stamped seam along the bottom.
  for (const dx of [-3.4, 3.4])
    for (const top of [true, false]) {
      const win = box(2.3, 0.03, 2.4);
      win.translate(x + dx, top ? y + h / 2 + 0.002 : y - h / 2 - 0.032, tip + 3.6);
      kit.add(cavity(), win);
    }
  const seam = box(0.12, 0.03, len - 1);
  seam.translate(x, y - h / 2 - 0.03, (back + tip) / 2);
  kit.add(cavity(), seam);
  // The shell's solder tabs, folded down onto the board's pads.
  for (const side of [-1, 1]) {
    const tab = box(0.25, 1.6, 2.2);
    tab.translate(x + side * (w / 2 + 0.1), y - 0.8, back - 1.6);
    kit.add(nickel(), tab);
  }
}

/** The CH340G board: about 51 × 16 mm with its USB-A plug, the header across the near end. */
export const CH340 = { pcb: { w: 16, d: 36 }, plug: 15, overall: 51 } as const;
/** The FT232RL board: 18 × 36 mm. */
export const FT232 = { pcb: { w: 18, d: 36 } } as const;

const usbSerialModuleBuilder: Builder = (cache, settings, def) => {
  const ch340 = String(def.geometry.params?.chip ?? 'CH340G') === 'CH340G';
  return ch340 ? ch340Board(cache, settings, def) : ft232Board(cache, settings, def);
};

/** The 3-pin 5 V / VCC / 3.3 V level header and its jumper cap, as the `voltage` Setting has it. */
function levelJumper(
  g: Group,
  cache: GeometryCache,
  key: string,
  settings: Settings,
  first: number,
  z: number,
): void {
  const pins = new Kit();
  maleHeader(pins, { n: 3, above: 8.5 }, { x: first + P, y: TOP, z });
  for (let i = 0; i < 3; i++) solderJoint(pins, first + i * P, z, TOP, 0.8);
  pins.into(g, cache, `drivers:${key}:jumper-pins`, 'jumper-pins');
  const level = settings.voltage === '3.3V' ? '3.3V' : '5V';
  const cap = new Kit();
  jumperCap(
    cap,
    { h: 6, colour: 0x1a1a1c },
    { x: first + (level === '5V' ? 0.5 : 1.5) * P, y: TOP + 2.6, z },
  );
  cap.into(g, cache, `drivers:${key}:jumper:${level}`, 'jumper');
}

const ch340Board: Builder = (cache, settings, def) => {
  const g = new Group();
  const size = CH340.pcb;
  const c = { x: 2.5 * P, z: 2 - size.d / 2 };
  const far = c.z - size.d / 2;
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 0.8, colour: 0x1d4fa3 }, { x: c.x, y: HEADER, z: c.z });
  board.into(g, cache, 'drivers:ch340:pcb', 'pcb');
  const joints = new Kit();
  for (const [x, z] of spotsOf(def.pins)) solderJoint(joints, x, z, TOP, 0.9);
  joints.into(g, cache, 'drivers:ch340:joints', 'joints');
  const header = new Kit();
  headerSpacers(header, spotsOf(def.pins), HEADER);
  header.into(g, cache, 'drivers:ch340:header', 'header');
  // The USB-A plug off the far end, the board's end inside its shell.
  const usb = new Kit();
  usbAPlug(usb, c.x, HEADER + PCB / 2, far + 3, 2 - CH340.overall);
  usb.into(g, cache, 'drivers:ch340:usb', 'usb');
  levelJumper(g, cache, 'ch340', settings, 0, -2 * P);
  const parts = new Kit();
  // The CH340G (SOIC-16) and its 12 MHz HC-49/S crystal with load capacitors.
  gullPackage(
    parts,
    { w: 9.9, d: 3.9, h: 1.5, alongX: 8, pitch: 1.27, lead: 1.05 },
    { x: c.x, y: TOP, z: -16 },
  );
  hc49(parts, { len: 11.05, w: 4.65, h: 3.5 }, { x: c.x, y: TOP, z: -23.2 });
  // A SOT-23 3.3 V LDO, the resettable fuse (1206) by the plug, and the passives.
  sot23(parts, { x: 1.2, y: TOP, z: -10.5, turn: Math.PI / 2 });
  const fuse = roundedBox(3.2, 0.85, 1.6, 0.12, 0.08);
  fuse.translate(2.1, TOP, -29.2);
  parts.add(moulded(0x5b5d2a, 0.5), fuse);
  for (const side of [-1, 1]) {
    const end = roundedBox(0.5, 0.87, 1.62, 0.05, 0.04);
    end.translate(2.1 + side * 1.35, TOP, -29.2);
    parts.add(tin(), end);
  }
  chips(
    parts,
    [
      [8.4, -9.4, '0603', 'r', true],
      [10.4, -9.4, '0603', 'r', true],
      [12.4, -9.4, '0603', 'r', true],
      [4.1, -10.5, '0603', 'c', true],
      [-0.2, -13.6, '0805', 'c'],
      [12.9, -13.6, '0603', 'c'],
      [12.9, -19, '0603', 'r'],
      [-0.2, -19, '0603', 'r'],
      [1.4, -26.9, '0603', 'c'],
      [11.3, -26.9, '0603', 'c'],
      [10.6, -29.2, '0805', 'c'],
    ],
    TOP,
  );
  parts.into(g, cache, 'drivers:ch340:parts', 'chip');
  // The power, TX and RX LEDs in a row by the header.
  const leds = new Kit();
  (['powerLed', 'txLed', 'rxLed'] as const).forEach((primitive, i) =>
    smdLed(g, leds, cache, 'ch340', primitive, lightColour(def, primitive), {
      x: 8.4 + i * 2,
      z: -6.2,
      turned: true,
    }),
  );
  leds.into(g, cache, 'drivers:ch340:leds', 'led');
  ink(g, 'ch340:chip', ['CH340G', '2247C8'], { w: 8.2, h: 2.8 }, { x: c.x, y: TOP + 1.61, z: -16 });
  ink(g, 'ch340:xtal', ['12.000'], { w: 7, h: 1.6 }, { x: c.x, y: TOP + 3.51, z: -23.2 });
  const silk = print('ch340', size, c, TOP + 0.012, (pen) => {
    // USB D+/D− from the plug to the chip, VBUS down the side, the UART to the header.
    pen.trace(
      [
        [c.x - 1.25, far + 1],
        [c.x - 1.25, -21.5],
        [c.x - 1.9, -19.5],
      ],
      0.25,
    );
    pen.trace(
      [
        [c.x + 1.25, far + 1],
        [c.x + 1.25, -21.5],
        [c.x + 1.9, -19.5],
      ],
      0.25,
    );
    pen.trace(
      [
        [c.x - 3.75, far + 1],
        [-0.6, -28],
        [-0.6, -12],
        [0, -2],
      ],
      0.6,
    );
    pen.trace([
      [7.6, -13],
      [7.6, -4],
      [3 * P, -1.2],
    ]);
    pen.trace([
      [9.5, -13],
      [9.5, -4.5],
      [4 * P, -1.2],
    ]);
    pen.trace(
      [
        [13.3, -2],
        [13.3, -27],
        [11.3, -27.5],
      ],
      0.5,
    );
    for (const [x, z] of [
      [-0.6, -24],
      [13.3, -15],
      [6.4, -11.6],
      [3.4, -20.1],
      [9.2, -20.1],
      [5.2, -8.6],
    ] as const)
      pen.via(x, z);
    for (const pin of def.pins) pen.text(pin.name, pin.offset.x * P, -1.75, 0.62);
    pen.text('5V', 0, -7.3, 0.55);
    pen.text('3V3', 2 * P, -7.3, 0.55);
    ['PWR', 'TXD', 'RXD'].forEach((t, i) => pen.text(t, 8.4 + i * 2, -7.7, 0.45));
    pen.outline(c.x, -16, 11.2, 4.4);
    pen.text('U1', c.x - 6.7, -16, 0.55);
    pen.text('12MHz', c.x, -26.2, 0.5);
  });
  if (silk) g.add(silk);
  for (const leg of legs(cache, 'drivers:ch340', def.pins)) g.add(leg);
  return g;
};

const ft232Board: Builder = (cache, settings, def) => {
  const g = new Group();
  const size = FT232.pcb;
  const c = { x: 2.5 * P, z: 1.8 - size.d / 2 };
  const far = c.z - size.d / 2;
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 1, colour: 0xb8232b }, { x: c.x, y: HEADER, z: c.z });
  for (const x of [c.x - 7, c.x + 7]) mountingHole(board, x, far + 2.6, TOP, 1.1);
  board.into(g, cache, 'drivers:ft232:pcb', 'pcb');
  const joints = new Kit();
  for (const [x, z] of spotsOf(def.pins)) solderJoint(joints, x, z, TOP, 0.9);
  joints.into(g, cache, 'drivers:ft232:joints', 'joints');
  const header = new Kit();
  headerSpacers(header, spotsOf(def.pins), HEADER);
  header.into(g, cache, 'drivers:ft232:header', 'header');
  // The Mini-USB socket at the far end, its mouth facing away.
  const usb = new Kit();
  usbMini(
    usb,
    { len: 9.2, w: 7.7, h: 3.9 },
    { x: c.x, y: TOP, z: far - 0.4 + 4.6, turn: Math.PI / 2 },
  );
  usb.into(g, cache, 'drivers:ft232:usb', 'usb');
  levelJumper(g, cache, 'ft232', settings, 3 * P, -2 * P);
  const parts = new Kit();
  // The FT232RL (SSOP-28) and its decoupling, the USB ferrite and the LED resistors.
  gullPackage(
    parts,
    { w: 10.2, d: 5.3, h: 1.75, alongX: 14, pitch: 0.65, lead: 1.25 },
    { x: c.x, y: TOP, z: -16.5 },
  );
  chips(
    parts,
    [
      [0.5, -9.2, '0603', 'r', true],
      [2.5, -9.2, '0603', 'r', true],
      [4.5, -9.2, '0603', 'r', true],
      [-0.6, -16.5, '0603', 'c', true],
      [13.3, -16.5, '0603', 'c', true],
      [1.6, -21.7, '0603', 'c'],
      [11.1, -21.7, '0603', 'c'],
      [1.2, -25, '0805', 'r', true],
      [11.5, -25, '0805', 'c', true],
      [13.7, -25, '0603', 'c', true],
    ],
    TOP,
  );
  parts.into(g, cache, 'drivers:ft232:parts', 'chip');
  const leds = new Kit();
  (['powerLed', 'txLed', 'rxLed'] as const).forEach((primitive, i) =>
    smdLed(g, leds, cache, 'ft232', primitive, lightColour(def, primitive), {
      x: 0.5 + i * 2,
      z: -6.2,
      turned: true,
    }),
  );
  leds.into(g, cache, 'drivers:ft232:leds', 'led');
  ink(
    g,
    'ft232:chip',
    ['FT232RL', '2239-C'],
    { w: 8.6, h: 3.6 },
    { x: c.x, y: TOP + 1.86, z: -16.5 },
  );
  const silk = print('ft232', size, c, TOP + 0.012, (pen) => {
    pen.trace(
      [
        [c.x - 0.6, far + 2],
        [c.x - 0.6, -24],
        [c.x - 1.3, -19.8],
      ],
      0.25,
    );
    pen.trace(
      [
        [c.x + 0.6, far + 2],
        [c.x + 0.6, -24],
        [c.x + 1.3, -19.8],
      ],
      0.25,
    );
    pen.trace(
      [
        [c.x - 2.4, far + 3],
        [-1.6, -27],
        [-1.6, -4],
        [2 * P, -1.2],
      ],
      0.6,
    );
    pen.trace([
      [c.x + 2, -13.2],
      [3 * P, -1.2],
    ]);
    pen.trace([
      [c.x + 3.3, -13.2],
      [4 * P, -1.2],
    ]);
    pen.trace([
      [c.x - 3.3, -13.2],
      [P, -1.2],
    ]);
    pen.trace([
      [c.x + 4.3, -13.2],
      [14.6, -4],
      [5 * P, -1.2],
    ]);
    for (const [x, z] of [
      [-1.6, -12],
      [14.6, -20],
      [6.4, -11.6],
      [3.2, -22.6],
      [9.6, -22.6],
    ] as const)
      pen.via(x, z);
    for (const pin of def.pins) pen.text(pin.name, pin.offset.x * P, -1.75, 0.62);
    pen.text('5V', 3 * P, -7.3, 0.55);
    pen.text('3.3V', 5 * P, -7.3, 0.55);
    ['PWR', 'TX', 'RX'].forEach((t, i) => pen.text(t, 0.5 + i * 2, -7.7, 0.45));
    pen.outline(c.x, -16.5, 11.6, 5.8);
  });
  if (silk) g.add(silk);
  for (const leg of legs(cache, 'drivers:ft232', def.pins)) g.add(leg);
  return g;
};

// ---------------------------------------------------------------------------
// DRV8833 dual H-bridge module
// ---------------------------------------------------------------------------

/** The DRV8833 module: 18.5 × 16 mm, its two six-pin rows along the long edges. */
export const DRV8833_BOARD = { w: 18.5, d: 16 } as const;

const drv8833BoardBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const size = DRV8833_BOARD;
  const c = { x: 2.5 * P, z: -2.5 * P };
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 0.6, colour: 0x5a2d82 }, { x: c.x, y: HEADER, z: c.z });
  board.into(g, cache, 'drivers:drv8833:pcb', 'pcb');
  const joints = new Kit();
  for (const [x, z] of spotsOf(def.pins)) solderJoint(joints, x, z, TOP, 0.85);
  joints.into(g, cache, 'drivers:drv8833:joints', 'joints');
  const header = new Kit();
  headerSpacers(header, spotsOf(def.pins), HEADER);
  header.into(g, cache, 'drivers:drv8833:header', 'header');
  const parts = new Kit();
  // HTSSOP-16, 5.0 × 4.4 mm, 0.65 mm pitch.
  gullPackage(
    parts,
    { w: 5, d: 4.4, h: 1.0, alongX: 8, pitch: 0.65, lead: 1.0 },
    { x: c.x, y: TOP, z: c.z },
  );
  chips(
    parts,
    [
      [-0.6, c.z - 1.6, '0603', 'c', true],
      [-0.6, c.z + 1.6, '0603', 'r', true],
      [1.4, c.z - 1.6, '0603', 'c', true],
      [11.3, c.z - 1.6, '0805', 'c', true],
      [13.3, c.z - 1.6, '0603', 'c', true],
      [11.3, c.z + 1.8, '0603', 'r', true],
      [13.3, c.z + 1.8, '1206', 'c', true],
    ],
    TOP,
  );
  parts.into(g, cache, 'drivers:drv8833:parts', 'chip');
  ink(
    g,
    'drv8833:chip',
    ['DRV8833', '2341'],
    { w: 4.4, h: 2.4 },
    { x: c.x, y: TOP + 1.11, z: c.z },
  );
  const silk = print('drv8833', size, c, TOP + 0.012, (pen) => {
    // Each output pair runs wide from the chip to its row; inputs fan in from the near row.
    for (let i = 0; i < 4; i++) {
      const x = c.x - 1.95 + i * 1.3;
      pen.trace(
        [
          [x, c.z - 3.2],
          [(2 + i) * P, -4 * P],
          [(2 + i) * P, -5 * P + 1],
        ],
        0.45,
      );
      pen.trace(
        [
          [x, c.z + 3.2],
          [i * P, -1.6],
          [i * P, -1],
        ],
        0.25,
      );
    }
    pen.trace(
      [
        [0, -5 * P + 1],
        [-1.8, c.z],
        [c.x - 2.4, c.z],
      ],
      0.6,
    );
    pen.trace(
      [
        [4 * P, -1],
        [c.x + 2.4, -3.4],
      ],
      0.25,
    );
    pen.trace(
      [
        [5 * P, -1],
        [c.x + 3, -3.4],
      ],
      0.25,
    );
    // Thermal vias from the chip's exposed pad, either side of it.
    for (const sx of [-1, 1]) for (const dz of [-1, 0, 1]) pen.via(c.x + sx * 3.3, c.z + dz);
    for (const pin of def.pins) {
      const z = pin.offset.z * P;
      pen.text(pin.name, pin.offset.x * P, z === 0 ? -1.8 : z + 1.8, 0.55);
    }
    pen.outline(c.x, c.z, 6.4, 5.2);
  });
  if (silk) g.add(silk);
  for (const leg of legs(cache, 'drivers:drv8833', def.pins)) g.add(leg);
  return g;
};

// ---------------------------------------------------------------------------
// L9110S dual motor module, on the Bench
// ---------------------------------------------------------------------------

/**
 * The L9110S module: 29.2 × 23 mm, lying on the Bench behind its plugs, its
 * near edge `BENCH_Z` back. Its long axis runs across x: the header at the
 * left end, the motor terminals at the right.
 */
export const L9110S_BOARD = { w: 29.2, d: 23 } as const;
/** The motor terminals' pitch (mm). */
const MOTOR_WAY = 5;

const l9110sBoardBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const size = L9110S_BOARD;
  const header = def.pins.filter((p) => p.offset.x <= 5);
  const motor = def.pins.filter((p) => p.offset.x > 5);
  const bx = 5 * P;
  const bz = BENCH_Z + size.d / 2;
  // The board rests on its solder tails and four bumpers, just off the Bench.
  const base = BENCH_Y + 1.2;
  const top = base + PCB;
  const left = bx - size.w / 2;
  const right = bx + size.w / 2;
  // The plugs in the Holes: a six-way logic housing and a four-way motor one.
  for (const leg of legs(cache, 'drivers:l9110s:plug', def.pins, 2.5)) g.add(leg);
  const plugs = new Kit();
  for (const pins of [header, motor]) {
    const xs = pins.map((p) => p.offset.x * P);
    const shell = roundedBox(pins.length * P - 0.1, 5.4, 3, 0.25, 0.15);
    shell.translate((Math.min(...xs) + Math.max(...xs)) / 2, 0.6, 0);
    plugs.add(moulded(0x18181a, 0.5), shell);
    for (const x of xs) {
      const latch = box(1.2, 0.05, 0.9);
      latch.translate(x, 6, 0.6);
      plugs.add(cavity(), latch);
    }
  }
  plugs.into(g, cache, 'drivers:l9110s:plugs', 'connector');
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 1, colour: 0x1d6b3b }, { x: bx, y: base, z: bz });
  for (const z of [bz - 9, bz + 9]) mountingHole(board, left + 5.4, z, top, 1.2);
  board.into(g, cache, 'drivers:l9110s:pcb', 'pcb');
  const feet = new Kit();
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const foot = cylinderY(1.2, 1.2, 24);
      foot.translate(bx + sx * (size.w / 2 - 2), BENCH_Y, bz + sz * (size.d / 2 - 2));
      feet.add(plastic(0x2a2a2c, 0.8), foot);
    }
  feet.into(g, cache, 'drivers:l9110s:feet', 'feet');
  // The six-pin header down the left end (B-IA nearest), under the plug's female housing.
  const hx = left + 2.2;
  const headerZ = (i: number) => bz + (i - 2.5) * P;
  const pins = new Kit();
  maleHeader(pins, { n: 6, above: 8.5 }, { x: hx, y: top, z: bz, turn: -Math.PI / 2 });
  for (let i = 0; i < 6; i++) solderJoint(pins, hx, headerZ(i), top, 0.85);
  femaleHeader(
    pins,
    { n: 6, h: 12, mouths: false },
    { x: hx, y: top + 2.6, z: bz, turn: -Math.PI / 2 },
  );
  pins.into(g, cache, 'drivers:l9110s:header', 'header');
  // Two blue 2-way terminals at the right end, entries facing out (+x): motor B nearest.
  const termX = right - 3.8;
  const termZ = (i: number) => bz + (i < 2 ? -5.2 : 5.2) + (i % 2 === 0 ? -1 : 1) * (MOTOR_WAY / 2);
  const blocks = new Kit();
  for (const z of [bz - 5.2, bz + 5.2])
    screwTerminal(
      blocks,
      { ways: 2, pitch: MOTOR_WAY, d: 7.6, h: 10, colour: 0x2563c9 },
      { x: termX, y: top, z, turn: Math.PI / 2 },
    );
  blocks.into(g, cache, 'drivers:l9110s:terminals', 'terminal');
  // The two L9110S chips (SOP-8), their decoupling, pull-ups and the bulk capacitor.
  const chipX = bx + 0.5;
  const chipZ = [bz - 5.5, bz + 5.5];
  const parts = new Kit();
  for (const z of chipZ)
    gullPackage(
      parts,
      { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27, lead: 1.05 },
      { x: chipX, y: top, z },
    );
  chips(
    parts,
    [
      [chipX - 5, chipZ[0]!, '0805', 'c', true],
      [chipX - 5, chipZ[1]!, '0805', 'c', true],
      [chipX - 7, chipZ[0]! - 1.4, '0603', 'r', true],
      [chipX - 7, chipZ[0]! + 1.4, '0603', 'r', true],
      [chipX - 7, chipZ[1]! - 1.4, '0603', 'r', true],
      [chipX - 7, chipZ[1]! + 1.4, '0603', 'r', true],
      [chipX - 5, bz + 2.4, '0603', 'r', true],
    ],
    top,
  );
  parts.into(g, cache, 'drivers:l9110s:parts', 'chip');
  const caps = new Kit();
  electrolytic(caps, chipX + 5.6, top, bz, 2.5, 7);
  caps.into(g, cache, 'drivers:l9110s:caps', 'capacitor');
  const leds = new Kit();
  smdLed(g, leds, cache, 'l9110s', 'powerLed', lightColour(def, 'powerLed'), {
    x: chipX - 5,
    y: top,
    z: bz - 0.6,
    turned: true,
  });
  leds.into(g, cache, 'drivers:l9110s:leds', 'led');
  for (const z of chipZ)
    ink(
      g,
      `l9110s:chip:${z}`,
      ['L9110S', '2309'],
      { w: 4.4, h: 2.6 },
      { x: chipX, y: top + 1.61, z },
    );
  const silk = print('l9110s', size, { x: bx, z: bz }, top + 0.012, (pen) => {
    // Wide motor traces from each chip to its terminal, the inputs from the header.
    for (const [i, z] of chipZ.entries()) {
      for (const k of [0, 1])
        pen.trace(
          [
            [chipX + 1.9, z + (k === 0 ? -2.4 : 2.4)],
            [termX - 5, termZ(i * 2 + k)],
            [termX - 2.5, termZ(i * 2 + k)],
          ],
          0.9,
        );
      for (const k of [0, 1])
        pen.trace(
          [
            [hx + 1.3, headerZ(i === 0 ? k : 4 + k)],
            [chipX - 3.2, z + (k === 0 ? -1 : 1)],
          ],
          0.3,
        );
    }
    pen.trace(
      [
        [hx + 1.3, headerZ(2)],
        [chipX - 3, bz - 0.4],
        [chipX + 3, bz - 0.4],
      ],
      0.8,
    );
    pen.trace(
      [
        [hx + 1.3, headerZ(3)],
        [chipX + 5.6, bz + 0.8],
      ],
      0.8,
    );
    for (const [x, z] of [
      [chipX - 2.6, bz - 2.2],
      [chipX + 2.6, bz + 2.2],
      [chipX + 3.4, bz - 8.6],
      [chipX + 3.4, bz + 8.6],
    ] as const)
      pen.via(x, z);
    header.forEach((pin, i) => pen.text(pin.name, hx + 3.1, headerZ(i), 0.55));
    pen.text('MOTOR-B', termX - 6.6, bz - 9.6, 0.65);
    pen.text('MOTOR-A', termX - 6.6, bz + 9.6, 0.65);
    pen.text('PWR', chipX - 3.2, bz - 0.6, 0.45);
    for (const z of chipZ) pen.outline(chipX, z, 5.4, 4.4);
  });
  if (silk) g.add(silk);
  // Short leads: a ribbon from the logic plug up into the header's housing,
  // and four motor leads round into the terminals' entries.
  const logicColours = [0xef8a17, 0xf2cf2c, 0x1b1b1d, 0xc62828, 0x2e8b3e, 0x2a62c9];
  const housingTop = top + 2.6 + 12;
  header.forEach((pin, i) => {
    const x = pin.offset.x * P;
    const z = headerZ(i);
    g.add(
      mesh(
        cache.part(`drivers:l9110s:wire:${pin.id}`, () =>
          wireGeometry([
            [x, 6, 0],
            [x, 11, 3],
            [(x + hx) / 2, housingTop + 5, z - 14],
            [hx, housingTop + 3, z - 2],
            [hx, housingTop, z],
          ]),
        ),
        plastic(logicColours[i] ?? 0x1b1b1d, 0.45),
        `wire-${pin.id}`,
      ),
    );
  });
  const motorColours = [0x2e8b3e, 0xf2cf2c, 0xc62828, 0x1b1b1d];
  const entryX = right;
  const entryY = top + 10 * 0.345;
  motor.forEach((pin, i) => {
    const x = pin.offset.x * P;
    const z = termZ(i);
    const out = entryX + 4 + i * 1.4;
    g.add(
      mesh(
        cache.part(`drivers:l9110s:wire:${pin.id}`, () =>
          wireGeometry(
            [
              [x, 6, 0],
              [x, 10, 4],
              [out, entryY + 5, z - 12],
              [out, entryY + 1, z],
              [entryX + 2, entryY, z],
              [entryX - 0.8, entryY, z],
            ],
            0.6,
          ),
        ),
        plastic(motorColours[i] ?? 0x1b1b1d, 0.4),
        `wire-${pin.id}`,
      ),
    );
  });
  return g;
};

// ---------------------------------------------------------------------------
// BTS7960 43 A H-bridge module, on the Bench
// ---------------------------------------------------------------------------

/** The BTS7960 module's board, its finned heatsink below it, its near edge `BENCH_Z` behind the plug. */
export const BTS7960_BOARD = { w: 50, d: 50, sink: 20 } as const;

/**
 * A TO-263-7 (D²PAK-7) power package, its seven leads towards −z: the
 * moulded body on its exposed tab, the leads bending down to the board.
 */
function to263(kit: Kit, at: { x: number; y: number; z: number }): void {
  const where: Place = { ...at, turn: Math.PI / 2 };
  // Local: body length (9.2) along x, its width (10.0) along z, leads off +x.
  const body = roundedBox(9.2, 4.4, 10, 0.25, 0.18);
  body.translate(0, 0.05, 0);
  kit.add(moulded(0x18181a, 0.55), body, where);
  const tab = box(1.4, 1.3, 8);
  tab.translate(-4.6 - 0.7, 0, 0);
  kit.add(tin(), tab, where);
  // The moulding's parting line and an ejector-pin mark on top.
  const seam = roundedBox(9.3, 0.15, 10.1, 0.28, 0.04);
  seam.translate(0, 1.7, 0);
  kit.add(moulded(0x101012, 0.5), seam, where);
  const ejector = cylinderY(0.9, 0.02, 32);
  ejector.translate(-2.6, 4.45, 3.2);
  kit.add(moulded(0x0e0e10, 0.35), ejector, where);
  const lead = tin();
  for (let i = 0; i < 7; i++) {
    const z = (i - 3) * 1.27;
    const out = box(1.4, 0.5, 0.6);
    out.translate(4.6 + 0.7, 1.2, z);
    const drop = box(0.5, 1.6, 0.6);
    drop.translate(4.6 + 1.25, 0, z);
    const foot = box(1.4, 0.5, 0.6);
    foot.translate(4.6 + 1.9, 0, z);
    kit.add(lead, out, where).add(lead, drop, where).add(lead, foot, where);
  }
}

const bts7960BoardBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const size = BTS7960_BOARD;
  const logic = def.pins.filter((p) => p.offset.x <= 7);
  const power = def.pins.filter((p) => p.offset.x > 7);
  const bx = 6 * P;
  const bz = BENCH_Z + size.d / 2;
  const base = BENCH_Y + size.sink;
  const top = base + PCB;
  // The plugs in the Holes: an eight-way logic housing and a four-way power one.
  for (const leg of legs(cache, 'drivers:bts7960:plug', def.pins, 2.5)) g.add(leg);
  const plugs = new Kit();
  for (const pins of [logic, power]) {
    const xs = pins.map((p) => p.offset.x * P);
    const shell = roundedBox(pins.length * P - 0.1, 5.4, 3, 0.25, 0.15);
    shell.translate((Math.min(...xs) + Math.max(...xs)) / 2, 0.6, 0);
    plugs.add(moulded(0x18181a, 0.5), shell);
    for (const x of xs) {
      const latch = box(1.2, 0.05, 0.9);
      latch.translate(x, 6, 0.6);
      plugs.add(cavity(), latch);
    }
  }
  plugs.into(g, cache, 'drivers:bts7960:plugs', 'connector');
  // The finned heatsink on the Bench, black anodised.
  const sink = new Kit();
  const anodised = brushed(0x1d1e21, 0.42);
  const plate = roundedBox(size.w, 4, size.d, 0.8, 0.3);
  plate.translate(bx, base - 4, bz);
  sink.add(anodised, plate);
  const fins = 12;
  for (let i = 0; i < fins; i++) {
    const fin = roundedBox(1.6, size.sink - 4, size.d, 0.3, 0.25);
    fin.translate(bx - size.w / 2 + 0.8 + (i * (size.w - 1.6)) / (fins - 1), BENCH_Y, bz);
    sink.add(anodised, fin);
  }
  sink.into(g, cache, 'drivers:bts7960:heatsink', 'heatsink');
  const board = new Kit();
  modulePcb(
    board,
    { w: size.w, d: size.d, h: PCB, r: 1.5, colour: 0xb8232b },
    { x: bx, y: base, z: bz },
  );
  board.into(g, cache, 'drivers:bts7960:pcb', 'pcb');
  // Four M3 screws through the board into the heatsink.
  const screws = new Kit();
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = bx + sx * 21.5;
      const z = bz + sz * 21.5;
      mountingHole(screws, x, z, top, 1.6);
      const head = slottedHead(2.75, 1.8, 0.55);
      head.translate(x, top, z);
      screws.add(nickel(), head);
    }
  screws.into(g, cache, 'drivers:bts7960:screws', 'screws');
  // The logic header at the near edge, under the plug's female housing.
  const headerZ = bz - size.d / 2 + 4;
  const headerX = 3.5 * P;
  const logicHeader = new Kit();
  maleHeader(logicHeader, { n: 8, above: 8.5 }, { x: headerX, y: top, z: headerZ });
  for (let i = 0; i < 8; i++) solderJoint(logicHeader, i * P, headerZ, top, 0.85);
  femaleHeader(
    logicHeader,
    { n: 8, h: 12, mouths: false },
    { x: headerX, y: top + 2.6, z: headerZ },
  );
  logicHeader.into(g, cache, 'drivers:bts7960:logic-header', 'header');
  // The motor and battery terminals along the right edge, entries facing out (+x).
  const termX = bx + size.w / 2 - 5.5;
  const termPitch = 7.5;
  const termZ = (i: number) => bz - 1.5 * termPitch + i * termPitch;
  const terminals = new Kit();
  screwTerminal(
    terminals,
    { ways: 4, pitch: termPitch, d: 10, h: 12.5, colour: 0x2f8f4a },
    { x: termX, y: top, z: bz, turn: Math.PI / 2 },
  );
  terminals.into(g, cache, 'drivers:bts7960:terminals', 'terminal');
  // The two half-bridges, the 74HC244 buffer, the bulk capacitor and the passives.
  const parts = new Kit();
  for (const x of [bx - 14, bx + 1]) to263(parts, { x, y: top, z: bz + 9 });
  gullPackage(
    parts,
    { w: 6.5, d: 4.4, h: 1.0, alongX: 10, pitch: 0.65, lead: 1.0 },
    { x: bx - 6, y: top, z: bz - 9 },
  );
  chips(
    parts,
    [
      [bx - 6, bz - 4.4, '0603', 'c'],
      [bx - 11.5, bz - 9, '0603', 'r', true],
      [bx - 13.5, bz - 9, '0603', 'r', true],
      [bx - 0.5, bz - 9, '0603', 'r', true],
      [bx + 1.5, bz - 9, '0603', 'r', true],
      [bx - 16.5, bz + 0.5, '0805', 'r'],
      [bx - 1.5, bz + 0.5, '0805', 'r'],
      [bx - 11.5, bz + 0.5, '0805', 'c'],
      [bx + 3.5, bz + 0.5, '0805', 'c'],
      [bx + 13, bz + 17, '1206', 'c', true],
      [bx - 21, bz + 4, '1206', 'c', true],
    ],
    top,
  );
  parts.into(g, cache, 'drivers:bts7960:parts', 'chip');
  const caps = new Kit();
  electrolytic(caps, bx + 9, top, bz - 7, 4, 10);
  caps.into(g, cache, 'drivers:bts7960:caps', 'capacitor');
  for (const x of [bx - 14, bx + 1])
    ink(
      g,
      `bts7960:chip:${x}`,
      ['BTS7960B', '2321 AB'],
      { w: 8, h: 4 },
      { x, y: top + 4.46, z: bz + 8.4 },
    );
  ink(
    g,
    'bts7960:buffer',
    ['74HC244'],
    { w: 5.6, h: 1.6 },
    { x: bx - 6, y: top + 1.11, z: bz - 9 },
  );
  const silk = print('bts7960', { w: size.w, d: size.d }, { x: bx, z: bz }, top + 0.012, (pen) => {
    // Wide copper pours from the half-bridges to the terminals, thin signal tracks from the buffer.
    for (const [x, i] of [
      [bx - 14, 0],
      [bx + 1, 1],
    ] as const)
      pen.trace(
        [
          [x, bz + 16],
          [x, bz + 21],
          [termX - 4, bz + 21],
          [termX - 4, termZ(i)],
        ],
        2.2,
      );
    pen.trace(
      [
        [bx + 9, bz - 7],
        [termX - 4, termZ(2)],
      ],
      2.2,
    );
    pen.trace(
      [
        [bx - 22, bz - 2],
        [bx - 22, bz + 23],
        [termX + 2, bz + 23],
      ],
      1.8,
    );
    for (let i = 0; i < 8; i++)
      pen.trace(
        [
          [i * P, headerZ + 1.3],
          [i * P, headerZ + 3.5],
          [bx - 8.9 + (i % 5) * 0.65, bz - 11.6],
        ],
        0.3,
      );
    for (const x of [bx - 14, bx + 1]) for (let i = 0; i < 4; i++) pen.via(x - 3 + i * 2, bz + 1.8);
    for (const [x, z] of [
      [bx + 4, bz - 14],
      [bx - 18, bz - 6],
      [bx + 15, bz + 2],
    ] as const)
      pen.via(x, z);
    for (const pin of logic) pen.text(pin.name, pin.offset.x * P, headerZ + 2.9, 0.75);
    power.forEach((pin, i) => pen.text(pin.name, termX - 8.6, termZ(i), 1.3));
    pen.outline(bx - 6, bz - 9, 8.2, 6.6);
    pen.text('BTS7960 H-BRIDGE', bx - 6, bz - 15, 1.2);
  });
  if (silk) g.add(silk);
  // The wires: a ribbon from the logic plug up to the header's housing, heavy
  // leads from the power plug round to the terminals.
  const logicColours = [
    0xef8a17, 0xf2cf2c, 0x2e8b3e, 0x2a62c9, 0x7b3fa6, 0x8a8d90, 0xc62828, 0x1b1b1d,
  ];
  logic.forEach((pin, i) => {
    const x = pin.offset.x * P;
    const housingTop = top + 2.6 + 12;
    g.add(
      mesh(
        cache.part(`drivers:bts7960:wire:${pin.id}`, () =>
          wireGeometry([
            [x, 6, 0],
            [x, 11, 3],
            [x, housingTop + 4, headerZ - 14],
            [x, housingTop + 3, headerZ - 2],
            [x, housingTop, headerZ],
          ]),
        ),
        plastic(logicColours[i] ?? 0x1b1b1d, 0.45),
        `wire-${pin.id}`,
      ),
    );
  });
  const powerColours = [0xef8a17, 0x2a62c9, 0xc62828, 0x1b1b1d];
  const entryX = termX + 5;
  power.forEach((pin, i) => {
    const x = pin.offset.x * P;
    const z = termZ(i);
    const y = top + 12.5 * 0.345;
    g.add(
      mesh(
        cache.part(`drivers:bts7960:wire:${pin.id}`, () =>
          wireGeometry(
            [
              [x, 6, 0],
              [x + 1, 12, 5],
              [entryX + 9 + i * 2.2, y + 4, z - 10],
              [entryX + 4, y, z - 0.6],
              [entryX - 0.8, y, z],
            ],
            0.9,
          ),
        ),
        plastic(powerColours[i] ?? 0x1b1b1d, 0.4),
        `wire-${pin.id}`,
      ),
    );
  });
  return g;
};

// ---------------------------------------------------------------------------
// TMC2208 step-stick (SilentStepStick-style carrier)
// ---------------------------------------------------------------------------

/** The TMC2208 carrier: 15.24 × 20.32 mm, the chip under the board, its heatsink on top. */
export const TMC2208_BOARD = { w: 20.32, d: 15.24 } as const;

/**
 * The TMC2208 v3-style step-stick: green, its QFN-28 chip on the underside
 * over thermal vias, a black pin-fin heatsink stuck on top over them, a small
 * current-adjust trimmer and the sense resistors. Legs only where it has Pins.
 */
export const tmcStepStickBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const size = TMC2208_BOARD;
  const c = { x: 3.5 * P, z: -2.5 * P };
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 0.6, colour: 0x135a3c }, { x: c.x, y: HEADER, z: c.z });
  board.into(g, cache, 'drivers:tmc2208:pcb', 'pcb');
  const joints = new Kit();
  for (const [x, z] of spotsOf(def.pins)) solderJoint(joints, x, z, TOP, 0.8);
  joints.into(g, cache, 'drivers:tmc2208:joints', 'joints');
  const header = new Kit();
  headerSpacers(header, spotsOf(def.pins), HEADER);
  header.into(g, cache, 'drivers:tmc2208:header', 'header');
  // The chip on the underside, between the header rows.
  const under = new Kit();
  qfn(under, { w: 5, d: 5, h: 0.9, perSide: 7, pitch: 0.5 }, { x: c.x, y: HEADER - 0.9, z: c.z });
  under.into(g, cache, 'drivers:tmc2208:chip', 'chip');
  const mark = marking(
    'drivers:tmc2208:chip',
    ['TMC2208', 'C2241'],
    { w: 4.8, h: 2.4 },
    { x: c.x, y: -(HEADER - 0.92), z: -c.z },
    { colour: CHIP_INK },
  );
  if (mark) {
    // Turned over to face down, under the chip.
    mark.rotation.x = Math.PI;
    g.add(mark);
  }
  const parts = new Kit();
  // The thermal tape and the pin-fin sink over the chip's thermal vias.
  const tape = roundedBox(9, 0.25, 9, 0.3, 0.05);
  tape.translate(c.x + 1, TOP + 0.03, c.z);
  parts.add(plastic(0x8d9094, 0.8), tape);
  const anodised = brushed(0x1d1e21, 0.4);
  const sinkBase = roundedBox(9, 1.5, 9, 0.4, 0.2);
  sinkBase.translate(c.x + 1, TOP + 0.28, c.z);
  parts.add(anodised, sinkBase);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const fin = roundedBox(1.5, 4, 1.5, 0.3, 0.2);
      fin.translate(c.x + 1 - 3.3 + i * 2.2, TOP + 1.78, c.z - 3.3 + j * 2.2);
      parts.add(anodised, fin);
    }
  // The current-adjust trimmer: a 3 mm square body and its cross-slotted rotor.
  const pot = roundedBox(3.2, 1.1, 3.6, 0.25, 0.12);
  pot.translate(1.5, TOP, c.z);
  const rotor = cylinderY(1.2, 0.5, 32);
  rotor.translate(1.5, TOP + 1.1, c.z);
  parts.add(plastic(0x2a5fbf, 0.45), pot).add(plastic(0xf1f0ea, 0.45), rotor);
  for (const turn of [0, Math.PI / 2]) {
    const slot = box(1.7, 0.05, 0.3);
    slot.rotateY(turn);
    slot.translate(1.5, TOP + 1.6, c.z);
    parts.add(cavity(), slot);
  }
  for (const side of [-1, 1]) {
    const tab = box(1, 0.15, 0.8);
    tab.translate(1.5, TOP, c.z + side * 2.1);
    parts.add(tin(), tab);
  }
  chips(
    parts,
    [
      [16.9, c.z - 3.3, '1206', 'r', true],
      [16.9, c.z + 0.4, '1206', 'r', true],
      [16.9, c.z + 3.3, '0603', 'c'],
      [1.5, c.z - 3.6, '0603', 'c'],
      [1.5, c.z + 3.6, '0603', 'r'],
    ],
    TOP,
  );
  parts.into(g, cache, 'drivers:tmc2208:parts', 'heatsink');
  const silk = print('tmc2208', size, c, TOP + 0.012, (pen) => {
    for (const pin of def.pins) {
      const x = pin.offset.x * P;
      const z = pin.offset.z * P;
      pen.text(pin.name, x, z + (z < c.z ? 1.5 : -1.5), 0.55);
    }
    // The exposed copper over the chip's thermal vias, a rim of it round the heatsink.
    pen.ctx.fillStyle = '#cdbb86';
    pen.ctx.fillRect(...pen.at(c.x + 1 - 5, c.z - 5), pen.mm(10), pen.mm(10));
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) pen.via(c.x + 1 - 4.75 + i * 1.9, c.z - 4.75 + j * 1.9);
    pen.text('TMC2208', 1.8, c.z + 5.2, 0.6);
  });
  if (silk) g.add(silk);
  for (const leg of legs(cache, 'drivers:tmc2208', def.pins)) g.add(leg);
  return g;
};

export const DRIVER_BUILDERS: Readonly<Record<string, Builder>> = {
  usbSerialModule: usbSerialModuleBuilder,
  drv8833Board: drv8833BoardBuilder,
  l9110sBoard: l9110sBoardBuilder,
  bts7960Board: bts7960BoardBuilder,
};
