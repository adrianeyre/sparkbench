import { Group, TorusGeometry, type BufferGeometry, type Object3D } from 'three/webgpu';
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
  goldPlate,
  metal,
  moulded,
  nickel,
  plastic,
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
  Kit,
  chips,
  gullPackage,
  hc49,
  jumperCap,
  mergeGeometries,
  qfn,
  roundedBox,
  shieldCan,
  smdCrystal,
  sot223,
  sot23,
} from './parts';

/**
 * Procedural models for the wired and network comms modules (#286, ADR-0080,
 * ADR-0101), generic look-alikes with silkscreen Pin names and plain part
 * numbers only, no makers' names:
 *
 * - **MAX485**: a 44 × 14 mm blue board, the SOIC-8 transceiver, R1–R4, the
 *   120 Ω terminator R7, a power LED and the green A/B screw terminal, with a
 *   4-pin header at each end.
 * - **MCP2515**: a 44 × 28 mm blue board, the SOIC-18 controller, the SOIC-8
 *   transceiver, its HC-49 crystal, the J1 terminator jumper, the 7-pin header
 *   at one end and the CANH/CANL header and screw terminal at the other.
 * - **W5500**: a 28 × 55 mm board with the LQFP-48 chip, its 25 MHz crystal,
 *   the SOT-223 regulator, the RJ45 jack with built-in magnetics and LEDs at
 *   the far end, and the 2 × 5 header at the near end.
 * - **SIM800L**: a 25 × 23 mm red board, the shielded modem can between its
 *   two rows of six pins, the micro-SIM holder, the status LED and the coiled
 *   spring antenna on the NET pad.
 * - **PN532**: a 43 × 41 mm red board with the printed antenna loop round its
 *   far half, the QFN-40 chip, crystal, regulator and the two-way DIP switch.
 * - **RDM6300**: a 38.5 × 19 mm green board and its flat enamelled-copper
 *   antenna coil lying beside it on the Bench, joined by two leads.
 * - **TEA5767**: a 30 × 30 mm blue breakout on a 4-pin header, the radio's
 *   small shielded sub-board, the headphone amplifier and two 3.5 mm jacks.
 *
 * All but the TEA5767 stand on the Bench (`mount: 'bench'`): each Pin is a
 * header pin standing up through the board (`terminal:<pin>`), its top at
 * TERMINAL_HEIGHT where Wires land, as the nRF24L01's.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

/** A Bench module's board: its underside this high off the Bench, and its thickness. */
const BENCH_Y = 1;
const PCB = 1.2;
const BENCH_TOP = BENCH_Y + PCB;
/** The header's moulded spacer on top of a Bench module's board. */
const SPACER = 2.5;
/** A breadboard module's header: spacer height, then the board on top. */
const HEADER = 2.5;
const TOP = HEADER + PCB;

const xz = (pin: PinDefinition) => [pin.offset.x * P, pin.offset.z * P] as const;

interface BenchStyle {
  /** The board: its centre (mm, from Pin 1's spot), size, corner radius and solder-mask colour. */
  readonly board: { cx: number; cz: number; w: number; d: number; r?: number; colour: number };
  /** Mounting holes, (x, z) in mm. */
  readonly holes?: readonly (readonly [number, number])[];
  /** Adds the parts on the board's top (y = `top`). */
  readonly parts: (kit: Kit, top: number) => void;
  /** Where each Pin's name goes, relative to its Pin (mm). */
  readonly label: (pin: PinDefinition) => readonly [number, number];
  /** Pin-name size (mm). */
  readonly labelSize?: number;
  /** Extra silkscreen and copper, `(x, z)` in mm from Pin 1's spot via `at`. */
  readonly draw?: (
    ctx: CanvasRenderingContext2D,
    mm: (v: number) => number,
    at: (x: number, z: number) => readonly [number, number],
  ) => void;
  /** Chip markings: lines, size, where. */
  readonly marks?: readonly {
    readonly lines: readonly string[];
    readonly w: number;
    readonly h: number;
    readonly x: number;
    readonly y: number;
    readonly z: number;
  }[];
  /** Anything beyond the board (a coil on the Bench), as its own meshes. */
  readonly extra?: (kit: Kit) => void;
}

