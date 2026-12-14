import type { Object3D } from 'three/webgpu';
import { goldPlate } from '../materials';
import type { GeometryCache } from './cache';
import { mesh } from './helpers';
import {
  CHIP_SIZES,
  SILK,
  chip,
  gullPackage,
  lotCode,
  packageMarking,
  roundedBox,
  traceColour,
  type BoardPen,
  type ChipSize,
  type Kit,
} from './parts';

/**
 * Shared pieces of the small IC breakout boards (#317): a two-sided SMD
 * package (SOIC/SSOP/TSSOP/MSOP/SOT-23) with its laser marking, the model
 * positions of its leads by pin number, the tinned land pads under its leads
 * and under the chip passives, and square header posts. Pin 1 is at the
 * package's -x, +z corner and pins count anticlockwise seen from above, as
 * on the datasheets' top views.
 */

/** A two-sided gull-wing package (mm) from its datasheet's outline drawing. */
export interface SoPackage {
  /** Body length along x, width along z, height above the standoff. */
  readonly w: number;
  readonly d: number;
  readonly h: number;
  /** Leads per side. */
  readonly n: number;
  readonly pitch: number;
  /** How far each lead reaches out from the body. */
  readonly lead: number;
  /** Lead width b. */
  readonly leadWidth: number;
}

/** Height of `gullPackage`'s standoff under the body. */
const STANDOFF = 0.1;

/**
 * Model (x, z) of the foot of lead `pin` (1-based) of a package centred at
 * (x, z): pins 1..n along the +z edge from -x, then n+1..2n back along -z.
 */
export function soLead(
  p: SoPackage,
  at: { readonly x: number; readonly z: number },
  pin: number,
): [number, number] {
  const i = (pin - 1) % p.n;
  const near = pin <= p.n;
  const along = (i - (p.n - 1) / 2) * p.pitch;
  const reach = p.d / 2 + p.lead * 0.7;
  return near ? [at.x + along, at.z + reach] : [at.x - along, at.z - reach];
}

/**
 * The package on the board's top `at.y`, and its laser marking (part code,
 * then date and lot) added to `out`. The marking is null without a DOM.
 */
export function soPackage(
  kit: Kit,
  out: Object3D[],
  key: string,
  p: SoPackage,
  at: { readonly x: number; readonly y: number; readonly z: number },
  code: string,
): void {
  gullPackage(
    kit,
    { w: p.w, d: p.d, h: p.h, alongX: p.n, pitch: p.pitch, lead: p.lead, leadWidth: p.leadWidth },
    at,
  );
  const lot = lotCode(key);
  const lines = p.w * p.d < 8 ? [code] : [code, `${lot.date} ${lot.lot}`];
  const marking = packageMarking(
    key,
    lines,
    { w: p.w * 0.78, d: p.d * (lines.length > 1 ? 0.56 : 0.5) },
    { x: at.x + p.w * 0.06, y: at.y + STANDOFF + p.h + 0.012, z: at.z - p.d * 0.04 },
  );
  if (marking) out.push(marking);
}

/** Exposed tin of a land pad. */
const PAD = '#c9c8c2';

/** The tinned land pads under a package's leads, and its pin-1 dot in silkscreen. */
export function soPads(pen: BoardPen, p: SoPackage, at: { x: number; z: number }): void {
  const { ctx, mm } = pen;
  ctx.fillStyle = PAD;
  const len = p.lead * 0.75;
  for (let pin = 1; pin <= 2 * p.n; pin++) {
    const [x, z] = soLead(p, at, pin);
    const [u, v] = pen.at(x - p.leadWidth * 0.65, z - len / 2);
    ctx.fillRect(u, v, mm(p.leadWidth * 1.3), mm(len));
  }
  // Pin 1's dot just outside the corner, as real boards mark it.
  const [u, v] = pen.at(at.x - p.w / 2 - 0.55, at.z + p.d / 2 + p.lead * 0.5);
  ctx.fillStyle = SILK;
  ctx.beginPath();
  ctx.arc(u, v, mm(0.28), 0, Math.PI * 2);
  ctx.fill();
}

/** A chip passive on its land pads, with a silkscreen designator beside it. */
export interface Passive {
  readonly x: number;
  readonly z: number;
  readonly size: ChipSize;
  readonly kind: 'r' | 'c';
  /** Turned to run along z. */
  readonly turned?: boolean;
  /** Its designator (`R1`, `C2`) and where it sits from the part (mm). */
  readonly ref: string;
  readonly refAt: readonly [number, number];
}

