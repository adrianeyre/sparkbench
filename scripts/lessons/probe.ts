/** A small driver for checking that a Lesson's live Circuit does what its words say. */
import type { Circuit, SettingValue } from '../../src/model/circuit';
import type { StimulusValue } from '../../src/model';
import { builtInDefinitions } from '../../src/model/definitions';
import { evaluateTemplate } from '../../src/learning/markdown/templates';
import { runCircuit, type CircuitRun } from '../../src/sim/testing/run-circuit';
import { mathsContext } from '../../src/ui/learning/maths-context';

/** Above this an LED counts as lit; below `DARK` as off. */
export const LIT = 1e-3;
export const DARK = 1e-4;

export interface Probe {
  readonly run: CircuitRun;
  /** Simulated time of the latest sample (0 before any). */
  now(): number;
  /** Runs until `seconds` of simulated time. */
  at(seconds: number): void;
  /** Runs for `seconds` more. */
  wait(seconds: number): void;
  set(componentId: string, setting: string, value: SettingValue): void;
  stim(componentId: string, stimulus: string, value: StimulusValue): void;
  /** Holds a push button for `hold` seconds, then lets go and waits as long again. */
  press(button: string, hold?: number): void;
  /** Size of the current through an LED (or any element `<id>/<element>`). */
  current(id: string, element?: string): number;
  voltage(id: string, element?: string): number;
  /** LED current is above 1 mA. */
  lit(id?: string): boolean;
  /** LED current is below 0.1 mA. */
  dark(id?: string): boolean;
  /** A live value as the Maths tab works it out, e.g. `V(r1)` or `I(led) * 1000`. */
  live(template: string): number;
  /** Throws `message` unless `condition` holds. */
  expect(condition: boolean, message: string): void;
  /** Throws unless `actual` is within `fraction` of `expected`. */
  near(actual: number, expected: number, fraction: number, what: string): void;
}

const ELEMENT: Record<string, string> = {
  led: 'd',
  resistor: 'r',
  capacitor: 'c',
  'ceramic-capacitor': 'c',
};

export function probe(circuit: Circuit): Probe {
  const run = runCircuit(circuit);
  const last = () => run.samples.at(-1);
  const element = (id: string, el?: string) => {
    const sample = last();
    if (!sample) throw new Error('No Run sample yet');
    let key = el ? `${id}/${el}` : undefined;
    if (!key) {
      const def = run.circuit().components.find((c) => c.id === id)?.definitionId ?? '';
      key = `${id}/${ELEMENT[def] ?? 'd'}`;
    }
    const value = sample.elements[key];
    if (!value) throw new Error(`No element "${key}"`);
    return value;
  };
  const p: Probe = {
    run,
    now: () => last()?.time ?? 0,
    at(seconds) {
      run.until(seconds);
    },
    wait(seconds) {
      run.until(p.now() + seconds);
    },
    set(id, setting, value) {
      run.setSetting(id, setting, value);
    },
    stim(id, stimulus, value) {
      run.stimulus(id, stimulus, value);
    },
    press(button, hold = 0.05) {
      run.stimulus(button, 'pressed', true);
      p.wait(hold);
      run.stimulus(button, 'pressed', false);
      p.wait(hold);
    },
    current: (id, el) => Math.abs(element(id, el).current),
    voltage: (id, el) => element(id, el).voltage,
    lit: (id = 'led') => p.current(id) > LIT,
    dark: (id = 'led') => p.current(id) < DARK,
    live(template) {
      const value = evaluateTemplate(
        template,
        mathsContext(run.circuit(), builtInDefinitions, last() ?? null),
      ).value;
      if (value === null) throw new Error(`No value for {{ ${template} }}`);
      return value;
    },
    expect(condition, message) {
      if (!condition) throw new Error(`at ${p.now().toFixed(3)} s: ${message}`);
    },
    near(actual, expected, fraction, what) {
      p.expect(
        Math.abs(actual - expected) <= Math.abs(expected) * fraction,
        `${what} is ${actual.toPrecision(4)}, expected about ${expected.toPrecision(4)}`,
      );
    },
  };
  return p;
}
