import type {
  Board,
  Circuit,
  CollectionName,
  Component,
  ConnectionPointRef,
  PinSeat,
  Placement,
  Probe,
  ProbeChannel,
  ProgramSource,
  SettingValue,
  SolderBridge,
  SolderJoint,
  TrackCut,
  Vec3,
  Wire,
} from '../circuit';
import { collectionOf } from '../circuit';
import { arenaProblem, type ArenaDescription } from '../arena';
import { boardDefinitions, componentDefinitions } from '../definitions/catalogue';
import {
  fittedComponents,
  liftedPosition,
  shieldFitsPins,
  shieldPose,
  stackedOnto,
} from '../shields';
import { padsAdjacent } from '../definitions/perfboard';
import { compactProgram } from '../definitions/program-files';
import { applyPatches, type Patch } from './patches';

/**
 * A Command is a named, serialisable description of one edit to the Circuit
 * (ADR-0007). Commands hold plain data only, so they survive
 * `JSON.stringify`/`JSON.parse` and can be replayed.
 */
export type Command =
  /** Swap the whole Circuit, for example when importing a file. */
  | { readonly type: 'replaceCircuit'; readonly circuit: Circuit }
  /**
   * Add a Board. A Shield given `stackedOn` (#267, ADR-0096) must fit that
   * board, which must carry no Shield yet, and snaps onto it.
   */
  | { readonly type: 'addBoard'; readonly board: Board }
  /** Remove a Board with every Component mounted on it and every Wire attached to either. */
  | { readonly type: 'removeBoard'; readonly boardId: string }
  /**
   * Stack a Shield onto a board (`onto`, a Microcontroller board Component),
   * snapping it into place, or take it off (`onto: null`) to lie on the Bench
   * in front of the board (#267). Its Components, Wires and solder go with it.
   */
  | { readonly type: 'stackShield'; readonly boardId: string; readonly onto: string | null }
  | { readonly type: 'addComponent'; readonly component: Component }
  /**
   * Put a new Component on the Bench from the parts drawer (#25). Unlike
   * `addComponent`, it checks the placement: the Board must exist and no Pin may
   * share a Hole or Pad with another Pin.
   */
  | {
      readonly type: 'placeComponent';
      readonly componentId: string;
      readonly definitionId: string;
      readonly placement: Placement;
      readonly rotation: number;
      readonly settings: Readonly<Record<string, SettingValue>>;
    }
  /** Move one Component to new Holes (#26). Refused if a new Hole is taken. */
  | {
      readonly type: 'moveComponent';
      readonly componentId: string;
      readonly placement: Placement;
      readonly rotation?: number;
    }
  /**
   * Move one Pin's lead to another Hole or Pad on the same Board, leaving the
   * body where it is: dragging the end of a battery's lead, or bending an LED's
   * leg over to another row. `placement` is the Component's new placement (with
   * its `anchor`), which differs only in that Pin's seat. Refused if the new Hole
   * is taken; a Solder joint on that Pin is removed with it.
   */
  | {
      readonly type: 'movePin';
      readonly componentId: string;
      readonly pinId: string;
      readonly placement: Placement;
    }
  /** Turn one Component by 90° in place (#26): its new rotation and the Holes its Pins land in. */
  | {
      readonly type: 'rotateComponent';
      readonly componentId: string;
      readonly placement: Placement;
      readonly rotation: number;
    }
  /** Move several Components at once, as one undo step (#27). */
  | { readonly type: 'moveComponents'; readonly moves: readonly ComponentMove[] }
  /** Turn several Components in place at once, as one undo step (#27). */
  | { readonly type: 'rotateComponents'; readonly moves: readonly ComponentMove[] }
  /**
   * Delete a Component and every Wire attached to one of its Pins (#26). A
   * board's Shield (#267) goes with it, or with `shields: 'keep'` is taken
   * off to lie on the Bench.
   */
  | {
      readonly type: 'removeComponent';
      readonly componentId: string;
      readonly shields?: ShieldChoice;
    }
  /** Delete several Components and every Wire attached to their Pins, as one undo step (#27). */
  | {
      readonly type: 'removeComponents';
      readonly componentIds: readonly string[];
      readonly shields?: ShieldChoice;
    }
  /**
   * Add copies of Components and the Wires between them (#27). The copies
   * already have new ids and their new Holes; Wires reference the copies' Pins.
   */
  | {
      readonly type: 'duplicateComponents';
      readonly components: readonly Component[];
      readonly wires: readonly Wire[];
    }
  /**
   * Build a Mission Step from its Ghost hint (#188, "Do this Step"): add new
   * Components and the Wires between their Holes, as one undo step. Checked
   * like `duplicateComponents`: new ids, and no Hole shared with anything else.
   */
  | {
      readonly type: 'buildStep';
      readonly components: readonly Component[];
      readonly wires: readonly Wire[];
    }
  /** Add a Wire (#28). Both ends must exist and be different connection points. */
  | { readonly type: 'addWire'; readonly wire: Wire }
  | {
      readonly type: 'editWire';
      readonly wireId: string;
      readonly bendPoints?: readonly Vec3[];
      readonly colour?: string;
      /** Moves an end to another connection point (dragging a Wire end on the Bench). */
      readonly from?: ConnectionPointRef;
      readonly to?: ConnectionPointRef;
    }
  | { readonly type: 'removeWire'; readonly wireId: string }
  | {
      readonly type: 'changeSetting';
      readonly componentId: string;
      readonly settingId: string;
      readonly value: SettingValue;
    }
  /**
   * Replace a microcontroller Board's program (#100). Structural: the code is
   * what drives the Pins, so a change ends the Run like any rewiring.
   */
  | {
      readonly type: 'setProgram';
      readonly componentId: string;
      /** The new Program: the entry file's text, or every file (ADR-0083). */
      readonly program: ProgramSource;
      /** Changes the Program's language too (ADR-0061), on a board that takes more than one. */
      readonly language?: 'c' | 'python';
    }
  /** Put an oscilloscope channel's probe on a connection point, or take it off (null) (#62). */
  | {
      readonly type: 'setProbe';
      readonly channel: ProbeChannel;
      readonly at: ConnectionPointRef | null;
    }
  /**
   * Solder Pins to the Pads they sit on (#104), as one undo step. Each Pin must
   * be seated on a Pad and not soldered yet.
   */
  | { readonly type: 'solder'; readonly joints: readonly SolderJoint[] }
  /** Remove Solder joints (#104), as one undo step. */
  | { readonly type: 'desolder'; readonly jointIds: readonly string[] }
  /** Join two neighbouring Pads on one Board with a Solder bridge (#104). */
  | { readonly type: 'addBridge'; readonly bridge: SolderBridge }
  /** Remove a Solder bridge (#104). */
  | { readonly type: 'removeBridge'; readonly bridgeId: string }
  /** Make a Track cut in a stripboard's copper strip at one Hole (#268, ADR-0097). */
  | { readonly type: 'addCut'; readonly cut: TrackCut }
  /** Mend a Track cut (#268): the strip joins up again there. */
  | { readonly type: 'removeCut'; readonly cutId: string }
  /**
   * Replace the Arena (#210): one arena editor edit (place, move, resize or
   * turn an obstacle, the floor grip, the start, a preset). Structural: an
   * Arena Run is built from it, so a change ends the Run.
   */
  | { readonly type: 'setArena'; readonly arena: ArenaDescription };

