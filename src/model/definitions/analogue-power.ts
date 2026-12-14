import {
  LED_EMISSION_COEFFICIENT,
  LED_SATURATION_CURRENT,
  LED_SERIES_RESISTANCE,
  type LedColour,
} from './components';
import { names, pin } from './extras';
import { dipPins } from './logic-sensors';
import type {
  ComponentDefinition,
  DigitalBlockPrimitive,
  Param,
  PinDefinition,
  PrimitiveDefinition,
} from './types';

/**
 * Analogue and power chips (#276) and power modules (#246), built from the
 * closed primitive set (ADR-0005) like every other part:
 *
 * - **Linear regulators** (LM317, LM337, 7905, 7912, MCP1700) share one
 *   macro-model: a reference above (or, for the negative ones, below) the
 *   reference Pin (ADJ or GND), a clamped error amplifier driving the base of
 *   a pass transistor, a sense resistor and a transistor that steals the base
 *   drive at the current limit, a base clamp a little below the input (the
 *   dropout), and a `thermalLimit` block that follows the die temperature and
 *   shuts the regulator down when it is too hot. So an LM317's output is
 *   1.25 V × (1 + R2/R1) plus its 50 µA ADJ current through R2.
 * - **TL431**: a 2.495 V reference, an error amplifier and a sink transistor
 *   from cathode to anode.
 * - **ICL7660**: the charge pump averaged: −V+ behind about 55 Ω, drawing from
 *   V+ the current it gives.
 * - **Audio amplifiers** (PAM8403 module, TDA2030) are op-amp stages with a
 *   strong output; the speaker on their output plays through the shared,
 *   muted-by-default audio context like any other speaker (ADR-0042).
 * - **LM3914, NE567, CD4046, XR2206**: their dividers, references, mirrors
 *   and timing currents are primitives; their comparators' decisions are
 *   digital blocks (`src/sim/analogue-power.ts`).
 * - **DC-DC modules** (MT3608 boost, LM2596 buck) are averaged converters
 *   (ADR-0069): an output source at the trimmer's setpoint behind an enabling
 *   switch, and an input current that balances the power with the
 *   efficiency. No switching ripple.
 * - **TP4056 charger**: a linear constant-current, constant-voltage charger
 *   (the regulator macro at 4.2 V with its current limit set by the program
 *   resistor), with its charge LEDs and the cell protection on OUT.
 * - **MB102**: a breadboard power module standing on the rails, with a USB or
 *   barrel input, a power switch, two AMS1117-style regulators and a
 *   5 V / 3.3 V / off jumper for each pair of rails.
 */

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const led = (
  id: string,
  anode: string,
  cathode: string,
  colour: LedColour,
): PrimitiveDefinition => ({
  id,
  kind: 'diode',
  terminals: [anode, cathode],
  saturationCurrent: LED_SATURATION_CURRENT[colour],
  emissionCoefficient: LED_EMISSION_COEFFICIENT,
  seriesResistance: LED_SERIES_RESISTANCE,
});

const diode = (
  id: string,
  anode: string,
  cathode: string,
  saturationCurrent = 1e-14,
  breakdownVoltage?: number,
  seriesResistance = 0,
): PrimitiveDefinition => ({
  id,
  kind: 'diode',
  terminals: [anode, cathode],
  saturationCurrent,
  emissionCoefficient: 1,
  seriesResistance,
  ...(breakdownVoltage !== undefined && { breakdownVoltage }),
});

const res = (id: string, a: string, b: string, resistance: Param): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

/** A voltage-controlled current source: `gain × (V(c+) − V(c−))` from `from` into `to`. */
const vccs = (
  id: string,
  from: string,
  to: string,
  control: readonly [string, string],
  gain: Param,
): PrimitiveDefinition => ({
  id,
  kind: 'currentSource',
  terminals: [from, to],
  current: 0,
  control: { terminals: control, gain },
});

const block = (
  id: string,
  logic: DigitalBlockPrimitive['logic'],
  power: { vcc: string; gnd: string },
  inputs: DigitalBlockPrimitive['inputs'],
  outputs: DigitalBlockPrimitive['outputs'],
  params: Readonly<Record<string, Param>> = {},
  outputResistance = 50,
): DigitalBlockPrimitive => ({
  id,
  kind: 'digitalBlock',
  logic,
  inputs,
  outputs,
  power,
  propagationDelay: 1e-7,
  outputResistance,
  params,
});

// ---------------------------------------------------------------------------
// Linear regulators
// ---------------------------------------------------------------------------

/** Error amplifier transconductance into 1 kΩ: ×20 before its ±0.6 V clamp. */
const ERROR_GAIN = 0.02;

export interface RegulatorModel {
  /**
   * 'positive' and 'negative': an emitter-follower pass transistor (NPN, or
   * PNP mirrored for a negative regulator), so the dropout is about two base–
   * emitter drops. 'ldo': a positive regulator with a PNP pass transistor from
   * the input, whose dropout is its saturation voltage.
   */
  readonly polarity: 'positive' | 'negative' | 'ldo';
  /** Terminals: the input, the output and the reference Pin (ADJ or GND). */
  readonly input: string;
  readonly output: string;
  readonly ref: string;
  /** Reference magnitude above (below, negative) the reference Pin (V). */
  readonly vref: Param;
  /** Quiescent (or ADJ) current from the input to the reference Pin, as a resistance (Ω). */
  readonly quiescent: Param;
  /** Sense resistor (Ω): the current limit is about 0.6 V (follower) or 0.15 V (LDO) across it. */
  readonly sense: Param;
  /** Follower only: the base can't rise above the input less this (V), which sets the dropout. */
  readonly shift?: number;
  /** Largest base drive (A). */
  readonly maxDrive: number;
  /** A fixed regulator's internal divider: a small load from the output to the reference Pin (Ω). */
  readonly bleed?: number;
  /** Thermal resistance, junction to air (°C/W), and how fast the die warms (s); omitted: no thermal model. */
  readonly thermal?: { readonly rth: number; readonly tau: number };
}

/**
 * A linear regulator's macro-model (see the file comment). The reference is a
 * Norton source so the thermal shutdown (or a charger's control) can pull it
 * to the reference Pin. The error amplifier's clamped output drives the pass
 * transistor's base through a driver transistor powered from the input, so a
 * regulator with nothing on its input gives nothing out. The primitives of the
 * negative version are those of the positive one mirrored: diodes, constant
 * currents and voltage sources reversed, PNP for NPN. Exported for the TP4056
 * charger and the MB102's regulators, which are the same circuit.
 */
