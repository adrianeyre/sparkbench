import type { Circuit } from '../circuit';
import { primitiveTerminals, type DefinitionRegistry } from '../definitions/types';
import {
  connectionPointKey,
  deriveNetlist,
  pinKey,
  type Netlist,
  type PinRef,
} from './deriveNetlist';

/**
 * The pre-power connection check (#37): looks at the derived Nets, without
 * simulating, for mistakes that are easy to spot before a Run.
 *
 * Results are plain data (kinds and ids). The UI turns each kind into a
 * translated explanation and suggested fix, so no wording lives here.
 */
export type ConnectionFaultKind =
  /** A Pin whose Net reaches no other Component. */
  | 'unconnectedPin'
  /** A Pin sitting on a Pad that isn't soldered to it (#104). */
  | 'unsolderedPin'
  /** Components joined to each other but not to any power source. */
  | 'floatingNet'
  /** A source with its + and − in the same Net. */
  | 'shortedSource'
  /** No Ground Component and no source with an obvious 0 V side. */
  | 'missingGround'
  /** An IC (or other powered Component) whose supply Pins aren't joined to anything. */
  | 'unpoweredIc';

/** `blocking` needs "Run anyway" to continue; a `warning` doesn't stop the Run. */
export type ConnectionFaultSeverity = 'blocking' | 'warning';

export interface ConnectionFault {
  /** Stable for the same problem in the same Circuit. */
  readonly id: string;
  readonly kind: ConnectionFaultKind;
  readonly severity: ConnectionFaultSeverity;
  /** The Components involved, to highlight on the Bench. */
  readonly components: readonly string[];
  /** The Pins involved. */
  readonly pins: readonly PinRef[];
  /** The Wires involved. */
  readonly wires: readonly string[];
}

const isSourceKind = (kind: string) => kind === 'voltageSource' || kind === 'currentSource';

/** Union-find keyed by string. */
function groups(): { union(a: string, b: string): void; find(a: string): string } {
  const parent = new Map<string, string>();
  const find = (a: string): string => {
    let root = a;
    while (parent.has(root) && parent.get(root) !== root) root = parent.get(root)!;
    parent.set(a, root);
    return root;
  };
  return {
    find,
    union(a, b) {
      const ra = find(a);
      const rb = find(b);
      if (ra !== rb) parent.set(rb, ra);
    },
  };
}

function wiresInNets(circuit: Circuit, netlist: Netlist, nets: ReadonlySet<string>): string[] {
  return circuit.wires
    .filter((w) =>
      [w.from, w.to].every((end) => nets.has(netlist.netOf.get(connectionPointKey(end)) ?? '')),
    )
    .map((w) => w.id);
}

