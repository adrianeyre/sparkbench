import { HIGH_VOLTAGE_PARTS } from '../../model';
import type { Mission } from '../../learning/content/types';

/**
 * Whether a Mission uses a high-voltage part (#284: the nixie tube or its
 * 170 V supply), in its start Circuit or in a part a Step places, so its
 * panel carries the high-voltage safety note.
 */
export function missionUsesHighVoltage(mission: Pick<Mission, 'circuit' | 'steps'>): boolean {
  if (mission.circuit.components.some((c) => HIGH_VOLTAGE_PARTS.has(c.definitionId))) return true;
  return mission.steps.some((step) =>
    step.ghost.some((g) => 'definitionId' in g && HIGH_VOLTAGE_PARTS.has(g.definitionId)),
  );
}