/** A Bench module: its header pins as terminals, the board under their spacers, its parts and print. */
function benchModule(
  cache: GeometryCache,
  def: ComponentDefinition,
  key: string,
  s: BenchStyle,
): Group {
  const g = new Group();
  for (const pin of def.pins) {
    const [x, z] = xz(pin);
    g.add(
      mesh(
        cache.part(`${key}:terminal:${pin.id}`, () => {
          const shaft = box(0.64, TERMINAL_HEIGHT - 0.4 - 0.3, 0.64);
          shaft.translate(x, 0.3, z);
          const tip = cylinderY(0.45, 0.4, 4, 0.12);
          tip.rotateY(Math.PI / 4);
          tip.translate(x, TERMINAL_HEIGHT - 0.4, z);
          return mergeGeometries([shaft, tip]);
        }),
        goldPlate(),
        `terminal:${pin.id}`,
      ),
    );
  }
  const b = s.board;
  const board = new Kit();
  modulePcb(
    board,
    { w: b.w, d: b.d, h: PCB, r: b.r ?? 0.8, colour: b.colour },
    { x: b.cx, y: BENCH_Y, z: b.cz },
  );
  for (const [hx, hz] of s.holes ?? []) mountingHole(board, hx, hz, BENCH_TOP, 1.5);
  board.into(g, cache, `${key}:board`, 'pcb');

  const header = new Kit();
  for (const pin of def.pins) {
    const [x, z] = xz(pin);
    const spacer = roundedBox(P - 0.08, SPACER, P - 0.08, 0.25, 0.12);
    spacer.translate(x, BENCH_TOP, z);
    header.add(moulded(0x141416, 0.5), spacer);
    // The solder tail under the board, holding it off the Bench.
    const tail = cylinderY(0.5, BENCH_Y, 12, 0.3);
    tail.translate(x, 0, z);
    header.add(tin(), tail);
  }
  // Pin 1 has a square pad, showing round its spacer.
  const first = def.pins[0];
  if (first) {
    const [x, z] = xz(first);
    const square = box(2.3, 0.03, 2.3);
    square.translate(x, BENCH_TOP, z);
    header.add(tin(), square);
  }
  header.into(g, cache, `${key}:header`, 'header');

  const parts = new Kit();
  s.parts(parts, BENCH_TOP);
  parts.into(g, cache, `${key}:parts`, 'parts');
  if (s.extra) {
    const extra = new Kit();
    s.extra(extra);
    extra.into(g, cache, `${key}:extra`, 'antenna');
  }

  for (const [i, m] of (s.marks ?? []).entries()) {
    const label = marking(
      `${key}:mark:${i}`,
      m.lines,
      { w: m.w, h: m.h },
      { x: m.x, y: m.y, z: m.z },
      { colour: '#c9c9c9' },
    );
    if (label) g.add(label);
  }
  const x0 = b.cx - b.w / 2;
  const z0 = b.cz - b.d / 2;
  const at = (x: number, z: number) => [x - x0, z - z0] as const;
  const print = pcbPrint(
    key,
    { w: b.w, d: b.d },
    { x: b.cx, y: BENCH_TOP + 0.012, z: b.cz },
    (ctx, mm) => {
      s.draw?.(ctx, mm, at);
      for (const pin of def.pins) {
        const [x, z] = xz(pin);
        const [dx, dz] = s.label(pin);
        const [px, pz] = at(x + dx, z + dz);
        const size = s.labelSize ?? (pin.name.length > 3 ? 0.75 : 0.95);
        silkText(ctx, mm, pin.name, px, pz, size);
      }
    },
  );
  if (print) g.add(print);
  return g;
}

/** A small SMD LED: a clear coloured lens on a white body. */
function smdLed(kit: Kit, x: number, y: number, z: number, lens = 0xd94040): void {
  kit.add(plastic(0xf0efea, 0.4), box(1.6, 0.5, 0.8), { x, y, z });
  kit.add(translucent(lens, 0.75), box(1.2, 0.25, 0.7), { x, y: y + 0.5, z });
}

/**
 * A green rising-clamp screw terminal of `n` ways at 5.08 mm, its ways along
 * z, wire mouths facing +x (or −x with `face: -1`): the moulded body, a
 * nickel screw with its slot in each, and the dark mouths.
 */
function screwTerminal(
  kit: Kit,
  n: number,
  at: { x: number; y: number; z: number },
  face: 1 | -1 = 1,
): void {
  const pitch = 5.08;
  const len = n * pitch;
  const body = roundedBox(7.6, 10, len - 0.1, 0.5, 0.3);
  kit.add(plastic(0x1f8a43, 0.45), body, at);
  for (let i = 0; i < n; i++) {
    const z = at.z + (i - (n - 1) / 2) * pitch;
    const screw = cylinderY(1.5, 0.9, 32);
    screw.translate(at.x - face * 1, at.y + 9.3, z);
    kit.add(nickel(), screw);
    const slot = box(2.6, 0.2, 0.45);
    slot.translate(at.x - face * 1, at.y + 10.05, z);
    kit.add(cavity(), slot);
    // The wire's square mouth on the front face, and the clamp's metal inside it.
    const mouth = box(0.2, 3, 3.2);
    mouth.translate(at.x + face * 3.81, at.y + 3, z);
    kit.add(cavity(), mouth);
    const clamp = box(0.15, 0.6, 2.8);
    clamp.translate(at.x + face * 3.7, at.y + 3.1, z);
    kit.add(nickel(), clamp);
  }
}

// ---------------------------------------------------------------------------
// MAX485
// ---------------------------------------------------------------------------

