import type { ResponseCurve } from './types';

/**
 * Physical constants shared by Component data and the solver. The values match
 * ngspice (2019 SI constants, 27 °C) so reference fixtures agree.
 */
export const BOLTZMANN = 1.380649e-23;
export const ELEMENTARY_CHARGE = 1.602176634e-19;
export const NOMINAL_TEMPERATURE_K = 300.15;
/** kT/q at 27 °C, about 25.86 mV. */
export const THERMAL_VOLTAGE = (BOLTZMANN * NOMINAL_TEMPERATURE_K) / ELEMENTARY_CHARGE;

/** 0 °C in kelvin. */
export const ZERO_CELSIUS_K = 273.15;

/** The resistance a Stimulus-driven resistor has at Stimulus value `x` (ADR-0022). */
export function responseResistance(curve: ResponseCurve, x: number): number {
  switch (curve.type) {
    case 'power': {
      const ratio = Math.max(x, 1e-6) / curve.x0;
      return Math.min(curve.max, Math.max(curve.min, curve.r0 * ratio ** -curve.gamma));
    }
    case 'beta': {
      const t = x + ZERO_CELSIUS_K;
      return curve.r25 * Math.exp(curve.beta * (1 / t - 1 / (25 + ZERO_CELSIUS_K)));
    }
    case 'linear':
      return Math.min(curve.max, Math.max(curve.min, curve.r0 + curve.slope * x));
    case 'strain':
      return Math.max(1e-3, curve.r0 * (1 + curve.slope * x));
    case 'table': {
      const pts = curve.points;
      if (x <= pts[0]![0]) return pts[0]![1];
      for (let i = 1; i < pts.length; i++) {
        const [x1, r1] = pts[i]!;
        if (x > x1) continue;
        const [x0, r0] = pts[i - 1]!;
        return r0 + ((r1 - r0) * (x - x0)) / (x1 - x0);
      }
      return pts[pts.length - 1]![1];
    }
  }
}

/** A piecewise-linear table's value at `x` (#239): straight lines between points, flat past the ends. */
export function tableValue(points: readonly (readonly [number, number])[], x: number): number {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) return 0;
  if (x <= first[0]) return first[1];
  if (x >= last[0]) return last[1];
  let lo = 0;
  let hi = points.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (points[mid]![0] <= x) lo = mid;
    else hi = mid;
  }
  const [x0, y0] = points[lo]!;
  const [x1, y1] = points[hi]!;
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
}

/**
 * The saturation current that makes a diode with the given emission coefficient
 * and series resistance drop `forwardVoltage` at `atCurrent`.
 */
export function fitSaturationCurrent(
  forwardVoltage: number,
  atCurrent: number,
  emissionCoefficient: number,
  seriesResistance: number,
): number {
  const junctionVoltage = forwardVoltage - atCurrent * seriesResistance;
  return atCurrent / Math.expm1(junctionVoltage / (emissionCoefficient * THERMAL_VOLTAGE));
}

/** SPICE's forward-bias coefficient FC: past FC × potential, junction capacitance is extrapolated. */
export const JUNCTION_FORWARD_COEFFICIENT = 0.5;

/**
 * A junction's capacitance (F) at forward voltage `v` (negative when reverse
 * biased), as SPICE's diode model gives it: CJO / (1 − v / VJ)^M up to
 * FC × VJ, and a straight-line extension beyond (#273: a varactor diode).
 */
export function junctionCapacitance(
  cjo: number,
  junction: { readonly potential: number; readonly grading: number },
  v: number,
): number {
  const { potential: vj, grading: m } = junction;
  const fc = JUNCTION_FORWARD_COEFFICIENT;
  if (v < fc * vj) return cjo / (1 - v / vj) ** m;
  return (cjo / (1 - fc) ** (1 + m)) * (1 - fc * (1 + m) + (m * v) / vj);
}
