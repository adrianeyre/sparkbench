import {
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Path,
  Shape,
  Vector2,
  Vector3,
  type Object3D,
} from 'three/webgpu';
import {
  BOARD_HEIGHTS,
  PITCH_MM as P,
  benchWireHeight,
  type ComponentDefinition,
  type Settings,
} from '../../model';
import {
  brushed,
  cavity,
  goldPlate,
  lightMaterial,
  metal,
  moulded,
  nickel,
  plastic,
  printed,
  tin,
} from '../materials';
import { SILK, headerSpacers, modulePcb, pcbPrint, silkText, solderJoint } from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, box, canvasTexture, cylinderX, cylinderY, mesh } from './helpers';
import { marking } from './marking';
import {
  Kit,
  chips,
  gullPackage,
  jumperCap,
  lotCode,
  maleHeader,
  mergeGeometries,
  roundedBox,
  sot223,
  usbC,
  type Place,
} from './parts';

/**
 * 3D models for the analogue and power parts: a TDA2030-style amplifier in
 * its five-lead Pentawatt package, and five power modules — a PAM8403
 * class-D amplifier board, a TP4056 Li-ion charger with protection, an
 * MT3608 boost converter, an LM2596 buck converter and an MB102 breadboard
 * power supply.
 *
 * Generic look-alikes at the real parts' datasheet sizes (ADR-0080,
 * ADR-0101), built from the parts kit and merged by material with a `Kit`:
 * solder mask over glass fibre with traces, vias and silkscreen; every chip
 * in its real package with its part number; electrolytics with their
 * sleeve print and scored vent; no logos.
 *
 * - The Pentawatt stands in the breadboard. Its five leads leave the body at
 *   the real 1.7 mm pitch and are formed out onto the 2.54 mm Holes, leads 2
 *   and 4 joggled forward a row; each lead's straight end into its Hole is
 *   its own `leg-<pin>` mesh, so `tagPinLeads` finds it.
 * - The four converter and amplifier modules lie on the Bench on their
 *   header pins' short tails, the long ends up for Wires: each Pin's pin is
 *   a `socket-<pin>` mesh whose top is at `benchWireHeight`.
 * - The MB102 sits on the breadboard across its width, on male pins down
 *   into the power rails (`leg-<pin>`). Its two rail jumpers follow the
 *   Settings `topRail` and `bottomRail` ('5V' | '3.3V' | 'off').
 *
 * On-board LEDs are `light:<primitive>` meshes, lit by the scene from the
 * definition's lights: `chrgLed` and `stdbyLed` on the TP4056, `led` on the
 * LM2596 and the MB102.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
/** Laser-etched part numbers on a moulded package. */
const CHIP_INK = '#a7a9ad';
/** A breadboard module's header spacers, its board and the board's top. */
const HEADER = 2.5;
const PCB = BOARD_HEIGHTS.pcb;
const TOP = HEADER + PCB;
/** A Bench module stands on its header pins' tails, this long; its board's top. */
const FOOT = BOARD_HEIGHTS.benchStandoff;
const BENCH_TOP = FOOT + PCB;

/** Solder mask colours of the boards. */
const MASK = { green: 0x17703b, blue: 0x1b4ea3, red: 0xb22228 } as const;
/** The copper traces under each mask, a little lighter than the mask. */
const TRACE = {
  green: 'rgba(96,200,120,0.34)',
  blue: 'rgba(110,170,255,0.32)',
  red: 'rgba(255,130,120,0.3)',
} as const;

const spots = (def: ComponentDefinition) =>
  def.pins.map((pin) => [pin.offset.x * P, pin.offset.z * P] as const);

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

/** Part numbers printed on a package at `at` (flat, or `vertical` facing +z). */
function ink(
  g: Group,
  key: string,
  lines: readonly string[],
  size: { w: number; h: number },
  at: { x: number; y: number; z: number },
  options: { vertical?: boolean; colour?: string } = {},
): void {
  const mark = marking(`power:${key}`, lines, size, at, {
    colour: options.colour ?? CHIP_INK,
    vertical: options.vertical ?? false,
  });
  if (mark) g.add(mark);
}

interface Pen {
  readonly ctx: CanvasRenderingContext2D;
  readonly mm: (v: number) => number;
  /** Centred silkscreen text at model (x, z), `size` mm tall. */
  text(text: string, x: number, z: number, size?: number): void;
  /** A copper trace through model (x, z) points, `w` mm wide. */
  trace(points: readonly (readonly [number, number])[], w?: number): void;
  /** A tented via at model (x, z). */
  via(x: number, z: number): void;
  /** A silkscreen outline centred at (x, z). */
  outline(x: number, z: number, w: number, d: number): void;
}

/**
 * The board's print, under the parts: copper traces and vias through the
 * mask, then the silkscreen. Drawn in model millimetres.
 */
function boardPrint(
  key: string,
  size: { readonly w: number; readonly d: number },
  c: { readonly x: number; readonly z: number },
  y: number,
  copper: string,
  draw: (pen: Pen) => void,
): Object3D | null {
  const x0 = c.x - size.w / 2;
  const z0 = c.z - size.d / 2;
  return pcbPrint(`power:${key}`, size, { x: c.x, y, z: c.z }, (ctx, mm) => {
    const at = (x: number, z: number) => [mm(x - x0), mm(z - z0)] as const;
    draw({
      ctx,
      mm,
      text: (text, x, z, s = 0.8) => silkText(ctx, mm, text, x - x0, z - z0, s),
      trace: (points, w = 0.4) => {
        ctx.strokeStyle = copper;
        ctx.lineWidth = mm(w);
        ctx.beginPath();
        points.forEach(([x, z], i) =>
          i === 0 ? ctx.moveTo(...at(x, z)) : ctx.lineTo(...at(x, z)),
        );
        ctx.stroke();
      },
      via: (x, z) => {
        ctx.fillStyle = copper;
        ctx.beginPath();
        ctx.arc(...at(x, z), mm(0.38), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(20,20,20,0.55)';
        ctx.beginPath();
        ctx.arc(...at(x, z), mm(0.15), 0, Math.PI * 2);
        ctx.fill();
      },
      outline: (x, z, w, d) => {
        ctx.strokeStyle = SILK;
        ctx.lineWidth = mm(0.15);
        ctx.strokeRect(...at(x - w / 2, z - d / 2), mm(w), mm(d));
      },
    });
  });
}

/** Points along a polyline with its corners rounded to radius `r`. */
function fillet(points: readonly Vector3[], r: number, segments = 6): Vector3[] {
  const out = [points[0]!.clone()];
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1]!;
    const c = points[i]!;
    const b = points[i + 1]!;
    const da = a.clone().sub(c);
    const db = b.clone().sub(c);
    const rr = Math.min(r, da.length() / 2, db.length() / 2);
    const p1 = c.clone().add(da.normalize().multiplyScalar(rr));
    const p2 = c.clone().add(db.normalize().multiplyScalar(rr));
    for (let s = 0; s <= segments; s++) {
      const t = s / segments;
      out.push(
        p1
          .clone()
          .multiplyScalar((1 - t) * (1 - t))
          .add(c.clone().multiplyScalar(2 * (1 - t) * t))
          .add(p2.clone().multiplyScalar(t * t)),
      );
    }
  }
  out.push(points[points.length - 1]!.clone());
  return out;
}

/**
 * A flat stamped lead along a path: a `w` × `t` rectangle swept through the
 * points, its thin side facing `facing` (the direction it was bent in).
 */
