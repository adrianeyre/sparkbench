import {
  EM4100_IDS,
  PN532_ADDRESS,
  PN532_BAUD,
  PRETEND_PHONE_NUMBER,
  PRETEND_STATIONS,
  RDM6300_BAUD,
  RFID_TAGS,
  RFID_UIDS,
  SIM800L_BAUD,
  SIM800L_BURST,
  SIM800L_MIN_VOLTS,
  SIM_CARD_NUMBER,
  TEA5767_ADDRESS,
  type DigitalBlockElement,
  type StimulusValue,
} from '../model';
import { reverseBits, type BusHub, type UartPort } from './bus';
import { CanController, canFrame, type CanFilter, type CanFrame, type CanMode } from './can';
import { DEFAULT_RUN_CLOCK, calendarOf, type RunClock } from './run-clock';
import type { LogicContext, LogicModel } from './logic';
import { STATION_PHONE as PHONE, type RadioStation } from './radio-stations';

/**
 * Wired and network comms (#286): the devices' side of the MCP2515 CAN
 * controller, the W5500 Ethernet controller, the SIM800L GSM modem, the
 * PN532 NFC controller, the RDM6300 125 kHz reader and the TEA5767 FM radio.
 * (The MAX485 module is the `rs485Transceiver` block of #270.) Each is a
 * register- or command-level device on the Run's bus hub (ADR-0063,
 * ADR-0082, ADR-0100), so the libraries (`wired-comms-libraries.ts`) reach
 * them byte by byte, as the real Arduino and MicroPython drivers do, and
 * every wiring mistake the hub knows loses the message.
 */

type Stimuli = Readonly<Record<string, StimulusValue>>;
type Params = Readonly<Record<string, number>>;

const num = (stimuli: Stimuli, name: string, fallback: number) => {
  const v = stimuli[name];
  return typeof v === 'number' ? v : fallback;
};
const netOf = (element: DigitalBlockElement | undefined, input: string) =>
  element?.inputs[input]?.node;
const latin1 = (bytes: readonly number[]) => String.fromCharCode(...bytes.map((b) => b & 0xff));
const bytesOf = (text: string) => Array.from(text, (c) => c.charCodeAt(0) & 0xff);
const hex2 = (n: number) => (n & 0xff).toString(16).toUpperCase().padStart(2, '0');

// ---- MCP2515 CAN controller --------------------------------------------------------------

/** MCP2515 SPI instructions, registers and bits (datasheet DS20001801, §11 and §12). */
export const MCP = {
  RESET: 0xc0,
  READ: 0x03,
  WRITE: 0x02,
  BIT_MODIFY: 0x05,
  READ_STATUS: 0xa0,
  RX_STATUS: 0xb0,
  LOAD_TX: 0x40,
  RTS: 0x80,
  READ_RX: 0x90,
  CANSTAT: 0x0e,
  CANCTRL: 0x0f,
  TEC: 0x1c,
  REC: 0x1d,
  CNF3: 0x28,
  CNF2: 0x29,
  CNF1: 0x2a,
  CANINTE: 0x2b,
  CANINTF: 0x2c,
  EFLG: 0x2d,
  TXB0CTRL: 0x30,
  RXB0CTRL: 0x60,
  RXB1CTRL: 0x70,
  /** Filters 0–5 and masks 0–1, each four registers (SIDH, SIDL, EID8, EID0). */
  RXF: [0x00, 0x04, 0x08, 0x10, 0x14, 0x18],
  RXM: [0x20, 0x24],
  RX0IF: 0x01,
  RX1IF: 0x02,
  TX0IF: 0x04,
  ERRIF: 0x20,
  TXREQ: 0x08,
  TXERR: 0x10,
  /** RXBnCTRL RXM bits: 11 takes every frame, ignoring masks and filters. */
  RXM_ANY: 0x60,
  /** RXB0CTRL BUKT: a frame for a full RXB0 rolls over into RXB1. */
  BUKT: 0x04,
  /** EFLG: RX0OVR and RX1OVR. */
  RX0OVR: 0x40,
  RX1OVR: 0x80,
  MODE_NORMAL: 0x00,
  MODE_SLEEP: 0x20,
  MODE_LOOPBACK: 0x40,
  MODE_LISTEN: 0x60,
  MODE_CONFIG: 0x80,
  /** CANCTRL OSM: one-shot mode, no retries. */
  OSM: 0x08,
} as const;

/** A frame's four ID registers (SIDH, SIDL, EID8, EID0), as the MCP2515 lays them out. */
export function mcpIdBytes(id: number, extended: boolean): number[] {
  if (!extended) return [(id >> 3) & 0xff, (id & 0x07) << 5, 0, 0];
  const sid = (id >>> 18) & 0x7ff;
  const eid = id & 0x3ffff;
  return [
    (sid >> 3) & 0xff,
    ((sid & 0x07) << 5) | 0x08 | ((eid >> 16) & 0x03),
    (eid >> 8) & 0xff,
    eid & 0xff,
  ];
}

/** The ID and kind from four ID registers. */
export function mcpIdOf(b: readonly number[]): { id: number; extended: boolean } {
  const sid = ((b[0] ?? 0) << 3) | ((b[1] ?? 0) >> 5);
  const extended = ((b[1] ?? 0) & 0x08) !== 0;
  if (!extended) return { id: sid, extended };
  const eid = (((b[1] ?? 0) & 0x03) << 16) | ((b[2] ?? 0) << 8) | (b[3] ?? 0);
  return { id: ((sid << 18) | eid) >>> 0, extended };
}

/** The bit rate CNF1–CNF3 give with a crystal of `fosc` Hz (bits a second). */
export function mcpBitrate(cnf1: number, cnf2: number, cnf3: number, fosc: number): number {
  const brp = cnf1 & 0x3f;
  const prseg = (cnf2 & 0x07) + 1;
  const ph1 = ((cnf2 >> 3) & 0x07) + 1;
  const ph2 = (cnf2 & 0x80) !== 0 ? (cnf3 & 0x07) + 1 : Math.max(2, ph1);
  const tq = (2 * (brp + 1)) / fosc;
  return Math.round(1 / ((1 + prseg + ph1 + ph2) * tq));
}

/**
 * An MCP2515 CAN controller (#286): its registers and SPI instructions, with
 * a `CanController` on the bus hub's CAN bus for its CANH and CANL. Leaving
 * configuration mode starts the controller at the bit rate CNF1–CNF3 give
 * with the module's own crystal (so a Program that says 16 MHz for an 8 MHz
 * crystal runs at half the rate it meant). A request to send (RTS, or TXREQ
 * set) sends that buffer's frame; frames that arrive fill RXB0 then RXB1. INT
 * goes LOW while an enabled flag in CANINTF is set.
 */
