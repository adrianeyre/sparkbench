import type { Circuit } from '../../model/circuit';
import { arenaOf } from '../../model/arena';
import { mountedLineSensors } from '../../model/line-sensors';
import { mountedMotionSensors } from '../../model/motion-mount';
import { ROBOT_CHASSIS, robotMotorKind } from '../../model/definitions/robot';
import { settingValue } from '../../model/definitions/params';
import type { DefinitionRegistry } from '../../model/definitions/types';
import type { ArenaRunSpec } from '../../sim/arena/types';

/**
 * Which Components are Robot chassis, and the Arena Run spec for a Circuit
 * (#208, ADR-0074). Small and framework-free: the session and the view toggle
 * need it at start-up, while the Arena view itself loads on first use.
 */

/** The ids of the Circuit's Robot chassis, in Circuit order. */
export function robotChassisIds(circuit: Circuit, definitions: DefinitionRegistry): string[] {
  return circuit.components
    .filter((c) => definitions.component(c.definitionId)?.robot !== undefined)
    .map((c) => c.id);
}

export { arenaOf };

/**
 * What turns a Run of this Circuit into an Arena Run: its Arena, each
 * chassis's mass, the line sensors mounted under it (#236) and the motion
 * sensors riding on it (#239).
 */
export function arenaRunSpec(
  circuit: Circuit,
  definitions: DefinitionRegistry,
): ArenaRunSpec | null {
  const robots = circuit.components.flatMap((c) => {
    const definition = definitions.component(c.definitionId);
    if (!definition?.robot) return [];
    const mass = settingValue(definition, c.settings, 'mass');
    return [
      {
        componentId: c.id,
        mass: typeof mass === 'number' ? mass : ROBOT_CHASSIS.mass.default,
        motors: robotMotorKind(c.settings),
      },
    ];
  });
  if (robots.length === 0) return null;
  const lineSensors = mountedLineSensors(circuit, definitions);
  const motionSensors = mountedMotionSensors(circuit, definitions);
  return {
    arena: arenaOf(circuit),
    robots,
    ...(lineSensors.length > 0 && { lineSensors }),
    ...(motionSensors.length > 0 && { motionSensors }),
  };
}
