import type { ElectricalNetlist } from '../model';
import { defaultStamps, MnaSystem, NONLINEAR_KINDS, type StampTable } from './mna';
import { defaultNewtonOptions, solveOperatingPoint, type NewtonOptions } from './newton';
import { readSolution, type SolutionValues } from './results';

export interface SolveOptions extends Partial<NewtonOptions> {
  /** Replace element stamps (tests only). */
  readonly stamps?: StampTable;
}

export type DcResult =
  | (SolutionValues & {
      readonly status: 'ok';
      readonly iterations: number;
      readonly method: 'newton' | 'gminStepping' | 'sourceStepping';
      /** Nodes attached to only one element terminal (e.g. a resistor with one end unconnected). */
      readonly floatingNodes: readonly string[];
    })
  | {
      readonly status: 'singular';
      /** Nodes with no DC path to the reference Node. */
      readonly floatingNodes: readonly string[];
      /** Components touching those Nodes, or every source if none are floating (e.g. a loop of voltage sources). */
      readonly components: readonly string[];
    }
  | {
      readonly status: 'couldNotSolve';
      /** Components with non-linear elements, which stopped the solve from converging. */
      readonly components: readonly string[];
    };

/** Components owning elements attached to any of `nodes`. */
export function componentsOnNodes(netlist: ElectricalNetlist, nodes: readonly string[]): string[] {
  const set = new Set(nodes);
  const result = new Set<string>();
  for (const element of netlist.elements) {
    if (element.nodes.some((n) => set.has(n))) result.add(element.component ?? element.id);
  }
  return [...result].sort();
}

export function singularResult(system: MnaSystem, capacitorsConduct: boolean): DcResult {
  const { isolated, dangling } = system.floatingNodes({ capacitorsConduct });
  const floatingNodes = isolated.length > 0 ? isolated : dangling;
  const components =
    floatingNodes.length > 0
      ? componentsOnNodes(system.netlist, floatingNodes)
      : [
          ...new Set(
            system.netlist.elements
              .filter((e) => e.kind === 'voltageSource')
              .map((e) => e.component ?? e.id),
          ),
        ].sort();
  return { status: 'singular', floatingNodes, components };
}

export function nonlinearComponents(netlist: ElectricalNetlist): string[] {
  const ids = netlist.elements
    .filter((e) => NONLINEAR_KINDS.has(e.kind))
    .map((e) => e.component ?? e.id);
  return [
    ...new Set(ids.length > 0 ? ids : netlist.elements.map((e) => e.component ?? e.id)),
  ].sort();
}

/**
 * DC operating point (PRD SIM-1): capacitors open, switches as set. Detects a
 * singular matrix and reports the floating Nodes instead of returning NaN.
 */
export function solveDc(netlist: ElectricalNetlist, options: SolveOptions = {}): DcResult {
  const { stamps = defaultStamps, ...newton } = options;
  const system = new MnaSystem(netlist, stamps);
  const x = new Float64Array(system.size);
  const outcome = solveOperatingPoint(
    system,
    x,
    { type: 'open' },
    { ...defaultNewtonOptions, ...newton },
  );
  if (outcome.status === 'singular') return singularResult(system, false);
  if (outcome.status === 'failed')
    return { status: 'couldNotSolve', components: nonlinearComponents(netlist) };
  return {
    status: 'ok',
    iterations: outcome.iterations,
    method: outcome.method,
    floatingNodes: system.floatingNodes({ capacitorsConduct: false }).dangling,
    ...readSolution(system, x),
  };
}
