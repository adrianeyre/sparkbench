import {
  LED_EMISSION_COEFFICIENT,
  LED_SATURATION_CURRENT,
  LED_SERIES_RESISTANCE,
} from './components';
import type {
  ComponentDefinition,
  DigitalBlockPrimitive,
  PinDefinition,
  PrimitiveDefinition,
} from './types';

/**
 * Modules that sit between a Microcontroller board and the rest of a Circuit
 * (#175, #176), each built from the closed primitive set (ADR-0005):
 *
 * - A 4-channel bidirectional level shifter: per channel one BSS138-style
 *   n-channel MOSFET (gate on LV, source on LVn, drain on HVn) with a 10 kΩ
 *   pull-up on each side. Pulling LVn low turns the MOSFET on, which pulls HVn
 *   low; pulling HVn low drags LVn down through the body diode until the
 *   MOSFET turns on and finishes the job. With neither side pulled low, each
 *   side rests at its own supply, so 5 V never reaches the 3.3 V side.
 * - An L298N-style dual motor driver module: two H-bridges, each output a
 *   switch to the motor supply and a switch to ground (the open-drain outputs
 *   of logic blocks that follow the L298 truth table), with junction drops in
 *   series like the L298's Darlington source and saturated sink: two drops
 *   when high and one when low, about 2 V lost in total, as on the real
 *   module. The motor's current really comes from the 12 V terminal. The ENA
 *   and ENB jumpers and the on-board 5 V regulator jumper are Settings.
 */

const pin = (
  id: string,
  name: string,
  nameKey: string,
  x: number,
  z = 0,
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional }) });

// ---------------------------------------------------------------------------
// 4-channel bidirectional level shifter (#175)
// ---------------------------------------------------------------------------

/** One BSS138-style channel, as in the reference fixtures (#163). */
export const LEVEL_SHIFTER = {
  /** The pull-up on each side of every channel (Ω). */
  pullUp: 10e3,
  /** BSS138: |Vth| about 1.3 V. */
  thresholdVoltage: 1.3,
  /** KP (A/V²): a few ohms when fully on at 3.3 V gate drive. */
  transconductance: 0.25,
  channelLengthModulation: 0.01,
  bodyDiode: 1e-12,
} as const;

const SHIFTER_CHANNELS = [1, 2, 3, 4] as const;

function shifterChannel(n: number): PrimitiveDefinition[] {
  return [
    {
      id: `rlv${n}`,
      kind: 'resistor',
      terminals: ['lv', `lv${n}`],
      resistance: LEVEL_SHIFTER.pullUp,
    },
    {
      id: `rhv${n}`,
      kind: 'resistor',
      terminals: ['hv', `hv${n}`],
      resistance: LEVEL_SHIFTER.pullUp,
    },
    {
      id: `q${n}`,
      kind: 'mosfet',
      terminals: [`hv${n}`, 'lv', `lv${n}`],
      polarity: 'nmos',
      thresholdVoltage: LEVEL_SHIFTER.thresholdVoltage,
      transconductance: LEVEL_SHIFTER.transconductance,
      channelLengthModulation: LEVEL_SHIFTER.channelLengthModulation,
      bodyDiode: LEVEL_SHIFTER.bodyDiode,
    },
  ];
}

/**
 * The breakout's two rows, as on the board: the HV side nearest (HV1 HV2 HV
 * GND HV3 HV4) and the LV side across the breadboard's centre gap.
 */