export type CommandType = Command['type'];

/** What happens to a Shield when its board is deleted (#267): it goes too, or is taken off. */
export type ShieldChoice = 'remove' | 'keep';

/** Where one Component goes in a `moveComponents` or `rotateComponents` command. */
export interface ComponentMove {
  readonly componentId: string;
  readonly placement: Placement;
  readonly rotation: number;
}

/**
 * Structural edits change what is connected to what and end the Run (WB-16);
 * Setting changes apply live (ADR-0022). Instrument changes (an oscilloscope
 * probe, #62) are saved with the Circuit but change nothing electrical, so a
 * Run carries on.
 */
export type CommandKind = 'structural' | 'setting' | 'instrument';

export function commandKind(command: Command): CommandKind {
  return command.type === 'changeSetting'
    ? 'setting'
    : command.type === 'setProbe'
      ? 'instrument'
      : 'structural';
}

export interface AppliedCommand {
  readonly circuit: Circuit;
  readonly forward: readonly Patch[];
  readonly inverse: readonly Patch[];
  readonly kind: CommandKind;
}

export class CommandError extends Error {
  override readonly name = 'CommandError';
}

function indexOf(circuit: Circuit, collection: CollectionName, id: string): number {
  return (collectionOf(circuit, collection) as readonly { readonly id: string }[]).findIndex(
    (item) => item.id === id,
  );
}

function require<T extends { readonly id: string }>(
  items: readonly T[],
  id: string,
  what: string,
): T {
  const item = items.find((i) => i.id === id);
  if (!item) throw new CommandError(`${what} '${id}' not found`);
  return item;
}

function requireAbsent(circuit: Circuit, collection: CollectionName, id: string): void {
  if (indexOf(circuit, collection, id) >= 0)
    throw new CommandError(`${collection}: '${id}' already exists`);
}

/** Removes items and records the inverse adds at their original positions. */
function removalPatches(
  circuit: Circuit,
  collection: CollectionName,
  ids: readonly string[],
): { forward: Patch[]; inverse: Patch[] } {
  const items = collectionOf(circuit, collection) as readonly { readonly id: string }[];
  const removed = ids
    .map((id) => ({ id, index: items.findIndex((item) => item.id === id) }))
    .filter((entry) => entry.index >= 0)
    .sort((a, b) => a.index - b.index);
  const forward: Patch[] = removed.map(({ id }) => ({ op: 'remove', collection, id }));
  // Re-adding in ascending index order restores the original order.
  const inverse: Patch[] = removed.map(({ index }) => ({
    op: 'add',
    collection,
    index,
    value: items[index] as Board | Component | Wire | SolderJoint | SolderBridge | TrackCut,
  }));
  return { forward, inverse };
}