export function mcp2515Chip(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const fosc = params.crystal ?? 8_000_000;
  const regs = new Array<number>(128).fill(0);
  const id = element?.id ?? '';
  const component = element?.component ?? id;
  let ctxRef: LogicContext | null = null;
  let controller: CanController | null = null;
  /** The TX buffer whose frame is on the bus now, and those waiting for it. */
  let sending: number | null = null;
  let waiting: number[] = [];

  const canh = netOf(element, 'canh');
  const canl = netOf(element, 'canl');
  if (element && bus && canh !== undefined && canl !== undefined)
    controller = new CanController(
      bus.can,
      { block: id, component, canh, canl, gnd: element.gnd, wake: true },
      // The chip's two buffers are its queue; the controller only hands frames over.
      { rxCapacity: 64 },
    );

  const reset = () => {
    regs.fill(0);
    regs[MCP.CANCTRL] = 0x87;
    regs[MCP.CANSTAT] = 0x80;
    sending = null;
    waiting = [];
    controller?.reset();
  };
  reset();

  const mode = () => regs[MCP.CANSTAT]! & 0xe0;

  /** The filters of RXB0 (`which` 0, masks 0 and filters 0–1) or RXB1 (mask 1, filters 2–5). */
  const filtersOf = (which: 0 | 1): CanFilter[] | null => {
    const ctrl = regs[which === 0 ? MCP.RXB0CTRL : MCP.RXB1CTRL]!;
    if ((ctrl & MCP.RXM_ANY) === MCP.RXM_ANY) return null;
    const m = mcpIdOf(regs.slice(MCP.RXM[which]!, MCP.RXM[which]! + 4));
    const filters = which === 0 ? [0, 1] : [2, 3, 4, 5];
    return filters.map((f) => {
      const at = MCP.RXF[f]!;
      const x = mcpIdOf(regs.slice(at, at + 4));
      // A standard filter's mask is its SID part; an extended one's the whole 29 bits.
      const mask = x.extended ? m.id : (m.extended ? m.id >>> 18 : m.id) & 0x7ff;
      return { id: x.id, mask, extended: x.extended };
    });
  };
  const keeps = (filters: CanFilter[] | null, frame: CanFrame) =>
    filters === null ||
    filters.some(
      (f) =>
        (f.extended === undefined || f.extended === frame.extended) &&
        ((frame.id ^ f.id) & f.mask) === 0,
    );

  /** Starts the controller for the mode now in CANSTAT. */
  const applyMode = (time: number) => {
    if (!controller) return;
    const m = mode();
    if (m === MCP.MODE_CONFIG || m === MCP.MODE_SLEEP) {
      controller.end(time);
      return;
    }
    const rate = mcpBitrate(regs[MCP.CNF1]!, regs[MCP.CNF2]!, regs[MCP.CNF3]!, fosc);
    if (controller.bitrate !== rate) controller.begin(rate, time);
    const f0 = filtersOf(0);
    const f1 = filtersOf(1);
    controller.setFilters(f0 === null || f1 === null ? [] : [...f0, ...f1]);
    const canMode: CanMode =
      m === MCP.MODE_LOOPBACK ? 'loopback' : m === MCP.MODE_LISTEN ? 'listenOnly' : 'normal';
    controller.setMode(canMode, time);
  };

  const frameOf = (buffer: number): CanFrame => {
    const at = MCP.TXB0CTRL + buffer * 0x10;
    const { id: fid, extended } = mcpIdOf(regs.slice(at + 1, at + 5));
    const dlcReg = regs[at + 5]!;
    const dlc = Math.min(8, dlcReg & 0x0f);
    const remote = (dlcReg & 0x40) !== 0;
    return canFrame(fid, regs.slice(at + 6, at + 6 + dlc), { extended, remote, dlc });
  };

  /** Moves the bus on: a finished send's flags, the next send, and frames that have come. */
  const service = (time: number) => {
    if (!controller) return;
    if (sending !== null) {
      const status = controller.txStatus(time);
      if (status === 'sent' || status === 'failed') {
        const ctrl = MCP.TXB0CTRL + sending * 0x10;
        regs[ctrl]! &= ~MCP.TXREQ;
        if (status === 'sent') regs[MCP.CANINTF]! |= MCP.TX0IF << sending;
        else {
          regs[ctrl]! |= MCP.TXERR;
          regs[MCP.CANINTF]! |= MCP.ERRIF;
        }
        sending = null;
      }
    }
    while (sending === null && waiting.length > 0) {
      const next = waiting.shift()!;
      if (controller.send(frameOf(next), time)) sending = next;
      else {
        // Not started, or listening only: the request stays as it was, unsent.
        regs[MCP.TXB0CTRL + next * 0x10]! &= ~MCP.TXREQ;
        regs[MCP.TXB0CTRL + next * 0x10]! |= MCP.TXERR;
      }
    }
    const f0 = filtersOf(0);
    while (controller.available(time) > 0) {
      const frame = controller.read(time)!;
      const to0 = keeps(f0, frame);
      const rx0Full = (regs[MCP.CANINTF]! & MCP.RX0IF) !== 0;
      const rx1Full = (regs[MCP.CANINTF]! & MCP.RX1IF) !== 0;
      const rollover = (regs[MCP.RXB0CTRL]! & MCP.BUKT) !== 0;
      let buffer: 0 | 1 | null = null;
      if (to0 && !rx0Full) buffer = 0;
      else if ((!to0 || rollover) && !rx1Full) buffer = 1;
      if (buffer === null) {
        regs[MCP.EFLG]! |= to0 && !rollover ? MCP.RX0OVR : MCP.RX1OVR;
        regs[MCP.CANINTF]! |= MCP.ERRIF;
        continue;
      }
      const at = buffer === 0 ? MCP.RXB0CTRL : MCP.RXB1CTRL;
      const idBytes = mcpIdBytes(frame.id, frame.extended);
      // A standard remote request shows in SIDL's SRR bit; an extended one in DLC's RTR.
      if (frame.remote && !frame.extended) idBytes[1]! |= 0x10;
      idBytes.forEach((b, i) => (regs[at + 1 + i] = b));
      const dlc = frame.remote ? (frame.dlc ?? 0) : frame.data.length;
      regs[at + 5] = dlc | (frame.remote && frame.extended ? 0x40 : 0);
      for (let i = 0; i < 8; i++) regs[at + 6 + i] = frame.data[i] ?? 0;
      regs[MCP.CANINTF]! |= buffer === 0 ? MCP.RX0IF : MCP.RX1IF;
    }
    regs[MCP.TEC] = Math.min(255, controller.tec);
    regs[MCP.REC] = Math.min(255, controller.rec);
  };

  const requestSend = (buffer: number) => {
    const ctrl = MCP.TXB0CTRL + buffer * 0x10;
    if (mode() === MCP.MODE_CONFIG || mode() === MCP.MODE_SLEEP) return;
    regs[ctrl] = (regs[ctrl]! | MCP.TXREQ) & ~MCP.TXERR;
    if (sending !== buffer && !waiting.includes(buffer)) waiting.push(buffer);
  };

  const write = (address: number, value: number, time: number) => {
    const a = address & 0x7f;
    if ((a & 0x0f) === MCP.CANCTRL) {
      regs[MCP.CANCTRL] = value & 0xff;
      // The new mode takes effect at once (the chip waits for a quiet bus).
      regs[MCP.CANSTAT] = (regs[MCP.CANSTAT]! & 0x1f) | (value & 0xe0);
      applyMode(time);
      return;
    }
    if ((a & 0x0f) === MCP.CANSTAT) return;
    if (a === MCP.TEC || a === MCP.REC) return;
    // CNF and the filters and masks can only be written in configuration mode.
    const configOnly = a < 0x30 && a !== MCP.CANINTE && a !== MCP.CANINTF && a !== MCP.EFLG;
    if (configOnly && mode() !== MCP.MODE_CONFIG) return;
    if (a === MCP.TXB0CTRL || a === MCP.TXB0CTRL + 0x10 || a === MCP.TXB0CTRL + 0x20) {
      const buffer = (a - MCP.TXB0CTRL) / 0x10;
      const wasRequested = (regs[a]! & MCP.TXREQ) !== 0;
      regs[a] = (regs[a]! & ~0x0b) | (value & 0x0b);
      if ((value & MCP.TXREQ) !== 0 && !wasRequested) requestSend(buffer);
      if ((value & MCP.TXREQ) === 0 && wasRequested) {
        waiting = waiting.filter((b) => b !== buffer);
      }
      return;
    }
    regs[a] = value & 0xff;
  };

  const readStatus = () => {
    const f = regs[MCP.CANINTF]!;
    const tx = (b: number) => (regs[MCP.TXB0CTRL + b * 0x10]! & MCP.TXREQ) !== 0;
    return (
      (f & MCP.RX0IF ? 0x01 : 0) |
      (f & MCP.RX1IF ? 0x02 : 0) |
      (tx(0) ? 0x04 : 0) |
      (f & 0x04 ? 0x08 : 0) |
      (tx(1) ? 0x10 : 0) |
      (f & 0x08 ? 0x20 : 0) |
      (tx(2) ? 0x40 : 0) |
      (f & 0x10 ? 0x80 : 0)
    );
  };

  const drive = () => {
    if (!ctxRef) return;
    ctxRef.drive('int', (regs[MCP.CANINTF]! & regs[MCP.CANINTE]!) === 0);
  };

  if (element && bus) {
    const sck = netOf(element, 'sck');
    const mosi = netOf(element, 'mosi');
    if (sck !== undefined && mosi !== undefined) {
      const miso = netOf(element, 'miso');
      const cs = netOf(element, 'cs');
      bus.addSpiDevice({
        block: id,
        component,
        sck,
        mosi,
        ...(miso !== undefined && { miso }),
        ...(cs !== undefined && { cs }),
        gnd: element.gnd,
        modes: [0, 3],
        transfer(bytes, time) {
          const reply = new Array<number>(bytes.length).fill(0);
          if (bytes.length === 0) return reply;
          service(time);
          const op = bytes[0]!;
          if (op === MCP.RESET) reset();
          else if (op === MCP.READ) {
            let a = bytes[1] ?? 0;
            for (let i = 2; i < bytes.length; i++) reply[i] = regs[a++ & 0x7f]!;
          } else if (op === MCP.WRITE) {
            let a = bytes[1] ?? 0;
            for (let i = 2; i < bytes.length; i++) write(a++, bytes[i]!, time);
          } else if (op === MCP.BIT_MODIFY && bytes.length >= 4) {
            const a = bytes[1]! & 0x7f;
            const mask = bytes[2]!;
            write(a, (regs[a]! & ~mask) | (bytes[3]! & mask), time);
          } else if (op === MCP.READ_STATUS) {
            for (let i = 1; i < bytes.length; i++) reply[i] = readStatus();
          } else if (op === MCP.RX_STATUS) {
            const f = regs[MCP.CANINTF]!;
            const which = (f & 3) === 3 ? 0xc0 : f & MCP.RX0IF ? 0x40 : f & MCP.RX1IF ? 0x80 : 0;
            for (let i = 1; i < bytes.length; i++) reply[i] = which;
          } else if ((op & 0xf8) === MCP.LOAD_TX) {
            // 0x40 TXB0 from SIDH, 0x41 TXB0 from D0, 0x42 TXB1 SIDH … 0x45 TXB2 D0.
            const buffer = (op & 0x06) >> 1;
            let a = MCP.TXB0CTRL + buffer * 0x10 + (op & 0x01 ? 6 : 1);
            for (let i = 1; i < bytes.length; i++) regs[a++] = bytes[i]! & 0xff;
          } else if ((op & 0xf8) === MCP.RTS) {
            for (let b = 0; b < 3; b++) if (op & (1 << b)) requestSend(b);
          } else if ((op & 0xf9) === MCP.READ_RX) {
            // 0x90 RXB0 from SIDH, 0x92 RXB0 D0, 0x94 RXB1 SIDH, 0x96 RXB1 D0; CS high clears the flag.
            const buffer = (op & 0x04) >> 2;
            let a = (buffer === 0 ? MCP.RXB0CTRL : MCP.RXB1CTRL) + (op & 0x02 ? 6 : 1);
            for (let i = 1; i < bytes.length; i++) reply[i] = regs[a++]!;
            regs[MCP.CANINTF]! &= ~(buffer === 0 ? MCP.RX0IF : MCP.RX1IF);
          }
          service(time);
          drive();
          return reply;
        },
      });
    }
  }

  return {
    update(ctx, cause) {
      ctxRef = ctx;
      if (cause.type === 'power') reset();
      service(ctx.time);
      drive();
    },
    report() {
      return controller ? { ...controller.report(), mode: mode() } : { mode: mode() };
    },
  };
}

