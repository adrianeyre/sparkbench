import { restoreJunctions, saveJunctions, type CapacitorMode, type MnaSystem } from './mna';

/**
 * Newton-Raphson on the full MNA system (PRD SIM-3) with junction-voltage
 * limiting (in the diode stamp), and gmin then source stepping when plain
 * Newton fails. Never returns NaN or Infinity: it either converges or reports
 * failure.
 */
export interface NewtonOptions {
  /** Iterations per Newton solve (default 100). */
  readonly maxIterations: number;
  /** Relative tolerance (default 1e-6). */
  readonly relTol: number;
  /** Absolute voltage tolerance (default 1 µV). */
  readonly voltageTol: number;
  /** Absolute current tolerance (default 1 pA). */
  readonly currentTol: number;
  /** Wall-clock budget for one operating-point solve including stepping (default 500 ms). */
  readonly timeBudgetMs: number;
  readonly now: () => number;
}

export const defaultNewtonOptions: NewtonOptions = {
  maxIterations: 100,
  relTol: 1e-6,
  voltageTol: 1e-6,
  currentTol: 1e-12,
  timeBudgetMs: 500,
  now: () => performance.now(),
};

export type NewtonOutcome =
  | { readonly status: 'converged'; readonly iterations: number }
  | { readonly status: 'singular' }
  | {
      readonly status: 'failed';
      readonly iterations: number;
      readonly reason: 'iterations' | 'nonFinite' | 'time';
    };

/** One Newton solve from iterate `x` (updated in place). */
export function newtonSolve(
  system: MnaSystem,
  x: Float64Array,
  capacitorMode: CapacitorMode,
  options: NewtonOptions,
  deadline: number,
  sourceFactor = 1,
  gshunt = 0,
): NewtonOutcome {
  const next = new Float64Array(system.size);
  const { nodeCount } = system;
  for (let iteration = 1; iteration <= options.maxIterations; iteration += 1) {
    const result = system.solveLinearised(x, next, { sourceFactor, capacitorMode, gshunt });
    if (!result.ok) return { status: 'singular' };

    let finite = true;
    let converged = !result.limited;
    for (let i = 0; i < system.size; i += 1) {
      const value = next[i]!;
      if (!Number.isFinite(value)) {
        finite = false;
        break;
      }
      if (converged) {
        const previous = x[i]!;
        const tolerance =
          options.relTol * Math.max(Math.abs(value), Math.abs(previous)) +
          (i < nodeCount ? options.voltageTol : options.currentTol);
        if (Math.abs(value - previous) > tolerance) converged = false;
      }
    }
    if (!finite) return { status: 'failed', iterations: iteration, reason: 'nonFinite' };
    x.set(next);
    // A linear circuit is solved exactly by the first linear solve.
    if (!system.nonlinear || (converged && iteration > 1))
      return { status: 'converged', iterations: iteration };
    if (options.now() > deadline)
      return { status: 'failed', iterations: iteration, reason: 'time' };
  }
  return { status: 'failed', iterations: options.maxIterations, reason: 'iterations' };
}

export type OperatingPointOutcome =
  | {
      readonly status: 'converged';
      readonly iterations: number;
      readonly method: 'newton' | 'gminStepping' | 'sourceStepping';
    }
  | { readonly status: 'singular' }
  | { readonly status: 'failed' };

function resetJunctions(system: MnaSystem): void {
  for (const state of system.states) {
    state.junctionVoltage = 0;
    state.junctionVoltage2 = 0;
  }
}

/**
 * Solves for a consistent operating point, trying plain Newton, then gmin
 * stepping, then source stepping. `x` holds the initial guess and receives the
 * solution; on failure its contents are unspecified.
 */
export function solveOperatingPoint(
  system: MnaSystem,
  x: Float64Array,
  capacitorMode: CapacitorMode,
  options: NewtonOptions,
): OperatingPointOutcome {
  const start = options.now();
  const deadline = start + options.timeBudgetMs;
  const initial = Float64Array.from(x);
  const junctions = saveJunctions(system);
  const restore = () => {
    x.set(initial);
    restoreJunctions(system, junctions);
  };

  const plain = newtonSolve(system, x, capacitorMode, options, deadline);
  if (plain.status === 'converged')
    return { status: 'converged', iterations: plain.iterations, method: 'newton' };
  // A singular matrix is a floating Node or a source loop only if the structure says so;
  // otherwise it is numerical (e.g. absurd device values) and stepping may still help.
  if (
    plain.status === 'singular' &&
    (!system.nonlinear || system.structurallySingular(capacitorMode))
  ) {
    return { status: 'singular' };
  }
  if (!system.nonlinear) return { status: 'failed' };

  // gmin stepping: a large shunt to the reference on every Node, reduced a decade at a time.
  restore();
  let total = 0;
  let ok = true;
  for (let gshunt = 1e-2; gshunt >= 1e-13 && ok; gshunt /= 10) {
    const step = newtonSolve(system, x, capacitorMode, options, deadline, 1, gshunt);
    if (step.status !== 'converged') ok = false;
    else total += step.iterations;
  }
  if (ok) {
    const final = newtonSolve(system, x, capacitorMode, options, deadline);
    if (final.status === 'converged') {
      return { status: 'converged', iterations: total + final.iterations, method: 'gminStepping' };
    }
  }
  if (options.now() > deadline) return { status: 'failed' };

  // Source stepping: ramp every independent source from 0 to full value.
  x.fill(0);
  resetJunctions(system);
  total = 0;
  let factor = 0;
  let increment = 0.1;
  const zero = newtonSolve(system, x, capacitorMode, options, deadline, 0);
  if (zero.status !== 'converged') return { status: 'failed' };
  const saved = new Float64Array(system.size);
  while (factor < 1) {
    if (options.now() > deadline) return { status: 'failed' };
    const target = Math.min(1, factor + increment);
    saved.set(x);
    const savedJunctions = saveJunctions(system);
    const step = newtonSolve(system, x, capacitorMode, options, deadline, target);
    if (step.status === 'converged') {
      factor = target;
      total += step.iterations;
      increment = Math.min(increment * 2, 0.5);
    } else {
      x.set(saved);
      restoreJunctions(system, savedJunctions);
      increment /= 4;
      if (increment < 1e-6) return { status: 'failed' };
    }
  }
  return { status: 'converged', iterations: total, method: 'sourceStepping' };
}
