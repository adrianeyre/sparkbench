import { ASK_RX_MIN_SUPPLY, ASK_SPEEDS, SERIAL_BT_BAUD, type DigitalBlockElement } from '../model';
import type { BusHub } from './bus';
import { hc05Module, type SerialRadioProfile } from './comms-devices';
import type { LogicContext, LogicModel } from './logic';
import { radioLossIndex, type RadioStation, type RadioTuning } from './radio-stations';
import {
  AskDecoder,
  LORA_BANDWIDTHS,
  askEdges,
  loraAirTime,
  type AskPacket,
} from './wireless-radio';

/**
 * The #285 wireless modules' logic (ADR-0084):
 *
 * - **HC-06** (`hc06`) and **HM-10** (`hm10`): the HC-05's serial-port
 *   machinery (`hc05Module` in `comms-devices.ts`) with their own profile:
 *   names, Bluetooth Classic or BLE, baud and AT commands, which they take
 *   with no line ending whenever nothing is linked. With "Pretend phone" on,
 *   a slave talks to the phone's terminal, as an HC-05 does.
 * - **433 MHz transmitter** (`ask433Tx`): it reads RadioHead ASK packets off
 *   its DATA Pin, bit by bit, at whichever of the library's usual bit rates
 *   they come, and puts each on the air (kind `ask433`) with its frequency
 *   Setting and the bit rate.
 * - **433 MHz receiver** (`ask433Rx`): it keys its DATA Pins with each packet
 *   it hears, edge by edge at the sender's bit rate, and with random noise
 *   between packets, as a real receiver's output is when no carrier is there.
 *   Below 4.5 V it hears nothing.
 * - **LoRa** (`lora`): an SX127x register model on SPI (`LoraChip`): writing
 *   the TX mode sends the FIFO's payload; RX modes listen with the frequency,
 *   spreading factor, bandwidth and sync word in its registers. DIO0 goes
 *   HIGH on TxDone or RxDone, as RegDioMapping1 says.
 */

type Params = Readonly<Record<string, number>>;

const netOf = (element: DigitalBlockElement | undefined, input: string) =>
  element?.inputs[input]?.node;

// ---- HC-06 and HM-10 --------------------------------------------------------------------

/** The HC-06's AT commands (linvor firmware): answers with no line ending. */
export function hc06AtReply(command: string): { reply: string; name?: string } {
  const upper = command.toUpperCase();
  if (upper === 'AT') return { reply: 'OK' };
  if (upper === 'AT+VERSION') return { reply: 'OKlinvorV1.8' };
  if (upper.startsWith('AT+NAME')) {
    const name = command.slice(7).trim();
    return name === '' ? { reply: '' } : { reply: 'OKsetname', name };
  }
  if (upper.startsWith('AT+PIN')) return { reply: 'OKsetPIN' };
  if (upper === 'AT+BAUD4') return { reply: 'OK9600' };
  // Anything else gets no answer.
  return { reply: '' };
}

/** The HM-10's AT commands (HMSoft firmware): answers with no line ending. */
export function hm10AtReply(
  command: string,
  state: { name: string; role: number; address: string },
): { reply: string; name?: string; role?: number; defaults?: boolean } {
  const upper = command.toUpperCase();
  if (upper === 'AT') return { reply: 'OK' };
  if (upper === 'AT+NAME?') return { reply: `OK+NAME:${state.name}` };
  if (upper.startsWith('AT+NAME')) {
    const name = command.slice(7).trim();
    return name === '' ? { reply: 'ERROR' } : { reply: `OK+Set:${name}`, name };
  }
  if (upper === 'AT+ROLE?') return { reply: `OK+Get:${state.role}` };
  if (upper === 'AT+ROLE0' || upper === 'AT+ROLE1') {
    const role = Number(upper.slice(7));
    return { reply: `OK+Set:${role}`, role };
  }
  if (upper === 'AT+ADDR?') return { reply: `OK+ADDR:${state.address.padStart(12, '0')}` };
  if (upper === 'AT+VERS?' || upper === 'AT+VERR?') return { reply: 'HMSoft V605' };
  if (upper === 'AT+BAUD?') return { reply: 'OK+Get:0' };
  if (upper === 'AT+RESET') return { reply: 'OK+RESET' };
  if (upper === 'AT+RENEW') return { reply: 'OK+RENEW', defaults: true };
  return { reply: 'ERROR' };
}

