import { ExtrudeGeometry, Group, Shape, type Object3D } from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import { brushed, ceramic, goldPlate, metal, moulded, nickel, plastic, tin } from '../materials';
import {
  Face,
  assemble,
  chipInductor,
  hole,
  led,
  miniMelf,
  openPad,
  resArray,
  smd,
  soic,
  straightHeader,
} from './breakout-faces';
import type { GeometryCache } from './cache';
import { bentLeg, box, cylinderX, cylinderY } from './helpers';
import {
  coinCell,
  coinCellHolder,
  hc49,
  lotCode,
  qfn,
  roundedBox,
  sot23,
  traceColour,
} from './parts';

/**
 * Procedural models for the time, location and ID modules (#241), rebuilt to
 * the ADR-0101 bar (#317) at their real sizes: the 27 × 28 mm DS1307 "tiny
 * RTC" board and the 38 × 22 mm DS3231 board (ZS-042), each with its CR2032
 * holder on one face and its chips on the other; the 25 × 35 mm NEO-6M GPS
 * board with the shielded receiver and its 25 mm ceramic patch antenna on a
 * coax lead; and the 40 × 60 mm RC522 reader with the etched loop of its
 * antenna. Every board has its solder mask, copper and vias, silkscreen and
 * the real parts with their markings and lot codes. Each lies flat on a
 * straight header along its near edge. A coin-cell board lies cell side up,
 * as it must on a breadboard (the holder is too tall to go under it), its
 * low SMD chips in the 2.5 mm under the board. Generic: no logos or makers'
 * names (ADR-0065).
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

/** The header's moulded spacer under the board, and the board's thickness (mm). */
const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;
/** The blue solder mask these modules come in. */
const BLUE = 0x1b4fa8;

interface Board {
  readonly w: number;
  readonly d: number;
  readonly cx: number;
  readonly cz: number;
  /** Stitching vias per face. */
  readonly vias?: number;
}

/** Pin names over (or beside) the header pads, on a face, from board x `x0`. */
function pinNames(f: Face, names: readonly string[], x0: number, z: number, size = 0.72): void {
  names.forEach((name, i) => f.text(name, x0 + i * P, z, name.length > 3 ? size * 0.85 : size));
}

/**
 * A CR2032 in its moulded holder at (x, z) on a face, mouth turned `turn`, the
 * cell in it when fitted, laser-marked on its + face.
 */
function cellHolder(f: Face, x: number, z: number, turn: number, fitted: boolean): void {
  const floor = coinCellHolder(f.kit, { d: 20, t: 3.2 }, f.at(x, z, turn));
  if (fitted) {
    coinCell(f.kit, { d: 20, t: 3.2 }, f.at(x, z, 0, floor));
    const lot = lotCode(`${f.key}:cr2032`);
    // On the + face, clear of the clip that runs across it.
    const away = 5.2;
    f.mark(
      ['CR2032', '3V', lot.lot],
      7,
      3.6,
      x - Math.sin(turn + Math.PI / 2) * away,
      floor + 3.2 + 0.01,
      z - Math.cos(turn + Math.PI / 2) * away,
      turn + Math.PI / 2,
      '#5d6166',
    );
  }
  f.keep(x, z, 23.4, 23.4);
}

/**
 * A 32.768 kHz watch crystal (⌀2 × 6 mm can) lying along x at (x, z), its two
 * leads bent down from the −x end into their pads.
 */
function watchCrystal(f: Face, x: number, z: number): void {
  const can = cylinderX(1, 6, 40);
  can.translate(f.x(x), 1.02, z);
  f.kit.add(brushed(0xc6cacf, 0.22), can);
  const seal = cylinderX(0.9, 0.4, 32);
  seal.translate(f.x(x - 3.1), 1.02, z);
  f.kit.add(moulded(0x1d1d20, 0.5), seal);
  for (const side of [-1, 1]) {
    const leg = bentLeg(
      [
        [f.x(x - 3.2), 1.02, z + side * 0.35],
        [f.x(x - 4), 1, z + side * 0.6],
        [f.x(x - 4.5), 0.4, z + side * 1.1],
        [f.x(x - 4.6), 0, z + side * 1.2],
      ],
      0.15,
    );
    f.kit.add(tin(), leg);
    const pad = cylinderY(0.6, 0.03, 20);
    pad.translate(f.x(x - 4.6), 0, z + side * 1.2);
    f.kit.add(tin(), pad);
  }
  f.keep(x - 0.8, z, 8, 3.4);
}

