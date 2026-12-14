import type {
  BjtParameters,
  DiodeElement,
  MosfetElement,
  ElectricalElement,
  ElectricalNetlist,
  ElementKind,
} from '../model';
import { THERMAL_VOLTAGE } from '../model';
import { DenseLu } from './linalg';
import { waveformValue, type EdgeSide } from './waveform';

/**
 * Modified Nodal Analysis (ADR-0002). Unknowns are the voltages of every
 * non-reference Node followed by one branch current per voltage source, per
 * capacitor and per inductor. Each element kind has a stamp function that adds its contribution
 * to the matrix and right-hand side; stamps are replaceable for testing.
 */

/** Ideal switch resistances (PRD SIM primitives). */
export const SWITCH_ON_RESISTANCE = 1e-3;
export const SWITCH_OFF_RESISTANCE = 1e9;
/** Smallest resistance stamped, so a 0 Ω element can't divide by zero. */
export const MIN_RESISTANCE = 1e-6;
/** Conductance across every junction, as in SPICE. */
export const JUNCTION_GMIN = 1e-12;
/** A damaged element that fails open is stamped as this conductance. */
export const OPEN_CONDUCTANCE = 1e-12;
/**
 * Conductance across an inductor while its current is held (the start of a
 * Run, and the instant after a change), so a Node it alone connects still has
 * a path for that instant. Small enough not to matter anywhere else.
 */
export const INDUCTOR_HELD_CONDUCTANCE = 1e-9;

export type DamageMode = 'open' | 'short';

/**
 * How capacitors and inductors are stamped. Inductors are the dual: a short
 * circuit at DC, and held at their current at the start of a transient.
 */
export type CapacitorMode =
  /** DC operating point: open circuit. */
  | { readonly type: 'open' }
  /** Start of a transient: held at their initial voltage. */
  | { readonly type: 'initial' }
  /** Transient step: companion model, i = geq·v + ieq. */
  | {
      readonly type: 'companion';
      readonly method: 'backwardEuler' | 'trapezoidal';
      readonly step: number;
    };

export interface CompiledElement {
  readonly element: ElectricalElement;
  /** Unknown index of nodes[0] and nodes[1]; −1 for the reference Node. */
  readonly a: number;
  readonly b: number;
  /** Unknown index of every Node the element connects (a BJT has three). */
  readonly nodes: readonly number[];
  /** Unknown indices of a voltage-controlled source's control Nodes, else null. */
  readonly control: readonly [number, number] | null;
  /** Branch-current unknown for voltage sources, capacitors and inductors, else −1. */
  readonly branch: number;
}

/** Per-element state the stamps read and write. */
export interface ElementState {
  /** Diode: junction voltage at the last Newton iteration (for limiting). BJT: base–emitter. */
  junctionVoltage: number;
  /** BJT: base–collector junction voltage at the last Newton iteration. */
  junctionVoltage2: number;
  /** Capacitor: voltage and current at the last accepted time point. */
  capVoltage: number;
  capCurrent: number;
  /** Inductor: current and voltage at the last accepted time point. */
  indCurrent: number;
  indVoltage: number;
  /** Switch: current position (may change during a Run). */
  closed: boolean;
  damage: DamageMode | null;
  /** Element values, replaceable during a Run when a Setting changes. */
  element: ElectricalElement;
  /**
   * A voltage source whose value the Run sets from outside the circuit (a
   * Robot chassis motor's back-EMF from the Arena physics, ADR-0066): it moves
   * in a straight line from `from` at `start` to `to` at `end` and holds there,
   * so the solver sees no jump and needs no breakpoint.
   */
  ramp?: VoltageRamp;
}

export interface VoltageRamp {
  readonly from: number;
  readonly to: number;
  readonly start: number;
  readonly end: number;
}

/** A ramp's value at `time`. */
export function rampValue(ramp: VoltageRamp, time: number): number {
  const span = ramp.end - ramp.start;
  const f = span > 0 ? Math.min(1, Math.max(0, (time - ramp.start) / span)) : 1;
  return ramp.from + (ramp.to - ramp.from) * f;
}

export interface StampContext {
  readonly matrix: Float64Array;
  readonly rhs: Float64Array;
  readonly size: number;
  /** The current Newton iterate. */
  readonly x: Float64Array;
  /** Scales independent sources during source stepping (0…1). */
  readonly sourceFactor: number;
  /** Simulated time of the point being solved (s), for time-varying sources. */
  readonly time: number;
  readonly capacitorMode: CapacitorMode;
  /** At a waveform edge exactly at `time`: the value just before or just after it. */
  readonly side: EdgeSide;
  /** Set by a stamp when it limited a junction voltage this iteration. */
  limited: boolean;
}

export type StampFunction = (
  compiled: CompiledElement,
  state: ElementState,
  ctx: StampContext,
) => void;
export type StampTable = Readonly<Record<ElementKind, StampFunction>>;

