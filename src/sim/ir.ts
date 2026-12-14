import { NEC, irRemoteCommand, type DigitalBlockElement, type StimulusValue } from '../model';
import type { BusEnvironment, BusHub, BusTrace } from './bus';
import type { LogicModel } from './logic';

/**
 * IR messages on the Bench (#234, ADR-0084, ADR-0091). One `IrAir` belongs to
 * each Run (in its bus hub). It carries IR light as its on/off envelope: the
 * marks of a message, with the 38 kHz carrier inside each mark implied.
 *
 * - **Emitters** are an IR remote (while a key is held) and an infrared LED a
 *   board's IR sender drives (`IrSender.sendNEC`, `ir_tx`): the LED's light
 *   counts only while it is lit *and* a sender on the Bench is in a mark, so
 *   an LED lit steadily from a battery is not an IR message.
 * - **Receivers** are the IR receivers that are powered and not covered: while
 *   any emitter is lit, each drives its OUT LOW (active low), so OUT carries
 *   the demodulated pulse train that `pulseIn`, the oscilloscope and a
 *   board's decoder (`decodeNec`, through `watchPin`) all see.
 *
 * Two emitters at once overlap, garbling both messages, as in a real room.
 */

/** A receiver as the air sees it. */
export interface IrReceiverPort {
  readonly block: string;
  readonly component: string;
  /** Its covered Setting, read live. */
  covered(): boolean;
  /** The Net its OUT drives, for the logic analyser's NEC decoder (#249). */
  out?(): string | undefined;
}

/** One IR message sent, for Diagnoses and tests. */
export interface IrMessageRecord {
  readonly time: number;
  /** The Component that sent it: a remote, or the board driving an LED. */
  readonly component: string;
  readonly address: number;
  readonly command: number;
  /** An NEC repeat code (a key still held). */
  readonly repeat: boolean;
  /** A board sender's Pin Net and its HIGH voltage, for the logic analyser (#249). */
  readonly pin?: string;
  readonly high?: number;
}

/** Messages kept for Diagnoses (oldest dropped first). */
const MESSAGE_LIMIT = 64;

export class IrAir {
  readonly #env: BusEnvironment;
  readonly #receivers: IrReceiverPort[] = [];
  /** Emitters lit now, by block id. */
  readonly #lit = new Set<string>();
  /** Each sender's marks (start, end), by sender, while it sends. */
  readonly #marks = new Map<string, (readonly [number, number])[]>();
  readonly messages: IrMessageRecord[] = [];
  readonly #trace: ((trace: BusTrace) => void) | undefined;

  constructor(env: BusEnvironment, trace?: (trace: BusTrace) => void) {
    this.#env = env;
    this.#trace = trace;
  }

  addReceiver(receiver: IrReceiverPort): void {
    this.#receivers.push(receiver);
  }

