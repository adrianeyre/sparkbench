import {
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Path,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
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
  fibreglass,
  goldPlate,
  moulded,
  nickel,
  plastic,
  solderMask,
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
import { LEAD_DEPTH, box, cylinderY, mesh } from './helpers';
import { slottedHead } from './household';
import { marking } from './marking';
import {
  Kit,
  chip,
  chips,
  gullPackage,
  mergeGeometries,
  roundedBox,
  sot23,
  boardArt,
  copperArt,
  type BoardPen,
  type Net,
} from './parts';

/**
 * 3D models for the force, electrical, water and body sensors (#240): the
 * HX711 load-cell amplifier and a bar load cell, the INA219 and ACS712
 * current sensors, a voltage sensor module, a capacitive soil-moisture probe,
 * a YF-S201-style water-flow sensor and a MAX30102 pulse sensor module.
 *
 * Generic look-alikes of the real modules at their real sizes (ADR-0080),
 * built from the parts kit: solder mask over glass fibre, SMD packages with
 * their part numbers, soldered header joints, screw terminals and silkscreen
 * Pin names, and no logos. The board modules stand on header pins, each its
 * own leg down into its Hole so `tagPinLeads` finds it. The load cell and the
 * flow sensor stand on the Bench (ADR-0067), their wires running to a screw
 * terminal block whose screws are the Pins, tops at `TERMINAL_HEIGHT`.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
/** Height of the moulded header spacers under a flat module. */
const HEADER = 2.5;
const PCB = 1.6;
/** The top face of a flat module's board. */
const TOP = HEADER + PCB;
/** Screw terminal pitch on the modules (mm). */
const WAY = 5.08;
/** Laser-etched part numbers on a moulded package. */
const CHIP_INK = '#a7a9ad';

const spotsOf = (pins: readonly PinDefinition[]) =>
  pins.map((pin) => [pin.offset.x * P, pin.offset.z * P] as const);

/** A straight leg for each Pin, from inside its Hole up to `top`. */
function legs(
  cache: GeometryCache,
  key: string,
  pins: readonly PinDefinition[],
  top: number,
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

/** Header Pins (gold, through the board) and terminal Pins (tin, up into the block). */
function headerAndTerminalLegs(
  g: Group,
  cache: GeometryCache,
  key: string,
  def: ComponentDefinition,
): void {
  const header = def.pins.filter((pin) => pin.offset.z === 0);
  const terminal = def.pins.filter((pin) => pin.offset.z !== 0);
  for (const leg of legs(cache, key, header, TOP + 0.6)) g.add(leg);
  for (const leg of legs(cache, key, terminal, TOP + 0.5, tin())) g.add(leg);
}

/** Part numbers printed on a package's top at height `y`. */
function ink(
  g: Group,
  key: string,
  lines: readonly string[],
  size: { w: number; h: number },
  at: { x: number; y: number; z: number },
): void {
  const mark = marking(key, lines, size, at, { colour: CHIP_INK });
  if (mark) g.add(mark);
}

/** The copper under a board's mask: its colour, the nets joining its pads and parts, and the parts. */
interface Copper {
  readonly mask: number;
  readonly nets: readonly Net[];
  readonly parts?: readonly (readonly [number, number, number, number])[];
  readonly vias?: number;
}

/**
 * A board's print, `size` centred at (cx, cz) with its top at `y`: the copper
 * under the mask, then the silkscreen `draw` adds, in model millimetres.
 */
function silk(
  key: string,
  size: { readonly w: number; readonly d: number },
  c: { readonly x: number; readonly z: number },
  y: number,
  copper: Copper,
  draw: (pen: BoardPen) => void,
): Object3D | null {
  return boardArt(
    {
      key: `force:${key}`,
      ...size,
      cx: c.x,
      cz: c.z,
      y: y - 0.012,
      mask: copper.mask,
      nets: copper.nets,
      ...(copper.parts && { parts: copper.parts }),
      ...(copper.vias !== undefined && { vias: copper.vias }),
    },
    draw,
  );
}

/**
 * A blue 5.08 mm screw terminal block of `ways` on a board's top, centred at
 * (x, z), its wire entries facing +z before `turn`: slotted screws in wells
 * on a raised tower at the back.
 */
function boardTerminal(
  kit: Kit,
  ways: number,
  at: { readonly x: number; readonly z: number; readonly turn: number },
): void {
  const blue = plastic(0x2563c9, 0.42);
  const w = ways * WAY - 0.1;
  const d = 7.6;
  const h = 10;
  const where = { x: at.x, y: TOP, z: at.z, turn: at.turn };
  kit.add(blue, roundedBox(w, h - 2.5, d, 0.4, 0.3), where);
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
}

/** Where a terminal block's centre goes so its screws sit at `screwZ`, entries facing −z. */
const blockBehind = (screwZ: number) => screwZ - 7.6 * 0.19;

/** A 2512 current-shunt resistor lying along x: a black body between wide tinned ends. */
function shunt2512(kit: Kit, at: { x: number; y: number; z: number }): void {
  const body = box(5.1, 0.6, 3.15);
  kit.add(moulded(0x18181a, 0.5), body, at);
  for (const side of [-1, 1]) {
    const end = roundedBox(0.7, 0.62, 3.2, 0.06, 0.05);
    end.translate(side * 2.85, 0, 0);
    kit.add(tin(), end, at);
  }
}

/** A clear-lens SMD LED (0603) lying along x. */
function smdLed(kit: Kit, at: { x: number; y: number; z: number; turn?: number }): void {
  chip(kit, '0603', 'c', at);
  const lens = roundedBox(0.95, 0.35, 0.78, 0.1, 0.08);
  lens.translate(0, 0.43, 0);
  kit.add(translucent(0xff5a4a, 0.85), lens, at);
}

// ---------------------------------------------------------------------------
// Wires and the Bench terminal block
// ---------------------------------------------------------------------------

/** A flexible insulated wire through `points`, smoothly curved. */
function wireGeometry(points: readonly (readonly [number, number, number])[], r = 0.55) {
  const curve = new CatmullRomCurve3(
    points.map(([x, y, z]) => new Vector3(x, y, z)),
    false,
    'centripetal',
  );
  return new TubeGeometry(curve, 64, r, 8, false);
}

/**
 * A screw terminal block on the Bench along x through the Pins (all on one
 * row), its wire entries facing −z: a moulded block with a well and a nickel
 * screw at each Pin, each screw its own `terminal:<pin>` mesh with its top at
 * TERMINAL_HEIGHT, where Wire ends land.
 */
function benchTerminals(
  g: Group,
  cache: GeometryCache,
  def: ComponentDefinition,
  key: string,
  colour: number,
): void {
  const xs = def.pins.map((pin) => pin.offset.x * P);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const pitch = xs.length > 1 ? (maxX - minX) / (xs.length - 1) : 3 * P;
  const w = maxX - minX + pitch;
  const d = 8;
  const h = TERMINAL_HEIGHT - 1.4;
  const headH = 0.7;
  const z = def.pins[0]!.offset.z * P;
  const kit = new Kit();
  const shell = plastic(colour, 0.42);
  const block = roundedBox(w, h, d, 0.6, 0.3);
  block.translate((minX + maxX) / 2, 0, z);
  kit.add(shell, block);
  for (let i = 1; i < xs.length; i++) {
    const divider = roundedBox(0.9, 1.1, d, 0.1, 0.1);
    divider.translate(minX + (i - 0.5) * pitch, h - 0.05, z);
    kit.add(shell, divider);
  }
  for (const x of xs) {
    const well = cylinderY(2, 0.04, 32);
    well.translate(x, h - 0.02, z);
    const entry = box(4, 2.6, 0.06);
    entry.translate(x, 0.9, z - d / 2 - 0.02);
    const clamp = box(3.4, 0.5, 0.08);
    clamp.translate(x, 2.9, z - d / 2 - 0.04);
    const slot = box(2.5, 0.02, 0.4);
    slot.translate(x, TERMINAL_HEIGHT - headH * 0.55, z);
    kit.add(cavity(), well).add(cavity(), entry).add(nickel(), clamp).add(cavity(), slot);
  }
  kit.into(g, cache, `${key}:block`, 'terminal-block');
  for (const pin of def.pins) {
    const x = pin.offset.x * P;
    g.add(
      mesh(
        cache.part(`${key}:screw:${pin.offset.x}:${pin.offset.z}`, () => {
          const shank = cylinderY(1.1, TERMINAL_HEIGHT - headH - (h - 0.5), 16);
          shank.translate(0, h - 0.5, 0);
          const head = slottedHead(1.45, headH, 0.42);
          head.translate(0, TERMINAL_HEIGHT - headH, 0);
          const screw = mergeGeometries([shank, head]);
          screw.translate(x, 0, z);
          return screw;
        }),
        nickel(),
        `terminal:${pin.id}`,
      ),
    );
  }
}

/** Coloured wires from the part to each terminal's entry: `from(i)` is where wire i leaves. */
function wiresToTerminals(
  g: Group,
  cache: GeometryCache,
  def: ComponentDefinition,
  key: string,
  colours: readonly number[],
  route: (i: number, x: number) => readonly (readonly [number, number, number])[],
): void {
  def.pins.forEach((pin, i) => {
    const x = pin.offset.x * P;
    const z = pin.offset.z * P;
    g.add(
      mesh(
        cache.part(`${key}:wire:${pin.id}`, () =>
          wireGeometry([...route(i, x), [x, 2.3, z - 5.6], [x, 2.3, z - 3.7]]),
        ),
        plastic(colours[i] ?? 0x1b1b1d, 0.45),
        `wire-${pin.id}`,
      ),
    );
  });
}

// ---------------------------------------------------------------------------
// HX711 load-cell amplifier
// ---------------------------------------------------------------------------

/**
 * The green HX711 module, 24 × 16 mm, lying flat across the centre gap: GND,
 * DT, SCK and VCC in the near row, the load-cell pads in the far row, an
 * SOP-16 between them, the excitation transistor and passives at the ends.
 */
const hx711: Builder = (cache, settings, def) => {
  // Drawn with GND one pitch in; the whole module then moves back so GND,
  // the first Pin, is at the origin.
  const drawn = drawHx711(cache, settings, {
    ...def,
    pins: def.pins.map((pin) => ({ ...pin, offset: { ...pin.offset, x: pin.offset.x + 1 } })),
  });
  drawn.position.x = -P;
  const g = new Group();
  g.add(drawn);
  return g;
};

const drawHx711: Builder = (cache, _settings, def) => {
  const g = new Group();
  const size = { w: 24, d: 16 };
  const c = { x: 2.5 * P, z: -1.5 * P };
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 0.6, colour: 0x1d6b3b }, { x: c.x, y: HEADER, z: c.z });
  for (const [x, z] of spotsOf(def.pins)) solderJoint(board, x, z, TOP, 0.9);
  board.into(g, cache, 'force:hx711:board', 'body');
  const header = new Kit();
  headerSpacers(header, spotsOf(def.pins), HEADER);
  header.into(g, cache, 'force:hx711:header', 'header');
  const parts = new Kit();
  gullPackage(
    parts,
    { w: 9.9, d: 3.9, h: 1.5, alongX: 8, pitch: 1.27, lead: 0.8 },
    { x: c.x, y: TOP, z: c.z },
  );
  // The excitation regulator's PNP transistor and its divider at the left end.
  sot23(parts, { x: -3.2, y: TOP, z: c.z, turn: Math.PI / 2 });
  chips(
    parts,
    [
      [-3.6, c.z - 3.1, '0603', 'r'],
      [-3.6, c.z + 3.1, '0603', 'r'],
      [15.6, c.z - 3, '0603', 'c', true],
      [17.4, c.z - 3, '0603', 'c', true],
      [15.6, c.z, '0603', 'r', true],
      [17.4, c.z, '0603', 'r', true],
      [15.6, c.z + 3, '0805', 'c', true],
      [17.4, c.z + 3, '0603', 'c', true],
    ],
    TOP,
  );
  parts.into(g, cache, 'force:hx711:parts', 'chip');
  ink(g, 'force:hx711', ['HX711', '2347A'], { w: 8.4, h: 2.8 }, { x: c.x, y: TOP + 1.61, z: c.z });
  const sop = (side: number, i: number) => [c.x + (i - 3.5) * 1.27, c.z + side * 2.6] as const;
  const print = silk(
    'hx711',
    size,
    c,
    TOP + 0.012,
    {
      mask: 0x1d6b3b,
      nets: def.pins.map((pin, i): Net => {
        const x = pin.offset.x * P;
        const z = pin.offset.z * P;
        return z === 0 ? [[x, z], [x, z - 2.4], sop(1, 4 + i)] : [[x, z], [x, z + 2.4], sop(-1, i)];
      }),
      parts: [
        [c.x, c.z, 11, 6],
        [-3.2, c.z, 3, 4],
        [16.5, c.z, 4, 8],
      ],
      vias: 6,
    },
    (pen) => {
      for (const pin of def.pins) {
        const x = pin.offset.x * P;
        const z = pin.offset.z * P;
        pen.text(pin.name, x, z === 0 ? 2.15 : z - 2.15, 0.85);
      }
      pen.ctx.strokeStyle = SILK;
      pen.ctx.lineWidth = pen.mm(0.15);
      pen.ctx.strokeRect(...pen.at(c.x - 5.4, c.z - 1.6), pen.mm(10.8), pen.mm(3.2));
    },
  );
  if (print) g.add(print);
  for (const leg of legs(cache, 'force:hx711', def.pins, TOP + 0.6)) g.add(leg);
  return g;
};

