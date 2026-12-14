/**
 * Mission specs for `scripts/generate-missions.ts`. A spec names the whole
 * reference build as a netlist (the parts the learner adds included), the
 * Steps that add parts to it, and every word of the Mission. The generator
 * lays the build out on a breadboard (ADR-0052), takes the learner's parts
 * out of the start Circuit, and turns their placements into Ghost hints.
 */
import type { ArenaDescription } from '../../src/model/arena';
import type {
  Band,
  BusProtocol,
  Check,
  Endpoint,
  PartQuantity,
  PartSelector,
} from '../../src/model/checks/types';
import type { Topic } from '../../src/learning/content/types';
import type { Circuit } from '../../src/model/circuit';
import type { FamilyId } from '../../src/model/families';
import type { StimulusValue } from '../../src/model/definitions/types';
import type { TemplateShield } from '../templates/shield-layout';
import type { PartSpec, SupplySpec } from '../templates/layout';

/** Something the learner does after placing a Step's Ghost hint, as the Step's words ask. */
export type Action =
  /** Change a Setting of a part (by spec id), live if a Run is going. */
  | { readonly set: readonly [part: string, setting: string, value: number | string | boolean] }
  /**
   * Set a Stimulus of a part (by spec id), e.g. hold a button, dim the light or
   * put a colour in front of a colour sensor (`{ r, g, b, brightness }`, ADR-0088).
   */
  | { readonly stimulus: readonly [part: string, name: string, value: StimulusValue] }
  /** Run (or keep running) for this many simulated seconds. */
  | { readonly run: number }
  /** Solder every Pin of a part (by spec id) that sits on a Pad (#268). */
  | { readonly solder: string }
  /** Cut a stripboard's copper strip at a Hole (#268). */
  | { readonly cut: readonly [board: string, hole: string] };

export interface StepSpec {
  readonly id: string;
  /** `## step:<id>`: what to do. */
  readonly text: string;
  /** Part ids (from `parts`) the learner places in this Step: each is a Ghost hint. */
  readonly add?: readonly string[];
  /** Wire ids (from a hand-built `build`) the learner adds in this Step: each is a Ghost hint. */
  readonly wires?: readonly string[];
  /** Pairs of nets the learner joins with a Wire in this Step: each is a Ghost hint. */
  readonly link?: readonly (readonly [string, string])[];
  /** This Step's own checks; earlier Steps' topology checks are added in front. */
  readonly check: readonly Check[];
  /** What the words ask for once the parts are placed: Settings, Stimuli and Runs. */
  readonly play?: readonly Action[];
  /** Later Steps keep this Step's topology checks (default true). */
  readonly carry?: boolean;
  /**
   * `## tip:<id>`: a Step with nothing to place (Run the robot in the Arena)
   * has no Ghost hint, so the Hint button shows this instead.
   */
  readonly tip?: string;
}

export interface MissionSpec {
  readonly id: string;
  readonly topic: Topic;
  readonly title: string;
  readonly summary: string;
  readonly complete: string;
  /** The supply across the top rails (default: a 9 V battery); `null` for none, as with a mains supply part. */
  readonly supply?: SupplySpec | null;
  /** The whole reference build. Parts a Step adds must use default Settings, or a Step's `play` sets them. */
  readonly parts: readonly PartSpec[];
  /**
   * A hand-built reference build in place of the breadboard auto-layout, for a
   * Circuit on other Boards (a stripboard, a mini breadboard, a chip in a
   * socket, #268 #290). Leave `parts` empty: the build's Components are the
   * parts, by id, and a Step's Wires are named in `wires`.
   */
  readonly build?: Circuit;
  readonly steps: readonly StepSpec[];
  /** Reason code → `## hint:<reason>`. Every reason in the checks needs one. */
  readonly hints: Readonly<Record<string, string>>;
  /** `## deeper:<id>` sections, in order. */
  readonly deeper: Readonly<Record<string, string>>;
  /** The Mission is about damage: the reference play may damage a part. */
  readonly damage?: boolean;
  /**
   * The Arena a robot Mission drives in (#211). A Mission with a Robot chassis
   * plays its Runs as Arena Runs, as the learner Runs it in the Arena.
   */
  readonly arena?: ArenaDescription;
  /**
   * Each board's starting Program in each language (#253), by part id: the
   * Mission opens with the part's own `program`, and choosing the board's
   * other language starts from the one here.
   */
  readonly programs?: Readonly<Record<string, { readonly c?: string; readonly python?: string }>>;
  /** #280 Shields: Shields stacked on the spec's boards, in the start Circuit. */
  readonly shields?: readonly TemplateShield[];
}

