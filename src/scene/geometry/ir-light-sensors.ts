import {
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Shape,
  SphereGeometry,
  Vector2,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import {
  cavity,
  epoxy,
  goldPlate,
  lightMaterial,
  moulded,
  nickel,
  plastic,
  tin,
} from '../materials';
import { headerSpacers, modulePcb, mountingHole, solderJoint } from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderY, mesh } from './helpers';
import { marking } from './marking';
import {
  Kit,
  boardArt,
  chip,
  gullPackage,
  lotCode,
  packageMarking,
  qfn,
  roundedBox,
  type Net,
} from './parts';

/**
 * Procedural models for more IR and light Components (#235, ADR-0080):
 *
 * - the IR phototransistor, a 5 mm LED-style package in dark IR-filter epoxy
 *   with a flat on its collector side and a shorter collector lead;
 * - the bare reflective sensor (TCRT5000-style): a black moulded housing with
 *   a blue-tinted emitter window and a black detector window side by side,
 *   standing on its four leads across the breadboard's centre gap;
 * - the 5-channel line sensor array: a module board raised on its 12-pin
 *   header, the five reflective sensors hanging under its front edge looking
 *   down, an LM339-style comparator, a blue trimmer and five indicator LEDs
 *   (`light:ind1` … `light:ind5`, lit by the scene from the definition's lights);
 * - the VEML6070 UV breakout: a small board on a 5-pin header with the
 *   sensor's clear window, two passives and a mounting hole.
 *
 * Generic look-alikes: part numbers and silkscreen Pin names only, no logos.
 * Every Pin's lead (or header pin) is its own mesh ending down in its Hole.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;

function lathe(profile: readonly (readonly [number, number])[], segments = 40): BufferGeometry {
  return new LatheGeometry(
    profile.map(([r, y]) => new Vector2(Math.max(0, r), y)),
    segments,
  );
}

/** One straight gold header pin standing from its Hole up to `top`. */
function headerPin(cache: GeometryCache, key: string, x: number, z: number, top: number): Object3D {
  return mesh(
    cache.part(`${key}:pin:${x}:${z}:${top}`, () => {
      const g = box(0.64, top - D, 0.64);
      g.translate(x, D, z);
      return g;
    }),
    goldPlate(),
    'leg',
  );
}

// ---------------------------------------------------------------------------
// IR phototransistor
// ---------------------------------------------------------------------------

