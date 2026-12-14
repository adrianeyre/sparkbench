/**
 * The Step check language (ADR-0017): data, not code, so Mission and Challenge
 * content can say what a correct build is without naming any Holes.
 *
 * Every leaf predicate carries a `reason`: a stable code that content maps to
 * a hint (`## hint:<reason>` in the Markdown). Measurements compare against a
 * [min, max] band only; there is deliberately no exact-equality operator
 * (ADR-0003).
 */

/** What a measurement reads from a Component (ADR-0017, ADR-0069). */
export const PART_QUANTITIES = ['current', 'voltage', 'temperature', 'brightness'] as const;
export type PartQuantity = (typeof PART_QUANTITIES)[number];

/** A closed interval. Measurements and numeric Setting constraints use bands only. */
export interface Band {
  readonly min?: number;
  readonly max?: number;
}

/** A constraint on one Setting of a Component. */
export type SettingConstraint =
  /** A number Setting within a band, e.g. resistance ≥ 100 Ω. */
  | Band
  /** An enum or boolean Setting with one of these values, e.g. LED colour red or green. */
  | { readonly oneOf: readonly (string | boolean)[] };

/**
 * Matches Components by definition id, or by Family (any member, ADR-0099),
 * and, optionally, their Settings and the kind of Board they sit on.
 */
export type PartSelector = (
  | { readonly kind: string; readonly settings?: Readonly<Record<string, SettingConstraint>> }
  | {
      /** A Family id from `src/model/families.ts`: any member matches. */
      readonly family: string;
      readonly settings?: Readonly<Record<string, SettingConstraint>>;
    }
) & {
  /**
   * Only a Component sitting on a Board of this kind, e.g. `stripboard` for a
   * part moved from a breadboard to a stripboard (#268).
   */
  readonly board?: string;
};

/** A Pin of any Component matching `part`, or a terminal of the Circuit's supply. */
export type Endpoint =
  { readonly part: PartSelector; readonly pin: string } | { readonly supply: '+' | '-' };

interface Leaf {
  /** Stable code naming why this predicate failed; content maps it to a hint. */
  readonly reason: string;
}

