import type { DigitalBlockElement } from '../model';
import type { BusEnvironment, BusHub, BusRecorder, UartPort } from './bus';
import type { LogicContext, LogicModel } from './logic';

/**
 * RS-485, message by message (#270, ADR-0100, ADR-0063).
 *
 * An RS-485 bus is one differential pair, A and B, shared by every
 * transceiver on it. It is half duplex: a transceiver sends onto the pair only
 * while its driver is enabled (DE HIGH) and hears the pair only while its
 * receiver is enabled (/RE LOW). A message is the bytes one transceiver drives
 * onto the pair; it reaches every powered transceiver on the same A and B Nets
 * with a common ground and its receiver enabled, the sender's own included
 * (with DE and /RE tied, as most guides wire them, the sender doesn't hear
 * itself).
 *
 * A message is lost, with a reason, when:
 *
 * - the sender's driver is off (`driverOff`): DE was never raised, or was
 *   dropped before the bytes were out (no `Serial.flush()`);
 * - another transceiver's driver is enabled too (`collision`): two drivers
 *   fight over the pair, so nobody reads anything;
 * - a receiver's A and B are on the sender's B and A (`swapped`): it reads
 *   every bit inverted, so only framing errors;
 * - a receiver doesn't share the sender's ground (`noGround`).
 *
 * A pair with no terminator across A and B (a 120 Ω resistor, as at each end
 * of a real bus) still works on a short bench, but is flagged
 * (`noTermination`) so a Diagnosis can say so.
 *
 * ## Device-side API
 *
 * A transceiver registers an {@link Rs485Node} with `bus.rs485.add(node)`
 * (`bus` is the Run's {@link BusHub}) and sends with
 * `bus.rs485.send(node, bytes, baud, time)`. Its {@link Rs485Problems} since
 * the Run began are `bus.rs485.problems(block)`, and `bus.rs485.report(block)`
 * gives them as the flags its block reports with each sample (`rs485Swapped`
 * …), which the Diagnoses read.
 *
 * {@link rs485Transceiver} is the generic MAX485-style transceiver block
 * (`rs485Transceiver`): DI, RO, DE, /RE, A and B. A board talks to it with its
 * ordinary serial port and a Pin for DE and /RE, as with the real chip; it
 * takes what the board sends on DI as a UART relay (`UartPort.relay`), checks
 * DE once the bytes are going out, and passes what it hears on the pair to the
 * board's RX through RO.
 */

/** Below this resistance (Ω) across A and B, the pair counts as terminated: one 120 Ω end or two. */
export const TERMINATED_BELOW = 250;
/** The swing the oscilloscope draws on A and B (V): about what a 5 V transceiver drives. */
export const RS485_SWING = 3.5;

/** A transceiver on an RS-485 pair, as the bus sees it. */
export interface Rs485Node {
  readonly block: string;
  readonly component: string;
  readonly a: string;
  readonly b: string;
  readonly gnd: string;
  /** Whether its driver is enabled now (DE HIGH). */
  driverEnabled(): boolean;
  /** Whether its receiver is enabled now (/RE LOW). */
  receiverEnabled(): boolean;
  /** A message's bytes, the first starting at `time`, each 10 bit-times at `baud`. */
  receive(bytes: readonly number[], time: number, baud: number): void;
}

/** Why a message was lost, or (for `noTermination`) only flagged. */
export type Rs485Loss = 'driverOff' | 'collision' | 'swapped' | 'noGround' | 'noListener';

/** What went wrong on a transceiver's messages since the Run began. */
export interface Rs485Problems {
  driverOff: boolean;
  collision: boolean;
  swapped: boolean;
  noGround: boolean;
  noTermination: boolean;
  /** It sent, and no other transceiver heard it. */
  noListener: boolean;
}

export const noRs485Problems = (): Rs485Problems => ({
  driverOff: false,
  collision: false,
  swapped: false,
  noGround: false,
  noTermination: false,
  noListener: false,
});

const samePair = (n: Rs485Node, from: Rs485Node) => n.a === from.a && n.b === from.b;
const swappedPair = (n: Rs485Node, from: Rs485Node) => n.a === from.b && n.b === from.a;

export class Rs485Bus {
  readonly #env: BusEnvironment;
  readonly #recorder: BusRecorder;
  readonly #nodes: Rs485Node[] = [];
  readonly #problems = new Map<string, Rs485Problems>();

  constructor(env: BusEnvironment, recorder: BusRecorder) {
    this.#env = env;
    this.#recorder = recorder;
  }

  add(node: Rs485Node): void {
    this.#nodes.push(node);
  }

  /** A transceiver's problems since the Run began (made on first ask). */
  problems(block: string): Rs485Problems {
    let p = this.#problems.get(block);
    if (p === undefined) {
      p = noRs485Problems();
      this.#problems.set(block, p);
    }
    return p;
  }

  /** The problems as report flags, for a block's `report()` and the Diagnoses. */
  report(block: string): Record<string, boolean> {
    const p = this.#problems.get(block);
    if (p === undefined) return {};
    const out: Record<string, boolean> = {};
    if (p.driverOff) out.rs485DriverOff = true;
    if (p.collision) out.rs485Collision = true;
    if (p.swapped) out.rs485Swapped = true;
    if (p.noGround) out.rs485NoGround = true;
    if (p.noTermination) out.rs485NoTermination = true;
    if (p.noListener) out.rs485NoListener = true;
    return out;
  }

  /** Whether resistors across A and B terminate the pair. */
  terminated(a: string, b: string): boolean {
    const r = this.#env.resistanceBetween?.(a, b) ?? 0;
    return r <= TERMINATED_BELOW;
  }