// ---------------------------------------------------------------------------
// Bar load cell on the Bench
// ---------------------------------------------------------------------------

const BAR = { l: 80, h: 12.7, d: 12.7 } as const;

/**
 * The bar's side outline (x along it, y up, from y = 0) with the binocular
 * cut-out: two round holes joined by a slot, leaving thin flexures above and
 * below where the strain gauges are glued.
 */
function barGeometry(): BufferGeometry {
  const bevel = 0.25;
  const hw = BAR.l / 2 - bevel;
  const shape = new Shape();
  shape.moveTo(-hw, bevel);
  shape.lineTo(hw, bevel);
  shape.lineTo(hw, BAR.h - bevel);
  shape.lineTo(-hw, BAR.h - bevel);
  shape.closePath();
  const r = 4.8;
  const a = 6;
  const s = 1.2;
  const cy = BAR.h / 2;
  const t = Math.asin(s / r);
  const hole = new Path();
  hole.moveTo(-a + r * Math.cos(t), cy + s);
  hole.lineTo(a - r * Math.cos(t), cy + s);
  hole.absarc(a, cy, r, Math.PI - t, Math.PI + t, true);
  hole.lineTo(-a + r * Math.cos(t), cy - s);
  hole.absarc(-a, cy, r, -t, t, true);
  shape.holes.push(hole);
  const geo = new ExtrudeGeometry(shape, {
    depth: BAR.d - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 24,
  });
  geo.translate(0, 0, -(BAR.d - 2 * bevel) / 2);
  return geo;
}

