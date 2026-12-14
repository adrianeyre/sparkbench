import type { Circuit, Component, PinSeat, Placement, Vec3 } from './circuit';
import type { ComponentDefinition } from './definitions/types';
import type { HoleMap } from './boards/holes';
import { rotateY } from './boards/holes';
import { occupiedSeats } from './commands/commands';

type Rotation = number;

export interface PlacementCandidate {
  /** Pin id → Hole id, or `null` for a Pin with no Hole under it. */
  readonly pins: Readonly<Record<string, string | null>>;
  /** True when every Pin lands in a free Hole. */
  readonly valid: boolean;
  /** World position for the first Pin, where the Component's model is anchored. */
  readonly anchor: Vec3;
}

/** Pin offsets in millimetres after rotating the footprint. */
export function pinOffsetsMm(
  definition: ComponentDefinition,
  rotation: Rotation,
  pitch: number,
): Record<string, { x: number; z: number }> {
  const out: Record<string, { x: number; z: number }> = {};
  for (const pin of definition.pins)
    out[pin.id] = rotateY(pin.offset.x * pitch, pin.offset.z * pitch, rotation);
  return out;
}

/** The footprint's centre relative to the first Pin, in millimetres. */
export function footprintCentreMm(
  definition: ComponentDefinition,
  rotation: Rotation,
  pitch: number,
): { x: number; z: number } {
  const offsets = Object.values(pinOffsetsMm(definition, rotation, pitch));
  const n = offsets.length || 1;
  return {
    x: offsets.reduce((s, o) => s + o.x, 0) / n,
    z: offsets.reduce((s, o) => s + o.z, 0) / n,
  };
}

/** Works out where each Pin lands if the first Pin goes into `anchorHole`. */
export function candidateFromAnchorHole(
  circuit: Circuit,
  holes: HoleMap,
  definition: ComponentDefinition,
  rotation: Rotation,
  anchorHole: string,
): PlacementCandidate | null {
  const anchor = holes.worldPosition(anchorHole);
  if (!anchor) return null;
  return candidateAt(circuit, holes, definition, rotation, anchor);
}

function candidateAt(
  circuit: Circuit,
  holes: HoleMap,
  definition: ComponentDefinition,
  rotation: Rotation,
  anchor: Vec3,
): PlacementCandidate {
  const pitch = holes.layout.pitch;
  const used = occupiedSeats(circuit, holes.board.id);
  const offsets = pinOffsetsMm(definition, rotation + holes.board.rotation, pitch);
  const pins: Record<string, string | null> = {};
  let valid = true;
  const seen = new Set<string>();
  for (const pin of definition.pins) {
    const o = offsets[pin.id] ?? { x: 0, z: 0 };
    const hole = holes.nearestHole({ x: anchor.x + o.x, z: anchor.z + o.z }, pitch / 4);
    pins[pin.id] = hole;
    const key = hole && (holes.isPad(hole) ? `Pad ${hole}` : `Hole ${hole}`);
    if (!hole || used.has(key!) || seen.has(hole)) valid = false;
    if (hole) seen.add(hole);
  }
  return { pins, valid, anchor };
}

/**
 * Snaps a Component being dragged so its footprint centre follows `point`
 * (a world point on the Board's top). Returns `null` when the pointer is not
 * within `snapRadius` of any Hole.
 */
export function snapPlacement(
  circuit: Circuit,
  holes: HoleMap,
  definition: ComponentDefinition,
  rotation: Rotation,
  point: { x: number; z: number },
  snapRadius: number,
): PlacementCandidate | null {
  const pitch = holes.layout.pitch;
  const centre = footprintCentreMm(definition, rotation + holes.board.rotation, pitch);
  const wanted = { x: point.x - centre.x, z: point.z - centre.z };
  const anchorHole = holes.nearestHole(wanted, snapRadius);
  if (!anchorHole) return null;
  return candidateFromAnchorHole(circuit, holes, definition, rotation, anchorHole);
}

/**
 * Turns a valid candidate into the saved Placement. Pass the Board's HoleMap so
 * Pins that land on Pads (a perfboard, #104) are recorded as Pad seats.
 */
export function toPlacement(
  boardId: string,
  candidate: PlacementCandidate,
  holes?: HoleMap,
): Placement | null {
  if (!candidate.valid) return null;
  const pins: Record<string, PinSeat> = {};
  for (const [pin, hole] of Object.entries(candidate.pins)) {
    if (!hole) return null;
    pins[pin] = holes ? holes.seat(hole) : { type: 'hole', holeId: hole };
  }
  return { type: 'board', boardId, pins };
}

