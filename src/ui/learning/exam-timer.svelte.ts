import { readStored, writeStored } from '../storage';
import { learningMode } from './mode.svelte';

const KEY = 'sparkbench.examTimer';

/** Timer lengths offered, in minutes (0: no timer). */
export const TIMER_CHOICES = [0, 1, 5, 10, 15, 20, 30] as const;

/**
 * The exam timer (#120): an optional time limit for a Mission or Quiz started
 * in exam mode. A small preference, so localStorage.
 */
class ExamTimerSetting {
  minutes = $state(parse(readStored(KEY)));

  /** Seconds allowed, or null when there is no timer (or exam mode is off). */
  get limit(): number | null {
    return learningMode.exam && this.minutes > 0 ? this.minutes * 60 : null;
  }

  set(minutes: number): void {
    this.minutes = parse(String(minutes));
    writeStored(KEY, String(this.minutes));
  }
}

function parse(text: string | null): number {
  const n = Number(text);
  return (TIMER_CHOICES as readonly number[]).includes(n) ? n : 0;
}

export const examTimer = new ExamTimerSetting();

/**
 * A countdown from `seconds`. Ticks once a second (a display, not the
 * simulation) and calls `onExpire` once when time runs out.
 */
export class Countdown {
  remaining = $state(0);
  readonly total: number;
  #timer: ReturnType<typeof setInterval> | null = null;
  #ends = 0;

  constructor(seconds: number, onExpire: () => void, now: () => number = Date.now) {
    this.total = seconds;
    this.remaining = seconds;
    this.#ends = now() + seconds * 1000;
    this.#timer = setInterval(() => {
      this.remaining = Math.max(0, Math.ceil((this.#ends - now()) / 1000));
      if (this.remaining === 0) {
        this.stop();
        onExpire();
      }
    }, 250);
  }

  /** Seconds used so far. */
  get used(): number {
    return this.total - this.remaining;
  }

  stop(): void {
    if (this.#timer !== null) clearInterval(this.#timer);
    this.#timer = null;
  }
}

/** `m:ss`. */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
