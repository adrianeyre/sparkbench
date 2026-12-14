import type { Circuit, PinSeat } from '../../model/circuit';

/**
 * Spot-the-fault Quiz rules (#84): each question shows a Circuit with one
 * mistake, and the learner clicks the faulty Component or Wire. Only answers
 * right first time, with no hint, score (as in every Quiz).
 *
 * Each question also says how to repair the mistake (`fix`), so a unit test
 * can prove the marked item really is the fault: the Circuit misbehaves in the
 * solver as given, and works once that one item is repaired.
 */

export type FaultTarget =
  | { readonly type: 'component'; readonly id: string }
  | { readonly type: 'wire'; readonly id: string };

export type FaultFix =
  /** The Wire shouldn't be there (a short across the battery). */
  | { readonly type: 'removeWire' }
  /**
   * A Wire end is in the wrong Hole (`from`, `to`: Hole ids), or, for a Wire
   * between Components on the Bench, on the wrong Pin (`fromPin`, `toPin`).
   */
  | {
      readonly type: 'moveWire';
      readonly from?: string;
      readonly to?: string;
      readonly fromPin?: PinRef;
      readonly toPin?: PinRef;
    }
  /** A two-Pin Component is the wrong way round. */
  | { readonly type: 'reverse' }
  /** A Component's Setting is wrong (a resistor far too small). */
  | {
      readonly type: 'setting';
      readonly setting: string;
      readonly value: number | string | boolean;
    }
  /** A Component's Pins are in the wrong Holes. */
  | { readonly type: 'movePins'; readonly pins: Readonly<Record<string, string>> };

/** A Pin on a Component, for a Wire end moved to another Pin. */
export interface PinRef {
  readonly componentId: string;
  readonly pinId: string;
}

export interface SpotQuestion {
  readonly id: string;
  readonly circuit: Circuit;
  readonly answer: FaultTarget;
  readonly fix: FaultFix;
}

const seat = (holeId: string): PinSeat => ({ type: 'hole', holeId });

/** The question's Circuit with its fault repaired. Throws if the fix doesn't suit the answer. */
export function applyFix(question: Pick<SpotQuestion, 'circuit' | 'answer' | 'fix'>): Circuit {
  const { circuit, answer, fix } = question;
  if (answer.type === 'wire') {
    const wire = circuit.wires.find((w) => w.id === answer.id);
    if (!wire) throw new Error(`no Wire ${answer.id}`);
    if (fix.type === 'removeWire')
      return { ...circuit, wires: circuit.wires.filter((w) => w !== wire) };
    if (fix.type === 'moveWire') {
      const move = (
        end: typeof wire.from,
        hole: string | undefined,
        pin: PinRef | undefined,
      ): typeof wire.from => {
        if (pin !== undefined) {
          if (!circuit.components.some((c) => c.id === pin.componentId))
            throw new Error(`no Component ${pin.componentId}`);
          return { type: 'pin', componentId: pin.componentId, pinId: pin.pinId };
        }
        return hole === undefined || end.type === 'pin'
          ? end
          : { ...end, type: 'hole' as const, holeId: hole };
      };
      return {
        ...circuit,
        wires: circuit.wires.map((w) =>
          w === wire
            ? {
                ...w,
                from: move(w.from, fix.from, fix.fromPin),
                to: move(w.to, fix.to, fix.toPin),
              }
            : w,
        ),
      };
    }
    throw new Error(`fix "${fix.type}" doesn't apply to a Wire`);
  }
  const component = circuit.components.find((c) => c.id === answer.id);
  if (!component) throw new Error(`no Component ${answer.id}`);
  let changed = component;
  if (fix.type === 'setting') {
    changed = { ...component, settings: { ...component.settings, [fix.setting]: fix.value } };
  } else if (fix.type === 'reverse' || fix.type === 'movePins') {
    if (component.placement.type !== 'board') throw new Error('only a Board Component can move');
    const pins = { ...component.placement.pins };
    if (fix.type === 'reverse') {
      const ids = Object.keys(pins);
      if (ids.length !== 2) throw new Error('reverse needs a two-Pin Component');
      const [a, b] = ids as [string, string];
      [pins[a], pins[b]] = [pins[b]!, pins[a]!];
    } else {
      for (const [pin, hole] of Object.entries(fix.pins)) {
        if (!(pin in pins)) throw new Error(`no Pin ${pin}`);
        pins[pin] = seat(hole);
      }
    }
    changed = { ...component, placement: { ...component.placement, pins } };
  } else {
    throw new Error(`fix "${fix.type}" doesn't apply to a Component`);
  }
  return {
    ...circuit,
    components: circuit.components.map((c) => (c === component ? changed : c)),
  };
}

export type SpotResult =
  { readonly correct: true; readonly finished: boolean } | { readonly correct: false };

/** One run through a spot-the-fault Quiz. */
export class SpotRound {
  readonly questions: readonly SpotQuestion[];
  #index = 0;
  #wrong = 0;
  #hinted = false;
  readonly #results: boolean[] = [];

  constructor(questions: readonly SpotQuestion[]) {
    this.questions = questions;
  }

  get index(): number {
    return this.#index;
  }

  get total(): number {
    return this.questions.length;
  }

  get current(): SpotQuestion | undefined {
    return this.questions[this.#index];
  }

  get finished(): boolean {
    return this.#index >= this.questions.length;
  }

  /** A wrong click (or asking) shows the hint; the answer then doesn't score. */
  get hinted(): boolean {
    return this.#hinted || this.#wrong > 0;
  }

  get score(): number {
    return this.#results.filter(Boolean).length;
  }

  /** Each answered question: right first time or not. */
  get results(): readonly boolean[] {
    return this.#results;
  }

  useHint(): void {
    if (!this.finished) this.#hinted = true;
  }

  answerWith(target: FaultTarget | null): SpotResult {
    const question = this.current;
    if (!question) return { correct: false };
    if (target && target.type === question.answer.type && target.id === question.answer.id) {
      this.#results.push(this.#wrong === 0 && !this.#hinted);
      this.#index += 1;
      this.#wrong = 0;
      this.#hinted = false;
      return { correct: true, finished: this.finished };
    }
    this.#wrong += 1;
    return { correct: false };
  }
}
