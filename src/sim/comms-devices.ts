import {
  DFPLAYER_BAUD,
  HC05_AT_BAUD,
  HC05_DATA_BAUD,
  HC05_PAIR_NAMES,
  SCORES,
  type DigitalBlockElement,
  type Score,
} from '../model';
import type { BusHub, UartPort } from './bus';
import type { LogicContext, LogicModel } from './logic';

/**
 * What makes an HC-05-like Bluetooth serial module another one (#285): the
 * HC-06 and the HM-10 share `hc05Module` with their own names, baud rate and
 * AT commands, which they take as one burst with no line ending whenever
 * nothing is linked (they have no EN Pin).
 */
export interface SerialRadioProfile {
  /** Its pair names, indexed by the `pairName` param (upper-cased on the air). */
  readonly names: readonly string[];
  /** Its baud rate, for data and AT commands alike. */
  readonly baud: number;
  /** Bluetooth Low Energy (the HM-10): it links only with another BLE module or the phone. */
  readonly ble?: boolean;
  /** It has a BRK Pin that drops the link while LOW. */
  readonly breakPin?: boolean;
  /** Its firmware's answer to an AT command burst. */
  atReply(
    command: string,
    state: { name: string; role: number; address: string },
  ): { reply: string; name?: string; role?: number; defaults?: boolean };
}
import {
  RADIO_LOSS_CODES,
  type BluetoothPort,
  type Nrf24Listening,
  type Nrf24Port,
  type Nrf24Rate,
  type RadioLoss,
} from './radio';
import { scoreAt } from './sound';

/**
 * The radio and audio modules' blocks (#223, #245, #247): an nRF24L01 as a
 * register model on the SPI bus, and an HC-05 and a DFPlayer Mini on their
 * own UART. The radios reach each other through the Run's `RadioAir`
 * (`radio.ts`, ADR-0084).
 */

// ---- A module's UART (#247) --------------------------------------------------

/**
 * A module's serial port. A C board's `Serial` (or `SoftwareSerial`) reaches
 * it through the bus hub (ADR-0063); a Python board's UART through the
 * engine's serial links (`serialReceive`). It sends both ways too.
 */
class ModuleUart {
  readonly port: UartPort | null;
  /** Bytes arrived and not yet handled, each with its arrival time. */
  readonly #rx: { readonly char: string; readonly at: number }[] = [];

