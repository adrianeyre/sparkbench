import {
  CatmullRomCurve3,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Shape,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import { PITCH_MM as P, sitsOnBench, type ComponentDefinition, type Settings } from '../../model';
import {
  brushed,
  cavity,
  ceramic,
  goldPlate,
  metal,
  moulded,
  nickel,
  plastic,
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
import { LEAD_DEPTH, bentLeg, box, cylinderX, cylinderY, mesh } from './helpers';
import { Kit, chip, chips, gullPackage, qfn, roundedBox, sot23 } from './parts';

/**
 * Procedural models for the liquid, weather, sound and other sensors (#283,
 * ADR-0080, ADR-0101): breakout boards on header pins (pH, TDS and turbidity
 * boards, the microphone modules, the OV7670 camera and the Geiger counter),
 * parts on a cable whose wires end in tinned leads (the anemometer, wind
 * vane, rain gauge and fingerprint reader), and the bare electret capsule on
 * its two leads. Generic look-alikes: pin names and generic legends in
 * silkscreen, no logos or makers' names (ADR-0065).
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const HEADER = 2.5;
/** Where a Wire meets a Bench Component's pin (household.ts's TERMINAL_HEIGHT). */
const BENCH_TERMINAL_TOP = 6;

/** A smooth round tube through `points` (a cable, a wire). */
function tube(
  points: readonly (readonly [number, number, number])[],
  r: number,
  segments = 48,
  radial = 16,
): BufferGeometry {
  const curve = new CatmullRomCurve3(
    points.map(([x, y, z]) => new Vector3(x, y, z)),
    false,
    'centripetal',
  );
  return new TubeGeometry(curve, segments, r, radial, false);
}

/** A lathe profile turned about y, standing on y = 0. */
function lathe(points: readonly (readonly [number, number])[], segments = 64): BufferGeometry {
  return new LatheGeometry(
    points.map(([r, y]) => new Vector2(r, y)),
    segments,
  );
}

/** A lathe profile laid along +x (its y axis turned onto x). */
function latheX(points: readonly (readonly [number, number])[], segments = 48): BufferGeometry {
  const g = lathe(points, segments);
  g.rotateZ(-Math.PI / 2);
  return g;
}

/** A blue cermet trimmer: a square body, a white rotor and its cross slot. */
function trimmer(kit: Kit, x: number, y: number, z: number, size = 6.6): void {
  kit.add(plastic(0x2a5fc4, 0.45), roundedBox(size, size * 0.64, size, 0.5, 0.3), { x, y, z });
  const top = y + size * 0.64;
  kit.add(plastic(0xf2f2ee, 0.4), cylinderY(size * 0.36, 0.7, 40), { x, y: top, z });
  for (const turn of [0, Math.PI / 2])
    kit.add(cavity(), box(size * 0.5, 0.1, 0.55), { x, y: top + 0.65, z, turn });
}

/** A small SMD trimmer (3 mm): a white body with a dark rotor slot. */
function smdTrimmer(kit: Kit, x: number, y: number, z: number): void {
  kit.add(plastic(0xece8dc, 0.45), roundedBox(3.2, 1.2, 3.6, 0.3, 0.15), { x, y, z });
  kit.add(plastic(0x2a5fc4, 0.4), cylinderY(1.1, 0.5, 32), { x, y: y + 1.2, z });
  kit.add(cavity(), box(1.6, 0.06, 0.35), { x, y: y + 1.7, z, turn: 0.6 });
}

/** A clear-lens SMD LED (0603). */
function smdLed(kit: Kit, x: number, y: number, z: number, lens: number): void {
  chip(kit, '0603', 'c', { x, y, z });
  const g = roundedBox(0.95, 0.35, 0.78, 0.1, 0.08);
  g.translate(x, y + 0.43, z);
  kit.add(translucent(lens, 0.85), g);
}

/** An electret capsule standing on y: an aluminium can with a black felt face. */
function capsule(kit: Kit, x: number, y: number, z: number, r = 4.85, h = 6.7): void {
  kit.add(
    brushed(0xc9ccd0, 0.3),
    lathe([
      [0, 0],
      [r - 0.15, 0],
      [r, 0.15],
      [r, h - 0.35],
      [r - 0.3, h],
      [r - 0.6, h],
      [r - 0.6, h - 0.1],
      [0, h - 0.1],
    ]),
    { x, y, z },
  );
  kit.add(plastic(0x121214, 0.95), cylinderY(r - 0.6, 0.06, 64), { x, y: y + h - 0.12, z });
}

/** A two-pole electrolytic capacitor standing on the board. */
function electrolytic(kit: Kit, x: number, y: number, z: number, r: number, h: number): void {
  kit.add(
    plastic(0x1f2a5a, 0.4),
    lathe([
      [0, 0],
      [r - 0.2, 0],
      [r, 0.3],
      [r, h - 0.4],
      [r - 0.25, h],
      [0, h],
    ]),
    { x, y, z },
  );
  kit.add(brushed(0xb9bec4, 0.3), cylinderY(r - 0.35, 0.04, 40), { x, y: y + h, z });
}

// ---- Boards on header pins ---------------------------------------------------------------

interface BoardSpec {
  readonly w: number;
  readonly d: number;
  readonly colour: number;
  readonly h?: number;
  /** Board corner radius. */
  readonly r?: number;
  /** Where the board's centre sits (default: over the pins, reaching to +z). */
  readonly cx?: number;
  readonly cz?: number;
  readonly legend?: string;
  readonly holes?: boolean;
}

/**
 * Header pins into every Pin's Hole (from the Pin's offset, so two rows
 * work), spacers, the board, joints and the pin names in silkscreen.
 */
function headerBoard(
  cache: GeometryCache,
  def: ComponentDefinition,
  key: string,
  board: BoardSpec,
  parts: (kit: Kit, top: number, cx: number, cz: number) => void,
  extraPrint?: (
    ctx: CanvasRenderingContext2D,
    mm: (v: number) => number,
    x0: number,
    z0: number,
  ) => void,
): Group {
  const spots = def.pins.map((p) => [p.offset.x * P, p.offset.z * P] as const);
  const xs = spots.map(([x]) => x);
  const zs = spots.map(([, z]) => z);
  const pcbH = board.h ?? 1.2;
  const top = HEADER + pcbH;
  const bench = sitsOnBench(def);
  const cx = board.cx ?? (Math.min(...xs) + Math.max(...xs)) / 2;
  const cz = board.cz ?? Math.min(...zs) + board.d / 2 - 2;
  const g = new Group();
  spots.forEach(([x, z], i) =>
    g.add(
      mesh(
        cache.part(`more:pin:${x}:${z}:${top}:${bench}`, () =>
          bentLeg(
            // A Bench part's pins stand from the Bench up to where its Wires meet them.
            bench
              ? [
                  [x, 0, z],
                  [x, BENCH_TERMINAL_TOP, z],
                ]
              : [
                  [x, -LEAD_DEPTH, z],
                  [x, top + 0.9, z],
                ],
            0.32,
          ),
        ),
        goldPlate(),
        // A Bench part's pin is a terminal a Wire clips to, not a lead into a Hole.
        bench ? `terminal:${def.pins[i]!.id}` : `leg:${i}`,
      ),
    ),
  );
  const header = new Kit();
  headerSpacers(header, spots, HEADER);
  header.into(g, cache, `more:${key}:header`, 'header');

  const kit = new Kit();
  modulePcb(
    kit,
    { w: board.w, d: board.d, h: pcbH, r: board.r ?? 0.9, colour: board.colour },
    {
      x: cx,
      y: HEADER,
      z: cz,
    },
  );
  for (const [x, z] of spots) solderJoint(kit, x, z, top);
  if (board.holes)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        mountingHole(kit, cx + sx * (board.w / 2 - 2.4), cz + sz * (board.d / 2 - 2.4), top, 1.5);
  parts(kit, top, cx, cz);
  kit.into(g, cache, `more:${key}:board`, 'pcb');

  const print = pcbPrint(
    `more:${key}`,
    { w: board.w, d: board.d },
    { x: cx, y: top + 0.012, z: cz },
    (ctx, mm) => {
      const x0 = cx - board.w / 2;
      const z0 = cz - board.d / 2;
      // Copper traces under the mask from each pad into the board.
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = mm(0.3);
      spots.forEach(([x, z], i) => {
        ctx.beginPath();
        ctx.moveTo(mm(x - x0), mm(z + 1 - z0));
        ctx.lineTo(mm(x - x0), mm(z + 3.4 - z0));
        ctx.lineTo(mm(cx - x0 + (i - (spots.length - 1) / 2) * 0.8), mm(cz - z0));
        ctx.stroke();
      });
      // Vias along the traces.
      ctx.fillStyle = 'rgba(210,190,120,0.55)';
      spots.forEach(([x, z], i) => {
        if (i % 2) return;
        ctx.beginPath();
        ctx.arc(mm(x - x0), mm(z + 3.4 - z0), mm(0.3), 0, Math.PI * 2);
        ctx.fill();
      });
      const front = Math.max(...zs);
      def.pins.forEach((p, i) => {
        const [x, z] = spots[i]!;
        const back = z < front - 0.1;
        const label = back ? front + 3.4 : front + 2.2;
        silkText(ctx, mm, p.name, x - x0, label - z0, p.name.length > 3 ? 0.62 : 0.85);
      });
      ctx.strokeStyle = SILK;
      ctx.lineWidth = mm(0.15);
      const minX = Math.min(...xs);
      const minZ = Math.min(...zs);
      ctx.strokeRect(
        mm(minX - 1.4 - x0),
        mm(minZ - 1.4 - z0),
        mm(Math.max(...xs) - minX + 2.8),
        mm(front - minZ + 2.8),
      );
      // Pin 1's square mark.
      ctx.fillStyle = SILK;
      ctx.fillRect(mm(spots[0]![0] - 1.9 - x0), mm(spots[0]![1] - 0.4 - z0), mm(0.4), mm(0.8));
      if (board.legend) silkText(ctx, mm, board.legend, board.w / 2, board.d - 2, 1.4);
      extraPrint?.(ctx, mm, x0, z0);
    },
  );
  if (print) g.add(print);
  return g;
}

// ---- Leads and cables ---------------------------------------------------------------------

/**
 * Tinned leads down into each Pin's Hole and the coloured wires from them
 * gathering at `join`, where a cable starts.
 */
function wireLeads(
  cache: GeometryCache,
  g: Group,
  def: ComponentDefinition,
  key: string,
  colours: readonly number[],
  join: readonly [number, number, number],
): void {
  const n = def.pins.length;
  def.pins.forEach((p, i) => {
    const x = p.offset.x * P;
    const z = p.offset.z * P;
    g.add(
      mesh(
        cache.part(`more:${key}:lead:${i}`, () =>
          bentLeg(
            [
              [x, -LEAD_DEPTH, z],
              [x, 2.4, z],
            ],
            0.3,
          ),
        ),
        tin(),
        `leg:${i}`,
      ),
    );
    g.add(
      mesh(
        cache.part(`more:${key}:wire:${i}`, () =>
          tube(
            [
              [x, 2.2, z],
              [x, 5, z - 0.6],
              [(x + join[0]) / 2, join[1] - 0.6, (z + join[2]) / 2 - 1.5],
              [join[0] + (i - (n - 1) / 2) * 0.8, join[1], join[2] + 0.5],
            ],
            0.55,
            32,
            12,
          ),
        ),
        plastic(colours[i % colours.length] ?? 0x1a1a1c, 0.45),
        'wire',
      ),
    );
  });
}

/** A cable's jacket from the wires' join along `points`. */
function cable(kit: Kit, points: readonly (readonly [number, number, number])[], r = 1.9): void {
  kit.add(plastic(0x141416, 0.5), tube(points, r, 64));
}

// ---- pH, TDS and turbidity ----------------------------------------------------------------

/** A panel BNC socket lying along +z: the nickel body, bayonet studs and its gold centre. */
function bnc(kit: Kit, x: number, y: number, z: number): void {
  const body = cylinderX(4.8, 3, 48);
  body.rotateY(Math.PI / 2);
  body.translate(x, y + 5, z - 1.5);
  kit.add(nickel(), body);
  kit.add(nickel(), roundedBox(11, 3, 9, 0.6, 0.3), { x, y, z: z - 4.5 });
  const barrel = latheX([
    [0, 0],
    [4.8, 0],
    [4.8, 0.6],
    [4.1, 0.6],
    [4.1, 9],
    [3.4, 9.4],
    [3.4, 9.6],
    [0, 9.6],
  ]);
  barrel.rotateY(-Math.PI / 2);
  barrel.translate(x, y + 5, z);
  kit.add(nickel(), barrel);
  for (const s of [-1, 1]) {
    const stud = cylinderX(0.6, 1.4, 16);
    stud.translate(x + s * 4.6, y + 5, z + 6.5);
    kit.add(nickel(), stud);
  }
  const bore = cylinderX(2.9, 0.06, 32);
  bore.rotateY(Math.PI / 2);
  bore.translate(x, y + 5, z + 9.62);
  kit.add(plastic(0xf1eee4, 0.5), bore);
  const pinHole = cylinderX(0.6, 0.1, 16);
  pinHole.rotateY(Math.PI / 2);
  pinHole.translate(x, y + 5, z + 9.66);
  kit.add(goldPlate(), pinHole);
}

/** The pH electrode: a black body lying along +x, its glass bulb and the cable from its cap. */
function phProbe(kit: Kit, x: number, y: number, z: number): void {
  const r = 6;
  const body = latheX(
    [
      [0, 0],
      [3, 0],
      [3, 6],
      [r, 8],
      [r, 70],
      [4.6, 72],
      [4.6, 78],
      [0, 78],
    ],
    48,
  );
  body.translate(x, y + r, z);
  kit.add(plastic(0x16171a, 0.42), body);
  // The guard and the glass bulb at the far end.
  const guard = latheX(
    [
      [4.6, 0],
      [5, 0],
      [5, 12],
      [4.6, 12],
    ],
    48,
  );
  guard.translate(x + 78, y + r, z);
  kit.add(translucent(0xd8e4ea, 0.45), guard);
  // A round-ended glass bulb, 3.2 mm across, inside the guard.
  const bulbPts: [number, number][] = [
    [0, 0],
    [3.2, 0],
  ];
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * (Math.PI / 2);
    bulbPts.push([3.2 * Math.cos(a), 6 + 3.2 * Math.sin(a)]);
  }
  const bulb = latheX(bulbPts, 48);
  bulb.translate(x + 78, y + r, z);
  kit.add(translucent(0xeef4f6, 0.55), bulb);
  // The label band.
  const band = cylinderX(r + 0.05, 20, 48);
  band.translate(x + 40, y + r, z);
  kit.add(plastic(0xe8e4d8, 0.6), band);
}

const phBuilder: Builder = (cache, _s, def) => {
  const g = headerBoard(
    cache,
    def,
    'ph',
    { w: 42, d: 32, colour: 0x1e4fa6, holes: true, legend: 'pH' },
    (kit, top, cx, cz) => {
      bnc(kit, cx - 8, top, cz + 10);
      gullPackage(
        kit,
        { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27 },
        { x: cx + 5, y: top, z: cz - 2 },
      );
      trimmer(kit, cx + 12, top, cz + 6);
      trimmer(kit, cx + 12, top, cz - 4);
      smdLed(kit, cx - 15, top, cz - 8, 0xff5a4a);
      smdLed(kit, cx - 15, top, cz - 5.5, 0x5aff6a);
      sot23(kit, { x: cx + 5, y: top, z: cz + 5 });
      chips(
        kit,
        [
          [cx, cz - 6, '0603', 'r'],
          [cx + 2, cz - 6, '0603', 'r'],
          [cx + 4, cz - 7, '0603', 'c', true],
          [cx + 9, cz - 9, '0603', 'r'],
          [cx - 2, cz + 2, '0805', 'c', true],
          [cx + 1, cz + 8, '0603', 'r', true],
          [cx + 7, cz + 11, '0603', 'c'],
        ],
        top,
      );
    },
    (ctx, mm, x0, z0) => {
      const cx = 2.5 * P;
      const cz = 14;
      silkText(ctx, mm, 'OFFSET', cx + 12 - x0, cz + 10.5 - z0, 0.8);
      silkText(ctx, mm, 'LIMIT', cx + 12 - x0, cz - 8.5 - z0, 0.8);
      silkText(ctx, mm, 'PWR', cx - 15 - x0 + 2.8, cz - 8 - z0, 0.7);
      silkText(ctx, mm, 'D', cx - 15 - x0 + 2.4, cz - 5.5 - z0, 0.7);
    },
  );
  // The probe's cable from the BNC plug to the electrode lying beside the board.
  const kit = new Kit();
  const cx = 2.5 * P;
  const plug = latheX([
    [0, 0],
    [5.2, 0],
    [5.2, 10],
    [3, 13],
    [2.2, 18],
    [0, 18],
  ]);
  plug.rotateY(-Math.PI / 2);
  plug.translate(cx - 8, HEADER + 1.2 + 5, 14 + 10 + 9.6);
  kit.add(nickel(), plug);
  cable(
    kit,
    [
      [cx - 8, HEADER + 6, 14 + 10 + 27],
      [cx - 8, 4, 14 + 10 + 40],
      [cx + 5, 2.4, 70],
      [cx + 24, 2, 74],
    ],
    1.8,
  );
  phProbe(kit, cx + 24, 0, 74);
  kit.into(g, cache, 'more:ph:probe', 'probe');
  return g;
};

/** A small board with a JST socket for the probe, its AC drive chips and a 3-pin header. */
const tdsBuilder: Builder = (cache, _s, def) => {
  const g = headerBoard(
    cache,
    def,
    'tds',
    { w: 22, d: 30, colour: 0x1b3f8f, holes: false, legend: 'TDS' },
    (kit, top, cx, cz) => {
      // The probe's two-way socket.
      kit.add(plastic(0xf1eee4, 0.45), roundedBox(7, 5.5, 5.8, 0.3, 0.15), {
        x: cx,
        y: top,
        z: cz + 10,
      });
      for (const dx of [-1, 1])
        kit.add(cavity(), box(1.6, 4, 0.05), { x: cx + dx * 1.25, y: top + 1, z: cz + 12.9 });
      gullPackage(
        kit,
        { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27 },
        { x: cx - 3, y: top, z: cz },
      );
      sot23(kit, { x: cx + 5, y: top, z: cz + 1 });
      smdLed(kit, cx + 6, top, cz - 6, 0x6aa0ff);
      chips(
        kit,
        [
          [cx - 6, cz - 6, '0603', 'r'],
          [cx - 3, cz - 6, '0603', 'c'],
          [cx + 2, cz - 5, '0603', 'r', true],
          [cx + 5, cz + 5, '0603', 'c'],
          [cx - 7, cz + 5, '0805', 'c', true],
        ],
        top,
      );
    },
  );
  const kit = new Kit();
  const cx = P;
  const top = HEADER + 1.2;
  // The probe: a black waterproof body with two steel pins out of its end.
  cable(
    kit,
    [
      [cx, top + 2.5, 13 + 13],
      [cx, 3, 13 + 22],
      [cx + 6, 3, 13 + 32],
      [cx + 6, 5, 13 + 40],
    ],
    1.5,
  );
  const body = latheX([
    [0, 0],
    [3, 0],
    [5, 3],
    [5, 30],
    [4.6, 31],
    [0, 31],
  ]);
  body.rotateY(-Math.PI / 2);
  body.translate(cx + 6, 5, 13 + 39);
  kit.add(plastic(0x161618, 0.4), body);
  for (const dx of [-1.6, 1.6]) {
    const pin = cylinderX(0.45, 8, 20);
    pin.rotateY(Math.PI / 2);
    pin.translate(cx + 6 + dx, 5, 13 + 39 + 31 + 4);
    kit.add(brushed(0xc6c9cd, 0.25), pin);
  }
  kit.into(g, cache, 'more:tds:probe', 'probe');
  return g;
};

/** The turbidity probe standing beside its adapter board. */
const turbidityBuilder: Builder = (cache, _s, def) => {
  const g = headerBoard(
    cache,
    def,
    'turbidity',
    { w: 20, d: 26, colour: 0x1b3f8f, holes: false, legend: 'NTU' },
    (kit, top, cx, cz) => {
      kit.add(plastic(0xf1eee4, 0.45), roundedBox(7.5, 5.5, 5.8, 0.3, 0.15), {
        x: cx,
        y: top,
        z: cz + 8,
      });
      gullPackage(
        kit,
        { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27 },
        { x: cx - 3, y: top, z: cz - 1 },
      );
      // The analog / digital slide switch.
      kit.add(moulded(0x1a1a1c, 0.5), roundedBox(6.5, 2.2, 3, 0.2, 0.1), {
        x: cx + 4.5,
        y: top,
        z: cz + 2.5,
      });
      kit.add(plastic(0xf2f2ee, 0.4), box(1.4, 1, 1.4), { x: cx + 3, y: top + 2.2, z: cz + 2.5 });
      smdTrimmer(kit, cx + 5, top, cz - 4);
      chips(
        kit,
        [
          [cx - 6, cz - 6, '0603', 'r'],
          [cx - 3, cz - 6, '0603', 'c'],
          [cx + 1, cz - 6, '0603', 'r', true],
          [cx - 6, cz + 4, '0805', 'c', true],
        ],
        top,
      );
    },
  );
  const kit = new Kit();
  const cx = P;
  const px = cx + 28;
  const pz = 20;
  cable(
    kit,
    [
      [cx, HEADER + 1.2 + 2.5, 22],
      [cx, 3, 30],
      [px - 6, 6, pz + 14],
      [px, 40, pz + 4],
      [px, 44, pz],
    ],
    1.5,
  );
  // The clear lower body with its gap between the two prongs, the dark cap above.
  for (const s of [-1, 1])
    kit.add(translucent(0xdfe9ee, 0.55), roundedBox(28, 16, 11, 3, 0.8), {
      x: px,
      y: 0,
      z: pz + s * 8.5,
    });
  kit.add(translucent(0xdfe9ee, 0.55), roundedBox(28, 8, 28, 4, 0.8), { x: px, y: 14, z: pz });
  kit.add(
    plastic(0x1a1b1e, 0.45),
    lathe([
      [0, 0],
      [15.5, 0],
      [15.5, 16],
      [14.5, 18],
      [3, 18],
      [2.5, 22],
      [0, 22],
    ]),
    { x: px, y: 22, z: pz },
  );
  // The IR LED and phototransistor facing across the gap.
  for (const s of [-1, 1])
    kit.add(epoxyLens(), cylinderY(1.5, 0.6, 24), { x: px, y: 8, z: pz + s * 3 });
  kit.into(g, cache, 'more:turbidity:probe', 'probe');
  return g;
};

const epoxyLens = () => translucent(0xbfc8ff, 0.7);

// ---- Weather: anemometer, wind vane, rain gauge ------------------------------------------

/** Where a weather sensor's cable reaches its housing, away from the leads (−z). */
const WEATHER_Z = -40;

/** The two tinned leads, black and green wires and the cable to a weather sensor at (x, z). */
function weatherCable(
  cache: GeometryCache,
  g: Group,
  def: ComponentDefinition,
  key: string,
  kit: Kit,
  x: number,
  z: number,
): void {
  wireLeads(cache, g, def, key, [0xc4252a, 0x2a8a3c], [P / 2, 8, -7]);
  cable(
    kit,
    [
      [P / 2, 8, -7],
      [P / 2, 6, -14],
      [x, 3, z + 14],
      [x, 4, z + 6],
    ],
    1.6,
  );
}

/** A housing: a white moulded cylinder with a grey cap and the spindle's bearing. */
function housing(kit: Kit, x: number, z: number, r: number, h: number): number {
  kit.add(
    plastic(0xeeece6, 0.5),
    lathe([
      [0, 0],
      [r, 0],
      [r, h - 1],
      [r - 1, h],
      [0, h],
    ]),
    { x, y: 0, z },
  );
  kit.add(
    plastic(0x8e9298, 0.45),
    lathe([
      [0, 0],
      [3, 0],
      [3, 3],
      [2.2, 4],
      [0, 4],
    ]),
    { x, y: h, z },
  );
  return h + 4;
}

const anemometerBuilder: Builder = (cache, _s, def) => {
  const g = new Group();
  const kit = new Kit();
  const x = P / 2;
  const z = WEATHER_Z;
  weatherCable(cache, g, def, 'anemometer', kit, x, z);
  const top = housing(kit, x, z, 12, 22);
  const spindle = cylinderY(1.6, 10, 24);
  kit.add(brushed(0xc4c8cd, 0.3), spindle, { x, y: top, z });
  const hubY = top + 10;
  kit.add(
    plastic(0xeeece6, 0.5),
    lathe([
      [0, 0],
      [5, 0],
      [5, 4],
      [3, 6],
      [0, 6],
    ]),
    { x, y: hubY, z },
  );
  // Three arms with a hemispherical cup at each end, mouths all facing round one way.
  const cupPts: [number, number][] = [];
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * (Math.PI / 2);
    cupPts.push([0.2 + 8 * Math.sin(a), 8 - 8 * Math.cos(a)]);
  }
  cupPts.push([7.6, 8]);
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2;
    const arm = cylinderX(0.9, 28, 16);
    arm.translate(14 + 5, 0, 0);
    arm.rotateY(a);
    arm.translate(x, hubY + 3, z);
    kit.add(plastic(0xeeece6, 0.5), arm);
    const cup = lathe(cupPts, 48);
    // Mouth facing sideways (along the tangent).
    cup.rotateX(Math.PI / 2);
    cup.translate(33, 3, 0);
    cup.rotateY(a);
    cup.translate(x, hubY, z);
    kit.add(plastic(0xeeece6, 0.5), cup);
  }
  kit.into(g, cache, 'more:anemometer:body', 'body');
  return g;
};