function stampedLead(
  path: readonly Vector3[],
  w: number,
  t: number,
  facing: Vector3,
): BufferGeometry {
  const rings: Vector3[][] = [];
  for (let i = 0; i < path.length; i++) {
    const p = path[i]!;
    const prev = path[Math.max(0, i - 1)]!;
    const next = path[Math.min(path.length - 1, i + 1)]!;
    const tangent = next.clone().sub(prev).normalize();
    const n = facing
      .clone()
      .sub(tangent.clone().multiplyScalar(tangent.dot(facing)))
      .normalize();
    const b = new Vector3().crossVectors(tangent, n).normalize();
    const hw = b.multiplyScalar(w / 2);
    const ht = n.multiplyScalar(t / 2);
    rings.push([
      p.clone().add(hw).add(ht),
      p.clone().sub(hw).add(ht),
      p.clone().sub(hw).sub(ht),
      p.clone().add(hw).sub(ht),
    ]);
  }
  const positions: number[] = [];
  const centre = (ring: readonly Vector3[]) =>
    ring.reduce((s, v) => s.add(v), new Vector3()).multiplyScalar(0.25);
  const tri = (a: Vector3, b: Vector3, c: Vector3, inside: Vector3) => {
    const normal = b.clone().sub(a).cross(c.clone().sub(a));
    const mid = a
      .clone()
      .add(b)
      .add(c)
      .multiplyScalar(1 / 3);
    const [p, q] = normal.dot(mid.sub(inside)) >= 0 ? [b, c] : [c, b];
    positions.push(a.x, a.y, a.z, p.x, p.y, p.z, q.x, q.y, q.z);
  };
  for (let i = 0; i < rings.length - 1; i++) {
    const r0 = rings[i]!;
    const r1 = rings[i + 1]!;
    const inside = centre(r0).add(centre(r1)).multiplyScalar(0.5);
    for (let k = 0; k < 4; k++) {
      const k1 = (k + 1) % 4;
      tri(r0[k]!, r0[k1]!, r1[k1]!, inside);
      tri(r0[k]!, r1[k1]!, r1[k]!, inside);
    }
  }
  for (const [ring, other] of [
    [rings[0]!, rings[1]!],
    [rings[rings.length - 1]!, rings[rings.length - 2]!],
  ] as const) {
    const inside = centre(other);
    tri(ring[0]!, ring[1]!, ring[2]!, inside);
    tri(ring[0]!, ring[2]!, ring[3]!, inside);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  g.computeVertexNormals();
  return g;
}

/** A cylinder lying along z, centred on the origin. */
function cylinderZ(radius: number, length: number, segments = 32): BufferGeometry {
  const g = new CylinderGeometry(radius, radius, length, segments);
  g.rotateX(Math.PI / 2);
  return g;
}

/** A body of revolution about y from (radius, height) points. */
function lathe(points: readonly (readonly [number, number])[], segments = 48): BufferGeometry {
  return new LatheGeometry(
    points.map(([r, y]) => new Vector2(Math.max(0, r), y)),
    segments,
  );
}

/**
 * A radial aluminium electrolytic standing at (x, z) on a board's top `y`:
 * rubber bung, sleeved can with its rolled groove, the bare aluminium top
 * scored with a cross-shaped vent.
 */
function electrolytic(
  kit: Kit,
  p: { x: number; y: number; z: number; r: number; h: number; sleeve: number },
): void {
  const { r, h } = p;
  kit.add(moulded(0x2a2a2c, 0.8), cylinderY(r - 0.35, 0.45, 48), p);
  const can = lathe([
    [r - 0.25, 0.3],
    [r, 0.6],
    [r, h - 1.7],
    [r - 0.3, h - 1.4],
    [r - 0.3, h - 1.1],
    [r, h - 0.8],
    [r, h - 0.3],
    [r - 0.28, h - 0.02],
    [r - 0.5, h - 0.02],
  ]);
  kit.add(plastic(p.sleeve, 0.32), can, p);
  const top = cylinderY(r - 0.45, 0.05, 48);
  top.translate(0, h - 0.08, 0);
  kit.add(brushed(0xc9cdd2, 0.28), top, p);
  for (const turn of [0, Math.PI / 2]) {
    const score = box(r * 1.15, 0.03, 0.16);
    score.rotateY(turn + Math.PI / 4);
    score.translate(0, h - 0.04, 0);
    kit.add(cavity(), score, p);
  }
}

/**
 * The print on an electrolytic's sleeve: the polarity stripe with its minus
 * signs down one side, the capacitance and voltage up the front. Null
 * without a DOM.
 */
function sleevePrint(
  key: string,
  p: { x: number; y: number; z: number; r: number; h: number },
  lines: readonly string[],
  colours: { ink: string; stripe: string; sleeve: string },
): Object3D | null {
  const scale = 24;
  const r = p.r + 0.015;
  const len = p.h - 2.4;
  const tex = canvasTexture(Math.round(2 * Math.PI * r * scale), Math.round(len * scale), (ctx) => {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    ctx.clearRect(0, 0, W, H);
    // The stripe faces right of the text, as on a real can turned to read.
    ctx.fillStyle = colours.stripe;
    ctx.fillRect(W * 0.36, 0, W * 0.15, H);
    ctx.fillStyle = colours.sleeve;
    for (let y = H * 0.12; y < H; y += H * 0.24) ctx.fillRect(W * 0.405, y, W * 0.06, H * 0.035);
    // Text runs up the can, centred on the front (u = 0.25 before turning).
    ctx.save();
    ctx.translate(W * 0.25, H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = colours.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const font = Math.min(W * 0.045, (H / Math.max(...lines.map((l) => l.length))) * 1.6);
    ctx.font = `600 ${Math.round(font)}px system-ui, sans-serif`;
    lines.forEach((line, i) => ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * font * 1.15));
    ctx.restore();
  });
  if (!tex) return null;
  const geo = new CylinderGeometry(r, r, len, 48, 1, true);
  // u = 0.25 faces +z (the viewer) after a quarter turn.
  geo.rotateY(-Math.PI / 2);
  geo.translate(p.x, p.y + 0.7 + len / 2, p.z);
  const m = mesh(geo, printed(tex, `sleeve:${key}`), 'marking');
  m.castShadow = false;
  m.renderOrder = 1;
  return m;
}

/** An SMA (DO-214AC) diode lying along x, cathode band at +x: moulded body, J-bend tabs. */
function smaDiode(kit: Kit, at: Place): void {
  const body = roundedBox(4.3, 2.15, 2.6, 0.2, 0.15);
  body.translate(0, 0.05, 0);
  kit.add(moulded(0x18181a, 0.5), body, at);
  const band = box(0.7, 0.03, 2.4);
  band.translate(1.35, 2.2, 0);
  kit.add(plastic(0x9da2a8, 0.5), band, at);
  for (const side of [-1, 1]) {
    const foot = box(1.25, 0.15, 1.45);
    foot.translate(side * 2.15, 0, 0);
    const riser = box(0.15, 1.1, 1.45);
    riser.translate(side * 2.22, 0, 0);
    kit.add(tin(), foot, at).add(tin(), riser, at);
  }
}

/**
 * A 3296W multi-turn trimmer standing on a board: a blue 9.53 mm square
 * body 4.83 mm thick along z (before `turn`), its brass adjusting screw in
 * the top at the −x end, on three tinned pins.
 */
function trimmer3296(kit: Kit, at: Place): void {
  const body = roundedBox(9.53, 9.53, 4.83, 0.35, 0.25);
  body.translate(0, 0.5, 0);
  kit.add(plastic(0x2357c4, 0.38), body, at);
  // The moulding's seam round the body's middle and the ejector mark on its side.
  const seam = roundedBox(9.6, 0.12, 4.9, 0.36, 0.02);
  seam.translate(0, 5.2, 0);
  kit.add(plastic(0x2357c4, 0.38), seam, at);
  const ejector = cylinderZ(0.9, 0.04, 24);
  ejector.translate(1.8, 3.6, 2.43);
  kit.add(plastic(0x1f4fb2, 0.3), ejector, at);
  const screw = cylinderY(1.1, 0.7, 32);
  screw.translate(-3.2, 9.95, 0);
  kit.add(metal(0xcfa75a, 0.25), screw, at);
  const slot = box(1.9, 0.12, 0.32);
  slot.translate(-3.2, 10.55, 0);
  kit.add(cavity(), slot, at);
  for (const x of [-2.54, 0, 2.54]) {
    const pin = box(0.5, 0.6, 0.5);
    pin.translate(x, 0, 0);
    kit.add(tin(), pin, at);
  }
}

/** A shielded SMD power inductor: a black ferrite body with tinned end terminals. */
function shieldedInductor(
  kit: Kit,
  p: { w: number; d: number; h: number; r: number },
  at: Place,
): void {
  kit.add(moulded(0x1e1e21, 0.62), roundedBox(p.w, p.h, p.d, p.r, 0.35), at);
  // The core's round top, a touch proud of the shield ring round it.
  const core = cylinderY(Math.min(p.w, p.d) * 0.34, 0.06, 48);
  core.translate(0, p.h, 0);
  kit.add(moulded(0x2a2a2c, 0.8), core, at);
  const gap = new CylinderGeometry(
    Math.min(p.w, p.d) * 0.36,
    Math.min(p.w, p.d) * 0.36,
    0.02,
    48,
    1,
    true,
  );
  gap.translate(0, p.h + 0.01, 0);
  kit.add(cavity(), gap, at);
  for (const side of [-1, 1]) {
    const term = box(0.25, Math.min(1.6, p.h * 0.4), p.d * 0.45);
    term.translate(side * (p.w / 2 + 0.1), 0, 0);
    kit.add(tin(), term, at);
  }
}

/** A SOT-23-6 package lying along x: 2.9 × 1.6 mm, three leads a side at 0.95 mm. */
function sot236(kit: Kit, at: Place): void {
  gullPackage(
    kit,
    { w: 2.9, d: 1.6, h: 1.0, alongX: 3, pitch: 0.95, lead: 0.6, leadWidth: 0.4 },
    at,
  );
}

/** An 0603 SMD LED's white body and tinned ends, its lens a separate light mesh. */
function smdLedBody(kit: Kit, at: Place): void {
  const body = box(1.1, 0.35, 0.8);
  kit.add(plastic(0xf2f0ea, 0.45), body, at);
  for (const side of [-1, 1]) {
    const end = roundedBox(0.3, 0.36, 0.8, 0.05, 0.04);
    end.translate(side * 0.65, 0, 0);
    kit.add(tin(), end, at);
  }
}

/** The lit lens of an 0603 LED at `at` (its body's centre): a `light:<primitive>` mesh. */
function ledLens(
  cache: GeometryCache,
  key: string,
  primitive: string,
  colour: { off: number; on: number },
  at: { x: number; y: number; z: number; turn?: number },
): Object3D {
  return mesh(
    cache.part(`power:${key}:led:${primitive}`, () => {
      const geo = roundedBox(1.0, 0.22, 0.72, 0.12, 0.08);
      if (at.turn) geo.rotateY(at.turn);
      geo.translate(at.x, at.y + 0.35, at.z);
      return geo;
    }),
    lightMaterial(colour.off, colour.on, { translucent: true }),
    `light:${primitive}`,
  );
}

const LED = {
  red: { off: 0x7a2424, on: 0xff2a2a },
  blue: { off: 0x253a86, on: 0x3a74ff },
  green: { off: 0x1f6a34, on: 0x33ff6a },
} as const;

// ---------------------------------------------------------------------------
// Bench modules on header pins
// ---------------------------------------------------------------------------

/** One header pin standing on the Bench: pointed tail, square shaft, pointed tip at `top`. */
function benchPinGeometry(top: number): BufferGeometry {
  const tail = cylinderY(0.12, 0.35, 4, 0.45);
  tail.rotateY(Math.PI / 4);
  const shaft = box(0.64, top - 0.75, 0.64);
  shaft.translate(0, 0.35, 0);
  const tip = cylinderY(0.45, 0.4, 4, 0.12);
  tip.rotateY(Math.PI / 4);
  tip.translate(0, top - 0.4, 0);
  return mergeGeometries([tail, shaft, tip]);
}

/**
 * A Bench module's board on its header pins: the board on the pins' tails,
 * a moulded spacer over the board at every Pin, the pins standing up for
 * Wires (`socket-<pin>`), and the solder joints on the board's underside.
 */
function benchModuleBoard(
  g: Group,
  kit: Kit,
  cache: GeometryCache,
  def: ComponentDefinition,
  board: { w: number; d: number; x: number; z: number; colour: number; r?: number },
): void {
  modulePcb(
    kit,
    { w: board.w, d: board.d, h: PCB, r: board.r ?? 0.8, colour: board.colour },
    { x: board.x, y: FOOT, z: board.z },
  );
  for (const [x, z] of spots(def)) {
    const spacer = roundedBox(P - 0.08, 2.5, P - 0.08, 0.25, 0.12);
    spacer.translate(x, BENCH_TOP, z);
    kit.add(moulded(0x141416, 0.5), spacer);
    // The joint under the board: a tinned pad and a cone of solder round the pin.
    const pad = cylinderY(1.0, 0.03, 24);
    pad.translate(x, FOOT - 0.03, z);
    const cone = cylinderY(0.38, 0.42, 24, 0.85);
    cone.translate(x, FOOT - 0.45, z);
    kit.add(tin(), pad, {}).add(tin(), cone, {});
    // The pad's tinned ring showing round the spacer on top.
    const ring = roundedBox(P + 0.2, 0.03, P + 0.2, 0.3, 0.01);
    ring.translate(x, BENCH_TOP, z);
    kit.add(tin(), ring);
  }
  const top = benchWireHeight(def);
  for (const pin of def.pins) {
    const m = mesh(
      cache.part(`power:bench-pin:${top}`, () => benchPinGeometry(top)),
      goldPlate(),
      `socket-${pin.id}`,
    );
    m.position.set(pin.offset.x * P, 0, pin.offset.z * P);
    g.add(m);
  }
}

// ---------------------------------------------------------------------------
// Pentawatt (TO-220-5) power amplifier
// ---------------------------------------------------------------------------

/** The Pentawatt's sizes (mm), from the package drawing. */
const PENTA = {
  /** Moulded body: width, height, depth in front of the tab. */
  w: 10.4,
  h: 9.2,
  d: 3.2,
  /** The tab: thickness, height from the body's base, its hole's centre and diameter. */
  tab: 1.3,
  tabH: 15.4,
  holeY: 12.6,
  hole: 3.75,
  /** Lead pitch at the body, lead width and thickness. */
  pitch: 1.7,
  leadW: 0.85,
  leadT: 0.45,
  /** The body's base above the breadboard: leads run this far down. */
  base: 6,
} as const;

/** The tab outline (x across, y up from the body's base), with its hole and side notches. */
function pentawattTab(): BufferGeometry {
  const s = new Shape();
  const w = PENTA.w / 2;
  const n = PENTA.tabH - 2.6;
  s.moveTo(-w, 0);
  s.lineTo(w, 0);
  s.lineTo(w, n);
  s.lineTo(w - 0.4, n + 0.25);
  s.lineTo(w - 0.4, n + 0.95);
  s.lineTo(w, n + 1.2);
  s.lineTo(w, PENTA.tabH - 0.3);
  s.lineTo(w - 0.3, PENTA.tabH);
  s.lineTo(-w + 0.3, PENTA.tabH);
  s.lineTo(-w, PENTA.tabH - 0.3);
  s.lineTo(-w, n + 1.2);
  s.lineTo(-w + 0.4, n + 0.95);
  s.lineTo(-w + 0.4, n + 0.25);
  s.lineTo(-w, n);
  s.closePath();
  const hole = new Path();
  hole.absarc(0, PENTA.holeY, PENTA.hole / 2, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return new ExtrudeGeometry(s, {
    depth: PENTA.tab - 0.16,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2,
    curveSegments: 48,
  });
}

/**
 * A TDA2030-style amplifier in a vertical Pentawatt: moulded body with its
 * chamfered top, seam and ejector marks in front of a tinned tab with its
 * mounting hole; five leads at 1.7 mm formed out onto the 2.54 mm Holes,
 * leads 2 and 4 joggled one row forward.
 */
const pentawattBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const pins = spots(def);
  const xs = pins.map(([x]) => x);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const base = PENTA.base;
  // The tab's back is 2.3 mm behind the lead plane (z = 0), the body in front of it.
  const tabBack = -2.3;
  const bodyBack = tabBack + PENTA.tab;
  const bodyZ = bodyBack + PENTA.d / 2;
  const front = bodyBack + PENTA.d;
  const kit = new Kit();
  const epoxyBody = moulded(0x18181a, 0.5);
  const body = roundedBox(PENTA.w, PENTA.h, PENTA.d, 0.3, 0.3);
  body.translate(cx, base, bodyZ);
  kit.add(epoxyBody, body);
  // The parting-line seam, a hair proud all round the body's sides.
  const seam = roundedBox(PENTA.w + 0.08, PENTA.h - 0.5, 0.14, 0.32, 0.02);
  seam.translate(cx, base + 0.2, bodyZ - 0.2);
  kit.add(epoxyBody, seam);
  // Two ejector-pin marks on the front, and the pin-1 dimple by lead 1.
  for (const [dx, dy, r] of [
    [-2.9, 6.9, 0.75],
    [2.9, 6.9, 0.75],
    [-4.2, 1.2, 0.4],
  ] as const) {
    const mark = cylinderZ(r, 0.06, 28);
    mark.translate(cx + dx, base + dy, front + 0.01);
    kit.add(moulded(0x101012, 0.32), mark);
  }
  const tab = pentawattTab();
  tab.translate(cx, base, tabBack + 0.08);
  kit.add(tin(), tab);
  // Lead shoulders, wider where they leave the body, and the formed leads down to the board.
  const leadTop = 1.2;
  pins.forEach(([tx, tz], i) => {
    const bx = cx + (i - (pins.length - 1) / 2) * PENTA.pitch;
    const shoulder = box(1.25, 1.1, PENTA.leadT);
    shoulder.translate(bx, base - 1.0, 0);
    kit.add(tin(), shoulder);
    const path = fillet(
      [
        new Vector3(bx, base - 0.9, 0),
        new Vector3(bx, base - 2.0, 0),
        new Vector3(tx, base - 3.8, tz),
        new Vector3(tx, leadTop, tz),
      ],
      0.9,
      8,
    );
    kit.add(tin(), stampedLead(path, PENTA.leadW, PENTA.leadT, new Vector3(0, 0, 1)));
  });
  kit.into(g, cache, 'power:pentawatt', 'body');
  // Each lead's straight end, down into its Hole: the Pin's lead.
  def.pins.forEach((pin, i) => {
    const [x, z] = pins[i]!;
    g.add(
      mesh(
        cache.part(`power:pentawatt:leg:${x}:${z}`, () => {
          const leg = box(PENTA.leadW, leadTop + 0.05 - D, PENTA.leadT);
          leg.translate(x, D, z);
          return leg;
        }),
        tin(),
        `leg-${pin.id}`,
      ),
    );
  });
  const label = def.geometry.params?.label;
  ink(
    g,
    `pentawatt:${String(label ?? '')}`,
    [typeof label === 'string' ? label : 'TDA2030', 'GK 9C 413'],
    { w: 8.4, h: 3.4 },
    { x: cx, y: base + 4.6, z: front + 0.02 },
    { vertical: true, colour: 'rgba(170,172,176,0.85)' },
  );
  return g;
};

// ---------------------------------------------------------------------------
// PAM8403 class-D amplifier board
// ---------------------------------------------------------------------------

/**
 * The small green PAM8403 board, 21 × 18 mm, on the Bench: the SOP-16 amp in
 * the middle, its supply decoupling, the two input coupling caps by the
 * input header, power and inputs along the near edge, the speaker outputs
 * along the far edge.
 */
const pam8403Builder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const size = { w: 21, d: 18 };
  const c = { x: 2.5 * P, z: -3 * P };
  const kit = new Kit();
  benchModuleBoard(g, kit, cache, def, { ...size, ...c, colour: MASK.green });
  const y = BENCH_TOP;
  gullPackage(
    kit,
    { w: 9.9, d: 3.9, h: 1.45, alongX: 8, pitch: 1.27, lead: 1.05 },
    { x: c.x, y, z: c.z },
  );
  chips(
    kit,
    [
      // Input coupling caps beside L and R, the bulk and the bypass caps on the supply.
      [5.08, -3.1, '0805', 'c', true],
      [15.0, -3.1, '0805', 'c', true],
      [-2.6, c.z, '1206', 'c', true],
      [-2.6, c.z - 3.4, '0603', 'c', true],
      [15.2, c.z, '0603', 'c', true],
      [15.2, c.z - 2.4, '0603', 'r', true],
      [-2.6, c.z + 3.2, '0603', 'r', true],
      [6.35, -12.4, '0603', 'c'],
    ],
    y,
  );
  kit.into(g, cache, 'power:pam8403', 'body');
  ink(g, 'pam8403', ['PAM8403', 'A2346'], { w: 8.2, h: 2.6 }, { x: c.x, y: y + 1.57, z: c.z });
  const print = boardPrint('pam8403', size, c, y + 0.012, TRACE.green, (pen) => {
    const pinAt = (id: string) => {
      const pin = def.pins.find((p) => p.id === id);
      return pin ? ([pin.offset.x * P, pin.offset.z * P] as const) : ([0, 0] as const);
    };
    // Supply and input traces to the chip's leads, outputs to the far pads.
    const lead = (i: number, near: boolean) =>
      [c.x + (i - 3.5) * 1.27, c.z + (near ? 2.9 : -2.9)] as const;
    pen.trace([pinAt('vcc'), [0, -3], lead(0, true)], 0.6);
    pen.trace([pinAt('gnd'), [2.54, -2.4], lead(2, true)], 0.6);
    pen.trace([pinAt('l'), [7.62, -2.2], [5.08, -4], lead(4, true)]);
    pen.trace([pinAt('r'), [12.7, -2.2], [15.0, -4], lead(7, true)]);
    pen.trace([pinAt('lp'), [0, -11], lead(0, false)], 0.6);
    pen.trace([pinAt('ln'), [2.54, -11.5], lead(1, false)], 0.6);
    pen.trace([pinAt('rn'), [10.16, -11.5], lead(6, false)], 0.6);
    pen.trace([pinAt('rp'), [12.7, -11], lead(7, false)], 0.6);
    for (const [x, z] of [
      [-1.2, -6],
      [14, -9.4],
      [4.6, -12.6],
      [8.1, -12.6],
      [16, -13.4],
    ] as const)
      pen.via(x, z);
    for (const pin of def.pins) {
      const [x, z] = [pin.offset.x * P, pin.offset.z * P];
      pen.text(pin.name, x, z === 0 ? z - 2.05 : z + 2.05, 0.72);
    }
    pen.outline(c.x, c.z, 10.6, 4.4);
    pen.text('PAM8403', c.x, c.z + 3.6, 0.75);
  });
  if (print) g.add(print);
  return g;
};

