import { CylinderGeometry, Group, type BufferGeometry, type Object3D } from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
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
import { headerSpacers, modulePcb, mountingHole, solderJoint } from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, box, cylinderY, mesh } from './helpers';
import { marking } from './marking';
import {
  Kit,
  boardArt,
  chip,
  jumperCap,
  maleHeader,
  roundedBox,
  sot23,
  traceColour,
  type Net,
  type Place,
} from './parts';

/**
 * 3D models for the board modules (#175, #176): a 4-channel level shifter
 * breakout across the breadboard's centre gap, and an L298N-style motor
 * driver module standing on a single row of header Pins along its front edge.
 * Procedural like the rest (no model files), unbranded, modelled on the real
 * boards: solder mask over a glass-fibre core, SMD parts, soldered header
 * joints, plated holes and silkscreen. Every Pin has a leg down into its Hole
 * so it can be moved to another Hole.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
/** Height of the black header strips under each board. */
const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;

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

/** Pin spots (mm) of a definition. */
const spots = (def: ComponentDefinition) =>
  def.pins.map((pin) => [pin.offset.x * P, pin.offset.z * P] as const);

// ---------------------------------------------------------------------------
// Level shifter (#175)
// ---------------------------------------------------------------------------

/**
 * A 4-channel bidirectional level shifter: four SOT-23 MOSFETs with their
 * eight pull-up resistors, two rows of header Pins with their names.
 */
const levelShifterBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const columns = 6;
  const cx = ((columns - 1) * P) / 2;
  const cz = (-3 * P) / 2;
  // The common 4-channel board: 0.6 × 0.5 in (15.24 × 12.7 mm).
  const size = { w: columns * P, d: 12.7 };
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 0.5, colour: 0x4b2780 }, { x: cx, y: HEADER, z: cz });
  for (const [x, z] of spots(def)) solderJoint(board, x, z, TOP, 0.9);
  board.into(g, cache, 'shifter:board', 'body');
  const header = new Kit();
  headerSpacers(header, spots(def), HEADER);
  header.into(g, cache, 'shifter:header', 'header');
  // One small MOSFET per channel, with its two pull-up resistors in the middle.
  const parts = new Kit();
  for (const x of [0.5, 1.5, 3.5, 4.5])
    sot23(parts, { x: x * P, y: TOP, z: cz, turn: Math.PI / 2 });
  for (const dx of [-0.65, 0.65])
    for (const dz of [-1.5, -0.5, 0.5, 1.5])
      chip(parts, '0402', 'r', { x: 2.5 * P + dx, y: TOP, z: cz + dz });
  parts.into(g, cache, 'shifter:parts', 'mosfet');
  const fets = [0.5, 1.5, 3.5, 4.5];
  const print = boardArt(
    {
      key: 'shifter',
      ...size,
      cx,
      cz,
      y: TOP,
      mask: 0x4b2780,
      // Each channel's MOSFET to its low-side and high-side Pins, the pull-ups to the rails.
      nets: [
        ...fets.flatMap((x): Net[] => [
          [
            [x * P, cz - 1.2],
            [Math.round(x) * P, -3 * P],
          ],
          [
            [x * P, cz + 1.2],
            [Math.round(x) * P, 0],
          ],
        ]),
        [
          [2.5 * P - 0.65, cz - 1.5],
          [2 * P, -3 * P],
        ],
        [
          [2.5 * P + 0.65, cz + 1.5],
          [3 * P, 0],
        ],
      ],
      parts: [...fets.map((x) => [x * P, cz, 1.6, 3.2] as const), [2.5 * P, cz, 2.4, 4.4]],
      vias: 3,
      width: 0.3,
    },
    (pen) => {
      for (const pin of def.pins) {
        const x = pin.offset.x * P;
        const z = pin.offset.z * P;
        pen.text(pin.name, x, z + (z < cz ? 1.55 : -1.55), 0.7);
      }
    },
  );
  if (print) g.add(print);
  for (const leg of legs(cache, 'shifter', def)) g.add(leg);
  return g;
};