const windVaneBuilder: Builder = (cache, _s, def) => {
  const g = new Group();
  const kit = new Kit();
  const x = P / 2;
  const z = WEATHER_Z;
  weatherCable(cache, g, def, 'windVane', kit, x, z);
  const top = housing(kit, x, z, 11, 20);
  kit.add(brushed(0xc4c8cd, 0.3), cylinderY(1.6, 8, 24), { x, y: top, z });
  const armY = top + 8;
  kit.add(
    plastic(0xeeece6, 0.5),
    lathe([
      [0, 0],
      [4, 0],
      [4, 5],
      [0, 6],
    ]),
    { x, y: armY, z },
  );
  // The arm along x: an arrowhead one way, the broad tail fin the other.
  const arm = cylinderX(1.2, 70, 20);
  arm.translate(x + 5, armY + 3, z);
  kit.add(plastic(0xeeece6, 0.5), arm);
  const head = new Shape();
  head.moveTo(0, -5);
  head.lineTo(10, 0);
  head.lineTo(0, 5);
  head.lineTo(2, 0);
  head.closePath();
  const headGeo = new ExtrudeGeometry(head, {
    depth: 1.6,
    bevelEnabled: true,
    bevelSize: 0.3,
    bevelThickness: 0.3,
    bevelSegments: 2,
  });
  headGeo.rotateX(-Math.PI / 2);
  headGeo.translate(x + 38, armY + 2.2, z);
  kit.add(plastic(0xeeece6, 0.5), headGeo);
  const fin = new Shape();
  fin.moveTo(0, 0);
  fin.lineTo(-26, 0);
  fin.lineTo(-30, 18);
  fin.lineTo(-8, 8);
  fin.closePath();
  const finGeo = new ExtrudeGeometry(fin, {
    depth: 1.4,
    bevelEnabled: true,
    bevelSize: 0.3,
    bevelThickness: 0.3,
    bevelSegments: 2,
  });
  finGeo.translate(x - 22, armY + 1, z - 0.7);
  kit.add(plastic(0xeeece6, 0.5), finGeo);
  // Compass letters moulded round the housing's foot.
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2;
    const tab = roundedBox(3, 1.2, 4, 0.4, 0.2);
    tab.translate(0, 0, 13);
    tab.rotateY(a);
    tab.translate(x, 0, z);
    kit.add(plastic(0x8e9298, 0.45), tab);
  }
  kit.into(g, cache, 'more:windVane:body', 'body');
  return g;
};