// ---- W5500 Ethernet controller ------------------------------------------------------------

/** W5500 common registers (block 0) the libraries read. */
export const W5500 = {
  MR: 0x0000,
  SHAR: 0x0009,
  SIPR: 0x000f,
  PHYCFGR: 0x002e,
  VERSIONR: 0x0039,
  /** VERSIONR's value: the W5500. */
  version: 0x04,
  /** PHYCFGR bits: link up, 100 Mbit/s, full duplex. */
  LNK: 0x01,
  SPD: 0x02,
  DPX: 0x04,
} as const;

/**
 * A W5500 Ethernet controller on SPI (#286): each transaction is a 16-bit
 * address, a control byte (block in bits 7–3, write in bit 2) and data, as on
 * the chip. It keeps whatever is written in each block, answers VERSIONR with
 * 0x04 and PHYCFGR with its link, which is up while the cable Stimulus is
 * plugged in. What goes over the cable (the pretend network's requests) the
 * library sends through the bus hub, once it has found the chip and its link.
 */
export function w5500Chip(
  _params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const memory = new Map<number, number>();
  let stimuli: Stimuli = element?.stimuli ?? {};
  let resetHeld = false;
  const cable = () => stimuli.cable !== false;
  const at = (block: number, address: number) => (block << 16) | (address & 0xffff);

  const read = (block: number, address: number): number => {
    if (block === 0 && address === W5500.VERSIONR) return W5500.version;
    if (block === 0 && address === W5500.PHYCFGR)
      return 0xb8 | (cable() ? W5500.LNK | W5500.SPD | W5500.DPX : 0);
    return memory.get(at(block, address)) ?? 0;
  };
  const write = (block: number, address: number, value: number) => {
    if (block === 0 && address === W5500.MR && (value & 0x80) !== 0) {
      memory.clear();
      return;
    }
    memory.set(at(block, address), value & 0xff);
  };

  if (element && bus) {
    const sck = netOf(element, 'sck');
    const mosi = netOf(element, 'mosi');
    if (sck !== undefined && mosi !== undefined) {
      const miso = netOf(element, 'miso');
      const cs = netOf(element, 'cs');
      bus.addSpiDevice({
        block: element.id,
        component: element.component ?? element.id,
        sck,
        mosi,
        ...(miso !== undefined && { miso }),
        ...(cs !== undefined && { cs }),
        gnd: element.gnd,
        modes: [0, 3],
        transfer(bytes) {
          const reply = new Array<number>(bytes.length).fill(0);
          if (resetHeld || bytes.length < 3) return reply;
          let address = ((bytes[0]! << 8) | bytes[1]!) & 0xffff;
          const control = bytes[2]!;
          const block = control >> 3;
          const writing = (control & 0x04) !== 0;
          for (let i = 3; i < bytes.length; i++) {
            if (writing) write(block, address, bytes[i]!);
            else reply[i] = read(block, address);
            address = (address + 1) & 0xffff;
          }
          return reply;
        },
      });
    }
  }

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      const held = ctx.inputs.rst === false;
      if (cause.type === 'power' || (resetHeld && !held)) memory.clear();
      resetHeld = held;
      ctx.release('int');
    },
    report: () => ({ link: cable() }),
  };
}

