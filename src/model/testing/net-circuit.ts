/**
 * Test helper: a Circuit of Components lying on the Bench, each Pin joined to
 * the others on the same named net by Wires, so a test can wire a Circuit by
 * nets and still go through the real netlist (clocks included). Not used by
 * app code.
 */
import type { Circuit, Component, SettingValue, Wire } from '../circuit';
import { builtInDefinitions, defaultSettings } from '../definitions';

export interface NetPart {
  readonly id: string;
  readonly def: string;
  /** Pin id → net name. */
  readonly pins: Readonly<Record<string, string>>;
  readonly settings?: Readonly<Record<string, SettingValue>>;
  readonly program?: string;
  readonly programLanguage?: 'c' | 'python';
}

export function netCircuit(parts: readonly NetPart[]): Circuit {
  const components: Component[] = parts.map((p) => {
    const definition = builtInDefinitions.component(p.def);
    if (!definition) throw new Error(`Unknown definition '${p.def}'`);
    return {
      id: p.id,
      definitionId: p.def,
      placement: { type: 'bench', position: { x: 0, y: 0, z: 0 } },
      rotation: 0,
      settings: { ...defaultSettings(definition), ...p.settings },
      ...(p.program !== undefined && { program: p.program }),
      ...(p.programLanguage && { programLanguage: p.programLanguage }),
    };
  });
  const first = new Map<string, { componentId: string; pinId: string }>();
  const wires: Wire[] = [];
  for (const p of parts)
    for (const [pinId, net] of Object.entries(p.pins)) {
      const at = first.get(net);
      if (!at) {
        first.set(net, { componentId: p.id, pinId });
        continue;
      }
      wires.push({
        id: `w${wires.length + 1}`,
        from: { type: 'pin', ...at },
        to: { type: 'pin', componentId: p.id, pinId },
        bendPoints: [],
        colour: '#cc3333',
      });
    }
  return { boards: [], components, wires };
}
