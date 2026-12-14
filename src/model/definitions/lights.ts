import type { Circuit, Component } from '../circuit';
import { settingValue } from './params';
import type { ComponentDefinition, DefinitionRegistry, LightDefinition } from './types';

/**
 * Lights: LEDs, display segments and RGB channels glow with their simulated
 * forward current (#40, #69, #77). Colours are linear RGB, 0–1 per channel.
 */
export type Rgb = readonly [r: number, g: number, b: number];

/** Emitted colour per light colour name. Red, green and blue are pure so they mix additively. */
export const LIGHT_COLOURS: Readonly<Record<string, Rgb>> = {
  red: [1, 0, 0],
  green: [0, 1, 0],
  blue: [0, 0, 1],
  yellow: [1, 0.8, 0],
  white: [1, 1, 1],
  /** A neon lamp's glow (#273), and a nixie's (#284). */
  orange: [1, 0.32, 0.04],
  /** A warm tungsten filament (#273). */
  warmWhite: [1, 0.72, 0.38],
};

/** The colour name a light shows, for the Component's Settings. */
export function lightColourName(
  light: LightDefinition,
  definition: ComponentDefinition,
  settings: Component['settings'],
): string {
  if (typeof light.colour === 'string') return light.colour;
  return String(settingValue(definition, settings, light.colour.setting));
}

/** Brightness 0–1 from forward current: linear up to the light's full-brightness current. */
export function lightLevel(current: number, fullCurrent: number): number {
  return Math.max(0, Math.min(1, current / fullCurrent));
}

/**
 * The additive mix of several lights seen as one (an RGB LED): each colour
 * scaled by its brightness, summed and clipped to 1. Equal red, green and
 * blue give white; red alone gives red; nothing lit gives black.
 */
export function mixLightColour(
  lights: readonly { readonly colour: Rgb; readonly level: number }[],
): Rgb {
  let r = 0;
  let g = 0;
  let b = 0;
  for (const { colour, level } of lights) {
    const l = Math.max(0, Math.min(1, level));
    r += colour[0] * l;
    g += colour[1] * l;
    b += colour[2] * l;
  }
  return [Math.min(1, r), Math.min(1, g), Math.min(1, b)];
}

/** One Component's lights: brightness per light primitive id. */
export type LightLevels = Readonly<Record<string, Readonly<Record<string, number>>>>;

/**
 * Brightness of every light in the Circuit, from each element's current
 * (`currentOf('<componentId>/<primitiveId>')`), or for a filament from its
 * Component's glow in the Run (`glowOf(componentId)`, ADR-0069). Components
 * without lights are left out.
 */
export function circuitLightLevels(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  currentOf: (elementId: string) => number | undefined,
  glowOf: (componentId: string) => number | undefined = () => undefined,
): LightLevels {
  const out: Record<string, Record<string, number>> = {};
  for (const component of circuit.components) {
    const definition = definitions.component(component.definitionId);
    if (!definition?.lights) continue;
    const levels: Record<string, number> = {};
    for (const light of definition.lights) {
      levels[light.primitive] = light.filament
        ? Math.max(0, Math.min(1, glowOf(component.id) ?? 0))
        : lightLevel(currentOf(`${component.id}/${light.primitive}`) ?? 0, light.fullCurrent);
    }
    out[component.id] = levels;
  }
  return out;
}

/** The colour a Component's lights add up to, and how bright the brightest channel is. */
export function componentGlow(
  definition: ComponentDefinition,
  settings: Component['settings'],
  levels: Readonly<Record<string, number>>,
): { readonly colour: Rgb; readonly level: number } {
  const mix = mixLightColour(
    (definition.lights ?? []).map((light) => ({
      colour: LIGHT_COLOURS[lightColourName(light, definition, settings)] ?? LIGHT_COLOURS.red!,
      level: levels[light.primitive] ?? 0,
    })),
  );
  return { colour: mix, level: Math.max(...mix) };
}
