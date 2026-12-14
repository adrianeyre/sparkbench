import { RADIO_LOSS_CODES, type RadioLoss } from '../model';
import type { BusEnvironment } from './bus';
import { WIRELESS_RADIO_KINDS } from './wireless-radio';

/**
 * Radio kinds matched by their own tuning (#285, #286, ADR-0084): the 433 MHz
 * ASK modules, LoRa and the GSM modem's link to the pretend phone. The
 * nRF24L01 and the Bluetooth serial modules have their own rules in
 * `RadioAir` (`radio.ts`); these share one generic air, which `RadioAir` owns
 * (`bus.radio.stations`) and whose messages it lists with the others.
 *
 * Delivery is decided by Settings, never by where things sit on the Bench:
 * there is no range, no walls and no interference. A message from a station
 * reaches every other station of the same kind that is powered, listening and
 * tuned to match; otherwise it is lost, and the air keeps the reason for the
 * sender's block to report, so a Diagnosis can say why.
 *
 * ## Adding a new radio kind
 *
 * 1. Add its rules to `STATION_KINDS`: `match` compares the sender's
 *    `RadioTuning` with a receiver's and gives the `RadioLoss` that stops it,
 *    or null when it is heard; `airTime` is how long its bytes take on the
 *    air. Add any new loss reason to `RadioLoss` and `RADIO_LOSS_CODES` in
 *    `model/definitions/comms-modules.ts`.
 * 2. In the module's logic model, register a `RadioStation` with
 *    `bus.radio.stations.addStation(…)` and send with
 *    `bus.radio.stations.send(station, tuning, bytes, time)`.
 * 3. Add its kind to `RadioLinkKind` in `radio.ts`, so the radio list shows it.
 */

/** What a station is tuned to: a kind's own fields (frequency, spreading factor …). */
export type RadioTuning = Readonly<Record<string, number | string>>;

/** A message as a receiver gets it. */
export interface RadioPacket {
  /** The sending Component. */
  readonly from: string;
  readonly bytes: readonly number[];
  /** The sender's tuning when it sent. */
  readonly tuning: RadioTuning;
}

/** A radio on the air, as a module's logic registers it. */
export interface RadioStation {
  /** Its digital block (for power), and its Component. */
  readonly block: string;
  readonly component: string;
  /** Its kind: only stations of one kind hear each other (`STATION_KINDS`). */
  readonly kind: StationKind;
  /** What it hears now, or null when it can't hear anything. */
  listening(): RadioTuning | null;
  /** A message reached it; it arrives at `time` (after the air time). */
  receive(packet: RadioPacket, time: number): void;
}

/** The rules of one radio kind. */
export interface RadioKindRules {
  /** Why a receiver tuned `rx` doesn't hear a sender tuned `tx`, or null when it does. */
  match(tx: RadioTuning, rx: RadioTuning): RadioMismatch | null;
  /** How long `bytes` bytes take on the air (s). */
  airTime(bytes: number, tx: RadioTuning): number;
}

/** A loss, with what each end was tuned to, for the Diagnosis's words. */
export interface RadioMismatch {
  readonly loss: RadioLoss;
  /** What the sender used and what the receiver had (e.g. 433 and 315 MHz). */
  readonly sent?: number | string;
  readonly heard?: number | string;
}

/** The Component id of the pretend phone. */
export const STATION_PHONE = 'phone';

export const STATION_KINDS = {
  ...WIRELESS_RADIO_KINDS,
  // #286: a GSM modem's texts and calls reach the pretend phone (and the phone's reach the
  // modem); two modems on the Bench don't hear each other's radio.
  gsm: {
    match: (tx, rx) => (tx.phone === 1 || rx.phone === 1 ? null : { loss: 'address' }),
    // A text takes a second or so through the network.
    airTime: () => 1.5,
  },
} as const satisfies Readonly<Record<string, RadioKindRules>>;

export type StationKind = keyof typeof STATION_KINDS;

/** One message on this air, as `RadioAir` lists it. */
export interface StationRecord {
  readonly time: number;
  readonly kind: StationKind;
  readonly from: string;
  readonly to: readonly string[];
  readonly bytes: readonly number[];
  readonly lost?: RadioLoss;
}

