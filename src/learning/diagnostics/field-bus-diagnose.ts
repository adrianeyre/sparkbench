import type { Component, ComponentDefinition, PinRef } from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * RS-485, CAN and I2S Diagnoses (#270, ADR-0100, ADR-0063): why a frame or a
 * block of samples was lost. Each comes from the last Run's reports, so it
 * works for any part on these buses: an RS-485 transceiver and a CAN
 * controller report their own problems (`rs485Swapped`, `canNoAck` … see
 * `sim/rs485.ts` and `sim/can.ts`), and a board reports its I2S ports'
 * (`i2sClocksSwapped` … see `sim/i2s.ts`). Each rule is given once, naming
 * every part that reported it.
 */
export type FieldBusDiagnosisRule =
  /** A transceiver sent while its DE was LOW: the driver was off, so nothing reached the pair. */
  | 'rs485DriverOff'
  /** Two transceivers had their drivers on at once: on a half-duplex pair they fight. */
  | 'rs485Collision'
  /** A transceiver's A and B are on the other's B and A. */
  | 'rs485Swapped'
  /** Nothing terminates the A/B pair (120 Ω across it at the ends). */
  | 'rs485NoTermination'
  /** A CAN node was alone on its bus: nobody acknowledged its frames. */
  | 'canNoAck'
  /** Nothing terminates CANH and CANL (120 Ω across them at each end). */
  | 'canNoTermination'
  /** A CAN node's CANH and CANL are on the other's CANL and CANH. */
  | 'canSwapped'
  /** Two CAN nodes on one bus were begun at different bit rates. */
  | 'canBitrateMismatch'
  /** An I2S device's BCLK and WS are on each other's Pins. */
  | 'i2sClocksSwapped'
  /** A microphone on the board's data-out, or an amplifier on its data-in. */
  | 'i2sDirection'
  /** A mono read from a microphone set to the right slot hears nothing. */
  | 'i2sChannel'
  // #287 audio modules
  /** An I2S device with no ground wire to the board: its samples are lost. */
  | 'i2sNoCommonGround';

export interface FieldBusDiagnosis {
  readonly id: string;
  readonly rule: FieldBusDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
  readonly data?: Readonly<Record<string, string>>;
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

/** Each rule, by the report flag that raises it. */
const FLAGS: readonly (readonly [string, FieldBusDiagnosisRule])[] = [
  ['rs485DriverOff', 'rs485DriverOff'],
  ['rs485Collision', 'rs485Collision'],
  ['rs485Swapped', 'rs485Swapped'],
  ['rs485NoTermination', 'rs485NoTermination'],
  ['canNoTermination', 'canNoTermination'],
  ['canSwapped', 'canSwapped'],
  ['canBitrateMismatch', 'canBitrateMismatch'],
  ['canNoAck', 'canNoAck'],
  ['i2sClocksSwapped', 'i2sClocksSwapped'],
  ['i2sDirection', 'i2sDirection'],
  ['i2sChannel', 'i2sChannel'],
  // #287 audio modules
  ['i2sNoGround', 'i2sNoCommonGround'],
];

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

/** The Pins a rule is about, where the part has them. */
const RULE_PINS: Partial<Record<FieldBusDiagnosisRule, readonly string[]>> = {
  rs485DriverOff: ['de'],
  rs485Collision: ['de'],
  rs485Swapped: ['a', 'b'],
  rs485NoTermination: ['a', 'b'],
  canNoTermination: ['canh', 'canl'],
  canSwapped: ['canh', 'canl'],
};

export function fieldBusDiagnoses(
  known: readonly Known[],
  sample: Sample | null,
): FieldBusDiagnosis[] {
  const digital = sample?.digital;
  if (!digital) return [];
  const out: FieldBusDiagnosis[] = [];
  for (const [flag, rule] of FLAGS) {
    const reporting = known.filter((k) => digital[k.component.id]?.[flag] === true);
    if (reporting.length === 0) continue;
    // A lone node gets no ACK; on a bus with a fault, the fault is the cause.
    if (rule === 'canNoAck' && out.some((d) => d.rule.startsWith('can'))) continue;
    const ids = reporting.map((k) => k.component.id);
    const pins = reporting.flatMap((k) =>
      (RULE_PINS[rule] ?? [])
        .filter((p) => k.definition.pins.some((d) => d.id === p))
        .map((p) => pin(k.component.id, p)),
    );
    out.push({ id: `${rule}:${ids.join(',')}`, rule, components: ids, pins, wires: [] });
  }
  return out;
}