// ---------------------------------------------------------------------------
// TP4056 Li-ion charger with protection
// ---------------------------------------------------------------------------

/** A package's own date and lot code line, the same every time for the same `key`. */
const lotLine = (key: string): string => {
  const l = lotCode(`power:${key}`);
  return `${l.date} ${l.lot}`;
};

/**
 * The blue 26 × 17.5 mm charger board: the USB-C socket overhanging its
 * input end, the TP4056 (ESOP-8) with its 1.2 kΩ program resistor and the
 * red (charging) and blue (done) LEDs, the DW01A protector and the 8205A
 * dual MOSFET by the battery and output pads.
 */
const tp4056Builder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const size = { w: 26, d: 17.5 };
  const c = { x: 4 * P, z: -3 * P };
  const y = BENCH_TOP;
  const kit = new Kit();
  benchModuleBoard(g, kit, cache, def, { ...size, ...c, colour: MASK.blue });
  // The USB-C socket at the input end, its mouth just past the board's edge.
  const usbX = c.x - size.w / 2 + 7.4 / 2 - 0.6;
  usbC(kit, { x: usbX, y, z: c.z, turn: Math.PI });
  // The shell's four through-hole legs, soldered, and the seam where it folds shut.
  for (const dx of [-2.6, 1.9])
    for (const side of [-1, 1]) {
      const leg = roundedBox(1.1, 1.2, 0.5, 0.15, 0.1);
      leg.translate(usbX + dx, y, c.z + side * (8.9 / 2 + 0.15));
      const joint = cylinderY(0.75, 0.2, 24, 0.95);
      joint.translate(usbX + dx, y, c.z + side * (8.9 / 2 + 0.35));
      kit.add(nickel(), leg).add(tin(), joint);
    }
  const seam = box(5.4, 0.02, 0.12);
  seam.translate(usbX - 0.2, y + 3.2, c.z);
  kit.add(cavity(), seam);
  gullPackage(
    kit,
    { w: 4.9, d: 3.9, h: 1.5, alongX: 4, pitch: 1.27, lead: 1.05 },
    { x: 8.6, y, z: -9.4 },
  );
  sot236(kit, { x: 13.4, y, z: -4.6 });
  gullPackage(
    kit,
    { w: 3.0, d: 4.4, h: 1.0, alongX: 4, pitch: 0.65, lead: 1.0 },
    { x: 14.6, y, z: -11.4 },
  );
  chips(
    kit,
    [
      // The program resistor (marked 122), the LED resistors, input and battery caps.
      [5.0, -3.0, '0603', 'r'],
      [12.4, -1.9, '0603', 'r'],
      [11.6, -14.9, '0603', 'r'],
      [4.8, -13.6, '0805', 'c', true],
      [18.2, -7.6, '0805', 'c', true],
      [9.8, -14.9, '0603', 'c'],
      [16.8, -2.0, '0603', 'c'],
    ],
    y,
  );
  smdLedBody(kit, { x: 7.6, y, z: -2.6 });
  smdLedBody(kit, { x: 10.0, y, z: -2.6 });
  kit.into(g, cache, 'power:tp4056', 'body');
  g.add(ledLens(cache, 'tp4056', 'chrgLed', LED.red, { x: 7.6, y, z: -2.6 }));
  g.add(ledLens(cache, 'tp4056', 'stdbyLed', LED.blue, { x: 10.0, y, z: -2.6 }));
  ink(
    g,
    'tp4056',
    ['TP4056', lotLine('tp4056')],
    { w: 4.0, h: 2.2 },
    { x: 8.6, y: y + 1.62, z: -9.4 },
  );
  ink(g, 'dw01a', ['DW01A'], { w: 2.5, h: 0.9 }, { x: 13.4, y: y + 1.12, z: -4.6 });
  ink(
    g,
    'fs8205',
    ['8205A', lotCode('power:8205a').lot],
    { w: 2.6, h: 2.2 },
    { x: 14.6, y: y + 1.12, z: -11.4 },
  );
  ink(
    g,
    'tp4056:r',
    ['122'],
    { w: 1.0, h: 0.55 },
    { x: 5.0, y: y + 0.46, z: -3.0 },
    {
      colour: '#f2f2f2',
    },
  );
  const print = boardPrint('tp4056', size, c, y + 0.012, TRACE.blue, (pen) => {
    pen.trace(
      [
        [0, 0],
        [4, -5.5],
        [6.4, -8.4],
      ],
      0.7,
    );
    pen.trace(
      [
        [0, -15.24],
        [3.6, -13.6],
        [6.4, -10.4],
      ],
      0.7,
    );
    pen.trace(
      [
        [10.8, -8.4],
        [12.4, -7.6],
        [20.32, -5.08],
      ],
      0.6,
    );
    pen.trace(
      [
        [16.4, -11.4],
        [20.32, -10.16],
      ],
      0.6,
    );
    pen.trace(
      [
        [20.32, 0],
        [18.2, -3.6],
        [20.32, -5.08],
      ],
      0.7,
    );
    pen.trace(
      [
        [20.32, -15.24],
        [16.6, -13.8],
      ],
      0.7,
    );
    pen.trace(
      [
        [13.4, -5.8],
        [14.6, -9.2],
      ],
      0.3,
    );
    pen.trace(
      [
        [7.6, -2.6],
        [7.4, -7.4],
      ],
      0.3,
    );
    pen.trace(
      [
        [10, -2.6],
        [9.8, -7.4],
      ],
      0.3,
    );
    for (const [x, z] of [
      [3.6, -6.2],
      [11.8, -11.8],
      [17.0, -9.6],
      [16.2, -5.2],
      [6.2, -12.8],
    ] as const)
      pen.via(x, z);
    pen.text('IN+', 0, -2.15, 0.75);
    pen.text('IN−', 0, -13.1, 0.75);
    for (const [name, z] of [
      ['OUT+', 0],
      ['B+', -5.08],
      ['B−', -10.16],
      ['OUT−', -15.24],
    ] as const)
      pen.text(name, 17.4, z, 0.72);
    pen.outline(8.6, -9.4, 5.4, 4.4);
    pen.text('CHRG', 7.6, -1.2, 0.5);
    pen.text('STDBY', 10.2, -1.2, 0.5);
  });
  if (print) g.add(print);
  return g;
};

