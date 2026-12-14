import {
  CatmullRomCurve3,
  Group,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import { brushed, goldPlate, moulded, nickel, plastic, tin } from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, mesh } from './helpers';
import {
  Kit,
  boardArt,
  chip,
  gullPackage,
  headerSpacers,
  hexNut,
  lotCode,
  modulePcb,
  mountingHole,
  packageMarking,
  revolveY,
  screwTerminal,
  solderJoint,
  threaded,
} from './parts';

/**
 * 3D models for the #238 temperature sensors that aren't a TO-92 or an MQ
 * module (those reuse `to92` and `sensorModule`), to the ADR-0101 bar (#317):
 * the DS18B20 waterproof probe and the MAX6675 thermocouple module with its
 * K-type probe. Generic look-alikes at their real sizes from the parts kit
 * (ADR-0080), no logos.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;

/** A smooth round cable through the points, `radial` segments round so it never looks faceted. */
function cable(points: readonly (readonly [number, number, number])[], r: number, radial = 20) {
  const curve = new CatmullRomCurve3(
    points.map(([x, y, z]) => new Vector3(x, y, z)),
    false,
    'catmullrom',
    0.3,
  );
  const segments = Math.max(24, Math.ceil(curve.getLength() / 0.6));
  return new TubeGeometry(curve, segments, r, radial, false);
}

/** A body of revolution from [radius, along] points, lying along +z from `at`. */
function alongZ(
  g: BufferGeometry,
  at: { readonly x: number; readonly y: number; readonly z: number },
): BufferGeometry {
  g.rotateX(Math.PI / 2);
  g.translate(at.x, at.y, at.z);
  return g;
}

// ---------------------------------------------------------------------------
// DS18B20 waterproof probe
// ---------------------------------------------------------------------------

/** Wire colours by Pin: black GND, yellow DQ, red VDD. */
const PROBE_WIRES: Readonly<Record<string, number>> = {
  gnd: 0x1b1b1d,
  dq: 0xe8c21a,
  vdd: 0xc62828,
};

/**
 * A DS18B20 waterproof probe: three tinned wire ends down into their Holes,
 * the PVC-insulated wires (1.4 mm) rising and bending back into the 4 mm
 * black jacket under a heat-shrink sleeve, which runs back off the board to
 * the 6 × 50 mm stainless tube: crimped twice onto the cable under its
 * heat-shrink boot, its far end closed in a rounded cap.
 */
