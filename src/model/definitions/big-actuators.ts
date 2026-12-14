import { PITCH_MM } from './types';
import type { ComponentDefinition, Param, PinDefinition, PrimitiveDefinition } from './types';

/**
 * Motors and actuators from bigger projects (#288), each from the closed
 * primitive set (ADR-0005), their behaviour in digital blocks (ADR-0014):
 *
 * - **Brushless outrunner motor and 30 A ESC** (ADR-0100): averaged. The
 *   motor is a DC-motor equivalent (winding, inertia as a capacitor, friction
 *   or a propeller as a resistor) between phases A and B; the ESC reads
 *   servo pulses, arms with a beep, and drives A for the throttle's share of
 *   each 2 ms period. Its BEC gives 5 V on the servo lead.
 * - **4-pin PWM PC fan**: a `pcFan` block sets the speed from the PWM wire's
 *   duty and pulls the tach wire low twice a turn.
 * - **12 V linear actuator, peristaltic pump**: DC gear motors (the
 *   `dc-motor` model with their own constants) whose `motorSense` block reads
 *   the back-EMF for speed, flow and travel. The actuator's end stops are
 *   switches in series with its motor, each with a diode across it, opened
 *   by the block at either end.
 * - **Solenoid water valve and door lock**: coils (resistance and
 *   inductance) whose current pulls in a plunger, as a relay's contact.
 * - **DRV2605 haptic driver**: an I2C register device (ADR-0063) that plays
 *   library effects on a vibration motor through its H-bridge.
 * - **Peltier module, USB heating pad**: heated resistors (ADR-0069) that
 *   change the temperature Stimulus of Components near them (`warmsNearby`).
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

const source = (id: string, plus: string, minus: string, voltage: Param): PrimitiveDefinition => ({
  id,
  kind: 'voltageSource',
  terminals: [plus, minus],
  voltage,
});

const diode = (id: string, anode: string, cathode: string, rs = 0.05): PrimitiveDefinition => ({
  id,
  kind: 'diode',
  terminals: [anode, cathode],
  saturationCurrent: 1e-9,
  emissionCoefficient: 1.9,
  seriesResistance: rs,
});

/** How far behind its plug a Bench body sits (mm, +z), as the #243 motors. */
export const BODY_Z = 34;

/** A DC motor's constants: winding, torque constant k, rotor inertia and friction. */
export interface MotorConstants {
  readonly armatureResistance: number;
  readonly inductance: number;
  /** Loss across the winding: where its current goes when switched off. */
  readonly windingLoss: number;
  readonly motorConstant: number;
  readonly inertia: number;
  readonly friction: number;
}

/**
 * A DC motor from `from` to `to` (ADR-0005, as `dc-motor`): armature,
 * winding and loss, then the back-EMF capacitor J/k² and friction k²/b
 * between `#b` and `to`. `friction` may come from a Setting.
 */
function dcMotor(
  m: MotorConstants,
  from: string,
  to: string,
  friction: Param = m.motorConstant ** 2 / m.friction,
): PrimitiveDefinition[] {
  return [
    resistor('armature', from, '#a', m.armatureResistance),
    { id: 'winding', kind: 'inductor', terminals: ['#a', '#b'], inductance: m.inductance },
    resistor('loss', '#a', '#b', m.windingLoss),
    {
      id: 'emf',
      kind: 'capacitor',
      terminals: ['#b', to],
      capacitance: m.inertia / m.motorConstant ** 2,
    },
    resistor('friction', '#b', to, friction),
  ];
}