  /**
   * A message driven onto the pair by `from`, the first byte starting at
   * `time`: how many other transceivers took it.
   */
  send(from: Rs485Node, bytes: readonly number[], baud: number, time: number): number {
    if (bytes.length === 0 || !(baud > 0)) return 0;
    const p = this.problems(from.block);
    const others = this.#nodes.filter(
      (n) =>
        n !== from && (samePair(n, from) || swappedPair(n, from)) && this.#env.powered(n.block),
    );
    let lost: Rs485Loss | null = null;
    let receivers = 0;
    if (!from.driverEnabled()) {
      p.driverOff = true;
      lost = 'driverOff';
    } else {
      const rivals = others.filter((n) => n.driverEnabled());
      if (rivals.length > 0) {
        p.collision = true;
        for (const r of rivals) this.problems(r.block).collision = true;
        lost = 'collision';
      }
    }
    if (lost === null) {
      if (!this.terminated(from.a, from.b)) p.noTermination = true;
      for (const n of [from, ...others]) {
        if (!n.receiverEnabled()) continue;
        if (swappedPair(n, from)) {
          p.swapped = true;
          this.problems(n.block).swapped = true;
          continue;
        }
        if (n.gnd !== from.gnd) {
          p.noGround = true;
          this.problems(n.block).noGround = true;
          continue;
        }
        n.receive(bytes, time, baud);
        if (n !== from) receivers += 1;
      }
      if (receivers === 0) {
        p.noListener = true;
        lost = others.some((n) => swappedPair(n, from) && n.receiverEnabled())
          ? 'swapped'
          : others.some((n) => n.gnd !== from.gnd && n.receiverEnabled())
            ? 'noGround'
            : 'noListener';
      }
    }
    this.#recorder.trace({
      kind: 'rs485',
      time,
      bitTime: 1 / baud,
      bytes: bytes.slice(0, 64),
      nets: { a: from.a, b: from.b },
      high: RS485_SWING,
    });
    this.#recorder.frame({
      bus: 'rs485',
      time,
      component: from.component,
      bytes: bytes.slice(0, 64),
      receivers,
      lost,
    });
    return receivers;
  }
}

/** The DI input's HIGH threshold (V): TTL-level, so a 3.3 V board's TX reads HIGH. */
const DI_HIGH = 2;

/**
 * A MAX485-style RS-485 transceiver (#270): DI, RO, DE, /RE (`re`), A and B
 * as the block's inputs (RO is listed as an input too, so the block knows its
 * Net) and RO its push-pull output. Bytes the board sends on DI go onto
 * the pair if DE is HIGH while they go out (checked halfway through the last
 * byte, so a Program that drops DE straight after `Serial.print` without
 * `Serial.flush()` loses them, as on the real chip); bytes on the pair come
 * out of RO, which idles HIGH while /RE is LOW and floats while it is HIGH.
 */
export function rs485Transceiver(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const id = element?.id ?? '';
  const component = element?.component ?? id;
  const node = (input: string) => element?.inputs[input]?.node;
  const di = node('di');
  const ro = node('ro') ?? `${id}#ro`;
  const a = node('a');
  const b = node('b');
  let de = false;
  let reHigh = false;
  let lastBaud: number | null = null;
  /** Messages from DI waiting for their DE check. */
  const waiting: { text: string; time: number; baud: number; checkAt: number }[] = [];

  let rsNode: Rs485Node | null = null;
  let port: UartPort | null = null;
  if (element && bus && di !== undefined && a !== undefined && b !== undefined) {
    const n: Rs485Node = {
      block: id,
      component,
      a,
      b,
      gnd: element.gnd,
      driverEnabled: () => de,
      receiverEnabled: () => !reHigh,
      receive(bytes, time, baud) {
        if (port === null) return;
        lastBaud = baud;
        bus.send(port, String.fromCharCode(...bytes), time);
      },
    };
    rsNode = n;
    const p: UartPort = {
      block: id,
      component,
      port: 0,
      tx: ro,
      rx: di,
      gnd: element.gnd,
      highAt: params.diHigh ?? DI_HIGH,
      baud: () => lastBaud,
      rxDamaged: () => false,
      // #286: a module's port, so a Python board's UART reaches it too (ADR-0063).
      device: true,
      receive: () => undefined,
      relay(text, time, baud) {
        const checkAt = time + ((text.length - 0.5) * 10) / baud;
        waiting.push({ text, time, baud, checkAt });
        bus.wake(id, checkAt, 'rs485');
      },
    };
    port = p;
    bus.rs485.add(n);
    bus.addPort(p);
  }

  const read = (ctx: LogicContext) => {
    de = ctx.inputs.de ?? false;
    reHigh = ctx.inputs.re ?? false;
  };
  const driveRo = (ctx: LogicContext) => {
    if (reHigh) ctx.release('ro');
    else ctx.drive('ro', true);
  };

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        waiting.length = 0;
        lastBaud = null;
      }
      read(ctx);
      if (cause.type === 'wake' && cause.tag === 'rs485' && bus && rsNode) {
        for (let i = 0; i < waiting.length;) {
          const w = waiting[i]!;
          if (w.checkAt > ctx.time + 1e-12) {
            i += 1;
            continue;
          }
          waiting.splice(i, 1);
          const bytes = Array.from(w.text, (c) => c.charCodeAt(0) & 0xff);
          bus.rs485.send(rsNode, bytes, w.baud, w.time);
        }
      }
      driveRo(ctx);
    },
    report() {
      return bus ? bus.rs485.report(id) : {};
    },
  };
}