export const HC06_PROFILE: SerialRadioProfile = {
  names: ['hc-06', 'robot', 'doorbell', 'bench'],
  baud: SERIAL_BT_BAUD,
  atReply: (command) => hc06AtReply(command),
};

export const HM10_PROFILE: SerialRadioProfile = {
  ble: true,
  names: ['hmsoft', 'robot', 'doorbell', 'bench'],
  baud: SERIAL_BT_BAUD,
  breakPin: true,
  atReply: hm10AtReply,
};

export const hc06Module = (
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel => hc05Module(params, element, bus, HC06_PROFILE);

export const hm10Module = (
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel => hc05Module(params, element, bus, HM10_PROFILE);

// ---- 433 MHz ASK transmitter -------------------------------------------------------------

/** How long after its last edge the transmitter looks again, to finish a packet's last run (s): 13 bits at the slowest speed. */
const ASK_QUIET = 13 / Math.min(...ASK_SPEEDS);

export function ask433Transmitter(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const component = element?.component ?? element?.id ?? '';
  const block = element?.id ?? '';
  let sent = 0;
  let lost: { loss: number; sent?: number; heard?: number } | null = null;
  let level = false;
  let lastEdge = 0;
  let pending: { packet: AskPacket; speed: number; time: number } | null = null;
  const frequency = () => params.frequency ?? 433;

  const station: RadioStation = {
    block,
    component,
    kind: 'ask433',
    // A transmitter hears nothing.
    listening: () => null,
    receive: () => undefined,
  };
  if (bus) bus.radio.stations.addStation(station);

  /** One decoder for each bit rate RH_ASK is commonly run at: whichever finds a good packet wins. */
  const decoders = ASK_SPEEDS.map(
    (speed) =>
      new AskDecoder(speed, (packet, time) => {
        if (packet.good && pending === null) pending = { packet, speed, time };
      }),
  );

  const transmit = (time: number) => {
    const p = pending;
    pending = null;
    if (!p || !bus) return;
    const tuning: RadioTuning = { frequency: frequency(), speed: p.speed };
    // The packet was on the air as it was keyed: it arrives as its last bit ends.
    const delivery = bus.radio.stations.send(
      station,
      tuning,
      p.packet.message,
      time - airTimeOf(p),
    );
    sent += 1;
    if (delivery.lost) {
      const { loss, sent: s, heard } = delivery.lost;
      lost = {
        loss: radioLossIndex(loss),
        ...(typeof s === 'number' && { sent: s }),
        ...(typeof heard === 'number' && { heard }),
      };
    } else lost = null;
  };
  const airTimeOf = (p: { packet: AskPacket; speed: number }) =>
    ((8 + 2 * p.packet.message.length) * 6) / p.speed;

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        level = false;
        pending = null;
        lost = null;
        return;
      }
      if (cause.type === 'inputs') {
        const high = ctx.inputs.data ?? false;
        if (high === level) return;
        level = high;
        lastEdge = ctx.time;
        for (const d of decoders) d.edge(high, ctx.time);
        ctx.wake(ctx.time + ASK_QUIET, 'quiet');
      } else if (cause.type === 'wake' && cause.tag === 'quiet') {
        // Only once DATA has been still that long (each edge asked for its own look).
        if (ctx.time - lastEdge >= ASK_QUIET - 1e-9) for (const d of decoders) d.flush(ctx.time);
      }
      if (pending) transmit(ctx.time);
    },
    report: () => ({
      frequency: frequency(),
      sent,
      ...(lost !== null && {
        radioLost: lost.loss,
        ...(lost.sent !== undefined && { radioSent: lost.sent }),
        ...(lost.heard !== undefined && { radioHeard: lost.heard }),
      }),
    }),
  };
}