/**
 * A 5 kg aluminium bar load cell, 80 × 12.7 × 12.7 mm, bolted at one end to
 * a black base block, a weighing platform on a spacer at the other, white
 * potting over the gauges and its red, black, white and green wires running
 * to a 4-way screw terminal block (the Pins).
 */
const loadCell: Builder = (cache, _settings, def) => {
  const g = new Group();
  const key = 'force:loadcell';
  benchTerminals(g, cache, def, key, 0x2563c9);
  const cx = 4.5 * P;
  const zc = -28;
  const baseH = 10;
  const barY = baseH;
  const barTop = barY + BAR.h;
  const fixed = cx - BAR.l / 2 + 10;
  const free = cx + BAR.l / 2 - 10;
  const dark = brushed(0x2b2c30, 0.45);
  const frame = new Kit();
  const base = roundedBox(24, baseH, 26, 1.2, 0.5);
  base.translate(fixed - 2, 0, zc);
  frame.add(dark, base);
  const spacer = roundedBox(18, 4, BAR.d, 0.4, 0.2);
  spacer.translate(free, barTop, zc);
  frame.add(dark, spacer);
  // Two socket-head bolts hold the bar down on the base.
  for (const dx of [-5, 5]) {
    const head = cylinderY(3.4, 4, 32);
    head.translate(fixed + dx, barTop, zc);
    const socket = cylinderY(1.5, 0.05, 6);
    socket.translate(fixed + dx, barTop + 4, zc);
    frame.add(brushed(0x1f2023, 0.35), head).add(cavity(), socket);
  }
  frame.into(g, cache, `${key}:frame`, 'base');
  g.add(
    mesh(
      cache.part(`${key}:bar`, () => {
        const geo = barGeometry();
        geo.translate(cx, barY, zc);
        return geo;
      }),
      brushed(0xc4c8cd, 0.32),
      'body',
    ),
  );
  // The weighing platform with its two countersunk screws.
  const top = new Kit();
  const platform = cylinderY(21, 3, 64);
  platform.translate(free, barTop + 4, zc);
  top.add(brushed(0xd0d3d7, 0.28), platform);
  for (const dx of [-5, 5]) {
    const screw = cylinderY(2, 0.08, 24);
    screw.translate(free + dx, barTop + 7, zc);
    const recess = box(2.2, 0.02, 0.4);
    recess.translate(free + dx, barTop + 7.08, zc);
    top.add(nickel(), screw).add(cavity(), recess);
  }
  top.into(g, cache, `${key}:platform`, 'platform');
  // White silicone potting over the gauges, top and bottom.
  const potting = new Kit();
  for (const side of [1, -1]) {
    const blob = new SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    if (side < 0) blob.rotateX(Math.PI);
    blob.scale(9, 2.2, 6.7);
    blob.translate(cx, side > 0 ? barTop - 0.05 : barY + 0.05, zc);
    potting.add(plastic(0xf1f0ea, 0.65), blob);
  }
  // The maker's sticker on the side: rating, load direction and the wire colours.
  const sticker = box(14, 9, 0.08);
  sticker.translate(cx + 22, barY + (BAR.h - 9) / 2, zc + BAR.d / 2 + 0.02);
  potting.add(plastic(0xeeede6, 0.6), sticker);
  potting.into(g, cache, `${key}:potting`, 'potting');
  const label = marking(
    `${key}:label`,
    ['5kg  ↓', 'E+ E- A+ A-'],
    { w: 13, h: 8 },
    { x: cx + 22, y: barY + BAR.h / 2, z: zc + BAR.d / 2 + 0.07 },
    { vertical: true, colour: '#2b2d31' },
  );
  if (label) g.add(label);
  wiresToTerminals(g, cache, def, key, [0xc62828, 0x1b1b1d, 0xeeeeea, 0x2e8b3a], (i, x) => {
    const out = cx + (i - 1.5) * 1.2;
    return [
      [out, barTop + 0.7, zc + 5.2],
      [out, barTop, zc + 8.5],
      [out + (x - out) * 0.3, barTop - 6, zc + 14],
      [x, 8, -10],
    ];
  });
  return g;
};