/** A SOT-23 (2.9 × 1.3 mm body) with its marking at (x, z). */
function sot23Marked(f: Face, x: number, z: number, code: string, turn = 0): void {
  sot23(f.kit, f.at(x, z, turn));
  f.mark([code], 2.3, 0.95, x, 1.06, z, turn);
  f.keep(x, z, turn ? 2.6 : 3.3, turn ? 3.3 : 2.6);
}

/** A tiny RTC-style DS1307 board: the CR2032 on top, the chips and crystal under it. */
function ds1307(front: Face, back: Face, names: readonly string[], cell: boolean): Board {
  const n = names.length;
  // The P1 row: DS, then the five Pins, then BAT; the P2 row along the far edge.
  const cx = ((n - 1) * P) / 2;
  const w = 27;
  const d = 28;
  const cz = d / 2 - 1.4;
  const far = cz + d / 2 - 1.4;
  const p1 = [-P, ...names.map((_, i) => i * P), n * P];
  const p2 = [-2, -1, 0, 1, 2].map((i) => cx + i * P);
  for (const f of [front, back]) {
    openPad(f, -P, 0);
    openPad(f, n * P, 0);
    for (const x of p2) openPad(f, x, far, x === p2[0]);
  }

  // Top: the cell holder between the two rows of pads.
  cellHolder(front, cx, cz, -Math.PI / 2, cell);
  front.text('P1', cx - 11.6, 0.2, 0.85).text('P2', cx - 11.6, far, 0.85);
  front.text('+', cx + 11.4, cz - 8, 1.4).text('BT1', cx + 11.4, cz + 9, 0.75);
  front.net([p1[0]!, 0], [cx - 12, 4], [cx - 12, far - 4], [p2[0]!, far]);
  front.net([p1[6]!, 0], [cx + 12, 4], [cx + 12, far - 4], [p2[4]!, far]);

  // Under: the clock chip and its crystal, the EEPROM, the pull-ups and the
  // charging diode, and the empty footprint for a DS18B20.
  pinNames(back, ['DS', ...names, 'BAT'], -P, 2.6, 0.62);
  pinNames(back, ['BAT', 'GND', 'VCC', 'SDA', 'SCL'], p2[0]!, far - 2.4, 0.62);
  back.outline(cx, 0, 7 * P + 0.3, 2.7).outline(cx, far, 5 * P + 0.3, 2.7);
  soic(back, 8, cx - 5.4, 9.2, 'DS1307Z', Math.PI);
  soic(back, 8, cx + 5.6, 9.2, '24C32N', Math.PI);
  back.text('U1', cx - 5.4, 13.4, 0.7).text('U2', cx + 5.6, 13.4, 0.7);
  watchCrystal(back, cx - 4.4, 15.8);
  back.text('X1', cx - 9.8, 15.8, 0.7);
  smd(back, [
    [cx + 1.6, 16, '0805', 'r', true],
    [cx + 4, 16, '0805', 'r', true],
    [cx + 6.4, 16, '0805', 'r', true],
    [cx + 8.8, 16, '0805', 'r', true],
    [cx - 9.4, 9.2, '0805', 'c', true],
    [cx + 10.9, 9.2, '0805', 'c', true],
    [cx - 1.6, 19.6, '0805', 'r'],
  ]);
  miniMelf(back, cx - 6.6, 19.6);
  back.text('D1', cx - 6.6, 21.3, 0.6);
  // The DS18B20's footprint: three pads in a flat-sided outline.
  for (const i of [-1, 0, 1]) for (const f of [front, back]) openPad(f, cx + 6 + i * P, 20.6);
  back.outline(cx + 6, 20.6, 7.4, 2.8, 0.12).text('U3', cx + 11, 20.6, 0.6);
  back.text('RTC', cx - 10.5, far - 2.4, 0.8);
  // Traces: the bus from P1 to the chips, the chips to the crystal and P2.
  back.net([0, 0], [0, 4], [cx - 7.3, 5.6]);
  back.net([P, 0], [P, 4.4], [cx + 3.7, 5.6]);
  back.net([2 * P, 0], [2 * P, 4.8], [cx + 4.5, 5.6], [cx + 4.5, 5.6]);
  back.net([3 * P, 0], [3 * P, 4.2], [cx + 8.8, 13.2], [cx + 8.8, 15]);
  back.net([4 * P, 0], [4 * P, 3.6], [cx + 10.9, 8]);
  back.net([cx - 7.3, 12.8], [cx - 9, 14.6]);
  back.net([cx - 4.8, 12.8], [cx - 9, 17]);
  back.net([cx + 1.6, 17.2], [cx + 1.6, far - 1.4], [p2[3]!, far]);
  back.net([cx - 1.6, 20.6], [cx - 3.6, far - 2], [p2[1]!, far]);
  return { w, d, cx, cz, vias: 14 };
}