// ---------------------------------------------------------------------------
// MT3608 boost converter
// ---------------------------------------------------------------------------

/**
 * The blue 36 × 17 mm boost board: input cap, the 22 µH CD54-size inductor,
 * the MT3608 (SOT-23-6), the SS34 Schottky, the blue 3296W trimmer that sets
 * the output and the output cap, pads at the four corners.
 */
const mt3608Builder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const size = { w: 36, d: 17 };
  const c = { x: 6.5 * P, z: -2.5 * P };
  const y = BENCH_TOP;
  const kit = new Kit();
  benchModuleBoard(g, kit, cache, def, { ...size, ...c, colour: MASK.blue });
  shieldedInductor(kit, { w: 5.8, d: 5.2, h: 4.5, r: 1.4 }, { x: 10.2, y, z: c.z });
  sot236(kit, { x: 15.6, y, z: c.z - 3.4 });
  smaDiode(kit, { x: 17.6, y, z: c.z + 3.0 });
  trimmer3296(kit, { x: 24, y, z: c.z - 3.2 });
  chips(
    kit,
    [
      [4.6, c.z, '1206', 'c', true],
      [30.4, c.z, '1206', 'c', true],
      [15.0, -0.8, '0603', 'r'],
      [16.8, -0.8, '0603', 'r'],
      [14.8, c.z - 5.8, '0603', 'c'],
      [6.4, c.z + 5.4, '0603', 'c'],
    ],
    y,
  );
  kit.into(g, cache, 'power:mt3608', 'body');
  ink(
    g,
    'mt3608:ind',
    ['220'],
    { w: 3.0, h: 1.5 },
    { x: 10.2, y: y + 4.58, z: c.z },
    {
      colour: '#d8d8d8',
    },
  );
  ink(
    g,
    'mt3608',
    ['MT3608', lotLine('mt3608')],
    { w: 2.6, h: 1.3 },
    { x: 15.6, y: y + 1.12, z: c.z - 3.4 },
  );
  ink(g, 'mt3608:d', ['SS34'], { w: 2.8, h: 1.2 }, { x: 17.2, y: y + 2.24, z: c.z + 3.0 });
  ink(
    g,
    'mt3608:pot',
    ['3296', 'W104'],
    { w: 3.6, h: 3.0 },
    { x: 24.6, y: y + 5.6, z: c.z - 3.2 + 2.44 },
    { vertical: true, colour: '#eef2ff' },
  );
  const print = boardPrint('mt3608', size, c, y + 0.012, TRACE.blue, (pen) => {
    pen.trace(
      [
        [0, 0],
        [4.6, -3.0],
        [7.2, c.z],
      ],
      0.9,
    );
    pen.trace(
      [
        [0, -12.7],
        [4.6, -10.4],
        [12.0, -12.2],
        [15.6, -10.6],
      ],
      0.9,
    );
    pen.trace(
      [
        [13.1, c.z],
        [15.6, c.z - 2.4],
      ],
      0.6,
    );
    pen.trace(
      [
        [13.1, c.z],
        [15.4, c.z + 3.0],
      ],
      0.6,
    );
    pen.trace(
      [
        [19.8, c.z + 3.0],
        [30.4, c.z + 1.4],
        [33.02, 0],
      ],
      0.9,
    );
    pen.trace(
      [
        [30.4, c.z - 1.4],
        [33.02, -12.7],
      ],
      0.9,
    );
    pen.trace(
      [
        [16.8, -0.8],
        [21.4, -2.2],
        [21.4, c.z - 3.2],
      ],
      0.3,
    );
    for (const [x, z] of [
      [8, -1.6],
      [12.5, -11.4],
      [21.6, -1.2],
      [27.2, -11.6],
      [31, -5.4],
    ] as const)
      pen.via(x, z);
    pen.text('VIN+', 4.2, 0.2, 0.85);
    pen.text('VIN−', 4.2, -12.9, 0.85);
    pen.text('VOUT+', 28.4, 0.2, 0.85);
    pen.text('VOUT−', 28.4, -12.9, 0.85);
    pen.outline(10.2, c.z, 6.6, 6.0);
  });
  if (print) g.add(print);
  return g;
};

