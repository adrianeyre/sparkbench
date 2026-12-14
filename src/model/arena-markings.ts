/**
 * Floor markings (#236, glossary "Floor marking", ADR-0089): lines and patches
 * of tape painted on the Arena floor, which the robot's line sensors see
 * (ADR-0090). Plain data in the Arena's units: metres and degrees, on the
 * floor plane (x, z), +x to the right and −z away from the viewer, seen from
 * above. An angle of 0° points along +x and positive angles turn anticlockwise
 * seen from above (towards −z), the same sense as a heading.
 *
 * - A **straight** line runs from `from` to `to`.
 * - An **arc** is part of a circle: centred on `centre`, of `radius`, from the
 *   angle `start` through `sweep` degrees (negative turns clockwise); a sweep
 *   of 360 is a whole circle.
 * - A **freehand** line passes through its `points` in order.
 * - A **patch** is a rectangle of tape: its middle, its length (x) and width
 *   (z) before it is turned `rotation` degrees about the vertical.
 *
 * Lines are `width` wide (19 mm is a roll of electrical tape). Later
 * markings are painted over earlier ones.
 */

export const MARKING_COLOURS = ['black', 'white'] as const;
export type MarkingColour = (typeof MARKING_COLOURS)[number];

/** The floor's own colour, under every marking. An arena without one is light. */
export const FLOOR_COLOURS = ['light', 'dark'] as const;
export type FloorColour = (typeof FLOOR_COLOURS)[number];

export const MARKING_KINDS = ['straight', 'arc', 'freehand', 'patch'] as const;
export type MarkingKind = (typeof MARKING_KINDS)[number];
/** The kinds that are lines (the rest are patches). */
export const LINE_KINDS = ['straight', 'arc', 'freehand'] as const;

export interface ArenaPoint {
  readonly x: number;
  readonly z: number;
}

interface MarkingBase {
  readonly id: string;
  readonly colour: MarkingColour;
}

export interface StraightMarking extends MarkingBase {
  readonly kind: 'straight';
  readonly width: number;
  readonly from: ArenaPoint;
  readonly to: ArenaPoint;
}

export interface ArcMarking extends MarkingBase {
  readonly kind: 'arc';
  readonly width: number;
  readonly centre: ArenaPoint;
  readonly radius: number;
  /** Degrees: where the arc begins (0 along +x, anticlockwise from above). */
  readonly start: number;
  /** Degrees the arc turns through from `start`: + anticlockwise, − clockwise, at most 360 either way. */
  readonly sweep: number;
}

export interface FreehandMarking extends MarkingBase {
  readonly kind: 'freehand';
  readonly width: number;
  readonly points: readonly ArenaPoint[];
}

export interface PatchMarking extends MarkingBase {
  readonly kind: 'patch';
  readonly position: ArenaPoint;
  readonly size: { readonly x: number; readonly z: number };
  readonly rotation: number;
}

export type LineMarking = StraightMarking | ArcMarking | FreehandMarking;
export type ArenaMarking = LineMarking | PatchMarking;

export const isLineMarking = (m: ArenaMarking): m is LineMarking => m.kind !== 'patch';

/** What Floor markings may be (sizes in metres), checked with the rest of the arena. */
export const MARKING_LIMITS = {
  maxMarkings: 100,
  /** A line's width. */
  width: { min: 0.005, max: 0.1 },
  /** An arc's radius. */
  radius: { min: 0.05, max: 5 },
  /** A freehand line's points. */
  points: { min: 2, max: 500 },
  /** A patch's length and width. */
  patchSize: { min: 0.02, max: 5 },
} as const;

/** A new line's width (m): a roll of electrical tape. */
export const DEFAULT_LINE_WIDTH = 0.019;

/**
 * How much infrared each surface sends back (0–1), roughly as a TCRT5000 sees
 * it: white tape and a light floor reflect most, black tape and a dark floor
 * almost none. Obstacles (a ramp the robot climbs) are mid-grey.
 */
export const REFLECTANCE = {
  floor: { light: 0.8, dark: 0.12 },
  marking: { white: 0.9, black: 0.05 },
  obstacle: 0.5,
} as const;

const DEG = Math.PI / 180;

/** The point at `angle` degrees on a circle. */
export function arcPoint(centre: ArenaPoint, radius: number, angle: number): ArenaPoint {
  return {
    x: centre.x + radius * Math.cos(angle * DEG),
    z: centre.z - radius * Math.sin(angle * DEG),
  };
}

