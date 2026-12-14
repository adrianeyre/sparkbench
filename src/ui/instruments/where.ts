import type { Circuit, ConnectionPointRef } from '../../model/circuit';
import { definitions } from '../../model';
import { m } from '../../paraglide/messages.js';
import { text } from '../componentText';
import { componentName } from '../labels';
import { hasPinName, pinName } from '../pinText';

/** Where a probe is, in words: "Hole e10", "Pad p1" or "Battery, Positive (+)". */
export function connectionPointText(ref: ConnectionPointRef, circuit: Circuit): string {
  if (ref.type === 'hole') return m.meter_where_hole({ hole: ref.holeId });
  if (ref.type === 'pad') return m.meter_where_pad({ pad: ref.padId });
  const component = circuit.components.find((c) => c.id === ref.componentId);
  const definition = component && definitions.component(component.definitionId);
  const pinDef = definition?.pins.find((p) => p.id === ref.pinId);
  const name = component ? (component.label ?? componentName(component.definitionId)) : '';
  const pin = !pinDef
    ? ref.pinId
    : component && hasPinName(component.definitionId, ref.pinId)
      ? pinName(component.definitionId, ref.pinId)
      : text(pinDef.nameKey);
  return m.meter_where_pin({ name, pin });
}
