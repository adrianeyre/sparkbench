import { describe, expect, it } from 'vitest';
import {
  N20_MOTOR,
  ROBOT_CHASSIS,
  ROBOT_MOTORS,
  dcMotor,
  headDirection,
  microcontroller,
  motorSpeed,
  n20EncoderMotor,
  robotChassis,
  robotMotor,
  robotMotorKind,
  rpm,
  wheelSpeed,
} from '../model';
import { V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * The Robot chassis on the Bench (#206, ADR-0072): its built-in motors are the
 * `dc-motor` model, each wheel turns at its motor's speed ÷ the gear ratio,
 * and its head turns with the servo's pulses.
 */

/** Every terminal tied to 0 V: the tests wire the ones they use over this. */
const TIED = Object.fromEntries(robotChassis.pins.map((p) => [p.id, '0']));

function settle(parts: readonly Part[], supplies: Parameters<typeof partsNetlist>[1], seconds = 1) {
  const sim = new TransientSimulation(partsNetlist(parts, supplies), { sampleInterval: 1e-3 });
  const samples = sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  return { sim, last: samples.at(-1)! };
}

type Settled = ReturnType<typeof settle>;
const voltage = (run: Settled, element: string) => run.last.elements[element]!.voltage;

describe('Robot chassis wheels (#206)', () => {
  it('6 V on a motor turns its wheel at the motor model’s free speed ÷ the gear ratio', () => {
    const motor = settle(
      [{ id: 'm', definition: dcMotor, pins: { positive: 'p', negative: '0' } }],
      [V('V', 'p', '0', 6)],
    );
    const freeSpeed = motorSpeed(voltage(motor, 'm/emf'));
    const robot = settle(
      [
        {
          id: 'robot',
          definition: robotChassis,
          pins: { ...TIED, leftPlus: 'p', leftMinus: '0' },
        },
      ],
      [V('V', 'p', '0', 6)],
    );
    const wheel = wheelSpeed(voltage(robot, 'robot/leftEmf'));
    expect(freeSpeed).toBeGreaterThan(500);
    expect(wheel).toBeGreaterThan(0);
    expect(wheel).toBeCloseTo(freeSpeed / ROBOT_CHASSIS.gearRatio, 2);
  });

  it('reversing a motor’s Wires reverses its wheel', () => {
    const forwards = settle(
      [
        {
          id: 'robot',
          definition: robotChassis,
          pins: { ...TIED, leftPlus: 'p', leftMinus: '0', rightPlus: 'p', rightMinus: '0' },
        },
      ],
      [V('V', 'p', '0', 6)],
    );
    const reversed = settle(
      [
        {
          id: 'robot',
          definition: robotChassis,
          pins: { ...TIED, leftPlus: '0', leftMinus: 'p', rightPlus: 'p', rightMinus: '0' },
        },
      ],
      [V('V', 'p', '0', 6)],
    );
    const left = (sim: Settled) => wheelSpeed(voltage(sim, 'robot/leftEmf'));
    const right = (sim: Settled) => wheelSpeed(voltage(sim, 'robot/rightEmf'));
    expect(left(forwards)).toBeGreaterThan(10);
    expect(left(reversed)).toBeCloseTo(-left(forwards), 3);
    // The other wheel is untouched.
    expect(right(reversed)).toBeCloseTo(right(forwards), 3);
  });
});

describe('Robot chassis head (#206)', () => {
  it.each([30, 90, 150])('a servo pulse for %i° turns the head to match', (angle) => {
    const sim = settle(
      [
        {
          id: 'mcu',
          definition: microcontroller,
          pins: { GND: '0', GND2: '0', '5V': '5v', D9: 'sig' },
          program: `#include <Servo.h>
Servo head;
void setup() { head.attach(9); head.write(${angle}); }
void loop() {}
`,
        },
        {
          id: 'robot',
          definition: robotChassis,
          pins: { ...TIED, servoSignal: 'sig', servoPower: '5v', servoGround: '0' },
        },
      ],
      [],
      0.8,
    );
    const servo = Number(sim.sim.digitalState()!['robot']!.angle);
    expect(Math.abs(servo - angle)).toBeLessThanOrEqual(2);
    // 90° looks straight ahead; less turns the head right, more turns it left.
    expect(headDirection(servo)).toBeCloseTo(angle - 90, 0);
  });
});

describe('Robot chassis on N20 gear motors (#243, ADR-0095 amendment)', () => {
  const N20 = { motors: 'n20' } as const;

  it('keeps the TT motors when the Setting is left out, as older Circuits have it', () => {
    expect(robotChassis.settings.motors).toMatchObject({ default: 'tt' });
    expect(robotMotorKind({})).toBe('tt');
    expect(robotMotor({ mass: 600 })).toBe(ROBOT_MOTORS.tt);
    expect(robotMotor(N20)).toBe(ROBOT_MOTORS.n20);
  });

  const leftOn6V = (settings: Record<string, string> = {}) =>
    settle(
      [
        {
          id: 'robot',
          definition: robotChassis,
          pins: { ...TIED, leftPlus: 'p', leftMinus: '0' },
          settings,
        },
      ],
      [V('V', 'p', '0', 6)],
    );

  it('6 V turns an N20 wheel at the N20 Component’s free speed ÷ its 100:1 gearbox', () => {
    const motor = settle(
      [{ id: 'm', definition: n20EncoderMotor, pins: { m1: 'p', m2: '0', gnd: '0', vcc: '0' } }],
      [V('V', 'p', '0', 6)],
    );
    const freeSpeed = voltage(motor, 'm/emf') / N20_MOTOR.motorConstant;
    const wheel = wheelSpeed(voltage(leftOn6V(N20), 'robot/leftEmf'), ROBOT_MOTORS.n20);
    expect(wheel).toBeGreaterThan(10);
    expect(wheel).toBeCloseTo(freeSpeed / N20_MOTOR.gearRatio, 1);
    // Faster than the TT chassis' wheel on the same 6 V.
    expect(wheel).toBeGreaterThan(wheelSpeed(voltage(leftOn6V(), 'robot/leftEmf')));
  });

  /** The left wheel on 3 V and the encoders on 5 V, for `seconds`. */
  function encoderRun(settings: Record<string, string>, seconds: number) {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          {
            id: 'robot',
            definition: robotChassis,
            pins: {
              ...TIED,
              leftPlus: 'p',
              leftMinus: '0',
              encVcc: '5v',
              encGnd: '0',
              leftEncA: 'a',
              leftEncB: 'b',
              rightEncA: 'ra',
            },
            settings,
          },
        ],
        [V('V', 'p', '0', 3), V('V5', '5v', '0', 5)],
      ),
      { sampleInterval: 1e-3 },
    );
    const samples = sim.advance(seconds);
    expect(sim.result.status).toBe('ok');
    return { sim, samples };
  }

  it('its left encoder counts as its wheel turns, the still right one doesn’t', () => {
    const { sim, samples } = encoderRun(N20, 0.3);
    const left = sim.blockReport('robot/leftEncoder')!;
    const right = sim.blockReport('robot/rightEncoder')!;
    const wheel = wheelSpeed(samples.at(-1)!.elements['robot/leftEmf']!.voltage, ROBOT_MOTORS.n20);
    expect(Number(left.count)).toBeGreaterThan(100);
    // The encoder's rpm is the wheel's: the motor's speed ÷ 100.
    expect(Number(left.rpm)).toBeCloseTo(rpm(wheel), 0);
    expect(right.count).toBe(0);
  });

  it('with TT motors the encoder terminals give no pulses', () => {
    const { sim } = encoderRun({}, 0.1);
    expect(sim.blockReport('robot/leftEncoder')?.count).toBe(0);
  });
});
