import { Group, type BufferGeometry, type Object3D } from 'three/webgpu';
import {
  BOARD_HEIGHTS,
  PITCH_MM as P,
  benchWireHeight,
  type ComponentDefinition,
  type Settings,
} from '../../model';
import { cavity, goldPlate, moulded, nickel, plastic, tin } from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderY, mesh } from './helpers';
import {
  Kit,
  SILK,
  boardArt,
  chipLed,
  chips,
  gullPackage,
  headerSpacers,
  lotCode,
  mergeGeometries,
  modulePcb,
  packageMarking,
  qfn,
  roundedBox,
  smdCrystal,
  solderJoint,
  sot23,
  tactile,
  type BoardPen,
  type Net,
} from './parts';

/**
 * The radio and audio modules' models (#223, #245, #247; ADR-0080, ADR-0101):
 *
 * - an nRF24L01-style 2.4 GHz radio, 15 × 29 mm, lying on the Bench on its
 *   2×4 header: the QFN-20 transceiver, its 16 MHz crystal, the 0402 matching
 *   network out to the meandered PCB antenna at the far end;
 * - an HC-05-style Bluetooth serial module: the 27 × 13 mm castellated radio
 *   core (BGA radio, flash, 26 MHz crystal, PCB antenna) soldered on its
 *   37.3 × 15.5 mm blue carrier with the 3.3 V LDO, status LED and the
 *   EN button at the 6-pin header end;
 * - a DFPlayer Mini-style MP3 player, 20 × 20 mm, whose top is the push-push
 *   microSD socket (a card in it while the Setting `card` is on); the
 *   SSOP-24 decoder and SOP-8 amplifier sit underneath, as on the real board.
 *
 * Every board is solder mask over glass fibre with copper traces, vias and
 * silkscreen, every chip carries its part number and its own date and lot
 * code. Generic look-alikes: no makers' marks.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

/** Breadboard modules' header spacer height and board thickness (mm). */
const HEADER = 2.5;
const PCB = 1.2;
const TOP = HEADER + PCB;

/** Laser marking on black epoxy, and the pale ink on a metal can. */
const INK = '#a4a6aa';
const CAN_INK = '#4a4c50';

const spots = (def: ComponentDefinition) =>
  def.pins.map((pin) => [pin.offset.x * P, pin.offset.z * P] as const);