// ---------------------------------------------------------------------------
// Stamp helpers
// ---------------------------------------------------------------------------

function addEntry(ctx: StampContext, row: number, column: number, value: number): void {
  if (row >= 0 && column >= 0) ctx.matrix[row * ctx.size + column]! += value;
}

function addRhs(ctx: StampContext, row: number, value: number): void {
  if (row >= 0) ctx.rhs[row]! += value;
}

export function stampConductance(ctx: StampContext, a: number, b: number, g: number): void {
  addEntry(ctx, a, a, g);
  addEntry(ctx, b, b, g);
  addEntry(ctx, a, b, -g);
  addEntry(ctx, b, a, -g);
}

/** A current `current` flowing from a, through the element, to b. */
export function stampCurrent(ctx: StampContext, a: number, b: number, current: number): void {
  addRhs(ctx, a, -current);
  addRhs(ctx, b, current);
}

/** Branch-current incidence: the branch current leaves node a and enters node b. */
function stampBranchIncidence(ctx: StampContext, a: number, b: number, branch: number): void {
  addEntry(ctx, a, branch, 1);
  addEntry(ctx, b, branch, -1);
}

const voltageAt = (x: Float64Array, index: number): number => (index >= 0 ? x[index]! : 0);

function damagedConductance(damage: DamageMode): number {
  return damage === 'open' ? OPEN_CONDUCTANCE : 1 / SWITCH_ON_RESISTANCE;
}

/** SPICE pnjlim: limits a junction voltage step so exp() can't run away. */
export function limitJunctionVoltage(
  next: number,
  previous: number,
  vt: number,
  vcrit: number,
): number {
  if (next > vcrit && Math.abs(next - previous) > 2 * vt) {
    if (previous > 0) {
      const arg = 1 + (next - previous) / vt;
      return arg > 0 ? previous + vt * Math.log(arg) : vcrit;
    }
    return vt * Math.log(next / vt);
  }
  return next;
}

/** Diode current and conductance at junction voltage v. Linear above a very large exponent so it never overflows. */
export function diodeCurrent(
  v: number,
  saturationCurrent: number,
  vt: number,
): { current: number; conductance: number } {
  const maxExponent = 80;
  const exponent = v / vt;
  if (exponent > maxExponent) {
    const e = Math.exp(maxExponent);
    const conductance = (saturationCurrent * e) / vt;
    return {
      current: saturationCurrent * (e - 1) + conductance * (v - maxExponent * vt),
      conductance,
    };
  }
  const e = Math.exp(exponent);
  return { current: saturationCurrent * (e - 1), conductance: (saturationCurrent * e) / vt };
}

export function diodeThermalVoltage(emissionCoefficient: number): number {
  return emissionCoefficient * THERMAL_VOLTAGE;
}

/** SPICE's default current at the breakdown voltage (IBV). */
export const DEFAULT_BREAKDOWN_CURRENT = 1e-3;

/**
 * The internal breakdown voltage that makes the reverse current exactly the
 * breakdown current at the breakdown voltage, solved as ngspice does
 * (diotemp.c), so zener fixtures agree.
 */
export function effectiveBreakdownVoltage(diode: DiodeElement): number | undefined {
  const bv = diode.breakdownVoltage;
  if (bv === undefined) return undefined;
  const is = diode.saturationCurrent;
  const vt = THERMAL_VOLTAGE;
  const nvt = diode.emissionCoefficient * vt;
  const ibv = diode.breakdownCurrent ?? DEFAULT_BREAKDOWN_CURRENT;
  if (ibv < (is * bv) / vt) return bv;
  let xbv = bv - nvt * Math.log(1 + ibv / is);
  for (let i = 0; i < 25; i += 1) {
    xbv = bv - nvt * Math.log(ibv / is + 1 - xbv / vt);
    const current = is * (Math.exp((bv - xbv) / nvt) - 1 + xbv / vt);
    if (Math.abs(current - ibv) <= 1e-9 * ibv) break;
  }
  return xbv;
}

/**
 * Junction current and conductance of a diode, including reverse breakdown:
 * i = Is·(e^(v/nVt) − 1) − Is·e^(−(v + BV')/nVt), with BV' from
 * `effectiveBreakdownVoltage`. Without breakdown it is the plain Shockley diode.
 */
export function junctionCurrent(
  v: number,
  saturationCurrent: number,
  vt: number,
  breakdown: number | undefined,
): { current: number; conductance: number } {
  const forward = diodeCurrent(v, saturationCurrent, vt);
  if (breakdown === undefined) return forward;
  const reverse = diodeCurrent(-(v + breakdown), saturationCurrent, vt);
  // diodeCurrent gives Is·(e^x − 1); breakdown current is −Is·e^x.
  return {
    current: forward.current - (reverse.current + saturationCurrent),
    conductance: forward.conductance + reverse.conductance,
  };
}

