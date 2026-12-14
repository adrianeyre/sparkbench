import {
  LED_EMISSION_COEFFICIENT,
  LED_SATURATION_CURRENT,
  LED_SERIES_RESISTANCE,
} from './components';
import type {
  ComponentDefinition,
  DigitalBlockPrimitive,
  Param,
  PinDefinition,
  PrimitiveDefinition,
} from './types';

/**
 * Motors and motor drivers (#243, ADR-0095), each from the closed primitive
 * set (ADR-0005):
 *
 * - **Stepper motors** (28BYJ-48, NEMA17, X27 gauge): each coil is a resistor,
 *   and a `stepper` digital block reads which coils are energised and which
 *   way, through comparators across them (an internal 1 V offset so a coil
 *   with no current reads as off). The field points where the energised coils
 *   point; the rotor turns to it a half or full step at a time. A field
 *   opposite the rotor has no way to turn it (the rotor jitters), and a field
 *   that moves on faster than the rotor can follow leaves it behind (it skips).
 *   Each motor's block is powered from an internal 5 V source on one of its
 *   own coil ends, so it always reads its coils, whatever drives them.
 * - **Drivers**: the ULN2003 board (four Darlington switches to ground, with
 *   clamp diodes and an LED each), the A4988 and DRV8825 (a STEP/DIR
 *   translator driving two H-bridges, with microstepping set by the MS Pins
 *   and a current limit set by the pot), the TB6612FNG (two H-bridges with
 *   PWM, IN1/IN2 and STBY) and the PCA9685 (16 PWM outputs set over I2C).
 * - **N20 gear motor with a Hall encoder**: the `dc-motor` model with N20
 *   constants, and a `hallEncoder` block that turns its speed into A/B
 *   quadrature pulses.
 * - **Continuous-rotation servo**: a servo whose pulse width sets speed and
 *   direction, not angle.
 *
 * Modules with a separate motor supply rate each supply on its own
 * (`ratings.supplies`), so a reversed supply, too high a voltage, or motor
 * power without logic power gives a Fault.
 */

const pin = (
  id: string,
  name: string,
  nameKey: string,
  x: number,
  z = 0,
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional }) });

const labelled = (id: string, name: string, x: number, z = 0, optional = false) =>
  pin(id, name, 'pin.mcu.labelled', x, z, optional);

const resistor = (id: string, a: string, b: string, resistance: Param): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

const source = (id: string, plus: string, minus: string, voltage: number): PrimitiveDefinition => ({
  id,
  kind: 'voltageSource',
  terminals: [plus, minus],
  voltage,
});

/** A clamp (flyback) diode from `anode` to `cathode`. */
const clamp = (id: string, anode: string, cathode: string): PrimitiveDefinition => ({
  id,
  kind: 'diode',
  terminals: [anode, cathode],
  saturationCurrent: 1e-9,
  emissionCoefficient: 1.9,
  seriesResistance: 0.5,
});

/** A small red indicator LED. */
const led = (id: string, anode: string, cathode: string): PrimitiveDefinition => ({
  id,
  kind: 'diode',
  terminals: [anode, cathode],
  saturationCurrent: LED_SATURATION_CURRENT.red,
  emissionCoefficient: LED_EMISSION_COEFFICIENT,
  seriesResistance: LED_SERIES_RESISTANCE,
});

// ---------------------------------------------------------------------------
// The stepper motor model
// ---------------------------------------------------------------------------

/** How a stepper's coils are wired: 0 unipolar (four phases from a common), 1 bipolar (two coils). */
export const STEPPER_WIRING = { unipolar: 0, bipolar: 1 } as const;

/** A coil reads as energised once this much voltage is across it (V). */
export const COIL_THRESHOLD = 1;
/** The internal supply a stepper's block reads its coils with (V above one coil end). */
export const SENSE_SUPPLY = 5;

/** The numbers a stepper's block reads (ADR-0095). */
export interface StepperSpec {
  /** Full steps per turn of the output shaft (after any gearbox). */
  readonly stepsPerRev: number;
  /** Resistance of each coil (each phase of a unipolar motor) (Ω). */
  readonly coilResistance: number;
  /** Coil current at full torque (A): less current, less torque, and it skips sooner. */
  readonly ratedCurrent: number;
  /** Fastest it starts from rest, in full steps a second, at full current. */
  readonly pullIn: number;
  /** Fastest it runs once up to speed (full steps a second). */
  readonly maxRate: number;
  /** How fast it can gain speed (full steps a second, per second). */
  readonly acceleration: number;
  /** A pointer that stops at the ends of a dial (degrees of travel), or 0 for none. */
  readonly range: number;
}

