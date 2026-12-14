import { evaluateParam } from '../definitions/params';
import type { ChipClock, ComponentDefinition, DefinitionRegistry } from '../definitions/types';
import type { Circuit } from '../circuit';
import { pinKey, type Netlist } from './deriveNetlist';

/**
 * Clocks (#269, #274, ADR-0100): which crystal, resonator or oscillator module
 * clocks each Microcontroller chip, and which crystals oscillate in a Pierce
 * oscillator round an inverter. A crystal oscillates millions of times a
 * second, far faster than the solver steps, so it is simulated at the level a
 * learner's circuit uses it: from how it is wired, not cycle by cycle.
 *
 * - A chip whose clock Setting is `crystal` runs when a crystal sits across
 *   XTAL1 and XTAL2 with a load capacitor from each to the chip's GND, or a
 *   ceramic resonator (its capacitors are built in) with its middle Pin on
 *   GND, or an oscillator module drives XTAL1. Otherwise it does not run, and
 *   `state` says why (for a Diagnosis).
 * - A crystal or resonator across an inverter's input and output, with a
 *   feedback resistor across it too and its load capacitors to the
 *   inverter's ground, is a Pierce oscillator: the inverter's output is a
 *   square wave at the crystal's frequency.
 */

/** Why a chip runs or doesn't. */
export type ChipClockState =
  /** On its internal oscillator. */
  | 'internal'
  /** On a crystal, resonator or oscillator module. */
  | 'running'
  /** Set to a crystal, but there is none across XTAL1 and XTAL2. */
  | 'noCrystal'
  /** A crystal, but no load capacitor from XTAL1 or XTAL2 to GND (or a resonator's middle Pin not on GND). */
  | 'noLoadCaps'
  /** A crystal too slow or too fast for the chip's oscillator (a 32.768 kHz watch crystal). */
  | 'outOfRange';

export interface ChipClockInfo {
  readonly component: string;
  readonly setting: ChipClock;
  readonly state: ChipClockState;
  /** The clock frequency (Hz) when it runs, else the crystal's (or 0). */
  readonly hz: number;
  /** The clock source Component, if one is wired to its clock Pins. */
  readonly source?: string;
}

/** A crystal (or resonator) across an inverter, and whether it oscillates. */
export interface PierceInfo {
  readonly crystal: string;
  readonly inverter: string;
  /** The inverter's digital block primitive id. */
  readonly block: string;
  readonly hz: number;
  /** What it lacks to oscillate, if anything. */
  readonly missing?: 'feedback' | 'loadCaps';
}

export interface ClockAnalysis {
  readonly chips: readonly ChipClockInfo[];
  readonly pierce: readonly PierceInfo[];
  /** Oscillator modules whose output clocks a chip: their edges are implied. */
  readonly clockingOscillators: readonly string[];
}

/** Resistance a Pierce oscillator's feedback resistor may have (Ω). */
export const PIERCE_FEEDBACK = { min: 100e3, max: 22e6 } as const;

interface Known {
  readonly id: string;
  readonly definition: ComponentDefinition;
  readonly settings: Circuit['components'][number]['settings'];
}

const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