/** A ZS-042-style DS3231 board: the CR2032 on top, the clock chip, EEPROM and the rest under it. */
function ds3231(front: Face, back: Face, names: readonly string[], cell: boolean): Board {
  const n = names.length;
  const cx = ((n - 1) * P) / 2;
  const w = 22;
  const d = 38;
  const cz = d / 2 - 1.6;
  const far = cz + d / 2 - 1.6;
  const p2 = [-1.5, -0.5, 0.5, 1.5].map((i) => cx + i * P);
  for (const f of [front, back]) for (const x of p2) openPad(f, x, far, x === p2[0]);
  hole(front, back, cx - 7.9, far - 4.3, 1.5);
  hole(front, back, cx + 7.9, far - 4.3, 1.5);

  // Top: the cell holder over the clock chip's end.
  cellHolder(front, cx, 14.6, Math.PI, cell);
  front.text('+', cx - 9.6, 27.4, 1.4).text('BT1', cx, 28.6, 0.75);
  front.net([0, 0], [-3, 3.2], [-3, far - 3], [p2[0]!, far]);
  front.net([5 * P, 0], [cx + 9.6, 3.2], [cx + 9.6, 22], [cx + 4, 27.4], [p2[3]!, far]);

  // Under: the DS3231SN with its TCXO, the EEPROM, pull-up arrays, power LED,
  // the charging diode and resistor, and the EEPROM's address pads.
  pinNames(back, names, 0, 2.7, 0.56);
  back.outline(cx, 0, n * P + 0.3, 2.7);
  pinNames(back, ['SCL', 'SDA', 'VCC', 'GND'], p2[0]!, far - 2.4, 0.56);
  back.outline(cx, far, 4 * P + 0.3, 2.7);
  soic(back, 16, cx, 10.2, 'DS3231SN', Math.PI);
  back.text('U1', cx + 6.6, 15.8, 0.6);
  soic(back, 8, cx - 4.2, 21.4, '24C32N', Math.PI / 2);
  back.text('U2', cx - 4.2, 25.6, 0.6);
  resArray(back, cx + 2.6, 19.6, '472', true);
  resArray(back, cx + 5.4, 19.6, '102', true);
  back.text('RN1', cx + 4, 22.6, 0.5);
  led(back, cx + 8.4, 19.6, 0xe02c22, true);
  back.text('PWR', cx + 8.4, 22, 0.5);
  smd(back, [
    [cx - 8, 9.4, '0805', 'c', true],
    [cx + 8, 9.4, '0805', 'c', true],
    [cx + 8.4, 24, '0603', 'r', true],
    [cx + 3.6, 25.6, '0805', 'r'],
  ]);
  miniMelf(back, cx + 3.6, 27.6);
  back.text('D1', cx + 7.2, 27.6, 0.55);
  // A0–A2: the address jumpers' split pads.
  for (const [i, a] of ['A0', 'A1', 'A2'].entries()) {
    const x = cx - 6.6 + i * 2.6;
    for (const dz of [-0.55, 0.55]) {
      const pad = box(1.2, 0.035, 0.8);
      pad.translate(back.x(x), 0, 27.8 + dz);
      back.kit.add(tin(), pad);
    }
    back.keep(x, 27.8, 1.4, 2);
    back.text(a, x, 26.4, 0.5);
  }
  back.text('ZS-042', cx, far - 5.6, 0.7);
  for (let i = 0; i < n; i++) back.net([i * P, 0], [i * P, 3.6], [cx - 4.4 + i * 1.27, 5.4]);
  back.net([cx - 4.4, 15], [cx - 5.5, 18.2]);
  back.net([cx + 0.6, 15], [cx + 2.6, 17.6]);
  back.net([cx + 4.4, 15], [cx + 8.4, 18.4]);
  back.net([cx + 2.6, 21.6], [cx + 0.4, 25.6], [p2[1]!, far]);
  back.net([cx + 5.4, 21.6], [cx + 6, 26], [p2[2]!, far]);
  return { w, d, cx, cz };
}

