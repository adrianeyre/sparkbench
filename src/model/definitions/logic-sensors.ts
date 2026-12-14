import type {
  ComponentDefinition,
  DigitalBlockPrimitive,
  DigitalLogic,
  PinDefinition,
  PrimitiveDefinition,
} from './types';

/**
 * Phase 3 Components (PRD §6.2): logic ICs, the 555 timer, a servo, sensors
 * and the function generator. ICs are behavioural macro-models built from the
 * closed primitive set around the digital block (ADR-0005, ADR-0014).
 */

/** Translation key for an IC Pin, named from its datasheet label and number. */
export const IC_PIN_KEY = 'pin.ic.numbered';

/**
 * DIP Pins numbered the datasheet way: Pin 1 at the anchor, counting along the
 * near row, then back along the far row across the breadboard's centre gap.
 */
export function dipPins(
  labels: readonly string[],
  optional: ReadonlySet<number> = new Set(),
): PinDefinition[] {
  const n = labels.length;
  return labels.map((name, i) => {
    const number = i + 1;
    const near = number <= n / 2;
    return {
      id: String(number),
      name,
      nameKey: IC_PIN_KEY,
      offset: near ? { x: i, z: 0 } : { x: n - number, z: -3 },
      ...(optional.has(number) && { optional: true }),
    };
  });
}

/** 74HC-series logic at 5 V: ~10 ns per gate, ~50 Ω output resistance. */
const HC_DELAY = 10e-9;
const HC_OUTPUT_RESISTANCE = 50;

function gate(
  id: string,
  logic: DigitalLogic,
  inputs: readonly string[],
  output: string,
  power: { vcc: string; gnd: string },
): DigitalBlockPrimitive {
  return {
    id,
    kind: 'digitalBlock',
    logic,
    inputs: Object.fromEntries(inputs.map((pin, i) => [i === 0 ? 'a' : 'b', { terminal: pin }])),
    outputs: { y: { terminal: output } },
    power,
    propagationDelay: HC_DELAY,
    outputResistance: HC_OUTPUT_RESISTANCE,
  };
}

const ALL_LOGIC_PINS = (n: number, power: readonly number[]) =>
  new Set(Array.from({ length: n }, (_, i) => i + 1).filter((p) => !power.includes(p)));

/** The 74HC08/32/00/86 pinout: four 2-input gates, GND on 7 and VCC on 14. */
const QUAD_GATE_LABELS = [
  '1A',
  '1B',
  '1Y',
  '2A',
  '2B',
  '2Y',
  'GND',
  '3Y',
  '3A',
  '3B',
  '4Y',
  '4A',
  '4B',
  'VCC',
];
const QUAD_GATES: readonly (readonly [string, string, string])[] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['9', '10', '8'],
  ['12', '13', '11'],
];

function quadGateIc(
  id: string,
  key: string,
  logic: DigitalLogic,
  part: string,
): ComponentDefinition {
  return {
    id,
    nameKey: `component.${key}.name`,
    descriptionKey: `component.${key}.description`,
    category: 'ic',
    group: 'logic',
    geometry: { kind: 'dip', params: { pins: 14, label: part } },
    pins: dipPins(QUAD_GATE_LABELS, ALL_LOGIC_PINS(14, [7, 14])),
    settings: {},
    electrical: QUAD_GATES.map(([a, b, y], i) =>
      gate(`g${i + 1}`, logic, [a, b], y, { vcc: '14', gnd: '7' }),
    ),
  };
}

export const andGate = quadGateIc('and-gate', 'andGate', 'and', '74HC08');
export const orGate = quadGateIc('or-gate', 'orGate', 'or', '74HC32');
export const nandGate = quadGateIc('nand-gate', 'nandGate', 'nand', '74HC00');
export const xorGate = quadGateIc('xor-gate', 'xorGate', 'xor', '74HC86');

/** The 74HC02 has its own pinout: outputs come first in each gate. */
export const norGate: ComponentDefinition = {
  id: 'nor-gate',
  nameKey: 'component.norGate.name',
  descriptionKey: 'component.norGate.description',
  category: 'ic',
  group: 'logic',
  geometry: { kind: 'dip', params: { pins: 14, label: '74HC02' } },
  pins: dipPins(
    ['1Y', '1A', '1B', '2Y', '2A', '2B', 'GND', '3A', '3B', '3Y', '4A', '4B', '4Y', 'VCC'],
    ALL_LOGIC_PINS(14, [7, 14]),
  ),
  settings: {},
  electrical: [
    ['2', '3', '1'],
    ['5', '6', '4'],
    ['8', '9', '10'],
    ['11', '12', '13'],
  ].map(([a, b, y], i) => gate(`g${i + 1}`, 'nor', [a!, b!], y!, { vcc: '14', gnd: '7' })),
};

