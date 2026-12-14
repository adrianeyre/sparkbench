import {
  STEPPER_28BYJ48_PHASES,
  type Component,
  type ComponentDefinition,
  type PinRef,
} from '../../model';

/**
 * Motor Diagnoses (ADR-0063, #243): stepper, servo-driver and motor-driver
 * wiring mistakes found from the Circuit alone.
 */
export type MotorDiagnosisRule =
  /**
   * A bipolar stepper's coil is split across two driver channels: one wire of
   * coil A on the driver's first coil output and the other on its second. The
   * fields fight and the shaft only jitters.
   */
  | 'stepperCoilSplit'
  /**
   * A 28BYJ-48's phase wires go to a ULN2003 board's outputs out of order, so
   * the outputs' sequence doesn't walk the field round and the shaft jitters.
   */
  | 'stepperPhaseOrder'
  /** A PCA9685 drives servos, but nothing supplies its V+ terminal, the servos' power. */
  | 'servoDriverNoPower'
  /**
   * A board's Pin drives a motor driver, servo or encoder (or reads it) that
   * doesn't share the board's ground, so the signal has nothing to be measured from.
   */
  | 'motorNoCommonGround'
  /**
   * A transistor switches a coil (a solenoid valve or lock, a pump or a linear
   * actuator) with no flyback diode across it (#288): at switch-off the
   * coil's kick has nowhere to go but through the transistor.
   */
  | 'inductiveNoFlyback';

export interface MotorDiagnosis {
  readonly id: string;
  readonly rule: MotorDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

/** Bipolar steppers: their two coils' wire pairs. */
const STEPPER_COILS: Readonly<Record<string, readonly (readonly [string, string])[]>> = {
  'nema17-stepper': [
    ['a1', 'a2'],
    ['b1', 'b2'],
  ],
  'x27-gauge-stepper': [
    ['a1', 'a2'],
    ['b1', 'b2'],
  ],
};

/** Each driver output Pin → which of the driver's two H-bridges (coil channels) it belongs to. */
const DRIVER_CHANNELS: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  'a4988-driver': { '1a': 1, '1b': 1, '2a': 2, '2b': 2 },
  'drv8825-driver': { a1: 1, a2: 1, b1: 2, b2: 2 },
  'tb6612fng-driver': { ao1: 1, ao2: 1, bo1: 2, bo2: 2 },
};

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

/** A ULN2003 board's outputs, in the order its inputs are stepped (IN1 drives OUT1). */
const ULN2003_OUTPUTS = ['out1', 'out2', 'out3', 'out4'] as const;

/** Components that take signals from a board, by definition: their signal Pins and their ground Pins. */
const GROUNDED_SIGNALS: Readonly<
  Record<
    string,
    readonly { readonly signals: readonly string[]; readonly grounds: readonly string[] }[]
  >
> = {
  'uln2003-driver': [{ signals: ['in1', 'in2', 'in3', 'in4'], grounds: ['gnd'] }],
  'a4988-driver': [
    {
      signals: ['step', 'dir', 'en', 'ms1', 'ms2', 'ms3', 'slp', 'rst'],
      grounds: ['gnd', 'gnd2'],
    },
  ],
  'drv8825-driver': [
    { signals: ['step', 'dir', 'en', 'm0', 'm1', 'm2', 'slp', 'rst'], grounds: ['gnd', 'gnd2'] },
  ],
  'tb6612fng-driver': [
    {
      signals: ['pwma', 'ain1', 'ain2', 'stby', 'bin1', 'bin2', 'pwmb'],
      grounds: ['gnd', 'gnd2', 'gnd3'],
    },
  ],
  servo: [{ signals: ['signal'], grounds: ['gnd'] }],
  'continuous-servo': [{ signals: ['signal'], grounds: ['gnd'] }],
  'n20-encoder-motor': [{ signals: ['c1', 'c2'], grounds: ['gnd'] }],
  'robot-chassis': [
    { signals: ['servoSignal'], grounds: ['servoGround'] },
    { signals: ['leftEncA', 'leftEncB', 'rightEncA', 'rightEncB'], grounds: ['encGnd'] },
  ],
};

/** Servos a PCA9685 output can drive: their signal and power Pins. */
const SERVOS = new Set(['servo', 'continuous-servo']);