export type Check =
  /** At least `count` (default 1) Components match. */
  | (Leaf & { readonly type: 'exists'; readonly part: PartSelector; readonly count?: number })
  /** Two connection points share a Net. */
  | (Leaf & { readonly type: 'sameNet'; readonly a: Endpoint; readonly b: Endpoint })
  /**
   * The parts form one unbranched chain between two Nets (default supply + to
   * supply −). Polarised parts (an LED's anode, a capacitor's +) must face `from`.
   */
  | (Leaf & {
      readonly type: 'series';
      readonly parts: readonly PartSelector[];
      readonly from?: Endpoint;
      readonly to?: Endpoint;
    })
  /** Two-terminal parts that all sit across the same pair of Nets. */
  | (Leaf & { readonly type: 'parallel'; readonly parts: readonly PartSelector[] })
  /** The supply's + and − terminals are on different Nets. */
  | (Leaf & { readonly type: 'noShort' })
  /** A value measured during a Run, within a band. */
  | (Leaf & {
      readonly type: 'measure';
      /**
       * A Component's current or voltage, or (ADR-0069) the `temperature` (°C) of
       * a heating element or the `brightness` (0–1) of a lamp, from the Run.
       */
      readonly quantity: PartQuantity;
      readonly part: PartSelector;
      readonly band: Band;
      /** Reason when below the band (defaults to `reason`). */
      readonly tooLow?: string;
      /** Reason when above the band (defaults to `reason`). */
      readonly tooHigh?: string;
      /** Ignore samples before this simulated time (s). */
      readonly settle?: number;
      /**
       * Every sample over this many simulated seconds, up to the latest, must be
       * in the band; it can't pass until the Run has lasted this long after `settle`.
       */
      readonly window?: number;
    })
  | (Leaf & {
      readonly type: 'measure';
      readonly quantity: 'netVoltage';
      /** Voltage of this point relative to the supply − terminal. */
      readonly at: Endpoint;
      readonly band: Band;
      readonly tooLow?: string;
      readonly tooHigh?: string;
      readonly settle?: number;
      readonly window?: number;
    })
  /**
   * A matching Component has been damaged during the current Run (ADR-0016),
   * e.g. an LED burnt out by too much current. Reset clears the damage.
   */
  | (Leaf & { readonly type: 'damaged'; readonly part: PartSelector })
  /**
   * The first simulated time a Component's voltage or current reaches
   * `threshold`, within a band of times (e.g. a capacitor charging to 5 V in
   * about 2 s). `tooLow` is the reason for reaching it too soon, `tooHigh` too late.
   */
  | (Leaf & {
      readonly type: 'timeToReach';
      readonly quantity: PartQuantity;
      readonly part: PartSelector;
      readonly threshold: number;
      readonly band: Band;
      readonly tooLow?: string;
      readonly tooHigh?: string;
    })
  /**
   * A robot reaches a goal zone of the Circuit's Arena (#211, ADR-0078): its
   * middle is on the zone in some sample of an Arena Run. `goal` names one
   * zone (default: any). Not reached `within` this many simulated seconds is a
   * failure with `reason`; until then, and with no `within`, the Run carries on.
   */
  | (Leaf & { readonly type: 'reachGoal'; readonly goal?: string; readonly within?: number })
  /**
   * No robot has touched an obstacle during the Arena Run (#211): any contact
   * fails with `reason`. With `duration`, it passes only once the Run has
   * lasted that many simulated seconds without one.
   */
  | (Leaf & { readonly type: 'noCollision'; readonly duration?: number })
  /**
   * How a robot has moved during the Arena Run so far, within a band (#211,
   * ADR-0003): `turn` is how far it has turned, all told (degrees, either way);
   * `drift` how far its middle has gone from where the Run started (m); and
   * `headSweep` how far its head has turned between its two extremes (degrees).
   * Below the band it carries on (it may still turn), unless `within` simulated
   * seconds have passed; above it fails with `tooHigh`.
   */
  | (Leaf & {
      readonly type: 'robotMotion';
      readonly quantity: RobotMotionQuantity;
      readonly band: Band;
      readonly tooLow?: string;
      readonly tooHigh?: string;
      readonly within?: number;
    })
  /**
   * Every robot has stayed on a line of the Arena's Floor markings (#236,
   * ADR-0090): in each sample from `grace` simulated seconds on (default 0),
   * the point under the middle of its line sensor mount is no more than
   * `tolerance` metres (default 0.02) off the tape. Straying fails with
   * `reason`, measuring how far off (m). With `duration`, it passes only once
   * the Run has lasted that many simulated seconds on the line.
   */
  | (Leaf & {
      readonly type: 'onLine';
      readonly tolerance?: number;
      readonly duration?: number;
      readonly grace?: number;
    })
  /**
   * A robot has driven a lap (#236, ADR-0090): its middle went more than
   * `leave` metres (default 0.3) from where the Run started, then came back to
   * within half that, facing within 45° of the way it started. The lap time
   * (simulated s) must be within `band`: too fast fails with `tooLow`, and no
   * lap by `band.max` with `tooHigh`; until then the Run carries on.
   */
  | (Leaf & {
      readonly type: 'lapTime';
      readonly band: Band;
      readonly leave?: number;
      readonly tooLow?: string;
      readonly tooHigh?: string;
    })
  /**
   * A board's serial output contains `text` (#184). With `part`, only matching
   * boards count; without it, anything the Serial Monitor showed in this Run.
   */
  | (Leaf & {
      readonly type: 'serialContains';
      readonly text: string;
      readonly part?: PartSelector;
    })
  /**
   * A screen (an OLED, #173) shows `text`, or with no `text` shows anything at
   * all: switched on with a pixel lit.
   */
  | (Leaf & { readonly type: 'screenShows'; readonly text?: string; readonly part?: PartSelector })
  /**
   * An addressable-LED chain (#233, #253) lights at least `count` of its LEDs
   * (1 when not given) during the Run.
   */
  | (Leaf & { readonly type: 'ledsLit'; readonly count?: number; readonly part?: PartSelector })
  /** A board has POSTed to `path` on the pretend server (#179); its body contains `body`, if given. */
  | (Leaf & { readonly type: 'networkPosted'; readonly path: string; readonly body?: string })
  /**
   * #279: a native-USB board has typed `text` into the pretend computer's
   * text box. With `part`, only matching boards count.
   */
  | (Leaf & { readonly type: 'typedContains'; readonly text: string; readonly part?: PartSelector })
  /**
   * The logic analyser's decoders found `byte` in a bus message during the Run
   * (#249, ADR-0102): on `protocol` if given, and with its data on a Net that
   * `on` touches if given. An I2C address counts as its 7-bit value.
   */
  | (Leaf & {
      readonly type: 'decodedByte';
      readonly byte: number;
      readonly protocol?: BusProtocol;
      readonly on?: Endpoint;
    })
  /**
   * A microSD card module's card (#248, ADR-0107) holds a file at `path`
   * (matched without regard to case, as FAT does) with at least `lines`
   * lines (1 when not given), and containing `text` if given.
   */
  | (Leaf & {
      readonly type: 'sdCardHolds';
      readonly path: string;
      readonly lines?: number;
      readonly text?: string;
      readonly part?: PartSelector;
    })
  | { readonly type: 'all'; readonly checks: readonly Check[] }
  | (Leaf & { readonly type: 'any'; readonly checks: readonly Check[] })
  | (Leaf & { readonly type: 'not'; readonly check: Check });