/** A U.FL receptacle at (x, z) with a plug pushed onto it; returns the plug's cable exit. */
function uflPlug(f: Face, x: number, z: number, dir = 1): [number, number, number] {
  f.kit.add(plastic(0xe9e4d6, 0.5), roundedBox(2.6, 0.5, 3, 0.15, 0.05), f.at(x, z));
  for (const side of [-1, 1]) {
    const tab = box(0.6, 0.12, 1.1);
    tab.translate(f.x(x + side * 1.55), 0, z);
    f.kit.add(tin(), tab);
  }
  const shell = cylinderY(1, 1.1, 40);
  shell.translate(f.x(x), 0.45, z);
  f.kit.add(nickel(), shell);
  const cap = cylinderY(1.05, 0.15, 40, 0.95);
  cap.translate(f.x(x), 1.55, z);
  f.kit.add(nickel(), cap);
  // The crimp barrel the coax leaves from, toward +z (`dir` 1) or −z.
  const barrel = roundedBox(1.2, 0.7, 1.6, 0.25, 0.1);
  barrel.translate(f.x(x), 0.7, z + dir * 1.4);
  f.kit.add(nickel(), barrel);
  f.keep(x, z, 3.6, 3.4);
  return [f.x(x), 1.05, z + dir * 2.2];
}

/**
 * The NEO-6M receiver at (x, z): its 16 × 12.2 mm carrier with castellated
 * gold pads along both long edges, the shield can and the printed label on it.
 * Returns the can's top height.
 */
function receiver(f: Face, x: number, z: number, key: string): number {
  const carrier = 0.8;
  f.kit.add(moulded(0x1f4a2e, 0.42), roundedBox(16, carrier, 12.2, 0.3, 0.05), f.at(x, z));
  for (let i = 0; i < 12; i++)
    for (const side of [-1, 1]) {
      const pad = box(0.7, carrier + 0.02, 0.5);
      pad.translate(f.x(x - 6.05 + i * 1.1), 0, z + side * 5.9);
      f.kit.add(goldPlate(), pad);
      const fillet = box(0.8, 0.18, 0.7);
      fillet.translate(f.x(x - 6.05 + i * 1.1), 0, z + side * 6.25);
      f.kit.add(tin(), fillet);
    }
  const can = roundedBox(15.4, 1.6, 11.6, 0.4, 0.18);
  can.translate(f.x(x), carrier, z);
  f.kit.add(nickel(), can);
  const lot = lotCode(`${key}:neo`);
  const top = carrier + 1.6;
  // The printed label stuck on the can.
  const label = roundedBox(11, 0.05, 8.6, 0.3, 0.02);
  label.translate(f.x(x), top, z);
  f.kit.add(plastic(0xf1f1ec, 0.6), label);
  f.mark(
    ['GPS', 'NEO-6M-0-001', `${lot.date}  ${lot.lot}`],
    8,
    4.4,
    x,
    top + 0.06,
    z,
    0,
    '#2b2c30',
  );
  f.keep(x, z, 16.6, 13.4);
  return top;
}

/**
 * The 25 × 25 × 4 mm ceramic patch antenna at (x, z), its underside at
 * `base`, stuck down by its 1 mm foam pad onto the parts under it: the fired
 * ceramic block on its silvered ground plane, the silver radiating patch with
 * its trimmed corners and the feed pin.
 */
