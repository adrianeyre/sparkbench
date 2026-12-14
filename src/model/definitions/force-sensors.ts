import type { ComponentDefinition, PinDefinition, PrimitiveDefinition } from './types';

/**
 * Force, electrical, water and body sensors (#240, ADR-0093): an HX711
 * load-cell amplifier and a bar load cell, an INA219 and an ACS712 current
 * sensor, a voltage sensor module, a capacitive soil-moisture sensor, a
 * YF-S201-style water-flow sensor and a MAX30102 heart-rate and SpO₂ sensor.
 *
 * Every one is built from the closed primitive set (ADR-0005). What they
 * measure comes from the solved Circuit wherever the real part measures a
 * voltage or current: the load cell is a bridge of four strain-gauge
 * resistors that the HX711 reads differentially, the INA219 reads the voltage
 * across its own 0.1 Ω shunt, and the ACS712's output is a voltage-controlled
 * current source driven by the drop across its 1.2 mΩ conductor. The flow
 * and pulse sensors read Stimuli (ADR-0022): a flow rate, a finger and a
 * heart rate.
 */

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

const pin = (id: string, name: string, nameKey: string, x: number, z = 0, optional = false) =>
  ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional }) }) as PinDefinition;

const labelled = (id: string, name: string, x: number, z = 0, optional = false) =>
  pin(id, name, 'pin.mcu.labelled', x, z, optional);

const resistor = (id: string, a: string, b: string, resistance: number): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

/**
 * A 5 V module's supply rating: damaged above 6.5 V (a 9 V battery, say) or
 * with its supply reversed (ADR-0016). Its supply draw is the rated primitive.
 */
const SUPPLY_RATINGS = {
  maxVoltage: 6.5,
  maxReverseVoltage: 0.5,
  ratedPrimitive: 'draw',
  whenDamaged: 'open',
} as const;

// ---------------------------------------------------------------------------
// HX711 load-cell amplifier and a bar load cell
// ---------------------------------------------------------------------------

export const HX711 = {
  /** Conversions a second with the module's RATE pin tied low. */
  rate: 10,
  /** The module's excitation (E+) comes from VCC through its regulator transistor. */
  excitationResistance: 47,
  /** Input pins to E− (Ω): the ADC's inputs barely load the bridge. */
  inputResistance: 10e6,
} as const;

/**
 * The HX711 module: GND, DT, SCK and VCC on one side (in the breadboard's
 * near row) and the load-cell pads E+, E−, A−, A+, B− and B+ across the gap,
 * as on the green module. Channel A reads at a gain of 128 or 64, channel B
 * at 32, picked by the clock pulses after each reading.
 */
