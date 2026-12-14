/**
 * Entry point for the 3D Bench. Loaded with a dynamic import so sections
 * other than the Bench never download three.js (#14).
 */
export {
  SceneController,
  MOUSE_SNAP_MM,
  TOUCH_SNAP_MM,
  DENSE_PITCH_PX,
  ASSIST_PITCH_PX,
  NO_FAULT_VISUALS,
} from './controller';
export type {
  BenchFocus,
  BenchTool,
  ComponentAppearance,
  EffectsQuality,
  FaultVisualState,
  Highlight,
  HoverTarget,
  LiveValues,
  PickTarget,
  PinRef,
  PlacementMode,
  PlacementOptions,
  PlacementStatus,
  ProbeName,
  ProbeStatus,
  Refusal,
  SceneControllerOptions,
  SceneGhost,
  SceneHighlight,
  SceneStatus,
  ScreenBounds,
  SelectionStatus,
  WiringStatus,
} from './controller';
export { LONG_PRESS_MS } from './controller';
export { ledBrightness, LED_MIN_CURRENT, LED_RATED_CURRENT } from './led-brightness';
export { createRenderer, UnsupportedRendererError } from './renderer';
export type { Backend } from './renderer';
export type { CameraKey, PresetName, CameraState } from './camera';
export { BoardStage } from './board-stage';
export type { StageLabel, StagePreset } from './board-stage';