function patchAntenna(
  f: Face,
  x: number,
  z: number,
  base: number,
  foam: { x: number; z: number; size: number },
): void {
  const pad = roundedBox(foam.size, 1, foam.size, 0.8, 0.3);
  f.kit.add(plastic(0xe4e2da, 0.95), pad, f.at(foam.x, foam.z, 0, base - 1));
  f.kit.add(brushed(0xbfc3c7, 0.35), roundedBox(25, 0.08, 25, 0.6, 0.02), f.at(x, z, 0, base));
  f.kit.add(ceramic(0xc4a676), roundedBox(25, 3.92, 25, 0.6, 0.3), f.at(x, z, 0, base + 0.08));
  // The radiating patch: a 19 mm silver square with two opposite corners cut.
  const top = base + 4;
  const r = 9.5;
  const c = 1.8;
  const outline = new Shape();
  outline.moveTo(-r + c, -r);
  outline.lineTo(r, -r);
  outline.lineTo(r, r - c);
  outline.lineTo(r - c, r);
  outline.lineTo(-r, r);
  outline.lineTo(-r, -r + c);
  outline.closePath();
  const patch = new ExtrudeGeometry(outline, { depth: 0.04, bevelEnabled: false });
  patch.rotateX(-Math.PI / 2);
  f.kit.add(metal(0xb4b8bc, 0.42), patch, f.at(x, z, 0, top));
  const feed = cylinderY(0.65, 0.22, 24, 0.5);
  feed.translate(f.x(x + 1.4), top + 0.04, z + 1.4);
  f.kit.add(tin(), feed);
  f.keep(x, z, 25, 25);
}

/**
 * The GPS board: the patch antenna stuck down on its foam pad over the
 * regulator, EEPROM and backup cell by the header, its coax looping round to
 * the U.FL plug beside the shielded receiver at the far end.
 */
function gps(front: Face, back: Face, names: readonly string[]): Board {
  const n = names.length;
  const cx = ((n - 1) * P) / 2;
  const w = 25;
  const d = 35;
  const cz = d / 2 - 2;
  for (const [hx, hz] of [
    [-9.6, 0.9],
    [9.6, 0.9],
    [-10.1, 30.6],
    [10.1, 30.6],
  ] as const)
    hole(front, back, cx + hx, hz, 1.5);
  pinNames(front, names, 0, 2.6, 0.8);
  front.outline(cx, 0, n * P + 0.3, 2.7);

  // Under the antenna: the regulator, EEPROM, backup cell and passives.
  sot23Marked(front, cx - 7.8, 5.6, '662K');
  front.text('U3', cx - 7.8, 7.6, 0.55);
  smd(front, [
    [cx - 4.6, 5.8, '0805', 'c', true],
    [cx - 10.6, 6.2, '0603', 'c', true],
    [cx + 4.4, 13.6, '0603', 'c', true],
    [cx - 2.4, 13.6, '0603', 'r'],
    [cx + 7.4, 5.6, '0603', 'c'],
  ]);
  soic(front, 8, cx + 0.6, 8.4, '24C32N');
  // The rechargeable backup cell (MS621-size, ⌀6.8 × 2.1 mm) on its tabs.
  const bx = cx - 7.4;
  const bz = 12.6;
  for (const side of [-1, 1]) {
    const tab = box(1.6, 0.15, 2.2);
    tab.translate(front.x(bx + side * 3.4), 0, bz);
    front.kit.add(nickel(), tab);
  }
  coinCell(front.kit, { d: 6.8, t: 2.1 }, front.at(bx, bz, 0, 0.15));
  front.mark(['621', 'RC'], 3.2, 1.6, bx, 2.27, bz, 0, '#5b5f64');
  front.keep(bx, bz, 8.6, 7.2);
  // The antenna over them, stuck to the EEPROM by its foam pad, its near edge at the board's.
  patchAntenna(front, cx, 10.6, 2.6, { x: cx + 1.4, z: 9, size: 10 });

  // The receiver at the far end, the PPS LED and the U.FL plug beside it.
  receiver(front, cx, 26.6, 'gps');
  front.text('U1', cx, 33 - 0.9, 0.55);
  led(front, cx - 10.4, 25.4, 0x2fc24a, true);
  smd(front, [[cx - 10.4, 28.4, '0603', 'r', true]]);
  front.text('PPS', cx - 10.4, 23.4, 0.5);
  const exit = uflPlug(front, cx + 10.3, 26.6, -1);
  front.text('ANT', cx + 10.3, 29.4, 0.5);
  const cable = bentLeg(
    [
      exit,
      [front.x(cx + 10.6), 1.5, 22.6],
      [front.x(cx + 10.8), 1.9, 20.4],
      [front.x(cx + 9.6), 2, 17.6],
      [front.x(cx + 7.2), 2, 13.4],
    ],
    0.56,
  );
  front.kit.add(plastic(0x4a4c52, 0.55), cable);
  for (let i = 0; i < n; i++) front.net([i * P, 0], [i * P, 3.6], [cx - 3.85 + i * 1.1, 20.4]);
  front.net([cx - 7.8, 4.4], [0, 0]);
  front.net([cx - 4.6, 7], [cx - 6.8, 9]);
  front.net([cx - 10.4, 29.4], [cx - 6, 32.2]);
  front.net([cx + 10.3, 28.2], [cx + 7.2, 32.2]);
  return { w, d, cx, cz };
}