/** 28BYJ-48: 5 V, 50 Ω a phase, 32 steps a turn through a 64:1 gearbox. */
export const STEPPER_28BYJ48: StepperSpec = {
  stepsPerRev: 2048,
  coilResistance: 50,
  ratedCurrent: 0.1,
  pullIn: 500,
  maxRate: 700,
  acceleration: 1500,
  range: 0,
};

/** A NEMA17 (17HS4401-like): 1.8° a step, 1.5 Ω and 1.7 A a coil. */
export const STEPPER_NEMA17: StepperSpec = {
  stepsPerRev: 200,
  coilResistance: 1.5,
  ratedCurrent: 1.7,
  pullIn: 800,
  maxRate: 4000,
  acceleration: 8000,
  range: 0,
};

/** An X27.168-style gauge stepper: ½° of needle a full step over 315°, 260 Ω coils for 5 V. */
export const STEPPER_X27: StepperSpec = {
  stepsPerRev: 720,
  coilResistance: 260,
  ratedCurrent: 0.019,
  pullIn: 400,
  maxRate: 1200,
  acceleration: 3000,
  range: 315,
};

const stepperParams = (spec: StepperSpec, wiring: number): Record<string, number> => ({
  wiring,
  stepsPerRev: spec.stepsPerRev,
  coilResistance: spec.coilResistance,
  ratedCurrent: spec.ratedCurrent,
  pullIn: spec.pullIn,
  maxRate: spec.maxRate,
  acceleration: spec.acceleration,
  range: spec.range,
});

/**
 * A bipolar stepper's coils and its block: coil A from `a1` to `a2`, coil B
 * from `b1` to `b2`. `ap` is true while a1 is more than 1 V above a2 (current
 * one way), `an` the other way; the same for B. `va`… read each end's voltage
 * from a2 (the block's ground) for the coil currents; they never switch.
 */
function bipolarCoils(spec: StepperSpec): PrimitiveDefinition[] {
  const never = '#vdd';
  const block: DigitalBlockPrimitive = {
    id: 'rotor',
    kind: 'digitalBlock',
    logic: 'stepper',
    inputs: {
      ap: { terminal: 'a1', against: '#a2t' },
      an: { terminal: 'a2', against: '#a1t' },
      bp: { terminal: 'b1', against: '#b2t' },
      bn: { terminal: 'b2', against: '#b1t' },
      va1: { terminal: 'a1', against: never },
      vb1: { terminal: 'b1', against: never },
      vb2: { terminal: 'b2', against: never },
    },
    outputs: {},
    power: { vcc: '#vdd', gnd: 'a2' },
    propagationDelay: 1e-6,
    outputResistance: 100,
    params: stepperParams(spec, STEPPER_WIRING.bipolar),
  };
  return [
    resistor('coilA', 'a1', 'a2', spec.coilResistance),
    resistor('coilB', 'b1', 'b2', spec.coilResistance),
    // The comparators' 1 V offsets, and the block's own supply (far above any coil end).
    source('offsetA1', '#a1t', 'a1', COIL_THRESHOLD),
    source('offsetA2', '#a2t', 'a2', COIL_THRESHOLD),
    source('offsetB1', '#b1t', 'b1', COIL_THRESHOLD),
    source('offsetB2', '#b2t', 'b2', COIL_THRESHOLD),
    source('sense', '#vdd', 'a2', SENSE_SUPPLY),
    block,
  ];
}

// ---------------------------------------------------------------------------
// 28BYJ-48 geared stepper (unipolar, 5 V)
// ---------------------------------------------------------------------------

/**
 * The 28BYJ-48's five-wire lead in its plug's order: the four phase ends,
 * then the red common. Orange is the first phase of the datasheet's sequence
 * (IN1 on a ULN2003 board), then yellow, pink and blue.
 */
export const STEPPER_28BYJ48_PHASES = ['orange', 'yellow', 'pink', 'blue'] as const;

