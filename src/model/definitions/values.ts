import type { SettingValue } from '../circuit';
import type { ComponentDefinition } from './types';

/** A Component's Setting values, keyed by Setting id. */
export type Settings = Readonly<Record<string, SettingValue>>;

/** Settings with every missing value filled from the definition's defaults. */
export function withDefaults(definition: ComponentDefinition, settings: Settings = {}): Settings {
  const out: Record<string, SettingValue> = {};
  for (const [id, schema] of Object.entries(definition.settings))
    out[id] = settings[id] ?? schema.default;
  return out;
}