/** A `motorSense` block reading the back-EMF across `#b`–`low`, powered from its own 5 V. */
function senseBlock(
  m: MotorConstants,
  low: string,
  params: Readonly<Record<string, Param>>,
  outputs: Readonly<Record<string, { readonly terminal: string }>> = {},
): PrimitiveDefinition[] {
  return [
    source('senseSupply', '#vs', low, 5),
    {
      id: 'sense',
      kind: 'digitalBlock',
      logic: 'motorSense',
      inputs: { emfHigh: { terminal: '#b' }, emfLow: { terminal: low } },
      outputs,
      power: { vcc: '#vs', gnd: low },
      propagationDelay: 1e-6,
      outputResistance: 10,
      params: { motorConstant: m.motorConstant, ...params },
    },
  ];
}

// ---------------------------------------------------------------------------
// Brushless outrunner motor and 30 A ESC
// ---------------------------------------------------------------------------

/**
 * A 2212-size 1000 KV outrunner, averaged (ADR-0100): about 11,000 rpm on a
 * 3-cell battery with no propeller, about 7 A turning an 8 × 4.5 inch one.
 */
export const BRUSHLESS = {
  armatureResistance: 0.2,
  inductance: 2e-3,
  windingLoss: 50,
  /** 1000 rpm a volt. */
  motorConstant: 60 / (2 * Math.PI * 1000),
  inertia: 1e-6,
  friction: 4.4e-6,
  /** The propeller's drag, as extra friction (N·m·s/rad). */
  propellerFriction: 7e-5,
} as const;

/** The propeller Settings: none, or an 8 × 4.5 inch two-blade one. */
export const PROPELLERS = ['none', '8x4.5'];

export const brushlessMotor: ComponentDefinition = {
  id: 'brushless-motor',
  nameKey: 'component.brushlessMotor.name',
  descriptionKey: 'component.brushlessMotor.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'brushlessMotor' },
  // Its three phase wires end in bullet connectors, here a three-pin plug.
  pins: [labelled('a', 'A', 0), labelled('b', 'B', 1), labelled('c', 'C', 2)],
  settings: { propeller: { type: 'enum', options: PROPELLERS, default: 'none' } },
  electrical: [
    ...dcMotor(BRUSHLESS, 'a', '#s', {
      lookup: 'propeller',
      table: {
        none: BRUSHLESS.motorConstant ** 2 / BRUSHLESS.friction,
        '8x4.5': BRUSHLESS.motorConstant ** 2 / (BRUSHLESS.friction + BRUSHLESS.propellerFriction),
      },
    }),
    // The star point reaches B through the other winding; C is the third phase.
    resistor('phaseB', '#s', 'b', 0.01),
    resistor('phaseC', '#s', 'c', 1e3),
    ...senseBlock(BRUSHLESS, '#s', { gearRatio: 1 }),
  ],
  // About 15 A for a short while: a stalled motor on a battery burns out.
  ratings: { maxCurrent: 20, ratedPrimitive: 'armature', whenDamaged: 'open' },
};

/** A 30 A hobby ESC for 2–3 lithium cells, with a 5 V 2 A BEC. */
export const ESC_30A = { maxCurrent: 30, maxBattery: 12.6, outputResistance: 0.005 } as const;

/**
 * The ESC's leads: the servo lead (GND, 5V, SIG), the battery (BAT+, BAT−)
 * and the motor's three phases (A, B, C).
 */
