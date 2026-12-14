/** Shorthand for Quiz specs: supplies and what a predict-the-output question measures. */
import type { PredictTarget } from '../../../src/learning/quiz/predict-output';
import type { PartSelector } from '../../../src/model/checks/types';
import type { BoardSpec } from '../types';
import { led, res } from '../../templates/specs/parts';

export const battery = (voltage: number) => ({ def: 'battery', settings: { voltage } }) as const;

/** A part by kind, and by resistance (to 0.1%) when given. */
export function sel(kind: string, resistance?: number): PartSelector {
  return resistance === undefined
    ? { kind }
    : { kind, settings: { resistance: { min: resistance * 0.999, max: resistance * 1.001 } } };
}

/** The voltage across a part. */
export const across = (kind: string, resistance?: number): PredictTarget => ({
  quantity: 'voltage',
  part: sel(kind, resistance),
});

/** The current through a part. */
export const through = (kind: string, resistance?: number): PredictTarget => ({
  quantity: 'current',
  part: sel(kind, resistance),
});

/** The voltage at a part's Pin, measured from the supply's − terminal. */
export const at = (kind: string, pin: string, resistance?: number): PredictTarget => ({
  quantity: 'netVoltage',
  at: { part: sel(kind, resistance), pin },
});

/** A resistor and an LED in series from + to −. */
export const ledLoop = (
  voltage: number,
  resistance: number,
  colour = 'red',
  supply = 'battery',
): BoardSpec => ({
  supply: supply === 'battery' ? battery(voltage) : { def: supply },
  parts: [res('resistor', '+', 'a', resistance), led('led', 'a', '-', colour)],
});
