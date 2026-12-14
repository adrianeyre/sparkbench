import { NEC } from '../model';
import type { BoardHost } from './board-libraries';
import { necMarks, necRepeatMarks, NecDecoder, type NecFrame } from './ir';
import type { HostArg } from './mcu';
import { HostError } from './mcu';

/**
 * IRremote 4.x on a board (#234, ADR-0084, ADR-0091), NEC only, for C's
 * `IrReceiver` and `IrSender` and Python's `ir_rx` and `ir_tx`:
 *
 * - The receiver decodes the real waveform on its Pin, edge by edge through
 *   `watchPin` (#225), so it hears only what an IR receiver's OUT carries: a
 *   wrong Pin, a covered receiver or no common ground loses the message.
 * - The sender drives its Pin HIGH for each mark (the 38 kHz carrier inside a
 *   mark is implied, ADR-0091) and tells the Run's IR air when its marks are,
 *   so an infrared LED on that Pin sends an IR message while it is lit.
 */

/** IRremote's `decode_type_t` for NEC, and its flags. */
export const IR_PROTOCOL = { UNKNOWN: 0, NEC: 8 } as const;
export const IR_FLAGS = { IS_REPEAT: 0x01, PARITY_FAILED: 0x04 } as const;

/** What `decodedIRData` holds after `decode()`. */
export interface DecodedIrData {
  readonly protocol: number;
  readonly address: number;
  readonly command: number;
  readonly flags: number;
  readonly numberOfBits: number;
  readonly decodedRawData: number;
}

/** IRremote's gap between an NEC message and its repeats when sending (s). */
const SEND_REPEAT_PERIOD = NEC.period;

const num = (a: HostArg | undefined): number => (typeof a === 'number' ? a : 0);
const hex = (n: number) => `0x${(n >>> 0).toString(16).toUpperCase()}`;

/** `printIRResultShort`'s line, as IRremote 4.x prints it. */
export function irResultShort(d: DecodedIrData): string {
  if (d.protocol !== IR_PROTOCOL.NEC) return 'Protocol=UNKNOWN\r\n';
  const head = `Protocol=NEC Address=${hex(d.address)} Command=${hex(d.command)}`;
  if (d.flags & IR_FLAGS.IS_REPEAT) return `${head} Repeat\r\n`;
  const parity = d.flags & IR_FLAGS.PARITY_FAILED ? ' Parity fail' : '';
  return `${head}${parity} Raw-Data=${hex(d.decodedRawData)} 32 bits LSB first\r\n`;
}

/** What a heard frame puts in `decodedIRData`; a repeat keeps the last address and command. */
export function decodedFrom(frame: NecFrame, last: DecodedIrData | null): DecodedIrData {
  if (frame.type === 'frame')
    return {
      protocol: IR_PROTOCOL.NEC,
      address: frame.address,
      command: frame.command,
      flags: frame.badCommand ? IR_FLAGS.PARITY_FAILED : 0,
      numberOfBits: 32,
      decodedRawData: frame.raw,
    };
  if (frame.type === 'repeat' && last && last.protocol === IR_PROTOCOL.NEC)
    return { ...last, flags: IR_FLAGS.IS_REPEAT, numberOfBits: 0, decodedRawData: 0 };
  return {
    protocol: IR_PROTOCOL.UNKNOWN,
    address: 0,
    command: 0,
    flags: 0,
    numberOfBits: 0,
    decodedRawData: 0,
  };
}

/**
 * The marks (start, end) of NEC `address`/`command` and `repeats` repeat
 * codes, starting at `start` (s). The address is 8 bits unless above 0xFF.
 */
export function necTransmission(
  start: number,
  address: number,
  command: number,
  repeats: number,
): (readonly [number, number])[] {
  const marks = necMarks(start, address, command);
  for (let i = 1; i <= repeats; i++) marks.push(...necRepeatMarks(start + i * SEND_REPEAT_PERIOD));
  return marks;
}

