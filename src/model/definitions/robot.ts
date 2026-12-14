import {
  DC_MOTOR,
  MOTOR_EMF_CAPACITANCE,
  MOTOR_FRICTION_RESISTANCE,
  motorSpeed,
} from './actuators';
import type { Component } from '../circuit';
import { N20_MOTOR } from './motors';
import {
  PITCH_MM,
  type ComponentDefinition,
  type Param,
  type PinDefinition,
  type PrimitiveDefinition,
} from './types';

/**
 * The Robot chassis (#206, ADR-0066, ADR-0072): a Board for a wheeled robot
 * that sits on the Bench beside the breadboard. Its Board features are two
 * driven wheels, each turned by a built-in DC motor (the same model as the
 * `dc-motor` Component) through a fixed gearbox, a castor, a head (an
 * ultrasonic sensor on a servo) and two front bump switches. Every feature
 * has terminals to wire to, so a wiring mistake gives a real Fault.
 *
 * On the Bench the wheels spin freely, as if the robot were propped up: a
 * wheel turns at its motor's speed ÷ the gear ratio. In an Arena Run the
 * physics engine replaces each motor's rotor model (ADR-0066).
 *
 * Geometry is in millimetres in the chassis frame: origin on the floor under
 * the middle of the plate, +y up, forward is −z and the robot's left is −x.
 */
export const ROBOT_CHASSIS = {
  /** Motor turns per wheel turn. */
  gearRatio: 48,
  wheelRadius: 33,
  wheelWidth: 26,
  /** Between the wheels' middles. */
  trackWidth: 136,
  /** Each wheel with its tyre (g). */
  wheelMass: 30,
  /** Where the axle is, along the chassis (z). */
  axleZ: -20,
  plate: { width: 100, length: 160, thickness: 3, underside: 25 },
  castor: { radius: 12, z: 62 },
  /** The head's pivot: the servo's shaft. */
  head: { z: -62, height: 52 },
  /**
   * The ultrasonic sensor's transducers on the head: their middles this high
   * above the floor, their faces this far ahead of the servo's shaft. The
   * Arena's ray cast starts there (#209). It measures from 2 to 400 cm, as
   * an HC-SR04 does.
   */
  sonar: { height: 54, ahead: 19, range: { min: 2, max: 400 } },
  /** The bump switches' levers, at the front corners. */
  bump: { x: 38, z: -86 },
  /** The terminal block's top: where every Wire end plugs in. */
  pinHeight: 36,
  /** The first terminal, in the chassis frame. The terminals run along +x from it. */
  firstPin: { x: -9.5 * PITCH_MM, z: 70 },
  /** The mass Setting (g): everything on the robot. */
  mass: { default: 600, min: 300, max: 3000 },
  /** The servo's angle with the head looking straight ahead. */
  headForward: 90,
} as const;

/** The two driven wheels. */
export const ROBOT_SIDES = ['left', 'right'] as const;
export type RobotSide = (typeof ROBOT_SIDES)[number];

/** The bump switches' Stimuli, by side. */
export const BUMP_STIMULI: Readonly<Record<RobotSide, string>> = {
  left: 'bumpLeft',
  right: 'bumpRight',
};

/** A wheel's motor's primitives, by side, for the Run's readout and the Arena coupling. */
export function motorPrimitive(
  side: RobotSide,
  part: 'armature' | 'winding' | 'emf' | 'friction',
): string {
  return `${side}${part[0]!.toUpperCase()}${part.slice(1)}`;
}

/**
 * The motors a chassis can be fitted with (ADR-0095 amendment): the yellow TT
 * gear motors it has always had, or N20 gear motors with Hall encoders, whose
 * A and B channels come out on six more terminals. The `motors` Setting picks
 * one; a saved Circuit without it keeps the TT motors.
 */
export const ROBOT_MOTOR_KINDS = ['tt', 'n20'] as const;
export type RobotMotorKind = (typeof ROBOT_MOTOR_KINDS)[number];

