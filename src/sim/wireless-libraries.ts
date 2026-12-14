import { ASK_SPEEDS } from '../model';
import type { BoardHost, SpiPins } from './board-libraries';
import type { SpiSettings } from './bus';
import type { HostArg, HostArray } from './mcu';
import { LORA } from './wireless-modules';
import {
  ASK_BROADCAST,
  ASK_MAX_PAYLOAD,
  AskDecoder,
  askDuration,
  askEdges,
  askMessage,
  type AskPacket,
} from './wireless-radio';

/**
 * The board's side of the #285 wireless libraries, shared by C and Python:
 *
 * - `RH_ASK` (RadioHead): it keys its TX Pin with each packet, bit by bit at
 *   its speed (2000 bit/s unless told), as the real library does from its
 *   timer interrupt, and decodes its RX Pin edge by edge (`AskDecoder`), so a
 *   wrong Pin, another speed or no common ground loses the message. A 433 MHz
 *   transmitter on the TX Pin puts it on the air; a receiver on the RX Pin
 *   gives it back. The Python `rh_ask` module calls the same functions.
 * - `LoRa` (Sandeep Mistry's arduino-LoRa): it programs an SX127x register by
 *   register over SPI, with NSS driven LOW for each transaction, as the real
 *   library does, so a miswired bus loses the message (`begin` reads the
 *   version register back and fails when nothing answers). MicroPython's
 *   `lora` package (micropython-lib) calls the same functions.
 *
 * A call that has to wait (a packet still being sent, `begin`'s reset pulse)
 * returns `{ wait }` and is made again, as `pulseIn`.
 */

export interface WirelessHost {
  readonly host: BoardHost;
  /** One SPI transaction on `pins` (chip select is the caller's). */
  spiTransfer(
    bytes: ArrayLike<number>,
    time: number,
    settings: SpiSettings,
    pins?: SpiPins,
  ): number[];
  /** A hardware SPI port's Pins. */
  spiPins(port: number): SpiPins | undefined;
}

type Result = number | string | boolean | { wait: number } | undefined;

const num = (a: HostArg | undefined, fallback = 0): number =>
  typeof a === 'number' ? a : fallback;
const arr = (a: HostArg | undefined): HostArray | null => (typeof a === 'object' ? a : null);

// ---- RH_ASK -----------------------------------------------------------------------------

/** RH_ASK's defaults: 2000 bit/s, RX on pin 11, TX on pin 12, PTT on pin 10. */
const RH_ASK_DEFAULTS = [2000, 11, 12, 10, 0] as const;
/** `available()` waits this long after a packet's last edge before the last run is read (s). */
const ASK_TAIL_BITS = 13;

interface AskState {
  speed: number;
  rx: string | undefined;
  tx: string | undefined;
  ptt: string | undefined;
  pttInverted: boolean;
  thisAddress: number;
  to: number;
  from: number;
  id: number;
  flags: number;
  promiscuous: boolean;
  /** The packet heard and not yet read. */
  inbox: AskPacket | null;
  /** The header of the last packet read. */
  last: AskPacket | null;
  /** `recv`'s length, for its `&len` out-parameter. */
  outLen: number;
  busyUntil: number;
  stops: (() => void)[];
  flush: (() => void) | null;
  sent: number;
  good: number;
  bad: number;
  /** A good packet heard at another speed, for the Diagnosis. */
  otherSpeed: number | null;
  begun: boolean;
}

// ---- LoRa -------------------------------------------------------------------------------

/** The LoRa library's SPI clock and its default Pins on an Uno-class board. */
const LORA_SPI: SpiSettings = { mode: 0, msbFirst: true, clock: 8_000_000 };
const LORA_DEFAULT_PINS = { ss: 10, reset: 9, dio0: 2 } as const;
/** How long `begin` holds RST LOW, then waits after (s). */
const LORA_RESET_TIME = 0.01;
/** How often a waiting `endPacket` reads the IRQ flags (s). */
const LORA_POLL = 0.002;
/** `parsePacket()` reads the chip at most this often while nothing has come (s). */
const LORA_PARSE_EVERY = 0.001;

