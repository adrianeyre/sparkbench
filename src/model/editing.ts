import type { Circuit, Component, ConnectionPointRef, Placement, Vec3, Wire } from './circuit';
import { HoleMap } from './boards/holes';
import type { ComponentMove } from './commands/commands';
import { occupiedSeats } from './commands/commands';
import type { DefinitionRegistry } from './definitions/types';
import type { IdGenerator } from './ids';
import { anchorSeatId, candidateFromAnchorHole, toPlacement } from './placement';
import {
  benchFootprint,
  benchPositionCentredAt,
  benchSpotFree,
  keepsClearOnBench,
} from './bench-placement';

/**
 * Pure helpers behind selecting, moving, rotating and duplicating placed
 * Components (#26, #27). The scene turns their results into commands.
 */

/** A HoleMap for every Board in the Circuit whose kind is known. */
export function holeMapsFor(
  circuit: Circuit,
  definitions: DefinitionRegistry,
): Map<string, HoleMap> {
  const maps = new Map<string, HoleMap>();
  for (const board of circuit.boards) {
    const def = definitions.board(board.kind);
    if (def) maps.set(board.id, new HoleMap(board, def));
  }
  return maps;
}

/**
 * Where a Component goes if it turns 90° clockwise (seen from above) in place,
 * about its first Pin. Null when it isn't on a Board, or when a Pin would land
 * off the Board or in a Hole that is already taken.
 */
export function rotationInPlace(
  circuit: Circuit,
  componentId: string,
  definitions: DefinitionRegistry,
  holeMaps: ReadonlyMap<string, HoleMap> = holeMapsFor(circuit, definitions),
  ignore: ReadonlySet<string> = new Set([componentId]),
): ComponentMove | null {
  const component = circuit.components.find((c) => c.id === componentId);
  if (component?.placement.type === 'bench')
    return benchRotationInPlace(circuit, component, definitions, ignore);
  if (!component || component.placement.type !== 'board') return null;
  const def = definitions.component(component.definitionId);
  const holes = holeMaps.get(component.placement.boardId);
  const first = def?.pins[0];
  if (!def || !holes || !first) return null;
  // Turn about the body: a moved first Pin's lead doesn't drag the body round with it.
  // The turned Component's leads all go back to its footprint.
  const anchor = anchorSeatId(component.placement, def);
  if (!anchor) return null;
  const rotation = (component.rotation + 90) % 360;
  // Judge the new Holes against everything except the Components turning.
  const others: Circuit = {
    ...circuit,
    components: circuit.components.filter((c) => !ignore.has(c.id)),
  };
  const candidate = candidateFromAnchorHole(others, holes, def, rotation, anchor);
  const placement = candidate ? toPlacement(component.placement.boardId, candidate, holes) : null;
  return placement ? { componentId, placement, rotation } : null;
}

/**
 * A board on the Bench (#166) turns 90° about the middle of its body, staying
 * on the grid. Null when the turned board would overlap a Board or another
 * board, and for loose Components (a battery), which don't turn.
 */
function benchRotationInPlace(
  circuit: Circuit,
  component: Component,
  definitions: DefinitionRegistry,
  ignore: ReadonlySet<string>,
): ComponentMove | null {
  const def = definitions.component(component.definitionId);
  // A board or a Robot chassis turns on the Bench; a household Component (#192) doesn't.
  if (!def || !keepsClearOnBench(def) || component.placement.type !== 'bench') return null;
  const box = benchFootprint(def, component.placement.position, component.rotation);
  const rotation = (component.rotation + 90) % 360;
  const position = benchPositionCentredAt(
    def,
    { x: (box.minX + box.maxX) / 2, z: (box.minZ + box.maxZ) / 2 },
    rotation,
  );
  if (!benchSpotFree(circuit, definitions, def, position, rotation, ignore)) return null;
  return { componentId: component.id, placement: { type: 'bench', position }, rotation };
}

/**
 * Rotates each Component in place as one change (#27). Null when any of them
 * can't turn, or two would end up sharing a Hole.
 */
export function rotationsInPlace(
  circuit: Circuit,
  componentIds: readonly string[],
  definitions: DefinitionRegistry,
): ComponentMove[] | null {
  const maps = holeMapsFor(circuit, definitions);
  const ignore = new Set(componentIds);
  const moves: ComponentMove[] = [];
  const taken = new Set<string>();
  for (const id of componentIds) {
    const move = rotationInPlace(circuit, id, definitions, maps, ignore);
    if (!move) return null;
    if (move.placement.type === 'board') {
      for (const seat of Object.values(move.placement.pins)) {
        const key = `${move.placement.boardId}:${seat.type === 'hole' ? seat.holeId : seat.padId}`;
        if (taken.has(key)) return null;
        taken.add(key);
      }
    }
    moves.push(move);
  }
  return moves;
}

/** A shift by whole Holes in a Board's own coordinates (millimetres along x and z). */
export interface HoleOffset {
  readonly dx: number;
  readonly dz: number;
}