const rainGaugeBuilder: Builder = (cache, _s, def) => {
  const g = new Group();
  const kit = new Kit();
  const x = P / 2 + 10;
  const z = WEATHER_Z - 20;
  weatherCable(cache, g, def, 'rainGauge', kit, x, z + 22);
  const white = plastic(0xeeece6, 0.5);
  // The base with the seesaw inside, then the funnel collector on top.
  kit.add(white, roundedBox(64, 30, 44, 4, 1), { x, y: 0, z });
  kit.add(
    white,
    lathe([
      [26, 0],
      [27, 0],
      [27, 18],
      [26.2, 18.5],
      [25.4, 18],
      [25.4, 4],
      [3, 0.5],
      [3, 0],
    ]),
    { x, y: 30, z },
  );
  // The funnel's drain hole and the mounting arm.
  kit.add(cavity(), cylinderY(2.6, 0.05, 32), { x, y: 30.6, z });
  kit.add(plastic(0x8e9298, 0.45), roundedBox(60, 6, 8, 1, 0.5), { x: x - 36, y: 4, z });
  for (const dx of [-14, 14])
    kit.add(cavity(), cylinderY(1.5, 0.05, 24), { x: x + dx, y: 30, z: z + 18 });
  kit.into(g, cache, 'more:rainGauge:body', 'body');
  return g;
};

