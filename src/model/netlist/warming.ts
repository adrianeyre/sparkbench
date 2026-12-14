import { rotateY } from '../boards/holes';
import type { Circuit, Component } from '../circuit';
import { holeMapsFor } from '../editing';
import { componentAnchor } from '../placement';
import {
  PITCH_MM,
  type ComponentDefinition,
  type DefinitionRegistry,
  type StimulusValue,
} from '../definitions/types';
import { pinKey, type Netlist } from './deriveNetlist';

/**
 * Heat parts warming their neighbours (#288): a Component with a
 * `temperature` Stimulus near a heat part (its definition's `warmsNearby`)
 * reads its own Stimulus plus a share of the heat part's rise, falling off
 * in a straight line to nothing at the heat part's reach. A Peltier module's
 * near face cools instead while current flows into its + Pin.
 */
export interface WarmingLink {
  /** The heated resistor element's id. */
  readonly element: string;
  /** The Component whose temperature Stimulus it changes. */
  readonly component: string;
  /** The share of the heat part's rise it sees (0–1). */
  readonly share: number;
  /** Its own temperature Stimulus at the start of the Run (°C). */
  readonly air: number;
  /** A Peltier module: the Nodes of its + and − Pins, and the share its cold face gives. */
  readonly pump?: { readonly plus: string; readonly minus: string; readonly coolShare: number };
}

/** The temperature Stimulus warmed parts read. */
export const WARMED_STIMULUS = 'temperature';

/** Where a placed Component is on the Bench floor (mm): its body's centre, or a point from its first Pin. */
function placedPoint(
  component: Component,
  definition: ComponentDefinition,
  holeMaps: ReturnType<typeof holeMapsFor>,
  local?: { x: number; z: number },
): { x: number; z: number } | null {
  const anchor = componentAnchor(component, definition, holeMaps);
  if (!anchor) return null;
  const pins = definition.pins;
  const first = pins[0]?.offset ?? { x: 0, z: 0 };
  const point = local ?? {
    x:
      (pins.reduce((sum, p) => sum + p.offset.x, 0) / Math.max(1, pins.length) - first.x) *
      PITCH_MM,
    z:
      (pins.reduce((sum, p) => sum + p.offset.z, 0) / Math.max(1, pins.length) - first.z) *
      PITCH_MM,
  };
  const turned = rotateY(point.x, point.z, component.rotation);
  return { x: anchor.x + turned.x, z: anchor.z + turned.z };
}

export function warmingLinks(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  netlist: Netlist,
  stimuli: Readonly<Record<string, Readonly<Record<string, StimulusValue>>>> | undefined,
): WarmingLink[] {
  const heaters = circuit.components.flatMap((c) => {
    const def = definitions.component(c.definitionId);
    return def?.warmsNearby ? [{ component: c, def, warms: def.warmsNearby }] : [];
  });
  if (heaters.length === 0) return [];
  const sensors = circuit.components.flatMap((c) => {
    const def = definitions.component(c.definitionId);
    const schema = def?.stimuli?.[WARMED_STIMULUS];
    return def && schema?.type === 'number' ? [{ component: c, def, schema }] : [];
  });
  if (sensors.length === 0) return [];
  const holeMaps = holeMapsFor(circuit, definitions);
  const out: WarmingLink[] = [];
  for (const heater of heaters) {
    const at = placedPoint(heater.component, heater.def, holeMaps, heater.warms.centre);
    if (!at) continue;
    const net = (pin: string) => netlist.pinNet.get(pinKey(heater.component.id, pin));
    const plus = heater.warms.pump && net(heater.warms.pump.plus);
    const minus = heater.warms.pump && net(heater.warms.pump.minus);
    for (const sensor of sensors) {
      if (sensor.component.id === heater.component.id) continue;
      const where = placedPoint(sensor.component, sensor.def, holeMaps);
      if (!where) continue;
      const distance = Math.hypot(where.x - at.x, where.z - at.z);
      if (distance >= heater.warms.reach) continue;
      const share = heater.warms.share * (1 - distance / heater.warms.reach);
      const own = stimuli?.[sensor.component.id]?.[WARMED_STIMULUS];
      out.push({
        element: `${heater.component.id}/${heater.warms.primitive}`,
        component: sensor.component.id,
        share,
        air: typeof own === 'number' ? own : Number(sensor.schema.default),
        ...(heater.warms.pump &&
          plus !== undefined &&
          minus !== undefined && {
            pump: {
              plus,
              minus,
              coolShare: heater.warms.pump.coolShare * (1 - distance / heater.warms.reach),
            },
          }),
      });
    }
  }
  return out;
}