// ---- SIM800L GSM modem ---------------------------------------------------------------------

/** How long a SIM800L takes to find the network after power-up (s). */
export const SIM800L_REGISTER_TIME = 3;
/** How long a transmit burst lasts, and when within it the supply is checked (s). */
const BURST_TIME = 0.02;
const BURST_CHECK = 0.002;
/** A text's trip through the network to the phone, or a reply's back (s). */
export const SMS_DELAY = 1.5;
/** How long the modem takes over an HTTP request over GPRS (s). */
const HTTP_TIME = 0.6;
/** The lowest signal (CSQ) at which it can register. */
const MIN_SIGNAL = 3;

/** A text in the modem's memory. */
interface Sms {
  readonly from: string;
  readonly text: string;
  readonly at: number;
  read: boolean;
}

/** "yy/MM/dd,hh:mm:ss+00": a text's time stamp, as `+CMGR` and `+CMT` give it. */
function smsTime(time: number, clock: RunClock = DEFAULT_RUN_CLOCK): string {
  const c = calendarOf(clock.utc + clock.offset + Math.floor(time));
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(c.year % 100)}/${p(c.month)}/${p(c.day)},${p(c.hour)}:${p(c.minute)}:${p(c.second)}+00`;
}

/** The modem's state that its AT commands read and change. */
interface ModemState {
  echo: boolean;
  textMode: boolean;
  /** `AT+CNMI`'s `mt`: 1 stores a new text and says `+CMTI`; 2 sends it with `+CMT`. */
  newText: number;
  registered: boolean;
  bearer: boolean;
  http: { url: string; data: string; status: number; response: string; init: boolean };
  inCall: boolean;
}

/**
 * A SIM800L GSM modem (#286): AT commands on its UART at 9600 baud. Once
 * registered (a few seconds after power-up, with signal) it sends texts to
 * the pretend phone (`AT+CMGS`), takes texts from it (`+CMTI`/`+CMT`, read
 * with `AT+CMGR`), calls it (`ATD`) and makes HTTP requests to the pretend
 * server over GPRS (`AT+HTTP…`). Each transmission draws a 2 A burst from VCC
 * (a `current` output): if VCC falls below 3.4 V under it, the modem says
 * `UNDER-VOLTAGE POWER DOWN` and starts again, as the real one browns out.
 */
export function sim800lModem(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const component = element?.component ?? element?.id ?? '';
  const block = element?.id ?? '';
  const minVolts = params.minVolts ?? SIM800L_MIN_VOLTS;
  let stimuli: Stimuli = element?.stimuli ?? {};
  let state: ModemState = fresh();
  let line = '';
  /** Text being typed for `AT+CMGS`, and its number; or the body for `AT+HTTPDATA`. */
  let typing:
    | { kind: 'sms'; number: string; text: string }
    | { kind: 'http'; left: number; text: string }
    | null = null;
  let inbox: { char: string; at: number }[] = [];
  let memory: (Sms | null)[] = [];
  let fromPhone: { text: string; at: number }[] = [];
  /** Things to do when a burst's supply check passes. */
  let burstThen: (() => void) | null = null;
  let brownOuts = 0;
  let smsSent = 0;
  let resetHeld = false;
  let ctxRef: LogicContext | null = null;

  function fresh(): ModemState {
    return {
      echo: true,
      textMode: false,
      newText: 1,
      registered: false,
      bearer: false,
      http: { url: '', data: '', status: 0, response: '', init: false },
      inCall: false,
    };
  }

  const tx = netOf(element, 'txd');
  const rx = netOf(element, 'rxd');
  let port: UartPort | null = null;
  if (element && bus && tx !== undefined && rx !== undefined) {
    port = {
      block,
      component,
      port: 0,
      tx,
      rx,
      gnd: element.gnd,
      // Its 2.8 V input reads above about 2.1 V as HIGH.
      highAt: 2.1,
      device: true,
      baud: () => (bus.powered(block) && !resetHeld ? SIM800L_BAUD : null),
      rxDamaged: () => false,
      receive: (char, at) => inbox.push({ char, at }),
    };
    bus.addPort(port);
  }

  const station: RadioStation = {
    block,
    component,
    kind: 'gsm',
    listening: () => (state.registered ? { number: SIM_CARD_NUMBER } : null),
    receive(packet, at) {
      if (packet.from === PHONE) fromPhone.push({ text: latin1(packet.bytes), at });
    },
  };
  if (bus) {
    bus.radio.stations.addStation(station);
    bus.radio.stations.phone('gsm');
  }

  /** When the modem's TX line is free again: replies follow each other on it. */
  let txFree = 0;
  const say = (text: string, time: number) => {
    if (!port || !bus || text === '') return;
    const start = Math.max(time, txFree);
    txFree = start + (text.length * 10) / SIM800L_BAUD;
    bus.send(port, text, start);
  };
  const ok = (time: number, before = '') => say(`${before}\r\nOK\r\n`, time);
  const error = (time: number, code?: string) =>
    say(code === undefined ? '\r\nERROR\r\n' : `\r\n+CMS ERROR: ${code}\r\n`, time);

  /** A transmission: 2 A from VCC for a moment, then `then` if the supply held. */
  const burst = (ctx: LogicContext, then: () => void) => {
    ctx.analog?.('burst', SIM800L_BURST);
    burstThen = then;
    ctx.wake(ctx.time + BURST_CHECK, 'burstCheck');
  };

  const brownOut = (ctx: LogicContext) => {
    brownOuts += 1;
    say('\r\nUNDER-VOLTAGE POWER DOWN\r\n', ctx.time);
    state = fresh();
    typing = null;
    line = '';
    burstThen = null;
    ctx.analog?.('burst', 0);
    // It starts again once the voltage recovers, and tries to register again.
    ctx.wake(ctx.time + SIM800L_REGISTER_TIME, 'register');
  };

  /** The pretend phone gets `bytes` from this modem (a text, or "RING" for a call). */
  const toPhone = (text: string, time: number) => {
    if (!bus) return;
    bus.radio.stations.send(station, { number: PRETEND_PHONE_NUMBER }, bytesOf(text), time);
  };

  const store = (from: string, text: string, time: number): number => {
    const sms: Sms = { from, text, at: time, read: false };
    const free = memory.indexOf(null);
    if (free >= 0) {
      memory[free] = sms;
      return free + 1;
    }
    memory.push(sms);
    return memory.length;
  };

  const smsLine = (i: number, sms: Sms, list: boolean) =>
    `${list ? `+CMGL: ${i},` : '+CMGR: '}"${sms.read ? 'REC READ' : 'REC UNREAD'}","${sms.from}","","${smsTime(sms.at, bus?.clock)}"\r\n${sms.text}\r\n`;

  const quoted = (text: string) => /"([^"]*)"/.exec(text)?.[1] ?? text.trim();

  const httpRequest = (ctx: LogicContext, method: 'GET' | 'POST') => {
    const h = state.http;
    if (!bus) return;
    const body = method === 'POST' ? h.data : '';
    const request = bus.http(component, method, h.url, body, ctx.time);
    ctx.message({
      type: 'network',
      method,
      path: request.path,
      body,
      status: request.status,
      time: ctx.time,
    });
    h.status = request.status;
    h.response = request.response;
    say(
      `\r\n+HTTPACTION: ${method === 'GET' ? 0 : 1},${request.status},${request.response.length}\r\n`,
      ctx.time + HTTP_TIME,
    );
  };

  /** One AT command line. */
  const command = (ctx: LogicContext, raw: string) => {
    const t = ctx.time;
    const cmd = raw.trim();
    const upper = cmd.toUpperCase();
    if (state.echo) say(`${cmd}\r`, t);
    const reply = (text: string) => ok(t, `\r\n${text}\r\n`);
    if (
      upper === 'AT' ||
      upper === 'ATI' ||
      (upper.startsWith('AT+CFUN=1') && !upper.includes(','))
    ) {
      if (upper === 'ATI') reply('SIM800 R14.18');
      else ok(t);
      return;
    }
    if (upper === 'ATE0' || upper === 'ATE1') {
      state.echo = upper === 'ATE1';
      ok(t);
      return;
    }
    if (upper === 'AT+CFUN=1,1') {
      ok(t);
      state = fresh();
      ctx.wake(t + SIM800L_REGISTER_TIME, 'register');
      return;
    }
    if (upper === 'AT+CSQ') return reply(`+CSQ: ${Math.round(num(stimuli, 'signal', 20))},0`);
    if (upper === 'AT+CREG?') return reply(`+CREG: 0,${state.registered ? 1 : 2}`);
    if (upper === 'AT+CPIN?') return reply('+CPIN: READY');
    if (upper === 'AT+CCID') return reply('8944500102198304826F');
    if (upper === 'AT+COPS?') return reply(state.registered ? '+COPS: 0,0,"SPARKNET"' : '+COPS: 0');
    if (upper === 'AT+CBC') {
      const mv = Math.round(ctx.voltage('vbat') * 1000);
      return reply(`+CBC: 0,${Math.max(0, Math.min(100, Math.round((mv - 3400) / 8)))},${mv}`);
    }
    if (upper.startsWith('AT+CMGF=')) {
      state.textMode = cmd.slice(8).trim() === '1';
      return ok(t);
    }
    if (upper === 'AT+CMGF?') return reply(`+CMGF: ${state.textMode ? 1 : 0}`);
    if (upper.startsWith('AT+CSCS') || upper.startsWith('AT+CSMP') || upper.startsWith('AT+IPR'))
      return ok(t);
    if (upper.startsWith('AT+CNMI=')) {
      const parts = cmd.slice(8).split(',');
      state.newText = Number(parts[1] ?? 1) || 0;
      return ok(t);
    }
    if (upper.startsWith('AT+CMGS=')) {
      if (!state.textMode) return error(t, '304');
      if (!state.registered) return error(t, '331');
      typing = { kind: 'sms', number: quoted(cmd.slice(8)), text: '' };
      say('\r\n> ', t);
      return;
    }
    if (upper.startsWith('AT+CMGR=')) {
      const i = Number(cmd.slice(8).trim());
      const sms = memory[i - 1];
      if (!sms) return ok(t);
      const text = smsLine(i, sms, false);
      sms.read = true;
      return ok(t, `\r\n${text}`);
    }
    if (upper.startsWith('AT+CMGL')) {
      const all = upper.includes('ALL');
      let text = '';
      memory.forEach((sms, i) => {
        if (sms && (all || !sms.read)) {
          text += smsLine(i + 1, sms, true);
          sms.read = true;
        }
      });
      return ok(t, text === '' ? '' : `\r\n${text}`);
    }
    if (upper.startsWith('AT+CMGD=')) {
      const [index = '1', flag = '0'] = cmd.slice(8).split(',');
      if (Number(flag) >= 1) memory = memory.map(() => null);
      else memory[Number(index) - 1] = null;
      return ok(t);
    }
    if (upper.startsWith('ATD')) {
      if (!state.registered) return say('\r\nNO CARRIER\r\n', t);
      const ctxNow = ctx;
      burst(ctxNow, () => {
        state.inCall = true;
        toPhone('RING', ctxNow.time);
        ok(ctxNow.time);
        // The pretend phone lets it ring, then the call ends after 20 s.
        ctxNow.wake(ctxNow.time + 20, 'hangUp');
      });
      return;
    }
    if (upper === 'ATH' || upper === 'ATH0') {
      state.inCall = false;
      return ok(t);
    }
    if (upper === 'ATA') return say('\r\nNO CARRIER\r\n', t);
    // GPRS: the bearer and HTTP.
    if (upper.startsWith('AT+SAPBR=')) {
      const [cmdType = '0'] = cmd.slice(9).split(',');
      if (cmdType === '3' || cmdType === '4') return ok(t);
      if (cmdType === '1') {
        if (!state.registered) return error(t);
        const c = ctx;
        burst(c, () => {
          state.bearer = true;
          ok(c.time);
        });
        return;
      }
      if (cmdType === '0') {
        state.bearer = false;
        return ok(t);
      }
      if (cmdType === '2')
        return reply(
          `+SAPBR: 1,${state.bearer ? 1 : 3},"${state.bearer ? '10.71.82.4' : '0.0.0.0'}"`,
        );
      return error(t);
    }
    if (upper === 'AT+HTTPINIT') {
      if (state.http.init) return error(t);
      state.http = { url: '', data: '', status: 0, response: '', init: true };
      return ok(t);
    }
    if (upper === 'AT+HTTPTERM') {
      state.http.init = false;
      return ok(t);
    }
    if (upper.startsWith('AT+HTTPPARA=')) {
      const m = /^"?([A-Za-z]+)"?\s*,\s*"?(.*?)"?$/.exec(cmd.slice(12).trim());
      if (m && m[1]!.toUpperCase() === 'URL') state.http.url = m[2]!;
      return ok(t);
    }
    if (upper.startsWith('AT+HTTPDATA=')) {
      const [size = '0'] = cmd.slice(12).split(',');
      typing = { kind: 'http', left: Math.max(0, Number(size) || 0), text: '' };
      say('\r\nDOWNLOAD\r\n', t);
      return;
    }
    if (upper.startsWith('AT+HTTPACTION=')) {
      const method = cmd.slice(14).trim() === '1' ? 'POST' : 'GET';
      if (!state.http.init || !state.bearer) return error(t);
      ok(t);
      const c = ctx;
      burst(c, () => httpRequest(c, method));
      return;
    }
    if (upper.startsWith('AT+HTTPREAD')) {
      const body = state.http.response;
      return ok(t, `\r\n+HTTPREAD: ${body.length}\r\n${body}`);
    }
    error(t);
  };

  /** Bytes from the board: AT commands, a text being typed, or an HTTP body. */
  const handle = (ctx: LogicContext) => {
    const now = inbox.filter((b) => b.at <= ctx.time + 1e-12);
    inbox = inbox.filter((b) => b.at > ctx.time + 1e-12);
    for (const { char } of now) {
      if (typing?.kind === 'sms') {
        if (char === '\x1a') {
          const { number, text } = typing;
          typing = null;
          const c = ctx;
          burst(c, () => {
            smsSent += 1;
            toPhone(text, c.time);
            ok(c.time + SMS_DELAY, `\r\n+CMGS: ${smsSent}\r\n`);
            void number;
          });
        } else if (char === '\x1b') {
          typing = null;
          ok(ctx.time);
        } else if (!(char === '\n' && typing.text === '')) {
          // The LF of a command sent with println isn't part of the text.
          typing.text += char;
        }
        continue;
      }
      if (typing?.kind === 'http') {
        typing.text += char;
        typing.left -= 1;
        if (typing.left <= 0) {
          state.http.data = typing.text;
          typing = null;
          ok(ctx.time);
        }
        continue;
      }
      line += char;
      if (char === '\r' || char === '\n') {
        const cmd = line.replace(/[\r\n]+$/, '');
        line = '';
        if (cmd.trim() !== '') command(ctx, cmd);
      }
    }
  };

  /** Texts from the pretend phone that have arrived. */
  const deliver = (ctx: LogicContext) => {
    const due = fromPhone.filter((m) => m.at <= ctx.time + 1e-12);
    fromPhone = fromPhone.filter((m) => m.at > ctx.time + 1e-12);
    for (const m of due) {
      if (state.newText === 2 && state.textMode) {
        say(
          `\r\n+CMT: "${PRETEND_PHONE_NUMBER}","","${smsTime(ctx.time, bus?.clock)}"\r\n${m.text}\r\n`,
          ctx.time,
        );
      } else {
        const i = store(PRETEND_PHONE_NUMBER, m.text, ctx.time);
        if (state.newText !== 0) say(`\r\n+CMTI: "SM",${i}\r\n`, ctx.time);
      }
      // RING pulses LOW for 120 ms on a new text.
      ctx.drive('ring', false);
      ctx.wake(ctx.time + 0.12, 'ringEnd');
    }
  };

  const tryRegister = (ctx: LogicContext) => {
    burst(ctx, () => {
      if (num(stimuli, 'signal', 20) >= MIN_SIGNAL) {
        state.registered = true;
        say('\r\nCall Ready\r\n\r\nSMS Ready\r\n', ctx.time);
        // A location update now and then: a weak supply browns out even when idle.
        ctx.wake(ctx.time + 30, 'register');
      } else ctx.wake(ctx.time + SIM800L_REGISTER_TIME, 'register');
    });
  };

  return {
    update(ctx, cause) {
      ctxRef = ctx;
      stimuli = ctx.stimuli;
      const held = ctx.inputs.rst === false;
      if (cause.type === 'power' || (resetHeld && !held)) {
        state = fresh();
        txFree = 0;
        line = '';
        typing = null;
        inbox = [];
        fromPhone = [];
        burstThen = null;
        ctx.drive('txd', true);
        ctx.release('ring');
        ctx.analog?.('burst', 0);
        ctx.wake(ctx.time + SIM800L_REGISTER_TIME, 'register');
      }
      resetHeld = held;
      if (held) return;
      if (
        cause.type === 'stimulus' &&
        cause.name === 'signal' &&
        num(stimuli, 'signal', 20) < MIN_SIGNAL
      )
        state.registered = false;
      if (cause.type !== 'wake') return;
      switch (cause.tag) {
        case 'register':
          if (!state.registered || num(stimuli, 'signal', 20) >= MIN_SIGNAL) tryRegister(ctx);
          else state.registered = false;
          return;
        case 'burstCheck': {
          const then = burstThen;
          burstThen = null;
          if (ctx.voltage('vbat') < minVolts) {
            brownOut(ctx);
            return;
          }
          ctx.wake(ctx.time + BURST_TIME - BURST_CHECK, 'burstEnd');
          then?.();
          return;
        }
        case 'burstEnd':
          ctx.analog?.('burst', 0);
          return;
        case 'hangUp':
          state.inCall = false;
          return;
        case 'ringEnd':
          ctx.release('ring');
          return;
        case 'radio':
          deliver(ctx);
          return;
      }
      if (cause.tag.startsWith('uart')) handle(ctx);
    },
    /** Text typed into the pretend phone: a text message to this modem's SIM. */
    serialInput(text, time) {
      if (!bus || !state.registered || text === '') return;
      const phone = bus.radio.stations.phone('gsm');
      bus.radio.stations.send(
        phone,
        { phone: 1 },
        bytesOf(text.replace(/\r?\n$/, '')),
        time,
        component,
      );
      void ctxRef;
    },
    report: () => ({
      registered: state.registered,
      ...(brownOuts > 0 && { simBrownOut: true, brownOuts }),
      textsSent: smsSent,
    }),
  };
}

// ---- PN532 NFC controller ------------------------------------------------------------------

/** The ACK frame the PN532 sends for every command it takes. */
export const PN532_ACK = [0x00, 0x00, 0xff, 0x00, 0xff, 0x00] as const;

/** A PN532 normal information frame around `data` (TFI first). */
export function pn532Frame(data: readonly number[]): number[] {
  const len = data.length;
  const sum = data.reduce((a, b) => a + b, 0);
  return [
    0x00,
    0x00,
    0xff,
    len & 0xff,
    (0x100 - len) & 0xff,
    ...data,
    (0x100 - (sum & 0xff)) & 0xff,
    0x00,
  ];
}

/** The data (TFI first) of a frame in `bytes`, or null if there isn't a whole, good one. */
export function pn532Unframe(bytes: readonly number[]): { data: number[]; end: number } | null {
  for (let i = 0; i + 4 < bytes.length; i++) {
    if (bytes[i] !== 0x00 || bytes[i + 1] !== 0xff) continue;
    const len = bytes[i + 2]!;
    const lcs = bytes[i + 3]!;
    if (len === 0 && lcs === 0xff) continue;
    if (((len + lcs) & 0xff) !== 0) continue;
    const end = i + 4 + len + 1;
    if (end > bytes.length) return null;
    const data = bytes.slice(i + 4, i + 4 + len);
    const dcs = bytes[i + 4 + len]!;
    if (((data.reduce((a, b) => a + b, 0) + dcs) & 0xff) !== 0) return null;
    return { data: [...data], end };
  }
  return null;
}

/** PN532 commands (UM0701-02, §7). */
export const PN532_CMD = {
  GetFirmwareVersion: 0x02,
  SAMConfiguration: 0x14,
  RFConfiguration: 0x32,
  SetParameters: 0x12,
  InDataExchange: 0x40,
  InListPassiveTarget: 0x4a,
  InRelease: 0x52,
} as const;

/** A MIFARE Classic 1K tag: its UID and 64 blocks of 16 bytes. */
export class MifareTag {
  readonly uid: readonly number[];
  readonly blocks: number[][];
  state: 'idle' | 'ready' | 'active' | 'halt' = 'idle';
  /** The sector authenticated (Crypto1 on), or null. */
  authSector: number | null = null;

  constructor(uid: readonly number[]) {
    this.uid = uid;
    const bcc = uid.reduce((a, b) => a ^ b, 0);
    this.blocks = Array.from({ length: 64 }, (_, i) => {
      if (i === 0)
        return [...uid, bcc, 0x08, 0x04, 0x00, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69];
      // Sector trailers: transport key A and B (all 0xFF) and the default access bits.
      if (i % 4 === 3)
        return [
          0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x07, 0x80, 0x69, 0xff, 0xff, 0xff, 0xff, 0xff,
          0xff,
        ];
      return new Array<number>(16).fill(0);
    });
  }

  get bcc(): number {
    return this.uid.reduce((a, b) => a ^ b, 0);
  }
}

/**
 * The PN532's command processor, whatever the interface: each command frame
 * gives an ACK and then, once ready, a response frame. Reading a tag
 * (`InListPassiveTarget`) waits until the `tag` Stimulus places one.
 */
class Pn532Core {
  readonly #tags = new Map<string, MifareTag>();
  #lastTag = 'none';
  /** What the host reads next: the ACK, then the response (null while it waits for a tag). */
  readonly out: (readonly number[])[] = [];
  /** A command waiting for a tag to come into the field. */
  waitingForTag = false;
  tagIndex: () => number = () => 0;

  reset(): void {
    this.out.length = 0;
    this.waitingForTag = false;
  }

  tag(): MifareTag | null {
    const name = RFID_TAGS[this.tagIndex()] ?? 'none';
    if (name !== this.#lastTag) {
      for (const t of this.#tags.values()) {
        t.state = 'idle';
        t.authSector = null;
      }
      this.#lastTag = name;
    }
    if (name === 'none') return null;
    let tag = this.#tags.get(name);
    if (!tag) {
      tag = new MifareTag(RFID_UIDS[name]);
      this.#tags.set(name, tag);
    }
    return tag;
  }

  /** A command frame's data (TFI 0xD4 first) from the host. */
  command(data: readonly number[]): void {
    this.out.length = 0;
    this.waitingForTag = false;
    if (data[0] !== 0xd4 || data.length < 2) return;
    this.out.push(PN532_ACK);
    const cmd = data[1]!;
    if (cmd === PN532_CMD.InListPassiveTarget) {
      this.waitingForTag = true;
      this.poll();
      return;
    }
    this.out.push(pn532Frame([0xd5, cmd + 1, ...this.#answer(cmd, data.slice(2))]));
  }

  /** A waiting `InListPassiveTarget` answers once a tag is there. */
  poll(): void {
    if (!this.waitingForTag) return;
    const tag = this.tag();
    if (tag === null) return;
    this.waitingForTag = false;
    tag.state = 'active';
    tag.authSector = null;
    this.out.push(
      pn532Frame([0xd5, PN532_CMD.InListPassiveTarget + 1, 1, 1, 0x00, 0x04, 0x08, 4, ...tag.uid]),
    );
  }

  /** Whether the response is ready to read (after the ACK has been taken). */
  ready(): boolean {
    return this.out.length > 0;
  }

  #answer(cmd: number, d: readonly number[]): number[] {
    switch (cmd) {
      case PN532_CMD.GetFirmwareVersion:
        return [0x32, 0x01, 0x06, 0x07];
      case PN532_CMD.InRelease:
        return [0x00];
      case PN532_CMD.InDataExchange:
        return this.#exchange(d.slice(1));
      default:
        return [];
    }
  }

  /** `InDataExchange` to the MIFARE Classic tag: its status byte, then any data. */
  #exchange(d: readonly number[]): number[] {
    const tag = this.tag();
    if (tag === null || tag.state !== 'active') return [0x01];
    const cmd = d[0] ?? 0;
    const block = d[1] ?? 0;
    if (cmd === 0x60 || cmd === 0x61) {
      const key = d.slice(2, 8);
      const uid = d.slice(8, 12);
      const trailer = tag.blocks[Math.floor(block / 4) * 4 + 3]!;
      const ok =
        block < 64 &&
        uid.every((b, i) => b === tag.uid[i]) &&
        key.every((b, i) => b === trailer[(cmd === 0x61 ? 10 : 0) + i]);
      if (!ok) {
        tag.authSector = null;
        return [0x14];
      }
      tag.authSector = Math.floor(block / 4);
      return [0x00];
    }
    if (cmd === 0x30) {
      if (tag.authSector !== Math.floor(block / 4) || block > 63) return [0x14];
      const data = [...tag.blocks[block]!];
      if (block % 4 === 3) data.fill(0, 0, 6);
      return [0x00, ...data];
    }
    if (cmd === 0xa0) {
      if (tag.authSector !== Math.floor(block / 4) || block === 0 || block > 63) return [0x14];
      tag.blocks[block] = Array.from({ length: 16 }, (_, i) => (d[2 + i] ?? 0) & 0xff);
      return [0x00];
    }
    return [0x27];
  }
}

/**
 * A PN532 NFC controller (#286) on the interface its DIP switches pick (the
 * `interface` param: 0 I2C, 1 SPI, 2 UART/HSU). On I2C, at 0x24, each read
 * starts with a status byte (1 when the next frame is ready). On SPI, least
 * significant bit first: 0x01 writes a frame, 0x02 reads the status, 0x03
 * reads the next frame. On UART, at 115200 baud, frames go back as soon as
 * they are ready. IRQ goes LOW while a frame is ready.
 */
export function pn532Chip(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const mode = params.interface ?? 0;
  const core = new Pn532Core();
  let stimuli: Stimuli = element?.stimuli ?? {};
  core.tagIndex = () => num(stimuli, 'tag', 0);
  let ctxRef: LogicContext | null = null;
  let port: UartPort | null = null;
  let uartIn: number[] = [];
  const id = element?.id ?? '';
  const component = element?.component ?? id;

  const irq = () => {
    if (!ctxRef) return;
    if (core.ready()) ctxRef.drive('irq', false);
    else ctxRef.release('irq');
  };
  /** UART: send whatever is ready. */
  const flushUart = (time: number) => {
    if (!port || !bus) return;
    let at = time;
    while (core.out.length > 0) {
      const frame = core.out.shift()!;
      bus.send(port, latin1(frame), at);
      at += (frame.length * 10) / PN532_BAUD;
    }
  };

  if (element && bus) {
    const sda = netOf(element, 'sda');
    const scl = netOf(element, 'scl');
    if (mode === 0 && sda !== undefined && scl !== undefined) {
      bus.addDevice({
        block: id,
        component,
        sda,
        scl,
        gnd: element.gnd,
        address: () => PN532_ADDRESS,
        write(bytes) {
          const frame = pn532Unframe(bytes);
          if (frame) core.command(frame.data);
          irq();
        },
        read(count) {
          core.poll();
          if (!core.ready()) return [0x00, ...new Array<number>(Math.max(0, count - 1)).fill(0)];
          // A read of the status byte alone leaves the frame for the next read.
          if (count <= 1) return [0x01];
          const frame = core.out.shift()!;
          const out = [0x01, ...frame];
          while (out.length < count) out.push(0);
          irq();
          return out.slice(0, count);
        },
      });
    }
    const sck = netOf(element, 'sck');
    const mosi = netOf(element, 'mosi');
    if (mode === 1 && sck !== undefined && mosi !== undefined) {
      const miso = netOf(element, 'miso');
      const cs = netOf(element, 'cs');
      bus.addSpiDevice({
        block: id,
        component,
        sck,
        mosi,
        ...(miso !== undefined && { miso }),
        ...(cs !== undefined && { cs }),
        gnd: element.gnd,
        modes: [0],
        transfer(wire) {
          // The PN532 sends and takes each byte least significant bit first.
          const bytes = Array.from(wire, reverseBits);
          const reply = new Array<number>(bytes.length).fill(0);
          const op = bytes[0];
          if (op === 0x01) {
            const frame = pn532Unframe(bytes.slice(1));
            if (frame) core.command(frame.data);
          } else if (op === 0x02) {
            core.poll();
            for (let i = 1; i < reply.length; i++) reply[i] = core.ready() ? 0x01 : 0x00;
          } else if (op === 0x03) {
            core.poll();
            const frame = core.ready() ? core.out.shift()! : [];
            for (let i = 1; i < reply.length; i++) reply[i] = frame[i - 1] ?? 0;
          }
          irq();
          return reply.map(reverseBits);
        },
      });
    }
    // UART (HSU): TXD on the SDA Pin, RXD on SCL.
    if (mode === 2 && sda !== undefined && scl !== undefined) {
      port = {
        block: id,
        component,
        port: 0,
        tx: sda,
        rx: scl,
        gnd: element.gnd,
        highAt: 2,
        device: true,
        baud: () => PN532_BAUD,
        rxDamaged: () => false,
        receive: (char) => uartIn.push(char.charCodeAt(0) & 0xff),
      };
      bus.addPort(port);
    }
  }

  return {
    update(ctx, cause) {
      ctxRef = ctx;
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        core.reset();
        uartIn = [];
      }
      if (mode === 2 && cause.type === 'wake' && cause.tag.startsWith('uart')) {
        const frame = pn532Unframe(uartIn);
        if (frame) {
          uartIn = uartIn.slice(frame.end);
          core.command(frame.data);
        }
      }
      core.poll();
      if (mode === 2) flushUart(ctx.time);
      irq();
    },
    report() {
      return { interface: mode, tag: num(stimuli, 'tag', 0) };
    },
  };
}

// ---- RDM6300 125 kHz reader ----------------------------------------------------------------

/** How often the RDM6300 sends a tag's ID again while it stays near (s). */
export const RDM6300_REPEAT = 0.1;

/** The 14 bytes the RDM6300 sends for a tag: STX, ten hex digits, two of checksum, ETX. */
export function rdm6300Frame(id: readonly number[]): number[] {
  const checksum = id.reduce((a, b) => a ^ b, 0);
  return [0x02, ...bytesOf(id.map(hex2).join('') + hex2(checksum)), 0x03];
}

/**
 * An RDM6300 (#286): while a 125 kHz tag is near (the `tag` Stimulus), it
 * sends that tag's EM4100 ID out of TX every 100 ms at 9600 baud, and drives
 * LED HIGH.
 */
export function rdm6300Reader(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const baud = params.baud ?? RDM6300_BAUD;
  let stimuli: Stimuli = element?.stimuli ?? {};
  let port: UartPort | null = null;
  let reads = 0;
  const tx = netOf(element, 'tx');
  if (element && bus && tx !== undefined) {
    port = {
      block: element.id,
      component: element.component ?? element.id,
      port: 0,
      tx,
      rx: `${element.id}#rx`,
      gnd: element.gnd,
      highAt: 2,
      baud: () => baud,
      rxDamaged: () => false,
      device: true,
      receive: () => undefined,
    };
    bus.addPort(port);
  }
  const tagName = () => RFID_TAGS[num(stimuli, 'tag', 0)] ?? 'none';
  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        ctx.drive('tx', true);
        ctx.drive('led', false);
        ctx.wake(ctx.time + RDM6300_REPEAT, 'read');
        return;
      }
      const name = tagName();
      ctx.drive('led', name !== 'none');
      if (cause.type === 'wake' && cause.tag === 'read') {
        if (name !== 'none' && port && bus) {
          reads += 1;
          bus.send(port, latin1(rdm6300Frame(EM4100_IDS[name])), ctx.time);
        }
        ctx.wake(ctx.time + RDM6300_REPEAT, 'read');
      }
    },
    report: () => ({ tag: num(stimuli, 'tag', 0), reads }),
  };
}

