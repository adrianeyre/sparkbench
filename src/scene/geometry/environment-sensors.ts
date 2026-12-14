import { Group, type Object3D } from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import { brushed, cavity, ceramic, goldPlate, moulded, plastic, tin } from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderY, mesh } from './helpers';
import {
  Kit,
  boardArt,
  chip,
  gullPackage,
  headerSpacers,
  lotCode,
  modulePcb,
  mountingHole,
  packageMarking,
  roundedBox,
  solderJoint,
  sot23,
  type ChipSize,
  type Net,
} from './parts';

/**
 * Procedural models for the weather and air sensor modules (#238, to the
 * ADR-0101 bar in #317): the BMP280 and BME280 pressure sensors, the SHT31 and
 * AHT20 temperature and humidity sensors and the SGP30 air quality sensor.
 * Each is the generic breakout at its real size, lying flat on a straight
 * header along its near edge: a solder-mask board with its copper traces and
 * vias, the sensor package at its datasheet size (a metal-lid LGA or a DFN
 * with its sensing window), the regulator, level shifter and passives the
 * real board carries, laser markings with lot codes, a square pin-1 pad and
 * the pin names in silkscreen. Part numbers only, no logos or makers' names.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const HEADER = 2.5;
const PCB = 1.2;
const TOP = HEADER + PCB;

/** A part placed on a board: centre (x, z) and size (w, d), for its outline and the via keep-out. */
type Spot = readonly [number, number, number, number];

/**
 * A board being populated. Coordinates are model millimetres: x across from
 * the first Pin, z from the header row (z = 0) towards the far edge.
 */
interface Board {
  readonly kit: Kit;
  readonly marks: Object3D[];
  readonly spots: Spot[];
  readonly nets: Net[];
  readonly silk: [string, number, number, number][];
  readonly outlines: Spot[];
  /** The middle of the board across (between the outer Pins). */
  readonly cx: number;
  readonly key: string;
}

/** A laser marking on a package top at height `y`: its lines, then the date and lot code. */
function mark(
  b: Board,
  name: string,
  lines: readonly string[],
  size: { w: number; d: number },
  at: { x: number; y: number; z: number },
  options: { colour?: string; turn?: number; lot?: boolean } = {},
): void {
  const code = lotCode(`${b.key}:${name}`);
  const all = options.lot === false ? lines : [...lines, `${code.date} ${code.lot}`];
  const m = packageMarking(`env:${b.key}:${name}`, all, size, at, {
    ...(options.colour !== undefined && { colour: options.colour }),
    ...(options.turn !== undefined && { turn: options.turn }),
  });
  if (m) b.marks.push(m);
}

/** A chip resistor or capacitor at (x, z), outlined, along x or `turned` along z. */
function passive(b: Board, x: number, z: number, size: ChipSize, kind: 'r' | 'c', turned = false) {
  chip(b.kit, size, kind, { x: b.cx + x, y: TOP, z, turn: turned ? Math.PI / 2 : 0 });
  const [l, w] = size === '0402' ? [1, 0.5] : size === '0603' ? [1.6, 0.8] : [2, 1.25];
  const spot: Spot = turned ? [b.cx + x, z, w, l] : [b.cx + x, z, l, w];
  b.spots.push(spot);
}

/** A SOT-23 (a 3.3 V regulator or a MOSFET) at (x, z) with its marking. */
function sot(b: Board, x: number, z: number, code: string, name: string) {
  sot23(b.kit, { x: b.cx + x, y: TOP, z });
  mark(b, name, [code], { w: 2.3, d: 0.9 }, { x: b.cx + x, y: TOP + 1.06, z }, { lot: false });
  b.spots.push([b.cx + x, z, 3, 2.5]);
  b.outlines.push([b.cx + x, z, 3.2, 1.6]);
}

/**
 * A Bosch-style metal-lid LGA package (`w` × `d` × 0.93 mm): a thin dark
 * ceramic base, a brushed stainless lid with its laser marking and the vent
 * hole the air reaches the sensor through, by the pin-1 corner.
 */