  constructor(element: DigitalBlockElement | undefined, bus: BusHub | null, baud: () => number) {
    const link = element?.serial?.[0];
    if (!element || !bus || !link) {
      this.port = null;
      return;
    }
    this.port = {
      block: element.id,
      component: element.component ?? element.id,
      port: 0,
      tx: link.tx,
      rx: link.rx,
      gnd: element.gnd,
      // 3.3 V logic: HIGH from about 2 V.
      highAt: 2,
      baud,
      rxDamaged: () => false,
      receive: (char, at) => {
        if (this.#rx.length < 256) this.#rx.push({ char, at });
      },
    };
    bus.addPort(this.port);
  }

  /** Bytes from a Python board, which the engine hands the block (ADR-0063). */
  fromEngine(data: string, time: number, edges: boolean): void {
    // A C board's bytes came through the bus hub already.
    if (edges) return;
    for (const char of data) if (this.#rx.length < 256) this.#rx.push({ char, at: time });
  }

  /** The bytes arrived by `time`, removed. */
  take(time: number): string {
    let n = 0;
    while (n < this.#rx.length && this.#rx[n]!.at <= time + 1e-12) n++;
    return this.#rx
      .splice(0, n)
      .map((r) => r.char)
      .join('');
  }

  clear(): void {
    this.#rx.length = 0;
  }

  /** Text out of the module's TX: to a C board through the hub, to a Python board as a message. */
  send(ctx: LogicContext, bus: BusHub | null, text: string, baud: number, time = ctx.time): void {
    if (text === '') return;
    if (this.port && bus) bus.send(this.port, text, time);
    ctx.serialSend?.('Serial', text, baud, time, true);
  }
}

// ---- nRF24L01 (#245) --------------------------------------------------------------

/** nRF24L01 registers and commands, as in its datasheet. */
const REG = {
  CONFIG: 0x00,
  EN_AA: 0x01,
  EN_RXADDR: 0x02,
  SETUP_AW: 0x03,
  SETUP_RETR: 0x04,
  RF_CH: 0x05,
  RF_SETUP: 0x06,
  STATUS: 0x07,
  OBSERVE_TX: 0x08,
  RPD: 0x09,
  RX_ADDR_P0: 0x0a,
  RX_ADDR_P1: 0x0b,
  TX_ADDR: 0x10,
  RX_PW_P0: 0x11,
  FIFO_STATUS: 0x17,
  DYNPD: 0x1c,
  FEATURE: 0x1d,
} as const;
export const NRF24_REG = REG;
export const NRF24_CMD = {
  R_RX_PL_WID: 0x60,
  R_RX_PAYLOAD: 0x61,
  W_TX_PAYLOAD: 0xa0,
  W_TX_PAYLOAD_NO_ACK: 0xb0,
  FLUSH_TX: 0xe1,
  FLUSH_RX: 0xe2,
  REUSE_TX_PL: 0xe3,
  ACTIVATE: 0x50,
  NOP: 0xff,
} as const;

const RX_DR = 0x40;
const TX_DS = 0x20;
const MAX_RT = 0x10;
const PWR_UP = 0x02;
const PRIM_RX = 0x01;
/** Payloads each FIFO holds. */
const FIFO_DEPTH = 3;

/**
 * An nRF24L01: its registers, its TX and RX FIFOs and its CE line. Each SPI
 * transaction (CSN LOW) is one command: its first byte, then its data; the
 * chip answers STATUS first, as the real one does. A payload goes on air
 * when CE is HIGH in transmit mode with the TX FIFO not empty; one arriving
 * while it listens fills the RX FIFO and sets RX_DR (IRQ LOW).
 */
export class Nrf24Chip {
  readonly regs = new Uint8Array(0x20);
  /** RX_ADDR_P0, RX_ADDR_P1 and TX_ADDR: five bytes each, LSB first. */
  readonly p0 = [0, 0, 0, 0, 0];
  readonly p1 = [0, 0, 0, 0, 0];
  readonly tx = [0, 0, 0, 0, 0];
  rxFifo: { pipe: number; data: number[]; at: number }[] = [];
  txFifo: { data: number[]; noAck: boolean }[] = [];
  /** When RX_DR was set (it reads set from then until cleared). */
  rxReadyAt: number | null = null;
  constructor() {
    this.reset();
  }

  reset(): void {
    this.regs.fill(0);
    this.regs[REG.CONFIG] = 0x08;
    this.regs[REG.EN_AA] = 0x3f;
    this.regs[REG.EN_RXADDR] = 0x03;
    this.regs[REG.SETUP_AW] = 0x03;
    this.regs[REG.SETUP_RETR] = 0x03;
    this.regs[REG.RF_CH] = 0x02;
    this.regs[REG.RF_SETUP] = 0x0e;
    this.regs[REG.STATUS] = 0x0e;
    this.regs[0x0c] = 0xc3;
    this.regs[0x0d] = 0xc4;
    this.regs[0x0e] = 0xc5;
    this.regs[0x0f] = 0xc6;
    this.p0.fill(0xe7);
    this.p1.fill(0xc2);
    this.tx.fill(0xe7);
    this.rxFifo = [];
    this.txFifo = [];
    this.rxReadyAt = null;
  }

  get addressWidth(): number {
    const aw = this.regs[REG.SETUP_AW]! & 3;
    return aw === 0 ? 5 : aw + 2;
  }

  get rate(): Nrf24Rate {
    const s = this.regs[REG.RF_SETUP]!;
    return s & 0x20 ? 250 : s & 0x08 ? 2000 : 1000;
  }

  get channel(): number {
    return this.regs[REG.RF_CH]! & 0x7f;
  }

  get poweredUp(): boolean {
    return (this.regs[REG.CONFIG]! & PWR_UP) !== 0;
  }

  get receiving(): boolean {
    return (this.regs[REG.CONFIG]! & PRIM_RX) !== 0;
  }

  dynamic(pipe: number): boolean {
    return (this.regs[REG.FEATURE]! & 0x04) !== 0 && (this.regs[REG.DYNPD]! & (1 << pipe)) !== 0;
  }

  /** A pipe's address (LSB first, the chip's address width). */
  pipeAddress(pipe: number): number[] {
    const w = this.addressWidth;
    if (pipe === 0) return this.p0.slice(0, w);
    if (pipe === 1) return this.p1.slice(0, w);
    return [this.regs[REG.RX_ADDR_P0 + pipe]!, ...this.p1.slice(1, w)];
  }

  status(time: number): number {
    const flags = this.regs[REG.STATUS]! & (TX_DS | MAX_RT);
    const ready = this.rxFifo.find((p) => p.at <= time + 1e-12);
    const rxDr = this.rxReadyAt !== null && time >= this.rxReadyAt - 1e-12 ? RX_DR : 0;
    const pipeNo = ready ? ready.pipe : 7;
    return flags | rxDr | (pipeNo << 1) | (this.txFifo.length >= FIFO_DEPTH ? 1 : 0);
  }

  /** Whether IRQ is LOW: a flag set and not masked in CONFIG. */
  irq(time: number): boolean {
    const s = this.status(time);
    const mask = this.regs[REG.CONFIG]! & 0x70;
    return (s & 0x70 & ~mask) !== 0;
  }

  #fifoStatus(time: number): number {
    const arrived = this.rxFifo.filter((p) => p.at <= time + 1e-12).length;
    return (
      (this.txFifo.length >= FIFO_DEPTH ? 0x20 : 0) |
      (this.txFifo.length === 0 ? 0x10 : 0) |
      (arrived >= FIFO_DEPTH ? 0x02 : 0) |
      (arrived === 0 ? 0x01 : 0)
    );
  }

  #readRegister(reg: number, count: number, time: number): number[] {
    if (reg === REG.RX_ADDR_P0) return this.p0.slice(0, Math.max(count, 1));
    if (reg === REG.RX_ADDR_P1) return this.p1.slice(0, Math.max(count, 1));
    if (reg === REG.TX_ADDR) return this.tx.slice(0, Math.max(count, 1));
    if (reg === REG.STATUS) return [this.status(time)];
    if (reg === REG.FIFO_STATUS) return [this.#fifoStatus(time)];
    return [this.regs[reg] ?? 0];
  }

  #writeRegister(reg: number, data: readonly number[], time: number): void {
    if (data.length === 0) return;
    const at = (address: number[]) => data.forEach((b, i) => i < 5 && (address[i] = b & 0xff));
    if (reg === REG.RX_ADDR_P0) return at(this.p0);
    if (reg === REG.RX_ADDR_P1) return at(this.p1);
    if (reg === REG.TX_ADDR) return at(this.tx);
    const v = data[0]! & 0xff;
    if (reg === REG.STATUS) {
      // Writing 1 to a flag clears it.
      if (v & RX_DR) {
        // Payloads still in the FIFO set it again when they arrive.
        const next = this.rxFifo.find((p) => p.at > time + 1e-12);
        this.rxReadyAt = next ? next.at : null;
      }
      this.regs[REG.STATUS] = this.regs[REG.STATUS]! & ~(v & (TX_DS | MAX_RT));
      return;
    }
    if (reg === REG.FIFO_STATUS || reg === REG.OBSERVE_TX || reg === REG.RPD) return;
    if (reg < 0x20) this.regs[reg] = v;
  }

  /** One SPI transaction: the bytes MISO sends back. */
  command(bytes: ArrayLike<number>, time: number): number[] {
    const out = new Array<number>(bytes.length).fill(0);
    if (bytes.length === 0) return out;
    const cmd = bytes[0]! & 0xff;
    out[0] = this.status(time);
    const data = Array.from(bytes).slice(1);
    if ((cmd & 0xe0) === 0x00) {
      const back = this.#readRegister(cmd & 0x1f, data.length, time);
      for (let i = 0; i < data.length; i++) out[i + 1] = back[i] ?? 0;
    } else if ((cmd & 0xe0) === 0x20) {
      this.#writeRegister(cmd & 0x1f, data, time);
    } else if (cmd === NRF24_CMD.R_RX_PAYLOAD) {
      const i = this.rxFifo.findIndex((p) => p.at <= time + 1e-12);
      if (i >= 0) {
        const p = this.rxFifo.splice(i, 1)[0]!;
        for (let k = 0; k < data.length; k++) out[k + 1] = p.data[k] ?? 0;
      }
    } else if (cmd === NRF24_CMD.R_RX_PL_WID) {
      const p = this.rxFifo.find((q) => q.at <= time + 1e-12);
      if (data.length > 0) out[1] = p ? p.data.length : 0;
    } else if (cmd === NRF24_CMD.W_TX_PAYLOAD || cmd === NRF24_CMD.W_TX_PAYLOAD_NO_ACK) {
      if (this.txFifo.length < FIFO_DEPTH)
        this.txFifo.push({
          data: data.slice(0, 32).map((b) => b & 0xff),
          noAck: cmd === NRF24_CMD.W_TX_PAYLOAD_NO_ACK,
        });
    } else if (cmd === NRF24_CMD.FLUSH_TX) {
      this.txFifo = [];
    } else if (cmd === NRF24_CMD.FLUSH_RX) {
      this.rxFifo = [];
    }
    return out;
  }

  /** What it listens for, when it does. */
  listening(ce: boolean): Nrf24Listening | null {
    if (!this.poweredUp || !this.receiving || !ce) return null;
    const pipes: { pipe: number; address: number[]; width: number }[] = [];
    for (let pipe = 0; pipe < 6; pipe++) {
      if ((this.regs[REG.EN_RXADDR]! & (1 << pipe)) === 0) continue;
      const width = this.dynamic(pipe) ? 0 : this.regs[REG.RX_PW_P0 + pipe]! & 0x3f;
      // A static pipe of width 0 isn't used.
      if (width === 0 && !this.dynamic(pipe)) continue;
      pipes.push({ pipe, address: this.pipeAddress(pipe), width });
    }
    return { channel: this.channel, rate: this.rate, pipes };
  }

  /** A payload arriving: false when the RX FIFO is full. */
  arrive(pipe: number, data: readonly number[], at: number): boolean {
    if (this.rxFifo.length >= FIFO_DEPTH) return false;
    this.rxFifo.push({ pipe, data: [...data], at });
    if (this.rxReadyAt === null) this.rxReadyAt = at;
    return true;
  }

  /** The time to give up after `SETUP_RETR`'s retries (s). */
  get retryTime(): number {
    const r = this.regs[REG.SETUP_RETR]!;
    return (((r >> 4) + 1) * 250e-6 + 130e-6) * (r & 0x0f);
  }

  /** Sent (TX_DS) or gave up (MAX_RT). */
  sent(ok: boolean): void {
    this.regs[REG.STATUS] = this.regs[REG.STATUS]! | (ok ? TX_DS : MAX_RT);
  }
}

/** The nRF24 module's block: the chip on the SPI bus, and its port in the Run's radio air. */
export function nrf24Radio(
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const chip = new Nrf24Chip();
  const component = element?.component ?? element?.id ?? '';
  const net = (name: string) => element?.inputs[name]?.node;
  const ceNet = net('ce');
  let ce = false;
  let sent = 0;
  let received = 0;
  let lost: RadioLoss | null = null;

  const port: Nrf24Port | null =
    element && bus
      ? {
          block: element.id,
          component,
          listening: () => chip.listening(ce),
          channel: () => (chip.poweredUp ? chip.channel : null),
          receive: (pipe, payload, time) => {
            const ok = chip.arrive(pipe, payload, time);
            if (ok) received += 1;
            return ok;
          },
        }
      : null;
  if (port && bus) bus.radio.addNrf24(port);

  /** The IRQ level last driven: its block is woken only when the flags change it. */
  let irqLow = false;
  const irqChanged = (time: number) => {
    if (!port || !bus || chip.irq(time) === irqLow) return;
    bus.radio.wake(port.block, time, 'irq');
  };

  /** Sends what is in the TX FIFO while CE is HIGH in transmit mode. */
  const transmit = (time: number) => {
    if (!port || !bus || !ce || !chip.poweredUp || chip.receiving) return;
    while (chip.txFifo.length > 0) {
      const { data, noAck } = chip.txFifo.shift()!;
      const loss = bus.radio.nrf24Send(
        port,
        chip.channel,
        chip.rate,
        chip.tx.slice(0, chip.addressWidth),
        data,
        time,
        chip.dynamic(0),
      );
      sent += 1;
      lost = loss;
      const acked = (chip.regs[REG.EN_AA]! & 1) !== 0 && !noAck;
      chip.sent(loss === null || !acked);
    }
    irqChanged(time);
  };

  const sck = net('sck');
  const mosi = net('mosi');
  if (element && bus && sck !== undefined && mosi !== undefined) {
    const miso = net('miso');
    const cs = net('csn');
    bus.addSpiDevice({
      block: element.id,
      component,
      sck,
      mosi,
      ...(miso !== undefined && { miso }),
      ...(cs !== undefined && { cs }),
      gnd: element.gnd,
      modes: [0],
      transfer(bytes, time, level) {
        const back = chip.command(bytes, time);
        if (ceNet !== undefined) ce = level(ceNet);
        transmit(time);
        irqChanged(time);
        return back;
      },
    });
  }

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        chip.reset();
        sent = 0;
        received = 0;
        lost = null;
      }
      const was = ce;
      ce = ctx.inputs.ce ?? false;
      if (ce && !was) transmit(ctx.time);
      irqLow = chip.irq(ctx.time);
      ctx.set('irq', irqLow ? 'low' : 'float');
    },
    report: () => ({
      radioListening: chip.listening(ce) !== null,
      radioChannel: chip.channel,
      radioSent: sent,
      radioReceived: received,
      ...(lost !== null && { radioLost: RADIO_LOSS_CODES[lost] }),
    }),
  };
}

