import type { LibrarySchematic } from './library';
import type { ComponentDefinition, PinDefinition } from './types';

/**
 * Discrete MOSFETs and JFETs (#271): the small-signal 2N7000 and BS170, the
 * logic-level IRLZ44N, the standard IRF540N, the P-channel IRF9540, the
 * AO3400 on a breakout, and the J201 and 2N5457 junction FETs. Generic
 * look-alikes of the real parts, with their datasheet pinouts and ratings.
 *
 * Each MOSFET is the MOSFET primitive (SPICE Level 1) with its threshold, a
 * transconductance and series resistance that give its datasheet
 * on-resistance at each gate drive, its body diode, its input capacitance
 * C_iss from gate to source, and a gate that drifts on by itself when nothing
 * drives it. Each JFET is the JFET primitive, set by I_DSS and pinch-off.
 *
 * Over drain current, drain–source voltage or power, and a gate–source
 * voltage past its ±rating, are Faults.
 */

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

const pin = (id: string, name: string, nameKey: string, x: number): PinDefinition => ({
  id,
  name,
  nameKey,
  offset: { x, z: 0 },
});

const GATE = (x: number) => pin('gate', 'G', 'pin.gate', x);
const DRAIN = (x: number) => pin('drain', 'D', 'pin.drain', x);
const SOURCE = (x: number) => pin('source', 'S', 'pin.source', x);

/** How long a floating gate takes to drift on (s): visible within a Run. */
export const GATE_DRIFT_TIME = 2;

/** One MOSFET's datasheet numbers, reduced to what the primitive takes. */
export interface MosfetSpec {
  readonly id: string;
  readonly key: string;
  readonly label: string;
  readonly polarity: 'nmos' | 'pmos';
  /** |V_GS(th)| (V), a typical value. */
  readonly threshold: number;
  /** KP (A/V²): with `seriesResistance`, the datasheet R_DS(on) at each gate drive. */
  readonly transconductance: number;
  /** The R_DS(on) floor (Ω). */
  readonly seriesResistance: number;
  readonly channelLengthModulation: number;
  /** Body diode saturation current (A). */
  readonly bodyDiode: number;
  /** C_iss (F). */
  readonly gateCapacitance: number;
  /** Continuous drain current (A). */
  readonly maxCurrent: number;
  /** V_DS (V). */
  readonly maxVoltage: number;
  /** ±V_GS (V). */
  readonly maxGateVoltage: number;
  /** Power it takes without a heatsink, in free air (W). */
  readonly maxPower: number;
  readonly geometry: 'to92Discrete' | 'to220Power' | 'sot23Breakout';
  /** Pin ids left to right, looking at the marked face with the legs down. */
  readonly pinout: readonly ('gate' | 'drain' | 'source')[];
}