/** Distance from `p` to the segment a–b. */
function segmentDistance(p: ArenaPoint, a: ArenaPoint, b: ArenaPoint): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const length2 = dx * dx + dz * dz;
  const t =
    length2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / length2));
  return Math.hypot(p.x - (a.x + t * dx), p.z - (a.z + t * dz));
}

/** Distance from `p` to an arc's centre line. */
function arcDistance(p: ArenaPoint, m: ArcMarking): number {
  const dx = p.x - m.centre.x;
  const dz = p.z - m.centre.z;
  if (Math.abs(m.sweep) >= 360) return Math.abs(Math.hypot(dx, dz) - m.radius);
  // The point's angle, measured from the arc's start in the arc's own direction.
  const angle = Math.atan2(-dz, dx) / DEG;
  const from = m.sweep >= 0 ? m.start : m.start + m.sweep;
  const along = (((angle - from) % 360) + 360) % 360;
  if (along <= Math.abs(m.sweep)) return Math.abs(Math.hypot(dx, dz) - m.radius);
  const a = arcPoint(m.centre, m.radius, m.start);
  const b = arcPoint(m.centre, m.radius, m.start + m.sweep);
  return Math.min(Math.hypot(p.x - a.x, p.z - a.z), Math.hypot(p.x - b.x, p.z - b.z));
}

/** Distance (m) from `p` to a line marking's centre line. */
export function centreLineDistance(p: ArenaPoint, m: LineMarking): number {
  switch (m.kind) {
    case 'straight':
      return segmentDistance(p, m.from, m.to);
    case 'arc':
      return arcDistance(p, m);
    case 'freehand': {
      let best = Infinity;
      for (let i = 1; i < m.points.length; i += 1)
        best = Math.min(best, segmentDistance(p, m.points[i - 1]!, m.points[i]!));
      return m.points.length === 1 ? Math.hypot(p.x - m.points[0]!.x, p.z - m.points[0]!.z) : best;
    }
  }
}

/** Whether a patch covers `p`. */
function inPatch(p: ArenaPoint, m: PatchMarking): boolean {
  const r = m.rotation * DEG;
  const dx = p.x - m.position.x;
  const dz = p.z - m.position.z;
  const lx = dx * Math.cos(r) - dz * Math.sin(r);
  const lz = dx * Math.sin(r) + dz * Math.cos(r);
  return Math.abs(lx) <= m.size.x / 2 && Math.abs(lz) <= m.size.z / 2;
}

/** Whether a marking covers the floor at `p`. */
export function covers(m: ArenaMarking, p: ArenaPoint): boolean {
  if (m.kind === 'patch') return inPatch(p, m);
  return centreLineDistance(p, m) <= m.width / 2;
}

/** The floor's colour (light when the arena doesn't say). */
export function floorColourOf(arena: {
  readonly floor: { readonly colour?: FloorColour };
}): FloorColour {
  return arena.floor.colour ?? 'light';
}

/** An arena's markings (none when it has no list). */
export function markingsOf(arena: {
  readonly markings?: readonly ArenaMarking[];
}): readonly ArenaMarking[] {
  return arena.markings ?? [];
}

/**
 * The colour on top at a floor point: the last marking that covers it, or the
 * floor itself.
 */
export function surfaceAt(
  arena: {
    readonly floor: { readonly colour?: FloorColour };
    readonly markings?: readonly ArenaMarking[];
  },
  p: ArenaPoint,
): { readonly reflectance: number; readonly marking: string | null } {
  const markings = markingsOf(arena);
  for (let i = markings.length - 1; i >= 0; i -= 1) {
    const m = markings[i]!;
    if (covers(m, p)) return { reflectance: REFLECTANCE.marking[m.colour], marking: m.id };
  }
  return { reflectance: REFLECTANCE.floor[floorColourOf(arena)], marking: null };
}

/**
 * How far (m) `p` is from the nearest line that stands out from the floor
 * (black on a light floor, white on a dark one): 0 on the tape, else the gap
 * to its edge. Infinity when there is no such line. "Stayed on the line"
 * checks (ADR-0090) use this.
 */
export function lineGap(
  arena: {
    readonly floor: { readonly colour?: FloorColour };
    readonly markings?: readonly ArenaMarking[];
  },
  p: ArenaPoint,
): number {
  const contrast: MarkingColour = floorColourOf(arena) === 'light' ? 'black' : 'white';
  let best = Infinity;
  for (const m of markingsOf(arena)) {
    if (!isLineMarking(m) || m.colour !== contrast) continue;
    best = Math.min(best, Math.max(0, centreLineDistance(p, m) - m.width / 2));
  }
  return best;
}
