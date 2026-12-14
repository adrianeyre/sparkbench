import {
  ARENA_LIMITS,
  goalsOf,
  type ArenaDescription,
  type ArenaGoal,
  type ArenaObstacle,
  type ArenaVec3,
  type ObstacleKind,
} from './arena';

/**
 * The arena editor's handles (#210): grab one to resize an obstacle along its
 * length (x), width (z) or height (y), or to turn it about the vertical.
 */
export const ARENA_HANDLES = ['length', 'width', 'height', 'rotate'] as const;
export type ArenaHandle = (typeof ARENA_HANDLES)[number];

/**
 * What the arena editor moves, turns and resizes (#210, #211): an obstacle, or
 * a goal zone, which is flat and so has no height handle of its own (Page Up
 * and Page Down lift it onto a platform instead).
 */
export type ArenaItem = ArenaObstacle | ArenaGoal;

export const isObstacle = (item: ArenaItem): item is ArenaObstacle => 'kind' in item;

/** The handles an item has: a cylinder is round, so it has a diameter and a height only. */
export function handlesFor(kind: ObstacleKind | 'goal'): readonly ArenaHandle[] {
  if (kind === 'goal') return ['length', 'width', 'rotate'];
  return kind === 'cylinder' ? ['length', 'height'] : ARENA_HANDLES;
}

/** An obstacle or goal zone by id (ids are unique across both). */
export function arenaItem(arena: ArenaDescription, id: string): ArenaItem | undefined {
  return arena.obstacles.find((o) => o.id === id) ?? goalsOf(arena).find((g) => g.id === id);
}

/** How far in front of an obstacle (m) its rotate handle sits. */
export const ROTATE_HANDLE_REACH = 0.15;

/** A handle's spot in the item's own frame (before its rotation), in metres. */
export function handlePosition(item: ArenaItem, handle: ArenaHandle): ArenaVec3 {
  const { x, z } = item.size;
  const y = isObstacle(item) ? item.size.y : 0;
  switch (handle) {
    case 'length':
      return { x: x / 2, y: 0.03, z: 0 };
    case 'width':
      return { x: 0, y: 0.03, z: z / 2 };
    case 'height':
      // A ramp is tallest at its +z end.
      return { x: 0, y: y + 0.04, z: isObstacle(item) && item.kind === 'ramp' ? z / 2 : 0 };
    case 'rotate':
      return { x: 0, y: 0.03, z: -(z / 2 + ROTATE_HANDLE_REACH) };
  }
}

