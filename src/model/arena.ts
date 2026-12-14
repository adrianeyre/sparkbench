import {
  FLOOR_COLOURS,
  MARKING_COLOURS,
  MARKING_KINDS,
  MARKING_LIMITS,
  type ArenaMarking,
  type FloorColour,
} from './arena-markings';

/**
 * The Arena (#191, ADR-0066, ADR-0073): the floor, obstacles and start pose a
 * Robot chassis drives among in an Arena Run. Plain, serialisable data, so it
 * can be posted to the solver worker as it is and, later (#210), saved with
 * the Circuit. Units are SI: metres and degrees. The floor is the plane
 * y = 0, +y is up; a heading of 0° faces −z and positive headings turn to the
 * left (anticlockwise seen from above), as the chassis frame in `robot.ts`.
 */

/** How grippy the floor is. */
export const FLOOR_GRIPS = ['tile', 'wood', 'carpet'] as const;
export type FloorGrip = (typeof FLOOR_GRIPS)[number];

/** The friction coefficient of a rubber tyre on each floor. */
export const FLOOR_FRICTION: Readonly<Record<FloorGrip, number>> = {
  tile: 0.5,
  wood: 0.7,
  carpet: 0.95,
};

export const OBSTACLE_KINDS = ['box', 'cylinder', 'ramp'] as const;
export type ObstacleKind = (typeof OBSTACLE_KINDS)[number];

export interface ArenaVec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/**
 * A fixed obstacle. `position` is the middle of its footprint on the floor
 * (y is how far its base is lifted, usually 0); `size` is its length along x,
 * height along y and depth along z before it is turned `rotation` degrees
 * about the vertical. A cylinder's diameter is `size.x`; a ramp rises from
 * nothing at −z to `size.y` at +z.
 */
export interface ArenaObstacle {
  readonly id: string;
  readonly kind: ObstacleKind;
  readonly position: ArenaVec3;
  readonly size: ArenaVec3;
  readonly rotation: number;
}

/** Where the robot starts: on the floor at (x, z), turned `heading` degrees. */
export interface ArenaStart {
  readonly x: number;
  readonly z: number;
  readonly heading: number;
}

/**
 * A goal zone (#211): a flat area the robot should reach, drawn as a see-through
 * patch with a label. `position` is its middle; y is the height of the surface
 * it lies on (0 on the floor, or the top of a platform). `size` is its length
 * along x and depth along z before it is turned `rotation` degrees about the
 * vertical. It is not solid: the physics never sees it.
 */
export interface ArenaGoal {
  readonly id: string;
  readonly position: ArenaVec3;
  readonly size: { readonly x: number; readonly z: number };
  readonly rotation: number;
}

export interface ArenaDescription {
  readonly floor: {
    readonly grip: FloorGrip;
    /** The floor's size (m) along x and z, centred on the origin. */
    readonly size: { readonly x: number; readonly z: number };
    /** The floor's colour under any Floor markings (#236): light when left out. */
    readonly colour?: FloorColour;
  };
  readonly obstacles: readonly ArenaObstacle[];
  readonly start: ArenaStart;
  /** Goal zones (#211): optional, left out when there are none. */
  readonly goals?: readonly ArenaGoal[];
  /** Floor markings (#236, ADR-0089): optional, left out when there are none. */
  readonly markings?: readonly ArenaMarking[];
}

/** An arena's goal zones (none when it has no list). */
export function goalsOf(arena: ArenaDescription): readonly ArenaGoal[] {
  return arena.goals ?? [];
}

/** How far (m) above or below a goal zone's surface the robot can be and still be on it. */
export const GOAL_REACH_HEIGHT = 0.05;

/**
 * Whether a point (the middle of a robot on the floor) is on a goal zone:
 * inside its turned rectangle, and within GOAL_REACH_HEIGHT of its surface,
 * so a goal on a platform counts only once the robot has climbed up to it.
 */