// ---- HC-05 Bluetooth serial (#247) ----------------------------------------------

/** How often an HC-05 looks for its link (s), for its STATE Pin. */
const HC05_POLL = 0.25;

/**
 * An HC-05: in data mode (EN LOW at power-up) bytes into RXD go over its
 * Radio link and bytes from the link come out of TXD, at 9600 baud. With EN
 * HIGH at power-up it starts in AT command mode at 38400 baud and answers
 * `AT`, `AT+NAME`, `AT+ROLE`, `AT+UART`, `AT+PSWD`, `AT+VERSION` and more.
 * STATE is HIGH while linked.
 */
export function hc05Module(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
  // #285: the HC-06 and HM-10 share this machinery with their own profile.
  profile?: SerialRadioProfile,
): LogicModel {
  const component = element?.component ?? element?.id ?? '';
  let at = false;
  /** AT commands change these for the Run. */
  let name: string | null = null;
  let master: boolean | null = null;
  let dataBaud = HC05_DATA_BAUD;
  let line = '';
  let linked = false;
  let lost: RadioLoss | null = null;
  let generation = 0;
  /** #285: an HM-10's BRK held LOW. */
  let broken = false;
  /** Text from the link, waiting to go out of TXD. */
  const incoming: { text: string; at: number }[] = [];
  const baud = () => (profile ? profile.baud : at ? HC05_AT_BAUD : dataBaud);
  const uart = new ModuleUart(element, bus, baud);
  const names: readonly string[] = profile
    ? profile.names.map((n) => n.toUpperCase())
    : HC05_PAIR_NAMES;
  const nameNow = () => name ?? names[Math.round(params.pairName ?? 0)] ?? names[0] ?? '';
  const masterNow = () => master ?? (params.role ?? 0) === 1;

  const port: BluetoothPort | null =
    element && bus
      ? {
          block: element.id,
          component,
          name: nameNow,
          master: masterNow,
          phone: () => (params.phone ?? 0) !== 0,
          atMode: () => at || broken,
          ...(profile?.ble && { ble: () => true }),
          receive: (text, time) => incoming.push({ text, at: time }),
        }
      : null;
  if (port && bus) bus.radio.addBluetooth(port);

  const address = () => {
    let h = 0;
    for (const ch of component) h = (h * 31 + ch.charCodeAt(0)) & 0xffff;
    return `98d3:31:${h.toString(16).padStart(4, '0')}`;
  };

  /** One AT command line: the reply. */
  const command = (text: string): string => {
    const cmd = text.trim();
    const upper = cmd.toUpperCase();
    const ok = 'OK\r\n';
    if (upper === 'AT') return ok;
    const set = /^AT\+([A-Z]+)=(.*)$/i.exec(cmd);
    const ask = /^AT\+([A-Z]+)\??$/i.exec(cmd);
    if (set) {
      const key = set[1]!.toUpperCase();
      const value = set[2]!;
      switch (key) {
        case 'NAME':
          name = value;
          return ok;
        case 'ROLE':
          if (value !== '0' && value !== '1') return 'ERROR:(1D)\r\n';
          master = value === '1';
          return ok;
        case 'UART': {
          const b = Number(value.split(',')[0]);
          if (![4800, 9600, 19200, 38400, 57600, 115200].includes(b)) return 'ERROR:(1C)\r\n';
          dataBaud = b;
          return ok;
        }
        case 'PSWD':
        case 'PIN':
        case 'CMODE':
        case 'BIND':
        case 'CLASS':
          return ok;
        default:
          return 'ERROR:(0)\r\n';
      }
    }
    if (ask) {
      switch (ask[1]!.toUpperCase()) {
        case 'NAME':
          return `+NAME:${nameNow()}\r\n${ok}`;
        case 'ROLE':
          return `+ROLE:${masterNow() ? 1 : 0}\r\n${ok}`;
        case 'UART':
          return `+UART:${dataBaud},0,0\r\n${ok}`;
        case 'PSWD':
        case 'PIN':
          return `+PSWD:1234\r\n${ok}`;
        case 'VERSION':
          return `+VERSION:2.0-20100601\r\n${ok}`;
        case 'ADDR':
          return `+ADDR:${address()}\r\n${ok}`;
        case 'STATE':
          return `+STATE:${at ? 'INITIALIZED' : linked ? 'CONNECTED' : 'PAIRABLE'}\r\n${ok}`;
        case 'RESET':
        case 'ORGL':
          if (ask[1]!.toUpperCase() === 'ORGL') {
            name = null;
            master = null;
            dataBaud = HC05_DATA_BAUD;
          }
          return ok;
        default:
          return 'ERROR:(0)\r\n';
      }
    }
    return 'ERROR:(0)\r\n';
  };

  /** Bytes the board sent: AT commands, or text over the link. */
  const handle = (ctx: LogicContext) => {
    const text = uart.take(ctx.time);
    if (text === '' || !port || !bus) return;
    if (at) {
      line += text;
      let end: number;
      while ((end = line.indexOf('\n')) >= 0) {
        const one = line.slice(0, end);
        line = line.slice(end + 1);
        uart.send(ctx, bus, command(one), HC05_AT_BAUD);
      }
      if (line.length > 64) line = '';
      return;
    }
    // #285: an HC-06 or HM-10 takes AT commands, sent with no line ending, while not linked.
    if (profile && !linked && text.trimStart().toUpperCase().startsWith('AT')) {
      const r = profile.atReply(text.replace(/[\r\n]+$/, '').trim(), {
        name: nameNow(),
        role: masterNow() ? 1 : 0,
        address: address().replace(/:/g, '').toUpperCase(),
      });
      if (r.name !== undefined) name = r.name;
      if (r.role !== undefined) master = r.role === 1;
      if (r.defaults) {
        name = null;
        master = null;
      }
      if (r.reply !== '') uart.send(ctx, bus, r.reply, profile.baud);
      return;
    }
    lost = bus.radio.bluetoothSend(port, text, ctx.time);
  };

  const refresh = (ctx: LogicContext) => {
    const peer = port && bus ? bus.radio.bluetoothPeer(port) : 'noReceiver';
    linked = typeof peer !== 'string' || peer === 'phone';
    ctx.drive('state', linked);
  };

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        // EN (KEY) HIGH as power arrives: AT command mode (an HC-06 or HM-10 has no EN).
        at = profile ? false : (ctx.inputs.en ?? false);
        broken = profile?.breakPin === true && ctx.inputs.brk === false;
        name = null;
        master = null;
        dataBaud = HC05_DATA_BAUD;
        line = '';
        lost = null;
        incoming.length = 0;
        uart.clear();
        generation += 1;
        ctx.drive('txd', true);
        refresh(ctx);
        ctx.wake(ctx.time + HC05_POLL, `poll:${generation}`);
        return;
      }
      if (cause.type === 'wake' && cause.tag === `poll:${generation}`) {
        refresh(ctx);
        ctx.wake(ctx.time + HC05_POLL, `poll:${generation}`);
      }
      if (cause.type === 'params') refresh(ctx);
      // #285: an HM-10's BRK changing drops (or allows) the link at once.
      if (cause.type === 'inputs' && profile?.breakPin) {
        broken = ctx.inputs.brk === false;
        refresh(ctx);
      }
      // Bytes from the board, once they have all arrived (`uart:0` from the hub, `serial` from the engine).
      if (cause.type === 'wake' && (cause.tag === 'uart:0' || cause.tag === 'serial')) handle(ctx);
      // Text from the link goes out of TXD to the board.
      while (incoming.length > 0 && incoming[0]!.at <= ctx.time + 1e-12) {
        const { text } = incoming.shift()!;
        if (!at) uart.send(ctx, bus, text, dataBaud);
      }
    },
    serialReceive(_port, data, time, edges) {
      uart.fromEngine(data, time, edges ?? false);
    },
    /** Text typed into the pretend phone's terminal for this module (#247). */
    serialInput(text, time) {
      if (port && bus) bus.radio.phoneSend(port, text, time);
    },
    report: (time) => ({
      atMode: at,
      linked,
      // Its LED: fast blinks looking for a link, a slow one in AT mode, a double blink linked.
      ledOn: at
        ? time % 2 < 1
        : linked
          ? time % 2 < 0.1 || (time % 2 > 0.2 && time % 2 < 0.3)
          : time % 0.2 < 0.1,
      ...(lost !== null && { radioLost: RADIO_LOSS_CODES[lost] }),
    }),
  };
}

