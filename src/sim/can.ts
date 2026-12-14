import type { BusEnvironment, BusRecorder } from './bus';
import { TERMINATED_BELOW } from './rs485';
import {
  CAN_IFS_BITS,
  canCrc15,
  canFrame,
  canFrameBits,
  canFrameTime,
  type CanField,
  type CanFrame,
} from '../model/can-frame';

export {
  CAN_IFS_BITS,
  canCrc15,
  canFrame,
  canFrameBits,
  canFrameTime,
  type CanField,
  type CanFrame,
};

/**
 * CAN, message by message (#270, ADR-0100, ADR-0063).
 *
 * A CAN bus is a CANH and CANL pair shared by every node on it. A frame is
 * an identifier (11 bits, or 29 when extended), a remote-request flag and up
 * to 8 data bytes. The bus works as the real one does, a frame at a time:
 *
 * - **Arbitration by ID.** Frames waiting when the bus comes free (or asked
 *   for within one bit-time of each other) go out lowest identifier first: a
 *   dominant 0 bit wins, so a standard frame beats an extended one with the
 *   same base ID, and a data frame beats a remote request. The others wait
 *   and go next.
 * - **ACK.** Every other node on the bus, at the same bit rate and in normal
 *   mode, acknowledges a good frame, whatever its filters keep. A node alone
 *   on the bus gets no ACK: its transmit error counter (TEC) rises by 8 at
 *   each try until it is error-passive (128), where an ACK error no longer
 *   raises it (ISO 11898-1). The hub gives the frame up then (a real
 *   controller would keep retrying), so the Program sees it fail.
 * - **Errors.** A bus with no terminator across CANH and CANL (`noTermination`:
 *   the recessive level never returns), a node at another bit rate on the bus
 *   (`bitrate`: its error flags wreck every frame) and a node whose CANH and
 *   CANL are swapped (`swapped`: it reads every dominant bit as recessive)
 *   lose frames. Bit errors raise the TEC by 8 each try, up to bus-off
 *   (256), where the node stops; the receivers' REC rises by 1.
 * - **Delivery.** A good frame reaches every other node on the bus with a
 *   common ground whose acceptance filters keep it, into a small receive
 *   queue (2 frames by default, as the MCP2515's two buffers); a full queue
 *   loses the newest (`rxOverflow`).
 *
 * Frame timing: the frame's real bit count, stuff bits included (see
 * {@link canFrameBits}), plus the 3-bit interframe space, at the bit rate.
 *
 * ## Device-side and board-side API
 *
 * A CAN controller is a {@link CanController}: an MCP2515 device makes one
 * for its chip, and a board with a built-in controller (an ESP32's TWAI) can
 * make one too. Its methods are what the C libraries and Python modules call:
 * `begin(bitrate, time)`, `setMode`, `setFilters`, `send(frame, time)`,
 * `txStatus(time)`, `available(time)`, `read(time)`, `errors(time)` and
 * `report()` (the flags its block reports with each sample: `canNoAck` …,
 * which the Diagnoses read). Every call takes the simulated time and first
 * lets the bus finish whatever frames have ended by then. `onFrame` is called
 * when a frame arrives (an MCP2515 pulling INT LOW). With `link.wake`, the
 * bus also wakes the controller's block (tag `can`) when a frame it sent or
 * may receive ends, so a device can act then.
 */

/** The arbitration field's bits: lower wins. */
function arbitration(frame: CanFrame): number[] {
  const { bits, fields } = canFrameBits(frame);
  const end = fields.find((f) => f.kind === 'rtr')!.end;
  const ide = fields.find((f) => f.kind === 'ide')!.end;
  return bits.slice(1, Math.max(end, ide));
}

function beats(a: CanFrame, b: CanFrame): boolean {
  const x = arbitration(a);
  const y = arbitration(b);
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i]! < y[i]!;
  return x.length < y.length;
}

/** The transmit error counter where a node goes error-passive, and bus-off. */
export const CAN_ERROR_PASSIVE = 128;
export const CAN_BUS_OFF = 256;

export type CanErrorState = 'active' | 'passive' | 'busOff';
/** Normal; listen-only (hears, never sends or ACKs); loopback (its frames go only to itself). */
export type CanMode = 'normal' | 'listenOnly' | 'loopback';
/** Why a frame failed. */
export type CanLoss = 'noAck' | 'noTermination' | 'bitrate' | 'swapped' | 'noGround';

/** Where a controller sits on the Circuit, as the bus sees it. */
export interface CanLink {
  readonly block: string;
  readonly component: string;
  readonly canh: string;
  readonly canl: string;
  readonly gnd: string;
  /** Wake the block (tag `can`) when a frame it sent or may receive ends. */
  readonly wake?: boolean;
}