// ---------------------------------------------------------------------------
// LM2596 buck converter
// ---------------------------------------------------------------------------

/** The TO-263-5 (D²PAK) sizes (mm): body, the tab under it, five leads at 1.7 mm. */
const D2PAK = { w: 10.1, d: 8.9, h: 4.45, tabOut: 1.4 } as const;

/**
 * A TO-263-5 power package lying with its leads towards −z (before `turn`):
 * moulded body with its chamfered top edge on the tinned heat tab, whose
 * end shows behind it, and five gull-wing leads.
 */
function to263(kit: Kit, at: Place): void {
  const tab = new Shape();
  const hw = D2PAK.w / 2 - 0.4;
  const back = D2PAK.d / 2 + D2PAK.tabOut;
  tab.moveTo(-hw, -D2PAK.d / 2 + 1);
  tab.lineTo(hw, -D2PAK.d / 2 + 1);
  tab.lineTo(hw, back - 0.8);
  tab.lineTo(hw - 0.8, back);
  tab.lineTo(-hw + 0.8, back);
  tab.lineTo(-hw, back - 0.8);
  tab.closePath();
  const plate = new ExtrudeGeometry(tab, { depth: 1.3, bevelEnabled: false });
  plate.rotateX(Math.PI / 2);
  plate.translate(0, 1.3, 0);
  kit.add(tin(), plate, at);
  const body = roundedBox(D2PAK.w, D2PAK.h - 0.05, D2PAK.d, 0.3, 0.45);
  body.translate(0, 0.05, 0);
  kit.add(moulded(0x18181a, 0.5), body, at);
  const ejector = cylinderY(0.9, 0.03, 28);
  ejector.translate(-3, D2PAK.h, -2.4);
  kit.add(moulded(0x101012, 0.32), ejector, at);
  // Five gull-wing leads out of the front face (−z), down a formed knee to their feet.
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 1.7;
    const path = fillet(
      [
        new Vector3(x, 1.6, -D2PAK.d / 2 + 0.4),
        new Vector3(x, 1.6, -D2PAK.d / 2 - 1.6),
        new Vector3(x, 0.25, -D2PAK.d / 2 - 2.8),
        new Vector3(x, 0.25, -D2PAK.d / 2 - 5.1),
      ],
      0.5,
    );
    kit.add(tin(), stampedLead(path, 0.8, 0.5, new Vector3(0, 1, 0)), at);
  }
}