/** One kind of wheel motor: the `dc-motor` model's constants, its gearbox and its encoder. */
export interface RobotMotorModel {
  readonly armatureResistance: number;
  readonly inductance: number;
  readonly windingLoss: number;
  /** k (V·s/rad, N·m/A). */
  readonly motorConstant: number;
  /** Rotor inertia J (kg·m²). */
  readonly inertia: number;
  /** Viscous friction b (N·m·s/rad). */
  readonly friction: number;
  /** Motor turns per wheel turn. */
  readonly gearRatio: number;
  /** Encoder pulses a motor turn on each channel; 0 for a motor with no encoder. */
  readonly pulsesPerRev: number;
}

export const ROBOT_MOTORS: Readonly<Record<RobotMotorKind, RobotMotorModel>> = {
  tt: { ...DC_MOTOR, gearRatio: ROBOT_CHASSIS.gearRatio, pulsesPerRev: 0 },
  n20: { ...N20_MOTOR },
};

/** The kind of motor a chassis with these Settings has: TT unless the Setting says N20. */
export function robotMotorKind(settings: Component['settings'] | undefined): RobotMotorKind {
  return settings?.motors === 'n20' ? 'n20' : 'tt';
}

/** The motor model of a chassis with these Settings. */
export function robotMotor(settings?: Component['settings']): RobotMotorModel {
  return ROBOT_MOTORS[robotMotorKind(settings)];
}

/**
 * A wheel's speed on the Bench (rad/s, + rolls the robot forward) from its
 * motor's back-EMF (V): the motor's speed ÷ the gear ratio.
 */
export function wheelSpeed(backEmf: number, motor: RobotMotorModel = ROBOT_MOTORS.tt): number {
  if (motor === ROBOT_MOTORS.tt) return motorSpeed(backEmf) / ROBOT_CHASSIS.gearRatio;
  return backEmf / motor.motorConstant / motor.gearRatio;
}

/** Where the head points (degrees, 0 straight ahead, + to the robot's left) for a servo angle. */
export function headDirection(servoAngle: number): number {
  return servoAngle - ROBOT_CHASSIS.headForward;
}

/**
 * The Board features and the terminals each one has, in datasheet order
 * (ADR-0027: the datasheet reads these, so no fact is written twice).
 */
export interface RobotFeature {
  readonly id:
    'leftWheel' | 'rightWheel' | 'castor' | 'head' | 'bumpLeft' | 'bumpRight' | 'encoders';
  /** Translation key naming the feature. */
  readonly nameKey: string;
  readonly pins: readonly string[];
}

export const ROBOT_FEATURES: readonly RobotFeature[] = [
  { id: 'leftWheel', nameKey: 'robot.feature.leftWheel', pins: ['leftPlus', 'leftMinus'] },
  { id: 'rightWheel', nameKey: 'robot.feature.rightWheel', pins: ['rightPlus', 'rightMinus'] },
  { id: 'castor', nameKey: 'robot.feature.castor', pins: [] },
  {
    id: 'head',
    nameKey: 'robot.feature.head',
    pins: [
      'servoSignal',
      'servoPower',
      'servoGround',
      'sonarVcc',
      'sonarTrig',
      'sonarEcho',
      'sonarGnd',
    ],
  },
  { id: 'bumpLeft', nameKey: 'robot.feature.bumpLeft', pins: ['bumpLeftCom', 'bumpLeftNo'] },
  { id: 'bumpRight', nameKey: 'robot.feature.bumpRight', pins: ['bumpRightCom', 'bumpRightNo'] },
  // Only N20 motors have encoders; with TT motors these terminals stay low.
  {
    id: 'encoders',
    nameKey: 'robot.feature.encoders',
    pins: ['encVcc', 'encGnd', 'leftEncA', 'leftEncB', 'rightEncA', 'rightEncB'],
  },
];

const terminal = (id: string, name: string, nameKey: string, x: number): PinDefinition => ({
  id,
  name,
  nameKey,
  offset: { x, z: 0 },
  // A robot need not use every feature: an unused head or bump switch is no mistake.
  optional: true,
});

/** A motor constant by the `motors` Setting. */
const byMotor = (pick: (motor: RobotMotorModel) => number): Param => ({
  lookup: 'motors',
  table: { tt: pick(ROBOT_MOTORS.tt), n20: pick(ROBOT_MOTORS.n20) },
});

/**
 * One motor: the `dc-motor` model, with ids by side, its constants by the
 * `motors` Setting (TT or N20), and the N20's Hall encoder reading its
 * back-EMF as the `n20-encoder-motor` Component's does.
 */