/** Limits a diode junction voltage step, in the breakdown region too (ngspice dioload.c). */
export function limitDiodeVoltage(
  next: number,
  previous: number,
  vt: number,
  vcrit: number,
  breakdown: number | undefined,
): number {
  if (breakdown !== undefined && next < Math.min(0, -breakdown + 10 * vt)) {
    const limited = limitJunctionVoltage(-(next + breakdown), -(previous + breakdown), vt, vcrit);
    return -(limited + breakdown);
  }
  return limitJunctionVoltage(next, previous, vt, vcrit);
}

/** Terminal currents of a BJT at the given junction voltages (model polarity), and their derivatives. */
export interface BjtOperatingPoint {
  /** Collector and base current in model polarity (into the terminal for NPN). */
  readonly ic: number;
  readonly ib: number;
  /** ∂ic/∂vbe, ∂ic/∂vbc, ∂ib/∂vbe, ∂ib/∂vbc */
  readonly gcBe: number;
  readonly gcBc: number;
  readonly gbBe: number;
  readonly gbBc: number;
}

/**
 * Ebers–Moll transport model, which is SPICE's Gummel–Poon model with its
 * default parameters (no Early effect, high injection or leakage terms):
 *
 *   ic = Is·(e^(vbe/Vt) − e^(vbc/Vt)) − Is/βr·(e^(vbc/Vt) − 1)
 *   ib = Is/βf·(e^(vbe/Vt) − 1) + Is/βr·(e^(vbc/Vt) − 1)
 *
 * plus gmin across each junction, as ngspice adds.
 */
export function bjtOperatingPoint(bjt: BjtParameters, vbe: number, vbc: number): BjtOperatingPoint {
  const vt = THERMAL_VOLTAGE;
  const e = diodeCurrent(vbe, bjt.saturationCurrent, vt);
  const c = diodeCurrent(vbc, bjt.saturationCurrent, vt);
  const br = bjt.reverseBeta;
  const bf = bjt.forwardBeta;
  return {
    ic: e.current - c.current - c.current / br - JUNCTION_GMIN * vbc,
    ib: e.current / bf + c.current / br + JUNCTION_GMIN * (vbe + vbc),
    gcBe: e.conductance,
    gcBc: -c.conductance - c.conductance / br - JUNCTION_GMIN,
    gbBe: e.conductance / bf + JUNCTION_GMIN,
    gbBc: c.conductance / br + JUNCTION_GMIN,
  };
}

/** Drain current of a MOSFET (model polarity, into the drain) and its derivatives. */
export interface MosfetOperatingPoint {
  readonly id: number;
  /** ∂id/∂vgs and ∂id/∂vds. */
  readonly gm: number;
  readonly gds: number;
}

/**
 * SPICE Level 1 (Shichman–Hodges) with W = L, in model polarity (an N-channel
 * view; a P-channel device passes negated voltages):
 *
 *   cut-off   vgs ≤ Vt:          id = 0
 *   linear    vds < vgs − Vt:    id = KP·((vgs − Vt)·vds − vds²/2)·(1 + λ·vds)
 *   saturated otherwise:         id = KP/2·(vgs − Vt)²·(1 + λ·vds)
 *
 * The device is symmetric: with vds < 0 drain and source swap roles.
 */
export function mosfetOperatingPoint(
  fet: Pick<MosfetElement, 'thresholdVoltage' | 'transconductance' | 'channelLengthModulation'>,
  vgs: number,
  vds: number,
): MosfetOperatingPoint {
  if (vds < 0) {
    const r = mosfetOperatingPoint(fet, vgs - vds, -vds);
    return { id: -r.id, gm: -r.gm, gds: r.gm + r.gds };
  }
  const kp = fet.transconductance;
  const lambda = fet.channelLengthModulation;
  const vov = vgs - fet.thresholdVoltage;
  if (vov <= 0) return { id: 0, gm: 0, gds: 0 };
  const clm = 1 + lambda * vds;
  if (vds < vov) {
    const core = vov * vds - (vds * vds) / 2;
    return {
      id: kp * core * clm,
      gm: kp * vds * clm,
      gds: kp * (vov - vds) * clm + kp * core * lambda,
    };
  }
  const core = (vov * vov) / 2;
  return { id: kp * core * clm, gm: kp * vov * clm, gds: kp * core * lambda };
}

/** A MOSFET's polarity as a sign: +1 for N-channel, −1 for P-channel. */
export const mosfetSign = (fet: Pick<MosfetElement, 'polarity'>): number =>
  fet.polarity === 'pmos' ? -1 : 1;

