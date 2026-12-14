import { Group, type Object3D } from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import { goldPlate, moulded, plastic, tin, translucent } from '../materials';
import { headerSpacers, modulePcb, mountingHole, solderJoint } from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderY, mesh } from './helpers';
import { Kit, boardArt, chips, gullPackage, qfn, roundedBox, sot23 } from './parts';

/**
 * Procedural models for the light and colour sensor modules (#237): the
 * BH1750 light meter, the TCS34725 and TCS3200 colour sensors and the
 * APDS-9960 gesture sensor. Each is a small generic breakout board lying flat
 * on a straight header along its top edge (as the OLED module does), the
 * sensor facing up, with its pin names in silkscreen. No logos or makers'
 * names (ADR-0080).
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const HEADER = 2.5;
const PCB = 1.2;
const TOP = HEADER + PCB;

interface Style {
  /** Board size (mm): `w` along the header, `d` toward the viewer. */
  readonly w: number;
  readonly d: number;
  readonly colour: number;
  /** Mounting holes at the corners away from the header. */
  readonly holes: boolean;
  /** Adds the board's parts on its top (y = TOP), centred on (cx, cz). */
  readonly parts: (kit: Kit, cx: number, cz: number) => void;
  /** Where the sensor chip sits from the parts' centre, and its size: the Pins' traces run to it. */
  readonly sensor: readonly [number, number, number, number];
}

/** A white SMD LED: a pale body with the yellow phosphor showing in its lens. */
function whiteLed(kit: Kit, x: number, z: number, size = 3): void {
  kit.add(plastic(0xf2f1ec, 0.4), roundedBox(size, 1.3, size * 0.9, 0.15, 0.1), { x, y: TOP, z });
  const lens = cylinderY(size * 0.36, 0.06, 24);
  lens.translate(x, TOP + 1.3, z);
  kit.add(translucent(0xf3d35a, 0.85), lens);
}

/** A clear optical window on a sensor package, slightly proud of its top. */
function window(kit: Kit, x: number, y: number, z: number, r: number): void {
  const w = cylinderY(r, 0.04, 20);
  w.translate(x, y, z);
  kit.add(translucent(0x9aa6b2, 0.55), w);
}

const STYLES: Readonly<Record<string, Style>> = {
  // GY-302 style: a blue board, the tiny six-pad light sensor near the far edge.
  // GY-302: 13.9 × 18.5 mm.
  bh1750: {
    sensor: [0, 4, 3, 1.6],
    w: 13.9,
    d: 18.5,
    colour: 0x163c93,
    holes: true,
    parts(kit, cx, cz) {
      kit.add(moulded(0x101012, 0.35), box(3, 0.9, 1.6), { x: cx, y: TOP, z: cz + 4 });
      window(kit, cx, TOP + 0.9, cz + 4, 0.45);
      sot23(kit, { x: cx - 3, y: TOP, z: cz - 2 });
      chips(
        kit,
        [
          [cx + 2.5, cz - 2.5, '0603', 'r'],
          [cx + 2.5, cz - 0.8, '0603', 'r'],
          [cx + 2.5, cz + 0.9, '0603', 'c'],
          [cx - 3, cz + 1.2, '0603', 'c', true],
        ],
        TOP,
      );
    },
  },
  // A dark board with the small square colour sensor beside a white LED.
  // 20.44 × 20.28 mm.
  tcs34725: {
    sensor: [-2.2, 2, 2.4, 2],
    w: 20.44,
    d: 20.28,
    colour: 0x1d2a6b,
    holes: true,
    parts(kit, cx, cz) {
      qfn(
        kit,
        { w: 2.4, d: 2, h: 0.65, perSide: 3, pitch: 0.5 },
        { x: cx - 2.2, y: TOP, z: cz + 2 },
      );
      window(kit, cx - 2.2, TOP + 0.65, cz + 2, 0.55);
      whiteLed(kit, cx + 2.6, cz + 2);
      sot23(kit, { x: cx - 4.5, y: TOP, z: cz - 2.8 });
      sot23(kit, { x: cx + 4.5, y: TOP, z: cz - 2.8 });
      chips(
        kit,
        [
          [cx - 1.2, cz - 2.8, '0603', 'r'],
          [cx + 1.2, cz - 2.8, '0603', 'r'],
          [cx - 6.5, cz + 1.5, '0603', 'c', true],
          [cx + 6.5, cz + 1.5, '0603', 'c', true],
        ],
        TOP,
      );
    },
  },
  // A square board: the sensor chip in the middle of four white LEDs.
  // 28.4 mm square.
  tcs3200: {
    sensor: [0, 0, 4.9, 3.9],
    w: 28.4,
    d: 28.4,
    colour: 0x163c93,
    holes: true,
    parts(kit, cx, cz) {
      gullPackage(
        kit,
        { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27 },
        { x: cx, y: TOP, z: cz },
      );
      window(kit, cx, TOP + 1.62, cz, 0.9);
      for (const [dx, dz] of [
        [-6, -6],
        [6, -6],
        [-6, 6],
        [6, 6],
      ] as const)
        whiteLed(kit, cx + dx, cz + dz, 5);
      // A low black collar round the chip that keeps the LEDs' glare off it.
      for (const [w, d, x, z] of [
        [9, 0.8, 0, -4.1],
        [9, 0.8, 0, 4.1],
        [0.8, 7.4, -4.1, 0],
        [0.8, 7.4, 4.1, 0],
      ] as const)
        kit.add(moulded(0x141416, 0.6), box(w, 2.2, d), { x: cx + x, y: TOP, z: cz + z });
      chips(
        kit,
        [
          [cx - 10, cz, '0805', 'r', true],
          [cx + 10, cz, '0805', 'r', true],
          [cx, cz - 9.5, '0805', 'r'],
          [cx, cz + 9.5, '0805', 'c'],
        ],
        TOP,
      );
    },
  },
  // A purple board with the oblong dark package and its two windows (IR LED and sensors).
  // GY-9960: 20 × 15.3 mm.
  apds9960: {
    sensor: [0, 1.5, 3.94, 2.36],
    w: 20,
    d: 15.3,
    colour: 0x5b2a86,
    holes: false,
    parts(kit, cx, cz) {
      kit.add(moulded(0x0c0c0e, 0.3), roundedBox(3.94, 1.35, 2.36, 0.2, 0.1), {
        x: cx,
        y: TOP,
        z: cz + 1.5,
      });
      window(kit, cx - 0.95, TOP + 1.35, cz + 1.5, 0.55);
      window(kit, cx + 0.95, TOP + 1.35, cz + 1.5, 0.75);
      chips(
        kit,
        [
          [cx - 5, cz - 2, '0603', 'r'],
          [cx - 5, cz - 0.4, '0603', 'r'],
          [cx - 5, cz + 1.2, '0603', 'r'],
          [cx + 5, cz - 1, '0805', 'c', true],
          [cx + 5, cz + 2, '0603', 'c'],
        ],
        TOP,
      );
      // The solder jumper that joins VL to VCC.
      for (const dx of [-0.7, 0.7])
        kit.add(tin(), box(1, 0.04, 1.2), { x: cx + 7 + dx, y: TOP, z: cz + 4 });
    },
  },
};

