import type { Circuit, ConnectionPointRef } from '../../model';
import { m } from '../../paraglide/messages.js';
import { boardName, componentName } from '../labels';
import { definitions } from '../../model';
import { featureName } from '../featureText';

/** What the mouse is over on the Bench (ADR-0053). */
export type HoverRef =
  | { readonly type: 'component'; readonly id: string; readonly feature?: string }
  | { readonly type: 'wire'; readonly id: string }
  | { readonly type: 'board'; readonly id: string };

/** A Wire end in words: the Component it clips onto, or the Hole it sits in. */
export function wireEndName(circuit: Circuit, ref: ConnectionPointRef): string {
  if (ref.type === 'hole') return ref.holeId;
  if (ref.type === 'pad') return ref.padId;
  const component = circuit.components.find((c) => c.id === ref.componentId);
  return component ? (component.label ?? componentName(component.definitionId)) : ref.componentId;
}

/**
 * The tooltip text for a thing on the Bench: a Component's name, a Wire's number
 * and ends (as in the Components list), or a Board's name. Null when it has gone.
 */
export function hoverLabel(circuit: Circuit, target: HoverRef): string | null {
  if (target.type === 'component') {
    const component = circuit.components.find((c) => c.id === target.id);
    if (!component) return null;
    const name = component.label ?? componentName(component.definitionId);
    // A Board feature under the pointer is named too (#180).
    const feature = target.feature
      ? definitions
          .component(component.definitionId)
          ?.boardBody?.features.find((f) => f.id === target.feature)
      : undefined;
    return feature
      ? m['bench.hover.feature']({ board: name, feature: featureName(feature) })
      : name;
  }
  if (target.type === 'wire') {
    const index = circuit.wires.findIndex((w) => w.id === target.id);
    const wire = circuit.wires[index];
    if (!wire) return null;
    return m.bench_wire_item({
      n: index + 1,
      from: wireEndName(circuit, wire.from),
      to: wireEndName(circuit, wire.to),
    });
  }
  const board = circuit.boards.find((b) => b.id === target.id);
  return board ? boardName(board.kind) : null;
}
