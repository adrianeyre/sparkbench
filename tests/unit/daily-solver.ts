import type { DailyChallenge } from '../../src/learning/challenges/daily';
import type { Circuit } from '../../src/model';
import { evaluateCheck } from '../../src/model/checks';
import { builtInDefinitions as definitions } from '../../src/model/definitions';
import { E12_RESISTANCES } from '../../src/model/definitions/e12';
import { runCircuit } from '../../src/sim/testing/run-circuit';

/**
 * The daily challenge's reference solver (#117), shared by the unit test (365
 * dates) and the end-to-end test (today's challenge).
 */
export const withResistances = (
  circuit: Circuit,
  values: Readonly<Record<string, number>>,
): Circuit => ({
  ...circuit,
  components: circuit.components.map((c) =>
    c.id in values ? { ...c, settings: { ...c.settings, resistance: values[c.id]! } } : c,
  ),
});

/** Whether the Circuit passes the challenge's check in a real solver Run. */
export function passes(daily: DailyChallenge, circuit: Circuit): boolean {
  const run = runCircuit(circuit);
  const samples = run.until(0.03);
  return evaluateCheck(daily.challenge.check, { circuit, definitions, samples }).pass;
}

/**
 * The reference solver: picks the E12 resistor values an engineer would try
 * first (by hand calculation), then confirms with the real solver that one of
 * them passes the challenge's own check.
 */
export function solve(daily: DailyChallenge): Record<string, number> | null {
  const { params } = daily;
  const nearest = (ohms: number, count: number) =>
    [...E12_RESISTANCES]
      .sort((a, b) => Math.abs(Math.log(a / ohms)) - Math.abs(Math.log(b / ohms)))
      .slice(0, count);
  let tries: Record<string, number>[];
  if (params.kind === 'ledCurrent') {
    const forward = { red: 1.8, yellow: 2.0, green: 2.1, blue: 3.0 }[params.colour];
    tries = nearest((params.supply - forward) / params.current, 4).map((r) => ({ resistor: r }));
  } else if (params.kind === 'resistorCurrent') {
    tries = nearest(params.supply / params.current, 3).map((r) => ({ resistor: r }));
  } else {
    const ratio = params.voltage / params.supply;
    const pairs: { top: number; bottom: number; error: number }[] = [];
    for (const bottom of E12_RESISTANCES.filter((r) => r >= 1000 && r <= 100_000))
      for (const top of E12_RESISTANCES.filter((r) => r >= 1000 && r <= 100_000))
        pairs.push({ top, bottom, error: Math.abs(bottom / (top + bottom) - ratio) });
    tries = pairs
      .sort((a, b) => a.error - b.error)
      .slice(0, 4)
      .map((p) => ({ 'r-top': p.top, 'r-bottom': p.bottom }));
  }
  return (
    tries.find((values) => passes(daily, withResistances(daily.challenge.circuit, values))) ?? null
  );
}