const max485: Builder = (cache, _settings, def) => {
  const cx = 8 * P;
  const cz = -1.5 * P;
  return benchModule(cache, def, 'wired:max485', {
    board: { cx, cz, w: 44, d: 14, r: 0.8, colour: 0x1c4ea4 },
    parts(kit, top) {
      // The transceiver, pin 1 towards the RO end.
      gullPackage(
        kit,
        { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27 },
        { x: cx - 8, y: top, z: cz },
      );
      // R1–R4 (10 kΩ) by the logic header, the 0.1 µF, the LED's resistor and R7 (120 Ω).
      chips(
        kit,
        [
          [cx - 15, cz + 3, '0805', 'r'],
          [cx - 15, cz + 1, '0805', 'r'],
          [cx - 15, cz - 1, '0805', 'r'],
          [cx - 15, cz - 3, '0805', 'r'],
          [cx - 3.5, cz + 2.5, '0805', 'c', true],
          [cx + 1, cz - 3.5, '0805', 'r'],
          [cx + 4.5, cz + 0.5, '0805', 'r'],
          [cx + 4.5, cz - 2, '0805', 'r'],
          [cx + 7, cz + 0.5, '0805', 'r'],
        ],
        top,
      );
      smdLed(kit, cx + 1, top, cz - 5.2, 0xd94040);
      // The A/B screw terminal, its mouths facing the VCC end.
      screwTerminal(kit, 2, { x: cx + 13, y: top, z: cz }, 1);
    },
    label: (pin) => [pin.offset.x === 0 ? 2.6 : -2.6, 0],
    marks: [{ lines: ['485', 'CPA'], w: 4, h: 2.8, x: cx - 8, y: BENCH_TOP + 1.61, z: cz }],
    draw(ctx, mm, at) {
      const [lx, lz] = at(cx + 4.2, cz - 5.2);
      silkText(ctx, mm, 'R7 120', ...at(cx + 4.5, cz + 2.2), 0.7);
      silkText(ctx, mm, 'PWR', lx, lz, 0.7);
      silkText(ctx, mm, 'U1', ...at(cx - 8, cz + 4), 0.8);
      silkText(ctx, mm, 'RS-485', ...at(cx - 1, cz + 5.3), 1);
      silkText(ctx, mm, 'A', ...at(cx + 18, cz + 2.54), 0.9);
      silkText(ctx, mm, 'B', ...at(cx + 18, cz - 2.54), 0.9);
      // Traces from the chip to the headers, under the mask.
      ctx.strokeStyle = '#2a63c4';
      ctx.lineWidth = mm(0.3);
      for (const dz of [-1.9, -0.6, 0.6, 1.9]) {
        const [a, bz] = at(cx - 10.5, cz + dz);
        const [c] = at(-1, 0);
        ctx.beginPath();
        ctx.moveTo(mm(a), mm(bz));
        ctx.lineTo(mm(c + 3), mm(bz));
        ctx.stroke();
      }
      for (const dz of [-1.9, 1.9]) {
        const [a, bz] = at(cx - 5.5, cz + dz);
        const [c] = at(cx + 9, 0);
        ctx.beginPath();
        ctx.moveTo(mm(a), mm(bz));
        ctx.lineTo(mm(c), mm(bz));
        ctx.stroke();
      }
    },
  });
};

// ---------------------------------------------------------------------------
// MCP2515
// ---------------------------------------------------------------------------