function metalLid(b: Board, x: number, z: number, w: number, d: number, code: string): void {
  const at = { x: b.cx + x, y: TOP, z };
  b.kit.add(moulded(0x2a2a2c, 0.5), roundedBox(w, 0.18, d, 0.08, 0.02), at);
  b.kit.add(brushed(0xc3c6cb, 0.28), roundedBox(w - 0.12, 0.75, d - 0.12, 0.14, 0.08), {
    ...at,
    y: TOP + 0.18,
  });
  // The LGA's pads peep out under the base's edge: four along each long side.
  for (const sx of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const pad = box(0.12, 0.05, 0.32);
      pad.translate(b.cx + x + sx * (w / 2 - 0.02), TOP, z + (i - 1.5) * 0.65);
      b.kit.add(tin(), pad);
    }
  const vent = cylinderY(0.2, 0.02, 24);
  vent.translate(b.cx + x - w / 2 + 0.45, TOP + 0.93, z + d / 2 - 0.45);
  b.kit.add(cavity(), vent);
  mark(
    b,
    'sensor',
    [code],
    { w: w - 0.6, d: d - 1.1 },
    { x: b.cx + x + 0.15, y: TOP + 0.94, z: z - 0.2 },
    { colour: '#5c5f64' },
  );
  b.spots.push([b.cx + x, z, w + 0.6, d + 0.6]);
  b.outlines.push([b.cx + x, z, w + 0.7, d + 0.7]);
}

/**
 * A DFN sensor (`w` × `d` × `h`): a moulded body with `perSide` tinned
 * wettable-flank pads on its left and right edges at `pitch`, a pin-1 dot,
 * and its sensing window: a dark square opening (the SHT31's and AHT20's) or
 * a pale membrane over the hot plate (the SGP30's).
 */
function dfn(
  b: Board,
  x: number,
  z: number,
  p: {
    w: number;
    d: number;
    h: number;
    perSide: number;
    pitch: number;
    window: readonly [number, number, number, number];
    membrane?: boolean;
  },
): void {
  const at = { x: b.cx + x, y: TOP, z };
  b.kit.add(moulded(0x1d1d20, 0.5), roundedBox(p.w, p.h, p.d, 0.1, 0.06), at);
  for (const sx of [-1, 1])
    for (let i = 0; i < p.perSide; i++) {
      const pad = box(0.1, 0.22, p.pitch * 0.5);
      pad.translate(b.cx + x + sx * (p.w / 2 + 0.01), TOP, z + (i - (p.perSide - 1) / 2) * p.pitch);
      b.kit.add(tin(), pad);
    }
  const [ox, oz, ow, od] = p.window;
  const frame = roundedBox(ow + 0.24, 0.03, od + 0.24, 0.12, 0.01);
  frame.translate(b.cx + x + ox, TOP + p.h, z + oz);
  b.kit.add(moulded(0x0e0e10, 0.35), frame);
  const opening = roundedBox(ow, 0.04, od, 0.08, 0.01);
  opening.translate(b.cx + x + ox, TOP + p.h, z + oz);
  b.kit.add(p.membrane ? plastic(0xe7e2d6, 0.62) : cavity(), opening);
  if (!p.membrane) {
    // The sensing die in the opening's floor, catching the light.
    const die = box(ow * 0.6, 0.045, od * 0.6);
    die.translate(b.cx + x + ox, TOP + p.h, z + oz);
    b.kit.add(ceramic(0x8c8f93), die);
  }
  const dot = cylinderY(0.1, 0.03, 16);
  dot.translate(b.cx + x - p.w / 2 + 0.3, TOP + p.h, z + p.d / 2 - 0.3);
  b.kit.add(plastic(0x0a0a0b, 0.3), dot);
  b.spots.push([b.cx + x, z, p.w + 0.6, p.d + 0.6]);
  b.outlines.push([b.cx + x, z, p.w + 0.7, p.d + 0.7]);
}

interface Style {
  /** Board size (mm): `w` along the header, `d` away from it. */
  readonly w: number;
  readonly d: number;
  readonly colour: number;
  /** The board's part-number legend. */
  readonly label: string;
  /** Where the legend sits (x from the middle, z). */
  readonly labelAt: readonly [number, number];
  /** Plated mounting holes (x from the middle, z) and their drill radius. */
  readonly holes: readonly (readonly [number, number])[];
  readonly holeRadius?: number;
  /** Adds the board's parts, nets and markings. */
  readonly parts: (b: Board) => void;
}

/** The pins' x (from the board middle) by index, for nets. */
const pinX = (b: Board, i: number) => i * P - b.cx;

/** A net in board coordinates (x from the middle), turned into model points. */
function net(b: Board, points: readonly (readonly [number, number])[]) {
  b.nets.push(points.map(([x, z]) => [b.cx + x, z] as const));
}