/** Solder joints on these Components' Pins. */
function jointsOn(circuit: Circuit, componentIds: ReadonlySet<string>): string[] {
  return collectionOf(circuit, 'joints')
    .filter((j) => componentIds.has(j.componentId))
    .map((j) => j.id);
}

/** Merges patch pairs: forward patches in order, inverse patches in reverse order. */
function combine(...pairs: { forward: Patch[]; inverse: Patch[] }[]): {
  forward: Patch[];
  inverse: Patch[];
} {
  return {
    forward: pairs.flatMap((p) => p.forward),
    inverse: [...pairs].reverse().flatMap((p) => p.inverse),
  };
}

/** The Pad a Component's Pin sits on, or null if it isn't on a Pad. */
export function padOfPin(
  circuit: Circuit,
  componentId: string,
  pinId: string,
): { boardId: string; padId: string } | null {
  const component = circuit.components.find((c) => c.id === componentId);
  if (component?.placement.type !== 'board') return null;
  const seat = component.placement.pins[pinId];
  return seat?.type === 'pad' ? { boardId: component.placement.boardId, padId: seat.padId } : null;
}

/** Checks new Solder joints: unique ids, each on a Pin seated on a Pad that isn't soldered yet. */
function checkJoints(circuit: Circuit, joints: readonly SolderJoint[]): void {
  if (joints.length === 0) throw new CommandError('Nothing to solder');
  const soldered = new Set(
    collectionOf(circuit, 'joints').map((j) => `${j.componentId}:${j.pinId}`),
  );
  const ids = new Set<string>();
  for (const joint of joints) {
    requireAbsent(circuit, 'joints', joint.id);
    if (ids.has(joint.id)) throw new CommandError(`joints: '${joint.id}' is duplicated`);
    ids.add(joint.id);
    if (!padOfPin(circuit, joint.componentId, joint.pinId))
      throw new CommandError(`Pin '${joint.componentId}:${joint.pinId}' isn't on a Pad`);
    const key = `${joint.componentId}:${joint.pinId}`;
    if (soldered.has(key)) throw new CommandError(`Pin '${key}' is already soldered`);
    soldered.add(key);
  }
}

/** Checks a new Solder bridge: the Board is known, its Pads are neighbours and not bridged yet. */
function checkBridge(circuit: Circuit, bridge: SolderBridge): void {
  requireAbsent(circuit, 'bridges', bridge.id);
  const board = require(circuit.boards, bridge.boardId, 'Board');
  const layout = boardDefinitions.get(board.kind)?.layout;
  if (!layout || !padsAdjacent(layout, bridge.from, bridge.to))
    throw new CommandError(`Pads '${bridge.from}' and '${bridge.to}' aren't neighbours`);
  if (findBridge(circuit, bridge.boardId, bridge.from, bridge.to))
    throw new CommandError(`Pads '${bridge.from}' and '${bridge.to}' are already bridged`);
}

/** Checks a new Track cut: on a stripboard's Hole that isn't cut already (#268). */
function checkCut(circuit: Circuit, cut: TrackCut): void {
  requireAbsent(circuit, 'cuts', cut.id);
  const board = require(circuit.boards, cut.boardId, 'Board');
  const definition = boardDefinitions.get(board.kind);
  if (!definition?.trackCuts || !definition.layout.pads.some((p) => p.id === cut.hole))
    throw new CommandError(`Hole '${cut.hole}' isn't on a stripboard's copper strip`);
  if (findCut(circuit, cut.boardId, cut.hole))
    throw new CommandError(`The strip is already cut at '${cut.hole}'`);
}

/** The Track cut at a Hole of a Board, if there is one (#268). */
export function findCut(circuit: Circuit, boardId: string, hole: string): TrackCut | undefined {
  return collectionOf(circuit, 'cuts').find((c) => c.boardId === boardId && c.hole === hole);
}

/** The Solder bridge between two Pads, in either direction, if there is one. */
export function findBridge(
  circuit: Circuit,
  boardId: string,
  a: string,
  b: string,
): SolderBridge | undefined {
  return collectionOf(circuit, 'bridges').find(
    (x) => x.boardId === boardId && ((x.from === a && x.to === b) || (x.from === b && x.to === a)),
  );
}

function seatKey(seat: PinSeat): string {
  return seat.type === 'hole' ? `Hole ${seat.holeId}` : `Pad ${seat.padId}`;
}

/**
 * Every Hole and Pad on a Board that already holds a Pin or the end of a Wire,
 * as `Hole a1` / `Pad p1`. Pins of the Components in `ignore` don't count, so a
 * Component being moved doesn't block itself. An IC socket's contacts (#290)
 * are listed as `Socket Hole a1` instead: a chip's Pin can still go in, one to
 * each contact, so the chip sits in the socket.
 */
