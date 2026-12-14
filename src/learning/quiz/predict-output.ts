import type { Check, Endpoint, PartSelector } from '../../model/checks/types';

/**
 * Predict-the-output Quiz rules (#85): the learner types a voltage or current,
 * then Runs the Circuit to reveal the measured value. There is no stored
 * answer: the solver works it out (ADR-0003), and a prediction is right when
 * it is within the question's tolerance band of what the Run measured.
 */

export type PredictQuantity = 'voltage' | 'current';

/** What a question asks for: across or through a Component, or at a point. */
export type PredictTarget =
  | { readonly quantity: PredictQuantity; readonly part: PartSelector }
  | { readonly quantity: 'netVoltage'; readonly at: Endpoint };

/** The unit a target is answered in. */
export function unitOf(target: PredictTarget): 'V' | 'A' {
  return target.quantity === 'current' ? 'A' : 'V';
}

const PREFIXES: Readonly<Record<string, number>> = {
  '': 1,
  m: 1e-3,
  milli: 1e-3,
  u: 1e-6,
  µ: 1e-6,
  μ: 1e-6,
  micro: 1e-6,
  k: 1e3,
  kilo: 1e3,
};
const UNITS: Readonly<Record<string, 'V' | 'A'>> = {
  v: 'V',
  volt: 'V',
  volts: 'V',
  a: 'A',
  amp: 'A',
  amps: 'A',
  ampere: 'A',
  amperes: 'A',
};

export type ParsedValue =
  | { readonly ok: true; readonly value: number }
  | { readonly ok: false; readonly reason: 'empty' | 'notANumber' | 'wrongUnit' };

/**
 * Reads a typed value with an optional unit: `4.5 V`, `4.5V`, `20mA`,
 * `0.02 A`, `20 milliamps`, `4,5 V`. A bare number is taken in the base unit
 * (volts or amps). A unit of the other kind (mV for a current) is refused.
 */
export function parseQuantity(input: string, unit: 'V' | 'A'): ParsedValue {
  const text = input.trim().toLowerCase().replace(/\s+/g, ' ');
  if (text === '') return { ok: false, reason: 'empty' };
  const match = /^([-+]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[-+]?\d+)?)\s*([a-zµμ]*)$/.exec(text);
  if (!match) return { ok: false, reason: 'notANumber' };
  const number = Number(match[1]!.replace(',', '.'));
  if (!Number.isFinite(number)) return { ok: false, reason: 'notANumber' };
  const suffix = match[2]!;
  if (suffix === '') return { ok: true, value: number };
  // Longest prefix first, so "milliamps" isn't read as "m" + "illiamps".
  for (const [prefix, scale] of Object.entries(PREFIXES).sort(
    (a, b) => b[0].length - a[0].length,
  )) {
    if (!suffix.startsWith(prefix)) continue;
    const rest = suffix.slice(prefix.length);
    if (rest === '' && prefix !== '') {
      // "20m" with no unit: the prefix alone, in the asked-for unit.
      return { ok: true, value: number * scale };
    }
    const found = UNITS[rest];
    if (found === undefined) continue;
    if (found !== unit) return { ok: false, reason: 'wrongUnit' };
    return { ok: true, value: Number((number * scale).toPrecision(12)) };
  }
  return { ok: false, reason: 'notANumber' };
}

/** Whether a prediction is within `tolerance` (a fraction) of the measured value. */
export function predictionCorrect(prediction: number, actual: number, tolerance: number): boolean {
  // A tiny absolute allowance so that "0" is right when nothing flows.
  const allowance = Math.max(Math.abs(actual) * tolerance, 1e-6);
  return Math.abs(prediction - actual) <= allowance;
}

/**
 * The measurement as a Step check with an open band, so the check engine's
 * `liveMeasurement` reads its value from the Run's samples.
 */
export function measurementCheck(target: PredictTarget, settle = 0.005): Check {
  if (target.quantity === 'netVoltage')
    return {
      type: 'measure',
      quantity: 'netVoltage',
      at: target.at,
      band: {},
      reason: 'predict',
      settle,
    };
  return {
    type: 'measure',
    quantity: target.quantity,
    part: target.part,
    band: {},
    reason: 'predict',
    settle,
  };
}

/** One run through a predict-the-output Quiz: first-try answers score (as in every Quiz). */
export class PredictRound {
  readonly total: number;
  #index = 0;
  readonly #results: boolean[] = [];

  constructor(total: number) {
    this.total = total;
  }

  get index(): number {
    return this.#index;
  }

  get finished(): boolean {
    return this.#index >= this.total;
  }

  get score(): number {
    return this.#results.filter(Boolean).length;
  }

  /** Each answered question: right first time or not. */
  get results(): readonly boolean[] {
    return this.#results;
  }

  /** Records the answer to the current question; the question is then revealed. */
  answer(correct: boolean): void {
    if (this.finished || this.#results.length > this.#index) return;
    this.#results.push(correct);
  }

  get answered(): boolean {
    return this.#results.length > this.#index;
  }

  next(): void {
    if (this.answered) this.#index += 1;
  }
}