// ---- check builders -----------------------------------------------------------

type SettingsSel = PartSelector['settings'];

export const sel = (kind: string, settings?: SettingsSel): PartSelector =>
  settings ? { kind, settings } : { kind };

/** Any member of a Family (ADR-0099), optionally with Settings. */
export const fam = (family: FamilyId, settings?: SettingsSel): PartSelector =>
  settings ? { family, settings } : { family };

const asSel = (part: string | PartSelector, settings?: SettingsSel): PartSelector =>
  typeof part === 'string' ? sel(part, settings) : settings ? { ...part, settings } : part;

/** A part's Pin, by kind (and optional Settings). */
export const pin = (
  kind: string | PartSelector,
  pinId: string,
  settings?: SettingsSel,
): Endpoint => ({
  part: asSel(kind, settings),
  pin: pinId,
});
export const PLUS: Endpoint = { supply: '+' };
export const MINUS: Endpoint = { supply: '-' };

export const exists = (
  reason: string,
  kind: string | PartSelector,
  count?: number,
  settings?: SettingsSel,
) =>
  ({
    type: 'exists',
    reason,
    part: asSel(kind, settings),
    ...(count !== undefined && { count }),
  }) as Check;

export const sameNet = (reason: string, a: Endpoint, b: Endpoint): Check => ({
  type: 'sameNet',
  reason,
  a,
  b,
});

export const notSameNet = (reason: string, a: Endpoint, b: Endpoint): Check => ({
  type: 'not',
  reason,
  check: { type: 'sameNet', reason, a, b },
});

export const series = (
  reason: string,
  parts: readonly (string | PartSelector)[],
  from?: Endpoint,
  to?: Endpoint,
): Check => ({
  type: 'series',
  reason,
  parts: parts.map((p) => (typeof p === 'string' ? sel(p) : p)),
  ...(from && { from }),
  ...(to && { to }),
});

export const parallel = (reason: string, parts: readonly (string | PartSelector)[]): Check => ({
  type: 'parallel',
  reason,
  parts: parts.map((p) => (typeof p === 'string' ? sel(p) : p)),
});

export const noShort = (reason = 'short-circuit'): Check => ({ type: 'noShort', reason });

interface MeasureOptions {
  readonly tooLow?: string;
  readonly tooHigh?: string;
  readonly settle?: number;
  readonly window?: number;
}

export const current = (
  reason: string,
  part: string | PartSelector,
  band: Band,
  options: MeasureOptions = {},
): Check => ({
  type: 'measure',
  quantity: 'current',
  reason,
  part: typeof part === 'string' ? sel(part) : part,
  band,
  ...options,
});

export const voltage = (
  reason: string,
  part: string | PartSelector,
  band: Band,
  options: MeasureOptions = {},
): Check => ({
  type: 'measure',
  quantity: 'voltage',
  reason,
  part: typeof part === 'string' ? sel(part) : part,
  band,
  ...options,
});

/** A heated part's temperature (°C), e.g. a heating element's. */
export const temperature = (
  reason: string,
  part: string | PartSelector,
  band: Band,
  options: MeasureOptions = {},
): Check => ({
  type: 'measure',
  quantity: 'temperature',
  reason,
  part: typeof part === 'string' ? sel(part) : part,
  band,
  ...options,
});

/** How brightly a lamp glows, from 0 (dark) to 1 (its full power). */
export const brightness = (
  reason: string,
  part: string | PartSelector,
  band: Band,
  options: MeasureOptions = {},
): Check => ({
  type: 'measure',
  quantity: 'brightness',
  reason,
  part: typeof part === 'string' ? sel(part) : part,
  band,
  ...options,
});

export const netVoltage = (
  reason: string,
  at: Endpoint,
  band: Band,
  options: MeasureOptions = {},
): Check => ({
  type: 'measure',
  quantity: 'netVoltage',
  reason,
  at,
  band,
  ...options,
});

export const timeToReach = (
  reason: string,
  quantity: PartQuantity,
  part: string | PartSelector,
  threshold: number,
  band: Band,
  options: { tooLow?: string; tooHigh?: string } = {},
): Check => ({
  type: 'timeToReach',
  reason,
  quantity,
  part: typeof part === 'string' ? sel(part) : part,
  threshold,
  band,
  ...options,
});

export const not = (reason: string, check: Check): Check => ({ type: 'not', reason, check });
export const any = (reason: string, checks: readonly Check[]): Check => ({
  type: 'any',
  reason,
  checks,
});
export const all = (checks: readonly Check[]): Check => ({ type: 'all', checks });