/** 74HC04: six inverters. */
export const notGate: ComponentDefinition = {
  id: 'not-gate',
  nameKey: 'component.notGate.name',
  descriptionKey: 'component.notGate.description',
  category: 'ic',
  group: 'logic',
  geometry: { kind: 'dip', params: { pins: 14, label: '74HC04' } },
  pins: dipPins(
    ['1A', '1Y', '2A', '2Y', '3A', '3Y', 'GND', '4Y', '4A', '5Y', '5A', '6Y', '6A', 'VCC'],
    ALL_LOGIC_PINS(14, [7, 14]),
  ),
  settings: {},
  electrical: [
    ['1', '2'],
    ['3', '4'],
    ['5', '6'],
    ['9', '8'],
    ['11', '10'],
    ['13', '12'],
  ].map(([a, y], i) => gate(`g${i + 1}`, 'not', [a!], y!, { vcc: '14', gnd: '7' })),
};

/**
 * Weak pull-ups on the active-low preset and clear inputs, so a flip-flop
 * works with them left unconnected (a real 74HC part needs them tied to VCC).
 */
function presetClearPullUps(
  id: string,
  pre: string,
  clr: string,
  vcc: string,
): PrimitiveDefinition[] {
  return [
    { id: `${id}PrePullUp`, kind: 'resistor', terminals: [pre, vcc], resistance: 100e3 },
    { id: `${id}ClrPullUp`, kind: 'resistor', terminals: [clr, vcc], resistance: 100e3 },
  ];
}

/** 74HC74: two rising-edge D flip-flops with active-low preset and clear. */
export const dFlipFlop: ComponentDefinition = {
  id: 'd-flip-flop',
  nameKey: 'component.dFlipFlop.name',
  descriptionKey: 'component.dFlipFlop.description',
  category: 'ic',
  group: 'logic',
  geometry: { kind: 'dip', params: { pins: 14, label: '74HC74' } },
  pins: dipPins(
    [
      '1CLR',
      '1D',
      '1CLK',
      '1PRE',
      '1Q',
      '1Q̄',
      'GND',
      '2Q̄',
      '2Q',
      '2PRE',
      '2CLK',
      '2D',
      '2CLR',
      'VCC',
    ],
    ALL_LOGIC_PINS(14, [7, 14]),
  ),
  settings: {},
  electrical: [
    { clr: '1', d: '2', clk: '3', pre: '4', q: '5', qn: '6' },
    { clr: '13', d: '12', clk: '11', pre: '10', q: '9', qn: '8' },
  ].flatMap((p, i): PrimitiveDefinition[] => [
    ...presetClearPullUps(`ff${i + 1}`, p.pre, p.clr, '14'),
    {
      id: `ff${i + 1}`,
      kind: 'digitalBlock',
      logic: 'dFlipFlop',
      inputs: {
        d: { terminal: p.d },
        clk: { terminal: p.clk },
        pre: { terminal: p.pre },
        clr: { terminal: p.clr },
      },
      outputs: { q: { terminal: p.q }, qn: { terminal: p.qn } },
      power: { vcc: '14', gnd: '7' },
      propagationDelay: 15e-9,
      outputResistance: HC_OUTPUT_RESISTANCE,
    },
  ]),
};

/** 74HC112: two falling-edge JK flip-flops with active-low preset and clear. */
export const jkFlipFlop: ComponentDefinition = {
  id: 'jk-flip-flop',
  nameKey: 'component.jkFlipFlop.name',
  descriptionKey: 'component.jkFlipFlop.description',
  category: 'ic',
  group: 'logic',
  geometry: { kind: 'dip', params: { pins: 16, label: '74HC112' } },
  pins: dipPins(
    [
      '1CLK',
      '1K',
      '1J',
      '1PRE',
      '1Q',
      '1Q̄',
      '2Q̄',
      'GND',
      '2Q',
      '2PRE',
      '2J',
      '2K',
      '2CLK',
      '2CLR',
      '1CLR',
      'VCC',
    ],
    ALL_LOGIC_PINS(16, [8, 16]),
  ),
  settings: {},
  electrical: [
    { clk: '1', k: '2', j: '3', pre: '4', q: '5', qn: '6', clr: '15' },
    { clk: '13', k: '12', j: '11', pre: '10', q: '9', qn: '7', clr: '14' },
  ].flatMap((p, i): PrimitiveDefinition[] => [
    ...presetClearPullUps(`ff${i + 1}`, p.pre, p.clr, '16'),
    {
      id: `ff${i + 1}`,
      kind: 'digitalBlock',
      logic: 'jkFlipFlop',
      inputs: {
        j: { terminal: p.j },
        k: { terminal: p.k },
        clk: { terminal: p.clk },
        pre: { terminal: p.pre },
        clr: { terminal: p.clr },
      },
      outputs: { q: { terminal: p.q }, qn: { terminal: p.qn } },
      power: { vcc: '16', gnd: '8' },
      propagationDelay: 15e-9,
      outputResistance: HC_OUTPUT_RESISTANCE,
    },
  ]),
};

