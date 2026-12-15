import {
  AdditiveBlending,
  Box3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  type MeshStandardNodeMaterial,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicNodeMaterial,
  PerspectiveCamera,
  Plane,
  RenderTarget,
  RingGeometry,
  Raycaster,
  Scene,
  SphereGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
import { useStudio } from './environment';
import { frameThumbnail, renderPicture, thumbnailStage } from './part-pictures';
import { color, mix } from 'three/tsl';

type ColourNode = ReturnType<typeof color>;
import {
  CommandError,
  HoleMap,
  benchFootprint,
  benchWireHeight,
  benchPositionCentredAt,
  benchSpotFree,
  freeBenchSpot,
  keepsClearOnBench,
  shiftBenchBoards,
  candidateFromAnchorHole,
  componentAnchor,
  movedPins,
  pinMovedPlacement,
  copySelection,
  findBridge,
  findCut,
  padsAdjacent,
  footprintCentreMm,
  pinOffsetsMm,
  placementsFree,
  randomId,
  rotateY,
  rotationsInPlace,
  shiftComponents,
  shiftCopies,
  snapPlacement,
  suggestWireColour,
  toPlacement,
  withDefaults,
  componentGlow,
  lightColourName,
  LIGHT_COLOURS,
  type Rgb,
  type ScreenFrame,
  type Board,
  type Circuit,
  type CircuitStore,
  type Command,
  type Component,
  type BoardDefinition,
  type ComponentDefinition,
  type ComponentMove,
  type ConnectionPointRef,
  type Copies,
  type Definitions,
  type History,
  type HoleOffset,
  type IdGenerator,
  type Placement,
  type PlacementCandidate,
  type SettingValue,
  type ShieldChoice,
  type StimulusValue,
  type StimulusValues,
  type Vec3,
  type Wire,
  ROBOT_CHASSIS,
  robotMotor,
} from '../model';
import { LOGIC_CHANNELS, PROBE_CHANNELS, type ProbeChannel } from '../model/circuit';
import { SmokePlume, SparkBurst, type ParticleEffect } from './effects';
import { ledBrightness } from './led-brightness';
import {
  applyMotor,
  applyRobot,
  robotWheelSpeedFrom,
  wheelTurnsPerSecond,
  applyRelay,
  motorDirection,
  motorSpeedFrom,
  rotorTurnsPerSecond,
  REDUCED_MOTION_TURNS,
  type MotorDirection,
} from './actuators';
import { LASER_KINDS, applyLaserBeam, applyPuck } from './geometry/lights-power';

type Rotation = number;
import {
  CameraRig,
  LIMITS,
  cameraKeyFor,
  isTypingTarget,
  undersideView,
  type CameraKey,
  type CameraState,
  type PresetName,
} from './camera';
import { GeometryCache } from './geometry/cache';
import { applyScreen, prepareScreen, screenShown } from './geometry/bus-devices';
import { applyIrRemote, pressIrKey } from './geometry/ir';
import { LED_CHAIN_KINDS, SCREEN_KINDS, applyLeds, ledsShown, touchAt } from './geometry/screens';
// #284: the panel meters' needles
import { applyNeedle } from './geometry/displays-meters';
import { BATTERY_MIN_REACH, componentTemplate } from './geometry/components';
import { bentLeadGeometry, leadMaterial, pinLeadMeshes, type PinLead } from './geometry/pin-leads';
import { shieldTemplate } from './geometry/shields';
import { breadboardTemplate } from './geometry/breadboard';
import { perfboardTemplate } from './geometry/perfboard';
import { stripboardTemplate } from './geometry/stripboard';
import { DIP_SOCKET_HEIGHT, crocodileClip } from './geometry/connectors';
import { buildSolder } from './solder';
import { buildTrackCuts } from './cuts';
import { benchTemplate } from './geometry/bench';
import { TERMINAL_HEIGHT } from './geometry/household';
import { BENCH_PINS } from './bench-pin';
import { applyLevelOfDetail, BATCHED_LAYER, StaticBatcher } from './batching';
import { BENCH_LOOKS, QUALITY, type BenchTheme, type QualityLevel } from './looks';
import { LED_HEX, ghost, highlight, plastic, type HighlightKind } from './materials';
import {
  applyServoAngle,
  applyStimulusVisuals,
  dragValue,
  propValueAt,
  sensorGesture,
  servoArmAngle,
  stimulusProp,
} from './stimuli';
import {
  PLUNGER_KINDS,
  ROD_KINDS,
  SPINNING_KINDS,
  STEPPER_KINDS,
  applyPlunger,
  applyRod,
  applySpin,
  applyStepper,
} from './motors';
import {
  HOLD_MS,
  TAP_MS,
  applyInputVisuals,
  dragDetents,
  inputGesture,
  inputPose,
  latchStimulus,
  pressStimulus,
  selectorBy,
  selectorDragWays,
  stepStimulus,
  stepWrapped,
  stickFromDrag,
  turnBy,
  wheelDetents,
} from './input-operate';
import {
  BEND_HEIGHT,
  buildWire,
  disposeWire,
  routeHeight,
  tube,
  type Obstacle,
  type RoutedSpan,
  type WireEnd,
} from './geometry/wires';
import {
  bodyBoundsOf,
  boundsOf,
  disposeOverlay,
  focusBrackets,
  focusPointer,
  frame,
  marker,
  outlineMaterial,
} from './overlays';
import { boardStrips, setBoardGhosted, solderJoint, visibleStripCount } from './view-aids';
import {
  MAX_PIXEL_RATIO,
  renderScene,
  type Backend,
  type RendererHandle,
  type SavedRenderState,
} from './renderer';

export type PlacementMode = 'pointer' | 'keyboard';

/** How far (mm) a Component's selection frame stands clear of its body: close, so it reads as that Component. */
const BODY_GAP = 0.5;

export interface PlacementStatus {
  readonly definitionId: string;
  readonly mode: PlacementMode;
  readonly valid: boolean;
  /** The Hole each Pin would go in (null when off the Board), for screen readers (#105). */
  readonly pins: Readonly<Record<string, string | null>> | null;
  readonly boardId: string | null;
  /** Placed by a tap or click on the Bench rather than a drag (#107). */
  readonly tap: boolean;
  /** Where a board that sits on the Bench would go (#166); null for everything else. */
  readonly bench?: Vec3 | null;
}

/** A Pin seated in a Hole. */
export interface PinRef {
  readonly componentId: string;
  readonly pinId: string;
}

/**
 * What keyboard focus is on inside the Bench (#105), so the UI can describe it
 * off-screen for screen readers: a Board, or a Hole (with the Pin seated in it).
 */
export type BenchFocus =
  | {
      readonly type: 'board';
      readonly boardId: string;
      readonly index: number;
      readonly count: number;
    }
  | {
      readonly type: 'point';
      readonly boardId: string;
      readonly holeId: string;
      readonly pin: PinRef | null;
      /** A Wire end can go here. */
      readonly free: boolean;
    }
  /** A Board feature of the selected board (#180): F and Shift+F step through them. */
  | { readonly type: 'feature'; readonly componentId: string; readonly featureId: string };

/** Multimeter probes (#41), oscilloscope channel probes (#62) and logic analyser clips (#249). */
export type ProbeName = 'red' | 'black' | ProbeChannel;
const PROBE_NAMES: readonly ProbeName[] = ['red', 'black', ...PROBE_CHANNELS];

/** Logic analyser leads in the resistor colour code, D0 black to D7 violet, as most analysers. */
const LOGIC_LEAD_COLOURS = [
  0x1d1d1d, 0x7a4a1e, 0xd62828, 0xf07c12, 0xf2c400, 0x2e9d3a, 0x2f6fd6, 0x8a3fc4,
] as const;

export interface ProbeStatus {
  readonly probe: ProbeName;
  readonly mode: PlacementMode;
}

/** Simulation values the scene reads every frame (#40). Matches the solver's sample shape. */
export interface LiveValues {
  readonly elements: Readonly<
    Record<string, { readonly voltage: number; readonly current: number; readonly power: number }>
  >;
  /** Digital block state by Component id, e.g. a servo's arm `angle` and `target` (#75). */
  readonly digital?: Readonly<Record<string, Readonly<Record<string, boolean | number>>>>;
}

/** Quality-level hook for effects: 'reduced' is the reduced-motion look, 'off' has no effects. */
export type EffectsQuality = 'full' | 'reduced' | 'off';

/** Run-state visuals for Faults (#39). An empty state (after Reset) removes every effect. */
export interface FaultVisualState {
  /** Damaged this Run: LEDs flash then go dark with a scorched tint; others get a scorched tint. */
  readonly damaged: readonly string[];
  /** Approaching a rating: pulsing amber highlight (static under reduced motion). */
  readonly warnings: readonly string[];
  /** Short circuits: sparks and smoke at `points`, then a glowing highlight on the path. */
  readonly shorts: readonly {
    readonly id: string;
    readonly components: readonly string[];
    readonly wires: readonly string[];
    readonly points: readonly ConnectionPointRef[];
  }[];
}

export const NO_FAULT_VISUALS: FaultVisualState = Object.freeze({
  damaged: [],
  warnings: [],
  shorts: [],
});

/** What the scene is showing for a Component (test hook). */
export interface ComponentAppearance {
  readonly damaged: boolean;
  readonly warning: boolean;
  readonly selected: boolean;
  readonly shortHighlight: boolean;
}

export interface ScreenBounds {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

interface ComponentEntry {
  component: Component;
  object: Object3D;
  definition: ComponentDefinition;
  /** Per-LED lens material (emissive driven by current), shared by the lens meshes. */
  lens: MeshStandardNodeMaterial | null;
  halo: Mesh | null;
  /** The element whose current lights an LED. */
  ledElement: string | null;
  /**
   * Glowing meshes of a Component with several lights (display segments, RGB
   * channels, #69, #77): each `light:<primitive>` mesh, or `light:rgb` for the
   * additive mix, with its own material.
   */
  lights: { readonly primitive: string; readonly material: MeshStandardNodeMaterial }[];
  /** Brightness 0–1 of each light primitive as last drawn. */
  lightLevels: Record<string, number>;
  /** Tinted copies of this Component's materials, by base material and variant. */
  clones: Map<string, MeshStandardNodeMaterial>;
  /** How far it is raised to sit in an IC socket (#290), in mm. */
  lift: number;
}

interface WireEntry {
  wire: Wire;
  key: string;
  object: Object3D;
  pick: Mesh;
  path: readonly Vec3[];
  /** The glowing copy of the insulation material, while the Wire is on a short's path (#39). */
  highlight: MeshStandardNodeMaterial | null;
}

interface ProbePending {
  probe: ProbeName;
  mode: PlacementMode;
  boardId: string | null;
  hole: string | null;
}

/** Knob drag: pointer travel (CSS px) for the full wiper range. */
const KNOB_TRAVEL_PX = 200;
/** The parts of a model that operate it rather than move it (#35). */
const KNOB_PARTS = new Set(['knob', 'pointer']);
const SCORCH_HEX = 0x2a160a;
const AMBER_HEX = 0xffa500;
const SHORT_HEX = 0xff4a12;
const LED_MAX_EMISSIVE = 1.6;
/** How much darker an unlit LED lens is than its colour (#40). */
const UNLIT_DARKEN = 0.45;
/** How far a fully bright LED's emitted colour moves toward white. */
const HOT_TINT = 0.1;
const WHITE = new Color(0xffffff);
const FLASH_SECONDS = 0.3;

export interface SelectionStatus {
  /** Selected Component ids, in Circuit order. */
  readonly components: readonly string[];
  /** The selected Wire, if a Wire rather than Components is selected. */
  readonly wire: string | null;
}

export interface WiringStatus {
  readonly mode: PlacementMode;
  /**
   * What is being drawn: a Wire, a Solder bridge between two neighbouring Pads
   * (#104), or a Track cut at one stripboard Hole (#268).
   */
  readonly kind: 'wire' | 'bridge' | 'cut';
  /** True once the first end has been chosen. */
  readonly started: boolean;
  /** Whether the Hole or Pin under the cursor can take the next Wire end (true when there is none). */
  readonly valid: boolean;
  /** Where the Wire starts, once its first end has been chosen. */
  readonly from: { readonly boardId: string; readonly holeId: string } | null;
  /** The colour picked in the Parts list for new Wires, or null to suggest one for each. */
  readonly colour: string | null;
}

/** A refused move or rotation (#26): shown by a shake, or a static highlight under reduced motion. */
export interface Refusal {
  readonly componentIds: readonly string[];
  readonly style: 'shake' | 'highlight';
  /** Increases with every refusal, so the UI can announce repeats. */
  readonly count: number;
}

/** Components, Wires and Pins to highlight on the Bench, e.g. for a Fault (#37). */
export interface Highlight {
  readonly components: readonly string[];
  readonly wires: readonly string[];
  readonly pins: readonly { readonly componentId: string; readonly pinId: string }[];
}

/**
 * What a click on the Bench does (#28): select and edit, or the Wire tool, which
 * joins one Hole or Pin to another and stays on for the next Wire until turned off.
 * The Solder bridge tool (#104) works the same way on two neighbouring Pads.
 */
export type BenchTool = 'select' | 'wire' | 'bridge' | 'cut';

/** What the Solder and Desolder actions (#104) can do to the selection. */
export interface SolderStatus {
  /** Some Board on the Bench has Pads (a perfboard), so soldering applies at all. */
  readonly available: boolean;
  /** Some selected Component has a Pin on a Pad that isn't soldered. */
  readonly canSolder: boolean;
  /** Some selected Component has a soldered Pin. */
  readonly canDesolder: boolean;
  /** Some Board on the Bench is a stripboard, so the Cut track tool applies (#268). */
  readonly cuttable: boolean;
}

/** A translucent suggestion drawn on the Bench but never written to the Circuit (#48). */
export type SceneGhost =
  | {
      readonly type: 'component';
      readonly definitionId: string;
      readonly boardId: string;
      readonly pins: Readonly<Record<string, string>>;
      readonly rotation: number;
    }
  | { readonly type: 'wire'; readonly boardId: string; readonly from: string; readonly to: string }
  /** A board that sits on the Bench (#166). */
  | {
      readonly type: 'benchComponent';
      readonly definitionId: string;
      readonly x: number;
      readonly z: number;
      readonly rotation: number;
    }
  /** A Wire from a Hole to a header Pin of the first board of that kind on the Bench (#166). */
  | {
      readonly type: 'headerWire';
      readonly boardId: string;
      readonly from: string;
      readonly definitionId: string;
      readonly pin: string;
      /** The board's Component id, when known (auto-wire assist); else the first of its kind. */
      readonly componentId?: string;
    };

/** What a click on the Bench hit: a Component or a Wire (#84). */
export type PickTarget =
  | { readonly type: 'component'; readonly id: string }
  | { readonly type: 'wire'; readonly id: string };

/**
 * Options for a pending placement. Assembly (#83) places a Component it
 * already has (its own Settings) and decides itself what the placement does.
 */
export interface PlacementOptions {
  readonly settings?: Readonly<Record<string, SettingValue>>;
  /** Called instead of adding a new Component; returns whether it was placed. */
  readonly onCommit?: (placement: Placement, rotation: number) => boolean;
}

/** A ring around a Component: keyboard focus or a hint (the selection has its own outline). */
export interface SceneHighlight {
  readonly componentId: string;
  readonly kind: HighlightKind;
}

export interface SceneStatus {
  readonly backend: Backend;
  readonly fps: number;
  readonly placement: PlacementStatus | null;
  /** A multimeter probe waiting to be placed (#41). */
  readonly probe: ProbeStatus | null;
  readonly selection: SelectionStatus;
  readonly wiring: WiringStatus | null;
  /** A duplicate is waiting to be placed (#27). */
  readonly duplicating: { readonly mode: PlacementMode; readonly valid: boolean } | null;
  /** A drag-move of the selection is over Holes that aren't free. */
  readonly moveInvalid: boolean;
  /** A Pin's lead being moved to another Hole (dragging its end, or M from the keyboard). */
  readonly pinMove: PinMoveStatus | null;
  readonly refusal: Refusal | null;
  readonly tool: BenchTool;
  /** The Select tool is on: clicks select and drags move, and nothing new is started. */
  readonly selectOnly: boolean;
  readonly solder: SolderStatus;
  /** The one selected Component, if exactly one is selected (its Settings show in the panel). */
  readonly selected: string | null;
  /** Keyboard focus inside the Bench (#105): the Hole cursor, wiring cursor or a Board. */
  readonly focus: BenchFocus | null;
  /** Increases each time a tap zoomed in on dense Holes instead of picking one (#107). */
  readonly zoomAssists: number;
  /** The view is turned to look up at a stripboard's copper side (#268). */
  readonly underside: boolean;
  /** The last Track cut made or mended with the Cut track tool, for announcing (#268). */
  readonly lastCut: { readonly hole: string; readonly made: boolean } | null;
}

export interface PinMoveStatus {
  readonly componentId: string;
  readonly pinId: string;
  readonly mode: PlacementMode;
  /** The Hole or Pad the lead would go in, or null when it isn't over one. */
  readonly holeId: string | null;
  /** True when the lead can go there (a free Hole on the Component's Board). */
  readonly valid: boolean;
}

/** Moving one Pin's lead to another Hole, by pointer drag or from the keyboard. */
interface PinDrag {
  readonly componentId: string;
  readonly pinId: string;
  readonly boardId: string;
  mode: PlacementMode;
  /** The Hole or Pad under the lead's end, if any. */
  holeId: string | null;
}

/** A Wire end resolved to a connection point. */
interface ResolvedEnd {
  readonly ref: ConnectionPointRef;
  readonly end: WireEnd;
  /** False when a Wire end can't go there (a Hole already holding a Wire). */
  readonly free: boolean;
  readonly boardId: string;
  readonly holeId: string;
}

interface Wiring {
  mode: PlacementMode;
  kind: 'wire' | 'bridge' | 'cut';
  from: ResolvedEnd | null;
  bends: Vec3[];
  /** Keyboard cursor. */
  cursor: { boardId: string; holeId: string } | null;
  /** Pointer position on the Bench, for the preview. */
  hover: Vec3 | null;
  preview: Object3D | null;
}

interface Duplicate {
  mode: PlacementMode;
  copies: Copies;
  /** Selected Component ids the copies come from, in the same order. */
  sources: readonly string[];
  boardId: string;
  offset: HoleOffset;
  valid: boolean;
  ghosts: Object3D[];
}

type PressMode = 'camera' | 'move' | 'box' | 'bend' | 'end' | 'pin' | 'none';

/** What the mouse is over on the Bench, for its tooltip. */
export type HoverTarget =
  /** `feature`: the Board feature under the pointer, on a board (#180). */
  | { readonly type: 'component'; readonly id: string; readonly feature?: string }
  | { readonly type: 'wire'; readonly id: string }
  | { readonly type: 'board'; readonly id: string };

type Hit =
  | { readonly type: 'component'; readonly id: string }
  | { readonly type: 'wire'; readonly id: string }
  | { readonly type: 'handle'; readonly wireId: string; readonly index: number };

interface Press {
  readonly pointerId: number;
  readonly x0: number;
  readonly y0: number;
  readonly button: number;
  readonly shift: boolean;
  readonly pointerType: string;
  readonly hit: Hit | null;
  mode: PressMode;
  moved: boolean;
  consumed: boolean;
  timer: ReturnType<typeof setTimeout> | undefined;
}

interface MoveDrag {
  /** The Board the drag is measured on, or null for boards on the Bench floor (#166). */
  boardId: string | null;
  start: { x: number; z: number };
  offset: HoleOffset;
  result: ReturnType<typeof shiftComponents>;
}

/** How long a finger must rest on a Component to add it to or remove it from the selection. */
export const LONG_PRESS_MS = 500;
/** How far (CSS px) a pointer may move and still count as a click. */
const CLICK_SLOP = { mouse: 4, touch: 10 };

interface Pending {
  definitionId: string;
  options: PlacementOptions;
  mode: PlacementMode;
  /** Waiting for a tap or click on the Bench (#107). */
  tap: boolean;
  /** The list the drag came from; releasing over it (e.g. a sheet over the Bench) isn't a drop. */
  source: Element | null;
  rotation: Rotation;
  boardId: string | null;
  candidate: PlacementCandidate | null;
  ghost: Object3D | null;
  /** Keyboard mode: Hole the first Pin is over. */
  anchorHole: string | null;
  /**
   * A board that sits on the Bench (#166): where it would go, and whether the
   * spot is clear of the Boards and other boards. Null for everything else.
   */
  bench: { position: Vec3; valid: boolean } | null;
}

/**
 * The terminals of Components that sit on the Bench (#192, #206) take Wire
 * ends as Holes do. The wiring code addresses them as Holes of this pretend
 * Board, with `componentId:pinId` as the Hole id.
 */
export { BENCH_PINS };

/**
 * A Component on the Bench wired at its terminals (household wiring's screw
 * terminals, #192; the Robot chassis's, #206), not a board's headers (#166).
 */
const hasScrewTerminals = (d: ComponentDefinition): boolean =>
  d.mount === 'bench' && d.headers === undefined;

/** `boardId:hole` of every Hole holding an IC socket's contact (#290). */
function socketedSeats(
  circuit: Circuit,
  definition: (id: string) => ComponentDefinition | undefined,
): ReadonlySet<string> {
  const seats = new Set<string>();
  for (const c of circuit.components) {
    if (c.placement.type !== 'board' || !definition(c.definitionId)?.socket) continue;
    for (const seat of Object.values(c.placement.pins))
      seats.add(`${c.placement.boardId}:${seat.type === 'hole' ? seat.holeId : seat.padId}`);
  }
  return seats;
}

/** How far a Component is raised to sit in an IC socket: its Pins in the socket's contacts (#290). */
function socketLift(
  component: Component,
  socketed: ReadonlySet<string>,
  definition: ComponentDefinition | undefined,
): number {
  if (socketed.size === 0 || component.placement.type !== 'board' || definition?.socket) return 0;
  const { boardId, pins } = component.placement;
  const inSocket = Object.values(pins).some((seat) =>
    socketed.has(`${boardId}:${seat.type === 'hole' ? seat.holeId : seat.padId}`),
  );
  return inSocket ? DIP_SOCKET_HEIGHT : 0;
}

/** A crocodile clip lead's insulation, by its colour Setting (#290). */
const CLIP_LEAD_COLOURS: Readonly<Record<string, string>> = {
  red: '#c62828',
  black: '#1f1f1f',
  green: '#2e7d32',
  yellow: '#f2c200',
  white: '#ececec',
  blue: '#1e5bd6',
};

/**
 * The builder for a Board's 3D model: a Shield (#267), perfboard, stripboard
 * (#268) or a breadboard of any size.
 */
function boardTemplateFor(def: BoardDefinition): typeof breadboardTemplate {
  if (def.geometry.kind === 'shield') return shieldTemplate;
  if (def.geometry.kind === 'perfboard') return perfboardTemplate;
  if (def.geometry.kind === 'stripboard') return stripboardTemplate;
  return breadboardTemplate;
}
export { TERMINAL_HEIGHT };

/** Bench positions snap to this grid (mm): the breadboard's pitch. */
const BENCH_SNAP = 2.54;
const snapBench = (v: number) => Math.round(v / BENCH_SNAP) * BENCH_SNAP;

interface BoardEntry {
  board: Board;
  object: Object3D;
  holes: HoleMap;
}

/** What a frame cost to draw (test hook, #113). */
export interface RenderStats {
  readonly drawCalls: number;
  readonly triangles: number;
  /** Batches drawn in place of the meshes below. */
  readonly batches: number;
  readonly batchedMeshes: number;
}

/** Batches are rebuilt once the Bench has been still this long (ms). */
const BATCH_SETTLE_MS = 120;

/** How long a Component takes to glide to the Assembly tray (#83). */
const TWEEN_MS = 900;

/** Snap radius for a mouse, in millimetres; touch gets 1.6× (PRD §12). */
export const MOUSE_SNAP_MM = 2.54;
export const TOUCH_SNAP_MM = MOUSE_SNAP_MM * 1.6;
/**
 * Zoom-to-Pin assist (#107): a tap where neighbouring Holes are closer than this
 * on screen (CSS px) zooms in about the tap instead of guessing which Hole was meant…
 */
export const DENSE_PITCH_PX = 22;
/** …until they are about this far apart. */
export const ASSIST_PITCH_PX = 36;

export interface SceneControllerOptions {
  readonly reducedMotion?: () => boolean;
  readonly idGenerator?: IdGenerator;
  /** Latest simulation values, polled every frame (no worker access from the scene). Null when there is no Run. */
  readonly liveValues?: () => LiveValues | null;
  /** The Run's OLED frames by Component id (#173), polled every frame; null when there is no Run. */
  readonly screens?: () => ReadonlyMap<string, ScreenFrame> | null;
  /** Each addressable-LED chain's colours by Component id (#233), polled every frame. */
  readonly leds?: () => ReadonlyMap<string, readonly number[]> | null;
  /** The one selected Component changed (null for none, or for several). */
  readonly onSelect?: (componentId: string | null) => void;
  /**
   * The mouse moved over a Component, Wire or Board (or off them: null), with the
   * pointer's client position, so the page can name it in a tooltip (ADR-0053).
   */
  readonly onHover?: (target: HoverTarget | null, at: { x: number; y: number }) => void;
  /** A push button held or released, or a sensor's Stimulus changed, on the Bench (ADR-0022). */
  readonly onStimulus?: (componentId: string, stimulus: string, value: StimulusValue) => void;
  /** A multimeter probe was placed. */
  readonly onProbePlaced?: (probe: ProbeName, ref: ConnectionPointRef) => void;
  /**
   * Clicking selects and edits (default true). Quizzes turn this off and listen
   * with `onPick`: the Bench then can't be changed by pointer or keyboard.
   */
  readonly selectable?: boolean;
}

/**
 * Owns the three.js scene (ADR-0006). The UI only calls its methods; it
 * subscribes to the Circuit store and rebuilds meshes from model changes.
 */
export class SceneController {
  readonly backend: Backend;
  readonly canvas: HTMLCanvasElement;
  readonly rig = new CameraRig();
  readonly #renderer: RendererHandle['renderer'];
  readonly #savedRenderState: SavedRenderState = {};
  readonly #scene = new Scene();
  readonly #camera = new PerspectiveCamera(45, 1, 1, 6000);
  readonly #cache = new GeometryCache();
  readonly #boards = new Map<string, BoardEntry>();
  readonly #components = new Map<string, ComponentEntry>();
  readonly #wires = new Map<string, WireEntry>();
  /** The single selection last reported through `onSelect`. */
  #reportedSelection: string | null = null;
  #interactions = true;
  #quality: EffectsQuality = 'full';
  #damaged = new Set<string>();
  #warnings = new Set<string>();
  #shortComponents = new Set<string>();
  #shortWires = new Set<string>();
  #seenShorts = new Set<string>();
  /** LEDs in their burn-out flash: id → seconds elapsed. */
  readonly #flashes = new Map<string, number>();
  #effects: ParticleEffect[] = [];
  #particleSystems = 0;
  #clock = 0;
  /**
   * Push buttons and IR remote keys (#234) held on the Bench, by pointer id:
   * the Component, and for a remote the key's index in its `key` Stimulus.
   */
  readonly #pressed = new Map<number, { readonly id: string; readonly key?: number }>();
  /** Touch screens held down, by pointer (#254). */
  readonly #touching = new Map<number, string>();
  #knob: {
    pointerId: number;
    componentId: string;
    startX: number;
    start: number;
    last: number;
    interaction: string;
  } | null = null;
  /** Keys, pads and buttons of the input parts held on the Bench, by pointer id (#242). */
  readonly #held = new Map<number, { componentId: string; stimulus: string }>();
  /** The encoder's knob being turned or the joystick's stick moved (#242). */
  #inputDrag: {
    pointerId: number;
    componentId: string;
    gesture: 'encoder' | 'joystick' | 'selector';
    x0: number;
    y0: number;
    /** The encoder's turn when the drag began. */
    start: number;
    /** Where on the Bench the stick drag began, in the module's frame (mm). */
    origin: Vector3 | null;
    moved: boolean;
    pressed: boolean;
    timer: ReturnType<typeof setTimeout> | undefined;
  } | null = null;
  /** A sensor being operated: dragging its magnet or obstacle, or up and down for light or heat. */
  #sensorDrag: {
    pointerId: number;
    componentId: string;
    gesture: NonNullable<ReturnType<typeof sensorGesture>>;
    start: number;
    startY: number;
  } | null = null;
  /** The Run's Stimuli, drawn on sensors (light, heat, magnet and obstacle distance). */
  #stimuli: StimulusValues = {};
  #probePending: ProbePending | null = null;
  #probeRefs = Object.fromEntries(PROBE_NAMES.map((name) => [name, null])) as Record<
    ProbeName,
    ConnectionPointRef | null
  >;
  readonly #probeObjects: Record<ProbeName, Object3D>;
  readonly #overlay = new Group();
  readonly #ghostGroup = new Group();
  readonly #highlightGroup = new Group();
  /** The 3D keyboard focus indicator (#105). */
  readonly #focusGroup = new Group();
  #focusKey = '';
  /** The Board feature named by F (#180), on the selected board. */
  #featureFocus: { componentId: string; featureId: string } | null = null;
  #highlights: readonly SceneHighlight[] = [];
  readonly #pickListeners = new Set<(componentId: string | null) => void>();
  readonly #targetListeners = new Set<(target: PickTarget | null) => void>();
  /** View toggles (#81): never part of the Circuit or its undo history. */
  #wiresVisible = true;
  #ghostBoard = false;
  /** Auto-wire assist (#115): how far (mm) a Wire end snaps to the nearest Hole or Pin. */
  #wireSnap: number | null = null;
  /** Components gliding to new positions after `animateNextChange` (#83). */
  #tweens = new Map<string, { from: Vector3; to: Vector3; start: number | null }>();
  #tweenNext = false;
  readonly #solderGroup = new Group();
  #solderJoints: readonly { componentId: string; pinId: string }[] = [];
  /** The Wire tool is on: finishing a Wire starts the next. */
  #wireTool = false;
  /**
   * The Select tool is on: a click only selects, and a drag only moves. A click on
   * a free Hole doesn't start a Wire, and a click on a Component never places a new one.
   */
  #selectOnly = false;
  /** Solder drawn on the Bench (#104), and the Circuit parts it was built from. */
  #solder: Object3D | null = null;
  /** Track cuts drawn under stripboards (#268). */
  #cuts: Object3D | null = null;
  #cutsFrom: readonly unknown[] = [];
  #lastCut: { readonly hole: string; readonly made: boolean } | null = null;
  #underside = false;
  #solderFrom: readonly unknown[] = [];
  readonly #host: HTMLElement;
  #selection = new Set<string>();
  #selectedWire: string | null = null;
  #highlight: Highlight | null = null;
  #wiring: Wiring | null = null;
  #dup: Duplicate | null = null;
  #press = new Map<number, Press>();
  #move: MoveDrag | null = null;
  #box: { el: HTMLDivElement; x0: number; y0: number; x1: number; y1: number } | null = null;
  #bend: { wireId: string; index: number; points: Vec3[] } | null = null;
  /** Dragging one end of a Wire to another Hole (press and drag on the end). */
  #endDrag: { wireId: string; which: 'from' | 'to'; target: ResolvedEnd | null } | null = null;
  /** The colour new Wires get while the Wire tool is on, when one was picked in the Parts list. */
  #wireColour: string | null = null;
  /** Moving one Pin's lead to another Hole (press and drag its end, or M on a focused Pin). */
  #pinDrag: PinDrag | null = null;
  #handles: { mesh: Mesh; wireId: string; index: number }[] = [];
  #refusal: Refusal | null = null;
  #refusalStatic: { ids: readonly string[]; until: number } | null = null;
  #shake: { ids: readonly string[]; start: number } | null = null;
  readonly #listeners = new Set<(status: SceneStatus) => void>();
  readonly #cleanup: (() => void)[] = [];
  readonly #store: CircuitStore;
  readonly #history: History;
  readonly #definitions: Definitions;
  readonly #options: SceneControllerOptions;
  readonly #markers: InstancedMesh;
  #pending: Pending | null = null;
  /** The keyboard Hole cursor outside wiring and placement (#105). */
  #cursor: { boardId: string; holeId: string } | null = null;
  /** A Board focused with B (#105); cleared when the cursor moves. */
  #boardFocus: string | null = null;
  #zoomAssists = 0;
  #active = true;
  #disposed = false;
  /** Something other than the camera changed since the last render. */
  #dirty = true;
  #lastView = '';
  #visible = !document.hidden;
  #lastFrame = 0;
  #fps = 0;
  #frames = 0;
  #fpsWindowStart = 0;
  #pointers = new Map<number, { x: number; y: number; button: number; shift: boolean }>();
  #pinch: { distance: number; mid: { x: number; y: number } } | null = null;
  frameCount = 0;
  readonly #hemisphere = new HemisphereLight(
    BENCH_LOOKS.workshop.sky,
    BENCH_LOOKS.workshop.ground,
    BENCH_LOOKS.workshop.hemisphere,
  );
  readonly #sun = new DirectionalLight(BENCH_LOOKS.workshop.sun, BENCH_LOOKS.workshop.sunIntensity);
  #benchTop: Mesh | null = null;
  #theme: BenchTheme = 'workshop';
  #qualityLevel: QualityLevel = 'high';
  readonly #batcher = new StaticBatcher();
  #batching = true;
  #batchDirty = true;
  #batchChangedAt = 0;
  readonly #statsWaiters: ((stats: RenderStats) => void)[] = [];

  constructor(
    host: HTMLElement,
    handle: RendererHandle,
    store: CircuitStore,
    history: History,
    definitions: Definitions,
    options: SceneControllerOptions = {},
  ) {
    this.backend = handle.backend;
    this.#renderer = handle.renderer;
    this.#store = store;
    this.#history = history;
    this.#definitions = definitions;
    this.#options = options;
    this.#host = host;
    this.canvas = this.#renderer.domElement;
    this.canvas.classList.add('bench-canvas');
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.touchAction = 'none';
    this.canvas.tabIndex = 0;
    host.appendChild(this.canvas);

    this.#scene.background = new Color(BENCH_LOOKS.workshop.background);
    useStudio(this.#scene, this.#renderer);
    this.#scene.add(this.#hemisphere);
    const sun = this.#sun;
    sun.position.set(140, 320, 180);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, {
      left: -260,
      right: 260,
      top: 260,
      bottom: -260,
      near: 10,
      far: 900,
    });
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.3;
    this.#scene.add(sun);
    const bench = benchTemplate(this.#cache).clone();
    bench.traverse((o) => {
      if (o instanceof Mesh && o.name === 'bench-top') this.#benchTop = o;
    });
    this.#scene.add(bench);
    this.#scene.add(this.#batcher.group);
    // Batched meshes stay pickable: the raycaster sees the layer the camera doesn't draw.
    this.#raycaster.layers.enable(BATCHED_LAYER);

    this.#markers = new InstancedMesh(
      (() => {
        const ring = new RingGeometry(0.8, 1.5, 24);
        ring.rotateX(-Math.PI / 2);
        return ring;
      })(),
      ghost(true),
      16,
    );
    this.#markers.count = 0;
    this.#markers.renderOrder = 2;
    this.#markers.frustumCulled = false;
    this.#scene.add(this.#markers);
    this.#overlay.name = 'overlays';
    this.#ghostGroup.name = 'ghosts';
    this.#highlightGroup.name = 'highlights';
    this.#solderGroup.name = 'assembly-solder';
    this.#focusGroup.name = 'focus';
    this.#scene.add(
      this.#overlay,
      this.#ghostGroup,
      this.#highlightGroup,
      this.#focusGroup,
      this.#solderGroup,
    );

    this.#probeObjects = {
      red: probeModel(0xd62828),
      black: probeModel(0x1d1d1d),
      // Scope probes: yellow and cyan, like most bench scopes, with one and two rings.
      ch1: probeModel(0xf2c400, 1),
      ch2: probeModel(0x1fb5c9, 2),
      // Logic analyser clips: one more white band for each channel (D0 one, D7 eight).
      ...(Object.fromEntries(
        LOGIC_CHANNELS.map((channel, i) => [channel, clipModel(LOGIC_LEAD_COLOURS[i]!, i + 1)]),
      ) as Record<(typeof LOGIC_CHANNELS)[number], Object3D>),
    };
    for (const object of Object.values(this.#probeObjects)) this.#scene.add(object);

    this.#sync(store.get());
    this.#cleanup.push(store.subscribe((circuit) => this.#sync(circuit)));

    const resize = new ResizeObserver(() => this.#resize(host));
    resize.observe(host);
    this.#cleanup.push(() => resize.disconnect());
    this.#resize(host);

    this.#bindInput();
    const onVisibility = () => {
      this.#visible = !document.hidden;
      this.#updateLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);
    this.#cleanup.push(() => document.removeEventListener('visibilitychange', onVisibility));
    this.#updateLoop();
  }

  // ---- status -------------------------------------------------------------

  get status(): SceneStatus {
    const p = this.#pending;
    return {
      backend: this.backend,
      fps: this.#fps,
      placement: p
        ? {
            definitionId: p.definitionId,
            mode: p.mode,
            valid: p.bench ? p.bench.valid : (p.candidate?.valid ?? false),
            pins: p.candidate ? { ...p.candidate.pins } : null,
            boardId: p.candidate ? p.boardId : null,
            tap: p.tap,
            bench: p.bench ? { ...p.bench.position } : null,
          }
        : null,
      probe: this.#probePending
        ? { probe: this.#probePending.probe, mode: this.#probePending.mode }
        : null,
      selection: this.selection,
      wiring: this.#wiring
        ? {
            mode: this.#wiring.mode,
            kind: this.#wiring.kind,
            started: this.#wiring.from !== null,
            valid: this.#targetUsable(),
            from: this.#wiring.from
              ? { boardId: this.#wiring.from.boardId, holeId: this.#wiring.from.holeId }
              : null,
            colour: this.#wireColour,
          }
        : null,
      duplicating: this.#dup ? { mode: this.#dup.mode, valid: this.#dup.valid } : null,
      moveInvalid: this.#move !== null && !(this.#move.result?.valid ?? false),
      pinMove: this.#pinDrag
        ? {
            componentId: this.#pinDrag.componentId,
            pinId: this.#pinDrag.pinId,
            mode: this.#pinDrag.mode,
            holeId: this.#pinDrag.holeId,
            valid: this.#pinTargetUsable(this.#pinDrag),
          }
        : null,
      refusal: this.#refusal,
      tool: this.tool,
      selectOnly: this.#selectOnly,
      solder: this.#solderStatus(),
      selected: this.#selection.size === 1 ? [...this.#selection][0]! : null,
      focus: this.#focus(),
      zoomAssists: this.#zoomAssists,
      underside: this.#underside,
      lastCut: this.#lastCut,
    };
  }

  /** Keyboard focus inside the Bench (#105), whichever mode owns the cursor. */
  #focus(): BenchFocus | null {
    const f = this.#featureFocus;
    if (f && this.#selection.has(f.componentId) && !this.#pending && !this.#wiring)
      return { type: 'feature', componentId: f.componentId, featureId: f.featureId };
    if (this.#boardFocus) {
      const ids = [...this.#boards.keys()];
      const index = ids.indexOf(this.#boardFocus);
      if (index >= 0) return { type: 'board', boardId: this.#boardFocus, index, count: ids.length };
    }
    const probe = this.#probePending;
    const at =
      probe?.mode === 'keyboard' && probe.boardId && probe.hole
        ? { boardId: probe.boardId, holeId: probe.hole }
        : this.#wiring?.mode === 'keyboard'
          ? this.#wiring.cursor
          : this.#pending || this.#dup || this.#wiring
            ? null
            : this.#cursor;
    if (!at) return null;
    const resolved = this.#resolveHole(at.boardId, at.holeId);
    if (!resolved) return null;
    const pin = resolved.ref.type === 'pin' ? resolved.ref : null;
    return {
      type: 'point',
      boardId: at.boardId,
      holeId: at.holeId,
      pin: pin ? { componentId: pin.componentId, pinId: pin.pinId } : null,
      free: this.#wiring ? this.#targetUsable() : resolved.free,
    };
  }

  subscribe(listener: (status: SceneStatus) => void): () => void {
    this.#listeners.add(listener);
    listener(this.status);
    return () => this.#listeners.delete(listener);
  }

  /** Asks for a render on the next frame. */
  invalidate(): void {
    this.#dirty = true;
  }

  #emit(): void {
    const status = this.status;
    this.#showFocus(status.focus);
    for (const l of [...this.#listeners]) l(status);
    if (status.selected !== this.#reportedSelection) {
      this.#reportedSelection = status.selected;
      this.#options.onSelect?.(status.selected);
    }
  }

  // ---- loop ---------------------------------------------------------------

  /** Pause rendering while the Bench section is hidden. */
  setActive(active: boolean): void {
    this.#active = active;
    if (!active) this.rig.releaseAll();
    this.#updateLoop();
  }

  get running(): boolean {
    return this.#active && this.#visible;
  }

  #updateLoop(): void {
    this.#dirty = true;
    if (this.running) {
      this.#lastFrame = performance.now();
      this.#renderer.setAnimationLoop((time) => this.#tick(time));
    } else {
      this.#renderer.setAnimationLoop(null);
    }
  }

  #tick(time: number): void {
    const dt = Math.min(0.1, Math.max(0, (time - this.#lastFrame) / 1000));
    this.#lastFrame = time;
    this.rig.update(dt);
    this.#animate(time);
    this.#clock += dt;
    if (this.#animateEffects(dt)) this.#dirty = true;
    this.#applyCamera();
    this.#updateBatches();
    // Render only when the view or the scene changed: an idle Bench costs no GPU time or battery.
    const view = this.#camera.matrixWorld.elements.join(',');
    if (this.#dirty || view !== this.#lastView) {
      renderScene(this.#renderer, this.#scene, this.#camera, this.#savedRenderState);
      this.#reportFrame();
      this.#dirty = false;
      this.#lastView = view;
    }
    this.frameCount++;
    this.#frames++;
    if (time - this.#fpsWindowStart >= 500) {
      this.#fps = Math.round((this.#frames * 1000) / (time - this.#fpsWindowStart));
      this.#frames = 0;
      this.#fpsWindowStart = time;
      this.#emit();
    }
  }

  #applyCamera(): void {
    const p = this.rig.position();
    this.#camera.position.set(p.x, p.y, p.z);
    // Top/bottom views: keep "up" pointing away from the viewer so the board reads the right way round.
    const f = this.rig.forward();
    if (this.rig.polar < 2 || this.rig.polar > 178) this.#camera.up.set(f.x, 0, f.z);
    else this.#camera.up.set(0, 1, 0);
    this.#camera.lookAt(this.rig.target.x, this.rig.target.y, this.rig.target.z);
    this.#camera.updateMatrixWorld();
  }

  #resize(host: HTMLElement): void {
    this.#dirty = true;
    const w = Math.max(1, Math.floor(host.clientWidth));
    const h = Math.max(1, Math.floor(host.clientHeight));
    this.#renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        MAX_PIXEL_RATIO,
        QUALITY[this.#qualityLevel].pixelRatio,
      ),
    );
    this.#renderer.setSize(w, h, false);
    this.#camera.aspect = w / h;
    this.#camera.updateProjectionMatrix();
  }

  // ---- camera API ---------------------------------------------------------

  getCamera(): CameraState {
    return this.rig.state;
  }

  setCamera(state: Partial<CameraState>): void {
    this.rig.setState(state);
  }

  goToPreset(preset: PresetName): void {
    this.rig.goTo(preset, { instant: this.#options.reducedMotion?.() ?? false });
  }

  // ---- model sync ---------------------------------------------------------

  #sync(circuit: Circuit): void {
    this.#dirty = true;
    this.#invalidateBatches();
    const boardIds = new Set(circuit.boards.map((b) => b.id));
    for (const [id, entry] of this.#boards) {
      if (!boardIds.has(id)) {
        this.#scene.remove(entry.object);
        this.#boards.delete(id);
      }
    }
    for (const board of circuit.boards) {
      const existing = this.#boards.get(board.id);
      if (existing?.board === board) continue;
      if (existing) this.#scene.remove(existing.object);
      const def = this.#definitions.requireBoard(board.kind);
      const object = new Group();
      object.add(boardTemplateFor(def)(this.#cache, def).clone());
      object.add(boardStrips(def));
      if (this.#ghostBoard) setBoardGhosted(object, true);
      object.position.set(board.position.x, board.position.y, board.position.z);
      object.rotation.y = (board.rotation * Math.PI) / 180;
      object.name = `board:${board.id}`;
      this.#scene.add(object);
      this.#boards.set(board.id, { board, object, holes: new HoleMap(board, def) });
    }

    const holeMaps = new Map([...this.#boards].map(([id, e]) => [id, e.holes]));
    const componentIds = new Set(circuit.components.map((c) => c.id));
    for (const [id, entry] of this.#components) {
      if (!componentIds.has(id)) {
        this.#removeComponent(entry);
        this.#components.delete(id);
      }
    }
    const tweening = this.#tweenNext && !(this.#options.reducedMotion?.() ?? false);
    this.#tweenNext = false;
    const socketed = socketedSeats(circuit, (id) => this.#definitions.component(id));
    for (const component of circuit.components) {
      const existing = this.#components.get(component.id);
      const lift = socketLift(
        component,
        socketed,
        this.#definitions.component(component.definitionId),
      );
      if (existing?.component === component && existing.lift === lift) continue;
      const from = existing && tweening ? existing.object.position.clone() : null;
      if (existing) this.#removeComponent(existing);
      const def = this.#definitions.requireComponent(component.definitionId);
      const anchor = componentAnchor(component, def, holeMaps);
      if (!anchor) {
        this.#components.delete(component.id);
        continue;
      }
      const object = new Group();
      const boardRotation =
        component.placement.type === 'board'
          ? (this.#boards.get(component.placement.boardId)?.board.rotation ?? 0)
          : 0;
      const angle = ((component.rotation + boardRotation) * Math.PI) / 180;
      const variant =
        component.placement.type === 'board'
          ? this.#variantFor(def, component.placement.boardId, anchor, angle)
          : {};
      object.add(componentTemplate(this.#cache, def, component.settings, variant).clone());
      prepareScreen(object);
      // A chip in an IC socket sits up on the socket's contacts (#290).
      object.position.set(anchor.x, anchor.y + lift, anchor.z);
      object.rotation.y = angle;
      this.#bendLeads(object, component, def);
      object.name = `component:${component.id}`;
      object.userData.componentId = component.id;
      this.#scene.add(object);
      if (from && from.distanceTo(object.position) > 0.01) {
        this.#tweens.set(component.id, { from, to: object.position.clone(), start: null });
        object.position.copy(from);
      } else this.#tweens.delete(component.id);
      const entry = this.#prepareComponent(component, def, object);
      entry.lift = lift;
      this.#components.set(component.id, entry);
      this.#applyAppearance(entry);
      for (const held of this.#pressed.values())
        if (held.id === component.id) this.#showPressed(component.id, true, held.key);
      this.#applyStimuli(component.id);
    }

    this.#syncWires(circuit);
    this.#syncSolder(circuit, holeMaps);
    this.#syncCuts(circuit, holeMaps);
    // Forget selected or highlighted things that are gone (e.g. after an undo).
    for (const id of this.#selection) if (!componentIds.has(id)) this.#selection.delete(id);
    if (this.#selectedWire && !circuit.wires.some((w) => w.id === this.#selectedWire))
      this.#selectedWire = null;
    if (this.#move) this.#cancelMove();
    if (this.#dup) this.cancelDuplicate();
    if (this.#pinDrag && !this.#components.has(this.#pinDrag.componentId)) this.#pinDrag = null;
    this.#refreshOverlays();
    this.#renderHighlights();
    this.#renderSolderJoints();
    this.#showProbes();
    // A cursor on a Hole, header Pin or Bench terminal that has gone (its Board or Component deleted).
    if (this.#cursor && !this.#resolveHole(this.#cursor.boardId, this.#cursor.holeId))
      this.#cursor = null;
    if (this.#boardFocus && !this.#boards.has(this.#boardFocus)) this.#boardFocus = null;
    if (this.#cursor || this.#boardFocus) this.#showCursor();
    this.#emit();
  }

  /** Rebuilds the solder joints and bridges when they, the Components or the Boards change. */
  #syncSolder(circuit: Circuit, holeMaps: ReadonlyMap<string, HoleMap>): void {
    const from = [circuit.joints, circuit.bridges, circuit.components, circuit.boards];
    if (from.every((part, i) => part === this.#solderFrom[i])) return;
    this.#solderFrom = from;
    if (this.#solder) this.#scene.remove(this.#solder);
    this.#solder = null;
    if (!circuit.joints?.length && !circuit.bridges?.length) return;
    this.#solder = buildSolder(circuit, holeMaps, this.#cache);
    this.#scene.add(this.#solder);
  }

  /** Rebuilds the Track cuts under stripboards when they or the Boards change (#268). */
  #syncCuts(circuit: Circuit, holeMaps: ReadonlyMap<string, HoleMap>): void {
    const from = [circuit.cuts, circuit.boards];
    if (from.every((part, i) => part === this.#cutsFrom[i])) return;
    this.#cutsFrom = from;
    if (this.#cuts) this.#scene.remove(this.#cuts);
    this.#cuts = null;
    if (!circuit.cuts?.length) return;
    const cuts = buildTrackCuts(circuit, holeMaps, this.#cache);
    this.#cuts = cuts;
    this.#scene.add(cuts);
  }

  /** Number of Track cuts drawn (test hook, #268). */
  get cutObjectCount(): number {
    let cuts = 0;
    this.#cuts?.traverse((o) => {
      if (o.name.startsWith('track-cut:')) cuts += 1;
    });
    return cuts;
  }

  /**
   * Turns the view to look at a stripboard's copper side, from below, or back
   * again (#268): the Bench top is single-sided, so the tracks and any Track
   * cuts show through from underneath. Returns whether it is now underneath.
   */
  viewUnderside(on: boolean): boolean {
    if (!on) {
      this.#underside = false;
      this.rig.goTo('threeQuarter', { instant: this.#options.reducedMotion?.() ?? false });
      this.#emit();
      return false;
    }
    const view = undersideView(
      [...this.#boards.values()].map(({ board, holes }) => ({
        position: board.position,
        rotation: board.rotation,
        trackCuts: holes.definition.trackCuts === true,
      })),
    );
    if (!view) return false;
    this.#underside = true;
    this.rig.setState(view);
    this.#emit();
    return true;
  }

  /** The view is turned to look up at a board's underside (#268). */
  get underside(): boolean {
    return this.#underside;
  }

  /** Number of solder joints and bridges drawn (test hook). */
  get solderObjectCount(): { joints: number; bridges: number } {
    let joints = 0;
    let bridges = 0;
    this.#solder?.traverse((o) => {
      if (o instanceof InstancedMesh && o.name === 'solder-joints') joints += o.count;
      else if (o.name.startsWith('solder-bridge:')) bridges += 1;
    });
    return { joints, bridges };
  }

  #removeComponent(entry: ComponentEntry): void {
    this.#scene.remove(entry.object);
    entry.object.traverse((o) => {
      if (o instanceof Mesh && o.userData.bentLead) o.geometry.dispose();
    });
    entry.lens?.dispose();
    if (entry.halo) (entry.halo.material as Material).dispose();
    for (const clone of entry.clones.values()) clone.dispose();
  }

  /** Remembers each mesh's shared material and gives an LED its own lens material and glow. */
  #prepareComponent(
    component: Component,
    definition: ComponentDefinition,
    object: Object3D,
  ): ComponentEntry {
    const entry: ComponentEntry = {
      component,
      object,
      definition,
      lens: null,
      halo: null,
      ledElement: null,
      lights: [],
      lift: 0,
      lightLevels: {},
      clones: new Map(),
    };
    const isLed = definition.geometry.kind === 'led';
    let dome: Mesh | null = null;
    object.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      o.userData.baseMaterial = o.material;
      if (isLed && (o.material as Material).name.startsWith('epoxy:')) {
        entry.lens ??= (o.material as MeshStandardNodeMaterial).clone();
        o.material = entry.lens;
        o.userData.lens = true;
        if (o.name === 'dome') dome = o;
      }
    });
    if (!isLed && definition.lights) {
      object.traverse((o) => {
        if (!(o instanceof Mesh) || !o.name.startsWith('light:')) return;
        const material = (o.material as MeshStandardNodeMaterial).clone();
        material.emissiveIntensity = 0;
        o.material = material;
        o.userData.lens = true;
        entry.lights.push({ primitive: o.name.slice('light:'.length), material });
      });
    }
    if (isLed && entry.lens) {
      const hex = LED_HEX[String(component.settings.colour ?? 'red')] ?? LED_HEX.red!;
      // An unlit lens is a darker, duller red so that light from current reads clearly (#40).
      const lit = entry.lens.colorNode ?? color(entry.lens.color);
      entry.lens.colorNode = mix(lit as ColourNode, color(0x000000), UNLIT_DARKEN);
      entry.lens.userData.baseColorNode = entry.lens.colorNode;
      entry.lens.userData.hex = hex;
      entry.lens.emissive = new Color(hex);
      entry.lens.emissiveIntensity = 0;
      const rated = definition.ratings?.ratedPrimitive ?? definition.electrical[0]?.id;
      entry.ledElement = rated ? `${component.id}/${rated}` : null;
      const haloMaterial = new MeshBasicNodeMaterial();
      haloMaterial.color = new Color(hex);
      haloMaterial.transparent = true;
      haloMaterial.opacity = 0;
      haloMaterial.blending = AdditiveBlending;
      haloMaterial.depthWrite = false;
      const halo = new Mesh(haloSphere(), haloMaterial);
      halo.name = 'led-glow';
      halo.userData.effect = true;
      halo.visible = false;
      halo.renderOrder = 3;
      const domeMesh = dome as Mesh | null;
      if (domeMesh) {
        const geometry = domeMesh.geometry;
        if (!geometry.boundingSphere) geometry.computeBoundingSphere();
        const c = geometry.boundingSphere?.center;
        if (c) halo.position.set(c.x, c.y, c.z);
      }
      object.children[0]?.add(halo);
      entry.halo = halo;
    }
    return entry;
  }

  #syncWires(circuit: Circuit): void {
    this.#invalidateBatches();
    const ids = new Set(circuit.wires.map((w) => w.id));
    for (const [id, entry] of this.#wires) {
      if (!ids.has(id)) {
        this.#scene.remove(entry.object);
        disposeWire(entry.object);
        entry.highlight?.dispose();
        this.#wires.delete(id);
      }
    }
    // Wires without bend points route over Component bodies and over Wires they cross.
    const obstacles = this.#wireObstacles();
    const routed: RoutedSpan[] = [];
    for (const wire of circuit.wires) {
      const from = this.#endOf(wire.from);
      const to = this.#endOf(wire.to);
      if (!from || !to) continue;
      const own = (ref: ConnectionPointRef) => (ref.type === 'pin' ? ref.componentId : null);
      const height =
        wire.bendPoints.length === 0
          ? routeHeight(
              from,
              to,
              obstacles
                .filter((o) => o.id !== own(wire.from) && o.id !== own(wire.to))
                .map((o) => o.box),
              routed,
            )
          : undefined;
      if (height !== undefined)
        routed.push({
          from: { x: from.point.x, z: from.point.z },
          to: { x: to.point.x, z: to.point.z },
          height,
        });
      // A Wire from a crocodile clip lead's clip is the lead itself, in the lead's
      // colour, with the clip drawn on whatever it grips at the other end (#290).
      const clip = this.#clipOf(wire);
      const colour = clip ? clip.colour : wire.colour;
      const key = JSON.stringify([from, to, wire.bendPoints, colour, height, clip?.at]);
      const existing = this.#wires.get(wire.id);
      if (existing?.key === key) {
        existing.wire = wire;
        continue;
      }
      if (existing) {
        this.#scene.remove(existing.object);
        disposeWire(existing.object);
        existing.highlight?.dispose();
      }
      const built = buildWire(from, to, this.#clearOfBoards(wire.bendPoints), colour, height);
      if (clip) this.#addClip(built.object, built.path, clip.at, clip.colour);
      built.object.name = `wire:${wire.id}`;
      built.pick.userData.wireId = wire.id;
      built.object.visible = this.#wiresVisible;
      this.#scene.add(built.object);
      const entry: WireEntry = {
        wire,
        key,
        object: built.object,
        pick: built.pick,
        path: built.path,
        highlight: null,
      };
      this.#wires.set(wire.id, entry);
      this.#applyWireAppearance(entry);
    }
  }

  /**
   * If one end of a Wire is a crocodile clip lead's clip (#290): the lead's
   * colour, and which end the clip grips (the other one).
   */
  #clipOf(wire: Wire): { colour: string; at: 'from' | 'to' } | null {
    for (const [end, other] of [
      [wire.from, 'to'],
      [wire.to, 'from'],
    ] as const) {
      if (end.type !== 'pin') continue;
      const component = this.#components.get(end.componentId);
      if (!component?.definition.clips) continue;
      const name = String(component.component.settings.colour ?? 'red');
      return { colour: CLIP_LEAD_COLOURS[name] ?? CLIP_LEAD_COLOURS.red!, at: other };
    }
    return null;
  }

  /** Puts a crocodile clip on a Wire's end, its jaws on the end and its boot along the Wire (#290). */
  #addClip(object: Object3D, path: readonly Vec3[], at: 'from' | 'to', colour: string): void {
    if (path.length < 2) return;
    const tip = at === 'to' ? path.at(-1)! : path[0]!;
    const back = at === 'to' ? path.at(-2)! : path[1]!;
    const clip = crocodileClip(this.#cache, colour).clone();
    clip.traverse((o) => {
      if (o instanceof Mesh) o.userData.sharedGeometry = true;
    });
    clip.position.set(tip.x, tip.y, tip.z);
    const dir = new Vector3(back.x - tip.x, back.y - tip.y, back.z - tip.z);
    if (dir.lengthSq() > 1e-9)
      clip.quaternion.setFromUnitVectors(new Vector3(1, 0, 0), dir.normalize());
    clip.name = 'crocodile-clip';
    // A lead has no jumper plugs (`buildWire` adds them second and third): the
    // clip is on one end, and the lead runs into the clip lead's body at the other.
    const plugs = [object.children[1], object.children[2]];
    for (const plug of plugs) plug?.removeFromParent();
    object.add(clip);
  }

  /**
   * Every Component body's footprint and top, where it will come to rest (a
   * Component still sliding into place counts at its destination), for routing
   * Wires over them. Leads are left out: a Wire may pass between them.
   */
  #wireObstacles(): { id: string; box: Obstacle }[] {
    const out: { id: string; box: Obstacle }[] = [];
    for (const [id, entry] of this.#components) {
      const box = bodyBoundsOf(entry.object);
      if (box.isEmpty()) continue;
      const tween = this.#tweens.get(id);
      const dx = tween ? tween.to.x - entry.object.position.x : 0;
      const dz = tween ? tween.to.z - entry.object.position.z : 0;
      out.push({
        id,
        box: {
          minX: box.min.x + dx,
          maxX: box.max.x + dx,
          minZ: box.min.z + dz,
          maxZ: box.max.z + dz,
          top: box.max.y,
        },
      });
    }
    return out;
  }

  /** Bend points lifted clear of the Board top, so a Wire is never drawn through a Board. */
  #clearOfBoards(points: readonly Vec3[]): Vec3[] {
    const floor = this.#topAt() + 2;
    return points.map((p) => (p.y < floor ? { ...p, y: floor } : p));
  }

  /** Where a Wire end sits in the world: a Hole (seated) or a Component Pin (clipped on). */
  #endOf(ref: ConnectionPointRef): WireEnd | null {
    if (ref.type !== 'pin') {
      const point = this.#boards
        .get(ref.boardId)
        ?.holes.worldPosition(ref.type === 'hole' ? ref.holeId : ref.padId);
      return point ? { point, seated: true } : null;
    }
    const point = this.#pinWorldPosition(ref.componentId, ref.pinId);
    return point ? { point, seated: false } : null;
  }

  /**
   * Draws the leads of Pins moved off the footprint (#152): each one's straight lead
   * is hidden and a bent one runs from where it leaves the body to its Hole. While
   * a lead is being dragged, `drag` gives its end instead: a Hole (seated) or a point
   * on the Board (hanging just above it).
   */
  #bendLeads(
    object: Object3D,
    component: Component,
    def: ComponentDefinition,
    drag?: { readonly pinId: string; readonly point: Vec3; readonly seated: boolean },
  ): void {
    for (const child of [...object.children]) {
      if (!(child instanceof Mesh) || !child.userData.bentLead) continue;
      object.remove(child);
      child.geometry.dispose();
    }
    object.traverse((o) => {
      if (o.userData.pinLead && o.userData.bentHidden) {
        o.visible = true;
        o.userData.bentHidden = false;
      }
    });
    if (component.placement.type !== 'board') return;
    const placement = component.placement;
    const holes = this.#boards.get(placement.boardId)?.holes;
    if (!holes) return;
    const ends = new Map<string, { point: Vec3; seated: boolean }>();
    for (const pinId of movedPins(component, def, holes)) {
      const seat = placement.pins[pinId];
      const point = seat && holes.worldPosition(seat.type === 'hole' ? seat.holeId : seat.padId);
      if (point) ends.set(pinId, { point, seated: true });
    }
    if (drag) ends.set(drag.pinId, { point: drag.point, seated: drag.seated });
    if (ends.size === 0) return;
    object.updateMatrixWorld(true);
    for (const [pinId, end] of ends) {
      const local = object.worldToLocal(new Vector3(end.point.x, end.point.y, end.point.z));
      for (const lead of pinLeadMeshes(object, pinId)) {
        const info = lead.userData.pinLead as PinLead;
        lead.visible = false;
        lead.userData.bentHidden = true;
        const material = leadMaterial(lead);
        const bent = new Mesh(
          bentLeadGeometry(info.attach, { x: local.x, z: local.z }, info.radius, end.seated),
          material,
        );
        bent.name = `bent-lead:${pinId}`;
        bent.castShadow = true;
        bent.receiveShadow = true;
        bent.userData.bentLead = true;
        bent.userData.baseMaterial = material;
        object.add(bent);
      }
    }
  }

  /** Per-instance shape changes (a battery's reach), the same for a placed Component and its preview. */
  #variantFor(
    def: ComponentDefinition,
    boardId: string,
    anchor: Vec3,
    angle: number,
  ): { reach?: number } {
    // A 9 V battery snap's battery lies off the Board like the battery's (#290).
    return def.geometry.kind === 'battery' || def.geometry.kind === 'batterySnap'
      ? { reach: this.#batteryReach(boardId, anchor, angle) }
      : {};
  }

  /**
   * How far a battery's body must sit from its leads' Holes to clear the Board: from the
   * Holes to the Board's edge in the direction the body lies (local +z), plus a gap.
   */
  #batteryReach(boardId: string, anchor: Vec3, angle: number): number {
    const board = this.#boards.get(boardId)?.object;
    if (!board) return BATTERY_MIN_REACH;
    const bounds = new Box3().setFromObject(board);
    const dir = { x: Math.sin(angle), z: Math.cos(angle) };
    const exits = [
      Math.abs(dir.x) > 1e-6
        ? ((dir.x > 0 ? bounds.max.x : bounds.min.x) - anchor.x) / dir.x
        : Infinity,
      Math.abs(dir.z) > 1e-6
        ? ((dir.z > 0 ? bounds.max.z : bounds.min.z) - anchor.z) / dir.z
        : Infinity,
    ];
    const toEdge = Math.min(...exits);
    return Number.isFinite(toEdge) ? Math.max(BATTERY_MIN_REACH, toEdge + 3) : BATTERY_MIN_REACH;
  }

  #pinWorldPosition(componentId: string, pinId: string): Vec3 | null {
    const component = this.#store.get().components.find((c) => c.id === componentId);
    if (!component) return null;
    if (component.placement.type === 'board') {
      const seat = component.placement.pins[pinId];
      const holes = this.#boards.get(component.placement.boardId)?.holes;
      if (!seat || !holes) return null;
      return holes.worldPosition(seat.type === 'hole' ? seat.holeId : seat.padId);
    }
    const def = this.#definitions.component(component.definitionId);
    const offset = def ? pinOffsetsMm(def, component.rotation, 2.54)[pinId] : undefined;
    const p = component.placement.position;
    // A board on the Bench: the top of its header socket (#166); a household
    // Component or a Robot chassis: the top of its terminal (#192, #206).
    const y = p.y + (def ? benchWireHeight(def) : 0);
    return offset ? { x: p.x + offset.x, y, z: p.z + offset.z } : null;
  }

  /**
   * The connection point at a Bench Component's Pin (#192): any number of Wires
   * may end there, except at a crocodile clip, which grips one (#290).
   */
  #resolveBenchPin(key: string): ResolvedEnd | null {
    const [componentId, pinId] = key.split(':') as [string, string];
    const point = this.#pinWorldPosition(componentId, pinId);
    if (!point || this.#padTool) return null;
    // A crocodile clip grips one thing (#290): its clip takes a single Wire end.
    const clip = this.#components.get(componentId)?.definition.clips === true;
    const taken =
      clip &&
      this.#store
        .get()
        .wires.some((w) =>
          [w.from, w.to].some(
            (r) => r.type === 'pin' && r.componentId === componentId && r.pinId === pinId,
          ),
        );
    return {
      ref: { type: 'pin', componentId, pinId },
      end: { point, seated: false },
      free: !taken,
      boardId: BENCH_PINS,
      holeId: key,
    };
  }

  /** Every Pin of the Components that sit on the Bench, with where its screw terminal is. */
  #benchPins(): { key: string; point: Vec3 }[] {
    const out: { key: string; point: Vec3 }[] = [];
    for (const { component, definition } of this.#components.values()) {
      if (component.placement.type !== 'bench' || !hasScrewTerminals(definition)) continue;
      for (const pin of definition.pins) {
        const point = this.#pinWorldPosition(component.id, pin.id);
        if (point) out.push({ key: `${component.id}:${pin.id}`, point });
      }
    }
    return out;
  }

  /** The Bench Component Pin nearest a client point, within `radius` mm of its terminal. */
  #benchPinUnder(clientX: number, clientY: number, radius: number): ResolvedEnd | null {
    let best: { key: string; d: number } | null = null;
    for (const pin of this.#benchPins()) {
      // At each terminal's own height: a household one or a Robot chassis's, up on its plate.
      const point = this.pickPlane(clientX, clientY, pin.point.y);
      if (!point) continue;
      const d = Math.hypot(pin.point.x - point.x, pin.point.z - point.z);
      if (d <= Math.max(radius, 2.2) && (!best || d < best.d)) best = { key: pin.key, d };
    }
    return best ? this.#resolveBenchPin(best.key) : null;
  }

  /** Number of Component meshes in the scene (test hook). */
  get componentObjectCount(): number {
    return this.#components.size;
  }

  /** Number of Wires drawn (test hook). */
  get wireObjectCount(): number {
    return this.#wires.size;
  }

  get #editable(): boolean {
    return this.#options.selectable !== false;
  }

  // ---- picking ------------------------------------------------------------

  readonly #raycaster = new Raycaster();

  /** World point on the plane y = `height` under a client (CSS pixel) position. */
  pickPlane(
    clientX: number,
    clientY: number,
    height: number,
  ): { x: number; y: number; z: number } | null {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const ndc = new Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.#applyCamera();
    this.#raycaster.setFromCamera(ndc, this.#camera);
    const hit = new Vector3();
    const plane = new Plane(new Vector3(0, 1, 0), -height);
    return this.#raycaster.ray.intersectPlane(plane, hit) ? { x: hit.x, y: hit.y, z: hit.z } : null;
  }

  /** Client (CSS pixel) position of a world point. */
  screenPosition(point: { x: number; y: number; z: number }): { x: number; y: number } {
    this.#applyCamera();
    const v = new Vector3(point.x, point.y, point.z).project(this.#camera);
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: rect.left + ((v.x + 1) / 2) * rect.width,
      y: rect.top + ((1 - v.y) / 2) * rect.height,
    };
  }

  holeWorldPosition(boardId: string, holeId: string): { x: number; y: number; z: number } | null {
    return this.#boards.get(boardId)?.holes.worldPosition(holeId) ?? null;
  }

  // ---- placement ----------------------------------------------------------

  get placing(): boolean {
    return this.#pending !== null;
  }

  /** World position of the visible placement preview, or null (test hook). */
  get previewPosition(): { x: number; y: number; z: number } | null {
    const g = this.#pending?.ghost;
    return g?.visible ? { x: g.position.x, y: g.position.y, z: g.position.z } : null;
  }

  /** Starts a pending placement handed over by the parts drawer. */
  beginPlacement(definitionId: string, mode: PlacementMode, options: PlacementOptions = {}): void {
    this.#dirty = true;
    this.cancelPlacement();
    this.cancelProbePlacement();
    const def = this.#definitions.requireComponent(definitionId);
    this.#leaveCursor();
    this.#pending = {
      definitionId,
      options,
      mode,
      tap: false,
      source: null,
      rotation: 0,
      boardId: null,
      candidate: null,
      ghost: null,
      anchorHole: null,
      bench: null,
    };
    const template = componentTemplate(this.#cache, def, options.settings);
    const g = template.clone();
    g.name = 'placement-preview';
    const wrapper = new Group();
    wrapper.add(g);
    wrapper.visible = false;
    this.#pending.ghost = wrapper;
    this.#scene.add(wrapper);
    if (mode === 'keyboard' && def.mount === 'bench') {
      const t = this.rig.target;
      if (keepsClearOnBench(def)) {
        // A board or Robot chassis on the Bench starts at the nearest free spot beside the Boards.
        const spot = freeBenchSpot(this.#store.get(), this.#definitions, def, 0, {
          x: t.x,
          z: t.z,
        });
        if (spot) this.#setBenchCandidate(spot);
      } else {
        // Beside the breadboard, in front of where the camera looks.
        this.#setBenchCandidate({ x: snapBench(t.x - 20), y: 0, z: snapBench(t.z + 60) });
      }
      this.canvas.focus();
    } else if (mode === 'keyboard') {
      const t = this.rig.target;
      const start = this.#nearestBoardHole({ x: t.x - 6, z: t.z + 6 });
      if (start) {
        this.#pending.boardId = start.boardId;
        this.#pending.anchorHole = start.holeId;
        this.#refreshKeyboardCandidate();
      }
      this.canvas.focus();
    }
    this.#emit();
  }

  /** Pointer drag from the drawer: follow the pointer, place on release over the Bench. */
  beginPointerPlacement(
    definitionId: string,
    pointerType: string,
    start?: { x: number; y: number; source?: Element | null },
    options: PlacementOptions = {},
  ): void {
    this.beginPlacement(definitionId, 'pointer', options);
    if (this.#pending) this.#pending.source = start?.source ?? null;
    const radius = snapRadius(pointerType);
    let travelled = false;
    const move = (e: PointerEvent) => {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > CLICK_SLOP.touch)
        travelled = true;
      this.updatePlacementPointer(e.clientX, e.clientY, radius);
    };
    const up = (e: PointerEvent) => {
      stop();
      if (this.#overCanvas(e.clientX, e.clientY)) {
        this.updatePlacementPointer(e.clientX, e.clientY, radius);
        this.commitPlacement();
      } else if (start && !travelled && this.#pending) {
        // A tap or click on the drawer entry (#107): the next tap on the Bench places it.
        this.#pending.tap = true;
        this.#emit();
      } else {
        this.cancelPlacement();
      }
    };
    const cancel = () => {
      stop();
      this.cancelPlacement();
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    this.#cleanup.push(stop);
  }

  updatePlacementPointer(clientX: number, clientY: number, snapRadius = MOUSE_SNAP_MM): void {
    this.#dirty = true;
    const p = this.#pending;
    if (!p) return;
    if (!this.#overCanvas(clientX, clientY)) {
      if (p.ghost) p.ghost.visible = false;
      this.#setMarkers([], false);
      p.candidate = null;
      this.#emit();
      return;
    }
    const def = this.#definitions.requireComponent(p.definitionId);
    if (def.mount === 'bench') {
      const point = this.pickPlane(clientX, clientY, 0);
      if (keepsClearOnBench(def)) {
        // On the Bench floor beside the Boards, on the 2.54 mm grid (#166, #206).
        if (point) this.#setBenchCandidate(benchPositionCentredAt(def, point, p.rotation));
      } else if (point) {
        // It sits on the Bench top beside the Boards, wherever the pointer is.
        const c = footprintCentreMm(def, p.rotation, 2.54);
        this.#setBenchCandidate({
          x: snapBench(point.x - c.x),
          y: 0,
          z: snapBench(point.z - c.z),
        });
      } else this.#hideBenchCandidate();
      this.#emit();
      return;
    }
    const circuit = this.#store.get();
    let best: { boardId: string; candidate: PlacementCandidate } | null = null;
    for (const { board, holes } of this.#boards.values()) {
      const point = this.pickPlane(clientX, clientY, board.position.y + holes.layout.size.y);
      if (!point) continue;
      const candidate = snapPlacement(circuit, holes, def, p.rotation, point, snapRadius);
      if (candidate) {
        best = { boardId: board.id, candidate };
        break;
      }
    }
    if (best) {
      p.boardId = best.boardId;
      p.candidate = best.candidate;
      this.#showCandidate();
    } else {
      // Off the board: follow the pointer in red.
      p.candidate = null;
      const point = this.pickPlane(clientX, clientY, 8.5);
      if (point && p.ghost) {
        this.#reshapeGhost({});
        const c = footprintCentreMm(def, p.rotation, 2.54);
        p.ghost.position.set(point.x - c.x, point.y, point.z - c.z);
        p.ghost.rotation.y = (p.rotation * Math.PI) / 180;
        p.ghost.visible = true;
        this.#tintGhost(false);
      }
      this.#setMarkers([], false);
    }
    this.#emit();
  }

  /** Whether a client point is over the Bench, and not over the list a drag came from. */
  #overCanvas(clientX: number, clientY: number): boolean {
    const rect = this.canvas.getBoundingClientRect();
    if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom)
      return false;
    const source = this.#pending?.source;
    const top = source ? document.elementFromPoint(clientX, clientY) : null;
    return !(top && source?.contains(top));
  }

  /** Starts a placement that waits for a tap or click on the Bench (#107). */
  beginTapPlacement(definitionId: string): void {
    this.beginPlacement(definitionId, 'pointer');
    if (this.#pending) this.#pending.tap = true;
    this.#emit();
  }

  /** A tap on the Bench while a tap placement waits: place there, or zoom in first on dense Holes. */
  #tapPlace(press: Press, clientX: number, clientY: number): void {
    if (this.#zoomAssist(press.pointerType, clientX, clientY)) return;
    this.updatePlacementPointer(clientX, clientY, snapRadius(press.pointerType));
    // A tap off the Board, or on taken Holes, leaves the preview there in red to try again.
    if (this.#pending?.candidate?.valid || this.#pending?.bench?.valid) this.commitPlacement();
  }

  #refreshKeyboardCandidate(): void {
    const p = this.#pending;
    if (!p?.boardId || !p.anchorHole) return;
    const entry = this.#boards.get(p.boardId);
    if (!entry) return;
    const def = this.#definitions.requireComponent(p.definitionId);
    p.candidate = candidateFromAnchorHole(
      this.#store.get(),
      entry.holes,
      def,
      p.rotation,
      p.anchorHole,
    );
    this.#showCandidate();
    this.#emit();
  }

  #showCandidate(): void {
    const p = this.#pending;
    if (!p?.candidate || !p.ghost || !p.boardId) return;
    const entry = this.#boards.get(p.boardId);
    const { anchor, valid } = p.candidate;
    const angle = ((p.rotation + (entry?.board.rotation ?? 0)) * Math.PI) / 180;
    this.#reshapeGhost(
      this.#variantFor(
        this.#definitions.requireComponent(p.definitionId),
        p.boardId,
        anchor,
        angle,
      ),
    );
    p.ghost.position.set(anchor.x, anchor.y, anchor.z);
    p.ghost.rotation.y = angle;
    p.ghost.visible = true;
    this.#tintGhost(valid);
    const points = Object.values(p.candidate.pins)
      .map((hole) => (hole && entry ? entry.holes.worldPosition(hole) : null))
      .filter((v): v is NonNullable<typeof v> => v !== null);
    this.#setMarkers(points, valid);
  }

  /**
   * Rebuilds the placement preview when its shape depends on where it goes (a
   * battery's body sits clear of the Board), so the preview matches what lands.
   */
  #reshapeGhost(variant: { reach?: number }): void {
    const p = this.#pending;
    const wrapper = p?.ghost;
    if (!p || !wrapper) return;
    const key = JSON.stringify(variant);
    if ((wrapper.userData.variant ?? '{}') === key) return;
    wrapper.userData.variant = key;
    const def = this.#definitions.requireComponent(p.definitionId);
    for (const child of [...wrapper.children]) wrapper.remove(child);
    const g = componentTemplate(this.#cache, def, p.options.settings, variant).clone();
    g.name = 'placement-preview';
    wrapper.add(g);
  }

  /** Shows a board that sits on the Bench at `position`, green where it fits and red where it doesn't (#166). */
  #setBenchCandidate(position: Vec3): void {
    const p = this.#pending;
    if (!p) return;
    const def = this.#definitions.requireComponent(p.definitionId);
    // A board or a Robot chassis keeps clear of the Boards and other boards
    // (#166, #206); a household Component may go anywhere on the Bench (#192).
    const valid = keepsClearOnBench(def)
      ? benchSpotFree(this.#store.get(), this.#definitions, def, position, p.rotation)
      : true;
    p.bench = { position, valid };
    p.candidate = null;
    if (p.ghost) {
      this.#reshapeGhost({});
      p.ghost.position.set(position.x, position.y, position.z);
      p.ghost.rotation.y = (p.rotation * Math.PI) / 180;
      p.ghost.visible = true;
      this.#tintGhost(valid);
    }
    // A household Component shows where its terminals land.
    const offsets = def.headers ? {} : pinOffsetsMm(def, p.rotation, 2.54);
    this.#setMarkers(
      Object.values(offsets).map((o) => ({ x: position.x + o.x, y: 0, z: position.z + o.z })),
      valid,
    );
    this.#dirty = true;
  }

  #tintGhost(valid: boolean): void {
    this.#dirty = true;
    const material = ghost(valid);
    this.#pending?.ghost?.traverse((o) => {
      if (o instanceof Mesh) {
        o.material = material as Material;
        o.castShadow = false;
      }
    });
  }

  #setMarkers(points: readonly { x: number; y: number; z: number }[], valid: boolean): void {
    this.#dirty = true;
    const m = new Matrix4();
    points.slice(0, 16).forEach((p, i) => {
      m.makeTranslation(p.x, p.y + 0.08, p.z);
      this.#markers.setMatrixAt(i, m);
    });
    this.#markers.count = Math.min(points.length, 16);
    this.#markers.material = ghost(valid);
    this.#markers.instanceMatrix.needsUpdate = true;
  }

  /** Hides the preview of a Component that sits on the Bench while the pointer is off the Bench (#192). */
  #hideBenchCandidate(): void {
    this.#dirty = true;
    const p = this.#pending;
    if (!p) return;
    p.bench = null;
    if (p.ghost) p.ghost.visible = false;
    this.#setMarkers([], false);
  }

  /** Keyboard placement: move the preview one Hole or Pad along, onto the next Board at an edge. */
  moveKeyboardPlacement(dx: number, dz: number): void {
    this.#dirty = true;
    const p = this.#pending;
    if (p?.bench) {
      // A board: four pitches (about 1 cm) a key press; a household Component one grid step.
      const def = this.#definitions.requireComponent(p.definitionId);
      const step = keepsClearOnBench(def) ? 4 * 2.54 : BENCH_SNAP * 2;
      const at = p.bench.position;
      this.#setBenchCandidate({ x: at.x + dx * step, y: 0, z: at.z + dz * step });
      this.#emit();
      return;
    }
    if (!p?.boardId || !p.anchorHole) return;
    const next = this.#stepAcrossBoards(p.boardId, p.anchorHole, dx, dz);
    p.boardId = next.boardId;
    p.anchorHole = next.holeId;
    this.#refreshKeyboardCandidate();
  }

  /** The Hole or Pad on any Board nearest a world point. */
  #nearestBoardHole(point: { x: number; z: number }): { boardId: string; holeId: string } | null {
    let best: { boardId: string; holeId: string; distance: number } | null = null;
    for (const { board, holes } of this.#boards.values()) {
      const holeId = holes.nearestHole(point, Infinity);
      const at = holeId ? holes.worldPosition(holeId) : null;
      if (!holeId || !at) continue;
      const distance = Math.hypot(at.x - point.x, at.z - point.z);
      if (!best || distance < best.distance) best = { boardId: board.id, holeId, distance };
    }
    return best && { boardId: best.boardId, holeId: best.holeId };
  }

  /**
   * One step from a Hole or Pad (board-local direction), jumping gaps of up to 4
   * pitches. Past the edge of a Board it moves to the nearest Hole or Pad on the
   * next Board that way, so the keyboard can reach every Board (#104).
   */
  #stepAcrossBoards(
    boardId: string,
    holeId: string,
    dx: number,
    dz: number,
  ): { boardId: string; holeId: string } {
    if (isHeader(boardId)) return this.#stepFromHeader(boardId, holeId, dx, dz);
    if (boardId === BENCH_PINS) {
      // From a Bench Component's terminal: the nearest connection point that way (#192).
      const from = this.#resolveBenchPin(holeId)?.end.point;
      return (
        (from && this.#nearestThatWay(from, { x: dx, z: dz }, boardId, holeId)) ?? {
          boardId,
          holeId,
        }
      );
    }
    const entry = this.#boards.get(boardId);
    const at = entry?.holes.position(holeId);
    if (!entry || !at) return { boardId, holeId };
    const pitch = entry.holes.layout.pitch;
    for (let step = 1; step <= 4; step++) {
      const hole = entry.holes.holeAtLocal(at.x + dx * step * pitch, at.z + dz * step * pitch);
      if (hole) return { boardId, holeId: hole };
    }
    const from = entry.holes.worldPosition(holeId)!;
    const dir = rotateY(dx, dz, entry.board.rotation);
    return this.#nearestThatWay(from, dir, boardId, holeId) ?? { boardId, holeId };
  }

  /**
   * The nearest Hole or Pad on another Board, or Bench Component Pin, ahead of
   * `from` in direction `dir` (world), or null if there is none.
   */
  #nearestThatWay(
    from: { x: number; z: number },
    dir: { x: number; z: number },
    boardId: string,
    holeId: string,
  ): { boardId: string; holeId: string } | null {
    const found: { boardId: string; holeId: string; score: number }[] = [];
    const consider = (b: string, h: string, to: { x: number; z: number }) => {
      if (b === boardId && h === holeId) return;
      const along = (to.x - from.x) * dir.x + (to.z - from.z) * dir.z;
      if (along <= 0.5) return;
      const across = Math.abs((to.x - from.x) * dir.z - (to.z - from.z) * dir.x);
      // Straight ahead beats off to the side.
      found.push({ boardId: b, holeId: h, score: along + 2 * across });
    };
    for (const other of this.#boards.values()) {
      if (other.board.id === boardId) continue;
      const hole = other.holes.nearestHole(from, Infinity);
      const to = hole ? other.holes.worldPosition(hole) : null;
      if (hole && to) consider(other.board.id, hole, to);
    }
    for (const pin of this.#benchPins()) consider(BENCH_PINS, pin.key, pin.point);
    // Off the edge of a Board, the header of a board on the Bench that way (#166).
    if (!this.#padTool && this.#pending === null)
      for (const spot of this.#headerSpots()) consider(spot.boardId, spot.holeId, spot.point);
    const best = found.reduce<(typeof found)[number] | null>(
      (a, b) => (!a || b.score < a.score ? b : a),
      null,
    );
    return best && { boardId: best.boardId, holeId: best.holeId };
  }

  /**
   * One step from a header Pin (#166), in world directions: to the nearest Pin
   * that way on the same header; past its end, to the nearest Hole or other
   * header that way. Directions follow the screen, as the arrow keys do.
   */
  #stepFromHeader(
    boardId: string,
    pinId: string,
    dx: number,
    dz: number,
  ): { boardId: string; holeId: string } {
    const from = this.#pinWorldPosition(boardId.slice(1), pinId);
    if (!from) return { boardId, holeId: pinId };
    const pick = (spots: readonly { boardId: string; holeId: string; point: Vec3 }[]) => {
      let best: { boardId: string; holeId: string; score: number } | null = null;
      for (const spot of spots) {
        const ox = spot.point.x - from.x;
        const oz = spot.point.z - from.z;
        const along = ox * dx + oz * dz;
        if (along < 1) continue;
        // Prefer straight ahead: sideways distance counts double.
        const side = Math.abs(ox * dz - oz * dx);
        const score = along + 2 * side;
        if (!best || score < best.score)
          best = { boardId: spot.boardId, holeId: spot.holeId, score };
      }
      return best;
    };
    const own = pick(this.#headerSpots(boardId.slice(1)));
    if (own && own.score < 4 * 2.54) return own;
    const elsewhere: { boardId: string; holeId: string; point: Vec3 }[] =
      this.#headerSpots().filter((s) => s.boardId !== boardId);
    for (const { board, holes } of this.#boards.values()) {
      const hole = holes.nearestHole({ x: from.x + dx * 30, z: from.z + dz * 30 }, Infinity);
      const at = hole ? holes.worldPosition(hole) : null;
      if (hole && at) elsewhere.push({ boardId: board.id, holeId: hole, point: at });
    }
    const next = own ?? pick(elsewhere);
    return next ? { boardId: next.boardId, holeId: next.holeId } : { boardId, holeId: pinId };
  }

  rotatePlacement(): void {
    this.#dirty = true;
    const p = this.#pending;
    if (!p) return;
    if (p.bench) {
      // Turn about the middle of the board.
      const def = this.#definitions.requireComponent(p.definitionId);
      const box = benchFootprintOf(def, p.bench.position, p.rotation);
      p.rotation = (p.rotation + 90) % 360;
      this.#setBenchCandidate(benchPositionCentredAt(def, box, p.rotation));
      this.#emit();
      return;
    }
    p.rotation = (p.rotation + 90) % 360;
    if (p.mode === 'keyboard') this.#refreshKeyboardCandidate();
    else if (p.candidate && p.boardId) {
      const entry = this.#boards.get(p.boardId);
      const anchorHole = Object.values(p.candidate.pins)[0];
      if (entry && anchorHole) {
        p.candidate = candidateFromAnchorHole(
          this.#store.get(),
          entry.holes,
          this.#definitions.requireComponent(p.definitionId),
          p.rotation,
          anchorHole,
        );
        this.#showCandidate();
      }
    }
    this.#emit();
  }

  /** Places the pending Component if its position is valid; otherwise cancels with no change. */
  commitPlacement(): boolean {
    this.#dirty = true;
    const p = this.#pending;
    if (!p) return false;
    const placement: Placement | null = p.bench
      ? p.bench.valid
        ? { type: 'bench', position: p.bench.position }
        : null
      : p.candidate && p.boardId
        ? toPlacement(p.boardId, p.candidate, this.#boards.get(p.boardId)?.holes)
        : null;
    let placed = false;
    if (placement && p.options.onCommit) {
      placed = p.options.onCommit(placement, p.rotation);
    } else if (placement) {
      const def = this.#definitions.requireComponent(p.definitionId);
      try {
        this.#history.apply({
          type: 'placeComponent',
          componentId: (this.#options.idGenerator ?? randomId)(),
          definitionId: def.id,
          placement,
          rotation: p.rotation,
          settings: withDefaults(def),
        });
        placed = true;
      } catch (error) {
        if (!(error instanceof CommandError)) throw error;
      }
    }
    this.cancelPlacement();
    return placed;
  }

  cancelPlacement(): void {
    this.#dirty = true;
    const p = this.#pending;
    if (!p) return;
    if (p.ghost) this.#scene.remove(p.ghost);
    this.#pending = null;
    this.#setMarkers([], true);
    this.#emit();
  }

  // ---- input --------------------------------------------------------------

  #bindInput(): void {
    const c = this.canvas;
    const on = <K extends keyof HTMLElementEventMap>(
      target: HTMLElement,
      type: K,
      fn: (e: HTMLElementEventMap[K]) => void,
      opts?: AddEventListenerOptions,
    ) => {
      target.addEventListener(type, fn as EventListener, opts);
      this.#cleanup.push(() => target.removeEventListener(type, fn as EventListener, opts));
    };

    on(c, 'contextmenu', (e) => e.preventDefault());
    on(c, 'pointerdown', (e) => {
      if (this.#pending?.mode === 'pointer' && !this.#pending.tap) return;
      this.#leaveCursor();
      c.setPointerCapture?.(e.pointerId);
      if (this.#operate(e)) return;
      const hit = e.button === 0 && !this.#probePending ? this.#pick(e.clientX, e.clientY) : null;
      const press: Press = {
        pointerId: e.pointerId,
        x0: e.clientX,
        y0: e.clientY,
        button: e.button,
        shift: e.shiftKey,
        pointerType: e.pointerType,
        hit,
        mode: 'camera',
        moved: false,
        consumed: false,
        timer: undefined,
      };
      const alone = this.#pointers.size === 0 && this.#press.size === 0;
      if (e.button === 0 && alone && !this.#dup && !this.#pending && this.#editable) {
        const end =
          hit?.type === 'handle' || this.#wiring ? null : this.#wireEndAt(e.clientX, e.clientY);
        const pinEnd =
          end || hit?.type === 'handle' || this.#wiring || e.shiftKey
            ? null
            : this.#pinEndAt(e.clientX, e.clientY);
        if (end && !e.shiftKey) {
          press.mode = 'end';
          this.#endDrag = { ...end, target: null };
        } else if (pinEnd) {
          press.mode = 'pin';
          this.#beginPinDrag(pinEnd.componentId, pinEnd.pinId, 'pointer');
        } else if (hit?.type === 'handle') {
          const wire = this.#wires.get(hit.wireId);
          if (wire) {
            press.mode = 'bend';
            this.#bend = {
              wireId: hit.wireId,
              index: hit.index,
              points: [...wire.wire.bendPoints],
            };
          }
        } else if (hit?.type === 'component' && !e.shiftKey && !this.#wiring) press.mode = 'move';
        else if (!hit && e.shiftKey && !this.#wiring) press.mode = 'box';
      }
      // Touch: a long press on a Component adds it to or removes it from the selection (#27).
      if (
        e.pointerType !== 'mouse' &&
        hit?.type === 'component' &&
        !this.#wiring &&
        !this.#dup &&
        !this.#pending &&
        this.#editable
      ) {
        press.timer = setTimeout(() => {
          if (press.moved) return;
          // A long press on a lead's end selects, like one on the body: no lead moves.
          if (press.mode === 'pin') this.#endPinDrag(false);
          press.consumed = true;
          press.mode = 'none';
          this.#pointers.delete(e.pointerId);
          this.toggleSelected(hit.id);
        }, LONG_PRESS_MS);
      }
      this.#press.set(e.pointerId, press);
      if (press.mode === 'camera') {
        this.#pointers.set(e.pointerId, {
          x: e.clientX,
          y: e.clientY,
          button: e.button,
          shift: e.shiftKey,
        });
      }
      this.#pinch = null;
    });
    on(c, 'pointermove', (e) => {
      const knob = this.#knob;
      if (knob?.pointerId === e.pointerId) {
        const raw = knob.start + (e.clientX - knob.startX) / KNOB_TRAVEL_PX;
        const value = Math.round(Math.min(1, Math.max(0, raw)) * 100) / 100;
        if (value !== knob.last) {
          knob.last = value;
          this.#applySetting(knob.componentId, 'wiper', value, knob.interaction);
        }
        return;
      }
      if (this.#pressed.has(e.pointerId) || this.#held.has(e.pointerId)) return;
      if (this.#inputDrag?.pointerId === e.pointerId) {
        this.#moveInputDrag(e);
        return;
      }
      if (this.#sensorDrag?.pointerId === e.pointerId) {
        this.#dragSensor(e);
        return;
      }
      if (this.#probePending?.mode === 'pointer' && this.#press.size === 0) {
        const target = this.#probeTargetAt(e.clientX, e.clientY);
        this.#setMarkers(target ? [target.pos] : [], true);
      }
      const press = this.#press.get(e.pointerId);
      if (press && !press.moved) {
        const slop = press.pointerType === 'mouse' ? CLICK_SLOP.mouse : CLICK_SLOP.touch;
        if (Math.hypot(e.clientX - press.x0, e.clientY - press.y0) > slop) {
          press.moved = true;
          clearTimeout(press.timer);
          if (press.mode === 'move') this.#beginMove(press, press.x0, press.y0);
        }
      }
      if (press?.moved) {
        if (press.mode === 'move') return this.#updateMove(e.clientX, e.clientY);
        if (press.mode === 'box') return this.#updateBox(e.clientX, e.clientY, press);
        if (press.mode === 'bend') return this.#updateBend(e.clientX, e.clientY);
        if (press.mode === 'end') return this.#updateEnd(e.clientX, e.clientY);
        if (press.mode === 'pin') return this.#updatePinDrag(e.clientX, e.clientY);
      }
      if (press && press.mode !== 'camera') return;
      if (press?.moved || this.#press.size > 0) this.#hover(null, e);
      if (!press) {
        if (e.pointerType === 'mouse') {
          this.#hoverCursor(e.clientX, e.clientY);
          this.#hover(this.#hoverTarget(e.clientX, e.clientY), e);
        }
        if (this.#pending?.tap && e.pointerType === 'mouse')
          this.updatePlacementPointer(e.clientX, e.clientY, MOUSE_SNAP_MM);
        if (this.#dup?.mode === 'pointer' || (this.#dup && e.pointerType === 'mouse'))
          this.#pointDuplicate(e.clientX, e.clientY);
        if (this.#wiring) this.#hoverWire(e.clientX, e.clientY);
      }

      const prev = this.#pointers.get(e.pointerId);
      if (!prev) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev.x = e.clientX;
      prev.y = e.clientY;
      if (this.#pointers.size >= 2) {
        const [a, b] = [...this.#pointers.values()];
        if (!a || !b) return;
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        if (this.#pinch) {
          this.rig.pan(mid.x - this.#pinch.mid.x, mid.y - this.#pinch.mid.y, c.clientHeight);
          if (distance > 0) this.rig.dolly(this.#pinch.distance / distance);
        }
        this.#pinch = { distance, mid };
        return;
      }
      if (prev.button === 2 || prev.button === 1 || prev.shift || e.shiftKey)
        this.rig.pan(dx, dy, c.clientHeight);
      else this.rig.orbit(dx, dy);
    });
    const end = (e: PointerEvent, cancelled: boolean) => {
      if (this.#knob?.pointerId === e.pointerId) this.#knob = null;
      if (this.#sensorDrag?.pointerId === e.pointerId) this.#sensorDrag = null;
      const touching = this.#touching.get(e.pointerId);
      if (touching !== undefined) {
        this.#touching.delete(e.pointerId);
        this.#options.onStimulus?.(touching, 'touched', false);
      }
      const pressed = this.#pressed.get(e.pointerId);
      if (pressed !== undefined) {
        this.#pressed.delete(e.pointerId);
        this.#showPressed(pressed.id, false, pressed.key);
        if (pressed.key === undefined) this.#options.onStimulus?.(pressed.id, 'pressed', false);
        else this.#options.onStimulus?.(pressed.id, 'key', -1);
      }
      const held = this.#held.get(e.pointerId);
      if (held) {
        this.#held.delete(e.pointerId);
        this.#setStimulus(held.componentId, held.stimulus, false);
      }
      if (this.#inputDrag?.pointerId === e.pointerId) this.#endInputDrag(cancelled);
      this.#pointers.delete(e.pointerId);
      this.#pinch = null;
      const press = this.#press.get(e.pointerId);
      this.#press.delete(e.pointerId);
      if (!press) return;
      clearTimeout(press.timer);
      if (press.consumed) return;
      if (press.mode === 'move' && press.moved) this.#endMove(!cancelled);
      else if (press.mode === 'box' && press.moved) this.#endBox(!cancelled);
      else if (press.mode === 'bend' && press.moved) this.#endBend(!cancelled);
      else if (press.mode === 'bend') this.#bend = null;
      else if (press.mode === 'end' && press.moved) this.#endEnd(!cancelled);
      else if (press.mode === 'pin' && press.moved) this.#endPinDrag(!cancelled);
      else if (press.mode === 'pin') {
        // A click on a lead end, not a drag: selects its Component as before.
        this.#endPinDrag(false);
        if (!cancelled && press.button === 0) this.#click(press, e.clientX, e.clientY);
      } else if (press.mode === 'end') {
        this.#endDrag = null;
        if (!cancelled && press.button === 0) this.#click(press, e.clientX, e.clientY);
      } else if (!press.moved && !cancelled && press.button === 0)
        this.#click(press, e.clientX, e.clientY);
    };
    on(c, 'pointerleave', (e) => this.#hover(null, e));
    on(c, 'pointerup', (e) => end(e, false));
    on(c, 'pointercancel', (e) => end(e, true));
    on(
      c,
      'wheel',
      (e) => {
        e.preventDefault();
        if (this.#wheelEncoder(e)) return;
        if (e.deltaY !== 0) this.rig.zoom(Math.sign(e.deltaY));
      },
      { passive: false },
    );
    on(c, 'keydown', (e) => this.#onKeyDown(e));
    on(c, 'keyup', (e) => {
      const key = cameraKeyFor(e.key);
      if (key) this.rig.release(key);
    });
    on(c, 'blur', () => {
      this.rig.releaseAll();
      this.#leaveCursor();
    });
  }

  #onKeyDown(e: KeyboardEvent): void {
    if (isTypingTarget(e.target) || e.altKey) return;
    if (!this.#editable) {
      const key = cameraKeyFor(e.key);
      if (key && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        this.rig.press(key);
      }
      return;
    }
    // Ctrl/Cmd+D duplicates the selection (#27) instead of bookmarking the page.
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && !e.shiftKey) {
      if (this.#selection.size > 0) {
        e.preventDefault();
        this.duplicateSelection('keyboard');
      }
      return;
    }
    if (e.ctrlKey || e.metaKey) return;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const move = moves[e.key];
    const p = this.#pending;
    const probe = this.#probePending;
    if (probe) {
      if (move && probe.mode === 'keyboard' && probe.boardId && probe.hole) {
        e.preventDefault();
        // Across Boards and onto Bench Components' terminals too (#192).
        const next = this.#stepAcrossBoards(probe.boardId, probe.hole, move[0], move[1]);
        probe.boardId = next.boardId;
        probe.hole = next.holeId;
        this.#showProbeCursor();
        return;
      }
      if (e.key === 'Enter' && probe.mode === 'keyboard' && probe.boardId && probe.hole) {
        e.preventDefault();
        const ref =
          probe.boardId === BENCH_PINS
            ? this.#resolveBenchPin(probe.hole)?.ref
            : this.#holeRef(probe.boardId, probe.hole);
        if (ref) this.#placeProbe(ref);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        this.cancelProbePlacement();
        return;
      }
    } else if (p) {
      if (move && p.mode === 'keyboard') {
        e.preventDefault();
        this.moveKeyboardPlacement(move[0], move[1]);
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        this.rotatePlacement();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        this.commitPlacement();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        this.cancelPlacement();
        return;
      }
    } else if (this.#dup) {
      if (move) {
        e.preventDefault();
        this.#dup.mode = 'keyboard';
        this.moveDuplicate(move[0], move[1]);
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        this.commitDuplicate();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        this.cancelDuplicate();
        return;
      }
    } else if (this.#pinDrag) {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (this.#pinDrag.mode === 'keyboard') this.cancelPinMove();
        else {
          // Mid-drag: drop nothing, and let the pointer go without moving the lead.
          for (const press of this.#press.values()) if (press.mode === 'pin') press.mode = 'none';
          this.#endPinDrag(false);
        }
        return;
      }
      if (this.#pinDrag.mode !== 'keyboard') return;
      if (move) {
        e.preventDefault();
        this.movePinCursor(move[0], move[1]);
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        this.confirmPinMove();
        return;
      }
      if (e.key === 'Tab') e.preventDefault();
      return;
    } else if (this.#wiring) {
      if (move) {
        e.preventDefault();
        this.#wiring.mode = 'keyboard';
        this.moveWireCursor(move[0], move[1]);
        return;
      }
      if (e.key === 'Tab') {
        if (this.cycleWirePin(e.shiftKey)) e.preventDefault();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        this.confirmWireEnd();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        if (this.#wireTool && this.#wiring.from) this.#restartWire();
        else this.cancelWire();
        return;
      }
    } else {
      const key = e.key.toLowerCase();
      // The focus model (#105): B Boards, H the Hole cursor, P Pins, C starts a Wire there.
      if (key === 'b') {
        e.preventDefault();
        this.cycleBoardFocus(e.shiftKey);
        return;
      }
      if (
        key === 'f' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        this.cycleFeatureFocus(e.shiftKey)
      ) {
        e.preventDefault();
        return;
      }
      if (key === 'h') {
        e.preventDefault();
        if (this.#cursor || this.#boardFocus) this.#leaveCursor();
        else this.focusHole();
        return;
      }
      if (key === 'p') {
        e.preventDefault();
        this.cycleFocusPin(e.shiftKey);
        return;
      }
      if (key === 'c') {
        e.preventDefault();
        this.startWireAtFocus();
        return;
      }
      if (key === 'm' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.movePinAtFocus();
        return;
      }
      if (this.#cursor || this.#boardFocus) {
        if (move) {
          e.preventDefault();
          this.moveCursor(move[0], move[1]);
          return;
        }
        if (e.key === 'Tab') {
          // Tab walks the Pins; past the last one the cursor closes and focus moves on.
          if (this.#stepCursorPin(e.shiftKey, false)) e.preventDefault();
          else this.#leaveCursor();
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          this.startWireAtFocus();
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          this.#leaveCursor();
          return;
        }
      }
      if (e.key === 'Tab') {
        // Tab cycles through placed Components; past the last one, focus moves on as usual.
        if (this.cycleSelection(e.shiftKey)) e.preventDefault();
        return;
      }
      if (e.key === '[' || e.key === ']') {
        e.preventDefault();
        this.cycleSelection(e.key === '[');
        return;
      }
      const selected = this.#selection.size > 0;
      if (move && selected) {
        e.preventDefault();
        this.nudgeSelection(move[0], move[1]);
        return;
      }
      if ((e.key === 'r' || e.key === 'R') && selected) {
        e.preventDefault();
        this.rotateSelection();
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && (selected || this.#selectedWire)) {
        // A board carrying a Shield: the Bench asks what happens to the Shield first (#267).
        const ids = this.selection.components;
        if (
          !this.#selectedWire &&
          this.#store.get().boards.some((b) => ids.includes(b.stackedOn ?? ''))
        )
          return;
        e.preventDefault();
        this.deleteSelection();
        return;
      }
      if (e.key === 'Escape' && this.#featureFocus) {
        e.preventDefault();
        this.#featureFocus = null;
        this.#emit();
        return;
      }
      if (e.key === 'Escape' && (selected || this.#selectedWire)) {
        e.preventDefault();
        this.clearSelection();
        return;
      }
    }
    const key = cameraKeyFor(e.key);
    if (key) {
      e.preventDefault();
      this.rig.press(key);
    }
  }

  // ---- selection (#26, #27) ------------------------------------------------

  get selection(): SelectionStatus {
    const order = this.#store.get().components.map((c) => c.id);
    return {
      components: order.filter((id) => this.#selection.has(id)),
      wire: this.#selectedWire,
    };
  }

  /** Selects exactly these Components (and no Wire). */
  select(componentIds: readonly string[]): void {
    const known = new Set(this.#store.get().components.map((c) => c.id));
    this.#selection = new Set(componentIds.filter((id) => known.has(id)));
    if (this.#featureFocus && !this.#selection.has(this.#featureFocus.componentId))
      this.#featureFocus = null;
    this.#selectedWire = null;
    this.#refreshOverlays();
    this.#emit();
  }

  /** Adds a Component to the selection, or takes it out if it is already in (Shift+click, long-press). */
  toggleSelected(componentId: string): void {
    const next = new Set(this.#selection);
    if (next.has(componentId)) next.delete(componentId);
    else next.add(componentId);
    this.select([...next]);
  }

  selectWire(wireId: string | null): void {
    this.#selection.clear();
    this.#selectedWire = wireId;
    this.#refreshOverlays();
    this.#emit();
  }

  clearSelection(): void {
    if (this.#selection.size === 0 && this.#selectedWire === null) return;
    this.select([]);
  }

  #apply(command: Command): boolean {
    try {
      this.#history.apply(command);
      return true;
    } catch (error) {
      if (error instanceof CommandError) return false;
      throw error;
    }
  }

  #applyMoves(moves: readonly ComponentMove[], kind: 'move' | 'rotate'): boolean {
    if (moves.length === 1) {
      const [move] = moves;
      return this.#apply(
        kind === 'move'
          ? { type: 'moveComponent', ...move! }
          : { type: 'rotateComponent', ...move! },
      );
    }
    return this.#apply({ type: kind === 'move' ? 'moveComponents' : 'rotateComponents', moves });
  }

  /** Turns the selection 90° in place (#26). Refused, with a shake, when a new Hole is taken. */
  rotateSelection(): boolean {
    const ids = this.selection.components;
    if (ids.length === 0) return false;
    const moves = rotationsInPlace(this.#store.get(), ids, this.#definitions);
    if (!moves || !this.#applyMoves(moves, 'rotate')) {
      this.#refuse(ids);
      return false;
    }
    return true;
  }

  /**
   * Deletes the selected Components (with their Wires) or the selected Wire, as
   * one undo step. A board's Shield (#267) goes too, or with `shields: 'keep'`
   * is taken off to lie on the Bench.
   */
  deleteSelection(shields?: ShieldChoice): boolean {
    if (this.#selectedWire) {
      const wireId = this.#selectedWire;
      this.#selectedWire = null;
      return this.#apply({ type: 'removeWire', wireId });
    }
    const ids = this.selection.components;
    if (ids.length === 0) return false;
    this.#selection.clear();
    return this.#apply(
      ids.length === 1
        ? { type: 'removeComponent', componentId: ids[0]!, ...(shields && { shields }) }
        : { type: 'removeComponents', componentIds: ids, ...(shields && { shields }) },
    );
  }

  /** Pins of the selected Components that sit on Pads, split by whether they are soldered (#104). */
  #selectedPadPins(): {
    unsoldered: { componentId: string; pinId: string }[];
    joints: string[];
  } {
    const circuit = this.#store.get();
    const unsoldered: { componentId: string; pinId: string }[] = [];
    const joints: string[] = [];
    const jointOf = new Map(
      (circuit.joints ?? []).map((j) => [`${j.componentId}:${j.pinId}`, j.id]),
    );
    for (const c of circuit.components) {
      if (!this.#selection.has(c.id) || c.placement.type !== 'board') continue;
      for (const [pinId, seat] of Object.entries(c.placement.pins)) {
        if (seat.type !== 'pad') continue;
        const joint = jointOf.get(`${c.id}:${pinId}`);
        if (joint) joints.push(joint);
        else unsoldered.push({ componentId: c.id, pinId });
      }
    }
    return { unsoldered, joints };
  }

  #solderStatus(): SolderStatus {
    const available = [...this.#boards.values()].some((b) => b.holes.layout.pads.length > 0);
    const cuttable = [...this.#boards.values()].some((b) => b.holes.definition.trackCuts === true);
    if (!available || this.#selection.size === 0)
      return { available, canSolder: false, canDesolder: false, cuttable };
    const { unsoldered, joints } = this.#selectedPadPins();
    return {
      available,
      canSolder: unsoldered.length > 0,
      canDesolder: joints.length > 0,
      cuttable,
    };
  }

  /** Solders every unsoldered Pin of the selection to its Pad, as one undo step (#104). */
  solderSelection(): boolean {
    const { unsoldered } = this.#selectedPadPins();
    if (unsoldered.length === 0) return false;
    const newId = this.#options.idGenerator ?? randomId;
    const applied = this.#apply({
      type: 'solder',
      joints: unsoldered.map((p) => ({ id: newId(), ...p })),
    });
    this.#emit();
    return applied;
  }

  /** Removes the solder from every Pin of the selection, as one undo step (#104). */
  desolderSelection(): boolean {
    const { joints } = this.#selectedPadPins();
    if (joints.length === 0) return false;
    const applied = this.#apply({ type: 'desolder', jointIds: joints });
    this.#emit();
    return applied;
  }

  /** The Board the selection is moved on: that of the first selected Component on a Board. */
  #selectionBoard(ids: readonly string[]): BoardEntry | null {
    const circuit = this.#store.get();
    for (const id of ids) {
      const c = circuit.components.find((x) => x.id === id);
      if (c?.placement.type === 'board') return this.#boards.get(c.placement.boardId) ?? null;
    }
    return null;
  }

  #holeMaps(): Map<string, HoleMap> {
    return new Map([...this.#boards].map(([id, e]) => [id, e.holes]));
  }

  /**
   * Keyboard move (#26): shifts the selection one Hole along the Board, jumping
   * the centre channel and rail gaps. Refused with a shake if nowhere is free.
   */
  nudgeSelection(dx: number, dz: number): boolean {
    const ids = this.selection.components;
    if (!this.#selectionBoard(ids) && this.#benchSelection()) {
      // A board on the Bench moves a pitch at a time, past anything in the way (#166).
      for (let step = 1; step <= 40; step++) {
        const offset = { dx: dx * step * 2.54, dz: dz * step * 2.54 };
        const result = shiftBenchBoards(this.#store.get(), this.#definitions, ids, offset);
        if (result.valid) return this.#applyMoves(result.moves, 'move');
      }
      this.#refuse(ids);
      return false;
    }
    const entry = this.#selectionBoard(ids);
    if (ids.length === 0 || !entry) return false;
    const pitch = entry.holes.layout.pitch;
    for (let step = 1; step <= 4; step++) {
      const offset = { dx: dx * step * pitch, dz: dz * step * pitch };
      const result = shiftComponents(this.#store.get(), ids, offset, this.#holeMaps());
      if (result?.valid) return this.#applyMoves(result.moves, 'move');
    }
    this.#refuse(ids);
    return false;
  }

  /** Tab / Shift+Tab: select the next or previous Component. False when there isn't one (focus may leave). */
  cycleSelection(backwards: boolean): boolean {
    const ids = this.#store.get().components.map((c) => c.id);
    const current = this.selection.components;
    const at = current.length === 1 ? ids.indexOf(current[0]!) : -1;
    const next = backwards ? (at === -1 ? ids.length - 1 : at - 1) : at + 1;
    if (next < 0 || next >= ids.length) {
      this.clearSelection();
      return false;
    }
    this.select([ids[next]!]);
    return true;
  }

  // ---- refusal feedback -----------------------------------------------------

  #refuse(ids: readonly string[]): void {
    const reduced = this.#options.reducedMotion?.() ?? false;
    this.#refusal = {
      componentIds: [...ids],
      style: reduced ? 'highlight' : 'shake',
      count: (this.#refusal?.count ?? 0) + 1,
    };
    if (reduced) this.#refusalStatic = { ids: [...ids], until: performance.now() + 1200 };
    else {
      // The shake moves the real meshes, so stop drawing their batched copies.
      this.#invalidateBatches();
      this.#shake = { ids: [...ids], start: performance.now() };
    }
    this.#refreshOverlays();
    this.#emit();
  }

  /** The last refused move or rotation (test hook). */
  get lastRefusal(): Refusal | null {
    return this.#refusal;
  }

  #animate(time: number): void {
    for (const [id, tween] of this.#tweens) {
      const entry = this.#components.get(id);
      if (!entry) {
        this.#tweens.delete(id);
        continue;
      }
      tween.start ??= time;
      const t = Math.min(1, (time - tween.start) / TWEEN_MS);
      const ease = 1 - (1 - t) ** 3;
      // Lift up and over, so parts never pass through the Board.
      const lift = Math.sin(t * Math.PI) * 18;
      entry.object.position.lerpVectors(tween.from, tween.to, ease);
      entry.object.position.y += lift;
      if (t >= 1) {
        entry.object.position.copy(tween.to);
        this.#tweens.delete(id);
      }
      this.#dirty = true;
    }
    if (this.#shake) {
      const t = (time - this.#shake.start) / 400;
      const done = t >= 1;
      for (const id of this.#shake.ids) {
        const entry = this.#components.get(id);
        if (!entry) continue;
        const base = this.#restPosition(entry.component);
        if (!base) continue;
        const wobble = done ? 0 : Math.sin(t * Math.PI * 6) * 0.9 * (1 - t);
        entry.object.position.set(base.x + wobble, base.y, base.z);
      }
      if (done) this.#shake = null;
      this.#dirty = true;
    }
    if (this.#refusalStatic && time > this.#refusalStatic.until) {
      this.#refusalStatic = null;
      this.#refreshOverlays();
    }
  }

  #restPosition(component: Component): Vec3 | null {
    const def = this.#definitions.component(component.definitionId);
    return def ? componentAnchor(component, def, this.#holeMaps()) : null;
  }

  // ---- pointer moves of the selection --------------------------------------

  #beginMove(press: Press, clientX: number, clientY: number): void {
    const hit = press.hit;
    if (hit?.type === 'component' && !this.#selection.has(hit.id)) this.select([hit.id]);
    const entry = this.#selectionBoard(this.selection.components);
    if (!entry && this.#benchSelection()) {
      // Boards on the Bench (#166) slide over the floor, on the 2.54 mm grid.
      const floor = this.pickPlane(clientX, clientY, 0);
      if (!floor) {
        press.mode = 'none';
        return;
      }
      this.#invalidateBatches();
      this.#move = {
        boardId: null,
        start: { x: floor.x, z: floor.z },
        offset: { dx: 0, dz: 0 },
        result: null,
      };
      return;
    }
    if (!entry) {
      press.mode = 'none';
      return;
    }
    const at = this.pickPlane(clientX, clientY, entry.board.position.y + entry.holes.layout.size.y);
    if (!at) {
      press.mode = 'none';
      return;
    }
    // The drag moves the real meshes; batched copies would stay behind, leaving the dragged
    // Components drawn only in part (just their unbatched pieces) until the drop.
    this.#invalidateBatches();
    this.#move = {
      boardId: entry.board.id,
      start: entry.holes.toLocal(at),
      offset: { dx: 0, dz: 0 },
      result: null,
    };
  }

  #updateMove(clientX: number, clientY: number): void {
    const drag = this.#move;
    if (drag && drag.boardId === null) {
      this.#updateBenchMove(drag, clientX, clientY);
      return;
    }
    const entry = drag?.boardId ? this.#boards.get(drag.boardId) : undefined;
    if (!drag || !entry) return;
    const at = this.pickPlane(clientX, clientY, entry.board.position.y + entry.holes.layout.size.y);
    if (!at) return;
    const local = entry.holes.toLocal(at);
    const pitch = entry.holes.layout.pitch;
    const offset = {
      dx: Math.round((local.x - drag.start.x) / pitch) * pitch,
      dz: Math.round((local.z - drag.start.z) / pitch) * pitch,
    };
    if (offset.dx === drag.offset.dx && offset.dz === drag.offset.dz && drag.result) return;
    drag.offset = offset;
    const ids = this.selection.components;
    drag.result = shiftComponents(this.#store.get(), ids, offset, this.#holeMaps());
    const world = rotateY(offset.dx, offset.dz, entry.board.rotation);
    for (const id of ids) {
      const c = this.#components.get(id);
      const base = c ? this.#restPosition(c.component) : null;
      if (c && base) c.object.position.set(base.x + world.x, base.y, base.z + world.z);
    }
    this.#refreshOverlays();
    this.#emit();
  }

  #updateBenchMove(drag: MoveDrag, clientX: number, clientY: number): void {
    const at = this.pickPlane(clientX, clientY, 0);
    if (!at) return;
    const pitch = 2.54;
    const offset = {
      dx: Math.round((at.x - drag.start.x) / pitch) * pitch,
      dz: Math.round((at.z - drag.start.z) / pitch) * pitch,
    };
    if (offset.dx === drag.offset.dx && offset.dz === drag.offset.dz && drag.result) return;
    drag.offset = offset;
    const ids = this.selection.components;
    drag.result = shiftBenchBoards(this.#store.get(), this.#definitions, ids, offset);
    for (const id of ids) {
      const c = this.#components.get(id);
      const base = c ? this.#restPosition(c.component) : null;
      if (c && base) c.object.position.set(base.x + offset.dx, base.y, base.z + offset.dz);
    }
    this.#refreshOverlays();
    this.#emit();
  }

  /** True when every selected Component is a board that sits on the Bench (#166). */
  #benchSelection(): boolean {
    const ids = this.selection.components;
    return (
      ids.length > 0 &&
      ids.every((id) => {
        const entry = this.#components.get(id);
        return entry?.component.placement.type === 'bench' && keepsClearOnBench(entry.definition);
      })
    );
  }

  #endMove(commit: boolean): void {
    const drag = this.#move;
    this.#move = null;
    const moved = !!drag && (drag.offset.dx !== 0 || drag.offset.dz !== 0);
    if (commit && moved && drag.result?.valid && this.#applyMoves(drag.result.moves, 'move'))
      return;
    this.#resetPositions();
    this.#refreshOverlays();
    this.#emit();
  }

  #cancelMove(): void {
    this.#move = null;
    this.#resetPositions();
  }

  #resetPositions(): void {
    for (const { component, object } of this.#components.values()) {
      const base = this.#restPosition(component);
      if (base) object.position.set(base.x, base.y, base.z);
    }
    this.#dirty = true;
  }

  // ---- box select (#27) ------------------------------------------------------

  #updateBox(clientX: number, clientY: number, press: Press): void {
    if (!this.#box) {
      const el = document.createElement('div');
      el.className = 'bench-box-select';
      el.dataset.testid = 'box-select';
      Object.assign(el.style, {
        position: 'absolute',
        border: '2px dashed #2f81f7',
        background: 'rgba(47, 129, 247, 0.12)',
        pointerEvents: 'none',
      });
      this.#host.appendChild(el);
      this.#box = { el, x0: press.x0, y0: press.y0, x1: clientX, y1: clientY };
    }
    this.#box.x1 = clientX;
    this.#box.y1 = clientY;
    const host = this.#host.getBoundingClientRect();
    const { x0, y0, x1, y1, el } = this.#box;
    Object.assign(el.style, {
      left: `${Math.min(x0, x1) - host.left}px`,
      top: `${Math.min(y0, y1) - host.top}px`,
      width: `${Math.abs(x1 - x0)}px`,
      height: `${Math.abs(y1 - y0)}px`,
    });
  }

  #endBox(commit: boolean): void {
    const box = this.#box;
    this.#box = null;
    if (!box) return;
    box.el.remove();
    if (!commit) return;
    const [left, right] = [Math.min(box.x0, box.x1), Math.max(box.x0, box.x1)];
    const [top, bottom] = [Math.min(box.y0, box.y1), Math.max(box.y0, box.y1)];
    const inside: string[] = [];
    for (const [id, { object }] of this.#components) {
      const centre = boundsOf(object).getCenter(new Vector3());
      const p = this.screenPosition(centre);
      if (p.x >= left && p.x <= right && p.y >= top && p.y <= bottom) inside.push(id);
    }
    this.select(inside);
  }

  // ---- duplicate (#27) -------------------------------------------------------

  get duplicating(): boolean {
    return this.#dup !== null;
  }

  /**
   * Ctrl/Cmd+D (#27): copies the selection and the Wires wholly inside it as a
   * pending placement, a little way along, which then snaps like a new part.
   */
  duplicateSelection(mode: PlacementMode = 'keyboard'): boolean {
    const ids = this.selection.components;
    const entry = this.#selectionBoard(ids);
    if (ids.length === 0 || !entry) return false;
    this.cancelPlacement();
    this.cancelWire();
    this.cancelDuplicate();
    this.#leaveCursor();
    const circuit = this.#store.get();
    const copies = copySelection(circuit, ids, this.#options.idGenerator ?? randomId);
    const pitch = entry.holes.layout.pitch;
    const maps = this.#holeMaps();
    const tries: HoleOffset[] = [];
    for (let k = 1; k <= 12; k++)
      tries.push(
        { dx: 0, dz: -k * pitch },
        { dx: k * pitch, dz: 0 },
        { dx: 0, dz: k * pitch },
        { dx: -k * pitch, dz: 0 },
      );
    const start =
      tries.find((offset) => {
        const shifted = shiftCopies(copies, offset, maps);
        return !!shifted && placementsFree(circuit, shifted.components, new Set());
      }) ?? null;
    if (!start) {
      this.#refuse(ids);
      return false;
    }
    const ghosts = ids.flatMap((id) => {
      const source = this.#components.get(id);
      if (!source) return [];
      const copy = source.object.clone();
      copy.name = 'duplicate-preview';
      this.#scene.add(copy);
      return [copy];
    });
    this.#dup = {
      mode,
      copies,
      sources: ids,
      boardId: entry.board.id,
      offset: start,
      valid: true,
      ghosts,
    };
    this.#showDuplicate();
    this.canvas.focus();
    this.#emit();
    return true;
  }

  #showDuplicate(): void {
    const dup = this.#dup;
    const entry = dup ? this.#boards.get(dup.boardId) : undefined;
    if (!dup || !entry) return;
    const shifted = shiftCopies(dup.copies, dup.offset, this.#holeMaps());
    dup.valid = !!shifted && placementsFree(this.#store.get(), shifted.components, new Set());
    const world = rotateY(dup.offset.dx, dup.offset.dz, entry.board.rotation);
    const material = ghost(dup.valid);
    dup.sources.forEach((id, i) => {
      const source = this.#components.get(id);
      const g = dup.ghosts[i];
      const base = source ? this.#restPosition(source.component) : null;
      if (!g || !base) return;
      g.position.set(base.x + world.x, base.y + 0.05, base.z + world.z);
      g.traverse((o) => {
        if (o instanceof Mesh) {
          o.material = material as Material;
          o.castShadow = false;
        }
      });
    });
    this.#dirty = true;
  }

  /** Moves a pending duplicate one Hole along (keyboard), jumping gaps. */
  moveDuplicate(dx: number, dz: number): void {
    const dup = this.#dup;
    const entry = dup ? this.#boards.get(dup.boardId) : undefined;
    if (!dup || !entry) return;
    const pitch = entry.holes.layout.pitch;
    for (let step = 1; step <= 4; step++) {
      const offset = {
        dx: dup.offset.dx + dx * step * pitch,
        dz: dup.offset.dz + dz * step * pitch,
      };
      if (shiftCopies(dup.copies, offset, this.#holeMaps())) {
        dup.offset = offset;
        break;
      }
    }
    this.#showDuplicate();
    this.#emit();
  }

  #pointDuplicate(clientX: number, clientY: number): void {
    const dup = this.#dup;
    const entry = dup ? this.#boards.get(dup.boardId) : undefined;
    const first = dup ? this.#components.get(dup.sources[0]!) : undefined;
    if (!dup || !entry || !first) return;
    const anchor = this.#restPosition(first.component);
    const at = this.pickPlane(clientX, clientY, entry.board.position.y + entry.holes.layout.size.y);
    if (!anchor || !at) return;
    const a = entry.holes.toLocal(anchor);
    const b = entry.holes.toLocal(at);
    const pitch = entry.holes.layout.pitch;
    const offset = {
      dx: Math.round((b.x - a.x) / pitch) * pitch,
      dz: Math.round((b.z - a.z) / pitch) * pitch,
    };
    if (!shiftCopies(dup.copies, offset, this.#holeMaps())) return;
    dup.mode = 'pointer';
    dup.offset = offset;
    this.#showDuplicate();
    this.#emit();
  }

  /** Places the pending duplicate if its Holes are free, as one undo step, and selects the copies. */
  commitDuplicate(): boolean {
    const dup = this.#dup;
    if (!dup) return false;
    const shifted = dup.valid ? shiftCopies(dup.copies, dup.offset, this.#holeMaps()) : null;
    if (!shifted) {
      this.#refuse(dup.sources);
      return false;
    }
    this.cancelDuplicate();
    if (!this.#apply({ type: 'duplicateComponents', ...shifted })) return false;
    this.select(shifted.components.map((c) => c.id));
    return true;
  }

  cancelDuplicate(): void {
    const dup = this.#dup;
    if (!dup) return;
    this.#dup = null;
    for (const g of dup.ghosts) this.#scene.remove(g);
    this.#dirty = true;
    this.#emit();
  }

  // ---- wiring (#28) ----------------------------------------------------------

  /** The connection point at a Hole: the Pin seated there, the Hole itself, or taken by a Wire end. */
  #resolveHole(boardId: string, holeId: string): ResolvedEnd | null {
    if (isHeader(boardId)) return this.#resolveHeader(boardId, holeId);
    if (boardId === BENCH_PINS) return this.#resolveBenchPin(holeId);
    const entry = this.#boards.get(boardId);
    const point = entry?.holes.worldPosition(holeId);
    if (!entry || !point) return null;
    // The Solder bridge tool (#104) and the Cut track tool (#268) work on Pads
    // themselves, whatever sits on them; a cut only on a stripboard's strips.
    if (this.#padTool) {
      const isPad =
        entry.holes.isPad(holeId) &&
        (this.#wiring?.kind !== 'cut' || entry.holes.definition.trackCuts === true);
      return {
        ref: { type: 'pad', boardId, padId: holeId },
        end: { point, seated: true },
        free: isPad,
        boardId,
        holeId,
      };
    }
    const circuit = this.#store.get();
    for (const c of circuit.components) {
      if (c.placement.type !== 'board' || c.placement.boardId !== boardId) continue;
      for (const [pinId, seat] of Object.entries(c.placement.pins)) {
        if ((seat.type === 'hole' ? seat.holeId : seat.padId) === holeId)
          return {
            ref: { type: 'pin', componentId: c.id, pinId },
            end: { point, seated: false },
            free: true,
            boardId,
            holeId,
          };
      }
    }
    const isPad = entry.holes.layout.pads.some((p) => p.id === holeId);
    const ref: ConnectionPointRef = isPad
      ? { type: 'pad', boardId, padId: holeId }
      : { type: 'hole', boardId, holeId };
    const taken = circuit.wires.some((w) =>
      [w.from, w.to].some(
        (r) =>
          r.type !== 'pin' &&
          r.boardId === boardId &&
          (r.type === 'hole' ? r.holeId : r.padId) === holeId,
      ),
    );
    return { ref, end: { point, seated: true }, free: !taken, boardId, holeId };
  }

  /**
   * A header Pin of a board that sits on the Bench (#166), as a wiring target.
   * Its "Board" is `@<componentId>` and its "Hole" the Pin id, so the cursor,
   * Tab and Enter work on headers exactly as on Holes. A socket takes one Wire end.
   */
  #resolveHeader(boardId: string, pinId: string): ResolvedEnd | null {
    if (this.#padTool) return null;
    const componentId = boardId.slice(1);
    const point = this.#pinWorldPosition(componentId, pinId);
    if (!point) return null;
    const taken = this.#store
      .get()
      .wires.some((w) =>
        [w.from, w.to].some(
          (r) => r.type === 'pin' && r.componentId === componentId && r.pinId === pinId,
        ),
      );
    return {
      ref: { type: 'pin', componentId, pinId },
      end: { point, seated: true },
      free: !taken,
      boardId,
      holeId: pinId,
    };
  }

  /** Every header Pin of the boards on the Bench, with where it is (#166). */
  #headerSpots(componentId?: string): { boardId: string; holeId: string; point: Vec3 }[] {
    const out: { boardId: string; holeId: string; point: Vec3 }[] = [];
    // A stacked Shield (#267) covers its board's headers: its own sockets take the Wires.
    const covered = new Set(this.#store.get().boards.map((b) => b.stackedOn));
    for (const { component, definition } of this.#components.values()) {
      if (!definition.headers || (componentId && component.id !== componentId)) continue;
      if (covered.has(component.id)) continue;
      for (const pin of definition.pins) {
        const point = this.#pinWorldPosition(component.id, pin.id);
        if (point) out.push({ boardId: headerBoard(component.id), holeId: pin.id, point });
      }
    }
    return out;
  }

  /** The Hole, or header Pin of a board on the Bench, under a pointer, within `radius` millimetres. */
  #holeUnder(clientX: number, clientY: number, radius: number): ResolvedEnd | null {
    let best: { boardId: string; holeId: string; d: number } | null = null;
    for (const { board, holes } of this.#boards.values()) {
      const top = board.position.y + holes.layout.size.y;
      // Raised Hole mouths (a Shield's header sockets or mini breadboard, #267) are
      // looked for at their own height, so the perspective doesn't miss them.
      const heights = new Set([
        0,
        ...[...holes.layout.holes, ...holes.layout.pads].map((h) => h.y ?? 0),
      ]);
      for (const height of heights) {
        const point = this.pickPlane(clientX, clientY, top + height);
        if (!point) continue;
        const hole = holes.nearestHole(point, radius);
        const at = hole ? holes.worldPosition(hole) : null;
        if (!hole || !at || Math.abs((holes.position(hole)?.y ?? 0) - height) > 0.01) continue;
        const d = Math.hypot(at.x - point.x, at.z - point.z);
        if (!best || d < best.d) best = { boardId: board.id, holeId: hole, d };
      }
    }
    for (const spot of this.#headerSpots()) {
      const point = this.pickPlane(clientX, clientY, spot.point.y);
      if (!point) continue;
      const d = Math.hypot(spot.point.x - point.x, spot.point.z - point.z);
      if (d <= radius && (!best || d < best.d))
        best = { boardId: spot.boardId, holeId: spot.holeId, d };
    }
    if (best) return this.#resolveHole(best.boardId, best.holeId);
    return this.#benchPinUnder(clientX, clientY, radius);
  }

  get wiring(): WiringStatus | null {
    return this.status.wiring;
  }

  /**
   * Where a keyboard Wire or Solder bridge starts: the Hole or Pad nearest the
   * middle of the view, on the nearest Board (one with Pads, for a bridge).
   */
  #wiringStartHole(kind: 'wire' | 'bridge' | 'cut'): { boardId: string; holeId: string } | null {
    const t = this.rig.target;
    let best: { boardId: string; holeId: string; d: number } | null = null;
    for (const { board, holes } of this.#boards.values()) {
      if (kind === 'bridge' && holes.layout.pads.length === 0) continue;
      if (kind === 'cut' && !holes.definition.trackCuts) continue;
      const hole = holes.nearestHole({ x: t.x, z: t.z }, Infinity);
      const at = hole ? holes.worldPosition(hole) : null;
      if (!hole || !at) continue;
      const d = Math.hypot(at.x - t.x, at.z - t.z);
      if (!best || d < best.d) best = { boardId: board.id, holeId: hole, d };
    }
    return best && { boardId: best.boardId, holeId: best.holeId };
  }

  /**
   * Starts drawing a Wire (#28). Keyboard mode shows a Hole cursor: arrow keys
   * move it, Tab jumps between Component Pins, Enter picks each end, Esc cancels.
   */
  beginWire(
    mode: PlacementMode,
    from: ResolvedEnd | null = null,
    cursor: { boardId: string; holeId: string } | null = null,
    kind: 'wire' | 'bridge' | 'cut' = 'wire',
  ): void {
    this.cancelPlacement();
    this.cancelDuplicate();
    this.cancelWire();
    this.clearSelection();
    this.#leaveCursor();
    this.#wiring = { mode, kind, from, bends: [], cursor, hover: null, preview: null };
    if (mode === 'keyboard' && !cursor) this.#wiring.cursor = this.#wiringStartHole(kind);
    // Keys go to the Bench next (arrows, Enter, Esc), however the Wire was started.
    if (document.activeElement !== this.canvas) this.canvas.focus({ preventScroll: true });
    this.#refreshWiring();
  }

  /** Ends wiring, and turns the Wire tool off. */
  cancelWire(): void {
    this.#wireTool = false;
    this.#wireColour = null;
    this.#endWiring();
  }

  #endWiring(): void {
    const w = this.#wiring;
    if (!w) return;
    this.#wiring = null;
    if (w.preview) {
      this.#scene.remove(w.preview);
      disposeWire(w.preview);
    }
    this.#setMarkers([], true);
    this.#emit();
  }

  /** Drops the Wire being drawn and waits for the next one's first end, keeping the cursor. */
  #restartWire(): void {
    const w = this.#wiring;
    if (!w) return;
    const { mode, kind, cursor } = w;
    this.#endWiring();
    this.#wiring = { mode, kind, from: null, bends: [], cursor, hover: null, preview: null };
    this.#refreshWiring();
  }

  get tool(): BenchTool {
    return this.#wiring ? this.#wiring.kind : 'select';
  }

  /**
   * The Wire tool (#28) and the Solder bridge tool (#104) stay on, one Wire or
   * bridge after another, until set back to 'select'.
   */
  /**
   * Turns the Select tool on or off. Turning it on stops anything waiting for a
   * Hole (a placement, the Wire or bridge tool, a copy, a probe), so the next
   * click picks an existing Component or Wire to edit.
   */
  setSelectOnly(on: boolean): void {
    if (on) {
      this.cancelPlacement();
      this.cancelWire();
      this.cancelDuplicate();
      this.cancelProbePlacement();
    }
    this.#selectOnly = on;
    this.#emit();
  }

  get selectOnly(): boolean {
    return this.#selectOnly;
  }

  setTool(tool: BenchTool, mode: PlacementMode = 'keyboard', colour: string | null = null): void {
    if (tool === 'select') {
      this.cancelWire();
      return;
    }
    if (!(this.#wireTool && this.#wiring?.kind === tool)) {
      this.beginWire(mode, null, null, tool);
      this.#wireTool = true;
    }
    // A colour picked in the Parts list is used for every Wire until the tool is turned off.
    this.#wireColour = tool === 'wire' ? colour : null;
    this.#emit();
  }

  /**
   * A Wire dragged from the Parts list (#152): follows the pointer like a Component.
   * Released over a free Hole, the Wire tool starts with that Hole as the first end;
   * released anywhere else on the Bench (or just clicked), the tool turns on and waits
   * for the first end.
   */
  beginWireDrag(
    colour: string | null,
    pointerType: string,
    start: { x: number; y: number; source?: Element | null },
  ): void {
    const radius =
      pointerType === 'mouse'
        ? this.#wireEndRadius
        : Math.max(TOUCH_SNAP_MM / 2, this.#wireEndRadius);
    let travelled = false;
    const over = (x: number, y: number) => {
      const rect = this.canvas.getBoundingClientRect();
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return false;
      const top = start.source ? document.elementFromPoint(x, y) : null;
      return !(top && start.source?.contains(top));
    };
    const move = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > CLICK_SLOP.touch) travelled = true;
      if (!travelled) return;
      const target = over(e.clientX, e.clientY)
        ? this.#holeUnder(e.clientX, e.clientY, radius)
        : null;
      this.#setMarkers(target ? [target.end.point] : [], target?.free ?? true);
    };
    const up = (e: PointerEvent) => {
      stop();
      this.#setMarkers([], true);
      if (travelled && !over(e.clientX, e.clientY)) return;
      this.setTool('wire', 'pointer', colour);
      const target = travelled ? this.#holeUnder(e.clientX, e.clientY, radius) : null;
      if (target?.free) this.#pickWireEnd(target);
    };
    const cancel = () => {
      stop();
      this.#setMarkers([], true);
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    this.#cleanup.push(stop);
  }

  /** The keyboard wiring cursor's Hole (test hook). */
  get wireCursor(): string | null {
    return this.#wiring?.cursor?.holeId ?? null;
  }

  /** Whether the Hole or Pin under the wiring cursor can take this Wire's next end (true when there is none). */
  #targetUsable(): boolean {
    const target = this.#wiringTarget();
    const from = this.#wiring?.from;
    if (!target) return true;
    if (this.#wiring?.kind === 'cut') return target.free;
    if (this.#wiring?.kind === 'bridge')
      return target.free && (!from || this.#bridgeable(from, target));
    return (
      target.free && !(from && from.boardId === target.boardId && from.holeId === target.holeId)
    );
  }

  /** Two Pads a Solder bridge can join (or, if bridged already, split): neighbours on one Board. */
  #bridgeable(a: ResolvedEnd, b: ResolvedEnd): boolean {
    const layout = this.#boards.get(a.boardId)?.holes.layout;
    return a.boardId === b.boardId && !!layout && padsAdjacent(layout, a.holeId, b.holeId);
  }

  /** The Solder bridge and Cut track tools pick Pads themselves, not what sits on them. */
  get #padTool(): boolean {
    const kind = this.#wiring?.kind;
    return kind === 'bridge' || kind === 'cut';
  }

  /**
   * The Cut track tool (#268, ADR-0097): one pick cuts the stripboard's strip
   * at that Hole, or mends a cut already there. The tool stays on for the next.
   */
  #pickCut(target: ResolvedEnd): boolean {
    if (!target.free) {
      this.#refreshWiring();
      return false;
    }
    const existing = findCut(this.#store.get(), target.boardId, target.holeId);
    const applied = this.#apply(
      existing
        ? { type: 'removeCut', cutId: existing.id }
        : {
            type: 'addCut',
            cut: {
              id: (this.#options.idGenerator ?? randomId)(),
              boardId: target.boardId,
              hole: target.holeId,
            },
          },
    );
    this.#lastCut = applied ? { hole: target.holeId, made: !existing } : this.#lastCut;
    if (!applied) {
      this.#refreshWiring();
      return false;
    }
    if (this.#wireTool) this.#restartWire();
    else this.cancelWire();
    return true;
  }

  /** The last cut made or mended with the Cut track tool, for the UI to announce (#268). */
  get lastCut(): { readonly hole: string; readonly made: boolean } | null {
    return this.#lastCut;
  }

  /** Finishes a Solder bridge (#104): joins two neighbouring Pads, or splits them if already joined. */
  #pickBridgeEnd(w: Wiring, target: ResolvedEnd): boolean {
    if (!target.free) {
      this.#refreshWiring();
      return false;
    }
    if (!w.from || (w.from.boardId === target.boardId && w.from.holeId === target.holeId)) {
      w.from = target;
      this.#refreshWiring();
      return true;
    }
    if (!this.#bridgeable(w.from, target)) {
      this.#refreshWiring();
      return false;
    }
    const existing = findBridge(this.#store.get(), target.boardId, w.from.holeId, target.holeId);
    const applied = this.#apply(
      existing
        ? { type: 'removeBridge', bridgeId: existing.id }
        : {
            type: 'addBridge',
            bridge: {
              id: (this.#options.idGenerator ?? randomId)(),
              boardId: target.boardId,
              from: w.from.holeId,
              to: target.holeId,
            },
          },
    );
    if (!applied) {
      this.#refreshWiring();
      return false;
    }
    if (this.#wireTool) this.#restartWire();
    else this.cancelWire();
    return true;
  }

  #wiringTarget(): ResolvedEnd | null {
    const c = this.#wiring?.cursor;
    return c ? this.#resolveHole(c.boardId, c.holeId) : null;
  }

  /** Keyboard wiring: Enter. Picks the first end, or finishes the Wire at the cursor. */
  confirmWireEnd(): boolean {
    const target = this.#wiringTarget();
    if (!target) return false;
    return this.#pickWireEnd(target);
  }

  #pickWireEnd(target: ResolvedEnd): boolean {
    const w = this.#wiring;
    if (!w) return false;
    if (w.kind === 'bridge') return this.#pickBridgeEnd(w, target);
    if (w.kind === 'cut') return this.#pickCut(target);
    const same = w.from && w.from.boardId === target.boardId && w.from.holeId === target.holeId;
    if (!target.free || same) {
      this.#refreshWiring();
      return false;
    }
    if (!w.from) {
      w.from = target;
      this.#refreshWiring();
      return true;
    }
    const wire: Wire = {
      id: (this.#options.idGenerator ?? randomId)(),
      from: w.from.ref,
      to: target.ref,
      bendPoints: w.bends,
      colour: this.#wireColour ?? suggestWireColour(this.#store.get(), w.from.ref, target.ref),
    };
    if (!this.#apply({ type: 'addWire', wire })) {
      this.#refreshWiring();
      return false;
    }
    if (this.#wireTool) this.#restartWire();
    else {
      this.cancelWire();
      this.selectWire(wire.id);
    }
    return true;
  }

  /** Keyboard wiring: move the cursor one Hole along, jumping gaps, and onto the next Board at an edge. */
  moveWireCursor(dx: number, dz: number): void {
    const w = this.#wiring;
    if (w && !w.cursor) {
      // Started by a click or tap: the first arrow key shows the cursor where the view is.
      w.cursor = this.#wiringStartHole(w.kind);
      this.#refreshWiring();
      return;
    }
    if (!w?.cursor) return;
    w.cursor = this.#stepAcrossBoards(w.cursor.boardId, w.cursor.holeId, dx, dz);
    this.#refreshWiring();
  }

  /** Keyboard wiring: Tab / Shift+Tab jumps the cursor to the next or previous Component Pin. */
  cycleWirePin(backwards: boolean): boolean {
    const w = this.#wiring;
    if (!w) return false;
    const seats = this.#seats();
    if (seats.length === 0) return false;
    const at = seats.findIndex(
      (s) => s.boardId === w.cursor?.boardId && s.holeId === w.cursor?.holeId,
    );
    const next = backwards ? (at <= 0 ? seats.length : at) - 1 : (at + 1) % seats.length;
    w.cursor = seats[next]!;
    this.#refreshWiring();
    return true;
  }

  #wiringClick(clientX: number, clientY: number, pointerType: string): void {
    const w = this.#wiring;
    if (!w) return;
    const touch = pointerType === 'touch' || pointerType === 'pen';
    // Tap-tap wiring (#107): dense Holes zoom in first, then a larger snap radius for a finger.
    if (touch && this.#zoomAssist(pointerType, clientX, clientY)) return;
    w.mode = 'pointer';
    const target = this.#holeUnder(
      clientX,
      clientY,
      touch ? Math.max(TOUCH_SNAP_MM / 2, this.#wireSnap ?? 0) : this.#wireEndRadius,
    );
    if (target) {
      w.cursor = { boardId: target.boardId, holeId: target.holeId };
      this.#pickWireEnd(target);
      return;
    }
    if (!w.from) return;
    // Anywhere else on the Bench adds a bend point, above the Board so the Wire never passes through it.
    const top = this.#topAt();
    const at = this.pickPlane(clientX, clientY, top);
    if (at) w.bends.push({ x: at.x, y: top + BEND_HEIGHT, z: at.z });
    this.#refreshWiring();
  }

  /** How far from a Hole a Wire end still lands in it: wider with auto-wire assist (#115). */
  get #wireEndRadius(): number {
    return this.#wireSnap ?? 2.54 * 0.45;
  }

  /** Auto-wire assist (#115): Wire ends snap to the nearest Hole or Pin within `mm`; null turns it off. */
  setWireSnap(mm: number | null): void {
    this.#wireSnap = mm;
  }

  #topAt(): number {
    const first = this.#boards.values().next().value;
    return first ? first.board.position.y + first.holes.layout.size.y : 0;
  }

  #hoverWire(clientX: number, clientY: number): void {
    const w = this.#wiring;
    if (!w || w.mode !== 'pointer') return;
    const target = this.#holeUnder(clientX, clientY, this.#wireEndRadius);
    const top = this.#topAt();
    w.hover = target?.end.point ?? this.pickPlane(clientX, clientY, top);
    if (target) w.cursor = { boardId: target.boardId, holeId: target.holeId };
    else w.cursor = null;
    this.#refreshWiring();
  }

  #refreshWiring(): void {
    const w = this.#wiring;
    this.#dirty = true;
    if (!w) return;
    if (w.preview) {
      this.#scene.remove(w.preview);
      disposeWire(w.preview);
      w.preview = null;
    }
    const target = this.#wiringTarget();
    const markers = [w.from?.end.point, target?.end.point].filter((p): p is Vec3 => !!p);
    this.#setMarkers(markers, this.#targetUsable());
    const endPoint = target?.end ?? (w.hover ? { point: w.hover, seated: false } : null);
    // A Solder bridge is previewed by its two Pad markers alone.
    if (w.from && endPoint && w.kind === 'wire') {
      const top = this.#topAt();
      const points = [
        { ...w.from.end.point, y: w.from.end.point.y + 5 },
        { ...w.from.end.point, y: top + BEND_HEIGHT },
        ...w.bends,
        { ...endPoint.point, y: top + BEND_HEIGHT },
        { ...endPoint.point, y: endPoint.point.y + 5 },
      ];
      const preview = new Mesh(tube(points, 0.5), ghost(this.#targetUsable()));
      preview.name = 'wire-preview';
      preview.renderOrder = 2;
      this.#scene.add(preview);
      w.preview = preview;
    }
    this.#emit();
  }

  // ---- keyboard focus model (#105) ---------------------------------------------

  /** Every seated Pin as a Hole, in Circuit order (optionally just one Component's). */
  #seats(componentId?: string): { boardId: string; holeId: string }[] {
    const seats: { boardId: string; holeId: string }[] = [];
    for (const c of this.#store.get().components) {
      if (componentId && c.id !== componentId) continue;
      if (c.placement.type === 'bench') {
        // A Bench Component's screw terminals (#192) are reached like seated Pins.
        const def = this.#definitions.component(c.definitionId);
        if (def && hasScrewTerminals(def))
          for (const p of def.pins) seats.push({ boardId: BENCH_PINS, holeId: `${c.id}:${p.id}` });
        continue;
      }
      for (const seat of Object.values(c.placement.pins))
        seats.push({
          boardId: c.placement.boardId,
          holeId: seat.type === 'hole' ? seat.holeId : seat.padId,
        });
    }
    // The header Pins of boards on the Bench (#166), so Tab and P reach them too.
    for (const { boardId, holeId } of this.#headerSpots(componentId))
      seats.push({ boardId, holeId });
    return seats;
  }

  /** The Hole cursor (test hook and UI): where it is, or null when it is off. */
  get holeCursor(): { boardId: string; holeId: string } | null {
    return this.#cursor ? { ...this.#cursor } : null;
  }

  /**
   * H: shows the Hole cursor, on the selected Component's first Pin, or the Hole
   * nearest the middle of the view. Arrow keys then move it one Hole at a time.
   */
  focusHole(): boolean {
    const selected = this.status.selected;
    const seat = selected ? this.#seats(selected)[0] : undefined;
    if (seat) this.#cursor = seat;
    else {
      const entry =
        (this.#boardFocus ? this.#boards.get(this.#boardFocus) : undefined) ??
        this.#boards.values().next().value;
      if (!entry) return false;
      const t = this.rig.target;
      const hole =
        entry.holes.nearestHole({ x: t.x, z: t.z }, 1000) ?? entry.holes.layout.holes[0]?.id;
      if (!hole) return false;
      this.#cursor = { boardId: entry.board.id, holeId: hole };
    }
    this.#boardFocus = null;
    this.#showCursor();
    this.#emit();
    return true;
  }

  /** Arrow keys with the Hole cursor: one Hole along, jumping gaps. */
  moveCursor(dx: number, dz: number): void {
    if (!this.#cursor) {
      if (!this.focusHole()) return;
    } else {
      const { boardId, holeId } = this.#cursor;
      this.#cursor = { boardId, holeId: this.#stepHoleOn(boardId, holeId, dx, dz) };
    }
    this.#boardFocus = null;
    this.#showCursor();
    this.#emit();
  }

  /** B / Shift+B: focuses the next or previous Board and brings it into view. */
  cycleBoardFocus(backwards: boolean): boolean {
    const ids = [...this.#boards.keys()];
    if (ids.length === 0) return false;
    const current = this.#boardFocus ?? this.#cursor?.boardId;
    const at = current ? ids.indexOf(current) : -1;
    const next =
      at === -1
        ? backwards
          ? ids.length - 1
          : 0
        : (at + (backwards ? -1 : 1) + ids.length) % ids.length;
    const id = ids[next]!;
    this.#cursor = null;
    this.#boardFocus = id;
    const entry = this.#boards.get(id)!;
    const centre = objectBox(entry.object).getCenter(new Vector3());
    this.rig.setState({ target: { x: centre.x, y: this.rig.target.y, z: centre.z } });
    this.#showCursor();
    this.#emit();
    return true;
  }

  /**
   * P / Shift+P: puts the Hole cursor on the next or previous Pin of the selected
   * Component (every Pin on the Bench when none is selected). Wraps around.
   */
  cycleFocusPin(backwards: boolean): boolean {
    return this.#stepCursorPin(backwards, true, this.status.selected ?? undefined);
  }

  #stepCursorPin(backwards: boolean, wrap: boolean, componentId?: string): boolean {
    const seats = this.#seats(componentId);
    if (seats.length === 0) return false;
    const c = this.#cursor;
    const at = c ? seats.findIndex((s) => s.boardId === c.boardId && s.holeId === c.holeId) : -1;
    let next = backwards ? (at === -1 ? seats.length - 1 : at - 1) : at + 1;
    if (next < 0 || next >= seats.length) {
      if (!wrap) return false;
      next = (next + seats.length) % seats.length;
    }
    this.#cursor = seats[next]!;
    this.#boardFocus = null;
    this.#showCursor();
    this.#emit();
    return true;
  }

  /**
   * C or Enter: starts a Wire at the focused Hole or Pin (or the selected
   * Component's first Pin), then the arrow keys and Enter pick its other end.
   * False, with the Circuit unchanged, when a Wire end can't go there.
   */
  startWireAtFocus(): boolean {
    let at = this.#cursor;
    if (!at && this.#boardFocus) {
      this.focusHole();
      at = this.#cursor;
    }
    const selected = this.status.selected;
    if (!at && selected) at = this.#seats(selected)[0] ?? null;
    if (!at) {
      this.beginWire('keyboard');
      return true;
    }
    const from = this.#resolveHole(at.boardId, at.holeId);
    if (!from?.free) {
      this.#refuseAt(at);
      return false;
    }
    this.beginWire('keyboard', from, { ...at });
    return true;
  }

  /** Shows a taken Hole in red under the cursor and announces it. */
  #refuseAt(at: { boardId: string; holeId: string }): void {
    this.#cursor = { ...at };
    this.#showCursor();
    this.#emit();
  }

  /**
   * Draws keyboard focus: corner brackets and a pointer on a Board, or a ring
   * and pointer on a Hole. Never a whole box frame, which is the selection (#146).
   */
  #showFocus(focus: BenchFocus | null): void {
    const key = focus ? JSON.stringify(focus) : '';
    if (key === this.#focusKey) return;
    this.#focusKey = key;
    for (const child of [...this.#focusGroup.children]) {
      this.#focusGroup.remove(child);
      disposeOverlay(child);
    }
    this.#dirty = true;
    if (!focus) return;
    if (focus.type === 'board') {
      const entry = this.#boards.get(focus.boardId);
      if (entry) this.#focusGroup.add(focusBrackets(objectBox(entry.object)));
      return;
    }
    if (focus.type === 'feature') {
      const box = this.#featureBox(focus.componentId, focus.featureId);
      if (box) this.#focusGroup.add(focusBrackets(box));
      return;
    }
    const point = isHeader(focus.boardId)
      ? this.#pinWorldPosition(focus.boardId.slice(1), focus.holeId)
      : focus.boardId === BENCH_PINS
        ? this.#resolveBenchPin(focus.holeId)?.end.point
        : this.#boards.get(focus.boardId)?.holes.worldPosition(focus.holeId);
    if (point) this.#focusGroup.add(focusPointer(new Vector3(point.x, point.y, point.z)));
  }

  #leaveCursor(): void {
    if (!this.#cursor && !this.#boardFocus) return;
    this.#cursor = null;
    this.#boardFocus = null;
    this.#setMarkers([], true);
    this.#emit();
  }

  /** Under the Hole cursor, a green or red ring says whether a Wire can start there. */
  #showCursor(): void {
    if (this.#boardFocus) {
      this.#setMarkers([], true);
      return;
    }
    const c = this.#cursor;
    if (!c) return;
    const resolved = this.#resolveHole(c.boardId, c.holeId);
    this.#setMarkers(resolved ? [resolved.end.point] : [], resolved?.free ?? true);
  }

  // ---- zoom-to-Pin assist (#107) -----------------------------------------------

  /**
   * A finger can't pick one of many tiny Holes. When a touch lands near Holes that
   * are packed tighter than DENSE_PITCH_PX on screen, zoom in about the touch so
   * they are ASSIST_PITCH_PX apart, and let the next tap pick. True when it zoomed.
   */
  #zoomAssist(pointerType: string, clientX: number, clientY: number): boolean {
    if (pointerType !== 'touch' && pointerType !== 'pen') return false;
    if (this.rig.distance <= LIMITS.minDistance + 0.5) return false;
    for (const { board, holes } of this.#boards.values()) {
      const point = this.pickPlane(clientX, clientY, board.position.y + holes.layout.size.y);
      if (!point) continue;
      const pitch = holes.layout.pitch;
      const hole = holes.nearestHole(point, pitch * 1.5);
      const at = hole ? holes.worldPosition(hole) : null;
      if (!at) continue;
      const s = this.screenPosition(at);
      const sx = this.screenPosition({ x: at.x + pitch, y: at.y, z: at.z });
      const sz = this.screenPosition({ x: at.x, y: at.y, z: at.z + pitch });
      const px = Math.min(Math.hypot(sx.x - s.x, sx.y - s.y), Math.hypot(sz.x - s.x, sz.y - s.y));
      if (px >= DENSE_PITCH_PX) return false;
      this.rig.zoomAbout(point, px / ASSIST_PITCH_PX);
      this.#zoomAssists++;
      this.#dirty = true;
      this.#emit();
      return true;
    }
    return false;
  }

  /** One press of an on-screen camera button (#107): the same as a drag, pinch or key. */
  nudgeCamera(key: CameraKey): void {
    this.rig.nudge(key, this.canvas.clientHeight);
    this.#dirty = true;
  }

  // ---- Wire editing (#28) ------------------------------------------------------

  /** Recolours the selected Wire (one undo step; connectivity unchanged). */
  setWireColour(colour: string): boolean {
    const wireId = this.#selectedWire;
    const wire = this.#store.get().wires.find((w) => w.id === wireId);
    if (!wireId || !wire || wire.colour.toLowerCase() === colour.toLowerCase()) return false;
    return this.#apply({ type: 'editWire', wireId, colour });
  }

  #updateBend(clientX: number, clientY: number): void {
    this.#invalidateBatches();
    const b = this.#bend;
    if (!b) return;
    const y = b.points[b.index]!.y;
    const at = this.pickPlane(clientX, clientY, y);
    if (!at) return;
    b.points[b.index] = { x: at.x, y, z: at.z };
    const entry = this.#wires.get(b.wireId);
    if (!entry) return;
    const from = this.#endOf(entry.wire.from);
    const to = this.#endOf(entry.wire.to);
    if (!from || !to) return;
    this.#scene.remove(entry.object);
    disposeWire(entry.object);
    const built = buildWire(from, to, this.#clearOfBoards(b.points), entry.wire.colour);
    built.pick.userData.wireId = b.wireId;
    this.#scene.add(built.object);
    Object.assign(entry, { object: built.object, pick: built.pick, path: built.path, key: '' });
    this.#refreshOverlays();
  }

  #endBend(commit: boolean): void {
    const b = this.#bend;
    this.#bend = null;
    if (!b) return;
    if (!commit || !this.#apply({ type: 'editWire', wireId: b.wireId, bendPoints: b.points }))
      this.#syncWires(this.#store.get());
    this.#refreshOverlays();
  }

  // ---- moving a Wire end ---------------------------------------------------------

  /** How close (CSS px) the pointer must be to a Wire end to grab it. */
  static readonly #END_GRAB_PX = 12;

  /** The Wire end nearest a client position, if one is close enough to grab. */
  #wireEndAt(clientX: number, clientY: number): { wireId: string; which: 'from' | 'to' } | null {
    if (!this.#wiresVisible || !this.#editable) return null;
    let best: { wireId: string; which: 'from' | 'to'; d: number } | null = null;
    for (const { wire } of this.#wires.values()) {
      for (const which of ['from', 'to'] as const) {
        const end = this.#endOf(wire[which]);
        if (!end) continue;
        const p = this.screenPosition(end.point);
        const d = Math.hypot(p.x - clientX, p.y - clientY);
        if (d <= SceneController.#END_GRAB_PX && (!best || d < best.d))
          best = { wireId: wire.id, which, d };
      }
    }
    return best && { wireId: best.wireId, which: best.which };
  }

  /** Where the dragged end may go: a free Hole or Pin, not the Wire's other end. */
  #endTargetUsable(
    drag: { wireId: string; which: 'from' | 'to' },
    target: ResolvedEnd | null,
  ): boolean {
    const wire = this.#wires.get(drag.wireId)?.wire;
    if (!wire || !target) return false;
    const key = (r: ConnectionPointRef) => JSON.stringify(r);
    const other = wire[drag.which === 'from' ? 'to' : 'from'];
    if (key(target.ref) === key(other)) return false;
    // Its own Hole counts as taken (by this Wire), but dropping it back is fine.
    return target.free || key(target.ref) === key(wire[drag.which]);
  }

  #updateEnd(clientX: number, clientY: number): void {
    this.#invalidateBatches();
    const drag = this.#endDrag;
    const entry = drag && this.#wires.get(drag.wireId);
    if (!drag || !entry) return;
    const target = this.#holeUnder(clientX, clientY, this.#wireEndRadius);
    drag.target = target;
    const usable = this.#endTargetUsable(drag, target);
    const top = this.#topAt();
    const loose = this.pickPlane(clientX, clientY, top);
    const moved = target ? target.end : loose ? { point: loose, seated: false } : null;
    const fixed = this.#endOf(entry.wire[drag.which === 'from' ? 'to' : 'from']);
    if (!moved || !fixed) return;
    const [from, to] = drag.which === 'from' ? [moved, fixed] : [fixed, moved];
    this.#scene.remove(entry.object);
    disposeWire(entry.object);
    const built = buildWire(
      from,
      to,
      this.#clearOfBoards(entry.wire.bendPoints),
      entry.wire.colour,
    );
    built.pick.userData.wireId = drag.wireId;
    this.#scene.add(built.object);
    Object.assign(entry, { object: built.object, pick: built.pick, path: built.path, key: '' });
    this.#setMarkers(target ? [target.end.point] : [], usable);
    this.#refreshOverlays();
  }

  #endEnd(commit: boolean): void {
    const drag = this.#endDrag;
    this.#endDrag = null;
    this.#setMarkers([], true);
    if (!drag) return;
    const wire = this.#wires.get(drag.wireId)?.wire;
    const target = drag.target;
    const changed =
      commit &&
      wire &&
      target &&
      this.#endTargetUsable(drag, target) &&
      JSON.stringify(target.ref) !== JSON.stringify(wire[drag.which]);
    if (
      !changed ||
      !this.#apply({ type: 'editWire', wireId: drag.wireId, [drag.which]: target.ref })
    )
      this.#syncWires(this.#store.get());
    this.#refreshOverlays();
  }

  #hovered = '';

  /** Tells the page what the mouse is over, when that changes or the pointer moves. */
  #hover(target: HoverTarget | null, e: { clientX: number; clientY: number }): void {
    const key = target ? `${target.type}:${target.id}` : '';
    if (!target && !this.#hovered) return;
    this.#hovered = key;
    this.#options.onHover?.(target, { x: e.clientX, y: e.clientY });
  }

  /** The Component, Wire or Board under the mouse; none while placing or wiring. */
  #hoverTarget(clientX: number, clientY: number): HoverTarget | null {
    if (this.#pending || this.#wiring || this.#dup || this.#probePending) return null;
    const hit = this.#pick(clientX, clientY);
    if (hit?.type === 'component') {
      const feature = this.#featureAt(clientX, clientY);
      return feature && feature.id === hit.id
        ? { type: 'component', id: hit.id, feature: feature.feature }
        : hit;
    }
    if (hit?.type === 'wire') return hit;
    if (hit) return null;
    const boards = [...this.#boards.values()];
    const board = this.#raycaster.intersectObjects(
      boards.map((b) => b.object),
      true,
    )[0];
    if (!board) return null;
    const entry = boards.find((b) => {
      let o: Object3D | null = board.object;
      while (o && o !== b.object) o = o.parent;
      return o === b.object;
    });
    return entry ? { type: 'board', id: entry.board.id } : null;
  }

  /** Mouse hover: a move cursor over a Wire end, a grab hand over a Component. */
  #hoverCursor(clientX: number, clientY: number): void {
    let cursor = '';
    if (this.#editable && this.#interactions && !this.#wiring && !this.#pending && !this.#dup) {
      if (this.#wireEndAt(clientX, clientY) || this.#pinEndAt(clientX, clientY)) cursor = 'move';
      else if (this.#pick(clientX, clientY)?.type === 'component') cursor = 'grab';
    }
    if (this.canvas.style.cursor !== cursor) this.canvas.style.cursor = cursor;
  }

  // ---- moving a Pin's lead (#152) -------------------------------------------------

  /** The Pin whose lead end (its Hole) is nearest a client position, if close enough to grab. */
  #pinEndAt(clientX: number, clientY: number): { componentId: string; pinId: string } | null {
    if (!this.#editable || !this.#interactions) return null;
    // A press on a Component's body picks the whole Component up, even near a Pin.
    if (this.#bodyUnder(clientX, clientY)) return null;
    let best: { componentId: string; pinId: string; d: number } | null = null;
    for (const c of this.#store.get().components) {
      if (c.placement.type !== 'board') continue;
      const entry = this.#boards.get(c.placement.boardId);
      if (!entry) continue;
      const pitch = entry.holes.layout.pitch;
      for (const [pinId, seat] of Object.entries(c.placement.pins)) {
        const at = entry.holes.worldPosition(seat.type === 'hole' ? seat.holeId : seat.padId);
        if (!at) continue;
        const p = this.screenPosition(at);
        // Within half a Hole of the end (and never more than the Wire-end grab), so the
        // body between the ends still picks the Component up as a whole.
        const next = this.screenPosition({ x: at.x + pitch, y: at.y, z: at.z });
        const reach = Math.min(
          SceneController.#END_GRAB_PX,
          0.45 * Math.hypot(next.x - p.x, next.y - p.y),
        );
        const d = Math.hypot(p.x - clientX, p.y - clientY);
        if (d <= reach && (!best || d < best.d)) best = { componentId: c.id, pinId, d };
      }
    }
    return best && { componentId: best.componentId, pinId: best.pinId };
  }

  /** True when the first thing under the pointer is a Component's body, not a lead. */
  #bodyUnder(clientX: number, clientY: number): boolean {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;
    const ndc = new Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.#applyCamera();
    this.#raycaster.setFromCamera(ndc, this.#camera);
    const objects = [...this.#components.values()].map((c) => c.object);
    const hit = this.#raycaster.intersectObjects(objects, true)[0];
    if (!hit) return false;
    return !hit.object.userData.pinLead && !hit.object.userData.bentLead;
  }

  #beginPinDrag(componentId: string, pinId: string, mode: PlacementMode): boolean {
    const component = this.#store.get().components.find((c) => c.id === componentId);
    if (component?.placement.type !== 'board') return false;
    const seat = component.placement.pins[pinId];
    if (!seat) return false;
    // The lead's mesh changes under the pointer, so stop drawing batched copies of it.
    this.#invalidateBatches();
    this.#pinDrag = {
      componentId,
      pinId,
      boardId: component.placement.boardId,
      mode,
      holeId: seat.type === 'hole' ? seat.holeId : seat.padId,
    };
    this.#emit();
    return true;
  }

  /** True when the dragged lead may go in its Hole: free, or the one it came from. */
  #pinTargetUsable(drag: PinDrag): boolean {
    if (!drag.holeId) return false;
    const component = this.#store.get().components.find((c) => c.id === drag.componentId);
    if (component?.placement.type !== 'board') return false;
    const own = component.placement.pins[drag.pinId];
    if (own && (own.type === 'hole' ? own.holeId : own.padId) === drag.holeId) return true;
    const resolved = this.#resolveHole(drag.boardId, drag.holeId);
    if (!resolved?.free) return false;
    // Not where another Pin sits (this Component's own included).
    return !this.#store
      .get()
      .components.some(
        (c) =>
          c.placement.type === 'board' &&
          c.placement.boardId === drag.boardId &&
          Object.values(c.placement.pins).some(
            (s) => (s.type === 'hole' ? s.holeId : s.padId) === drag.holeId,
          ),
      );
  }

  /** Redraws the dragged lead to its Hole, or to `loose` (a point on the Board) when off one. */
  #showPinDrag(loose: Vec3 | null = null): void {
    const drag = this.#pinDrag;
    const entry = drag && this.#components.get(drag.componentId);
    const holes = drag && this.#boards.get(drag.boardId)?.holes;
    if (!drag || !entry || !holes) return;
    const seated = drag.holeId ? holes.worldPosition(drag.holeId) : null;
    const point = seated ?? loose;
    if (point)
      this.#bendLeads(entry.object, entry.component, entry.definition, {
        pinId: drag.pinId,
        point,
        seated: seated !== null,
      });
    this.#applyAppearance(entry);
    this.#setMarkers(seated ? [seated] : [], this.#pinTargetUsable(drag));
    this.#dirty = true;
    this.#refreshOverlays();
    this.#emit();
  }

  #updatePinDrag(clientX: number, clientY: number): void {
    const drag = this.#pinDrag;
    const entry = drag && this.#boards.get(drag.boardId);
    if (!drag || !entry) return;
    const top = entry.board.position.y + entry.holes.layout.size.y;
    const point = this.pickPlane(clientX, clientY, top);
    drag.mode = 'pointer';
    drag.holeId = point ? entry.holes.nearestHole(point, this.#wireEndRadius) : null;
    this.#showPinDrag(point);
  }

  #endPinDrag(commit: boolean): boolean {
    const drag = this.#pinDrag;
    this.#pinDrag = null;
    this.#setMarkers([], true);
    if (!drag) return false;
    let moved = false;
    const component = this.#store.get().components.find((c) => c.id === drag.componentId);
    const def = component && this.#definitions.component(component.definitionId);
    const holes = this.#boards.get(drag.boardId)?.holes;
    const own =
      component?.placement.type === 'board' ? component.placement.pins[drag.pinId] : undefined;
    const ownId = own && (own.type === 'hole' ? own.holeId : own.padId);
    if (
      commit &&
      component &&
      def &&
      holes &&
      drag.holeId &&
      drag.holeId !== ownId &&
      this.#pinTargetUsable(drag)
    ) {
      const placement = pinMovedPlacement(component, def, holes, drag.pinId, drag.holeId);
      moved =
        !!placement &&
        this.#apply({
          type: 'movePin',
          componentId: drag.componentId,
          pinId: drag.pinId,
          placement,
        });
    }
    if (!moved) {
      // Put the lead back as it was.
      const entry = this.#components.get(drag.componentId);
      if (entry) {
        this.#bendLeads(entry.object, entry.component, entry.definition);
        this.#applyAppearance(entry);
      }
    }
    this.#dirty = true;
    this.#refreshOverlays();
    this.#emit();
    return moved;
  }

  /** The Component Pin sitting in a Hole or Pad, if any. */
  #pinAt(boardId: string, holeId: string): { componentId: string; pinId: string } | null {
    for (const c of this.#store.get().components) {
      if (c.placement.type !== 'board' || c.placement.boardId !== boardId) continue;
      for (const [pinId, seat] of Object.entries(c.placement.pins))
        if ((seat.type === 'hole' ? seat.holeId : seat.padId) === holeId)
          return { componentId: c.id, pinId };
    }
    return null;
  }

  /**
   * M: picks up the lead of the Pin under the Hole cursor (P puts the cursor on a
   * Pin), so the arrow keys move its end to another Hole and Enter puts it there.
   * False when the cursor isn't on a Component's Pin.
   */
  movePinAtFocus(): boolean {
    const at = this.#cursor;
    const pin = at && this.#pinAt(at.boardId, at.holeId);
    if (!pin || !this.#editable) return false;
    if (!this.#beginPinDrag(pin.componentId, pin.pinId, 'keyboard')) return false;
    this.#showPinDrag();
    return true;
  }

  /** Arrow keys while moving a lead from the keyboard: its end goes one Hole along. */
  movePinCursor(dx: number, dz: number): void {
    const drag = this.#pinDrag;
    if (!drag?.holeId) return;
    drag.holeId = this.#stepHoleOn(drag.boardId, drag.holeId, dx, dz);
    this.#cursor = { boardId: drag.boardId, holeId: drag.holeId };
    this.#showPinDrag();
  }

  /** Enter: puts the lead being moved in its Hole. False, with nothing changed, if it can't go there. */
  confirmPinMove(): boolean {
    const drag = this.#pinDrag;
    if (!drag) return false;
    if (!this.#pinTargetUsable(drag)) {
      this.#showPinDrag();
      return false;
    }
    const at = drag.holeId ? { boardId: drag.boardId, holeId: drag.holeId } : null;
    const moved = this.#endPinDrag(true);
    if (at) {
      this.#cursor = at;
      this.#showCursor();
    }
    return moved;
  }

  /** Esc: leaves the lead where it was. */
  cancelPinMove(): void {
    const drag = this.#pinDrag;
    if (!drag) return;
    const component = this.#store.get().components.find((c) => c.id === drag.componentId);
    const own =
      component?.placement.type === 'board' ? component.placement.pins[drag.pinId] : undefined;
    this.#endPinDrag(false);
    if (own) {
      this.#cursor = {
        boardId: drag.boardId,
        holeId: own.type === 'hole' ? own.holeId : own.padId,
      };
      this.#showCursor();
    }
  }

  // ---- highlights (#37) -------------------------------------------------------

  /** Highlights Components, Wires and Pins (outline plus a marker), or clears with null. */
  setHighlight(highlight: Highlight | null): void {
    this.#highlight = highlight;
    this.#refreshOverlays();
  }

  get highlight(): Highlight | null {
    return this.#highlight;
  }

  #refreshOverlays(): void {
    this.#dirty = true;
    for (const child of [...this.#overlay.children]) {
      this.#overlay.remove(child);
      disposeOverlay(child);
    }
    this.#handles = [];
    const invalidMove = this.#move !== null && !(this.#move.result?.valid ?? false);
    const refused = new Set(this.#refusalStatic?.ids ?? []);
    for (const id of this.#selection) {
      const entry = this.#components.get(id);
      if (!entry) continue;
      const style = invalidMove || refused.has(id) ? 'invalid' : 'selected';
      this.#overlay.add(frame(bodyBoundsOf(entry.object), style, BODY_GAP));
    }
    for (const id of refused) {
      if (this.#selection.has(id)) continue;
      const entry = this.#components.get(id);
      if (entry) this.#overlay.add(frame(bodyBoundsOf(entry.object), 'invalid', BODY_GAP));
    }
    const wire = this.#selectedWire ? this.#wires.get(this.#selectedWire) : undefined;
    if (wire) {
      const tubeMesh = wire.object.children.find((c) => c.name === 'wire-tube');
      if (tubeMesh) this.#overlay.add(frame(boundsOf(tubeMesh), 'selected'));
      const points = this.#bend?.wireId === wire.wire.id ? this.#bend.points : wire.wire.bendPoints;
      points.forEach((p, index) => {
        const handle = new Mesh(new SphereGeometry(1.2, 16, 12), outlineMaterial('selected'));
        handle.position.set(p.x, p.y, p.z);
        handle.renderOrder = 11;
        handle.name = 'bend-handle';
        this.#overlay.add(handle);
        this.#handles.push({ mesh: handle, wireId: wire.wire.id, index });
      });
    }
    const h = this.#highlight;
    if (h) {
      for (const id of h.components) {
        const entry = this.#components.get(id);
        if (!entry) continue;
        const box = bodyBoundsOf(entry.object);
        this.#overlay.add(frame(box, 'fault'), marker(box));
      }
      for (const id of h.wires) {
        const entry = this.#wires.get(id);
        const tubeMesh = entry?.object.children.find((c) => c.name === 'wire-tube');
        if (tubeMesh) this.#overlay.add(frame(boundsOf(tubeMesh), 'fault'));
      }
      for (const { componentId, pinId } of h.pins) {
        const p = this.#pinWorldPosition(componentId, pinId);
        if (!p) continue;
        const ring = new Mesh(
          (() => {
            const g = new RingGeometry(1.2, 1.9, 24);
            g.rotateX(-Math.PI / 2);
            return g;
          })(),
          outlineMaterial('fault'),
        );
        ring.position.set(p.x, p.y + 0.15, p.z);
        ring.renderOrder = 10;
        ring.name = 'fault-pin';
        this.#overlay.add(ring);
      }
    }
  }

  // ---- picking ------------------------------------------------------------------

  #pick(clientX: number, clientY: number): Hit | null {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const ndc = new Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.#applyCamera();
    this.#raycaster.setFromCamera(ndc, this.#camera);
    if (this.#handles.length > 0) {
      const hit = this.#raycaster.intersectObjects(
        this.#handles.map((h) => h.mesh),
        false,
      )[0];
      const handle = hit && this.#handles.find((h) => h.mesh === hit.object);
      if (handle) return { type: 'handle', wireId: handle.wireId, index: handle.index };
    }
    const targets: Object3D[] = [
      ...[...this.#components.values()].map((c) => c.object),
      ...(this.#wiresVisible ? [...this.#wires.values()].map((w) => w.pick) : []),
    ];
    for (const hit of this.#raycaster.intersectObjects(targets, true)) {
      if (hit.object.userData.wireId)
        return { type: 'wire', id: hit.object.userData.wireId as string };
      let o: Object3D | null = hit.object;
      while (o && o.userData.componentId === undefined) o = o.parent;
      if (o) return { type: 'component', id: o.userData.componentId as string };
    }
    return null;
  }

  // ---- clicks -----------------------------------------------------------------

  #click(press: Press, clientX: number, clientY: number): void {
    if (this.#probePending?.mode === 'pointer') {
      const target = this.#probeTargetAt(clientX, clientY);
      if (target) this.#placeProbe(target.ref);
      return;
    }
    const picked = press.hit?.type === 'component' ? press.hit.id : null;
    for (const listener of [...this.#pickListeners]) listener(picked);
    const hit = press.hit;
    const target: PickTarget | null =
      hit?.type === 'component' || hit?.type === 'wire' ? { type: hit.type, id: hit.id } : null;
    for (const listener of [...this.#targetListeners]) listener(target);
    if (!this.#editable) return;
    // With the Select tool on, a click on a placed Component selects it rather than
    // putting the waiting Component there.
    if (this.#pending?.tap && this.#selectOnly && hit?.type === 'component') this.cancelPlacement();
    if (this.#pending?.tap) {
      this.#tapPlace(press, clientX, clientY);
      return;
    }
    if (this.#dup) {
      this.#pointDuplicate(clientX, clientY);
      this.commitDuplicate();
      return;
    }
    if (this.#wiring) {
      this.#wiringClick(clientX, clientY, press.pointerType);
      return;
    }
    if (hit?.type === 'component') {
      if (press.shift) {
        this.toggleSelected(hit.id);
        return;
      }
      // A click flips a toggle or slide switch (#35), unless clicks only select (Explain mode).
      const entry = this.#components.get(hit.id);
      if (this.#interactions && entry?.definition.settings.on?.type === 'boolean')
        this.#applySetting(hit.id, 'on', entry.component.settings.on !== true);
      this.select([hit.id]);
      return;
    }
    if (hit?.type === 'wire') {
      this.selectWire(hit.id);
      return;
    }
    if (hit) return;
    if (this.#selection.size > 0 || this.#selectedWire) {
      this.clearSelection();
      return;
    }
    // Empty Bench and nothing selected: a click on a free Hole or a Pin starts a Wire,
    // unless the Select tool is on.
    if (this.#selectOnly) return;
    const radius = press.pointerType === 'mouse' ? MOUSE_SNAP_MM / 2 : TOUCH_SNAP_MM / 2;
    const start = this.#holeUnder(clientX, clientY, radius);
    if (start?.free) {
      if (this.#zoomAssist(press.pointerType, clientX, clientY)) return;
      this.beginWire('pointer', start);
      this.#hoverWire(clientX, clientY);
    }
  }

  /** Names of the rings drawn by `setHighlights`, e.g. `highlight:focus:led` (test hook). */
  get highlightNames(): string[] {
    return this.#highlightGroup.children.map((o) => o.name);
  }

  /** Names of the overlay objects drawn now: outlines, markers, handles (test hook). */
  get overlayNames(): string[] {
    return this.#overlay.children.map((o) => o.name);
  }

  /** Names of the keyboard focus overlay objects and their parts (#146). */
  get focusOverlayNames(): string[] {
    const names: string[] = [];
    this.#focusGroup.traverse((o) => {
      if (o !== this.#focusGroup && o.name) names.push(o.name);
    });
    return names;
  }

  /** A client point that picks this Component (for clicking it in tests), or null. */
  componentClientPosition(componentId: string): { x: number; y: number } | null {
    const bounds = this.componentScreenBounds(componentId);
    if (!bounds) return null;
    const cx = (bounds.left + bounds.right) / 2;
    const cy = (bounds.top + bounds.bottom) / 2;
    if (this.pickComponent(cx, cy) === componentId) return { x: cx, y: cy };
    const steps = 8;
    for (let i = 1; i < steps; i++)
      for (let j = 1; j < steps; j++) {
        const x = bounds.left + ((bounds.right - bounds.left) * i) / steps;
        const y = bounds.top + ((bounds.bottom - bounds.top) * j) / steps;
        if (this.pickComponent(x, y) === componentId) return { x, y };
      }
    return null;
  }

  /** A client point on a named part of a Component's model, e.g. a knob or a button cap (test hook). */
  partClientPosition(componentId: string, part: string): { x: number; y: number } | null {
    const object = this.#components.get(componentId)?.object.getObjectByName(part);
    if (!object) return null;
    const p = this.screenPosition(boundsOf(object).getCenter(new Vector3()));
    return this.#partAt(p.x, p.y)?.part === part ? p : null;
  }

  /** The Component and the named mesh of its model under a client point. */
  #partAt(
    clientX: number,
    clientY: number,
  ): { id: string; part: string; uv?: { x: number; y: number } } | null {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const ndc = new Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.#applyCamera();
    this.#raycaster.setFromCamera(ndc, this.#camera);
    const objects = [...this.#components.values()].map((e) => e.object);
    for (const hit of this.#raycaster.intersectObjects(objects, true)) {
      // Printing and clear coats (an LDR's lacquer) lie over the part they belong to.
      const over =
        hit.object.userData.effect ||
        hit.object.userData.pickThrough ||
        hit.object.name === 'marking';
      if (over) continue;
      let o: Object3D | null = hit.object;
      while (o && o.userData.componentId === undefined) o = o.parent;
      if (o)
        return {
          id: o.userData.componentId as string,
          part: hit.object.name,
          ...(hit.uv && { uv: { x: hit.uv.x, y: hit.uv.y } }),
        };
    }
    return null;
  }

  // ---- Board features (#180) -------------------------------------------------

  /** The Board feature under a client point, on a board, or null. */
  #featureAt(clientX: number, clientY: number): { id: string; feature: string } | null {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const ndc = new Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.#applyCamera();
    this.#raycaster.setFromCamera(ndc, this.#camera);
    const objects = [...this.#components.values()].map((e) => e.object);
    for (const hit of this.#raycaster.intersectObjects(objects, true)) {
      if (hit.object.userData.effect || hit.object.name === 'marking') continue;
      let feature: string | undefined;
      let o: Object3D | null = hit.object;
      while (o && o.userData.componentId === undefined) {
        feature ??= o.userData.feature as string | undefined;
        o = o.parent;
      }
      if (!o) continue;
      return feature ? { id: o.userData.componentId as string, feature } : null;
    }
    return null;
  }

  /** The world box around a Board feature's meshes. */
  #featureBox(componentId: string, featureId: string): Box3 | null {
    const object = this.#components.get(componentId)?.object;
    if (!object) return null;
    const box = new Box3();
    object.updateMatrixWorld(true);
    object.traverse((o) => {
      if (o.userData.feature === featureId) box.expandByObject(o);
    });
    return box.isEmpty() ? null : box;
  }

  /**
   * F / Shift+F (#180): names the selected board's next or previous Board
   * feature, framed on the Bench and read out by screen readers. False when
   * the selection isn't one board.
   */
  cycleFeatureFocus(backwards: boolean): boolean {
    const ids = this.selection.components;
    const entry = ids.length === 1 ? this.#components.get(ids[0]!) : undefined;
    const features = entry?.definition.boardBody?.features ?? [];
    if (!entry || features.length === 0) return false;
    const current =
      this.#featureFocus?.componentId === entry.component.id ? this.#featureFocus.featureId : null;
    const at = current ? features.findIndex((f) => f.id === current) : -1;
    const next =
      at === -1
        ? backwards
          ? features.length - 1
          : 0
        : (at + (backwards ? -1 : 1) + features.length) % features.length;
    this.#featureFocus = { componentId: entry.component.id, featureId: features[next]!.id };
    this.#emit();
    return true;
  }

  /** The Board feature named by F, or null (test hook and UI). */
  get featureFocus(): { componentId: string; featureId: string } | null {
    return this.#featureFocus ? { ...this.#featureFocus } : null;
  }

  /** Client position of the middle of a Board feature's top, for clicking it (tests). */
  featureClientPosition(componentId: string, featureId: string): { x: number; y: number } | null {
    const box = this.#featureBox(componentId, featureId);
    if (!box) return null;
    const centre = box.getCenter(new Vector3());
    return this.screenPosition({ x: centre.x, y: box.max.y, z: centre.z });
  }

  /** Client position of the middle of a Wire's path, for clicking it (tests). */
  wireClientPosition(wireId: string): { x: number; y: number } | null {
    const path = this.#wires.get(wireId)?.path;
    const middle = path?.[Math.floor(path.length / 2)];
    return middle ? this.screenPosition(middle) : null;
  }

  /** Same as `componentClientPosition`; the name used by the learning screens. */
  componentScreenPosition(componentId: string): { x: number; y: number } | null {
    return this.componentClientPosition(componentId);
  }

  /** The Component under a client position, or null. */
  pickComponent(clientX: number, clientY: number): string | null {
    const hit = this.#pick(clientX, clientY);
    return hit?.type === 'component' ? hit.id : null;
  }

  /** Called with the Component clicked on the Bench (null for empty space). Returns an unsubscribe function. */
  onPick(listener: (componentId: string | null) => void): () => void {
    this.#pickListeners.add(listener);
    return () => this.#pickListeners.delete(listener);
  }

  /** Called with the Component or Wire clicked on the Bench (null for empty space). */
  onPickTarget(listener: (target: PickTarget | null) => void): () => void {
    this.#targetListeners.add(listener);
    return () => this.#targetListeners.delete(listener);
  }

  // ---- view toggles (#81) -------------------------------------------------------

  /** Shows or hides every Wire. View only: the Circuit, its history and any Run are untouched. */
  setWiresVisible(visible: boolean): void {
    if (visible === this.#wiresVisible) return;
    this.#wiresVisible = visible;
    this.#invalidateBatches();
    for (const entry of this.#wires.values()) entry.object.visible = visible;
    if (!visible && this.#selectedWire) {
      this.#selectedWire = null;
      this.#refreshOverlays();
      this.#emit();
    }
    this.#dirty = true;
  }

  get wiresVisible(): boolean {
    return this.#wiresVisible;
  }

  /** Number of Wires drawn and showing (test hook). */
  get visibleWireCount(): number {
    return [...this.#wires.values()].filter((w) => w.object.visible).length;
  }

  /** Ghost board: Boards drawn see-through, showing their internal strips. View only. */
  setGhostBoard(on: boolean): void {
    if (on === this.#ghostBoard) return;
    this.#ghostBoard = on;
    this.#invalidateBatches();
    for (const entry of this.#boards.values()) setBoardGhosted(entry.object, on);
    this.#dirty = true;
  }

  get ghostBoard(): boolean {
    return this.#ghostBoard;
  }

  /** Internal strips showing across all Boards (test hook). */
  get visibleStripCount(): number {
    return [...this.#boards.values()].reduce((n, e) => n + visibleStripCount(e.object), 0);
  }

  // ---- Assembly (#83) ------------------------------------------------------------

  /**
   * The next Circuit change glides Components from where they are to where
   * they end up (taking a Circuit apart into the tray). Instant with reduced motion.
   */
  animateNextChange(): void {
    this.#tweenNext = true;
  }

  /** Components still gliding (test hook). */
  get tweeningCount(): number {
    return this.#tweens.size;
  }

  /** Draws a solder blob on each listed Pin. */
  setSolderJoints(pins: readonly { componentId: string; pinId: string }[]): void {
    this.#solderJoints = pins;
    this.#renderSolderJoints();
  }

  get solderJointCount(): number {
    return this.#solderGroup.children.length;
  }

  #renderSolderJoints(): void {
    this.#dirty = true;
    this.#solderGroup.clear();
    for (const { componentId, pinId } of this.#solderJoints) {
      const at = this.#pinWorldPosition(componentId, pinId);
      if (at) this.#solderGroup.add(solderJoint(at));
    }
  }

  // ---- rings, Ghosts and LED glow (#48, #35) -----------------------------------

  /** Rings around Components for keyboard focus and hints. */
  setHighlights(highlights: readonly SceneHighlight[]): void {
    this.#highlights = highlights;
    this.#renderHighlights();
  }

  #renderHighlights(): void {
    this.#dirty = true;
    this.#highlightGroup.clear();
    for (const h of this.#highlights) {
      const entry = this.#components.get(h.componentId);
      if (!entry) continue;
      const box = new Box3().setFromObject(entry.object);
      const centre = box.getCenter(new Vector3());
      const size = box.getSize(new Vector3());
      const hint = h.kind === 'hint';
      const radius = Math.max(size.x, size.z) / 2 + (hint ? 14 : 2.5);
      const ring = new Mesh(highlightRing(hint), highlight(h.kind));
      ring.scale.set(radius, 1, radius);
      // A hint marks the area the part is in, not the part itself.
      const shift = hint ? radius * 0.35 : 0;
      ring.position.set(centre.x + shift, entry.object.position.y + 0.15, centre.z - shift / 2);
      ring.renderOrder = 4;
      ring.name = `highlight:${h.kind}:${h.componentId}`;
      this.#highlightGroup.add(ring);
    }
  }

  /** Shows translucent suggestions (Ghost hints); they are never written to the Circuit. */
  setGhosts(ghosts: readonly SceneGhost[]): void {
    this.#dirty = true;
    for (const child of [...this.#ghostGroup.children]) {
      this.#ghostGroup.remove(child);
      if (child.userData.wire) disposeWire(child);
    }
    for (const g of ghosts) {
      if (g.type === 'benchComponent') {
        const def = this.#definitions.component(g.definitionId);
        if (!def) continue;
        const object = componentTemplate(this.#cache, def).clone();
        object.traverse((o) => {
          if (o instanceof Mesh) {
            o.material = ghost(true) as Material;
            o.castShadow = false;
          }
        });
        object.position.set(g.x, 0, g.z);
        object.rotation.y = (g.rotation * Math.PI) / 180;
        object.name = `ghost:${g.definitionId}`;
        this.#ghostGroup.add(object);
        continue;
      }
      const entry = this.#boards.get(g.boardId);
      if (!entry) continue;
      if (g.type === 'wire' || g.type === 'headerWire') {
        const from = entry.holes.worldPosition(g.from);
        const to = g.type === 'wire' ? entry.holes.worldPosition(g.to) : this.#headerGhostEnd(g);
        if (!from || !to) continue;
        const { object } = buildWire(
          { point: from, seated: true },
          { point: to, seated: true },
          [],
          '#3fb950',
        );
        object.traverse((o) => {
          if (o instanceof Mesh) {
            o.material = ghost(true) as Material;
            o.castShadow = false;
          }
        });
        object.userData.wire = true;
        object.name = 'ghost:wire';
        this.#ghostGroup.add(object);
        continue;
      }
      const def = this.#definitions.component(g.definitionId);
      const first = def?.pins[0];
      const hole = first ? g.pins[first.id] : undefined;
      const anchor = hole ? entry.holes.worldPosition(hole) : null;
      if (!def || !anchor) continue;
      const object = componentTemplate(this.#cache, def).clone();
      object.traverse((o) => {
        if (o instanceof Mesh) {
          o.material = ghost(true) as Material;
          o.castShadow = false;
        }
      });
      object.position.set(anchor.x, anchor.y, anchor.z);
      object.rotation.y = ((g.rotation + entry.board.rotation) * Math.PI) / 180;
      object.name = `ghost:${g.definitionId}`;
      this.#ghostGroup.add(object);
    }
  }

  /** Where a Ghost Wire meets a header: on the first board of that kind on the Bench (#166). */
  #headerGhostEnd(g: { definitionId: string; pin: string; componentId?: string }): Vec3 | null {
    if (g.componentId) return this.#pinWorldPosition(g.componentId, g.pin);
    for (const { component } of this.#components.values())
      if (component.definitionId === g.definitionId)
        return this.#pinWorldPosition(component.id, g.pin);
    return null;
  }

  /** Number of Ghost objects shown (test hook). */
  get ghostObjectCount(): number {
    return this.#ghostGroup.children.length;
  }

  // ---- connection points and screen helpers ---------------------------------------

  /** World position of a Hole, Pad or Component Pin (including Components loose on the Bench). */
  connectionPointWorldPosition(ref: ConnectionPointRef): Vec3 | null {
    return this.#endOf(ref)?.point ?? null;
  }

  /** Same as `connectionPointWorldPosition`; the name used by the learning screens. */
  pointWorldPosition(ref: ConnectionPointRef): Vec3 | null {
    return this.connectionPointWorldPosition(ref);
  }

  /** Client (CSS px) position of a connection point, or null. */
  connectionPointClientPosition(ref: ConnectionPointRef): { x: number; y: number } | null {
    const p = this.connectionPointWorldPosition(ref);
    return p ? this.screenPosition(p) : null;
  }

  /** Screen-space (client px) bounding box of a Component's model. */
  componentScreenBounds(componentId: string): ScreenBounds | null {
    const entry = this.#components.get(componentId);
    if (!entry) return null;
    const box = objectBox(entry.object);
    if (box.isEmpty()) return null;
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z]) {
          const s = this.screenPosition({ x, y, z });
          left = Math.min(left, s.x);
          right = Math.max(right, s.x);
          top = Math.min(top, s.y);
          bottom = Math.max(bottom, s.y);
        }
    return { left, top, right, bottom };
  }

  // ---- single selection (#36, #42) -----------------------------------------------

  /** The one selected Component, or null for none or several. */
  get selected(): string | null {
    return this.status.selected;
  }

  /** Selects one Component (or nothing), e.g. from the UI's selection state. */
  setSelected(componentId: string | null): void {
    if (componentId === this.selected && (componentId !== null || !this.#selectedWire)) return;
    // The UI asked for this, so it isn't reported back through onSelect.
    this.#reportedSelection = componentId && this.#components.has(componentId) ? componentId : null;
    this.select(componentId ? [componentId] : []);
  }

  /** When false, clicks only select: no toggle flip, knob drag or button press (Explain mode). */
  setComponentInteractions(enabled: boolean): void {
    this.#interactions = enabled;
  }

  // ---- live values, appearance and effects (#39, #40) -----------------------------

  // ---- themes and quality levels (#110, #113) ---------------------------------

  /** Background, lighting and bench surface for a theme (#110). Wires and Faults keep their colours. */
  setTheme(theme: BenchTheme): void {
    if (theme === this.#theme) return;
    this.#theme = theme;
    const look = BENCH_LOOKS[theme];
    (this.#scene.background as Color).setHex(look.background);
    this.#hemisphere.color.setHex(look.sky);
    this.#hemisphere.groundColor.setHex(look.ground);
    this.#hemisphere.intensity = look.hemisphere;
    this.#sun.color.setHex(look.sun);
    this.#sun.intensity = look.sunIntensity;
    if (this.#benchTop) this.#benchTop.material = look.surface();
    this.#dirty = true;
  }

  get theme(): BenchTheme {
    return this.#theme;
  }

  /** The scene's background colour (test hook). */
  get backgroundColour(): number {
    return (this.#scene.background as Color).getHex();
  }

  /**
   * A quality level (#113): shadows and their resolution, effects (sparks,
   * smoke, flashes), pixel ratio and how far away Components keep their small
   * detail.
   */
  setQuality(level: QualityLevel): void {
    if (level === this.#qualityLevel) return;
    this.#qualityLevel = level;
    const q = QUALITY[level];
    this.#sun.castShadow = q.shadows;
    if (this.#sun.shadow.mapSize.x !== q.shadowMapSize) {
      this.#sun.shadow.mapSize.set(q.shadowMapSize, q.shadowMapSize);
      this.#sun.shadow.map?.dispose();
      this.#sun.shadow.map = null;
    }
    this.setEffectsQuality(q.effects);
    this.#resize(this.#host);
    this.#invalidateBatches();
    this.#dirty = true;
  }

  get quality(): QualityLevel {
    return this.#qualityLevel;
  }

  /** Whether the sun casts shadows now (test hook). */
  get shadowsEnabled(): boolean {
    return this.#sun.castShadow;
  }

  /** Turns draw-call batching off or on (test hook, to measure what it saves). */
  setBatching(on: boolean): void {
    this.#batching = on;
    this.#invalidateBatches();
  }

  /**
   * Draws the next frame and reports what it cost (test hook, #113): draw
   * calls and triangles for the whole frame (the shadow pass included), and
   * how many meshes the batches stand in for.
   */
  renderStats(): Promise<RenderStats> {
    this.#updateBatches(true);
    this.#dirty = true;
    return new Promise((resolve) => this.#statsWaiters.push(resolve));
  }

  #reportFrame(): void {
    if (this.#statsWaiters.length === 0) return;
    const render = this.#renderer.info.render as { drawCalls: number; triangles: number };
    const stats: RenderStats = {
      drawCalls: render.drawCalls,
      triangles: render.triangles,
      batches: this.#batcher.stats.batches,
      batchedMeshes: this.#batcher.stats.meshes,
    };
    for (const resolve of this.#statsWaiters.splice(0)) resolve(stats);
  }

  #invalidateBatches(): void {
    this.#batchDirty = true;
    this.#batchChangedAt = performance.now();
    if (this.#batcher.stats.batches > 0) this.#batcher.clear();
  }

  /** Something is moving or being edited: batches would lag behind, so draw the originals. */
  #busy(): boolean {
    return (
      this.#tweens.size > 0 ||
      this.#shake !== null ||
      this.#move !== null ||
      this.#dup !== null ||
      this.#bend !== null ||
      this.#endDrag !== null ||
      this.#pinDrag !== null ||
      this.#pending !== null ||
      this.#wiring !== null ||
      this.#knob !== null ||
      this.#sensorDrag !== null ||
      this.#inputDrag !== null ||
      this.#held.size > 0 ||
      this.#pressed.size > 0
    );
  }

  /** Level of detail, then (once things have settled) rebuilds the batches. */
  #updateBatches(now = false): void {
    const detail = QUALITY[this.#qualityLevel].detailDistance;
    const objects = [...this.#components.values()].map((e) => e.object);
    if (applyLevelOfDetail(objects, this.#camera, detail)) this.#invalidateBatches();
    if (!this.#batchDirty) return;
    if (!this.#batching || this.#busy()) return;
    if (!now && performance.now() - this.#batchChangedAt < BATCH_SETTLE_MS) return;
    const picks = new Set<Object3D>([...this.#wires.values()].map((w) => w.pick));
    this.#batcher.rebuild(
      [
        ...[...this.#boards.values()].map((e) => e.object),
        ...objects,
        ...[...this.#wires.values()].map((e) => e.object),
      ],
      (mesh) => picks.has(mesh),
    );
    this.#batchDirty = false;
    this.#dirty = true;
  }

  /** Effects quality hook (#113): 'reduced' and 'off' never create particles or animate. */
  setEffectsQuality(quality: EffectsQuality): void {
    if (quality === this.#quality) return;
    this.#quality = quality;
    if (!this.#motionAllowed()) this.#stopAnimatedEffects();
    for (const entry of this.#components.values()) this.#applyAppearance(entry);
    this.#dirty = true;
  }

  get effectsQuality(): EffectsQuality {
    return this.#quality;
  }

  #motionAllowed(): boolean {
    return this.#quality === 'full' && !(this.#options.reducedMotion?.() ?? false);
  }

  #stopAnimatedEffects(): void {
    for (const effect of this.#effects) {
      this.#scene.remove(effect.object);
      effect.dispose();
    }
    this.#effects = [];
    const flashing = [...this.#flashes.keys()];
    this.#flashes.clear();
    for (const id of flashing) {
      const entry = this.#components.get(id);
      if (entry) this.#applyAppearance(entry);
    }
  }

  /** Shows the Run's Faults on the Bench (#39). An empty state removes every effect. */
  setFaultVisuals(state: FaultVisualState): void {
    const previous = this.#damaged;
    this.#damaged = new Set(state.damaged);
    this.#warnings = new Set(state.warnings);
    this.#shortComponents = new Set(state.shorts.flatMap((s) => s.components));
    this.#shortWires = new Set(state.shorts.flatMap((s) => s.wires));
    const empty =
      state.damaged.length === 0 && state.warnings.length === 0 && state.shorts.length === 0;
    if (empty) {
      this.#stopAnimatedEffects();
      this.#particleSystems = 0;
    }
    const motion = this.#motionAllowed();
    for (const id of this.#flashes.keys()) if (!this.#damaged.has(id)) this.#flashes.delete(id);
    for (const id of this.#damaged) {
      if (previous.has(id) || !motion) continue;
      if (this.#components.get(id)?.lens) this.#flashes.set(id, 0);
    }
    const shortIds = new Set(state.shorts.map((s) => s.id));
    for (const id of this.#seenShorts) if (!shortIds.has(id)) this.#seenShorts.delete(id);
    for (const short of state.shorts) {
      if (this.#seenShorts.has(short.id)) continue;
      this.#seenShorts.add(short.id);
      if (!motion) continue;
      short.points.slice(0, 4).forEach((ref, i) => {
        const p = this.connectionPointWorldPosition(ref);
        if (!p) return;
        for (const effect of [new SparkBurst(p, i + 1), new SmokePlume(p, i + 1)]) {
          this.#effects.push(effect);
          this.#scene.add(effect.object);
          this.#particleSystems++;
        }
      });
    }
    for (const entry of this.#components.values()) this.#applyAppearance(entry);
    for (const entry of this.#wires.values()) this.#applyWireAppearance(entry);
    this.#dirty = true;
  }

  /** Spark and smoke systems created since the last Reset (test hook). */
  get particleSystemCount(): number {
    return this.#particleSystems;
  }

  /** What the scene shows for a Component (test hook). */
  componentAppearance(componentId: string): ComponentAppearance | null {
    if (!this.#components.has(componentId)) return null;
    return {
      damaged: this.#damaged.has(componentId),
      warning: this.#warnings.has(componentId) && !this.#damaged.has(componentId),
      selected: this.#selection.has(componentId),
      shortHighlight: this.#shortComponents.has(componentId),
    };
  }

  wireAppearance(wireId: string): { highlighted: boolean } | null {
    const entry = this.#wires.get(wireId);
    if (!entry) return null;
    const tube = wireTube(entry.object);
    return { highlighted: tube !== null && tube.material === entry.highlight };
  }

  /** The brightness (0–1) an LED is drawn at (test hook). */
  ledLevel(componentId: string): number {
    const entry = this.#components.get(componentId);
    if (entry && entry.lights.length > 0) return Math.max(0, ...Object.values(entry.lightLevels));
    return Math.min(1, (this.ledIntensity(componentId) ?? 0) / LED_MAX_EMISSIVE);
  }

  /** What an OLED screen draws now: '' when dark, null if it isn't a screen (test hook). */
  /** What an addressable-LED chain shows now: '' when dark (test hook). */
  ledsShown(componentId: string): string | null {
    const entry = this.#components.get(componentId);
    return entry ? ledsShown(entry.object) : null;
  }

  screenShown(componentId: string): string | null {
    const entry = this.#components.get(componentId);
    return entry ? screenShown(entry.object) : null;
  }

  /** Brightness of each of a Component's lights, by primitive id (test hook). */
  lightLevels(componentId: string): Readonly<Record<string, number>> {
    return this.#components.get(componentId)?.lightLevels ?? {};
  }

  /** The additive colour of a Component's lights as drawn, linear RGB 0–1 (test hook). */
  lightColour(componentId: string): Rgb {
    const entry = this.#components.get(componentId);
    if (!entry) return [0, 0, 0];
    return componentGlow(entry.definition, entry.component.settings, entry.lightLevels).colour;
  }

  /** Segments and RGB channels glow with their own currents (#69, #77). */
  #animateLights(entry: ComponentEntry, values: LiveValues | null): boolean {
    const { definition, component } = entry;
    // No blanket "damaged" check: a burnt-out segment or channel is open, so its own
    // current is already zero, and the others keep lighting.
    let changed = false;
    for (const light of definition.lights ?? []) {
      // A filament glows with its heat (ADR-0069); a mains lamp's brightness is its
      // power over each whole cycle, not the instantaneous current (which crosses
      // zero 100 times a second); an LED's follows its current.
      const glow = values?.digital?.[component.id]?.glow;
      const level = light.filament
        ? this.#damaged.has(component.id)
          ? 0
          : Math.max(0, Math.min(1, typeof glow === 'number' ? glow : 0))
        : light.fullPower !== undefined
          ? Number(values?.digital?.[component.id]?.level ?? 0)
          : ledBrightness(
              values?.elements[`${component.id}/${light.primitive}`]?.current ?? 0,
              light.fullCurrent,
            );
      if (Math.abs((entry.lightLevels[light.primitive] ?? 0) - level) > 1e-4) changed = true;
      entry.lightLevels[light.primitive] = level;
    }
    if (!changed) return false;
    for (const { primitive, material } of entry.lights) {
      if (primitive === 'rgb') {
        // An RGB LED's lens shows the additive mix of its channels.
        const glow = componentGlow(definition, component.settings, entry.lightLevels);
        const peak = Math.max(glow.level, 1e-9);
        material.emissive.setRGB(
          glow.colour[0] / peak,
          glow.colour[1] / peak,
          glow.colour[2] / peak,
        );
        material.emissiveIntensity = glow.level * LED_MAX_EMISSIVE;
        continue;
      }
      const light = definition.lights?.find((l) => l.primitive === primitive);
      if (!light) continue;
      const colour =
        LIGHT_COLOURS[lightColourName(light, definition, component.settings)] ?? LIGHT_COLOURS.red!;
      material.emissive.setRGB(colour[0], colour[1], colour[2]);
      material.emissiveIntensity = (entry.lightLevels[primitive] ?? 0) * LED_MAX_EMISSIVE;
    }
    return true;
  }

  /** The emissive intensity an LED is drawn with (test hook), or null if it isn't an LED. */
  ledIntensity(componentId: string): number | null {
    return this.#components.get(componentId)?.lens?.emissiveIntensity ?? null;
  }

  #applyAppearance(entry: ComponentEntry): void {
    this.#dirty = true;
    this.#invalidateBatches();
    const id = entry.component.id;
    const flashing = this.#flashes.has(id);
    const scorched = this.#damaged.has(id) && !flashing;
    const warning = this.#warnings.has(id) && !this.#damaged.has(id);
    const short = this.#shortComponents.has(id);
    const variant = `${scorched ? 's' : ''}${warning ? 'w' : ''}${short ? 'x' : ''}`;
    if (entry.lens) {
      const baseNode = entry.lens.userData.baseColorNode as MeshStandardNodeMaterial['colorNode'];
      const wanted =
        scorched && baseNode ? mix(baseNode as ColourNode, color(SCORCH_HEX), 0.85) : baseNode;
      if (entry.lens.userData.scorched !== scorched) {
        entry.lens.colorNode = wanted;
        entry.lens.opacity = scorched ? 1 : 0.85;
        entry.lens.userData.scorched = scorched;
        entry.lens.needsUpdate = true;
      }
    }
    entry.object.traverse((o) => {
      if (!(o instanceof Mesh) || o.userData.effect || o.userData.lens) return;
      const base = o.userData.baseMaterial as MeshStandardNodeMaterial | undefined;
      if (!base) return;
      if (!variant) {
        o.material = base;
        return;
      }
      const key = `${base.uuid}|${variant}`;
      let clone = entry.clones.get(key);
      if (!clone) {
        clone = base.clone();
        if (scorched) {
          clone.colorNode = mix(
            (base.colorNode ?? color(base.color)) as ColourNode,
            color(SCORCH_HEX),
            0.7,
          );
          clone.roughness = 0.95;
        }
        if (short) {
          clone.emissive = new Color(SHORT_HEX);
          clone.emissiveIntensity = 0.18;
        } else if (warning) {
          clone.emissive = new Color(AMBER_HEX);
          clone.emissiveIntensity = 0.3;
          clone.userData.warning = true;
        }
        entry.clones.set(key, clone);
      }
      o.material = clone;
    });
  }

  /** A Wire on a short's path glows (#39). */
  #applyWireAppearance(entry: WireEntry): void {
    this.#dirty = true;
    this.#invalidateBatches();
    const tube = wireTube(entry.object);
    if (!tube) return;
    const base = (tube.userData.baseMaterial ??= tube.material) as MeshStandardNodeMaterial;
    if (this.#shortWires.has(entry.wire.id)) {
      if (!entry.highlight) {
        entry.highlight = base.clone();
        entry.highlight.emissive = new Color(SHORT_HEX);
        entry.highlight.emissiveIntensity = 1.1;
      }
      tube.material = entry.highlight;
    } else {
      tube.material = base;
    }
  }

  /** Per-frame updates: LED brightness, flashes, pulses and particles. True if anything changed. */
  #animateEffects(dt: number): boolean {
    let changed = false;
    const motion = this.#motionAllowed();

    for (const [id, elapsed] of this.#flashes) {
      const next = elapsed + dt;
      if (next >= FLASH_SECONDS) {
        this.#flashes.delete(id);
        const entry = this.#components.get(id);
        if (entry) this.#applyAppearance(entry);
      } else {
        this.#flashes.set(id, next);
      }
      changed = true;
    }

    const values = this.#options.liveValues?.() ?? null;
    const screens = this.#options.screens?.() ?? null;
    const leds = this.#options.leds?.() ?? null;
    for (const entry of this.#components.values()) {
      if (entry.lights.length > 0 && this.#animateLights(entry, values)) changed = true;
      if (entry.definition.id === 'servo' && this.#animateServo(entry, values)) changed = true;
      if (entry.definition.id === 'fan-motor' && this.#animateFan(entry, values, dt))
        changed = true;
      if (
        entry.definition.geometry.kind === 'robotChassis' &&
        this.#animateRobot(entry, values, dt)
      )
        changed = true;
      if (entry.definition.geometry.kind === 'dcMotor' && this.#animateMotor(entry, values, dt))
        changed = true;
      // Steppers point at their rotor's angle; a continuous servo and the N20 spin (#243).
      const kind = entry.definition.geometry.kind;
      const motorState = values?.digital?.[entry.component.id];
      if (STEPPER_KINDS.has(kind) && applyStepper(entry.object, motorState, this.#clock, motion))
        changed = true;
      if (SPINNING_KINDS.has(kind) && applySpin(entry.object, motorState, dt, motion))
        changed = true;
      // A linear actuator's rod and a solenoid's plunger (#288).
      if (ROD_KINDS.has(kind) && applyRod(entry.object, motorState)) changed = true;
      if (PLUNGER_KINDS.has(kind) && applyPlunger(entry.object, motorState)) changed = true;
      if (
        SCREEN_KINDS.has(entry.definition.geometry.kind) &&
        applyScreen(entry.object, screens?.get(entry.component.id) ?? null)
      )
        changed = true;
      if (
        LED_CHAIN_KINDS.has(entry.definition.geometry.kind) &&
        applyLeds(entry.object, leds?.get(entry.component.id) ?? null)
      )
        changed = true;
      // #284: a moving-coil panel meter's needle follows its movement.
      if (
        entry.definition.geometry.kind === 'panelMeter' &&
        applyNeedle(entry.object, Number(values?.digital?.[entry.component.id]?.needle ?? 0))
      )
        changed = true;
      if (
        entry.definition.geometry.kind === 'irRemote' &&
        applyIrRemote(entry.object, values?.digital?.[entry.component.id]?.irLit === true)
      )
        changed = true;
      if (
        entry.definition.geometry.kind === 'relay' &&
        applyRelay(entry.object, values?.digital?.[entry.component.id]?.energised === true)
      )
        changed = true;
      // A laser's beam shows while it lases; the electromagnet module holds its puck (#273, #244).
      if (LASER_KINDS.has(kind) && applyLaserBeam(entry.object, motorState?.lasing === true))
        changed = true;
      if (kind === 'electromagnetModule' && applyPuck(entry.object, motorState?.energised === true))
        changed = true;
      if (!entry.lens) continue;
      const id = entry.component.id;
      let intensity: number;
      let glow: number;
      const flash = this.#flashes.get(id);
      if (flash !== undefined) {
        const fade = 1 - flash / FLASH_SECONDS;
        intensity = LED_MAX_EMISSIVE * 3 * fade;
        glow = fade;
      } else if (this.#damaged.has(id)) {
        intensity = 0;
        glow = 0;
      } else {
        const current =
          values && entry.ledElement ? (values.elements[entry.ledElement]?.current ?? 0) : 0;
        glow = ledBrightness(current);
        intensity = glow * LED_MAX_EMISSIVE;
      }
      if (Math.abs(entry.lens.emissiveIntensity - intensity) > 1e-4) {
        entry.lens.emissiveIntensity = intensity;
        // Bright LEDs run hotter: the emitted colour moves a little toward white.
        entry.lens.emissive
          .setHex(entry.lens.userData.hex as number)
          .lerp(WHITE, HOT_TINT * Math.min(1, glow));
        if (entry.halo) {
          const material = entry.halo.material as MeshBasicNodeMaterial;
          material.opacity = 0.45 * glow;
          entry.halo.scale.setScalar(0.6 + glow * 1.2);
          entry.halo.visible = glow > 0.001;
        }
        changed = true;
      }
    }

    if (motion && this.#warnings.size > 0) {
      const pulse = 0.08 + 0.32 * (0.5 + 0.5 * Math.sin(this.#clock * Math.PI * 2));
      for (const id of this.#warnings) {
        const entry = this.#components.get(id);
        if (!entry) continue;
        for (const clone of entry.clones.values())
          if (clone.userData.warning) clone.emissiveIntensity = pulse;
      }
      changed = true;
    }

    if (this.#effects.length > 0) {
      this.#effects = this.#effects.filter((effect) => {
        const alive = effect.update(dt);
        if (!alive) {
          this.#scene.remove(effect.object);
          effect.dispose();
        }
        return alive;
      });
      changed = true;
    }
    return changed;
  }

  // ---- probes (#41) -------------------------------------------------------------

  /** Starts placing a multimeter probe: the next click (or Enter, with the keyboard) places it. */
  beginProbePlacement(probe: ProbeName, mode: PlacementMode): void {
    this.cancelPlacement();
    this.#leaveCursor();
    if (this.#wiring) this.cancelWire();
    if (this.#dup) this.cancelDuplicate();
    this.#probePending = { probe, mode, boardId: null, hole: null };
    if (mode === 'keyboard') {
      const first = this.#boards.values().next().value;
      const t = this.rig.target;
      if (first) {
        this.#probePending.boardId = first.board.id;
        this.#probePending.hole =
          first.holes.nearestHole({ x: t.x, z: t.z }, 1000) ??
          first.holes.layout.holes[0]?.id ??
          null;
      } else {
        // No Board: start on the Bench Component terminal nearest the view's centre (#192).
        const pins = this.#benchPins();
        const nearest = pins.reduce<(typeof pins)[number] | null>(
          (a, b) =>
            !a ||
            Math.hypot(b.point.x - t.x, b.point.z - t.z) <
              Math.hypot(a.point.x - t.x, a.point.z - t.z)
              ? b
              : a,
          null,
        );
        if (nearest) {
          this.#probePending.boardId = BENCH_PINS;
          this.#probePending.hole = nearest.key;
        }
      }
      this.#showProbeCursor();
      this.canvas.focus();
    }
    this.#emit();
  }

  cancelProbePlacement(): void {
    if (!this.#probePending) return;
    this.#probePending = null;
    this.#setMarkers([], true);
    this.#emit();
  }

  /** Draws the probes where the UI says they are; probes left out keep their place. */
  setProbes(probes: Partial<Readonly<Record<ProbeName, ConnectionPointRef | null>>>): void {
    this.#probeRefs = { ...this.#probeRefs, ...probes };
    this.#showProbes();
  }

  /** The probe waiting to be placed, if any (test hook). */
  get probePlacing(): ProbeName | null {
    return this.#probePending?.probe ?? null;
  }

  #showProbes(): void {
    this.#dirty = true;
    PROBE_NAMES.forEach((name, i) => {
      const object = this.#probeObjects[name];
      const ref = this.#probeRefs[name];
      const p = ref ? this.connectionPointWorldPosition(ref) : null;
      object.visible = p !== null;
      if (p) {
        object.position.set(p.x, p.y + 0.2, p.z);
        // Lean the probes apart so they stay visible on neighbouring Holes.
        // Logic clips (from the fifth probe on) fan out around the vertical as well.
        object.rotation.set(
          i < 2 ? 0 : 0.25,
          i < 4 ? 0 : (i - 4) * 0.8,
          i % 2 === 0 ? 0.25 : -0.25,
        );
      }
    });
  }

  #showProbeCursor(): void {
    const p = this.#probePending;
    if (!p?.boardId || !p.hole) return;
    const pos =
      p.boardId === BENCH_PINS
        ? this.#resolveBenchPin(p.hole)?.end.point
        : this.#boards.get(p.boardId)?.holes.worldPosition(p.hole);
    this.#setMarkers(pos ? [pos] : [], true);
  }

  /** The Hole one pitch away in a direction, jumping gaps (centre channel, rails) up to 4 pitches. */
  #stepHoleOn(boardId: string, holeId: string, dx: number, dz: number): string {
    if (isHeader(boardId)) {
      const next = this.#stepFromHeader(boardId, holeId, dx, dz);
      return next.boardId === boardId ? next.holeId : holeId;
    }
    const entry = this.#boards.get(boardId);
    const at = entry?.holes.position(holeId);
    if (!entry || !at) return holeId;
    const pitch = entry.holes.layout.pitch;
    for (let step = 1; step <= 4; step++) {
      const hole = entry.holes.holeAtLocal(at.x + dx * step * pitch, at.z + dz * step * pitch);
      if (hole) return hole;
    }
    return holeId;
  }

  #holeRef(boardId: string, holeId: string): ConnectionPointRef {
    const entry = this.#boards.get(boardId);
    return entry?.holes.definition.pads.includes(holeId)
      ? { type: 'pad', boardId, padId: holeId }
      : { type: 'hole', boardId, holeId };
  }

  /** The nearest Hole, Pad or loose Pin under a client point (within a few mm), or null. */
  #probeTargetAt(clientX: number, clientY: number): { ref: ConnectionPointRef; pos: Vec3 } | null {
    let best: { ref: ConnectionPointRef; pos: Vec3 } | null = null;
    let bestDistance = 28;
    const consider = (ref: ConnectionPointRef, pos: Vec3) => {
      const s = this.screenPosition(pos);
      const d = Math.hypot(s.x - clientX, s.y - clientY);
      if (d < bestDistance) {
        bestDistance = d;
        best = { ref, pos };
      }
    };
    for (const { board, holes } of this.#boards.values()) {
      const point = this.pickPlane(clientX, clientY, board.position.y + holes.layout.size.y);
      if (!point) continue;
      const hole = holes.nearestHole(point, MOUSE_SNAP_MM * 1.5);
      const pos = hole ? holes.worldPosition(hole) : null;
      if (hole && pos) consider(this.#holeRef(board.id, hole), pos);
    }
    for (const { component, definition } of this.#components.values()) {
      if (component.placement.type !== 'bench') continue;
      for (const pin of definition.pins) {
        const pos = this.#pinWorldPosition(component.id, pin.id);
        if (pos) consider({ type: 'pin', componentId: component.id, pinId: pin.id }, pos);
      }
    }
    return best;
  }

  #placeProbe(ref: ConnectionPointRef): void {
    const p = this.#probePending;
    if (!p) return;
    this.#probePending = null;
    this.#setMarkers([], true);
    this.#options.onProbePlaced?.(p.probe, ref);
    this.#emit();
  }

  // ---- operating Components on the Bench (#35) --------------------------------------

  /**
   * A press on a potentiometer's knob turns it, and a press on a push button's
   * cap holds it, instead of selecting or moving the Component. True if handled.
   */
  #operate(e: PointerEvent): boolean {
    if (e.button !== 0 || e.shiftKey || !this.#interactions || !this.#editable) return false;
    if (
      this.#pointers.size > 0 ||
      this.#press.size > 0 ||
      this.#knob ||
      this.#sensorDrag ||
      this.#inputDrag
    )
      return false;
    if (this.#probePending || this.#wiring || this.#dup) return false;
    const hit = this.#partAt(e.clientX, e.clientY);
    const entry = hit ? this.#components.get(hit.id) : undefined;
    if (!hit || !entry) return false;
    if (entry.definition.geometry.kind === 'potentiometer' && KNOB_PARTS.has(hit.part)) {
      const wiper = Number(entry.component.settings.wiper ?? 0.5);
      this.#knob = {
        pointerId: e.pointerId,
        componentId: hit.id,
        startX: e.clientX,
        start: wiper,
        last: wiper,
        interaction: randomId(),
      };
      return true;
    }
    // Holding a push button presses it: a Stimulus for the Run, never saved (ADR-0022).
    if (entry.definition.stimuli?.pressed && hit.part === 'cap') {
      this.#pressed.set(e.pointerId, { id: hit.id });
      this.#showPressed(hit.id, true);
      this.#options.onStimulus?.(hit.id, 'pressed', true);
      return true;
    }
    // Pressing a touch screen touches it there: X left to right, Y top to bottom, 0–4095 (#254).
    if (entry.definition.stimuli?.touched && hit.part === 'screen-pixels' && hit.uv) {
      const { touchX, touchY } = touchAt(hit.uv);
      this.#touching.set(e.pointerId, hit.id);
      this.#options.onStimulus?.(hit.id, 'touchX', touchX);
      this.#options.onStimulus?.(hit.id, 'touchY', touchY);
      this.#options.onStimulus?.(hit.id, 'touched', true);
      return true;
    }
    // Holding an IR remote's key sends its IR message (#234): a Stimulus too.
    const remoteKey = /^ir-key:(\d+)$/.exec(hit.part);
    if (remoteKey && entry.definition.stimuli?.key?.type === 'keys') {
      const key = Number(remoteKey[1]);
      this.#pressed.set(e.pointerId, { id: hit.id, key });
      this.#showPressed(hit.id, true, key);
      this.#options.onStimulus?.(hit.id, 'key', key);
      return true;
    }
    // A key, pad or button of an input part is held while pressed, one per pointer (#242).
    const held = pressStimulus(entry.definition, hit.part);
    if (held) {
      this.#held.set(e.pointerId, { componentId: hit.id, stimulus: held });
      this.#setStimulus(hit.id, held, true);
      return true;
    }
    // An emergency stop's mushroom latches in at a press and out at the next (#289).
    const latch = latchStimulus(entry.definition, hit.part);
    if (latch) {
      this.#setStimulus(hit.id, latch, this.#stimuli[hit.id]?.[latch] !== true);
      return true;
    }
    // A thumbwheel's + or − button steps its digit, wrapping round (#289).
    const step = stepStimulus(entry.definition, hit.part);
    if (step) {
      const schema = entry.definition.stimuli?.[step.name];
      if (schema?.type !== 'number') return false;
      const value = this.#numberStimulus(hit.id, step.name);
      this.#setStimulus(hit.id, step.name, stepWrapped(schema, value, step.delta));
      return true;
    }
    // The encoder's knob turns and the joystick's stick moves; held still, either presses.
    // The rotary selector's knob turns from way to way (#289).
    const input = inputGesture(entry.definition, hit.part);
    if (input) {
      this.#beginInputDrag(e, hit.id, input);
      return true;
    }
    // Shining light, warming, or moving a magnet or obstacle: a Stimulus too (#72, #73).
    const gesture = sensorGesture(entry.definition, hit.part);
    if (gesture) {
      const name = gesture.type === 'drag' ? gesture.name : this.#propStimulus(hit.id);
      const schema = name ? entry.definition.stimuli?.[name] : undefined;
      if (schema?.type !== 'number') return false;
      this.#sensorDrag = {
        pointerId: e.pointerId,
        componentId: hit.id,
        gesture,
        start: Number(this.#stimuli[hit.id]?.[name!] ?? schema.default),
        startY: e.clientY,
      };
      return true;
    }
    return false;
  }

  #propStimulus(componentId: string): string | undefined {
    const object = this.#components.get(componentId)?.object;
    const prop = object && stimulusProp(object);
    return (prop?.userData.axis as { stimulus: string } | undefined)?.stimulus;
  }

  #dragSensor(e: PointerEvent): void {
    const drag = this.#sensorDrag;
    const entry = drag && this.#components.get(drag.componentId);
    if (!drag || !entry) return;
    let next: { name: string; value: number } | null = null;
    if (drag.gesture.type === 'prop') {
      const prop = stimulusProp(entry.object);
      const y = prop ? prop.getWorldPosition(new Vector3()).y : 0;
      const world = this.pickPlane(e.clientX, e.clientY, y);
      next = world && propValueAt(entry.object, entry.definition, world);
    } else {
      const schema = entry.definition.stimuli?.[drag.gesture.name];
      if (schema?.type === 'number')
        next = {
          name: drag.gesture.name,
          value: dragValue(schema, drag.start, drag.startY - e.clientY),
        };
    }
    if (!next || this.#stimuli[drag.componentId]?.[next.name] === next.value) return;
    this.setStimuli({
      ...this.#stimuli,
      [drag.componentId]: { ...this.#stimuli[drag.componentId], [next.name]: next.value },
    });
    this.#options.onStimulus?.(drag.componentId, next.name, next.value);
  }

  /** The Run's Stimuli, drawn on the sensors that take them (ADR-0022). */
  setStimuli(values: StimulusValues): void {
    const ids = new Set([...Object.keys(this.#stimuli), ...Object.keys(values)]);
    this.#stimuli = values;
    for (const id of ids) this.#applyStimuli(id);
  }

  #applyStimuli(componentId: string): void {
    const entry = this.#components.get(componentId);
    if (!entry?.definition.stimuli) return;
    applyStimulusVisuals(entry.object, entry.definition, this.#stimuli[componentId]);
    applyInputVisuals(entry.object, entry.definition, this.#stimuli[componentId]);
    this.#dirty = true;
  }

  /** Sets one Stimulus from the Bench: drawn now, and reported for the Run (ADR-0022). */
  #setStimulus(componentId: string, name: string, value: StimulusValue): void {
    if ((this.#stimuli[componentId]?.[name] ?? false) === value) return;
    this.setStimuli({
      ...this.#stimuli,
      [componentId]: { ...this.#stimuli[componentId], [name]: value },
    });
    this.#options.onStimulus?.(componentId, name, value);
  }

  #numberStimulus(componentId: string, name: string): number {
    const schema = this.#components.get(componentId)?.definition.stimuli?.[name];
    const fallback = schema?.type === 'number' ? schema.default : 0;
    return Number(this.#stimuli[componentId]?.[name] ?? fallback);
  }

  #beginInputDrag(
    e: PointerEvent,
    componentId: string,
    gesture: 'encoder' | 'joystick' | 'selector',
  ): void {
    const drag = {
      pointerId: e.pointerId,
      componentId,
      gesture,
      x0: e.clientX,
      y0: e.clientY,
      start:
        gesture === 'encoder'
          ? this.#numberStimulus(componentId, 'turn')
          : gesture === 'selector'
            ? this.#numberStimulus(componentId, 'position')
            : 0,
      origin: gesture === 'joystick' ? this.#stickPoint(componentId, e.clientX, e.clientY) : null,
      moved: false,
      pressed: false,
      timer: undefined as ReturnType<typeof setTimeout> | undefined,
    };
    // Held still, the knob or stick is pressed in (its push switch); a selector has none.
    if (gesture !== 'selector')
      drag.timer = setTimeout(() => {
        if (this.#inputDrag !== drag || drag.moved) return;
        drag.pressed = true;
        this.#setStimulus(componentId, 'pressed', true);
      }, HOLD_MS);
    this.#inputDrag = drag;
  }

  /** A client point on the Bench at the stick's pivot height, in the module's own frame. */
  #stickPoint(componentId: string, clientX: number, clientY: number): Vector3 | null {
    const object = this.#components.get(componentId)?.object;
    const stick = object?.getObjectByName('stick');
    if (!object || !stick) return null;
    const y = stick.getWorldPosition(new Vector3()).y;
    const world = this.pickPlane(clientX, clientY, y);
    return world ? object.worldToLocal(new Vector3(world.x, world.y, world.z)) : null;
  }

  #moveInputDrag(e: PointerEvent): void {
    const drag = this.#inputDrag;
    const entry = drag && this.#components.get(drag.componentId);
    if (!drag || !entry) return;
    if (!drag.moved) {
      const slop = e.pointerType === 'mouse' ? CLICK_SLOP.mouse : CLICK_SLOP.touch;
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) <= slop) return;
      drag.moved = true;
      clearTimeout(drag.timer);
    }
    if (drag.gesture === 'encoder') {
      const schema = entry.definition.stimuli?.turn;
      if (schema?.type !== 'number') return;
      this.#setStimulus(
        drag.componentId,
        'turn',
        turnBy(schema, drag.start, dragDetents(e.clientX - drag.x0)),
      );
      return;
    }
    if (drag.gesture === 'selector') {
      const schema = entry.definition.stimuli?.position;
      if (schema?.type !== 'number') return;
      this.#setStimulus(
        drag.componentId,
        'position',
        selectorBy(schema, drag.start, selectorDragWays(e.clientX - drag.x0)),
      );
      return;
    }
    const at = this.#stickPoint(drag.componentId, e.clientX, e.clientY);
    if (!at || !drag.origin) return;
    const next = stickFromDrag(entry.definition, at.x - drag.origin.x, at.z - drag.origin.z);
    this.#setStimulus(drag.componentId, 'stickX', next.stickX);
    this.#setStimulus(drag.componentId, 'stickY', next.stickY);
  }

  #endInputDrag(cancelled: boolean): void {
    const drag = this.#inputDrag;
    if (!drag) return;
    this.#inputDrag = null;
    clearTimeout(drag.timer);
    const id = drag.componentId;
    if (drag.gesture === 'selector') {
      // A click without a drag moves the selector on one way, back to the first after the last.
      const schema = this.#components.get(id)?.definition.stimuli?.position;
      if (!drag.moved && !cancelled && schema?.type === 'number')
        this.#setStimulus(id, 'position', stepWrapped(schema, drag.start, 1));
      return;
    }
    if (drag.pressed) this.#setStimulus(id, 'pressed', false);
    else if (!drag.moved && !cancelled) {
      // A quick click: pressed for a moment, long enough for a Program to see it.
      this.#setStimulus(id, 'pressed', true);
      setTimeout(() => {
        if (this.#components.has(id)) this.#setStimulus(id, 'pressed', false);
      }, TAP_MS);
    }
    // The joystick springs back to the centre when let go.
    if (drag.gesture === 'joystick' && drag.moved) {
      this.#setStimulus(id, 'stickX', 0);
      this.#setStimulus(id, 'stickY', 0);
    }
  }

  /** The wheel over an encoder's knob turns it one click per notch (#242). True if handled. */
  #wheelEncoder(e: WheelEvent): boolean {
    if (!this.#interactions || !this.#editable || e.deltaY === 0) return false;
    const hit = this.#partAt(e.clientX, e.clientY);
    const entry = hit ? this.#components.get(hit.id) : undefined;
    const gesture = hit && entry ? inputGesture(entry.definition, hit.part) : null;
    if (!hit || !entry || (gesture !== 'encoder' && gesture !== 'selector')) return false;
    // The rotary selector turns one way per notch too (#289).
    const name = gesture === 'encoder' ? 'turn' : 'position';
    const schema = entry.definition.stimuli?.[name];
    if (schema?.type !== 'number') return false;
    const now = this.#numberStimulus(hit.id, name);
    this.#setStimulus(
      hit.id,
      name,
      gesture === 'encoder'
        ? turnBy(schema, now, wheelDetents(e.deltaY))
        : selectorBy(schema, now, wheelDetents(e.deltaY)),
    );
    return true;
  }

  /** How an input part is drawn now (test hook): knob angle, stick tilt and held keys. */
  inputPose(componentId: string): ReturnType<typeof inputPose> | null {
    const object = this.#components.get(componentId)?.object;
    return object ? inputPose(object) : null;
  }

  /** The angle a servo's arm is drawn at, in degrees (test hook). */
  servoAngle(componentId: string): number | undefined {
    const entry = this.#components.get(componentId);
    return entry ? servoArmAngle(entry.object) : undefined;
  }

  /** Client position of a Component's magnet or obstacle (test hook). */
  stimulusPropPosition(componentId: string): { x: number; y: number } | null {
    const object = this.#components.get(componentId)?.object;
    const prop = object && stimulusProp(object);
    if (!prop) return null;
    prop.updateWorldMatrix(true, false);
    return this.screenPosition(prop.getWorldPosition(new Vector3()));
  }

  /**
   * A DC motor's rotor turns in proportion to its speed, and an arrow shows
   * which way (#74). With reduced motion the rotor turns slowly at most; the
   * arrow still shows the direction.
   */
  #animateMotor(
    entry: { object: Object3D; component: Component },
    values: LiveValues | null,
    dt: number,
  ): boolean {
    const speed = motorSpeedFrom(values?.elements, entry.component.id);
    const reduced = this.#options.reducedMotion?.() ?? false;
    return applyMotor(entry.object, rotorTurnsPerSecond(speed, reduced), motorDirection(speed), dt);
  }

  /**
   * A mains fan's blades turn in proportion to its power (#198): at most two
   * turns a second drawn, and a slow crawl with reduced motion.
   */
  #animateFan(
    entry: { object: Object3D; component: Component },
    values: LiveValues | null,
    dt: number,
  ): boolean {
    const rotor = entry.object.getObjectByName('fan-rotor');
    if (!rotor) return false;
    const level = Number(values?.digital?.[entry.component.id]?.level ?? 0);
    const reduced = this.#options.reducedMotion?.() ?? false;
    const turns = level * (reduced ? REDUCED_MOTION_TURNS : 2);
    rotor.userData.turnsPerSecond = turns;
    if (turns === 0) return false;
    rotor.rotation.z = (rotor.rotation.z - 2 * Math.PI * turns * dt) % (2 * Math.PI);
    return true;
  }

  /** How a mains fan is drawn now (test hook): turns per second. */
  fanTurnsPerSecond(componentId: string): number | null {
    const rotor = this.#components.get(componentId)?.object.getObjectByName('fan-rotor');
    return rotor ? Number(rotor.userData.turnsPerSecond ?? 0) : null;
  }

  /**
   * A Robot chassis's wheels turn at their speed (#206): on the Bench as if
   * propped up, in an Arena Run as the physics engine turns them. Its head
   * follows the servo; with reduced motion the wheels crawl and the head shows
   * where it is going.
   */
  #animateRobot(
    entry: { object: Object3D; component: Component },
    values: LiveValues | null,
    dt: number,
  ): boolean {
    const id = entry.component.id;
    const reduced = !this.#motionAllowed();
    const motor = robotMotor(entry.component.settings);
    const turns = {
      left: wheelTurnsPerSecond(robotWheelSpeedFrom(values?.elements, id, 'left', motor), reduced),
      right: wheelTurnsPerSecond(
        robotWheelSpeedFrom(values?.elements, id, 'right', motor),
        reduced,
      ),
    };
    const state = values?.digital?.[id];
    const angle = Number((reduced ? state?.target : state?.angle) ?? ROBOT_CHASSIS.headForward);
    return applyRobot(entry.object, turns, angle, dt);
  }

  /** How a Robot chassis is drawn now (test hook): wheel angles (radians) and turns per second, head (degrees, + left). */
  robotPose(componentId: string): {
    wheels: Record<'left' | 'right', { angle: number; turnsPerSecond: number }>;
    head: number;
  } | null {
    const object = this.#components.get(componentId)?.object;
    const left = object?.getObjectByName('robot-wheel-left');
    const right = object?.getObjectByName('robot-wheel-right');
    const head = object?.getObjectByName('robot-head');
    if (!left || !right || !head) return null;
    const wheel = (o: Object3D) => ({
      angle: o.rotation.x,
      turnsPerSecond: Number(o.userData.turnsPerSecond ?? 0),
    });
    return {
      wheels: { left: wheel(left), right: wheel(right) },
      head: (head.rotation.y * 180) / Math.PI,
    };
  }

  /** How a DC motor is drawn now (test hook): rotor angle (radians), turns per second, arrow. */
  motorRotor(
    componentId: string,
  ): { angle: number; turnsPerSecond: number; direction: MotorDirection } | null {
    const object = this.#components.get(componentId)?.object;
    const rotor = object?.getObjectByName('motor-rotor');
    const arrow = object?.getObjectByName('motor-direction');
    if (!rotor || !arrow) return null;
    return {
      angle: rotor.rotation.z,
      turnsPerSecond: Number(rotor.userData.turnsPerSecond ?? 0),
      direction: arrow.visible ? (arrow.scale.x < 0 ? 'anticlockwise' : 'clockwise') : null,
    };
  }

  /** A relay's armature tilt (radians; 0 when released), test hook. */
  relayArmature(componentId: string): number | null {
    const armature = this.#components.get(componentId)?.object.getObjectByName('relay-armature');
    return armature ? armature.rotation.z : null;
  }

  /** Servo arms follow the Run; with reduced motion they show where they are going (#75). */
  #animateServo(entry: { object: Object3D; component: Component }, values: LiveValues | null) {
    const state = values?.digital?.[entry.component.id];
    const angle = Number((this.#motionAllowed() ? state?.angle : state?.target) ?? 0);
    const arm = entry.object.getObjectByName('servo-arm');
    if (!arm || Math.abs(arm.rotation.y - (angle * Math.PI) / 180) < 1e-4) return false;
    applyServoAngle(entry.object, angle);
    return true;
  }

  #showPressed(componentId: string, pressed: boolean, key?: number): void {
    const object = this.#components.get(componentId)?.object;
    if (key !== undefined) {
      if (object) pressIrKey(object, key, pressed);
      this.#dirty = true;
      return;
    }
    const cap = object?.getObjectByName('cap');
    if (cap) cap.position.y = pressed ? -0.8 : 0;
    this.#dirty = true;
  }

  #applySetting(
    componentId: string,
    settingId: string,
    value: number | boolean,
    interaction?: string,
  ): void {
    try {
      this.#history.apply(
        { type: 'changeSetting', componentId, settingId, value },
        interaction === undefined ? undefined : { interaction },
      );
    } catch (error) {
      if (!(error instanceof CommandError)) throw error;
    }
  }

  // ---- thumbnails ---------------------------------------------------------

  /** Renders a small picture of each Component's procedural model for the parts drawer. */
  async renderThumbnails(
    definitionIds: readonly string[],
    size = 96,
    onEach?: (id: string, url: string) => void,
  ): Promise<Map<string, string>> {
    const out = new Map<string, string>();
    const { scene, camera } = thumbnailStage(this.#renderer);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return out;
    for (const id of definitionIds) {
      // Each thumbnail compiles shaders and reads pixels back, which can stall the main thread
      // (notably on WebGL2), so render one per idle period to keep input responsive, and
      // never two in one frame, so a busy GPU still draws the Bench between them.
      await nextFrame();
      await idle();
      if (this.#disposed) break;
      // Components, and Boards too (the Parts drawer lists both).
      const def = this.#definitions.component(id);
      const object = def ? componentTemplate(this.#cache, def).clone() : this.#boardThumbnail(id);
      scene.add(object);
      frameThumbnail(camera, object);
      const image = await renderPicture(
        this.#renderer,
        scene,
        camera,
        size,
        size,
        this.backend === 'webgl2',
      );
      ctx.putImageData(image, 0, 0);
      const url = canvas.toDataURL('image/png');
      out.set(id, url);
      onEach?.(id, url);
      scene.remove(object);
    }
    this.#dirty = true;
    return out;
  }

  #boardThumbnail(id: string): Object3D {
    const def = this.#definitions.requireBoard(id);
    const template = boardTemplateFor(def);
    return template(this.#cache, def).clone();
  }

  // ---- capture (#111) ------------------------------------------------------

  /**
   * Renders the current view into an image for a screenshot or a GIF frame
   * (#111): `width` × `height` pixels (default: the canvas's own size), RGBA in
   * sRGB, top row first. Uses a render target rather than reading the canvas,
   * so it works the same on WebGPU and WebGL 2.
   */
  async captureImage(
    width = this.canvas.width,
    height = this.canvas.height,
  ): Promise<{ width: number; height: number; data: Uint8ClampedArray }> {
    const target = new RenderTarget(width, height, { samples: 4 });
    try {
      this.#applyCamera();
      this.#renderer.setRenderTarget(target);
      renderScene(this.#renderer, this.#scene, this.#camera);
      this.#renderer.setRenderTarget(null);
      const pixels = (await this.#renderer.readRenderTargetPixelsAsync(
        target,
        0,
        0,
        width,
        height,
      )) as Uint8Array;
      // WebGPU pads each row to 256 bytes; WebGL 2 rows are tight and bottom-up.
      const stride = Math.floor(pixels.length / height);
      const flip = this.backend === 'webgl2';
      const data = new Uint8ClampedArray(width * height * 4);
      for (let y = 0; y < height; y++) {
        const src = (flip ? height - 1 - y : y) * stride;
        const dst = y * width * 4;
        for (let x = 0; x < width * 4; x++) {
          const v = pixels[src + x] ?? 0;
          // Render targets hold linear colour; convert to sRGB as the screen shows it.
          data[dst + x] = x % 4 === 3 ? 255 : Math.round(255 * (v / 255) ** (1 / 2.2));
        }
      }
      return { width, height, data };
    } finally {
      target.dispose();
      this.#dirty = true;
    }
  }

  // ---- lifecycle ----------------------------------------------------------

  dispose(): void {
    this.#disposed = true;
    this.#renderer.setAnimationLoop(null);
    for (const effect of this.#effects) effect.dispose();
    this.#effects = [];
    for (const fn of this.#cleanup.splice(0)) fn();
    this.#batcher.clear();
    this.#listeners.clear();
    this.#pickListeners.clear();
    this.#targetListeners.clear();
    this.#renderer.dispose();
    this.canvas.remove();
  }
}

/** How far from a pointer a Hole still snaps: further for a finger than a mouse (PRD §12). */
function snapRadius(pointerType: string): number {
  return pointerType === 'touch' || pointerType === 'pen' ? TOUCH_SNAP_MM : MOUSE_SNAP_MM;
}

/** Resolves at the next animation frame (or after a frame's time where there is none). */
function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => resolve());
    else setTimeout(resolve, 16);
  });
}

/** Resolves when the browser is idle (or after a short timeout where idle callbacks are missing). */
function idle(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestIdleCallback === 'function')
      requestIdleCallback(() => resolve(), { timeout: 1000 });
    else setTimeout(resolve, 50);
  });
}

const ringGeometries = new Map<boolean, RingGeometry>();

/** A flat unit ring (outer radius 1), thicker for hints. */
function highlightRing(thick: boolean): RingGeometry {
  let ring = ringGeometries.get(thick);
  if (!ring) {
    ring = new RingGeometry(thick ? 0.7 : 0.88, 1, 64);
    ring.rotateX(-Math.PI / 2);
    ringGeometries.set(thick, ring);
  }
  return ring;
}

/** World bounding box of a Component's meshes, leaving out effects such as the LED glow. */
function objectBox(object: Object3D): Box3 {
  object.updateMatrixWorld(true);
  const box = new Box3();
  const part = new Box3();
  object.traverse((o) => {
    if (!(o instanceof Mesh) || o.userData.effect) return;
    const geometry = o.geometry as BufferGeometry;
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    if (!geometry.boundingBox) return;
    part.copy(geometry.boundingBox).applyMatrix4(o.matrixWorld);
    box.union(part);
  });
  return box;
}

/** The insulation tube of a drawn Wire. */
function wireTube(object: Object3D): Mesh | null {
  const tube = object.children.find((c) => c.name === 'wire-tube');
  return tube instanceof Mesh ? tube : null;
}

let haloGeometry: SphereGeometry | null = null;
function haloSphere(): SphereGeometry {
  haloGeometry ??= new SphereGeometry(3.4, 20, 14);
  return haloGeometry;
}

/** A probe: a metal needle with its tip at the origin and a coloured handle, with `rings` bands. */
function probeModel(hex: number, rings = 0): Object3D {
  const group = new Group();
  const needle = new ConeGeometry(0.35, 7, 12);
  needle.rotateX(Math.PI);
  needle.translate(0, 3.5, 0);
  const handle = new CylinderGeometry(1.3, 1.1, 14, 16);
  handle.translate(0, 7 + 7, 0);
  const tip = new Mesh(needle, plastic(0xc8ccd0, 0.3));
  const grip = new Mesh(handle, plastic(hex, 0.5));
  tip.castShadow = true;
  grip.castShadow = true;
  group.add(tip, grip);
  // Scope probes carry one or two white bands (CH1, CH2), so colour isn't the only cue.
  for (let r = 0; r < rings; r += 1) {
    const band = new CylinderGeometry(1.45, 1.45, 1, 16);
    band.translate(0, 18 + r * 2.2, 0);
    group.add(new Mesh(band, plastic(0xf5f5f5, 0.5)));
  }
  group.name = rings > 0 ? 'scope-probe' : 'multimeter-probe';
  group.visible = false;
  return group;
}

/**
 * A logic analyser lead's grabber clip (#249): a slim hook and a coloured
 * body with `bands` thin white bands, so the channel isn't told by colour alone.
 */
function clipModel(hex: number, bands: number): Object3D {
  const group = new Group();
  const hook = new CylinderGeometry(0.25, 0.25, 4, 8);
  hook.translate(0, 2, 0);
  const body = new CylinderGeometry(0.9, 0.9, 13, 12);
  body.translate(0, 4 + 6.5, 0);
  const tip = new Mesh(hook, plastic(0xc8ccd0, 0.3));
  const grip = new Mesh(body, plastic(hex, 0.5));
  tip.castShadow = true;
  grip.castShadow = true;
  group.add(tip, grip);
  for (let b = 0; b < bands; b += 1) {
    const band = new CylinderGeometry(1, 1, 0.6, 12);
    band.translate(0, 5 + b * 1.4, 0);
    group.add(new Mesh(band, plastic(0xf5f5f5, 0.5)));
  }
  group.name = 'logic-probe';
  group.visible = false;
  return group;
}

/** The middle of a board's floor space on the Bench (#166). */
function benchFootprintOf(
  def: ComponentDefinition,
  position: Vec3,
  rotation: number,
): { x: number; z: number } {
  const box = benchFootprint(def, position, rotation);
  return { x: (box.minX + box.maxX) / 2, z: (box.minZ + box.maxZ) / 2 };
}

/** The wiring "Board" of a board on the Bench's header Pins (#166): `@<componentId>`. */
export const headerBoard = (componentId: string): string => `@${componentId}`;
export const isHeader = (boardId: string): boolean =>
  boardId.startsWith('@') && boardId !== BENCH_PINS;
