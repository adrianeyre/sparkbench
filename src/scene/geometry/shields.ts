import {
  BackSide,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  MeshStandardNodeMaterial,
  Path,
  PlaneGeometry,
  Shape,
  Vector2,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import {
  BOARD_HEIGHTS,
  PITCH_MM,
  SHIELD_OUTLINE,
  SHIELD_STACK_HEIGHT,
  type BoardDefinition,
  type HolePosition,
} from '../../model';
import { cavity, fibreglass, moulded, solderMask, tin } from '../materials';
import type { GeometryCache } from './cache';
import { box, canvasTexture, cylinderY, mesh } from './helpers';
import { Kit, chip, femaleHeader, jumperCap, maleHeader, roundedBox, tactile } from './parts';
import { printed } from '../materials';

/**
 * A Shield's 3D model (#267, #280, ADR-0096, ADR-0101), built like the real
 * board in the board's own frame (x along, z across, mm from the board's
 * origin), so it sits square on its board's headers:
 *
 * - an Uno-outline glass-fibre board with a glossy solder mask, drilled right
 *   through at every Pad and stacking-header Hole, with tinned (HASL) Pads,
 *   copper traces under the mask and a white silkscreen of header names;
 * - long-legged stacking headers: female sockets on top, their pins running
 *   down into the board's sockets below;
 * - the variant's own parts: for the prototyping shield a stuck-on 170-tie
 *   mini breadboard, its 5 V and GND rails, a reset button and a power LED;
 *   for the motor shield (#280) blue screw terminals for M1–M4 and EXT_PWR,
 *   two servo headers and the power jumper; for the sensor shield a
 *   G/V/S column of header pins under every Pin; for the LCD keypad shield a
 *   reset button (its LCD, buttons and chips are fitted Components and draw
 *   themselves).
 *
 * The Pads, drilled barrels and breadboard Holes are instanced meshes; every
 * other piece goes through the parts kit, merged per material.
 */

const P = PITCH_MM;
const PCB = BOARD_HEIGHTS.pcb;
/** Drill and HASL Pad radii (mm). */
const DRILL = 0.5;
const PAD = 0.85;
/** Mask colours by variant: a generic look-alike's. */
const MASK: Readonly<Record<string, number>> = {
  prototyping: 0x1b4f8a,
  motor: 0x23663a,
  lcdKeypad: 0x1b4f8a,
  sensor: 0x18191b,
};
const SILK = '#f2f2ec';

/** The Uno outline in the board's frame: square at the USB end, chamfered at the far end. */
function outline(): Shape {
  const { centre, size } = SHIELD_OUTLINE;
  const x0 = centre.x - size.x / 2;
  const x1 = centre.x + size.x / 2;
  const z0 = centre.z - size.z / 2;
  const z1 = centre.z + size.z / 2;
  // Shape y is −z once the board lies flat.
  const s = new Shape();
  const r = 1.2;
  s.moveTo(x0 + r, -z1);
  s.lineTo(x1 - 4, -z1);
  s.lineTo(x1, -z1 + 4);
  s.lineTo(x1, -z0 - 6);
  s.lineTo(x1 - 2.5, -z0 - 3.5);
  s.lineTo(x1 - 2.5, -z0);
  s.lineTo(x0 + r, -z0);
  s.absarc(x0 + r, -z0 - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, -z1 + r);
  s.absarc(x0 + r, -z1 + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Mounting holes, as on the board underneath (mm, the board's frame). */
const MOUNTING: readonly { x: number; z: number }[] = [
  { x: -12.7, z: -1.3 },
  { x: 38.1, z: -6.4 },
  { x: 38.1, z: -34.3 },
];

/** A tinned Pad: a flat annulus round the hole with softly rounded edges. */
function padGeometry(): BufferGeometry {
  const profile = [
    new Vector2(DRILL, -0.01),
    new Vector2(DRILL + 0.03, 0.05),
    new Vector2(DRILL + 0.1, 0.07),
    new Vector2(PAD - 0.08, 0.07),
    new Vector2(PAD - 0.01, 0.04),
    new Vector2(PAD, -0.01),
  ];
  return new LatheGeometry(profile.reverse(), 28);
}

let barrel: MeshStandardNodeMaterial | null = null;
function barrelMaterial(): MeshStandardNodeMaterial {
  if (!barrel) {
    barrel = new MeshStandardNodeMaterial({ color: 0x9a9ea2, roughness: 0.4, metalness: 1 });
    barrel.side = BackSide;
    barrel.name = 'shield:barrel';
  }
  return barrel;
}

/** Stacking-header runs: first and last Pin column and the row (pitches). */
const HEADER_RUNS: readonly { from: number; to: number; z: number; label: string }[] = [
  { from: 0, to: 7, z: 0, label: 'POWER' },
  { from: 9, to: 14, z: 0, label: 'ANALOG IN' },
  { from: -4, to: 5, z: -19, label: '' },
  { from: 7, to: 14, z: -19, label: 'DIGITAL' },
];

/** The board, its drilled holes and tinned Pads, and the printed top. */
function printedBoard(cache: GeometryCache, def: BoardDefinition, variant: string): Object3D[] {
  const drilled = [...def.layout.pads, ...def.layout.holes.filter((h) => isHeader(def, h))];
  const out: Object3D[] = [];
  const body = mesh(
    cache.part(`shield:${def.id}:body`, () => {
      const shape = outline();
      const drill = (x: number, z: number, r: number) => {
        const hole = new Path();
        hole.absarc(x, -z, r, 0, Math.PI * 2, true);
        shape.holes.push(hole);
      };
      for (const h of drilled) drill(h.x, h.z, DRILL);
      for (const h of MOUNTING) drill(h.x, h.z, 1.6);
      const geo = new ExtrudeGeometry(shape, {
        depth: PCB,
        bevelEnabled: false,
        curveSegments: 12,
      });
      geo.rotateX(-Math.PI / 2);
      return geo;
    }),
    solderMask(MASK[variant] ?? 0x1b4f8a),
    'body',
  );
  body.castShadow = true;
  body.receiveShadow = true;
  out.push(body);

  // The glass-fibre edge, seen as a thin band just inside the mask.
  const edge = mesh(
    cache.part(`shield:${def.id}:edge`, () => {
      const geo = new ExtrudeGeometry(outline(), { depth: PCB * 0.6, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      geo.scale(0.998, 1, 0.998);
      geo.translate(0, PCB * 0.2, 0);
      return geo;
    }),
    fibreglass(),
    'edge',
  );
  out.push(edge);

  // Tinned Pads top and bottom, and the plating down each hole.
  const m = new Matrix4();
  const flip = new Matrix4().makeRotationX(Math.PI);
  const rings = new InstancedMesh(cache.part('shield:pad', padGeometry), tin(), drilled.length * 2);
  rings.name = 'pads';
  const barrels = new InstancedMesh(
    cache.part('shield:barrel', () => {
      const geo = new CylinderGeometry(DRILL, DRILL, PCB + 0.04, 14, 1, true);
      geo.translate(0, PCB / 2, 0);
      return geo;
    }),
    barrelMaterial(),
    drilled.length,
  );
  barrels.name = 'pad-holes';
  drilled.forEach((h, i) => {
    m.makeTranslation(h.x, PCB, h.z);
    rings.setMatrixAt(2 * i, m);
    m.makeTranslation(h.x, 0, h.z).multiply(flip);
    rings.setMatrixAt(2 * i + 1, m);
    m.makeTranslation(h.x, -0.02, h.z);
    barrels.setMatrixAt(i, m);
  });
  rings.instanceMatrix.needsUpdate = true;
  barrels.instanceMatrix.needsUpdate = true;
  out.push(rings, barrels);

  const silk = silkscreen(def, variant);
  if (silk) out.push(silk);
  return out;
}

const isHeader = (def: BoardDefinition, h: HolePosition): boolean =>
  def.shield !== undefined && def.shield.joins[h.id] !== undefined;

/** Traces under the mask, header names, rails and the variant's legends, on one transparent canvas. */
function silkscreen(def: BoardDefinition, variant: string): Object3D | null {
  const { centre, size } = SHIELD_OUTLINE;
  const scale = 22;
  const x0 = centre.x - size.x / 2;
  const z0 = centre.z - size.z / 2;
  const toPx = (x: number, z: number): [number, number] => [(x - x0) * scale, (z - z0) * scale];
  const tex = canvasTexture(Math.round(size.x * scale), Math.round(size.z * scale), (ctx) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    // Copper traces under the mask: a little lighter than the mask.
    ctx.strokeStyle = 'rgba(120,170,225,0.28)';
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.5 * scale;
    for (const group of def.connectionGroups) {
      const pts = group
        .map((id) => [...def.layout.holes, ...def.layout.pads].find((h) => h.id === id))
        .filter((h): h is HolePosition => h !== undefined && (h.y ?? 0) === 0);
      if (pts.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(...toPx(pts[0]!.x, pts[0]!.z));
      for (const p of pts.slice(1)) ctx.lineTo(...toPx(p.x, p.z));
      ctx.stroke();
    }
    ctx.lineWidth = 0.3 * scale;
    ctx.fillStyle = SILK;
    ctx.strokeStyle = SILK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Header names, beside each socket.
    ctx.font = `600 ${Math.round(0.95 * scale)}px "DejaVu Sans", Helvetica, Arial, sans-serif`;
    for (const h of def.layout.holes) {
      if (!isHeader(def, h)) continue;
      const name = h.id.replace(/_\d+$/, '').replace(/^D(\d)/, '$1');
      const z = h.z < -10 ? h.z + 2.4 : h.z - 2.4;
      ctx.save();
      ctx.translate(...toPx(h.x, z));
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(name, 0, 0);
      ctx.restore();
    }
    ctx.font = `700 ${Math.round(1.2 * scale)}px "DejaVu Sans", Helvetica, Arial, sans-serif`;
    for (const run of HEADER_RUNS) {
      if (!run.label) continue;
      const mid = ((run.from + run.to) / 2) * P;
      ctx.fillText(run.label, ...toPx(mid, run.z * P + (run.z < 0 ? 5 : -5.2)));
    }
    if (variant === 'prototyping') {
      ctx.font = `700 ${Math.round(1.1 * scale)}px "DejaVu Sans", Helvetica, Arial, sans-serif`;
      ctx.fillText('+5V', ...toPx(-4.6 * P, -3 * P));
      ctx.fillText('GND', ...toPx(-4.6 * P, -18 * P));
      ctx.fillText('RESET', ...toPx(-8.6 * P, -16.7 * P));
      ctx.fillText('PWR', ...toPx(-6 * P, -16.9 * P));
      ctx.font = `800 ${Math.round(1.6 * scale)}px "DejaVu Sans", Helvetica, Arial, sans-serif`;
      ctx.save();
      ctx.translate(...toPx(-11.6 * P, -9.5 * P));
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('PROTO SHIELD  v3', 0, 0);
      ctx.restore();
      // Pad grid outline.
      ctx.strokeRect(...toPx(-10.6 * P, -16.6 * P), 6.2 * P * scale, 14.2 * P * scale);
    }
    variantLegend(ctx, variant, toPx, scale);
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(size.x, size.z);
  geo.rotateX(-Math.PI / 2);
  geo.translate(centre.x, PCB + 0.015, centre.z);
  const label = mesh(geo, printed(tex, `shield:${def.id}:silk`), 'silkscreen');
  label.castShadow = false;
  label.renderOrder = 1;
  return label;
}

/** Stacking headers: female sockets on top, long pins down into the board's sockets. */
function stackingHeaders(kit: Kit): void {
  const legLength = SHIELD_STACK_HEIGHT - BOARD_HEIGHTS.benchStandoff - PCB - 1;
  for (const run of HEADER_RUNS) {
    const n = run.to - run.from + 1;
    const x = ((run.from + run.to) / 2) * P;
    femaleHeader(kit, { n, h: BOARD_HEIGHTS.socket }, { x, y: PCB, z: run.z * P });
    for (let i = 0; i < n; i++) {
      const leg = box(0.64, legLength, 0.64);
      leg.translate((run.from + i) * P, -legLength, run.z * P);
      kit.add(tin(), leg);
    }
  }
}

/** The stuck-on 170-tie mini breadboard: an off-white block with a socket per Hole. */
function miniBreadboard(cache: GeometryCache, def: BoardDefinition, kit: Kit): Object3D[] {
  const holes = def.layout.holes.filter((h) => !isHeader(def, h) && (h.y ?? 0) > 0);
  if (holes.length === 0) return [];
  const xs = holes.map((h) => h.x);
  const zs = holes.map((h) => h.z);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minZ = Math.min(...zs);
  const maxZ = Math.max(...zs);
  const height = holes[0]!.y ?? 8.5;
  const w = maxX - minX + 2.2 * P;
  const d = maxZ - minZ + 2 * P;
  const cx = (minX + maxX) / 2;
  const cz = (minZ + maxZ) / 2;
  kit.add(plasticBlock(), roundedBox(w, height, d, 0.8, 0.35), { x: cx, y: PCB, z: cz });
  // The centre channel between rows e and f.
  const channel = box(w - 1.6, 0.9, 1.6);
  channel.translate(cx, PCB + height - 0.85, cz);
  kit.add(moulded(0xc9c5bb, 0.6), channel);
  // One instanced square mouth per Hole.
  const mouths = new InstancedMesh(
    cache.part('shield:bb-mouth', () => {
      const g = box(1.3, 0.06, 1.3);
      return g;
    }),
    cavity(),
    holes.length,
  );
  mouths.name = 'breadboard-holes';
  const m = new Matrix4();
  holes.forEach((h, i) => {
    m.makeTranslation(h.x, PCB + height - 0.02, h.z);
    mouths.setMatrixAt(i, m);
  });
  mouths.instanceMatrix.needsUpdate = true;
  const out: Object3D[] = [mouths];
  // Row letters and column numbers moulded in and printed.
  const scale = 20;
  const tex = canvasTexture(Math.round(w * scale), Math.round(d * scale), (ctx) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = '#5b5a57';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.round(1.05 * scale)}px "DejaVu Sans", Helvetica, Arial, sans-serif`;
    const px = (x: number, z: number): [number, number] => [
      (x - (cx - w / 2)) * scale,
      (z - (cz - d / 2)) * scale,
    ];
    for (const h of holes) {
      const match = /^([a-j])(\d+)$/.exec(h.id);
      if (!match) continue;
      if (match[2] === '1') ctx.fillText(match[1]!, ...px(h.x - 1.6, h.z));
      if (match[1] === 'a' && (Number(match[2]) % 5 === 0 || match[2] === '1'))
        ctx.fillText(match[2]!, ...px(h.x, h.z + 1.75));
    }
  });
  if (tex) {
    const geo = new PlaneGeometry(w, d);
    geo.rotateX(-Math.PI / 2);
    geo.translate(cx, PCB + height + 0.02, cz);
    const label = mesh(geo, printed(tex, `shield:${def.id}:bb-legend`), 'legend');
    label.castShadow = false;
    label.renderOrder = 1;
    out.push(label);
  }
  return out;
}

let blockMaterial: MeshStandardNodeMaterial | null = null;
function plasticBlock(): MeshStandardNodeMaterial {
  if (!blockMaterial) {
    blockMaterial = new MeshStandardNodeMaterial({ color: 0xece9e1, roughness: 0.45 });
    blockMaterial.name = 'shield:breadboard';
  }
  return blockMaterial;
}

/** The prototyping shield's own small parts: reset button, power LED and its resistor. */
function protoParts(kit: Kit): void {
  tactile(
    kit,
    { w: 6, d: 6, h: 4.3, cap: moulded(0x9c2a22, 0.4) },
    { x: -8.6 * P, y: PCB, z: -18.3 * P },
  );
  // A 0805 power LED and its resistor.
  const lens = roundedBox(2, 0.8, 1.25, 0.2, 0.15);
  kit.add(moulded(0xdff5e5, 0.25), lens, { x: -6 * P, y: PCB, z: -18.3 * P });
  chip(kit, '0805', 'r', { x: -5 * P, y: PCB, z: -18.3 * P });
  // Plated mounting holes' rings.
  for (const h of MOUNTING) {
    const ring = cylinderY(2.6, 0.05, 32);
    ring.translate(h.x, PCB, h.z);
    kit.add(tin(), ring);
  }
}

// ---------------------------------------------------------------------------
// The starter-kit Shields' own parts (#280)
// ---------------------------------------------------------------------------

type ToPx = (x: number, z: number) => [number, number];

/** Each variant's silkscreen legend: terminal names, header rows and its name. */
function variantLegend(
  ctx: CanvasRenderingContext2D,
  variant: string,
  toPx: ToPx,
  scale: number,
): void {
  const text = (t: string, x: number, z: number, size = 1.1, turn = false) => {
    ctx.font = `700 ${Math.round(size * scale)}px "DejaVu Sans", Helvetica, Arial, sans-serif`;
    ctx.save();
    ctx.translate(...toPx(x * P, z * P));
    if (turn) ctx.rotate(-Math.PI / 2);
    ctx.fillText(t, 0, 0);
    ctx.restore();
  };
  if (variant === 'motor') {
    text('M1', -7.6, -3.5);
    text('M2', -7.6, -6.5);
    text('M3', -7.6, -10.5);
    text('M4', -7.6, -13.5);
    text('EXT_PWR', -5.5, -15.6, 0.9);
    text('+  -', -5.5, -18.2, 0.9);
    text('SER1', 16, -3, 0.8, true);
    text('SERVO_2', 11, -5.9, 0.8);
    text('- + S', 13, -1.9, 0.8);
    text('PWR', -2.6, -17, 0.8);
    text('MOTOR SHIELD  L293D', 4.5, -16.6, 1.3);
  }
  if (variant === 'sensor') {
    for (const [label, z] of [
      ['S', -16],
      ['V', -15],
      ['G', -14],
    ] as const) {
      text(label, -1.4, z, 0.9);
      text(label, 7.9, z === -16 ? -3 : z === -15 ? -4 : -5, 0.9);
    }
    text('SENSOR SHIELD  V5', 2.5, -9.5, 1.6);
  }
  if (variant === 'lcdKeypad') {
    for (const [label, x] of [
      ['SELECT', -9],
      ['LEFT', -5],
      ['UP', -1],
      ['DOWN', 3],
      ['RIGHT', 7],
    ] as const)
      text(label, x, 0.4, 0.75);
    text('RST', 13.5, -0.1, 0.75);
  }
}

/** A blue rising-clamp screw terminal of `n` ways at 5 mm pitch, its wire entries facing −x. */
function screwTerminal(kit: Kit, n: number, at: { x: number; z: number; alongX?: boolean }): void {
  const pitch = 5;
  const len = n * pitch;
  const body = at.alongX ? roundedBox(len, 10, 7.6, 0.4, 0.2) : roundedBox(7.6, 10, len, 0.4, 0.2);
  kit.add(moulded(0x2b62c8, 0.45), body, { x: at.x, y: PCB, z: at.z });
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * pitch;
    const sx = at.alongX ? at.x + off : at.x + 0.8;
    const sz = at.alongX ? at.z + 0.8 : at.z + off;
    // The screw head, its slot, and the square wire entry in the side.
    const head = cylinderY(1.6, 0.6, 24);
    head.translate(sx, PCB + 10, sz);
    kit.add(nickel(), head);
    const slot = at.alongX ? box(0.5, 0.25, 3.2) : box(3.2, 0.25, 0.5);
    slot.translate(sx, PCB + 10.4, sz);
    kit.add(cavity(), slot);
    const entry = at.alongX ? box(3.4, 3.2, 0.1) : box(0.1, 3.2, 3.4);
    if (at.alongX) entry.translate(sx, PCB + 2.2, at.z - 3.85);
    else entry.translate(at.x - 3.85, PCB + 2.2, sz);
    kit.add(cavity(), entry);
  }
}

let nickelMaterial: MeshStandardNodeMaterial | null = null;
function nickel(): MeshStandardNodeMaterial {
  if (!nickelMaterial) {
    nickelMaterial = new MeshStandardNodeMaterial({
      color: 0xc9cbcf,
      metalness: 1,
      roughness: 0.3,
    });
    nickelMaterial.name = 'shield:screw';
  }
  return nickelMaterial;
}

function resetButton(kit: Kit, at: { x: number; z: number }): void {
  tactile(kit, { w: 6, d: 6, h: 4.3, cap: moulded(0x9c2a22, 0.4) }, { x: at.x, y: PCB, z: at.z });
}

/** The motor shield's terminals, servo headers, power jumper and reset button. */
function motorParts(kit: Kit): void {
  // M1 · M2 with GND between (five ways), then M3 · M4 the same, down the left edge.
  screwTerminal(kit, 5, { x: -10.6 * P, z: -5 * P });
  screwTerminal(kit, 5, { x: -10.6 * P, z: -12 * P });
  // EXT_PWR: two ways along the edge by the power header.
  screwTerminal(kit, 2, { x: -5.5 * P, z: -17.3 * P, alongX: true });
  // Two three-pin servo headers (− + S).
  for (const z of [-3, -5]) maleHeader(kit, { n: 3, above: 8.5 }, { x: 13 * P, y: PCB, z: z * P });
  // The PWR jumper: the motors' supply from the board's VIN when it is on.
  maleHeader(kit, { n: 2, above: 6 }, { x: -2.5 * P, y: PCB, z: -18.2 * P });
  jumperCap(kit, {}, { x: -2.5 * P, y: PCB + 2.5, z: -18.2 * P });
  resetButton(kit, { x: 14 * P, z: -16.5 * P });
}

/** The sensor shield's G/V/S columns: black, red and yellow header bases with gold pins. */
function sensorParts(def: BoardDefinition, kit: Kit): void {
  const colours: Readonly<Record<string, number>> = { g: 0x141416, v: 0xb3261e, s: 0xd9a514 };
  for (const h of def.layout.holes) {
    const end = /-([gvs])$/.exec(h.id)?.[1];
    if (!end) continue;
    const base = roundedBox(P - 0.08, 2.5, P - 0.08, 0.25, 0.12);
    kit.add(moulded(colours[end]!, 0.5), base, { x: h.x, y: PCB, z: h.z });
    maleHeader(kit, { n: 1, spacer: 0, above: 8.5 }, { x: h.x, y: PCB, z: h.z });
  }
  resetButton(kit, { x: -9 * P, z: -16.5 * P });
}

/** Builds a Shield from its definition: the board, its stacking headers and its variant's parts. */
export function shieldTemplate(cache: GeometryCache, def: BoardDefinition): Object3D {
  return cache.template(`board:${def.id}`, () => {
    const variant = String(def.geometry.params?.variant ?? 'prototyping');
    const g = new Group();
    g.name = def.id;
    for (const o of printedBoard(cache, def, variant)) g.add(o);
    const kit = new Kit();
    stackingHeaders(kit);
    const extras: Object3D[] = [];
    if (variant === 'prototyping') {
      extras.push(...miniBreadboard(cache, def, kit));
      protoParts(kit);
    }
    if (variant === 'motor') motorParts(kit);
    if (variant === 'sensor') sensorParts(def, kit);
    if (variant === 'lcdKeypad') resetButton(kit, { x: 13.5 * P, z: -1.5 * P });
    kit.into(g, cache, `shield:${def.id}:kit`, 'parts');
    for (const o of extras) g.add(o);
    return g;
  });
}