export function inGoal(goal: ArenaGoal, point: ArenaVec3): boolean {
  const r = (goal.rotation * Math.PI) / 180;
  const dx = point.x - goal.position.x;
  const dz = point.z - goal.position.z;
  // Undo the zone's turn to the left (anticlockwise from above).
  const lx = dx * Math.cos(r) - dz * Math.sin(r);
  const lz = dx * Math.sin(r) + dz * Math.cos(r);
  return (
    Math.abs(lx) <= goal.size.x / 2 &&
    Math.abs(lz) <= goal.size.z / 2 &&
    Math.abs(point.y - goal.position.y) <= GOAL_REACH_HEIGHT
  );
}

/** Robots after the first start this far apart (m) along x, so they don't overlap. */
export const ARENA_ROBOT_SPACING = 0.3;

/** Where the `index`th robot starts (the first at the start position). */
export function robotStart(start: ArenaStart, index: number): ArenaStart {
  return { x: start.x + index * ARENA_ROBOT_SPACING, z: start.z, heading: start.heading };
}

/** An empty wooden floor, 3 m square, with the robot in the middle facing −z. */
export const DEFAULT_ARENA: ArenaDescription = Object.freeze({
  floor: Object.freeze({ grip: 'wood' as const, size: Object.freeze({ x: 3, z: 3 }) }),
  obstacles: Object.freeze([]),
  start: Object.freeze({ x: 0, z: 0, heading: 0 }),
});

/** The Arena a Circuit's robots drive in: its own, or the empty arena. */
export function arenaOf(circuit: { readonly arena?: ArenaDescription }): ArenaDescription {
  return circuit.arena ?? DEFAULT_ARENA;
}

/**
 * What an Arena may hold (#210), checked by the save format and by every
 * arena editor command: sizes in metres, angles in degrees.
 */
export const ARENA_LIMITS = {
  /** The floor's length and width. */
  floor: { min: 1, max: 10 },
  maxObstacles: 100,
  /** An obstacle's length and width (x, z). */
  size: { min: 0.02, max: 5 },
  /** An obstacle's height (y). */
  height: { min: 0.01, max: 2 },
  maxGoals: 10,
  /** A goal zone's length and width (x, z). */
  goalSize: { min: 0.1, max: 5 },
  /** How far from the middle anything may be, along x or z. */
  reach: 10,
  /** How high an obstacle's base may be lifted. */
  lift: 2,
} as const;

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const within = (n: unknown, min: number, max: number) => finite(n) && n >= min && n <= max;

/** Why an Arena is not allowed, or null when it is. Never throws on odd input. */
export function arenaProblem(arena: ArenaDescription): string | null {
  const L = ARENA_LIMITS;
  const { floor, obstacles, start } = arena;
  if (!(FLOOR_GRIPS as readonly string[]).includes(floor.grip)) return 'unknown floor grip';
  if (
    !within(floor.size.x, L.floor.min, L.floor.max) ||
    !within(floor.size.z, L.floor.min, L.floor.max)
  )
    return 'floor size out of range';
  if (floor.colour !== undefined && !(FLOOR_COLOURS as readonly string[]).includes(floor.colour))
    return 'unknown floor colour';
  if (obstacles.length > L.maxObstacles) return 'too many obstacles';
  const ids = new Set<string>();
  for (const o of obstacles) {
    if (typeof o.id !== 'string' || o.id.length === 0 || ids.has(o.id))
      return 'obstacle ids must be unique';
    ids.add(o.id);
    if (!(OBSTACLE_KINDS as readonly string[]).includes(o.kind)) return `${o.id}: unknown kind`;
    if (
      !within(o.size.x, L.size.min, L.size.max) ||
      !within(o.size.z, L.size.min, L.size.max) ||
      !within(o.size.y, L.height.min, L.height.max)
    )
      return `${o.id}: size out of range`;
    if (
      !within(o.position.x, -L.reach, L.reach) ||
      !within(o.position.z, -L.reach, L.reach) ||
      !within(o.position.y, 0, L.lift)
    )
      return `${o.id}: position out of range`;
    if (!finite(o.rotation) || o.rotation < 0 || o.rotation >= 360)
      return `${o.id}: rotation out of range`;
  }
  const goals = arena.goals ?? [];
  if (!Array.isArray(goals)) return 'goals must be a list';
  if (goals.length > L.maxGoals) return 'too many goals';
  for (const g of goals) {
    // Ids are shared with obstacles: the editor selects either by id.
    if (typeof g.id !== 'string' || g.id.length === 0 || ids.has(g.id))
      return 'goal ids must be unique';
    ids.add(g.id);
    if (
      !within(g.size.x, L.goalSize.min, L.goalSize.max) ||
      !within(g.size.z, L.goalSize.min, L.goalSize.max)
    )
      return `${g.id}: size out of range`;
    if (
      !within(g.position.x, -L.reach, L.reach) ||
      !within(g.position.z, -L.reach, L.reach) ||
      !within(g.position.y, 0, L.lift)
    )
      return `${g.id}: position out of range`;
    if (!finite(g.rotation) || g.rotation < 0 || g.rotation >= 360)
      return `${g.id}: rotation out of range`;
  }
  const markingProblem = markingsProblem(arena, ids);
  if (markingProblem !== null) return markingProblem;
  if (!within(start.x, -L.reach, L.reach) || !within(start.z, -L.reach, L.reach))
    return 'start out of range';
  if (!within(start.heading, -180, 180)) return 'start heading out of range';
  return null;
}

