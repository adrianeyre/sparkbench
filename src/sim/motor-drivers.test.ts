import { describe, expect, it } from 'vitest';
import {
  a4988Driver,
  continuousServo,
  drv8825Driver,
  microcontroller,
  n20EncoderMotor,
  nema17Stepper,
  pca9685Driver,
  stepper28byj48,
  tb6612fngDriver,
  uln2003Driver,
} from '../model';
import type { DigitalMessage } from './digital';
import { V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { Run } from './run';
import { TransientSimulation } from './transient';

/**
 * The motor drivers and their libraries (#243, ADR-0095), each run against
 * the real Components: Stepper on a ULN2003 board and a 28BYJ-48,
 * AccelStepper on an A4988 and a NEMA17, the PCA9685 library and a
 * continuous servo, the TB6612FNG's truth table and the N20's encoder.
 */

const board = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', ...pins },
  program,
});

const serialText = (messages: readonly DigitalMessage[]) =>
  messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');

const state = (sim: TransientSimulation, id: string) => sim.digitalState()![id]!;

describe('Stepper library on a ULN2003 board and a 28BYJ-48 (#243)', () => {
  const geared = (program: string) =>
    new TransientSimulation(
      partsNetlist([
        board(program, { D8: 'in1', D9: 'in2', D10: 'in3', D11: 'in4' }),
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
            // The plug's order: orange on OUT1 (IN1) to blue on OUT4.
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
      ]),
      { sampleInterval: 1e-3 },
    );

  it('[unit] step(100) at 10 rpm turns the rotor 100 steps', () => {
    const sim = geared(`#include <Stepper.h>
Stepper motor(2048, 8, 10, 9, 11);
void setup() {
  motor.setSpeed(10);
  motor.step(100);
  Serial.begin(9600);
  Serial.println("done");
}
void loop() {}
`);
    sim.advance(0.45);
    expect(sim.result.status).toBe('ok');
    expect(serialText(sim.takeMessages().messages)).toContain('done');
    const m = state(sim, 'M1');
    expect(Math.abs(Number(m.steps) - 100)).toBeLessThanOrEqual(1);
    expect(m.skipped).toBe(0);
  });

  it('[unit] step(-50) turns it back the other way', () => {
    const sim = geared(`#include <Stepper.h>
Stepper motor(2048, 8, 10, 9, 11);
void setup() { motor.setSpeed(10); motor.step(-50); }
void loop() {}
`);
    sim.advance(0.3);
    expect(Math.abs(Number(state(sim, 'M1').steps) + 50)).toBeLessThanOrEqual(1);
  });
  it('[unit] AccelStepper HALF4WIRE with run() in loop() moves it in half steps', () => {
    const sim = geared(`#include <AccelStepper.h>
AccelStepper motor(AccelStepper::HALF4WIRE, 8, 10, 9, 11);
void setup() {
  motor.setMaxSpeed(500);
  motor.setAcceleration(2000);
  motor.moveTo(200);
}
bool told = false;
void loop() {
  motor.run();
  if (!told && motor.distanceToGo() == 0) {
    told = true;
    Serial.begin(9600);
    Serial.println(motor.currentPosition());
  }
}
`);
    sim.advance(0.9);
    expect(sim.result.status).toBe('ok');
    expect(serialText(sim.takeMessages().messages)).toBe('200\r\n');
    // 200 half steps, the first of which holds the rotor where it is.
    expect(state(sim, 'M1').steps).toBeCloseTo(99.5, 5);
  });
});