/** `placement` shifted by `offset`, or null if a Pin would land off the Board. */
export function shiftPlacement(
  placement: Placement,
  offset: HoleOffset,
  holeMaps: ReadonlyMap<string, HoleMap>,
): Placement | null {
  if (placement.type === 'bench') {
    const p = placement.position;
    return { type: 'bench', position: { x: p.x + offset.dx, y: p.y, z: p.z + offset.dz } };
  }
  const holes = holeMaps.get(placement.boardId);
  if (!holes) return null;
  const shift = (id: string): string | null => {
    const at = holes.position(id);
    return at ? holes.holeAtLocal(at.x + offset.dx, at.z + offset.dz) : null;
  };
  const pins: Record<string, { type: 'hole'; holeId: string } | { type: 'pad'; padId: string }> =
    {};
  for (const [pinId, seat] of Object.entries(placement.pins)) {
    const target = shift(seat.type === 'hole' ? seat.holeId : seat.padId);
    if (!target) return null;
    pins[pinId] = holes.layout.pads.some((p) => p.id === target)
      ? { type: 'pad', padId: target }
      : { type: 'hole', holeId: target };
  }
  if (placement.anchor === undefined) return { type: 'board', boardId: placement.boardId, pins };
  // The body moves with its leads, moved ones included.
  const anchor = shift(placement.anchor);
  return anchor ? { type: 'board', boardId: placement.boardId, pins, anchor } : null;
}

export interface ShiftResult {
  readonly moves: readonly ComponentMove[];
  /** False when a moved Pin would share a Hole with something that isn't moving. */
  readonly valid: boolean;
}

/**
 * Moves Components together by `offset` (#26, #27). Null when a Pin would land
 * off its Board; otherwise the moves, and whether every new Hole is free.
 */
export function shiftComponents(
  circuit: Circuit,
  componentIds: readonly string[],
  offset: HoleOffset,
  holeMaps: ReadonlyMap<string, HoleMap>,
): ShiftResult | null {
  const ignore = new Set(componentIds);
  const moves: ComponentMove[] = [];
  for (const id of componentIds) {
    const component = circuit.components.find((c) => c.id === id);
    if (!component) return null;
    const placement = shiftPlacement(component.placement, offset, holeMaps);
    if (!placement) return null;
    moves.push({ componentId: id, placement, rotation: component.rotation });
  }
  return { moves, valid: placementsFree(circuit, moves, ignore) };
}

/** True when none of the placements share a Hole with each other or with anything outside `ignore`. */
export function placementsFree(
  circuit: Circuit,
  moves: readonly { readonly placement: Placement }[],
  ignore: ReadonlySet<string>,
): boolean {
  const used = new Map<string, Set<string>>();
  for (const { placement } of moves) {
    if (placement.type !== 'board') continue;
    let taken = used.get(placement.boardId);
    if (!taken) {
      taken = occupiedSeats(circuit, placement.boardId, ignore);
      used.set(placement.boardId, taken);
    }
    for (const seat of Object.values(placement.pins)) {
      const key = seat.type === 'hole' ? `Hole ${seat.holeId}` : `Pad ${seat.padId}`;
      if (taken.has(key)) return false;
      taken.add(key);
    }
  }
  return true;
}

export interface Copies {
  readonly components: readonly Component[];
  readonly wires: readonly Wire[];
}

/**
 * Copies of the selected Components with new ids, still in their original
 * Holes, plus copies of the Wires that run only between them (#27). Wires to
 * anything outside the selection are not copied.
 */
export function copySelection(
  circuit: Circuit,
  componentIds: readonly string[],
  newId: IdGenerator,
): Copies {
  const selected = new Set(componentIds);
  const idMap = new Map<string, string>();
  const components = circuit.components
    .filter((c) => selected.has(c.id))
    .map((c) => {
      const id = newId();
      idMap.set(c.id, id);
      return { ...c, id };
    });
  const remap = (ref: ConnectionPointRef): ConnectionPointRef | null => {
    if (ref.type !== 'pin') return null;
    const id = idMap.get(ref.componentId);
    return id ? { ...ref, componentId: id } : null;
  };
  const wires: Wire[] = [];
  for (const w of circuit.wires) {
    const from = remap(w.from);
    const to = remap(w.to);
    if (from && to) wires.push({ ...w, id: newId(), from, to });
  }
  return { components, wires };
}

/**
 * Copies moved by `offset`, with Wire bend points following them. Null if a
 * Pin would land off its Board.
 */
export function shiftCopies(
  copies: Copies,
  offset: HoleOffset,
  holeMaps: ReadonlyMap<string, HoleMap>,
): Copies | null {
  const components: Component[] = [];
  for (const c of copies.components) {
    const placement = shiftPlacement(c.placement, offset, holeMaps);
    if (!placement) return null;
    components.push({ ...c, placement });
  }
  // Bend points are world positions; shift them by the offset turned into world space.
  const board = [...holeMaps.values()][0]?.board;
  const r = ((board?.rotation ?? 0) * Math.PI) / 180;
  const world = {
    x: offset.dx * Math.cos(r) + offset.dz * Math.sin(r),
    z: -offset.dx * Math.sin(r) + offset.dz * Math.cos(r),
  };
  const wires = copies.wires.map((w) => ({
    ...w,
    bendPoints: w.bendPoints.map((p): Vec3 => ({ x: p.x + world.x, y: p.y, z: p.z + world.z })),
  }));
  return { components, wires };
}