/** What `send` gives back. */
export interface RadioDelivery {
  /** The stations that heard it. */
  readonly heard: readonly RadioStation[];
  /** When it arrives (s). */
  readonly arrives: number;
  /** Why it was lost, when nothing heard it. */
  readonly lost?: RadioMismatch;
}

/** Which loss to blame when several receivers missed: the one nearest to working. */
const BLAME: readonly RadioLoss[] = [
  'syncWord',
  'bandwidth',
  'spreadingFactor',
  'frequency',
  'address',
  'notListening',
  'unpowered',
  'noReceiver',
];

export class StationAir {
  readonly #env: BusEnvironment;
  readonly #record: (record: StationRecord) => void;
  readonly #stations: RadioStation[] = [];
  /** Why each sender's last message was lost (deleted when one gets through). */
  readonly #losses = new Map<string, RadioMismatch>();

  constructor(env: BusEnvironment, record: (record: StationRecord) => void) {
    this.#env = env;
    this.#record = record;
  }

  addStation(station: RadioStation): void {
    this.#stations.push(station);
  }

  /**
   * The pretend phone of a kind, on the air from the first module that talks
   * to it. It hears what that kind's `match` lets through to `{ phone: 1 }`.
   */
  phone(kind: StationKind): RadioStation {
    const existing = this.#stations.find((s) => s.kind === kind && s.component === STATION_PHONE);
    if (existing) return existing;
    const phone: RadioStation = {
      block: '',
      component: STATION_PHONE,
      kind,
      listening: () => ({ phone: 1 }),
      receive: () => undefined,
    };
    this.#stations.push(phone);
    return phone;
  }

  /** The stations of a kind. */
  stations(kind: StationKind): readonly RadioStation[] {
    return this.#stations.filter((s) => s.kind === kind);
  }

  /** Whether a station's block is powered now (the phone always is). */
  powered(station: RadioStation): boolean {
    return station.component === STATION_PHONE || this.#env.powered(station.block);
  }

  /**
   * A station sends `bytes` tuned to `tuning` at `time`: every other powered,
   * listening station of its kind whose tuning matches hears it after the air
   * time. `only` limits it to one Component (the phone sending to its module).
   */
  send(
    from: RadioStation,
    tuning: RadioTuning,
    bytes: readonly number[],
    time: number,
    only?: string,
  ): RadioDelivery {
    const rules: RadioKindRules = STATION_KINDS[from.kind];
    const arrives = time + rules.airTime(bytes.length, tuning);
    const heard: RadioStation[] = [];
    const misses: RadioMismatch[] = [];
    for (const to of this.#stations) {
      if (to === from || to.kind !== from.kind) continue;
      if (only !== undefined && to.component !== only) continue;
      if (!this.powered(to)) {
        misses.push({ loss: 'unpowered' });
        continue;
      }
      const rx = to.listening();
      if (rx === null) {
        if (to.component !== STATION_PHONE) misses.push({ loss: 'notListening' });
        continue;
      }
      const miss = rules.match(tuning, rx);
      if (miss !== null) {
        // The phone missing a message meant for another module is no loss.
        if (to.component !== STATION_PHONE) misses.push(miss);
        continue;
      }
      heard.push(to);
    }
    const packet: RadioPacket = { from: from.component, bytes: [...bytes], tuning };
    for (const to of heard) {
      to.receive(packet, arrives);
      if (to.component !== STATION_PHONE) this.#env.wake(to.block, arrives, 'radio');
    }
    let lost: RadioMismatch | undefined;
    if (heard.length === 0) {
      lost = misses.sort((a, b) => BLAME.indexOf(a.loss) - BLAME.indexOf(b.loss))[0] ?? {
        loss: 'noReceiver',
      };
      this.#losses.set(from.component, lost);
    } else this.#losses.delete(from.component);
    this.#record({
      time,
      kind: from.kind,
      from: from.component,
      to: heard.map((s) => s.component),
      bytes: [...bytes],
      ...(lost && { lost: lost.loss }),
    });
    return { heard, arrives, ...(lost && { lost }) };
  }

  /** Why a Component's last message was lost, or undefined if it got through (or it sent none). */
  lastLoss(component: string): RadioMismatch | undefined {
    return this.#losses.get(component);
  }
}

/** A `radioLost` report's number for a loss (Diagnoses read reports as numbers). */
export const radioLossIndex = (loss: RadioLoss): number => RADIO_LOSS_CODES[loss];