// ---- 433 MHz receiver --------------------------------------------------------------------

/** The receiver's output between packets: a random level every 1–6 ms (its AGC turned right up). */
const NOISE_MIN = 0.001;
const NOISE_SPAN = 0.005;

export function ask433Receiver(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const component = element?.component ?? element?.id ?? '';
  const block = element?.id ?? '';
  let supply = 0;
  /** Until when DATA carries a packet (no noise until then). */
  let busyUntil = 0;
  let heard = 0;
  let seed = 0x2545f491;
  let inbox: { message: readonly number[]; speed: number; at: number }[] = [];
  let generation = 0;
  const frequency = () => params.frequency ?? 433;
  const on = () => (bus ? bus.powered(block) : true);
  const hearing = () => on() && supply >= ASK_RX_MIN_SUPPLY;

  const random = () => {
    // xorshift32: the same Circuit gives the same noise every Run (ADR-0003).
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 0x100000000;
  };

  const station: RadioStation = {
    block,
    component,
    kind: 'ask433',
    listening: () => (hearing() ? { frequency: frequency() } : null),
    receive(packet, at) {
      inbox.push({ message: packet.bytes, speed: Number(packet.tuning.speed) || 2000, at });
    },
  };
  if (bus) bus.radio.stations.addStation(station);

  /** Keys DATA with a packet that ends arriving at `at`. */
  const play = (ctx: LogicContext, message: readonly number[], speed: number, at: number) => {
    const duration = ((8 + 2 * message.length) * 6) / speed;
    const start = Math.max(ctx.time, at - duration);
    const edges = askEdges(message, speed, start);
    // A little quiet LOW before the preamble, as the AGC settles on the carrier.
    ctx.drive('data', false);
    for (const [time, high] of edges) ctx.drive('data', high, time - ctx.time);
    busyUntil = (edges.at(-1)?.[0] ?? start) + 2 / speed;
    heard += 1;
  };

  const noise = (ctx: LogicContext) => {
    if (ctx.time + 1e-12 < busyUntil) {
      ctx.wake(busyUntil, `noise:${generation}`);
      return;
    }
    ctx.drive('data', random() < 0.5);
    ctx.wake(ctx.time + NOISE_MIN + random() * NOISE_SPAN, `noise:${generation}`);
  };

  return {
    update(ctx, cause) {
      supply = ctx.supply;
      if (cause.type === 'power') {
        generation += 1;
        busyUntil = 0;
        inbox = [];
        ctx.drive('data', false);
        ctx.wake(ctx.time + NOISE_MIN, `noise:${generation}`);
        return;
      }
      if (cause.type !== 'wake') return;
      if (cause.tag === 'radio') {
        // The radio hub wakes the block as each packet starts to arrive here (its last bit's time).
        const due = inbox;
        inbox = [];
        for (const p of due) if (hearing()) play(ctx, p.message, p.speed, p.at);
        return;
      }
      if (cause.tag === `noise:${generation}`) noise(ctx);
    },
    report: () => ({
      frequency: frequency(),
      heard,
      lowSupply: on() && supply < ASK_RX_MIN_SUPPLY,
    }),
  };
}

// ---- LoRa (SX127x) -----------------------------------------------------------------------