export function linearRegulator(m: RegulatorModel): PrimitiveDefinition[] {
  const neg = m.polarity === 'negative';
  const ldo = m.polarity === 'ldo';
  const { input, output, ref } = m;
  const d = (id: string, a: string, c: string) => (neg ? diode(id, c, a) : diode(id, a, c));
  const v = (id: string, plus: string, minus: string, volts: Param): PrimitiveDefinition => ({
    id,
    kind: 'voltageSource',
    terminals: neg ? [minus, plus] : [plus, minus],
    voltage: volts,
  });
  const bjt = (
    id: string,
    c: string,
    b: string,
    e: string,
    type: 'npn' | 'pnp',
    forwardBeta = 200,
  ): PrimitiveDefinition => ({
    id,
    kind: 'bjt',
    terminals: [c, b, e],
    polarity: neg ? (type === 'npn' ? 'pnp' : 'npn') : type,
    saturationCurrent: 1e-14,
    forwardBeta,
    reverseBeta: 1,
  });
  // The error amplifier's output is referred to the output (follower) or the reference Pin (LDO).
  const errorRef = ldo ? ref : output;
  const elements: PrimitiveDefinition[] = [
    {
      id: 'iref',
      kind: 'currentSource',
      terminals: neg ? ['#ref', ref] : [ref, '#ref'],
      current: { quotient: [m.vref, 1000] },
    },
    res('rref', '#ref', ref, 1000),
    res('iq', input, ref, m.quiescent),
    vccs('gerr', errorRef, '#s', ['#ref', output], ERROR_GAIN),
    res('rerr', '#s', errorRef, 1000),
    d('dhi', '#s', errorRef),
    d('dlo', errorRef, '#s'),
  ];
  if (ldo) {
    // PNP pass from the input; the driver pulls its base down towards the reference Pin.
    elements.push(
      v('vsd', '#sd', '#s', 0.6),
      bjt('qdrv', '#b', '#sd', '#x', 'npn', 300),
      res('rdrv', '#x', ref, 0.55 / m.maxDrive),
      res('boff', input, '#b', 1e6),
      res('rsense', input, '#e', m.sense),
      bjt('pass', output, '#b', '#e', 'pnp'),
      // The current limit: about 0.15 V across the sense resistor turns the limiter on.
      v('vlim', '#le', input, 0.45),
      bjt('limit', '#b', '#e', '#le', 'pnp'),
    );
  } else {
    // Emitter follower; the driver is powered from the input.
    elements.push(
      v('vsd', '#sv', '#s', 1.55),
      // A little base resistance, so a reversed supply can't forward-bias the driver from a source.
      res('rsd', '#sv', '#sd', 100),
      bjt('qdrv', input, '#sd', '#x', 'npn', 300),
      res('rdrv', '#x', '#b', 0.3 / m.maxDrive),
      res('boff', '#b', output, 1e6),
      bjt('pass', input, '#b', '#e', 'npn'),
      res('rsense', '#e', output, m.sense),
      bjt('limit', '#b', '#e', output, 'npn'),
      // The base can't rise above the input less `shift` (the dropout).
      v('vcap', input, '#cap', m.shift ?? 1),
      d('dcap', '#b', '#cap'),
    );
  }
  // The pass transistor's junctions conduct when OUT is driven above IN: a reversed supply.
  elements.push(
    neg
      ? diode('reverse', input, output, 1e-12, undefined, 1)
      : diode('reverse', output, input, 1e-12, undefined, 1),
  );
  if (m.bleed !== undefined) elements.push(res('bleed', output, ref, m.bleed));
  if (m.thermal)
    elements.push(
      block(
        'thermal',
        'thermalLimit',
        neg ? { vcc: ref, gnd: input } : { vcc: input, gnd: ref },
        {
          in: { terminal: input },
          out: { terminal: output },
          sa: { terminal: ldo ? input : '#e' },
          sb: { terminal: ldo ? '#e' : output },
        },
        { kill: { terminal: '#ref' } },
        {
          rs: m.sense,
          rth: m.thermal.rth,
          tau: m.thermal.tau,
          killHigh: neg ? 1 : 0,
        },
        1,
      ),
    );
  return elements;
}

/** TO-220 regulators: free-air thermal resistance and warm-up time. */
const TO220 = { rth: 50, tau: 20 } as const;
const TO92 = { rth: 130, tau: 8 } as const;

const adjPin = (x: number) => pin('adj', 'ADJ', 'pin.mcu.labelled', x);
const inPin = (x: number) => pin('input', 'IN', 'pin.regulatorInput', x);
const outPin = (x: number) => pin('output', 'OUT', 'pin.output', x);
const gndPin = (x: number) => pin('ground', 'GND', 'pin.ground', x);

/** LM317 (TO-220: ADJ, OUT, IN): 1.25 V from OUT to ADJ, set by R1 and R2. */
export const LM317 = { vref: 1.25, adjCurrent: 50e-6, sense: 0.3 } as const;

export const regulatorLm317: ComponentDefinition = {
  id: 'regulator-lm317',
  ...names('regulatorLm317'),
  category: 'ic',
  group: 'power',
  geometry: { kind: 'to220', params: { label: 'LM317T' } },
  pins: [adjPin(0), outPin(1), inPin(2)],
  settings: {},
  electrical: linearRegulator({
    polarity: 'positive',
    input: 'input',
    output: 'output',
    ref: 'adj',
    vref: LM317.vref,
    // About 50 µA from IN to ADJ.
    quiescent: 200e3,
    sense: LM317.sense,
    shift: 1.2,
    maxDrive: 0.03,
    thermal: TO220,
  }),
  ratings: {
    supplies: [
      { pin: 'input', reference: 'output', max: 40, maxReverse: 2, nameKey: 'channel.input' },
    ],
    whenDamaged: 'open',
    ratedPrimitive: 'pass',
  },
};

/** LM337 (TO-220: ADJ, IN, OUT): −1.25 V from OUT to ADJ. */
export const regulatorLm337: ComponentDefinition = {
  id: 'regulator-lm337',
  ...names('regulatorLm337'),
  category: 'ic',
  group: 'power',
  geometry: { kind: 'to220', params: { label: 'LM337T' } },
  pins: [adjPin(0), inPin(1), outPin(2)],
  settings: {},
  electrical: linearRegulator({
    polarity: 'negative',
    input: 'input',
    output: 'output',
    ref: 'adj',
    vref: LM317.vref,
    quiescent: 150e3,
    sense: LM317.sense,
    shift: 1.2,
    maxDrive: 0.03,
    thermal: TO220,
  }),
  ratings: {
    supplies: [
      { pin: 'output', reference: 'input', max: 40, maxReverse: 2, nameKey: 'channel.input' },
    ],
    whenDamaged: 'open',
    ratedPrimitive: 'pass',
  },
};

/** 79xx negative regulators (TO-220: GND, IN, OUT). */
function negativeRegulator(id: string, key: string, volts: number, label: string) {
  const def: ComponentDefinition = {
    id,
    ...names(key),
    category: 'ic',
    group: 'power',
    geometry: { kind: 'to220', params: { label } },
    pins: [gndPin(0), inPin(1), outPin(2)],
    settings: {},
    electrical: linearRegulator({
      polarity: 'negative',
      input: 'input',
      output: 'output',
      ref: 'ground',
      vref: volts,
      // About 3 mA from GND.
      quiescent: 5e3,
      sense: 0.3,
      shift: 1.1,
      maxDrive: 0.03,
      bleed: 3e3,
      thermal: TO220,
    }),
    ratings: {
      supplies: [
        { pin: 'ground', reference: 'input', max: 35, maxReverse: 0.5, nameKey: 'channel.input' },
      ],
      whenDamaged: 'open',
      ratedPrimitive: 'pass',
    },
  };
  return def;
}

export const regulator7905 = negativeRegulator('regulator-7905', 'regulator7905', 5, '7905');
export const regulator7912 = negativeRegulator('regulator-7912', 'regulator7912', 12, '7912');

/** MCP1700 output voltages (the part number's suffix: MCP1700-3302 is 3.3 V). */
export const MCP1700_VOLTAGES = [1.2, 1.8, 2.5, 2.8, 3, 3.3, 5] as const;