export const hx711Module: ComponentDefinition = {
  id: 'hx711-module',
  ...names('hx711Module'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'forceSensor', params: { style: 'hx711' } },
  pins: [
    // The first Pin is the Component's origin, so the near row starts at 0.
    pin('gnd', 'GND', 'pin.ground', 0),
    labelled('dt', 'DT', 1),
    pin('sck', 'SCK', 'pin.clock', 2),
    pin('vcc', 'VCC', 'pin.supply', 3),
    labelled('ep', 'E+', -1, -3),
    labelled('em', 'E−', 0, -3),
    labelled('am', 'A−', 1, -3),
    labelled('ap', 'A+', 2, -3),
    labelled('bm', 'B−', 3, -3, true),
    labelled('bp', 'B+', 4, -3, true),
  ],
  settings: {},
  electrical: [
    // About 1.5 mA for the chip itself.
    resistor('draw', 'vcc', 'gnd', 3300),
    resistor('excite', 'vcc', 'ep', HX711.excitationResistance),
    resistor('excite-return', 'em', 'gnd', 0.5),
    resistor('in-ap', 'ap', 'em', HX711.inputResistance),
    resistor('in-am', 'am', 'em', HX711.inputResistance),
    resistor('in-bp', 'bp', 'em', HX711.inputResistance),
    resistor('in-bm', 'bm', 'em', HX711.inputResistance),
    {
      id: 'adc',
      kind: 'digitalBlock',
      logic: 'hx711',
      // The analog inputs are listed so the block knows their Nets; it reads
      // their voltages when the board clocks a conversion out.
      inputs: {
        sck: { terminal: 'sck' },
        dtLine: { terminal: 'dt' },
        ep: { terminal: 'ep' },
        ap: { terminal: 'ap' },
        am: { terminal: 'am' },
        bp: { terminal: 'bp' },
        bm: { terminal: 'bm' },
      },
      outputs: { dt: { terminal: 'dt' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-7,
      outputResistance: 100,
      params: { rate: HX711.rate },
    },
  ],
  ratings: SUPPLY_RATINGS,
  referencePin: 'gnd',
};

export const LOAD_CELL = {
  /** Each strain-gauge arm (Ω). */
  arm: 1000,
  /** Full load (g). */
  capacity: 5000,
  /** Rated output: 1.0 mV per volt of excitation at full load. */
  ratedOutput: 0.001,
} as const;

/** Each arm changes by this fraction per gram, so the bridge gives 1 mV/V at 5 kg. */
const STRAIN_PER_GRAM = LOAD_CELL.ratedOutput / LOAD_CELL.capacity;

/**
 * A 5 kg bar load cell on a base with a weighing platform, standing on the
 * Bench. Its four wires end in screw terminals: red E+, black E−, white A−
 * and green A+. Inside, four strain gauges make a Wheatstone bridge: two arms
 * stretch and two squash as weight goes on, so A+ rises and A− falls by
 * 0.5 mV per volt each at full load. Wire it the wrong way and the HX711 reads
 * nonsense, as a real one does.
 */
export const loadCell: ComponentDefinition = {
  id: 'load-cell',
  ...names('loadCell'),
  category: 'sensor',
  group: 'sensors',
  mount: 'bench',
  geometry: { kind: 'forceSensor', params: { style: 'loadCell' } },
  pins: [
    pin('ep', 'E+', 'pin.mcu.labelled', 0),
    pin('em', 'E−', 'pin.mcu.labelled', 3),
    pin('am', 'A−', 'pin.mcu.labelled', 6),
    pin('ap', 'A+', 'pin.mcu.labelled', 9),
  ],
  settings: {},
  stimuli: {
    weight: { type: 'number', unit: 'g', default: 0, min: 0, max: 5000, step: 10 },
  },
  electrical: (
    [
      ['ep', 'ap', -1],
      ['ap', 'em', 1],
      ['ep', 'am', 1],
      ['am', 'em', -1],
    ] as const
  ).map(([a, b, sign], i): PrimitiveDefinition => ({
    id: `gauge${i + 1}`,
    kind: 'resistor',
    terminals: [a, b],
    resistance: LOAD_CELL.arm,
    response: {
      stimulus: 'weight',
      curve: { type: 'strain', r0: LOAD_CELL.arm, slope: sign * STRAIN_PER_GRAM },
    },
  })),
  // A gauge burns out above about 15 V of excitation.
  ratings: { maxVoltage: 8, ratedPrimitive: 'gauge1', whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// INA219 and ACS712 current sensors, and a voltage sensor module
// ---------------------------------------------------------------------------

/** I2C addresses an INA219 module can be set to (A0 and A1 solder jumpers). */
export const INA219_ADDRESSES = ['0x40', '0x41', '0x44', '0x45'] as const;
/** The INA219 module's shunt resistor (Ω). */
export const INA219_SHUNT = 0.1;

/**
 * An INA219 current and voltage sensor module (I2C): VCC, GND, SCL, SDA,
 * VIN− and VIN+ on one header. The current to measure flows in at VIN+,
 * through the 0.1 Ω shunt, and out at VIN−; the chip reads the drop across
 * the shunt and VIN−'s voltage to ground, both from the solved Circuit.
 */
export const ina219Module: ComponentDefinition = {
  id: 'ina219-module',
  ...names('ina219Module'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'forceSensor', params: { style: 'ina219' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    labelled('vinm', 'VIN−', 4),
    labelled('vinp', 'VIN+', 5),
  ],
  settings: {
    address: { type: 'enum', options: INA219_ADDRESSES, default: '0x40' },
  },
  electrical: [
    resistor('draw', 'vcc', 'gnd', 5000),
    resistor('pullupSda', 'vcc', 'sda', 10_000),
    resistor('pullupScl', 'vcc', 'scl', 10_000),
    resistor('shunt', 'vinp', 'vinm', INA219_SHUNT),
    // The bus-voltage input's divider inside the chip (about 320 kΩ).
    resistor('busInput', 'vinm', 'gnd', 320e3),
    {
      id: 'controller',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: {
        sda: { terminal: 'sda' },
        scl: { terminal: 'scl' },
        vinp: { terminal: 'vinp' },
        vinm: { terminal: 'vinm' },
      },
      outputs: {},
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {
        address: {
          lookup: 'address',
          table: { '0x40': 0x40, '0x41': 0x41, '0x44': 0x44, '0x45': 0x45 },
        },
        // I2C_DEVICE_KINDS.ina219
        device: 219,
      },
    },
  ],
  ratings: SUPPLY_RATINGS,
  referencePin: 'gnd',
};

export const ACS712 = {
  /** Sensitivity of the 5 A part (V/A). */
  sensitivity: 0.185,
  /** Resistance of the conductor the current flows through (Ω). */
  conductor: 1.2e-3,
  /** Each resistor of the divider that sets the zero-current output to VCC/2 (Ω). */
  divider: 2000,
} as const;

/**
 * An ACS712 Hall-effect current sensor module, 5 A: VCC, OUT and GND on the
 * header, and IP+ and IP− (the screw terminal) at the far end, so it lies on
 * the Bench wired with jumpers: 31 mm long, it would cover a breadboard's
 * strips, and 5 A is more than a breadboard's contacts carry. The current
 * through IP+ to IP− flows through a 1.2 mΩ conductor, isolated from the
 * output side; the output sits at VCC/2 with no current and moves 185 mV per
 * amp. Here the drop across the conductor drives a current source into the
 * output's divider, so the output follows the real current in the Circuit.
 */
export const acs712Module: ComponentDefinition = {
  id: 'acs712-module',
  ...names('acs712Module'),
  category: 'sensor',
  group: 'sensors',
  mount: 'bench',
  geometry: { kind: 'forceSensor', params: { style: 'acs712' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('out', 'OUT', 'pin.output', 1),
    pin('gnd', 'GND', 'pin.ground', 2),
    labelled('ipp', 'IP+', 0, -3),
    labelled('ipm', 'IP−', 2, -3),
  ],
  settings: {},
  electrical: [
    // About 10 mA.
    resistor('draw', 'vcc', 'gnd', 500),
    resistor('conductor', 'ipp', 'ipm', ACS712.conductor),
    // The 2.1 kV isolation barrier: only a leak, so IP± never floats.
    resistor('isolation', 'ipm', 'gnd', 1e9),
    resistor('half-top', 'vcc', 'out', ACS712.divider),
    resistor('half-bottom', 'out', 'gnd', ACS712.divider),
    {
      id: 'hall',
      kind: 'currentSource',
      terminals: ['gnd', 'out'],
      current: 0,
      control: {
        terminals: ['ipp', 'ipm'],
        // Into the divider's Thevenin resistance (divider / 2): 185 mV per amp.
        gain: ACS712.sensitivity / (ACS712.conductor * (ACS712.divider / 2)),
      },
    },
  ],
  ratings: SUPPLY_RATINGS,
  referencePin: 'gnd',
};

export const VOLTAGE_SENSOR = { top: 30_000, bottom: 7_500 } as const;

/**
 * A voltage sensor module: a 30 kΩ and 7.5 kΩ divider that brings 0–25 V
 * down to 0–5 V for a board's analog pin. The voltage to measure goes on the
 * screw terminal (VCC, GND); the header has S (the divided voltage), + (not
 * connected) and − (joined to GND). Like the ACS712 it lies on the Bench,
 * wired with jumpers to its header and screw terminal.
 */
export const voltageSensorModule: ComponentDefinition = {
  id: 'voltage-sensor-module',
  ...names('voltageSensorModule'),
  category: 'sensor',
  group: 'sensors',
  mount: 'bench',
  geometry: { kind: 'forceSensor', params: { style: 'voltage' } },
  pins: [
    labelled('s', 'S', 0),
    labelled('plus', '+', 1, 0, true),
    pin('minus', '−', 'pin.ground', 2),
    labelled('vin', 'VCC', 0, -3),
    labelled('gnd', 'GND', 2, -3),
  ],
  internalShorts: [['gnd', 'minus']],
  settings: {},
  electrical: [
    resistor('top', 'vin', 's', VOLTAGE_SENSOR.top),
    resistor('bottom', 's', 'gnd', VOLTAGE_SENSOR.bottom),
  ],
  // Rated for 0–25 V in, which puts 20 V across the 30 kΩ resistor; 30 V in
  // (24 V across it), either way round, is past the module's range: damage.
  ratings: { maxVoltage: 20, maxReverseVoltage: 20, ratedPrimitive: 'top', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// Capacitive soil-moisture sensor v1.2
// ---------------------------------------------------------------------------

/**
 * A capacitive soil-moisture sensor v1.2: GND, VCC and AOUT. Its probe's
 * capacitance rises in wet soil, so its output falls: about 3.0 V in dry air
 * and 1.2 V in water on a 5 V supply, the other way round from the resistive
 * probe. Nothing bare touches the soil, so it doesn't corrode.
 */
export const capacitiveSoilSensor: ComponentDefinition = {
  id: 'capacitive-soil-sensor',
  ...names('capacitiveSoilSensor'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'forceSensor', params: { style: 'soil' } },
  pins: [
    pin('gnd', 'GND', 'pin.ground', 0),
    pin('vcc', 'VCC', 'pin.supply', 1),
    pin('aout', 'AOUT', 'pin.output', 2),
  ],
  settings: {},
  stimuli: {
    moisture: { type: 'number', unit: '%', default: 20, min: 0, max: 100, step: 1 },
  },
  electrical: [
    // About 5 mA for its 555 oscillator and regulator.
    resistor('draw', 'vcc', 'gnd', 1000),
    resistor('out-top', 'vcc', 'aout', 10_000),
    {
      id: 'probe',
      kind: 'resistor',
      terminals: ['aout', 'gnd'],
      resistance: 15_000,
      // 15 kΩ (3.0 V of 5 V) dry to 3.16 kΩ (1.2 V) soaked.
      response: {
        stimulus: 'moisture',
        curve: { type: 'power', r0: 15_000, x0: 1, gamma: 0.338, min: 3160, max: 15_000 },
      },
    },
  ],
  ratings: SUPPLY_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// YF-S201 water-flow sensor
// ---------------------------------------------------------------------------

export const FLOW_SENSOR = {
  /** Pulses per second for each litre a minute (Hz per L/min). */
  pulsesPerLitreMinute: 7.5,
  /** Below this flow (L/min) the rotor doesn't turn. */
  minFlow: 1,
} as const;

/**
 * A YF-S201-style water-flow sensor on the Bench: a rotor with a magnet in
 * the pipe and a Hall sensor outside it, so its yellow wire pulses 7.5 times
 * a second for every litre a minute (450 pulses a litre). Red is VCC (5–18 V)
 * and black GND; the output has a 10 kΩ pull-up to VCC inside.
 */
export const waterFlowSensor: ComponentDefinition = {
  id: 'water-flow-sensor',
  ...names('waterFlowSensor'),
  category: 'sensor',
  group: 'sensors',
  mount: 'bench',
  geometry: { kind: 'forceSensor', params: { style: 'flow' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 3),
    pin('out', 'OUT', 'pin.output', 6),
  ],
  settings: {},
  stimuli: {
    flow: { type: 'number', unit: 'L/min', default: 0, min: 0, max: 30, step: 0.5 },
  },
  electrical: [
    // About 15 mA at 5 V.
    resistor('draw', 'vcc', 'gnd', 330),
    resistor('pullup', 'vcc', 'out', 10_000),
    {
      id: 'hall',
      kind: 'digitalBlock',
      logic: 'flowSensor',
      inputs: {},
      outputs: { out: { terminal: 'out', type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { hz: FLOW_SENSOR.pulsesPerLitreMinute, minFlow: FLOW_SENSOR.minFlow },
    },
  ],
  ratings: { maxVoltage: 24, maxReverseVoltage: 0.5, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// MAX30102 heart-rate and SpO₂ sensor
// ---------------------------------------------------------------------------

export const MAX30102_ADDRESS = 0x57;

/**
 * A MAX30102 pulse oximeter and heart-rate module (I2C, fixed address 0x57):
 * VIN, SDA, SCL, INT, IRD, RD and GND. Its red and infrared LEDs shine into a
 * fingertip, and a photodiode measures the light that comes back: each
 * heartbeat swells the blood in the finger and dips the reading. Samples
 * queue in a 32-deep FIFO the board reads over I2C. Put a finger on it and
 * set the heart rate with its Stimuli.
 */
export const max30102Module: ComponentDefinition = {
  id: 'max30102-module',
  ...names('max30102Module'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'forceSensor', params: { style: 'max30102' } },
  pins: [
    labelled('vin', 'VIN', 0),
    pin('sda', 'SDA', 'pin.i2c.sda', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    labelled('int', 'INT', 3, 0, true),
    labelled('ird', 'IRD', 4, 0, true),
    labelled('rd', 'RD', 5, 0, true),
    pin('gnd', 'GND', 'pin.ground', 6),
  ],
  settings: {},
  stimuli: {
    finger: { type: 'boolean', default: false },
    heartRate: { type: 'number', unit: 'bpm', default: 72, min: 40, max: 180, step: 1 },
  },
  electrical: [
    // The LEDs' average current and the regulators: about 1 mA.
    resistor('draw', 'vin', 'gnd', 5000),
    resistor('pullupSda', 'vin', 'sda', 4700),
    resistor('pullupScl', 'vin', 'scl', 4700),
    resistor('pullupInt', 'vin', 'int', 4700),
    {
      id: 'controller',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: {},
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {
        address: MAX30102_ADDRESS,
        // I2C_DEVICE_KINDS.max30102
        device: 30102,
      },
    },
  ],
  ratings: SUPPLY_RATINGS,
  referencePin: 'gnd',
};

/** The #240 Components, in parts-drawer order. */
export const forceSensorComponents: readonly ComponentDefinition[] = [
  hx711Module,
  loadCell,
  ina219Module,
  acs712Module,
  voltageSensorModule,
  capacitiveSoilSensor,
  waterFlowSensor,
  max30102Module,
];

/** How each is drawn on the schematic (as in `LIBRARY_SCHEMATIC`): a labelled block. */
export const FORCE_SENSOR_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block: { readonly name: string; readonly dip: false };
      readonly prefix: string;
    }
  >
> = {
  'hx711-module': { block: { name: 'HX711', dip: false }, prefix: 'U' },
  'load-cell': { block: { name: 'LOAD CELL', dip: false }, prefix: 'LC' },
  'ina219-module': { block: { name: 'INA219', dip: false }, prefix: 'U' },
  'acs712-module': { block: { name: 'ACS712', dip: false }, prefix: 'U' },
  'voltage-sensor-module': { block: { name: 'V SENSE', dip: false }, prefix: 'U' },
  'capacitive-soil-sensor': { block: { name: 'SOIL', dip: false }, prefix: 'U' },
  'water-flow-sensor': { block: { name: 'FLOW', dip: false }, prefix: 'FS' },
  'max30102-module': { block: { name: 'MAX30102', dip: false }, prefix: 'U' },
};