const mcp2515: Builder = (cache, settings, def) => {
  const cx = 21;
  const cz = -3 * P;
  const crystal = String(settings.crystal ?? def.settings.crystal?.default ?? '8MHz');
  const jumper = settings.terminator ?? def.settings.terminator?.default ?? true;
  return benchModule(cache, def, `wired:mcp2515:${crystal}:${jumper ? 'j' : 'n'}`, {
    board: { cx, cz, w: 44, d: 28, r: 1, colour: 0x1c4ea4 },
    holes: [
      [cx - 18.5, cz + 11],
      [cx + 18.5, cz + 11],
      [cx - 18.5, cz - 11],
      [cx + 18.5, cz - 11],
    ],
    parts(kit, top) {
      // The controller (SOIC-18), its crystal and load capacitors.
      gullPackage(
        kit,
        { w: 11.55, d: 7.5, h: 2.35, alongX: 9, pitch: 1.27 },
        { x: cx - 6, y: top, z: cz + 3 },
      );
      hc49(kit, { len: 11, w: 4.6, h: 3.6 }, { x: cx - 6, y: top, z: cz - 6.5 });
      // The transceiver (SOIC-8).
      gullPackage(
        kit,
        { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27 },
        { x: cx + 9, y: top, z: cz + 2 },
      );
      chips(
        kit,
        [
          [cx - 13, cz - 5, '0805', 'c'],
          [cx - 13, cz - 8, '0805', 'c'],
          [cx + 1.5, cz + 7, '0805', 'c', true],
          [cx + 9, cz + 6.5, '0805', 'c', true],
          [cx + 4, cz - 4, '0805', 'r'],
          [cx + 9, cz - 3, '0805', 'r'],
          [cx + 9, cz - 6, '0805', 'r'],
        ],
        top,
      );
      smdLed(kit, cx + 4, top, cz - 8, 0xd94040);
      // J1: two pins and, when fitted, its jumper cap.
      const jx = cx + 13.5;
      const jz = cz + 8;
      for (const dz of [-1.27, 1.27]) {
        const spacer = roundedBox(P - 0.08, 2.5, P - 0.08, 0.25, 0.12);
        spacer.translate(jx, top, jz + dz);
        kit.add(moulded(0x141416, 0.5), spacer);
        const post = box(0.64, 6, 0.64);
        post.translate(jx, top, jz + dz);
        kit.add(goldPlate(), post);
      }
      if (jumper) jumperCap(kit, { h: 5 }, { x: jx, y: top + 2.6, z: jz, turn: Math.PI / 2 });
      // The bus screw terminal beside the H/L header, mouths facing out.
      screwTerminal(kit, 2, { x: 16 * P - 5.6, y: top, z: -3 * P }, 1);
    },
    label: (pin) => (pin.offset.x === 0 ? [2.7, 0] : [-1.4, -1.6]),
    marks: [
      {
        lines: ['MCP2515', 'I/SO'],
        w: 9,
        h: 3.2,
        x: cx - 6,
        y: BENCH_TOP + 2.46,
        z: cz + 3,
      },
      {
        lines: [crystal === '16MHz' ? '16.000' : '8.000'],
        w: 7,
        h: 1.8,
        x: cx - 6,
        y: BENCH_TOP + 3.61,
        z: cz - 6.5,
      },
      { lines: ['1050'], w: 4, h: 1.6, x: cx + 9, y: BENCH_TOP + 1.61, z: cz + 2 },
    ],
    draw(ctx, mm, at) {
      silkText(ctx, mm, 'J1', ...at(cx + 16, cz + 8), 0.9);
      silkText(ctx, mm, 'CAN BUS', ...at(cx + 2, cz + 11.5), 1.1);
      silkText(ctx, mm, 'U1', ...at(cx - 6, cz + 8.2), 0.8);
      silkText(ctx, mm, 'U2', ...at(cx + 9, cz + 5), 0.8);
      ctx.strokeStyle = '#2a63c4';
      ctx.lineWidth = mm(0.3);
      for (let i = 1; i < 5; i++) {
        const [ax, az] = at(1.5, -i * P);
        const [bx] = at(cx - 12, 0);
        ctx.beginPath();
        ctx.moveTo(mm(ax), mm(az));
        ctx.lineTo(mm(bx), mm(az));
        ctx.stroke();
      }
    },
  });
};

// ---------------------------------------------------------------------------
// W5500
// ---------------------------------------------------------------------------

const w5500: Builder = (cache, _settings, def) => {
  const cx = 2 * P;
  // The header's near row at the board's near edge (2.2 mm in), the RJ45 at the far end.
  const cz = 2.2 - 55 / 2;
  const far = cz - 55 / 2;
  return benchModule(cache, def, 'wired:w5500', {
    board: { cx, cz, w: 28, d: 55, r: 1, colour: 0x1f5e2e },
    holes: [
      [cx - 11, cz + 22],
      [cx + 11, cz + 22],
    ],
    parts(kit, top) {
      // The Ethernet controller (LQFP-48, 7 mm), its crystal and the regulator.
      gullPackage(
        kit,
        { w: 7, d: 7, h: 1.4, alongX: 12, alongZ: 12, pitch: 0.5 },
        { x: cx, y: top, z: cz + 6 },
      );
      smdCrystal(kit, { len: 3.2, w: 2.5, h: 0.8 }, { x: cx + 8, y: top, z: cz + 9 });
      sot223(kit, { x: cx - 8, y: top, z: cz + 14 });
      chips(
        kit,
        [
          [cx - 8, cz + 9, '0805', 'c', true],
          [cx - 8, cz + 19, '0805', 'c', true],
          [cx + 6, cz + 14, '0603', 'r'],
          [cx + 8, cz + 14, '0603', 'r'],
          [cx + 4.5, cz + 1, '0402', 'c'],
          [cx - 4.5, cz + 1, '0402', 'c'],
          [cx + 4.5, cz + 11, '0402', 'c'],
          [cx - 4.5, cz + 11, '0402', 'c'],
          [cx + 7, cz - 1, '0603', 'r'],
          [cx - 7, cz - 1, '0603', 'r'],
        ],
        top,
      );
      // The RJ45 jack with its magnetics, sticking 2 mm past the far edge: a steel shell over the body.
      const jz = far + 21 / 2 - 2;
      const jack = roundedBox(16, 13.5, 21, 0.6, 0.3);
      kit.add(brushed(0xc9cdd2, 0.3), jack, { x: cx, y: top, z: jz });
      // The plug's mouth and its latch notch, and the two LEDs either side of it.
      const mouth = box(11.7, 8, 0.4);
      mouth.translate(cx, top + 1.2, far - 2.2);
      kit.add(cavity(), mouth);
      const notch = box(6, 2.4, 0.42);
      notch.translate(cx, top + 0.4, far - 2.2);
      kit.add(cavity(), notch);
      for (let i = 0; i < 8; i++) {
        const contact = box(0.35, 0.15, 6);
        contact.translate(cx + (i - 3.5) * 1.02, top + 8.4, far + 1.2);
        kit.add(goldPlate(), contact);
      }
      for (const [dx, lens] of [
        [-6.2, 0x3ad04a],
        [6.2, 0xe0a020],
      ] as const) {
        const led = box(2.6, 1.8, 0.3);
        led.translate(cx + dx, top + 10.5, far - 2.25);
        kit.add(translucent(lens, 0.8), led);
      }
      // Its shield's grounding tabs folded down to the board.
      for (const side of [-1, 1]) {
        const tab = box(0.3, 3, 3);
        tab.translate(cx + side * 8.1, top, jz + 4);
        kit.add(brushed(0xc9cdd2, 0.3), tab);
      }
    },
    label: (pin) => [0, pin.offset.z === 0 ? 2.3 : -2.3],
    labelSize: 0.7,
    marks: [{ lines: ['W5500', '2341'], w: 5, h: 3.4, x: cx, y: BENCH_TOP + 1.51, z: cz + 6 }],
    draw(ctx, mm, at) {
      silkText(ctx, mm, 'ETHERNET', ...at(cx, cz + 22), 1.2);
      silkText(ctx, mm, '25MHz', ...at(cx + 8, cz + 11), 0.7);
      ctx.strokeStyle = SILK;
      ctx.lineWidth = mm(0.15);
      const [hx, hz] = at(-1.4, -P - 1.4);
      ctx.strokeRect(mm(hx), mm(hz), mm(5 * P + 0.25), mm(2 * P + 0.3));
      ctx.strokeStyle = '#2f8a46';
      ctx.lineWidth = mm(0.25);
      for (let i = 0; i < 6; i++) {
        const [ax, az] = at(cx - 3 + i * 1.2, cz + 2);
        const [, bz] = at(0, far + 18);
        ctx.beginPath();
        ctx.moveTo(mm(ax), mm(az));
        ctx.lineTo(mm(ax), mm(bz));
        ctx.stroke();
      }
    },
  });
};

