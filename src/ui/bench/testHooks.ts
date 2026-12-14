import {
  candidateFromAnchorHole,
  createDefaultCircuit,
  definitions,
  deriveNetlist,
  HoleMap,
  randomId,
  toPlacement,
  withDefaults,
  type Circuit,
  type History,
  type WritableCircuitStore,
} from '../../model';
import type {
  BenchFocus,
  CameraState,
  PlacementStatus,
  ComponentAppearance,
  Highlight,
  ProbeName,
  Refusal,
  SceneController,
  ScreenBounds,
  SelectionStatus,
  WiringStatus,
} from '../../scene';
import type { ConnectionPointRef } from '../../model';
import { audio } from '../audio/audio.svelte';

/**
 * A small window hook for end-to-end tests and the `?debug` overlay. It reads
 * state; the only write is `showGallery`, used by the visual test page.
 */
export interface SparkbenchHooks {
  backend: string;
  getCamera(): CameraState;
  setCamera(state: Partial<CameraState>): void;
  frameCount(): number;
  canvasSize(): {
    width: number;
    height: number;
    clientWidth: number;
    clientHeight: number;
    dpr: number;
  };
  circuit(): Circuit;
  /** Net id for a connection point key, for example `hole:<board>:a10` or `pin:<component>:1`. */
  netOf(key: string): string | undefined;
  holeClientPosition(boardId: string, holeId: string): { x: number; y: number } | null;
  holeWorldPosition(boardId: string, holeId: string): { x: number; y: number; z: number } | null;
  /** Client position of a world point on the Bench (#178). */
  worldClientPosition(point: { x: number; y: number; z: number }): { x: number; y: number };
  componentObjectCount(): number;
  placing(): boolean;
  previewPosition(): { x: number; y: number; z: number } | null;
  running(): boolean;
  /** Selected Components and Wire (#26, #27). */
  selection(): SelectionStatus;
  wiring(): WiringStatus | null;
  duplicating(): boolean;
  /** The last refused move or rotation (#26). */
  lastRefusal(): Refusal | null;
  /** What is highlighted on the Bench, e.g. for a Fault (#37). */
  highlight(): Highlight | null;
  /** Names of the overlay objects drawn on the Bench (outlines, markers). */
  overlayNames(): string[];
  /** Names of the rings around Components, e.g. for a hovered value chip (#251). */
  highlightNames(): string[];
  /** Names of the keyboard focus overlay objects and their parts (#146). */
  focusOverlayNames(): string[];
  /** Emissive intensity an LED is drawn with (#40), or null if it isn't an LED. */
  ledIntensity(componentId: string): number | null;
  /** Fault and selection visuals on a Component (#39). */
  componentAppearance(componentId: string): ComponentAppearance | null;
  wireAppearance(wireId: string): { highlighted: boolean } | null;
  wireObjectCount(): number;
  /** Spark and smoke systems created since the last Reset (0 under reduced motion). */
  particleSystemCount(): number;
  /** A client point that clicks this Component. */
  componentClientPosition(componentId: string): { x: number; y: number } | null;
  /** Client position of the middle of a Wire, for clicking it. */
  wireClientPosition(wireId: string): { x: number; y: number } | null;
  /** A client point on a named part of a Component, e.g. a potentiometer's `knob` or a button's `cap`. */
  partClientPosition(componentId: string, part: string): { x: number; y: number } | null;
  componentScreenBounds(componentId: string): ScreenBounds | null;
  pinClientPosition(componentId: string, pinId: string): { x: number; y: number } | null;
  connectionPointClientPosition(ref: ConnectionPointRef): { x: number; y: number } | null;
  /** World position of a Hole, Pad or Pin, e.g. to aim the camera at it. */
  connectionPointWorldPosition(ref: ConnectionPointRef): { x: number; y: number; z: number } | null;
  probeState(): { placing: ProbeName | null };
  /** The Component the scene shows as selected. */
  selected(): string | null;
  /** Number of Wire meshes drawn. */
  wireCount(): number;
  /** Number of Ghost hint objects drawn. */
  ghostCount(): number;
  /** Brightness (0–1) an LED is drawn at (the brightest light of the Component). */
  ledLevel(componentId: string): number;
  /** Brightness (0–1) of each light of a Component, by primitive id (segments, RGB channels). */
  lightLevels(componentId: string): Readonly<Record<string, number>>;
  /** The additive colour of a Component's lights as drawn, linear RGB 0–1. */
  lightColour(componentId: string): readonly [number, number, number];
  /** The pixels an OLED screen draws now as a key: '' when dark, null if it isn't a screen (#173). */
  screenShown(componentId: string): string | null;
  /** The colours an addressable-LED part shows ('' when dark), or null for other parts (#233). */
  ledsShown(componentId: string): string | null;
  /** The angle (degrees) a servo's arm is drawn at (#75). */
  servoAngle(componentId: string): number | undefined;
  /** How a DC motor's rotor is drawn (#74). */
  motorRotor(componentId: string): ReturnType<SceneController['motorRotor']>;
  /** How a Robot chassis's wheels and head are drawn (#206). */
  robotPose(componentId: string): ReturnType<SceneController['robotPose']>;
  /** A relay's armature tilt in radians, 0 when released (#76). */
  relayArmature(componentId: string): number | null;
  /** The Bench's theme (#110). */
  benchTheme(): SceneController['theme'];
  /** The Bench's background colour as a hex number (#110). */
  benchBackground(): number;
  /** The quality level, whether shadows are on and the effects quality (#113). */
  quality(): { level: SceneController['quality']; shadows: boolean; effects: string };
  /** Renders a frame now and reports its draw calls and batching (#113). */
  renderStats(): ReturnType<SceneController['renderStats']>;
  /** Turns draw-call batching off or on, to measure what it saves (#113). */
  setBatching(on: boolean): void;
  /** Buzzer tones playing now, Component id → Hz, and relay clicks so far (#76). */
  audioState(): {
    muted: boolean;
    contextCreated: boolean;
    tones: Record<string, number>;
    clicks: number;
  };
  /** Client position of a Component's magnet or obstacle, for dragging it (#73). */
  stimulusPropPosition(componentId: string): { x: number; y: number } | null;
  /** The Wire tool's keyboard cursor Hole. */
  wireCursor(): string | null;
  /** Solder joints and bridges drawn on the Bench (#104). */
  solderCount(): { joints: number; bridges: number };
  /** Track cuts drawn under stripboards (#268). */
  cutCount(): number;
  /** Keyboard focus inside the Bench (#105). */
  focus(): BenchFocus | null;
  /** The Component being placed, with the Hole each Pin would go in. */
  placement(): PlacementStatus | null;
  /** How many taps zoomed in on dense Holes (#107). */
  zoomAssists(): number;
  /** History depth, to check that hint toggling doesn't add undo steps. */
  canUndo(): boolean;
  /** Wire meshes visible (0 while wires are hidden, #81). */
  visibleWireCount(): number;
  /** Breadboard strips drawn (the ghost board, #81). */
  visibleStripCount(): number;
  ghostBoard(): boolean;
  /** Components still moving to or from the tray (#83). */
  tweeningCount(): number;
  /** Solder blobs drawn (#83). */
  solderJointCount(): number;
}

