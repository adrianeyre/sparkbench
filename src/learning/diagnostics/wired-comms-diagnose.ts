import type { Component, ComponentDefinition, PinRef } from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * Diagnoses for the wired and network comms modules (#286, ADR-0063): a
 * SIM800L that browned out when it transmitted, a PN532 wired for one
 * interface with its switches set for another, and a W5500 with no cable. A
 * miswired SPI, I2C or serial line is the bus Diagnoses' (`bus-diagnose.ts`)
 * and a CAN or RS-485 fault the field-bus ones' (`field-bus-diagnose.ts`).
 */
export type WiredCommsDiagnosisRule =
  /** The SIM800L's supply sagged under a 2 A burst and the modem reset. */
  | 'simBrownOut'
  /** A PN532's interface switches don't match the Pins wired to the board. */
  | 'pn532InterfaceMismatch'
  /** A W5500 with its network cable unplugged: no link, so no address. */
  | 'ethernetNoCable';

export interface WiredCommsDiagnosis {
  readonly id: string;
  readonly rule: WiredCommsDiagnosisRule;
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

/** The PN532's Pins for each interface (UART uses SDA as TX and SCL as RX). */
const PN532_PINS: Readonly<Record<string, readonly string[]>> = {
  I2C: ['sda', 'scl'],
  SPI: ['sck', 'miso', 'mosi', 'ss'],
  UART: ['sda', 'scl'],
};

export function wiredCommsDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  sample: Sample | null,
): WiredCommsDiagnosis[] {
  const out: WiredCommsDiagnosis[] = [];
  const digital = sample?.digital;
  const boards = known.filter((k) => k.definition.board?.kind === 'microcontroller');
  /** Whether a Pin shares a Net with one of a board's Pins. */
  const onBoard = (componentId: string, pinId: string) => {
    const net = netOf(componentId, pinId);
    return (
      net !== undefined &&
      boards.some((b) => b.definition.pins.some((p) => netOf(b.component.id, p.id) === net))
    );
  };
  for (const k of known) {
    const id = k.component.id;
    const report = digital?.[id];
    if (k.definition.id === 'sim800l-gsm' && report?.simBrownOut === true) {
      out.push({
        id: `simBrownOut:${id}`,
        rule: 'simBrownOut',
        components: [id],
        pins: [pin(id, 'vcc'), pin(id, 'gnd')],
        wires: [],
      });
    }
    if (k.definition.id === 'w5500-ethernet' && report?.link === false) {
      out.push({
        id: `ethernetNoCable:${id}`,
        rule: 'ethernetNoCable',
        components: [id],
        pins: [],
        wires: [],
      });
    }
    if (k.definition.id === 'pn532-nfc') {
      const chosen = String(k.component.settings?.interface ?? 'I2C');
      const wired = (['I2C', 'SPI'] as const).find(
        (mode) => mode !== chosen && PN532_PINS[mode]!.every((p) => onBoard(id, p)),
      );
      // Only when the chosen interface's own Pins aren't wired to the board.
      const chosenWired = (PN532_PINS[chosen] ?? []).every((p) => onBoard(id, p));
      if (wired !== undefined && !chosenWired) {
        out.push({
          id: `pn532InterfaceMismatch:${id}`,
          rule: 'pn532InterfaceMismatch',
          components: [id],
          pins: PN532_PINS[wired]!.map((p) => pin(id, p)),
          wires: [],
          data: { wired, chosen },
        });
      }
    }
  }
  return out;
}