export const MOSFET_SPECS: readonly MosfetSpec[] = [
  {
    // 2N7000: V_GS(th) 0.8–3 V, R_DS(on) 1.2 Ω at 10 V, 200 mA, 60 V, ±20 V, 400 mW, C_iss 20 pF.
    id: '2n7000-mosfet',
    key: 'mosfet2n7000',
    label: '2N7000',
    polarity: 'nmos',
    threshold: 2.1,
    transconductance: 0.27,
    seriesResistance: 0.75,
    channelLengthModulation: 0.02,
    bodyDiode: 1e-12,
    gateCapacitance: 20e-12,
    maxCurrent: 0.2,
    maxVoltage: 60,
    maxGateVoltage: 20,
    maxPower: 0.4,
    geometry: 'to92Discrete',
    pinout: ['source', 'gate', 'drain'],
  },
  {
    // BS170: the same die as the 2N7000 for 500 mA and 830 mW, legs the other way round.
    id: 'bs170-mosfet',
    key: 'bs170',
    label: 'BS170',
    polarity: 'nmos',
    threshold: 2.1,
    transconductance: 0.27,
    seriesResistance: 0.75,
    channelLengthModulation: 0.02,
    bodyDiode: 1e-12,
    gateCapacitance: 24e-12,
    maxCurrent: 0.5,
    maxVoltage: 60,
    maxGateVoltage: 20,
    maxPower: 0.83,
    geometry: 'to92Discrete',
    pinout: ['drain', 'gate', 'source'],
  },
  {
    // IRLZ44N: logic level, V_GS(th) 1–2 V, 22 mΩ at 10 V, 25 mΩ at 5 V, 35 mΩ at 4 V; 47 A, 55 V, ±16 V.
    id: 'irlz44n-mosfet',
    key: 'irlz44n',
    label: 'IRLZ44N',
    polarity: 'nmos',
    threshold: 1.5,
    transconductance: 28.6,
    seriesResistance: 0.015,
    channelLengthModulation: 0,
    bodyDiode: 1e-11,
    gateCapacitance: 1.7e-9,
    maxCurrent: 47,
    maxVoltage: 55,
    maxGateVoltage: 16,
    maxPower: 2,
    geometry: 'to220Power',
    pinout: ['gate', 'drain', 'source'],
  },
  {
    // IRF540N: standard gate, V_GS(th) 2–4 V, 44 mΩ only at 10 V; 33 A, 100 V, ±20 V. Barely on from 3.3 V.
    id: 'irf540n-mosfet',
    key: 'irf540n',
    label: 'IRF540N',
    polarity: 'nmos',
    threshold: 3,
    transconductance: 5.95,
    seriesResistance: 0.02,
    channelLengthModulation: 0,
    bodyDiode: 1e-11,
    gateCapacitance: 1.96e-9,
    maxCurrent: 33,
    maxVoltage: 100,
    maxGateVoltage: 20,
    maxPower: 2,
    geometry: 'to220Power',
    pinout: ['gate', 'drain', 'source'],
  },
  {
    // IRF9540: P-channel, V_GS(th) −2 to −4 V, 0.2 Ω at −10 V; −19 A, −100 V, ±20 V.
    id: 'irf9540-mosfet',
    key: 'irf9540',
    label: 'IRF9540',
    polarity: 'pmos',
    threshold: 3,
    transconductance: 1.43,
    seriesResistance: 0.1,
    channelLengthModulation: 0,
    bodyDiode: 1e-11,
    gateCapacitance: 1.4e-9,
    maxCurrent: 19,
    maxVoltage: 100,
    maxGateVoltage: 20,
    maxPower: 2,
    geometry: 'to220Power',
    pinout: ['gate', 'drain', 'source'],
  },
  {
    // AO3400: V_GS(th) 0.65–1.45 V, 32 mΩ at 4.5 V, 48 mΩ at 2.5 V; 5.8 A, 30 V, ±12 V, 1.4 W.
    id: 'ao3400-breakout',
    key: 'ao3400',
    label: 'A09T',
    polarity: 'nmos',
    threshold: 1.05,
    transconductance: 24,
    seriesResistance: 0.02,
    channelLengthModulation: 0,
    bodyDiode: 1e-11,
    gateCapacitance: 0.63e-9,
    maxCurrent: 5.8,
    maxVoltage: 30,
    maxGateVoltage: 12,
    maxPower: 1.4,
    geometry: 'sot23Breakout',
    // SOT-23 pin 1 gate, 2 source, 3 drain, brought out in order on the header.
    pinout: ['gate', 'source', 'drain'],
  },
];

const PIN_FOR = { gate: GATE, drain: DRAIN, source: SOURCE } as const;

export function mosfet(spec: MosfetSpec): ComponentDefinition {
  return {
    id: spec.id,
    ...names(spec.key),
    category: 'semiconductor',
    group: 'semiconductors',
    geometry: {
      kind: spec.geometry,
      params: { label: spec.label, ...(spec.geometry === 'to220Power' && { tab: 'drain' }) },
    },
    pins: spec.pinout.map((p, i) => PIN_FOR[p](i)),
    settings: {},
    electrical: [
      {
        id: 'm',
        kind: 'mosfet',
        terminals: ['drain', 'gate', 'source'],
        polarity: spec.polarity,
        thresholdVoltage: spec.threshold,
        transconductance: spec.transconductance,
        channelLengthModulation: spec.channelLengthModulation,
        bodyDiode: spec.bodyDiode,
        seriesResistance: spec.seriesResistance,
        gateCapacitance: spec.gateCapacitance,
        gateDriftTime: GATE_DRIFT_TIME,
      },
    ],
    ratings: {
      maxCurrent: spec.maxCurrent,
      maxVoltage: spec.maxVoltage,
      maxPower: spec.maxPower,
      ratedPrimitive: 'm',
      supplies: [
        {
          pin: 'gate',
          reference: 'source',
          max: spec.maxGateVoltage,
          maxReverse: spec.maxGateVoltage,
          nameKey: 'channel.gateSource',
        },
      ],
      whenDamaged: 'short',
    },
  };
}

