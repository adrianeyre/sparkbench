/**
 * Plays a household Mission (#197) as a learner would, against the real
 * solver: the Circuit after each Step, the cumulative Step checks, and a
 * Player that applies Settings, Stimuli and Runs. The generator refuses a
 * Mission whose Step check doesn't fail on the Circuit before it and pass on
 * its reference Circuit; `tests/unit/household-content.test.ts` plays the
 * same Steps against the checks the generator wrote.
 */
import { evaluateCheck } from '../../src/model/checks/evaluate';
import type { Check, CheckResult } from '../../src/model/checks/types';
import type { Circuit, SettingValue } from '../../src/model/circuit';
import { builtInDefinitions } from '../../src/model/definitions';
import { runCircuit, type CircuitRun } from '../../src/sim/testing/run-circuit';
import type { Sample } from '../../src/sim/transient';
import { endRef, layoutBench } from './layout';
import type { Action, Link, MissionSpec } from './types';

/** True if the check measures anything (it can only pass during a Run). */
export function measures(check: Check): boolean {
  switch (check.type) {
    case 'all':
    case 'any':
      return check.checks.some(measures);
    case 'not':
      return measures(check.check);
    case 'measure':
    case 'timeToReach':
    case 'damaged':
      return true;
    default:
      return false;
  }
}

const sameLink = (a: Link, b: Link) =>
  (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);

export interface MissionCircuits {
  /** The whole reference build. */
  readonly full: Circuit;
  /** `stages[0]` is the start Circuit; `stages[i + 1]` the Circuit after Step i. */
  readonly stages: readonly Circuit[];
  /** Each Step's check: the earlier Steps' topology checks, then its own. */
  readonly checks: readonly Check[];
}

/** The start Circuit, the Circuit after each Step, and the cumulative checks. */
export function missionCircuits(spec: MissionSpec): MissionCircuits {
  const full = layoutBench(spec.circuit);
  const stepOfPart = new Map<string, number>();
  const stepOfWire = new Map<number, number>();
  spec.steps.forEach((step, i) => {
    for (const id of step.add ?? []) {
      if (!spec.circuit.parts.some((p) => p.id === id))
        throw new Error(`step ${step.id} adds unknown part ${id}`);
      if (stepOfPart.has(id)) throw new Error(`${id} is added twice`);
      stepOfPart.set(id, i + 1);
    }
    for (const link of step.wires ?? []) {
      const index = spec.circuit.wires.findIndex((w) => sameLink(w, link));
      if (index < 0)
        throw new Error(`step ${step.id} adds Wire ${link.join('–')}, not in the build`);
      if (stepOfWire.has(index)) throw new Error(`Wire ${link.join('–')} is added twice`);
      stepOfWire.set(index, i + 1);
    }
  });
  // A Wire can't arrive before the parts at its ends.
  spec.circuit.wires.forEach((link, index) => {
    const step = stepOfWire.get(index) ?? 0;
    for (const end of link) {
      const ref = endRef(end);
      if (ref.type === 'pin' && (stepOfPart.get(ref.componentId) ?? 0) > step)
        throw new Error(`Wire ${link.join('–')} arrives before ${ref.componentId}`);
    }
  });
  const stages = [0, ...spec.steps.map((_, i) => i + 1)].map((upTo): Circuit => ({
    ...full,
    components: full.components.filter((c) => (stepOfPart.get(c.id) ?? 0) <= upTo),
    wires: full.wires.filter((_, i) => (stepOfWire.get(i) ?? 0) <= upTo),
  }));
  const checks: Check[] = [];
  const carried: Check[] = [];
  for (const step of spec.steps) {
    checks.push({ type: 'all', checks: [...carried, ...step.check] });
    carried.push(...step.check.filter((c) => !measures(c)));
  }
  return { full, stages, checks };
}

/** A learner's Bench: the Circuit, the Run (if any) and the Stimuli set so far. */
export class Player {
  circuit: Circuit;
  samples: Sample[] = [];
  damaged: ReadonlySet<string> = new Set();
  run: CircuitRun | null = null;
  time = 0;
  readonly stimuli = new Map<string, [string, string, number | boolean]>();
  /** Whether the watched check passed at any point since `watch` was set. */
  passed = false;
  watch: Check | null = null;

  constructor(circuit: Circuit) {
    this.circuit = circuit;
  }

  evaluate(check: Check): CheckResult {
    return evaluateCheck(check, {
      circuit: this.circuit,
      definitions: builtInDefinitions,
      samples: this.samples,
      damaged: this.damaged,
    });
  }

  #look(): void {
    if (this.watch && this.evaluate(this.watch).pass) this.passed = true;
  }

  /** A new Circuit (parts or Wires added): any Run stops, as editing during a Run resets it. */
  edit(circuit: Circuit): void {
    if (circuit === this.circuit) return;
    this.run = null;
    this.time = 0;
    this.samples = [];
    this.damaged = new Set();
    this.circuit = circuit;
    this.#look();
  }

  act(action: Action): void {
    if ('set' in action) {
      const [id, setting, value] = action.set;
      this.circuit = {
        ...this.circuit,
        components: this.circuit.components.map((c) =>
          c.id === id ? { ...c, settings: { ...c.settings, [setting]: value as SettingValue } } : c,
        ),
      };
      this.run?.setSetting(id, setting, value as SettingValue);
      this.#look();
    } else if ('stimulus' in action) {
      const [id, name, value] = action.stimulus;
      this.stimuli.set(`${id}\u0000${name}`, [id, name, value]);
      this.run?.stimulus(id, name, value);
      this.#look();
    } else {
      if (!this.run) {
        this.run = runCircuit(this.circuit);
        for (const [id, name, value] of this.stimuli.values()) this.run.stimulus(id, name, value);
      }
      const end = this.time + action.run;
      while (this.time < end - 1e-9) {
        this.time = Math.min(end, this.time + 0.05);
        this.samples = this.run.until(this.time).slice(-20000);
        this.damaged = this.run.damaged();
        this.#look();
      }
    }
  }
}

export interface StepOutcome {
  /** The Step's check on the Bench as the previous Step left it. */
  readonly before: CheckResult;
  /** It passed at some point while the Step was played on its reference Circuit. */
  readonly passed: boolean;
  /** The check at the end of the Step's play. */
  readonly after: CheckResult;
  readonly damaged: readonly string[];
  readonly faults: readonly string[];
}

/**
 * Step `index` of a Mission: the Bench as the earlier Steps left it (their
 * Circuits, Settings, Stimuli and Runs, in order), the Step's check on it,
 * then the Step's reference Circuit and play, watched all the way through.
 */
export function playStep(
  spec: MissionSpec,
  circuits: Pick<MissionCircuits, 'stages'>,
  checks: readonly Check[],
  index: number,
): StepOutcome {
  const player = new Player(circuits.stages[0]!);
  for (let j = 0; j < index; j += 1) {
    player.edit(circuits.stages[j + 1]!);
    for (const action of spec.steps[j]!.play ?? []) player.act(action);
  }
  const check = checks[index]!;
  const before = player.evaluate(check);
  player.watch = check;
  player.passed = false;
  player.edit(circuits.stages[index + 1]!);
  for (const action of spec.steps[index]!.play ?? []) player.act(action);
  const after = player.evaluate(check);
  if (after.pass) player.passed = true;
  return {
    before,
    passed: player.passed,
    after,
    damaged: [...player.damaged],
    faults: (player.run?.faults() ?? []).map((f) => `${f.kind} ${f.components.join(',')}`),
  };
}