/**
 * The blue 43 × 21 mm buck board: the input and output electrolytics at its
 * ends, the LM2596S-ADJ (TO-263-5) with the SS34 catch diode in front of
 * it, the 47 µH shielded inductor, the blue 3296W trimmer and the red power
 * LED.
 */
const lm2596Builder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const size = { w: 43, d: 21 };
  const c = { x: 8 * P, z: -3.5 * P };
  const y = BENCH_TOP;
  const kit = new Kit();
  benchModuleBoard(g, kit, cache, def, { ...size, ...c, colour: MASK.blue });
  const capIn = { x: 5.4, y, z: c.z, r: 4, h: 11.5, sleeve: 0x1a1a1d };
  const capOut = { x: 37.5, y, z: c.z, r: 4, h: 11.5, sleeve: 0x1a1a1d };
  electrolytic(kit, capIn);
  electrolytic(kit, capOut);
  to263(kit, { x: 15.6, y, z: -8.6 });
  smaDiode(kit, { x: 15.6, y, z: -0.6 });
  shieldedInductor(kit, { w: 12, d: 12, h: 7.6, r: 2.4 }, { x: 27.4, y, z: -7.6 });
  trimmer3296(kit, { x: 27.6, y, z: -16.4 });
  smdLedBody(kit, { x: 34.4, y, z: -17.5 });
  chips(
    kit,
    [
      [34.4, -15.4, '0603', 'r'],
      [9.6, -16.6, '0805', 'c', true],
      [20.6, -16.8, '0603', 'r', true],
      [21.6, -16.8, '0603', 'r', true],
      [21.8, -0.8, '0805', 'c'],
    ],
    y,
  );
  kit.into(g, cache, 'power:lm2596', 'body');
  g.add(ledLens(cache, 'lm2596', 'led', LED.red, { x: 34.4, y, z: -17.5 }));
  ink(
    g,
    'lm2596',
    ['LM2596S', '-ADJ', lotLine('lm2596')],
    { w: 8.0, h: 4.0 },
    { x: 15.6, y: y + D2PAK.h + 0.02, z: -8.6 + 1.0 },
  );
  ink(g, 'lm2596:d', ['SS34'], { w: 2.8, h: 1.2 }, { x: 15.2, y: y + 2.24, z: -0.6 });
  ink(
    g,
    'lm2596:ind',
    ['470'],
    { w: 5, h: 2.4 },
    { x: 27.4, y: y + 7.68, z: -7.6 },
    {
      colour: '#d8d8d8',
    },
  );
  ink(
    g,
    'lm2596:pot',
    ['3296', 'W103'],
    { w: 3.6, h: 3.0 },
    { x: 26.8, y: y + 5.6, z: -16.4 + 2.44 },
    { vertical: true, colour: '#eef2ff' },
  );
  for (const [cap, text] of [
    [capIn, ['220µF', '50V']],
    [capOut, ['330µF', '35V']],
  ] as const) {
    const sleeve = sleevePrint(`lm2596:${text[0]}`, cap, text, {
      ink: '#c9a64a',
      stripe: '#c9a64a',
      sleeve: '#1a1a1d',
    });
    if (sleeve) g.add(sleeve);
  }
  const print = boardPrint('lm2596', size, c, y + 0.012, TRACE.blue, (pen) => {
    pen.trace(
      [
        [0, 0],
        [5.4, -3],
        [12.2, -14.4],
      ],
      1.2,
    );
    pen.trace(
      [
        [0, -17.78],
        [9.4, -18.4],
        [33, -18.6],
        [40.64, -17.78],
      ],
      1.4,
    );
    pen.trace(
      [
        [17.3, -14.4],
        [21.4, -12.6],
        [21.4, -7.6],
      ],
      1.0,
    );
    pen.trace(
      [
        [15.6, -2.4],
        [21.4, -4.4],
      ],
      1.0,
    );
    pen.trace(
      [
        [33.4, -7.6],
        [37.2, -4],
        [40.64, 0],
      ],
      1.2,
    );
    pen.trace(
      [
        [19, -14.4],
        [22, -16.8],
        [27.6, -16.4],
      ],
      0.35,
    );
    pen.trace(
      [
        [34.4, -16.7],
        [37, -12.6],
      ],
      0.35,
    );
    for (const [x, z] of [
      [10.6, -3.2],
      [21, -2.6],
      [33.6, -1.6],
      [10.4, -12.8],
      [24.4, -12.4],
      [36.4, -14.2],
    ] as const)
      pen.via(x, z);
    pen.text('IN+', 3.6, 0.25, 0.9);
    pen.text('IN−', 3.6, -18.0, 0.9);
    pen.text('OUT+', 36.6, 0.25, 0.9);
    pen.text('OUT−', 37.4, -18.0, 0.9);
    pen.outline(15.6, -8.6, 11, 10.2);
  });
  if (print) g.add(print);
  return g;
};

