import type { Circuit } from '../../model/circuit';
import type { Check } from '../../model/checks/types';
import type { StimulusValue } from '../../model/definitions/types';
import type { Sections } from './markdown';
import type { PredictTarget } from '../quiz/predict-output';
import type { SpotQuestion } from '../quiz/spot-the-fault';

/** The kinds of learning content, each a folder under `content/`. */
export const CONTENT_KINDS = [
  'missions',
  'lessons',
  'quizzes',
  'challenges',
  'badges',
  'templates',
] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

/**
 * The ten Lesson topics, in course order, then the foundational theory
 * Lessons on Kirchhoff's laws and the Wheatstone bridge (PRD §6.8), then
 * Microcontroller boards (#166-#171), Screens and displays (#253), Robots: driving
 * the Robot chassis in the Arena (#211), the four Topics for every buyable part
 * (#265: power, motors, communication and power switching), then Household
 * wiring (#197). Names are UI messages.
 */
const COURSE_TOPICS = [
  'basics',
  'resistors',
  'leds-and-diodes',
  'capacitors',
  'switches-and-buttons',
  'transistors',
  'sensors',
  'op-amps-and-comparators',
  '555-timer',
  'logic-and-digital',
  'circuit-laws',
  'microcontroller-boards',
  'screens-and-displays',
  'robots',
  'power-supplies-and-batteries',
  'motors-and-movement',
  'communication-and-wireless',
  'thyristors-and-power-switching',
] as const;

export const LESSON_TOPICS = [...COURSE_TOPICS, 'household-wiring'] as const;

/**
 * The topics Templates are numbered in: the course topics, then Sound and
 * music (ADR-0058), which only Templates use for now, so the Lessons page
 * leaves it out, then Household wiring (#197).
 */
export const TEMPLATE_TOPICS = [...COURSE_TOPICS, 'sound-and-music', 'household-wiring'] as const;

/** Every topic. */
export const TOPICS = TEMPLATE_TOPICS;
export type Topic = (typeof TOPICS)[number];

/** `missions/blink-an-led`: a kind and an id. Used for unlock rules. */
export type ContentRef = `${ContentKind}/${string}`;

/** A translucent suggestion on the Bench for one Step (#48). Never written to the Circuit. */
export type Ghost =
  | {
      readonly type: 'component';
      readonly definitionId: string;
      readonly boardId: string;
      /** Pin id → Hole id. */
      readonly pins: Readonly<Record<string, string>>;
      readonly rotation: number;
    }
  | {
      readonly type: 'wire';
      readonly boardId: string;
      /** Hole ids. */
      readonly from: string;
      readonly to: string;
    }
  /** A board that sits on the Bench (#166), at a Bench position (mm). */
  | {
      readonly type: 'benchComponent';
      readonly definitionId: string;
      readonly x: number;
      readonly z: number;
      readonly rotation: number;
    }
  /**
   * A Wire from a Hole to a header Pin of a board (#166), found on the Bench by
   * its definition: the learner places the board, so its id isn't known.
   */
  | {
      readonly type: 'headerWire';
      readonly boardId: string;
      /** Hole id. */
      readonly from: string;
      readonly definitionId: string;
      readonly pin: string;
    };

export interface MissionStep {
  readonly id: string;
  readonly check: Check;
  readonly ghost: readonly Ghost[];
  /** Switches Pin callouts on while this Step is the current one (#252). */
  readonly pinCallouts?: boolean;
}

interface ItemBase {
  readonly id: string;
  readonly order: number;
  readonly topic: Topic;
  /** Items that must be completed first (#51). */
  readonly requires: readonly ContentRef[];
}

export interface Mission extends ItemBase {
  readonly circuit: Circuit;
  readonly steps: readonly MissionStep[];
  /** Ids of optional "Go deeper" sections (`## deeper:<id>`), shown when the Mission is complete. */
  readonly deeper: readonly string[];
  /** Overrides the global Component tolerances setting while the Mission is open (#78). */
  readonly tolerances?: boolean;
  /**
   * Starting Programs by board Component id and language (#253): choosing a
   * board's other language during the Mission starts from this one.
   */
  readonly programs?: Readonly<Record<string, { readonly c?: string; readonly python?: string }>>;
}

export interface Lesson extends ItemBase {
  readonly circuit: Circuit;
  /** Ids of optional "Go deeper" sections (`## deeper:<id>`). */
  readonly deeper: readonly string[];
  /** Missions and Quizzes on the same topic, linked from the Lesson (#89). */
  readonly related: readonly ContentRef[];
  /**
   * The live Circuit is meant to raise a Fault when it Runs (the Fault is the
   * point of the Lesson). Every other Lesson's Circuit must Run without one.
   */
  readonly expectFault: boolean;
  /** Switches Pin callouts on for the Lesson's Bench (#252). Lessons have no Steps. */
  readonly pinCallouts?: boolean;
}

