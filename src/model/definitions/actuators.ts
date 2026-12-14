import { dipPins } from './logic-sensors';
import type { ComponentDefinition, DigitalBlockPrimitive, PrimitiveDefinition } from './types';

/**
 * Actuators (#74, #76), each from the closed primitive set (ADR-0005):
 *
 * - DC motor: armature resistance and winding inductance in series with the
 *   back-EMF. The mechanical side is modelled by its electrical equivalent: a
 *   rotor of inertia J with friction b, turned by torque k·i, is seen from the
 *   terminals as a capacitor J/k² in parallel with a resistor k²/b, whose
 *   voltage is the back-EMF k·ω. So the speed is that voltage ÷ k, and it
 *   reverses with it. A small loss resistance across the winding gives the
 *   winding's current somewhere to go when it is switched off: the inductive
 *   kick a flyback diode prevents.
 * - L293D-style motor driver: two pairs of push-pull channels with enables,
 *   inputs compared with half the logic supply, outputs driven from the motor
 *   supply, and clamp diodes on every output.
 * - Relay: a coil (resistance + inductance) whose current pulls in a
 *   changeover contact above the pull-in voltage and releases it below the
 *   drop-out voltage.
 * - Buzzers: an active buzzer sounds its own tone whenever powered; a passive
 *   one sounds at the frequency it is driven with.
 */

/** A small 3–6 V hobby DC motor (#74). */
export const DC_MOTOR = {
  /** Armature resistance (Ω): about 170 mA when stalled at 5 V. */
  armatureResistance: 30,
  /** Winding inductance (H). */
  inductance: 0.01,
  /** Loss resistance across the winding (Ω): sets the height of the inductive kick. */
  windingLoss: 2200,
  /** Torque and back-EMF constant k (V·s/rad, N·m/A). */
  motorConstant: 0.0075,
  /** Rotor inertia J (kg·m²). */
  inertia: 2e-7,
  /** Viscous friction b (N·m·s/rad): about 25 mA with no load at 5 V. */
  friction: 3.31e-7,
} as const;

/** The back-EMF capacitor and resistor that stand for the rotor (see above). */
export const MOTOR_EMF_CAPACITANCE = DC_MOTOR.inertia / DC_MOTOR.motorConstant ** 2;
export const MOTOR_FRICTION_RESISTANCE = DC_MOTOR.motorConstant ** 2 / DC_MOTOR.friction;

/** The motor's speed (rad/s, positive = clockwise seen from the shaft) from its back-EMF (V). */
export function motorSpeed(backEmf: number): number {
  return backEmf / DC_MOTOR.motorConstant;
}

/** rad/s to revolutions per minute. */
export function rpm(radiansPerSecond: number): number {
  return (radiansPerSecond * 60) / (2 * Math.PI);
}

