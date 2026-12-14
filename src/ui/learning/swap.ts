import type { Circuit } from '../../model/circuit';
import type { Definitions } from '../../model/definitions/registry';
import type { ComponentDefinition, DefinitionRegistry } from '../../model/definitions/types';
import { withDefaults } from '../../model/definitions/values';

/** Pin offsets as a comparable key: two parts with the same key fit the same Holes. */
const footprint = (d: ComponentDefinition) =>
  d.pins.map((p) => `${p.offset.x},${p.offset.z}`).join(' ');

/**
 * Parts a Component can be swapped for in a Lesson's Circuit (#57): those that
 * fit the same Holes, pin for pin. A part that stands on the Bench (an
 * emergency stop, #289) never swaps with one that sits in Holes.
 */
export function swapOptions(definitionId: string, definitions: Definitions): ComponentDefinition[] {
  const current = definitions.component(definitionId);
  if (!current) return [];
  const key = footprint(current);
  const onBench = current.mount === 'bench';
  return definitions
    .components()
    .filter(
      (d) => d.id !== current.id && footprint(d) === key && (d.mount === 'bench') === onBench,
    );
}

/** The Circuit with one Component swapped for another part in the same Holes, with its default Settings. */
export function swapComponent(
  circuit: Circuit,
  componentId: string,
  definitionId: string,
  definitions: DefinitionRegistry,
): Circuit {
  const replacement = definitions.component(definitionId);
  return {
    ...circuit,
    components: circuit.components.map((c) => {
      const current = definitions.component(c.definitionId);
      if (c.id !== componentId || !current || !replacement || c.placement.type !== 'board')
        return c;
      const oldPins = c.placement.pins as Record<string, unknown>;
      const pins = Object.fromEntries(
        replacement.pins.map((p, i) => [p.id, oldPins[current.pins[i]!.id]]),
      );
      return {
        ...c,
        definitionId,
        placement: { ...c.placement, pins },
        settings: withDefaults(replacement),
      } as typeof c;
    }),
  };
}
