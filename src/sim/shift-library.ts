/**
 * The board's side of the Arduino core's `shiftOut` and `shiftIn` (#245),
 * written in TypeScript as the Built-in libraries are (ADR-0062) and as the
 * AVR core's `wiring_shift.c` does it, one real edge at a time on the board's
 * Pins (ADR-0104):
 *
 * - `shiftOut(dataPin, clockPin, bitOrder, value)`: for each bit, set the
 *   data Pin, then pulse the clock high and low.
 * - `shiftIn(dataPin, clockPin, bitOrder)`: for each bit, set the clock high,
 *   read the data Pin, then set the clock low. (So with a 74HC165, whose
 *   rising clock shifts, the clock must already be high, or held by CLK INH,
 *   or the first bit is lost, just as on a real board.)
 *
 * Each call takes the time the writes take on an Uno (about 4 µs each): it
 * returns `{ wait }` and the same call carries on, as `pulseIn` does. A read
 * waits for the solver to settle after the clock edge first.
 */

/** What the functions need from the board. */
export interface ShiftHost {
  digitalWrite(pin: number, high: boolean, time: number): void;
  digitalRead(pin: number, time: number): boolean;
  /** See `McuHost.settleBeforeRead`. */
  settleBeforeRead(time: number): number | undefined;
}

/** `LSBFIRST` (0) and `MSBFIRST` (1), as in the Arduino core. */
export const LSBFIRST = 0;
export const MSBFIRST = 1;

/** Time one `digitalWrite` inside `shiftOut`/`shiftIn` takes on an Uno (s). */
export const SHIFT_STEP = 4e-6;

type Result = number | { wait: number } | undefined;

const bitOf = (value: number, i: number, order: number) =>
  ((order === LSBFIRST ? value >> i : value >> (7 - i)) & 1) === 1;

export function shiftLibrary(host: ShiftHost) {
  /** A `shiftOut` in progress: when its last edge is done. */
  let out: { key: string; until: number } | null = null;
  /** A `shiftIn` in progress: the next bit to read, and when. */
  let input: { key: string; bit: number; value: number; due: number } | null = null;

  /** Writes a whole byte's edges from `time`; returns when the last is done. */
  function writeByte(data: number, clock: number, order: number, value: number, time: number) {
    for (let i = 0; i < 8; i += 1) {
      const t = time + i * 3 * SHIFT_STEP;
      host.digitalWrite(data, bitOf(value, i, order), t);
      host.digitalWrite(clock, true, t + SHIFT_STEP);
      host.digitalWrite(clock, false, t + 2 * SHIFT_STEP);
    }
    return time + 24 * SHIFT_STEP;
  }

  function shiftOut(args: readonly number[], time: number): Result {
    const [data, clock, order, value] = args as [number, number, number, number];
    const key = args.join(',');
    if (out?.key === key) {
      if (time >= out.until - 1e-12) {
        out = null;
        return undefined;
      }
      return { wait: out.until };
    }
    out = { key, until: writeByte(data, clock, order, value & 0xff, time) };
    return { wait: out.until };
  }

  function shiftIn(args: readonly number[], time: number): Result {
    const [data, clock, order] = args as [number, number, number];
    const key = args.join(',');
    if (input?.key !== key) {
      host.digitalWrite(clock, true, time);
      input = { key, bit: 0, value: 0, due: time + SHIFT_STEP };
      return { wait: input.due };
    }
    if (time < input.due - 1e-12) return { wait: input.due };
    const settle = host.settleBeforeRead(time);
    if (settle !== undefined && settle > time) return { wait: settle };
    if (host.digitalRead(data, time))
      input.value |= 1 << (order === LSBFIRST ? input.bit : 7 - input.bit);
    host.digitalWrite(clock, false, time);
    input.bit += 1;
    if (input.bit === 8) {
      const value = input.value;
      input = null;
      return value;
    }
    host.digitalWrite(clock, true, time + SHIFT_STEP);
    input.due = time + 2 * SHIFT_STEP;
    return { wait: input.due };
  }

  return {
    /** Carries out `shiftOut` or `shiftIn`; undefined for any other call. */
    call(name: string, args: readonly number[], time: number): Result | null {
      if (name === 'shiftOut') return shiftOut(args, time) ?? null;
      if (name === 'shiftIn') return shiftIn(args, time);
      return undefined;
    },
    /** Writes a byte's edges for a Python driver: returns when the last is done. */
    writeByte,
    reset() {
      out = null;
      input = null;
    },
  };
}
