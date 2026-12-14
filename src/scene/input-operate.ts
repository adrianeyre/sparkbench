import { Mesh, type MeshStandardNodeMaterial, type Object3D } from 'three/webgpu';
import {
  ENCODER_DETENT,
  type ComponentDefinition,
  type StimulusSchema,
  type StimulusValue,
} from '../model';
import {
  ENCODER_KNOB,
  JOYSTICK_STICK,
  PRESS_PREFIX,
  STICK_TILT,
  type PressPart,
} from './geometry/input-parts';
import {
  LATCH_PREFIX,
  SELECTOR_KNOB,
  STEP_PREFIX,
  THUMBWHEEL_DRUM,
  type LatchPart,
} from './geometry/switch-parts';

/**
 * Operating the input parts on the Bench (#242): what a press on a part of
 * their model means, and how their Stimuli look.
 *
 * - A key, pad or button (`press:<stimulus>`) is held while the pointer is
 *   down, one per pointer, so several fingers hold several keys.
 * - The encoder's knob turns one click (18°) per `ENCODER_PX_PER_DETENT` of
 *   sideways drag, or one per wheel notch; held still for `HOLD_MS` it is
 *   pressed (and stays pressed while you then turn it), and a quick click
 *   without moving presses it for `TAP_MS`.
 * - The joystick's stick follows a drag (`STICK_TRAVEL_MM` on the Bench is
 *   full deflection) and springs back to the centre when let go; held still
 *   or clicked, it is pressed, as the encoder.
 *
 * And the switches of #289:
 * - A latching part (`latch:<stimulus>`, the emergency stop's mushroom) flips
 *   its boolean Stimulus at each press: in, and out again.
 * - The rotary selector's knob (`position`) turns one way per
 *   `SELECTOR_PX_PER_WAY` of sideways drag, or per wheel notch, and a click
 *   moves it on one way (from the last way back to the first).
 * - A stepping button (`step:<stimulus>:<delta>`, the thumbwheel's + and −)
 *   adds its delta to its number Stimulus at each press, wrapping round
 *   (9 + 1 is 0), as the real wheel does.
 */

type Values = Readonly<Record<string, StimulusValue>> | undefined;
type NumberSchema = Extract<StimulusSchema, { type: 'number' }>;

/** Sideways drag (CSS px) for one click of the encoder. */
export const ENCODER_PX_PER_DETENT = 14;
/** Drag on the Bench (mm) that pushes the stick fully over. */
export const STICK_TRAVEL_MM = 12;
/** Holding the knob or stick still this long (ms) presses it. */
export const HOLD_MS = 250;
/** A quick click on the knob or stick presses it this long (ms). */
export const TAP_MS = 150;

/** The boolean Stimulus a press on `part` holds, or null. */
export function pressStimulus(definition: ComponentDefinition, part: string): string | null {
  if (!part.startsWith(PRESS_PREFIX)) return null;
  const name = part.slice(PRESS_PREFIX.length);
  return definition.stimuli?.[name]?.type === 'boolean' ? name : null;
}

/** The gesture a press on `part` starts: turning the encoder or selector, or moving the joystick. */
export function inputGesture(
  definition: ComponentDefinition,
  part: string,
): 'encoder' | 'joystick' | 'selector' | null {
  const s = definition.stimuli;
  if (part === ENCODER_KNOB && s?.turn?.type === 'number') return 'encoder';
  if (part === JOYSTICK_STICK && s?.stickX?.type === 'number' && s.stickY?.type === 'number')
    return 'joystick';
  if (part === SELECTOR_KNOB && s?.position?.type === 'number') return 'selector';
  return null;
}

/** Sideways drag (CSS px) that turns the selector on one way. */
export const SELECTOR_PX_PER_WAY = 20;

/** The boolean Stimulus a press on `part` flips (a latching emergency stop), or null. */
export function latchStimulus(definition: ComponentDefinition, part: string): string | null {
  if (!part.startsWith(LATCH_PREFIX)) return null;
  const name = part.slice(LATCH_PREFIX.length);
  return definition.stimuli?.[name]?.type === 'boolean' ? name : null;
}