export function motorDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
): MotorDiagnosis[] {
  const out: MotorDiagnosis[] = [];
  const drivers = known.filter((k) => DRIVER_CHANNELS[k.definition.id]);
  for (const motor of known) {
    const coils = STEPPER_COILS[motor.definition.id];
    if (!coils) continue;
    for (const driver of drivers) {
      const channels = DRIVER_CHANNELS[driver.definition.id]!;
      /** The driver output Pin on a net, and its channel. */
      const outputOn = (net: string | undefined) => {
        if (net === undefined) return undefined;
        const found = Object.keys(channels).find((p) => netOf(driver.component.id, p) === net);
        return found === undefined ? undefined : { pin: found, channel: channels[found]! };
      };
      for (const [first, second] of coils) {
        const a = outputOn(netOf(motor.component.id, first));
        const b = outputOn(netOf(motor.component.id, second));
        if (!a || !b || a.channel === b.channel) continue;
        out.push({
          id: `stepperCoilSplit:${motor.component.id}:${first}:${driver.component.id}`,
          rule: 'stepperCoilSplit',
          components: [motor.component.id, driver.component.id],
          pins: [
            pin(motor.component.id, first),
            pin(motor.component.id, second),
            pin(driver.component.id, a.pin),
            pin(driver.component.id, b.pin),
          ],
          wires: [],
        });
      }
    }
  }
  out.push(...phaseOrder(known, netOf));
  out.push(...servoDriverPower(known, netOf));
  out.push(...noCommonGround(known, netOf));
  out.push(...noFlyback(known, netOf));
  return out;
}

type NetOf = (componentId: string, pinId: string) => string | undefined;

/**
 * A 28BYJ-48 whose four phase wires are all on a ULN2003 board's outputs, but
 * not in an order where each output in turn moves the field on a quarter of
 * its cycle the same way (OUT1 to orange, then yellow, pink and blue, starting
 * anywhere and either way round).
 */
function phaseOrder(known: readonly Known[], netOf: NetOf): MotorDiagnosis[] {
  const out: MotorDiagnosis[] = [];
  const boards = known.filter((k) => k.definition.id === 'uln2003-driver');
  for (const motor of known.filter((k) => k.definition.id === 'stepper-28byj48')) {
    for (const board of boards) {
      // Each output's phase: its place in the motor's sequence.
      const phases = ULN2003_OUTPUTS.map((o) => {
        const net = netOf(board.component.id, o);
        if (net === undefined) return -1;
        return STEPPER_28BYJ48_PHASES.findIndex((p) => netOf(motor.component.id, p) === net);
      });
      if (phases.some((p) => p < 0) || new Set(phases).size !== 4) continue;
      const turns = phases.map((p, i) => (p - phases[(i + 3) % 4]! + 4) % 4);
      if (turns.every((t) => t === 1) || turns.every((t) => t === 3)) continue;
      out.push({
        id: `stepperPhaseOrder:${motor.component.id}:${board.component.id}`,
        rule: 'stepperPhaseOrder',
        components: [motor.component.id, board.component.id],
        pins: [
          ...STEPPER_28BYJ48_PHASES.map((p) => pin(motor.component.id, p)),
          ...ULN2003_OUTPUTS.map((o) => pin(board.component.id, o)),
        ],
        wires: [],
      });
    }
  }
  return out;
}

/**
 * A PCA9685 with a servo on one of its outputs, whose V+ terminal (the
 * servos' supply) is joined to nothing but servo power Pins: nothing powers it.
 */
function servoDriverPower(known: readonly Known[], netOf: NetOf): MotorDiagnosis[] {
  const out: MotorDiagnosis[] = [];
  const servos = known.filter((k) => SERVOS.has(k.definition.id));
  for (const driver of known.filter((k) => k.definition.id === 'pca9685-driver')) {
    const id = driver.component.id;
    const outputs = new Set(
      driver.definition.pins
        .filter((p) => /^pwm\d+$/.test(p.id))
        .flatMap((p) => netOf(id, p.id) ?? []),
    );
    const driven = servos.filter((s) => outputs.has(netOf(s.component.id, 'signal') ?? ''));
    if (driven.length === 0) continue;
    const vplus = netOf(id, 'vplus');
    const supplied =
      vplus !== undefined &&
      known.some((k) =>
        k.definition.pins.some(
          (p) =>
            netOf(k.component.id, p.id) === vplus &&
            !(k.component.id === id && p.id === 'vplus') &&
            !(SERVOS.has(k.definition.id) && p.id === 'vplus'),
        ),
      );
    if (supplied) continue;
    out.push({
      id: `servoDriverNoPower:${id}`,
      rule: 'servoDriverNoPower',
      components: [id, ...driven.map((s) => s.component.id)],
      pins: [pin(id, 'vplus'), ...driven.map((s) => pin(s.component.id, 'vplus'))],
      wires: [],
    });
  }
  return out;
}