/** ngspice's DEVfetlim: limits a gate–source voltage step around the threshold. */
export function limitGateVoltage(next: number, previous: number, threshold: number): number {
  const high = Math.abs(2 * (previous - threshold)) + 2;
  const low = high / 2 + 2;
  const on = threshold + 3.5;
  const step = next - previous;
  if (previous >= threshold) {
    if (previous >= on) {
      if (step <= 0) {
        if (next >= on) return -step > low ? previous - low : next;
        return Math.max(next, threshold + 2);
      }
      return step >= high ? previous + high : next;
    }
    return step <= 0 ? Math.max(next, threshold - 0.5) : Math.min(next, threshold + 4);
  }
  if (step <= 0) return -step > high ? previous - high : next;
  const edge = threshold + 0.5;
  if (next <= edge) return step > low ? previous + low : next;
  return edge;
}

/** ngspice's DEVlimvds: limits a drain–source voltage step. */
export function limitDrainVoltage(next: number, previous: number): number {
  if (previous >= 3.5) {
    if (next > previous) return Math.min(next, 3 * previous + 2);
    return next < 3.5 ? Math.max(next, 2) : next;
  }
  return next > previous ? Math.min(next, 4) : Math.max(next, -0.5);
}

/**
 * ngspice's MOSFET voltage limiting (mos1load): in normal mode (vds ≥ 0) the
 * gate–source step is limited around the threshold, then drain–source; in
 * reverse mode the drain acts as the source, so gate–drain is limited instead,
 * then source–drain. Without the reverse branch a high-transconductance
 * MOSFET with its drain pulled below its source (#271) never converges.
 */
export function limitMosfetVoltages(
  proposedGs: number,
  proposedDs: number,
  previousGs: number,
  previousDs: number,
  threshold: number,
): { vgs: number; vds: number } {
  const previousGd = previousGs - previousDs;
  if (previousDs >= 0) {
    const vgs = limitGateVoltage(proposedGs, previousGs, threshold);
    const vds = limitDrainVoltage(vgs - (proposedGs - proposedDs), previousDs);
    return { vgs, vds };
  }
  const vgd = limitGateVoltage(proposedGs - proposedDs, previousGd, threshold);
  const vds = -limitDrainVoltage(-(proposedGs - vgd), -previousDs);
  return { vgs: vgd + vds, vds };
}

/** A BJT's polarity as a sign: +1 for NPN, −1 for PNP. */
export const bjtSign = (bjt: BjtParameters): number => (bjt.polarity === 'pnp' ? -1 : 1);

/** Value of a voltage source at `time` (its sine, if any, starts at 0°). */
export function sourceVoltage(
  element: { readonly voltage: number; readonly sine?: { amplitude: number; frequency: number } },
  time: number,
): number {
  const sine = element.sine;
  return sine
    ? element.voltage + sine.amplitude * Math.sin(2 * Math.PI * sine.frequency * time)
    : element.voltage;
}

/**
 * The junction voltage of a diode with series resistance Rs for a given
 * terminal voltage: solves vj + Rs·i(vj) = v. The root lies between 0 and v,
 * so Newton's method is kept inside that bracket (bisecting when a step would
 * leave it). Solving inside the device, rather than with an extra Node between
 * the resistance and the junction, keeps the junction current exact: a
 * 5e-10 V drop across 0.03 Ω on top of a 4 V Node is below double precision.
 */
export function seriesJunctionVoltage(
  v: number,
  diode: DiodeElement,
  vt: number,
  breakdown: number | undefined,
  guess: number,
): number {
  const rs = diode.seriesResistance;
  let lo = Math.min(0, v);
  let hi = Math.max(0, v);
  let vj = Math.min(hi, Math.max(lo, guess));
  for (let i = 0; i < 200; i += 1) {
    const { current, conductance } = junctionCurrent(vj, diode.saturationCurrent, vt, breakdown);
    const residual = vj + rs * (current + JUNCTION_GMIN * vj) - v;
    if (residual === 0) return vj;
    if (residual > 0) hi = vj;
    else lo = vj;
    let next = vj - residual / (1 + rs * (conductance + JUNCTION_GMIN));
    if (!(next > lo && next < hi)) next = (lo + hi) / 2;
    if (Math.abs(next - vj) <= 1e-15 * Math.max(1, Math.abs(vj))) return next;
    vj = next;
  }
  return vj;
}

/** Cached effective breakdown voltage per diode element value. */
const breakdownCache = new WeakMap<DiodeElement, number | undefined>();

/** The effective breakdown voltage of a diode element (cached; undefined without breakdown). */
export function breakdownOf(state: { readonly element: ElectricalElement }): number | undefined {
  const element = state.element;
  if (element.kind !== 'diode' || element.breakdownVoltage === undefined) return undefined;
  if (!breakdownCache.has(element)) breakdownCache.set(element, effectiveBreakdownVoltage(element));
  return breakdownCache.get(element);
}

/** Copies every element's Newton junction state, to restore after a failed attempt. */
export function saveJunctions(system: MnaSystem): Float64Array {
  const saved = new Float64Array(system.states.length * 2);
  system.states.forEach((s, i) => {
    saved[2 * i] = s.junctionVoltage;
    saved[2 * i + 1] = s.junctionVoltage2;
  });
  return saved;
}