type Point = { readonly x: unknown; readonly z: unknown } | null | undefined;
const onFloorPoint = (p: Point) =>
  typeof p === 'object' &&
  p !== null &&
  within(p.x, -ARENA_LIMITS.reach, ARENA_LIMITS.reach) &&
  within(p.z, -ARENA_LIMITS.reach, ARENA_LIMITS.reach);

/**
 * Why an arena's Floor markings (#236, ADR-0089) are not allowed, or null.
 * `ids` holds the obstacle and goal ids: a marking's id must differ from them too.
 */
function markingsProblem(arena: ArenaDescription, ids: Set<string>): string | null {
  const M = MARKING_LIMITS;
  const markings: unknown = arena.markings ?? [];
  if (!Array.isArray(markings)) return 'markings must be a list';
  if (markings.length > M.maxMarkings) return 'too many markings';
  for (const m of markings as readonly ArenaMarking[]) {
    if (typeof m.id !== 'string' || m.id.length === 0 || ids.has(m.id))
      return 'marking ids must be unique';
    ids.add(m.id);
    if (!(MARKING_KINDS as readonly string[]).includes(m.kind)) return `${m.id}: unknown kind`;
    if (!(MARKING_COLOURS as readonly string[]).includes(m.colour))
      return `${m.id}: unknown colour`;
    if (m.kind !== 'patch' && !within(m.width, M.width.min, M.width.max))
      return `${m.id}: width out of range`;
    switch (m.kind) {
      case 'straight':
        if (!onFloorPoint(m.from) || !onFloorPoint(m.to)) return `${m.id}: position out of range`;
        break;
      case 'arc':
        if (!onFloorPoint(m.centre)) return `${m.id}: position out of range`;
        if (!within(m.radius, M.radius.min, M.radius.max)) return `${m.id}: radius out of range`;
        if (!within(m.start, -360, 360) || !within(m.sweep, -360, 360) || m.sweep === 0)
          return `${m.id}: angle out of range`;
        break;
      case 'freehand':
        if (
          !Array.isArray(m.points) ||
          m.points.length < M.points.min ||
          m.points.length > M.points.max
        )
          return `${m.id}: points out of range`;
        if (!m.points.every(onFloorPoint)) return `${m.id}: position out of range`;
        break;
      case 'patch':
        if (!onFloorPoint(m.position)) return `${m.id}: position out of range`;
        if (
          !within(m.size?.x, M.patchSize.min, M.patchSize.max) ||
          !within(m.size?.z, M.patchSize.min, M.patchSize.max)
        )
          return `${m.id}: size out of range`;
        if (!finite(m.rotation) || m.rotation < 0 || m.rotation >= 360)
          return `${m.id}: rotation out of range`;
        break;
    }
  }
  return null;
}
