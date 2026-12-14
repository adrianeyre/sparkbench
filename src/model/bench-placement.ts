import { rotateY } from './boards/holes';
import type { Circuit, Placement, Vec3 } from './circuit';
import { IR_REMOTE_OUTLINE } from './definitions/ir';
import { ROBOT_CHASSIS } from './definitions/robot';
import { PITCH_MM, type ComponentDefinition, type DefinitionRegistry } from './definitions/types';

/**
 * Boards that sit on the Bench (#166, ADR-0065): the Uno-, Mega- and Pi-style
 * boards are too wide for a breadboard, so they sit beside it and are wired
 * with jumpers. The Robot chassis (#206, ADR-0072) stands there too, and keeps
 * clear of the Boards and boards the same way. Their placement is a Bench position (the definition's origin)
 * and a rotation; this works out the floor space they take, snaps them to the
 * 2.54 mm grid and refuses spots that overlap a Board or another board.
 */

/** A rectangle on the Bench floor (mm, world axes). */
export interface FloorRect {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

/** A small gap kept between things on the Bench (mm). */
const CLEARANCE = 2;

function rectOf(points: readonly { x: number; z: number }[]): FloorRect {
  return {
    minX: Math.min(...points.map((p) => p.x)),
    maxX: Math.max(...points.map((p) => p.x)),
    minZ: Math.min(...points.map((p) => p.z)),
    maxZ: Math.max(...points.map((p) => p.z)),
  };
}

/** The four corners of a definition-frame rectangle, turned and moved to `at`. */
function placedCorners(
  centre: { x: number; z: number },
  size: { x: number; z: number },
  at: Vec3,
  rotation: number,
): { x: number; z: number }[] {
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([sx, sz]) => {
    const r = rotateY(centre.x + (sx! * size.x) / 2, centre.z + (sz! * size.z) / 2, rotation);
    return { x: at.x + r.x, z: at.z + r.z };
  });
}

/** Whether a Component on the Bench keeps clear of the Boards and other such: a board or a Robot chassis. */
export function keepsClearOnBench(
  definition: Pick<ComponentDefinition, 'mount' | 'headers' | 'robot'>,
): boolean {
  return (
    definition.mount === 'bench' &&
    (definition.headers !== undefined || definition.robot !== undefined)
  );
}

/** The Robot chassis' outline from its first terminal (mm): wheels to wheels, bumpers to castor. */
const ROBOT_OUTLINE = {
  centre: { x: -ROBOT_CHASSIS.firstPin.x, z: -ROBOT_CHASSIS.firstPin.z },
  size: {
    x: ROBOT_CHASSIS.trackWidth + ROBOT_CHASSIS.wheelWidth,
    z: ROBOT_CHASSIS.plate.length + 16,
  },
};

/** The definition-frame outline of a Component: its board body, or its Pins with a margin. */
function outline(definition: ComponentDefinition): {
  centre: { x: number; z: number };
  size: { x: number; z: number };
} {
  if (definition.boardBody) return definition.boardBody;
  if (definition.robot) return ROBOT_OUTLINE;
  // A handheld Component with no Pins (the IR remote, #234).
  if (definition.geometry.kind === 'irRemote') return IR_REMOTE_OUTLINE;
  const xs = definition.pins.map((p) => p.offset.x * PITCH_MM);
  const zs = definition.pins.map((p) => p.offset.z * PITCH_MM);
  const minX = Math.min(...xs, 0);
  const maxX = Math.max(...xs, 0);
  const minZ = Math.min(...zs, 0);
  const maxZ = Math.max(...zs, 0);
  return {
    centre: { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 },
    size: { x: maxX - minX + 2 * PITCH_MM, z: maxZ - minZ + 2 * PITCH_MM },
  };
}

/** The floor a Component on the Bench takes at `position`, turned by `rotation`. */
export function benchFootprint(
  definition: ComponentDefinition,
  position: Vec3,
  rotation: number,
): FloorRect {
  const o = outline(definition);
  return rectOf(placedCorners(o.centre, o.size, position, rotation));
}

/** The floor a Board (breadboard or perfboard) takes: its Holes and Pads, with its edge. */
export function boardFootprint(
  circuit: Circuit,
  registry: DefinitionRegistry,
  boardId: string,
): FloorRect | null {
  const board = circuit.boards.find((b) => b.id === boardId);
  const def = board && registry.board(board.kind);
  if (!board || !def) return null;
  const spots = [...def.layout.holes, ...def.layout.pads];
  if (spots.length === 0) return null;
  const local = rectOf(spots);
  const margin = 1.5 * def.layout.pitch;
  return rectOf(
    placedCorners(
      { x: (local.minX + local.maxX) / 2, z: (local.minZ + local.maxZ) / 2 },
      { x: local.maxX - local.minX + 2 * margin, z: local.maxZ - local.minZ + 2 * margin },
      board.position,
      board.rotation,
    ),
  );
}

