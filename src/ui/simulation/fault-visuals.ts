import type { Circuit, ConnectionPointRef } from '../../model/circuit';
import type { DefinitionRegistry } from '../../model/definitions/types';
import { connectionPointKey, deriveNetlist } from '../../model/netlist/deriveNetlist';
import type { Fault } from '../../sim/faults';
import type { SolutionValues } from '../../sim/results';
import type { FaultVisualState } from '../../scene';

/** An element carrying at least this much current is part of a short's path (A). */
const SHORT_PATH_CURRENT = 0.5;

/**
 * What the Bench shows for the Run's Faults (#39): damaged and overheating
 * Components, and for each short circuit the Wires and Components on its
 * path plus the connection points where sparks fly. Pure; Reset (no Faults)
 * gives an empty state.
 */
export function faultVisuals(
  faults: readonly Fault[],
  circuit: Circuit,
  definitions: DefinitionRegistry,
  latest: SolutionValues | null,
): FaultVisualState {
  const damaged = new Set<string>();
  const warnings = new Set<string>();
  const shorts: FaultVisualState['shorts'][number][] = [];
  for (const fault of faults) {
    if (fault.kind === 'shortCircuit') {
      shorts.push(shortPath(fault, circuit, definitions, latest));
    } else if (fault.severity === 'damage') {
      for (const id of fault.components) damaged.add(id);
    } else if (fault.severity === 'warning') {
      for (const id of fault.components) warnings.add(id);
    }
  }
  return { damaged: [...damaged], warnings: [...warnings], shorts };
}

function shortPath(
  fault: Fault,
  circuit: Circuit,
  definitions: DefinitionRegistry,
  latest: SolutionValues | null,
): FaultVisualState['shorts'][number] {
  const source = fault.components[0] ?? '';

  // Components carrying the short current (other than the source itself).
  const components = new Set<string>();
  if (latest) {
    for (const [id, values] of Object.entries(latest.elements)) {
      const component = id.split('/')[0];
      if (component && component !== source && Math.abs(values.current) >= SHORT_PATH_CURRENT)
        components.add(component);
    }
  }
  // The short runs from the source's + terminal to its − terminal over Wires and
  // the Components carrying its current. Board strips join without Wires, so work on
  // the Circuit's segments (its Nets with every Wire removed) and keep each edge
  // that lies on some + → − route.
  const segments = deriveNetlist({ ...circuit, wires: [] }, definitions);
  const segmentOf = (ref: ConnectionPointRef) =>
    segments.netOf.get(connectionPointKey(ref)) ?? connectionPointKey(ref);
  const edges: { wireId?: string; a: string; b: string }[] = circuit.wires.map((w) => ({
    wireId: w.id,
    a: segmentOf(w.from),
    b: segmentOf(w.to),
  }));
  for (const id of components) {
    const definition = definitions.component(
      circuit.components.find((c) => c.id === id)?.definitionId ?? '',
    );
    const pinSegments = (definition?.pins ?? []).map((pin) =>
      segmentOf({ type: 'pin', componentId: id, pinId: pin.id }),
    );
    for (let i = 1; i < pinSegments.length; i += 1)
      edges.push({ a: pinSegments[0]!, b: pinSegments[i]! });
  }
  const plus = segmentOf({ type: 'pin', componentId: source, pinId: 'positive' });
  const minus = segmentOf({ type: 'pin', componentId: source, pinId: 'negative' });
  const reaches = (from: string, to: string, skip: number): boolean => {
    const seen = new Set([from]);
    const queue = [from];
    while (queue.length > 0) {
      const at = queue.pop()!;
      if (at === to) return true;
      edges.forEach((edge, index) => {
        if (index === skip) return;
        const next = edge.a === at ? edge.b : edge.b === at ? edge.a : undefined;
        if (next !== undefined && !seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      });
    }
    return false;
  };
  const onRoute = new Set(
    edges
      .map((edge, index) => ({ edge, index }))
      .filter(
        ({ edge, index }) =>
          (reaches(plus, edge.a, index) && reaches(edge.b, minus, index)) ||
          (reaches(plus, edge.b, index) && reaches(edge.a, minus, index)),
      )
      .map(({ edge }) => edge.wireId)
      .filter((id): id is string => id !== undefined),
  );
  const wires = circuit.wires.filter((w) => onRoute.has(w.id));
  // Sparks where the shorting Wires meet the Board, else at the source's terminals.
  const points: ConnectionPointRef[] = wires
    .flatMap((w) => [w.from, w.to])
    .filter((ref) => ref.type !== 'pin');
  if (points.length === 0) {
    points.push(
      { type: 'pin', componentId: source, pinId: 'positive' },
      { type: 'pin', componentId: source, pinId: 'negative' },
    );
  }
  return {
    id: fault.id,
    components: [source, ...components],
    wires: wires.map((w) => w.id),
    points,
  };
}