export interface FindThePartQuiz extends ItemBase {
  readonly type: 'find-the-part';
  readonly circuit: Circuit;
  /** Each question names the kind of the Component `answer`. */
  readonly questions: readonly { readonly id: string; readonly answer: string }[];
}

export interface ColourBandQuiz extends ItemBase {
  readonly type: 'colour-bands';
  readonly questionCount: number;
}

/** Spot the fault (#84): click the faulty Component or Wire in each question's Circuit. */
export interface SpotTheFaultQuiz extends ItemBase {
  readonly type: 'spot-the-fault';
  readonly questions: readonly SpotQuestion[];
}

/** One predict-the-output question: no stored answer, the solver works it out (#85). */
export interface PredictQuestion {
  readonly id: string;
  readonly circuit: Circuit;
  readonly target: PredictTarget;
  /** How close a prediction must be, as a fraction of the measured value (e.g. 0.1). */
  readonly tolerance: number;
}

/** Predict the output (#85): type a voltage or current, then Run to check it. */
export interface PredictOutputQuiz extends ItemBase {
  readonly type: 'predict-output';
  readonly questions: readonly PredictQuestion[];
}

/**
 * Find the part on a board (#182): each question names one of the board's
 * Board features, asked in the order the definition lists them, so every
 * feature is asked about.
 */
export interface FindTheFeatureQuiz extends ItemBase {
  readonly type: 'find-the-feature';
  /** The board's definition id. */
  readonly board: string;
}

/**
 * Rebuild the board (#183): the board's Board features with leads go into a
 * tray, and the learner places each back on its footprint, the right way
 * round, and solders every joint. The best (shortest) time is kept.
 */
export interface RebuildBoardQuiz extends ItemBase {
  readonly type: 'rebuild-board';
  readonly board: string;
}

export type Quiz =
  | FindThePartQuiz
  | ColourBandQuiz
  | SpotTheFaultQuiz
  | PredictOutputQuiz
  | FindTheFeatureQuiz
  | RebuildBoardQuiz;

export interface Challenge extends ItemBase {
  /** Reach a measured target within a band (#55), or fix a faulty layout (#56). */
  readonly type: 'target' | 'debug';
  /** Components the parts drawer offers during the Challenge (empty: all of them). */
  readonly allowedComponents: readonly string[];
  /** The starting Circuit. A Debug-this one is faulty in layout, never pre-damaged (ADR-0016). */
  readonly circuit: Circuit;
  /**
   * Stimuli each Run starts with, by Component id then Stimulus (a dim room
   * for an LDR, a magnet far away, a ripe tomato in front of a colour sensor):
   * Run state, never part of the Circuit (ADR-0022, ADR-0088).
   */
  readonly stimuli?: Readonly<Record<string, Readonly<Record<string, StimulusValue>>>>;
  /** What a working answer does: any build that passes it is accepted (ADR-0017). */
  readonly check: Check;
}

/** When a badge is awarded, over the progress record (#51). */
export interface BadgeCondition {
  readonly kind: Exclude<ContentKind, 'badges' | 'templates'>;
  /** At least this many of the kind completed (default: all of `ids`, or 1). */
  readonly count?: number;
  /** Only these items count. */
  readonly ids?: readonly string[];
  /** Only results earned in exam mode count (#52). */
  readonly exam?: boolean;
}

/**
 * A ready-made Circuit that opens in the Sandbox ready to Run (#97). Its words
 * (title, summary and what to try once it runs) are in the Markdown.
 */
export interface Template extends ItemBase {
  readonly circuit: Circuit;
}

export interface Badge {
  readonly id: string;
  readonly order: number;
  readonly condition: BadgeCondition;
}

export interface ContentByKind {
  readonly missions: Mission;
  readonly lessons: Lesson;
  readonly quizzes: Quiz;
  readonly challenges: Challenge;
  readonly badges: Badge;
  readonly templates: Template;
}

/** An item with its words in the reader's language. */
export interface Loaded<K extends ContentKind> {
  readonly kind: K;
  readonly item: ContentByKind[K];
  readonly text: Sections;
}

/** What the library pages need without loading every item: built at build time. */
export interface IndexEntry {
  readonly kind: ContentKind;
  readonly id: string;
  readonly order: number;
  readonly topic?: Topic;
  readonly requires: readonly ContentRef[];
  /** Quiz type, for quizzes. */
  readonly type?: string;
  /** The board a board Quiz is about (#182, #183), for links from its datasheet. */
  readonly board?: string;
  /** Badge condition, for badges. */
  readonly condition?: BadgeCondition;
  /**
   * Component and Board definitions the item uses (Lessons, Templates and
   * Quizzes only), for the Components index (#79) and a part's info in the
   * parts drawer.
   */
  readonly components?: readonly string[];
  /** `## title` per language. */
  readonly titles: Readonly<Record<string, string>>;
  /** `## summary` (or a badge's `## description`) per language. */
  readonly summaries: Readonly<Record<string, string>>;
}