// ---- Microphones ------------------------------------------------------------------------

const max4466Builder: Builder = (cache, _s, def) =>
  headerBoard(
    cache,
    def,
    'max4466',
    { w: 14, d: 20, colour: 0x2b2a6b, holes: false, legend: 'MIC' },
    (kit, top, cx, cz) => {
      capsule(kit, cx, top, cz + 4.5);
      sot23(kit, { x: cx - 3.6, y: top, z: cz - 5.5 });
      smdTrimmer(kit, cx + 3.6, top, cz - 5.5);
      chips(
        kit,
        [
          [cx - 5, cz - 2, '0603', 'r', true],
          [cx + 5.5, cz - 1.5, '0603', 'c', true],
          [cx, cz - 2.2, '0603', 'r'],
          [cx, cz - 7.2, '0603', 'c'],
        ],
        top,
      );
    },
    (ctx, mm, x0, z0) => silkText(ctx, mm, 'GAIN', P + 3.6 - x0, 8 - 5.5 + 2.6 - z0, 0.7),
  );

const max9814Builder: Builder = (cache, _s, def) =>
  headerBoard(
    cache,
    def,
    'max9814',
    { w: 15, d: 25, colour: 0x5b2a86, holes: false, legend: 'AGC MIC' },
    (kit, top, cx, cz) => {
      capsule(kit, cx, top, cz + 6.5);
      qfn(kit, { w: 3, d: 3, h: 0.8, perSide: 4, pitch: 0.65 }, { x: cx, y: top, z: cz - 3 });
      chips(
        kit,
        [
          [cx - 4.5, cz - 4, '0603', 'c', true],
          [cx + 4.5, cz - 4, '0603', 'c', true],
          [cx - 4.5, cz, '0805', 'c', true],
          [cx + 4.5, cz, '0603', 'r', true],
          [cx, cz - 7.5, '0603', 'r'],
          [cx, cz + 0.5, '0603', 'c'],
        ],
        top,
      );
    },
  );