/** The world position of a placed Component's first Pin. */
export function componentAnchor(
  component: Component,
  definition: ComponentDefinition,
  holeMaps: ReadonlyMap<string, HoleMap>,
): Vec3 | null {
  if (component.placement.type === 'bench') return component.placement.position;
  const id = anchorSeatId(component.placement, definition);
  const map = holeMaps.get(component.placement.boardId);
  return id && map ? map.worldPosition(id) : null;
}

/** The Hole or Pad id a board placement's body is over: its `anchor`, else the first Pin's seat. */
export function anchorSeatId(
  placement: Extract<Placement, { type: 'board' }>,
  definition: ComponentDefinition,
): string | null {
  if (placement.anchor !== undefined) return placement.anchor;
  const first = definition.pins[0];
  const seat = first ? placement.pins[first.id] : undefined;
  return seat ? seatId(seat) : null;
}

function seatId(seat: PinSeat): string {
  return seat.type === 'hole' ? seat.holeId : seat.padId;
}

/**
 * The Hole or Pad each Pin would sit in if its lead were straight: the footprint
 * laid from the body's anchor. `null` for a Pin whose footprint spot has no Hole.
 */
export function footprintSeats(
  component: Component,
  definition: ComponentDefinition,
  holes: HoleMap,
): Readonly<Record<string, string | null>> | null {
  if (component.placement.type !== 'board') return null;
  const id = anchorSeatId(component.placement, definition);
  const anchor = id ? holes.worldPosition(id) : null;
  if (!anchor) return null;
  const pitch = holes.layout.pitch;
  const offsets = pinOffsetsMm(definition, component.rotation + holes.board.rotation, pitch);
  const out: Record<string, string | null> = {};
  for (const pin of definition.pins) {
    const o = offsets[pin.id] ?? { x: 0, z: 0 };
    out[pin.id] = holes.nearestHole({ x: anchor.x + o.x, z: anchor.z + o.z }, pitch / 4);
  }
  return out;
}

/**
 * Pins whose lead has been moved to a Hole other than its footprint one, so the
 * scene bends (or stretches) the lead from the body over to that Hole.
 */
export function movedPins(
  component: Component,
  definition: ComponentDefinition,
  holes: HoleMap,
): string[] {
  if (component.placement.type !== 'board') return [];
  const natural = footprintSeats(component, definition, holes);
  if (!natural) return [];
  const pins = component.placement.pins;
  return definition.pins
    .filter((pin) => {
      const seat = pins[pin.id];
      return seat !== undefined && natural[pin.id] !== seatId(seat);
    })
    .map((pin) => pin.id);
}

/**
 * The placement after moving one Pin's lead to the Hole or Pad `to` on the same
 * Board, with the body left where it is. Keeps an `anchor` only while some Pin is
 * off its footprint, so a lead put back where it started leaves no trace.
 */
export function pinMovedPlacement(
  component: Component,
  definition: ComponentDefinition,
  holes: HoleMap,
  pinId: string,
  to: string,
): Placement | null {
  const placement = component.placement;
  if (placement.type !== 'board' || !placement.pins[pinId]) return null;
  const anchor = anchorSeatId(placement, definition);
  if (!anchor) return null;
  const pins = { ...placement.pins, [pinId]: holes.seat(to) };
  const moved: Component = { ...component, placement: { ...placement, pins, anchor } };
  const straight = movedPins(moved, definition, holes).length === 0;
  const first = definition.pins[0];
  const firstSeat = first ? pins[first.id] : undefined;
  if (straight && firstSeat && seatId(firstSeat) === anchor)
    return { type: 'board', boardId: placement.boardId, pins };
  return { type: 'board', boardId: placement.boardId, pins, anchor };
}

/** Where a new Board goes: behind the existing ones, with a 20 mm gap. */
export function nextBoardPosition(circuit: Circuit, depth: number): Vec3 {
  // A stacked Shield (#267) sits on its board, not in the row of Boards.
  const boards = circuit.boards.filter((b) => b.stackedOn === undefined);
  if (boards.length === 0) return { x: 0, y: 0, z: 0 };
  const furthest = Math.min(...boards.map((b) => b.position.z));
  return { x: 0, y: 0, z: furthest - depth - 20 };
}
