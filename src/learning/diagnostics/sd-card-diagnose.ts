import type { BoardProfile, Component, ComponentDefinition, PinRef } from '../../model';
import { SD_MODULE_MIN_SUPPLY } from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * microSD card module Diagnoses (#248, ADR-0063, ADR-0107): two mistakes the
 * SPI rules (`bus-diagnose.ts`) don't name. Its card answers only on MISO,
 * so a module with MOSI on the board but MISO not wired back never starts;
 * and its regulator needs about 4.5 V, so on a 3.3 V supply the card gets
 * too little and stays silent. The supply is found from the board rail its
 * VCC is on, or from the last Run's report when it is fed some other way.
 */
export type SdCardDiagnosisRule =
  /** The module's VCC is on a supply below what its regulator needs (a board's 3V3). */
  | 'sdLowSupply'
  /** The module's MOSI is on a board's MOSI but its MISO isn't on that board's MISO. */
  | 'sdNoMiso';

export interface SdCardDiagnosis {
  readonly id: string;
  readonly rule: SdCardDiagnosisRule;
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

/** A board's 3.3 V supply Pin, by its shown name (3V3, 3.3V). */
const THREE_VOLTS = /^3\.?3\s?V|^3V3/i;

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

export function sdCardDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  sample: Sample | null,
): SdCardDiagnosis[] {
  const out: SdCardDiagnosis[] = [];
  const modules = known.filter((k) => k.definition.id === 'microsd-module');
  if (modules.length === 0) return out;
  const boards = known.filter((k): k is Board => k.definition.board?.kind === 'microcontroller');
  for (const sd of modules) {
    const id = sd.component.id;
    const vcc = netOf(id, 'vcc');
    // On a board's 3.3 V Pin, or reported too low in the last Run (fed some other way).
    const rail = boards
      .flatMap((b) => b.definition.pins.map((p) => ({ b, p })))
      .find(
        ({ b, p }) =>
          THREE_VOLTS.test(p.name) && vcc !== undefined && netOf(b.component.id, p.id) === vcc,
      );
    if (rail !== undefined || sample?.digital?.[id]?.sdLowSupply === true) {
      out.push({
        id: `sdLowSupply:${id}`,
        rule: 'sdLowSupply',
        components: rail ? [id, rail.b.component.id] : [id],
        pins: [pin(id, 'vcc'), ...(rail ? [pin(rail.b.component.id, rail.p.id)] : [])],
        wires: [],
        data: { volts: String(SD_MODULE_MIN_SUPPLY) },
      });
    }
    const mosi = netOf(id, 'mosi');
    const miso = netOf(id, 'miso');
    for (const board of boards) {
      for (const port of board.definition.board.spi ?? []) {
        const bid = board.component.id;
        if (mosi === undefined || mosi !== netOf(bid, port.mosi)) continue;
        if (miso !== undefined && miso === netOf(bid, port.miso)) continue;
        // MISO on the board's MOSI is the swapped-lines Diagnosis, not this one.
        if (miso !== undefined && miso === netOf(bid, port.mosi)) continue;
        out.push({
          id: `sdNoMiso:${bid}:${id}`,
          rule: 'sdNoMiso',
          components: [id, bid],
          pins: [pin(id, 'miso'), pin(bid, port.miso)],
          wires: [],
          data: { pin: port.miso },
        });
      }
    }
  }
  return out;
}
