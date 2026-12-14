import type { ComponentDefinition } from '../../model';

/**
 * Parts that put frames on an RS-485 or CAN bus (#270): the Network monitor
 * lists their frames, so it is offered for a Circuit with one, as it is for a
 * Wi-Fi board. A Catalogue entry whose digital block is a new bus logic
 * (an MCP2515's, say) adds that logic here.
 */
export const FIELD_BUS_LOGICS: ReadonlySet<string> = new Set([
  'rs485Transceiver',
  // #286 the MCP2515 CAN module
  'mcp2515',
]);

/** Whether a Component's definition sends or receives RS-485 or CAN frames. */
export function usesFieldBus(definition: ComponentDefinition | undefined): boolean {
  return (
    definition?.electrical.some(
      (p) => p.kind === 'digitalBlock' && FIELD_BUS_LOGICS.has(p.logic),
    ) ?? false
  );
}
