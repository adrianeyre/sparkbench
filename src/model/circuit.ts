/**
 * The Circuit: everything on the Bench, recorded as the physical layout
 * (ADR-0004). Nets are never stored; they are derived from this.
 *
 * Every type is deeply read-only. The Circuit is changed only by applying
 * commands (ADR-0007), which build a new Circuit rather than editing this one.
 */

import type { ArenaDescription } from './arena';
import type { ValueChip } from './value-chips';

/** A point on the Bench in millimetres. */
export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** A Setting value. Its meaning and allowed range come from the Component definition. */
export type SettingValue = number | string | boolean;

export interface Board {
  readonly id: string;
  /** A Board definition id, such as `breadboard`. */
  readonly kind: string;
  readonly position: Vec3;
  /** Rotation about the vertical axis, in degrees (0 ≤ r < 360). */
  readonly rotation: number;
  /**
   * A Shield (#267, ADR-0096, version 10): the id of the Microcontroller board
   * Component it stacks on. Its header Holes join that board's Pins with no
   * Wire, and its position and rotation follow the board's. Absent for a Board
   * that stands on the Bench (a breadboard, a perfboard, a Shield taken off).
   */
  readonly stackedOn?: string;
}

/** Where a Pin of a Component sits on a Board. */
export type PinSeat =
  | { readonly type: 'hole'; readonly holeId: string }
  | { readonly type: 'pad'; readonly padId: string };

/** A Component is either mounted on a Board (each Pin in a Hole or Pad) or loose on the Bench. */
export type Placement =
  | {
      readonly type: 'board';
      readonly boardId: string;
      /** Pin id → the Hole or Pad it sits in. */
      readonly pins: Readonly<Record<string, PinSeat>>;
      /**
       * Where the Component's body is, when a Pin has been moved off its footprint
       * (its lead dragged to another Hole): the Hole or Pad id the first Pin would sit
       * in. Absent means the body sits over the first Pin's Hole, as placed (version 5).
       */
      readonly anchor?: string;
    }
  | { readonly type: 'bench'; readonly position: Vec3 };

export interface Component {
  readonly id: string;
  /** A Component definition id, such as `resistor`. */
  readonly definitionId: string;
  readonly placement: Placement;
  /** Rotation about the vertical axis, in degrees (0 ≤ r < 360). */
  readonly rotation: number;
  /** Setting id → value. Only Settings, never Stimuli (ADR-0022). */
  readonly settings: Readonly<Record<string, SettingValue>>;
  /** An optional name the user gives this Component. Always treated as plain text. */
  readonly label?: string;
  /**
   * The program a microcontroller Board runs (#99, ADR-0008), saved with the
   * Circuit. Only for definitions with `program`; absent means the
   * definition's default program. A string is the entry file's text alone (the
   * compact shape); a list is every file, the entry file first (ADR-0083,
   * version 8). See `program-files.ts` for the helpers that read it.
   */
  readonly program?: ProgramSource;
  /**
   * The language `program` is written in (ADR-0061, version 6): only for a
   * board that takes more than one. Absent means the board's first language.
   */
  readonly programLanguage?: 'c' | 'python';
  /**
   * Value chips in a sample Program (#251, ADR-0086): values a Template or
   * Mission marks as safe to tweak, found in `program` by their context.
   * Optional, so no save-format version change; left out of share links.
   */
  readonly valueChips?: readonly ValueChip[];
}

/** One named file of a Program (ADR-0083): `main.py`, `mylib.py`, `main.cpp`, `pins.h` … */
export interface ProgramFile {
  readonly name: string;
  readonly text: string;
}

/**
 * A Program as a Component holds it (ADR-0083): the entry file's text alone,
 * or, once it has more than one file, every file in order, the entry file
 * first. A Program with only its entry file is always kept as plain text, so
 * saves and share links stay as short as they were.
 */
export type ProgramSource = string | readonly ProgramFile[];

/** A connection point: a Pin on a Component, or a Hole or Pad on a Board. */
export type ConnectionPointRef =
  | { readonly type: 'pin'; readonly componentId: string; readonly pinId: string }
  | { readonly type: 'hole'; readonly boardId: string; readonly holeId: string }
  | { readonly type: 'pad'; readonly boardId: string; readonly padId: string };

export interface Wire {
  readonly id: string;
  readonly from: ConnectionPointRef;
  readonly to: ConnectionPointRef;
  readonly bendPoints: readonly Vec3[];
  /** A CSS hex colour such as `#d62828`. */
  readonly colour: string;
}