// ---------------------------------------------------------------------------
// SIM800L
// ---------------------------------------------------------------------------

/** A coiled spring antenna lying along x from (x, y, z): `turns` turns of tinned wire. */
function springAntenna(x: number, y: number, z: number, turns: number, len: number) {
  const out: BufferGeometry[] = [];
  const pitch = len / turns;
  for (let i = 0; i < turns; i++) {
    const ring = new TorusGeometry(1.6, 0.22, 8, 24);
    ring.rotateY(Math.PI / 2);
    ring.rotateZ(0.12);
    ring.translate(x + (i + 0.5) * pitch, y + 1.8, z);
    out.push(ring);
  }
  return mergeGeometries(out);
}

const sim800l: Builder = (cache, _settings, def) => {
  const cx = 4 * P;
  const cz = -2.5 * P - 1.2;
  return benchModule(cache, def, 'wired:sim800l', {
    board: { cx, cz, w: 25, d: 23, r: 0.6, colour: 0xb3232a },
    parts(kit, top) {
      // The modem: a shielded can 15.8 × 17.8 mm between the two rows.
      shieldCan(kit, { w: 15.8, d: 17.8, h: 2.4 }, { x: cx, y: top, z: cz - 1 });
      // Its castellated edge pads, peeking out under the can.
      for (let i = 0; i < 11; i++)
        for (const side of [-1, 1]) {
          const pad = box(0.9, 0.06, 0.7);
          pad.translate(cx + side * 8.2, top, cz - 1 - 7.5 + i * 1.5);
          kit.add(tin(), pad);
        }
      // The status LED and its resistor by the top edge, a capacitor by VCC.
      smdLed(kit, cx + 6, top, cz + 9.6, 0x3ad04a);
      chips(
        kit,
        [
          [cx + 3.5, cz + 9.6, '0603', 'r'],
          [cx - 3.5, cz + 9.6, '0805', 'c', true],
        ],
        top,
      );
      // The spring antenna soldered beside NET, lying over the top edge.
      kit.add(tin(), springAntenna(-1, top, 3.2, 9, 8));
      const leg = box(0.4, 1.8, 0.4);
      leg.translate(-1, top, 3.2);
      kit.add(tin(), leg);
    },
    extra(kit) {
      // The micro-SIM holder underneath, its card showing at the far edge.
      const holder = roundedBox(14.5, 1.4, 15, 0.3, 0.1);
      kit.add(brushed(0xc9cdd2, 0.3), holder, { x: cx, y: BENCH_Y - 1.4 + 0.001, z: cz - 2 });
      const card = roundedBox(12, 0.8, 3, 0.4, 0.1);
      kit.add(plastic(0xe7e3d6, 0.5), card, { x: cx, y: BENCH_Y - 1.1, z: cz - 10.5 });
    },
    label: (pin) => [pin.offset.x === 0 ? 2.8 : -2.8, 0],
    labelSize: 0.7,
    marks: [
      {
        lines: ['SIM800L', 'GSM/GPRS'],
        w: 12,
        h: 4.5,
        x: cx,
        y: BENCH_TOP + 2.41,
        z: cz - 1,
      },
    ],
    draw(ctx, mm, at) {
      silkText(ctx, mm, 'ANT', ...at(1, 1.2), 0.7);
    },
  });
};

