import {
  circuitLightLevels,
  displayedCharacter,
  toleranceValues,
  type Component,
  type ComponentDefinition,
  type DefinitionRegistry,
} from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * What the Properties panel says about one Component (#78, and the start of
 * Explain mode, #42): its nominal and actual value when tolerances are on, and
 * live values during a Run, including what a display shows. Pure, so it is
 * unit-tested without a DOM.
 */

/** A light counts as lit from this brightness (0–1). */
export const LIT_THRESHOLD = 0.1;

export interface ToleranceReadout {
  readonly unit: string;
  readonly nominal: number;
  readonly actual: number;
  /** e.g. 5 for ±5%. */
  readonly percent: number;
}

/** Nominal and actual value of the Component's toleranced Setting; actual = nominal when tolerances are off. */
export function toleranceReadout(
  component: Component,
  definition: ComponentDefinition,
  seed: number,
  enabled: boolean,
): ToleranceReadout | undefined {
  const values = toleranceValues(component, definition, seed);
  const schema = definition.tolerance && definition.settings[definition.tolerance.setting];
  if (!values || schema?.type !== 'number') return undefined;
  return {
    unit: schema.unit,
    nominal: values.nominal,
    actual: enabled ? values.actual : values.nominal,
    percent: Math.round(values.fraction * 100),
  };
}

export interface LiveReadout {
  /** Across the Component's single primitive (collector–emitter for a transistor). */
  readonly voltage?: number;
  readonly current?: number;
  /** Total power it takes (a source delivering power reads positive too). */
  readonly power?: number;
  /** A 7-segment display: the character shown ('' for nothing, null for no character) and the lit segments. */
  readonly display?: {
    readonly character: string | null;
    readonly point: boolean;
    readonly segments: readonly string[];
  };
  /** Lit lights of a multi-light Component such as an RGB LED, by primitive id. */
  readonly lit?: readonly string[];
}

export function liveReadout(
  component: Component,
  definition: ComponentDefinition,
  definitions: DefinitionRegistry,
  sample: Sample,
): LiveReadout {
  const out: {
    voltage?: number;
    current?: number;
    power?: number;
    display?: LiveReadout['display'];
    lit?: string[];
  } = {};
  const only = definition.electrical.length === 1 ? definition.electrical[0] : undefined;
  const values = only && sample.elements[`${component.id}/${only.id}`];
  if (values) {
    out.voltage = values.voltage;
    out.current = values.current;
  }
  const power = sample.components[component.id]?.power;
  if (power !== undefined) out.power = Math.abs(power);

  const lights = definition.lights ?? [];
  if (lights.length > 0) {
    const levels =
      circuitLightLevels(
        { boards: [], components: [component], wires: [] },
        definitions,
        (id) => sample.elements[id]?.current,
        (id) => {
          const glow = sample.digital?.[id]?.glow;
          return typeof glow === 'number' ? glow : undefined;
        },
      )[component.id] ?? {};
    const lit = lights.map((l) => l.primitive).filter((p) => (levels[p] ?? 0) >= LIT_THRESHOLD);
    if (definition.geometry.kind === 'sevenSegment') {
      out.display = { ...displayedCharacter(lit), segments: lit };
    } else {
      out.lit = lit;
    }
  }
  return out;
}
