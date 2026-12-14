import { ARENA_LIMITS, goalsOf, type ArenaDescription } from './arena';
import {
  DEFAULT_LINE_WIDTH,
  MARKING_LIMITS,
  markingsOf,
  type ArcMarking,
  type ArenaMarking,
  type ArenaPoint,
  type FloorColour,
  type FreehandMarking,
  type MarkingColour,
  type MarkingKind,
  type PatchMarking,
  type StraightMarking,
} from './arena-markings';

/**
 * The arena editor's Floor marking edits (#236, ADR-0089): pure functions from
 * one Arena to the next, each saved as one `setArena` command (ADR-0075), so
 * Undo reverses an added line, a whole freehand stroke or a drag at once.
 */

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
/** Metres to the nearest millimetre. */
const mm = (n: number) => Math.round(n * 1000) / 1000;
/** Degrees to a tenth. */
const tenth = (n: number) => Math.round(n * 10) / 10;

/** Half the floor's length and width (m), within the arena's reach. */
function halfFloor(arena: ArenaDescription) {
  return {
    x: Math.min(arena.floor.size.x / 2, ARENA_LIMITS.reach),
    z: Math.min(arena.floor.size.z / 2, ARENA_LIMITS.reach),
  };
}

/** A point kept on the floor, to the millimetre. */
export function floorPoint(arena: ArenaDescription, p: ArenaPoint): ArenaPoint {
  const h = halfFloor(arena);
  return { x: mm(clamp(p.x, -h.x, h.x)), z: mm(clamp(p.z, -h.z, h.z)) };
}

/** A new marking's size: lines 60 cm long, arcs of 30 cm radius, patches 20 cm square. */
export const NEW_MARKING = {
  length: 0.6,
  radius: 0.3,
  sweep: 180,
  patch: { x: 0.2, z: 0.2 },
} as const;

/** The first `<kind>-<n>` id no obstacle, goal zone or marking has yet. */
export function newMarkingId(arena: ArenaDescription, kind: MarkingKind): string {
  const taken = new Set(
    [...arena.obstacles, ...goalsOf(arena), ...markingsOf(arena)].map((o) => o.id),
  );
  let n = 1;
  while (taken.has(`${kind}-${n}`)) n += 1;
  return `${kind}-${n}`;
}

export function markingById(arena: ArenaDescription, id: string): ArenaMarking | undefined {
  return markingsOf(arena).find((m) => m.id === id);
}

/** The arena with this marking list; an arena with none has no list, as before #236. */
function withMarkings(
  arena: ArenaDescription,
  markings: readonly ArenaMarking[],
): ArenaDescription {
  const { markings: _old, ...rest } = arena;
  void _old;
  return markings.length > 0 ? { ...rest, markings } : rest;
}

/** The floor's colour: a light floor has no field, as before #236. */
export function setFloorColour(arena: ArenaDescription, colour: FloorColour): ArenaDescription {
  const { colour: _old, ...floor } = arena.floor;
  void _old;
  return { ...arena, floor: colour === 'dark' ? { ...floor, colour } : floor };
}

/** A marking's middle (m): where it is moved from and to. */
export function markingCentre(m: ArenaMarking): ArenaPoint {
  switch (m.kind) {
    case 'straight':
      return { x: (m.from.x + m.to.x) / 2, z: (m.from.z + m.to.z) / 2 };
    case 'arc':
      return m.centre;
    case 'patch':
      return m.position;
    case 'freehand': {
      const xs = m.points.map((p) => p.x);
      const zs = m.points.map((p) => p.z);
      return {
        x: (Math.min(...xs) + Math.max(...xs)) / 2,
        z: (Math.min(...zs) + Math.max(...zs)) / 2,
      };
    }
  }
}

/** Every point that must stay on the floor when a marking moves. */
function anchors(m: ArenaMarking): readonly ArenaPoint[] {
  switch (m.kind) {
    case 'straight':
      return [m.from, m.to];
    case 'arc':
      return [m.centre];
    case 'patch':
      return [m.position];
    case 'freehand':
      return m.points;
  }
}