export function occupiedSeats(
  circuit: Circuit,
  boardId: string,
  ignore: ReadonlySet<string> = new Set(),
): Set<string> {
  const used = new Set<string>();
  for (const c of circuit.components) {
    if (ignore.has(c.id)) continue;
    if (c.placement.type === 'board' && c.placement.boardId === boardId) {
      const socket = componentDefinitions.get(c.definitionId)?.socket === true;
      for (const seat of Object.values(c.placement.pins))
        used.add(socket ? `Socket ${seatKey(seat)}` : seatKey(seat));
    }
  }
  for (const w of circuit.wires) {
    for (const end of [w.from, w.to]) {
      if (end.type === 'hole' && end.boardId === boardId) used.add(`Hole ${end.holeId}`);
      else if (end.type === 'pad' && end.boardId === boardId) used.add(`Pad ${end.padId}`);
    }
  }
  return used;
}

/**
 * The first Hole or Pad a placement would share with another Pin or a Wire end,
 * or null if it is free. Components in `ignore` (the ones moving) don't count.
 */
export function seatClash(
  circuit: Circuit,
  placement: Placement,
  ignore: ReadonlySet<string> = new Set(),
): string | null {
  if (placement.type !== 'board') return null;
  const used = occupiedSeats(circuit, placement.boardId, ignore);
  const mine = new Set<string>();
  for (const seat of Object.values(placement.pins)) {
    const key = seatKey(seat);
    if (used.has(key) || mine.has(key)) return key;
    mine.add(key);
  }
  return null;
}

/** Checks a set of new placements: Boards exist, and no Hole is shared with anything else or each other. */
function checkPlacements(
  circuit: Circuit,
  placements: readonly Placement[],
  ignore: ReadonlySet<string>,
): void {
  const taken = new Map<string, Set<string>>();
  for (const placement of placements) {
    if (placement.type !== 'board') continue;
    require(circuit.boards, placement.boardId, 'Board');
    let used = taken.get(placement.boardId);
    if (!used) {
      used = occupiedSeats(circuit, placement.boardId, ignore);
      taken.set(placement.boardId, used);
    }
    for (const seat of Object.values(placement.pins)) {
      const key = seatKey(seat);
      if (used.has(key)) throw new CommandError(`${key} already holds another Pin or Wire`);
      used.add(key);
    }
  }
}

/** Wires with an end on one of these Components' Pins. */
function wiresOnPins(circuit: Circuit, componentIds: ReadonlySet<string>): string[] {
  return circuit.wires
    .filter((w) => [w.from, w.to].some((r) => r.type === 'pin' && componentIds.has(r.componentId)))
    .map((w) => w.id);
}

function sameRef(a: ConnectionPointRef, b: ConnectionPointRef): boolean {
  if (a.type !== b.type) return false;
  if (a.type === 'pin' && b.type === 'pin')
    return a.componentId === b.componentId && a.pinId === b.pinId;
  if (a.type === 'hole' && b.type === 'hole')
    return a.boardId === b.boardId && a.holeId === b.holeId;
  if (a.type === 'pad' && b.type === 'pad') return a.boardId === b.boardId && a.padId === b.padId;
  return false;
}

/** Checks a connection point exists: its Component and Pin, or its Board. */
function checkConnectionPoint(circuit: Circuit, ref: ConnectionPointRef): void {
  if (ref.type === 'pin') require(circuit.components, ref.componentId, 'Component');
  else require(circuit.boards, ref.boardId, 'Board');
}

/** Checks a Wire's ends: they exist (in `circuit` or among `extra` Components) and differ. */
function checkWireEnds(circuit: Circuit, wire: Wire, extra: readonly Component[] = []): void {
  if (sameRef(wire.from, wire.to))
    throw new CommandError(`Wire '${wire.id}' starts and ends on the same connection point`);
  for (const end of [wire.from, wire.to]) {
    if (end.type === 'pin') {
      if (
        !circuit.components.some((c) => c.id === end.componentId) &&
        !extra.some((c) => c.id === end.componentId)
      )
        throw new CommandError(`Component '${end.componentId}' not found`);
      const owner = [...circuit.components, ...extra].find((c) => c.id === end.componentId);
      const gripping =
        owner !== undefined &&
        componentDefinitions.get(owner.definitionId)?.clips === true &&
        circuit.wires.some(
          (w) =>
            w.id !== wire.id &&
            [w.from, w.to].some(
              (r) => r.type === 'pin' && r.componentId === end.componentId && r.pinId === end.pinId,
            ),
        );
      // A crocodile clip grips one thing (#290).
      if (gripping) throw new CommandError(`Clip '${end.componentId}:${end.pinId}' is already on`);
    } else {
      require(circuit.boards, end.boardId, 'Board');
    }
  }
}