/** One of the four modules, by `params.style` (its definition id). */
export const lightSensorModuleBuilder: Builder = (cache, _settings, def) => {
  const key = String(def.geometry.params?.style ?? def.id);
  const style = STYLES[key] ?? STYLES.bh1750!;
  const n = def.pins.length;
  const cx = ((n - 1) * P) / 2;
  const cz = style.d / 2 - 2;
  const g = new Group();

  // One straight gold pin per Pin, down into its Hole (a lead the Bench can move).
  for (let i = 0; i < n; i++)
    g.add(
      mesh(
        cache.part(`light:pin:${i}`, () =>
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
  header.into(g, cache, `light:${key}:header`, 'header');

  const board = new Kit();
  modulePcb(
    board,
    { w: style.w, d: style.d, h: PCB, r: 0.9, colour: style.colour },
    { x: cx, y: HEADER, z: cz },
  );
  for (let i = 0; i < n; i++) solderJoint(board, i * P, 0, TOP);
  if (style.holes)
    for (const sx of [-1, 1])
      mountingHole(board, cx + sx * (style.w / 2 - 2.2), cz + style.d / 2 - 2.4, TOP, 1.4);
  style.parts(board, cx, cz + 1.5);
  board.into(g, cache, `light:${key}:board`, 'pcb');

  const names = def.pins.map((p) => p.name);
  const [sx, sz, sw, sd] = style.sensor;
  const chipAt = [cx + sx, cz + 1.5 + sz] as const;
  const print = boardArt(
    {
      key: `light:${key}`,
      w: style.w,
      d: style.d,
      cx,
      cz,
      y: TOP,
      mask: style.colour,
      nets: names.map((_, i) => [
        [i * P, 0],
        [i * P, 2.9],
        [chipAt[0] + (i - (n - 1) / 2) * 0.5, chipAt[1] - sd / 2 - 0.4],
      ]),
      parts: [[chipAt[0], chipAt[1], sw + 1, sd + 1]],
      vias: Math.round((style.w * style.d) / 60),
    },
    (pen) => {
      names.forEach((name, i) => pen.text(name, i * P, 2.2, name.length > 3 ? 0.8 : 1));
      pen.outline(((n - 1) * P) / 2, 0, n * P + 0.25, 2.8);
      pen.outline(chipAt[0], chipAt[1], sw + 0.9, sd + 0.9, 0.12);
    },
  );
  if (print) g.add(print);
  return g;
};

export const LIGHT_SENSOR_BUILDERS: Readonly<Record<string, Builder>> = {
  lightSensorModule: lightSensorModuleBuilder,
};