/** A marking shifted by (dx, dz). */
function shifted(m: ArenaMarking, dx: number, dz: number): ArenaMarking {
  const s = (p: ArenaPoint): ArenaPoint => ({ x: mm(p.x + dx), z: mm(p.z + dz) });
  switch (m.kind) {
    case 'straight':
      return { ...m, from: s(m.from), to: s(m.to) };
    case 'arc':
      return { ...m, centre: s(m.centre) };
    case 'patch':
      return { ...m, position: s(m.position) };
    case 'freehand':
      return { ...m, points: m.points.map(s) };
  }
}

/** Where ahead of the start a new marking goes: half a metre on, kept on the floor. */
function ahead(arena: ArenaDescription): { at: ArenaPoint; heading: number } {
  const { start } = arena;
  const h = (start.heading * Math.PI) / 180;
  // Forward is −z at heading 0, turning left (−x) as the heading grows.
  const count = markingsOf(arena).length;
  const reach = 0.5 + (count % 5) * 0.1;
  return {
    at: floorPoint(arena, {
      x: start.x - Math.sin(h) * reach,
      z: start.z - Math.cos(h) * reach,
    }),
    heading: h,
  };
}

/**
 * Adds a straight line, an arc or a tape patch half a metre ahead of the
 * start, across the robot's way, in `colour`. Returns the arena and its id.
 */
export function addMarking(
  arena: ArenaDescription,
  kind: Exclude<MarkingKind, 'freehand'>,
  colour: MarkingColour,
  width: number = DEFAULT_LINE_WIDTH,
): { arena: ArenaDescription; id: string } {
  const id = newMarkingId(arena, kind);
  const { at, heading } = ahead(arena);
  const lineWidth = mm(clamp(width, MARKING_LIMITS.width.min, MARKING_LIMITS.width.max));
  let added: ArenaMarking;
  if (kind === 'straight') {
    // Across the way ahead: along the robot's left–right.
    const half = NEW_MARKING.length / 2;
    const across = { x: Math.cos(heading), z: -Math.sin(heading) };
    added = {
      id,
      kind,
      colour,
      width: lineWidth,
      from: floorPoint(arena, { x: at.x - across.x * half, z: at.z - across.z * half }),
      to: floorPoint(arena, { x: at.x + across.x * half, z: at.z + across.z * half }),
    } satisfies StraightMarking;
  } else if (kind === 'arc') {
    added = {
      id,
      kind,
      colour,
      width: lineWidth,
      centre: at,
      radius: NEW_MARKING.radius,
      start: 0,
      sweep: NEW_MARKING.sweep,
    } satisfies ArcMarking;
  } else {
    added = {
      id,
      kind,
      colour,
      position: at,
      size: { ...NEW_MARKING.patch },
      rotation: 0,
    } satisfies PatchMarking;
  }
  return { arena: withMarkings(arena, [...markingsOf(arena), added]), id };
}

/** How close (m) two painted points may be before the second is dropped. */
export const STROKE_SPACING = 0.01;

/**
 * A painted stroke made fit to save: points kept on the floor and rounded to
 * the millimetre, any closer than 1 cm to the last kept dropped, at most
 * MARKING_LIMITS.points.max (the stroke is thinned evenly beyond that).
 */
export function thinStroke(arena: ArenaDescription, points: readonly ArenaPoint[]): ArenaPoint[] {
  const kept: ArenaPoint[] = [];
  for (const raw of points) {
    const p = floorPoint(arena, raw);
    const last = kept.at(-1);
    if (last && Math.hypot(p.x - last.x, p.z - last.z) < STROKE_SPACING) continue;
    kept.push(p);
  }
  const max = MARKING_LIMITS.points.max;
  if (kept.length <= max) return kept;
  const step = (kept.length - 1) / (max - 1);
  return Array.from({ length: max }, (_, i) => kept[Math.round(i * step)]!);
}

/**
 * Adds a freehand line through the painted points (one stroke, one command).
 * Null when the stroke is too short to be a line.
 */