/** A board's serial output contains `text` (#184); any board unless `kind` names one. */
export const serialContains = (reason: string, text: string, kind?: string): Check => ({
  type: 'serialContains',
  reason,
  text,
  ...(kind !== undefined && { part: sel(kind) }),
});

/** A screen shows `text`, or anything at all when `text` is undefined (#184). */
export const screenShows = (reason: string, text?: string, kind?: string): Check => ({
  type: 'screenShows',
  reason,
  ...(text !== undefined && { text }),
  ...(kind !== undefined && { part: sel(kind) }),
});

/** An addressable-LED chain lights at least `count` LEDs (1 if not given) during the Run (#253). */
export const ledsLit = (reason: string, kind?: string, count?: number): Check => ({
  type: 'ledsLit',
  reason,
  ...(count !== undefined && { count }),
  ...(kind !== undefined && { part: sel(kind) }),
});

/** #279: a native-USB board typed `text` into the pretend computer; any board unless `kind` names one. */
export const typedContains = (reason: string, text: string, kind?: string): Check => ({
  type: 'typedContains',
  reason,
  text,
  ...(kind !== undefined && { part: sel(kind) }),
});

/** The logic analyser decodes `byte` on `protocol`, with its data on a Net `on` touches (#249). */
export const decodedByte = (
  reason: string,
  byte: number,
  protocol?: BusProtocol,
  on?: Endpoint,
): Check => ({
  type: 'decodedByte',
  reason,
  byte,
  ...(protocol && { protocol }),
  ...(on && { on }),
});

/** A board POSTed to `path` on the pretend server, its body containing `body` if given (#184). */
export const networkPosted = (reason: string, path: string, body?: string): Check => ({
  type: 'networkPosted',
  reason,
  path,
  ...(body !== undefined && { body }),
});

/** A microSD card module's card holds `path` with at least `lines` lines, containing `text` if given (#248). */
export const sdCardHolds = (
  reason: string,
  path: string,
  lines?: number,
  text?: string,
  kind?: string,
): Check => ({
  type: 'sdCardHolds',
  reason,
  path,
  ...(lines !== undefined && { lines }),
  ...(text !== undefined && { text }),
  ...(kind !== undefined && { part: sel(kind) }),
});

export const damaged = (reason: string, kind: string | PartSelector): Check => ({
  type: 'damaged',
  reason,
  part: asSel(kind),
});

/**
 * Over a window of the Run, a reading goes both above `high` and below `low`:
 * something that blinks or swings (a 555 output, an oscillator).
 */
export function toggles(
  reasons: { keepRunning: string; neverOn: string; neverOff: string },
  read: (band: Band, reason: string, window: number) => Check,
  low: number,
  high: number,
  window: number,
): Check {
  return all([
    read({ min: -1e9 }, reasons.keepRunning, window),
    not(reasons.neverOn, read({ max: high }, reasons.neverOn, window)),
    not(reasons.neverOff, read({ min: low }, reasons.neverOff, window)),
  ]);
}

// ---- the Arena (#211) --------------------------------------------------------------

/** A robot reaches a goal zone (any, or the one named), failing if not `within` seconds. */
export const reachGoal = (
  reason: string,
  options: { goal?: string; within?: number } = {},
): Check => ({
  type: 'reachGoal',
  reason,
  ...options,
});

/** No robot touches an obstacle, for at least `duration` seconds of the Run if given. */
export const noCollision = (reason: string, duration?: number): Check => ({
  type: 'noCollision',
  reason,
  ...(duration !== undefined && { duration }),
});

/** How a robot has moved (turn, drift or head sweep) within a band. */
export const robotMotion = (
  reason: string,
  quantity: 'turn' | 'drift' | 'headSweep',
  band: Band,
  options: { tooLow?: string; tooHigh?: string; within?: number } = {},
): Check => ({ type: 'robotMotion', reason, quantity, band, ...options });

// ---- line following (#236) -----------------------------------------------------

/** Every robot's line sensor mount stays over the tape, from `grace` s on, for `duration` s. */
export const onLine = (
  reason: string,
  options: { tolerance?: number; duration?: number; grace?: number } = {},
): Check => ({ type: 'onLine', reason, ...options });

/** A robot drives a lap (leaves its start and comes back the same way round) within a band of times. */
export const lapTime = (
  reason: string,
  band: Band,
  options: { leave?: number; tooLow?: string; tooHigh?: string } = {},
): Check => ({ type: 'lapTime', reason, band, ...options });
