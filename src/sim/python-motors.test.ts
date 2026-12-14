import { describe, expect, it } from 'vitest';
import { REPL_GREETING } from './python';
import {
  continuousServo,
  n20EncoderMotor,
  pca9685Driver,
  piBoard,
  picoBoard,
  PI_BOOT_TIME,
  stepper28byj48,
  tb6612fngDriver,
  uln2003Driver,
} from '../model';
import type { DigitalMessage } from './digital';
import { V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * Python's motor modules (#243, ADR-0095) against the real Components:
 * MicroPython's `pca9685` and `servo` with a PCA9685 and a continuous
 * servo, a stepper sequence on `machine.Pin`, an encoder counted with
 * `Pin.irq`, and gpiozero's `Servo` and `RotaryEncoder` on the Pi-style board.
 */

const groundsOf = (definition: typeof picoBoard) =>
  Object.fromEntries(definition.pins.filter((p) => /^GND/.test(p.id)).map((p) => [p.id, '0']));

const pico = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'board',
  definition: picoBoard,
  pins: { ...groundsOf(picoBoard), '3V3': '3v3', ...pins },
  program,
  programLanguage: 'python',
});

const pi = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'board',
  definition: piBoard,
  pins: { ...groundsOf(piBoard), '3V3': '3v3', ...pins },
  program,
});

const serialText = (messages: readonly DigitalMessage[]) =>
  messages
    .map((m) => (m.type === 'serial' ? m.text : ''))
    .join('')
    // What the Program printed, not the REPL that starts once it ends (ADR-0083).
    .split(REPL_GREETING)[0]!;

const state = (sim: TransientSimulation, id: string) => sim.digitalState()![id]!;

const servoAndDriver = (program: string) =>
  new TransientSimulation(
    partsNetlist(
      [
        pico(program, { GP4: 'sda', GP5: 'scl' }),
        {
          id: 'U1',
          definition: pca9685Driver,
          pins: { gnd: '0', vcc: '3v3', vplus: '5v', sda: 'sda', scl: 'scl', pwm0: 'sig' },
        },
        { id: 'M1', definition: continuousServo, pins: { gnd: '0', vplus: '5v', signal: 'sig' } },
      ],
      [V('V5', '5v', '0', 5)],
    ),
    { sampleInterval: 1e-3 },
  );

describe('MicroPython pca9685 and servo (#243)', () => {
  it('[unit] Servos(i2c).position(0, us=2000) runs a continuous servo forward', () => {
    const sim = servoAndDriver(`from machine import I2C
from servo import Servos
servos = Servos(I2C(0))
servos.position(0, us=2000)
`);
    sim.advance(0.6);
    expect(sim.result.status).toBe('ok');
    expect(Number(state(sim, 'M1').rpm)).toBeGreaterThan(80);
  });

  it('[unit] PCA9685 sets and reads back its frequency and a channel', () => {
    const sim = servoAndDriver(`from machine import I2C
from pca9685 import PCA9685
p = PCA9685(I2C(0))
p.freq(50)
p.pwm(0, 0, 307)
print(round(p.freq()), p.pwm(0), p.duty(0))
`);
    sim.advance(0.3);
    expect(serialText(sim.takeMessages().messages)).toBe('50 (0, 307) 307\n');
    expect(Math.abs(Number(state(sim, 'M1').rpm))).toBeLessThan(1);
  });

  it('[unit] with nothing at the address it raises OSError ENODEV', () => {
    const sim = servoAndDriver(`from machine import I2C
from pca9685 import PCA9685
try:
    PCA9685(I2C(0), 0x41)
except OSError as e:
    print(e.args[0])
`);
    sim.advance(0.1);
    expect(serialText(sim.takeMessages().messages)).toBe('19\n');
  });
});

describe('pca9685 and servo on the Pi-style board (#243)', () => {
  const onPi = (program: string) =>
    new TransientSimulation(
      partsNetlist(
        [
          pi(program, { GPIO2: 'sda', GPIO3: 'scl' }),
          {
            id: 'U1',
            definition: pca9685Driver,
            pins: { gnd: '0', vcc: '3v3', vplus: '5v', sda: 'sda', scl: 'scl', pwm0: 'sig' },
          },
          {
            id: 'M1',
            definition: continuousServo,
            pins: { gnd: '0', vplus: '5v', signal: 'sig' },
          },
        ],
        [V('V5', '5v', '0', 5)],
      ),
      { sampleInterval: 1e-3 },
    );

  it('[unit] Servos() with no bus runs a continuous servo on the board’s own I2C bus', () => {
    const sim = onPi(`from servo import Servos
servos = Servos()
servos.position(0, us=2000)
`);
    sim.advance(PI_BOOT_TIME + 0.6);
    expect(sim.result.status).toBe('ok');
    expect(Number(state(sim, 'M1').rpm)).toBeGreaterThan(80);
  });

  it('[unit] PCA9685() with no bus sets and reads back its frequency and a channel', () => {
    const sim = onPi(`from pca9685 import PCA9685
p = PCA9685()
p.freq(50)
p.pwm(0, 0, 307)
print(round(p.freq()), p.pwm(0), p.duty(0))
`);
    sim.advance(PI_BOOT_TIME + 0.3);
    expect(serialText(sim.takeMessages().messages)).toBe('50 (0, 307) 307\n');
  });
});