function motor(
  side: RobotSide,
  plus: string,
  minus: string,
  encA: string,
  encB: string,
): PrimitiveDefinition[] {
  const id = (part: Parameters<typeof motorPrimitive>[1]) => motorPrimitive(side, part);
  const a = `#${side}A`;
  const b = `#${side}B`;
  return [
    {
      id: id('armature'),
      kind: 'resistor',
      terminals: [plus, a],
      resistance: byMotor((m) => m.armatureResistance),
    },
    {
      id: id('winding'),
      kind: 'inductor',
      terminals: [a, b],
      inductance: byMotor((m) => m.inductance),
    },
    {
      id: `${side}Loss`,
      kind: 'resistor',
      terminals: [a, b],
      resistance: byMotor((m) => m.windingLoss),
    },
    {
      id: id('emf'),
      kind: 'capacitor',
      terminals: [b, minus],
      capacitance: byMotor((m) =>
        m === ROBOT_MOTORS.tt ? MOTOR_EMF_CAPACITANCE : m.inertia / m.motorConstant ** 2,
      ),
    },
    {
      id: id('friction'),
      kind: 'resistor',
      terminals: [b, minus],
      resistance: byMotor((m) =>
        m === ROBOT_MOTORS.tt ? MOTOR_FRICTION_RESISTANCE : m.motorConstant ** 2 / m.friction,
      ),
    },
    // The encoder board's 10 kΩ pull-ups on A and B.
    { id: `${side}PullupA`, kind: 'resistor', terminals: ['encVcc', encA], resistance: 10e3 },
    { id: `${side}PullupB`, kind: 'resistor', terminals: ['encVcc', encB], resistance: 10e3 },
    {
      id: `${side}Encoder`,
      kind: 'digitalBlock',
      logic: 'hallEncoder',
      inputs: { emfHigh: { terminal: b }, emfLow: { terminal: minus } },
      outputs: {
        a: { terminal: encA, type: 'openDrain' },
        b: { terminal: encB, type: 'openDrain' },
      },
      power: { vcc: 'encVcc', gnd: 'encGnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {
        motorConstant: byMotor((m) => m.motorConstant),
        gearRatio: byMotor((m) => m.gearRatio),
        pulsesPerRev: byMotor((m) => m.pulsesPerRev),
      },
    },
  ];
}