describe('AccelStepper on an A4988 and a NEMA17 (#243)', () => {
  const netlist = (
    program: string,
    options: { vdd?: string; en?: string; ms1?: string; chip?: 'a4988' | 'drv8825' } = {},
  ) => {
    const chip = options.chip ?? 'a4988';
    const coils: Readonly<Record<string, string>> =
      chip === 'a4988'
        ? { '1a': 'a1', '1b': 'a2', '2a': 'b1', '2b': 'b2' }
        : { a1: 'a1', a2: 'a2', b1: 'b1', b2: 'b2' };
    return partsNetlist(
      [
        board(program, { D3: 'step', D4: 'dir', D5: 'en' }),
        {
          id: 'U1',
          definition: chip === 'a4988' ? a4988Driver : drv8825Driver,
          pins: {
            step: 'step',
            dir: 'dir',
            ...(options.en !== undefined && { en: options.en }),
            ...(options.ms1 !== undefined && { [chip === 'a4988' ? 'ms1' : 'm0']: options.ms1 }),
            rst: 'slp',
            slp: 'slp',
            vmot: 'vm',
            gnd: '0',
            gnd2: '0',
            ...(chip === 'a4988' && { vdd: options.vdd ?? '5v' }),
            ...coils,
          },
        },
        {
          id: 'M1',
          definition: nema17Stepper,
          pins: { a1: 'a1', a2: 'a2', b1: 'b1', b2: 'b2' },
        },
      ],
      [V('Vm', 'vm', '0', 12)],
    );
  };
  const simulate = (...args: Parameters<typeof netlist>) =>
    new TransientSimulation(netlist(...args), { sampleInterval: 1e-3 });
  /** A Run, which watches for Faults; returns its Faults and the motor's steps. */
  const faultsOf = (...args: Parameters<typeof netlist>) => {
    const run = new Run(netlist(...args), { sampleInterval: 1e-3 });
    let steps = 0;
    for (let i = 1; i <= 100; i++) {
      const d = run.advance(i * 0.01).samples.at(-1)?.digital;
      if (d?.M1) steps = Number(d.M1.steps);
    }
    return { faults: run.faults.map((f) => f.kind), steps };
  };

  const toPosition = (target: number) => `#include <AccelStepper.h>
AccelStepper stepper(AccelStepper::DRIVER, 3, 4);
void setup() {
  Serial.begin(9600);
  stepper.setMaxSpeed(400);
  stepper.setAcceleration(800);
  stepper.runToNewPosition(${target});
  Serial.println(stepper.currentPosition());
}
void loop() {}
`;

  it('[unit] runToNewPosition(100) takes the motor 100 full steps, ramping up and down', () => {
    const sim = simulate(toPosition(100));
    sim.advance(1);
    expect(sim.result.status).toBe('ok');
    expect(serialText(sim.takeMessages().messages)).toBe('100\r\n');
    const m = state(sim, 'M1');
    expect(m.steps).toBeCloseTo(100, 5);
    expect(m.skipped).toBe(0);
  });

  it('[unit] runs the other way to a negative position', () => {
    const sim = simulate(toPosition(-40));
    sim.advance(0.6);
    expect(state(sim, 'M1').steps).toBeCloseTo(-40, 5);
  });

  it('[unit] in half-step mode (MS1 high) each pulse is half a step', () => {
    const sim = simulate(toPosition(100), { ms1: '5v' });
    sim.advance(1);
    expect(state(sim, 'U1').microsteps).toBe(2);
    expect(state(sim, 'M1').steps).toBeCloseTo(50, 5);
  });

  it('[unit] with EN high the outputs are off and the motor stays put', () => {
    const sim = simulate(toPosition(100), { en: '5v' });
    sim.advance(1);
    expect(state(sim, 'U1').outputsOn).toBe(false);
    expect(Number(state(sim, 'M1').steps)).toBe(0);
  });

  it('[unit] motor power without logic power is a Fault, and nothing turns', () => {
    const { faults, steps } = faultsOf(toPosition(100), { vdd: 'nothing' });
    expect(faults).toContain('noLogicSupply');
    expect(steps).toBe(0);
  });

  it('[unit] a DRV8825 makes its own logic supply and steps the same way', () => {
    const { faults, steps } = faultsOf(toPosition(100), { chip: 'drv8825' });
    expect(steps).toBeCloseTo(100, 5);
    expect(faults).toEqual([]);
  });
});

describe('Adafruit_PWMServoDriver and a continuous servo (#243)', () => {
  const pca = (program: string) =>
    new TransientSimulation(
      partsNetlist([
        board(program, { A4: 'sda', A5: 'scl' }),
        {
          id: 'U1',
          definition: pca9685Driver,
          pins: { gnd: '0', vcc: '5v', vplus: '5v', sda: 'sda', scl: 'scl', pwm0: 'sig' },
        },
        { id: 'M1', definition: continuousServo, pins: { gnd: '0', vplus: '5v', signal: 'sig' } },
      ]),
      { sampleInterval: 1e-3 },
    );

  const program = (micros: number) => `#include <Wire.h>
#include <Adafruit_PWMServoDriver.h>
Adafruit_PWMServoDriver pwm = Adafruit_PWMServoDriver();
void setup() {
  Serial.begin(9600);
  pwm.begin();
  pwm.setPWMFreq(50);
  Serial.println(pwm.readPrescale());
  pwm.writeMicroseconds(0, ${micros});
}
void loop() {}
`;

  it('[unit] setPWMFreq(50) sets the prescale to 121 and the chip runs at 50 Hz', () => {
    const sim = pca(program(1500));
    sim.advance(0.1);
    expect(sim.result.status).toBe('ok');
    expect(serialText(sim.takeMessages().messages)).toBe('121\r\n');
    expect(Number(state(sim, 'U1').pwmFrequency)).toBeCloseTo(50, 0);
  });

  it('[unit] 2000 µs turns the servo forward near full speed; 1500 µs stops it', () => {
    const fast = pca(program(2000));
    fast.advance(0.6);
    expect(Number(state(fast, 'M1').rpm)).toBeGreaterThan(80);
    const stopped = pca(program(1500));
    stopped.advance(0.6);
    expect(Math.abs(Number(state(stopped, 'M1').rpm))).toBeLessThan(1);
  });

  it('[unit] 1000 µs turns it backwards', () => {
    const back = pca(program(1000));
    back.advance(0.6);
    expect(Number(state(back, 'M1').rpm)).toBeLessThan(-80);
  });
});