/** Runs the pre-power connection check. Blocking Faults come first. */
export function checkConnections(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  netlist: Netlist = deriveNetlist(circuit, definitions),
): ConnectionFault[] {
  const faults: ConnectionFault[] = [];
  const netById = new Map(netlist.nets.map((n) => [n.id, n]));
  const known = circuit.components.flatMap((component) => {
    const definition = definitions.component(component.definitionId);
    return definition ? [{ component, definition }] : [];
  });
  const netOfPin = (componentId: string, pinId: string) =>
    netlist.pinNet.get(pinKey(componentId, pinId));

  // A source shorted: + and − in the same Net.
  for (const { component, definition } of known) {
    for (const primitive of definition.electrical) {
      if (!isSourceKind(primitive.kind)) continue;
      const [a, b] = primitiveTerminals(primitive);
      if (a === undefined || b === undefined || a.startsWith('#') || b.startsWith('#')) continue;
      const net = netOfPin(component.id, a);
      if (net === undefined || net !== netOfPin(component.id, b)) continue;
      faults.push({
        id: `shortedSource:${component.id}`,
        kind: 'shortedSource',
        severity: 'blocking',
        components: [component.id],
        pins: [
          { type: 'pin', componentId: component.id, pinId: a },
          { type: 'pin', componentId: component.id, pinId: b },
        ],
        wires: wiresInNets(circuit, netlist, new Set([net])),
      });
    }
  }

  // Unsoldered Pins (#104): seated on a Pad but not soldered, so not joined to it.
  const unsoldered = new Set<string>();
  for (const pin of netlist.unsolderedPins) {
    unsoldered.add(pinKey(pin.componentId, pin.pinId));
    faults.push({
      id: `unsolderedPin:${pin.componentId}:${pin.pinId}`,
      kind: 'unsolderedPin',
      severity: 'warning',
      components: [pin.componentId],
      pins: [pin],
      wires: [],
    });
  }

  // Powered Components (ICs, sensors, a servo) with nothing on their supply Pins:
  // their outputs float. Reported once, instead of Pin by Pin.
  const unpowered = new Set<string>();
  const unpoweredComponents = new Set<string>();
  for (const { component, definition } of known) {
    // A Microcontroller board or Single-board computer powers itself from USB (#178);
    // a Microcontroller chip doesn't (#269).
    if (definition.board && !definition.board.bareChip) continue;
    const supply = new Set<string>();
    for (const primitive of definition.electrical) {
      if (primitive.kind !== 'digitalBlock') continue;
      supply.add(primitive.power.vcc);
      supply.add(primitive.power.gnd);
    }
    const loose = [...supply].filter((pinId) => {
      const net = netById.get(netOfPin(component.id, pinId) ?? '');
      return !(net?.pins.some((p) => p.componentId !== component.id) ?? false);
    });
    if (loose.length === 0) continue;
    for (const pinId of loose) unpowered.add(`${component.id}:${pinId}`);
    unpoweredComponents.add(component.id);
    faults.push({
      id: `unpoweredIc:${component.id}`,
      kind: 'unpoweredIc',
      severity: 'warning',
      components: [component.id],
      pins: loose.map((pinId): PinRef => ({ type: 'pin', componentId: component.id, pinId })),
      wires: [],
    });
  }

  // Unconnected Pins: the Pin's Net reaches no other Component. Pins that may be
  // left unused (spare gates) and supply Pins already reported above are skipped.
  const unconnected = new Set<string>();
  for (const { component, definition } of known) {
    for (const pin of definition.pins) {
      if (pin.optional || unpowered.has(`${component.id}:${pin.id}`)) continue;
      // Already reported as unsoldered (#104), which says why it isn't connected.
      if (unsoldered.has(pinKey(component.id, pin.id))) {
        unconnected.add(component.id);
        continue;
      }
      const net = netById.get(netOfPin(component.id, pin.id) ?? '');
      const reachesOther = net?.pins.some((p) => p.componentId !== component.id) ?? false;
      if (reachesOther) continue;
      unconnected.add(component.id);
      faults.push({
        id: `unconnectedPin:${component.id}:${pin.id}`,
        kind: 'unconnectedPin',
        severity: 'warning',
        components: [component.id],
        pins: [{ type: 'pin', componentId: component.id, pinId: pin.id }],
        wires: [],
      });
    }
  }

  // Floating groups: Components joined to each other but to no source.
  const joined = groups();
  for (const { component, definition } of known) {
    const nets = definition.pins
      .map((p) => netOfPin(component.id, p.id))
      .filter((n): n is string => n !== undefined);
    joined.union(`component:${component.id}`, `component:${component.id}`);
    for (const net of nets) joined.union(`component:${component.id}`, net);
  }
  const byGroup = new Map<string, typeof known>();
  for (const entry of known) {
    const root = joined.find(`component:${entry.component.id}`);
    byGroup.set(root, [...(byGroup.get(root) ?? []), entry]);
  }
  for (const members of byGroup.values()) {
    const powered = members.some(({ definition }) =>
      definition.electrical.some((p) => isSourceKind(p.kind)),
    );
    // Already reported Pin by Pin when every member has a loose Pin.
    if (
      powered ||
      members.every(
        ({ component }) => unconnected.has(component.id) || unpoweredComponents.has(component.id),
      )
    )
      continue;
    const ids = members.map(({ component }) => component.id).sort();
    const nets = new Set(
      members.flatMap(({ component, definition }) =>
        definition.pins.map((p) => netOfPin(component.id, p.id) ?? ''),
      ),
    );
    faults.push({
      id: `floatingNet:${ids.join(',')}`,
      kind: 'floatingNet',
      severity: 'warning',
      components: ids,
      pins: members.flatMap(({ component, definition }) =>
        definition.pins.map((p): PinRef => ({
          type: 'pin',
          componentId: component.id,
          pinId: p.id,
        })),
      ),
      wires: wiresInNets(circuit, netlist, nets),
    });
  }

  // Missing ground: nothing marks 0 V.
  const hasElectrical = known.some(({ definition }) => definition.electrical.length > 0);
  const hasReference = known.some(
    ({ definition }) =>
      definition.isGround ||
      definition.referencePin !== undefined ||
      definition.mains?.supply !== undefined,
  );
  if (hasElectrical && !hasReference) {
    faults.push({
      id: 'missingGround',
      kind: 'missingGround',
      severity: 'warning',
      components: [],
      pins: [],
      wires: [],
    });
  }

  return faults.sort((a, b) =>
    a.severity === b.severity ? 0 : a.severity === 'blocking' ? -1 : 1,
  );
}