// ---- DFPlayer Mini (#247) ---------------------------------------------------------

/** The tracks on the DFPlayer's card: the sound library's scores (ADR-0058), 0001.mp3 first. */
export const DFPLAYER_TRACKS: readonly Score[] = SCORES;

/** A track's tempo (beats a minute): the tunes at 120, chimes at 100, the sounds at 60. */
export function trackTempo(score: Score): number {
  const i = SCORES.indexOf(score);
  if (i <= 4 || score.id === 'arpeggio' || score.id === 'bassline' || score.id === 'steps')
    return 120;
  if (score.id === 'dingDong' || score.id === 'westminster') return 100;
  return 60;
}

/** A track's length (s). */
export const trackSeconds = (score: Score): number =>
  (score.notes.reduce((s, n) => s + n.beats, 0) * 60) / trackTempo(score);

/** How long the player takes to start up and read its card (s). */
export const DFPLAYER_START = 0.5;
/** Its volume when it starts (0–30). */
export const DFPLAYER_VOLUME = 25;

/** A DFPlayer frame: 7E FF 06 cmd feedback paramH paramL checksumH checksumL EF. */
export function dfplayerFrame(cmd: number, param = 0, feedback = false): number[] {
  const body = [0xff, 0x06, cmd & 0xff, feedback ? 1 : 0, (param >> 8) & 0xff, param & 0xff];
  const sum = -body.reduce((a, b) => a + b, 0) & 0xffff;
  return [0x7e, ...body, (sum >> 8) & 0xff, sum & 0xff, 0xef];
}