export function addFreehand(
  arena: ArenaDescription,
  points: readonly ArenaPoint[],
  colour: MarkingColour,
  width: number = DEFAULT_LINE_WIDTH,
): { arena: ArenaDescription; id: string } | null {
  const kept = thinStroke(arena, points);
  if (kept.length < MARKING_LIMITS.points.min) return null;
  const id = newMarkingId(arena, 'freehand');
  const added: FreehandMarking = {
    id,
    kind: 'freehand',
    colour,
    width: mm(clamp(width, MARKING_LIMITS.width.min, MARKING_LIMITS.width.max)),
    points: kept,
  };
  return { arena: withMarkings(arena, [...markingsOf(arena), added]), id };
}

/** Removes a marking. */
export function removeMarking(arena: ArenaDescription, id: string): ArenaDescription {
  return withMarkings(
    arena,
    markingsOf(arena).filter((m) => m.id !== id),
  );
}

/** Puts a marking's middle at (x, z), every point of it kept on the floor. */
export function moveMarking(
  arena: ArenaDescription,
  id: string,
  x: number,
  z: number,
): ArenaDescription {
  const m = markingById(arena, id);
  if (!m) return arena;
  const centre = markingCentre(m);
  let dx = x - centre.x;
  let dz = z - centre.z;
  // Shorten the move so no point leaves the floor.
  const h = halfFloor(arena);
  for (const p of anchors(m)) {
    dx = clamp(dx, -h.x - p.x, h.x - p.x);
    dz = clamp(dz, -h.z - p.z, h.z - p.z);
  }
  return withMarkings(
    arena,
    markingsOf(arena).map((o) => (o.id === id ? shifted(o, dx, dz) : o)),
  );
}

/** What can be changed on a marking from the editor's fields. */
export interface MarkingChange {
  readonly colour?: MarkingColour;
  readonly width?: number;
  readonly from?: ArenaPoint;
  readonly to?: ArenaPoint;
  readonly centre?: ArenaPoint;
  readonly radius?: number;
  readonly start?: number;
  readonly sweep?: number;
  readonly position?: ArenaPoint;
  readonly size?: { readonly x?: number; readonly z?: number };
  readonly rotation?: number;
}

const rotation360 = (d: number) => {
  const r = tenth(((d % 360) + 360) % 360);
  return r >= 360 ? 0 : r;
};

/**
 * Changes a marking's fields, each kept within MARKING_LIMITS and on the
 * floor. Fields that don't belong to its kind are ignored.
 */
export function updateMarking(
  arena: ArenaDescription,
  id: string,
  change: MarkingChange,
): ArenaDescription {
  const M = MARKING_LIMITS;
  const width = (w: number) => mm(clamp(w, M.width.min, M.width.max));
  const update = (m: ArenaMarking): ArenaMarking => {
    const colour = change.colour ?? m.colour;
    switch (m.kind) {
      case 'straight':
        return {
          ...m,
          colour,
          width: width(change.width ?? m.width),
          from: floorPoint(arena, change.from ?? m.from),
          to: floorPoint(arena, change.to ?? m.to),
        };
      case 'arc': {
        const sweep = tenth(clamp(change.sweep ?? m.sweep, -360, 360));
        return {
          ...m,
          colour,
          width: width(change.width ?? m.width),
          centre: floorPoint(arena, change.centre ?? m.centre),
          radius: mm(clamp(change.radius ?? m.radius, M.radius.min, M.radius.max)),
          start: rotation360(change.start ?? m.start),
          // A sweep of nothing would be no line at all.
          sweep: sweep === 0 ? m.sweep : sweep,
        };
      }
      case 'freehand':
        return { ...m, colour, width: width(change.width ?? m.width) };
      case 'patch':
        return {
          ...m,
          colour,
          position: floorPoint(arena, change.position ?? m.position),
          size: {
            x: mm(clamp(change.size?.x ?? m.size.x, M.patchSize.min, M.patchSize.max)),
            z: mm(clamp(change.size?.z ?? m.size.z, M.patchSize.min, M.patchSize.max)),
          },
          rotation: rotation360(change.rotation ?? m.rotation),
        };
    }
  };
  return withMarkings(
    arena,
    markingsOf(arena).map((m) => (m.id === id ? update(m) : m)),
  );
}