/** SX127x registers and bits (SX1276/77/78/79 datasheet, §6), as the LoRa library names them. */
export const LORA = {
  FIFO: 0x00,
  OP_MODE: 0x01,
  FRF_MSB: 0x06,
  FRF_MID: 0x07,
  FRF_LSB: 0x08,
  PA_CONFIG: 0x09,
  OCP: 0x0b,
  LNA: 0x0c,
  FIFO_ADDR_PTR: 0x0d,
  FIFO_TX_BASE_ADDR: 0x0e,
  FIFO_RX_BASE_ADDR: 0x0f,
  FIFO_RX_CURRENT_ADDR: 0x10,
  IRQ_FLAGS: 0x12,
  RX_NB_BYTES: 0x13,
  PKT_SNR_VALUE: 0x19,
  PKT_RSSI_VALUE: 0x1a,
  RSSI_VALUE: 0x1b,
  MODEM_CONFIG_1: 0x1d,
  MODEM_CONFIG_2: 0x1e,
  PREAMBLE_MSB: 0x20,
  PREAMBLE_LSB: 0x21,
  PAYLOAD_LENGTH: 0x22,
  MODEM_CONFIG_3: 0x26,
  DETECTION_OPTIMIZE: 0x31,
  DETECTION_THRESHOLD: 0x37,
  SYNC_WORD: 0x39,
  DIO_MAPPING_1: 0x40,
  VERSION: 0x42,
  PA_DAC: 0x4d,
  LONG_RANGE_MODE: 0x80,
  MODE_SLEEP: 0x00,
  MODE_STDBY: 0x01,
  MODE_TX: 0x03,
  MODE_RX_CONTINUOUS: 0x05,
  MODE_RX_SINGLE: 0x06,
  IRQ_TX_DONE: 0x08,
  IRQ_PAYLOAD_CRC_ERROR: 0x20,
  IRQ_RX_DONE: 0x40,
} as const;

/** The crystal (Hz): the frequency is RegFrf × 32 MHz / 2¹⁹. */
const FXOSC = 32e6;
/** What a packet heard on the Bench reads as: strong, clean. */
const BENCH_RSSI = -40;
const BENCH_SNR = 9.5;

/** The chip's register file and its 256-byte FIFO, driven by SPI transactions. */
export class LoraChip {
  regs = new Uint8Array(0x80);
  fifo = new Uint8Array(256);

  constructor() {
    this.reset();
  }

  reset(): void {
    this.regs = new Uint8Array(0x80);
    this.fifo = new Uint8Array(256);
    const r = this.regs;
    r[LORA.OP_MODE] = 0x09;
    // 434 MHz.
    r[LORA.FRF_MSB] = 0x6c;
    r[LORA.FRF_MID] = 0x80;
    r[LORA.FRF_LSB] = 0x00;
    r[LORA.PA_CONFIG] = 0x4f;
    r[LORA.OCP] = 0x2b;
    r[LORA.LNA] = 0x20;
    r[LORA.FIFO_TX_BASE_ADDR] = 0x80;
    r[LORA.MODEM_CONFIG_1] = 0x72;
    r[LORA.MODEM_CONFIG_2] = 0x70;
    r[LORA.PREAMBLE_LSB] = 0x08;
    r[LORA.PAYLOAD_LENGTH] = 0x01;
    r[LORA.DETECTION_OPTIMIZE] = 0xc3;
    r[LORA.DETECTION_THRESHOLD] = 0x0a;
    r[LORA.SYNC_WORD] = 0x12;
    r[LORA.VERSION] = 0x12;
    r[LORA.PA_DAC] = 0x84;
  }

  get mode(): number {
    return this.regs[LORA.OP_MODE]! & 0x07;
  }

  get loRa(): boolean {
    return (this.regs[LORA.OP_MODE]! & LORA.LONG_RANGE_MODE) !== 0;
  }

  frequency(): number {
    const r = this.regs;
    const frf = (r[LORA.FRF_MSB]! << 16) | (r[LORA.FRF_MID]! << 8) | r[LORA.FRF_LSB]!;
    return Math.round((frf * FXOSC) / 2 ** 19);
  }

  /** The tuning a packet is sent with, or heard by. */
  tuning(): RadioTuning {
    const mc1 = this.regs[LORA.MODEM_CONFIG_1]!;
    return {
      frequency: this.frequency(),
      sf: this.regs[LORA.MODEM_CONFIG_2]! >> 4,
      bandwidth: LORA_BANDWIDTHS[mc1 >> 4] ?? 125e3,
      cr: (mc1 >> 1) & 7,
      syncWord: this.regs[LORA.SYNC_WORD]!,
    };
  }