/** The passives on the board's top `y`. */
export function passives(kit: Kit, parts: readonly Passive[], y: number): void {
  for (const c of parts)
    chip(kit, c.size, c.kind, { x: c.x, y, z: c.z, turn: c.turned ? Math.PI / 2 : 0 });
}

/** Their land pads and designators on the board's print. */
export function passivePads(pen: BoardPen, parts: readonly Passive[]): void {
  const { ctx, mm } = pen;
  for (const c of parts) {
    const [l, w] = CHIP_SIZES[c.size];
    const pad = l * 0.36;
    ctx.fillStyle = PAD;
    for (const side of [-1, 1]) {
      const along = (side * (l - pad * 0.6)) / 2;
      const [px, pz] = c.turned ? [c.x, c.z + along] : [c.x + along, c.z];
      const [pw, pd] = c.turned ? [w * 1.15, pad] : [pad, w * 1.15];
      const [u, v] = pen.at(px - pw / 2, pz - pd / 2);
      ctx.fillRect(u, v, mm(pw), mm(pd));
    }
    pen.text(c.ref, c.x + c.refAt[0], c.z + c.refAt[1], 0.7);
  }
}

/** Every passive's footprint as a via keep-out: centre and size (model mm). */
export function passiveAreas(
  parts: readonly Passive[],
): (readonly [number, number, number, number])[] {
  return parts.map((c) => {
    const [l, w] = CHIP_SIZES[c.size];
    return c.turned ? [c.x, c.z, w + 0.6, l + 0.6] : [c.x, c.z, l + 0.6, w + 0.6];
  });
}

/**
 * A square 0.64 mm gold header post with a chamfered top, from `bottom` (in
 * the Hole) to `top`, at (x, z): one mesh per Pin, so the Bench can find it.
 */
export function headerPost(
  cache: GeometryCache,
  key: string,
  x: number,
  z: number,
  bottom: number,
  top: number,
  name: string,
): Object3D {
  return mesh(
    cache.part(`${key}:post:${x}:${z}`, () => {
      const g = roundedBox(0.64, top - bottom, 0.64, 0.06, 0.12);
      g.translate(x, bottom, z);
      return g;
    }),
    goldPlate(),
    name,
  );
}

/** A tented via at model (x, z), `r` mm (0.6 mm pad, 0.3 mm drill by default): copper ring under the mask round its dark drill. */
export function via(pen: BoardPen, mask: number, x: number, z: number, r = 0.3): void {
  const { ctx, mm } = pen;
  const [u, v] = pen.at(x, z);
  ctx.fillStyle = traceColour(mask, 0.35);
  ctx.beginPath();
  ctx.arc(u, v, mm(r), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(10, 10, 12, 0.55)';
  ctx.beginPath();
  ctx.arc(u, v, mm(r * 0.45), 0, Math.PI * 2);
  ctx.fill();
}

/** Copper on a breakout's top: trace segments (pairs, so no stray vias) and vias. */
export interface Copper {
  readonly nets: (readonly (readonly [number, number])[])[];
  readonly vias: (readonly [number, number])[];
}

/**
 * A trace from a pad to a lead the way a router fans out: straight off the
 * pad to `turn` (a z), across, and straight into the lead, with 45° corners.
 * Give traces nearer the middle a `turn` nearer their pads so none cross.
 */
export function fanTrace(
  copper: Copper,
  pad: readonly [number, number],
  lead: readonly [number, number],
  turn: number,
): void {
  const [px, pz] = pad;
  const [lx, lz] = lead;
  const s = Math.sign(lx - px);
  const a = Math.sign(turn - pz);
  const b = Math.sign(lz - turn);
  const c = Math.min(0.5, Math.abs(lx - px) / 2, Math.abs(turn - pz), Math.abs(lz - turn));
  const pts: [number, number][] = [
    [px, pz],
    [px, turn - a * c],
    [px + s * c, turn],
    [lx - s * c, turn],
    [lx, turn + b * c],
    [lx, lz],
  ];
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0] = pts[i - 1]!;
    const [x1, z1] = pts[i]!;
    if (Math.hypot(x1 - x0, z1 - z0) > 0.01) copper.nets.push([pts[i - 1]!, pts[i]!]);
  }
}

/** A dog-bone: a short trace from a pad or lead `len` mm along z to a via to the bottom layer. */
export function dogBone(copper: Copper, from: readonly [number, number], len: number): void {
  const to: [number, number] = [from[0], from[1] + len];
  copper.nets.push([[from[0], from[1]], to]);
  copper.vias.push(to);
}