/** Forward/inverse patches that replace each moved Component. */
function movePatches(
  circuit: Circuit,
  moves: readonly ComponentMove[],
): { forward: Patch[]; inverse: Patch[] } {
  const ids = new Set<string>();
  for (const move of moves) {
    if (ids.has(move.componentId))
      throw new CommandError(`Component '${move.componentId}' is moved twice`);
    ids.add(move.componentId);
  }
  const befores = moves.map((move) => require(circuit.components, move.componentId, 'Component'));
  checkPlacements(
    circuit,
    moves.map((m) => m.placement),
    ids,
  );
  const forward: Patch[] = [];
  const inverse: Patch[] = [];
  moves.forEach((move, i) => {
    const before = befores[i]!;
    const after: Component = { ...before, placement: move.placement, rotation: move.rotation };
    forward.push({ op: 'replace', collection: 'components', id: before.id, value: after });
    inverse.push({ op: 'replace', collection: 'components', id: before.id, value: before });
    // A board's Shield moves and turns with it (#267).
    const pose = shieldPose(after);
    for (const shield of circuit.boards) {
      if (shield.stackedOn !== before.id || !pose) continue;
      forward.push({
        op: 'replace',
        collection: 'boards',
        id: shield.id,
        value: { ...shield, ...pose },
      });
      inverse.push({ op: 'replace', collection: 'boards', id: shield.id, value: shield });
    }
  });
  // A Component lifted off its Pads leaves its solder behind: moving desolders it (#104).
  return combine(removalPatches(circuit, 'joints', jointsOn(circuit, ids)), { forward, inverse });
}

/** Moves one Pin's lead to a free Hole or Pad on its Board; the rest of the placement stays. */
function movePinPatches(
  circuit: Circuit,
  componentId: string,
  pinId: string,
  placement: Placement,
): { forward: Patch[]; inverse: Patch[] } {
  const before = require(circuit.components, componentId, 'Component');
  const old = before.placement;
  if (old.type !== 'board' || placement.type !== 'board' || placement.boardId !== old.boardId)
    throw new CommandError(`Pin '${componentId}:${pinId}' can only move on its own Board`);
  const from = old.pins[pinId];
  const to = placement.pins[pinId];
  if (!from || !to) throw new CommandError(`Pin '${componentId}:${pinId}' not found`);
  const pinIds = new Set([...Object.keys(old.pins), ...Object.keys(placement.pins)]);
  for (const id of pinIds) {
    const a = old.pins[id];
    const b = placement.pins[id];
    if (id !== pinId && (!a || !b || seatKey(a) !== seatKey(b)))
      throw new CommandError(`Only Pin '${pinId}' may move`);
  }
  const board = require(circuit.boards, old.boardId, 'Board');
  const layout = boardDefinitions.get(board.kind)?.layout;
  const onBoard = (id: string) =>
    !!layout && (layout.holes.some((h) => h.id === id) || layout.pads.some((p) => p.id === id));
  const toId = to.type === 'hole' ? to.holeId : to.padId;
  if (!onBoard(toId)) throw new CommandError(`${seatKey(to)} isn't on the Board`);
  if (placement.anchor !== undefined && !onBoard(placement.anchor))
    throw new CommandError(`Anchor '${placement.anchor}' isn't on the Board`);
  if (seatKey(to) !== seatKey(from)) {
    // Everything else on the Board counts, this Component's other Pins included.
    const others: Circuit = {
      ...circuit,
      components: circuit.components.filter((c) => c.id !== componentId),
    };
    const used = occupiedSeats(others, old.boardId);
    for (const [id, seat] of Object.entries(old.pins)) if (id !== pinId) used.add(seatKey(seat));
    if (used.has(seatKey(to)))
      throw new CommandError(`${seatKey(to)} already holds another Pin or Wire`);
  }
  const after: Component = { ...before, placement };
  const joints = collectionOf(circuit, 'joints')
    .filter((j) => j.componentId === componentId && j.pinId === pinId)
    .map((j) => j.id);
  // A lead pulled off its Pad leaves its solder behind (#104).
  return combine(removalPatches(circuit, 'joints', joints), {
    forward: [{ op: 'replace', collection: 'components', id: before.id, value: after }],
    inverse: [{ op: 'replace', collection: 'components', id: before.id, value: before }],
  });
}

/**
 * Removes Components with their attached Wires; undo puts both back where they
 * were. A removed board's Shields (#267) go too, with everything on them, or
 * with `shields: 'keep'` are taken off to lie on the Bench.
 */
function removeComponentsPatches(
  circuit: Circuit,
  componentIds: readonly string[],
  shields: ShieldChoice = 'remove',
): { forward: Patch[]; inverse: Patch[] } {
  for (const id of componentIds) require(circuit.components, id, 'Component');
  const ids = new Set(componentIds);
  const stacked = circuit.boards.filter((b) => b.stackedOn !== undefined && ids.has(b.stackedOn));
  if (shields === 'remove' || stacked.length === 0)
    return removeEverythingPatches(
      circuit,
      componentIds,
      stacked.map((b) => b.id),
    );
  const lift: { forward: Patch[]; inverse: Patch[] } = { forward: [], inverse: [] };
  for (const shield of stacked) {
    const host = circuit.components.find((c) => c.id === shield.stackedOn);
    lift.forward.push({
      op: 'replace',
      collection: 'boards',
      id: shield.id,
      value: liftOff(shield, host),
    });
    lift.inverse.push({ op: 'replace', collection: 'boards', id: shield.id, value: shield });
  }
  return combine(lift, removeEverythingPatches(circuit, componentIds, []));
}