export const dcMotor: ComponentDefinition = {
  id: 'dc-motor',
  nameKey: 'component.dcMotor.name',
  descriptionKey: 'component.dcMotor.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'dcMotor' },
  pins: [
    { id: 'positive', name: '+', nameKey: 'pin.positive', offset: { x: 0, z: 0 } },
    { id: 'negative', name: '−', nameKey: 'pin.negative', offset: { x: 3, z: 0 } },
  ],
  settings: {},
  electrical: [
    {
      id: 'armature',
      kind: 'resistor',
      terminals: ['positive', '#a'],
      resistance: DC_MOTOR.armatureResistance,
    },
    { id: 'winding', kind: 'inductor', terminals: ['#a', '#b'], inductance: DC_MOTOR.inductance },
    { id: 'loss', kind: 'resistor', terminals: ['#a', '#b'], resistance: DC_MOTOR.windingLoss },
    {
      id: 'emf',
      kind: 'capacitor',
      terminals: ['#b', 'negative'],
      capacitance: MOTOR_EMF_CAPACITANCE,
    },
    {
      id: 'friction',
      kind: 'resistor',
      terminals: ['#b', 'negative'],
      resistance: MOTOR_FRICTION_RESISTANCE,
    },
  ],
  // Rated on the armature: a stalled motor at too high a voltage overheats.
  ratings: { maxCurrent: 0.5, ratedPrimitive: 'armature', whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// L293D-style motor driver (#74)
// ---------------------------------------------------------------------------

/** L293D: outputs about 1.2 V from each rail at 0.6 A, ~0.4 µs from input to output. */
const DRIVER_OUTPUT_RESISTANCE = 2;
const DRIVER_DELAY = 400e-9;

const DRIVER_LABELS = [
  '1,2EN',
  '1A',
  '1Y',
  'GND',
  'GND',
  '2Y',
  '2A',
  'VCC2',
  '3,4EN',
  '3A',
  '3Y',
  'GND',
  'GND',
  '4Y',
  '4A',
  'VCC1',
];

function driverPair(id: string, en: string, a1: string, y1: string, a2: string, y2: string) {
  const block: DigitalBlockPrimitive = {
    id,
    kind: 'digitalBlock',
    logic: 'halfBridgePair',
    // TTL-level inputs: compared with half the logic supply (VCC1), not the motor supply.
    inputs: {
      en: { terminal: en, against: '#ref' },
      a1: { terminal: a1, against: '#ref' },
      a2: { terminal: a2, against: '#ref' },
    },
    outputs: { y1: { terminal: y1 }, y2: { terminal: y2 } },
    power: { vcc: '8', gnd: '4' },
    propagationDelay: DRIVER_DELAY,
    outputResistance: DRIVER_OUTPUT_RESISTANCE,
  };
  return block;
}

/** Output clamp diodes: each output to the motor supply and from ground (the "D" in L293D). */
function clampDiodes(output: string): PrimitiveDefinition[] {
  const diode = (suffix: string, anode: string, cathode: string): PrimitiveDefinition => ({
    id: `clamp${output}${suffix}`,
    kind: 'diode',
    terminals: [anode, cathode],
    saturationCurrent: 1e-9,
    emissionCoefficient: 1.9,
    seriesResistance: 0.5,
  });
  return [diode('h', output, '8'), diode('l', '4', output)];
}

export const motorDriver: ComponentDefinition = {
  id: 'motor-driver',
  nameKey: 'component.motorDriver.name',
  descriptionKey: 'component.motorDriver.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 16, label: 'L293D' } },
  pins: dipPins(DRIVER_LABELS, new Set([5, 9, 10, 11, 12, 13, 14, 15])),
  internalShorts: [['4', '5', '12', '13']],
  settings: {},
  electrical: [
    // The input threshold: half the logic supply, from a divider inside the chip.
    { id: 'refHigh', kind: 'resistor', terminals: ['16', '#ref'], resistance: 10e3 },
    { id: 'refLow', kind: 'resistor', terminals: ['#ref', '4'], resistance: 10e3 },
    // Logic supply current: about 15 mA at 5 V.
    { id: 'logic', kind: 'resistor', terminals: ['16', '4'], resistance: 330 },
    driverPair('ch12', '1', '2', '3', '7', '6'),
    driverPair('ch34', '9', '10', '11', '15', '14'),
    ...['3', '6', '11', '14'].flatMap(clampDiodes),
  ],
};

// ---------------------------------------------------------------------------
// Relay (#76)
// ---------------------------------------------------------------------------

/** A 5 V sugar-cube relay (SRD-05VDC-like). */
export const RELAY = {
  /** Coil resistance (Ω): 71 mA at 5 V. */
  coilResistance: 70,
  /** Coil inductance (H). */
  coilInductance: 0.1,
  /** Loss resistance across the coil's inductance (Ω): sets the inductive kick. */
  coilLoss: 4700,
  /** Must-operate voltage (V): 75% of 5 V. */
  pullInVoltage: 3.75,
  /** Must-release voltage (V): 10% of 5 V. */
  dropOutVoltage: 0.5,
  /** Contact rating (A). */
  contactCurrent: 10,
} as const;

const relayContact = (id: string, to: string, normallyClosed: boolean): PrimitiveDefinition => ({
  id,
  kind: 'switch',
  terminals: ['com', to],
  closed: normallyClosed ? 1 : 0,
  control: {
    primitive: 'coil',
    pullIn: RELAY.pullInVoltage / RELAY.coilResistance,
    dropOut: RELAY.dropOutVoltage / RELAY.coilResistance,
    ...(normallyClosed && { normallyClosed: true }),
  },
});

export const relay: ComponentDefinition = {
  id: 'relay',
  nameKey: 'component.relay.name',
  descriptionKey: 'component.relay.description',
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'relay' },
  pins: [
    { id: 'coil1', name: 'C1', nameKey: 'pin.coil1', offset: { x: 0, z: 0 } },
    { id: 'coil2', name: 'C2', nameKey: 'pin.coil2', offset: { x: 4, z: 0 } },
    { id: 'com', name: 'COM', nameKey: 'pin.relayCommon', offset: { x: 0, z: -3 } },
    {
      id: 'nc',
      name: 'NC',
      nameKey: 'pin.normallyClosed',
      offset: { x: 2, z: -3 },
      optional: true,
    },
    { id: 'no', name: 'NO', nameKey: 'pin.normallyOpen', offset: { x: 4, z: -3 }, optional: true },
  ],
  settings: {},
  electrical: [
    {
      id: 'coilResistance',
      kind: 'resistor',
      terminals: ['coil1', '#c'],
      resistance: RELAY.coilResistance,
    },
    { id: 'coil', kind: 'inductor', terminals: ['#c', 'coil2'], inductance: RELAY.coilInductance },
    { id: 'coilLoss', kind: 'resistor', terminals: ['#c', 'coil2'], resistance: RELAY.coilLoss },
    relayContact('no', 'no', false),
    relayContact('nc', 'nc', true),
  ],
  ratings: { maxCurrent: RELAY.contactCurrent, ratedPrimitive: 'no', whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// Buzzers (#76)
// ---------------------------------------------------------------------------

export function buzzer(
  id: string,
  name: string,
  tone: number,
  resistance: number,
  geometry: string,
): ComponentDefinition {
  return {
    id,
    nameKey: `component.${name}.name`,
    descriptionKey: `component.${name}.description`,
    category: 'actuator',
    group: 'actuators',
    geometry: { kind: 'buzzer', params: { active: tone > 0, style: geometry } },
    pins: [
      { id: 'positive', name: '+', nameKey: 'pin.positive', offset: { x: 0, z: 0 } },
      { id: 'negative', name: '−', nameKey: 'pin.negative', offset: { x: 3, z: 0 } },
    ],
    settings: {},
    electrical: [
      { id: 'load', kind: 'resistor', terminals: ['positive', 'negative'], resistance },
      {
        id: 'sound',
        kind: 'digitalBlock',
        logic: 'buzzer',
        inputs: {},
        outputs: {},
        power: { vcc: 'positive', gnd: 'negative' },
        propagationDelay: 1e-6,
        outputResistance: 100,
        params: { tone },
      },
    ],
    ratings: { maxVoltage: 12, ratedPrimitive: 'load', whenDamaged: 'open' },
  };
}

/** Active buzzer: its own 2.3 kHz oscillator, about 30 mA at 5 V. */
export const ACTIVE_BUZZER_TONE = 2300;
export const activeBuzzer = buzzer(
  'active-buzzer',
  'activeBuzzer',
  ACTIVE_BUZZER_TONE,
  170,
  'active',
);
/** Passive buzzer: a 42 Ω transducer that sounds at whatever frequency drives it. */
export const passiveBuzzer = buzzer('passive-buzzer', 'passiveBuzzer', 0, 42, 'passive');

export const actuatorComponents: readonly ComponentDefinition[] = [
  dcMotor,
  motorDriver,
  relay,
  activeBuzzer,
  passiveBuzzer,
];