interface LoraState {
  ss: string | undefined;
  reset: string | undefined;
  dio0: string | undefined;
  pins: SpiPins | undefined;
  frequency: number;
  packetIndex: number;
  implicit: boolean;
  /** `begin` in progress: its reset pulse's next step. */
  beginAt: { stage: 'low' | 'high'; until: number } | null;
  waitingTx: boolean;
  pollAt: number;
  begun: boolean;
  found: boolean;
}

export function wirelessLibraries(wh: WirelessHost) {
  const { host } = wh;
  const asks = new Map<number, AskState>();
  const loras = new Map<number, LoraState>();

  const pinOf = (n: number) => (n >= 0 ? host.pinOf(n) : undefined);
  const drive = (pin: string | undefined, high: boolean, time: number) => {
    if (pin !== undefined) host.drivePin?.(pin, high, time);
  };

  // ---- RH_ASK ---------------------------------------------------------------------------

  const askListen = (a: AskState) => {
    for (const stop of a.stops) stop();
    a.stops = [];
    if (a.rx === undefined) return;
    const accept = (packet: AskPacket) => {
      if (!packet.good) {
        a.bad += 1;
        return;
      }
      if (!a.promiscuous && packet.to !== a.thisAddress && packet.to !== ASK_BROADCAST) return;
      a.good += 1;
      a.inbox = packet;
    };
    const own = new AskDecoder(a.speed, accept);
    // Decoders at the other usual speeds only notice a packet the Program can't read.
    const others = ASK_SPEEDS.filter((s) => s !== a.speed).map(
      (speed) =>
        new AskDecoder(speed, (packet) => {
          if (packet.good) a.otherSpeed = speed;
        }),
    );
    const all = [own, ...others];
    a.stops.push(
      host.watchPin(a.rx, (high, time) => {
        for (const d of all) d.edge(high, time);
        a.flush?.();
        // A packet's last bits end with no edge: read them once the line has been still a while.
        a.flush = host.at(time + ASK_TAIL_BITS / Math.min(...ASK_SPEEDS, a.speed), (t) => {
          a.flush = null;
          for (const d of all) d.flush(t);
        });
      }),
    );
  };

  const rhAsk = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    if (m === 'new') {
      const v = (i: number) => (args.length > i ? num(args[i]) : RH_ASK_DEFAULTS[i]!);
      asks.set(object, {
        speed: Math.max(1, v(0)),
        rx: pinOf(v(1)),
        tx: pinOf(v(2)),
        ptt: pinOf(v(3)),
        pttInverted: v(4) !== 0,
        thisAddress: ASK_BROADCAST,
        to: ASK_BROADCAST,
        from: ASK_BROADCAST,
        id: 0,
        flags: 0,
        promiscuous: false,
        inbox: null,
        last: null,
        outLen: 0,
        busyUntil: 0,
        stops: [],
        flush: null,
        sent: 0,
        good: 0,
        bad: 0,
        otherSpeed: null,
        begun: false,
      });
      return 0;
    }
    const a = asks.get(object);
    if (a === undefined) return undefined;
    switch (m) {
      case 'init':
        a.begun = true;
        drive(a.tx, false, time);
        drive(a.ptt, a.pttInverted, time);
        askListen(a);
        return true;
      case 'send': {
        // As the real library: wait for the packet before to finish first.
        if (time < a.busyUntil - 1e-12) return { wait: a.busyUntil };
        const data = arr(args[0]);
        const len = num(args[1]);
        if (!data || len > ASK_MAX_PAYLOAD) return false;
        const payload = Array.from({ length: Math.max(0, len) }, (_, i) => data.get(i) & 0xff);
        const message = askMessage(payload, { to: a.to, from: a.from, id: a.id, flags: a.flags });
        if (a.tx !== undefined) {
          drive(a.ptt, !a.pttInverted, time);
          for (const [t, high] of askEdges(message, a.speed, time)) host.write?.(a.tx, high, t);
        }
        a.busyUntil = time + askDuration(message.length, a.speed);
        if (a.ptt !== undefined) host.write?.(a.ptt, a.pttInverted, a.busyUntil);
        a.sent += 1;
        return true;
      }
      case 'waitPacketSent':
        if (time < a.busyUntil - 1e-12) return { wait: a.busyUntil };
        return true;
      case 'available':
        return a.inbox !== null;
      case 'recv': {
        const packet = a.inbox;
        if (packet === null) return false;
        a.inbox = null;
        a.last = packet;
        const buf = arr(args[0]);
        const room = buf ? buf.length : 0;
        const n = Math.min(packet.payload.length, room > 0 ? room : packet.payload.length);
        if (buf) for (let i = 0; i < n; i++) buf.set(i, packet.payload[i]!);
        a.outLen = n;
        return true;
      }
      case 'recv#0':
        return a.outLen;
      case 'setThisAddress':
        a.thisAddress = num(args[0]) & 0xff;
        a.from = a.thisAddress;
        return 0;
      case 'setHeaderTo':
        a.to = num(args[0]) & 0xff;
        return 0;
      case 'setHeaderFrom':
        a.from = num(args[0]) & 0xff;
        return 0;
      case 'setHeaderId':
        a.id = num(args[0]) & 0xff;
        return 0;
      case 'setHeaderFlags':
        a.flags = num(args[0]) & 0xff;
        return 0;
      case 'setPromiscuous':
        a.promiscuous = num(args[0]) !== 0;
        return 0;
      case 'headerTo':
        return a.last?.to ?? 0;
      case 'headerFrom':
        return a.last?.from ?? 0;
      case 'headerId':
        return a.last?.id ?? 0;
      case 'headerFlags':
        return a.last?.flags ?? 0;
      case 'maxMessageLength':
        return ASK_MAX_PAYLOAD;
      case 'speed':
        return a.speed;
      case 'setModeIdle':
      case 'setModeRx':
      case 'setModeTx':
        return 0;
    }
    return undefined;
  };

  // ---- LoRa -----------------------------------------------------------------------------

  const xfer = (l: LoraState, bytes: readonly number[], time: number): number[] => {
    drive(l.ss, false, time);
    const reply = wh.spiTransfer(bytes, time, LORA_SPI, l.pins);
    drive(l.ss, true, time);
    return reply;
  };
  const readReg = (l: LoraState, reg: number, time: number) =>
    xfer(l, [reg & 0x7f, 0x00], time)[1] ?? 0;
  const writeReg = (l: LoraState, reg: number, value: number, time: number) => {
    xfer(l, [reg | 0x80, value & 0xff], time);
  };
  const mode = (l: LoraState, m: number, time: number) =>
    writeReg(l, LORA.OP_MODE, LORA.LONG_RANGE_MODE | m, time);
  const setFrequency = (l: LoraState, frequency: number, time: number) => {
    l.frequency = frequency;
    const frf = Math.round((frequency * 2 ** 19) / 32e6);
    writeReg(l, LORA.FRF_MSB, (frf >> 16) & 0xff, time);
    writeReg(l, LORA.FRF_MID, (frf >> 8) & 0xff, time);
    writeReg(l, LORA.FRF_LSB, frf & 0xff, time);
  };
  const isTransmitting = (l: LoraState, time: number) => {
    if ((readReg(l, LORA.OP_MODE, time) & LORA.MODE_TX) === LORA.MODE_TX) return true;
    if (readReg(l, LORA.IRQ_FLAGS, time) & LORA.IRQ_TX_DONE)
      writeReg(l, LORA.IRQ_FLAGS, LORA.IRQ_TX_DONE, time);
    return false;
  };
  const loraWrite = (l: LoraState, bytes: readonly number[], time: number): number => {
    const current = readReg(l, LORA.PAYLOAD_LENGTH, time);
    const size = Math.min(bytes.length, 255 - current);
    for (let i = 0; i < size; i++) writeReg(l, LORA.FIFO, bytes[i]!, time);
    writeReg(l, LORA.PAYLOAD_LENGTH, current + size, time);
    return size;
  };
  const available = (l: LoraState, time: number) =>
    readReg(l, LORA.RX_NB_BYTES, time) - l.packetIndex;

  /** The `LoRa` object is the header's, so it has no constructor call: its state starts at first use. */
  const loraState = (object: number): LoraState => {
    const existing = loras.get(object);
    if (existing) return existing;
    const l: LoraState = {
      ss: pinOf(LORA_DEFAULT_PINS.ss),
      reset: pinOf(LORA_DEFAULT_PINS.reset),
      dio0: pinOf(LORA_DEFAULT_PINS.dio0),
      pins: wh.spiPins(0),
      frequency: 434e6,
      packetIndex: 0,
      implicit: false,
      beginAt: null,
      waitingTx: false,
      pollAt: -Infinity,
      begun: false,
      found: false,
    };
    loras.set(object, l);
    return l;
  };

  const lora = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const l = loraState(object);
    if (m === 'new') return 0;
    const n = (i: number) => num(args[i]);
    switch (m) {
      case 'setPins':
        l.ss = pinOf(n(0));
        l.reset = args.length > 1 ? pinOf(n(1)) : l.reset;
        l.dio0 = args.length > 2 ? pinOf(n(2)) : l.dio0;
        return 0;
      // MicroPython's driver is given its SPI bus's Pins (by number).
      case 'pins':
        l.pins = {
          sck: host.pinOf(n(0)) ?? '',
          mosi: host.pinOf(n(1)) ?? '',
          ...(n(2) >= 0 && { miso: host.pinOf(n(2)) ?? '' }),
        };
        return 0;
      case 'begin':
      case 'beginKeep': {
        // A reset pulse first: RST LOW 10 ms, then HIGH and 10 ms more.
        if (l.beginAt === null) {
          drive(l.ss, true, time);
          if (l.reset !== undefined) {
            drive(l.reset, false, time);
            l.beginAt = { stage: 'low', until: time + LORA_RESET_TIME };
            return { wait: l.beginAt.until };
          }
          l.beginAt = { stage: 'high', until: time };
        }
        if (time < l.beginAt.until - 1e-9) return { wait: l.beginAt.until };
        if (l.beginAt.stage === 'low') {
          drive(l.reset, true, time);
          l.beginAt = { stage: 'high', until: time + LORA_RESET_TIME };
          return { wait: l.beginAt.until };
        }
        l.beginAt = null;
        l.begun = true;
        l.found = readReg(l, LORA.VERSION, time) === 0x12;
        if (!l.found) return false;
        mode(l, LORA.MODE_SLEEP, time);
        // MicroPython's driver leaves the chip at its own frequency unless configured.
        if (m === 'begin') setFrequency(l, n(0), time);
        writeReg(l, LORA.FIFO_TX_BASE_ADDR, 0, time);
        writeReg(l, LORA.FIFO_RX_BASE_ADDR, 0, time);
        writeReg(l, LORA.LNA, readReg(l, LORA.LNA, time) | 0x03, time);
        writeReg(l, LORA.MODEM_CONFIG_3, 0x04, time);
        writeReg(l, LORA.PA_CONFIG, 0x80 | (17 - 2), time);
        mode(l, LORA.MODE_STDBY, time);
        return true;
      }
      case 'end':
        mode(l, LORA.MODE_SLEEP, time);
        return 0;
      case 'beginPacket': {
        if (isTransmitting(l, time)) return false;
        mode(l, LORA.MODE_STDBY, time);
        l.implicit = n(0) !== 0;
        const mc1 = readReg(l, LORA.MODEM_CONFIG_1, time);
        writeReg(l, LORA.MODEM_CONFIG_1, l.implicit ? mc1 | 0x01 : mc1 & 0xfe, time);
        writeReg(l, LORA.FIFO_ADDR_PTR, 0, time);
        writeReg(l, LORA.PAYLOAD_LENGTH, 0, time);
        return true;
      }
      case 'write': {
        const a = arr(args[0]);
        if (a) {
          const len = args.length > 1 ? n(1) : a.length;
          return loraWrite(
            l,
            Array.from({ length: Math.max(0, len) }, (_, i) => a.get(i) & 0xff),
            time,
          );
        }
        if (typeof args[0] === 'string')
          return loraWrite(
            l,
            Array.from(args[0], (c) => c.charCodeAt(0) & 0xff),
            time,
          );
        return loraWrite(l, [n(0) & 0xff], time);
      }
      case 'endPacket': {
        const async = n(0) !== 0;
        if (!l.waitingTx) {
          mode(l, LORA.MODE_TX, time);
          if (async) return true;
          l.waitingTx = true;
          return { wait: time + LORA_POLL };
        }
        if ((readReg(l, LORA.IRQ_FLAGS, time) & LORA.IRQ_TX_DONE) === 0)
          return { wait: time + LORA_POLL };
        writeReg(l, LORA.IRQ_FLAGS, LORA.IRQ_TX_DONE, time);
        l.waitingTx = false;
        return true;
      }
      case 'isTransmitting':
        return isTransmitting(l, time);
      case 'parsePacket': {
        // Polled in a tight loop: while nothing has come, look once a millisecond.
        if (time < l.pollAt) return 0;
        l.pollAt = time + LORA_PARSE_EVERY;
        let length = 0;
        const flags = readReg(l, LORA.IRQ_FLAGS, time);
        const size = n(0);
        const mc1 = readReg(l, LORA.MODEM_CONFIG_1, time);
        if (size > 0) {
          writeReg(l, LORA.MODEM_CONFIG_1, mc1 | 0x01, time);
          writeReg(l, LORA.PAYLOAD_LENGTH, size & 0xff, time);
        } else writeReg(l, LORA.MODEM_CONFIG_1, mc1 & 0xfe, time);
        writeReg(l, LORA.IRQ_FLAGS, flags, time);
        if (flags & LORA.IRQ_RX_DONE && !(flags & LORA.IRQ_PAYLOAD_CRC_ERROR)) {
          l.packetIndex = 0;
          length = readReg(l, LORA.RX_NB_BYTES, time);
          writeReg(l, LORA.FIFO_ADDR_PTR, readReg(l, LORA.FIFO_RX_CURRENT_ADDR, time), time);
          mode(l, LORA.MODE_STDBY, time);
          l.pollAt = -Infinity;
        } else if (
          readReg(l, LORA.OP_MODE, time) !==
          (LORA.LONG_RANGE_MODE | LORA.MODE_RX_SINGLE)
        ) {
          writeReg(l, LORA.FIFO_ADDR_PTR, 0, time);
          mode(l, LORA.MODE_RX_SINGLE, time);
        }
        return length;
      }
      case 'available':
        return Math.max(0, available(l, time));
      case 'read':
        if (available(l, time) <= 0) return -1;
        l.packetIndex += 1;
        return readReg(l, LORA.FIFO, time);
      case 'peek': {
        if (available(l, time) <= 0) return -1;
        const ptr = readReg(l, LORA.FIFO_ADDR_PTR, time);
        const b = readReg(l, LORA.FIFO, time);
        writeReg(l, LORA.FIFO_ADDR_PTR, ptr, time);
        return b;
      }
      case 'readString': {
        let text = '';
        while (available(l, time) > 0) {
          l.packetIndex += 1;
          text += String.fromCharCode(readReg(l, LORA.FIFO, time));
        }
        return text;
      }
      case 'receive': {
        const size = n(0);
        const mc1 = readReg(l, LORA.MODEM_CONFIG_1, time);
        if (size > 0) {
          writeReg(l, LORA.MODEM_CONFIG_1, mc1 | 0x01, time);
          writeReg(l, LORA.PAYLOAD_LENGTH, size & 0xff, time);
        } else writeReg(l, LORA.MODEM_CONFIG_1, mc1 & 0xfe, time);
        mode(l, LORA.MODE_RX_CONTINUOUS, time);
        return 0;
      }
      case 'idle':
        mode(l, LORA.MODE_STDBY, time);
        return 0;
      case 'sleep':
        mode(l, LORA.MODE_SLEEP, time);
        return 0;
      case 'packetRssi':
        return readReg(l, LORA.PKT_RSSI_VALUE, time) - (l.frequency < 868e6 ? 164 : 157);
      case 'packetSnr': {
        const v = readReg(l, LORA.PKT_SNR_VALUE, time);
        return (v >= 128 ? v - 256 : v) * 0.25;
      }
      case 'rssi':
        return readReg(l, LORA.RSSI_VALUE, time) - (l.frequency < 868e6 ? 164 : 157);
      case 'setFrequency':
        setFrequency(l, n(0), time);
        return 0;
      case 'setSpreadingFactor': {
        const sf = Math.max(6, Math.min(12, n(0)));
        writeReg(l, LORA.DETECTION_OPTIMIZE, sf === 6 ? 0xc5 : 0xc3, time);
        writeReg(l, LORA.DETECTION_THRESHOLD, sf === 6 ? 0x0c : 0x0a, time);
        const mc2 = readReg(l, LORA.MODEM_CONFIG_2, time);
        writeReg(l, LORA.MODEM_CONFIG_2, (mc2 & 0x0f) | ((sf << 4) & 0xf0), time);
        return 0;
      }
      case 'getSpreadingFactor':
        return readReg(l, LORA.MODEM_CONFIG_2, time) >> 4;
      case 'setSignalBandwidth': {
        const sbw = n(0);
        const limits = [7.8e3, 10.4e3, 15.6e3, 20.8e3, 31.25e3, 41.7e3, 62.5e3, 125e3, 250e3];
        let bw = limits.findIndex((x) => sbw <= x);
        if (bw < 0) bw = 9;
        const mc1 = readReg(l, LORA.MODEM_CONFIG_1, time);
        writeReg(l, LORA.MODEM_CONFIG_1, (mc1 & 0x0f) | (bw << 4), time);
        return 0;
      }
      case 'setCodingRate4': {
        const cr = Math.max(5, Math.min(8, n(0))) - 4;
        const mc1 = readReg(l, LORA.MODEM_CONFIG_1, time);
        writeReg(l, LORA.MODEM_CONFIG_1, (mc1 & 0xf1) | (cr << 1), time);
        return 0;
      }
      case 'setSyncWord':
        writeReg(l, LORA.SYNC_WORD, n(0), time);
        return 0;
      case 'setPreambleLength':
        writeReg(l, LORA.PREAMBLE_MSB, (n(0) >> 8) & 0xff, time);
        writeReg(l, LORA.PREAMBLE_LSB, n(0) & 0xff, time);
        return 0;
      case 'setTxPower': {
        const level = Math.max(2, Math.min(17, n(0)));
        writeReg(l, LORA.PA_CONFIG, 0x80 | (level - 2), time);
        return 0;
      }
      case 'enableCrc':
        writeReg(l, LORA.MODEM_CONFIG_2, readReg(l, LORA.MODEM_CONFIG_2, time) | 0x04, time);
        return 0;
      case 'disableCrc':
        writeReg(l, LORA.MODEM_CONFIG_2, readReg(l, LORA.MODEM_CONFIG_2, time) & 0xfb, time);
        return 0;
    }
    return undefined;
  };

  return {
    /** A call to `RH_ASK` or `LoRaClass`, or undefined for another class. */
    call(
      cls: string,
      m: string,
      object: number,
      args: readonly HostArg[],
      time: number,
    ): number | string | { wait: number } | undefined {
      const r =
        cls === 'RH_ASK'
          ? rhAsk(m, object, args, time)
          : cls === 'LoRaClass'
            ? lora(m, object, args, time)
            : undefined;
      return typeof r === 'boolean' ? (r ? 1 : 0) : r;
    },
    /** `LoRa.print("Hi")`: the text into the packet being built. */
    print(object: number, text: string, time: number): boolean {
      const l = loras.get(object);
      if (l === undefined) return false;
      loraWrite(
        l,
        Array.from(text, (c) => c.charCodeAt(0) & 0xff),
        time,
      );
      return true;
    },
    reset(): void {
      for (const a of asks.values()) {
        for (const stop of a.stops) stop();
        a.flush?.();
      }
      asks.clear();
      loras.clear();
    },
    /** For Diagnoses: the Pins RH_ASK uses (by number), what it sent and heard, a LoRa chip that didn't answer. */
    report(): Record<string, number | boolean> {
      const out: Record<string, number | boolean> = {};
      const number = (pin: string | undefined) =>
        pin === undefined ? undefined : host.profile.io.find((io) => io.pin === pin)?.number;
      for (const a of asks.values()) {
        if (!a.begun) continue;
        const rx = number(a.rx);
        const tx = number(a.tx);
        if (rx !== undefined) out.askRxPin = rx;
        if (tx !== undefined) out.askTxPin = tx;
        out.askSpeed = a.speed;
        if (a.sent > 0) out.askSent = a.sent;
        if (a.good > 0) out.askHeard = a.good;
        if (a.otherSpeed !== null && a.good === 0) out.askOtherSpeed = a.otherSpeed;
      }
      if ([...loras.values()].some((l) => l.begun && !l.found)) out.loraNotFound = true;
      return out;
    },
  };
}