/**
 * A board Pin wired to a driver's, servo's or encoder's signal Pin, where none
 * of that part's ground Pins is on the board's ground.
 */
function noCommonGround(known: readonly Known[], netOf: NetOf): MotorDiagnosis[] {
  const out: MotorDiagnosis[] = [];
  const boards = known.filter((k) => k.definition.board !== undefined);
  for (const part of known) {
    const groups = GROUNDED_SIGNALS[part.definition.id];
    if (!groups) continue;
    for (const board of boards) {
      const boardIo = new Set(
        board.definition.board!.io.flatMap((io) => netOf(board.component.id, io.pin) ?? []),
      );
      const ground = netOf(board.component.id, board.definition.referencePin ?? 'gnd');
      for (const { signals, grounds } of groups) {
        const wired = signals.filter((s) => boardIo.has(netOf(part.component.id, s) ?? ''));
        if (wired.length === 0) continue;
        if (ground !== undefined && grounds.some((g) => netOf(part.component.id, g) === ground))
          continue;
        out.push({
          id: `motorNoCommonGround:${part.component.id}:${grounds[0]}:${board.component.id}`,
          rule: 'motorNoCommonGround',
          components: [part.component.id, board.component.id],
          pins: [
            ...grounds.slice(0, 1).map((g) => pin(part.component.id, g)),
            pin(board.component.id, board.definition.referencePin ?? 'gnd'),
          ],
          wires: [],
        });
      }
    }
  }
  return out;
}

/** Coils a transistor might switch (#288): their two Pins. */
const INDUCTIVE_LOADS: Readonly<Record<string, readonly [string, string]>> = {
  'solenoid-valve': ['1', '2'],
  'solenoid-lock': ['1', '2'],
  'peristaltic-pump': ['positive', 'negative'],
  'linear-actuator': ['positive', 'negative'],
};

/** A Component's primitives of one kind whose terminals include its Pin `pinId`. */
const primitivesOn = (k: Known, kind: string, pinId: string) =>
  k.definition.electrical.filter(
    (e): e is Extract<typeof e, { readonly terminals: readonly string[] }> =>
      e.kind === kind && 'terminals' in e && e.terminals.includes(pinId),
  );

/**
 * A coil with a transistor's collector or drain on one of its Pins, and no
 * diode (from any Component) joining its two Pins' nets.
 */
function noFlyback(known: readonly Known[], netOf: NetOf): MotorDiagnosis[] {
  const out: MotorDiagnosis[] = [];
  for (const load of known) {
    const leads = INDUCTIVE_LOADS[load.definition.id];
    if (!leads) continue;
    const nets = leads.map((l) => netOf(load.component.id, l));
    if (nets.some((n) => n === undefined) || nets[0] === nets[1]) continue;
    const across = new Set(nets as string[]);
    const diode = known.some(
      (k) =>
        k.component.id !== load.component.id &&
        k.definition.electrical.some(
          (e) =>
            e.kind === 'diode' &&
            e.terminals.every((t) => across.has(netOf(k.component.id, t) ?? '')) &&
            e.terminals[0] !== e.terminals[1],
        ),
    );
    if (diode) continue;
    for (const k of known) {
      if (k.component.id === load.component.id) continue;
      const switching = k.definition.pins.find(
        (p) =>
          across.has(netOf(k.component.id, p.id) ?? '') &&
          [...primitivesOn(k, 'bjt', p.id), ...primitivesOn(k, 'mosfet', p.id)].some(
            // The collector or drain: a switch's terminal facing the load.
            (e) => e.terminals[0] === p.id,
          ),
      );
      if (!switching) continue;
      out.push({
        id: `inductiveNoFlyback:${load.component.id}:${k.component.id}`,
        rule: 'inductiveNoFlyback',
        components: [load.component.id, k.component.id],
        pins: [...leads.map((l) => pin(load.component.id, l)), pin(k.component.id, switching.id)],
        wires: [],
      });
      break;
    }
  }
  return out;
}
