import type { Circuit, ConnectionPointRef } from '../circuit';

/** A reference to a Component Pin. */
export type PinRef = Extract<ConnectionPointRef, { readonly type: 'pin' }>;
import type { DefinitionRegistry } from '../definitions/types';

/**
 * A connection point as a string key:
 * `pin:<componentId>:<pinId>`, `hole:<boardId>:<holeId>` or `pad:<boardId>:<padId>`.
 */
export type ConnectionPointKey = string;

export function connectionPointKey(ref: ConnectionPointRef): ConnectionPointKey {
  switch (ref.type) {
    case 'pin':
      return `pin:${ref.componentId}:${ref.pinId}`;
    case 'hole':
      return `hole:${ref.boardId}:${ref.holeId}`;
    case 'pad':
      return `pad:${ref.boardId}:${ref.padId}`;
  }
}

export const pinKey = (componentId: string, pinId: string): ConnectionPointKey =>
  `pin:${componentId}:${pinId}`;

export interface Net {
  /** `net:` + the lowest-sorted member key, so equal Circuits give equal ids. */
  readonly id: string;
  /** Member connection points, sorted. */
  readonly members: readonly ConnectionPointKey[];
  /** The Component Pins in this Net. */
  readonly pins: readonly PinRef[];
}

export interface Netlist {
  /** Nets sorted by id. */
  readonly nets: readonly Net[];
  /** Net id for every connection point. */
  readonly netOf: ReadonlyMap<ConnectionPointKey, string>;
  /** Net id for every Component Pin, keyed by `pinKey(componentId, pinId)`. */
  readonly pinNet: ReadonlyMap<ConnectionPointKey, string>;
  /** Pins that sit in no Hole or soldered Pad and have no Wire. */
  readonly unconnectedPins: readonly PinRef[];
  /** Pins seated on a Pad but not soldered to it (#104), in Circuit order. */
  readonly unsolderedPins: readonly PinRef[];
  /** Ids of Nets with only one connection point. */
  readonly floatingNets: readonly string[];
}

/** Union-find over integer indices, with path halving and union by size. */
class DisjointSets {
  private readonly parent: Int32Array;
  private readonly size: Int32Array;

  constructor(count: number) {
    this.parent = new Int32Array(count);
    this.size = new Int32Array(count).fill(1);
    for (let i = 0; i < count; i += 1) this.parent[i] = i;
  }

  find(i: number): number {
    const parent = this.parent;
    while (parent[i] !== i) {
      const grand = parent[parent[i]!]!;
      parent[i] = grand;
      i = grand;
    }
    return i;
  }

  union(a: number, b: number): void {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return;
    if (this.size[ra]! < this.size[rb]!) [ra, rb] = [rb, ra];
    this.parent[rb] = ra;
    this.size[ra]! += this.size[rb]!;
  }
}

const cache = new WeakMap<Circuit, WeakMap<DefinitionRegistry, Netlist>>();

/**
 * Works out the Nets from the layout (ADR-0004): where each Pin sits, the Wires,
 * each Board's internal connection groups and each Component's internal shorts.
 * A stacked Shield's header Holes join its board's Pins (#267).
 * On Pads (#104) a Pin joins the Pad only once it is soldered, Solder bridges
 * join neighbouring Pads, and a Wire ending on a Pad counts as soldered to it.
 * Pure, and memoised by Circuit (and registry) identity.
 */
export function deriveNetlist(circuit: Circuit, definitions: DefinitionRegistry): Netlist {
  let byRegistry = cache.get(circuit);
  if (!byRegistry) {
    byRegistry = new WeakMap();
    cache.set(circuit, byRegistry);
  }
  let netlist = byRegistry.get(definitions);
  if (!netlist) {
    netlist = derive(circuit, definitions);
    byRegistry.set(definitions, netlist);
  }
  return netlist;
}

