import type { ComponentDefinition, PinDefinition, PrimitiveDefinition } from './types';

/**
 * Behavioural IC macro-models built from the closed primitive set (ADR-0005),
 * in 8-pin DIP packages that straddle the breadboard's centre gap (#71).
 *
 * Op-amp (single, 741/TL071 pinout): input resistance, a transconductance
 * input stage whose clamp limits the current into the compensation capacitor
 * (the slew limit), a gain stage with a single pole, output clamps a fixed
 * distance inside the supply rails, and a low-resistance output stage.
 *
 * Comparator (dual, LM393 pinout): a high-gain stage driving an
 * open-collector NPN output, so the output needs a pull-up resistor.
 */

/** DIP-8 Pin offsets: 1–4 left to right along the near row, 5–8 right to left along the far row. */
function dip8(
  pins: readonly (readonly [id: string, name: string, nameKey: string])[],
): PinDefinition[] {
  return pins.map(([id, name, nameKey], i) => ({
    id,
    name,
    nameKey,
    offset: i < 4 ? { x: i, z: 0 } : { x: 7 - i, z: -3 },
  }));
}

// ---------------------------------------------------------------------------
// Op-amp
// ---------------------------------------------------------------------------

export const OPAMP = {
  /** Input resistance from each input to V− (Ω). */
  inputResistance: 1e9,
  /** Input stage: transconductance (A/V) into a resistance (Ω), clamped by back-to-back diodes. */
  inputGain: 1e-2,
  inputLoad: 1e3,
  /** Gain stage: transconductance (A/V) into a resistance (Ω): with the input stage, 10⁵ open-loop. */
  stageGain: 1e-5,
  stageLoad: 1e9,
  /** Compensation capacitance (F): single pole near 13 Hz, slew rate about 0.5 V/µs. */
  compensation: 12e-12,
  /** Output stage resistance (Ω). */
  outputResistance: 50,
  /**
   * Level shift of the gain-stage clamps from each rail (V). The clamp diode
   * adds back about 0.5 V, so the output saturates about 1.5 V inside the rails.
   */
  clampOffset: 2,
  /** Saturation current of the clamp diodes (A). */
  clampSaturationCurrent: 1e-14,
  /** Short-circuit output current rating (A). */
  maxOutputCurrent: 0.04,
} as const;

/** How far inside each rail the op-amp output saturates (V), approximately. */
export const OPAMP_OUTPUT_HEADROOM = 1.5;

const clampDiode = (id: string, anode: string, cathode: string): PrimitiveDefinition => ({
  id,
  kind: 'diode',
  terminals: [anode, cathode],
  saturationCurrent: OPAMP.clampSaturationCurrent,
  emissionCoefficient: 1,
  seriesResistance: 0,
});

/**
 * One op-amp's macro-model (inputs, gain stage, clamps, output), its
 * primitives' ids and internal nodes suffixed with `n` so several fit in one
 * package (LM358, LM324). The single op-amp uses no suffix.
 */
export function opAmpChannel(
  n: string,
  p: { inp: string; inm: string; out: string; vpos: string; vneg: string },
): PrimitiveDefinition[] {
  return [
    {
      id: `rinp${n}`,
      kind: 'resistor',
      terminals: [p.inp, p.vneg],
      resistance: OPAMP.inputResistance,
    },
    {
      id: `rinm${n}`,
      kind: 'resistor',
      terminals: [p.inm, p.vneg],
      resistance: OPAMP.inputResistance,
    },
    // Input stage: current into #s ∝ V(+) − V(−), clamped to about ±0.6 V.
    {
      id: `gin${n}`,
      kind: 'currentSource',
      terminals: [p.vneg, `#s${n}`],
      current: 0,
      control: { terminals: [p.inp, p.inm], gain: OPAMP.inputGain },
    },
    { id: `rs${n}`, kind: 'resistor', terminals: [`#s${n}`, p.vneg], resistance: OPAMP.inputLoad },
    clampDiode(`ds1${n}`, `#s${n}`, p.vneg),
    clampDiode(`ds2${n}`, p.vneg, `#s${n}`),
    // Gain stage with the compensation capacitor: the input clamp limits its charging current.
    {
      id: `gain${n}`,
      kind: 'currentSource',
      terminals: [p.vneg, `#g${n}`],
      current: 0,
      control: { terminals: [`#s${n}`, p.vneg], gain: OPAMP.stageGain },
    },
    { id: `rg${n}`, kind: 'resistor', terminals: [`#g${n}`, p.vneg], resistance: OPAMP.stageLoad },
    {
      id: `cc${n}`,
      kind: 'capacitor',
      terminals: [`#g${n}`, p.vneg],
      capacitance: OPAMP.compensation,
      startsAtOperatingPoint: true,
    },
    // Output limits: #g can't rise above V+ − offset + Vd or fall below V− + offset − Vd.
    {
      id: `vhi${n}`,
      kind: 'voltageSource',
      terminals: [p.vpos, `#hi${n}`],
      voltage: OPAMP.clampOffset,
    },
    {
      id: `vlo${n}`,
      kind: 'voltageSource',
      terminals: [`#lo${n}`, p.vneg],
      voltage: OPAMP.clampOffset,
    },
    clampDiode(`dhi${n}`, `#g${n}`, `#hi${n}`),
    clampDiode(`dlo${n}`, `#lo${n}`, `#g${n}`),
    // Output stage: OUT follows #g through the output resistance, supplied from V+.
    {
      id: `out${n}`,
      kind: 'currentSource',
      terminals: [p.vpos, p.out],
      current: 0,
      control: { terminals: [`#g${n}`, p.out], gain: 1 / OPAMP.outputResistance },
    },
  ];
}