// ---------------------------------------------------------------------------
// MB102 breadboard power supply
// ---------------------------------------------------------------------------

/** The MB102's board and where its rail jumpers sit (mm, model coordinates). */
const MB102 = {
  w: 34,
  d: 53,
  /** The board runs from just outside the rail pins in over the terminal strips. */
  x0: -5,
  jumperX: 19.46,
  /** Each jumper header's two rows (z), for the top and bottom rails. */
  topZ: 3.0,
  bottomZ: 42.7,
} as const;

/** The jumper's three positions, along x from `jumperX`. */
export const RAIL_POSITIONS = ['5V', 'off', '3.3V'] as const;

/** Where a rail's jumper cap sits: 0, 1 or 2 pitches along its header. */
function railColumn(value: unknown): number {
  const i = RAIL_POSITIONS.indexOf(String(value) as (typeof RAIL_POSITIONS)[number]);
  return i < 0 ? 0 : i;
}

/**
 * A USB-A receptacle opening towards +x: a nickel shell round a deep mouth,
 * its white tongue carrying four gold contacts, spring latches on top.
 */
function usbA(kit: Kit, at: Place): void {
  const len = 14;
  const w = 13.1;
  const h = 5.7;
  const shell = new Shape();
  const hw = w / 2;
  const r = 0.5;
  shell.moveTo(-hw + r, 0);
  shell.lineTo(hw - r, 0);
  shell.absarc(hw - r, r, r, -Math.PI / 2, 0, false);
  shell.lineTo(hw, h - r);
  shell.absarc(hw - r, h - r, r, 0, Math.PI / 2, false);
  shell.lineTo(-hw + r, h);
  shell.absarc(-hw + r, h - r, r, Math.PI / 2, Math.PI, false);
  shell.lineTo(-hw, r);
  shell.absarc(-hw + r, r, r, Math.PI, Math.PI * 1.5, false);
  const mouth = new Path();
  const t = 0.3;
  mouth.moveTo(-hw + t, t);
  mouth.lineTo(-hw + t, h - t);
  mouth.lineTo(hw - t, h - t);
  mouth.lineTo(hw - t, t);
  mouth.closePath();
  shell.holes.push(mouth);
  const g = new ExtrudeGeometry(shell, { depth: len, bevelEnabled: false, curveSegments: 6 });
  // Shape (x, y) → (z, y), extrusion → x.
  g.rotateY(Math.PI / 2);
  g.translate(-len / 2, 0, 0);
  kit.add(nickel(), g, at);
  const backWall = box(0.3, h - 2 * t, w - 2 * t);
  backWall.translate(-len / 2 + 0.3, t, 0);
  kit.add(cavity(), backWall, at);
  const floor = box(len - 0.6, 0.05, w - 2 * t);
  floor.translate(0, t, 0);
  kit.add(cavity(), floor, at);
  const tongue = box(len - 1.6, 1.8, 11);
  tongue.translate(-0.5, h - t - 2.6, 0);
  kit.add(plastic(0xf2f0e8, 0.45), tongue, at);
  for (const z of [-3.75, -1.25, 1.25, 3.75]) {
    const contact = box(6.5, 0.05, 1.0);
    contact.translate(len / 2 - 4.6, h - t - 2.65, z);
    kit.add(goldPlate(), contact, at);
  }
  for (const z of [-3.2, 3.2]) {
    const latch = box(2.4, 0.08, 1.4);
    latch.translate(len / 2 - 3, h, z);
    kit.add(cavity(), latch, at);
  }
  // The flanges folded out at the mouth, and the shell's solder legs.
  for (const side of [-1, 1]) {
    const flange = box(0.3, h - 0.6, 0.9);
    flange.translate(len / 2 - 0.15, 0.3, side * (hw + 0.4));
    kit.add(nickel(), flange, at);
  }
}

/** A DC barrel jack (5.5/2.1 mm) opening towards +x: a moulded body with a round collar and bore. */
function dcJack(kit: Kit, at: Place): void {
  const len = 14.2;
  const w = 9;
  const h = 11;
  const boreY = 6.5;
  kit.add(moulded(0x18181a, 0.5), roundedBox(len, h, w, 0.6, 0.4), at);
  const collar = cylinderX(4.3, 1.2, 48);
  collar.translate(len / 2 + 0.6 - 0.1, boreY, 0);
  kit.add(moulded(0x18181a, 0.5), collar, at);
  const bore = cylinderX(3.15, 0.3, 48);
  bore.translate(len / 2 + 1.08, boreY, 0);
  kit.add(cavity(), bore, at);
  const pin = cylinderX(1.0, 0.4, 32);
  pin.translate(len / 2 + 1.2, boreY, 0);
  kit.add(tin(), pin, at);
  // Moulded ribs along the top, as on the real body.
  for (const z of [-2.4, 0, 2.4]) {
    const rib = box(len - 3, 0.25, 0.5);
    rib.translate(-1, h, z);
    kit.add(moulded(0x18181a, 0.5), rib, at);
  }
}

/** A square latching push switch's body: moulded, in a nickel frame (the stem is separate). */
function latchingSwitch(kit: Kit, at: Place): void {
  kit.add(moulded(0x18181a, 0.5), roundedBox(8.5, 6.6, 8.5, 0.4, 0.2), at);
  const frame = roundedBox(8.7, 0.3, 8.7, 0.45, 0.06);
  frame.translate(0, 6.6, 0);
  kit.add(nickel(), frame, at);
  for (const side of [-1, 1]) {
    const strap = box(0.25, 5.2, 4.2);
    strap.translate(side * 4.36, 1.2, 0);
    kit.add(nickel(), strap, at);
  }
}

/** How far the switch's stem stands above its frame, latched in (on) and out (off). */
export const MB102_STEM = { on: 1.6, off: 3.6 } as const;

/**
 * The MB102 breadboard supply, 53 × 34 mm, across the breadboard on male
 * pins down into its four power rails. The DC jack and the USB-A socket face
 * out over the breadboard's end, with the latching power switch and the
 * green power LED between them; two 1117 regulators (5 V and 3.3 V) with
 * their caps and the reverse-protection diode; a 2 × 4 output header; and
 * one 2 × 3 jumper header per rail side whose cap picks 5V, OFF or 3.3V.
 * The switch's stem is latched down while the Setting `on` is true.
 */