/** Frames in a byte stream (with or without the checksum), and what is left. */
export function parseDfplayerFrames(bytes: number[]): {
  frames: { cmd: number; feedback: boolean; param: number }[];
  rest: number[];
} {
  const frames: { cmd: number; feedback: boolean; param: number }[] = [];
  let i = 0;
  for (;;) {
    while (i < bytes.length && bytes[i] !== 0x7e) i++;
    if (i + 8 > bytes.length) break;
    const f = bytes.slice(i, i + 10);
    // With the checksum the end byte is the tenth; without it, the eighth.
    const end = f[9] === 0xef ? 10 : f[7] === 0xef ? 8 : 0;
    if (end === 0) {
      if (i + 10 > bytes.length) break;
      i++;
      continue;
    }
    frames.push({ cmd: f[3]!, feedback: f[4] === 1, param: (f[5]! << 8) | f[6]! });
    i += end;
  }
  return { frames, rest: bytes.slice(i) };
}

/** The DFPlayer's commands and replies this model knows. */
export const DFPLAYER_CMD = {
  NEXT: 0x01,
  PREVIOUS: 0x02,
  PLAY: 0x03,
  VOLUME_UP: 0x04,
  VOLUME_DOWN: 0x05,
  VOLUME: 0x06,
  EQ: 0x07,
  LOOP: 0x08,
  OUTPUT_DEVICE: 0x09,
  SLEEP: 0x0a,
  WAKE: 0x0b,
  RESET: 0x0c,
  START: 0x0d,
  PAUSE: 0x0e,
  PLAY_FOLDER: 0x0f,
  LOOP_ALL: 0x11,
  PLAY_MP3_FOLDER: 0x12,
  STOP: 0x16,
  RANDOM: 0x18,
  LOOP_CURRENT: 0x19,
  DAC: 0x1a,
  FINISHED: 0x3d,
  ONLINE: 0x3f,
  ERROR: 0x40,
  ACK: 0x41,
  STATE: 0x42,
  READ_VOLUME: 0x43,
  READ_EQ: 0x44,
  FILE_COUNT: 0x48,
  CURRENT_FILE: 0x4c,
} as const;