  /** The payload the TX mode sends: PAYLOAD_LENGTH bytes from the TX base address. */
  payload(): number[] {
    const base = this.regs[LORA.FIFO_TX_BASE_ADDR]!;
    const n = this.regs[LORA.PAYLOAD_LENGTH]!;
    return Array.from({ length: n }, (_, i) => this.fifo[(base + i) & 0xff]!);
  }

  /** A packet heard: into the FIFO at the RX base address, RxDone set. */
  heard(bytes: readonly number[]): void {
    const r = this.regs;
    const base = r[LORA.FIFO_RX_BASE_ADDR]!;
    bytes.forEach((b, i) => (this.fifo[(base + i) & 0xff] = b & 0xff));
    r[LORA.FIFO_RX_CURRENT_ADDR] = base;
    r[LORA.RX_NB_BYTES] = bytes.length;
    r[LORA.PKT_SNR_VALUE] = Math.round(BENCH_SNR * 4) & 0xff;
    r[LORA.PKT_RSSI_VALUE] = BENCH_RSSI + (this.frequency() < 868e6 ? 164 : 157);
    r[LORA.IRQ_FLAGS] = r[LORA.IRQ_FLAGS]! | LORA.IRQ_RX_DONE;
    // A single receive goes back to standby once its packet is in.
    if (this.mode === LORA.MODE_RX_SINGLE) this.setMode(LORA.MODE_STDBY);
  }

  setMode(mode: number): void {
    this.regs[LORA.OP_MODE] = (this.regs[LORA.OP_MODE]! & ~0x07) | mode;
  }

  /** One SPI transaction: an address byte (bit 7 set to write), then data; registers count up, the FIFO doesn't. */
  transfer(bytes: readonly number[]): { reply: number[]; modeWritten: boolean } {
    if (bytes.length === 0) return { reply: [], modeWritten: false };
    const first = bytes[0]! & 0xff;
    const write = (first & 0x80) !== 0;
    let reg = first & 0x7f;
    const reply = [0];
    let modeWritten = false;
    for (const raw of bytes.slice(1)) {
      const b = raw & 0xff;
      if (reg === LORA.FIFO) {
        const ptr = this.regs[LORA.FIFO_ADDR_PTR]!;
        if (write) this.fifo[ptr] = b;
        reply.push(write ? 0 : this.fifo[ptr]!);
        this.regs[LORA.FIFO_ADDR_PTR] = (ptr + 1) & 0xff;
        continue;
      }
      if (write) {
        if (reg === LORA.IRQ_FLAGS) this.regs[reg] = this.regs[reg]! & ~b;
        else if (reg === LORA.VERSION || reg === LORA.RX_NB_BYTES) {
          // Read-only.
        } else {
          this.regs[reg] = b;
          if (reg === LORA.OP_MODE) modeWritten = true;
        }
        reply.push(0);
      } else reply.push(this.regs[reg]!);
      reg = (reg + 1) & 0x7f;
    }
    return { reply, modeWritten };
  }
}

