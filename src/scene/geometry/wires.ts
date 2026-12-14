import type { BufferGeometry } from 'three/webgpu';
import {
  CatmullRomCurve3,
  Group,
  Mesh,
  MeshBasicNodeMaterial,
  MeshStandardNodeMaterial,
  TubeGeometry,
  Vector3,
  type Node,
  type Object3D,
} from 'three/webgpu';
import { color, float, fract, mix, step, uv } from 'three/tsl';
import { wireColour, type Vec3, type WirePattern } from '../../model';
import { box, cylinderY, mesh } from './helpers';
import { roundedBox } from './parts';
import { moulded, tin } from '../materials';

/**
 * Jumper Wires (#28): a glossy PVC-insulated tube between bend points, with a
 * Dupont-style connector at each end: a moulded black housing with a tapered
 * strain relief where the wire enters, and a tin-plated square pin with a
 * pointed tip seated in the Hole.
 * The tube carries a pattern as well as a colour, so Wires can be told apart
 * without colour (PRD §7).
 */

export const WIRE_RADIUS = 0.55;
/** Height of the connector housing above the Board top. */
export const HOUSING_HEIGHT = 5;
/** How high the tube rises above a connector before bending over. */
export const WIRE_RISE = 3;
/** Height above the Board top at which new bend points are placed. */
export const BEND_HEIGHT = HOUSING_HEIGHT + WIRE_RISE;
/** Length of one pattern repeat along the tube, in millimetres. */
const PATTERN_PERIOD = 3;

export interface WireEnd {
  /** World position of the Hole top (or the Pin it clips onto). */
  readonly point: Vec3;
  /** True when the connector's pin goes down into a Hole; false when it clips onto a Component Pin. */
  readonly seated: boolean;
}

/**
 * Something a Wire must pass over: a Component body's footprint on the Bench
 * (world x and z) and the height of its top.
 */
export interface Obstacle {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
  readonly top: number;
}

/** A Wire already routed: its straight run across the Bench and the height of that run. */
export interface RoutedSpan {
  readonly from: { readonly x: number; readonly z: number };
  readonly to: { readonly x: number; readonly z: number };
  readonly height: number;
}

/** Air between a Wire and the top of a Component it passes over, or another Wire it crosses. */
export const CLEARANCE = 1.5;
/** How close (mm, across the Bench) a Wire's run may pass a body before it must go over it. */
const SIDE_CLEARANCE = WIRE_RADIUS + 0.6;

/** Whether the segment a→b (in x, z) passes through the rectangle. Liang–Barsky clipping. */
export function segmentHitsRect(
  a: { readonly x: number; readonly z: number },
  b: { readonly x: number; readonly z: number },
  r: { readonly minX: number; readonly maxX: number; readonly minZ: number; readonly maxZ: number },
): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const edges: [number, number][] = [
    [-dx, a.x - r.minX],
    [dx, r.maxX - a.x],
    [-dz, a.z - r.minZ],
    [dz, r.maxZ - a.z],
  ];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const t = q / p;
    if (p < 0) {
      if (t > t1) return false;
      if (t > t0) t0 = t;
    } else {
      if (t < t0) return false;
      if (t < t1) t1 = t;
    }
  }
  return t0 <= t1;
}