export function analyseClocks(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  netlist: Netlist,
): ClockAnalysis {
  const known: Known[] = circuit.components.flatMap((c) => {
    const definition = definitions.component(c.definitionId);
    return definition ? [{ id: c.id, definition, settings: c.settings }] : [];
  });
  const netOf = (component: string, pin: string) => netlist.pinNet.get(pinKey(component, pin));

  // Capacitors and resistors between two Nets, by Component, from their primitives' Pins.
  const caps = new Map<string, string[]>();
  const resistors = new Map<string, { component: string; resistance: number }[]>();
  for (const k of known) {
    if (k.definition.clock || k.definition.board) continue;
    for (const p of k.definition.electrical) {
      if (p.kind !== 'capacitor' && p.kind !== 'resistor') continue;
      const [a, b] = p.terminals;
      if (a.startsWith('#') || b.startsWith('#')) continue;
      const na = netOf(k.id, a);
      const nb = netOf(k.id, b);
      if (na === undefined || nb === undefined || na === nb) continue;
      const key = pairKey(na, nb);
      if (p.kind === 'capacitor') caps.set(key, [...(caps.get(key) ?? []), k.id]);
      else if (p.response === undefined)
        resistors.set(key, [
          ...(resistors.get(key) ?? []),
          { component: k.id, resistance: evaluateParam(p.resistance, k.definition, k.settings) },
        ]);
    }
  }
  const capTo = (net: string, ground: string) => (caps.get(pairKey(net, ground))?.length ?? 0) > 0;

  const sources = known.flatMap((k) => {
    const clock = k.definition.clock;
    if (!clock) return [];
    const a = netOf(k.id, clock.pins[0]);
    const b = netOf(k.id, clock.pins[1]);
    if (a === undefined || b === undefined) return [];
    const ground = clock.ground === undefined ? undefined : netOf(k.id, clock.ground);
    const hz = evaluateParam(clock.frequency, k.definition, k.settings);
    return [{ id: k.id, type: clock.type, a, b, ground, hz }];
  });
  type Source = (typeof sources)[number];
  /** Whether a crystal's load capacitors (or a resonator's ground) are in place to `ground`. */
  const loaded = (s: Source, ground: string | undefined) =>
    ground !== undefined &&
    (s.type === 'resonator' ? s.ground === ground : capTo(s.a, ground) && capTo(s.b, ground));

  const chips: ChipClockInfo[] = [];
  const clockingOscillators = new Set<string>();
  for (const k of known) {
    const chip = k.definition.board?.bareChip;
    if (!chip) continue;
    const raw = k.settings.clock;
    const setting: ChipClock = raw === 'crystal' ? 'crystal' : 'internal';
    if (setting === 'internal') {
      chips.push({ component: k.id, setting, state: 'internal', hz: chip.internalHz });
      continue;
    }
    const x1 = netOf(k.id, chip.xtal1);
    const x2 = netOf(k.id, chip.xtal2);
    const gnd = netOf(k.id, chip.gnd);
    const across = sources.find(
      (s) =>
        s.type !== 'oscillator' &&
        x1 !== undefined &&
        x2 !== undefined &&
        pairKey(s.a, s.b) === pairKey(x1, x2),
    );
    const driving = sources.find((s) => s.type === 'oscillator' && s.a === x1);
    const source = across ?? driving;
    if (!source) {
      chips.push({ component: k.id, setting, state: 'noCrystal', hz: 0 });
      continue;
    }
    if (source.type === 'oscillator') clockingOscillators.add(source.id);
    const inRange = source.hz >= chip.crystalHz.min && source.hz <= chip.crystalHz.max;
    const state: ChipClockState =
      source.type !== 'oscillator' && !loaded(source, gnd)
        ? 'noLoadCaps'
        : inRange
          ? 'running'
          : 'outOfRange';
    chips.push({ component: k.id, setting, state, hz: source.hz, source: source.id });
  }

  const pierce: PierceInfo[] = [];
  for (const k of known) {
    for (const p of k.definition.electrical) {
      if (p.kind !== 'digitalBlock' || p.logic !== 'not') continue;
      const input = Object.values(p.inputs)[0]?.terminal;
      const output = Object.values(p.outputs)[0]?.terminal;
      if (input === undefined || output === undefined) continue;
      const inNet = netOf(k.id, input);
      const outNet = netOf(k.id, output);
      if (inNet === undefined || outNet === undefined || inNet === outNet) continue;
      const crystal = sources.find(
        (s) => s.type !== 'oscillator' && pairKey(s.a, s.b) === pairKey(inNet, outNet),
      );
      if (!crystal) continue;
      const feedback = (resistors.get(pairKey(inNet, outNet)) ?? []).some(
        (r) => r.resistance >= PIERCE_FEEDBACK.min && r.resistance <= PIERCE_FEEDBACK.max,
      );
      const missing = !feedback
        ? 'feedback'
        : !loaded(crystal, netOf(k.id, p.power.gnd))
          ? 'loadCaps'
          : undefined;
      pierce.push({
        crystal: crystal.id,
        inverter: k.id,
        block: p.id,
        hz: crystal.hz,
        ...(missing && { missing }),
      });
    }
  }
  return { chips, pierce, clockingOscillators: [...clockingOscillators] };
}
