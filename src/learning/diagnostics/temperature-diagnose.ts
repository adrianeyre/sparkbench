import type { BoardProfile, Component, ComponentDefinition, PinRef } from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * Temperature sensor Diagnoses (#238, ADR-0063, ADR-0112): why a DS18B20 on
 * the 1-Wire bus or a MAX6675 thermocouple amplifier gives no reading. A
 * probe or module whose ground isn't joined to its board's is found from the
 * Circuit alone; a missing 4.7 kΩ pull-up, a 1-Wire Pin with no probe on it
 * and a MAX6675 that didn't answer come from the last Run's board reports
 * (`oneWire*`, `max6675*`, see `sim/temperature-libraries.ts`).
 */
export type TemperatureDiagnosisRule =
  /** DQ has no pull-up resistor to the supply: the line never goes high, so nothing answers. */
  | 'oneWireNoPullup'
  /** A DS18B20's DQ goes to a board, but their grounds aren't joined. */
  | 'oneWireNoCommonGround'
  /** The Program's 1-Wire Pin has no powered DS18B20 on it. */
  | 'oneWireNotFound'
  /** A MAX6675's SO goes to a board, but their grounds aren't joined. */
  | 'max6675NoCommonGround'
  /** The Program read a MAX6675 on Pins none is wired to. */
  | 'max6675NotFound';

export interface TemperatureDiagnosis {
  readonly id: string;
  readonly rule: TemperatureDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
  readonly data?: Readonly<Record<string, string>>;
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

type Board = Known & {
  readonly definition: ComponentDefinition & { readonly board: BoardProfile };
};

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

export function temperatureDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  sample: Sample | null,
): TemperatureDiagnosis[] {
  const out: TemperatureDiagnosis[] = [];
  const boards = known.filter((k): k is Board => k.definition.board?.kind === 'microcontroller');
  const probes = known.filter((k) => k.definition.id === 'ds18b20-probe');
  const amplifiers = known.filter((k) => k.definition.id === 'max6675-module');
  const groundOf = (k: Known) => netOf(k.component.id, k.definition.referencePin ?? 'gnd');
  const ioOn = (board: Board, net: string | undefined) =>
    net === undefined
      ? undefined
      : board.definition.board.io.find((io) => netOf(board.component.id, io.pin) === net);
  const ioNumbered = (board: Board, n: unknown) =>
    typeof n === 'number' ? board.definition.board.io.find((io) => io.number === n) : undefined;

  // ---- Grounds, from the Circuit ---------------------------------------------------
  const noCommonGround = (
    parts: readonly Known[],
    signal: string,
    rule: 'oneWireNoCommonGround' | 'max6675NoCommonGround',
  ) => {
    for (const part of parts) {
      const id = part.component.id;
      for (const board of boards) {
        if (ioOn(board, netOf(id, signal)) === undefined) continue;
        if (groundOf(part) === groundOf(board)) continue;
        out.push({
          id: `${rule}:${id}:${board.component.id}`,
          rule,
          components: [id, board.component.id],
          pins: [pin(id, 'gnd'), pin(board.component.id, board.definition.referencePin ?? 'gnd')],
          wires: [],
        });
      }
    }
  };
  noCommonGround(probes, 'dq', 'oneWireNoCommonGround');
  noCommonGround(amplifiers, 'so', 'max6675NoCommonGround');
  const grounded = new Set(out.map((d) => d.components[1]));

  // ---- What the last Run found -----------------------------------------------------
  for (const board of boards) {
    const id = board.component.id;
    const report = sample?.digital?.[id];
    if (report === undefined || grounded.has(id)) continue;
    const io = ioNumbered(board, report.oneWirePin);
    if (io !== undefined) {
      const net = netOf(id, io.pin);
      const onPin = probes.filter((p) => netOf(p.component.id, 'dq') === net);
      const data = { pin: String(report.oneWirePin) };
      if (report.oneWireNoPullup === true && onPin.length > 0)
        out.push({
          id: `oneWireNoPullup:${id}:${io.pin}`,
          rule: 'oneWireNoPullup',
          components: [id, ...onPin.map((p) => p.component.id)],
          pins: [pin(id, io.pin), ...onPin.map((p) => pin(p.component.id, 'dq'))],
          wires: [],
          data,
        });
      else if (
        report.oneWireNoDevice === true ||
        (report.oneWireNoPullup === true && !onPin.length)
      )
        out.push({
          id: `oneWireNotFound:${id}:${io.pin}`,
          rule: 'oneWireNotFound',
          components: [id, ...probes.map((p) => p.component.id)],
          pins: [pin(id, io.pin), ...probes.map((p) => pin(p.component.id, 'dq'))],
          wires: [],
          data,
        });
    }
    if (report.max6675Lost === true) {
      const pins = [report.max6675Sck, report.max6675Cs, report.max6675So]
        .map((n) => ioNumbered(board, n))
        .flatMap((p) => (p === undefined ? [] : [pin(id, p.pin)]));
      out.push({
        id: `max6675NotFound:${id}`,
        rule: 'max6675NotFound',
        components: [id, ...amplifiers.map((a) => a.component.id)],
        pins: [
          ...pins,
          ...amplifiers.flatMap((a) => ['sck', 'cs', 'so'].map((p) => pin(a.component.id, p))),
        ],
        wires: [],
        data: {
          sck: String(report.max6675Sck ?? ''),
          cs: String(report.max6675Cs ?? ''),
          so: String(report.max6675So ?? ''),
        },
      });
    }
  }
  return out;
}
