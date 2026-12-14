/**
 * Test helper: runs a Circuit through the real solver and fault monitor, as
 * the worker does, with optional live Setting changes and Stimuli on the way.
 * Not used by app code.
 */
import type { Circuit, SettingValue } from '../../model/circuit';
import {
  arenaOf,
  mountedLineSensors,
  ROBOT_CHASSIS,
  robotMotorKind,
  type StimulusValue,
} from '../../model';
import type { ArenaWorldFactory, CollisionEvent } from '../arena/types';
import { builtInDefinitions } from '../../model/definitions';
import { buildElectricalNetlist } from '../../model/netlist/electrical';
import type { Fault } from '../faults';
import { Run } from '../run';
import type { Sample } from '../transient';

export interface CircuitRun {
  readonly run: Run;
  /** Every sample so far, oldest first. */
  readonly samples: Sample[];
  /** Contacts with obstacles so far, oldest first (an Arena Run, #211). */
  readonly collisions: CollisionEvent[];
  /** Simulates until `seconds` of simulated time. */
  until(seconds: number): Sample[];
  /** Changes a Setting live, as the Properties panel does during a Run. Returns the new Circuit. */
  setSetting(componentId: string, settingId: string, value: SettingValue): Circuit;
  /** Sets a Stimulus (e.g. a held push button, or the light on an LDR). */
  stimulus(componentId: string, stimulus: string, value: StimulusValue): void;
  /** The Circuit with Setting changes applied. */
  circuit(): Circuit;
  /** Ids of Components damaged so far. */
  damaged(): ReadonlySet<string>;
  faults(): readonly Fault[];
}

export interface RunCircuitOptions {
  /**
   * Makes a Circuit with a Robot chassis an Arena Run in its own arena (ADR-0074),
   * with this physics engine (`loadArenaPhysics`). Without it the robot is propped up.
   */
  readonly createWorld?: ArenaWorldFactory;
}

export function runCircuit(
  start: Circuit,
  definitions = builtInDefinitions,
  options: RunCircuitOptions = {},
): CircuitRun {
  let circuit = start;
  const robots = circuit.components
    .filter((c) => c.definitionId === 'robot-chassis')
    .map((c) => ({
      componentId: c.id,
      mass: Number(c.settings.mass ?? ROBOT_CHASSIS.mass.default),
      motors: robotMotorKind(c.settings),
    }));
  const arena =
    options.createWorld && robots.length > 0
      ? {
          spec: {
            arena: arenaOf(circuit),
            robots,
            lineSensors: mountedLineSensors(circuit, definitions),
          },
          createWorld: options.createWorld,
        }
      : undefined;
  const run = new Run(buildElectricalNetlist(circuit, definitions), {
    ...(arena && { arena }),
    // Simulated time only: a busy test machine must not use up the solver's wall-clock budget.
    now: () => 0,
  });
  const samples: Sample[] = [];
  const collisions: CollisionEvent[] = [];
  return {
    run,
    samples,
    collisions,
    until(seconds) {
      const { samples: next } = run.advance(seconds, undefined, { exact: true });
      samples.push(...next);
      collisions.push(...run.takeCollisions());
      return samples;
    },
    setSetting(componentId, settingId, value) {
      circuit = {
        ...circuit,
        components: circuit.components.map((c) =>
          c.id === componentId ? { ...c, settings: { ...c.settings, [settingId]: value } } : c,
        ),
      };
      const netlist = buildElectricalNetlist(circuit, definitions);
      run.setElements(
        netlist.elements.filter((e) => e.component === componentId),
        (netlist.digital ?? []).filter((d) => d.component === componentId),
        (netlist.mains?.outputs ?? []).filter((o) => o.component === componentId),
      );
      return circuit;
    },
    stimulus(componentId, stimulus, value) {
      run.setStimulus(componentId, stimulus, value);
    },
    circuit: () => circuit,
    damaged: () =>
      new Set(run.faults.filter((f) => f.severity === 'damage').flatMap((f) => [...f.components])),
    faults: () => run.faults,
  };
}