/** MCP1700 (TO-92: GND, VIN, VOUT): a 250 mA LDO, 178 mV dropout, 6 V at most. */
export const regulatorMcp1700: ComponentDefinition = {
  id: 'regulator-mcp1700',
  ...names('regulatorMcp1700'),
  category: 'ic',
  group: 'power',
  geometry: { kind: 'to92', params: { label: '1700' } },
  pins: [
    gndPin(0),
    pin('vin', 'VIN', 'pin.regulatorInput', 1),
    pin('vout', 'VOUT', 'pin.output', 2),
  ],
  settings: {
    outputVoltage: {
      type: 'number',
      unit: 'V',
      default: 3.3,
      min: 1.2,
      max: 5,
      allowed: MCP1700_VOLTAGES,
    },
  },
  electrical: linearRegulator({
    polarity: 'ldo',
    input: 'vin',
    output: 'vout',
    ref: 'ground',
    vref: { setting: 'outputVoltage' },
    // 1.6 µA quiescent.
    quiescent: 2e6,
    // About a 0.45 A short-circuit limit.
    sense: 0.6,
    maxDrive: 0.004,
    bleed: 10e3,
    thermal: TO92,
  }),
  ratings: {
    supplies: [
      { pin: 'vin', reference: 'ground', max: 6, maxReverse: 0.3, nameKey: 'channel.input' },
    ],
    whenDamaged: 'open',
    ratedPrimitive: 'pass',
  },
};

// ---------------------------------------------------------------------------
// TL431 shunt reference
// ---------------------------------------------------------------------------

export const TL431 = { vref: 2.495, maxCurrent: 0.1, maxVoltage: 37 } as const;

