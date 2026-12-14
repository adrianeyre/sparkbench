/**
 * Test helpers for household wiring Circuits (#192): Components on the Bench
 * joined Pin to Pin by Wires. Not used by app code.
 */
import type { Circuit, Component, SettingValue } from '../../model/circuit';
import { circuit, onBench, pin, wire } from '../../model/testing/builders';
import { runCircuit, type CircuitRun } from './run-circuit';

/** A Component on the Bench, with Settings. */
export const part = (
  id: string,
  definitionId: string,
  settings: Readonly<Record<string, SettingValue>> = {},
): Component => onBench(id, definitionId, settings);

/** Wires given as `[component.pin, component.pin]` pairs, e.g. `['mains.L', 'sw.COM']`. */
export function wired(
  components: readonly Component[],
  links: readonly (readonly [string, string])[],
): Circuit {
  const ref = (end: string) => {
    const [component, pinId] = end.split('.') as [string, string];
    return pin(component, pinId);
  };
  return circuit({
    components: [...components],
    wires: links.map(([a, b], i) => wire(`w${i + 1}`, ref(a), ref(b))),
  });
}

/** RMS current through an element over the last whole mains cycle (A). */
export function rmsCurrent(run: CircuitRun, element: string): number {
  return run.run.lastCycle?.[element]?.current ?? 0;
}

/** Average power of an element over the last whole mains cycle (W). */
export function averagePower(run: CircuitRun, element: string): number {
  return Math.abs(run.run.lastCycle?.[element]?.power ?? 0);
}

/** Runs a household Circuit. */
export const runMains = (c: Circuit): CircuitRun => runCircuit(c);