// ---- TEA5767 FM radio ----------------------------------------------------------------------

/** The band's ends (MHz): Europe and the US, or Japan with BL set. */
const BAND = { low: 87.5, high: 108, japanLow: 76, japanHigh: 91 } as const;
/** Within this much of a station (MHz), the radio hears it. */
export const TUNING_WIDTH = 0.1;

/** The PLL word for `mhz`, high-side injection, with the 32.768 kHz crystal or the 50 kHz reference. */
export function teaPll(mhz: number, highSide = true, reference = 32_768): number {
  const f = mhz * 1e6 + (highSide ? 225_000 : -225_000);
  return Math.round((4 * f) / reference) & 0x3fff;
}

/** The frequency (MHz) a PLL word tunes to. */
export function teaFrequency(pll: number, highSide = true, reference = 32_768): number {
  return ((pll * reference) / 4 - (highSide ? 225_000 : -225_000)) / 1e6;
}

/** The pretend station `mhz` tunes to, or null. */
export function stationAt(mhz: number) {
  return PRETEND_STATIONS.find((s) => Math.abs(s.mhz - mhz) <= TUNING_WIDTH + 1e-9) ?? null;
}

/**
 * A TEA5767 FM radio on I2C (#286) at 0x60: five bytes written tune it (PLL,
 * mute, search, mono, standby …); five bytes read give the ready flag, the
 * PLL it is on, the stereo flag, the IF count and the signal level. Tuned to
 * one of the pretend stations it hears it (its level, stereo unless forced to
 * mono); between stations, only noise. A search goes to the next station in
 * its direction whose level reaches the stop level, or flags the band's end.
 */