/** The oscilloscope's input channels (#62). */
export const SCOPE_CHANNELS = ['ch1', 'ch2'] as const;
export type ScopeChannel = (typeof SCOPE_CHANNELS)[number];

/** The logic analyser's eight input channels, D0–D7 (#249, save format 10). */
export const LOGIC_CHANNELS = ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'] as const;
export type LogicChannel = (typeof LOGIC_CHANNELS)[number];

/** Every Instrument channel whose probe is saved with the Circuit. */
export const PROBE_CHANNELS = [...SCOPE_CHANNELS, ...LOGIC_CHANNELS] as const;
export type ProbeChannel = (typeof PROBE_CHANNELS)[number];

/** Whether a channel is one of the logic analyser's. */
export const isLogicChannel = (channel: string): channel is LogicChannel =>
  (LOGIC_CHANNELS as readonly string[]).includes(channel);

/**
 * Where an oscilloscope or logic analyser channel's probe touches the Circuit
 * (#62, #249). Probes are
 * ideal (they draw no current), so they are not part of the netlist; they are
 * saved with the Circuit so a shared Circuit opens ready to measure.
 */
export interface Probe {
  readonly channel: ProbeChannel;
  readonly at: ConnectionPointRef;
}

/**
 * A Solder joint (#104): a Pin soldered to the Pad it sits on. A Pin seated on
 * a Pad joins the Pad's Net only once it is soldered; a Pin in a Hole needs none.
 */
export interface SolderJoint {
  readonly id: string;
  readonly componentId: string;
  readonly pinId: string;
}

/**
 * A Solder bridge (#104): solder joining two neighbouring Pads on one Board, so
 * they are in the same Net. `from` and `to` are Pad ids.
 */
export interface SolderBridge {
  readonly id: string;
  readonly boardId: string;
  readonly from: string;
  readonly to: string;
}

/**
 * A Track cut (#268, ADR-0097): a break in a stripboard's copper strip at one
 * Hole (`hole` is the Pad id), so the strip on either side are separate Nets
 * and the Hole itself joins neither.
 */
export interface TrackCut {
  readonly id: string;
  readonly boardId: string;
  readonly hole: string;
}

export interface Circuit {
  readonly boards: readonly Board[];
  readonly components: readonly Component[];
  readonly wires: readonly Wire[];
  /** Solder joints (#104). Omitted when there are none. */
  readonly joints?: readonly SolderJoint[];
  /** Solder bridges (#104). Omitted when there are none. */
  readonly bridges?: readonly SolderBridge[];
  /** Track cuts on stripboards (#268, version 10). Omitted when there are none. */
  readonly cuts?: readonly TrackCut[];
  /**
   * Seeds the PRNG that draws each Component's actual value when tolerances
   * are on (#78, ADR-0003): with the Component id, it fixes every draw, so
   * the same Circuit always gets the same values. Omitted means 0.
   */
  readonly seed?: number;
  /** Oscilloscope and logic analyser probes, at most one per channel. Absent means none. */
  readonly probes?: readonly Probe[];
  /**
   * The Arena the Circuit's Robot chassis drives in (#210, version 7): floor
   * grip, obstacles and start pose. Absent means the empty arena, `DEFAULT_ARENA`.
   */
  readonly arena?: ArenaDescription;
}

/** The Circuit a new Bench starts with: one breadboard and nothing else. */
export function createDefaultCircuit(newId: () => string): Circuit {
  return {
    boards: [{ id: newId(), kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
    components: [],
    wires: [],
  };
}

/** A Circuit with nothing in it. */
export const emptyCircuit: Circuit = Object.freeze({
  boards: Object.freeze([]),
  components: Object.freeze([]),
  wires: Object.freeze([]),
});

/** The collections that make up a Circuit. `joints`, `bridges` and `cuts` may be absent. */
export type CollectionName = 'boards' | 'components' | 'wires' | 'joints' | 'bridges' | 'cuts';

export type CollectionItem<C extends CollectionName> = NonNullable<Circuit[C]>[number];

/** The items in one collection of a Circuit (an empty list for an absent one). */
export function collectionOf<C extends CollectionName>(
  circuit: Circuit,
  name: C,
): readonly CollectionItem<C>[] {
  return (circuit[name] ?? []) as readonly CollectionItem<C>[];
}