export type CheckType = Check['type'];

/** The buses the logic analyser decodes (#249). */
export const BUS_PROTOCOLS = ['uart', 'i2c', 'spi', 'nec', 'onewire'] as const;
export type BusProtocol = (typeof BUS_PROTOCOLS)[number];

/** One byte the logic analyser's decoders found in the Run's bus messages (#249). */
export interface DecodedBusByte {
  readonly protocol: string;
  readonly value: number;
  /** The Nets its data was on (Net ids). */
  readonly nets: readonly string[];
}

/** What `robotMotion` measures (#211). */
export const ROBOT_MOTION_QUANTITIES = ['turn', 'drift', 'headSweep'] as const;
export type RobotMotionQuantity = (typeof ROBOT_MOTION_QUANTITIES)[number];

/**
 * A robot's pose in one sample of an Arena Run: structurally the sim's
 * `RobotPose`, declared here so the model does not depend on `src/sim`.
 */
export interface RobotSample {
  /** The middle of the chassis on the floor (m). */
  readonly position: { readonly x: number; readonly y: number; readonly z: number };
  /** Degrees about the vertical, positive to the left. */
  readonly heading: number;
  /** The head's servo angle (degrees), when it reports one. */
  readonly headAngle?: number;
}

/** A robot touching (or leaving) an obstacle: structurally the sim's `CollisionEvent`. */
export interface RobotContact {
  readonly time: number;
  readonly robot: string;
  readonly part: string;
  readonly obstacle: string;
  /** True when contact starts, false when it ends. */
  readonly started: boolean;
}

/**
 * What the current Run's boards produced (ADR-0063, ADR-0064), for the serial,
 * screen and network checks. Declared here so the model does not depend on the UI.
 */
export interface RunOutputView {
  /** Each board's serial text by Component id. */
  readonly serial: ReadonlyMap<string, string>;
  /** Each screen's latest frame by Component id: the text printed into it, and whether anything shows. */
  readonly screens: ReadonlyMap<string, { readonly text: string; readonly lit: boolean }>;
  /** Each addressable-LED chain's latest colours by Component id, 0xRRGGBB (0 is dark). */
  readonly leds?: ReadonlyMap<string, readonly number[]>;
  readonly requests: readonly {
    readonly method: string;
    readonly path: string;
    readonly body: string;
  }[];
  /** Bytes decoded from the Run's bus messages (#249), oldest first. */
  readonly decoded?: readonly DecodedBusByte[];
  /** Each microSD card module's files by Component id (#248): paths and bytes. */
  readonly sdCards?: ReadonlyMap<
    string,
    { readonly files: readonly { readonly path: string; readonly data: string }[] }
  >;
  /** #279: what each native-USB board typed into the pretend computer, by Component id. */
  readonly typed?: ReadonlyMap<string, string>;
}

/**
 * Values sampled during a Run. Structurally the solver's `Sample`, declared
 * here so the model does not depend on `src/sim`.
 */
export interface MeasurementSample {
  readonly time: number;
  /** Node voltages keyed by Net id. */
  readonly nodeVoltages: Readonly<Record<string, number>>;
  /** Element values keyed by `<componentId>/<primitiveId>`. */
  readonly elements: Readonly<
    Record<string, { readonly voltage: number; readonly current: number }>
  >;
  /** Each Robot chassis' pose, by Component id, in an Arena Run (#207, #211). */
  readonly robots?: Readonly<Record<string, RobotSample>>;
  /** Reported state by Component id: a heated part's `temperature` and `glow` (ADR-0069). */
  readonly digital?: Readonly<Record<string, Readonly<Record<string, boolean | number>>>>;
  /** On mains (#192): RMS values over the last whole cycle, keyed like `elements`. */
  readonly rms?: Readonly<Record<string, { readonly voltage: number; readonly current: number }>>;
}

export type CheckResult =
  | { readonly pass: true }
  | {
      readonly pass: false;
      /** The failed predicate's reason code. */
      readonly reason: string;
      /** The failed predicate's type, e.g. `series`. */
      readonly predicate: CheckType;
      /** A measurement had no samples yet: the user needs to press Run. */
      readonly needsRun?: boolean;
      /** The measured value that missed the band, if any. */
      readonly measured?: number;
    };

/**
 * A check's first measurement as a live reading, for an indicator that moves
 * during the Run (Challenges, #55). For `timeToReach` the value is the time it
 * was reached (null until then) and `level` is the quantity's latest value.
 */
export interface LiveMeasurement {
  readonly quantity: PartQuantity | 'netVoltage' | 'time';
  /** The candidate closest to the band, or null if nothing is measured yet. */
  readonly value: number | null;
  readonly band: Band;
  readonly inBand: boolean;
  readonly level?: { readonly value: number | null; readonly threshold: number };
}