/** 74HC393 Pin labels, Pin 1 first (datasheet order). */
export const COUNTER_393_PINOUT = [
  '1CP̄',
  '1MR',
  '1Q0',
  '1Q1',
  '1Q2',
  '1Q3',
  'GND',
  '2Q3',
  '2Q2',
  '2Q1',
  '2Q0',
  '2MR',
  '2CP̄',
  'VCC',
] as const;

/** 74HC393: two 4-bit binary ripple counters, counting on the clock's falling edge. */
export const binaryCounter393: ComponentDefinition = {
  id: 'counter-74hc393',
  nameKey: 'component.counter393.name',
  descriptionKey: 'component.counter393.description',
  category: 'ic',
  group: 'logic',
  geometry: { kind: 'dip', params: { pins: 14, label: '74HC393' } },
  pins: dipPins(COUNTER_393_PINOUT, ALL_LOGIC_PINS(14, [7, 14])),
  settings: {},
  electrical: [
    { cp: '1', mr: '2', q: ['3', '4', '5', '6'] },
    { cp: '13', mr: '12', q: ['11', '10', '9', '8'] },
  ].map((p, i) => ({
    id: `counter${i + 1}`,
    kind: 'digitalBlock',
    logic: 'binaryCounter',
    inputs: { clk: { terminal: p.cp }, mr: { terminal: p.mr } },
    outputs: Object.fromEntries(p.q.map((pin, bit) => [`q${bit}`, { terminal: pin }])),
    power: { vcc: '14', gnd: '7' },
    propagationDelay: 12e-9,
    outputResistance: HC_OUTPUT_RESISTANCE,
    params: { stageDelay: 6e-9 },
  })),
};

/**
 * NE555 timer: the internal 3 × 5 kΩ divider sets the comparator references
 * (2/3 and 1/3 of the supply, or set by the Control Pin), the threshold and
 * trigger comparators drive an SR flip-flop, and the discharge transistor is
 * an open-drain output. Reset has a weak internal pull-up, so it can be left
 * unconnected.
 */
export const timer555: ComponentDefinition = {
  id: 'timer-555',
  nameKey: 'component.timer555.name',
  descriptionKey: 'component.timer555.description',
  category: 'ic',
  group: 'logic',
  geometry: { kind: 'dip', params: { pins: 8, label: 'NE555' } },
  pins: dipPins(
    ['GND', 'TRIG', 'OUT', 'RESET', 'CTRL', 'THR', 'DIS', 'VCC'],
    new Set([3, 4, 5, 7]),
  ),
  settings: {},
  electrical: [
    { id: 'divider1', kind: 'resistor', terminals: ['8', '5'], resistance: 5000 },
    { id: 'divider2', kind: 'resistor', terminals: ['5', '#low'], resistance: 5000 },
    { id: 'divider3', kind: 'resistor', terminals: ['#low', '1'], resistance: 5000 },
    { id: 'resetPullUp', kind: 'resistor', terminals: ['4', '8'], resistance: 100e3 },
    {
      id: 'control',
      kind: 'digitalBlock',
      logic: 'timer555',
      inputs: {
        threshold: { terminal: '6', against: '5' },
        trigger: { terminal: '2', against: '#low', inverted: true },
        reset: { terminal: '4' },
      },
      outputs: {
        out: { terminal: '3' },
        discharge: { terminal: '7', type: 'openDrain' },
      },
      power: { vcc: '8', gnd: '1' },
      propagationDelay: 100e-9,
      outputResistance: 10,
    },
  ],
};