/** A straight gold pin per Pin, down into its Hole (a lead the Bench can move). */
function legs(g: Group, cache: GeometryCache, def: ComponentDefinition, key: string): void {
  for (const pin of def.pins) {
    const x = pin.offset.x * P;
    const z = pin.offset.z * P;
    g.add(
      mesh(
        cache.part(`comms:${key}:leg:${pin.offset.x}:${pin.offset.z}`, () =>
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
}

/** A package's marking: its part number, then its own date and lot code. */
function mark(
  g: Group,
  key: string,
  lines: readonly string[],
  size: { w: number; d: number },
  at: { x: number; y: number; z: number },
  options: { colour?: string; turn?: number; lot?: boolean } = {},
): void {
  const lot = lotCode(`comms:${key}`);
  const text = options.lot === false ? lines : [...lines, `${lot.date} ${lot.lot}`];
  const m = packageMarking(`comms:${key}`, text, size, at, {
    colour: options.colour ?? INK,
    ...(options.turn !== undefined && { turn: options.turn }),
  });
  if (m) g.add(m);
}

/**
 * A meandered PCB antenna's copper under the mask: `n` runs across `w` mm
 * along x from (x, z), stepping `step` mm towards −z, its feed at the +x end.
 */
function meanderCopper(
  pen: BoardPen,
  p: { x: number; z: number; w: number; step: number; n: number; colour: string },
): void {
  const { ctx, mm } = pen;
  ctx.strokeStyle = p.colour;
  ctx.lineWidth = mm(0.6);
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  ctx.moveTo(...pen.at(p.x + p.w, p.z));
  for (let i = 0; i < p.n; i++) {
    const z = p.z - i * p.step;
    const [from, to] = i % 2 === 0 ? [p.x + p.w, p.x] : [p.x, p.x + p.w];
    ctx.lineTo(...pen.at(from, z));
    ctx.lineTo(...pen.at(to, z));
    if (i < p.n - 1) ctx.lineTo(...pen.at(to, z - p.step));
  }
  ctx.stroke();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

/** A copper pour's edge and its clearance (keep-out) line round an antenna, in the mask's shade. */
function pourEdge(pen: BoardPen, z: number, x0: number, x1: number, colour: string): void {
  const { ctx, mm } = pen;
  ctx.fillStyle = colour;
  ctx.fillRect(...pen.at(x0, z - 0.25), mm(x1 - x0), mm(0.5));
}

/** One header pin for the Bench: pointed tail on the Bench, square shaft, pointed tip at `top`. */
function benchPin(top: number): BufferGeometry {
  const tail = cylinderY(0.12, 0.35, 4, 0.45);
  tail.rotateY(Math.PI / 4);
  const shaft = box(0.64, top - 0.75, 0.64);
  shaft.translate(0, 0.35, 0);
  const tip = cylinderY(0.45, 0.4, 4, 0.12);
  tip.rotateY(Math.PI / 4);
  tip.translate(0, top - 0.4, 0);
  return mergeGeometries([tail, shaft, tip]);
}

// ---------------------------------------------------------------------------
// nRF24L01
// ---------------------------------------------------------------------------

/** The radio's board (mm) and its mask (the common dark green). */
const NRF = { w: 15, d: 29, mask: 0x1b5a30 } as const;

const nrf24Builder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const foot = BOARD_HEIGHTS.benchStandoff;
  const top = foot + BOARD_HEIGHTS.pcb;
  const cx = 1.5 * P;
  // The header at the near edge; the antenna end away from the viewer.
  const cz = 1.45 - NRF.d / 2;
  const far = cz - NRF.d / 2;

  const board = new Kit();
  modulePcb(
    board,
    { w: NRF.w, d: NRF.d, h: BOARD_HEIGHTS.pcb, r: 0.5, colour: NRF.mask },
    {
      x: cx,
      y: foot,
      z: cz,
    },
  );
  for (const [x, z] of spots(def)) {
    // Square pad for pin 1 (GND), round for the rest; the joint cone under the board.
    const first = x === 0 && z === 0;
    const pad = first ? roundedBox(1.7, 0.03, 1.7, 0.1, 0.01) : cylinderY(0.85, 0.03, 24);
    pad.translate(x, top, z);
    board.add(tin(), pad);
    const under = cylinderY(0.85, 0.03, 24);
    under.translate(x, foot - 0.03, z);
    const cone = cylinderY(0.38, 0.42, 24, 0.8);
    cone.translate(x, foot - 0.45, z);
    board.add(tin(), under).add(tin(), cone);
    const spacer = roundedBox(P - 0.08, 2.5, P - 0.08, 0.25, 0.12);
    spacer.translate(x, top, z);
    board.add(moulded(0x141416, 0.5), spacer);
  }
  board.into(g, cache, 'comms:nrf24:board', 'pcb');

  // The transceiver, its crystal and the parts round it.
  const chipAt = { x: cx - 0.6, z: -9.6 };
  const xtalAt = { x: cx + 4.6, z: -7.4 };
  const parts = new Kit();
  qfn(parts, { w: 4, d: 4, h: 0.85, perSide: 5, pitch: 0.5 }, { ...chipAt, y: top });
  // The exposed pad's solder showing round the chip's centre underneath is hidden; its
  // ground vias show as the ring of stitching beside it on the print.
  smdCrystal(parts, { len: 5, w: 3.2, h: 1.1 }, { ...xtalAt, y: top, turn: Math.PI / 2 });
  chips(
    parts,
    [
      // Supply decoupling by the header and the chip.
      [cx - 4.9, -4.6, '0603', 'c', true],
      [cx - 3.2, -4.6, '0402', 'c', true],
      [cx - 4.6, -8.4, '0402', 'c', true],
      [cx - 4.6, -10.6, '0402', 'r', true],
      [cx - 1.6, -6.4, '0402', 'c'],
      [cx + 0.6, -6.4, '0402', 'c'],
      // The crystal's load caps.
      [cx + 2.4, -4.4, '0402', 'c'],
      [cx + 2.4, -8.4, '0402', 'c'],
      // The matching network: inductors and caps from the chip out to the antenna feed.
      [cx + 2.4, -12.6, '0402', 'c', true],
      [cx + 4.0, -12.2, '0402', 'r'],
      [cx + 4.0, -13.6, '0402', 'c'],
      [cx + 5.4, -14.8, '0402', 'c', true],
      [cx + 3.0, -14.8, '0402', 'r', true],
      [cx - 1.8, -13.2, '0402', 'c'],
      [cx + 0.4, -13.8, '0402', 'c', true],
    ],
    top,
  );
  parts.into(g, cache, 'comms:nrf24:parts', 'radio');
  mark(g, 'nrf24', ['24L01+'], { w: 3.0, d: 2.0 }, { ...chipAt, y: top + 0.86 });
  mark(
    g,
    'nrf24:xtal',
    ['16.000'],
    { w: 2.4, d: 3.6 },
    { ...xtalAt, y: top + 1.112 },
    { colour: CAN_INK, turn: Math.PI / 2, lot: false },
  );

  // The 2×4 male header standing up for Wires, its pins' tails under the board.
  const lift = benchWireHeight(def);
  for (const pin of def.pins) {
    const p = mesh(
      cache.part(`comms:nrf24:pin:${lift}`, () => benchPin(lift)),
      goldPlate(),
      `socket-${pin.id}`,
    );
    p.position.set(pin.offset.x * P, 0, pin.offset.z * P);
    g.add(p);
  }

  const copper = 'rgba(80, 160, 100, 0.5)';
  const nets: Net[] = [
    // The SPI lines and CE/IRQ from the header into the chip's pads.
    [
      [P, 0],
      [cx - 2.6, -4.2],
      [chipAt.x - 2.1, chipAt.z + 1],
    ],
    [
      [P, -P],
      [chipAt.x - 2.1, chipAt.z],
    ],
    [
      [2 * P, 0],
      [cx + 0.4, -4.6],
      [chipAt.x + 0.5, chipAt.z + 2.1],
    ],
    [
      [2 * P, -P],
      [chipAt.x - 0.5, chipAt.z + 2.1],
    ],
    [
      [3 * P, 0],
      [cx + 5.2, -3.4],
      [chipAt.x + 1, chipAt.z + 2.1],
    ],
    [
      [3 * P, -P],
      [chipAt.x - 1, chipAt.z + 2.1],
    ],
    // Supply to the decoupling caps.
    [
      [0, -P],
      [cx - 4.9, -4.6],
      [cx - 4.6, -8.4],
      [chipAt.x - 2.1, chipAt.z - 1],
    ],
    // The crystal to the chip.
    [
      [xtalAt.x, xtalAt.z + 2.2],
      [cx + 2.4, -4.4],
    ],
    [
      [xtalAt.x, xtalAt.z - 2.2],
      [cx + 2.4, -8.4],
      [chipAt.x + 2.1, chipAt.z - 0.5],
    ],
    // RF out through the matching network to the feed.
    [
      [chipAt.x + 1, chipAt.z - 2.1],
      [cx + 2.4, -12.6],
      [cx + 4.0, -13.6],
      [cx + 5.4, -14.8],
      [cx + 5.6, -17.2],
    ],
  ];
  const print = boardArt(
    {
      key: 'comms:nrf24',
      w: NRF.w,
      d: NRF.d,
      cx,
      cz,
      y: top,
      mask: NRF.mask,
      nets,
      parts: [
        [chipAt.x, chipAt.z, 5, 5],
        [xtalAt.x, xtalAt.z, 3.6, 5.4],
        [cx, -13.6, 10, 3.6],
        // The antenna's keep-out: no copper or vias under it.
        [cx, far + 5.6, NRF.w, 11.2],
        // The header's pads.
        [cx, -P / 2, 4 * P + 1, 2 * P + 1],
      ],
      vias: 14,
      width: 0.22,
    },
    (pen) => {
      // The ground pour's edge, then the meandered inverted-F antenna and its feed.
      pourEdge(pen, far + 11.4, cx - NRF.w / 2 + 0.5, cx + NRF.w / 2 - 0.5, copper);
      meanderCopper(pen, {
        x: cx - 6.2,
        z: far + 9.6,
        w: 12.0,
        step: 1.9,
        n: 5,
        colour: copper,
      });
      const { ctx, mm } = pen;
      ctx.strokeStyle = copper;
      ctx.lineWidth = mm(0.6);
      ctx.beginPath();
      ctx.moveTo(...pen.at(cx + 5.8, far + 9.6));
      ctx.lineTo(...pen.at(cx + 5.8, -17.2));
      ctx.stroke();
      // The shorting stub down to ground.
      ctx.beginPath();
      ctx.moveTo(...pen.at(cx + 4.2, far + 9.6));
      ctx.lineTo(...pen.at(cx + 4.2, far + 11.4));
      ctx.stroke();
      // The header's outline (the real board names no pins; pin 1 has the square pad).
      pen.outline(cx, -P / 2, 4 * P + 0.4, 2 * P + 0.4);
      // Designators by the parts, as on the real board.
      pen.text('U1', chipAt.x - 3.6, chipAt.z + 2.6, 0.55);
      pen.text('Y1', xtalAt.x - 2.3, xtalAt.z + 2.4, 0.55);
      pen.text('C1', cx - 6, -6.2, 0.45);
      pen.text('L1', cx + 1.4, -15.6, 0.45);
      pen.text('L2', cx + 4.8, -16.2, 0.45);
    },
  );
  if (print) g.add(print);
  return g;
};

// ---------------------------------------------------------------------------
// HC-05
// ---------------------------------------------------------------------------

/** The carrier (37.3 × 15.5 mm) and the radio core (27 × 13 × 0.8 mm) soldered on it. */
const HC05 = {
  w: 15.5,
  d: 37.3,
  mask: 0x1a4f9a,
  core: { w: 13, d: 27, h: 0.8, mask: 0x1d6b38 },
  /** Castellated pads down each long edge of the core, at 1.5 mm. */
  pads: 13,
  padPitch: 1.5,
} as const;

const hc05Builder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = 2.5 * P;
  // The header along the far edge; the board reaches toward the viewer.
  const cz = HC05.d / 2 - 1.2;
  const near = cz + HC05.d / 2;
  legs(g, cache, def, 'hc05');
  const header = new Kit();
  headerSpacers(header, spots(def), HEADER);
  header.into(g, cache, 'comms:hc05:header', 'header');

  // The blue carrier: the 3.3 V LDO, the LED and its driver, the EN button.
  const ldo = { x: cx - 4.6, z: 4.4 };
  const fet = { x: cx - 1.0, z: 4.4 };
  const led = { x: cx - 0.6, z: 7.3 };
  const button = { x: cx + 4.4, z: 5.4 };
  const board = new Kit();
  modulePcb(
    board,
    { w: HC05.w, d: HC05.d, h: PCB, r: 0.6, colour: HC05.mask },
    {
      x: cx,
      y: HEADER,
      z: cz,
    },
  );
  for (const [x, z] of spots(def)) solderJoint(board, x, z, TOP, 0.85);
  sot23(board, { ...ldo, y: TOP });
  sot23(board, { ...fet, y: TOP });
  chips(
    board,
    [
      [cx - 6.6, 4.6, '0603', 'c', true],
      [cx - 5.0, 7.4, '0603', 'c'],
      [cx - 2.6, 7.4, '0603', 'r'],
      [cx - 2.8, 4.4, '0603', 'r', true],
      [cx + 1.0, 4.4, '0603', 'r', true],
    ],
    TOP,
  );
  chipLed(board, { size: '0805', colour: 0xff3a2a }, { ...led, y: TOP });
  board.into(g, cache, 'comms:hc05:board', 'pcb');
  const key = new Kit();
  tactile(key, { w: 6, d: 3.5, h: 2.5, plunger: 0.9 }, { ...button, y: TOP });
  key.into(g, cache, 'comms:hc05:button', 'button');
  mark(g, 'hc05:ldo', ['662K'], { w: 1.8, d: 0.8 }, { ...ldo, y: TOP + 1.06 }, { lot: false });
  mark(g, 'hc05:fet', ['J3Y'], { w: 1.6, d: 0.8 }, { ...fet, y: TOP + 1.06 }, { lot: false });

  // The green radio core soldered flat on top, its antenna at the near end.
  const core = HC05.core;
  const coreTop = TOP + core.h;
  const dz = near - core.d / 2 - 0.4;
  const bga = { x: cx + 0.4, z: dz - 0.8 };
  const flash = { x: cx + 0.2, z: dz - 8.6 };
  const xtal = { x: cx - 4.0, z: dz + 5.6 };
  const radio = new Kit();
  modulePcb(
    radio,
    { w: core.w, d: core.d, h: core.h, r: 0.3, colour: core.mask },
    {
      x: cx,
      y: TOP,
      z: dz,
    },
  );
  // Castellated pads down both long edges: half-holes plated through the core's edge,
  // with a fillet of solder onto the carrier's pad below each.
  const firstPad = dz - core.d / 2 + 3.2;
  for (let i = 0; i < HC05.pads; i++)
    for (const side of [-1, 1]) {
      const z = firstPad + i * HC05.padPitch;
      const x = cx + side * (core.w / 2 - 0.45);
      const pad = box(0.7, 0.03, 0.8);
      pad.translate(x, coreTop, z);
      const half = box(0.06, core.h, 0.8);
      half.translate(cx + side * (core.w / 2 + 0.01), TOP, z);
      const fillet = box(0.7, 0.18, 0.9);
      fillet.translate(cx + side * (core.w / 2 + 0.3), TOP, z);
      radio.add(tin(), pad).add(tin(), fillet);
      radio.add(tin(), half);
    }
  // The radio in its fine-pitch BGA, the flash beside it, the crystal and the passives.
  qfn(radio, { w: 7, d: 7, h: 1.0, perSide: 0, pitch: 0.5 }, { ...bga, y: coreTop });
  gullPackage(
    radio,
    { w: 5.2, d: 4.0, h: 1.0, alongX: 4, pitch: 1.27, lead: 0.8 },
    { ...flash, y: coreTop },
  );
  smdCrystal(radio, { len: 3.2, w: 2.5, h: 0.8 }, { ...xtal, y: coreTop });
  chips(
    radio,
    [
      [cx + 4.4, dz - 4.6, '0402', 'c', true],
      [cx + 4.4, dz - 2.6, '0402', 'c', true],
      [cx + 4.4, dz - 0.6, '0402', 'r', true],
      [cx + 4.4, dz + 1.4, '0402', 'c', true],
      [cx - 4.4, dz - 4.4, '0402', 'c', true],
      [cx - 4.4, dz - 2.4, '0402', 'c', true],
      [cx - 4.4, dz - 0.4, '0402', 'r', true],
      [cx - 1.4, dz + 4.4, '0402', 'c'],
      [cx + 0.4, dz + 4.4, '0402', 'c'],
      [cx + 2.4, dz + 4.4, '0402', 'r'],
      [cx + 3.2, dz + 6.2, '0402', 'c', true],
      [cx + 1.2, dz + 6.6, '0603', 'c'],
      [cx - 3.4, dz - 11.2, '0603', 'c'],
      [cx + 3.6, dz - 11.2, '0603', 'r'],
    ],
    coreTop,
  );
  radio.into(g, cache, 'comms:hc05:radio', 'radio');
  mark(g, 'hc05:bga', ['BC417143B', 'QEN-E'], { w: 5.6, d: 3.6 }, { ...bga, y: coreTop + 1.002 });
  mark(g, 'hc05:flash', ['25Q80'], { w: 3.8, d: 2.4 }, { ...flash, y: coreTop + 1.102 });
  mark(
    g,
    'hc05:xtal',
    ['26.000'],
    { w: 2.2, d: 1.2 },
    { ...xtal, y: coreTop + 0.802 },
    { colour: CAN_INK, lot: false },
  );

  const print = boardArt(
    {
      key: 'comms:hc05',
      w: HC05.w,
      d: HC05.d,
      cx,
      cz,
      y: TOP,
      mask: HC05.mask,
      nets: [
        [
          [4 * P, 0],
          [ldo.x + 1, ldo.z - 0.6],
        ],
        [
          [ldo.x - 1, ldo.z + 0.6],
          [cx - 5.6, 9.6],
        ],
        [
          [P, 0],
          [cx - 2.8, 4.4],
          [cx - 2.2, 9.6],
        ],
        [
          [2 * P, 0],
          [cx + 1.0, 4.4],
          [cx + 0.6, 9.6],
        ],
        [
          [0, 0],
          [fet.x - 1, fet.z + 0.6],
        ],
        [
          [fet.x + 1, fet.z + 0.6],
          [led.x, led.z],
        ],
        [
          [5 * P, 0],
          [button.x - 3.2, button.z - 1.2],
        ],
        [
          [button.x - 3.2, button.z + 1.2],
          [cx + 5.6, 9.6],
        ],
      ],
      parts: [
        [cx, dz, core.w + 1, core.d + 0.6],
        [button.x, button.z, 7.4, 4.4],
      ],
      vias: 6,
      width: 0.3,
    },
    (pen) => {
      for (const pin of def.pins) pen.text(pin.name, pin.offset.x * P, 2.0, 0.6);
      pen.outline(2.5 * P, 0, 6 * P + 0.3, 2.9);
      pen.text('KEY', button.x + 2.2, button.z + 2.4, 0.45);
      pen.text('U2', ldo.x, ldo.z + 1.7, 0.45);
      pen.text('D1', led.x, led.z + 1.3, 0.45);
    },
  );
  if (print) g.add(print);
  const corePrint = boardArt(
    {
      key: 'comms:hc05:core',
      w: core.w,
      d: core.d,
      cx,
      cz: dz,
      y: coreTop,
      mask: core.mask,
      nets: [
        [
          [cx - core.w / 2 + 0.45, firstPad + 2 * HC05.padPitch],
          [bga.x - 3.5, bga.z - 2],
        ],
        [
          [cx + core.w / 2 - 0.45, firstPad + 3 * HC05.padPitch],
          [bga.x + 3.5, bga.z - 1.4],
        ],
        [
          [flash.x, flash.z + 2.8],
          [bga.x - 1, bga.z - 3.5],
        ],
        [
          [flash.x + 1.9, flash.z + 2.8],
          [bga.x + 1, bga.z - 3.5],
        ],
        [
          [xtal.x + 1.6, xtal.z],
          [bga.x - 2, bga.z + 3.5],
        ],
        [
          [bga.x + 2, bga.z + 3.5],
          [cx + 2.4, dz + 4.4],
          [cx + 3.2, dz + 6.2],
          [cx + 4.6, dz + 7.6],
        ],
      ],
      parts: [
        [bga.x, bga.z, 8, 8],
        [flash.x, flash.z, 7.4, 5.2],
        [xtal.x, xtal.z, 3.6, 3],
        [cx, dz + core.d / 2 - 2.8, core.w, 5.6],
        [cx - core.w / 2 + 0.6, dz, 1.4, core.d],
        [cx + core.w / 2 - 0.6, dz, 1.4, core.d],
      ],
      vias: 12,
      width: 0.18,
    },
    (pen) => {
      const copper = 'rgba(80, 170, 110, 0.5)';
      pourEdge(pen, dz + core.d / 2 - 5.6, cx - core.w / 2 + 1.2, cx + core.w / 2 - 1.2, copper);
      meanderCopper(pen, {
        x: cx - 5.2,
        z: dz + core.d / 2 - 0.9,
        w: 9.8,
        step: 1.2,
        n: 4,
        colour: copper,
      });
      const { ctx, mm } = pen;
      ctx.strokeStyle = copper;
      ctx.lineWidth = mm(0.6);
      ctx.beginPath();
      ctx.moveTo(...pen.at(cx + 4.6, dz + core.d / 2 - 4.5));
      ctx.lineTo(...pen.at(cx + 4.6, dz + 7.6));
      ctx.stroke();
      pen.text('U1', bga.x - 4.6, bga.z - 4.2, 0.45);
      pen.text('Y1', xtal.x, xtal.z - 2.0, 0.45);
    },
  );
  if (corePrint) g.add(corePrint);
  return g;
};

// ---------------------------------------------------------------------------
// DFPlayer Mini
// ---------------------------------------------------------------------------

/**
 * The 20 × 20 mm board and its push-push microSD socket: 15.2 deep (x) ×
 * 14 wide (z) × 1.85 mm tall, the card's mouth at the +x edge.
 */
const DFP = {
  w: 20.2,
  d: 20.2,
  mask: 0x1b1b1e,
  socket: { len: 15.2, w: 14, h: 1.85 },
  /** A microSD card: 11 mm wide, its grip end standing out of the socket's mouth. */
  card: { w: 11, out: 1.6, t: 0.75 },
} as const;

/** The microSD socket's stamped shell, its mouth, solder tabs and the contact tails. */
function sdSocket(kit: Kit, at: { x: number; y: number; z: number }): void {
  const { len, w, h } = DFP.socket;
  // The moulded base under the shell, showing at its back and its mouth.
  const base = roundedBox(len - 0.4, 0.5, w - 0.4, 0.2, 0.05);
  base.translate(at.x - 0.2, at.y, at.z);
  kit.add(moulded(0x18181a, 0.55), base);
  // The shell's top and its folded sides.
  const lid = roundedBox(len, 0.15, w, 0.35, 0.05);
  lid.translate(at.x, at.y + h - 0.15, at.z);
  kit.add(nickel(), lid);
  for (const side of [-1, 1]) {
    const wall = box(len - 0.4, h - 0.15, 0.15);
    wall.translate(at.x - 0.2, at.y, at.z + side * (w / 2 - 0.08));
    kit.add(nickel(), wall);
    // Three soldered tabs folded out from each side.
    for (const dx of [-5.4, 0, 5.4]) {
      const tab = box(1.4, 0.15, 0.9);
      tab.translate(at.x + dx, at.y, at.z + side * (w / 2 + 0.35));
      const fillet = box(1.2, 0.25, 0.5);
      fillet.translate(at.x + dx, at.y, at.z + side * (w / 2 + 0.25));
      kit.add(nickel(), tab).add(tin(), fillet);
    }
  }
  const back = box(0.15, h - 0.15, w - 0.3);
  back.translate(at.x - len / 2 + 0.08, at.y, at.z);
  kit.add(nickel(), back);
  // Stamped detail on the lid: the latch spring, two hold-down dimples and the vent slots.
  const spring = roundedBox(7.5, 0.06, 1.4, 0.5, 0.02);
  spring.translate(at.x + 1.2, at.y + h, at.z - w / 2 + 2.4);
  kit.add(nickel(), spring);
  for (const dz of [-3.6, 3.6]) {
    const dimple = cylinderY(0.7, 0.05, 24);
    dimple.translate(at.x - len / 2 + 2.6, at.y + h, at.z + dz);
    kit.add(nickel(), dimple);
  }
  for (const dz of [-1.6, 0, 1.6, 3.2]) {
    const slot = roundedBox(3.2, 0.02, 0.5, 0.22, 0.01);
    slot.translate(at.x - 1.8, at.y + h, at.z + dz);
    kit.add(cavity(), slot);
  }
  // The dark mouth, the moulded guide inside it, and the gold contacts deep inside.
  const mouth = box(0.3, h - 0.55, w - 2.6);
  mouth.translate(at.x + len / 2 - 0.16, at.y + 0.45, at.z);
  kit.add(cavity(), mouth);
  const guide = box(0.4, h - 0.6, 1.1);
  guide.translate(at.x + len / 2 - 0.3, at.y + 0.45, at.z + w / 2 - 1.5);
  kit.add(moulded(0x18181a, 0.55), guide);
  // Eight contact tails out of the back, at 1.1 mm.
  for (let i = 0; i < 8; i++) {
    const tail = box(1.0, 0.12, 0.6);
    tail.translate(at.x - len / 2 - 0.45, at.y, at.z - 3.85 + i * 1.1);
    kit.add(goldPlate(), tail);
  }
}

/** A microSD card pushed home, its grip end standing out of the socket's mouth. */
function sdCard(kit: Kit, at: { x: number; y: number; z: number }): void {
  const { w, out, t } = DFP.card;
  const body = roundedBox(out + 0.6, t, w, 0.4, 0.12);
  body.translate(at.x + out / 2 - 0.3, at.y, at.z);
  kit.add(plastic(0x26272b, 0.45), body);
  // The moulded grip ridge along its end.
  const ridge = roundedBox(0.45, 0.25, w - 1.2, 0.15, 0.1);
  ridge.translate(at.x + out - 0.4, at.y + t, at.z);
  kit.add(plastic(0x26272b, 0.45), ridge);
  // The label's edge, printed white.
  const label = box(out - 0.7, 0.02, w - 1.6);
  label.translate(at.x + (out - 0.7) / 2 - 0.3, at.y + t, at.z);
  kit.add(plastic(0xe8e6e0, 0.5), label);
}

const dfplayerBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const cx = 3.5 * P;
  const cz = -3.5 * P;
  legs(g, cache, def, 'dfplayer');
  const header = new Kit();
  headerSpacers(header, spots(def), HEADER);
  header.into(g, cache, 'comms:dfplayer:header', 'header');

  const board = new Kit();
  modulePcb(
    board,
    { w: DFP.w, d: DFP.d, h: PCB, r: 0.6, colour: DFP.mask },
    {
      x: cx,
      y: HEADER,
      z: cz,
    },
  );
  for (const [x, z] of spots(def)) solderJoint(board, x, z, TOP, 0.85);
  // Two small parts at the socket's back end: the card-detect pull-up and its decoupling cap.
  chips(
    board,
    [
      [cx - 8.1, cz - 3.0, '0603', 'r', true],
      [cx - 8.1, cz + 3.0, '0603', 'c', true],
    ],
    TOP,
  );
  board.into(g, cache, 'comms:dfplayer:board', 'pcb');

  const sx = cx + DFP.w / 2 - DFP.socket.len / 2 - 0.15;
  const slot = new Kit();
  sdSocket(slot, { x: sx, y: TOP, z: cz });
  slot.into(g, cache, 'comms:dfplayer:slot', 'sd-slot');
  if (settings.card !== false) {
    const card = new Kit();
    sdCard(card, { x: sx + DFP.socket.len / 2 - 0.1, y: TOP + 0.6, z: cz });
    card.into(g, cache, 'comms:dfplayer:card', 'sd-card');
  }

  // Underneath, between the header rows: the SSOP-24 decoder, the SOP-8 amplifier and
  // their passives. Built upright, then turned over under the board (z mirrors).
  const decoder = { x: cx + 1.6, z: -(cz - 2.6) };
  const amp = { x: cx - 4.8, z: -(cz + 3.8) };
  const under = new Group();
  under.rotation.x = Math.PI;
  under.position.y = HEADER;
  const bottom = new Kit();
  gullPackage(
    bottom,
    { w: 8.2, d: 5.3, h: 1.75, alongX: 12, pitch: 0.65, lead: 1.0, leadWidth: 0.3 },
    { ...decoder, y: 0 },
  );
  gullPackage(
    bottom,
    { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27, lead: 1.05 },
    { ...amp, y: 0 },
  );
  chips(
    bottom,
    [
      [cx + 6.6, -(cz + 3.4), '0805', 'c', true],
      [cx + 3.6, -(cz + 4.0), '0603', 'c'],
      [cx + 1.0, -(cz + 4.0), '0603', 'r'],
      [cx - 1.6, -(cz + 4.0), '0603', 'c'],
      [cx - 7.6, -(cz - 2.4), '0603', 'c', true],
      [cx - 5.4, -(cz - 2.4), '0603', 'r', true],
      [cx - 1.4, -(cz - 6.0), '0603', 'c'],
    ],
    0,
  );
  bottom.into(under, cache, 'comms:dfplayer:under', 'decoder');
  mark(under, 'dfplayer:dec', ['YX5200-24SS'], { w: 6.8, d: 3.2 }, { ...decoder, y: 1.852 });
  mark(under, 'dfplayer:amp', ['8002'], { w: 3.6, d: 2.4 }, { ...amp, y: 1.602 });
  g.add(under);

  const print = boardArt(
    {
      key: 'comms:dfplayer',
      w: DFP.w,
      d: DFP.d,
      cx,
      cz,
      y: TOP,
      mask: DFP.mask,
      nets: [
        // The socket's contact tails to the pads through vias down to the decoder.
        [
          [sx - DFP.socket.len / 2 - 0.9, cz - 3.85],
          [cx - 6.4, cz - 5.4],
          [P, -7 * P],
        ],
        [
          [sx - DFP.socket.len / 2 - 0.9, cz + 3.85],
          [cx - 6.4, cz + 5.4],
          [P, 0],
        ],
        [
          [sx - DFP.socket.len / 2 - 0.9, cz - 0.55],
          [cx - 8.1, cz - 3.0],
        ],
        [
          [sx - DFP.socket.len / 2 - 0.9, cz + 0.55],
          [cx - 8.1, cz + 3.0],
        ],
      ],
      parts: [
        [sx, cz, DFP.socket.len + 0.8, DFP.socket.w + 1.6],
        [cx - 8.1, cz, 1.6, 8],
      ],
      vias: 5,
      width: 0.3,
    },
    (pen) => {
      // The socket fills the top between the rows, so, as on the real board, the pins are
      // named only on the underside; the top carries pin 1's dot and the row ends' numbers.
      pen.text('1', 0, -1.7, 0.6);
      pen.text('16', 0, -7 * P + 1.7, 0.6);
      // Pin 1's mark: a dot outside VCC.
      const { ctx, mm } = pen;
      ctx.fillStyle = SILK;
      ctx.beginPath();
      ctx.arc(...pen.at(-0.75, -1.05), mm(0.25), 0, Math.PI * 2);
      ctx.fill();
    },
  );
  if (print) g.add(print);
  return g;
};

const STYLES: Readonly<Record<string, Builder>> = {
  nrf24l01: nrf24Builder,
  hc05: hc05Builder,
  dfplayer: dfplayerBuilder,
};

const commsModuleBuilder: Builder = (cache, settings, def) => {
  const style = String(def.geometry.params?.style ?? 'nrf24l01');
  return (STYLES[style] ?? nrf24Builder)(cache, settings, def);
};

export const COMMS_MODULE_BUILDERS: Readonly<Record<string, Builder>> = {
  commsModule: commsModuleBuilder,
};