  /** An emitter's light came on or went off at `time`. */
  emit(emitter: string, on: boolean, time: number): void {
    const before = this.#lit.size > 0;
    if (on) this.#lit.add(emitter);
    else this.#lit.delete(emitter);
    const after = this.#lit.size > 0;
    if (before === after) return;
    for (const r of this.#receivers) {
      // A covered receiver hears nothing; its OUT still goes back HIGH at the end of a mark.
      if (after && r.covered()) continue;
      if (!this.#env.powered(r.block)) continue;
      this.#env.wake(r.block, time, after ? 'ir:on' : 'ir:off');
    }
  }

  /** Whether any emitter is lit now. */
  get lit(): boolean {
    return this.#lit.size > 0;
  }

  /** A board's IR sender will send these marks (s): its LED's light counts only inside one. */
  sending(sender: string, marks: readonly (readonly [number, number])[]): void {
    const kept = (this.#marks.get(sender) ?? []).filter(([, end]) => end > marks[0]![0]);
    this.#marks.set(sender, [...kept, ...marks]);
  }

  /**
   * When the board's IR sender mark around `time` ends (just after its start
   * edge counts too), or null when no sender is in a mark.
   */
  markEnd(time: number): number | null {
    for (const marks of this.#marks.values())
      for (const [start, end] of marks) if (time >= start - 1e-9 && time < end) return end;
    return null;
  }

  /**
   * Records a message sent, for Diagnoses, and as a bus message on the OUT of
   * every receiver that hears it, for the logic analyser's NEC decoder (#249).
   */
  record(message: IrMessageRecord): void {
    this.messages.push(message);
    if (this.messages.length > MESSAGE_LIMIT) this.messages.shift();
    this.#traceNec(message);
  }

  /**
   * The message as the logic analyser sees it (#249): on the OUT of every
   * receiver that hears it and on a board sender's Pin.
   */
  #traceNec(message: IrMessageRecord): void {
    if (!this.#trace) return;
    const nets: Record<string, string> = {};
    let n = 0;
    for (const r of this.#receivers) {
      if (r.covered() || !this.#env.powered(r.block)) continue;
      const out = r.out?.();
      if (out === undefined) continue;
      n += 1;
      nets[n === 1 ? 'out' : `out${n}`] = out;
    }
    if (message.pin !== undefined) nets.pin = message.pin;
    if (Object.keys(nets).length === 0) return;
    const bits = necBits(message.address, message.command);
    this.#trace({
      kind: 'nec',
      time: message.time,
      bitTime: NEC.bitMark,
      bytes: message.repeat ? [] : [0, 8, 16, 24].map((shift) => (bits >>> shift) & 0xff),
      nets,
      high: message.high ?? 5,
    });
  }

  /** The receivers on the Bench (Diagnoses, tests). */
  get receivers(): readonly IrReceiverPort[] {
    return this.#receivers;
  }
}

// ---- NEC ----------------------------------------------------------------------

/**
 * The 32 bits of an NEC message, sent lowest bit first: address, then its
 * inverse (or the high byte of a 16-bit address), command, inverse command.
 */
export function necBits(address: number, command: number): number {
  const a = address & 0xffff;
  const lo = a & 0xff;
  const hi = a > 0xff ? (a >> 8) & 0xff : ~lo & 0xff;
  const c = command & 0xff;
  return (lo | (hi << 8) | (c << 16) | ((~c & 0xff) << 24)) >>> 0;
}

/** The marks (start, end) of an NEC message starting at `start` (s). */
export function necMarks(
  start: number,
  address: number,
  command: number,
): (readonly [number, number])[] {
  const marks: (readonly [number, number])[] = [[start, start + NEC.leaderMark]];
  let t = start + NEC.leaderMark + NEC.leaderSpace;
  const bits = necBits(address, command);
  for (let i = 0; i < 32; i++) {
    marks.push([t, t + NEC.bitMark]);
    t += NEC.bitMark + ((bits >>> i) & 1 ? NEC.oneSpace : NEC.zeroSpace);
  }
  marks.push([t, t + NEC.bitMark]);
  return marks;
}

/** The marks of an NEC repeat code starting at `start` (s). */
export function necRepeatMarks(start: number): (readonly [number, number])[] {
  const t = start + NEC.leaderMark + NEC.repeatSpace;
  return [
    [start, start + NEC.leaderMark],
    [t, t + NEC.bitMark],
  ];
}

/** What an NEC decoder heard. */
export type NecFrame =
  | {
      readonly type: 'frame';
      /** 8-bit address, or 16 bits when the second byte isn't its inverse (extended NEC). */
      readonly address: number;
      readonly command: number;
      /** The 32 bits as received, lowest first (IRremote's `decodedRawData`). */
      readonly raw: number;
      /** The address byte's check failed: extended NEC (a 16-bit address). */
      readonly extended: boolean;
      /** The command's inverse didn't match. */
      readonly badCommand: boolean;
    }
  | { readonly type: 'repeat' }
  /** A burst that started like NEC and went wrong (overlapping messages, a bad repeat). */
  | { readonly type: 'error'; readonly reason: 'badStart' | 'badBlock' | 'badRepeat' };

/** How far a measured time may be from NEC's (fraction), as the libraries allow. */
const TOLERANCE = 0.35;
const near = (measured: number, expected: number) =>
  Math.abs(measured - expected) <= expected * TOLERANCE;

/**
 * Decodes NEC from a receiver's OUT edges (active low: LOW is a mark), as
 * IRremote and micropython_ir do from their pin interrupts. Feed it every
 * edge with `edge(high, time)`; it calls `heard` once a message or repeat
 * code is complete.
 */
export class NecDecoder {
  readonly #heard: (frame: NecFrame) => void;
  /** When the current mark (LOW) or space (HIGH) began, and which. */
  #since: number | null = null;
  #low = false;
  /** Durations of the marks and spaces of the burst so far, from its leader. */
  #durations: number[] = [];

  constructor(heard: (frame: NecFrame) => void) {
    this.#heard = heard;
  }

  edge(high: boolean, time: number): void {
    const low = !high;
    if (this.#since !== null && low === this.#low) return;
    const since = this.#since;
    this.#since = time;
    this.#low = low;
    if (since === null) return;
    const d = time - since;
    if (low) {
      // A space ended. A long gap before a mark starts a new burst.
      if (this.#durations.length === 0 || d > 0.02) {
        this.#durations = [];
        return;
      }
      this.#durations.push(d);
      this.#check();
      return;
    }
    // A mark ended.
    if (this.#durations.length === 0) {
      if (near(d, NEC.leaderMark)) this.#durations.push(d);
      return;
    }
    this.#durations.push(d);
    this.#check();
  }

  /** After each mark or space: a repeat code or a frame may be complete. */
  #check(): void {
    const ds = this.#durations;
    if (ds.length === 2) {
      const space = ds[1]!;
      if (!near(space, NEC.leaderSpace) && !near(space, NEC.repeatSpace)) {
        this.#fail('badStart');
      }
      return;
    }
    const repeat = near(ds[1]!, NEC.repeatSpace);
    if (repeat) {
      if (ds.length === 3) {
        if (near(ds[2]!, NEC.bitMark)) this.#done({ type: 'repeat' });
        else this.#fail('badRepeat');
      }
      return;
    }
    // A mark of the bits (odd lengths: leader, space, then mark, space, mark …).
    if (ds.length % 2 === 1 && !near(ds.at(-1)!, NEC.bitMark)) {
      this.#fail('badBlock');
      return;
    }
    if (ds.length < 2 + 32 * 2 + 1) return;
    let raw = 0;
    for (let i = 0; i < 32; i++) {
      const space = ds[3 + i * 2]!;
      if (space > (NEC.zeroSpace + NEC.oneSpace) / 2) raw |= 1 << i;
    }
    raw >>>= 0;
    const lo = raw & 0xff;
    const hi = (raw >>> 8) & 0xff;
    const command = (raw >>> 16) & 0xff;
    const inverse = (raw >>> 24) & 0xff;
    const extended = hi !== (~lo & 0xff);
    this.#done({
      type: 'frame',
      address: extended ? lo | (hi << 8) : lo,
      command,
      raw,
      extended,
      badCommand: inverse !== (~command & 0xff),
    });
  }