/** The RC522 board: the reader chip, its crystal and filter, and the antenna loop round the rest. */
function rc522(front: Face, back: Face, names: readonly string[]): Board {
  const n = names.length;
  const cx = ((n - 1) * P) / 2;
  const w = 40;
  const d = 60;
  const cz = d / 2 - 1.8;
  for (const [hx, hz] of [
    [-16.6, 3.6],
    [16.6, 3.6],
    [-16.6, 54.6],
    [16.6, 54.6],
  ] as const)
    hole(front, back, cx + hx, hz, 1.6);
  pinNames(front, names, 0, 2.6, 0.72);
  front.outline(cx, 0, n * P + 0.3, 2.7);

  const qx = cx - 1.6;
  const qz = 10.6;
  qfn(front.kit, { w: 5, d: 5, h: 0.85, perSide: 8, pitch: 0.5 }, front.at(qx, qz, Math.PI / 4));
  const lot = lotCode('rc522');
  front.mark(['RC522', lot.date, lot.lot], 3.5, 2.6, qx, 0.858, qz, Math.PI / 4);
  front.keep(qx, qz, 7.4, 7.4).text('U1', qx - 4.6, qz, 0.6);
  // The 27.12 MHz crystal in its HC-49/S SMD can, tabs at its ends.
  const xx = cx + 10.4;
  const xz = 10.6;
  hc49(front.kit, { len: 11.4, w: 4.65, h: 3.6 }, front.at(xx, xz));
  for (const side of [-1, 1]) {
    const tab = box(1.6, 0.25, 1.2);
    tab.translate(front.x(xx + side * 6.1), 0, xz);
    front.kit.add(tin(), tab);
  }
  front.mark(['27.120'], 6.6, 1.8, xx, 3.62, xz, 0, '#45474c');
  front.keep(xx, xz, 13.4, 5.4).text('Y1', xx, 14.2, 0.6);
  chipInductor(front, cx - 11.8, 9.4, true);
  chipInductor(front, cx - 11.8, 14.6, true);
  front.text('L1', cx - 14.6, 9.4, 0.55).text('L2', cx - 14.6, 14.6, 0.55);
  smd(front, [
    [qx - 4.6, 7.4, '0603', 'c', true],
    [qx + 4.2, 7.4, '0603', 'c', true],
    [qx + 4.2, 13.8, '0603', 'c', true],
    [qx - 1.2, 15.4, '0603', 'r'],
    [qx + 2.2, 15.4, '0603', 'c'],
    [cx - 8.6, 18, '0603', 'c'],
    [cx - 5.6, 18, '0603', 'c'],
    [cx + 5.6, 18, '0603', 'c'],
    [cx + 8.6, 18, '0603', 'c'],
    [cx - 8.6, 6.2, '0805', 'c'],
    [cx + 4.4, 4.4, '0805', 'c'],
    [cx + 15.6, 15.6, '0603', 'r', true],
  ]);
  for (let i = 0; i < n; i++) front.net([i * P, 0], [i * P, 3], [qx - 1.75 + i * 0.5, qz - 2.5]);
  front.net([qx + 2.5, qz], [xx - 5.3, xz]);
  front.net([qx - 2.5, qz], [cx - 11.8, 9.4]);
  front.net([qx - 2.5, qz + 1], [cx - 11.8, 14.6]);
  front.net([cx - 11.8, 16.4], [cx - 8.6, 18]);
  front.net([xx + 5.3, xz], [cx + 15.6, 15.6]);

  // The antenna: four turns of 0.9 mm copper round the far end, under the mask.
  const turns = 4;
  const x0 = cx - 15.2;
  const x1 = cx + 15.2;
  const z0 = 21;
  const z1 = 51.4;
  front.draws.push((pen) => {
    const { ctx, mm, at } = pen;
    ctx.strokeStyle = traceColour(BLUE, 0.2);
    ctx.lineWidth = mm(0.9);
    ctx.lineJoin = 'miter';
    for (let t = 0; t < turns; t++) {
      const i = t * 1.7;
      ctx.beginPath();
      ctx.moveTo(...at(cx - 1.2 - i * 0.4, z0 + i));
      ctx.lineTo(...at(x0 + i, z0 + i));
      ctx.lineTo(...at(x0 + i, z1 - i));
      ctx.lineTo(...at(x1 - i, z1 - i));
      ctx.lineTo(...at(x1 - i, z0 + i));
      ctx.lineTo(...at(cx + 1.2 + i * 0.4, z0 + i));
      ctx.stroke();
    }
    // The feeds: down from the loop's ends to the matching capacitors.
    ctx.lineWidth = mm(0.6);
    ctx.beginPath();
    ctx.moveTo(...at(cx - 1.2, z0));
    ctx.lineTo(...at(cx - 5.6, 18.8));
    ctx.moveTo(...at(cx + 1.2, z0));
    ctx.lineTo(...at(cx + 5.6, 18.8));
    ctx.stroke();
  });
  front.keep(cx, (z0 + z1) / 2, x1 - x0 + 1, z1 - z0 + 1);
  return { w, d, cx, cz, vias: 22 };
}

