/**
 * Heat, solar and backup power (#200, #201; ADR-0069): what the specs in this
 * folder share. They describe each Circuit as parts on named nets, as the
 * other generators do (`part('heater', 'heating-element', { live: 'live-heater' })`),
 * and `bench()` turns that into household Wires, terminal to terminal: each
 * net's terminals are joined in a chain, in the order the parts arrive.
 *
 * The Mains supply and the lamp holder are #192's and #193's, so their
 * terminals are L, N and E and a lamp's wattage is `wattage`; specs here may
 * name them `live`, `neutral` and `power`, as the heat and solar parts do,
 * and `renamed()` puts them right, in checks and actions too.
 */
import type { Check } from '../../../../src/model/checks/types';
import type { Action, BenchSpec, Link, PartSpec, Settings } from '../../types';

/** A part on nets: Pin id → net name. */
export interface NetPart {
  readonly id: string;
  readonly def: string;
  readonly nets: Readonly<Record<string, string>>;
  readonly settings?: Settings;
}

export const part = (
  id: string,
  def: string,
  nets: Readonly<Record<string, string>>,
  settings?: Settings,
): NetPart => ({ id, def, nets, ...(settings && { settings }) });

/** Pin and Setting names of #192's Mains supply and #193's lamp holder. */
const PIN_NAMES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  'mains-supply': { live: 'L', neutral: 'N', earth: 'E' },
  'lamp-holder': { live: 'L', neutral: 'N' },
};
const SETTING_NAMES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  'lamp-holder': { power: 'wattage' },
};

const pinName = (def: string, pin: string) => PIN_NAMES[def]?.[pin] ?? pin;
const settingName = (def: string, setting: string) => SETTING_NAMES[def]?.[setting] ?? setting;

function renamedSettings(def: string, settings: Settings | undefined): Settings | undefined {
  if (!settings) return undefined;
  return Object.fromEntries(Object.entries(settings).map(([k, v]) => [settingName(def, k), v]));
}

/** The mains, on by default (its **Switch on** Setting makes a power cut). */
export const mains = (settings: Settings = {}): NetPart =>
  part('mains', 'mains-supply', { live: 'live', neutral: 'neutral' }, settings);

/**
 * The parts as a Bench Circuit. `arrives` orders the parts (a Mission's
 * Steps); each net's terminals are chained in that order, so a Wire never
 * arrives before the parts at its ends.
 */
export function bench(
  parts: readonly NetPart[],
  arrives: (id: string) => number = () => 0,
): BenchSpec {
  const order = [...parts].sort((a, b) => arrives(a.id) - arrives(b.id));
  const nets = new Map<string, string[]>();
  for (const p of order)
    for (const [pin, net] of Object.entries(p.nets)) {
      const ends = nets.get(net) ?? [];
      ends.push(`${p.id}.${pinName(p.def, pin)}`);
      nets.set(net, ends);
    }
  const wires: Link[] = [];
  for (const ends of nets.values())
    for (let i = 1; i < ends.length; i += 1) wires.push([ends[i - 1]!, ends[i]!]);
  const benchParts: PartSpec[] = parts.map((p) => {
    const settings = renamedSettings(p.def, p.settings);
    return { id: p.id, def: p.def, ...(settings && { settings }) };
  });
  return { parts: benchParts, wires };
}

/** The definition of a part id, for renaming its Settings in actions. */
export type DefOf = (id: string) => string | undefined;

/** An action with #193's Setting names. */
export function renamedAction(action: Action, defOf: DefOf): Action {
  if (!('set' in action)) return action;
  const [id, setting, value] = action.set;
  const def = defOf(id);
  return { set: [id, def ? settingName(def, setting) : setting, value] };
}

/**
 * A check with #192's and #193's Pin and Setting names. A lamp's brightness
 * reads its power over 100 W (#193), so "fully lit" (1) becomes its wattage
 * over 100.
 */
export function renamedCheck(check: Check, lampWatts: number): Check {
  const fix = (value: unknown, kind?: string): unknown => {
    if (Array.isArray(value)) return value.map((v) => fix(v, kind));
    if (value === null || typeof value !== 'object') return value;
    const object = value as Record<string, unknown>;
    const part = object.part as { kind?: string } | undefined;
    const ownKind = typeof object.kind === 'string' ? object.kind : kind;
    const out: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(object)) {
      if (key === 'pin' && typeof v === 'string' && part?.kind) out[key] = pinName(part.kind, v);
      else if (key === 'settings' && ownKind && v && typeof v === 'object')
        out[key] = Object.fromEntries(
          Object.entries(v as Record<string, unknown>).map(([k, s]) => [
            settingName(ownKind, k),
            s,
          ]),
        );
      else out[key] = fix(v, ownKind);
    }
    const isLamp = (out.part as { kind?: string } | undefined)?.kind === 'lamp-holder';
    if (out.type === 'timeToReach' && out.quantity === 'brightness' && isLamp)
      out.threshold = (out.threshold as number) * (lampWatts / 100);
    if (
      out.type === 'measure' &&
      out.quantity === 'brightness' &&
      (out.part as { kind?: string } | undefined)?.kind === 'lamp-holder'
    ) {
      const band = out.band as { min?: number; max?: number };
      const scale = lampWatts / 100;
      out.band = {
        ...(band.min !== undefined && { min: band.min * scale }),
        ...(band.max !== undefined && { max: band.max * scale }),
      };
    }
    return out;
  };
  return fix(check) as Check;
}

/** The first reason in a check: the hint a Step's tip repeats. */
export function firstReason(check: Check): string | undefined {
  if ('reason' in check && typeof check.reason === 'string') return check.reason;
  if (check.type === 'all')
    for (const c of check.checks) {
      const r = firstReason(c);
      if (r) return r;
    }
  return undefined;
}