// ---------------------------------------------------------------------------
// PN532
// ---------------------------------------------------------------------------

const pn532: Builder = (cache, settings, def) => {
  const cx = 19;
  const cz = -18;
  const mode = String(settings.interface ?? def.settings.interface?.default ?? 'I2C');
  // Switch 1 and 2: I2C 1-0, SPI 0-1, UART 0-0.
  const on = mode === 'I2C' ? [true, false] : mode === 'SPI' ? [false, true] : [false, false];
  return benchModule(cache, def, `wired:pn532:${mode}`, {
    board: { cx, cz, w: 43, d: 41, r: 1.2, colour: 0xb3232a },
    holes: [
      [cx - 18.5, cz - 17.5],
      [cx + 18.5, cz - 17.5],
    ],
    parts(kit, top) {
      qfn(kit, { w: 6, d: 6, h: 0.85, perSide: 10, pitch: 0.5 }, { x: cx - 4, y: top, z: cz + 9 });
      smdCrystal(kit, { len: 3.2, w: 2.5, h: 0.8 }, { x: cx + 4, y: top, z: cz + 11 });
      sot23(kit, { x: cx + 9, y: top, z: cz + 6 });
      chips(
        kit,
        [
          [cx - 10, cz + 12, '0603', 'c'],
          [cx - 10, cz + 10, '0603', 'c'],
          [cx - 10, cz + 8, '0603', 'r'],
          [cx + 2, cz + 6, '0603', 'c'],
          [cx + 4, cz + 6, '0603', 'c'],
          [cx + 12, cz + 8, '0805', 'c', true],
          [cx + 12, cz + 4, '0805', 'r'],
          [cx - 4, cz + 3.5, '0603', 'c'],
          [cx - 2, cz + 3.5, '0603', 'c'],
        ],
        top,
      );
      // The antenna's two matching coils.
      for (const dx of [-7, -1])
        kit.add(moulded(0x2b2b2d, 0.45), roundedBox(2, 1.4, 1.25, 0.2, 0.1), {
          x: cx + dx,
          y: top,
          z: cz + 1,
        });
      smdLed(kit, cx + 12, top, cz + 12, 0xd94040);
      // The red two-way DIP switch, its levers set for the interface.
      const sx = cx + 7;
      const sz = cz + 14;
      kit.add(plastic(0xc32c2c, 0.45), roundedBox(5.2, 2.6, 6.4, 0.3, 0.15), {
        x: sx,
        y: top,
        z: sz,
      });
      on.forEach((up, i) => {
        const well = box(1.4, 0.1, 4.2);
        well.translate(sx + (i - 0.5) * 2.54, top + 2.55, sz);
        kit.add(cavity(), well);
        const lever = roundedBox(1.1, 1, 1.6, 0.15, 0.1);
        lever.translate(sx + (i - 0.5) * 2.54, top + 2.5, sz + (up ? 1.1 : -1.1));
        kit.add(plastic(0xf2f2ee, 0.4), lever);
      });
    },
    label: (pin) => (pin.offset.z === 0 ? [0, -2.4] : [-2.6, 0]),
    labelSize: 0.75,
    marks: [{ lines: ['PN532', 'C106'], w: 5, h: 3, x: cx - 4, y: BENCH_TOP + 0.86, z: cz + 9 }],
    draw(ctx, mm, at) {
      // The antenna: four turns of copper round the far half, under the mask.
      ctx.strokeStyle = '#d24b4b';
      ctx.lineWidth = mm(1);
      for (let t = 0; t < 4; t++) {
        const inset = 2.5 + t * 1.8;
        const [ax, az] = at(cx - 21.5 + inset, cz - 20.5 + inset);
        ctx.strokeRect(mm(ax), mm(az), mm(43 - 2 * inset), mm(20 - t * 1.8));
      }
      silkText(ctx, mm, 'NFC', ...at(cx, cz - 12), 2.4);
      silkText(ctx, mm, 'ON', ...at(cx + 7, cz + 18), 0.8);
      silkText(ctx, mm, '1  2', ...at(cx + 7, cz + 10), 0.8);
      silkText(ctx, mm, 'I2C 1 0  SPI 0 1  HSU 0 0', ...at(cx + 2, cz + 0.5), 0.8);
    },
  });
};

// ---------------------------------------------------------------------------
// RDM6300
// ---------------------------------------------------------------------------

