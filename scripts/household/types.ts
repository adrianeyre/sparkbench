/**
 * Specs for `scripts/generate-household.ts`: the Household wiring Topic's
 * Templates, Lessons, Missions and Spot-the-fault Quizzes (#192-#198, #202).
 *
 * Household Components sit loose on the Bench beside the breadboard and are
 * joined Pin to Pin by Wires, so a spec names its parts and its Wires
 * (`'mains.L'` to `'lamp.L'`) rather than nets. A Wire end can also be a
 * breadboard Hole (`'bb:a30'`), for the few parts that sit on the board (a
 * doorbell's push button). `layout.ts` lays the parts out in tidy rows in
 * front of the board.
 *
 * Specs only import types at run time, so the unit tests can read them.
 */
import type { Check } from '../../src/model/checks/types';

export type Settings = Readonly<Record<string, number | string | boolean>>;

/** The issue an item belongs to, for the record. */
export type Issue = 197 | 198 | 200 | 201 | 202 | 291 | 300;

/** A Component in a spec. `holes` seats it on the breadboard (Pin → Hole) instead of the Bench. */
export interface PartSpec {
  readonly id: string;
  readonly def: string;
  readonly settings?: Settings;
  readonly holes?: Readonly<Record<string, string>>;
}

/** A Wire end: `component.pin`, or `bb:<hole>` for a breadboard Hole. */
export type End = string;
/** A Wire between two ends. */
export type Link = readonly [End, End];

/** A Circuit on the Bench: its parts (laid out in rows, in this order) and its Wires. */
export interface BenchSpec {
  readonly parts: readonly PartSpec[];
  readonly wires: readonly Link[];
  /** Part ids per row, front to back; by default parts fill rows left to right. */
  readonly rows?: readonly (readonly string[])[];
}

/** A breadboard Circuit laid out by the Template auto-layout (ADR-0052), for a low-voltage Lesson. */
export interface BoardCircuit {
  readonly board: {
    readonly supply?: { readonly def: string; readonly settings?: Settings };
    readonly parts: readonly {
      readonly id: string;
      readonly def: string;
      readonly pins: Readonly<Record<string, string>>;
      readonly settings?: Settings;
    }[];
  };
}

/** Something done during a Run: a Setting, a Stimulus, or Running on for a while. */
export type Action =
  | { readonly set: readonly [part: string, setting: string, value: number | string | boolean] }
  | { readonly stimulus: readonly [part: string, name: string, value: number | boolean] }
  | { readonly run: number };

/** What a Template, Lesson or Mission's live Circuit should do, checked by the generator. */
export interface Expect {
  /** Actions before the reading. */
  readonly play: readonly Action[];
  /** RMS current (A) through `element` (`component/primitive`) is within `[min, max]`. */
  readonly current: readonly [element: string, min: number, max: number];
}

/**
 * A scripted Run that checks what the words promise, for readings `Expect`
 * can't make: a temperature, a lamp lighting (#200, #201). `brightness` is
 * 0–1 of what a part gives at full power; a lamp's is its level for its wattage.
 */
export interface Probe {
  /** Runs on to simulated time `t` (s). */
  at(t: number): void;
  wait(seconds: number): void;
  stim(part: string, name: string, value: number | boolean): void;
  set(part: string, setting: string, value: number | string | boolean): void;
  expect(ok: boolean, what: string): void;
  temperature(part: string): number;
  brightness(part: string): number;
}

export interface TemplateSpec {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly run: string;
  readonly circuit: BenchSpec | BoardCircuit;
  readonly expect?: readonly Expect[];
  readonly probe?: (p: Probe) => void;
}

export interface LessonSpec {
  readonly id: string;
  /** Which issue it belongs to, for the record. */
  readonly issue: Issue;
  readonly circuit: BenchSpec | BoardCircuit;
  /**
   * English Markdown: `## title`, `summary`, `overview`, `components`,
   * `circuit`, `maths`, then any `## deeper:<id>`. The generator puts the
   * safety note at the start of the overview.
   */
  readonly words: string;
  readonly related?: readonly string[];
  readonly requires?: readonly string[];
  readonly expect?: readonly Expect[];
  readonly probe?: (p: Probe) => void;
  /**
   * The maths shows live values (`{{ heater.maxTemperature : °C }}`): only of
   * Settings, never of a mains voltage or current, which swing every cycle.
   */
  readonly liveValues?: boolean;
}

export interface StepSpec {
  readonly id: string;
  /** `## step:<id>`: what to do. */
  readonly text: string;
  /** `## tip:<id>`: a written tip, as household Steps have no Ghost hint. */
  readonly tip: string;
  /** Part ids the learner adds in this Step. */
  readonly add?: readonly string[];
  /** Wires the learner adds in this Step (each must be one of the Mission's `wires`). */
  readonly wires?: readonly Link[];
  /** This Step's own checks; earlier Steps' topology checks are added in front. */
  readonly check: readonly Check[];
  /** Settings, Stimuli and Runs the Step's words ask for. */
  readonly play?: readonly Action[];
}

export interface MissionSpec {
  readonly id: string;
  readonly issue: Issue;
  readonly title: string;
  readonly summary: string;
  readonly complete: string;
  /** The whole reference build. */
  readonly circuit: BenchSpec;
  readonly steps: readonly StepSpec[];
  /** Reason code → `## hint:<reason>`. Every reason in the checks needs one. */
  readonly hints: Readonly<Record<string, string>>;
  /** `## deeper:<id>` sections, in order. */
  readonly deeper: Readonly<Record<string, string>>;
}

/** The one mistake put into a working Circuit, and so its fix. */
export type FaultSpec =
  /** A Setting with the wrong value; the answer is the part, the fix puts the working value back. */
  | {
      readonly type: 'setting';
      readonly part: string;
      readonly setting: string;
      readonly value: number | string | boolean;
    }
  /** An extra Wire that shouldn't be there (a short); the fix removes it. */
  | { readonly type: 'extraWire'; readonly link: Link }
  /** One end of a working Wire on the wrong Pin; the fix moves it back. */
  | {
      readonly type: 'wrongPin';
      readonly link: Link;
      readonly end: 'from' | 'to';
      readonly wrong: End;
    };

export interface SpotQuestionSpec {
  readonly id: string;
  readonly question: string;
  readonly hint: string;
  readonly explain: string;
  /** The working Circuit. */
  readonly circuit: BenchSpec;
  readonly fault: FaultSpec;
}

export interface QuizSpec {
  readonly id: string;
  readonly issue: Issue;
  readonly title: string;
  readonly summary: string;
  readonly questions: readonly SpotQuestionSpec[];
}