/** A 9 g hobby servo on a 3-pin lead: 1–2 ms pulses at ~50 Hz set 0–180°. */
export const servo: ComponentDefinition = {
  id: 'servo',
  nameKey: 'component.servo.name',
  descriptionKey: 'component.servo.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'servo' },
  pins: [
    { id: 'gnd', name: 'GND', nameKey: 'pin.ground', offset: { x: 0, z: 0 } },
    { id: 'vplus', name: 'V+', nameKey: 'pin.supply', offset: { x: 1, z: 0 } },
    { id: 'signal', name: 'SIG', nameKey: 'pin.signal', offset: { x: 2, z: 0 } },
  ],
  settings: {},
  electrical: [
    // About 10 mA while holding position at 5 V.
    { id: 'draw', kind: 'resistor', terminals: ['vplus', 'gnd'], resistance: 500 },
    {
      id: 'control',
      kind: 'digitalBlock',
      logic: 'servo',
      inputs: { signal: { terminal: 'signal' } },
      outputs: {},
      power: { vcc: 'vplus', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      params: { minPulse: 1e-3, maxPulse: 2e-3, range: 180, slewRate: 600, startAngle: 0 },
    },
  ],
};

/**
 * Light-dependent resistor (GL5528-like): about 10 kΩ at 10 lux, falling
 * along a straight line on log–log axes (γ = 0.7), 1 MΩ in the dark.
 */
export const LDR_CURVE = {
  type: 'power',
  r0: 10e3,
  x0: 10,
  gamma: 0.7,
  min: 100,
  max: 1e6,
} as const;

export const ldr: ComponentDefinition = {
  id: 'ldr',
  nameKey: 'component.ldr.name',
  descriptionKey: 'component.ldr.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'ldr' },
  pins: [
    { id: '1', name: '1', nameKey: 'pin.lead1', offset: { x: 0, z: 0 } },
    { id: '2', name: '2', nameKey: 'pin.lead2', offset: { x: 2, z: 0 } },
  ],
  settings: {},
  stimuli: {
    light: {
      type: 'number',
      unit: 'lx',
      default: 300,
      min: 1,
      max: 10_000,
      step: 1,
      logarithmic: true,
    },
  },
  electrical: [
    {
      id: 'r',
      kind: 'resistor',
      terminals: ['1', '2'],
      resistance: 10e3,
      response: { stimulus: 'light', curve: LDR_CURVE },
    },
  ],
};

/** NTC thermistor: 10 kΩ at 25 °C, β = 3950 K. */
export const THERMISTOR_CURVE = { type: 'beta', r25: 10e3, beta: 3950 } as const;

export const thermistor: ComponentDefinition = {
  id: 'thermistor',
  nameKey: 'component.thermistor.name',
  descriptionKey: 'component.thermistor.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'thermistor' },
  pins: [
    { id: '1', name: '1', nameKey: 'pin.lead1', offset: { x: 0, z: 0 } },
    { id: '2', name: '2', nameKey: 'pin.lead2', offset: { x: 2, z: 0 } },
  ],
  settings: {},
  stimuli: {
    temperature: { type: 'number', unit: '°C', default: 25, min: -20, max: 100, step: 1 },
  },
  electrical: [
    {
      id: 'r',
      kind: 'resistor',
      terminals: ['1', '2'],
      resistance: 10e3,
      response: { stimulus: 'temperature', curve: THERMISTOR_CURVE },
    },
  ],
};

/** Magnet distance Stimulus shared by the reed switch and the Hall sensor (mm). */
const MAGNET_DISTANCE = {
  type: 'number',
  unit: 'mm',
  default: 50,
  min: 0,
  max: 100,
  step: 1,
} as const;

/** Reed switch closes when the magnet is within 10 mm and opens beyond 15 mm. */
export const REED_CLOSE_MM = 10;
export const REED_OPEN_MM = 15;

export const reedSwitch: ComponentDefinition = {
  id: 'reed-switch',
  nameKey: 'component.reedSwitch.name',
  descriptionKey: 'component.reedSwitch.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'reedSwitch' },
  pins: [
    { id: '1', name: '1', nameKey: 'pin.lead1', offset: { x: 0, z: 0 } },
    { id: '2', name: '2', nameKey: 'pin.lead2', offset: { x: 4, z: 0 } },
  ],
  settings: {},
  stimuli: { magnetDistance: MAGNET_DISTANCE },
  electrical: [
    {
      id: 's',
      kind: 'switch',
      terminals: ['1', '2'],
      closed: 0,
      stimulus: 'magnetDistance',
      threshold: { closeAtOrBelow: REED_CLOSE_MM, openAbove: REED_OPEN_MM },
    },
  ],
};

/** Digital Hall-effect sensor: output high with a magnet within 10 mm, low beyond 15 mm. */
export const hallSensor: ComponentDefinition = {
  id: 'hall-sensor',
  nameKey: 'component.hallSensor.name',
  descriptionKey: 'component.hallSensor.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'hallSensor' },
  pins: [
    { id: 'vcc', name: 'VCC', nameKey: 'pin.supply', offset: { x: 0, z: 0 } },
    { id: 'gnd', name: 'GND', nameKey: 'pin.ground', offset: { x: 1, z: 0 } },
    { id: 'out', name: 'OUT', nameKey: 'pin.output', offset: { x: 2, z: 0 } },
  ],
  settings: {},
  stimuli: { magnetDistance: MAGNET_DISTANCE },
  electrical: [
    { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: 1000 },
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'hallSensor',
      inputs: {},
      outputs: { out: { terminal: 'out' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { operate: REED_CLOSE_MM, release: REED_OPEN_MM },
    },
  ],
};

/** HC-SR04-style ultrasonic distance sensor; the obstacle distance Stimulus is in cm. */
export const ultrasonicSensor: ComponentDefinition = {
  id: 'ultrasonic-sensor',
  nameKey: 'component.ultrasonic.name',
  descriptionKey: 'component.ultrasonic.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'ultrasonic' },
  pins: [
    { id: 'vcc', name: 'VCC', nameKey: 'pin.supply', offset: { x: 0, z: 0 } },
    { id: 'trig', name: 'Trig', nameKey: 'pin.trigger', offset: { x: 1, z: 0 } },
    { id: 'echo', name: 'Echo', nameKey: 'pin.echo', offset: { x: 2, z: 0 } },
    { id: 'gnd', name: 'GND', nameKey: 'pin.ground', offset: { x: 3, z: 0 } },
  ],
  settings: {},
  stimuli: {
    distance: { type: 'number', unit: 'cm', default: 100, min: 2, max: 400, step: 1 },
  },
  electrical: [
    // About 15 mA at 5 V.
    { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: 333 },
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'ultrasonic',
      inputs: { trigger: { terminal: 'trig' } },
      outputs: { echo: { terminal: 'echo' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { minTrigger: 10e-6, burst: 200e-6, maxRange: 4, timeout: 38e-3 },
    },
  ],
};

/**
 * A bench function generator with flying leads (#63, minimal): square, sine
 * or triangle at a set frequency, amplitude (peak) and DC offset, and a duty
 * cycle for square waves, through a fixed 50 Ω output resistance.
 */
export const FUNCTION_GENERATOR_WAVEFORMS = ['square', 'sine', 'triangle'] as const;

export const functionGenerator: ComponentDefinition = {
  id: 'function-generator',
  nameKey: 'component.functionGenerator.name',
  descriptionKey: 'component.functionGenerator.description',
  category: 'source',
  group: 'power',
  geometry: { kind: 'functionGenerator' },
  pins: [
    { id: 'positive', name: '+', nameKey: 'pin.output', offset: { x: 0, z: 0 } },
    { id: 'negative', name: '−', nameKey: 'pin.negative', offset: { x: 0, z: 1 } },
  ],
  settings: {
    waveform: { type: 'enum', options: FUNCTION_GENERATOR_WAVEFORMS, default: 'square' },
    frequency: { type: 'number', unit: 'Hz', default: 1, min: 0.01, max: 100_000 },
    amplitude: { type: 'number', unit: 'V', default: 2.5, min: 0, max: 10 },
    offset: { type: 'number', unit: 'V', default: 2.5, min: -10, max: 10 },
    duty: { type: 'number', unit: '%', default: 50, min: 1, max: 99 },
  },
  electrical: [
    {
      id: 'source',
      kind: 'voltageSource',
      terminals: ['positive', 'negative'],
      voltage: { setting: 'offset' },
      seriesResistance: 50,
      waveform: {
        shapeSetting: 'waveform',
        frequency: { setting: 'frequency' },
        amplitude: { setting: 'amplitude' },
        offset: { setting: 'offset' },
        duty: { product: [{ setting: 'duty' }, 0.01] },
      },
    },
  ],
  referencePin: 'negative',
};

/** In parts-drawer order, after the Phase 1 Components. */
/** Logic ICs, the 555, sensors, the servo and the function generator (#67–#75). */
export const logicAndSensorComponents: readonly ComponentDefinition[] = [
  functionGenerator,
  andGate,
  orGate,
  notGate,
  nandGate,
  norGate,
  xorGate,
  dFlipFlop,
  jkFlipFlop,
  binaryCounter393,
  timer555,
  ldr,
  thermistor,
  reedSwitch,
  hallSensor,
  ultrasonicSensor,
  servo,
];
