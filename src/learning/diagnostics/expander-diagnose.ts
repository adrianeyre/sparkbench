import type { Component, ComponentDefinition, PinRef } from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * I/O expander Diagnoses (#245, ADR-0063, ADR-0105): an MCP23017 whose RESET
 * Pin isn't held HIGH stays in reset and answers nothing on the bus. Found
 * from the Circuit (RESET unwired or on the chip's own ground) or from the
 * last Run's report (`inReset`, see `sim/expanders.ts`). A wrong address or
 * missing pull-ups are already bus Diagnoses (`bus-diagnose.ts`).
 */
export type ExpanderDiagnosisRule =
  /** An MCP23017's RESET is low or unwired, so the chip is held in reset. */
  'expanderInReset';

export interface ExpanderDiagnosis {
  readonly id: string;
  readonly rule: ExpanderDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

export function expanderDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  sample: Sample | null,
): ExpanderDiagnosis[] {
  const out: ExpanderDiagnosis[] = [];
  for (const k of known) {
    if (k.definition.id !== 'mcp23017') continue;
    const id = k.component.id;
    const reset = netOf(id, 'reset');
    const grounded = reset !== undefined && reset === netOf(id, 'gnd');
    const reported = sample?.digital?.[id]?.inReset === true;
    if (reset !== undefined && !grounded && !reported) continue;
    out.push({
      id: `expanderInReset:${id}`,
      rule: 'expanderInReset',
      components: [id],
      pins: [{ type: 'pin', componentId: id, pinId: 'reset' }],
      wires: [],
    });
  }
  return out;
}