const ds18b20: Builder = (cache, _settings, def) => {
  const g = new Group();
  const n = def.pins.length;
  const cx = ((n - 1) * P) / 2;
  const join = { x: cx, y: 7, z: -9 };
  def.pins.forEach((pin, i) => {
    const x = pin.offset.x * P;
    // The tinned end, down into the Hole: the Pin's lead.
    g.add(
      mesh(
        cache.part(`temp:ds18b20:tin:${i}`, () =>
          bentLeg(
            [
              [x, D, 0],
              [x, 2.6, 0],
            ],
            0.32,
          ),
        ),
        tin(),
        'leg',
      ),
    );
    // The insulated wire, from just above the board up and back to the jacket.
    g.add(
      mesh(
        cache.part(`temp:ds18b20:wire:${i}`, () =>
          cable(
            [
              [x, 2.2, 0],
              [x, 4.5, -0.6],
              [x + (join.x - x) * 0.5, 6.5, -4.5],
              [join.x + (i - 1) * 0.75, join.y, join.z + 0.5],
            ],
            0.7,
            16,
          ),
        ),
        plastic(PROBE_WIRES[pin.id] ?? 0x1b1b1d, 0.42),
        `wire-${pin.id}`,
      ),
    );
    // The cut insulation's end: a slightly lighter ring where the tin begins.
    g.add(
      mesh(
        cache.part(`temp:ds18b20:cut:${i}`, () => {
          const ring = revolveY(
            [
              [0.32, 0],
              [0.7, 0],
              [0.7, 0.25],
              [0.32, 0.25],
            ],
            20,
          );
          ring.translate(x, 2.0, 0);
          return ring;
        }),
        plastic(PROBE_WIRES[pin.id] ?? 0x1b1b1d, 0.6),
        'wire-end',
      ),
    );
  });
  const body = new Kit();
  // The 4 mm jacket: from the split straight back, dipping down to lie on the
  // board, so the probe takes no more room than its three Holes' width beside them.
  const end = { x: join.x, y: 2.2, z: join.z - 30 };
  body.add(
    plastic(0x141416, 0.55),
    cable(
      [
        [join.x, join.y, join.z],
        [join.x, join.y - 0.5, join.z - 8],
        [join.x, 3.4, join.z - 18],
        [end.x, end.y, end.z + 1],
        [end.x, end.y, end.z],
      ],
      2,
      32,
    ),
  );
  // Heat-shrink where the wires leave the jacket, with shrunk-down ends.
  body.add(
    plastic(0x0f0f10, 0.32),
    alongZ(
      revolveY(
        [
          [0, 0],
          [1.6, 0],
          [2.35, 0.6],
          [2.4, 1.2],
          [2.4, 4.8],
          [2.3, 5.6],
          [2.05, 6.4],
          [0, 6.4],
        ],
        32,
      ),
      { x: join.x, y: join.y, z: join.z - 6 },
    ),
  );
  // The stainless tube along −z from the cable's end: [radius, distance] from the open end.
  const tube = revolveY(
    [
      [0, 0],
      [2.7, 0],
      [3, 0.3],
      [3, 7],
      [2.82, 7.3],
      [2.82, 8.3],
      [3, 8.6],
      [3, 10.4],
      [2.82, 10.7],
      [2.82, 11.7],
      [3, 12],
      [3, 49],
      [2.85, 49.5],
      [2.45, 49.85],
      [1.6, 50],
      [0, 50],
    ],
    48,
  );
  tube.rotateX(-Math.PI / 2);
  tube.translate(end.x, end.y + 1, end.z);
  body.add(brushed(0xc9ccd0, 0.2), tube);
  // The heat-shrink boot over the tube's crimped end and the cable.
  const boot = revolveY(
    [
      [0, 0],
      [2.1, 0],
      [2.5, 0.6],
      [3.15, 3.5],
      [3.25, 5],
      [3.25, 10.2],
      [3.1, 10.8],
      [0, 10.8],
    ],
    48,
  );
  boot.rotateX(-Math.PI / 2);
  boot.translate(end.x, end.y + 1, end.z + 4.5);
  body.add(plastic(0x111113, 0.3), boot);
  body.into(g, cache, 'temp:ds18b20:body', 'body');
  return g;
};

// ---------------------------------------------------------------------------
// MAX6675 module with a K-type probe
// ---------------------------------------------------------------------------

const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;
/** The red board (mm): 15 across the header, 25 back from it. */
const MAX = { w: 15, d: 25, mask: 0xb3161d } as const;

/**
 * The red MAX6675 module, 15 × 25 mm, lying flat on its 5-pin header: the
 * SO-8 converter (marked, with its pin-1 dimple), its decoupling capacitor
 * and pull-down, two Ø3 mounting holes and a 2-way 5 mm screw terminal at the
 * far end, the copper and silkscreen under and on its mask. The K-type probe's
 * yellow (+) and red (−) leads come out of the terminal into a stainless
 * braided cable that loops round beside the board to the probe: a Ø5 sheath
 * with a rounded tip, an M6 thread and its hex nut and a crimped ferrule.
 */