/** TL431 (TO-92: REF, ANODE, CATHODE): sinks whatever keeps REF at 2.495 V above ANODE. */
export const tl431Reference: ComponentDefinition = {
  id: 'tl431-reference',
  ...names('tl431Reference'),
  category: 'ic',
  group: 'power',
  geometry: { kind: 'to92', params: { label: 'TL431' } },
  pins: [
    pin('ref', 'REF', 'pin.mcu.labelled', 0),
    pin('anode', 'A', 'pin.anode', 1),
    pin('cathode', 'K', 'pin.cathode', 2),
  ],
  settings: {},
  electrical: [
    { id: 'vref', kind: 'voltageSource', terminals: ['#r', 'anode'], voltage: TL431.vref },
    // REF input current: about 2 µA.
    res('rin', 'ref', 'anode', 1.2e6),
    vccs('gerr', 'anode', '#s', ['ref', '#r'], 0.05),
    res('rerr', '#s', 'anode', 1000),
    diode('dhi', '#s', 'anode'),
    diode('dlo', 'anode', '#s'),
    vccs('drive', 'cathode', '#b', ['#s', 'anode'], 0.02),
    res('boff', '#b', 'anode', 10e3),
    diode('dbase', 'anode', '#b'),
    {
      id: 'sink',
      kind: 'bjt',
      terminals: ['cathode', '#b', 'anode'],
      polarity: 'npn',
      saturationCurrent: 1e-14,
      forwardBeta: 200,
      reverseBeta: 1,
    },
    // Its own bias current, and the diode from anode to cathode every TL431 has.
    res('bias', 'cathode', 'anode', 20e3),
    {
      id: 'body',
      kind: 'diode',
      terminals: ['anode', 'cathode'],
      saturationCurrent: 1e-12,
      emissionCoefficient: 1,
      seriesResistance: 0.5,
    },
  ],
  ratings: {
    maxCurrent: TL431.maxCurrent,
    ratedChannels: [
      { primitive: 'sink', nameKey: 'channel.output' },
      { primitive: 'body', nameKey: 'channel.input' },
    ],
    maxVoltage: TL431.maxVoltage,
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// ICL7660 charge-pump inverter
// ---------------------------------------------------------------------------

/** Output resistance with the usual 10 µF pump and reservoir capacitors (Ω). */
export const ICL7660 = { outputResistance: 55, maxSupply: 10.5 } as const;

/** ICL7660 (DIP-8): VOUT is −V+ behind 55 Ω; V+ gives the current VOUT draws. */
export const icl7660Inverter: ComponentDefinition = {
  id: 'icl7660-inverter',
  ...names('icl7660Inverter'),
  category: 'ic',
  group: 'power',
  geometry: { kind: 'dip', params: { pins: 8, label: 'ICL7660' } },
  pins: dipPins(['NC', 'CAP+', 'GND', 'CAP−', 'VOUT', 'LV', 'OSC', 'V+'], new Set([1, 2, 4, 6, 7])),
  settings: {},
  electrical: [
    { id: 'quiescent', kind: 'resistor', terminals: ['8', '3'], resistance: 30e3 },
    // The pump, averaged: a Norton source of −V+ / Rout behind Rout.
    vccs('pump', '#o', '3', ['8', '3'], 1 / ICL7660.outputResistance),
    res('rout', '#o', '3', ICL7660.outputResistance),
    res('sense', '5', '#o', 1),
    // The input gives the output's current.
    vccs('draw', '8', '3', ['5', '#o'], 1),
    // The pump capacitor's Pins, the oscillator and the low-voltage Pin: high impedance here.
    res('cp', '2', '3', 10e6),
    res('cn', '4', '3', 10e6),
    res('lv', '6', '3', 10e6),
    res('osc', '7', '3', 10e6),
    res('nc', '1', '3', 10e6),
  ],
  ratings: {
    supplies: [
      {
        pin: '8',
        reference: '3',
        max: ICL7660.maxSupply,
        maxReverse: 0.3,
        nameKey: 'channel.supply',
      },
    ],
    whenDamaged: 'open',
    ratedPrimitive: 'quiescent',
  },
};

// ---------------------------------------------------------------------------
// Audio power amplifiers
// ---------------------------------------------------------------------------

/**
 * A power op-amp stage: the op-amp macro-model (ics.ts) with its output
 * clamps `clamp` V inside the rails (less a diode drop) and a strong output.
 */
function powerAmpChannel(
  n: string,
  p: { inp: string; inm: string; out: string; vpos: string; vneg: string },
  clamp: number,
  outputResistance: number,
): PrimitiveDefinition[] {
  return [
    res(`rinp${n}`, p.inp, p.vneg, 5e6),
    res(`rinm${n}`, p.inm, p.vneg, 5e6),
    vccs(`gin${n}`, p.vneg, `#s${n}`, [p.inp, p.inm], 1e-2),
    res(`rs${n}`, `#s${n}`, p.vneg, 1e3),
    diode(`ds1${n}`, `#s${n}`, p.vneg),
    diode(`ds2${n}`, p.vneg, `#s${n}`),
    vccs(`gain${n}`, p.vneg, `#g${n}`, [`#s${n}`, p.vneg], 1e-5),
    res(`rg${n}`, `#g${n}`, p.vneg, 1e9),
    {
      id: `cc${n}`,
      kind: 'capacitor',
      terminals: [`#g${n}`, p.vneg],
      capacitance: 3e-12,
      startsAtOperatingPoint: true,
    },
    { id: `vhi${n}`, kind: 'voltageSource', terminals: [p.vpos, `#hi${n}`], voltage: clamp },
    { id: `vlo${n}`, kind: 'voltageSource', terminals: [`#lo${n}`, p.vneg], voltage: clamp },
    // 1 kΩ in each clamp keeps a reversed supply from shorting one clamp into the other.
    diode(`dhi${n}`, `#g${n}`, `#hi${n}`, 1e-14, undefined, 1e3),
    diode(`dlo${n}`, `#lo${n}`, `#g${n}`, 1e-14, undefined, 1e3),
    vccs(`out${n}`, p.vpos, p.out, [`#g${n}`, p.out], 1 / outputResistance),
  ];
}

/** PAM8403: 24 dB from each input to its bridged (BTL) speaker outputs, from 2.5–5.5 V. */
export const PAM8403 = { gain: 16, maxSupply: 5.5, maxCurrent: 2.5 } as const;

/** One PAM8403 channel: OUT− = mid − 8·in, OUT+ = mid + 8·in, the input AC-coupled. */
function pam8403Channel(side: 'l' | 'r'): PrimitiveDefinition[] {
  const half = PAM8403.gain / 2;
  return [
    // A high-value leak keeps an unconnected input from floating behind its capacitor.
    res(`leak${side}`, side, 'gnd', 1e6),
    {
      id: `cin${side}`,
      kind: 'capacitor',
      terminals: [side, `#c${side}`],
      capacitance: 1e-6,
      startsAtOperatingPoint: true,
    },
    res(`rin${side}`, `#c${side}`, `#f${side}`, 10e3),
    res(`rf${side}`, `#f${side}`, `${side}n`, 10e3 * half),
    ...powerAmpChannel(
      `${side}1`,
      { inp: '#mid', inm: `#f${side}`, out: `${side}n`, vpos: 'vcc', vneg: 'gnd' },
      0.7,
      0.2,
    ),
    res(`ri${side}`, `${side}n`, `#i${side}`, 10e3),
    res(`rfi${side}`, `#i${side}`, `${side}p`, 10e3),
    ...powerAmpChannel(
      `${side}2`,
      { inp: '#mid', inm: `#i${side}`, out: `${side}p`, vpos: 'vcc', vneg: 'gnd' },
      0.7,
      0.2,
    ),
  ];
}

export const pam8403Module: ComponentDefinition = {
  id: 'pam8403-module',
  ...names('pam8403Module'),
  category: 'ic',
  group: 'audio',
  mount: 'bench',
  headers: 'pins',
  geometry: { kind: 'pam8403Module' },
  pins: [
    pin('vcc', '+5V', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('l', 'L', 'pin.mcu.labelled', 3, 0, true),
    pin('g', '⊥', 'pin.ground', 4, 0, true),
    pin('r', 'R', 'pin.mcu.labelled', 5, 0, true),
    pin('lp', 'L+', 'pin.mcu.labelled', 0, -6, true),
    pin('ln', 'L−', 'pin.mcu.labelled', 1, -6, true),
    pin('rn', 'R−', 'pin.mcu.labelled', 4, -6, true),
    pin('rp', 'R+', 'pin.mcu.labelled', 5, -6, true),
  ],
  internalShorts: [['gnd', 'g']],
  settings: {},
  electrical: [
    { id: 'quiescent', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: 500 },
    res('midHigh', 'vcc', '#mid', 50e3),
    res('midLow', '#mid', 'gnd', 50e3),
    ...pam8403Channel('l'),
    ...pam8403Channel('r'),
  ],
  ratings: {
    supplies: [
      {
        pin: 'vcc',
        reference: 'gnd',
        max: PAM8403.maxSupply,
        maxReverse: 0.3,
        nameKey: 'channel.supply',
      },
    ],
    ratedChannels: ['l1', 'l2', 'r1', 'r2'].map((n) => ({
      primitive: `out${n}`,
      nameKey: 'channel.output',
      maxCurrent: PAM8403.maxCurrent,
    })),
    whenDamaged: 'open',
  },
};

/** TDA2030 (Pentawatt: +IN, −IN, −VS, OUT, +VS): an op-amp with a 3.5 A output. */
export const TDA2030 = { maxSupply: 44, maxCurrent: 3.5 } as const;

export const tda2030Amplifier: ComponentDefinition = {
  id: 'tda2030-amplifier',
  ...names('tda2030Amplifier'),
  category: 'ic',
  group: 'audio',
  geometry: { kind: 'pentawatt', params: { label: 'TDA2030' } },
  pins: [
    pin('inp', '+IN', 'pin.nonInvertingInput', 0),
    pin('inm', '−IN', 'pin.invertingInput', 1, 1),
    pin('vneg', '−VS', 'pin.negativeSupply', 2),
    pin('out', 'OUT', 'pin.output', 3, 1),
    pin('vpos', '+VS', 'pin.positiveSupply', 4),
  ],
  settings: {},
  electrical: [
    { id: 'quiescent', kind: 'resistor', terminals: ['vpos', 'vneg'], resistance: 600 },
    ...powerAmpChannel(
      '',
      { inp: 'inp', inm: 'inm', out: 'out', vpos: 'vpos', vneg: 'vneg' },
      1.8,
      0.1,
    ),
  ],
  ratings: {
    supplies: [
      {
        pin: 'vpos',
        reference: 'vneg',
        max: TDA2030.maxSupply,
        maxReverse: 0.5,
        nameKey: 'channel.supply',
      },
    ],
    maxCurrent: TDA2030.maxCurrent,
    ratedChannels: [{ primitive: 'out', nameKey: 'channel.output' }],
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// LM3914 bar-graph driver
// ---------------------------------------------------------------------------

/** LM3914: LED current is about 10 × the current drawn from REF OUT. */
export const LM3914 = { vref: 1.25, mirror: 10, emitter: 100, maxSupply: 25 } as const;

/** DIP-18 Pin of LED k (1–10): LED1 is pin 1, LED2–LED10 are pins 18 down to 10. */
export const lm3914LedPin = (k: number) => String(k === 1 ? 1 : 20 - k);

export const lm3914Driver: ComponentDefinition = {
  id: 'lm3914-driver',
  ...names('lm3914Driver'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 18, label: 'LM3914N' } },
  pins: dipPins(
    [
      'LED1',
      'V−',
      'V+',
      'RLO',
      'SIG',
      'RHI',
      'REF OUT',
      'REF ADJ',
      'MODE',
      'LED10',
      'LED9',
      'LED8',
      'LED7',
      'LED6',
      'LED5',
      'LED4',
      'LED3',
      'LED2',
    ],
    new Set([1, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]),
  ),
  settings: {},
  electrical: [
    res('quiescent', '3', '2', 2500),
    res('rsig', '5', '2', 100e6),
    res('rmode', '9', '2', 100e3),
    // High-value leaks keep unconnected divider, reference and LED Pins from floating.
    ...['1', '4', '6', '7', ...Array.from({ length: 9 }, (_, i) => String(10 + i))].map((p) =>
      res(`leak${p}`, p, '2', 100e6),
    ),
    // The divider: ten 1 kΩ steps from RLO to RHI.
    ...Array.from({ length: 10 }, (_, i) =>
      res(`div${i + 1}`, i === 0 ? '4' : `#t${i}`, i === 9 ? '6' : `#t${i + 1}`, 1000),
    ),
    // The reference: 1.25 V from REF ADJ to REF OUT, its current sensed.
    { id: 'vref', kind: 'voltageSource', terminals: ['#r', '8'], voltage: LM3914.vref },
    res('rsense', '#r', '7', 1),
    // The LED current mirror: its master draws 10 × the reference current.
    vccs('master', '3', '#m', ['#r', '7'], LM3914.mirror),
    {
      id: 'qm',
      kind: 'bjt',
      terminals: ['#m', '#m', '#me'],
      polarity: 'npn',
      saturationCurrent: 1e-14,
      forwardBeta: 500,
      reverseBeta: 1,
    },
    res('rem', '#me', '2', LM3914.emitter),
    ...Array.from({ length: 10 }, (_, i): PrimitiveDefinition[] => {
      const k = i + 1;
      return [
        {
          id: `q${k}`,
          kind: 'bjt',
          terminals: [lm3914LedPin(k), '#m', `#e${k}`],
          polarity: 'npn',
          saturationCurrent: 1e-14,
          forwardBeta: 500,
          reverseBeta: 1,
        },
        res(`re${k}`, `#e${k}`, `#k${k}`, LM3914.emitter),
      ];
    }).flat(),
    block(
      'comparators',
      'barGraph',
      { vcc: '3', gnd: '2' },
      {
        ...Object.fromEntries(
          Array.from({ length: 10 }, (_, i) => [
            `s${i + 1}`,
            { terminal: '5', against: i === 9 ? '6' : `#t${i + 1}` },
          ]),
        ),
        mode: { terminal: '9' },
      },
      Object.fromEntries(
        Array.from({ length: 10 }, (_, i) => [
          `o${i + 1}`,
          { terminal: `#k${i + 1}`, type: 'openDrain' as const },
        ]),
      ),
    ),
  ],
  ratings: {
    supplies: [
      {
        pin: '3',
        reference: '2',
        max: LM3914.maxSupply,
        maxReverse: 0.5,
        nameKey: 'channel.supply',
      },
    ],
    maxCurrent: 0.03,
    ratedChannels: Array.from({ length: 10 }, (_, i) => ({
      primitive: `q${i + 1}`,
      nameKey: 'channel.output',
    })),
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// NE567 tone decoder
// ---------------------------------------------------------------------------

/** NE567 thresholds: the timing capacitor swings between 36.6% and 63.4% of V+, so f0 ≈ 1/(1.1·R1·C1). */
export const NE567 = { low: 0.366, bandwidth: 0.14, maxSupply: 9 } as const;

export const ne567Decoder: ComponentDefinition = {
  id: 'ne567-decoder',
  ...names('ne567Decoder'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 8, label: 'NE567' } },
  pins: dipPins(
    ['OUT FILT', 'LOOP FILT', 'IN', 'V+', 'TIM R', 'TIM C', 'GND', 'OUT'],
    new Set([1, 2, 8]),
  ),
  settings: {},
  electrical: [
    res('quiescent', '4', '7', 900),
    // Input bias at half the supply, 20 kΩ in.
    res('midHigh', '4', '#mid', 20e3),
    res('midLow', '#mid', '7', 20e3),
    res('rin', '3', '#mid', 20e3),
    // ±20 mV either side of the bias: the smallest swing it counts.
    { id: 'vup', kind: 'voltageSource', terminals: ['#ip', '#mid'], voltage: 0.02 },
    { id: 'vdown', kind: 'voltageSource', terminals: ['#mid', '#in'], voltage: 0.02 },
    // Oscillator thresholds.
    res('thHigh', '4', '#th', 36.6e3),
    res('thMid', '#th', '#tl', 26.8e3),
    res('thLow', '#tl', '7', 36.6e3),
    // Filter Pins.
    res('rloop', '2', '#mid', 3.9e3),
    res('rout', '1', '#mid', 4.7e3),
    block(
      'decoder',
      'toneDecoder',
      { vcc: '4', gnd: '7' },
      {
        hi: { terminal: '3', against: '#ip' },
        lo: { terminal: '3', against: '#in', inverted: true },
        ch: { terminal: '6', against: '#th' },
        cl: { terminal: '6', against: '#tl', inverted: true },
      },
      { osc: { terminal: '5' }, out: { terminal: '8', type: 'openDrain' } },
      { bandwidth: NE567.bandwidth },
    ),
  ],
  ratings: {
    supplies: [
      {
        pin: '4',
        reference: '7',
        max: NE567.maxSupply,
        maxReverse: 0.5,
        nameKey: 'channel.supply',
      },
    ],
    whenDamaged: 'open',
    ratedPrimitive: 'quiescent',
  },
};

// ---------------------------------------------------------------------------
// CD4046 PLL
// ---------------------------------------------------------------------------

/** Timing current sense resistors (Ω) inside the VCO's followers. */
const VCO_SENSE = 100;

export const cd4046Pll: ComponentDefinition = {
  id: 'cd4046-pll',
  ...names('cd4046Pll'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 16, label: 'CD4046BE' } },
  pins: dipPins(
    [
      'PCP',
      'PC1',
      'COMP',
      'VCO OUT',
      'INH',
      'C1A',
      'C1B',
      'VSS',
      'VCO IN',
      'DEMOD',
      'R1',
      'R2',
      'PC2',
      'SIG',
      'ZENER',
      'VDD',
    ],
    new Set([1, 2, 10, 12, 13, 15]),
  ),
  settings: {},
  electrical: [
    res('quiescent', '16', '8', 200e3),
    res('rvco', '9', '8', 100e6),
    // VCO IN appears on R1; the current through R1 (and R2, from VDD) charges C1.
    vccs('follow', '16', '#f', ['9', '#f'], 0.01),
    res('rf', '#f', '8', 1e6),
    res('sense1', '#f', '11', VCO_SENSE),
    res('sense2', '16', '12', VCO_SENSE),
    vccs('ia1', '16', '6', ['#f', '11'], 1 / VCO_SENSE),
    vccs('ia2', '16', '6', ['16', '12'], 1 / VCO_SENSE),
    vccs('ib1', '16', '7', ['#f', '11'], 1 / VCO_SENSE),
    vccs('ib2', '16', '7', ['16', '12'], 1 / VCO_SENSE),
    // The VCO's threshold: a quarter of VDD, so f = I / (VDD · C1).
    res('thHigh', '16', '#th', 30e3),
    res('thLow', '#th', '8', 10e3),
    res('rsig', '14', '#half', 100e3),
    res('halfHigh', '16', '#half', 200e3),
    res('halfLow', '#half', '8', 200e3),
    // DEMOD OUT follows VCO IN; the zener is 5.2 V.
    vccs('demod', '16', '10', ['9', '10'], 1e-3),
    diode('zener', '8', '15', 1e-14, 5.2),
    res('rzener', '15', '8', 10e6),
    block(
      'vco',
      'bridgeVco',
      { vcc: '16', gnd: '8' },
      {
        a: { terminal: '6', against: '#th' },
        b: { terminal: '7', against: '#th' },
        inh: { terminal: '5' },
      },
      {
        da: { terminal: '6', type: 'openDrain' },
        db: { terminal: '7', type: 'openDrain' },
        out: { terminal: '4' },
      },
    ),
    block(
      'phase',
      'phaseComparator',
      { vcc: '16', gnd: '8' },
      { sig: { terminal: '14' }, comp: { terminal: '3' } },
      { pc1: { terminal: '2' }, pc2: { terminal: '13' }, pcp: { terminal: '1' } },
      {},
      200,
    ),
  ],
  ratings: {
    supplies: [{ pin: '16', reference: '8', max: 18, maxReverse: 0.5, nameKey: 'channel.supply' }],
    whenDamaged: 'open',
    ratedPrimitive: 'quiescent',
  },
};

// ---------------------------------------------------------------------------
// XR2206 function generator
// ---------------------------------------------------------------------------

/** XR2206: f = 1/(R·C); the triangle's peak at MO is about 0.16 V per kΩ there. */
export const XR2206 = {
  timingVolts: 3,
  threshold: 0.75,
  amplitudeGain: 2.13e-4,
  maxSupply: 26,
} as const;

export const xr2206Generator: ComponentDefinition = {
  id: 'xr2206-generator',
  ...names('xr2206Generator'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 16, label: 'XR2206CP' } },
  pins: dipPins(
    [
      'AMSI',
      'STO',
      'MO',
      'VCC',
      'TC1',
      'TC2',
      'TR1',
      'TR2',
      'FSKI',
      'BIAS',
      'SYNCO',
      'GND',
      'WAVEA1',
      'WAVEA2',
      'SYMA1',
      'SYMA2',
    ],
    new Set([1, 2, 3, 8, 9, 10, 11, 13, 14, 15, 16]),
  ),
  settings: {},
  electrical: [
    res('quiescent', '4', '12', 1500),
    // The timing Pins sit 3 V above GND; their current charges C from each end in turn.
    { id: 'vtiming', kind: 'voltageSource', terminals: ['#r3', '12'], voltage: XR2206.timingVolts },
    vccs('follow1', '4', '#f1', ['#r3', '#f1'], 0.1),
    res('rf1', '#f1', '12', 1e6),
    res('sense1', '#f1', '7', VCO_SENSE),
    vccs('follow2', '4', '#f2', ['#r3', '#f2'], 0.1),
    res('rf2', '#f2', '12', 1e6),
    res('sense2', '#f2', '8', VCO_SENSE),
    vccs('ia1', '4', '5', ['#f1', '7'], 1 / VCO_SENSE),
    vccs('ia2', '4', '5', ['#f2', '8'], 1 / VCO_SENSE),
    vccs('ib1', '4', '6', ['#f1', '7'], 1 / VCO_SENSE),
    vccs('ib2', '4', '6', ['#f2', '8'], 1 / VCO_SENSE),
    { id: 'vth', kind: 'voltageSource', terminals: ['#th', '12'], voltage: XR2206.threshold },
    res('rfsk', '4', '9', 100e3),
    // The triangle across C, scaled by the resistor on MO.
    vccs('multiply', '12', '3', ['5', '6'], XR2206.amplitudeGain),
    res('rmo', '3', '12', 100e3),
    // Sine shaping: with 200 Ω from WAVEA1 to WAVEA2, two diode drops round the peaks.
    diode('shape1', '3', '#w1'),
    diode('shape2', '#w1', '13'),
    diode('shape3', '13', '#w2'),
    diode('shape4', '#w2', '3'),
    res('rw1', '#w1', '12', 10e6),
    res('rw2', '#w2', '12', 10e6),
    res('rwa', '13', '3', 1e6),
    res('rwb', '14', '12', 1),
    // STO = MO + BIAS, 600 Ω out.
    vccs('sto1', '12', '2', ['3', '12'], 1 / 600),
    vccs('sto2', '12', '2', ['10', '12'], 1 / 600),
    res('rsto', '2', '12', 600),
    res('biasHigh', '4', '10', 10e3),
    res('biasLow', '10', '12', 10e3),
    res('ram', '1', '10', 100e3),
    res('rsym1', '15', '12', 1e6),
    res('rsym2', '16', '12', 1e6),
    block(
      'vco',
      'bridgeVco',
      { vcc: '4', gnd: '12' },
      {
        a: { terminal: '5', against: '#th' },
        b: { terminal: '6', against: '#th' },
        fsk: { terminal: '9' },
      },
      {
        da: { terminal: '5', type: 'openDrain' },
        db: { terminal: '6', type: 'openDrain' },
        out: { terminal: '11', type: 'openDrain' },
        s1: { terminal: '#f1', type: 'openDrain' },
        s2: { terminal: '#f2', type: 'openDrain' },
      },
      { fsk: 1 },
    ),
  ],
  ratings: {
    supplies: [
      {
        pin: '4',
        reference: '12',
        max: XR2206.maxSupply,
        maxReverse: 0.5,
        nameKey: 'channel.supply',
      },
    ],
    whenDamaged: 'open',
    ratedPrimitive: 'quiescent',
  },
};

// ---------------------------------------------------------------------------
// Power modules
// ---------------------------------------------------------------------------

/** TP4056 charge current from its program resistor: 1200 V / R (1.2 kΩ: 1 A). */
export const TP4056 = {
  programResistors: [1200, 1500, 2000, 3000, 4000, 5000, 10000],
  maxSupply: 8,
} as const;

const CHARGE_VOLTS = 4.2;
const chargeCurrent: Param = { quotient: [1200, { setting: 'programResistor' }] };
/** Sense resistance: the LDO macro's limit is about 0.26 V across it, at the set current. */
const chargeSense: Param = { product: [{ setting: 'programResistor' }, 0.26 / 1200] };

export const tp4056Module: ComponentDefinition = {
  id: 'tp4056-module',
  ...names('tp4056Module'),
  category: 'ic',
  group: 'power',
  mount: 'bench',
  headers: 'pins',
  geometry: { kind: 'tp4056Module' },
  pins: [
    pin('inp', 'IN+', 'pin.mcu.labelled', 0),
    pin('inn', 'IN−', 'pin.mcu.labelled', 0, -6),
    pin('outp', 'OUT+', 'pin.mcu.labelled', 8, 0, true),
    pin('bp', 'B+', 'pin.mcu.labelled', 8, -2),
    pin('bn', 'B−', 'pin.mcu.labelled', 8, -4),
    pin('outn', 'OUT−', 'pin.mcu.labelled', 8, -6, true),
  ],
  internalShorts: [
    ['inn', 'bn'],
    ['outp', 'bp'],
  ],
  settings: {
    programResistor: {
      type: 'number',
      unit: 'Ω',
      default: 1200,
      min: 1200,
      max: 10000,
      allowed: TP4056.programResistors,
    },
  },
  electrical: [
    ...linearRegulator({
      polarity: 'ldo',
      input: 'inp',
      output: 'bp',
      ref: 'bn',
      vref: CHARGE_VOLTS,
      quiescent: 15e3,
      sense: chargeSense,
      maxDrive: 0.015,
    }),
    res('rchrg', 'inp', '#lr', 1000),
    led('chrgLed', '#lr', '#chrg', 'red'),
    res('rstdby', 'inp', '#lb', 1000),
    led('stdbyLed', '#lb', '#stdby', 'blue'),
    block(
      'charger',
      'liIonCharger',
      { vcc: 'bp', gnd: 'bn' },
      {
        inp: { terminal: 'inp' },
        sa: { terminal: 'inp' },
        sb: { terminal: '#e' },
        bat: { terminal: 'bp' },
      },
      {
        chrg: { terminal: '#chrg', type: 'openDrain' },
        stdby: { terminal: '#stdby', type: 'openDrain' },
        prot: { terminal: 'outn', type: 'openDrain' },
        kill: { terminal: '#ref' },
      },
      { rs: chargeSense, iset: chargeCurrent, powerOn: 1.5, powerOff: 1 },
      1,
    ),
  ],
  ratings: {
    supplies: [
      {
        pin: 'inp',
        reference: 'inn',
        max: TP4056.maxSupply,
        maxReverse: 0.3,
        nameKey: 'channel.input',
      },
      { pin: 'bp', reference: 'bn', max: 6, maxReverse: 0.3, nameKey: 'channel.output' },
    ],
    whenDamaged: 'open',
    ratedPrimitive: 'pass',
  },
  lights: [
    { primitive: 'chrgLed', colour: 'red', fullCurrent: 0.003 },
    { primitive: 'stdbyLed', colour: 'blue', fullCurrent: 0.002 },
  ],
};

/** A DC-DC module's averaged converter (ADR-0069, #246). */
function dcdc(options: {
  readonly vinp: string;
  readonly vinn: string;
  readonly voutp: string;
  readonly regulates: 'down' | 'up';
  readonly efficiency: number;
  readonly idlePower: number;
  readonly start: number;
  readonly stop: number;
  readonly headroom: number;
}): PrimitiveDefinition[] {
  const setpoint: Param = { setting: 'outputVoltage' };
  return [
    {
      id: 'input',
      kind: 'currentSource',
      terminals: [options.vinp, options.vinn],
      current: 0,
      converter: {
        output: 'output',
        enable: 'enable',
        efficiency: options.efficiency,
        idlePower: options.idlePower,
        startVoltage: options.start,
        stopVoltage: options.stop,
        retryAfter: 0.5,
        setpoint,
        regulates: options.regulates,
        headroom: options.headroom,
      },
    },
    {
      id: 'cin',
      kind: 'capacitor',
      terminals: [options.vinp, options.vinn],
      capacitance: 100e-6,
      startsAtOperatingPoint: true,
    },
    {
      id: 'output',
      kind: 'voltageSource',
      terminals: ['#o', options.vinn],
      voltage: setpoint,
      seriesResistance: 0.05,
    },
    { id: 'enable', kind: 'switch', terminals: ['#o', options.voutp], closed: 0 },
    {
      id: 'cout',
      kind: 'capacitor',
      terminals: [options.voutp, options.vinn],
      capacitance: 100e-6,
      startsAtOperatingPoint: true,
    },
  ];
}

/** MT3608 boost module: 2–24 V in, its trimmer sets 5–28 V out, about 2 A at most. */
export const MT3608 = { minOutput: 5, maxOutput: 28, maxInput: 24, maxCurrent: 2 } as const;

export const mt3608Module: ComponentDefinition = {
  id: 'mt3608-module',
  ...names('mt3608Module'),
  category: 'ic',
  group: 'power',
  mount: 'bench',
  headers: 'pins',
  geometry: { kind: 'mt3608Module' },
  pins: [
    pin('vinp', 'VIN+', 'pin.mcu.labelled', 0),
    pin('vinn', 'VIN−', 'pin.mcu.labelled', 0, -5),
    pin('voutp', 'VOUT+', 'pin.mcu.labelled', 13, 0),
    pin('voutn', 'VOUT−', 'pin.mcu.labelled', 13, -5),
  ],
  internalShorts: [['vinn', 'voutn']],
  settings: {
    outputVoltage: {
      type: 'number',
      unit: 'V',
      default: 5,
      min: MT3608.minOutput,
      max: MT3608.maxOutput,
    },
  },
  electrical: [
    ...dcdc({
      vinp: 'vinp',
      vinn: 'vinn',
      voutp: 'voutp',
      regulates: 'up',
      efficiency: 0.9,
      idlePower: 0.005,
      start: 2.2,
      stop: 2,
      headroom: 0.45,
    }),
    // The inductor and Schottky diode: the input reaches the output even when it isn't boosting.
    {
      id: 'diode',
      kind: 'diode',
      terminals: ['vinp', 'voutp'],
      saturationCurrent: 1e-6,
      emissionCoefficient: 1,
      seriesResistance: 0.05,
    },
  ],
  ratings: {
    supplies: [
      {
        pin: 'vinp',
        reference: 'vinn',
        max: MT3608.maxInput,
        maxReverse: 0.3,
        nameKey: 'channel.input',
      },
    ],
    ratedChannels: [
      {
        primitive: 'output',
        nameKey: 'channel.output',
        maxCurrent: MT3608.maxCurrent,
        surgeTime: 0.02,
      },
    ],
    whenDamaged: 'open',
  },
};

/** LM2596 buck module: 4.5–40 V in, its trimmer sets 1.25–37 V out, up to 3 A. */
export const LM2596 = {
  minOutput: 1.25,
  maxOutput: 37,
  maxInput: 40,
  maxCurrent: 3.5,
  dropout: 1.5,
} as const;

export const lm2596Module: ComponentDefinition = {
  id: 'lm2596-module',
  ...names('lm2596Module'),
  category: 'ic',
  group: 'power',
  mount: 'bench',
  headers: 'pins',
  geometry: { kind: 'lm2596Module' },
  pins: [
    pin('inp', 'IN+', 'pin.mcu.labelled', 0),
    pin('inn', 'IN−', 'pin.mcu.labelled', 0, -7),
    pin('outp', 'OUT+', 'pin.mcu.labelled', 16, 0),
    pin('outn', 'OUT−', 'pin.mcu.labelled', 16, -7),
  ],
  internalShorts: [['inn', 'outn']],
  settings: {
    outputVoltage: {
      type: 'number',
      unit: 'V',
      default: 5,
      min: LM2596.minOutput,
      max: LM2596.maxOutput,
    },
  },
  electrical: [
    ...dcdc({
      vinp: 'inp',
      vinn: 'inn',
      voutp: 'outp',
      regulates: 'down',
      efficiency: 0.88,
      idlePower: 0.05,
      start: 4.5,
      stop: 4,
      headroom: LM2596.dropout,
    }),
    // The red power LED on the input.
    res('ledResistor', 'inp', '#led', 4.7e3),
    led('led', '#led', 'inn', 'red'),
  ],
  ratings: {
    supplies: [
      {
        pin: 'inp',
        reference: 'inn',
        max: LM2596.maxInput,
        maxReverse: 0.3,
        nameKey: 'channel.input',
      },
    ],
    ratedChannels: [
      {
        primitive: 'output',
        nameKey: 'channel.output',
        maxCurrent: LM2596.maxCurrent,
        surgeTime: 0.02,
      },
    ],
    whenDamaged: 'open',
  },
  lights: [{ primitive: 'led', colour: 'red', fullCurrent: 0.002 }],
};

/** MB102 rail jumper positions. */
export const MB102_RAIL = ['5V', '3.3V', 'off'] as const;
export const MB102 = { maxRailCurrent: 0.8 } as const;

const railSwitch = (
  id: string,
  from: string,
  to: string,
  setting: string,
  position: string,
): PrimitiveDefinition => ({
  id,
  kind: 'switch',
  terminals: [from, to],
  closed: {
    lookup: setting,
    table: Object.fromEntries(MB102_RAIL.map((p) => [p, p === position ? 1 : 0])),
  },
});

const inputIs = (which: 'usb' | 'barrel'): Param => ({
  product: [
    { flag: 'on' },
    {
      lookup: 'input',
      table: { usb: which === 'usb' ? 1 : 0, barrel: which === 'barrel' ? 1 : 0 },
    },
  ],
});

const railPin = (id: string, name: string, x: number, z: number): PinDefinition =>
  pin(id, name, name === '+' ? 'pin.positive' : 'pin.negative', x, z);

/**
 * MB102 breadboard power module: it stands on one end of the breadboard with
 * two pins in each rail. Power comes from its USB socket (5 V) or barrel
 * jack (6.5–12 V, through a diode and a 5 V AMS1117-style regulator); the
 * 3.3 V regulator runs from the 5 V. Each side's jumper gives its rails 5 V,
 * 3.3 V or nothing.
 */
export const mb102Module: ComponentDefinition = {
  id: 'mb102-module',
  ...names('mb102Module'),
  category: 'source',
  group: 'power',
  geometry: { kind: 'mb102Module' },
  pins: [
    railPin('tp1', '+', 0, 0),
    railPin('tp2', '+', 1, 0),
    railPin('tn1', '−', 0, 1),
    railPin('tn2', '−', 1, 1),
    railPin('bn1', '−', 0, 18),
    railPin('bn2', '−', 1, 18),
    railPin('bp1', '+', 0, 19),
    railPin('bp2', '+', 1, 19),
  ],
  internalShorts: [
    ['tp1', 'tp2'],
    ['tn1', 'tn2', 'bn1', 'bn2'],
    ['bp1', 'bp2'],
  ],
  settings: {
    input: { type: 'enum', options: ['usb', 'barrel'], default: 'usb' },
    barrelVoltage: { type: 'number', unit: 'V', default: 9, min: 6.5, max: 12 },
    on: { type: 'boolean', default: true },
    topRail: { type: 'enum', options: MB102_RAIL, default: '5V' },
    bottomRail: { type: 'enum', options: MB102_RAIL, default: '5V' },
  },
  electrical: [
    // The two inputs, each behind the power switch.
    {
      id: 'usb',
      kind: 'voltageSource',
      terminals: ['#usb', 'tn1'],
      voltage: 5,
      seriesResistance: 0.1,
    },
    { id: 'usbSwitch', kind: 'switch', terminals: ['#usb', '#5v'], closed: inputIs('usb') },
    {
      id: 'barrel',
      kind: 'voltageSource',
      terminals: ['#bar', 'tn1'],
      voltage: { setting: 'barrelVoltage' },
      seriesResistance: 0.2,
    },
    { id: 'barrelSwitch', kind: 'switch', terminals: ['#bar', '#bs'], closed: inputIs('barrel') },
    diode('protect', '#bs', '#vb', 1e-9),
    // The AMS1117-style regulators: 5 V from the barrel, 3.3 V from the 5 V.
    ...prefixed(
      'reg5',
      linearRegulator({
        polarity: 'positive',
        input: '#vb',
        output: '#5v',
        ref: 'tn1',
        vref: 5,
        quiescent: 2e3,
        sense: 0.6,
        shift: 0.6,
        maxDrive: 0.03,
        bleed: 1e3,
      }),
    ),
    ...prefixed(
      'reg3',
      linearRegulator({
        polarity: 'positive',
        input: '#5v',
        output: '#3v3',
        ref: 'tn1',
        vref: 3.3,
        quiescent: 2e3,
        sense: 0.6,
        shift: 0.6,
        maxDrive: 0.03,
        bleed: 1e3,
      }),
    ),
    // The green power LED.
    res('ledResistor', '#5v', '#led', 1000),
    led('led', '#led', 'tn1', 'green'),
    // Each side's jumper.
    railSwitch('top5', '#5v', 'tp1', 'topRail', '5V'),
    railSwitch('top3', '#3v3', 'tp1', 'topRail', '3.3V'),
    railSwitch('bottom5', '#5v', 'bp1', 'bottomRail', '5V'),
    railSwitch('bottom3', '#3v3', 'bp1', 'bottomRail', '3.3V'),
  ],
  ratings: {
    ratedChannels: ['top5', 'top3', 'bottom5', 'bottom3'].map((primitive) => ({
      primitive,
      nameKey: 'channel.output',
      maxCurrent: MB102.maxRailCurrent,
      surgeTime: 0.05,
    })),
    whenDamaged: 'open',
  },
  lights: [{ primitive: 'led', colour: 'green', fullCurrent: 0.003 }],
  referencePin: 'tn1',
};

/** The regulator macro twice in one Component: ids and internal nodes prefixed. */
function prefixed(
  prefix: string,
  primitives: readonly PrimitiveDefinition[],
): PrimitiveDefinition[] {
  const t = (terminal: string) =>
    terminal.startsWith('#') && !['#vb', '#5v', '#3v3'].includes(terminal)
      ? `#${prefix}${terminal.slice(1)}`
      : terminal;
  return primitives.map((p) => {
    if (p.kind === 'digitalBlock') throw new Error('No digital blocks in a prefixed regulator');
    const out = {
      ...p,
      id: `${prefix}${p.id[0]!.toUpperCase()}${p.id.slice(1)}`,
      terminals: p.terminals.map(t),
    } as unknown as PrimitiveDefinition;
    if (p.kind === 'currentSource' && p.control)
      return {
        ...out,
        control: {
          ...p.control,
          terminals: [t(p.control.terminals[0]), t(p.control.terminals[1])],
        },
      } as PrimitiveDefinition;
    return out;
  });
}

// ---------------------------------------------------------------------------
// Schematic and drawer order
// ---------------------------------------------------------------------------

const ic = (name: string, dip = false, prefix = 'U') => ({ block: { name, dip }, prefix });

/** How each is drawn on the schematic, and its designator. */
export const ANALOGUE_POWER_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block: { readonly name: string; readonly dip: boolean };
      readonly prefix: string;
    }
  >
> = {
  'regulator-lm317': ic('LM317'),
  'regulator-lm337': ic('LM337'),
  'regulator-7905': ic('7905'),
  'regulator-7912': ic('7912'),
  'regulator-mcp1700': ic('MCP1700'),
  'tl431-reference': ic('TL431'),
  'icl7660-inverter': ic('ICL7660', true),
  'pam8403-module': ic('PAM8403', false, 'A'),
  'tda2030-amplifier': ic('TDA2030'),
  'lm3914-driver': ic('LM3914', true),
  'ne567-decoder': ic('NE567', true),
  'cd4046-pll': ic('CD4046', true),
  'xr2206-generator': ic('XR2206', true),
  'tp4056-module': ic('TP4056', false, 'A'),
  'mt3608-module': ic('MT3608', false, 'A'),
  'lm2596-module': ic('LM2596', false, 'A'),
  'mb102-module': ic('MB102', false, 'PS'),
};

/** The analogue and power chips and power modules, in parts-drawer order. */
export const analoguePowerComponents: readonly ComponentDefinition[] = [
  regulatorLm317,
  regulatorLm337,
  regulator7905,
  regulator7912,
  regulatorMcp1700,
  tl431Reference,
  icl7660Inverter,
  tp4056Module,
  mt3608Module,
  lm2596Module,
  mb102Module,
  pam8403Module,
  tda2030Amplifier,
  lm3914Driver,
  ne567Decoder,
  cd4046Pll,
  xr2206Generator,
];
