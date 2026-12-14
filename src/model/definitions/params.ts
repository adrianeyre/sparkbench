import type { Component, SettingValue } from '../circuit';
import type { ComponentDefinition, Param } from './types';

type Settings = Component['settings'];

/** A Setting value from the Component, falling back to the definition's default. */
export function settingValue(
  definition: ComponentDefinition,
  settings: Settings,
  id: string,
): SettingValue | undefined {
  return settings[id] ?? definition.settings[id]?.default;
}

function numberOf(value: SettingValue | undefined, settingId: string): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  throw new Error(`Setting '${settingId}' is not a number`);
}

/** Evaluates a primitive parameter against a Component's Settings. */
export function evaluateParam(
  param: Param,
  definition: ComponentDefinition,
  settings: Settings,
): number {
  if (typeof param === 'number') return param;
  if ('setting' in param)
    return numberOf(settingValue(definition, settings, param.setting), param.setting);
  if ('product' in param) {
    let result = 1;
    for (const p of param.product) result *= evaluateParam(p, definition, settings);
    return result;
  }
  if ('sum' in param) {
    let result = 0;
    for (const p of param.sum) result += evaluateParam(p, definition, settings);
    return result;
  }
  if ('complement' in param) return 1 - evaluateParam(param.complement, definition, settings);
  if ('quotient' in param)
    return (
      evaluateParam(param.quotient[0], definition, settings) /
      evaluateParam(param.quotient[1], definition, settings)
    );
  if ('lookup' in param) {
    const key = settingValue(definition, settings, param.lookup);
    const value = typeof key === 'string' ? param.table[key] : undefined;
    if (value === undefined) throw new Error(`No '${param.lookup}' entry for '${String(key)}'`);
    return value;
  }
  if ('inverse' in param) {
    const x = evaluateParam(param.inverse, definition, settings);
    return x === 0 ? Infinity : 1 / x;
  }
  if ('flag' in param) return settingValue(definition, settings, param.flag) === true ? 1 : 0;
  const threshold = numberOf(
    settingValue(definition, settings, param.ifAtLeast.setting),
    param.ifAtLeast.setting,
  );
  return evaluateParam(
    threshold >= param.ifAtLeast.atLeast ? param.then : param.else,
    definition,
    settings,
  );
}

/** The default Settings for a definition, as stored on a new Component. */
export function defaultSettings(definition: ComponentDefinition): Settings {
  return Object.fromEntries(
    Object.entries(definition.settings).map(([id, schema]) => [id, schema.default]),
  );
}