/** What went wrong on a controller's frames since it began. */
export interface CanProblems {
  noAck: boolean;
  noTermination: boolean;
  bitrate: boolean;
  swapped: boolean;
  noGround: boolean;
  rxOverflow: boolean;
  busOff: boolean;
}

export const noCanProblems = (): CanProblems => ({
  noAck: false,
  noTermination: false,
  bitrate: false,
  swapped: false,
  noGround: false,
  rxOverflow: false,
  busOff: false,
});

/** An acceptance filter: a frame is kept when `(frame.id & mask) === (id & mask)`. */
export interface CanFilter {
  readonly id: number;
  readonly mask: number;
  /** Only frames of this kind; either when left out. */
  readonly extended?: boolean;
}

/** The last frame a controller sent: still going, sent (acknowledged), or failed. */
export type CanTxStatus = 'idle' | 'pending' | 'sent' | 'failed';

/**
 * One CAN controller: an MCP2515's chip, or a board's built-in one. See the
 * file's notes for the API the libraries call.
 */
export class CanController {
  readonly link: CanLink;
  readonly #bus: CanBus | null;
  readonly rxCapacity: number;
  /** Bits a second, or null before `begin`. */
  bitrate: number | null = null;
  mode: CanMode = 'normal';
  tec = 0;
  rec = 0;
  problems: CanProblems = noCanProblems();
  /** Called when a frame arrives in the receive queue, at its end time. */
  onFrame: ((frame: CanFrame, time: number) => void) | null = null;
  readonly #rx: { frame: CanFrame; at: number }[] = [];
  #filters: readonly CanFilter[] = [];
  #tx: { status: CanTxStatus; reason: CanLoss | null } = { status: 'idle', reason: null };

  constructor(bus: CanBus | null, link: CanLink, options: { rxCapacity?: number } = {}) {
    this.link = link;
    this.#bus = bus;
    this.rxCapacity = options.rxCapacity ?? 2;
    bus?.add(this);
  }

  /** Starts at `bitrate` (bits a second), error counters cleared, in normal mode. */
  begin(bitrate: number, time: number): void {
    this.#bus?.settle(time);
    this.bitrate = bitrate > 0 ? bitrate : null;
    this.mode = 'normal';
    this.tec = 0;
    this.rec = 0;
    this.#rx.length = 0;
    this.#tx = { status: 'idle', reason: null };
    this.#bus?.forget(this);
  }

  /** Stops: it neither sends nor hears. */
  end(time: number): void {
    this.#bus?.settle(time);
    this.bitrate = null;
    this.#bus?.forget(this);
  }

  /** Back to how power-up leaves it. */
  reset(): void {
    this.bitrate = null;
    this.mode = 'normal';
    this.tec = 0;
    this.rec = 0;
    this.problems = noCanProblems();
    this.#rx.length = 0;
    this.#filters = [];
    this.#tx = { status: 'idle', reason: null };
    this.#bus?.forget(this);
  }

  setMode(mode: CanMode, time: number): void {
    this.#bus?.settle(time);
    this.mode = mode;
  }

  /** Acceptance filters; none keeps every frame. */
  setFilters(filters: readonly CanFilter[]): void {
    this.#filters = filters;
  }

  /** Whether its filters keep `frame`. */
  accepts(frame: CanFrame): boolean {
    if (this.#filters.length === 0) return true;
    return this.#filters.some(
      (f) =>
        (f.extended === undefined || f.extended === frame.extended) &&
        ((frame.id ^ f.id) & f.mask) === 0,
    );
  }

  state(): CanErrorState {
    if (this.tec >= CAN_BUS_OFF) return 'busOff';
    if (this.tec >= CAN_ERROR_PASSIVE || this.rec >= CAN_ERROR_PASSIVE) return 'passive';
    return 'active';
  }

  /** Whether it takes part on the bus: begun and not bus-off. */
  get active(): boolean {
    return this.bitrate !== null && this.state() !== 'busOff';
  }