/** Hooks for the small Benches inside Lessons and Quizzes. */
export interface EmbeddedBenchHooks {
  circuit(): Circuit;
  ledLevel(componentId: string): number;
  componentClientPosition(componentId: string): { x: number; y: number } | null;
  wireClientPosition(wireId: string): { x: number; y: number } | null;
  frameCount(): number;
}

/** Hooks for a board's own 3D view (#181, #182, #183). */
export interface BoardStageHooks {
  definitionId: string;
  frameCount(): number;
  /** Labels on screen (0 when the labels switch is off). */
  labelsShown(): number;
  featureClientPosition(featureId: string): { x: number; y: number } | null;
  preset(): string;
  spinning(): boolean;
}

declare global {
  interface Window {
    __sparkbenchStages?: Record<string, BoardStageHooks>;
    __sparkbench?: SparkbenchHooks;
    __sparkbenchEmbeds?: Record<string, EmbeddedBenchHooks>;
  }
}

export function installTestHooks(
  controller: SceneController,
  store: WritableCircuitStore,
  history: History,
): () => void {
  window.__sparkbench = {
    backend: controller.backend,
    getCamera: () => controller.getCamera(),
    setCamera: (s) => controller.setCamera(s),
    frameCount: () => controller.frameCount,
    canvasSize: () => ({
      width: controller.canvas.width,
      height: controller.canvas.height,
      clientWidth: controller.canvas.clientWidth,
      clientHeight: controller.canvas.clientHeight,
      dpr: window.devicePixelRatio,
    }),
    circuit: () => store.get(),
    netOf: (key) => deriveNetlist(store.get(), definitions).netOf.get(key),
    holeClientPosition: (boardId, holeId) => {
      const p = controller.holeWorldPosition(boardId, holeId);
      return p ? controller.screenPosition(p) : null;
    },
    holeWorldPosition: (boardId, holeId) => controller.holeWorldPosition(boardId, holeId),
    worldClientPosition: (point) => controller.screenPosition(point),
    componentObjectCount: () => controller.componentObjectCount,
    placing: () => controller.placing,
    previewPosition: () => controller.previewPosition,
    running: () => controller.running,
    selection: () => controller.selection,
    wiring: () => controller.wiring,
    duplicating: () => controller.duplicating,
    lastRefusal: () => controller.lastRefusal,
    highlight: () => controller.highlight,
    overlayNames: () => controller.overlayNames,
    highlightNames: () => controller.highlightNames,
    focusOverlayNames: () => controller.focusOverlayNames,
    wireClientPosition: (id) => controller.wireClientPosition(id),
    ledIntensity: (id) => controller.ledIntensity(id),
    componentAppearance: (id) => controller.componentAppearance(id),
    wireAppearance: (id) => controller.wireAppearance(id),
    wireObjectCount: () => controller.wireObjectCount,
    particleSystemCount: () => controller.particleSystemCount,
    componentClientPosition: (id) => controller.componentClientPosition(id),
    partClientPosition: (id, part) => controller.partClientPosition(id, part),
    componentScreenBounds: (id) => controller.componentScreenBounds(id),
    pinClientPosition: (componentId, pinId) =>
      controller.connectionPointClientPosition({ type: 'pin', componentId, pinId }),
    connectionPointClientPosition: (ref) => controller.connectionPointClientPosition(ref),
    connectionPointWorldPosition: (ref) => {
      const p = controller.connectionPointWorldPosition(ref);
      return p ? { x: p.x, y: p.y, z: p.z } : null;
    },
    probeState: () => ({ placing: controller.probePlacing }),
    selected: () => controller.selected,
    wireCount: () => controller.wireObjectCount,
    ghostCount: () => controller.ghostObjectCount,
    ledLevel: (id) => controller.ledLevel(id),
    lightLevels: (id) => controller.lightLevels(id),
    lightColour: (id) => controller.lightColour(id),
    screenShown: (id) => controller.screenShown(id),
    ledsShown: (id) => controller.ledsShown(id),
    servoAngle: (id) => controller.servoAngle(id),
    motorRotor: (id) => controller.motorRotor(id),
    robotPose: (id) => controller.robotPose(id),
    relayArmature: (id) => controller.relayArmature(id),
    benchTheme: () => controller.theme,
    benchBackground: () => controller.backgroundColour,
    quality: () => ({
      level: controller.quality,
      shadows: controller.shadowsEnabled,
      effects: controller.effectsQuality,
    }),
    renderStats: () => controller.renderStats(),
    setBatching: (on) => controller.setBatching(on),
    audioState: () => ({
      muted: audio.muted,
      contextCreated: audio.contextCreated,
      tones: audio.activeTones(),
      clicks: audio.clicks,
    }),
    stimulusPropPosition: (id) => controller.stimulusPropPosition(id),
    wireCursor: () => controller.wireCursor,
    solderCount: () => controller.solderObjectCount,
    cutCount: () => controller.cutObjectCount,
    focus: () => controller.status.focus,
    placement: () => controller.status.placement,
    zoomAssists: () => controller.status.zoomAssists,
    canUndo: () => history.canUndo(),
    visibleWireCount: () => controller.visibleWireCount,
    visibleStripCount: () => controller.visibleStripCount,
    ghostBoard: () => controller.ghostBoard,
    tweeningCount: () => controller.tweeningCount,
    solderJointCount: () => controller.solderJointCount,
  };
  return () => {
    delete window.__sparkbench;
  };
}

