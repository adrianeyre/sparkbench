import type { TemplateContext } from '../../learning/markdown/templates';
import type { Circuit } from '../../model/circuit';
import type { DefinitionRegistry } from '../../model/definitions/types';
import { deriveNetlist } from '../../model/netlist/deriveNetlist';
import type { SolutionValues } from '../../sim/results';
import { explainValues } from '../explain/explain-values';

/**
 * Where a Lesson's Maths templates get their numbers (#96): Settings from the
 * Lesson's Circuit, and live V, I and P from the latest Run sample, exactly as
 * Explain mode works them out. `values` is null when there is no Run.
 */
export function mathsContext(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  values: SolutionValues | null,
): TemplateContext {
  let netlist: ReturnType<typeof deriveNetlist> | null = null;
  return {
    setting(componentId, settingId) {
      const component = circuit.components.find((c) => c.id === componentId);
      const schema =
        component && definitions.component(component.definitionId)?.settings[settingId];
      if (!component || schema?.type !== 'number') return null;
      const value = component.settings[settingId];
      return { value: typeof value === 'number' ? value : schema.default, unit: schema.unit };
    },
    live(quantity, componentId) {
      if (!values) return null;
      const component = circuit.components.find((c) => c.id === componentId);
      const definition = component && definitions.component(component.definitionId);
      if (!component || !definition) return null;
      netlist ??= deriveNetlist(circuit, definitions);
      const v = explainValues(component, definition, netlist, values);
      return quantity === 'V' ? v.voltage : quantity === 'I' ? v.current : v.power;
    },
  };
}
