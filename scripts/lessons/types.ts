/**
 * Lesson specs for `scripts/generate-lessons.ts`: a netlist the breadboard
 * auto-layout turns into the Lesson's Circuit (as for Templates, ADR-0052),
 * the English words, and an optional check that the live Circuit does what
 * the words say.
 */
import type { PartSpec, Settings } from '../templates/layout';
import type { Probe } from './probe';

export type { PartSpec, Settings };

export type LessonTopic =
  | 'basics'
  | 'resistors'
  | 'leds-and-diodes'
  | 'capacitors'
  | 'switches-and-buttons'
  | 'transistors'
  | 'sensors'
  | 'op-amps-and-comparators'
  | '555-timer'
  | 'logic-and-digital'
  | 'circuit-laws'
  | 'screens-and-displays'
  | 'robots'
  | 'power-supplies-and-batteries'
  | 'motors-and-movement'
  | 'communication-and-wireless'
  | 'thyristors-and-power-switching';

export interface LessonSpec {
  readonly id: string;
  readonly topic: LessonTopic;
  /**
   * The supply across the top rails; a 9 V battery called `battery` by default.
   * `null` for none, when a part such as a mains supply powers the Circuit.
   */
  readonly supply?: {
    readonly def: string;
    readonly id?: string;
    readonly settings?: Settings;
  } | null;
  readonly parts: readonly PartSpec[];
  /** Missions and Quizzes to link, e.g. `missions/light-an-led`. */
  readonly related?: readonly string[];
  readonly requires?: readonly string[];
  /** The Circuit is meant to raise a Fault when it Runs. */
  readonly expectFault?: boolean;
  /**
   * English Markdown: `## title`, `summary`, `overview`, `components`,
   * `circuit`, `maths`, then any `## deeper:<id>` sections.
   */
  readonly words: string;
  /** Drives a fresh Run of the Circuit and throws if it doesn't behave as the words say. */
  readonly check?: (probe: Probe) => void;
}
