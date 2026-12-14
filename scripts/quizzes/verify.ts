/**
 * Runs a Quiz Circuit in the real solver and says whether it works, so the
 * generator (and the unit tests) can prove a spot-the-fault question's marked
 * fault really breaks the Circuit and that its fix mends it.
 *
 * A Circuit works when nothing is damaged, shorted, tripped or live to touch
 * and every output (each LED, buzzer, motor, speaker or sound module, lamp,
 * appliance, fan, electromagnet or robot chassis) is on at some point in the Run.
 */
import type { Circuit } from '../../src/model/circuit';
import { builtInDefinitions as definitions } from '../../src/model/definitions';
import { motorPrimitive } from '../../src/model/definitions/robot';
import { runCircuit } from '../../src/sim/testing/run-circuit';

/** Output kinds and the current (A) that counts as "on". */
export const OUTPUTS: Readonly<Record<string, number>> = {
  led: 0.001,
  'active-buzzer': 0.002,
  'passive-buzzer': 0.002,
  'dc-motor': 0.01,
  'vibration-motor': 0.01,
  speaker: 0.005,
  'tone-module': 0.002,
  'music-box': 0.002,
  'siren-module': 0.002,
  'alarm-sounder': 0.002,
  'electric-bell': 0.002,
  'phone-ringer': 0.002,
  'metronome-module': 0.002,
  'noise-module': 0.002,
  'theremin-module': 0.002,
  'vco-module': 0.002,
  // Household wiring (#197): peak current through a lamp, appliance, fan or coil.
  'lamp-holder': 0.05,
  appliance: 0.5,
  'fan-motor': 0.05,
  electromagnet: 0.15,
  // Heat (#200): a heating element's peak current.
  'heating-element': 0.05,
  // #284 displays and meters: the first segment (or cathode), and the meters' coil and shunt.
  'seven-segment-4digit-cc': 0.001,
  'seven-segment-4digit-ca': 0.001,
  'sixteen-segment': 0.001,
  'nixie-in14': 0.001,
  'panel-voltmeter': 0.0002,
  'panel-ammeter': 0.05,
  // More household fittings (#291): an immersion heater's element, a smoke alarm's own supply.
  'immersion-heater': 0.05,
  'smoke-alarm': 0.001,
  // Coils switched on and off (#288): a pump's motor and a solenoid's coil.
  'peristaltic-pump': 0.05,
  'solenoid-valve': 0.1,
  'solenoid-lock': 0.1,
  // A robot chassis (#304): its left wheel motor's current.
  'robot-chassis': 0.01,
};

/** The primitive whose current counts, where it isn't the rated or first one. */
const OUTPUT_PRIMITIVE: Readonly<Record<string, string>> = {
  'robot-chassis': motorPrimitive('left', 'armature'),
};

/** The most an LED may carry while "properly lit" (A). */
export const LED_MAX = 0.025;

/** Kinds whose Circuits change over time, so they Run for longer. */
const SLOW = new Set([
  'timer-555',
  'dual-timer-556',
  'function-generator',
  'counter-74hc393',
  'capacitor',
  'tantalum-capacitor',
  // An inverter soft-starts after a tenth of a second (ADR-0069).
  'inverter',
  // #284 displays and meters: the nixie's supply soft-starts too.
  'nixie-hv-supply',
]);

export interface Simulated {
  /** Peak current (A) through each output, by Component id. */
  readonly outputs: Readonly<Record<string, number>>;
  /** A Component was damaged, a short was found, or the Circuit could not be solved. */
  readonly broken: boolean;
  readonly faults: readonly string[];
  readonly samples: ReturnType<ReturnType<typeof runCircuit>['until']>;
}

/**
 * Household wiring Circuits Run for long enough that an MCB at a few times its
 * rating trips, and a shock (0.4 s of danger) is raised.
 */
export const MAINS_RUN = 2;

/** How long to Run a Circuit (s): longer when something in it oscillates, or is on mains. */
export function runTime(circuit: Circuit): number {
  if (circuit.components.some((c) => c.definitionId === 'mains-supply')) return MAINS_RUN;
  return circuit.components.some((c) => SLOW.has(c.definitionId)) ? 0.25 : 0.02;
}

export function simulate(circuit: Circuit, seconds = runTime(circuit)): Simulated {
  const run = runCircuit(circuit);
  const samples = run.until(seconds);
  const outputs: Record<string, number> = {};
  for (const c of circuit.components) {
    if (!(c.definitionId in OUTPUTS)) continue;
    const def = definitions.component(c.definitionId)!;
    const primitive =
      OUTPUT_PRIMITIVE[c.definitionId] ?? def.ratings?.ratedPrimitive ?? def.electrical[0]!.id;
    const key = `${c.id}/${primitive}`;
    let peak = 0;
    for (const s of samples) peak = Math.max(peak, Math.abs(s.elements[key]?.current ?? 0));
    outputs[c.id] = peak;
  }
  const faults = run.faults();
  // A trip (an MCB or RCD cutting the power) and a shock count as broken too (#197).
  const broken = faults.some(
    (f) =>
      f.severity === 'damage' ||
      f.severity === 'error' ||
      f.kind === 'shortCircuit' ||
      f.kind === 'tripped' ||
      f.kind === 'shock',
  );
  return { outputs, broken, faults: faults.map((f) => f.id), samples };
}

/** Whether each output is on (and each LED within its safe current). */
export function outputsOn(circuit: Circuit, result: Simulated): boolean {
  const ids = Object.keys(result.outputs);
  return (
    ids.length > 0 &&
    ids.every((id) => {
      const kind = circuit.components.find((c) => c.id === id)!.definitionId;
      const peak = result.outputs[id]!;
      return peak >= OUTPUTS[kind]! && (kind !== 'led' || peak <= LED_MAX);
    })
  );
}

/** Nothing broken and every output on. */
export function works(circuit: Circuit, result = simulate(circuit)): boolean {
  return !result.broken && outputsOn(circuit, result);
}

/** Something broken, or an output that stays off. */
export function misbehaves(circuit: Circuit, result = simulate(circuit)): boolean {
  return (
    result.broken ||
    Object.entries(result.outputs).some(([id, peak]) => {
      const kind = circuit.components.find((c) => c.id === id)!.definitionId;
      return peak < OUTPUTS[kind]!;
    })
  );
}
