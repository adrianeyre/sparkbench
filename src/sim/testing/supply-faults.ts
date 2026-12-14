/** Supply-rating checks on one module, for tests. Not used by app code. */
import type { ComponentDefinition } from '../../model';
import { Run } from '../run';
import { V } from './elements';
import { partsNetlist } from './parts';

export interface SupplyFault {
  readonly kind: string;
  readonly severity: string;
  readonly reverse: boolean;
}

/**
 * Runs one module alone with `volts` on its supply Pin against its ground Pin
 * (negative: the supply reversed) and returns the Faults it gets.
 */
export function supplyFaults(
  definition: ComponentDefinition,
  supply: string,
  volts: number,
  ground = 'gnd',
): SupplyFault[] {
  const run = new Run(
    partsNetlist(
      [{ id: 'X', definition, pins: { [supply]: 'supply', [ground]: '0' } }],
      [V('bat', 'supply', '0', volts)],
    ),
    { sampleInterval: 1e-3 },
  );
  run.advance(0.01);
  return run.faults
    .filter((f) => f.components.includes('X'))
    .map((f) => ({ kind: f.kind, severity: f.severity, reverse: f.values.reverse === true }));
}

/** The damage Fault too high a supply gives. */
export const OVER_VOLTAGE: SupplyFault = {
  kind: 'overVoltage',
  severity: 'damage',
  reverse: false,
};
/** The damage Fault a reversed supply gives. */
export const REVERSED: SupplyFault = { kind: 'overVoltage', severity: 'damage', reverse: true };
