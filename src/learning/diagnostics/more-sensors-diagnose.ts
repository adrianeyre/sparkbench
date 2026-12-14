import type { Component, ComponentDefinition, PinRef } from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * Fingerprint reader and OV7670 camera Diagnoses (#283, ADR-0063): why a
 * board's library lost its messages. Each comes from the board's report in
 * the last Run (`fingerprintNoReply`, `ov7670NotFound`, `ov7670Pins` from
 * `sim/more-sensor-libraries.ts`). A miswired I2C bus is also the bus
 * Diagnoses' (missing pull-ups, swapped lines), and an INMP441's I2S wiring
 * the field-bus Diagnoses' (`i2sClocksSwapped` …).
 */
export type MoreSensorDiagnosisRule =
  /** The fingerprint reader never answered the board's packets. */
  | 'fingerprintNoReply'
  /** The OV7670 never answered on SCCB (I2C at 0x21). */
  | 'ov7670NotFound'
  /** The OV7670 answered, but its parallel Pins aren't on the Pins the Program named. */
  | 'ov7670Pins';

export interface MoreSensorDiagnosis {
  readonly id: string;
  readonly rule: MoreSensorDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

/** Each rule: the part it is about and the Pins to show. */
const RULES: readonly (readonly [MoreSensorDiagnosisRule, string, readonly string[]])[] = [
  ['fingerprintNoReply', 'fingerprint-sensor', ['tx', 'rx', 'vin', 'gnd']],
  ['ov7670NotFound', 'ov7670-camera', ['sioc', 'siod', 'v33', 'gnd', 'reset', 'pwdn']],
  ['ov7670Pins', 'ov7670-camera', ['vsync', 'href', 'pclk', 'xclk', 'd0', 'd7']],
];

export function moreSensorDiagnoses(
  known: readonly Known[],
  sample: Sample | null,
): MoreSensorDiagnosis[] {
  const out: MoreSensorDiagnosis[] = [];
  for (const board of known.filter((k) => k.definition.board?.kind === 'microcontroller')) {
    const report = sample?.digital?.[board.component.id];
    for (const [rule, part, pins] of RULES) {
      if (report?.[rule] !== true) continue;
      const parts = known.filter((k) => k.definition.id === part);
      if (parts.length === 0) continue;
      const p = parts[0]!.component.id;
      out.push({
        id: `${rule}:${board.component.id}`,
        rule,
        components: [p, board.component.id],
        pins: pins.map((id) => pin(p, id)),
        wires: [],
      });
    }
  }
  return out;
}