// ---------------------------------------------------------------------------
// INA219, ACS712 and voltage sensor modules
// ---------------------------------------------------------------------------

/**
 * The INA219 module, 25.5 × 22.3 mm in purple-blue: the 6-pin header along
 * its front edge, the 0.1 Ω 2512 shunt and the MSOP-8 chip in the middle, the
 * address jumpers and a 2-way screw terminal for VIN+ and VIN− at the back.
 */
const ina219: Builder = (cache, _settings, def) => {
  const g = new Group();
  const size = { w: 25.5, d: 22.3 };
  const c = { x: 2.5 * P, z: 2.3 - size.d / 2 };
  const back = c.z - size.d / 2;
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 0.8, colour: 0x37298a }, { x: c.x, y: HEADER, z: c.z });
  for (const [x, z] of spotsOf(def.pins)) solderJoint(board, x, z, TOP, 0.9);
  for (const sx of [-1, 1]) mountingHole(board, c.x + sx * 10.2, back + 3, TOP, 1.25);
  // The A0 and A1 address jumpers: pairs of tinned pads, open.
  for (const z of [-8, -11]) {
    for (const dx of [-0.6, 0.6]) {
      const pad = box(0.9, 0.04, 1.3);
      pad.translate(c.x - 9.8 + dx, TOP, z);
      board.add(tin(), pad);
    }
  }
  board.into(g, cache, 'force:ina219:board', 'body');
  const header = new Kit();
  headerSpacers(header, spotsOf(def.pins), HEADER);
  header.into(g, cache, 'force:ina219:header', 'header');
  const termZ = back + 6.5;
  const parts = new Kit();
  boardTerminal(parts, 2, { x: c.x, z: termZ, turn: Math.PI });
  shunt2512(parts, { x: c.x - 3.3, y: TOP, z: -5.4 });
  gullPackage(
    parts,
    { w: 3, d: 3, h: 1, alongX: 4, pitch: 0.65, lead: 0.8 },
    { x: c.x + 5, y: TOP, z: -5.4 },
  );
  chips(
    parts,
    [
      [c.x + 9.6, -4, '0603', 'r'],
      [c.x + 9.6, -6, '0603', 'r'],
      [c.x + 9.6, -8.6, '0603', 'c'],
      [c.x + 1.4, -3.6, '0805', 'c'],
      [c.x - 9.6, -4, '0603', 'r'],
    ],
    TOP,
  );
  parts.into(g, cache, 'force:ina219:parts', 'chip');
  ink(g, 'force:ina219:shunt', ['R100'], { w: 4, h: 2 }, { x: c.x - 3.3, y: TOP + 0.62, z: -5.4 });
  ink(g, 'force:ina219:chip', ['I219'], { w: 2.6, h: 1.2 }, { x: c.x + 5, y: TOP + 1.11, z: -5.4 });
  const print = silk(
    'ina219',
    size,
    c,
    TOP + 0.012,
    {
      mask: 0x37298a,
      nets: [
        ...def.pins.map((pin, i): Net => [
          [pin.offset.x * P, 0],
          [pin.offset.x * P, -2.4],
          [c.x + 5 + ((i % 4) - 1.5) * 0.65, -5.4 + 2.2],
        ]),
        [
          [c.x - 3.3 - 2.85, -5.4],
          [c.x - WAY / 2, termZ + 3],
        ],
        [
          [c.x - 3.3 + 2.85, -5.4],
          [c.x + WAY / 2, termZ + 3],
        ],
      ],
      parts: [
        [c.x - 3.3, -5.4, 6.6, 3.6],
        [c.x + 5, -5.4, 5, 3.4],
        [c.x, termZ, 10.2, 7.6],
      ],
      vias: 8,
    },
    (pen) => {
      for (const pin of def.pins) pen.text(pin.name, pin.offset.x * P, -1.95, 0.72);
      // The terminal faces out of the back, so its left screw is VIN− seen from the front.
      pen.text('VIN−', c.x - WAY / 2, termZ + 5, 0.8);
      pen.text('VIN+', c.x + WAY / 2, termZ + 5, 0.8);
      pen.text('A0', c.x - 11.6, -8, 0.6);
      pen.text('A1', c.x - 11.6, -11, 0.6);
      pen.ctx.strokeStyle = SILK;
      pen.ctx.lineWidth = pen.mm(0.15);
      pen.ctx.strokeRect(...pen.at(c.x - 6.6, -7.4), pen.mm(6.6), pen.mm(4));
    },
  );
  if (print) g.add(print);
  for (const leg of legs(cache, 'force:ina219', def.pins, TOP + 0.6)) g.add(leg);
  return g;
};

/**
 * The red ACS712 module, 13 × 31 mm: VCC, OUT and GND at the front, the
 * 2-way screw terminal for IP+ and IP− across the gap (its screws are those
 * Pins), then the SOIC-8 sensor, the filter capacitor and the power LED.
 */