/** Whether two segments (in x, z) cross or touch. */
export function segmentsCross(
  a: { readonly x: number; readonly z: number },
  b: { readonly x: number; readonly z: number },
  c: { readonly x: number; readonly z: number },
  d: { readonly x: number; readonly z: number },
): boolean {
  const cross = (o: typeof a, p: typeof a, q: typeof a) =>
    (p.x - o.x) * (q.z - o.z) - (p.z - o.z) * (q.x - o.x);
  const d1 = cross(c, d, a);
  const d2 = cross(c, d, b);
  const d3 = cross(a, b, c);
  const d4 = cross(a, b, d);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

/** The height of a straight Wire's run with no obstacles: just above its connectors, a little higher for long Wires. */
export function defaultRunHeight(from: WireEnd, to: WireEnd): number {
  const span = Math.hypot(to.point.x - from.point.x, to.point.z - from.point.z);
  // Short hops stay low; long ones arch a little higher.
  const rise = WIRE_RISE + Math.min(6, span / 20);
  const top = (end: WireEnd) => end.point.y + (end.seated ? HOUSING_HEIGHT : HOUSING_HEIGHT - 1);
  return Math.max(top(from), top(to)) + rise;
}

/**
 * How high a Wire without bend points runs so that it never passes through a
 * Component body or another Wire: over the tallest body under its run, and
 * over every Wire already routed that it crosses (so crossing Wires stack
 * rather than meet). Bodies the Wire starts or ends inside (a Wire clipped
 * onto a Component Pin) don't count.
 */
export function routeHeight(
  from: WireEnd,
  to: WireEnd,
  obstacles: readonly Obstacle[],
  routed: readonly RoutedSpan[] = [],
): number {
  let height = defaultRunHeight(from, to);
  const a = { x: from.point.x, z: from.point.z };
  const b = { x: to.point.x, z: to.point.z };
  const inside = (p: typeof a, o: Obstacle) =>
    p.x >= o.minX && p.x <= o.maxX && p.z >= o.minZ && p.z <= o.maxZ;
  for (const o of obstacles) {
    if (inside(a, o) || inside(b, o)) continue;
    const grown = {
      minX: o.minX - SIDE_CLEARANCE,
      maxX: o.maxX + SIDE_CLEARANCE,
      minZ: o.minZ - SIDE_CLEARANCE,
      maxZ: o.maxZ + SIDE_CLEARANCE,
    };
    if (segmentHitsRect(a, b, grown)) height = Math.max(height, o.top + WIRE_RADIUS + CLEARANCE);
  }
  // Wires routed earlier keep their height; this one goes over any it crosses, clear of each.
  const crossing = routed
    .filter((r) => segmentsCross(a, b, r.from, r.to))
    .map((r) => r.height)
    .sort((x, y) => x - y);
  const gap = 2 * WIRE_RADIUS + CLEARANCE * 0.6;
  for (const h of crossing) if (Math.abs(height - h) < gap) height = h + gap;
  return height;
}

/**
 * The centre line the tube follows: up from each connector, through the bend
 * points. Without bend points, `runHeight` (from `routeHeight`) sets how high
 * the Wire runs across, so it goes over Components and other Wires.
 */
export function wirePath(
  from: WireEnd,
  to: WireEnd,
  bendPoints: readonly Vec3[],
  runHeight?: number,
): Vec3[] {
  const base = (end: WireEnd): Vec3 => ({
    x: end.point.x,
    y: end.point.y + (end.seated ? HOUSING_HEIGHT : HOUSING_HEIGHT - 1),
    z: end.point.z,
  });
  if (bendPoints.length === 0 && runHeight !== undefined) {
    const lift = (end: WireEnd): Vec3 => ({ ...base(end), y: Math.max(base(end).y, runHeight) });
    return [base(from), lift(from), lift(to), base(to)];
  }
  const top = (end: WireEnd, extra: number): Vec3 => ({ ...base(end), y: base(end).y + extra });
  const span = Math.hypot(to.point.x - from.point.x, to.point.z - from.point.z);
  // Short hops stay low; long ones arch a little higher so they clear Components.
  const rise = WIRE_RISE + Math.min(6, span / 20);
  return [top(from, 0), top(from, rise), ...bendPoints, top(to, rise), top(to, 0)];
}

/** A 0–1 mask for a pattern, from the distance along the tube in repeats (`u`) and the angle round it (`v`). */
function patternMask(pattern: WirePattern) {
  const u = uv().x;
  const v = uv().y;
  const between = (f: Node<'float'>, a: number, b: number) =>
    step(float(a), f).mul(float(1).sub(step(float(b), f)));
  switch (pattern) {
    case 'solid':
      return float(0);
    case 'dash':
      return step(float(0.5), fract(u));
    case 'dot':
      return between(fract(u), 0, 0.22);
    case 'longDash':
      return between(fract(u.div(3)), 0, 0.3);
    case 'double': {
      const f = fract(u.div(2));
      return between(f, 0, 0.08).add(between(f, 0.16, 0.24));
    }
    case 'spiral':
      return between(fract(u.add(v.mul(2))), 0, 0.3);
    case 'dashDot': {
      const f = fract(u.div(2));
      return between(f, 0, 0.35).add(between(f, 0.55, 0.65));
    }
    case 'band':
      return between(fract(u.div(4)), 0, 0.5);
  }
}

const insulationCache = new Map<string, MeshStandardNodeMaterial>();

/** Wire insulation in a palette colour with its pattern in a contrasting shade. */
export function insulation(hex: string): MeshStandardNodeMaterial {
  const key = hex.toLowerCase();
  let material = insulationCache.get(key);
  if (!material) {
    const entry = wireColour(key);
    const base = Number.parseInt(key.slice(1), 16);
    const r = (base >> 16) & 255;
    const g = (base >> 8) & 255;
    const b = base & 255;
    const light = 0.299 * r + 0.587 * g + 0.114 * b > 140;
    material = new MeshStandardNodeMaterial();
    material.colorNode = mix(
      color(base),
      color(light ? 0x2a2a2a : 0xe8e8e8),
      patternMask(entry?.pattern ?? 'solid'),
    );
    // Soft PVC: a satin gloss that catches a long highlight along the run.
    material.roughness = 0.32;
    material.metalness = 0;
    material.name = `wire:${key}`;
    insulationCache.set(key, material);
  }
  return material;
}

/** A tube through the path, with `u` in the UVs measured in pattern repeats along its length. */
export function tube(points: readonly Vec3[], radius = WIRE_RADIUS): BufferGeometry {
  const curve = new CatmullRomCurve3(
    points.map((p) => new Vector3(p.x, p.y, p.z)),
    false,
    'centripetal',
  );
  const length = curve.getLength();
  const geometry = new TubeGeometry(
    curve,
    Math.max(24, Math.ceil(length * 1.4)),
    radius,
    radius > WIRE_RADIUS ? 8 : 14,
    false,
  );
  const uvs = geometry.getAttribute('uv');
  const repeats = length / PATTERN_PERIOD;
  for (let i = 0; i < uvs.count; i++) uvs.setX(i, uvs.getX(i) * repeats);
  uvs.needsUpdate = true;
  return geometry;
}

/** A housing a little narrower at the top, where the wire leaves it. */
function housingGeometry(): BufferGeometry {
  const g = roundedBox(2.1, 4, 2.1, 0.28, 0.2);
  const position = g.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const k = 1 - (position.getY(i) / 4) * 0.12;
    position.setX(i, position.getX(i) * k);
    position.setZ(i, position.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}

function connector(end: WireEnd): Object3D {
  const g = new Group();
  const lift = end.seated ? 0 : HOUSING_HEIGHT - 1 - 4;
  const y = end.point.y + 1 + lift;
  const housing = mesh(housingGeometry(), moulded(0x151517, 0.38), 'wire-housing');
  housing.position.set(end.point.x, y, end.point.z);
  g.add(housing);
  // The strain relief round the wire as it leaves the housing.
  const relief = mesh(cylinderY(0.78, 0.6, 16, 0.66), moulded(0x151517, 0.38), 'wire-housing');
  relief.position.set(end.point.x, y + 3.95, end.point.z);
  g.add(relief);
  if (end.seated) {
    // A square pin with a pointed tip, down into the Hole.
    const shaft = box(0.62, 3.6, 0.62);
    shaft.translate(0, 0.4, 0);
    const tip = cylinderY(0.12, 0.45, 4, 0.44);
    tip.rotateY(Math.PI / 4);
    const pin = new Group();
    pin.add(mesh(shaft, tin(), 'wire-pin'), mesh(tip, tin(), 'wire-pin'));
    pin.position.set(end.point.x, end.point.y - 3, end.point.z);
    g.add(pin);
  }
  return g;
}

const pickMaterial = new MeshBasicNodeMaterial({
  transparent: true,
  opacity: 0,
  depthWrite: false,
});

export interface WireObject {
  /** What is drawn. */
  readonly object: Group;
  /** A fatter invisible tube along the same path, for picking with a pointer. */
  readonly pick: Mesh;
  readonly path: readonly Vec3[];
}

/** Builds the 3D jumper for a Wire. Geometry belongs to this object; dispose it on removal. */
export function buildWire(
  from: WireEnd,
  to: WireEnd,
  bendPoints: readonly Vec3[],
  hex: string,
  runHeight?: number,
): WireObject {
  const path = wirePath(from, to, bendPoints, runHeight);
  const object = new Group();
  object.add(mesh(tube(path), insulation(hex), 'wire-tube'));
  object.add(connector(from), connector(to));
  const pick = new Mesh(tube(path, 2), pickMaterial);
  pick.visible = false;
  object.add(pick);
  return { object, pick, path };
}

/** Frees the GPU geometry a Wire object owns. */
export function disposeWire(object: Object3D): void {
  object.traverse((o) => {
    // A crocodile clip on a Wire's end (#290) shares the cached clip geometry.
    if (o instanceof Mesh && !o.userData.sharedGeometry) o.geometry.dispose();
  });
}
