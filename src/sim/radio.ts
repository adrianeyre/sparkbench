import { RADIO_LOSS_CODES, type RadioLoss } from '../model';
import type { BusEnvironment } from './bus';
import { StationAir, type StationKind } from './radio-stations';

/**
 * Radio links on the Bench (#223, ADR-0084). One `RadioAir` belongs to each
 * Run (in its bus hub) and is gone at Reset. Delivery is decided by Settings
 * and registers, never by where modules sit, so a Radio link works the same
 * on the Bench and in the Arena:
 *
 * - **nRF24L01**: a payload sent on a channel to a 5-byte address reaches
 *   every other powered nRF24 that is listening on the same channel and data
 *   rate with a pipe open on that address and the same payload size.
 * - **Bluetooth serial (HC-05)**: two modules with the same pair name, one
 *   master and one slave, both powered and in data mode, are linked; a slave
 *   with its "pretend phone" Setting on is linked to the phone instead. Text
 *   sent into one comes out of the other.
 *
 * - **433 MHz, LoRa and GSM** (#285, #286): matched by their own tuning on a
 *   generic air (`radio-stations.ts`, `stations` here).
 *
 * Every message is recorded, delivered or not, with why it was lost, for the
 * Network monitor and the Diagnoses.
 */

/** Which kind of Radio link a message went over. */
export type RadioLinkKind = 'nrf24' | 'bluetooth' | StationKind;

// Why a message was lost, and its number in module reports: in the model, for the Diagnoses.
export { RADIO_LOSS_CODES, radioLossOf, type RadioLoss } from '../model';

/** The pretend phone, as `from` or `to` of a Bluetooth message. */
export const PHONE = 'phone';

/** One radio message, for the Network monitor (time, from, to, bytes) and Diagnoses. */
export interface RadioMessage {
  readonly time: number;
  readonly link: RadioLinkKind;
  /** The sending Component, or `PHONE`. */
  readonly from: string;
  /** The Components (or `PHONE`) that took it; empty when it was lost. */
  readonly to: readonly string[];
  readonly bytes: readonly number[];
  /** Why it was lost, when nobody took it. */
  readonly lost?: RadioLoss;
}

/** nRF24 data rates, as the RF_SETUP register picks them. */
export type Nrf24Rate = 250 | 1000 | 2000;

/** What an nRF24 is listening for right now, or null when it isn't. */
export interface Nrf24Listening {
  readonly channel: number;
  readonly rate: Nrf24Rate;
  /** Each open pipe's address (LSB first) and static payload width (0: dynamic). */
  readonly pipes: readonly {
    readonly pipe: number;
    readonly address: readonly number[];
    readonly width: number;
  }[];
}

/** An nRF24 as the air sees it. */
export interface Nrf24Port {
  readonly block: string;
  readonly component: string;
  /** Its channel and pipes while listening (PRIM_RX, powered up, CE HIGH), else null. */
  listening(): Nrf24Listening | null;
  /** Its channel while it isn't listening (for Diagnoses), or null when powered down. */
  channel(): number | null;
  /** A payload arriving on `pipe` at `time`; false when its RX FIFO is full. */
  receive(pipe: number, payload: readonly number[], time: number): boolean;
}

/** An HC-05 as the air sees it. */
export interface BluetoothPort {
  readonly block: string;
  readonly component: string;
  name(): string;
  master(): boolean;
  /** Its "pretend phone" Setting: a slave connected to the phone. */
  phone(): boolean;
  /** In AT command mode: not linked to anything. */
  atMode(): boolean;
  /** #285: Bluetooth Low Energy (the HM-10): it links only with another BLE module or the phone. */
  ble?(): boolean;
  /** Text arriving over the link at `time`. */
  receive(text: string, time: number): void;
}

/** How long a payload takes on air with its acknowledgement (s). */
export const NRF24_AIR_TIME = 0.0005;
/** How long text takes over a Bluetooth link (s): a few connection intervals. */
export const BLUETOOTH_LATENCY = 0.02;