const acs712: Builder = (cache, _settings, def) => {
  const g = new Group();
  const size = { w: 13, d: 31 };
  const c = { x: P, z: 2.7 - size.d / 2 };
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 0.8, colour: 0xb3202a }, { x: c.x, y: HEADER, z: c.z });
  for (const [x, z] of spotsOf(def.pins)) solderJoint(board, x, z, TOP, 0.9);
  mountingHole(board, c.x, -26.2, TOP, 1.1);
  board.into(g, cache, 'force:acs712:board', 'body');
  const header = new Kit();
  headerSpacers(header, spotsOf(def.pins.filter((pin) => pin.offset.z === 0)), HEADER);
  header.into(g, cache, 'force:acs712:header', 'header');
  const parts = new Kit();
  boardTerminal(parts, 2, { x: c.x, z: blockBehind(-3 * P), turn: Math.PI });
  gullPackage(
    parts,
    { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27 },
    { x: c.x, y: TOP, z: -17.4 },
  );
  chips(
    parts,
    [
      [c.x, -22.2, '0805', 'c'],
      [-1.9, -25.2, '0603', 'r', true],
      [6.9, -22.2, '0603', 'c', true],
      [6.9, -25.2, '0603', 'r', true],
    ],
    TOP,
  );
  smdLed(parts, { x: -1.9, y: TOP, z: -22.2, turn: Math.PI / 2 });
  parts.into(g, cache, 'force:acs712:parts', 'chip');
  ink(
    g,
    'force:acs712:chip',
    ['ACS712', 'ELC-05B'],
    { w: 4.4, h: 3.1 },
    { x: c.x, y: TOP + 1.61, z: -17.4 },
  );
  const print = silk(
    'acs712',
    size,
    c,
    TOP + 0.012,
    {
      mask: 0xb3202a,
      nets: [
        ...def.pins
          .filter((pin) => pin.offset.z === 0)
          .map((pin, i): Net => [
            [pin.offset.x * P, 0],
            [pin.offset.x * P, -2.4],
            [c.x + (i - 1) * 1.27, -17.4 + 2.4],
          ]),
        [
          [c.x - 1.9, -17.4 - 2.4],
          [c.x - WAY / 2, -3 * P - 1.2],
        ],
        [
          [c.x + 1.9, -17.4 - 2.4],
          [c.x + WAY / 2, -3 * P - 1.2],
        ],
      ],
      parts: [
        [c.x, -17.4, 6, 5],
        [c.x, blockBehind(-3 * P), 10.2, 7.6],
      ],
      vias: 5,
    },
    (pen) => {
      for (const pin of def.pins) {
        const z = pin.offset.z * P;
        pen.text(pin.name, pin.offset.x * P, z === 0 ? 1.85 : -3.6, 0.72);
      }
      pen.text('PWR', -1.9, -27.3, 0.6);
    },
  );
  if (print) g.add(print);
  headerAndTerminalLegs(g, cache, 'force:acs712', def);
  return g;
};

/**
 * The red voltage sensor module, 14 × 25.5 mm: S, + and − at the front, the
 * VCC/GND screw terminal across the gap, and its 30 kΩ and 7.5 kΩ divider.
 */
const voltage: Builder = (cache, _settings, def) => {
  const g = new Group();
  // The 0–25 V module: 28 × 14 mm.
  const size = { w: 14, d: 28 };
  const c = { x: P, z: 2.7 - size.d / 2 };
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 0.8, colour: 0xb11f2a }, { x: c.x, y: HEADER, z: c.z });
  for (const [x, z] of spotsOf(def.pins)) solderJoint(board, x, z, TOP, 0.9);
  mountingHole(board, c.x, -22.4, TOP, 1.2);
  board.into(g, cache, 'force:voltage:board', 'body');
  const header = new Kit();
  headerSpacers(header, spotsOf(def.pins.filter((pin) => pin.offset.z === 0)), HEADER);
  header.into(g, cache, 'force:voltage:header', 'header');
  const parts = new Kit();
  boardTerminal(parts, 2, { x: c.x, z: blockBehind(-3 * P), turn: Math.PI });
  chips(
    parts,
    [
      [c.x - 2.6, -16.5, '1206', 'r', true],
      [c.x + 2.6, -16.5, '1206', 'r', true],
    ],
    TOP,
  );
  parts.into(g, cache, 'force:voltage:parts', 'resistor');
  for (const [dx, code] of [
    [-2.6, '303'],
    [2.6, '752'],
  ] as const)
    ink(
      g,
      `force:voltage:${code}`,
      [code],
      { w: 1.4, h: 1.6 },
      { x: c.x + dx, y: TOP + 0.56, z: -16.5 },
    );
  const print = silk(
    'voltage',
    size,
    c,
    TOP + 0.012,
    {
      mask: 0xb11f2a,
      // The divider: VCC through R1 to S, through R2 to ground.
      nets: [
        [
          [c.x - WAY / 2, -3 * P - 1.2],
          [c.x - 2.6, -16.5 - 1.6],
        ],
        [
          [c.x - 2.6, -16.5 + 1.6],
          [c.x + 2.6, -16.5 + 1.6],
          [0, 0],
        ],
        [
          [c.x + 2.6, -16.5 - 1.6],
          [c.x + WAY / 2, -3 * P - 1.2],
        ],
        [
          [2 * P, 0],
          [2 * P, -3],
          [c.x + WAY / 2, -3 * P - 1.2],
        ],
      ],
      parts: [
        [c.x, -16.5, 8, 3.6],
        [c.x, blockBehind(-3 * P), 10.2, 7.6],
      ],
      vias: 3,
    },
    (pen) => {
      for (const pin of def.pins) {
        const z = pin.offset.z * P;
        pen.text(pin.name, pin.offset.x * P, z === 0 ? 1.85 : -3.6, 0.8);
      }
      pen.text('R1', c.x - 5, -16.5, 0.6);
      pen.text('R2', c.x + 5, -16.5, 0.6);
    },
  );
  if (print) g.add(print);
  headerAndTerminalLegs(g, cache, 'force:voltage', def);
  return g;
};

// ---------------------------------------------------------------------------
// Capacitive soil-moisture probe
// ---------------------------------------------------------------------------

const PROBE = { w: 23, l: 98, tip: 11 } as const;