/**
 * The six-pin BMP280 / BME280 board (15 × 11.5 mm): the 2 × 2.5 or
 * 2.5 × 2.5 mm metal-lid sensor near the far edge, the four 10 kΩ pull-ups
 * (SCL, SDA, CSB, SDO) and the 100 nF decoupling capacitor.
 */
function boschBoard(lid: number, code: string): (b: Board) => void {
  return (b) => {
    metalLid(b, 0, 5.4, lid, 2.5, code);
    passive(b, -4.6, 4.0, '0603', 'r');
    passive(b, -4.6, 5.6, '0603', 'r');
    passive(b, 4.6, 4.0, '0603', 'r');
    passive(b, 4.6, 5.6, '0603', 'r');
    passive(b, 2.8, 6.2, '0603', 'c', true);
    b.silk.push(['R1', -6.6, 4.8, 0.55], ['R3', 6.6, 4.8, 0.55], ['C1', 2.8, 4.3, 0.55]);
    net(b, [
      [pinX(b, 0), 0],
      [pinX(b, 0), 2.6],
      [-5.6, 4.6],
      [-lid / 2 - 0.3, 4.8],
    ]);
    net(b, [
      [pinX(b, 1), 0],
      [-3.4, 3.0],
      [-2.2, 7.0],
      [-0.6, 6.4],
    ]);
    net(b, [
      [pinX(b, 2), 0],
      [-1.27, 2.8],
      [-0.4, 3.9],
    ]);
    net(b, [
      [pinX(b, 3), 0],
      [1.27, 2.8],
      [0.4, 3.9],
    ]);
    net(b, [
      [pinX(b, 4), 0],
      [3.6, 3.0],
      [lid / 2 + 0.3, 5.0],
    ]);
    net(b, [
      [pinX(b, 5), 0],
      [pinX(b, 5), 2.6],
      [5.6, 5.6],
      [3.8, 7.2],
      [lid / 2 + 0.3, 6.2],
    ]);
  };
}