/** The number Stimulus a press on `part` steps, and by how much (the thumbwheel's buttons), or null. */
export function stepStimulus(
  definition: ComponentDefinition,
  part: string,
): { name: string; delta: number } | null {
  if (!part.startsWith(STEP_PREFIX)) return null;
  const [name, delta] = part.slice(STEP_PREFIX.length).split(':');
  const by = Number(delta);
  if (!name || !Number.isInteger(by) || by === 0) return null;
  return definition.stimuli?.[name]?.type === 'number' ? { name, delta: by } : null;
}

/** `value` moved on by `delta` steps, wrapping round within the Stimulus's range. */
export function stepWrapped(schema: NumberSchema, value: number, delta: number): number {
  const step = schema.step > 0 ? schema.step : 1;
  const count = Math.round((schema.max - schema.min) / step) + 1;
  const index = Math.round((value - schema.min) / step);
  const next = (((index + delta) % count) + count) % count;
  return schema.min + next * step;
}

/** The selector's `position` after `ways` from `start`, stopping at the ends as the real one does. */
export function selectorBy(schema: NumberSchema, start: number, ways: number): number {
  return clamp(schema, Math.round(start) + Math.round(ways));
}

/** Ways a sideways drag of `dx` CSS px turns the selector: right is clockwise. */
export function selectorDragWays(dx: number): number {
  return Math.trunc(dx / SELECTOR_PX_PER_WAY);
}

function clamp(schema: NumberSchema, value: number): number {
  return Math.min(schema.max, Math.max(schema.min, value));
}

/** The encoder's `turn` after `detents` clicks (+ clockwise) from `start`, within its range. */
export function turnBy(schema: NumberSchema, start: number, detents: number): number {
  const step = schema.step > 0 ? schema.step : ENCODER_DETENT;
  return clamp(schema, Math.round(start / step) * step + Math.round(detents) * step);
}

/** Clicks a sideways drag of `dx` CSS px makes: right is clockwise. */
export function dragDetents(dx: number): number {
  return Math.trunc(dx / ENCODER_PX_PER_DETENT);
}

/** One click per wheel notch: scrolling up (away) turns clockwise. */
export function wheelDetents(deltaY: number): number {
  return deltaY === 0 ? 0 : -Math.sign(deltaY);
}

/**
 * The stick's position (%) for a drag of (`dx`, `dz`) mm in the module's own
 * frame: right is +X, away from the header (−z) is +Y.
 */
export function stickFromDrag(
  definition: ComponentDefinition,
  dx: number,
  dz: number,
): { stickX: number; stickY: number } {
  const value = (name: string, mm: number) => {
    const schema = definition.stimuli?.[name];
    if (schema?.type !== 'number') return 0;
    // `|| 0`: no −0 when the drag is straight along the other axis.
    return Math.round(clamp(schema, (mm / STICK_TRAVEL_MM) * 100)) || 0;
  };
  return { stickX: value('stickX', dx), stickY: value('stickY', -dz) };
}

function numberOf(definition: ComponentDefinition, name: string, values: Values): number {
  const schema = definition.stimuli?.[name];
  if (schema?.type !== 'number') return 0;
  return Number(values?.[name] ?? schema.default);
}

function boolOf(name: string, values: Values): boolean {
  return values?.[name] === true;
}

/** A material of the instance's own, so a touched pad glows alone. */
function ownMaterial(mesh: Mesh): MeshStandardNodeMaterial {
  let own = mesh.userData.inputMaterial as MeshStandardNodeMaterial | undefined;
  if (!own) {
    own = (mesh.material as MeshStandardNodeMaterial).clone();
    mesh.material = own;
    mesh.userData.inputMaterial = own;
  }
  return own;
}

/**
 * Draws the input parts' Stimuli on their model: held keys and buttons down,
 * touched pads glowing, the encoder's knob at its angle (and down when
 * pressed), the joystick's stick tilted (and down when pressed). These are
 * where the part is, not animations, so reduced motion changes nothing.
 */