/** The probe's outline: x across, s up its length from the header end, pointed at the top. */
function probeShape(): Shape {
  const hw = PROBE.w / 2;
  const shape = new Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, PROBE.l - PROBE.tip);
  shape.lineTo(1, PROBE.l);
  shape.lineTo(-1, PROBE.l);
  shape.lineTo(-hw, PROBE.l - PROBE.tip);
  shape.closePath();
  return shape;
}

/** A slab of the probe's outline in face coordinates: `h` thick, its top at `y`. */
function probeSlab(h: number, y: number): BufferGeometry {
  const geo = new ExtrudeGeometry(probeShape(), { depth: h, bevelEnabled: false });
  // Shape (x, s), extrusion e → (x, e, −s): the face is x–z with −z up the probe.
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, y - h, 0);
  return geo;
}

/**
 * The black capacitive soil-moisture probe v1.2, 23 × 98 mm, standing up on
 * its 3-pin header: the 555 oscillator, the regulator and passives at the
 * bottom, a silkscreen line for how deep to push it in, and the long sensing
 * pads under the mask up to the pointed tip.
 */
const soil: Builder = (cache, _settings, def) => {
  const g = new Group();
  const key = 'force:soil';
  const spots = spotsOf(def.pins);
  const cx = P;
  const base = HEADER + 0.4;
  const header = new Kit();
  headerSpacers(header, spots, HEADER);
  header.into(g, cache, `${key}:header`, 'header');
  for (const leg of legs(cache, key, def.pins, base + 2.4)) g.add(leg);
  // The board, built face up (local +y toward the viewer, local −z up the probe).
  const face = new Group();
  face.name = 'pcb';
  face.rotation.x = Math.PI / 2;
  face.position.set(cx, base, 0.8);
  g.add(face);
  const board = new Kit();
  board.add(fibreglass(), probeSlab(1.5, -0.05));
  board.add(solderMask(0x111214), probeSlab(0.05, 0));
  board.add(solderMask(0x111214), probeSlab(0.05, -1.55));
  // The header's solder joints on the face, just above the bottom edge.
  for (const [x] of spots) {
    const pad = cylinderY(0.95, 0.04, 20);
    pad.translate(x - cx, 0, -1.6);
    const joint = new SphereGeometry(0.75, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    joint.scale(1, 0.7, 1);
    joint.translate(x - cx, 0.03, -1.6);
    board.add(tin(), pad).add(tin(), joint);
  }
  board.into(face, cache, `${key}:board`, 'body');
  const parts = new Kit();
  gullPackage(parts, { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27 }, { x: 2, z: -16 });
  sot23(parts, { x: -6.5, z: -9 });
  chip(parts, '1206', 'c', { x: -6.5, z: -15, turn: Math.PI / 2 });
  chips(
    parts,
    [
      [5.8, -8.5, '0603', 'r'],
      [5.8, -10.8, '0603', 'c'],
      [-2.4, -7.6, '0603', 'r', true],
      [0, -7.6, '0603', 'c', true],
      [8.2, -16, '0603', 'r', true],
      [8.2, -19.6, '0603', 'c', true],
      [-3, -22.4, '0603', 'r'],
      [3, -22.4, '0603', 'r'],
      [0, -25, '0805', 'c'],
    ],
    0,
  );
  parts.into(face, cache, `${key}:parts`, 'chip');
  const chipMark = marking(
    `${key}:555`,
    ['NE555', '24K'],
    { w: 4.4, h: 3.1 },
    { x: 2, y: 1.61, z: -16 },
    { colour: CHIP_INK },
  );
  if (chipMark) face.add(chipMark);
  const regMark = marking(
    `${key}:reg`,
    ['662K'],
    { w: 2.6, h: 1 },
    { x: -6.5, y: 1.06, z: -9 },
    { colour: CHIP_INK },
  );
  if (regMark) face.add(regMark);
  const print = pcbPrint(
    key,
    { w: PROBE.w, d: PROBE.l },
    { x: 0, y: 0.012, z: -PROBE.l / 2 },
    (ctx, mm) => {
      // Canvas origin at the tip's corner: canvas y runs down the probe from the top.
      const u = (x: number) => mm(x + PROBE.w / 2);
      const v = (s: number) => mm(PROBE.l - s);
      // The oscillator's copper and vias at the header end, under the mask.
      ctx.save();
      ctx.translate(0, v(30));
      copperArt(ctx, mm, {
        w: PROBE.w,
        d: 30,
        mask: 0x111214,
        seed: 'soil',
        nets: [
          [
            [PROBE.w / 2 + 2 - 2.6, 30 - 16],
            [PROBE.w / 2 - 6.5, 30 - 9],
            [PROBE.w / 2 - 2.4, 30 - 3.8],
          ],
          [
            [PROBE.w / 2 + 2 + 2.6, 30 - 16],
            [PROBE.w / 2 + 5.8, 30 - 8.5],
            [PROBE.w / 2, 30 - 3.8],
          ],
          [
            [PROBE.w / 2 + 2, 30 - 18.4],
            [PROBE.w / 2 + 5.4, 30 - 29],
          ],
          [
            [PROBE.w / 2 - 6.5, 30 - 15],
            [PROBE.w / 2 - 5.4, 30 - 29],
          ],
        ],
        keepOut: [
          [PROBE.w / 2 - 1, 30 - 18.5, 6, 5],
          [PROBE.w / 2 - 8.5, 30 - 17, 4, 10],
          [PROBE.w / 2 - 4, 30 - 6, 8, 4],
        ],
        vias: 10,
      });
      ctx.restore();
      // The sensing pads, faintly gold under the black mask.
      ctx.fillStyle = 'rgba(196,160,82,0.16)';
      ctx.fillRect(u(-9.6), v(PROBE.l - PROBE.tip - 1), mm(8.4), mm(PROBE.l - PROBE.tip - 34));
      ctx.fillRect(u(1.2), v(PROBE.l - PROBE.tip - 1), mm(8.4), mm(PROBE.l - PROBE.tip - 34));
      ctx.strokeStyle = 'rgba(196,160,82,0.12)';
      ctx.lineWidth = mm(0.4);
      ctx.beginPath();
      ctx.moveTo(u(-5.4), v(34));
      ctx.lineTo(u(-2), v(26));
      ctx.moveTo(u(5.4), v(34));
      ctx.lineTo(u(2), v(18));
      ctx.stroke();
      // How deep to push it in: a line across, with small arrows at the edges.
      ctx.strokeStyle = SILK;
      ctx.lineWidth = mm(0.35);
      ctx.beginPath();
      ctx.moveTo(u(-PROBE.w / 2 + 0.6), v(31));
      ctx.lineTo(u(PROBE.w / 2 - 0.6), v(31));
      ctx.stroke();
      ctx.fillStyle = SILK;
      for (const x of [-9.5, 9.5]) {
        ctx.beginPath();
        ctx.moveTo(u(x - 1), v(33.2));
        ctx.lineTo(u(x + 1), v(33.2));
        ctx.lineTo(u(x), v(31.4));
        ctx.closePath();
        ctx.fill();
      }
      def.pins.forEach((pin, i) =>
        silkText(ctx, mm, pin.name, spots[i]![0] - cx + PROBE.w / 2, PROBE.l - 4.3, 0.75),
      );
    },
  );
  if (print) face.add(print);
  return g;
};

// ---------------------------------------------------------------------------
// Water-flow sensor on the Bench
// ---------------------------------------------------------------------------

/**
 * The flow sensor's pipe as a lathe profile (r, t along the pipe): the bore,
 * G1/2 threads at both ends, a shoulder and a collar into the rotor chamber.
 */
function pipeProfile(): Vector2[] {
  const half = 31.5;
  const bore = 6.4;
  const crest = 10.45;
  const root = 9.4;
  const thread = 12;
  const pitch = 1.81;
  const left: Vector2[] = [new Vector2(bore, -half), new Vector2(root, -half)];
  const steps = Math.floor(thread / (pitch / 2));
  for (let k = 1; k <= steps; k++)
    left.push(new Vector2(k % 2 === 1 ? crest : root, -half + (k * pitch) / 2));
  left.push(
    new Vector2(root, -half + thread),
    new Vector2(12.4, -half + thread),
    new Vector2(12.4, -15),
    new Vector2(11, -15),
  );
  const right = [...left].reverse().map((p) => new Vector2(p.x, -p.y));
  return [...left, ...right, left[0]!.clone()];
}

/**
 * A YF-S201-style water-flow sensor: a black nylon body, a 63 mm pipe with
 * G1/2 threads at both ends through a round rotor chamber, its cover held by
 * four screws, the Hall sensor's housing on top with a flow arrow, and red,
 * black and yellow wires to a 3-way screw terminal block (the Pins).
 */
const flow: Builder = (cache, _settings, def) => {
  const g = new Group();
  const key = 'force:flow';
  benchTerminals(g, cache, def, key, 0x2f7d46);
  const cx = 3 * P;
  const zs = -32;
  const axis = 12.6;
  const nylon = moulded(0x17171a, 0.5);
  const body = new Kit();
  const pipe = new LatheGeometry(pipeProfile(), 40);
  pipe.rotateZ(-Math.PI / 2);
  pipe.translate(cx, axis, zs);
  body.add(nylon, pipe);
  const chamber = cylinderY(15, 27.7, 64);
  chamber.translate(cx, 0.3, zs);
  const cover = cylinderY(15.6, 2.6, 64);
  cover.translate(cx, 28, zs);
  body.add(nylon, chamber).add(nylon, cover);
  // The Hall sensor's housing and its cable gland, at the front of the cover.
  const housing = roundedBox(11, 5, 8, 0.8, 0.4);
  housing.translate(cx, 30.6, zs + 6);
  const gland = new CylinderGeometry(2.3, 2.6, 3, 24);
  gland.rotateX(Math.PI / 2);
  gland.translate(cx, 33.1, zs + 11.5);
  body.add(nylon, housing).add(nylon, gland);
  // A raised arrow on the cover for the flow direction.
  const arrow = new Shape();
  arrow.moveTo(-6, -0.9);
  arrow.lineTo(2, -0.9);
  arrow.lineTo(2, -2.4);
  arrow.lineTo(6, 0);
  arrow.lineTo(2, 2.4);
  arrow.lineTo(2, 0.9);
  arrow.lineTo(-6, 0.9);
  arrow.closePath();
  const arrowGeo = new ExtrudeGeometry(arrow, { depth: 0.35, bevelEnabled: false });
  arrowGeo.rotateX(-Math.PI / 2);
  arrowGeo.translate(cx, 30.6, zs - 7);
  body.add(nylon, arrowGeo);
  body.into(g, cache, `${key}:body`, 'body');
  const screws = new Kit();
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    const x = cx + 12.4 * Math.cos(a);
    const z = zs + 12.4 * Math.sin(a);
    const head = cylinderY(1.7, 0.9, 20, 1.4);
    head.translate(x, 30.6, z);
    screws.add(nickel(), head);
    for (const turn of [0, Math.PI / 2]) {
      const recess = box(1.8, 0.04, 0.35);
      recess.rotateY(turn);
      recess.translate(x, 31.5, z);
      screws.add(cavity(), recess);
    }
  }
  screws.into(g, cache, `${key}:screws`, 'screws');
  // The moulded lettering on the cover.
  const lettering = marking(
    `${key}:cover`,
    ['YF-S201', '1-30L/min'],
    { w: 14, h: 6 },
    { x: cx, y: 30.62, z: zs + 1 },
    { colour: '#3a3a3e' },
  );
  if (lettering) g.add(lettering);
  wiresToTerminals(g, cache, def, key, [0xc62828, 0x1b1b1d, 0xe8c21a], (i, x) => {
    const out = cx + (i - 1) * 1.2;
    return [
      [out, 33.1, zs + 12.5],
      [out, 32.4, zs + 16],
      [out + (x - out) * 0.4, 22, -12],
      [x, 9, -8.5],
    ];
  });
  return g;
};