  #fail(reason: 'badStart' | 'badBlock' | 'badRepeat'): void {
    this.#durations = [];
    this.#heard({ type: 'error', reason });
  }

  #done(frame: NecFrame): void {
    this.#durations = [];
    this.#heard(frame);
  }
}

// ---- logic models -----------------------------------------------------------------

/**
 * An IR receiver: OUT idles HIGH once powered and goes LOW while it hears IR
 * light (an emitter lit on the Bench), unless it is covered.
 */
export function irReceiver(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  if (element && bus)
    bus.ir.addReceiver({
      block: element.id,
      component: element.component ?? element.id,
      covered: () => (params.covered ?? 0) !== 0,
      out: () => bus.outputNet(element.id, 'out'),
    });
  return {
    update(ctx, cause) {
      const covered = (ctx.params.covered ?? 0) !== 0;
      if (cause.type === 'power') {
        ctx.drive('out', !(bus?.ir.lit && !covered));
        return;
      }
      if (cause.type === 'params' && covered) ctx.drive('out', true);
      if (cause.type !== 'wake') return;
      if (cause.tag === 'ir:on' && !covered) ctx.drive('out', false);
      if (cause.tag === 'ir:off') ctx.drive('out', true);
    },
  };
}

/**
 * An IR remote: while a key is held, it sends that key's NEC message, then a
 * repeat code every 108 ms (NEC's period) for as long as it is held. A message
 * always finishes once started; a key let go stops the repeats.
 */