const inmp441Builder: Builder = (cache, _s, def) =>
  headerBoard(
    cache,
    def,
    'inmp441',
    { w: 14, d: 14, r: 6.99, colour: 0x1b3f8f, cz: 5.2 },
    (kit, top, cx, cz) => {
      // The MEMS can (its sound port faces down, through the board) and two capacitors.
      kit.add(ceramic(0xd9d2c0), roundedBox(4, 0.3, 3, 0.15, 0.05), { x: cx, y: top, z: cz + 1 });
      kit.add(brushed(0xc9ccd0, 0.28), roundedBox(3.8, 0.85, 2.8, 0.3, 0.1), {
        x: cx,
        y: top + 0.3,
        z: cz + 1,
      });
      kit.add(cavity(), cylinderY(0.45, 0.03, 24), { x: cx, y: top, z: cz + 3.6 });
      chips(
        kit,
        [
          [cx - 3.5, cz + 1, '0402', 'c', true],
          [cx + 3.5, cz + 1, '0603', 'r', true],
        ],
        top,
      );
    },
  );

/** A bare capsule standing on its two leads. */
const electretBuilder: Builder = (cache, _s, def) => {
  const g = new Group();
  const y = 3;
  def.pins.forEach((p, i) =>
    g.add(
      mesh(
        cache.part(`more:electret:lead:${i}`, () =>
          bentLeg(
            [
              [p.offset.x * P, -LEAD_DEPTH, 0],
              [p.offset.x * P, y + 0.2, 0],
            ],
            0.3,
          ),
        ),
        tin(),
        `leg:${i}`,
      ),
    ),
  );
  const kit = new Kit();
  const cx = P / 2;
  capsule(kit, cx, y, 0);
  // The base: the pale PCB disc with its two solder pads, − joined to the can by a trace.
  kit.add(fibreglass2(), cylinderY(4.5, 0.25, 64), { x: cx, y: y - 0.25, z: 0 });
  for (const p of def.pins)
    kit.add(tin(), cylinderY(0.8, 0.12, 20), { x: p.offset.x * P, y: y - 0.37, z: 0 });
  kit.add(tin(), box(0.5, 0.08, 3.2), { x: P, y: y - 0.33, z: -1.6 });
  kit.into(g, cache, 'more:electret:body', 'body');
  return g;
};