// ---------------------------------------------------------------------------
// L298N-style motor driver module (#176)
// ---------------------------------------------------------------------------

/** The module's board: 43 mm square, its front edge just past the Pin row. */
const MODULE = 43;
const FRONT = 1.3;
/** Screw terminal pitch (mm). */
const WAY = 5.08;

/**
 * A blue 5.08 mm screw terminal block of `ways`, centred at (x, z), its wire
 * entries facing +z turned by `turn`: slotted screws in wells on top.
 */
function terminal(
  cache: GeometryCache,
  key: string,
  ways: number,
  at: Required<Pick<Place, 'x' | 'z'>> & Place,
): Group {
  const g = new Group();
  const kit = new Kit();
  const blue = plastic(0x2563c9, 0.42);
  const w = ways * WAY;
  const d = 7.6;
  const h = 10;
  const where: Place = { x: at.x, y: TOP, z: at.z, turn: at.turn ?? 0 };
  kit.add(blue, roundedBox(w, h - 2.5, d, 0.4, 0.3), where);
  // The raised screw tower at the back, the entries in the lower front.
  const tower = roundedBox(w, 2.5, d * 0.62, 0.4, 0.3);
  tower.translate(0, h - 2.5, -d * 0.19);
  kit.add(blue, tower, where);
  for (let i = 0; i < ways; i++) {
    const x = (i - (ways - 1) / 2) * WAY;
    const well = cylinderY(1.95, 0.03, 32);
    well.translate(x, h, -d * 0.19);
    const screw = cylinderY(1.55, 0.25, 32);
    screw.translate(x, h - 0.2, -d * 0.19);
    const slot = box(2.6, 0.08, 0.42);
    slot.translate(x, h + 0.02, -d * 0.19);
    kit.add(cavity(), well, where).add(nickel(), screw, where).add(cavity(), slot, where);
    const entry = box(3.3, 3.3, 0.06);
    entry.translate(x, 2.2, d / 2);
    const clamp = box(2.6, 0.7, 0.08);
    clamp.translate(x, 2.4, d / 2 + 0.01);
    kit.add(cavity(), entry, where).add(nickel(), clamp, where);
  }
  kit.into(g, cache, `l298n:terminal:${key}`, 'terminal');
  return g;
}

/** A jumper cap over two header pins along z, centred at (x, z), when fitted; `pins` adds the pins. */
function jumper(
  cache: GeometryCache,
  key: string,
  x: number,
  z: number,
  fitted: boolean,
  pins: boolean,
): Group {
  const g = new Group();
  if (pins) {
    const kit = new Kit();
    maleHeader(kit, { n: 1, rows: 2, above: 8.5 }, { x, y: TOP, z });
    kit.into(g, cache, `l298n:jumper-pins:${key}`, 'jumper-pin');
  }
  if (fitted) {
    const cap = new Kit();
    jumperCap(cap, { h: 6, colour: 0x1a1a1c }, { x, y: TOP + 2.6, z, turn: Math.PI / 2 });
    cap.into(g, cache, `l298n:jumper:${key}`, `jumper-${key}`);
  }
  return g;
}

/** An SMA (DO-214AC) diode lying along z: a black body with a grey cathode band and tinned tabs. */
function smaDiode(kit: Kit, at: Place): void {
  const body = roundedBox(2.6, 2.1, 3.6, 0.15, 0.1);
  body.translate(0, 0.05, 0);
  kit.add(moulded(0x1b1b1d, 0.55), body, at);
  const band = box(2.62, 0.04, 0.7);
  band.translate(0, 2.13, -1.2);
  kit.add(plastic(0x9da2a8, 0.5), band, at);
  for (const side of [-1, 1]) {
    const tab = box(1.5, 0.15, 1);
    tab.translate(0, 0, side * 2.1);
    kit.add(tin(), tab, at);
  }
}

