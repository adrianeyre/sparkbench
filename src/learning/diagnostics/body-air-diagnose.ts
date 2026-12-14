import type { BoardProfile, Component, ComponentDefinition, PinRef } from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * Diagnoses for the #281 body, temperature and air sensors: why a PMS5003's
 * or MH-Z19's serial messages, or a MAX31865's readings, don't get through.
 * Wiring mistakes come from the Circuit; the Run's board reports
 * (`pmsNoData`, `mhz19NoAnswer`, `max31865NoDevice`, see
 * `sim/body-air-libraries.ts`) add what only a Run shows. The I2C ones
 * (MLX90614, AMG8833, SCD40) are in `bus-diagnose.ts` with every I2C part.
 */
export type BodyAirDiagnosisRule =
  /** A serial sensor's TX is on the board's TX (or RX on RX): two senders, no listener. */
  | 'uartSensorTxToTx'
  /** A serial sensor on a board's serial Pins with no ground Wire to the board. */
  | 'uartSensorNoCommonGround'
  /** The Program waited for a serial sensor and nothing came (wrong port, or not powered). */
  | 'uartSensorNoAnswer'
  /** The Program reads a MAX31865 on Pins that no powered MAX31865 is wired to. */
  | 'max31865NotFound';

export interface BodyAirDiagnosis {
  readonly id: string;
  readonly rule: BodyAirDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
  readonly data?: Readonly<Record<string, string>>;
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

const UART_SENSORS = new Set(['pms5003', 'mhz19']);

const logicOf = (k: Known): string | undefined => {
  for (const p of k.definition.electrical) if (p.kind === 'digitalBlock') return p.logic;
  return undefined;
};

export function bodyAirDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  sample: Sample | null,
): BodyAirDiagnosis[] {
  const out: BodyAirDiagnosis[] = [];
  const boards = known.filter(
    (k): k is Known & { definition: { board: BoardProfile } } =>
      k.definition.board?.kind === 'microcontroller',
  );
  const groundOf = (k: Known) => netOf(k.component.id, k.definition.referencePin ?? 'gnd');
  const sensors = known.filter((k) => UART_SENSORS.has(logicOf(k) ?? ''));

  for (const sensor of sensors) {
    const id = sensor.component.id;
    const tx = netOf(id, 'tx');
    const rx = netOf(id, 'rx');
    for (const board of boards) {
      const bid = board.component.id;
      for (const uart of board.definition.board.uarts) {
        const btx = netOf(bid, uart.tx);
        const brx = netOf(bid, uart.rx);
        const onIt = [btx, brx].some((n) => n !== undefined && (n === tx || n === rx));
        if (!onIt) continue;
        if ((tx !== undefined && tx === btx) || (rx !== undefined && rx === brx)) {
          out.push({
            id: `uartSensorTxToTx:${bid}:${id}`,
            rule: 'uartSensorTxToTx',
            components: [id, bid],
            pins: [pin(id, 'tx'), pin(id, 'rx'), pin(bid, uart.tx), pin(bid, uart.rx)],
            wires: [],
          });
        }
        if (groundOf(sensor) !== groundOf(board)) {
          out.push({
            id: `uartSensorNoCommonGround:${bid}:${id}`,
            rule: 'uartSensorNoCommonGround',
            components: [id, bid],
            pins: [pin(id, 'gnd'), pin(bid, board.definition.referencePin ?? 'gnd')],
            wires: [],
          });
        }
      }
    }
  }

  for (const board of boards) {
    const bid = board.component.id;
    const report = sample?.digital?.[bid];
    if (
      (report?.pmsNoData === true || report?.mhz19NoAnswer === true) &&
      !out.some((d) => d.components.includes(bid))
    ) {
      const logic = report.pmsNoData === true ? 'pms5003' : 'mhz19';
      const sensor = sensors.find((s) => logicOf(s) === logic);
      out.push({
        id: `uartSensorNoAnswer:${bid}`,
        rule: 'uartSensorNoAnswer',
        components: [sensor?.component.id ?? bid, bid],
        pins: sensor ? [pin(sensor.component.id, 'tx'), pin(sensor.component.id, 'rx')] : [],
        wires: [],
      });
    }
    if (report?.max31865NoDevice === true) {
      const amps = known.filter((k) => logicOf(k) === 'max31865');
      out.push({
        id: `max31865NotFound:${bid}`,
        rule: 'max31865NotFound',
        components: [amps[0]?.component.id ?? bid, bid],
        pins: amps.flatMap((a) => ['clk', 'sdi', 'sdo', 'cs'].map((p) => pin(a.component.id, p))),
        wires: [],
      });
    }
  }
  return out;
}