export function restoreJunctions(system: MnaSystem, saved: Float64Array): void {
  system.states.forEach((s, i) => {
    s.junctionVoltage = saved[2 * i]!;
    s.junctionVoltage2 = saved[2 * i + 1]!;
  });
}

/** Element kinds that make the system non-linear (solved by Newton-Raphson). */
export const NONLINEAR_KINDS: ReadonlySet<ElementKind> = new Set(['diode', 'bjt', 'mosfet']);

// ---------------------------------------------------------------------------
// Default stamps
// ---------------------------------------------------------------------------

export const defaultStamps: StampTable = {
  resistor(c, state, ctx) {
    if (state.element.kind !== 'resistor') return;
    const g = state.damage
      ? damagedConductance(state.damage)
      : 1 / Math.max(state.element.resistance, MIN_RESISTANCE);
    stampConductance(ctx, c.a, c.b, g);
  },

  switch(c, state, ctx) {
    const g = state.damage
      ? damagedConductance(state.damage)
      : 1 / (state.closed ? SWITCH_ON_RESISTANCE : SWITCH_OFF_RESISTANCE);
    stampConductance(ctx, c.a, c.b, g);
  },

  voltageSource(c, state, ctx) {
    if (state.element.kind !== 'voltageSource') return;
    const k = c.branch;
    stampBranchIncidence(ctx, c.a, c.b, k);
    // Branch row: V(a) − V(b) − Rs·I = E
    addEntry(ctx, k, c.a, 1);
    addEntry(ctx, k, c.b, -1);
    addEntry(ctx, k, k, -(state.element.seriesResistance ?? 0));
    const waveform = state.element.waveform;
    const voltage = state.ramp
      ? rampValue(state.ramp, ctx.time)
      : waveform
        ? waveformValue(waveform, ctx.time, ctx.side)
        : sourceVoltage(state.element, ctx.time);
    addRhs(ctx, k, voltage * ctx.sourceFactor);
  },

  currentSource(c, state, ctx) {
    if (state.element.kind !== 'currentSource') return;
    stampCurrent(ctx, c.a, c.b, state.element.current * ctx.sourceFactor);
    const gain = state.element.gain ?? 0;
    if (c.control && gain !== 0) {
      // Current from a to b = gain·(V(c0) − V(c1)); dependent, so not scaled by source stepping.
      const [p, n] = c.control;
      addEntry(ctx, c.a, p, gain);
      addEntry(ctx, c.a, n, -gain);
      addEntry(ctx, c.b, p, -gain);
      addEntry(ctx, c.b, n, gain);
    }
  },

  bjt(c, state, ctx) {
    if (state.element.kind !== 'bjt') return;
    const [nc, nb, ne] = c.nodes as [number, number, number];
    if (state.damage) {
      const g = damagedConductance(state.damage);
      stampConductance(ctx, nc, ne, g);
      stampConductance(ctx, nb, ne, g);
      stampConductance(ctx, nb, nc, g);
      return;
    }
    const element = state.element;
    const sign = bjtSign(element);
    const vt = THERMAL_VOLTAGE;
    const vcrit = vt * Math.log(vt / (Math.SQRT2 * element.saturationCurrent));
    const vb = voltageAt(ctx.x, nb);
    const proposedBe = sign * (vb - voltageAt(ctx.x, ne));
    const proposedBc = sign * (vb - voltageAt(ctx.x, nc));
    const vbe = limitJunctionVoltage(proposedBe, state.junctionVoltage, vt, vcrit);
    const vbc = limitJunctionVoltage(proposedBc, state.junctionVoltage2, vt, vcrit);
    if (vbe !== proposedBe || vbc !== proposedBc) ctx.limited = true;
    state.junctionVoltage = vbe;
    state.junctionVoltage2 = vbc;

    const op = bjtOperatingPoint(element, vbe, vbc);
    // Terminal currents (into the device) and their derivatives with respect to
    // the node-voltage differences V(b) − V(e) and V(b) − V(c). The sign cancels in the derivatives.
    const ic = sign * op.ic;
    const ib = sign * op.ib;
    const vbeNodes = sign * vbe;
    const vbcNodes = sign * vbc;
    const rows: readonly [number, number, number, number][] = [
      [nc, ic, op.gcBe, op.gcBc],
      [nb, ib, op.gbBe, op.gbBc],
      [ne, -ic - ib, -op.gcBe - op.gbBe, -op.gcBc - op.gbBc],
    ];
    for (const [row, current, gBe, gBc] of rows) {
      addEntry(ctx, row, nb, gBe + gBc);
      addEntry(ctx, row, ne, -gBe);
      addEntry(ctx, row, nc, -gBc);
      addRhs(ctx, row, -(current - gBe * vbeNodes - gBc * vbcNodes));
    }
  },

  mosfet(c, state, ctx) {
    if (state.element.kind !== 'mosfet') return;
    const [nd, ng, ns] = c.nodes as [number, number, number];
    if (state.damage) {
      const g = damagedConductance(state.damage);
      stampConductance(ctx, nd, ns, g);
      stampConductance(ctx, ng, ns, g);
      stampConductance(ctx, ng, nd, g);
      return;
    }
    const element = state.element;
    const sign = mosfetSign(element);
    const vs = voltageAt(ctx.x, ns);
    const proposedGs = sign * (voltageAt(ctx.x, ng) - vs);
    const proposedDs = sign * (voltageAt(ctx.x, nd) - vs);
    const { vgs, vds } = limitMosfetVoltages(
      proposedGs,
      proposedDs,
      state.junctionVoltage,
      state.junctionVoltage2,
      element.thresholdVoltage,
    );
    if (Math.abs(vgs - proposedGs) > 1e-12 || Math.abs(vds - proposedDs) > 1e-12)
      ctx.limited = true;
    state.junctionVoltage = vgs;
    state.junctionVoltage2 = vds;
    const op = mosfetOperatingPoint(element, vgs, vds);
    // Drain current into the device, linearised in node voltages (the sign cancels in gm, gds).
    const current = sign * op.id;
    const rest = current - op.gm * sign * vgs - op.gds * sign * vds;
    for (const [row, k] of [
      [nd, 1],
      [ns, -1],
    ] as const) {
      addEntry(ctx, row, ng, k * op.gm);
      addEntry(ctx, row, nd, k * op.gds);
      addEntry(ctx, row, ns, -k * (op.gm + op.gds));
      addRhs(ctx, row, -k * rest);
    }
    // gmin across the channel and the gate, so an off device never leaves a Node floating.
    stampConductance(ctx, nd, ns, JUNCTION_GMIN);
    stampConductance(ctx, ng, ns, JUNCTION_GMIN);
  },

  capacitor(c, state, ctx) {
    if (state.element.kind !== 'capacitor') return;
    const k = c.branch;
    const mode = ctx.capacitorMode;
    if (state.damage) {
      // Branch current follows the damaged conductance: I − g·(Va − Vb) = 0.
      const g = damagedConductance(state.damage);
      stampBranchIncidence(ctx, c.a, c.b, k);
      addEntry(ctx, k, k, 1);
      addEntry(ctx, k, c.a, -g);
      addEntry(ctx, k, c.b, g);
      return;
    }
    if (
      mode.type === 'open' ||
      (mode.type === 'initial' && state.element.initialVoltage === 'operatingPoint')
    ) {
      addEntry(ctx, k, k, 1); // I = 0, not connected to the nodes.
      return;
    }
    stampBranchIncidence(ctx, c.a, c.b, k);
    if (mode.type === 'initial') {
      addEntry(ctx, k, c.a, 1);
      addEntry(ctx, k, c.b, -1);
      addRhs(ctx, k, state.capVoltage);
      return;
    }
    const capacitance = state.element.capacitance;
    const trapezoidal = mode.method === 'trapezoidal';
    const geq = ((trapezoidal ? 2 : 1) * capacitance) / mode.step;
    const ieq = -geq * state.capVoltage - (trapezoidal ? state.capCurrent : 0);
    // Branch row: I − geq·(Va − Vb) = ieq
    addEntry(ctx, k, k, 1);
    addEntry(ctx, k, c.a, -geq);
    addEntry(ctx, k, c.b, geq);
    addRhs(ctx, k, ieq);
  },

  inductor(c, state, ctx) {
    if (state.element.kind !== 'inductor') return;
    const k = c.branch;
    const mode = ctx.capacitorMode;
    stampBranchIncidence(ctx, c.a, c.b, k);
    if (state.damage) {
      // Branch current follows the damaged conductance: I − g·(Va − Vb) = 0.
      const g = damagedConductance(state.damage);
      addEntry(ctx, k, k, 1);
      addEntry(ctx, k, c.a, -g);
      addEntry(ctx, k, c.b, g);
      return;
    }
    if (mode.type === 'open') {
      // DC: a short circuit, V(a) − V(b) = 0.
      addEntry(ctx, k, c.a, 1);
      addEntry(ctx, k, c.b, -1);
      return;
    }
    if (mode.type === 'initial') {
      // Current held: I − g·(Va − Vb) = iL, with a tiny g so a Node it alone connects isn't floating.
      addEntry(ctx, k, k, 1);
      addEntry(ctx, k, c.a, -INDUCTOR_HELD_CONDUCTANCE);
      addEntry(ctx, k, c.b, INDUCTOR_HELD_CONDUCTANCE);
      addRhs(ctx, k, state.indCurrent);
      return;
    }
    // Companion model. Backward Euler: V = (L/h)·(I − In).
    // Trapezoidal: V + Vn = (2L/h)·(I − In). The branch row is written in conductance
    // form, I − g·(Va − Vb) = In + g·Vn with g = h/L or h/2L, not divided through by g:
    // an entry of 2L/h grows without bound as the step shrinks (2 × 10⁶ for a motor's
    // 10 mH over 10 ns), and the LU's singularity test is relative to the largest entry,
    // so a Node held only by an open switch would look floating on a very short step.
    const trapezoidal = mode.method === 'trapezoidal';
    const g = mode.step / ((trapezoidal ? 2 : 1) * state.element.inductance);
    addEntry(ctx, k, k, 1);
    addEntry(ctx, k, c.a, -g);
    addEntry(ctx, k, c.b, g);
    addRhs(ctx, k, state.indCurrent + (trapezoidal ? g * state.indVoltage : 0));
  },

  diode(c, state, ctx) {
    if (state.element.kind !== 'diode') return;
    const element = state.element;
    if (state.damage) {
      stampConductance(ctx, c.a, c.b, damagedConductance(state.damage));
      return;
    }

    const vt = diodeThermalVoltage(element.emissionCoefficient);
    const vcrit = vt * Math.log(vt / (Math.SQRT2 * element.saturationCurrent));
    const breakdown = breakdownOf(state);
    const rs = element.seriesResistance;
    const terminal = voltageAt(ctx.x, c.a) - voltageAt(ctx.x, c.b);
    // With series resistance, find the junction voltage the terminal voltage implies.
    const proposed =
      rs > 0
        ? seriesJunctionVoltage(terminal, element, vt, breakdown, state.junctionVoltage)
        : terminal;
    const v = limitDiodeVoltage(proposed, state.junctionVoltage, vt, vcrit, breakdown);
    if (v !== proposed) ctx.limited = true;
    state.junctionVoltage = v;

    const { current, conductance } = junctionCurrent(v, element.saturationCurrent, vt, breakdown);
    const gj = conductance + JUNCTION_GMIN;
    const i = current + JUNCTION_GMIN * v;
    // Junction and series resistance as one two-terminal element, linearised at
    // the terminal voltage that matches the (possibly limited) junction voltage.
    const g = rs > 0 ? gj / (1 + rs * gj) : gj;
    const vTerminal = v + rs * i;
    stampConductance(ctx, c.a, c.b, g);
    stampCurrent(ctx, c.a, c.b, i - g * vTerminal);
  },
};