const STYLES: Readonly<Record<string, Style>> = {
  // The purple six-pin board.
  bmp280: {
    w: 15,
    d: 11.5,
    colour: 0x5b2a86,
    label: 'BMP280',
    labelAt: [0, 8.35],
    holes: [],
    parts: boschBoard(2.0, 'KN'),
  },
  // The same shape in dark blue, with the square BME280.
  bme280: {
    w: 15,
    d: 11.5,
    colour: 0x1d2a6b,
    label: 'BME280',
    labelAt: [0, 8.35],
    holes: [],
    parts: boschBoard(2.5, 'UP'),
  },
  // A blue 15.5 × 18 mm board with two mounting holes: the 2.5 mm DFN-8
  // humidity sensor, its 3.3 V regulator, the pull-ups and decoupling.
  sht31: {
    w: 15.5,
    d: 18,
    colour: 0x163c93,
    label: 'SHT31-D',
    labelAt: [0, 15.4],
    holes: [
      [-5.55, 13.6],
      [5.55, 13.6],
    ],
    parts(b) {
      dfn(b, 0, 10.6, {
        w: 2.5,
        d: 2.5,
        h: 0.9,
        perSide: 4,
        pitch: 0.5,
        window: [0, 0.1, 1.1, 0.9],
      });
      mark(
        b,
        'sensor',
        ['S31'],
        { w: 1.8, d: 0.5 },
        { x: b.cx, y: TOP + 0.91, z: 11.75 },
        {
          lot: false,
        },
      );
      sot(b, -3.8, 5.2, '662K', 'reg');
      passive(b, -3.8, 7.6, '0805', 'c');
      passive(b, -6.2, 6.4, '0603', 'c', true);
      passive(b, 2.6, 4.6, '0603', 'r');
      passive(b, 2.6, 6.2, '0603', 'r');
      passive(b, 5.4, 5.4, '0603', 'r', true);
      passive(b, 2.6, 10.6, '0603', 'c', true);
      b.silk.push(['U2', -3.8, 3.6, 0.55], ['R1', 2.6, 3.5, 0.55], ['C3', 2.6, 12.2, 0.55]);
      net(b, [
        [pinX(b, 0), 0],
        [pinX(b, 0), 3.4],
        [-4.75, 4.6],
      ]);
      net(b, [
        [-2.85, 4.6],
        [-1.5, 8.6],
        [-1.25, 10.1],
      ]);
      net(b, [
        [pinX(b, 1), 0],
        [-2.2, 3],
        [-3.8, 5.8],
      ]);
      net(b, [
        [pinX(b, 2), 0],
        [pinX(b, 2), 3],
        [1.8, 4.6],
      ]);
      net(b, [
        [pinX(b, 3), 0],
        [1.8, 6.2],
        [1.25, 10.4],
      ]);
      net(b, [
        [pinX(b, 4), 0],
        [5.4, 4.6],
      ]);
      net(b, [
        [pinX(b, 5), 0],
        [pinX(b, 5), 3],
        [6.6, 8.6],
        [1.25, 11.1],
      ]);
    },
  },
  // A small black four-pin board: the 3 mm DFN-6 AHT20 and its passives.
  aht20: {
    w: 11.5,
    d: 11,
    colour: 0x161618,
    label: 'AHT20',
    labelAt: [0, 8.3],
    holes: [],
    parts(b) {
      dfn(b, 0, 5.4, {
        w: 3,
        d: 3,
        h: 1,
        perSide: 3,
        pitch: 0.8,
        window: [0.55, -0.55, 0.9, 0.9],
      });
      mark(
        b,
        'sensor',
        ['AHT20'],
        { w: 2.6, d: 1.2 },
        { x: b.cx - 0.15, y: TOP + 1.01, z: 6.15 },
        { lot: false },
      );
      passive(b, -3.9, 5.2, '0603', 'r', true);
      passive(b, 3.9, 5.2, '0603', 'r', true);
      passive(b, -3.9, 8.1, '0603', 'c');
      b.silk.push(['R1', -3.9, 3.4, 0.5], ['R2', 3.9, 3.4, 0.5]);
      net(b, [
        [pinX(b, 0), 0],
        [pinX(b, 0), 2.8],
        [-3.9, 4.4],
      ]);
      net(b, [
        [pinX(b, 0), 2.8],
        [-2.1, 4.6],
        [-1.6, 4.6],
      ]);
      net(b, [
        [pinX(b, 1), 0],
        [-1.27, 2.8],
        [-2.4, 6.4],
        [-3.9, 7.4],
      ]);
      net(b, [
        [pinX(b, 2), 0],
        [1.27, 3.2],
        [-1.6, 6.2],
      ]);
      net(b, [
        [pinX(b, 3), 0],
        [pinX(b, 3), 2.8],
        [3.9, 4.4],
      ]);
      net(b, [
        [pinX(b, 3), 2.8],
        [1.6, 5.4],
      ]);
    },
  },
  // A green-blue 15.5 × 16 mm board with two holes: the 2.44 mm DFN-6 gas
  // sensor and its membrane, the 1.8 V regulator and a dual-MOSFET level shifter.
  sgp30: {
    w: 15.5,
    d: 16,
    colour: 0x0f4d4a,
    label: 'SGP30',
    labelAt: [0, 13.5],
    holes: [
      [-5.55, 11.6],
      [5.55, 11.6],
    ],
    parts(b) {
      dfn(b, 0, 8.4, {
        w: 2.44,
        d: 2.44,
        h: 0.9,
        perSide: 3,
        pitch: 0.8,
        window: [0, 0, 1.5, 1.5],
        membrane: true,
      });
      sot(b, -3.8, 4.8, '1J', 'reg');
      // The level shifter: a SOT-23-6 dual N-MOSFET.
      gullPackage(
        b.kit,
        { w: 2.9, d: 1.6, h: 1.05, alongX: 3, pitch: 0.95, lead: 0.45, leadWidth: 0.38 },
        { x: b.cx + 3.8, y: TOP, z: 4.8 },
      );
      mark(
        b,
        'shifter',
        ['K72'],
        { w: 2.2, d: 1 },
        { x: b.cx + 3.8, y: TOP + 1.16, z: 4.8 },
        {
          lot: false,
        },
      );
      b.spots.push([b.cx + 3.8, 4.8, 3.2, 3]);
      b.outlines.push([b.cx + 3.8, 4.8, 3.2, 2]);
      passive(b, -3.8, 7.2, '0603', 'c');
      passive(b, -6.3, 6.4, '0603', 'c', true);
      passive(b, 2.4, 7.4, '0603', 'r', true);
      passive(b, 4.0, 7.4, '0603', 'r', true);
      passive(b, 5.6, 7.4, '0603', 'r', true);
      passive(b, -2.2, 9.6, '0603', 'c', true);
      b.silk.push(['U2', -3.8, 3.2, 0.55], ['Q1', 3.8, 3.2, 0.55]);
      net(b, [
        [pinX(b, 0), 0],
        [pinX(b, 0), 2.8],
        [-4.75, 4.2],
      ]);
      net(b, [
        [-2.85, 4.2],
        [-1.4, 6.6],
        [-1.2, 8.0],
      ]);
      net(b, [
        [pinX(b, 1), 0],
        [-2.4, 2.8],
        [-3.8, 5.4],
      ]);
      net(b, [
        [pinX(b, 2), 0],
        [pinX(b, 2), 2.8],
        [2.85, 3.9],
      ]);
      net(b, [
        [pinX(b, 3), 0],
        [3.4, 3.2],
        [4.75, 3.9],
      ]);
      net(b, [
        [2.85, 5.7],
        [2.4, 6.6],
        [1.2, 8.4],
      ]);
      net(b, [
        [4.75, 5.7],
        [4.0, 6.6],
        [1.2, 8.8],
      ]);
    },
  },
};