export function irLibrary(
  host: BoardHost,
  print: (text: string, time: number, port: number) => void,
) {
  const receiver = {
    pin: undefined as string | undefined,
    stop: null as (() => void) | null,
    /** Feedback LED Pin, or undefined for none. */
    led: undefined as string | undefined,
    /** A message waiting for `resume()`; while it waits, new ones are lost. */
    decoded: null as DecodedIrData | null,
    last: null as DecodedIrData | null,
  };
  const sender = {
    pin: undefined as string | undefined,
    /** A `sendNEC` in progress: the Program waits until it ends. */
    busyUntil: null as number | null,
    sent: 0,
  };

  const ledLevel = (on: boolean) => (host.profile.ledActiveLow ? !on : on);

  const stopReceiving = () => {
    receiver.stop?.();
    receiver.stop = null;
  };

  const startReceiving = () => {
    stopReceiving();
    const pin = receiver.pin;
    if (pin === undefined) return;
    const decoder = new NecDecoder((frame) => {
      if (receiver.decoded !== null) return;
      const data = decodedFrom(frame, receiver.last);
      receiver.decoded = data;
      if (data.protocol === IR_PROTOCOL.NEC) receiver.last = data;
    });
    receiver.stop = host.watchPin(pin, (high, time) => {
      decoder.edge(high, time);
      // The feedback LED lights while OUT is LOW (a mark).
      if (receiver.led !== undefined) host.write?.(receiver.led, ledLevel(!high), time);
    });
  };

  const pinArg = (n: number, fn: string): string => {
    const pin = host.pinOf(n);
    if (pin === undefined) throw new HostError('pin', { pin: n, function: fn });
    return pin;
  };

  /** Sends NEC (or just a repeat code) on the sender's Pin from `time`; returns when it ends. */
  const transmit = (
    address: number,
    command: number,
    repeats: number,
    time: number,
    repeatOnly = false,
  ): number => {
    const pin = sender.pin;
    if (pin === undefined) return time;
    const marks = repeatOnly
      ? necRepeatMarks(time)
      : necTransmission(time, address, command, Math.max(0, repeats));
    host.bus?.ir.sending(host.block, marks);
    const net = host.node(pin);
    host.bus?.ir.record({
      time,
      component: host.component,
      address,
      command,
      repeat: repeatOnly,
      ...(net !== undefined && { pin: net, high: host.profile.logicVoltage }),
    });
    for (const [on, off] of marks) {
      host.write?.(pin, true, on);
      host.write?.(pin, false, off);
    }
    sender.sent += 1;
    return marks.at(-1)![1];
  };

  return {
    call(cls: string, m: string, args: readonly HostArg[], time: number) {
      if (cls === 'IRrecv') {
        switch (m) {
          case 'begin': {
            receiver.pin = pinArg(num(args[0]), 'IrReceiver.begin');
            const feedback = num(args[1]) !== 0;
            const ledPin = num(args[2]) || host.profile.ledBuiltin;
            receiver.led = feedback ? host.pinOf(ledPin) : undefined;
            receiver.decoded = null;
            startReceiving();
            return 0;
          }
          case 'start':
          case 'resume':
            receiver.decoded = null;
            if (m === 'start' || receiver.stop === null) startReceiving();
            return 0;
          case 'stop':
          case 'end':
            stopReceiving();
            return 0;
          case 'decode':
          case 'available':
            return receiver.decoded !== null ? 1 : 0;
          case 'isIdle':
            return 1;
          case 'printIRResultShort':
          case 'printIRSendUsage': {
            const port = -1 - num(args[0]);
            if (port < 0) return 0;
            const d = receiver.decoded ?? receiver.last;
            if (d === null) return 0;
            if (m === 'printIRResultShort') print(irResultShort(d), time, port);
            else if (d.protocol === IR_PROTOCOL.NEC)
              print(
                `Send with: IrSender.sendNEC(${hex(d.address)}, ${hex(d.command)}, <numberOfRepeats>);\r\n`,
                time,
                port,
              );
            return 0;
          }
        }
        if (m.startsWith('decodedIRData.')) {
          const d = receiver.decoded ?? receiver.last;
          const field = m.slice('decodedIRData.'.length) as keyof DecodedIrData;
          return d?.[field] ?? 0;
        }
        return undefined;
      }
      switch (m) {
        case 'begin': {
          // IrSender.begin() uses IR_SEND_PIN, 3 as on an Uno.
          const n = args.length > 0 ? num(args[0]) : 3;
          sender.pin = pinArg(n, 'IrSender.begin');
          host.write?.(sender.pin, false, time);
          return 0;
        }
        case 'transmit': {
          // Python's `ir_tx` (pin number, address, command, repeats): doesn't wait; gives the end (s).
          sender.pin = pinArg(num(args[0]), 'NEC');
          return transmit(num(args[1]), num(args[2]), num(args[3]), time);
        }
        case 'repeat':
          // Python's `ir_tx` `repeat()`: an NEC repeat code on the pin.
          sender.pin = pinArg(num(args[0]), 'NEC');
          return transmit(0, 0, 0, time, true);
        case 'sendNEC': {
          if (sender.busyUntil !== null) {
            if (time < sender.busyUntil - 1e-12) return { wait: sender.busyUntil };
            sender.busyUntil = null;
            return 0;
          }
          if (sender.pin === undefined) return 0;
          const end = transmit(num(args[0]), num(args[1]), num(args[2]), time);
          sender.busyUntil = end;
          return { wait: end };
        }
      }
      return undefined;
    },
    reset() {
      stopReceiving();
      receiver.pin = undefined;
      receiver.led = undefined;
      receiver.decoded = null;
      receiver.last = null;
      sender.pin = undefined;
      sender.busyUntil = null;
      sender.sent = 0;
    },
    /** For Diagnoses: the Pins the Program receives and sends IR on, by Pin number. */
    report(): Record<string, number> {
      const out: Record<string, number> = {};
      const number = (pin: string | undefined) =>
        pin === undefined ? undefined : host.profile.io.find((io) => io.pin === pin)?.number;
      const rx = number(receiver.pin);
      const tx = number(sender.pin);
      if (rx !== undefined) out.irReceivePin = rx;
      if (tx !== undefined) out.irSendPin = tx;
      if (sender.sent > 0) out.irSent = sender.sent;
      return out;
    },
  };
}