// ---------------------------------------------------------------------------
// Compiled system
// ---------------------------------------------------------------------------

export class MnaSystem {
  readonly netlist: ElectricalNetlist;
  /** Non-reference Node names in unknown order. */
  readonly nodeNames: readonly string[];
  readonly nodeIndex: ReadonlyMap<string, number>;
  readonly nodeCount: number;
  readonly size: number;
  readonly compiled: readonly CompiledElement[];
  readonly states: readonly ElementState[];
  readonly byId: ReadonlyMap<string, number>;
  readonly nonlinear: boolean;
  readonly stamps: StampTable;
  readonly lu: DenseLu;
  readonly rhs: Float64Array;
  /** Simulated time the next solve is for (time-varying sources read it). */
  time = 0;
  /** Which side of a waveform edge exactly at `time` the next solve sees. */
  side: EdgeSide = 'right';

  constructor(netlist: ElectricalNetlist, stamps: StampTable = defaultStamps) {
    this.netlist = netlist;
    this.stamps = stamps;

    const names: string[] = [];
    const index = new Map<string, number>([[netlist.ground, -1]]);
    const nodeFor = (name: string): number => {
      let i = index.get(name);
      if (i === undefined) {
        i = names.length;
        names.push(name);
        index.set(name, i);
      }
      return i;
    };
    for (const element of netlist.elements) {
      for (const node of element.nodes) nodeFor(node);
      if (element.kind === 'currentSource' && element.control)
        for (const node of element.control) nodeFor(node);
    }
    this.nodeNames = names;
    this.nodeIndex = index;
    this.nodeCount = names.length;

    let next = names.length;
    const compiled: CompiledElement[] = [];
    const states: ElementState[] = [];
    const byId = new Map<string, number>();
    for (const element of netlist.elements) {
      const hasBranch =
        element.kind === 'voltageSource' ||
        element.kind === 'capacitor' ||
        element.kind === 'inductor';
      byId.set(element.id, compiled.length);
      const nodes = element.nodes.map((n) => index.get(n)!);
      const control =
        element.kind === 'currentSource' && element.control
          ? ([index.get(element.control[0])!, index.get(element.control[1])!] as const)
          : null;
      compiled.push({
        element,
        a: nodes[0]!,
        b: nodes[1]!,
        nodes,
        control,
        branch: hasBranch ? next++ : -1,
      });
      states.push({
        junctionVoltage: 0,
        junctionVoltage2: 0,
        capVoltage:
          element.kind === 'capacitor' && typeof element.initialVoltage === 'number'
            ? element.initialVoltage
            : 0,
        capCurrent: 0,
        indCurrent: element.kind === 'inductor' ? (element.initialCurrent ?? 0) : 0,
        indVoltage: 0,
        closed: element.kind === 'switch' ? element.closed : false,
        damage: null,
        element,
      });
    }
    this.size = next;
    this.compiled = compiled;
    this.states = states;
    this.byId = byId;
    this.nonlinear = netlist.elements.some((e) => NONLINEAR_KINDS.has(e.kind));
    this.lu = new DenseLu(this.size);
    this.rhs = new Float64Array(this.size);
  }