// ---------------------------------------------------------------------------
// MAX30102 pulse sensor module
// ---------------------------------------------------------------------------

/**
 * The purple MAX30102 module, 19.6 × 14 mm, on its 7-pin header: the optical
 * package in the middle (a dark body under a glass window with the LEDs and
 * the photodiode seen through it), two SOT-23 regulators and passives.
 */
const max30102: Builder = (cache, _settings, def) => {
  const g = new Group();
  const key = 'force:max30102';
  const size = { w: 19.6, d: 14 };
  const c = { x: 3 * P, z: 1.6 - size.d / 2 };
  const sensorZ = c.z - 1.2;
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 0.8, colour: 0x4a2a86 }, { x: c.x, y: HEADER, z: c.z });
  for (const [x, z] of spotsOf(def.pins)) solderJoint(board, x, z, TOP, 0.85);
  board.into(g, cache, `${key}:board`, 'body');
  const header = new Kit();
  headerSpacers(header, spotsOf(def.pins), HEADER);
  header.into(g, cache, `${key}:header`, 'header');
  const parts = new Kit();
  const pkg = roundedBox(5.6, 1.4, 3.3, 0.2, 0.1);
  pkg.translate(c.x, TOP, sensorZ);
  parts.add(moulded(0x202024, 0.5), pkg);
  // Under the glass: the photodiode, a light barrier and the red and IR LED dice.
  const diode = box(1.6, 0.05, 1.6);
  diode.translate(c.x - 1.2, TOP + 1.4, sensorZ);
  const barrier = box(0.3, 0.12, 2.6);
  barrier.translate(c.x + 0.4, TOP + 1.4, sensorZ);
  parts.add(moulded(0x3b3e46, 0.3), diode).add(moulded(0x0d0d0f, 0.6), barrier);
  for (const [dz, hex] of [
    [-0.5, 0xb02424],
    [0.5, 0x2a2224],
  ] as const) {
    const led = box(0.5, 0.06, 0.5);
    led.translate(c.x + 1.5, TOP + 1.4, sensorZ + dz);
    parts.add(plastic(hex, 0.35), led);
  }
  for (const x of [c.x - 6.6, c.x + 6.6])
    sot23(parts, { x, y: TOP, z: sensorZ, turn: Math.PI / 2 });
  chips(
    parts,
    [
      [c.x - 6.6, sensorZ - 3.4, '0603', 'c'],
      [c.x + 6.6, sensorZ - 3.4, '0603', 'c'],
      [c.x - 3.4, sensorZ - 3.4, '0603', 'r'],
      [c.x - 1.1, sensorZ - 3.4, '0603', 'r'],
      [c.x + 1.2, sensorZ - 3.4, '0603', 'r'],
      [c.x + 3.5, sensorZ - 3.4, '0603', 'c'],
      [c.x - 8.6, sensorZ, '0603', 'c', true],
      [c.x + 8.6, sensorZ, '0603', 'c', true],
    ],
    TOP,
  );
  parts.into(g, cache, `${key}:parts`, 'chip');
  g.add(
    mesh(
      cache.part(`${key}:glass`, () => {
        const geo = roundedBox(4.8, 0.12, 2.7, 0.15, 0.04);
        geo.translate(c.x, TOP + 1.4, sensorZ);
        return geo;
      }),
      translucent(0x9fb4c4, 0.35),
      'glass',
    ),
  );
  const print = silk(
    'max30102',
    size,
    c,
    TOP + 0.012,
    {
      mask: 0x4a2a86,
      nets: def.pins.map((pin, i): Net => [
        [pin.offset.x * P, 0],
        [pin.offset.x * P, -2.6],
        [c.x + (i - 3) * 0.8, sensorZ + 1.7],
      ]),
      parts: [
        [c.x, sensorZ, 6, 3.6],
        [c.x - 6.6, sensorZ, 3, 3.4],
        [c.x + 6.6, sensorZ, 3, 3.4],
      ],
      vias: 5,
    },
    (pen) => {
      for (const pin of def.pins) pen.text(pin.name, pin.offset.x * P, -2.25, 0.68);
      pen.ctx.strokeStyle = SILK;
      pen.ctx.lineWidth = pen.mm(0.15);
      pen.ctx.strokeRect(...pen.at(c.x - 3.3, sensorZ - 2.1), pen.mm(6.6), pen.mm(4.2));
    },
  );
  if (print) g.add(print);
  for (const leg of legs(cache, key, def.pins, TOP + 0.6)) g.add(leg);
  return g;
};