/** A radial electrolytic capacitor: a sleeved can with a stripe and a scored aluminium top. */
function electrolytic(kit: Kit, x: number, z: number, r: number, h: number): void {
  const sleeve = new CylinderGeometry(r, r, h - 0.5, 48);
  sleeve.translate(x, (h - 0.5) / 2, z);
  const shoulder = cylinderY(r, 0.5, 48, r - 0.35);
  shoulder.translate(x, h - 0.5, z);
  kit.add(plastic(0x1a2c6c, 0.35), sleeve).add(plastic(0x1a2c6c, 0.35), shoulder);
  const stripe = new CylinderGeometry(r + 0.02, r + 0.02, h - 1.2, 12, 1, true, -0.5, 1);
  stripe.translate(x, (h - 1.2) / 2 + 0.3, z);
  kit.add(plastic(0x9fb2dd, 0.4), stripe);
  const top = cylinderY(r - 0.4, 0.04, 40);
  top.translate(x, h - 0.02, z);
  kit.add(brushed(0xc9cdd2, 0.3), top);
  for (const turn of [0, Math.PI / 2]) {
    const score = box(r * 1.1, 0.03, 0.18) as BufferGeometry;
    score.rotateY(turn);
    score.translate(x, h + 0.02, z);
    kit.add(cavity(), score);
  }
}

const motorDriverModuleBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const columns = def.pins.length;
  const cx = ((columns - 1) * P) / 2;
  const cz = FRONT - MODULE / 2;
  const board = new Kit();
  modulePcb(
    board,
    { w: MODULE, d: MODULE, h: PCB, r: 1.5, colour: 0xb9232b },
    {
      x: cx,
      y: HEADER,
      z: cz,
    },
  );
  for (const [x, z] of spots(def)) solderJoint(board, x, z, TOP, 0.9);
  for (const [x, z] of [
    [cx - 18.5, cz - 18.5],
    [cx + 18.5, cz - 18.5],
    [cx + 18.5, FRONT - 3],
  ] as const)
    mountingHole(board, x, z, TOP, 1.5);
  board.into(g, cache, 'l298n:board', 'body');
  const header = new Kit();
  headerSpacers(header, spots(def), HEADER);
  header.into(g, cache, 'l298n:header', 'header');
  // The heatsink at the back: a black anodised plate and fins, the driver bolted to its front.
  const sinkZ = cz - 11;
  const sink = new Kit();
  const anodised = brushed(0x232427, 0.42);
  const plate = roundedBox(23, 24, 3, 0.3, 0.2);
  plate.translate(cx, TOP, sinkZ + 6);
  sink.add(anodised, plate);
  for (let i = 0; i < 9; i++) {
    const fin = roundedBox(1, 24, 12.5, 0.3, 0.2);
    fin.translate(cx - 11 + i * 2.75, TOP, sinkZ - 1.5);
    sink.add(anodised, fin);
  }
  // The M3 screw through the driver's tab and the plate, its nut and tip behind the plate.
  const nut = cylinderY(3.1, 2.4, 6);
  nut.rotateX(Math.PI / 2);
  nut.translate(cx, TOP + 16, sinkZ + 2.1);
  const tip = cylinderY(1.5, 0.8, 24);
  tip.rotateX(Math.PI / 2);
  tip.translate(cx, TOP + 16, sinkZ + 1.3);
  sink.add(nickel(), nut).add(nickel(), tip);
  sink.into(g, cache, 'l298n:heatsink', 'heatsink');
  // The Multiwatt15 driver: its metal tab against the sink, body in front, 15 staggered legs.
  const driver = new Kit();
  const bodyZ = sinkZ + 7.5 + 1.6;
  const tab = box(19.6, 15.5, 1.6);
  tab.translate(cx, TOP + 3, sinkZ + 7.5 + 0.8);
  driver.add(nickel(), tab);
  const chipBody = roundedBox(19.6, 10.2, 3.4, 0.35, 0.25);
  chipBody.translate(cx, TOP + 3, bodyZ + 1.7);
  driver.add(moulded(), chipBody);
  const screw = cylinderY(2.6, 1.2, 32);
  screw.rotateX(Math.PI / 2);
  screw.translate(cx, TOP + 16, sinkZ + 7.5 + 1.6);
  const slot = box(3.6, 0.5, 0.1);
  slot.translate(cx, TOP + 15.75, sinkZ + 7.5 + 2.82);
  driver.add(nickel(), screw).add(cavity(), slot);
  for (let i = 0; i < 15; i++) {
    const x = cx + (i - 7) * 1.27;
    const forward = i % 2 === 0 ? 0 : 2.5;
    const down = box(0.5, 3, 0.4);
    down.translate(x, TOP, bodyZ + 1.7 + forward);
    driver.add(tin(), down);
    if (forward) {
      const bend = box(0.5, 0.4, forward);
      bend.translate(x, TOP + 2.6, bodyZ + 1.7 + forward / 2);
      driver.add(tin(), bend);
    }
  }
  driver.into(g, cache, 'l298n:chip', 'chip');
  const chipMark = marking(
    'l298n:chip',
    ['L298N', 'MULTIWATT15'],
    { w: 14, h: 4.6 },
    { x: cx, y: TOP + 8.1, z: bodyZ + 3.42 },
    { vertical: true, colour: '#a7a9ad' },
  );
  if (chipMark) g.add(chipMark);
  // Screw terminals: OUT1/OUT2 on the left edge, OUT3/OUT4 on the right, power at the front.
  g.add(terminal(cache, 'out12', 2, { x: cx - MODULE / 2 + 4.6, z: cz + 4, turn: -Math.PI / 2 }));
  g.add(terminal(cache, 'out34', 2, { x: cx + MODULE / 2 - 4.6, z: cz + 4, turn: Math.PI / 2 }));
  g.add(terminal(cache, 'power', 3, { x: cx - 10, z: FRONT - 8.5 }));
  // The 5 V regulator (DPAK), the smoothing capacitors, the flyback diodes and the power LED.
  const parts = new Kit();
  const reg = roundedBox(6.6, 2.3, 6.1, 0.2, 0.12);
  reg.translate(cx - 15, TOP + 0.1, cz - 4);
  const regTab = box(5.4, 0.3, 2.2);
  regTab.translate(cx - 15, TOP, cz - 4 - 3.9);
  parts.add(moulded(), reg).add(tin(), regTab);
  for (const dx of [-2.3, 2.3]) {
    const lead = box(0.8, 0.3, 2.4);
    lead.translate(cx - 15 + dx, TOP, cz - 4 + 4);
    parts.add(tin(), lead);
  }
  parts.into(g, cache, 'l298n:regulator', 'regulator');
  const regMark = marking(
    'l298n:regulator',
    ['78M05'],
    { w: 5, h: 1.6 },
    { x: cx - 15, y: TOP + 2.42, z: cz - 4 },
    { colour: '#a7a9ad' },
  );
  if (regMark) g.add(regMark);
  const caps = new Kit();
  electrolytic(caps, cx + 15, cz - 8, 3.2, 11);
  electrolytic(caps, cx + 15, cz - 14.5, 3.2, 11);
  caps.into(g, cache, 'l298n:caps', 'capacitor');
  const smd = new Kit();
  for (const z of [-15.4, -10.9])
    for (const dx of [-1, 2, 5, 8]) smaDiode(smd, { x: cx + dx, y: TOP, z });
  chip(smd, '0805', 'r', { x: cx - 15, y: TOP, z: cz - 14.6 });
  chip(smd, '0805', 'c', { x: cx - 11.5, y: TOP, z: cz - 8.5, turn: Math.PI / 2 });
  chip(smd, '0805', 'c', { x: cx - 18.6, y: TOP, z: cz - 8.5, turn: Math.PI / 2 });
  const ledBase = box(2, 0.45, 1.25);
  ledBase.translate(cx - 15, TOP, cz - 12);
  smd.add(plastic(0xeeeeea, 0.4), ledBase);
  smd.into(g, cache, 'l298n:smd', 'diode');
  g.add(
    mesh(
      cache.part('l298n:led', () => {
        const geo = box(1.4, 0.3, 1);
        geo.translate(cx - 15, TOP + 0.45, cz - 12);
        return geo;
      }),
      lightMaterial(0x6a2020, 0xff2a2a),
      'light:led',
    ),
  );
  // The logic header (ENA IN1 IN2 IN3 IN4 ENB, 2 × 6) with its enable jumpers, and the regulator jumper.
  const headerCx = cx + 5;
  const headerX = (i: number) => headerCx - 2.5 * P + i * P;
  const headerZ = FRONT - 6.8;
  const logic = new Kit();
  maleHeader(logic, { n: 6, rows: 2, above: 8.5 }, { x: headerCx, y: TOP, z: headerZ });
  logic.into(g, cache, 'l298n:logic-header', 'logic-header');
  g.add(jumper(cache, 'ena', headerX(0), headerZ, settings.enaJumper === true, false));
  g.add(jumper(cache, 'enb', headerX(5), headerZ, settings.enbJumper === true, false));
  g.add(jumper(cache, 'reg', cx - 9, cz + 5, settings.regulatorJumper === true, true));
  const print = boardArt(
    {
      key: 'l298n',
      w: MODULE,
      d: MODULE,
      cx,
      cz,
      y: TOP,
      mask: 0xb9232b,
      width: 0.4,
      nets: [
        // The logic Pins and the enable header to the driver's legs.
        ...def.pins.map((pin, i): Net => [
          [pin.offset.x * P, 0],
          [pin.offset.x * P, FRONT - 4.2],
          [headerX(Math.min(5, i)), headerZ - 3],
          [cx + (i - 3) * 1.27, bodyZ + 4.6],
        ]),
        // The outputs, through the flyback diodes, to the side terminals.
        [
          [cx - 1, cz - 15.4],
          [cx - 1, cz - 10.9],
          [cx - MODULE / 2 + 4.6, cz + 4 - WAY / 2],
        ],
        [
          [cx + 8, cz - 15.4],
          [cx + 8, cz - 10.9],
          [cx + MODULE / 2 - 4.6, cz + 4 - WAY / 2],
        ],
        [
          [cx - 15, cz - 4],
          [cx - 15, cz - 12],
          [cx - 11.5, cz - 8.5],
        ],
        [
          [cx + 15, cz - 8],
          [cx + 15, cz - 14.5],
        ],
      ],
      parts: [
        [cx, sinkZ + 2, 24, 18],
        [cx - 15, cz - 4, 7, 7],
        [cx + 15, cz - 11, 7, 14],
        [headerCx, headerZ, 16, 5.5],
      ],
      vias: 18,
    },
    (pen) => {
      const { ctx, mm } = pen;
      // Wide power pours under the mask, from the terminals to the driver.
      ctx.strokeStyle = traceColour(0xb9232b, 0.26);
      ctx.lineWidth = mm(1.6);
      for (const [fx, fz, tx, tz] of [
        [cx - 16.9, cz + 4, cx - 6, cz - 2],
        [cx + 16.9, cz + 4, cx + 6, cz - 2],
        [cx - 10, FRONT - 9, cx - 4, cz - 2],
      ] as const) {
        ctx.beginPath();
        ctx.moveTo(...pen.at(fx, fz));
        ctx.lineTo(...pen.at(fx, tz));
        ctx.lineTo(...pen.at(tx, tz));
        ctx.stroke();
      }
      def.pins.forEach((pin) => pen.text(pin.name, pin.offset.x * P, -2, 0.75));
      for (const [text, x, z, size] of [
        ['OUT1 OUT2', cx - MODULE / 2 + 4.6, cz - 3.2, 1.1],
        ['OUT3 OUT4', cx + MODULE / 2 - 4.6, cz - 3.2, 1.1],
        ['12V GND 5V', cx - 10, FRONT - 13.6, 1.1],
        ['5V EN', cx - 9, cz + 8.4, 0.9],
      ] as const)
        pen.text(text, x, z, size);
      pen.outline(cx, sinkZ + 0.5, 24.4, 17.4, 0.18);
    },
  );
  if (print) g.add(print);
  for (const leg of legs(cache, 'l298n', def)) g.add(leg);
  return g;
};

export const INTERFACE_MODULE_BUILDERS: Readonly<Record<string, Builder>> = {
  levelShifter: levelShifterBuilder,
  motorDriverModule: motorDriverModuleBuilder,
};