/** One of the five modules, by `params.style` (its definition id). */
export const environmentSensorModuleBuilder: Builder = (cache, _settings, def) => {
  const key = String(def.geometry.params?.style ?? def.id);
  const style = STYLES[key] ?? STYLES.bmp280!;
  const n = def.pins.length;
  const cx = ((n - 1) * P) / 2;
  const cz = style.d / 2 - 2;
  const g = new Group();

  // One straight gold pin per Pin, down into its Hole (a lead the Bench can move).
  for (let i = 0; i < n; i++)
    g.add(
      mesh(
        cache.part(`environment:pin:${i}`, () =>
          bentLeg(
            [
              [i * P, -LEAD_DEPTH, 0],
              [i * P, TOP + 0.9, 0],
            ],
            0.32,
          ),
        ),
        goldPlate(),
        'leg',
      ),
    );
  const header = new Kit();
  headerSpacers(
    header,
    Array.from({ length: n }, (_, i) => [i * P, 0] as const),
    HEADER,
  );
  header.into(g, cache, `environment:${key}:header`, 'header');

  const b: Board = {
    kit: new Kit(),
    marks: [],
    spots: [],
    nets: [],
    silk: [],
    outlines: [],
    cx,
    key,
  };
  modulePcb(
    b.kit,
    { w: style.w, d: style.d, h: PCB, r: 0.9, colour: style.colour },
    { x: cx, y: HEADER, z: cz },
  );
  // Pin 1's pad is square, the others round.
  b.kit.add(tin(), box(1.7, 0.025, 1.7), { x: 0, y: TOP, z: 0 });
  for (let i = 0; i < n; i++) solderJoint(b.kit, i * P, 0, TOP, 0.85);
  for (const [hx, hz] of style.holes) {
    mountingHole(b.kit, cx + hx, hz, TOP, style.holeRadius ?? 1.5);
    b.spots.push([cx + hx, hz, 4.4, 4.4]);
  }
  style.parts(b);
  b.kit.into(g, cache, `environment:${key}:board`, 'pcb');
  for (const m of b.marks) g.add(m);

  const names = def.pins.map((p) => p.name);
  const print = boardArt(
    {
      key: `environment:${key}`,
      w: style.w,
      d: style.d,
      cx,
      cz,
      y: TOP,
      mask: style.colour,
      nets: b.nets,
      parts: [...b.spots, [cx, 2.2, n * P, 1.4], [cx + style.labelAt[0], style.labelAt[1], 6, 1.4]],
      vias: Math.round((style.w * style.d) / 30),
      width: 0.22,
    },
    (pen) => {
      names.forEach((name, i) => pen.text(name, i * P, 2.2, name.length > 3 ? 0.8 : 0.95));
      pen.outline(cx, 0, n * P + 0.25, 2.8);
      for (const [x, z, w, d] of b.outlines) pen.outline(x, z, w, d, 0.12);
      // A dot by each sensor's pin-1 corner.
      const [sx, sz, sw, sd] = b.outlines[0] ?? [cx, 0, 0, 0];
      pen.ctx.fillStyle = 'rgba(244,244,240,0.95)';
      pen.ctx.beginPath();
      pen.ctx.arc(...pen.at(sx - sw / 2 - 0.4, sz + sd / 2 + 0.1), pen.mm(0.2), 0, Math.PI * 2);
      pen.ctx.fill();
      for (const [text, x, z, size] of b.silk) pen.text(text, cx + x, z, size);
      pen.text(style.label, cx + style.labelAt[0], style.labelAt[1], 1.05);
    },
  );
  if (print) g.add(print);
  return g;
};

export const ENVIRONMENT_SENSOR_BUILDERS: Readonly<Record<string, Builder>> = {
  environmentSensorModule: environmentSensorModuleBuilder,
};
