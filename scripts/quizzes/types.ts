/**
 * Quiz specs (`node scripts/generate-quizzes.ts`). A spec holds a Quiz's words
 * and, for each Circuit, a netlist that the Template auto-layout places on a
 * breadboard (ADR-0052). Spot-the-fault questions name a working Circuit and
 * the one fault to put in it; predict-the-output questions carry the worked
 * answer the unit tests hold the solver to.
 *
 * Specs only import types at run time, so the unit tests can read them.
 */
import type { PredictTarget } from '../../src/learning/quiz/predict-output';
import type { Topic } from '../../src/learning/content/types';
import type { TemplateShield } from '../templates/shield-layout';
import type { Circuit } from '../../src/model/circuit';
import type { PartSpec, SupplySpec } from '../templates/layout';

/**
 * A breadboard Circuit as a netlist: a supply on the top rails and the parts.
 * `supply: null` for none, when a part such as a mains supply powers it.
 */
export interface BoardSpec {
  readonly supply?: SupplySpec | null;
  readonly parts: readonly PartSpec[];
  /** #280 Shields: Shields stacked on the parts' Uno- or Mega-style boards. */
  readonly shields?: readonly TemplateShield[];
  /**
   * A hand-built Circuit in place of the auto-layout, for a build on other
   * Boards (a stripboard, a mini breadboard) or with connectors (#268, #290).
   * Find-the-part and predict-output only: spot-the-fault edits breadboard
   * strips. `parts` is then empty.
   */
  readonly circuit?: Circuit;
}

interface QuizBase {
  readonly id: string;
  readonly topic: Topic;
  readonly title: string;
  readonly summary: string;
}

/** Click each part the Quiz names. `ask` lists Component ids (`supply` is the supply). */
export interface FindSpec extends QuizBase {
  readonly type: 'find-the-part';
  readonly board: BoardSpec;
  readonly ask: readonly string[];
}

export interface ColourSpec extends QuizBase {
  readonly type: 'colour-bands';
  readonly questionCount: number;
}

/** A Pin of a part (its breadboard strip), or a supply rail. */
export type Point = { readonly part: string; readonly pin: string } | '+' | '-';

/** The Wire that joins a part's Pin to its net (to a rail, for `+` and `-`). */
export interface WireRef {
  readonly part: string;
  readonly pin: string;
}

/** The one mistake put into a working Circuit. */
export type FaultSpec =
  /** A two-Pin part turned round. */
  | { readonly type: 'reverse'; readonly part: string }
  /** A Setting with the wrong value. */
  | {
      readonly type: 'setting';
      readonly part: string;
      readonly setting: string;
      readonly value: number | string | boolean;
    }
  /** A Wire end pushed into a row of its own, a column away, so it joins nothing. */
  | { readonly type: 'unplug'; readonly wire: WireRef }
  /** A Wire's rail end on the other rail (+ for −, or − for +). */
  | { readonly type: 'otherRail'; readonly wire: WireRef }
  /** An extra Wire between two points (a short, or a bypass). */
  | {
      readonly type: 'extraWire';
      readonly from: Point;
      readonly to: Point;
      readonly colour?: string;
    }
  /** One Pin of a part in the same strip as another of its Pins. */
  | { readonly type: 'sameStrip'; readonly part: string; readonly pin: string; readonly to: string }
  /** One Pin of a part in a row of its own, so it joins nothing. */
  | { readonly type: 'loosePin'; readonly part: string; readonly pin: string };

export interface SpotQuestionSpec {
  readonly id: string;
  readonly question: string;
  readonly hint: string;
  readonly explain: string;
  /** The working Circuit. */
  readonly board: BoardSpec;
  readonly fault: FaultSpec;
}

export interface SpotSpec extends QuizBase {
  readonly type: 'spot-the-fault';
  readonly questions: readonly SpotQuestionSpec[];
}

export interface PredictQuestionSpec {
  readonly id: string;
  readonly question: string;
  readonly explain: string;
  readonly board: BoardSpec;
  readonly target: PredictTarget;
  /** Default 0.1. */
  readonly tolerance?: number;
  /** The answer worked by hand, as in the explanation. Must land in the band. */
  readonly byHand: number;
}

export interface PredictSpec extends QuizBase {
  readonly type: 'predict-output';
  readonly questions: readonly PredictQuestionSpec[];
}

export type QuizSpec = FindSpec | ColourSpec | SpotSpec | PredictSpec;