interface Style {
  readonly cell: boolean;
  readonly build: (front: Face, back: Face, names: readonly string[], cell: boolean) => Board;
}

const STYLES: Readonly<Record<string, Style>> = {
  ds1307: { cell: true, build: ds1307 },
  ds3231: { cell: true, build: ds3231 },
  gps: { cell: false, build: gps },
  rc522: { cell: false, build: rc522 },
};

/** One of the four modules, by `params.style`. */
export const clockGpsRfidModuleBuilder: Builder = (cache, settings, def) => {
  const key = String(def.geometry.params?.style ?? 'ds1307');
  const style = STYLES[key] ?? STYLES.ds1307!;
  const n = def.pins.length;
  const cell = style.cell && settings.coinCell !== false;
  const variant = `cgr2:${key}:${n}:${cell ? 'cell' : 'empty'}`;
  const g = new Group();
  const front = new Face(variant);
  const back = new Face(variant, true);
  straightHeader(g, front, cache, 'cgr2', n, HEADER, TOP);
  // Under the board the header's pads show too.
  for (let i = 0; i < n; i++) back.keep(i * P, 0, 1.9, 1.9);
  const names = def.pins.map((p) => p.name);
  const b = style.build(front, back, names, cell);
  const board = assemble(
    cache,
    {
      key: variant,
      w: b.w,
      d: b.d,
      cx: b.cx,
      cz: b.cz,
      h: PCB,
      colour: BLUE,
      r: 0.8,
      vias: b.vias,
    },
    front,
    back,
  );
  board.position.y = TOP;
  g.add(board);
  return g;
};

export const CLOCK_GPS_RFID_BUILDERS: Readonly<Record<string, Builder>> = {
  clockGpsRfidModule: clockGpsRfidModuleBuilder,
};
