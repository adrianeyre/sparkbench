import type { Component, ComponentDefinition, PinRef } from '../../model';

/**
 * Motor-supply Diagnoses (ADR-0063, #280): an L293D-style motor driver, alone
 * or on a motor shield, with a motor on its outputs and nothing on its motor
 * supply (VCC2, the shield's EXT_PWR). The logic runs and the Program sends
 * every direction, but the outputs have no power to give, so the motor stays
 * still.
 */
export type ShieldDiagnosisRule = 'motorDriverNoSupply';

export interface ShieldDiagnosis {
  readonly id: string;
  readonly rule: ShieldDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

type NetOf = (componentId: string, pinId: string) => string | undefined;

/** The L293D-style driver's outputs (1Y–4Y) and its motor supply, VCC2. */
const DRIVER_OUTPUTS = ['3', '6', '11', '14'];
const VCC2 = '8';
/** Parts an L293D drives: DC motors and steppers, by the Pins on its outputs. */
const MOTORS = new Set(['dc-motor', 'n20-gear-motor', 'nema17-stepper', 'stepper-28byj48']);

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

export function shieldDiagnoses(known: readonly Known[], netOf: NetOf): ShieldDiagnosis[] {
  const out: ShieldDiagnosis[] = [];
  const drivers = known.filter((k) => k.definition.id === 'motor-driver');
  const isVcc2 = (k: Known, pinId: string) => k.definition.id === 'motor-driver' && pinId === VCC2;
  for (const driver of drivers) {
    const id = driver.component.id;
    const outputs = new Set(DRIVER_OUTPUTS.flatMap((p) => netOf(id, p) ?? []));
    const motors = known.filter(
      (k) =>
        MOTORS.has(k.definition.id) &&
        k.definition.pins.some((p) => outputs.has(netOf(k.component.id, p.id) ?? '')),
    );
    if (motors.length === 0) continue;
    const supply = netOf(id, VCC2);
    // Supplied when anything but another driver's VCC2 is on that net.
    const supplied =
      supply !== undefined &&
      known.some((k) =>
        k.definition.pins.some((p) => netOf(k.component.id, p.id) === supply && !isVcc2(k, p.id)),
      );
    if (supplied) continue;
    out.push({
      id: `motorDriverNoSupply:${id}`,
      rule: 'motorDriverNoSupply',
      components: [id, ...motors.map((m) => m.component.id)],
      pins: [pin(id, VCC2)],
      wires: [],
    });
  }
  return out;
}