/** How far one arrow key moves an obstacle or the start (m), and with Shift. */
export const KEY_STEP = { move: 0.05, moveLarge: 0.25 } as const;
/** How far one R turns an obstacle or the start (degrees), and with Shift. */
export const TURN_STEP = { small: 15, large: 45 } as const;
/** How much one Page Up or Page Down changes an obstacle's height (m). */
export const HEIGHT_STEP = 0.05;
/** A new goal zone's size (m). */
export const NEW_GOAL_SIZE = { x: 0.4, z: 0.4 } as const;
/** A new obstacle's size (m) by kind. */
export const NEW_OBSTACLE_SIZE: Readonly<Record<ObstacleKind, ArenaVec3>> = {
  box: { x: 0.3, y: 0.15, z: 0.3 },
  cylinder: { x: 0.25, y: 0.2, z: 0.25 },
  ramp: { x: 0.4, y: 0.08, z: 0.5 },
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
/** Metres to the nearest millimetre, so edits save as short, exact numbers. */
const mm = (n: number) => Math.round(n * 1000) / 1000;
/** An angle in [0, 360), to a tenth of a degree. */
export const normaliseRotation = (degrees: number) => {
  const r = Math.round((((degrees % 360) + 360) % 360) * 10) / 10;
  return r >= 360 ? 0 : r;
};
/** A heading in [−180, 180], to a tenth of a degree. */
export const normaliseHeading = (degrees: number) => {
  const r = normaliseRotation(degrees);
  return r > 180 ? Math.round((r - 360) * 10) / 10 : r;
};

/** Keeps a point on the floor (m). */
function onFloor(arena: ArenaDescription, x: number, z: number): { x: number; z: number } {
  const hx = Math.min(arena.floor.size.x / 2, ARENA_LIMITS.reach);
  const hz = Math.min(arena.floor.size.z / 2, ARENA_LIMITS.reach);
  return { x: mm(clamp(x, -hx, hx)), z: mm(clamp(z, -hz, hz)) };
}

/** Changes the obstacle or goal zone with this id. */
function replace(
  arena: ArenaDescription,
  id: string,
  change: <T extends ArenaItem>(item: T) => T,
): ArenaDescription {
  if (arena.obstacles.some((o) => o.id === id))
    return { ...arena, obstacles: arena.obstacles.map((o) => (o.id === id ? change(o) : o)) };
  if (goalsOf(arena).some((g) => g.id === id))
    return { ...arena, goals: goalsOf(arena).map((g) => (g.id === id ? change(g) : g)) };
  return arena;
}

/** The first `<kind>-<n>` id no obstacle or goal zone has yet. */
export function newObstacleId(arena: ArenaDescription, kind: ObstacleKind | 'goal'): string {
  const taken = new Set([...arena.obstacles, ...goalsOf(arena)].map((o) => o.id));
  let n = 1;
  while (taken.has(`${kind}-${n}`)) n += 1;
  return `${kind}-${n}`;
}

/** A free spot of this footprint near the start, ahead of it first, so it never lands on the robot. */
function freeSpot(
  arena: ArenaDescription,
  size: { x: number; z: number },
): { x: number; z: number } {
  const { start } = arena;
  const heading = (start.heading * Math.PI) / 180;
  const forward = { x: -Math.sin(heading), z: -Math.cos(heading) };
  const free = (x: number, z: number) =>
    [...arena.obstacles, ...goalsOf(arena)].every(
      (o) =>
        Math.abs(o.position.x - x) > (o.size.x + size.x) / 2 + 0.05 ||
        Math.abs(o.position.z - z) > (o.size.z + size.z) / 2 + 0.05,
    );
  for (let i = 0; i < 40; i += 1) {
    const ring = 0.5 + Math.floor(i / 8) * 0.35;
    const angle = heading + ((i % 8) * Math.PI) / 4;
    const candidate = onFloor(
      arena,
      start.x - Math.sin(angle) * ring,
      start.z - Math.cos(angle) * ring,
    );
    if (free(candidate.x, candidate.z)) return candidate;
  }
  return onFloor(arena, start.x + forward.x * 0.5, start.z + forward.z * 0.5);
}

/**
 * Adds an obstacle of `kind` in the first free spot ahead of the start, so it
 * never lands on the robot. Returns the new arena and the obstacle's id.
 */
export function addObstacle(
  arena: ArenaDescription,
  kind: ObstacleKind,
): { arena: ArenaDescription; id: string } {
  const id = newObstacleId(arena, kind);
  const size = NEW_OBSTACLE_SIZE[kind];
  const spot = freeSpot(arena, size);
  const added: ArenaObstacle = {
    id,
    kind,
    position: { x: spot.x, y: 0, z: spot.z },
    size,
    rotation: 0,
  };
  return { arena: { ...arena, obstacles: [...arena.obstacles, added] }, id };
}

/** Adds a goal zone (#211) in the first free spot ahead of the start. Returns the new arena and its id. */
export function addGoal(arena: ArenaDescription): { arena: ArenaDescription; id: string } {
  const id = newObstacleId(arena, 'goal');
  const spot = freeSpot(arena, NEW_GOAL_SIZE);
  const added: ArenaGoal = {
    id,
    position: { x: spot.x, y: 0, z: spot.z },
    size: { ...NEW_GOAL_SIZE },
    rotation: 0,
  };
  return { arena: { ...arena, goals: [...goalsOf(arena), added] }, id };
}

/** Removes an obstacle or goal zone. An arena left with no goal zones has no list, as before #211. */
export function removeObstacle(arena: ArenaDescription, id: string): ArenaDescription {
  const goals = goalsOf(arena).filter((g) => g.id !== id);
  const { goals: _dropped, ...rest } = arena;
  void _dropped;
  return {
    ...rest,
    obstacles: arena.obstacles.filter((o) => o.id !== id),
    ...(goals.length > 0 && { goals }),
  };
}

/** Puts an obstacle's or goal zone's middle at (x, z), kept on the floor. */
export function moveObstacle(
  arena: ArenaDescription,
  id: string,
  x: number,
  z: number,
): ArenaDescription {
  const at = onFloor(arena, x, z);
  return replace(arena, id, (o) => ({ ...o, position: { ...o.position, x: at.x, z: at.z } }));
}

/**
 * Changes an obstacle's size (m); a cylinder stays round, its diameter being `x`.
 * A goal zone is flat: its `y` is how high it lies (on a platform), not a size.
 */
export function resizeObstacle(
  arena: ArenaDescription,
  id: string,
  size: Partial<ArenaVec3>,
): ArenaDescription {
  const L = ARENA_LIMITS;
  return replace(arena, id, <T extends ArenaItem>(o: T): T => {
    if (!isObstacle(o)) {
      const x = mm(clamp(size.x ?? o.size.x, L.goalSize.min, L.goalSize.max));
      const z = mm(clamp(size.z ?? o.size.z, L.goalSize.min, L.goalSize.max));
      const y = mm(clamp(size.y ?? o.position.y, 0, L.lift));
      return { ...o, size: { x, z }, position: { ...o.position, y } };
    }
    const x = mm(clamp(size.x ?? o.size.x, L.size.min, L.size.max));
    const y = mm(clamp(size.y ?? o.size.y, L.height.min, L.height.max));
    const z = o.kind === 'cylinder' ? x : mm(clamp(size.z ?? o.size.z, L.size.min, L.size.max));
    return { ...o, size: { x, y, z } };
  });
}

export function rotateObstacle(
  arena: ArenaDescription,
  id: string,
  rotation: number,
): ArenaDescription {
  return replace(arena, id, (o) => ({ ...o, rotation: normaliseRotation(rotation) }));
}

/** Moves the robot's start, kept on the floor, and turns it to `heading`. */
export function setStart(
  arena: ArenaDescription,
  start: { x?: number; z?: number; heading?: number },
): ArenaDescription {
  const at = onFloor(arena, start.x ?? arena.start.x, start.z ?? arena.start.z);
  return {
    ...arena,
    start: { x: at.x, z: at.z, heading: normaliseHeading(start.heading ?? arena.start.heading) },
  };
}

/** A point (m) in an item's own frame, before its rotation. */
function toLocal(o: ArenaItem, x: number, z: number): { x: number; z: number } {
  const r = (o.rotation * Math.PI) / 180;
  const dx = x - o.position.x;
  const dz = z - o.position.z;
  // Undo a turn of r to the left (anticlockwise from above).
  return { x: dx * Math.cos(r) - dz * Math.sin(r), z: dx * Math.sin(r) + dz * Math.cos(r) };
}

/**
 * Drags a handle to the floor point (x, z): the length and width handles
 * resize about the middle; the rotate handle turns the obstacle to face the
 * point. (The height handle is dragged up and down instead: `resizeObstacle`.)
 */
export function dragHandle(
  arena: ArenaDescription,
  id: string,
  handle: Exclude<ArenaHandle, 'height'>,
  x: number,
  z: number,
): ArenaDescription {
  const o = arenaItem(arena, id);
  if (!o) return arena;
  const local = toLocal(o, x, z);
  switch (handle) {
    case 'length':
      return resizeObstacle(arena, id, { x: 2 * Math.abs(local.x) });
    case 'width':
      return resizeObstacle(arena, id, { z: 2 * Math.abs(local.z) });
    case 'rotate': {
      const dx = x - o.position.x;
      const dz = z - o.position.z;
      if (Math.hypot(dx, dz) < 1e-3) return arena;
      // The handle sits on the obstacle's −z side: face it towards the point, to 5°.
      const degrees = (Math.atan2(-dx, -dz) * 180) / Math.PI;
      return rotateObstacle(arena, id, Math.round(degrees / 5) * 5);
    }
  }
}