const mb102Builder: Builder = (cache, settings, def) => {
  const g = new Group();
  const size = { w: MB102.w, d: MB102.d };
  const zs = def.pins.map((pin) => pin.offset.z * P);
  const c = { x: MB102.x0 + MB102.w / 2, z: (Math.min(...zs) + Math.max(...zs)) / 2 };
  const kit = new Kit();
  modulePcb(kit, { ...size, h: PCB, r: 1.2, colour: MASK.red }, { x: c.x, y: HEADER, z: c.z });
  for (const [x, z] of spots(def)) solderJoint(kit, x, z, TOP, 0.9);
  headerSpacers(kit, spots(def), HEADER);
  const edge = MB102.x0;
  dcJack(kit, { x: edge + 14.2 / 2 - 1.2, y: TOP, z: 8.8, turn: Math.PI });
  usbA(kit, { x: edge + 14 / 2 - 1.0, y: TOP, z: 41.2, turn: Math.PI });
  latchingSwitch(kit, { x: edge + 5.6, y: TOP, z: 19.4 });
  smaDiode(kit, { x: 12.6, y: TOP, z: 6.4 });
  sot223(kit, { x: 15.6, y: TOP, z: 13.8 });
  sot223(kit, { x: 15.6, y: TOP, z: 34.4 });
  for (const z of [21.4, 27.0])
    electrolytic(kit, { x: 9.8, y: TOP, z, r: 2.5, h: 7, sleeve: 0x1a1a1d });
  smdLedBody(kit, { x: edge + 5.6, y: TOP, z: 27.4 });
  chips(
    kit,
    [
      [edge + 5.6, 29.6, '0603', 'r'],
      [20.8, 13.8, '0805', 'c', true],
      [20.8, 34.4, '0805', 'c', true],
      [10.4, 13.8, '0805', 'c', true],
      [10.4, 34.4, '0805', 'c', true],
    ],
    TOP,
  );
  // The 2 × 4 output header in the middle, rows along x.
  maleHeader(kit, { n: 4, rows: 2, above: 8.5 }, { x: 22, y: TOP, z: c.z, turn: Math.PI / 2 });
  // The two rail selectors: 2 × 3 headers, the cap bridging the rows at one column.
  for (const z of [MB102.topZ, MB102.bottomZ])
    maleHeader(kit, { n: 3, rows: 2, above: 8.5 }, { x: MB102.jumperX + P, y: TOP, z: z + P / 2 });
  kit.into(g, cache, 'power:mb102', 'body');
  for (const [side, z, value] of [
    ['top', MB102.topZ, settings.topRail],
    ['bottom', MB102.bottomZ, settings.bottomRail],
  ] as const) {
    const column = railColumn(value);
    const cap = new Kit();
    jumperCap(
      cap,
      { h: 6, colour: 0x1c1c1e },
      { x: MB102.jumperX + column * P, y: TOP + 2.6, z: z + P / 2, turn: Math.PI / 2 },
    );
    cap.into(g, cache, `power:mb102:jumper:${side}:${column}`, `jumper-${side}`);
  }
  const stemUp = settings.on === false ? MB102_STEM.off : MB102_STEM.on;
  const stem = new Kit();
  const cap = roundedBox(4.2, stemUp + 0.3, 4.2, 0.4, 0.25);
  cap.translate(edge + 5.6, TOP + 6.6, 19.4);
  stem.add(moulded(0x2b2b2f, 0.42), cap);
  stem.into(g, cache, `power:mb102:stem:${stemUp}`, 'switch-stem');
  g.add(ledLens(cache, 'mb102', 'led', LED.green, { x: edge + 5.6, y: TOP, z: 27.4 }));
  // Header legs down into the rail Holes.
  for (const pin of def.pins) {
    const x = pin.offset.x * P;
    const z = pin.offset.z * P;
    g.add(
      mesh(
        cache.part(`power:mb102:leg:${pin.offset.x}:${pin.offset.z}`, () => {
          const geo = cylinderY(0.32, TOP + 0.6 - D, 12);
          geo.translate(x, D, z);
          return geo;
        }),
        goldPlate(),
        `leg-${pin.id}`,
      ),
    );
  }
  ink(
    g,
    'mb102:5v',
    ['1117-5.0', lotLine('mb102:5v')],
    { w: 5.6, h: 2.6 },
    { x: 15.6, y: TOP + 1.7, z: 13.8 },
  );
  ink(
    g,
    'mb102:3v3',
    ['1117-3.3', lotLine('mb102:3v3')],
    { w: 5.6, h: 2.6 },
    { x: 15.6, y: TOP + 1.7, z: 34.4 },
  );
  ink(g, 'mb102:d', ['M7'], { w: 2.2, h: 1.2 }, { x: 12.2, y: TOP + 2.24, z: 6.4 });
  for (const z of [21.4, 27.0]) {
    const sleeve = sleevePrint(
      'mb102:100u',
      { x: 9.8, y: TOP, z, r: 2.5, h: 7 },
      ['100µF', '16V'],
      { ink: '#d8d8d8', stripe: '#9da2a8', sleeve: '#1a1a1d' },
    );
    if (sleeve) g.add(sleeve);
  }
  const print = boardPrint('mb102', size, c, TOP + 0.012, TRACE.red, (pen) => {
    pen.trace(
      [
        [edge + 6, 8.8],
        [9.6, 6.4],
        [12.6, 9.6],
        [12.6, 13.8],
      ],
      1.2,
    );
    pen.trace(
      [
        [edge + 6, 41.2],
        [6, 34],
        [6, 22],
      ],
      1.2,
    );
    pen.trace(
      [
        [15.6, 17.2],
        [19.4, 20.6],
        [22, 20.6],
      ],
      0.9,
    );
    pen.trace(
      [
        [15.6, 31],
        [19.4, 27.6],
        [22, 27.6],
      ],
      0.9,
    );
    pen.trace(
      [
        [0, 0],
        [MB102.jumperX + P, MB102.topZ],
      ],
      0.9,
    );
    pen.trace(
      [
        [0, 48.26],
        [MB102.jumperX + P, MB102.bottomZ + P],
      ],
      0.9,
    );
    pen.trace(
      [
        [2.54, 2.54],
        [8, 2.54],
        [8, 45.72],
        [2.54, 45.72],
      ],
      1.4,
    );
    for (const [x, z] of [
      [4, 12],
      [8, 24.13],
      [26, 9],
      [26, 39],
      [13, 24.13],
      [3, 36],
    ] as const)
      pen.via(x, z);
    for (const [z, rows] of [
      [MB102.topZ, -1.9],
      [MB102.bottomZ + P, 1.9],
    ] as const)
      ['5V', 'OFF', '3.3V'].forEach((t, i) => pen.text(t, MB102.jumperX + i * P, z + rows, 0.75));
    for (const pin of def.pins)
      if (pin.offset.x === 0) pen.text(pin.name, 10.5, pin.offset.z * P, 1.2);
    pen.text('5V', 26, c.z - 3.8, 0.8);
    pen.text('GND', 26, c.z - 1.27, 0.8);
    pen.text('GND', 26, c.z + 1.27, 0.8);
    pen.text('3.3V', 26, c.z + 3.8, 0.8);
    pen.text('ON/OFF', edge + 5.6, 14.0, 0.8);
    pen.text('PWR', edge + 5.6, 31.2, 0.7);
    pen.outline(22, c.z, 5.6, 10.6);
  });
  if (print) g.add(print);
  return g;
};

export const ANALOGUE_POWER_BUILDERS: Readonly<Record<string, Builder>> = {
  pentawatt: pentawattBuilder,
  pam8403Module: pam8403Builder,
  tp4056Module: tp4056Builder,
  mt3608Module: mt3608Builder,
  lm2596Module: lm2596Builder,
  mb102Module: mb102Builder,
};