const max6675: Builder = (cache, _settings, def) => {
  const g = new Group();
  const n = def.pins.length;
  const { w, d } = MAX;
  const cx = ((n - 1) * P) / 2;
  const cz = -d / 2 + 2;
  for (let i = 0; i < n; i++)
    g.add(
      mesh(
        cache.part(`temp:max6675:pin:${i}`, () =>
          bentLeg(
            [
              [i * P, D, 0],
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
  header.into(g, cache, 'temp:max6675:header', 'header');

  const board = new Kit();
  modulePcb(board, { w, d, h: PCB, r: 0.8, colour: MAX.mask }, { x: cx, y: HEADER, z: cz });
  board.add(tin(), box(1.7, 0.025, 1.7), { x: 0, y: TOP, z: 0 });
  for (let i = 0; i < n; i++) solderJoint(board, i * P, 0, TOP, 0.85);
  const holeZ = -5.2;
  for (const sx of [-1, 1]) mountingHole(board, cx + sx * (w / 2 - 2.3), holeZ, TOP, 1.5);
  // The SO-8 converter, pin 1 towards the header's GND end.
  const chipAt = { x: cx, z: -9.6 };
  gullPackage(
    board,
    { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27 },
    { x: chipAt.x, y: TOP, z: chipAt.z },
  );
  const code = lotCode('max6675');
  const chipInk = packageMarking(
    'temp:max6675:chip',
    ['MAX6675', 'ISA', `${code.date} ${code.lot}`],
    { w: 3.9, d: 2.7 },
    { x: chipAt.x + 0.25, y: TOP + 1.61, z: chipAt.z - 0.2 },
  );
  if (chipInk) g.add(chipInk);
  chip(board, '0805', 'c', { x: cx - 4.4, y: TOP, z: -10.4, turn: Math.PI / 2 });
  chip(board, '0603', 'r', { x: cx + 4.4, y: TOP, z: -10.4, turn: Math.PI / 2 });
  chip(board, '0603', 'c', { x: cx, y: TOP, z: -13.6 });
  // The 2-way terminal at the far end, its wire entries facing away.
  const tz = cz - d / 2 + 4.4;
  screwTerminal(board, 2, { x: cx, y: TOP, z: tz, turn: Math.PI });
  // Its two legs' solder joints show beside it.
  board.into(g, cache, 'temp:max6675:board', 'pcb');

  const names = def.pins.map((p) => p.name);
  const leads = [cx - 2.5, cx + 2.5];
  const print = boardArt(
    {
      key: 'temp:max6675',
      w,
      d,
      cx,
      cz,
      y: TOP,
      mask: MAX.mask,
      nets: [
        [
          [0, 0],
          [0, -2.6],
          [cx - 1.9, chipAt.z + 3.0],
        ],
        [
          [P, 0],
          [P, -3.4],
          [cx - 4.4, -9.4],
          [cx - 0.635, chipAt.z + 2.2],
        ],
        [
          [2 * P, 0],
          [2 * P, -3],
          [cx + 0.635, chipAt.z + 2.2],
        ],
        [
          [3 * P, 0],
          [3 * P, -3.4],
          [cx + 1.905, chipAt.z + 2.2],
        ],
        [
          [4 * P, 0],
          [4 * P, -3.0],
          [cx + 4.4, -9.4],
        ],
        [
          [cx - 0.635, chipAt.z - 2.2],
          [cx - 1.4, -13.6],
          [leads[0]!, tz + 1.6],
        ],
        [
          [cx + 0.635, chipAt.z - 2.2],
          [cx + 1.4, -13.6],
          [leads[1]!, tz + 1.6],
        ],
      ],
      parts: [
        [chipAt.x, chipAt.z, 7, 4.6],
        [cx, tz, 10.4, 8],
        [cx - 4.4, -10.4, 1.6, 2.4],
        [cx + 4.4, -10.4, 1.2, 2],
        [cx, -13.6, 2, 1.2],
        [cx - w / 2 + 2.3, holeZ, 4.6, 4.6],
        [cx + w / 2 - 2.3, holeZ, 4.6, 4.6],
        [cx, -2.6, n * P, 1.4],
      ],
      vias: 7,
      width: 0.25,
    },
    (pen) => {
      names.forEach((name, i) => pen.text(name, i * P, -2.6, name.length > 3 ? 0.8 : 0.9));
      pen.outline(cx, 0, n * P + 0.25, 2.8);
      pen.outline(chipAt.x, chipAt.z, 5.4, 4.3, 0.12);
      pen.ctx.fillStyle = 'rgba(244,244,240,0.95)';
      pen.ctx.beginPath();
      pen.ctx.arc(...pen.at(cx - 3.1, chipAt.z + 2.4), pen.mm(0.25), 0, Math.PI * 2);
      pen.ctx.fill();
      pen.text('U1', cx - 4.4, -7.9, 0.6);
      pen.text('C1', cx - 4.4, -12.4, 0.6);
      pen.text('R1', cx + 4.4, -12.4, 0.6);
      pen.text('MAX6675', cx, -14.9, 0.95);
      pen.text('+', cx - 6.2, tz + 1.6, 1.3);
      pen.text('−', cx + 6.2, tz + 1.6, 1.3);
    },
  );
  if (print) g.add(print);

  // The thermocouple: yellow (+) and red (−) leads out of the terminal into the braid.
  const probe = new Kit();
  const mouthZ = tz - 3.7;
  const lead0 = TOP + 1.4;
  const braidStart = { x: cx, y: 3.2, z: mouthZ - 6.5 };
  for (const [x, colour] of [
    [leads[0]!, 0xe8c21a],
    [leads[1]!, 0xc62828],
  ] as const) {
    probe.add(
      plastic(colour, 0.42),
      cable(
        [
          [x, lead0, mouthZ + 1.2],
          [x, lead0, mouthZ - 1.5],
          [x + (cx - x) * 0.4, lead0 - 0.4, mouthZ - 4],
          [cx + (x - cx) * 0.25, braidStart.y + 0.1, braidStart.z + 0.6],
        ],
        0.6,
        16,
      ),
    );
    const bare = cable(
      [
        [x, lead0, mouthZ + 3.3],
        [x, lead0, mouthZ + 1.0],
      ],
      0.3,
      12,
    );
    probe.add(tin(), bare);
  }
  // The stainless braided cable, looping round to the probe beside the board.
  const px = cx - w / 2 - 6.6;
  const py = 5;
  const backZ = -47;
  probe.add(
    brushed(0x9da2a8, 0.5),
    cable(
      [
        [braidStart.x, braidStart.y, braidStart.z],
        [cx, 2.4, braidStart.z - 6],
        [cx - 3, 1.8, backZ - 9],
        [px + 2, 2.4, backZ - 11],
        [px, 4, backZ - 6],
        [px, py, backZ - 1],
        [px, py, backZ],
      ],
      1.5,
      20,
    ),
  );
  // The braid's crimped ferrule where it meets the leads.
  probe.add(
    nickel(),
    alongZ(
      revolveY(
        [
          [0, 0],
          [1.75, 0],
          [1.9, 0.3],
          [1.9, 3.7],
          [1.75, 4],
          [0, 4],
        ],
        32,
      ),
      { x: braidStart.x, y: braidStart.y, z: braidStart.z - 2.5 },
    ),
  );
  // The probe along +z from the braid: the crimp ferrule, the M6 thread and
  // its hex nut, then the Ø5 stainless sheath to its rounded tip.
  const ferrule = revolveY(
    [
      [0, 0],
      [1.6, 0],
      [2.3, 0.6],
      [2.4, 1],
      [2.4, 2.4],
      [2.25, 2.6],
      [2.4, 2.8],
      [2.4, 4.4],
      [2.25, 4.6],
      [2.4, 4.8],
      [2.4, 6.6],
      [2.9, 7],
      [0, 7],
    ],
    40,
  );
  probe.add(brushed(0xc3c7cc, 0.28), alongZ(ferrule, { x: px, y: py, z: backZ }));
  probe.add(nickel(), alongZ(threaded(3, 12, 1, 40), { x: px, y: py, z: backZ + 7 }));
  const nut = hexNut(10, 5, 3);
  nut.rotateY(Math.PI / 6);
  probe.add(nickel(), alongZ(nut, { x: px, y: py, z: backZ + 10 }));
  const sheath = revolveY(
    [
      [0, 0],
      [2.5, 0],
      [2.5, 22],
      [2.35, 23.2],
      [1.9, 24.1],
      [1.1, 24.7],
      [0, 24.9],
    ],
    48,
  );
  probe.add(brushed(0xc9ccd0, 0.22), alongZ(sheath, { x: px, y: py, z: backZ + 19 }));
  // A seam where the sheath is swaged into the thread.
  const swage = revolveY(
    [
      [0, 0],
      [2.9, 0],
      [2.9, 0.6],
      [2.6, 1.1],
      [0, 1.1],
    ],
    40,
  );
  probe.add(moulded(0x4a4d52, 0.4), alongZ(swage, { x: px, y: py, z: backZ + 18.6 }));
  probe.into(g, cache, 'temp:max6675:probe', 'probe');
  return g;
};

const STYLES: Readonly<Record<string, Builder>> = { ds18b20, max6675 };

/** Builds the model for `def.geometry.params.style`. */
const temperatureSensorBuilder: Builder = (cache, settings, def) => {
  const style = String(def.geometry.params?.style ?? '');
  const build = STYLES[style];
  if (!build) throw new Error(`No temperature sensor model for style "${style}"`);
  return build(cache, settings, def);
};

export const TEMPERATURE_SENSOR_BUILDERS: Readonly<Record<string, Builder>> = {
  temperatureSensor: temperatureSensorBuilder,
};