export const stepper28byj48: ComponentDefinition = {
  id: 'stepper-28byj48',
  nameKey: 'component.stepper28byj48.name',
  descriptionKey: 'component.stepper28byj48.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'stepper28byj48' },
  pins: [
    labelled('blue', 'BLU', 0),
    labelled('pink', 'PNK', 1),
    labelled('yellow', 'YEL', 2),
    labelled('orange', 'ORG', 3),
    labelled('red', 'RED', 4),
  ],
  settings: {},
  electrical: [
    ...STEPPER_28BYJ48_PHASES.map((end, i) =>
      resistor(`phase${i + 1}`, 'red', end, STEPPER_28BYJ48.coilResistance),
    ),
    // A phase is energised once its end is pulled 1 V below the common.
    source('offset', 'red', '#th', COIL_THRESHOLD),
    source('sense', '#vdd', 'red', SENSE_SUPPLY),
    {
      id: 'rotor',
      kind: 'digitalBlock',
      logic: 'stepper',
      inputs: {
        ...Object.fromEntries(
          STEPPER_28BYJ48_PHASES.map((end, i) => [`p${i}`, { terminal: '#th', against: end }]),
        ),
        ...Object.fromEntries(
          STEPPER_28BYJ48_PHASES.map((end, i) => [`v${i}`, { terminal: end, against: '#vdd' }]),
        ),
      },
      outputs: {},
      power: { vcc: '#vdd', gnd: 'red' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      params: stepperParams(STEPPER_28BYJ48, STEPPER_WIRING.unipolar),
    },
  ],
  // 100 mA a phase at 5 V; 12 V burns the coils.
  ratings: {
    maxCurrent: 0.2,
    ratedChannels: [1, 2, 3, 4].map((n) => ({
      primitive: `phase${n}`,
      nameKey: 'channel.motorCoil',
    })),
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// ULN2003 stepper driver board
// ---------------------------------------------------------------------------

/** The ULN2003's inputs switch on above about 1.4 V (two base–emitter drops). */
export const ULN2003_THRESHOLD = 1.4;

/**
 * The board's single row of Pins: IN1–IN4, its power Pins, then the motor
 * socket in the plug's order (OUT4 first, the + common last), so a 28BYJ-48
 * lines up with it.
 */
export const uln2003Driver: ComponentDefinition = {
  id: 'uln2003-driver',
  nameKey: 'component.uln2003Driver.name',
  descriptionKey: 'component.uln2003Driver.description',
  category: 'ic',
  group: 'actuators',
  geometry: { kind: 'uln2003Board' },
  pins: [
    labelled('in1', 'IN1', 0),
    labelled('in2', 'IN2', 1),
    labelled('in3', 'IN3', 2),
    labelled('in4', 'IN4', 3),
    pin('gnd', '−', 'pin.ground', 5),
    pin('vcc', '+', 'pin.supply', 6),
    labelled('out4', 'D', 8, 0, true),
    labelled('out3', 'C', 9, 0, true),
    labelled('out2', 'B', 10, 0, true),
    labelled('out1', 'A', 11, 0, true),
    labelled('motor', '+M', 12, 0, true),
  ],
  // The motor socket's + is the board's supply.
  internalShorts: [['vcc', 'motor']],
  settings: {},
  electrical: [
    source('threshold', '#ref', 'gnd', ULN2003_THRESHOLD),
    // The board draws a little through its LEDs' leakage and the chip itself.
    resistor('draw', 'vcc', 'gnd', 22e3),
    ...[1, 2, 3, 4].flatMap((n): PrimitiveDefinition[] => [
      // Each input's base resistor and base–emitter path: about 1 mA at 5 V.
      resistor(`input${n}`, `in${n}`, 'gnd', 3.9e3),
      {
        id: `channel${n}`,
        kind: 'digitalBlock',
        logic: 'not',
        inputs: { a: { terminal: `in${n}`, against: '#ref' } },
        outputs: { y: { terminal: `out${n}`, type: 'openDrain' } },
        power: { vcc: 'vcc', gnd: 'gnd' },
        propagationDelay: 1e-6,
        outputResistance: 1,
      },
      clamp(`clamp${n}`, `out${n}`, 'vcc'),
      // The channel's LED and its 1 kΩ resistor from + to the output: lit while it is on.
      resistor(`ledResistor${n}`, 'vcc', `#led${n}`, 1e3),
      led(`led${n}`, `#led${n}`, `out${n}`),
      // The output's leak, so an unplugged socket still has a voltage.
      resistor(`leak${n}`, `out${n}`, 'vcc', 1e6),
    ]),
  ],
  ratings: {
    supplies: [
      { pin: 'vcc', reference: 'gnd', max: 15, maxReverse: 0.5, nameKey: 'channel.supply' },
    ],
  },
  lights: [1, 2, 3, 4].map((n) => ({ primitive: `led${n}`, colour: 'red', fullCurrent: 0.004 })),
};

// ---------------------------------------------------------------------------
// NEMA17 bipolar stepper
// ---------------------------------------------------------------------------

/** A NEMA17 on a four-wire lead: coil A (black, green), coil B (red, blue). */
export const nema17Stepper: ComponentDefinition = {
  id: 'nema17-stepper',
  nameKey: 'component.nema17Stepper.name',
  descriptionKey: 'component.nema17Stepper.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'nema17' },
  pins: [
    labelled('a1', 'A+', 0),
    labelled('a2', 'A−', 1),
    labelled('b1', 'B+', 2),
    labelled('b2', 'B−', 3),
  ],
  settings: {},
  electrical: bipolarCoils(STEPPER_NEMA17),
  // 1.7 A a coil: a driver that doesn't limit its current burns it.
  ratings: {
    maxCurrent: 2,
    ratedChannels: [
      { primitive: 'coilA', nameKey: 'channel.motorCoil' },
      { primitive: 'coilB', nameKey: 'channel.motorCoil' },
    ],
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// X27 gauge stepper
// ---------------------------------------------------------------------------

/** An X27.168-style dial stepper: four Pins in a row, coil A on 1–2 and coil B on 3–4. */
export const x27GaugeStepper: ComponentDefinition = {
  id: 'x27-gauge-stepper',
  nameKey: 'component.x27GaugeStepper.name',
  descriptionKey: 'component.x27GaugeStepper.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'x27Gauge' },
  pins: [
    labelled('a1', '1', 0),
    labelled('a2', '2', 1),
    labelled('b1', '3', 2),
    labelled('b2', '4', 3),
  ],
  settings: {},
  electrical: bipolarCoils(STEPPER_X27),
  ratings: {
    maxCurrent: 0.05,
    ratedChannels: [
      { primitive: 'coilA', nameKey: 'channel.motorCoil' },
      { primitive: 'coilB', nameKey: 'channel.motorCoil' },
    ],
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// A4988 and DRV8825 stepper drivers
// ---------------------------------------------------------------------------

/** What tells the two STEP/DIR drivers apart in their block (`params.chip`). */
export const STEP_DRIVER_CHIPS = { a4988: 0, drv8825: 1 } as const;

/**
 * The current-limit pot (A): the most current the driver lets through each
 * coil. The chopper isn't simulated pulse by pulse (ADR-0095): each output
 * has a resistance that gives about this current into a low-resistance coil
 * at 12 V.
 */
export const CURRENT_LIMIT_VOLTS = 12;

function stepDriver(chip: 'a4988' | 'drv8825'): ComponentDefinition {
  const a4988 = chip === 'a4988';
  const name = a4988 ? 'a4988Driver' : 'drv8825Driver';
  // The carrier's two rows: control on one side, power and motor on the other.
  const ms = a4988 ? ['ms1', 'ms2', 'ms3'] : ['m0', 'm1', 'm2'];
  const msNames = a4988 ? ['MS1', 'MS2', 'MS3'] : ['M0', 'M1', 'M2'];
  const coil = a4988 ? ['1a', '1b', '2a', '2b'] : ['a1', 'a2', 'b1', 'b2'];
  const coilNames = a4988 ? ['1A', '1B', '2A', '2B'] : ['A1', 'A2', 'B1', 'B2'];
  const far = -5;
  const pins: PinDefinition[] = [
    labelled('en', 'EN', 0, 0, true),
    ...ms.map((id, i) => labelled(id, msNames[i]!, i + 1, 0, true)),
    labelled('rst', 'RST', 4, 0, !a4988),
    labelled('slp', 'SLP', 5, 0, true),
    labelled('step', 'STEP', 6),
    labelled('dir', 'DIR', 7),
    labelled('vmot', 'VMOT', 0, far),
    pin('gnd', 'GND', 'pin.ground', 1, far),
    labelled(coil[3]!, coilNames[3]!, 2, far, true),
    labelled(coil[2]!, coilNames[2]!, 3, far, true),
    labelled(coil[0]!, coilNames[0]!, 4, far, true),
    labelled(coil[1]!, coilNames[1]!, 5, far, true),
    a4988 ? labelled('vdd', 'VDD', 6, far) : labelled('fault', 'FLT', 6, far, true),
    pin('gnd2', 'GND', 'pin.ground', 7, far, true),
  ];
  // The logic supply: the VDD Pin on the A4988; the DRV8825 makes 3.3 V from VMOT.
  const logic = a4988 ? 'vdd' : '#v3';
  const limit = { setting: 'currentLimit' };
  const msTable = a4988 ? { a: 'ms1', b: 'ms2', c: 'ms3' } : { a: 'm0', b: 'm1', c: 'm2' };
  const electrical: PrimitiveDefinition[] = [
    // Inputs compare with half the logic supply.
    resistor('refHigh', logic, '#ref', 100e3),
    resistor('refLow', '#ref', 'gnd', 100e3),
    // Logic present: above 2.5 V on the A4988's VDD, or once the DRV8825's regulator is up.
    source('logicThreshold', '#lt', 'gnd', 2.5),
    // The microstep Pins' pull-downs inside the chip; EN pulled low (enabled).
    resistor('pullEn', 'en', 'gnd', 100e3),
    ...ms.map((id) => resistor(`pull_${id}`, id, 'gnd', 100e3)),
    // SLEEP pulled up on the carrier; the DRV8825's RESET too. The A4988's RESET floats.
    resistor('pullSlp', 'slp', logic, a4988 ? 10e3 : 1e6),
    ...(a4988 ? [] : [resistor('pullRst', 'rst', logic, 1e6)]),
    // Leaks keep STEP, DIR and RESET defined when nothing drives them.
    resistor('leakStep', 'step', 'gnd', 1e6),
    resistor('leakDir', 'dir', 'gnd', 1e6),
    ...(a4988 ? [resistor('leakRst', 'rst', 'gnd', 10e6)] : []),
    ...(a4988
      ? [
          // The A4988's logic draws a few mA from VDD.
          resistor('logicDraw', 'vdd', 'gnd', 1e3),
        ]
      : [
          // The DRV8825's 3.3 V regulator, from VMOT.
          resistor('regulator', 'vmot', '#v3', 1e3),
          {
            id: 'regulatorZener',
            kind: 'diode',
            terminals: ['gnd', '#v3'],
            saturationCurrent: 1e-14,
            emissionCoefficient: 1,
            seriesResistance: 1,
            breakdownVoltage: 3.3,
            breakdownCurrent: 1e-3,
          } as PrimitiveDefinition,
          // FAULT is open drain, pulled up to 3.3 V on the carrier, and stays high here.
          resistor('faultPull', 'fault', '#v3', 10e3),
        ]),
    {
      id: 'translator',
      kind: 'digitalBlock',
      logic: 'stepDriver',
      inputs: {
        step: { terminal: 'step', against: '#ref' },
        dir: { terminal: 'dir', against: '#ref' },
        en: { terminal: 'en', against: '#ref' },
        ms1: { terminal: msTable.a, against: '#ref' },
        ms2: { terminal: msTable.b, against: '#ref' },
        ms3: { terminal: msTable.c, against: '#ref' },
        rst: { terminal: 'rst', against: '#ref' },
        slp: { terminal: 'slp', against: '#ref' },
        logic: { terminal: logic, against: '#lt' },
      },
      outputs: {
        a1: { terminal: '#o1' },
        a2: { terminal: '#o2' },
        b1: { terminal: '#o3' },
        b2: { terminal: '#o4' },
      },
      power: { vcc: 'vmot', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 0.3,
      params: { chip: STEP_DRIVER_CHIPS[chip] },
    },
    // Each output's current-setting resistance (see CURRENT_LIMIT_VOLTS) and clamps.
    ...coil.flatMap((id, i): PrimitiveDefinition[] => [
      resistor(`limit${i + 1}`, `#o${i + 1}`, id, {
        quotient: [CURRENT_LIMIT_VOLTS / 2, limit],
      }),
      resistor(`leak${i + 1}`, id, 'gnd', 100e3),
      clamp(`clampHigh${i + 1}`, id, 'vmot'),
      clamp(`clampLow${i + 1}`, 'gnd', id),
    ]),
  ];
  return {
    id: a4988 ? 'a4988-driver' : 'drv8825-driver',
    nameKey: `component.${name}.name`,
    descriptionKey: `component.${name}.description`,
    category: 'ic',
    group: 'actuators',
    geometry: { kind: 'stepStick', params: { chip: a4988 ? 'A4988' : 'DRV8825' } },
    pins,
    internalShorts: [['gnd', 'gnd2']],
    settings: {
      currentLimit: {
        type: 'number',
        unit: 'A',
        default: 1,
        min: 0.1,
        max: a4988 ? 2 : 2.2,
      },
    },
    electrical,
    ratings: {
      supplies: [
        {
          pin: 'vmot',
          reference: 'gnd',
          max: a4988 ? 35 : 45,
          maxReverse: 0.5,
          nameKey: 'channel.motorSupply',
          ...(a4988 && { needs: { pin: 'vdd', min: 2.5, above: 4 } }),
        },
        ...(a4988
          ? [
              {
                pin: 'vdd',
                reference: 'gnd',
                max: 5.5,
                maxReverse: 0.5,
                nameKey: 'channel.logicSupply',
              },
            ]
          : []),
      ],
    },
  };
}

/** A4988 carrier: 8–35 V motor supply, 3–5.5 V logic on VDD, up to 2 A, 1/16 microsteps. */
export const a4988Driver = stepDriver('a4988');
/** DRV8825 carrier: 8.2–45 V, its own logic supply, up to 2.2 A, 1/32 microsteps. */
export const drv8825Driver = stepDriver('drv8825');

// ---------------------------------------------------------------------------
// TB6612FNG dual motor driver
// ---------------------------------------------------------------------------

/** TB6612FNG: 1.2 A a channel (3.2 A peaks), MOSFET outputs of about 0.5 Ω. */
export const TB6612 = { maxCurrent: 1.2, outputResistance: 0.25 } as const;

function bridgeChannel(ch: 'a' | 'b'): PrimitiveDefinition[] {
  const up = ch.toUpperCase();
  return [
    {
      id: `bridge${up}`,
      kind: 'digitalBlock',
      logic: 'motorBridge',
      inputs: {
        in1: { terminal: `${ch}in1`, against: '#ref' },
        in2: { terminal: `${ch}in2`, against: '#ref' },
        pwm: { terminal: `pwm${ch}`, against: '#ref' },
        stby: { terminal: 'stby', against: '#ref' },
        logic: { terminal: 'vcc', against: '#lt' },
      },
      outputs: { o1: { terminal: `#${ch}1` }, o2: { terminal: `#${ch}2` } },
      power: { vcc: 'vm', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: TB6612.outputResistance,
    },
    resistor(`out${up}1`, `#${ch}1`, `${ch}o1`, TB6612.outputResistance),
    resistor(`out${up}2`, `#${ch}2`, `${ch}o2`, TB6612.outputResistance),
    // Off-state leaks keep a coasting motor tied to the Circuit.
    resistor(`leak${up}1`, `${ch}o1`, 'gnd', 100e3),
    resistor(`leak${up}2`, `${ch}o2`, 'gnd', 100e3),
    // The output MOSFETs' body diodes: a coasting motor's current returns through them.
    ...[1, 2].flatMap((n) => [
      clamp(`clampHigh${up}${n}`, `${ch}o${n}`, 'vm'),
      clamp(`clampLow${up}${n}`, 'gnd', `${ch}o${n}`),
    ]),
    // The inputs' pull-downs inside the chip.
    ...[`${ch}in1`, `${ch}in2`, `pwm${ch}`].map((id) => resistor(`pull_${id}`, id, 'gnd', 200e3)),
  ];
}

/** The breakout's two rows of eight, as on the board. */
export const tb6612fngDriver: ComponentDefinition = {
  id: 'tb6612fng-driver',
  nameKey: 'component.tb6612fngDriver.name',
  descriptionKey: 'component.tb6612fngDriver.description',
  category: 'ic',
  group: 'actuators',
  geometry: { kind: 'tb6612Board' },
  pins: [
    labelled('pwma', 'PWMA', 0),
    labelled('ain2', 'AIN2', 1),
    labelled('ain1', 'AIN1', 2),
    labelled('stby', 'STBY', 3),
    labelled('bin1', 'BIN1', 4, 0, true),
    labelled('bin2', 'BIN2', 5, 0, true),
    labelled('pwmb', 'PWMB', 6, 0, true),
    pin('gnd3', 'GND', 'pin.ground', 7, 0, true),
    labelled('vm', 'VM', 0, -6),
    labelled('vcc', 'VCC', 1, -6),
    pin('gnd', 'GND', 'pin.ground', 2, -6),
    labelled('ao1', 'AO1', 3, -6, true),
    labelled('ao2', 'AO2', 4, -6, true),
    labelled('bo2', 'BO2', 5, -6, true),
    labelled('bo1', 'BO1', 6, -6, true),
    pin('gnd2', 'GND', 'pin.ground', 7, -6, true),
  ],
  internalShorts: [['gnd', 'gnd2', 'gnd3']],
  settings: {},
  electrical: [
    resistor('refHigh', 'vcc', '#ref', 100e3),
    resistor('refLow', '#ref', 'gnd', 100e3),
    source('logicThreshold', '#lt', 'gnd', 2.5),
    // Logic supply current: about 1 mA. STBY has a pull-down inside the chip.
    resistor('logicDraw', 'vcc', 'gnd', 4.7e3),
    resistor('pull_stby', 'stby', 'gnd', 200e3),
    ...bridgeChannel('a'),
    ...bridgeChannel('b'),
  ],
  ratings: {
    maxCurrent: TB6612.maxCurrent,
    ratedChannels: ['outA1', 'outA2', 'outB1', 'outB2'].map((primitive) => ({
      primitive,
      nameKey: 'channel.output',
    })),
    whenDamaged: 'open',
    supplies: [
      { pin: 'vm', reference: 'gnd', max: 15, maxReverse: 0.5, nameKey: 'channel.motorSupply' },
      { pin: 'vcc', reference: 'gnd', max: 6, maxReverse: 0.5, nameKey: 'channel.logicSupply' },
    ],
  },
};

// ---------------------------------------------------------------------------
// PCA9685 16-channel PWM and servo driver (I2C)
// ---------------------------------------------------------------------------

/** The addresses its A0–A2 solder jumpers give (0x40 with none bridged). */
export const PCA9685_ADDRESSES = ['0x40', '0x41', '0x42', '0x43', '0x44', '0x45', '0x46', '0x47'];
export const PCA9685_CHANNELS = 16;
/** The board's 220 Ω resistor in series with every output. */
export const PCA9685_OUTPUT_RESISTOR = 220;

/**
 * The breakout's header (GND, OE, SCL, SDA, VCC, V+), then its 16 PWM
 * outputs along the front edge. Each output's servo header also carries V+
 * and GND, which are the V+ and GND Pins here.
 */
export const pca9685Driver: ComponentDefinition = {
  id: 'pca9685-driver',
  nameKey: 'component.pca9685Driver.name',
  descriptionKey: 'component.pca9685Driver.description',
  category: 'ic',
  group: 'actuators',
  geometry: { kind: 'pca9685Board' },
  pins: [
    pin('gnd', 'GND', 'pin.ground', 0),
    labelled('oe', 'OE', 1, 0, true),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    labelled('vcc', 'VCC', 4),
    labelled('vplus', 'V+', 5, 0, true),
    ...Array.from({ length: PCA9685_CHANNELS }, (_, n) =>
      labelled(`pwm${n}`, `${n}`, 7 + n, 0, true),
    ),
  ],
  settings: {
    address: { type: 'enum', options: PCA9685_ADDRESSES, default: '0x40' },
  },
  electrical: [
    // About 10 mA from VCC; 10 kΩ pull-ups on SDA and SCL; OE pulled low (outputs on).
    resistor('draw', 'vcc', 'gnd', 470),
    resistor('pullupSda', 'vcc', 'sda', 10e3),
    resistor('pullupScl', 'vcc', 'scl', 10e3),
    resistor('pullOe', 'oe', 'gnd', 10e3),
    // V+ only feeds the servo headers: a leak so it has a voltage when nothing is on it.
    resistor('vplusLeak', 'vplus', 'gnd', 1e6),
    {
      id: 'controller',
      kind: 'digitalBlock',
      logic: 'pwmDriver',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' }, oe: { terminal: 'oe' } },
      outputs: Object.fromEntries(
        Array.from({ length: PCA9685_CHANNELS }, (_, n) => [`p${n}`, { terminal: `#p${n}` }]),
      ),
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 25,
      params: {
        address: {
          lookup: 'address',
          table: Object.fromEntries(PCA9685_ADDRESSES.map((a) => [a, Number(a)])),
        },
      },
    },
    ...Array.from({ length: PCA9685_CHANNELS }, (_, n) =>
      resistor(`out${n}`, `#p${n}`, `pwm${n}`, PCA9685_OUTPUT_RESISTOR),
    ),
  ],
  referencePin: 'gnd',
  ratings: {
    supplies: [
      { pin: 'vcc', reference: 'gnd', max: 5.5, maxReverse: 0.5, nameKey: 'channel.logicSupply' },
      { pin: 'vplus', reference: 'gnd', max: 7, maxReverse: 0.5, nameKey: 'channel.servoSupply' },
    ],
  },
};

// ---------------------------------------------------------------------------
// N20 gear motor with a Hall encoder
// ---------------------------------------------------------------------------

/**
 * An N20 micro gear motor (6 V, 100:1, about 300 rpm at the shaft), with a
 * magnetic disc of 7 pulses a motor turn read by two Hall sensors 90° apart.
 * The motor is the `dc-motor` model with N20 constants.
 */
export const N20_MOTOR = {
  armatureResistance: 10,
  inductance: 0.002,
  windingLoss: 1000,
  motorConstant: 0.00185,
  inertia: 1e-8,
  friction: 2.35e-8,
  gearRatio: 100,
  pulsesPerRev: 3,
} as const;

export const n20EncoderMotor: ComponentDefinition = {
  id: 'n20-encoder-motor',
  nameKey: 'component.n20EncoderMotor.name',
  descriptionKey: 'component.n20EncoderMotor.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'n20Motor' },
  // The encoder board's six-pin plug: motor, encoder ground, A, B, encoder supply, motor.
  pins: [
    labelled('m1', 'M1', 0),
    pin('gnd', 'GND', 'pin.ground', 1, 0, true),
    labelled('c1', 'C1', 2, 0, true),
    labelled('c2', 'C2', 3, 0, true),
    labelled('vcc', 'VCC', 4, 0, true),
    labelled('m2', 'M2', 5),
  ],
  settings: {},
  electrical: [
    {
      id: 'armature',
      kind: 'resistor',
      terminals: ['m1', '#a'],
      resistance: N20_MOTOR.armatureResistance,
    },
    { id: 'winding', kind: 'inductor', terminals: ['#a', '#b'], inductance: N20_MOTOR.inductance },
    { id: 'loss', kind: 'resistor', terminals: ['#a', '#b'], resistance: N20_MOTOR.windingLoss },
    {
      id: 'emf',
      kind: 'capacitor',
      terminals: ['#b', 'm2'],
      capacitance: N20_MOTOR.inertia / N20_MOTOR.motorConstant ** 2,
    },
    {
      id: 'friction',
      kind: 'resistor',
      terminals: ['#b', 'm2'],
      resistance: N20_MOTOR.motorConstant ** 2 / N20_MOTOR.friction,
    },
    // The encoder board: its Hall sensors draw about 5 mA; 10 kΩ pull-ups on A and B.
    resistor('encoderDraw', 'vcc', 'gnd', 1e3),
    resistor('pullupA', 'vcc', 'c1', 10e3),
    resistor('pullupB', 'vcc', 'c2', 10e3),
    {
      id: 'encoder',
      kind: 'digitalBlock',
      logic: 'hallEncoder',
      // The back-EMF's two ends: their difference is the motor's speed × k.
      inputs: { emfHigh: { terminal: '#b' }, emfLow: { terminal: 'm2' } },
      outputs: {
        a: { terminal: 'c1', type: 'openDrain' },
        b: { terminal: 'c2', type: 'openDrain' },
      },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {
        motorConstant: N20_MOTOR.motorConstant,
        gearRatio: N20_MOTOR.gearRatio,
        pulsesPerRev: N20_MOTOR.pulsesPerRev,
      },
    },
  ],
  // About 0.6 A stalled at 6 V; a 12 V stall overheats it. The encoder board's
  // Hall sensors run from 3.3–5 V on VCC, and must not be reversed.
  ratings: {
    maxCurrent: 1,
    ratedPrimitive: 'armature',
    whenDamaged: 'open',
    supplies: [
      { pin: 'vcc', reference: 'gnd', max: 5.5, maxReverse: 0.5, nameKey: 'channel.supply' },
    ],
  },
};

// ---------------------------------------------------------------------------
// Continuous-rotation servo
// ---------------------------------------------------------------------------

/** A continuous-rotation micro servo: 1.5 ms stops it, 1 ms and 2 ms turn it full speed each way. */
export const CONTINUOUS_SERVO = {
  stopPulse: 1.5e-3,
  /** Pulses within this of 1.5 ms stop it (s). */
  deadband: 30e-6,
  /** Pulse widths for full speed each way (s). */
  minPulse: 1e-3,
  maxPulse: 2e-3,
  /** Full speed at 5 V (rpm). */
  maxRpm: 110,
  /** With no pulse for this long it stops (s). */
  timeout: 0.1,
} as const;

export const continuousServo: ComponentDefinition = {
  id: 'continuous-servo',
  nameKey: 'component.continuousServo.name',
  descriptionKey: 'component.continuousServo.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'continuousServo' },
  pins: [
    pin('gnd', 'GND', 'pin.ground', 0),
    pin('vplus', 'V+', 'pin.supply', 1),
    pin('signal', 'SIG', 'pin.signal', 2),
  ],
  settings: {},
  electrical: [
    // About 10 mA standing still at 5 V.
    resistor('draw', 'vplus', 'gnd', 500),
    {
      id: 'control',
      kind: 'digitalBlock',
      logic: 'continuousServo',
      inputs: { signal: { terminal: 'signal' } },
      outputs: {},
      power: { vcc: 'vplus', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      params: {
        stopPulse: CONTINUOUS_SERVO.stopPulse,
        deadband: CONTINUOUS_SERVO.deadband,
        minPulse: CONTINUOUS_SERVO.minPulse,
        maxPulse: CONTINUOUS_SERVO.maxPulse,
        maxRpm: CONTINUOUS_SERVO.maxRpm,
        timeout: CONTINUOUS_SERVO.timeout,
      },
    },
  ],
  ratings: {
    supplies: [
      { pin: 'vplus', reference: 'gnd', max: 7.2, maxReverse: 0.5, nameKey: 'channel.supply' },
    ],
  },
};

// ---------------------------------------------------------------------------

/** How each one is drawn on the schematic, and its designator prefix (as `LIBRARY_SCHEMATIC`). */
export const MOTOR_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block: { readonly name: string; readonly dip: false };
      readonly prefix: string;
    }
  >
> = {
  'stepper-28byj48': { block: { name: '28BYJ-48', dip: false }, prefix: 'M' },
  'uln2003-driver': { block: { name: 'ULN2003', dip: false }, prefix: 'U' },
  'nema17-stepper': { block: { name: 'NEMA17', dip: false }, prefix: 'M' },
  'a4988-driver': { block: { name: 'A4988', dip: false }, prefix: 'U' },
  'drv8825-driver': { block: { name: 'DRV8825', dip: false }, prefix: 'U' },
  'tb6612fng-driver': { block: { name: 'TB6612FNG', dip: false }, prefix: 'U' },
  'pca9685-driver': { block: { name: 'PCA9685', dip: false }, prefix: 'U' },
  'n20-encoder-motor': { block: { name: 'N20 ENC', dip: false }, prefix: 'M' },
  'continuous-servo': { block: { name: 'SERVO 360', dip: false }, prefix: 'M' },
  'x27-gauge-stepper': { block: { name: 'X27', dip: false }, prefix: 'M' },
};

/** The motors and drivers, in parts-drawer order. */
export const motorComponents: readonly ComponentDefinition[] = [
  stepper28byj48,
  uln2003Driver,
  nema17Stepper,
  a4988Driver,
  drv8825Driver,
  tb6612fngDriver,
  pca9685Driver,
  n20EncoderMotor,
  continuousServo,
  x27GaugeStepper,
];