export const opAmp: ComponentDefinition = {
  id: 'op-amp',
  nameKey: 'component.opAmp.name',
  descriptionKey: 'component.opAmp.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 8, label: '741' } },
  pins: dip8([
    ['null1', '1', 'pin.offsetNull'],
    ['inm', '−', 'pin.invertingInput'],
    ['inp', '+', 'pin.nonInvertingInput'],
    ['vneg', 'V−', 'pin.negativeSupply'],
    ['null2', '5', 'pin.offsetNull'],
    ['out', 'OUT', 'pin.output'],
    ['vpos', 'V+', 'pin.positiveSupply'],
    ['nc', 'NC', 'pin.notConnected'],
  ]),
  settings: {},
  electrical: opAmpChannel('', { inp: 'inp', inm: 'inm', out: 'out', vpos: 'vpos', vneg: 'vneg' }),
  ratings: { maxCurrent: OPAMP.maxOutputCurrent, ratedPrimitive: 'out', whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// Comparator
// ---------------------------------------------------------------------------

export const COMPARATOR = {
  inputResistance: 1e9,
  /** First stage: ×10, clamped to about ±0.55 V. */
  inputGain: 1e-4,
  inputLoad: 1e5,
  /** Base drive from the supply (A/V of the first stage's output). */
  driveGain: 1e-3,
  /** Base bleed resistor (Ω). */
  baseBleed: 1e5,
  /** Output transistor. */
  output: { saturationCurrent: 1e-14, forwardBeta: 200, reverseBeta: 1 },
  /** Output sink current rating (A). */
  maxOutputCurrent: 0.05,
} as const;

export function comparatorChannel(
  n: number,
  pins: { inp: string; inm: string; out: string },
  power: { vcc: string; gnd: string } = { vcc: 'vcc', gnd: 'gnd' },
): PrimitiveDefinition[] {
  const { vcc, gnd } = power;
  const s = `#s${n}`;
  const b = `#b${n}`;
  const clamp = (id: string, anode: string, cathode: string): PrimitiveDefinition => ({
    id,
    kind: 'diode',
    terminals: [anode, cathode],
    saturationCurrent: 1e-14,
    emissionCoefficient: 1,
    seriesResistance: 0,
  });
  return [
    {
      id: `rinp${n}`,
      kind: 'resistor',
      terminals: [pins.inp, gnd],
      resistance: COMPARATOR.inputResistance,
    },
    {
      id: `rinm${n}`,
      kind: 'resistor',
      terminals: [pins.inm, gnd],
      resistance: COMPARATOR.inputResistance,
    },
    // The output transistor turns on (output low) when V(−) > V(+).
    {
      id: `gin${n}`,
      kind: 'currentSource',
      terminals: [gnd, s],
      current: 0,
      control: { terminals: [pins.inm, pins.inp], gain: COMPARATOR.inputGain },
    },
    { id: `rs${n}`, kind: 'resistor', terminals: [s, gnd], resistance: COMPARATOR.inputLoad },
    clamp(`ds${n}a`, s, gnd),
    clamp(`ds${n}b`, gnd, s),
    {
      id: `drive${n}`,
      kind: 'currentSource',
      terminals: [vcc, b],
      current: 0,
      control: { terminals: [s, gnd], gain: COMPARATOR.driveGain },
    },
    { id: `rb${n}`, kind: 'resistor', terminals: [b, gnd], resistance: COMPARATOR.baseBleed },
    clamp(`db${n}`, gnd, b),
    {
      id: `q${n}`,
      kind: 'bjt',
      terminals: [pins.out, b, gnd],
      polarity: 'npn',
      ...COMPARATOR.output,
    },
  ];
}

export const comparator: ComponentDefinition = {
  id: 'comparator',
  nameKey: 'component.comparator.name',
  descriptionKey: 'component.comparator.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 8, label: 'LM393' } },
  pins: dip8([
    ['out1', '1OUT', 'pin.output1'],
    ['in1m', '1IN−', 'pin.invertingInput1'],
    ['in1p', '1IN+', 'pin.nonInvertingInput1'],
    ['gnd', 'GND', 'pin.ground'],
    ['in2p', '2IN+', 'pin.nonInvertingInput2'],
    ['in2m', '2IN−', 'pin.invertingInput2'],
    ['out2', '2OUT', 'pin.output2'],
    ['vcc', 'VCC', 'pin.positiveSupply'],
  ]),
  settings: {},
  electrical: [
    ...comparatorChannel(1, { inp: 'in1p', inm: 'in1m', out: 'out1' }),
    ...comparatorChannel(2, { inp: 'in2p', inm: 'in2m', out: 'out2' }),
  ],
  ratings: {
    maxCurrent: COMPARATOR.maxOutputCurrent,
    ratedChannels: [
      { primitive: 'q1', nameKey: 'channel.output1' },
      { primitive: 'q2', nameKey: 'channel.output2' },
    ],
    whenDamaged: 'open',
  },
};