export const levelShifter: ComponentDefinition = {
  id: 'level-shifter',
  nameKey: 'component.levelShifter.name',
  descriptionKey: 'component.levelShifter.description',
  category: 'ic',
  group: 'microcontrollers',
  geometry: { kind: 'levelShifter' },
  pins: [
    pin('hv1', 'HV1', 'pin.mcu.labelled', 0, 0, true),
    pin('hv2', 'HV2', 'pin.mcu.labelled', 1, 0, true),
    pin('hv', 'HV', 'pin.mcu.labelled', 2),
    pin('gnd2', 'GND', 'pin.ground', 3, 0, true),
    pin('hv3', 'HV3', 'pin.mcu.labelled', 4, 0, true),
    pin('hv4', 'HV4', 'pin.mcu.labelled', 5, 0, true),
    pin('lv1', 'LV1', 'pin.mcu.labelled', 0, -3, true),
    pin('lv2', 'LV2', 'pin.mcu.labelled', 1, -3, true),
    pin('lv', 'LV', 'pin.mcu.labelled', 2, -3),
    pin('gnd', 'GND', 'pin.ground', 3, -3),
    pin('lv3', 'LV3', 'pin.mcu.labelled', 4, -3, true),
    pin('lv4', 'LV4', 'pin.mcu.labelled', 5, -3, true),
  ],
  // The two GND Pins are one track on the board.
  internalShorts: [['gnd', 'gnd2']],
  settings: {},
  electrical: SHIFTER_CHANNELS.flatMap(shifterChannel),
  ratings: {
    // BSS138: 200 mA drain current.
    maxCurrent: 0.2,
    ratedChannels: SHIFTER_CHANNELS.map((n) => ({ primitive: `q${n}`, nameKey: 'channel.output' })),
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// L298N-style dual motor driver module (#176)
// ---------------------------------------------------------------------------

export const L298N = {
  /** Logic propagation delay (s): the L298 switches in about 1.5 µs. */
  delay: 1.5e-6,
  /** Each output drop: a junction with this saturation current (A) and series resistance (Ω). */
  dropSaturationCurrent: 1e-12,
  dropResistance: 0.3,
  /** The most current one output may carry (A). */
  maxCurrent: 2,
} as const;

/** The module's single row of header Pins, left to right as on the board. */
const L298N_PINS: readonly [string, string, string, boolean][] = [
  ['out1', 'OUT1', 'pin.mcu.labelled', false],
  ['out2', 'OUT2', 'pin.mcu.labelled', false],
  ['vs', '12V', 'pin.mcu.labelled', false],
  ['gnd', 'GND', 'pin.ground', false],
  ['v5', '5V', 'pin.mcu.fiveVolts', true],
  ['ena', 'ENA', 'pin.mcu.labelled', true],
  ['in1', 'IN1', 'pin.mcu.labelled', false],
  ['in2', 'IN2', 'pin.mcu.labelled', false],
  ['in3', 'IN3', 'pin.mcu.labelled', true],
  ['in4', 'IN4', 'pin.mcu.labelled', true],
  ['enb', 'ENB', 'pin.mcu.labelled', true],
  ['out3', 'OUT3', 'pin.mcu.labelled', true],
  ['out4', 'OUT4', 'pin.mcu.labelled', true],
];

/**
 * One H-bridge's switches, set by two logic blocks. While EN is high the
 * low-side block closes OUTa's switch to ground when INa is low, and the
 * high-side block (its inputs inverted) closes OUTa's switch to the motor
 * supply when INa is high. While EN is low every switch is open, so the motor
 * coasts. The switches are the blocks' open-drain outputs: the high-side
 * block stands on the motor supply, powered by a small bootstrap supply above
 * it, as a high-side driver's gate drive is.
 */
function bridge(
  id: string,
  en: string,
  a: string,
  b: string,
  n: readonly [number, number],
): DigitalBlockPrimitive[] {
  const block = (side: 'High' | 'Low'): DigitalBlockPrimitive => ({
    id: `${id}${side}`,
    kind: 'digitalBlock',
    logic: 'halfBridgePair',
    // TTL-level inputs: compared with half the 5 V logic supply, not the motor supply.
    inputs: {
      en: { terminal: en, against: '#ref' },
      a1: { terminal: a, against: '#ref', ...(side === 'High' && { inverted: true }) },
      a2: { terminal: b, against: '#ref', ...(side === 'High' && { inverted: true }) },
    },
    outputs: {
      y1: { terminal: `#${side === 'High' ? 'h' : 'l'}${n[0]}`, type: 'openDrain' },
      y2: { terminal: `#${side === 'High' ? 'h' : 'l'}${n[1]}`, type: 'openDrain' },
    },
    power: side === 'High' ? { vcc: '#boot', gnd: 'vs' } : { vcc: 'v5', gnd: 'gnd' },
    propagationDelay: L298N.delay,
    outputResistance: 1,
  });
  return [block('High'), block('Low')];
}

/**
 * The drops on one output: like the L298's Darlington source, two diode drops
 * from the high-side switch to the output; like its saturated sink, one drop
 * from the output to the low-side switch. About 2 V in total at a small
 * motor's current, more as the current grows. Flyback diodes clamp the output
 * to the supply and to ground, as on the module.
 */
function outputStage(n: number): PrimitiveDefinition[] {
  const out = `out${n}`;
  const diode = (id: string, anode: string, cathode: string): PrimitiveDefinition => ({
    id,
    kind: 'diode',
    terminals: [anode, cathode],
    saturationCurrent: L298N.dropSaturationCurrent,
    emissionCoefficient: 1,
    seriesResistance: L298N.dropResistance,
  });
  const clamp = (id: string, anode: string, cathode: string): PrimitiveDefinition => ({
    id,
    kind: 'diode',
    terminals: [anode, cathode],
    saturationCurrent: 1e-9,
    emissionCoefficient: 1.9,
    seriesResistance: 0.1,
  });
  return [
    // The output's off-state leakage to ground: it also keeps a coasting motor tied to the
    // rest of the Circuit, so the solver can still place its voltages.
    { id: `leakOut${n}`, kind: 'resistor', terminals: [out, 'gnd'], resistance: 10e3 },
    // Small leaks keep the inner nodes defined while every switch is open.
    { id: `leakHigh${n}`, kind: 'resistor', terminals: [`#h${n}`, out], resistance: 100e3 },
    { id: `leakMid${n}`, kind: 'resistor', terminals: [`#m${n}`, out], resistance: 100e3 },
    { id: `leakLow${n}`, kind: 'resistor', terminals: [`#l${n}`, out], resistance: 100e3 },
    diode(`source${n}`, `#h${n}`, `#m${n}`),
    diode(`sourceOut${n}`, `#m${n}`, out),
    diode(`sink${n}`, out, `#l${n}`),
    clamp(`clampHigh${n}`, out, 'vs'),
    clamp(`clampLow${n}`, 'gnd', out),
  ];
}

export const l298nDriver: ComponentDefinition = {
  id: 'l298n-driver',
  nameKey: 'component.l298nDriver.name',
  descriptionKey: 'component.l298nDriver.description',
  category: 'ic',
  group: 'microcontrollers',
  geometry: { kind: 'motorDriverModule' },
  pins: L298N_PINS.map(([id, name, key, optional], x) => pin(id, name, key, x, 0, optional)),
  settings: {
    // Fitted as the module ships: both bridges always enabled, and 5 V made on board.
    enaJumper: { type: 'boolean', default: true },
    enbJumper: { type: 'boolean', default: true },
    regulatorJumper: { type: 'boolean', default: true },
  },
  electrical: [
    // The enable jumpers join ENA and ENB to the module's 5 V.
    { id: 'jumperA', kind: 'switch', terminals: ['ena', 'v5'], closed: { flag: 'enaJumper' } },
    { id: 'jumperB', kind: 'switch', terminals: ['enb', 'v5'], closed: { flag: 'enbJumper' } },
    // Weak pull-downs: an input with nothing wired to it (or ENA/ENB with the jumper off)
    // reads low, so an unused bridge stays off.
    ...['ena', 'enb', 'in1', 'in2', 'in3', 'in4'].map((input): PrimitiveDefinition => ({
      id: `pull_${input}`,
      kind: 'resistor',
      terminals: [input, 'gnd'],
      resistance: 47e3,
    })),
    // The 78M05 regulator, from the motor supply to the 5 V terminal while its jumper is on.
    {
      id: 'jumperReg',
      kind: 'switch',
      terminals: ['vs', '#reg'],
      closed: { flag: 'regulatorJumper' },
    },
    { id: 'regBias', kind: 'resistor', terminals: ['#reg', '#regRef'], resistance: 470 },
    {
      id: 'regZener',
      kind: 'diode',
      terminals: ['gnd', '#regRef'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: 5.62,
      breakdownCurrent: 1e-3,
    },
    {
      id: 'regPass',
      kind: 'bjt',
      terminals: ['#reg', '#regRef', 'v5'],
      polarity: 'npn',
      saturationCurrent: 1e-13,
      forwardBeta: 400,
      reverseBeta: 1,
    },
    // The input threshold: half the 5 V logic supply.
    { id: 'refHigh', kind: 'resistor', terminals: ['v5', '#ref'], resistance: 10e3 },
    { id: 'refLow', kind: 'resistor', terminals: ['#ref', 'gnd'], resistance: 10e3 },
    // The L298's logic supply current: about 25 mA at 5 V.
    { id: 'logic', kind: 'resistor', terminals: ['v5', 'gnd'], resistance: 200 },
    // The red power LED and its 1 kΩ resistor across the 5 V supply.
    {
      id: 'led',
      kind: 'diode',
      terminals: ['v5', '#led'],
      saturationCurrent: LED_SATURATION_CURRENT.red,
      emissionCoefficient: LED_EMISSION_COEFFICIENT,
      seriesResistance: LED_SERIES_RESISTANCE,
    },
    { id: 'ledResistor', kind: 'resistor', terminals: ['#led', 'gnd'], resistance: 1e3 },
    // The high-side switches' gate drive: 5 V above the motor supply.
    { id: 'bootstrap', kind: 'voltageSource', terminals: ['#boot', 'vs'], voltage: 5 },
    ...bridge('bridgeA', 'ena', 'in1', 'in2', [1, 2]),
    ...bridge('bridgeB', 'enb', 'in3', 'in4', [3, 4]),
    ...[1, 2, 3, 4].flatMap(outputStage),
  ],
  ratings: {
    maxCurrent: L298N.maxCurrent,
    ratedChannels: [1, 2, 3, 4].flatMap((n) => [
      { primitive: `sourceOut${n}`, nameKey: 'channel.output' },
      { primitive: `sink${n}`, nameKey: 'channel.output' },
    ]),
    whenDamaged: 'open',
  },
  lights: [{ primitive: 'led', colour: 'red', fullCurrent: 0.003 }],
};

/** The modules, in parts-drawer order. */
export const interfaceModuleComponents: readonly ComponentDefinition[] = [
  levelShifter,
  l298nDriver,
];
