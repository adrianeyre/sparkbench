import {
  bjtOperatingPoint,
  bjtSign,
  mosfetOperatingPoint,
  mosfetSign,
  breakdownOf,
  diodeThermalVoltage,
  junctionCurrent,
  seriesJunctionVoltage,
  JUNCTION_GMIN,
  MIN_RESISTANCE,
  OPEN_CONDUCTANCE,
  SWITCH_OFF_RESISTANCE,
  SWITCH_ON_RESISTANCE,
  type MnaSystem,
} from './mna';

/** Values for one element. Passive sign convention: power > 0 means absorbed. */
export interface ElementValues {
  /**
   * V(nodes[0]) − V(nodes[1]). For a BJT: collector–emitter voltage, emitter–collector
   * for PNP (positive in normal use).
   */
  readonly voltage: number;
  /**
   * Current through the element from nodes[0] to nodes[1]. For a BJT: the
   * collector current, into the collector for NPN and out of it for PNP (positive in normal use).
   */
  readonly current: number;
  readonly power: number;
  /** BJT only: base current, same sign convention as `current`. */
  readonly baseCurrent?: number;
}

export interface SolutionValues {
  /** Voltage at every Node, the reference Node included (0 V). */
  readonly nodeVoltages: Readonly<Record<string, number>>;
  readonly elements: Readonly<Record<string, ElementValues>>;
  /** Total power absorbed by each Component (negative for a source delivering power). */
  readonly components: Readonly<Record<string, { readonly power: number }>>;
}

function damagedConductance(mode: 'open' | 'short'): number {
  return mode === 'open' ? OPEN_CONDUCTANCE : 1 / SWITCH_ON_RESISTANCE;
}

/** Reads Node voltages, element currents and power out of a solved system. */
export function readSolution(system: MnaSystem, x: Float64Array): SolutionValues {
  const nodeVoltages: Record<string, number> = { [system.netlist.ground]: 0 };
  system.nodeNames.forEach((name, i) => {
    nodeVoltages[name] = x[i]!;
  });
  const at = (index: number) => (index >= 0 ? x[index]! : 0);

  const elements: Record<string, ElementValues> = {};
  const components: Record<string, { power: number }> = {};
  system.compiled.forEach((c, i) => {
    const state = system.states[i]!;
    const element = state.element;
    let voltage = at(c.a) - at(c.b);
    let current: number;
    let power: number | undefined;
    let baseCurrent: number | undefined;
    switch (element.kind) {
      case 'bjt': {
        const [nc, nb, ne] = c.nodes as [number, number, number];
        const sign = bjtSign(element);
        if (state.damage) {
          const g = damagedConductance(state.damage);
          const ce = at(nc) - at(ne);
          const be = at(nb) - at(ne);
          const bc = at(nb) - at(nc);
          voltage = sign * ce;
          current = sign * g * (ce - bc);
          baseCurrent = sign * g * (be + bc);
          power = g * (ce * ce + be * be + bc * bc);
        } else {
          const op = bjtOperatingPoint(element, sign * (at(nb) - at(ne)), sign * (at(nb) - at(nc)));
          voltage = sign * (at(nc) - at(ne));
          current = op.ic;
          baseCurrent = op.ib;
          // Power into the device: Σ V·I over its terminals, emitter as reference.
          power = voltage * op.ic + sign * (at(nb) - at(ne)) * op.ib;
        }
        break;
      }
      case 'mosfet': {
        const [nd, ng, ns] = c.nodes as [number, number, number];
        const sign = mosfetSign(element);
        const ds = at(nd) - at(ns);
        const gs = at(ng) - at(ns);
        voltage = sign * ds;
        if (state.damage) {
          const g = damagedConductance(state.damage);
          current = sign * g * ds;
          power = g * (ds * ds + gs * gs + (gs - ds) * (gs - ds));
        } else {
          current =
            mosfetOperatingPoint(element, sign * gs, sign * ds).id + JUNCTION_GMIN * sign * ds;
          power = voltage * current;
        }
        break;
      }
      case 'resistor':
        current =
          voltage *
          (state.damage
            ? damagedConductance(state.damage)
            : 1 / Math.max(element.resistance, MIN_RESISTANCE));
        break;
      case 'switch':
        current =
          voltage *
          (state.damage
            ? damagedConductance(state.damage)
            : 1 / (state.closed ? SWITCH_ON_RESISTANCE : SWITCH_OFF_RESISTANCE));
        break;
      case 'voltageSource':
      case 'capacitor':
      case 'inductor':
        current = x[c.branch]!;
        break;
      case 'currentSource':
        current =
          element.current +
          (c.control && element.gain ? element.gain * (at(c.control[0]) - at(c.control[1])) : 0);
        break;
      case 'diode': {
        if (state.damage) {
          current = voltage * damagedConductance(state.damage);
        } else {
          const vt = diodeThermalVoltage(element.emissionCoefficient);
          const breakdown = breakdownOf(state);
          const vj =
            element.seriesResistance > 0
              ? seriesJunctionVoltage(voltage, element, vt, breakdown, state.junctionVoltage)
              : voltage;
          current =
            junctionCurrent(vj, element.saturationCurrent, vt, breakdown).current +
            JUNCTION_GMIN * vj;
        }
        break;
      }
    }
    power ??= voltage * current;
    elements[element.id] =
      baseCurrent === undefined
        ? { voltage, current, power }
        : { voltage, current, power, baseCurrent };
    if (element.component !== undefined) {
      const entry = (components[element.component] ??= { power: 0 });
      entry.power += power;
    }
  });
  return { nodeVoltages, elements, components };
}