const fibreglass2 = () => plastic(0xcbb878, 0.6);

// ---- Fingerprint reader -----------------------------------------------------------------

const fingerprintBuilder: Builder = (cache, _s, def) => {
  const g = new Group();
  const kit = new Kit();
  const n = def.pins.length;
  const join: [number, number, number] = [((n - 1) * P) / 2, 8, -7];
  wireLeads(
    cache,
    g,
    def,
    'fingerprint',
    [0xc4252a, 0xe8c21e, 0xf2f2ee, 0x1a1a1c, 0x2a63c4, 0x2a8a3c],
    join,
  );
  // The flat ribbon to the case's socket.
  const cz = -40;
  kit.add(
    plastic(0x1c1c1e, 0.55),
    tube([join, [join[0], 6, -12], [join[0], 9, cz + 18], [join[0], 10, cz + 10.5]], 1.4, 48),
  );
  // The case: 56 × 20 mm, 21 mm tall, with mounting ears and the glass window on top.
  const cx = join[0];
  kit.add(plastic(0x18191c, 0.5), roundedBox(56, 19, 20, 2, 0.8), { x: cx, y: 0, z: cz });
  for (const s of [-1, 1]) {
    kit.add(plastic(0x18191c, 0.5), roundedBox(8, 2, 20, 1, 0.4), {
      x: cx + s * 32,
      y: 0,
      z: cz,
    });
    kit.add(cavity(), cylinderY(1.6, 0.05, 24), { x: cx + s * 32.5, y: 2, z: cz });
  }
  kit.add(plastic(0x25262a, 0.4), roundedBox(26, 1.2, 17, 1.5, 0.4), { x: cx, y: 19, z: cz });
  kit.add(translucent(0x7fb8ff, 0.55), roundedBox(22, 1.3, 14, 1, 0.3), {
    x: cx,
    y: 19,
    z: cz,
  });
  // The prism under the glass, lit faintly from inside.
  kit.add(translucent(0x4a90e8, 0.35), roundedBox(20, 8, 12, 0.6, 0.3), {
    x: cx,
    y: 11,
    z: cz,
  });
  // The cable's socket on the side.
  kit.add(moulded(0xece8dc, 0.5), roundedBox(10, 4, 2, 0.3, 0.15), {
    x: cx,
    y: 8,
    z: cz + 10.5,
  });
  kit.into(g, cache, 'more:fingerprint:body', 'body');
  return g;
};