export function irRemote(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const id = element?.id ?? '';
  const component = element?.component ?? id;
  let stimuli: Readonly<Record<string, StimulusValue>> = element?.stimuli ?? {};
  /** When the burst being sent started, or null when idle. */
  let burstStart: number | null = null;
  /** The key the last full message was for, so a held key repeats it. */
  let sentKey = -1;
  let lit = false;
  let generation = 0;
  const held = () => {
    const v = stimuli.key;
    return typeof v === 'number' && Number.isInteger(v) ? v : -1;
  };

  const send = (ctx: Parameters<LogicModel['update']>[0], start: number) => {
    const key = held();
    const command = irRemoteCommand(key);
    if (command === null) {
      burstStart = null;
      sentKey = -1;
      return;
    }
    const address = Math.round(params.address ?? 0) & 0xff;
    const repeat = key === sentKey;
    const marks = repeat ? necRepeatMarks(start) : necMarks(start, address, command);
    sentKey = key;
    burstStart = start;
    bus?.ir.record({ time: start, component, address, command, repeat });
    generation += 1;
    for (const [on, off] of marks) {
      ctx.wake(on, `ir:${generation}:on`);
      ctx.wake(off, `ir:${generation}:off`);
    }
    ctx.wake(start + NEC.period, `ir:${generation}:next`);
  };

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        burstStart = null;
        sentKey = -1;
        return;
      }
      if (cause.type === 'stimulus') {
        // A key pressed while idle sends at once; while sending, at the next period.
        if (burstStart === null && held() >= 0) send(ctx, ctx.time);
        return;
      }
      if (cause.type !== 'wake' || !cause.tag.startsWith('ir:')) return;
      const [, gen, what] = cause.tag.split(':');
      if (Number(gen) !== generation) return;
      if (what === 'next') {
        if (held() < 0) {
          burstStart = null;
          sentKey = -1;
          return;
        }
        // A different key held now starts its own message.
        if (held() !== sentKey) sentKey = -1;
        send(ctx, ctx.time);
        return;
      }
      lit = what === 'on';
      bus?.ir.emit(id, lit, ctx.time);
    },
    report: () => ({ irLit: lit, key: held() }),
  };
}

/**
 * An infrared LED's emitter: powered (by its own forward voltage, see the
 * block's `powerOn`) means lit. Its light is an IR message only while a
 * board's IR sender is in a mark; it goes out at the mark's end, as the LED
 * does a moment later (the engine runs no logic at power-off).
 */
export function irLed(element: DigitalBlockElement | undefined, bus: BusHub | null): LogicModel {
  const id = element?.id ?? '';
  let emitting = false;
  let generation = 0;
  const stop = (time: number) => {
    if (!emitting) return;
    emitting = false;
    bus?.ir.emit(id, false, time);
  };
  return {
    update(ctx, cause) {
      if (!bus) return;
      if (cause.type === 'power') {
        const end = bus.ir.markEnd(ctx.time);
        if (end === null) return;
        generation += 1;
        if (!emitting) bus.ir.emit(id, true, ctx.time);
        emitting = true;
        ctx.wake(end, `ir:${generation}`);
        return;
      }
      if (cause.type === 'wake' && cause.tag === `ir:${generation}`) stop(ctx.time);
    },
    report: () => ({ irLit: emitting }),
  };
}