  /**
   * Builds and factors the linearised system around iterate `x`, and solves it
   * into `out`. Returns false if the matrix is singular.
   */
  solveLinearised(
    x: Float64Array,
    out: Float64Array,
    options: { sourceFactor: number; capacitorMode: CapacitorMode; gshunt: number },
  ): { ok: boolean; limited: boolean } {
    const { lu, rhs, size } = this;
    lu.matrix.fill(0);
    rhs.fill(0);
    const ctx: StampContext = {
      matrix: lu.matrix,
      rhs,
      size,
      x,
      sourceFactor: options.sourceFactor,
      time: this.time,
      capacitorMode: options.capacitorMode,
      side: this.side,
      limited: false,
    };
    for (let i = 0; i < this.compiled.length; i += 1) {
      const compiled = this.compiled[i]!;
      this.stamps[compiled.element.kind](compiled, this.states[i]!, ctx);
    }
    if (options.gshunt > 0) {
      for (let n = 0; n < this.nodeCount; n += 1) lu.matrix[n * size + n]! += options.gshunt;
    }
    if (!lu.factor()) return { ok: false, limited: ctx.limited };
    out.set(rhs);
    lu.solve(out);
    return { ok: true, limited: ctx.limited };
  }

  voltage(x: Float64Array, node: string): number {
    const i = this.nodeIndex.get(node);
    return i === undefined || i < 0 ? 0 : x[i]!;
  }