/** Anchor Hole for each Component on the visual test page (`?gallery=<id>`). */
const GALLERY_ANCHOR: Record<string, string> = {
  battery: 'bn20',
  'dc-supply': 'bn20',
  ground: 'bn30',
  'push-button': 'e30',
  // DIP ICs straddle the centre gap; the 7-segment display's rows are 6 apart.
  'op-amp': 'e30',
  comparator: 'e30',
  'seven-segment-cc': 'd30',
  'seven-segment-ca': 'd30',
  'function-generator': 'bn20',
};

/** DIP ICs straddle the centre channel: Pin 1 goes in row e. */
const anchorFor = (definitionId: string) =>
  GALLERY_ANCHOR[definitionId] ??
  (['dip', 'logicChip'].includes(definitions.requireComponent(definitionId).geometry.kind)
    ? 'e30'
    : 'c30');

/**
 * Test page for visual snapshots: a breadboard with one Component, camera
 * close up. Replaces the store directly; it is not a user edit.
 */
export function showGallery(
  controller: SceneController,
  store: WritableCircuitStore,
  definitionId: string,
): boolean {
  if (!definitions.component(definitionId)) return false;
  const def = definitions.requireComponent(definitionId);
  const base = createDefaultCircuit(randomId);
  const board = base.boards[0];
  if (!board) return false;
  const holes = new HoleMap(board, definitions.requireBoard(board.kind));
  const candidate = candidateFromAnchorHole(base, holes, def, 0, anchorFor(definitionId));
  const placement = candidate ? toPlacement(board.id, candidate) : null;
  if (!candidate || !placement) return false;
  store.set({
    ...base,
    components: [
      { id: 'gallery', definitionId, placement, rotation: 0, settings: withDefaults(def) },
    ],
  });
  const big = ['battery', 'dc-supply', 'function-generator', 'servo', 'ultrasonic-sensor'].includes(
    definitionId,
  );
  controller.setCamera({
    target: {
      x: candidate.anchor.x + 3,
      y: candidate.anchor.y + 3,
      z: candidate.anchor.z + (big ? 30 : 0),
    },
    azimuth: 25,
    polar: 50,
    distance: big ? 190 : 55,
  });
  return true;
}