  /**
   * Asks to send `frame` at `time`: false when it can't (not begun, bus-off,
   * listen-only, or its last frame is still waiting).
   */
  send(frame: CanFrame, time: number): boolean {
    this.#bus?.settle(time);
    if (!this.active || this.mode === 'listenOnly' || this.#tx.status === 'pending') return false;
    if (this.mode === 'loopback') {
      this.#tx = { status: 'sent', reason: null };
      this.deliver(frame, time + canFrameTime(frame, this.bitrate!));
      return true;
    }
    if (!this.#bus) {
      this.#tx = { status: 'failed', reason: 'noAck' };
      this.problems.noAck = true;
      return true;
    }
    this.#tx = { status: 'pending', reason: null };
    this.#bus.queue(this, frame, time);
    return true;
  }

  /** How the last frame it sent went. */
  txStatus(time: number): CanTxStatus {
    this.#bus?.settle(time);
    return this.#tx.status;
  }

  /** Why the last frame failed, or null. */
  txError(time: number): CanLoss | null {
    this.#bus?.settle(time);
    return this.#tx.reason;
  }

  /** Frames in the receive queue that have arrived by `time`. */
  available(time: number): number {
    this.#bus?.settle(time);
    return this.#rx.filter((r) => r.at <= time + 1e-12).length;
  }

  /** The oldest frame that has arrived, taken from the queue, or null. */
  read(time: number): CanFrame | null {
    this.#bus?.settle(time);
    const first = this.#rx[0];
    if (first === undefined || first.at > time + 1e-12) return null;
    this.#rx.shift();
    return first.frame;
  }

  /** The error counters and state at `time`. */
  errors(time: number): { tec: number; rec: number; state: CanErrorState } {
    this.#bus?.settle(time);
    return { tec: this.tec, rec: this.rec, state: this.state() };
  }

  /** The flags its block reports with each sample, for the Diagnoses. */
  report(): Record<string, number | boolean> {
    const p = this.problems;
    const out: Record<string, number | boolean> = {};
    if (this.bitrate !== null) out.canBitrate = this.bitrate;
    if (this.tec > 0) out.canTec = this.tec;
    if (this.rec > 0) out.canRec = this.rec;
    if (p.noAck) out.canNoAck = true;
    if (p.noTermination) out.canNoTermination = true;
    if (p.bitrate) out.canBitrateMismatch = true;
    if (p.swapped) out.canSwapped = true;
    if (p.noGround) out.canNoGround = true;
    if (p.rxOverflow) out.canRxOverflow = true;
    if (p.busOff) out.canBusOff = true;
    return out;
  }

  // ---- called by the bus ------------------------------------------------------

  /** A frame arriving at `time` (kept if the filters and queue allow). */
  deliver(frame: CanFrame, time: number): void {
    if (!this.accepts(frame)) return;
    if (this.#rx.length >= this.rxCapacity) {
      this.problems.rxOverflow = true;
      return;
    }
    this.#rx.push({ frame, at: time });
    this.onFrame?.(frame, time);
  }

  /** The bus finished this controller's frame. */
  finished(ok: boolean, reason: CanLoss | null): void {
    this.#tx = { status: ok ? 'sent' : 'failed', reason };
  }
}

interface Pending {
  readonly from: CanController;
  readonly frame: CanFrame;
  readonly requested: number;
  readonly key: string;
}

/** The Nets of a bus, either way round. */
const busKey = (l: CanLink) => [l.canh, l.canl].sort().join('|');
const sameWay = (a: CanLink, b: CanLink) => a.canh === b.canh && a.canl === b.canl;

/** The CAN buses of a Run (one per CANH and CANL pair), on the bus hub. */
export class CanBus {
  readonly #env: BusEnvironment;
  readonly #recorder: BusRecorder;
  readonly #nodes: CanController[] = [];
  #pending: Pending[] = [];
  /** When each bus is next free (s). */
  readonly #freeAt = new Map<string, number>();

  constructor(env: BusEnvironment, recorder: BusRecorder) {
    this.#env = env;
    this.#recorder = recorder;
  }

  add(node: CanController): void {
    this.#nodes.push(node);
  }

  /** Drops a controller's waiting frame (it began again, or stopped). */
  forget(node: CanController): void {
    this.#pending = this.#pending.filter((p) => p.from !== node);
  }