  /**
   * Whether the circuit's structure makes the MNA matrix singular whatever the
   * element values: a Node with no path to the reference, or a loop of ideal
   * voltage sources (capacitors held at their initial voltage count as sources).
   */
  structurallySingular(capacitorMode: CapacitorMode): boolean {
    if (
      this.floatingNodes({ capacitorsConduct: capacitorMode.type !== 'open' }).isolated.length > 0
    )
      return true;
    const n = this.nodeCount;
    const parent = Array.from({ length: n + 1 }, (_, i) => i);
    const find = (i: number): number => {
      while (parent[i] !== i) i = parent[i] = parent[parent[i]!]!;
      return i;
    };
    for (const c of this.compiled) {
      const e = c.element;
      const idealSource =
        (e.kind === 'voltageSource' && !e.seriesResistance) ||
        (e.kind === 'inductor' && capacitorMode.type === 'open') ||
        (e.kind === 'capacitor' &&
          capacitorMode.type === 'initial' &&
          e.initialVoltage !== 'operatingPoint');
      if (!idealSource) continue;
      const ra = find(c.a < 0 ? n : c.a);
      const rb = find(c.b < 0 ? n : c.b);
      if (ra === rb) return true;
      parent[ra] = rb;
    }
    return false;
  }

  /**
   * Nodes that are 'floating': attached to fewer than two element terminals, or
   * with no path to the reference Node through elements that conduct at DC.
   */
  floatingNodes(options: { capacitorsConduct: boolean }): {
    dangling: string[];
    isolated: string[];
  } {
    const count = new Map<string, number>();
    for (const element of this.netlist.elements) {
      for (const node of element.nodes) count.set(node, (count.get(node) ?? 0) + 1);
    }
    const dangling = this.nodeNames.filter((name) => (count.get(name) ?? 0) < 2).sort();

    // Union-find over DC-conducting elements; reference Node is index n.
    const n = this.nodeCount;
    const parent = Array.from({ length: n + 1 }, (_, i) => i);
    const find = (i: number): number => {
      while (parent[i] !== i) i = parent[i] = parent[parent[i]!]!;
      return i;
    };
    const join = (a: number, b: number) => {
      parent[find(a < 0 ? n : a)] = find(b < 0 ? n : b);
    };
    for (const c of this.compiled) {
      const kind = c.element.kind;
      if (kind === 'currentSource') continue;
      if (kind === 'capacitor' && !options.capacitorsConduct) continue;
      for (const node of c.nodes) join(c.nodes[0]!, node);
    }
    const root = find(n);
    const isolated = this.nodeNames.filter((_, i) => find(i) !== root).sort();
    return { dangling, isolated };
  }
}