export const robotChassis: ComponentDefinition = {
  id: 'robot-chassis',
  nameKey: 'component.robotChassis.name',
  descriptionKey: 'component.robotChassis.description',
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'robotChassis' },
  // On the Bench beside the Boards, its terminals up on its plate (ADR-0072).
  mount: 'bench',
  terminalHeight: ROBOT_CHASSIS.pinHeight,
  robot: { features: ROBOT_FEATURES },
  pins: [
    terminal('leftPlus', 'L+', 'pin.robot.leftPlus', 0),
    terminal('leftMinus', 'L−', 'pin.robot.leftMinus', 1),
    terminal('rightPlus', 'R+', 'pin.robot.rightPlus', 3),
    terminal('rightMinus', 'R−', 'pin.robot.rightMinus', 4),
    terminal('servoSignal', 'SIG', 'pin.robot.servoSignal', 6),
    terminal('servoPower', 'V+', 'pin.robot.servoPower', 7),
    terminal('servoGround', 'GND', 'pin.robot.servoGround', 8),
    terminal('sonarVcc', 'VCC', 'pin.robot.sonarVcc', 10),
    terminal('sonarTrig', 'Trig', 'pin.robot.sonarTrig', 11),
    terminal('sonarEcho', 'Echo', 'pin.robot.sonarEcho', 12),
    terminal('sonarGnd', 'GND', 'pin.robot.sonarGnd', 13),
    terminal('bumpLeftCom', 'BL1', 'pin.robot.bumpLeftCom', 15),
    terminal('bumpLeftNo', 'BL2', 'pin.robot.bumpLeftNo', 16),
    terminal('bumpRightCom', 'BR1', 'pin.robot.bumpRightCom', 18),
    terminal('bumpRightNo', 'BR2', 'pin.robot.bumpRightNo', 19),
    // The N20 motors' encoders (ADR-0095 amendment): stay low with TT motors.
    terminal('encVcc', 'EV', 'pin.robot.encVcc', 21),
    terminal('encGnd', 'EG', 'pin.robot.encGnd', 22),
    terminal('leftEncA', 'LA', 'pin.robot.leftEncA', 23),
    terminal('leftEncB', 'LB', 'pin.robot.leftEncB', 24),
    terminal('rightEncA', 'RA', 'pin.robot.rightEncA', 25),
    terminal('rightEncB', 'RB', 'pin.robot.rightEncB', 26),
  ],
  settings: {
    mass: { type: 'number', unit: 'g', ...ROBOT_CHASSIS.mass },
    motors: { type: 'enum', options: ROBOT_MOTOR_KINDS, default: 'tt' },
  },
  stimuli: {
    distance: {
      type: 'number',
      unit: 'cm',
      default: 100,
      min: ROBOT_CHASSIS.sonar.range.min,
      max: ROBOT_CHASSIS.sonar.range.max,
      step: 1,
    },
    bumpLeft: { type: 'boolean', default: false },
    bumpRight: { type: 'boolean', default: false },
  },
  electrical: [
    ...motor('left', 'leftPlus', 'leftMinus', 'leftEncA', 'leftEncB'),
    ...motor('right', 'rightPlus', 'rightMinus', 'rightEncA', 'rightEncB'),
    // The encoder boards' Hall sensors draw about 5 mA each (nothing with TT motors).
    {
      id: 'encoderDraw',
      kind: 'resistor',
      terminals: ['encVcc', 'encGnd'],
      resistance: { lookup: 'motors', table: { tt: 1e9, n20: 500 } },
    },
    // The head's servo: about 10 mA holding position at 5 V, as the `servo` Component.
    {
      id: 'servoDraw',
      kind: 'resistor',
      terminals: ['servoPower', 'servoGround'],
      resistance: 500,
    },
    {
      id: 'servo',
      kind: 'digitalBlock',
      logic: 'servo',
      inputs: { signal: { terminal: 'servoSignal' } },
      outputs: {},
      power: { vcc: 'servoPower', gnd: 'servoGround' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      params: {
        minPulse: 1e-3,
        maxPulse: 2e-3,
        range: 180,
        slewRate: 600,
        startAngle: ROBOT_CHASSIS.headForward,
      },
    },
    // The head's ultrasonic sensor, as the `ultrasonic-sensor` Component.
    { id: 'sonarDraw', kind: 'resistor', terminals: ['sonarVcc', 'sonarGnd'], resistance: 333 },
    {
      id: 'sonar',
      kind: 'digitalBlock',
      logic: 'ultrasonic',
      inputs: { trigger: { terminal: 'sonarTrig' } },
      outputs: { echo: { terminal: 'sonarEcho' } },
      power: { vcc: 'sonarVcc', gnd: 'sonarGnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { minTrigger: 10e-6, burst: 200e-6, maxRange: 4, timeout: 38e-3 },
    },
    // Normally-open microswitches, closed while the bumper is pressed.
    {
      id: 'bumpLeft',
      kind: 'switch',
      terminals: ['bumpLeftCom', 'bumpLeftNo'],
      closed: 0,
      stimulus: 'bumpLeft',
    },
    {
      id: 'bumpRight',
      kind: 'switch',
      terminals: ['bumpRightCom', 'bumpRightNo'],
      closed: 0,
      stimulus: 'bumpRight',
    },
  ],
  // Each motor is rated like the `dc-motor`: a stalled motor at too high a voltage overheats.
  // An N20 at full speed draws twice its stall current for a moment when it is reversed.
  ratings: {
    maxCurrent: { lookup: 'motors', table: { tt: 0.5, n20: 1.5 } },
    ratedChannels: [
      { primitive: motorPrimitive('left', 'armature'), nameKey: 'channel.robot.leftMotor' },
      { primitive: motorPrimitive('right', 'armature'), nameKey: 'channel.robot.rightMotor' },
    ],
    whenDamaged: 'open',
  },
};

/** True for a Robot chassis definition. */
export function isRobotChassis(definition: ComponentDefinition | undefined): boolean {
  return definition?.robot !== undefined;
}