/** Messages kept for the page and Diagnoses (oldest dropped first). */
const KEPT = 256;

const sameAddress = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((x, i) => x === b[i]);

export class RadioAir {
  readonly #env: BusEnvironment;
  readonly #nrf: Nrf24Port[] = [];
  readonly #bt: BluetoothPort[] = [];
  /** Every message so far (the last `KEPT`), oldest first. */
  readonly messages: RadioMessage[] = [];
  /** Messages not yet taken for the page. */
  #fresh: RadioMessage[] = [];
  /** Text the phone has received, for the phone terminal (tests). */
  readonly phoneInbox: { readonly time: number; readonly from: string; readonly text: string }[] =
    [];

  /** The 433 MHz, LoRa and GSM stations (#285, #286). */
  readonly stations: StationAir;

  constructor(env: BusEnvironment) {
    this.#env = env;
    this.stations = new StationAir(env, (r) =>
      this.#record({
        time: r.time,
        link: r.kind,
        from: r.from,
        to: r.to,
        bytes: r.bytes,
        ...(r.lost !== undefined && { lost: r.lost }),
      }),
    );
  }

  #record(message: RadioMessage): void {
    this.messages.push(message);
    if (this.messages.length > KEPT) this.messages.shift();
    this.#fresh.push(message);
    if (this.#fresh.length > KEPT) this.#fresh.shift();
  }

  /** The messages since the last call, oldest first (the engine sends them to the page). */
  take(): RadioMessage[] {
    const out = this.#fresh;
    this.#fresh = [];
    return out;
  }

  /** Wakes a module's block at `time` (its IRQ line follows its flags). */
  wake(block: string, time: number, tag: string): void {
    this.#env.wake(block, time, tag);
  }

  // ---- nRF24 ------------------------------------------------------------------

  addNrf24(port: Nrf24Port): void {
    this.#nrf.push(port);
  }

  /**
   * A payload sent by `from` on `channel` at `rate` to `address` (LSB first)
   * at `time`: delivered to every module listening for it. Returns the loss
   * when nobody took it, or null.
   */
  nrf24Send(
    from: Nrf24Port,
    channel: number,
    rate: Nrf24Rate,
    address: readonly number[],
    payload: readonly number[],
    time: number,
    dynamic = false,
  ): RadioLoss | null {
    const others = this.#nrf.filter((p) => p !== from);
    const to: string[] = [];
    let loss: RadioLoss = 'noReceiver';
    /** How close a receiver got, so the loss names the first thing that differs. */
    const rank: Readonly<Record<RadioLoss, number>> = {
      ...RADIO_LOSS_CODES,
      noReceiver: 0,
      unpowered: 1,
      notListening: 2,
      channel: 3,
      address: 4,
      dataRate: 5,
      payloadSize: 6,
      rxFull: 7,
    };
    const worse = (l: RadioLoss) => {
      if (rank[l] > rank[loss]) loss = l;
    };
    for (const r of others) {
      if (!this.#env.powered(r.block)) {
        worse('unpowered');
        continue;
      }
      const l = r.listening();
      if (l === null) {
        worse(r.channel() === channel ? 'notListening' : 'channel');
        continue;
      }
      if (l.channel !== channel) {
        worse('channel');
        continue;
      }
      const pipe = l.pipes.find((p) => sameAddress(p.address, address));
      if (pipe === undefined) {
        worse('address');
        continue;
      }
      if (l.rate !== rate) {
        worse('dataRate');
        continue;
      }
      // A static payload must be the size the receiver expects, or its check fails.
      if (!dynamic && pipe.width !== 0 && pipe.width !== payload.length) {
        worse('payloadSize');
        continue;
      }
      const data = pipe.width === 0 ? payload : payload.slice(0, pipe.width);
      if (!r.receive(pipe.pipe, data, time + NRF24_AIR_TIME)) {
        worse('rxFull');
        continue;
      }
      this.#env.wake(r.block, time + NRF24_AIR_TIME, 'radio');
      to.push(r.component);
    }
    this.#record({
      time,
      link: 'nrf24',
      from: from.component,
      to,
      bytes: [...payload],
      ...(to.length === 0 && { lost: loss }),
    });
    return to.length > 0 ? null : loss;
  }

  // ---- Bluetooth serial -------------------------------------------------------

  addBluetooth(port: BluetoothPort): void {
    this.#bt.push(port);
  }

  /**
   * Who a module is linked to now: another module, `PHONE`, or why it has no
   * link. A slave connected to the phone talks only to the phone.
   */
  bluetoothPeer(from: BluetoothPort): BluetoothPort | typeof PHONE | RadioLoss {
    if (from.atMode()) return 'atMode';
    if (!from.master() && from.phone()) return PHONE;
    const others = this.#bt.filter((p) => p !== from);
    if (others.length === 0) return 'noReceiver';
    // #285: Classic and BLE modules never link with each other.
    const named = others.filter(
      (p) => p.name() === from.name() && (p.ble?.() ?? false) === (from.ble?.() ?? false),
    );
    if (named.length === 0) return 'pairName';
    const opposite = named.filter((p) => p.master() !== from.master());
    if (opposite.length === 0) return 'role';
    const powered = opposite.filter((p) => this.#env.powered(p.block));
    if (powered.length === 0) return 'unpowered';
    const ready = powered.filter((p) => !p.atMode());
    if (ready.length === 0) return 'atMode';
    // A master's slave must not be connected to the phone.
    const free = ready.filter((p) => p.master() || !p.phone());
    if (free.length === 0) return 'pairedElsewhere';
    return free[0]!;
  }

  /** Text sent into `from` at `time`: out of its linked module (or to the phone). */
  bluetoothSend(from: BluetoothPort, text: string, time: number): RadioLoss | null {
    if (text === '') return null;
    const peer = this.bluetoothPeer(from);
    const bytes = Array.from(text, (c) => c.charCodeAt(0) & 0xff);
    if (typeof peer === 'string' && peer !== PHONE) {
      this.#record({ time, link: 'bluetooth', from: from.component, to: [], bytes, lost: peer });
      return peer;
    }
    if (peer === PHONE) {
      this.phoneInbox.push({ time: time + BLUETOOTH_LATENCY, from: from.component, text });
      if (this.phoneInbox.length > KEPT) this.phoneInbox.shift();
    } else {
      peer.receive(text, time + BLUETOOTH_LATENCY);
      this.#env.wake(peer.block, time + BLUETOOTH_LATENCY, 'radio');
    }
    this.#record({
      time,
      link: 'bluetooth',
      from: from.component,
      to: [peer === PHONE ? PHONE : peer.component],
      bytes,
    });
    return null;
  }

  /** Text typed into the pretend phone for the module `to` (a slave with its phone Setting on). */
  phoneSend(to: BluetoothPort, text: string, time: number): RadioLoss | null {
    const bytes = Array.from(text, (c) => c.charCodeAt(0) & 0xff);
    const loss: RadioLoss | null = !this.#env.powered(to.block)
      ? 'unpowered'
      : to.atMode()
        ? 'atMode'
        : to.master() || !to.phone()
          ? 'pairedElsewhere'
          : null;
    if (loss !== null) {
      this.#record({ time, link: 'bluetooth', from: PHONE, to: [], bytes, lost: loss });
      return loss;
    }
    to.receive(text, time + BLUETOOTH_LATENCY);
    this.#env.wake(to.block, time + BLUETOOTH_LATENCY, 'radio');
    this.#record({ time, link: 'bluetooth', from: PHONE, to: [to.component], bytes });
    return null;
  }

  /** The modules on the Bench (tests, Diagnoses). */
  get nrf24(): readonly Nrf24Port[] {
    return this.#nrf;
  }

  get bluetooth(): readonly BluetoothPort[] {
    return this.#bt;
  }
}