const rdm6300: Builder = (cache, _settings, def) => {
  const cx = 16.75;
  const cz = -7.5;
  const right = cx + 38.5 / 2;
  return benchModule(cache, def, 'wired:rdm6300', {
    board: { cx, cz, w: 38.5, d: 19, r: 0.6, colour: 0x2e7d43 },
    parts(kit, top) {
      // The microcontroller (SOIC-16), the coil driver and the demodulator's op-amp (SOIC-8).
      gullPackage(
        kit,
        { w: 9.9, d: 3.9, h: 1.5, alongX: 8, pitch: 1.27 },
        { x: cx - 2, y: top, z: cz + 1.5 },
      );
      gullPackage(
        kit,
        { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27 },
        { x: cx + 9, y: top, z: cz + 1.5 },
      );
      chips(
        kit,
        [
          [cx - 9, cz + 3, '0805', 'r'],
          [cx - 9, cz, '0805', 'c'],
          [cx + 4, cz - 3, '0805', 'r'],
          [cx + 6, cz - 3, '0805', 'r'],
          [cx + 8, cz - 3, '0805', 'c'],
          [cx + 13, cz + 4, '0805', 'c', true],
          [cx - 5, cz - 3, '0805', 'c', true],
        ],
        top,
      );
      // P2: the antenna's two-pin connector at the far end.
      kit.add(plastic(0xf3f0e4, 0.45), roundedBox(4, 4.5, 6, 0.3, 0.2), {
        x: right - 3,
        y: top,
        z: cz + 1,
      });
    },
    extra(kit) {
      // The antenna: a flat coil of enamelled copper wire, lying on the Bench beside the board.
      const coilX = right + 4 + 46 / 2;
      const coilZ = cz;
      const copper = metal(0xb5642c, 0.35);
      for (let t = 0; t < 6; t++) {
        const w = 46 - t * 1.1;
        const d = 32 - t * 1.1;
        const y = 0.25 + (t % 2) * 0.35;
        // Each turn: four straight runs of wire and a quarter-round at each corner.
        for (const sz of [-1, 1]) {
          const run = cylinderX(0.25, w - 6, 12);
          run.translate(coilX, y, coilZ + (sz * d) / 2);
          kit.add(copper, run);
        }
        for (const sx of [-1, 1]) {
          const run = cylinderX(0.25, d - 6, 12);
          run.rotateY(Math.PI / 2);
          run.translate(coilX + (sx * w) / 2, y, coilZ);
          kit.add(copper, run);
        }
        for (const [qx, qz, turn] of [
          [1, 1, 0],
          [-1, 1, Math.PI / 2],
          [-1, -1, Math.PI],
          [1, -1, (3 * Math.PI) / 2],
        ] as const) {
          const corner = new TorusGeometry(3, 0.25, 8, 12, Math.PI / 2);
          corner.rotateX(Math.PI / 2);
          corner.rotateY(-turn);
          corner.translate(coilX + qx * (w / 2 - 3), y, coilZ + qz * (d / 2 - 3));
          kit.add(copper, corner);
        }
      }
      // Tape binding the turns, and the two leads to P2.
      for (const side of [-1, 1])
        kit.add(plastic(0xe9c64a, 0.6), box(5, 1.2, 4.5), {
          x: coilX + side * 22,
          y: 0,
          z: coilZ,
        });
      for (const dz of [-0.8, 0.8]) {
        const lead = bentLeg(
          [
            [right + 4, 0.4, coilZ + dz],
            [right + 1, BENCH_TOP + 2, coilZ + 1 + dz],
            [right - 3, BENCH_TOP + 2.2, coilZ + 1 + dz],
          ],
          0.25,
        );
        kit.add(copper, lead);
      }
    },
    label: (pin) => [0, pin.offset.z === 0 ? -2.4 : 2.4],
    labelSize: 0.75,
    marks: [{ lines: ['8F1K', '125K'], w: 8, h: 2.6, x: cx - 2, y: BENCH_TOP + 1.61, z: cz + 1.5 }],
    draw(ctx, mm, at) {
      silkText(ctx, mm, 'P1', ...at(5 * P + 0.8, 0), 0.9);
      silkText(ctx, mm, 'P3', ...at(3 * P + 0.4, -6 * P), 0.9);
      silkText(ctx, mm, 'P2', ...at(right - 3, cz + 5.2), 0.9);
      silkText(ctx, mm, 'RFID 125KHz', ...at(cx + 4, cz + 7.3), 1.1);
    },
  });
};

// ---------------------------------------------------------------------------
// TEA5767 (on a breadboard header)
// ---------------------------------------------------------------------------

/** A 3.5 mm stereo jack lying with its mouth facing +z at the board's edge. */
function audioJack(kit: Kit, x: number, z: number, y: number): void {
  kit.add(moulded(0x151517, 0.5), roundedBox(6, 5, 12, 0.4, 0.2), { x, y, z });
  const collar = cylinderY(3, 2.5, 32);
  collar.rotateX(Math.PI / 2);
  collar.translate(x, y + 2.5, z + 6);
  kit.add(moulded(0x151517, 0.45), collar);
  const bore = cylinderY(1.75, 0.2, 32);
  bore.rotateX(Math.PI / 2);
  bore.translate(x, y + 2.5, z + 8.45);
  kit.add(cavity(), bore);
  for (const dx of [-2.2, 2.2]) {
    const tag = box(0.4, 1.2, 1.4);
    tag.translate(x + dx, y - 0.2, z - 4);
    kit.add(tin(), tag);
  }
}