/** One JFET's datasheet numbers. */
export interface JfetSpec {
  readonly id: string;
  readonly key: string;
  readonly label: string;
  /** I_DSS (A), a typical value. */
  readonly idss: number;
  /** |V_GS(off)| (V), a typical value. */
  readonly pinchOff: number;
  readonly channelLengthModulation: number;
  /** V_DS and reverse V_GS (V). */
  readonly maxVoltage: number;
  readonly maxPower: number;
  readonly pinout: readonly ('gate' | 'drain' | 'source')[];
}

export const JFET_SPECS: readonly JfetSpec[] = [
  {
    // J201: I_DSS 0.2–1 mA, V_GS(off) −0.3 to −1.5 V; 40 V, 350 mW. Legs D S G.
    id: 'j201-jfet',
    key: 'j201',
    label: 'J201',
    idss: 0.6e-3,
    pinchOff: 0.8,
    channelLengthModulation: 0.01,
    maxVoltage: 40,
    maxPower: 0.35,
    pinout: ['drain', 'source', 'gate'],
  },
  {
    // 2N5457: I_DSS 1–5 mA, V_GS(off) −0.5 to −6 V; 25 V, 310 mW. Legs D S G.
    id: '2n5457-jfet',
    key: 'jfet2n5457',
    label: '2N5457',
    idss: 3e-3,
    pinchOff: 1.8,
    channelLengthModulation: 0.01,
    maxVoltage: 25,
    maxPower: 0.31,
    pinout: ['drain', 'source', 'gate'],
  },
];

export function jfet(spec: JfetSpec): ComponentDefinition {
  return {
    id: spec.id,
    ...names(spec.key),
    category: 'semiconductor',
    group: 'semiconductors',
    geometry: { kind: 'to92Discrete', params: { label: spec.label } },
    pins: spec.pinout.map((p, i) => PIN_FOR[p](i)),
    settings: {},
    electrical: [
      {
        id: 'j',
        kind: 'jfet',
        terminals: ['drain', 'gate', 'source'],
        saturationCurrent: spec.idss,
        pinchOffVoltage: spec.pinchOff,
        channelLengthModulation: spec.channelLengthModulation,
      },
    ],
    ratings: {
      // A JFET's drain current can't go far past I_DSS; the gate's forward current is limited too.
      maxCurrent: 0.05,
      maxVoltage: spec.maxVoltage,
      maxPower: spec.maxPower,
      ratedPrimitive: 'j',
      supplies: [
        // The gate taken more than its rating below the source breaks its junction down.
        {
          pin: 'source',
          reference: 'gate',
          max: spec.maxVoltage,
          nameKey: 'channel.gateSource',
        },
      ],
      whenDamaged: 'open',
    },
  };
}

export const fetComponents: readonly ComponentDefinition[] = [
  ...MOSFET_SPECS.map(mosfet),
  ...JFET_SPECS.map(jfet),
];

/** The MOSFET Family (#264): close variants a Family Step accepts any of. */
export const MOSFET_FAMILY: readonly string[] = MOSFET_SPECS.filter(
  (s) => s.polarity === 'nmos',
).map((s) => s.id);
/** Every MOSFET, the P-channel IRF9540 too. */
export const ALL_MOSFETS: readonly string[] = MOSFET_SPECS.map((s) => s.id);
/** The JFET Family (#264). */
export const JFET_FAMILY: readonly string[] = JFET_SPECS.map((s) => s.id);

export const FET_SCHEMATIC: Readonly<Record<string, LibrarySchematic>> = Object.fromEntries([
  ...MOSFET_SPECS.map((s) => [s.id, { symbol: s.polarity, prefix: 'Q' }] as const),
  ...JFET_SPECS.map((s) => [s.id, { symbol: 'njfet', prefix: 'Q' }] as const),
]);