/**
 * A DFPlayer Mini: frames on RX play the card's tracks; its amplifier drives
 * SPK_1 (and the DAC outputs) with the track's notes as a square wave, so a
 * speaker across SPK_1 and SPK_2 sounds (ADR-0058, ADR-0042). BUSY is LOW
 * while a track plays. It answers queries and, when asked, acknowledges.
 */
export function dfplayer(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const uart = new ModuleUart(element, bus, () => DFPLAYER_BAUD);
  let bytes: number[] = [];
  let track = 0;
  let state: 'stopped' | 'playing' | 'paused' = 'stopped';
  /** When the current play started (the track's time 0), and where a pause left it. */
  let start = 0;
  let pausedAt = 0;
  let volume = DFPLAYER_VOLUME;
  let loopTrack = false;
  let loopAll = false;
  let ready = false;
  let generation = 0;
  let high = false;
  let plays = 0;
  let errors = 0;
  const card = () => (params.card ?? 1) !== 0;
  const count = DFPLAYER_TRACKS.length;
  const scoreOf = (n: number) => DFPLAYER_TRACKS[n - 1];

  const reply = (ctx: LogicContext, cmd: number, param = 0) =>
    uart.send(ctx, bus, String.fromCharCode(...dfplayerFrame(cmd, param)), DFPLAYER_BAUD);

  /** Drives the speaker for the note sounding now, and wakes at its next edge. */
  const sound = (ctx: LogicContext) => {
    const score = scoreOf(track);
    if (state !== 'playing' || !score) {
      high = false;
      ctx.drive('spk1', false);
      ctx.drive('dacL', false);
      ctx.drive('dacR', false);
      return;
    }
    const tempo = trackTempo(score);
    const t = ctx.time - start;
    const length = trackSeconds(score);
    if (t >= length - 1e-9) {
      finish(ctx);
      return;
    }
    const note = scoreAt(score, t, tempo, 0, false);
    if (note.hz <= 0 || volume <= 0) {
      high = false;
      ctx.drive('spk1', false);
      ctx.drive('dacL', false);
      ctx.drive('dacR', false);
      ctx.wake(Math.min(start + length, ctx.time + 60 / tempo / 16), `edge:${generation}`);
      return;
    }
    high = !high;
    ctx.drive('spk1', high);
    ctx.drive('dacL', high);
    ctx.drive('dacR', high);
    ctx.wake(Math.min(start + length, ctx.time + 1 / (2 * note.hz)), `edge:${generation}`);
  };

  const play = (ctx: LogicContext, n: number) => {
    if (!card()) {
      errors += 1;
      reply(ctx, DFPLAYER_CMD.ERROR, 1);
      return;
    }
    if (n < 1 || n > count) {
      errors += 1;
      reply(ctx, DFPLAYER_CMD.ERROR, 5);
      return;
    }
    track = n;
    state = 'playing';
    start = ctx.time;
    plays += 1;
    generation += 1;
    ctx.drive('busy', false);
    sound(ctx);
  };

  const stop = (ctx: LogicContext) => {
    state = 'stopped';
    generation += 1;
    ctx.drive('busy', true);
    sound(ctx);
  };

  const finish = (ctx: LogicContext) => {
    const done = track;
    reply(ctx, DFPLAYER_CMD.FINISHED, done);
    if (loopTrack) return play(ctx, done);
    if (loopAll) return play(ctx, (done % count) + 1);
    stop(ctx);
  };

  const run = (ctx: LogicContext, cmd: number, param: number, feedback: boolean) => {
    if (feedback) reply(ctx, DFPLAYER_CMD.ACK);
    switch (cmd) {
      case DFPLAYER_CMD.NEXT:
        return play(ctx, (track % count) + 1);
      case DFPLAYER_CMD.PREVIOUS:
        return play(ctx, track <= 1 ? count : track - 1);
      case DFPLAYER_CMD.PLAY:
      case DFPLAYER_CMD.PLAY_MP3_FOLDER:
        loopTrack = false;
        return play(ctx, param);
      case DFPLAYER_CMD.PLAY_FOLDER:
        return play(ctx, param & 0xff);
      case DFPLAYER_CMD.LOOP:
        loopTrack = true;
        return play(ctx, param);
      case DFPLAYER_CMD.VOLUME_UP:
        volume = Math.min(30, volume + 1);
        return;
      case DFPLAYER_CMD.VOLUME_DOWN:
        volume = Math.max(0, volume - 1);
        return;
      case DFPLAYER_CMD.VOLUME:
        volume = Math.max(0, Math.min(30, param));
        return;
      case DFPLAYER_CMD.START:
        if (state === 'paused') {
          state = 'playing';
          start = ctx.time - pausedAt;
          generation += 1;
          ctx.drive('busy', false);
          sound(ctx);
        } else if (state === 'stopped' && track > 0) play(ctx, track);
        return;
      case DFPLAYER_CMD.PAUSE:
        if (state !== 'playing') return;
        state = 'paused';
        pausedAt = ctx.time - start;
        generation += 1;
        ctx.drive('busy', true);
        sound(ctx);
        return;
      case DFPLAYER_CMD.STOP:
        return stop(ctx);
      case DFPLAYER_CMD.LOOP_ALL:
        loopAll = param === 1;
        if (loopAll && state !== 'playing') play(ctx, track || 1);
        return;
      case DFPLAYER_CMD.LOOP_CURRENT:
        loopTrack = param === 0;
        return;
      case DFPLAYER_CMD.RANDOM:
        loopAll = true;
        return play(ctx, 1 + (((ctx.time * 7919) % count) | 0));
      case DFPLAYER_CMD.RESET:
        ready = false;
        stop(ctx);
        volume = DFPLAYER_VOLUME;
        ctx.wake(ctx.time + DFPLAYER_START, `ready:${generation}`);
        return;
      case DFPLAYER_CMD.ONLINE:
        // micropython-dfplayermini's start-up query.
        if (card()) reply(ctx, DFPLAYER_CMD.ONLINE, 2);
        else reply(ctx, DFPLAYER_CMD.ERROR, 1);
        return;
      case DFPLAYER_CMD.STATE:
        return reply(ctx, DFPLAYER_CMD.STATE, state === 'playing' ? 1 : state === 'paused' ? 2 : 0);
      case DFPLAYER_CMD.READ_VOLUME:
        return reply(ctx, DFPLAYER_CMD.READ_VOLUME, volume);
      case DFPLAYER_CMD.READ_EQ:
        return reply(ctx, DFPLAYER_CMD.READ_EQ, 0);
      case DFPLAYER_CMD.FILE_COUNT:
        return card() ? reply(ctx, DFPLAYER_CMD.FILE_COUNT, count) : reply(ctx, 0x40, 1);
      case DFPLAYER_CMD.CURRENT_FILE:
        return reply(ctx, DFPLAYER_CMD.CURRENT_FILE, track);
      default:
        return;
    }
  };

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        bytes = [];
        uart.clear();
        track = 0;
        volume = DFPLAYER_VOLUME;
        loopTrack = false;
        loopAll = false;
        plays = 0;
        errors = 0;
        ready = false;
        state = 'stopped';
        generation += 1;
        ctx.drive('tx', true);
        ctx.drive('busy', true);
        ctx.drive('spk2', false);
        sound(ctx);
        ctx.wake(ctx.time + DFPLAYER_START, `ready:${generation}`);
        return;
      }
      if (cause.type === 'wake') {
        if (cause.tag === `ready:${generation}`) {
          ready = true;
          // The card is read: online (2, the SD card), or an error with no card.
          if (card()) reply(ctx, DFPLAYER_CMD.ONLINE, 2);
          else reply(ctx, DFPLAYER_CMD.ERROR, 1);
        }
        if (cause.tag === `edge:${generation}`) sound(ctx);
      }
      if (cause.type === 'inputs') {
        // A button from IO_2 (or IO_1) to GND plays the next (or previous) track.
        if (ctx.previous.io2 && !ctx.inputs.io2) run(ctx, DFPLAYER_CMD.NEXT, 0, false);
        if (ctx.previous.io1 && !ctx.inputs.io1) run(ctx, DFPLAYER_CMD.PREVIOUS, 0, false);
      }
      const text = uart.take(ctx.time);
      if (text === '') return;
      bytes.push(...Array.from(text, (c) => c.charCodeAt(0) & 0xff));
      const { frames, rest } = parseDfplayerFrames(bytes);
      bytes = rest.slice(-32);
      // Commands sent before the card is read are lost, as on the real player.
      if (!ready) return;
      for (const f of frames) run(ctx, f.cmd, f.param, f.feedback);
    },
    serialReceive(_port, data, time, edges) {
      uart.fromEngine(data, time, edges ?? false);
    },
    report: () => ({
      playing: state === 'playing',
      paused: state === 'paused',
      track,
      volume,
      plays,
      ...(errors > 0 && { playerErrors: errors }),
    }),
  };
}