/**
 * Removes Components and Boards with everything that hangs off them: the
 * Components mounted on the Boards, every Wire to a removed Pin, Hole or Pad,
 * their Solder joints and bridges. Each item is removed once.
 */
function removeEverythingPatches(
  circuit: Circuit,
  componentIds: readonly string[],
  boardIds: readonly string[],
): { forward: Patch[]; inverse: Patch[] } {
  const boards = new Set(boardIds);
  const components = new Set(componentIds);
  for (const c of circuit.components)
    if (c.placement.type === 'board' && boards.has(c.placement.boardId)) components.add(c.id);
  const onBoard = (ref: ConnectionPointRef) => ref.type !== 'pin' && boards.has(ref.boardId);
  const wires = new Set([
    ...circuit.wires.filter((w) => onBoard(w.from) || onBoard(w.to)).map((w) => w.id),
    ...wiresOnPins(circuit, components),
  ]);
  const bridges = collectionOf(circuit, 'bridges')
    .filter((b) => boards.has(b.boardId))
    .map((b) => b.id);
  // A stripboard's Track cuts go with it (#268).
  const cuts = collectionOf(circuit, 'cuts')
    .filter((c) => boards.has(c.boardId))
    .map((c) => c.id);
  return combine(
    removalPatches(circuit, 'cuts', cuts),
    removalPatches(circuit, 'bridges', bridges),
    removalPatches(circuit, 'joints', jointsOn(circuit, components)),
    removalPatches(circuit, 'wires', [...wires]),
    removalPatches(circuit, 'components', [...components]),
    removalPatches(circuit, 'boards', [...boards]),
  );
}

/** A Shield taken off its board: lying flat on the Bench in front of where the board is. */
function liftOff(shield: Board, host: Component | undefined): Board {
  const { stackedOn: _gone, ...rest } = shield;
  return {
    ...rest,
    position: host ? liftedPosition(host) : { ...shield.position, y: 0 },
    rotation: host?.rotation ?? shield.rotation,
  };
}

/**
 * The board a Shield is to stack onto, checked (#267): the Board is a Shield,
 * the board is on the Bench, has every Pin its headers plug into, and carries
 * no other Shield.
 */
function requireShieldBoard(circuit: Circuit, shield: Board): Component {
  const profile = boardDefinitions.get(shield.kind)?.shield;
  if (!profile) throw new CommandError(`'${shield.kind}' is not a Shield`);
  const host = require(circuit.components, shield.stackedOn ?? '', 'Component');
  const pins = componentDefinitions.get(host.definitionId)?.pins ?? [];
  if (host.placement.type !== 'bench' || !shieldFitsPins(profile, pins))
    throw new CommandError(`'${shield.kind}' doesn't fit '${host.definitionId}'`);
  if (circuit.boards.some((b) => b.id !== shield.id && b.stackedOn === host.id))
    throw new CommandError(`'${host.id}' already carries a Shield`);
  return host;
}

/** Adds new Components and Wires at the end of their lists; undo removes them again. */
function addPatches(
  circuit: Circuit,
  components: readonly Component[],
  wires: readonly Wire[],
): { forward: Patch[]; inverse: Patch[] } {
  const ids = new Set<string>();
  for (const c of components) {
    requireAbsent(circuit, 'components', c.id);
    if (ids.has(c.id)) throw new CommandError(`components: '${c.id}' is duplicated`);
    ids.add(c.id);
  }
  checkPlacements(
    circuit,
    components.map((c) => c.placement),
    new Set(),
  );
  const wireIds = new Set<string>();
  for (const w of wires) {
    requireAbsent(circuit, 'wires', w.id);
    if (wireIds.has(w.id)) throw new CommandError(`wires: '${w.id}' is duplicated`);
    wireIds.add(w.id);
    checkWireEnds(circuit, w, components);
  }
  const forward: Patch[] = [
    ...components.map((value, i): Patch => ({
      op: 'add',
      collection: 'components',
      index: circuit.components.length + i,
      value,
    })),
    ...wires.map((value, i): Patch => ({
      op: 'add',
      collection: 'wires',
      index: circuit.wires.length + i,
      value,
    })),
  ];
  const inverse: Patch[] = [
    ...wires.map((w): Patch => ({ op: 'remove', collection: 'wires', id: w.id })),
    ...components.map((c): Patch => ({ op: 'remove', collection: 'components', id: c.id })),
  ];
  return { forward, inverse };
}

