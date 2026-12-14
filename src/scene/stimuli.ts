import { Mesh, type MeshStandardNodeMaterial, type Object3D, Vector3 } from 'three/webgpu';
import type { ComponentDefinition, StimulusSchema, StimulusValue } from '../model';
import type { PropAxis } from './geometry/logic-sensors';

/**
 * How a sensor's Stimuli look on the Bench (ADR-0022): an LDR's face brightens
 * with light, a thermistor's bead glows warm or cool, a magnet or obstacle
 * sits at its distance. And the reverse: the Stimulus a drag on it means
 * (ADR-0024: the part you press decides whether you operate or move it).
 */

type NumberSchema = Extract<StimulusSchema, { type: 'number' }>;

/** A material of the instance's own, so tinting one Component leaves its twins alone. */
function ownMaterial(mesh: Mesh): MeshStandardNodeMaterial {
  let own = mesh.userData.stimulusMaterial as MeshStandardNodeMaterial | undefined;
  if (!own) {
    own = (mesh.material as MeshStandardNodeMaterial).clone();
    mesh.material = own;
    mesh.userData.stimulusMaterial = own;
  }
  return own;
}

export function stimulusProp(object: Object3D): Object3D | undefined {
  return object.getObjectByName('stimulus-prop');
}

export function clampStimulus(schema: NumberSchema, value: number): number {
  return Math.min(schema.max, Math.max(schema.min, value));
}

function numberOf(
  definition: ComponentDefinition,
  name: string,
  values: Readonly<Record<string, StimulusValue>> | undefined,
): number | undefined {
  const schema = definition.stimuli?.[name];
  if (schema?.type !== 'number') return undefined;
  return Number(values?.[name] ?? schema.default);
}

function flagOf(
  definition: ComponentDefinition,
  name: string,
  values: Readonly<Record<string, StimulusValue>> | undefined,
): boolean | undefined {
  const schema = definition.stimuli?.[name];
  if (schema?.type !== 'boolean') return undefined;
  return (values?.[name] ?? schema.default) === true;
}

/** Draws a Component's current Stimuli onto its 3D object. */
export function applyStimulusVisuals(
  object: Object3D,
  definition: ComponentDefinition,
  values: Readonly<Record<string, StimulusValue>> | undefined,
): void {
  if (!definition.stimuli) return;
  object.traverse((o) => {
    if (o.name === 'stimulus-prop') {
      const axis = o.userData.axis as PropAxis | undefined;
      const value = axis && numberOf(definition, axis.stimulus, values);
      if (axis && value !== undefined)
        o.position.z = Math.max(axis.min, axis.origin + value * axis.scale);
    }
    if (o instanceof Mesh && o.name === 'ldr-face') {
      const light = numberOf(definition, 'light', values) ?? 0;
      const material = ownMaterial(o);
      material.emissive.setHex(0xffe08a);
      // 1 lx is dark, 10 000 lx full sun: brightness on a log scale.
      material.emissiveIntensity = Math.max(0, Math.log10(Math.max(1, light)) / 4) * 1.2;
    }
    // A card in a slotted switch's slot, or in front of a laser receiver (#273, #244).
    if (o.name === 'beam-block') o.visible = flagOf(definition, 'blocked', values) ?? false;
    // The electromagnet module's steel puck, while there is one to hold (#244).
    if (o.name === 'puck') o.visible = flagOf(definition, 'puck', values) ?? true;
    if (o instanceof Mesh && o.name === 'thermistor-bead') {
      const t = numberOf(definition, 'temperature', values) ?? 25;
      const material = ownMaterial(o);
      // Warm glows orange, cold glows blue; 25 °C shows neither.
      material.emissive.setHex(t >= 25 ? 0xff5a1f : 0x4aa8ff);
      material.emissiveIntensity = Math.min(1, Math.abs(t - 25) / 60) * 1.5;
    }
  });
}

/** Turns a servo's arm to `angle` degrees: 0° along +x, 90° to the back, 180° along −x. */
export function applyServoAngle(object: Object3D, angle: number): void {
  const arm = object.getObjectByName('servo-arm');
  if (arm) arm.rotation.y = (angle * Math.PI) / 180;
}

/** The servo's arm angle as drawn, in degrees (test hook). */
export function servoArmAngle(object: Object3D): number | undefined {
  const arm = object.getObjectByName('servo-arm');
  return arm ? (arm.rotation.y * 180) / Math.PI : undefined;
}

/** The Stimulus a drag on the prop means: the prop follows the pointer along its axis. */
export function propValueAt(
  object: Object3D,
  definition: ComponentDefinition,
  world: { x: number; y: number; z: number },
): { name: string; value: number } | null {
  const prop = stimulusProp(object);
  const axis = prop?.userData.axis as PropAxis | undefined;
  const schema = axis && definition.stimuli?.[axis.stimulus];
  if (!prop?.parent || !axis || schema?.type !== 'number') return null;
  const local = prop.parent.worldToLocal(new Vector3(world.x, world.y, world.z));
  const value = (local.z - axis.origin) / axis.scale;
  return { name: axis.stimulus, value: roundTo(clampStimulus(schema, value), schema.step) };
}

/** The Stimulus a vertical drag means for parts without a prop: up is more light or heat. */
export function dragValue(schema: NumberSchema, start: number, pixelsUp: number): number {
  if (schema.logarithmic) {
    // 150 px is a factor of ten.
    const value = start * 10 ** (pixelsUp / 150);
    return Number(clampStimulus(schema, value).toPrecision(2));
  }
  const span = schema.max - schema.min;
  // 300 px sweeps the whole range.
  return roundTo(clampStimulus(schema, start + (pixelsUp / 300) * span), schema.step);
}

function roundTo(value: number, step: number): number {
  if (!(step > 0)) return value;
  return Number((Math.round(value / step) * step).toFixed(6));
}

/** Parts of a sensor's model that operate it: drag them to change its Stimulus. */
const DRAG_PARTS: Readonly<Record<string, string>> = {
  'ldr-face': 'light',
  body: 'light',
  track: 'light',
  'thermistor-bead': 'temperature',
};
const PROP_PARTS = new Set(['magnet-north', 'magnet-south', 'obstacle']);

/**
 * The gesture a press on `part` of a Component starts: moving its prop (a
 * magnet or obstacle), or dragging up and down to change a numeric Stimulus.
 * Null when the part doesn't operate anything, so the press selects or moves.
 */
export function sensorGesture(
  definition: ComponentDefinition,
  part: string,
): { type: 'prop' } | { type: 'drag'; name: string } | null {
  if (PROP_PARTS.has(part)) return { type: 'prop' };
  const name = DRAG_PARTS[part];
  if (name && definition.stimuli?.[name]?.type === 'number') return { type: 'drag', name };
  return null;
}