// ---- OV7670 camera ----------------------------------------------------------------------

/** How tall the OV7670's lens holder and lens stand over its board (mm). */
export const OV7670_LENS_HEIGHT = 17;

const ov7670Builder: Builder = (cache, _s, def) => {
  const minZ = -P;
  return headerBoard(
    cache,
    def,
    'ov7670',
    { w: 35, d: 34, colour: 0x1b1b1d, h: 1.6, cz: minZ - 1.6 + 17, holes: true },
    (kit, top, cx, cz) => {
      const lz = cz + 4;
      // The square holder, its threaded M12 barrel and the lens with its glass.
      kit.add(moulded(0x141416, 0.6), roundedBox(14, 6, 14, 1, 0.4), { x: cx, y: top, z: lz });
      for (const s of [-1, 1])
        kit.add(moulded(0x141416, 0.6), roundedBox(4, 2, 4, 0.8, 0.3), {
          x: cx + s * 9,
          y: top,
          z: lz,
        });
      kit.add(moulded(0x141416, 0.6), cylinderY(7, 6, 64), { x: cx, y: top + 6, z: lz });
      for (let k = 0; k < 6; k++) {
        const ring = new TorusGeometry(6.6, 0.28, 8, 64);
        ring.rotateX(Math.PI / 2);
        kit.add(plastic(0x222226, 0.45), ring, { x: cx, y: top + 12.3 + k * 0.6, z: lz });
      }
      kit.add(
        plastic(0x222226, 0.45),
        lathe([
          [0, 0],
          [6.4, 0],
          [6.4, 3.4],
          [6.8, 3.6],
          [6.8, OV7670_LENS_HEIGHT - 12],
          [4.8, OV7670_LENS_HEIGHT - 11.6],
          [0, OV7670_LENS_HEIGHT - 11.6],
        ]),
        { x: cx, y: top + 12, z: lz },
      );
      const glass = lathe([
        [0, 0.35],
        [4.6, 0],
        [4.6, 0.05],
        [0, 0.6],
      ]);
      kit.add(translucent(0x5f6f8a, 0.7), glass, {
        x: cx,
        y: top + OV7670_LENS_HEIGHT + 0.4,
        z: lz,
      });
      chips(
        kit,
        [
          [cx - 12, cz - 8, '0603', 'c', true],
          [cx - 12, cz - 4, '0603', 'c', true],
          [cx + 12, cz - 8, '0603', 'r', true],
          [cx + 12, cz - 4, '0603', 'c', true],
          [cx - 12, cz + 9, '0805', 'c'],
          [cx + 12, cz + 9, '0805', 'c'],
        ],
        top,
      );
      sot23(kit, { x: cx - 9, y: top, z: cz - 10 });
      sot23(kit, { x: cx + 9, y: top, z: cz - 10 });
    },
    (ctx, mm, x0, z0) => silkText(ctx, mm, 'CAMERA', 4 * P - x0, 27 - z0, 1.2),
  );
};