  /** A frame asked for at `time`; it goes when it wins the bus. */
  queue(from: CanController, frame: CanFrame, time: number): void {
    const key = busKey(from.link);
    this.#pending.push({ from, frame, requested: time, key });
    // Wake whoever wants it once this frame could have ended.
    const end = Math.max(time, this.#freeAt.get(key) ?? -Infinity);
    const at = end + canFrameTime(frame, from.bitrate ?? 1);
    for (const n of this.#nodes)
      if (n.link.wake && busKey(n.link) === key) this.#env.wake(n.link.block, at, 'can');
  }

  /** Finishes every frame that has ended by `now`, in the order the bus sends them. */
  settle(now: number): void {
    // Each bus (CANH and CANL pair) on its own: a frame on one never waits for another's.
    for (const key of new Set(this.#pending.map((p) => p.key))) {
      for (;;) {
        const waiting = this.#pending.filter((p) => p.key === key);
        if (waiting.length === 0) break;
        const free = this.#freeAt.get(key) ?? -Infinity;
        const start = Math.max(free, Math.min(...waiting.map((p) => p.requested)));
        // Everyone asking by the first bit takes part in arbitration.
        const contenders = waiting.filter(
          (p) => p.requested <= start + 1 / (p.from.bitrate ?? 1) + 1e-12,
        );
        let winner = contenders[0]!;
        for (const c of contenders.slice(1)) if (beats(c.frame, winner.frame)) winner = c;
        const outcome = this.#attempt(winner, start);
        if (outcome.end > now + 1e-12) break;
        this.#pending = this.#pending.filter((x) => x !== winner);
        this.#freeAt.set(key, outcome.end);
        outcome.apply();
      }
    }
  }

  /** What sending `p` from `start` does: when the bus is free again, and the effects. */
  #attempt(p: Pending, start: number): { end: number; apply: () => void } {
    const from = p.from;
    const bitrate = from.bitrate ?? 1;
    const duration = canFrameTime(p.frame, bitrate);
    if (!from.active) {
      return { end: start, apply: () => from.finished(false, null) };
    }
    const others = this.#nodes.filter(
      (n) => n !== from && busKey(n.link) === p.key && this.#env.powered(n.link.block),
    );
    const listening = others.filter((n) => n.active);
    const terminated =
      (this.#env.resistanceBetween?.(from.link.canh, from.link.canl) ?? 0) <= TERMINATED_BELOW;
    let reason: CanLoss | null = null;
    const mismatched = listening.filter(
      (n) => sameWay(n.link, from.link) && n.bitrate !== bitrate && n.mode !== 'listenOnly',
    );
    const receivers = listening.filter(
      (n) => sameWay(n.link, from.link) && n.link.gnd === from.link.gnd && n.bitrate === bitrate,
    );
    const ackers = receivers.filter((n) => n.mode === 'normal');
    if (!terminated) reason = 'noTermination';
    else if (mismatched.length > 0) reason = 'bitrate';
    else if (ackers.length === 0) {
      if (listening.some((n) => !sameWay(n.link, from.link))) reason = 'swapped';
      else if (listening.some((n) => n.link.gnd !== from.link.gnd)) reason = 'noGround';
      else reason = 'noAck';
    }
    const ok = reason === null;
    const record = () => {
      this.#recorder.trace({
        kind: 'can',
        time: start,
        bitTime: 1 / bitrate,
        bytes: [...p.frame.data],
        nets: { canh: from.link.canh, canl: from.link.canl },
        high: 1,
        can: { id: p.frame.id, extended: p.frame.extended, remote: p.frame.remote, ack: ok },
      });
      this.#recorder.frame({
        bus: 'can',
        time: start,
        component: from.link.component,
        bytes: [...p.frame.data],
        id: p.frame.id,
        extended: p.frame.extended,
        remote: p.frame.remote,
        receivers: ok ? receivers.length : 0,
        lost: reason,
      });
    };
    if (ok) {
      const end = start + duration;
      return {
        end,
        apply: () => {
          record();
          from.tec = Math.max(0, from.tec - 1);
          from.finished(true, null);
          for (const n of receivers) {
            n.rec = Math.max(0, n.rec - 1);
            n.deliver(p.frame, end);
          }
        },
      };
    }
    // Retried until the counter stops rising: error-passive for a missing ACK, else bus-off.
    const limit = reason === 'noAck' ? CAN_ERROR_PASSIVE : CAN_BUS_OFF;
    const tries = from.tec >= limit ? 1 : Math.ceil((limit - from.tec) / 8);
    return {
      end: start + tries * duration,
      apply: () => {
        record();
        if (from.tec < limit) from.tec += 8 * tries;
        const problems = from.problems;
        if (reason === 'noAck') problems.noAck = true;
        if (reason === 'noTermination') problems.noTermination = true;
        if (reason === 'bitrate') problems.bitrate = true;
        if (reason === 'swapped') problems.swapped = true;
        if (reason === 'noGround') problems.noGround = true;
        if (from.state() === 'busOff') problems.busOff = true;
        from.finished(false, reason);
        for (const n of listening) {
          if (reason === 'noTermination') n.problems.noTermination = true;
          if (reason === 'bitrate' && mismatched.includes(n)) n.problems.bitrate = true;
          if (reason === 'swapped' && !sameWay(n.link, from.link)) n.problems.swapped = true;
          if (reason !== 'noAck') n.rec = Math.min(255, n.rec + tries);
        }
      },
    };
  }
}