function patchesFor(circuit: Circuit, command: Command): { forward: Patch[]; inverse: Patch[] } {
  switch (command.type) {
    case 'replaceCircuit':
      return {
        forward: [{ op: 'circuit', value: command.circuit }],
        inverse: [{ op: 'circuit', value: circuit }],
      };
    case 'addBoard': {
      requireAbsent(circuit, 'boards', command.board.id);
      const board =
        command.board.stackedOn === undefined
          ? command.board
          : stackedOnto(command.board, requireShieldBoard(circuit, command.board));
      // #280 Shields: the parts fitted to it come with it, in the same step.
      const fitted = fittedComponents(boardDefinitions.get(board.kind), board);
      for (const c of fitted) requireAbsent(circuit, 'components', c.id);
      return {
        forward: [
          { op: 'add', collection: 'boards', index: circuit.boards.length, value: board },
          ...fitted.map((value, i): Patch => ({
            op: 'add',
            collection: 'components',
            index: circuit.components.length + i,
            value,
          })),
        ],
        inverse: [
          ...fitted.map((c): Patch => ({ op: 'remove', collection: 'components', id: c.id })),
          { op: 'remove', collection: 'boards', id: command.board.id },
        ],
      };
    }
    case 'removeBoard': {
      require(circuit.boards, command.boardId, 'Board');
      return removeEverythingPatches(circuit, [], [command.boardId]);
    }
    case 'stackShield': {
      const before = require(circuit.boards, command.boardId, 'Board');
      let after: Board;
      if (command.onto === null) {
        if (before.stackedOn === undefined) throw new CommandError('The Shield is not stacked');
        const host = circuit.components.find((c) => c.id === before.stackedOn);
        after = liftOff(before, host);
      } else {
        const { stackedOn: _old, ...rest } = before;
        const candidate: Board = { ...rest, stackedOn: command.onto };
        after = stackedOnto(candidate, requireShieldBoard(circuit, candidate));
      }
      return {
        forward: [{ op: 'replace', collection: 'boards', id: before.id, value: after }],
        inverse: [{ op: 'replace', collection: 'boards', id: before.id, value: before }],
      };
    }
    case 'addComponent': {
      requireAbsent(circuit, 'components', command.component.id);
      return {
        forward: [
          {
            op: 'add',
            collection: 'components',
            index: circuit.components.length,
            value: command.component,
          },
        ],
        inverse: [{ op: 'remove', collection: 'components', id: command.component.id }],
      };
    }
    case 'placeComponent': {
      requireAbsent(circuit, 'components', command.componentId);
      if (command.placement.type === 'board') {
        require(circuit.boards, command.placement.boardId, 'Board');
        const clash = seatClash(circuit, command.placement);
        if (clash) throw new CommandError(`${clash} already holds another Pin or Wire`);
      }
      const component: Component = {
        id: command.componentId,
        definitionId: command.definitionId,
        placement: command.placement,
        rotation: command.rotation,
        settings: command.settings,
      };
      return {
        forward: [
          {
            op: 'add',
            collection: 'components',
            index: circuit.components.length,
            value: component,
          },
        ],
        inverse: [{ op: 'remove', collection: 'components', id: component.id }],
      };
    }
    case 'moveComponent': {
      const before = require(circuit.components, command.componentId, 'Component');
      return movePatches(circuit, [
        {
          componentId: command.componentId,
          placement: command.placement,
          rotation: command.rotation ?? before.rotation,
        },
      ]);
    }
    case 'movePin':
      return movePinPatches(circuit, command.componentId, command.pinId, command.placement);
    case 'rotateComponent':
      return movePatches(circuit, [command]);
    case 'moveComponents':
    case 'rotateComponents':
      if (command.moves.length === 0) throw new CommandError('Nothing to move');
      return movePatches(circuit, command.moves);
    case 'removeComponent':
      return removeComponentsPatches(circuit, [command.componentId], command.shields);
    case 'removeComponents':
      if (command.componentIds.length === 0) throw new CommandError('Nothing to delete');
      return removeComponentsPatches(circuit, [...new Set(command.componentIds)], command.shields);
    case 'duplicateComponents':
      if (command.components.length === 0) throw new CommandError('Nothing to duplicate');
      return addPatches(circuit, command.components, command.wires);
    case 'buildStep':
      if (command.components.length === 0 && command.wires.length === 0)
        throw new CommandError('Nothing to build');
      return addPatches(circuit, command.components, command.wires);
    case 'addWire': {
      requireAbsent(circuit, 'wires', command.wire.id);
      checkWireEnds(circuit, command.wire);
      return {
        forward: [
          { op: 'add', collection: 'wires', index: circuit.wires.length, value: command.wire },
        ],
        inverse: [{ op: 'remove', collection: 'wires', id: command.wire.id }],
      };
    }
    case 'editWire': {
      const before = require(circuit.wires, command.wireId, 'Wire');
      const after: Wire = {
        ...before,
        from: command.from ?? before.from,
        to: command.to ?? before.to,
        bendPoints: command.bendPoints ?? before.bendPoints,
        colour: command.colour ?? before.colour,
      };
      if (command.from || command.to) checkWireEnds(circuit, after);
      return {
        forward: [{ op: 'replace', collection: 'wires', id: before.id, value: after }],
        inverse: [{ op: 'replace', collection: 'wires', id: before.id, value: before }],
      };
    }
    case 'removeWire': {
      require(circuit.wires, command.wireId, 'Wire');
      return removalPatches(circuit, 'wires', [command.wireId]);
    }
    case 'setProbe': {
      if (command.at) checkConnectionPoint(circuit, command.at);
      const before = circuit.probes ?? [];
      const others = before.filter((p) => p.channel !== command.channel);
      const after: Probe[] = command.at
        ? [...others, { channel: command.channel, at: command.at }].sort((a, b) =>
            a.channel < b.channel ? -1 : 1,
          )
        : others;
      return {
        forward: [{ op: 'probes', value: after }],
        inverse: [{ op: 'probes', value: before }],
      };
    }
    case 'setArena': {
      const problem = arenaProblem(command.arena);
      if (problem) throw new CommandError(`Arena: ${problem}`);
      return {
        forward: [{ op: 'arena', value: command.arena }],
        inverse: [{ op: 'arena', value: circuit.arena }],
      };
    }
    case 'solder': {
      checkJoints(circuit, command.joints);
      const start = collectionOf(circuit, 'joints').length;
      return {
        forward: command.joints.map((value, i): Patch => ({
          op: 'add',
          collection: 'joints',
          index: start + i,
          value,
        })),
        inverse: [...command.joints]
          .reverse()
          .map((j): Patch => ({ op: 'remove', collection: 'joints', id: j.id })),
      };
    }
    case 'desolder': {
      if (command.jointIds.length === 0) throw new CommandError('Nothing to desolder');
      const ids = [...new Set(command.jointIds)];
      for (const id of ids) require(collectionOf(circuit, 'joints'), id, 'Solder joint');
      return removalPatches(circuit, 'joints', ids);
    }
    case 'addBridge': {
      checkBridge(circuit, command.bridge);
      return {
        forward: [
          {
            op: 'add',
            collection: 'bridges',
            index: collectionOf(circuit, 'bridges').length,
            value: command.bridge,
          },
        ],
        inverse: [{ op: 'remove', collection: 'bridges', id: command.bridge.id }],
      };
    }
    case 'removeBridge': {
      require(collectionOf(circuit, 'bridges'), command.bridgeId, 'Solder bridge');
      return removalPatches(circuit, 'bridges', [command.bridgeId]);
    }
    case 'addCut': {
      checkCut(circuit, command.cut);
      return {
        forward: [
          {
            op: 'add',
            collection: 'cuts',
            index: collectionOf(circuit, 'cuts').length,
            value: command.cut,
          },
        ],
        inverse: [{ op: 'remove', collection: 'cuts', id: command.cut.id }],
      };
    }
    case 'removeCut': {
      require(collectionOf(circuit, 'cuts'), command.cutId, 'Track cut');
      return removalPatches(circuit, 'cuts', [command.cutId]);
    }
    case 'setProgram': {
      const before = require(circuit.components, command.componentId, 'Component');
      const after: Component = {
        ...before,
        // A Program with only its entry file is kept as plain text (ADR-0083).
        program:
          typeof command.program === 'string' ? command.program : compactProgram(command.program),
        ...(command.language !== undefined && { programLanguage: command.language }),
      };
      return {
        forward: [{ op: 'replace', collection: 'components', id: before.id, value: after }],
        inverse: [{ op: 'replace', collection: 'components', id: before.id, value: before }],
      };
    }
    case 'changeSetting': {
      const before = require(circuit.components, command.componentId, 'Component');
      const after: Component = {
        ...before,
        settings: { ...before.settings, [command.settingId]: command.value },
      };
      return {
        forward: [{ op: 'replace', collection: 'components', id: before.id, value: after }],
        inverse: [{ op: 'replace', collection: 'components', id: before.id, value: before }],
      };
    }
  }
}

/**
 * Applies a command to a Circuit, returning the new Circuit and the
 * forward/inverse patch pair. Throws `CommandError` for an invalid command
 * (unknown or duplicate id); the input Circuit is never modified.
 */
export function applyCommand(circuit: Circuit, command: Command): AppliedCommand {
  const { forward, inverse } = patchesFor(circuit, command);
  let next = applyPatches(circuit, forward);
  // A probe on a Component or Board that has gone comes off with it (undo puts it back).
  const probes = next.probes ?? [];
  const kept = probes.filter((p) => connectionPointExists(next, p.at));
  if (kept.length !== probes.length) {
    forward.push({ op: 'probes', value: kept });
    inverse.unshift({ op: 'probes', value: probes });
    next = applyPatches(next, [{ op: 'probes', value: kept }]);
  }
  return { circuit: next, forward, inverse, kind: commandKind(command) };
}

function connectionPointExists(circuit: Circuit, ref: ConnectionPointRef): boolean {
  return ref.type === 'pin'
    ? circuit.components.some((c) => c.id === ref.componentId)
    : circuit.boards.some((b) => b.id === ref.boardId);
}
