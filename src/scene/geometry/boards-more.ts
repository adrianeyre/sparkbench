import { Group, type Object3D } from 'three/webgpu';
import {
  BOARD_HEIGHTS,
  PITCH_MM as P,
  type ComponentDefinition,
  type FeatureBox,
  type Settings,
} from '../../model';
import { goldPlate, lightMaterial, moulded, plastic, solderMask } from '../materials';
import { SILK, modulePcb, pcbPrint, silkText, solderJoint } from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderY, mesh } from './helpers';
import {
  Kit,
  chips,
  gullPackage,
  jumperCap,
  maleHeader,
  roundedBox,
  sot23,
  smdCrystal,
  usbMini,
} from './parts';

/**
 * Model parts for the boards of #279 that the board family's builder
 * (`boards.ts`) doesn't have, and the USB-serial adapter's own model. All
 * generic: no logos or makers' names (ADR-0080, ADR-0101).
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

/**
 * Boards that lie on the Bench on their own header pins (the Pro Mini- and
 * Digispark-style boards): no mounting holes, so no stand-offs; the pins go
 * down through spacers to the Bench instead.
 */
export const PIN_FOOTED_BOARDS: ReadonlySet<string> = new Set([
  'pro-mini-board',
  'digispark-board',
]);

/** Chips in a QFN package with no leads showing: the SAMD21 and STM32F411. */
export const QFN_CHIPS: ReadonlySet<string> = new Set(['ATSAMD21G18', 'STM32F411CE']);

/**
 * The Digispark-style board's USB plug: a tongue of the board itself with
 * four gold fingers on top, the outer two (5 V and GND) longer so they meet
 * first, as on a USB-A plug.
 */
export function usbPlugTab(kit: Kit, b: FeatureBox, top: number, colour: number): void {
  const pcb = BOARD_HEIGHTS.pcb;
  kit.add(fibreTongue(colour), roundedBox(b.w, pcb, b.d, 0.6, 0.05), {
    x: b.x,
    y: top - pcb,
    z: b.z,
  });
  const fingers = [
    [-3.5, 8],
    [-1, 7],
    [1, 7],
    [3.5, 8],
  ] as const;
  for (const [dz, len] of fingers) {
    const g = box(len, 0.04, 1.5);
    g.translate(b.x - b.w / 2 + 0.6 + len / 2, top, b.z + dz);
    kit.add(goldPlate(), g);
  }
}

const fibreTongue = (colour: number) => solderMask(colour);

/** Four SWD pads in a row (3V3 SWDIO SWCLK GND) along the box's longer side, gold. */
export function swdPads(kit: Kit, b: FeatureBox, top: number): void {
  const along = b.w >= b.d;
  for (let i = 0; i < 4; i++) {
    const o = (i - 1.5) * P;
    const pad = cylinderY(0.85, 0.04, 20);
    pad.translate(b.x + (along ? o : 0), top, b.z + (along ? 0 : o));
    kit.add(goldPlate(), pad);
    const hole = cylinderY(0.5, 0.05, 20);
    hole.translate(b.x + (along ? o : 0), top, b.z + (along ? 0 : o));
    kit.add(moulded(0x0b0b0b, 0.9), hole);
  }
}

/** Under a pin-footed board: a header spacer under the board and the pin down to the Bench. */
export function benchPinFoot(cache: GeometryCache, x: number, z: number, top: number): Object3D[] {
  const base = top - BOARD_HEIGHTS.pcb;
  const leg = mesh(
    cache.part(`board:foot-pin:${base}`, () =>
      bentLeg(
        [
          [0, 0, 0],
          [0, base, 0],
        ],
        0.32,
      ),
    ),
    goldPlate(),
    'foot',
  );
  leg.position.set(x, 0, z);
  const spacer = mesh(
    cache.part(`board:foot-spacer:${base}`, () => {
      const g = roundedBox(P - 0.08, Math.min(2.5, base - 0.3), P - 0.08, 0.25, 0.12);
      g.translate(0, base - Math.min(2.5, base - 0.3), 0);
      return g;
    }),
    moulded(0x141416, 0.5),
    'foot',
  );
  spacer.position.set(x, 0, z);
  return [leg, spacer];
}

// ---------------------------------------------------------------------------
// The USB-serial adapter
// ---------------------------------------------------------------------------

const HEADER = 2.5;
const PCB = 1.2;
const TOP = HEADER + PCB;
const W = 18;
const D = 34;

/**
 * An FTDI-style USB-serial adapter lying flat on its six-pin header, the
 * USB socket at the far end, the USB-serial chip in the middle, the 5 V /
 * 3.3 V jumper beside it (its cap on the Setting's side) and three LEDs.
 */