const tea5767: Builder = (cache, _settings, def) => {
  const key = 'wired:tea5767';
  const g = new Group();
  const n = def.pins.length;
  const cx = ((n - 1) * P) / 2;
  const w = 30;
  const d = 30;
  const cz = d / 2 - 2;
  for (const pin of def.pins) {
    const [x, z] = xz(pin);
    g.add(
      mesh(
        cache.part(`${key}:pin:${pin.id}`, () =>
          bentLeg(
            [
              [x, -LEAD_DEPTH, z],
              [x, TOP + 0.9, z],
            ],
            0.32,
          ),
        ),
        goldPlate(),
        'leg',
      ),
    );
  }
  const header = new Kit();
  headerSpacers(
    header,
    def.pins.map((p) => xz(p)),
    HEADER,
  );
  header.into(g, cache, `${key}:header`, 'header');

  const board = new Kit();
  modulePcb(board, { w, d, h: PCB, r: 1, colour: 0x1c4ea4 }, { x: cx, y: HEADER, z: cz });
  for (const pin of def.pins) {
    const [x, z] = xz(pin);
    solderJoint(board, x, z, TOP);
  }
  for (const sx of [-1, 1]) mountingHole(board, cx + sx * 12, cz + 12, TOP, 1.4);
  // The radio: a small green sub-board under its shield can, soldered flat by its edge pads.
  const sub = new Kit();
  modulePcb(sub, { w: 11, d: 11, h: 0.8, r: 0.3, colour: 0x1e6b3a }, { x: cx, y: TOP, z: cz });
  for (let i = 0; i < 5; i++)
    for (const side of [-1, 1]) {
      const pad = box(0.8, 0.84, 0.9);
      pad.translate(cx + side * 5.2, TOP - 0.02, cz - 4 + i * 2);
      sub.add(tin(), pad);
    }
  shieldCan(sub, { w: 9.6, d: 10, h: 2 }, { x: cx, y: TOP + 0.8, z: cz });
  sub.into(g, cache, `${key}:sub`, 'module');
  // The headphone amplifier, its capacitors, the regulator and the two jacks along the far edge.
  gullPackage(
    board,
    { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27 },
    { x: cx + 9.5, y: TOP, z: cz - 6 },
  );
  sot23(board, { x: cx - 10, y: TOP, z: cz - 6 });
  chips(
    board,
    [
      [cx - 10, cz - 2, '0805', 'c', true],
      [cx - 10, cz + 1, '0805', 'c', true],
      [cx + 9.5, cz - 2, '0805', 'c', true],
      [cx + 9.5, cz + 0.5, '0805', 'c', true],
      [cx + 7, cz - 9.5, '0603', 'r'],
      [cx + 12, cz - 9.5, '0603', 'r'],
    ],
    TOP,
  );
  // Electrolytics for the headphone outputs.
  for (const dx of [-3, 3]) {
    const can = cylinderY(2.5, 5.4, 32);
    can.translate(cx + dx, TOP, cz - 8.5);
    board.add(brushed(0x22325e, 0.35), can);
    const lid = cylinderY(2.2, 0.05, 32);
    lid.translate(cx + dx, TOP + 5.4, cz - 8.5);
    board.add(brushed(0xc9cdd2, 0.3), lid);
  }
  board.into(g, cache, `${key}:board`, 'pcb');
  // The aerial and headphone jacks, their mouths just past the far edge.
  const jacks = new Kit();
  audioJack(jacks, cx - 8, cz + 9, TOP);
  audioJack(jacks, cx + 8, cz + 9, TOP);
  jacks.into(g, cache, `${key}:jacks`, 'jack');

  const mark = marking(
    `${key}:can`,
    ['FM 76-108', '5767'],
    { w: 8, h: 4 },
    { x: cx, y: TOP + 2.81, z: cz },
    { colour: '#3a3a3a' },
  );
  if (mark) g.add(mark);
  const names = def.pins.map((p) => p.name);
  const print = pcbPrint(key, { w, d }, { x: cx, y: TOP + 0.012, z: cz }, (ctx, mm) => {
    const x0 = cx - w / 2;
    const z0 = cz - d / 2;
    names.forEach((name, i) => silkText(ctx, mm, name, i * P - x0, 2.3 - z0, 0.9));
    ctx.strokeStyle = SILK;
    ctx.lineWidth = mm(0.15);
    ctx.strokeRect(mm(-1.4 - x0), mm(-1.4 - z0), mm(n * P + 0.25), mm(2.8));
    silkText(ctx, mm, 'ANT', cx - 8 - x0, d - 1.2, 1);
    silkText(ctx, mm, 'OUT', cx + 8 - x0, d - 1.2, 1);
    silkText(ctx, mm, 'FM RADIO', w / 2, 5.2, 1.1);
  });
  if (print) g.add(print);
  return g;
};

const STYLES: Readonly<Record<string, Builder>> = {
  max485,
  mcp2515,
  w5500,
  sim800l,
  pn532,
  rdm6300,
  tea5767,
};

/** One of the seven modules, by `params.style`. */
export const wiredCommsBuilder: Builder = (cache, settings, def) => {
  const style = String(def.geometry.params?.style ?? 'max485');
  return (STYLES[style] ?? max485)(cache, settings, def);
};

export const WIRED_COMMS_BUILDERS: Readonly<Record<string, Builder>> = {
  wiredCommsModule: wiredCommsBuilder,
};
