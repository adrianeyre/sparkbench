import { Group, type Object3D } from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import { goldPlate, metal, nickel, plastic, tin, translucent } from '../materials';
import { SILK, headerSpacers, modulePcb, pcbPrint, silkText, solderJoint } from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderY, mesh } from './helpers';
import { marking } from './marking';
import { Kit, chips, gullPackage, qfn, roundedBox, smdCrystal, sot223, sot23 } from './parts';

/**
 * Procedural models for the wireless modules (#285, ADR-0080, ADR-0101),
 * generic look-alikes with silkscreen Pin names only. Every one stands on a
 * single row of header pins. The two 433 MHz boards stand upright in the
 * breadboard, their parts facing the front, as they are used; the others lie
 * flat over their header, reaching away from the Bench edge (+z):
 *
 * - **433 MHz transmitter** (FS1000A-style): a 19 × 19 mm green board on three
 *   pins, with the round metal SAW resonator, the switching transistor, a
 *   printed inductor and the ANT pad in the top corner.
 * - **433 MHz receiver** (XY-MK-5V-style): a 30 × 14 mm green board on four
 *   pins (two DATA), with the SOIC-8 op-amp slicer, the green tuning coil
 *   with its brass slug, passives and the ANT hole.
 * - **HC-06**: a 16 × 37 mm blue carrier on four pins with the green
 *   castellated Bluetooth sub-module, the 3.3 V regulator and status LED
 *   (no button: the HC-06 has no AT-mode key).
 * - **HM-10**: a 16 × 37 mm black carrier on six pins (STATE … BRK) with the
 *   blue BLE sub-module (its QFN-40 chip, crystal and meander antenna).
 * - **LoRa**: a 20 × 26 mm blue breakout on eight pins, carrying the 17 × 16 mm
 *   radio module under its nickel shield can, and the coiled spring antenna.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const HEADER = 2.5;
const PCB = 1.2;
const TOP = HEADER + PCB;

/** One straight gold header pin per Pin, from down in its Hole up through the board. */
function legs(g: Group, cache: GeometryCache, def: ComponentDefinition, key: string) {
  for (const pin of def.pins) {
    const x = pin.offset.x * P;
    const z = pin.offset.z * P;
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
}

/** The header spacers under a board, and its solder joints on top. */
function header(g: Group, cache: GeometryCache, def: ComponentDefinition, key: string) {
  legs(g, cache, def, key);
  const kit = new Kit();
  headerSpacers(
    kit,
    def.pins.map((p) => [p.offset.x * P, p.offset.z * P] as const),
    HEADER,
  );
  kit.into(g, cache, `${key}:header`, 'header');
}

/** Pin names in a row just beyond the header, outlined. */
function pinNames(
  g: Group,
  key: string,
  def: ComponentDefinition,
  size: { w: number; d: number },
  cx: number,
  cz: number,
  extra?: (
    ctx: CanvasRenderingContext2D,
    mm: (v: number) => number,
    x0: number,
    z0: number,
  ) => void,
) {
  const n = def.pins.length;
  const print = pcbPrint(key, size, { x: cx, y: TOP + 0.012, z: cz }, (ctx, mm) => {
    const x0 = cx - size.w / 2;
    const z0 = cz - size.d / 2;
    for (const pin of def.pins) {
      const name = pin.name;
      silkText(ctx, mm, name, pin.offset.x * P - x0, 2 - z0, name.length > 3 ? 0.6 : 0.78);
    }
    ctx.strokeStyle = SILK;
    ctx.lineWidth = mm(0.15);
    ctx.strokeRect(mm(-1.4 - x0), mm(-1.4 - z0), mm((n - 1) * P + 2.8), mm(2.8));
    extra?.(ctx, mm, x0, z0);
  });
  if (print) g.add(print);
}

// ---------------------------------------------------------------------------
// The 433 MHz modules stand upright in the breadboard
// ---------------------------------------------------------------------------

/** The board's faces, in its own frame: it is built lying flat (y up), then stood up. */
const FACE_BACK = -PCB / 2;
const FACE = PCB / 2;
/** Its bottom edge sits this far below the header row's solder joints. */
const EDGE = 2;

/**
 * Stands a board built flat (its bottom edge at z = −EDGE, the Pins along
 * z = 0, its parts on top) upright on its header, parts facing the front
 * (+z). The turn mirrors x about the Pins' centre `cx`, so a flat-built x
 * of `2·cx − x` lands at x.
 */
function standUp(face: Group, cx: number): Group {
  face.rotation.set(Math.PI / 2, 0, Math.PI, 'ZYX');
  face.position.set(2 * cx, HEADER + EDGE, 0);
  return face;
}

/** Where a point on the standing board's front lands: across `x`, up `up` from its bottom edge. */
const front = (x: number, up: number, out = 0) => ({ x, y: HEADER + up, z: FACE + out });

/**
 * The silkscreen on a standing board's front, drawn in the board's own
 * upright frame: `u` from its left edge, `v` down from its top edge (mm).
 */
function frontPrint(
  face: Group,
  key: string,
  size: { w: number; d: number },
  cx: number,
  draw: (ctx: CanvasRenderingContext2D, mm: (v: number) => number) => void,
) {
  const print = pcbPrint(key, size, { x: cx, y: FACE + 0.012, z: size.d / 2 - EDGE }, (ctx, mm) => {
    ctx.save();
    ctx.translate(mm(size.w), mm(size.d));
    ctx.rotate(Math.PI);
    draw(ctx, mm);
    ctx.restore();
  });
  if (print) face.add(print);
}

/** Pin names along the bottom edge of a standing board, and the header outline. */
function frontPinNames(
  ctx: CanvasRenderingContext2D,
  mm: (v: number) => number,
  def: ComponentDefinition,
  size: { w: number; d: number },
  cx: number,
) {
  const x0 = cx - size.w / 2;
  for (const pin of def.pins)
    silkText(
      ctx,
      mm,
      pin.name,
      pin.offset.x * P - x0,
      size.d - EDGE - 2.2,
      pin.name.length > 3 ? 0.6 : 0.8,
    );
}

// ---------------------------------------------------------------------------
// 433 MHz transmitter
// ---------------------------------------------------------------------------

const ASK_TX = { w: 19, d: 19 } as const;

const askTx: Builder = (cache, _settings, def) => {
  const key = 'wireless:askTx';
  const g = new Group();
  header(g, cache, def, key);
  const cx = P;
  const cz = ASK_TX.d / 2 - EDGE;
  const face = new Group();
  const board = new Kit();
  modulePcb(
    board,
    { w: ASK_TX.w, d: ASK_TX.d, h: PCB, r: 0.5, colour: 0x1f6a34 },
    { x: cx, y: FACE_BACK, z: cz },
  );
  for (const pin of def.pins) solderJoint(board, pin.offset.x * P, 0, FACE, 0.85);
  // The ANT pad in the top corner, where a 17 cm wire is soldered.
  const antX = cx - ASK_TX.w / 2 + 2;
  solderJoint(board, antX, cz + ASK_TX.d / 2 - 2, FACE, 0.9);
  sot23(board, { x: cx + 3.5, y: FACE, z: 5 });
  chips(
    board,
    [
      [cx + 6, 5, '0603', 'r', true],
      [cx + 1, 5, '0603', 'c', true],
      [cx - 1.5, 5, '0603', 'r', true],
      [cx - 5, 12.5, '0603', 'c'],
    ],
    FACE,
  );
  board.into(face, cache, `${key}:board`, 'pcb');

  // The SAW resonator: a flat round metal can with its glass-bead base.
  const can = new Kit();
  const sawX = cx - 2.5;
  const sawZ = 9.5;
  can.add(plastic(0x2b2b2e, 0.6), cylinderY(3.3, 0.3, 32), { x: sawX, y: FACE, z: sawZ });
  can.add(nickel(), cylinderY(3.1, 2.6, 40), { x: sawX, y: FACE + 0.3, z: sawZ });
  can.add(nickel(), cylinderY(3.5, 0.4, 40), { x: sawX, y: FACE + 0.3, z: sawZ });
  can.into(face, cache, `${key}:saw`, 'resonator');

  // The printed inductor: a square copper spiral under the mask.
  const coil = new Kit();
  const copper = tin();
  const ix = cx + 4.5;
  const iz = 12;
  for (const s of [4, 2.8, 1.6]) {
    for (const [dx, dz, w, d] of [
      [0, -s / 2, s, 0.35],
      [0, s / 2, s, 0.35],
      [-s / 2, 0, 0.35, s],
      [s / 2, 0, 0.35, s],
    ] as const) {
      const t = box(w, 0.02, d);
      t.translate(ix + dx, FACE + 0.005, iz + dz);
      coil.add(copper, t);
    }
  }
  coil.into(face, cache, `${key}:coil`, 'parts');
  frontPrint(face, key, ASK_TX, cx, (ctx, mm) => {
    frontPinNames(ctx, mm, def, ASK_TX, cx);
    silkText(ctx, mm, 'ANT', ASK_TX.w - 2, 4.6, 0.8);
    silkText(ctx, mm, '433MHz', 6, 6.5, 0.9);
  });
  g.add(standUp(face, cx));

  const sawMark = marking(
    `${key}:saw`,
    ['R433'],
    { w: 4.4, h: 1.6 },
    front(2 * cx - sawX, EDGE + sawZ, 2.95),
    { colour: '#3a3a3a', vertical: true },
  );
  if (sawMark) g.add(sawMark);
  return g;
};

// ---------------------------------------------------------------------------
// 433 MHz receiver
// ---------------------------------------------------------------------------

const ASK_RX = { w: 30, d: 14 } as const;

const askRx: Builder = (cache, _settings, def) => {
  const key = 'wireless:askRx';
  const g = new Group();
  header(g, cache, def, key);
  const cx = 1.5 * P;
  const cz = ASK_RX.d / 2 - EDGE;
  const face = new Group();
  const board = new Kit();
  modulePcb(
    board,
    { w: ASK_RX.w, d: ASK_RX.d, h: PCB, r: 0.5, colour: 0x1f6a34 },
    { x: cx, y: FACE_BACK, z: cz },
  );
  for (const pin of def.pins) solderJoint(board, pin.offset.x * P, 0, FACE, 0.85);
  // The ANT hole in the top corner.
  solderJoint(board, cx + ASK_RX.w / 2 - 1.8, cz + ASK_RX.d / 2 - 1.8, FACE, 0.9);
  // The op-amp data slicer (SOIC-8) and the RF transistors and passives.
  const opX = cx - 8.5;
  gullPackage(
    board,
    { w: 4.9, d: 3.9, h: 1.4, alongX: 4, pitch: 1.27 },
    { x: opX, y: FACE, z: 6.5 },
  );
  sot23(board, { x: cx + 6, y: FACE, z: 7.5 });
  sot23(board, { x: cx + 1.5, y: FACE, z: 7.5 });
  chips(
    board,
    [
      [cx + 9.5, 4, '0603', 'c', true],
      [cx + 3.8, 4, '0603', 'r', true],
      [cx + 2, 4, '0603', 'c', true],
      [cx - 1.5, 4.5, '0603', 'r', true],
      [cx - 3.2, 4.5, '0603', 'r', true],
      [cx - 5, 10, '0603', 'c'],
      [cx - 9, 10.5, '0603', 'r'],
      [cx - 12, 10.5, '0603', 'c'],
      [cx + 3.5, 10.5, '0603', 'c'],
    ],
    FACE,
  );
  board.into(face, cache, `${key}:board`, 'pcb');

  // The tuning coil: a green former with its slotted brass slug on top.
  const coil = new Kit();
  const lx = cx + 10;
  const lz = 8;
  coil.add(plastic(0x2f7a3a, 0.5), roundedBox(3.4, 2.8, 3.4, 0.4, 0.2), { x: lx, y: FACE, z: lz });
  coil.add(metal(0xb89a4a, 0.35), cylinderY(1.1, 0.6, 24), { x: lx, y: FACE + 2.8, z: lz });
  const slot = box(1.6, 0.1, 0.25);
  slot.translate(lx, FACE + 3.35, lz);
  coil.add(plastic(0x1a1a1a, 0.6), slot);
  coil.into(face, cache, `${key}:coil`, 'coil');
  frontPrint(face, key, ASK_RX, cx, (ctx, mm) => {
    frontPinNames(ctx, mm, def, ASK_RX, cx);
    silkText(ctx, mm, 'ANT', 2, 4, 0.8);
    silkText(ctx, mm, '433MHz RX', ASK_RX.w / 2 + 2, 2.2, 0.9);
  });
  g.add(standUp(face, cx));

  const chipMark = marking(
    `${key}:chip`,
    ['LM358'],
    { w: 4.2, h: 1.6 },
    front(2 * cx - opX, EDGE + 6.5, 1.51),
    { colour: '#c9c9c9', vertical: true },
  );
  if (chipMark) g.add(chipMark);
  return g;
};

// ---------------------------------------------------------------------------
// HC-06 and HM-10: a Bluetooth sub-module on a carrier
// ---------------------------------------------------------------------------

const CARRIER = { w: 16, d: 37 } as const;

type Carrier = {
  readonly key: string;
  readonly board: number;
  readonly sub: { w: number; d: number; colour: number; pads: number };
  readonly chip: { size: number; perSide: number; text: readonly string[] };
  readonly label: string;
  readonly meander: boolean;
};

function carrier(c: Carrier): Builder {
  return (cache, _settings, def) => {
    const g = new Group();
    const key = c.key;
    header(g, cache, def, key);
    const n = def.pins.length;
    const cx = ((n - 1) * P) / 2;
    const cz = CARRIER.d / 2 - 2;
    const board = new Kit();
    modulePcb(
      board,
      { w: CARRIER.w, d: CARRIER.d, h: PCB, r: 0.8, colour: c.board },
      { x: cx, y: HEADER, z: cz },
    );
    for (const pin of def.pins) solderJoint(board, pin.offset.x * P, 0, TOP);
    sot223(board, { x: cx - 3.2, y: TOP, z: 5.2, turn: Math.PI / 2 });
    chips(
      board,
      [
        [cx + 0.2, 3.4, '0805', 'c', true],
        [cx + 2, 3.4, '0805', 'c', true],
        [cx + 3.6, 6.6, '0603', 'r', true],
        [cx + 1.6, 6.6, '0603', 'r', true],
      ],
      TOP,
    );
    const led = roundedBox(1.6, 0.55, 0.8, 0.08, 0.05);
    board.add(translucent(0xd83a2a, 0.85), led, { x: cx + 5.4, y: TOP, z: 3.6 });
    board.into(g, cache, `${key}:board`, 'pcb');

    // The castellated radio sub-module, soldered flat on the carrier.
    const sub = new Kit();
    const h = 0.8;
    const sz = cz + CARRIER.d / 2 - c.sub.d / 2 - 0.6;
    modulePcb(
      sub,
      { w: c.sub.w, d: c.sub.d, h, r: 0.3, colour: c.sub.colour },
      { x: cx, y: TOP, z: sz },
    );
    const subTop = TOP + h;
    const pitch = (c.sub.d - 9) / (c.sub.pads - 1);
    for (let i = 0; i < c.sub.pads; i++)
      for (const side of [-1, 1]) {
        const pad = box(0.9, h + 0.04, 0.9);
        pad.translate(
          cx + side * (c.sub.w / 2 - 0.35),
          TOP - 0.02,
          sz - c.sub.d / 2 + 2 + i * pitch,
        );
        sub.add(tin(), pad);
      }
    const chipZ = sz - c.sub.d / 2 + 6.5;
    qfn(
      sub,
      { w: c.chip.size, d: c.chip.size, h: 0.9, perSide: c.chip.perSide, pitch: 0.5 },
      { x: cx, y: subTop, z: chipZ },
    );
    smdCrystal(sub, { len: 3.2, w: 2.5, h: 0.8 }, { x: cx - 3.6, y: subTop, z: chipZ + 5 });
    chips(
      sub,
      [
        [cx + 3.6, chipZ + 4, '0402', 'c', true],
        [cx + 3.6, chipZ + 5.6, '0402', 'c', true],
        [cx, chipZ + 5.2, '0402', 'r', true],
      ],
      subTop,
    );
    // The printed antenna at the far end: a meander (BLE) or an inverted F.
    const copper = tin();
    const az = sz + c.sub.d / 2 - 3.5;
    const run = box(c.sub.w - 3, 0.02, 0.5);
    run.translate(cx, subTop + 0.005, az + 1.5);
    sub.add(copper, run);
    const stubs = c.meander ? [-4.5, -2.7, -0.9, 0.9, 2.7, 4.5] : [-4.75, -2.5, 4.75];
    stubs.forEach((dx, i) => {
      const len = c.meander ? 2.6 : [3.2, 2.6, 2.4][i]!;
      const stub = box(0.45, 0.02, len);
      stub.translate(cx + dx, subTop + 0.005, az + 1.5 - len / 2);
      sub.add(copper, stub);
    });
    sub.into(g, cache, `${key}:sub`, 'module');

    const chipMark = marking(
      `${key}:chip`,
      c.chip.text,
      { w: c.chip.size - 1, h: c.chip.size - 2 },
      { x: cx, y: subTop + 0.91, z: chipZ },
      { colour: '#c9c9c9' },
    );
    if (chipMark) g.add(chipMark);
    pinNames(g, key, def, CARRIER, cx, cz, (ctx, mm, x0, z0) => {
      ctx.save();
      ctx.translate(mm(CARRIER.w - 1.2), mm(7 - z0));
      ctx.rotate(-Math.PI / 2);
      silkText(ctx, mm, 'LEVEL:3.3V', 0, 0, 0.75);
      ctx.restore();
      silkText(ctx, mm, c.label, cx - x0, 7.6 - z0, 0.8);
    });
    return g;
  };
}

const hc06 = carrier({
  key: 'wireless:hc06',
  board: 0x1b4fa8,
  sub: { w: 13, d: 27, colour: 0x1e6b3a, pads: 17 },
  chip: { size: 7, perSide: 8, text: ['BT 2.0', 'SPP'] },
  label: 'HC-06',
  meander: false,
});

const hm10 = carrier({
  key: 'wireless:hm10',
  board: 0x1c1d22,
  sub: { w: 13.5, d: 26.9, colour: 0x1d4e8f, pads: 17 },
  chip: { size: 6, perSide: 10, text: ['BLE 4.0'] },
  label: 'BLE',
  meander: true,
});

// ---------------------------------------------------------------------------
// LoRa
// ---------------------------------------------------------------------------

const LORA = { w: 20, d: 26 } as const;
const CAN = { w: 16, d: 17, h: 2.2 } as const;

const lora: Builder = (cache, _settings, def) => {
  const key = 'wireless:lora';
  const g = new Group();
  header(g, cache, def, key);
  const cx = 3.5 * P;
  const cz = LORA.d / 2 - 2;
  const board = new Kit();
  modulePcb(
    board,
    { w: LORA.w, d: LORA.d, h: PCB, r: 0.6, colour: 0x1b4fa8 },
    { x: cx, y: HEADER, z: cz },
  );
  for (const pin of def.pins) solderJoint(board, pin.offset.x * P, 0, TOP, 0.85);
  chips(
    board,
    [
      [cx - 6, 3.4, '0805', 'c', true],
      [cx + 6, 3.4, '0603', 'r', true],
    ],
    TOP,
  );
  board.into(g, cache, `${key}:board`, 'pcb');

  // The radio module: a thin board under a stamped nickel shield can.
  const can = new Kit();
  const mz = 4.2 + CAN.d / 2;
  modulePcb(
    can,
    { w: CAN.w + 1, d: CAN.d + 0.6, h: 0.8, r: 0.3, colour: 0x1a1a1c },
    { x: cx, y: TOP, z: mz },
  );
  can.add(nickel(), roundedBox(CAN.w, CAN.h, CAN.d, 0.3, 0.12), { x: cx, y: TOP + 0.8, z: mz });
  // The castellated pads down both sides.
  for (let i = 0; i < 8; i++)
    for (const side of [-1, 1]) {
      const pad = box(0.8, 0.84, 1);
      pad.translate(cx + side * (CAN.w / 2 + 0.2), TOP - 0.02, mz - CAN.d / 2 + 1.7 + i * 2);
      can.add(tin(), pad);
    }
  can.into(g, cache, `${key}:can`, 'module');

  // The coiled spring antenna, soldered at the far end and lying along the board edge.
  const ant = new Kit();
  const turns = 14;
  const pts: [number, number, number][] = [];
  const ax = cx + LORA.w / 2 - 3;
  const az = cz + LORA.d / 2 - 1.5;
  const r = 1.4;
  const len = 9;
  for (let i = 0; i <= turns * 12; i++) {
    const t = i / 12;
    const a = t * Math.PI * 2;
    pts.push([ax - (t / turns) * len, TOP + r + 0.2 + Math.sin(a) * r, az + Math.cos(a) * r]);
  }
  ant.add(metal(0xb8873b, 0.3), bentLeg(pts, 0.25));
  solderJoint(ant, ax + 0.6, az, TOP, 0.9);
  ant.into(g, cache, `${key}:antenna`, 'antenna');

  const canMark = marking(
    `${key}:can`,
    ['LoRa', '433M'],
    { w: 10, h: 6 },
    { x: cx, y: TOP + 0.8 + CAN.h + 0.01, z: mz },
    { colour: '#3a3a3a' },
  );
  if (canMark) g.add(canMark);
  pinNames(g, key, def, LORA, cx, cz);
  return g;
};

const STYLES: Readonly<Record<string, Builder>> = { askTx, askRx, hc06, hm10, lora };

/** One of the five modules, by `params.style`. */
export const wirelessModuleBuilder: Builder = (cache, settings, def) => {
  const style = String(def.geometry.params?.style ?? 'askTx');
  return (STYLES[style] ?? askTx)(cache, settings, def);
};

export const WIRELESS_MODULE_BUILDERS: Readonly<Record<string, Builder>> = {
  wirelessModule: wirelessModuleBuilder,
};