export function loraRadio(
  _params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const chip = new LoraChip();
  const component = element?.component ?? element?.id ?? '';
  const block = element?.id ?? '';
  let generation = 0;
  let sending = false;
  let sentCount = 0;
  let heardCount = 0;
  let resetHeld = false;
  let lost: { loss: number; sent?: number; heard?: number } | null = null;
  let wake: ((time: number, tag: string) => void) | null = null;
  /** Packets on their way here, each landing when its last symbol does. */
  let inbox: { bytes: readonly number[]; at: number }[] = [];

  const receiving = () =>
    chip.loRa &&
    !resetHeld &&
    (chip.mode === LORA.MODE_RX_CONTINUOUS || chip.mode === LORA.MODE_RX_SINGLE);

  const station: RadioStation = {
    block,
    component,
    kind: 'lora',
    listening: () => (receiving() ? chip.tuning() : null),
    receive(packet, at) {
      inbox.push({ bytes: packet.bytes, at });
    },
  };
  if (bus) bus.radio.stations.addStation(station);

  const sck = netOf(element, 'sck');
  const mosi = netOf(element, 'mosi');
  const miso = netOf(element, 'miso');
  const nss = netOf(element, 'nss');
  if (element && bus && sck !== undefined && mosi !== undefined) {
    bus.addSpiDevice({
      block,
      component,
      sck,
      mosi,
      ...(miso !== undefined && { miso }),
      ...(nss !== undefined && { cs: nss }),
      gnd: element.gnd,
      modes: [0],
      transfer(bytes, time) {
        if (resetHeld) return Array.from(bytes, () => 0);
        const { reply, modeWritten } = chip.transfer(Array.from(bytes));
        if (modeWritten && chip.loRa && chip.mode === LORA.MODE_TX && !sending)
          wake?.(time, `tx:${generation}`);
        return reply;
      },
    });
  }

  const dio0 = (ctx: LogicContext) => {
    const flags = chip.regs[LORA.IRQ_FLAGS]!;
    const map = chip.regs[LORA.DIO_MAPPING_1]! >> 6;
    const high =
      map === 0
        ? (flags & LORA.IRQ_RX_DONE) !== 0
        : map === 1
          ? (flags & LORA.IRQ_TX_DONE) !== 0
          : false;
    ctx.drive('dio0', high);
  };

  const transmit = (ctx: LogicContext) => {
    if (sending || !bus || chip.mode !== LORA.MODE_TX) return;
    const tuning = chip.tuning();
    const bytes = chip.payload();
    const delivery = bus.radio.stations.send(station, tuning, bytes, ctx.time);
    sentCount += 1;
    if (delivery.lost) {
      const { loss, sent, heard } = delivery.lost;
      lost = {
        loss: radioLossIndex(loss),
        ...(typeof sent === 'number' && { sent }),
        ...(typeof heard === 'number' && { heard }),
      };
    } else lost = null;
    sending = true;
    ctx.wake(
      ctx.time +
        loraAirTime(bytes.length, Number(tuning.sf), Number(tuning.bandwidth), Number(tuning.cr)),
      `done:${generation}`,
    );
  };

  return {
    update(ctx, cause) {
      wake = (time, tag) => ctx.wake(time, tag);
      if (cause.type === 'power') {
        generation += 1;
        chip.reset();
        sending = false;
        lost = null;
        inbox = [];
        resetHeld = !(ctx.inputs.rst ?? true);
        ctx.drive('dio0', false);
        return;
      }
      if (cause.type === 'inputs') {
        const rst = ctx.inputs.rst ?? true;
        // RST LOW holds the chip in reset; it starts again from its defaults.
        if (!rst && !resetHeld) {
          generation += 1;
          chip.reset();
          sending = false;
        }
        resetHeld = !rst;
      }
      if (cause.type === 'wake') {
        if (cause.tag === `tx:${generation}`) transmit(ctx);
        if (cause.tag === `done:${generation}`) {
          sending = false;
          chip.regs[LORA.IRQ_FLAGS] = chip.regs[LORA.IRQ_FLAGS]! | LORA.IRQ_TX_DONE;
          chip.setMode(LORA.MODE_STDBY);
        }
        if (cause.tag === 'radio') {
          const due = inbox.filter((p) => p.at <= ctx.time + 1e-12);
          inbox = inbox.filter((p) => p.at > ctx.time + 1e-12);
          for (const p of due) {
            if (!receiving()) continue;
            chip.heard(p.bytes);
            heardCount += 1;
          }
        }
      }
      dio0(ctx);
    },
    report: () => ({
      frequency: chip.frequency(),
      listening: receiving(),
      sent: sentCount,
      heard: heardCount,
      ...(lost !== null && {
        radioLost: lost.loss,
        ...(lost.sent !== undefined && { radioSent: lost.sent }),
        ...(lost.heard !== undefined && { radioHeard: lost.heard }),
      }),
    }),
  };
}