/** Modules that lie on the Bench, wired with jumpers to their header and terminal. */
const LYING = new Set(['acs712', 'voltage']);

const STYLES: Readonly<Record<string, Builder>> = {
  hx711,
  loadCell,
  ina219,
  acs712,
  voltage,
  soil,
  flow,
  max30102,
};

/** Builds the model for `def.geometry.params.style`. */
const forceSensorBuilder: Builder = (cache, settings, def) => {
  const style = String(def.geometry.params?.style ?? '');
  const build = STYLES[style];
  if (!build) throw new Error(`No force sensor model for style "${style}"`);
  const model = build(cache, settings, def);
  if (def.mount !== 'bench' || !LYING.has(style)) return model;
  // A header module lying on the Bench (the ACS712 and the voltage sensor):
  // raised so the tops of its Pins, where Wire ends land, are at
  // TERMINAL_HEIGHT, its legs' ends just into the Bench mat.
  const lying = new Group();
  const tip = TOP + 0.6;
  model.position.y = TERMINAL_HEIGHT - tip;
  lying.add(model);
  for (const pin of def.pins) {
    const x = pin.offset.x * P;
    const z = pin.offset.z * P;
    lying.add(
      mesh(
        cache.part(`force:lying:terminal:${x}:${z}`, () => {
          const geo = cylinderY(0.34, 0.6, 12);
          geo.translate(x, TERMINAL_HEIGHT - 0.6, z);
          return geo;
        }),
        goldPlate(),
        `terminal:${pin.id}`,
      ),
    );
  }
  return lying;
};

export const FORCE_SENSOR_BUILDERS: Readonly<Record<string, Builder>> = {
  forceSensor: forceSensorBuilder,
};