const overlaps = (a: FloorRect, b: FloorRect) =>
  a.minX < b.maxX + CLEARANCE &&
  b.minX < a.maxX + CLEARANCE &&
  a.minZ < b.maxZ + CLEARANCE &&
  b.minZ < a.maxZ + CLEARANCE;

/**
 * Whether a board on the Bench may go at `position`: clear of every Board and
 * of every other board on the Bench (`ignore` lists ones being moved).
 */
export function benchSpotFree(
  circuit: Circuit,
  registry: DefinitionRegistry,
  definition: ComponentDefinition,
  position: Vec3,
  rotation: number,
  ignore: ReadonlySet<string> = new Set(),
): boolean {
  const mine = benchFootprint(definition, position, rotation);
  for (const board of circuit.boards) {
    // A stacked Shield (#267) sits over its board, so its board's footprint stands for it.
    if (board.stackedOn !== undefined) continue;
    const rect = boardFootprint(circuit, registry, board.id);
    if (rect && overlaps(mine, rect)) return false;
  }
  for (const c of circuit.components) {
    if (ignore.has(c.id) || c.placement.type !== 'bench') continue;
    const def = registry.component(c.definitionId);
    if (!def || !keepsClearOnBench(def)) continue;
    if (overlaps(mine, benchFootprint(def, c.placement.position, c.rotation))) return false;
  }
  return true;
}

/** Snaps a Bench position to the 2.54 mm grid. */
export function snapToGrid(position: Vec3): Vec3 {
  const snap = (v: number) => Math.round(v / PITCH_MM) * PITCH_MM;
  return { x: snap(position.x), y: position.y, z: snap(position.z) };
}

/**
 * Where a board goes so the middle of its body is at `point`, snapped to the
 * grid: the definition origin is offset from the body's centre.
 */
export function benchPositionCentredAt(
  definition: ComponentDefinition,
  point: { x: number; z: number },
  rotation: number,
): Vec3 {
  const o = outline(definition);
  const c = rotateY(o.centre.x, o.centre.z, rotation);
  return snapToGrid({ x: point.x - c.x, y: 0, z: point.z - c.z });
}

/**
 * The nearest free spot to `near` for a board on the Bench, searching outward
 * in grid steps (keyboard placement starts here), or null if none is close.
 */
export function freeBenchSpot(
  circuit: Circuit,
  registry: DefinitionRegistry,
  definition: ComponentDefinition,
  rotation: number,
  near: { x: number; z: number },
): Vec3 | null {
  const start = benchPositionCentredAt(definition, near, rotation);
  const step = 4 * PITCH_MM;
  for (let ring = 0; ring <= 40; ring++) {
    for (let i = -ring; i <= ring; i++)
      for (const [dx, dz] of [
        [i, -ring],
        [i, ring],
        [-ring, i],
        [ring, i],
      ] as const) {
        const at = { x: start.x + dx * step, y: 0, z: start.z + dz * step };
        if (benchSpotFree(circuit, registry, definition, at, rotation)) return at;
      }
  }
  return null;
}

/**
 * Moves for shifting boards on the Bench by `offset` (mm, world axes), and
 * whether every one lands clear of the Boards and of the other boards.
 */
export function shiftBenchBoards(
  circuit: Circuit,
  registry: DefinitionRegistry,
  ids: readonly string[],
  offset: { readonly dx: number; readonly dz: number },
): { moves: { componentId: string; placement: Placement; rotation: number }[]; valid: boolean } {
  const ignore = new Set(ids);
  const moves: { componentId: string; placement: Placement; rotation: number }[] = [];
  let valid = true;
  for (const id of ids) {
    const c = circuit.components.find((x) => x.id === id);
    if (!c || c.placement.type !== 'bench') continue;
    const def = registry.component(c.definitionId);
    const p = c.placement.position;
    const position = { x: p.x + offset.dx, y: p.y, z: p.z + offset.dz };
    if (
      def &&
      keepsClearOnBench(def) &&
      !benchSpotFree(circuit, registry, def, position, c.rotation, ignore)
    )
      valid = false;
    moves.push({ componentId: id, placement: { type: 'bench', position }, rotation: c.rotation });
  }
  return { moves, valid };
}