export function applyInputVisuals(
  object: Object3D,
  definition: ComponentDefinition,
  values: Values,
): void {
  if (!definition.stimuli) return;
  object.traverse((o) => {
    const press = o.userData.press as PressPart | undefined;
    if (press) {
      const held = boolOf(press.stimulus, values);
      o.position.y = held ? -press.depth : 0;
      if (press.glow && o instanceof Mesh && (held || o.userData.inputMaterial)) {
        const material = ownMaterial(o);
        material.emissive.setHex(0x7fd4ff);
        material.emissiveIntensity = held ? 0.9 : 0;
      }
    }
  });
  object.traverse((o) => {
    const latch = o.userData.latch as LatchPart | undefined;
    if (latch) o.position.y = boolOf(latch.stimulus, values) ? -latch.depth : 0;
  });
  // The selector's knob points at its way, 30° per way clockwise from way 1.
  const selector = object.getObjectByName(SELECTOR_KNOB);
  if (selector && definition.stimuli.position) {
    const schema = definition.stimuli.position;
    const min = schema.type === 'number' ? schema.min : 1;
    selector.rotation.y = (-(numberOf(definition, 'position', values) - min) * Math.PI) / 6;
  }
  // The thumbwheel's drum shows its digit in the window, 36° per digit.
  const drum = object.getObjectByName(THUMBWHEEL_DRUM);
  if (drum && definition.stimuli.digit)
    drum.rotation.x = (numberOf(definition, 'digit', values) * Math.PI) / 5;
  const pressedDepth = boolOf('pressed', values) ? 0.6 : 0;
  const knob = object.getObjectByName(ENCODER_KNOB);
  if (knob && definition.stimuli.turn) {
    knob.rotation.y = (-numberOf(definition, 'turn', values) * Math.PI) / 180;
    knob.position.y = Number(knob.userData.baseY ?? knob.position.y) - pressedDepth;
  }
  const stick = object.getObjectByName(JOYSTICK_STICK);
  if (stick && definition.stimuli.stickX) {
    const x = numberOf(definition, 'stickX', values) / 100;
    const y = numberOf(definition, 'stickY', values) / 100;
    // Tilt towards +x (right) for +X, towards −z (away) for +Y.
    stick.rotation.set(-y * STICK_TILT || 0, 0, -x * STICK_TILT || 0);
    stick.position.y = Number(stick.userData.baseY ?? stick.position.y) - pressedDepth;
  }
}

/**
 * The encoder's angle (degrees, + clockwise), the stick's tilt, the
 * selector's angle, the thumbwheel's digit and the held or latched parts, as
 * drawn (test hook).
 */
export function inputPose(object: Object3D): {
  turn?: number;
  stick?: { x: number; z: number };
  selector?: number;
  digit?: number;
  held: string[];
} {
  const knob = object.getObjectByName(ENCODER_KNOB);
  const stick = object.getObjectByName(JOYSTICK_STICK);
  const selector = object.getObjectByName(SELECTOR_KNOB);
  const drum = object.getObjectByName(THUMBWHEEL_DRUM);
  const held: string[] = [];
  object.traverse((o) => {
    const press = o.userData.press as PressPart | undefined;
    if (press && (o.position.y < 0 || (o instanceof Mesh && heldGlow(o))))
      held.push(press.stimulus);
    const latch = o.userData.latch as LatchPart | undefined;
    if (latch && o.position.y < 0) held.push(latch.stimulus);
  });
  return {
    ...(knob && { turn: Math.round((-knob.rotation.y * 180) / Math.PI) }),
    ...(stick && { stick: { x: stick.rotation.x, z: stick.rotation.z } }),
    ...(selector && { selector: Math.round((-selector.rotation.y * 180) / Math.PI) }),
    ...(drum && { digit: Math.round((drum.rotation.x * 5) / Math.PI) }),
    held,
  };
}

function heldGlow(mesh: Mesh): boolean {
  const own = mesh.userData.inputMaterial as MeshStandardNodeMaterial | undefined;
  return (own?.emissiveIntensity ?? 0) > 0;
}