export function tea5767Chip(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const written = [0x00, 0x00, 0xb0, 0x10, 0x00];
  let pll = 0;
  let bandLimit = false;
  let readyAt = 0;
  let now = 0;

  const highSide = () => (written[2]! & 0x10) !== 0;
  const reference = () =>
    (written[3]! & 0x10) !== 0 ? 32_768 : (written[4]! & 0x80) !== 0 ? 50_000 : 32_768;
  const mhz = () => teaFrequency(pll, highSide(), reference());
  const band = () =>
    (written[3]! & 0x20) !== 0 ? [BAND.japanLow, BAND.japanHigh] : [BAND.low, BAND.high];
  const mono = () => (written[2]! & 0x08) !== 0;
  const standby = () => (written[3]! & 0x40) !== 0;
  /** A deterministic hiss level between stations (2–4). */
  const noise = (f: number) => 2 + (Math.abs(Math.round(f * 10)) % 3);
  const level = (f: number) => stationAt(f)?.level ?? noise(f);

  const tune = (time: number) => {
    pll = ((written[0]! & 0x3f) << 8) | written[1]!;
    bandLimit = false;
    readyAt = time + 0.01;
    if ((written[0]! & 0x40) === 0) return;
    // Search mode: on to the next station strong enough, in the search direction.
    const up = (written[2]! & 0x80) !== 0;
    const ssl = (written[2]! >> 5) & 0x03;
    const stop = [0, 5, 7, 10][ssl]!;
    const [low, high] = band();
    const from = mhz();
    const candidates = PRETEND_STATIONS.filter(
      (s) =>
        s.level >= stop &&
        s.mhz >= low! &&
        s.mhz <= high! &&
        (up ? s.mhz > from + TUNING_WIDTH : s.mhz < from - TUNING_WIDTH),
    ).sort((a, b) => (up ? a.mhz - b.mhz : b.mhz - a.mhz));
    const found = candidates[0];
    if (found) {
      pll = teaPll(found.mhz, highSide(), reference());
      readyAt = time + Math.abs(found.mhz - from) * 0.02;
    } else {
      pll = teaPll(up ? high! : low!, highSide(), reference());
      bandLimit = true;
      readyAt = time + 0.2;
    }
  };

  if (element && bus) {
    const sda = netOf(element, 'sda');
    const scl = netOf(element, 'scl');
    if (sda !== undefined && scl !== undefined)
      bus.addDevice({
        block: element.id,
        component: element.component ?? element.id,
        sda,
        scl,
        gnd: element.gnd,
        address: () => params.address ?? TEA5767_ADDRESS,
        write(bytes, time) {
          bytes.slice(0, 5).forEach((b, i) => (written[i] = b & 0xff));
          tune(time);
        },
        read(count, time) {
          now = time;
          const f = mhz();
          const station = stationAt(f);
          const ready = time >= readyAt - 1e-12 && !standby();
          const out = [
            (ready ? 0x80 : 0) | (bandLimit ? 0x40 : 0) | ((pll >> 8) & 0x3f),
            pll & 0xff,
            (station?.stereo && !mono() ? 0x80 : 0) | (station ? 0x37 : 0x3a),
            (standby() ? 0 : level(f)) << 4,
            0,
          ];
          return out.slice(0, Math.max(0, count));
        },
      });
  }

  return {
    update(_ctx, cause) {
      if (cause.type === 'power') {
        pll = 0;
        bandLimit = false;
      }
    },
    report() {
      const f = mhz();
      const station = stationAt(f);
      return {
        mhz: Math.round(f * 100) / 100,
        station: station ? PRETEND_STATIONS.indexOf(station) + 1 : 0,
        muted: (written[0]! & 0x80) !== 0,
        time: now,
      };
    },
  };
}
