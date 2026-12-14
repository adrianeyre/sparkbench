/**
 * The wall-clock time a Run started at (#241): what a real-time clock chip
 * with its coin cell, a GPS module's satellites and MicroPython's
 * `machine.RTC` know at the moment power arrives. Simulated time then adds
 * to it, so these clocks count at the Run's Time scale.
 *
 * The page's solver worker reads the real clock when a Run starts; anything
 * else (tests, Templates, Mission plays) gets `DEFAULT_RUN_CLOCK`, so every
 * Run stays deterministic (ADR-0003).
 */
export interface RunClock {
  /** Unix time (s, UTC) at simulated time 0. */
  readonly utc: number;
  /** Local time minus UTC (s): a clock on a desk shows local time, a GPS module UTC. */
  readonly offset: number;
}

/** 11 December 2026, 09:30:00 UTC, a Friday: the Run clock when none is given. */
export const DEFAULT_RUN_CLOCK: RunClock = {
  utc: Date.UTC(2026, 11, 11, 9, 30, 0) / 1000,
  offset: 0,
};

/** The Run clock now, from the page's real clock (local time from its time zone). */
export function wallRunClock(now: Date): RunClock {
  return { utc: now.getTime() / 1000, offset: -now.getTimezoneOffset() * 60 };
}

/** A broken-down calendar time, as the clock chips and NMEA count it. */
export interface CalendarTime {
  readonly year: number;
  /** 1–12. */
  readonly month: number;
  /** 1–31. */
  readonly day: number;
  /** 0 Sunday … 6 Saturday. */
  readonly weekday: number;
  readonly hour: number;
  readonly minute: number;
  readonly second: number;
}

/** Seconds since 1970 (a whole number of them) as a calendar time, in UTC arithmetic. */
export function calendarOf(seconds: number): CalendarTime {
  const d = new Date(Math.floor(seconds) * 1000);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    weekday: d.getUTCDay(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
  };
}

/** A calendar time as seconds since 1970 (out-of-range fields roll over, as `Date.UTC` does). */
export function secondsOf(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
): number {
  return Date.UTC(year, month - 1, day, hour, minute, second) / 1000;
}