const phototransistorBuilder: Builder = (cache) => {
  const g = new Group();
  const cx = P / 2;
  const base = 4.5;
  // Near-black epoxy that passes infrared but hides the die from visible light.
  const lens = epoxy(0x16161c);
  g.add(
    mesh(
      cache.part('photo-ir:flange', () => {
        // The flat on the collector side (−x, the first Pin).
        const r = 2.9;
        const flat = 2.45;
        const angle = Math.acos(flat / r);
        const shape = new Shape();
        shape.absarc(0, 0, r, Math.PI + angle, 3 * Math.PI - angle, false);
        shape.closePath();
        const geo = new ExtrudeGeometry(shape, {
          depth: 0.8,
          bevelEnabled: true,
          bevelThickness: 0.1,
          bevelSize: 0.1,
          bevelSegments: 2,
          curveSegments: 48,
        });
        geo.rotateX(-Math.PI / 2);
        geo.translate(cx, base + 0.1, 0);
        return geo;
      }),
      lens,
      'flange',
    ),
  );
  // A 5 mm package: lens Ø5.0, flange Ø5.8, 8.6 mm from the flange's foot to the dome's top.
  const r = 2.5;
  const wall = 5.1;
  g.add(
    mesh(
      cache.part('photo-ir:body', () => {
        const geo = lathe(
          [
            [0, 0],
            [r * 0.98, 0],
            [r, 0.1],
            [r, wall],
          ],
          48,
        );
        geo.translate(cx, base + 1, 0);
        return geo;
      }),
      lens,
      'body',
    ),
  );
  g.add(
    mesh(
      cache.part('photo-ir:dome', () => {
        const geo = new SphereGeometry(r, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
        geo.translate(cx, base + 1 + wall, 0);
        return geo;
      }),
      lens,
      'dome',
    ),
  );
  // The lead frame inside: the collector's paddle carrying the die, the emitter's post.
  const inside = new Kit();
  const frameTop = base + 3.6;
  const paddle = box(1.4, frameTop - base, 0.35);
  paddle.translate(cx - 0.55, base, 0);
  const post = box(0.55, frameTop - base - 0.4, 0.35);
  post.translate(cx + 0.75, base, 0);
  inside.add(nickel(), paddle).add(nickel(), post);
  const die = box(0.6, 0.15, 0.6);
  die.translate(cx - 0.55, frameTop, 0);
  inside.add(plastic(0x2c2a35, 0.4), die);
  inside.add(
    goldPlate(),
    bentLeg(
      [
        [cx - 0.55, frameTop + 0.15, 0],
        [cx + 0.1, frameTop + 0.8, 0],
        [cx + 0.75, frameTop - 0.4, 0],
      ],
      0.035,
    ),
  );
  inside.into(g, cache, 'photo-ir:frame', 'lead-frame');
  // Collector: the shorter, straight lead; emitter: the longer one, with a knee.
  g.add(
    mesh(
      cache.part('photo-ir:collector', () =>
        bentLeg([
          [0, D, 0],
          [0, base / 2, 0],
          [0.4, base + 1, 0],
        ]),
      ),
      tin(),
      'collector',
    ),
  );
  g.add(
    mesh(
      cache.part('photo-ir:emitter', () =>
        bentLeg([
          [P, D, 0],
          [P, 1.2, 0],
          [P + 0.6, 2.2, 0],
          [P + 0.6, 2.8, 0],
          [P - 0.4, 3.6, 0],
          [P - 0.4, base + 1, 0],
        ]),
      ),
      tin(),
      'emitter',
    ),
  );
  return g;
};

// ---------------------------------------------------------------------------
// Reflective sensor (bare)
// ---------------------------------------------------------------------------

/** The bare reflective sensor's housing (mm): 10.2 long, 5.8 wide, 7 tall. */
const REFLECTIVE = { len: 10.2, w: 5.8, h: 7 } as const;

/**
 * The housing on its own, standing on y = 0 centred at the origin with its
 * length along `along` ('z' on the breadboard; 'x' under the array): the
 * detector window at −length/4, the emitter at +length/4, on its top (+y).
 */
function reflectiveHousing(kit: Kit, along: 'x' | 'z', at: { x: number; y: number; z: number }) {
  const turn = along === 'x' ? Math.PI / 2 : 0;
  const shell = moulded(0x111113, 0.6);
  kit.add(shell, roundedBox(REFLECTIVE.w, REFLECTIVE.h, REFLECTIVE.len, 0.35, 0.2), {
    ...at,
    turn,
  });
  // The dividing rib between the two windows, standing a little proud.
  kit.add(shell, box(REFLECTIVE.w - 0.6, 0.25, 0.6), {
    x: at.x,
    y: at.y + REFLECTIVE.h,
    z: at.z,
    turn,
  });
  for (const [side, hex] of [
    [-1, 0x0d0d12],
    [1, 0x3f62c8],
  ] as const) {
    const offset = (side * REFLECTIVE.len) / 4;
    const dx = along === 'x' ? offset : 0;
    const dz = along === 'z' ? offset : 0;
    const lens = cylinderY(1.55, 0.3, 32);
    lens.translate(at.x + dx, at.y + REFLECTIVE.h - 0.25, at.z + dz);
    kit.add(epoxy(hex), lens);
    const rim = cylinderY(1.85, 0.06, 32);
    rim.translate(at.x + dx, at.y + REFLECTIVE.h - 0.02, at.z + dz);
    kit.add(cavity(), rim);
    // Each window's lens, a low dome moulded in the same epoxy.
    const dome = new SphereGeometry(1.5, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    dome.scale(1, 0.32, 1);
    dome.translate(at.x + dx, at.y + REFLECTIVE.h + 0.04, at.z + dz);
    kit.add(epoxy(hex), dome);
  }
  // The mould's parting line round the housing.
  kit.add(moulded(0x0b0b0c, 0.7), box(REFLECTIVE.w + 0.02, 0.12, REFLECTIVE.len + 0.02), {
    ...at,
    y: at.y + REFLECTIVE.h * 0.42,
    turn,
  });
  return kit;
}

const tcrt5000Builder: Builder = (cache) => {
  const g = new Group();
  const cx = P / 2;
  const cz = -1.5 * P;
  const lift = 1.2;
  const body = new Kit();
  // Detector (C, E) at the near side, emitter (A, K) across the gap.
  reflectiveHousing(body, 'z', { x: cx, y: lift, z: cz });
  // The four moulded stand-off pips under the housing.
  for (const dx of [-1.8, 1.8])
    for (const dz of [-3.6, 3.6]) {
      const pip = cylinderY(0.45, lift, 16);
      pip.translate(cx + dx, 0, cz + dz);
      body.add(moulded(0x111113, 0.6), pip);
    }
  body.into(g, cache, 'tcrt5000:body', 'body');
  const lot = lotCode('TCRT5000');
  const side = packageMarking(
    'tcrt5000',
    ['TCRT5000', lot.date],
    { w: 7.6, d: 2.6 },
    { x: cx + REFLECTIVE.w / 2 + 0.01, y: lift + 3.6, z: cz },
    { facing: 'front', turn: Math.PI / 2, colour: '#8e8e92' },
  );
  if (side) g.add(side);
  const legs: [string, number, number][] = [
    ['c', 0, 0],
    ['e', P, 0],
    ['a', P, -3 * P],
    ['k', 0, -3 * P],
  ];
  for (const [name, x, z] of legs) {
    // Each lead leaves the housing's underside and steps out to its Hole.
    const fromZ = z === 0 ? cz + REFLECTIVE.len / 2 - 1.2 : cz - REFLECTIVE.len / 2 + 1.2;
    const fromX = cx + (x - cx) * 0.6;
    g.add(
      mesh(
        cache.part(`tcrt5000:leg:${name}`, () =>
          bentLeg(
            [
              [x, D, z],
              [x, 0.2, z],
              [fromX, lift + 0.3, fromZ],
            ],
            0.25,
          ),
        ),
        tin(),
        name,
      ),
    );
  }
  return g;
};

// ---------------------------------------------------------------------------
// 5-channel line sensor array
// ---------------------------------------------------------------------------

/** The array's board (mm) and how high its header lifts it, clear of the sensors under it. */
/** The 5-channel board: 96.5 × 20.3 mm. */
const ARRAY = { w: 96.5, d: 20.3, pcb: 1.6, lift: 9.5, pitch: 15, colour: 0x163c93 } as const;

/** A small blue 3362-style trimmer, standing on y at (x, z). */
function trimmer(kit: Kit, x: number, y: number, z: number) {
  const body = roundedBox(6.6, 4.4, 6.8, 0.5, 0.25);
  body.translate(x, y, z);
  kit.add(plastic(0x2a5fcf, 0.42), body);
  const rotor = lathe([
    [0, 0],
    [2.5, 0],
    [2.5, 0.7],
    [2.3, 0.9],
    [0, 0.9],
  ]);
  rotor.translate(x, y + 4.4, z);
  kit.add(plastic(0xefe6cf, 0.45), rotor);
  const slot = box(3.4, 0.1, 0.45);
  slot.rotateY(0.5);
  slot.translate(x, y + 5.25, z);
  kit.add(cavity(), slot);
}

const lineSensorArrayBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const count = def.pins.length;
  const cx = ((count - 1) * P) / 2;
  const y0 = ARRAY.lift;
  const top = y0 + ARRAY.pcb;
  // The header runs along the board's back edge; the board reaches toward the viewer.
  const pcbZ = ARRAY.d / 2 - 2.2;
  const frontZ = pcbZ + ARRAY.d / 2;
  const header = new Kit();
  headerSpacers(
    header,
    def.pins.map((_, i) => [i * P, 0] as const),
    2.5,
  );
  header.into(g, cache, 'line-array:spacer', 'header');
  for (let i = 0; i < count; i++) g.add(headerPin(cache, 'line-array', i * P, 0, top + 0.9));

  const board = new Kit();
  modulePcb(
    board,
    { w: ARRAY.w, d: ARRAY.d, h: ARRAY.pcb, r: 1.2, colour: ARRAY.colour },
    {
      x: cx,
      y: y0,
      z: pcbZ,
    },
  );
  for (let i = 0; i < count; i++) solderJoint(board, i * P, 0, top);
  for (const side of [-1, 1]) mountingHole(board, cx + side * (ARRAY.w / 2 - 3.2), pcbZ, top, 1.5);
  // The comparator (SOIC-14), its decoupling capacitor and the sensitivity trimmer.
  const chipX = cx - 13;
  const chipZ = pcbZ - 1;
  gullPackage(
    board,
    { w: 8.65, d: 3.9, h: 1.45, alongX: 7, pitch: 1.27, lead: 1 },
    { x: chipX, y: top, z: chipZ },
  );
  chip(board, '0603', 'c', { x: chipX - 7, y: top, z: chipZ, turn: Math.PI / 2 });
  trimmer(board, cx + 13, top, pcbZ - 1);
  // Per channel: the LED resistor, the pull-ups and the indicator LED's resistor.
  const channelX = (n: number) => cx + (n - 3) * ARRAY.pitch;
  for (let n = 1; n <= 5; n++) {
    const x = channelX(n);
    chip(board, '0603', 'r', { x: x - 2.4, y: top, z: frontZ - 7.2 });
    chip(board, '0603', 'r', { x: x + 2.4, y: top, z: frontZ - 7.2 });
    chip(board, '0603', 'r', { x: x + 3.6, y: top, z: frontZ - 3 });
    // The indicator LED's white body; its lens is a light of its own below.
    const ledBody = box(1.6, 0.35, 0.8);
    ledBody.translate(x, top, frontZ - 3);
    board.add(plastic(0xf4f2ec, 0.5), ledBody);
  }
  board.into(g, cache, 'line-array:board', 'pcb');
  // The five reflective sensors hang under the front edge, windows facing the floor:
  // built standing up, then turned upside down under the board (x stays, y and z flip).
  const sensors = new Kit();
  for (let n = 1; n <= 5; n++)
    reflectiveHousing(sensors, 'x', { x: channelX(n), y: 0, z: -(frontZ - 4) });
  const under = new Group();
  under.rotation.x = Math.PI;
  under.position.y = y0;
  sensors.into(under, cache, 'line-array:sensors', 'sensor');
  g.add(under);
  // The indicator LEDs: each its own light, so the scene can light them one by one.
  for (let n = 1; n <= 5; n++) {
    const led = mesh(
      cache.part(`line-array:ind:${n}`, () => {
        const lens = roundedBox(1.1, 0.3, 0.7, 0.1, 0.08);
        lens.translate(channelX(n), top + 0.35, frontZ - 3);
        return lens;
      }),
      lightMaterial(0x5a1010, 0xff2a1a, { translucent: true }),
      `light:ind${n}`,
    );
    g.add(led);
  }
  const comparatorMark = marking(
    'line-array:lm339',
    ['LM339'],
    { w: 6.5, h: 1.4 },
    { x: chipX, y: top + 1.57, z: chipZ },
    { colour: 'rgba(190,192,196,0.75)' },
  );
  if (comparatorMark) g.add(comparatorMark);
  const names = def.pins.map((pin) => pin.name);
  const print = boardArt(
    {
      key: 'line-array',
      w: ARRAY.w,
      d: ARRAY.d,
      cx,
      cz: pcbZ,
      y: top,
      mask: ARRAY.colour,
      nets: [
        // The Pins to the comparator, each channel's sensor and LED to it.
        ...names.map((_, i): Net => [
          [i * P, 0],
          [i * P, 2.8],
          [chipX + ((i % 7) - 3) * 1.27, chipZ - 2.6],
        ]),
        ...[1, 2, 3, 4, 5].map((n): Net => [
          [channelX(n) - 2.4, frontZ - 7.2],
          [channelX(n), frontZ - 4.6],
          [channelX(n), frontZ - 3],
        ]),
        ...[1, 2, 3, 4, 5].map((n): Net => [
          [channelX(n) + 2.4, frontZ - 7.2],
          [chipX + ((n % 7) - 3) * 1.27, chipZ + 2.6],
        ]),
      ],
      parts: [
        [chipX, chipZ, 10, 6],
        [cx + 13, pcbZ - 1, 7, 7],
        ...[1, 2, 3, 4, 5].map((n) => [channelX(n), frontZ - 5, 9, 5] as const),
      ],
      vias: 18,
    },
    (pen) => {
      names.forEach((name, i) => pen.text(name, i * P, 2.3, 0.85));
      pen.outline(((count - 1) * P) / 2, 0, count * P + 0.25, 2.8);
      // Each channel's number by its indicator, and a mark where its sensor looks down.
      for (let n = 1; n <= 5; n++) {
        const x = channelX(n);
        pen.text(String(n), x - 2, frontZ - 3, 1);
        pen.ctx.beginPath();
        pen.ctx.arc(...pen.at(x, frontZ - 1.2), pen.mm(0.6), 0, Math.PI * 2);
        pen.ctx.stroke();
      }
      pen.text('SENS', cx + 13, pcbZ + 4, 1);
    },
  );
  if (print) g.add(print);
  return g;
};

// ---------------------------------------------------------------------------
// VEML6070 UV breakout
// ---------------------------------------------------------------------------

/** The breakout: 14 × 13 mm. */
const UV_BOARD = { w: 14, d: 13, pcb: 1.2, header: 2.5, colour: 0x1c2b6b } as const;

const veml6070Builder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const count = def.pins.length;
  const cx = ((count - 1) * P) / 2;
  const y0 = UV_BOARD.header;
  const top = y0 + UV_BOARD.pcb;
  const pcbZ = UV_BOARD.d / 2 - 2;
  const header = new Kit();
  headerSpacers(
    header,
    def.pins.map((_, i) => [i * P, 0] as const),
    UV_BOARD.header,
  );
  header.into(g, cache, 'veml6070:spacer', 'header');
  for (let i = 0; i < count; i++) g.add(headerPin(cache, 'veml6070', i * P, 0, top + 0.9));
  const board = new Kit();
  modulePcb(
    board,
    { w: UV_BOARD.w, d: UV_BOARD.d, h: UV_BOARD.pcb, r: 1, colour: UV_BOARD.colour },
    { x: cx, y: y0, z: pcbZ },
  );
  for (let i = 0; i < count; i++) solderJoint(board, i * P, 0, top);
  mountingHole(board, cx + 4.2, pcbZ + UV_BOARD.d / 2 - 2.2, top, 1.1);
  // The sensor: a tiny moulded package with a clear window over the photodiode.
  const sensorZ = pcbZ + 1.2;
  qfn(
    board,
    { w: 2.35, d: 1.8, h: 1, perSide: 2, pitch: 0.8, body: moulded(0x2a2a2e, 0.5) },
    { x: cx, y: top, z: sensorZ },
  );
  const window = roundedBox(1.5, 0.08, 1.1, 0.2, 0.02);
  window.translate(cx, top + 1, sensorZ);
  board.add(epoxy(0xe8eef2), window);
  // Rset and the supply's decoupling capacitor.
  chip(board, '0603', 'r', { x: cx - 3.5, y: top, z: sensorZ, turn: Math.PI / 2 });
  chip(board, '0603', 'c', { x: cx + 3.5, y: top, z: sensorZ, turn: Math.PI / 2 });
  board.into(g, cache, 'veml6070:board', 'pcb');
  const names = def.pins.map((pin) => pin.name);
  const print = boardArt(
    {
      key: 'veml6070',
      w: UV_BOARD.w,
      d: UV_BOARD.d,
      cx,
      cz: pcbZ,
      y: top,
      mask: UV_BOARD.colour,
      nets: names.map((_, i): Net => [
        [i * P, 0],
        [i * P, 2.8],
        [cx + (i - (count - 1) / 2) * 0.6, sensorZ - 1.4],
      ]),
      parts: [
        [cx, sensorZ, 3.2, 2.6],
        [cx - 3.5, sensorZ, 1.2, 2],
        [cx + 3.5, sensorZ, 1.2, 2],
      ],
      vias: 4,
    },
    (pen) => {
      names.forEach((name, i) => pen.text(name, i * P, 2.2, 0.75));
      pen.outline(((count - 1) * P) / 2, 0, count * P + 0.25, 2.8);
      pen.outline(cx, sensorZ, 3.2, 2.6);
      pen.text('UV', cx - 3.6, pcbZ + UV_BOARD.d / 2 - 2.2, 1.2);
    },
  );
  if (print) g.add(print);
  return g;
};

export const IR_LIGHT_SENSOR_BUILDERS: Readonly<Record<string, Builder>> = {
  irPhototransistor: phototransistorBuilder,
  tcrt5000: tcrt5000Builder,
  lineSensorArray: lineSensorArrayBuilder,
  veml6070: veml6070Builder,
};