export const usbSerialAdapterBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const n = def.pins.length;
  const cx = ((n - 1) * P) / 2;
  const cz = -(D / 2 - 2);
  const threeVolt = String(settings.voltage ?? '5') === '3.3';

  for (let i = 0; i < n; i++)
    g.add(
      mesh(
        cache.part(`usbSerial:pin:${i}`, () =>
          bentLeg(
            [
              [i * P, -LEAD_DEPTH, 0],
              [i * P, TOP + 0.9, 0],
            ],
            0.32,
          ),
        ),
        goldPlate(),
        `leg-${def.pins[i]!.id}`,
      ),
    );
  const header = new Kit();
  for (let i = 0; i < n; i++) {
    const s = roundedBox(P - 0.08, HEADER, P - 0.08, 0.25, 0.12);
    s.translate(i * P, 0, 0);
    header.add(moulded(0x141416, 0.5), s);
  }
  header.into(g, cache, 'usbSerial:header', 'header');

  const board = new Kit();
  modulePcb(board, { w: W, d: D, h: PCB, r: 1, colour: 0xa8232a }, { x: cx, y: HEADER, z: cz });
  for (let i = 0; i < n; i++) solderJoint(board, i * P, 0, TOP);
  // The USB socket at the far end, opening away from the header.
  usbMini(
    board,
    { len: 9.2, w: 7.7, h: 4 },
    { x: cx, y: TOP, z: cz - D / 2 + 3.8, turn: Math.PI / 2 },
  );
  // The USB-serial chip (SSOP-28) in the middle.
  gullPackage(
    board,
    { w: 10.2, d: 5.3, h: 1.6, alongX: 14, pitch: 0.65, lead: 1 },
    { x: cx, y: TOP, z: cz - 1, turn: Math.PI / 2 },
  );
  // The 3-pin voltage jumper (5V / VCC / 3V3), its cap on the Setting's pair.
  maleHeader(board, { n: 3, rows: 1, above: 5, spacer: 2.5 }, { x: cx + 5.6, y: TOP, z: cz + 6 });
  jumperCap(
    board,
    { h: 5, colour: 0x1c1c1e },
    {
      x: cx + 5.6,
      y: TOP + 2.5,
      z: cz + 6 + (threeVolt ? P / 2 : -P / 2),
      turn: Math.PI / 2,
    },
  );
  smdCrystal(board, { len: 3.2, w: 1.6, h: 0.8 }, { x: cx - 5.4, y: TOP, z: cz - 6 });
  sot23(board, { x: cx - 5.2, y: TOP, z: cz + 6 });
  chips(
    board,
    [
      [cx - 4.8, cz - 1, '0603', 'c', true],
      [cx + 4.8, cz - 1, '0603', 'c', true],
      [cx - 2.4, cz - 8.5, '0603', 'r'],
      [cx + 2.4, cz - 8.5, '0603', 'r'],
      [cx - 2.4, cz + 7.6, '0603', 'r'],
      [cx + 1, cz + 7.6, '0603', 'r'],
    ],
    TOP,
  );
  board.into(g, cache, 'usbSerial:board', 'pcb');

  // Three SMD LEDs: TX, RX and the red power LED, which lights.
  const ledAt = (i: number) => ({ x: cx - 3 + i * 3, z: cz + 3.6 });
  const leds = new Kit();
  for (let i = 0; i < 3; i++) {
    const { x, z } = ledAt(i);
    leds.add(plastic(0xf1efe8, 0.4), box(1, 0.28, 1.6), { x, y: TOP, z });
  }
  leds.into(g, cache, 'usbSerial:leds', 'pcb');
  const power = ledAt(2);
  const lens = mesh(
    cache.part('usbSerial:led-lens', () => {
      const geo = roundedBox(0.9, 0.3, 1.3, 0.12, 0.08);
      geo.translate(power.x, TOP + 0.26, power.z);
      return geo;
    }),
    lightMaterial(0x3a0a0a, 0xff2a1a, { translucent: true }),
    'light:ledPower',
  );
  g.add(lens);

  const names = def.pins.map((p) => p.name);
  const print = pcbPrint(
    'usbSerial',
    { w: W, d: D },
    { x: cx, y: TOP + 0.012, z: cz },
    (ctx, mm) => {
      const x0 = cx - W / 2;
      const z0 = cz - D / 2;
      names.forEach((name, i) => silkText(ctx, mm, name, i * P - x0, -2.4 - z0, 0.9));
      silkText(ctx, mm, 'TX', ledAt(0).x - x0, ledAt(0).z - 1.8 - z0, 0.8);
      silkText(ctx, mm, 'RX', ledAt(1).x - x0, ledAt(1).z - 1.8 - z0, 0.8);
      silkText(ctx, mm, 'PWR', ledAt(2).x - x0, ledAt(2).z - 1.8 - z0, 0.8);
      silkText(ctx, mm, '5V', cx + 8 - x0, cz + 6 - P - z0, 0.8);
      silkText(ctx, mm, '3V3', cx + 8 - x0, cz + 6 + P - z0, 0.8);
      silkText(ctx, mm, 'USB-SERIAL', cx - x0, cz + 10.5 - z0, 1.2);
      ctx.strokeStyle = SILK;
      ctx.lineWidth = mm(0.15);
      ctx.strokeRect(mm(-1.4 - x0), mm(-1.4 - z0), mm(n * P + 0.25), mm(2.8));
    },
  );
  if (print) g.add(print);
  return g;
};

export const MORE_BOARD_BUILDERS: Readonly<Record<string, Builder>> = {
  usbSerialAdapter: usbSerialAdapterBuilder,
};