export const esc30a: ComponentDefinition = {
  id: 'esc-30a',
  nameKey: 'component.esc30a.name',
  descriptionKey: 'component.esc30a.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'esc' },
  pins: [
    pin('gnd', 'GND', 'pin.ground', 0),
    labelled('bec', '5V', 1, 0, true),
    pin('signal', 'SIG', 'pin.signal', 2),
    labelled('bplus', 'BAT+', 4),
    labelled('bminus', 'BAT−', 5),
    labelled('a', 'A', 7),
    labelled('b', 'B', 8),
    labelled('c', 'C', 9, 0, true),
  ],
  internalShorts: [['gnd', 'bminus']],
  settings: {},
  electrical: [
    // The BEC: a 5 V regulator from the battery onto the servo lead's red wire.
    resistor('becBias', 'bplus', '#becRef', 470),
    {
      id: 'becZener',
      kind: 'diode',
      terminals: ['gnd', '#becRef'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: 5.62,
      breakdownCurrent: 1e-3,
    },
    {
      id: 'becPass',
      kind: 'bjt',
      terminals: ['bplus', '#becRef', 'bec'],
      polarity: 'npn',
      saturationCurrent: 1e-13,
      forwardBeta: 400,
      reverseBeta: 1,
    },
    // The microcontroller inside, about 20 mA from the BEC.
    resistor('logicDraw', 'bec', 'gnd', 250),
    source('signalThreshold', '#sth', 'gnd', 1.5),
    source('logicThreshold', '#lt', 'gnd', 4),
    resistor('pullSignal', 'signal', 'gnd', 100e3),
    {
      id: 'controller',
      kind: 'digitalBlock',
      logic: 'esc',
      inputs: {
        signal: { terminal: 'signal', against: '#sth' },
        logic: { terminal: 'bec', against: '#lt' },
      },
      outputs: { a: { terminal: '#oa' }, b: { terminal: '#ob' } },
      power: { vcc: 'bplus', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: ESC_30A.outputResistance,
    },
    resistor('outA', '#oa', 'a', ESC_30A.outputResistance),
    resistor('outB', '#ob', 'b', ESC_30A.outputResistance),
    ...['a', 'b', 'c'].flatMap((p): PrimitiveDefinition[] => [
      resistor(`leak_${p}`, p, 'gnd', 100e3),
      // The MOSFETs' body diodes: the winding's current carries on through them.
      diode(`clampHigh_${p}`, p, 'bplus', 0.01),
      diode(`clampLow_${p}`, 'gnd', p, 0.01),
    ]),
  ],
  referencePin: 'gnd',
  ratings: {
    maxCurrent: ESC_30A.maxCurrent,
    // 30 A all the time; more for a second or so.
    ratedChannels: ['outA', 'outB'].map((primitive) => ({
      primitive,
      nameKey: 'channel.output',
      surgeTime: 1,
    })),
    whenDamaged: 'open',
    supplies: [
      {
        pin: 'bplus',
        reference: 'bminus',
        max: ESC_30A.maxBattery,
        maxReverse: 0.5,
        nameKey: 'channel.motorSupply',
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// 4-pin PWM PC fan
// ---------------------------------------------------------------------------

/** A 120 mm 12 V PWM fan: 2000 rpm flat out, 20 % at 0 % duty, 0.25 A. */
export const PC_FAN = { maxRpm: 2000, minShare: 0.2, spinUp: 1.5, pulsesPerRev: 2 } as const;

/** The fan's 4-pin plug: GND, +12V, SENSE (tach), PWM, in that order. */
export const pcFan: ComponentDefinition = {
  id: 'pc-fan-4pin',
  nameKey: 'component.pcFan4pin.name',
  descriptionKey: 'component.pcFan4pin.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'pcFan' },
  pins: [
    pin('gnd', 'GND', 'pin.ground', 0),
    labelled('v12', '+12V', 1),
    labelled('sense', 'SENSE', 2, 0, true),
    labelled('pwm', 'PWM', 3, 0, true),
  ],
  settings: {},
  electrical: [
    // The PWM wire's pull-up inside the fan, to about 5 V made from +12 V.
    resistor('pullSupply', 'v12', '#p5', 4.7e3),
    {
      id: 'pullZener',
      kind: 'diode',
      terminals: ['gnd', '#p5'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: 5,
      breakdownCurrent: 1e-3,
    },
    resistor('pullPwm', 'pwm', '#p5', 10e3),
    source('pwmThreshold', '#pth', 'gnd', 1.4),
    // Below about 5 V the fan's driver doesn't start.
    source('startThreshold', '#lt', 'gnd', 5),
    // The driver chip, and the motor's draw rising with its speed.
    resistor('idleDraw', 'v12', 'gnd', 1.2e3),
    resistor('load1', '#l1', 'gnd', 100),
    resistor('load2', '#l2', 'gnd', 100),
    {
      id: 'controller',
      kind: 'digitalBlock',
      logic: 'pcFan',
      inputs: {
        pwm: { terminal: 'pwm', against: '#pth' },
        logic: { terminal: 'v12', against: '#lt' },
      },
      outputs: {
        tach: { terminal: 'sense', type: 'openDrain' },
        load1: { terminal: '#l1' },
        load2: { terminal: '#l2' },
      },
      power: { vcc: 'v12', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 1,
      params: {
        maxRpm: PC_FAN.maxRpm,
        minShare: PC_FAN.minShare,
        spinUp: PC_FAN.spinUp,
        pulsesPerRev: PC_FAN.pulsesPerRev,
      },
    },
  ],
  referencePin: 'gnd',
  ratings: {
    supplies: [
      { pin: 'v12', reference: 'gnd', max: 13.8, maxReverse: 0.5, nameKey: 'channel.supply' },
      // The PWM wire takes logic levels only (5.25 V at most).
      { pin: 'pwm', reference: 'gnd', max: 5.5, maxReverse: 0.5, nameKey: 'channel.input' },
    ],
  },
};

// ---------------------------------------------------------------------------
// 12 V linear actuator
// ---------------------------------------------------------------------------

/** A 12 V lead-screw actuator: about 10 mm/s and 0.3 A unloaded, 3 A stalled. */
export const LINEAR_ACTUATOR = {
  armatureResistance: 4,
  inductance: 2e-3,
  windingLoss: 1000,
  motorConstant: 0.02,
  inertia: 2e-6,
  friction: 1.15e-5,
  /** Rod travel each motor turn (mm). */
  mmPerTurn: 0.12,
} as const;

/** Its stroke lengths (mm). */
export const ACTUATOR_STROKES = ['50', '100', '150', '200'];

/** An end-stop switch, opened by the `motorSense` block's output through a tiny coil. */
function endStop(id: 'Out' | 'In', a: string, b: string, anode: string, cathode: string) {
  return [
    {
      id: `stop${id}`,
      kind: 'switch',
      terminals: [a, b],
      closed: 1,
      control: {
        primitive: `stop${id}Coil`,
        pullIn: 2e-3,
        dropOut: 1e-3,
        normallyClosed: true,
      },
    },
    diode(`stop${id}Diode`, anode, cathode, 0.1),
    resistor(`stop${id}Drive`, `#c${id}`, `#d${id}`, 2e3),
    { id: `stop${id}Coil`, kind: 'inductor', terminals: [`#d${id}`, '#m'], inductance: 1e-4 },
  ] as PrimitiveDefinition[];
}

/**
 * A 12 V linear actuator on its red (+) and black (−) wires: + positive
 * pushes the rod out, reversed pulls it in. Built-in end stops stop it at
 * each end of its stroke.
 */
export const linearActuator: ComponentDefinition = {
  id: 'linear-actuator',
  nameKey: 'component.linearActuator.name',
  descriptionKey: 'component.linearActuator.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'linearActuator' },
  pins: [pin('positive', '+', 'pin.positive', 0), pin('negative', '−', 'pin.negative', 1)],
  settings: { stroke: { type: 'enum', options: ACTUATOR_STROKES, default: '100' } },
  electrical: [
    // Out end stop on the + side: its diode still lets the rod come back in.
    ...endStop('Out', 'positive', '#p', '#p', 'positive'),
    ...dcMotor(LINEAR_ACTUATOR, '#p', '#m'),
    // In end stop on the − side: its diode still lets the rod go out.
    ...endStop('In', '#m', 'negative', '#m', 'negative'),
    ...senseBlock(
      LINEAR_ACTUATOR,
      '#m',
      {
        gearRatio: 1,
        mmPerTurn: LINEAR_ACTUATOR.mmPerTurn,
        stroke: {
          lookup: 'stroke',
          table: Object.fromEntries(ACTUATOR_STROKES.map((s) => [s, Number(s)])),
        },
        start: 0,
      },
      { out: { terminal: '#cOut' }, in: { terminal: '#cIn' } },
    ),
  ],
  // 3 A stalled at 12 V; 24 V stalls it at 6 A and burns the motor.
  ratings: { maxCurrent: 4.5, ratedPrimitive: 'armature', whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// Peristaltic pump
// ---------------------------------------------------------------------------

/** A 12 V peristaltic dosing pump: about 95 rpm, 75 mL a minute, 0.2 A. */
export const PERISTALTIC_PUMP = {
  armatureResistance: 20,
  inductance: 5e-3,
  windingLoss: 2000,
  motorConstant: 0.02,
  inertia: 5e-6,
  friction: 1e-5,
  gearRatio: 40,
  mlPerTurn: 0.8,
} as const;

export const peristalticPump: ComponentDefinition = {
  id: 'peristaltic-pump',
  nameKey: 'component.peristalticPump.name',
  descriptionKey: 'component.peristalticPump.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'peristalticPump' },
  pins: [pin('positive', '+', 'pin.positive', 0), pin('negative', '−', 'pin.negative', 1)],
  settings: {},
  electrical: [
    ...dcMotor(PERISTALTIC_PUMP, 'positive', 'negative'),
    ...senseBlock(PERISTALTIC_PUMP, 'negative', {
      gearRatio: PERISTALTIC_PUMP.gearRatio,
      mlPerTurn: PERISTALTIC_PUMP.mlPerTurn,
    }),
  ],
  // 0.6 A stalled at 12 V; twice the voltage burns it.
  ratings: { maxCurrent: 0.9, ratedPrimitive: 'armature', whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// Solenoid water valve and door lock
// ---------------------------------------------------------------------------

/** A coil (resistance, inductance, loss) on Pins 1 and 2, and the plunger it pulls in. */
function plungerCoil(
  resistance: number,
  inductance: number,
  pullIn: number,
  dropOut: number,
): PrimitiveDefinition[] {
  return [
    resistor('coilResistance', '1', '#c', resistance),
    { id: 'coil', kind: 'inductor', terminals: ['#c', '2'], inductance },
    resistor('coilLoss', '#c', '2', resistance * 100),
    // The plunger: a contact between two inside points that closes while the coil holds it.
    {
      id: 'plunger',
      kind: 'switch',
      terminals: ['#x1', '#x2'],
      closed: 0,
      control: { primitive: 'coil', pullIn, dropOut },
    },
    resistor('plungerLeak1', '#x1', '2', 1e6),
    resistor('plungerLeak2', '#x2', '2', 1e6),
  ];
}

/** A 12 V normally-closed ½ inch solenoid water valve: 24 Ω, 0.5 A. */
export const SOLENOID_VALVE = { resistance: 24, inductance: 0.12 } as const;

export const solenoidValve: ComponentDefinition = {
  id: 'solenoid-valve',
  nameKey: 'component.solenoidValve.name',
  descriptionKey: 'component.solenoidValve.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'solenoidValve' },
  pins: [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 1)],
  settings: {},
  electrical: plungerCoil(SOLENOID_VALVE.resistance, SOLENOID_VALVE.inductance, 0.3, 0.1),
  // Twice its voltage overheats the coil.
  ratings: { maxCurrent: 0.8, ratedPrimitive: 'coilResistance', whenDamaged: 'open' },
};

/** A 12 V solenoid cabinet lock: 15 Ω, 0.8 A while the bolt is pulled in. */
export const SOLENOID_LOCK = { resistance: 15, inductance: 0.06 } as const;

export const solenoidLock: ComponentDefinition = {
  id: 'solenoid-lock',
  nameKey: 'component.solenoidLock.name',
  descriptionKey: 'component.solenoidLock.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'solenoidLock' },
  pins: [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 1)],
  settings: {},
  electrical: plungerCoil(SOLENOID_LOCK.resistance, SOLENOID_LOCK.inductance, 0.5, 0.15),
  ratings: { maxCurrent: 1.3, ratedPrimitive: 'coilResistance', whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// DRV2605 haptic driver
// ---------------------------------------------------------------------------

/** The DRV2605's fixed I2C address. */
export const DRV2605_ADDRESS = 0x5a;

/**
 * A DRV2605 haptic driver breakout: VIN, GND, SCL, SDA and IN (trigger) on
 * one edge, the motor's − and + pads on the other.
 */
export const drv2605Haptic: ComponentDefinition = {
  id: 'drv2605-haptic',
  nameKey: 'component.drv2605Haptic.name',
  descriptionKey: 'component.drv2605Haptic.description',
  category: 'ic',
  group: 'actuators',
  geometry: { kind: 'drv2605Board' },
  pins: [
    labelled('vin', 'VIN', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    labelled('in', 'IN', 4, 0, true),
    labelled('motorMinus', 'M−', 1, -6, true),
    labelled('motorPlus', 'M+', 3, -6, true),
  ],
  settings: {},
  electrical: [
    resistor('draw', 'vin', 'gnd', 10e3),
    // The breakout's 10 kΩ pull-ups on SDA and SCL; IN/TRIG pulled down in the chip.
    resistor('pullupSda', 'vin', 'sda', 10e3),
    resistor('pullupScl', 'vin', 'scl', 10e3),
    resistor('pullIn', 'in', 'gnd', 100e3),
    {
      id: 'driver',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' }, trig: { terminal: 'in' } },
      outputs: { outPlus: { terminal: '#op' }, outMinus: { terminal: '#om' } },
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 1,
      // I2C_DEVICE_KINDS.drv2605
      params: { address: DRV2605_ADDRESS, device: 2605 },
    },
    resistor('outPlus', '#op', 'motorPlus', 1),
    resistor('outMinus', '#om', 'motorMinus', 1),
    ...['motorPlus', 'motorMinus'].flatMap((p): PrimitiveDefinition[] => [
      resistor(`leak_${p}`, p, 'gnd', 100e3),
      diode(`clampHigh_${p}`, p, 'vin'),
      diode(`clampLow_${p}`, 'gnd', p),
    ]),
  ],
  referencePin: 'gnd',
  ratings: {
    // 250 mA from its H-bridge at most.
    maxCurrent: 0.25,
    ratedChannels: [
      { primitive: 'outPlus', nameKey: 'channel.output' },
      { primitive: 'outMinus', nameKey: 'channel.output' },
    ],
    whenDamaged: 'open',
    supplies: [
      { pin: 'vin', reference: 'gnd', max: 5.5, maxReverse: 0.3, nameKey: 'channel.supply' },
    ],
  },
};

// ---------------------------------------------------------------------------
// Peltier module and USB heating pad
// ---------------------------------------------------------------------------

/** Where a heat part's body sits (mm from its first Pin), and how far its warmth reaches. */
const HEAT_BODY = { x: PITCH_MM / 2, z: BODY_Z };
export const HEAT_REACH = 80;

/** The heating pad is 100 × 80 mm, so its warmth reaches further from its centre. */
export const PAD_REACH = 130;

/**
 * A TEC1-12706: 12 V, 6.4 A at most, 40 × 40 × 3.8 mm. Its resistance has
 * the back-EMF of the heat it pumps folded in: about 4.8 A at 12 V.
 */
export const PELTIER = { resistance: 2.5, ratedPower: 60, ratedTemperature: 70 } as const;

/**
 * A Peltier module on its red (+) and black (−) wires. Current from red to
 * black pumps heat from its marked face (cold) to the other (hot); reversed,
 * the faces swap. Its marked face is the one near other Components.
 */
export const peltierModule: ComponentDefinition = {
  id: 'peltier-module',
  nameKey: 'component.peltierModule.name',
  descriptionKey: 'component.peltierModule.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'peltier' },
  warmsNearby: {
    primitive: 'element',
    centre: HEAT_BODY,
    reach: HEAT_REACH,
    share: 1,
    pump: { plus: 'positive', minus: 'negative', coolShare: -0.6 },
  },
  pins: [pin('positive', '+', 'pin.positive', 0), pin('negative', '−', 'pin.negative', 1)],
  settings: {},
  electrical: [
    {
      id: 'element',
      kind: 'resistor',
      terminals: ['positive', 'negative'],
      resistance: PELTIER.resistance,
      heat: {
        kind: 'element',
        ratedPower: PELTIER.ratedPower,
        ratedTemperature: PELTIER.ratedTemperature,
        timeConstant: 15,
      },
    },
  ],
  // 6.4 A and 15.4 V at most.
  ratings: { maxCurrent: 6.4, maxVoltage: 15.4, ratedPrimitive: 'element', whenDamaged: 'open' },
};

/** A 5 V USB heating pad: 5 Ω, 5 W, about 45 °C. */
export const HEATING_PAD = { resistance: 5, ratedPower: 5, ratedTemperature: 45 } as const;

export const usbHeatingPad: ComponentDefinition = {
  id: 'usb-heating-pad',
  nameKey: 'component.usbHeatingPad.name',
  descriptionKey: 'component.usbHeatingPad.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'heatingPad' },
  warmsNearby: { primitive: 'element', centre: HEAT_BODY, reach: PAD_REACH, share: 1 },
  // The USB lead's red (5 V) and black (GND) wires, on a two-pin plug.
  pins: [pin('1', '5V', 'pin.lead1', 0), pin('2', 'GND', 'pin.lead2', 1)],
  settings: {},
  electrical: [
    {
      id: 'element',
      kind: 'resistor',
      terminals: ['1', '2'],
      resistance: HEATING_PAD.resistance,
      heat: {
        kind: 'element',
        ratedPower: HEATING_PAD.ratedPower,
        ratedTemperature: HEATING_PAD.ratedTemperature,
        timeConstant: 20,
      },
    },
  ],
  // Made for 5 V: 12 V puts nearly 30 W into it.
  ratings: { maxCurrent: 1.4, ratedPrimitive: 'element', whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------

/** How each one is drawn on the schematic, and its designator prefix (as `MOTOR_SCHEMATIC`). */
export const BIG_ACTUATOR_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block?: { readonly name: string; readonly dip: boolean };
      readonly prefix: string;
    }
  >
> = {
  'brushless-motor': { block: { name: 'BLDC', dip: false }, prefix: 'M' },
  'esc-30a': { block: { name: 'ESC 30A', dip: false }, prefix: 'U' },
  'pc-fan-4pin': { block: { name: 'FAN', dip: false }, prefix: 'M' },
  'linear-actuator': { symbol: 'motor', prefix: 'M' },
  'peristaltic-pump': { symbol: 'motor', prefix: 'M' },
  'solenoid-valve': { symbol: 'inductor', prefix: 'L' },
  'solenoid-lock': { symbol: 'inductor', prefix: 'L' },
  'drv2605-haptic': { block: { name: 'DRV2605', dip: false }, prefix: 'U' },
  'peltier-module': { block: { name: 'TEC', dip: false }, prefix: 'TEC' },
  'usb-heating-pad': { symbol: 'resistor', prefix: 'R' },
};

/** The #288 motors and actuators, in parts-drawer order. */
export const bigActuatorComponents: readonly ComponentDefinition[] = [
  brushlessMotor,
  esc30a,
  pcFan,
  linearActuator,
  peristalticPump,
  solenoidValve,
  solenoidLock,
  drv2605Haptic,
  peltierModule,
  usbHeatingPad,
];