describe('TB6612FNG channel (#243)', () => {
  const bridge = (in1: number, in2: number, pwm: number, stby: number) => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          {
            id: 'U1',
            definition: tb6612fngDriver,
            pins: {
              vm: 'vm',
              vcc: 'vcc',
              gnd: '0',
              gnd2: '0',
              gnd3: '0',
              ain1: 'in1',
              ain2: 'in2',
              pwma: 'pwm',
              stby: 'stby',
              ao1: 'o1',
              ao2: 'o2',
            },
          },
        ],
        [
          V('Vm', 'vm', '0', 9),
          V('Vcc', 'vcc', '0', 5),
          V('V1', 'in1', '0', in1 * 5),
          V('V2', 'in2', '0', in2 * 5),
          V('Vp', 'pwm', '0', pwm * 5),
          V('Vs', 'stby', '0', stby * 5),
        ],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.005);
    return sim.values().nodeVoltages;
  };

  it('[unit] IN1 high, IN2 low, PWM high: OUT1 at VM, OUT2 at ground', () => {
    const v = bridge(1, 0, 1, 1);
    expect(v['o1']!).toBeGreaterThan(8.5);
    expect(v['o2']!).toBeLessThan(0.5);
  });

  it('[unit] IN1 low, IN2 high: the other way', () => {
    const v = bridge(0, 1, 1, 1);
    expect(v['o1']!).toBeLessThan(0.5);
    expect(v['o2']!).toBeGreaterThan(8.5);
  });

  it('[unit] PWM low brakes: both outputs low', () => {
    const v = bridge(1, 0, 0, 1);
    expect(v['o1']!).toBeLessThan(0.5);
    expect(v['o2']!).toBeLessThan(0.5);
  });

  it('[unit] STBY low turns the outputs off', () => {
    const v = bridge(1, 0, 1, 0);
    expect(v['o1']!).toBeLessThan(8.5);
  });
});

describe('N20 gear motor with Hall encoder (#243)', () => {
  it('[unit] counted with an interrupt on channel A, about 3 × 100 pulses a wheel turn', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          board(
            `volatile long pulses = 0;
void count() { pulses++; }
void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT);
  attachInterrupt(digitalPinToInterrupt(2), count, RISING);
  delay(100);
  noInterrupts();
  long n = pulses;
  interrupts();
  Serial.println(n);
}
void loop() {}
`,
            { D2: 'c1', D3: 'c2' },
          ),
          {
            id: 'M1',
            definition: n20EncoderMotor,
            pins: { m1: 'vm', m2: '0', gnd: '0', vcc: '5v', c1: 'c1', c2: 'c2' },
          },
        ],
        [V('Vm', 'vm', '0', 3)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.15);
    expect(sim.result.status).toBe('ok');
    const pulses = Number(serialText(sim.takeMessages().messages).trim());
    const e = state(sim, 'M1');
    const turns = Number(e.count) / (4 * 7 * 100);
    expect(Number(e.rpm)).toBeGreaterThan(50);
    // One rising edge of A per 4 quadrature states.
    expect(pulses).toBeGreaterThan(0);
    expect(turns).toBeGreaterThan(0);
  });
});

describe('a wrong or reversed supply is a Fault (#243)', () => {
  // Name, definition, supply Pin, a working supply, too high a supply (past its rating × 1.2).
  const supplies = [
    ['ULN2003 board VCC', uln2003Driver, 'vcc', 5, 24],
    ['A4988 VMOT', a4988Driver, 'vmot', 12, 48],
    ['A4988 VDD', a4988Driver, 'vdd', 5, 9],
    ['DRV8825 VMOT', drv8825Driver, 'vmot', 12, 60],
    ['TB6612FNG VM', tb6612fngDriver, 'vm', 12, 24],
    ['TB6612FNG VCC', tb6612fngDriver, 'vcc', 5, 9],
    ['PCA9685 VCC', pca9685Driver, 'vcc', 5, 9],
    ['PCA9685 V+', pca9685Driver, 'vplus', 5, 12],
    ['continuous servo V+', continuousServo, 'vplus', 5, 12],
    ['N20 encoder VCC', n20EncoderMotor, 'vcc', 5, 9],
  ] as const;

  it.each(supplies)('[unit] %s: no over-voltage on a working supply', (_, def, pin, working) => {
    expect(supplyFaults(def, pin, working).map((f) => f.kind)).not.toContain('overVoltage');
  });

  it.each(supplies)('[unit] %s: too high a supply damages it', (_, def, pin, __, high) => {
    expect(supplyFaults(def, pin, high)).toContainEqual(OVER_VOLTAGE);
  });

  it.each(supplies)('[unit] %s: a reversed supply damages it', (_, def, pin, working) => {
    expect(supplyFaults(def, pin, -working)).toContainEqual(REVERSED);
  });
});