// ---- Geiger counter ---------------------------------------------------------------------

/** The Geiger–Müller tube's length (mm), end cap to end cap. */
export const GEIGER_TUBE_LENGTH = 90;

const geigerBuilder: Builder = (cache, _s, def) =>
  headerBoard(
    cache,
    def,
    'geiger',
    { w: 63, d: 108, colour: 0xa31f24, h: 1.6, cx: P, holes: true, legend: 'RADIATION' },
    (kit, top, cx, cz) => {
      // The tube in its fuse clips along the board, metal end caps over the glass.
      const tx = cx + 14;
      const ty = top + 9;
      const body = cylinderX(5, GEIGER_TUBE_LENGTH - 16, 48);
      body.rotateY(Math.PI / 2);
      body.translate(tx, ty, cz);
      kit.add(translucent(0xd6dde2, 0.5), body);
      const anode = cylinderX(0.5, GEIGER_TUBE_LENGTH - 20, 12);
      anode.rotateY(Math.PI / 2);
      anode.translate(tx, ty, cz);
      kit.add(brushed(0xb9bec4, 0.3), anode);
      for (const s of [-1, 1]) {
        const cap = cylinderX(5.3, 8, 48);
        cap.rotateY(Math.PI / 2);
        cap.translate(tx, ty, cz + s * (GEIGER_TUBE_LENGTH / 2 - 4));
        kit.add(nickel(), cap);
        const clip = roundedBox(12, 11, 5, 0.5, 0.2);
        clip.translate(tx, top, cz + s * (GEIGER_TUBE_LENGTH / 2 - 9));
        kit.add(nickel(), clip);
      }
      // The high-voltage transformer, its ferrite core, the buzzer, LED and capacitors.
      kit.add(moulded(0x18181a, 0.6), roundedBox(10, 9, 9, 0.6, 0.3), {
        x: cx - 14,
        y: top,
        z: cz + 20,
      });
      kit.add(metal(0x3a3a3c, 0.6), roundedBox(12, 2.5, 6, 0.3, 0.1), {
        x: cx - 14,
        y: top + 9,
        z: cz + 20,
      });
      kit.add(
        moulded(0x141416, 0.55),
        lathe([
          [0, 0],
          [6, 0],
          [6, 9],
          [5.6, 9.4],
          [0, 9.4],
        ]),
        { x: cx - 14, y: top, z: cz - 20 },
      );
      kit.add(cavity(), cylinderY(1, 0.05, 24), { x: cx - 14, y: top + 9.42, z: cz - 20 });
      kit.add(
        translucent(0xff4a3a, 0.8),
        lathe([
          [0, 0],
          [2.5, 0],
          [2.5, 5],
          [2.3, 5.8],
          [1.4, 6.8],
          [0, 7.1],
        ]),
        { x: cx - 22, y: top + 1, z: cz - 34 },
      );
      electrolytic(kit, cx - 4, top, cz + 34, 4, 8);
      electrolytic(kit, cx - 22, top, cz + 34, 3, 6);
      for (let k = 0; k < 4; k++)
        kit.add(ceramic(0x2d5fa8), cylinderY(2.6, 4.5, 24), {
          x: cx - 24 + k * 6,
          y: top,
          z: cz + 8,
        });
      gullPackage(
        kit,
        { w: 6.4, d: 6.4, h: 3.2, alongX: 7, pitch: 2.54 },
        { x: cx - 10, y: top, z: cz - 4 },
      );
      chips(
        kit,
        [
          [cx - 22, cz - 10, '1206', 'r'],
          [cx - 22, cz - 5, '1206', 'r'],
          [cx - 22, cz, '1206', 'c'],
          [cx - 4, cz + 12, '0805', 'r', true],
          [cx - 2, cz - 14, '0805', 'c'],
        ],
        top,
      );
    },
    (ctx, mm, x0, z0) => {
      silkText(ctx, mm, 'HIGH VOLTAGE', P + 14 - x0, 54 + 52 - z0, 1.6, '#ffd84a');
      silkText(ctx, mm, 'GM TUBE', P + 14 - x0, 54 - 50 - z0 + 4, 1.2);
    },
  );

// ---- Dispatch ---------------------------------------------------------------------------

const STYLES: Readonly<Record<string, Builder>> = {
  ph: phBuilder,
  tds: tdsBuilder,
  turbidity: turbidityBuilder,
  anemometer: anemometerBuilder,
  windVane: windVaneBuilder,
  rainGauge: rainGaugeBuilder,
  max4466: max4466Builder,
  max9814: max9814Builder,
  inmp441: inmp441Builder,
  electret: electretBuilder,
  fingerprint: fingerprintBuilder,
  ov7670: ov7670Builder,
  geiger: geigerBuilder,
};

/** One of the #283 sensors, by `params.style`. */
export const moreSensorBuilder: Builder = (cache, settings, def) => {
  const style = String(def.geometry.params?.style ?? def.id);
  const build = STYLES[style];
  if (!build) throw new Error(`No #283 sensor model for "${style}"`);
  return build(cache, settings, def);
};

export const MORE_SENSOR_BUILDERS: Readonly<Record<string, Builder>> = {
  moreSensor: moreSensorBuilder,
};
