/**
 * Puts the Bench's panels and Instruments back as the learner left them, and
 * keeps the layout store up to date as they change (ADR-0060): the
 * multimeter, oscilloscope, logic analyser, graphs and Serial monitor panels (open or not,
 * and minimised or not), the multimeter's mode, the oscilloscope's display
 * settings, the Assembly and Challenges panels and the Bench view.
 *
 * Only how the Instruments look belongs here, not where they probe:
 * oscilloscope probes are saved with the Circuit, and multimeter probes last
 * only for the session, so a reopened meter waits for its probes.
 */
import { isBoolean, isString, savedLayout } from './saved-layout.svelte';
import { defaultScopeSettings, type ScopeSettings } from './instruments/scope';
import { defaultLogicSettings, type LogicSettings } from './instruments/logic';
import type { MeterMode } from './instruments/meter-reading';
import { BENCH_VIEWS, graphs, logic, meter, modes, scope, serial, views } from './session.svelte';

const METER_MODES: readonly MeterMode[] = ['volts', 'amps', 'ohms', 'continuity'];

/**
 * `stored` laid over `defaults`, keeping only values of the same type at the
 * same place, so a stored layout from an older version can't break anything.
 */
export function mergeLike<T>(defaults: T, stored: unknown): T {
  if (typeof defaults !== 'object' || defaults === null || Array.isArray(defaults)) {
    if (typeof stored !== typeof defaults) return defaults;
    if (typeof stored === 'number' && !Number.isFinite(stored)) return defaults;
    return stored as T;
  }
  if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) return defaults;
  const source = stored as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(defaults).map(([key, value]) => [key, mergeLike(value, source[key])]),
  ) as T;
}

let started = false;

/** Restores the layout once, then saves every change. Call from the main app only (not an embed). */
export function rememberLayout(): void {
  if (started) return;
  started = true;

  meter.setOpen(savedLayout.get('meter.open', false, isBoolean));
  const mode = savedLayout.get('meter.mode', 'volts', isString);
  if (METER_MODES.includes(mode as MeterMode)) meter.setMode(mode as MeterMode);
  scope.open = savedLayout.get('scope.open', false, isBoolean);
  scope.settings = mergeLike<ScopeSettings>(
    defaultScopeSettings,
    savedLayout.raw('scope.settings'),
  );
  graphs.open = savedLayout.get('graphs.open', false, isBoolean);
  logic.open = savedLayout.get('logic.open', false, isBoolean);
  logic.settings = mergeLike<LogicSettings>(
    defaultLogicSettings,
    savedLayout.raw('logic.settings'),
  );
  serial.open = savedLayout.get('serial.open', false, isBoolean);
  serial.plotterOpen = savedLayout.get('serial.plotterOpen', false, isBoolean);
  modes.assemblyOpen = savedLayout.get('assembly.open', false, isBoolean);
  modes.challengesOpen = savedLayout.get('challenges.open', false, isBoolean);
  const view = savedLayout.get('bench.view', 'bench', isString);
  if ((BENCH_VIEWS as readonly string[]).includes(view)) views.view = view as typeof views.view;

  $effect.root(() => {
    $effect(() => savedLayout.set('meter.open', meter.open));
    $effect(() => savedLayout.set('meter.mode', meter.mode));
    $effect(() => savedLayout.set('scope.open', scope.open));
    $effect(() => savedLayout.set('scope.settings', scope.settings));
    $effect(() => savedLayout.set('graphs.open', graphs.open));
    $effect(() => savedLayout.set('logic.open', logic.open));
    $effect(() => savedLayout.set('logic.settings', logic.settings));
    $effect(() => savedLayout.set('serial.open', serial.open));
    $effect(() => savedLayout.set('serial.plotterOpen', serial.plotterOpen));
    $effect(() => savedLayout.set('assembly.open', modes.assemblyOpen));
    $effect(() => savedLayout.set('challenges.open', modes.challengesOpen));
    $effect(() => savedLayout.set('bench.view', views.view));
  });
}