function derive(circuit: Circuit, definitions: DefinitionRegistry): Netlist {
  const keys: ConnectionPointKey[] = [];
  const pins: (PinRef | undefined)[] = [];
  const indexOf = new Map<ConnectionPointKey, number>();
  const add = (key: ConnectionPointKey, pin?: PinRef): number => {
    let index = indexOf.get(key);
    if (index === undefined) {
      index = keys.length;
      keys.push(key);
      pins.push(pin);
      indexOf.set(key, index);
    }
    return index;
  };

  // 1. Every connection point: Board Holes and Pads, and Component Pins.
  for (const board of circuit.boards) {
    const definition = definitions.board(board.kind);
    if (!definition) continue;
    for (const hole of definition.holes) add(`hole:${board.id}:${hole}`);
    for (const pad of definition.pads) add(`pad:${board.id}:${pad}`);
  }
  for (const component of circuit.components) {
    const definition = definitions.component(component.definitionId);
    if (!definition) continue;
    for (const pin of definition.pins) {
      add(pinKey(component.id, pin.id), { type: 'pin', componentId: component.id, pinId: pin.id });
    }
  }

  const sets = new DisjointSets(keys.length + 2 * circuit.wires.length);
  const seated = new Set<number>();
  const wired = new Set<number>();

  // 2. Board internal connections (strips and rails). A stripboard's strip is
  // joined Hole to next Hole along it, so a Track cut (#268) splits it there:
  // the cut Hole joins neither neighbour.
  const cutsByBoard = new Map<string, Set<string>>();
  for (const cut of circuit.cuts ?? []) {
    let holes = cutsByBoard.get(cut.boardId);
    if (!holes) cutsByBoard.set(cut.boardId, (holes = new Set()));
    holes.add(cut.hole);
  }
  for (const board of circuit.boards) {
    const definition = definitions.board(board.kind);
    if (!definition) continue;
    const pads = new Set(definition.pads);
    const cut = (definition.trackCuts && cutsByBoard.get(board.id)) || new Set<string>();
    const keyOf = (id: string) =>
      pads.has(id) ? `pad:${board.id}:${id}` : `hole:${board.id}:${id}`;
    for (const group of definition.connectionGroups) {
      for (let i = 1; i < group.length; i += 1) {
        const a = group[i - 1]!;
        const b = group[i]!;
        if (cut.has(a) || cut.has(b)) continue;
        const from = indexOf.get(keyOf(a));
        const to = indexOf.get(keyOf(b));
        if (from !== undefined && to !== undefined) sets.union(from, to);
      }
    }
  }

  // 2b. A stacked Shield's header Holes join the board Pins under them, with no Wire (#267, ADR-0096).
  for (const board of circuit.boards) {
    if (board.stackedOn === undefined) continue;
    const joins = definitions.board(board.kind)?.shield?.joins;
    if (!joins) continue;
    for (const [holeId, pinId] of Object.entries(joins)) {
      const hole = indexOf.get(`hole:${board.id}:${holeId}`);
      const pin = indexOf.get(pinKey(board.stackedOn, pinId));
      if (hole === undefined || pin === undefined) continue;
      sets.union(hole, pin);
      seated.add(pin);
    }
  }

  // 3. Pins seated in Holes or soldered to Pads, and Component internal shorts.
  const soldered = new Set((circuit.joints ?? []).map((j) => pinKey(j.componentId, j.pinId)));
  const unsolderedPins: PinRef[] = [];
  for (const component of circuit.components) {
    const definition = definitions.component(component.definitionId);
    if (!definition) continue;
    if (component.placement.type === 'board') {
      const { boardId, pins: seats } = component.placement;
      for (const [pinId, seat] of Object.entries(seats)) {
        const pin = indexOf.get(pinKey(component.id, pinId));
        const target = indexOf.get(
          seat.type === 'hole' ? `hole:${boardId}:${seat.holeId}` : `pad:${boardId}:${seat.padId}`,
        );
        if (pin === undefined || target === undefined) continue;
        if (seat.type === 'pad' && !soldered.has(pinKey(component.id, pinId))) {
          unsolderedPins.push({ type: 'pin', componentId: component.id, pinId });
          continue;
        }
        sets.union(pin, target);
        seated.add(pin);
      }
    }
    for (const group of definition.internalShorts ?? []) {
      const first = group[0];
      if (first === undefined) continue;
      const root = indexOf.get(pinKey(component.id, first));
      if (root === undefined) continue;
      for (let i = 1; i < group.length; i += 1) {
        const other = indexOf.get(pinKey(component.id, group[i]!));
        if (other !== undefined) sets.union(root, other);
      }
    }
  }

  // 4. Solder bridges between neighbouring Pads.
  for (const bridge of circuit.bridges ?? []) {
    const from = indexOf.get(`pad:${bridge.boardId}:${bridge.from}`);
    const to = indexOf.get(`pad:${bridge.boardId}:${bridge.to}`);
    if (from !== undefined && to !== undefined) sets.union(from, to);
  }

  // 5. Wires.
  for (const wire of circuit.wires) {
    const from = add(connectionPointKey(wire.from));
    const to = add(connectionPointKey(wire.to));
    sets.union(from, to);
    wired.add(from);
    wired.add(to);
  }

  // 6. Group members by root, name each Net after its lowest-sorted member.
  const groups = new Map<number, number[]>();
  for (let i = 0; i < keys.length; i += 1) {
    const root = sets.find(i);
    let members = groups.get(root);
    if (!members) {
      members = [];
      groups.set(root, members);
    }
    members.push(i);
  }

  const nets: Net[] = [];
  const netOf = new Map<ConnectionPointKey, string>();
  const pinNet = new Map<ConnectionPointKey, string>();
  const floatingNets: string[] = [];
  for (const indices of groups.values()) {
    const members = indices.map((i) => keys[i]!).sort();
    const id = `net:${members[0]!}`;
    const netPins = indices.map((i) => pins[i]).filter((p): p is PinRef => p !== undefined);
    netPins.sort((a, b) => compare(pinKey(a.componentId, a.pinId), pinKey(b.componentId, b.pinId)));
    nets.push({ id, members, pins: netPins });
    for (const i of indices) {
      netOf.set(keys[i]!, id);
      if (pins[i]) pinNet.set(keys[i]!, id);
    }
    if (members.length === 1) floatingNets.push(id);
  }
  nets.sort((a, b) => compare(a.id, b.id));
  floatingNets.sort(compare);

  const unconnectedPins: PinRef[] = [];
  for (let i = 0; i < keys.length; i += 1) {
    const pin = pins[i];
    if (pin && !seated.has(i) && !wired.has(i)) unconnectedPins.push(pin);
  }

  return { nets, netOf, pinNet, unconnectedPins, unsolderedPins, floatingNets };
}

function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