describe('a stepper sequence and an encoder on MicroPython (#243)', () => {
  it('[unit] four Pins stepping a ULN2003 board turn a 28BYJ-48', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          pico(
            `from machine import Pin
import time
pins = [Pin(2, Pin.OUT), Pin(3, Pin.OUT), Pin(4, Pin.OUT), Pin(5, Pin.OUT)]
seq = [(1, 1, 0, 0), (0, 1, 1, 0), (0, 0, 1, 1), (1, 0, 0, 1)]
for i in range(41):
    for p in range(4):
        pins[p].value(seq[i % 4][p])
    time.sleep_ms(3)
`,
            { GP2: 'in1', GP3: 'in2', GP4: 'in3', GP5: 'in4' },
          ),
          {
            id: 'U1',
            definition: uln2003Driver,
            pins: {
              in1: 'in1',
              in2: 'in2',
              in3: 'in3',
              in4: 'in4',
              gnd: '0',
              vcc: '5v',
              motor: '5v',
              out1: 'orange',
              out2: 'yellow',
              out3: 'pink',
              out4: 'blue',
            },
          },
          {
            id: 'M1',
            definition: stepper28byj48,
            pins: { blue: 'blue', pink: 'pink', yellow: 'yellow', orange: 'orange', red: '5v' },
          },
        ],
        [V('V5', '5v', '0', 5)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.2);
    expect(sim.result.status).toBe('ok');
    // The first pattern holds the rotor; each of the other 40 moves it a step.
    expect(state(sim, 'M1').steps).toBeCloseTo(40, 5);
  });

  it('[unit] Pin.irq counts the N20 encoder while the motor runs', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          pico(
            `from machine import Pin
import time
count = 0
def tick(pin):
    global count
    count += 1
a = Pin(14, Pin.IN)
a.irq(trigger=Pin.IRQ_RISING, handler=tick)
time.sleep_ms(100)
print(count > 20)
`,
            { GP14: 'c1', GP15: 'c2' },
          ),
          {
            id: 'M1',
            definition: n20EncoderMotor,
            pins: { m1: 'vm', m2: '0', gnd: '0', vcc: '3v3', c1: 'c1', c2: 'c2' },
          },
        ],
        [V('Vm', 'vm', '0', 3)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.12);
    expect(serialText(sim.takeMessages().messages)).toBe('True\n');
  });
});

describe("gpiozero's Servo and RotaryEncoder on the Pi-style board (#243)", () => {
  it('[unit] Servo(17).value = -1 runs a continuous servo backwards', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          pi(
            `from gpiozero import Servo
import time
s = Servo(17)
s.value = -1
time.sleep(1)
`,
            { GPIO17: 'sig' },
          ),
          {
            id: 'M1',
            definition: continuousServo,
            pins: { gnd: '0', vplus: '5v', signal: 'sig' },
          },
        ],
        [V('V5', '5v', '0', 5)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(PI_BOOT_TIME + 0.6);
    expect(Number(state(sim, 'M1').rpm)).toBeLessThan(-80);
  });

  it('[unit] RotaryEncoder counts the N20 as gpiozero Motor runs it through a TB6612FNG', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          pi(
            `from gpiozero import Motor, RotaryEncoder
import time
enc = RotaryEncoder(23, 24, max_steps=0)
motor = Motor(5, 6)
motor.forward()
time.sleep(0.1)
print(enc.steps)
`,
            { GPIO23: 'c1', GPIO24: 'c2', GPIO5: 'in1', GPIO6: 'in2' },
          ),
          {
            id: 'U1',
            definition: tb6612fngDriver,
            pins: {
              vm: 'vm',
              vcc: '3v3',
              gnd: '0',
              gnd2: '0',
              gnd3: '0',
              ain1: 'in1',
              ain2: 'in2',
              pwma: '3v3',
              stby: '3v3',
              ao1: 'm1',
              ao2: 'm2',
            },
          },
          {
            id: 'M1',
            definition: n20EncoderMotor,
            pins: { m1: 'm1', m2: 'm2', gnd: '0', vcc: '3v3', c1: 'c1', c2: 'c2' },
          },
        ],
        [V('Vm', 'vm', '0', 3)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(PI_BOOT_TIME + 0.15);
    const steps = Number(serialText(sim.takeMessages().messages).trim());
    const count = Number(state(sim, 'M1').count);
    expect(steps).toBeGreaterThan(30);
    // One step per full quadrature cycle (4 states), give or take the one in progress.
    expect(Math.abs(steps - count / 4)).toBeLessThan(count / 4);
  });
});
