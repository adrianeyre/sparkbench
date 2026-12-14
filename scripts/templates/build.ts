/**
 * Builds every Template Circuit from its spec and Runs it briefly, so the
 * generator can refuse a Template that Faults (ADR-0052).
 */
import { runCircuit } from '../../src/sim/testing/run-circuit';
import { layoutTemplate, type TemplateSpec } from './layout';
import { TEMPLATE_SPECS } from './specs';

export interface Built {
  readonly spec: TemplateSpec;
  readonly circuit: ReturnType<typeof layoutTemplate>;
  readonly problems: readonly string[];
}

export function buildAll(only?: string): Built[] {
  const out: Built[] = [];
  for (const spec of TEMPLATE_SPECS) {
    if (only && spec.id !== only) continue;
    const problems: string[] = [];
    let circuit: ReturnType<typeof layoutTemplate>;
    try {
      circuit = layoutTemplate(spec);
    } catch (error) {
      out.push({ spec, circuit: undefined as never, problems: [(error as Error).message] });
      continue;
    }
    try {
      const run = runCircuit(circuit);
      run.until(1);
      for (const fault of run.faults())
        problems.push(
          `${fault.severity} ${fault.kind ?? ''} ${JSON.stringify(fault)}`.slice(0, 300),
        );
    } catch (error) {
      problems.push(`run: ${(error as Error).message}`);
    }
    out.push({ spec, circuit, problems });
  }
  return out;
}

export { TEMPLATE_SPECS };
