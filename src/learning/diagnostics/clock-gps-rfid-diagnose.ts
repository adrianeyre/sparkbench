import type { BoardProfile, Component, ComponentDefinition, PinRef } from '../../model';
import { GPS_BAUD } from '../../model/definitions/clock-gps-rfid';
import type { Sample } from '../../sim/transient';

/**
 * Diagnoses for the clock, GPS and RFID modules (#241, ADR-0063, ADR-0109).
 * The GPS's serial line is checked against each board's serial ports, as two
 * boards' are in `bus-diagnose.ts`; a DS1307 that the last Run found on its
 * coin cell (powered below 1.25 × the cell, as from 3.3 V) is named. The
 * clocks' I2C and the reader's SPI are covered by the bus rules.
 */
export type ClockGpsRfidDiagnosisRule =
  /** The GPS's TX is on a board's TX: nothing can arrive. */
  | 'gpsTxToTx'
  /** The GPS's TX is on a board's RX, but its ground isn't joined to the board's. */
  | 'gpsNoCommonGround'
  /** The board's serial port was begun at a baud rate other than the GPS's 9600. */
  | 'gpsBaudMismatch'
  /** A DS1307 powered below 1.25 × its cell (from 3.3 V): it runs on the cell and won't answer. */
  | 'rtcOnBattery';

export interface ClockGpsRfidDiagnosis {
  readonly id: string;
  readonly rule: ClockGpsRfidDiagnosisRule;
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

export function clockGpsRfidDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  sample: Sample | null,
): ClockGpsRfidDiagnosis[] {
  const out: ClockGpsRfidDiagnosis[] = [];
  const boards = known.filter((k): k is Board => k.definition.board?.kind === 'microcontroller');
  const groundOf = (k: Known) => netOf(k.component.id, k.definition.referencePin ?? 'gnd');

  for (const gps of known.filter((k) => k.definition.id === 'gps-neo6m')) {
    const id = gps.component.id;
    const tx = netOf(id, 'tx');
    if (tx === undefined) continue;
    for (const board of boards) {
      const bid = board.component.id;
      board.definition.board.uarts.forEach((uart, index) => {
        if (netOf(bid, uart.tx) === tx) {
          out.push({
            id: `gpsTxToTx:${id}:${bid}:${uart.port}`,
            rule: 'gpsTxToTx',
            components: [id, bid],
            pins: [pin(id, 'tx'), pin(bid, uart.tx)],
            wires: [],
            data: { port: uart.port },
          });
          return;
        }
        if (netOf(bid, uart.rx) !== tx) return;
        if (groundOf(gps) !== groundOf(board))
          out.push({
            id: `gpsNoCommonGround:${id}:${bid}`,
            rule: 'gpsNoCommonGround',
            components: [id, bid],
            pins: [pin(id, 'gnd'), pin(bid, board.definition.referencePin ?? 'gnd')],
            wires: [],
          });
        const baud = sample?.digital?.[bid]?.[`baud${index}`];
        if (typeof baud === 'number' && baud !== GPS_BAUD)
          out.push({
            id: `gpsBaudMismatch:${id}:${bid}:${uart.port}`,
            rule: 'gpsBaudMismatch',
            components: [id, bid],
            pins: [pin(id, 'tx'), pin(bid, uart.rx)],
            wires: [],
            data: { baud: String(baud), gps: String(GPS_BAUD), port: uart.port },
          });
      });
    }
  }

  for (const clock of known.filter((k) => k.definition.id === 'ds1307-rtc')) {
    const id = clock.component.id;
    if (sample?.digital?.[id]?.battery !== true) continue;
    out.push({
      id: `rtcOnBattery:${id}`,
      rule: 'rtcOnBattery',
      components: [id],
      pins: [pin(id, 'vcc')],
      wires: [],
    });
  }
  return out;
}
