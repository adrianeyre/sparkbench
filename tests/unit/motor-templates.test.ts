import { describe, expect, it } from 'vitest';
import { layoutTemplate } from '../../scripts/templates/layout';
import { MOTORS } from '../../scripts/templates/specs/motors';
import { diagnose } from '../../src/learning/diagnostics/diagnose';
import { builtInDefinitions } from '../../src/model/definitions';
import type { DigitalMessage } from '../../src/sim/digital';
import { runCircuit } from '../../src/sim/testing/run-circuit';

/**
 * The motor Templates (#243) do what their Run text says: each sample Program
 * turns its motor, with no Fault.
 */

const circuitOf = (id: string) => {
  const spec = MOTORS.find((s) => s.id === id);
  if (!spec) throw new Error(`no Template ${id}`);
  return layoutTemplate(spec);
};

const serial = (messages: readonly DigitalMessage[]) =>
  messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');

const runTemplate = (id: string, seconds: number) => {
  const run = runCircuit(circuitOf(id));
  const samples = run.until(seconds);
  return {
    digital: samples.at(-1)?.digital ?? {},
    faults: run.faults(),
    serial: serial(run.run.takeMessages().messages),
    run,
  };
};

describe('motor Templates (#243)', () => {
  it('[unit] the Stepper library turns the 28BYJ-48 forwards on its ULN2003 board', () => {
    const { digital, faults } = runTemplate('geared-stepper-uln2003', 2);
    expect(faults).toEqual([]);
    expect(Number(digital.motor?.steps)).toBeGreaterThan(200);
    expect(digital.motor?.skipped).toBe(0);
  });

  it('[unit] MicroPython steps the 28BYJ-48 a quarter turn', () => {
    const { digital, faults } = runTemplate('pico-geared-stepper', 1.2);
    expect(faults).toEqual([]);
    expect(Number(digital.motor?.steps)).toBeGreaterThan(100);
  });

  it('[unit] AccelStepper turns the NEMA 17 through the A4988', () => {
    const { digital, faults } = runTemplate('stepper-a4988', 1);
    expect(faults).toEqual([]);
    expect(Number(digital.motor?.steps)).toBeGreaterThan(100);
    expect(digital.motor?.skipped).toBe(0);
  });

  it('[unit] MicroPython STEP and DIR pulses turn the NEMA 17 through the DRV8825', () => {
    const { digital, faults } = runTemplate('stepper-drv8825', 0.8);
    expect(faults).toEqual([]);
    expect(Number(digital.motor?.steps)).toBeGreaterThan(100);
    expect(digital.motor?.skipped).toBe(0);
  });

  it('[unit] the PCA9685 runs the continuous servo and swings the servo', () => {
    const { digital, faults } = runTemplate('servo-driver-pca9685', 0.8);
    expect(faults).toEqual([]);
    expect(Number(digital.wheel?.rpm)).toBeGreaterThan(50);
    expect(Number(digital.servo?.angle)).toBeLessThan(20);
  });

  it('[unit] the gauge pointer follows the knob', () => {
    const { digital, faults } = runTemplate('gauge-stepper-x27', 3.5);
    expect(faults).toEqual([]);
    // The knob starts half way: about 157° on the dial.
    expect(Number(digital.gauge?.angle)).toBeGreaterThan(100);
  });

  it('[unit] the N20 turns and its encoder counts', () => {
    const { digital, faults } = runTemplate('n20-encoder-tb6612', 0.4);
    expect(faults).toEqual([]);
    expect(Number(digital.motor?.count)).toBeGreaterThan(100);
  });
});

describe('second-language sample Programs (#243)', () => {
  it('[unit] AccelStepper in C half-steps the NEMA 17 through the DRV8825', () => {
    const { digital, faults, serial } = runTemplate('stepper-drv8825-c', 1.5);
    expect(faults).toEqual([]);
    // M0 high: half steps, and the driver reports the mode it read.
    expect(Number(digital.motor?.steps)).toBeGreaterThan(300);
    expect(digital.motor?.skipped).toBe(0);
    expect(serial).toContain('Turns: 1');
  });

  it('[unit] C counts the N20’s encoder pulses with attachInterrupt', () => {
    const { digital, faults, serial } = runTemplate('n20-encoder-c', 0.65);
    expect(faults).toEqual([]);
    expect(Number(digital.motor?.count)).toBeGreaterThan(100);
    const rpm = [...serial.matchAll(/Shaft rpm: (\d+)/g)].map((m) => Number(m[1]));
    expect(rpm.at(-1)).toBeGreaterThan(50);
  }, 60_000);

  it('[unit] MicroPython STEP and DIR pulses turn the NEMA 17 through the A4988', () => {
    const { digital, faults, serial } = runTemplate('pico-stepper-a4988', 0.6);
    expect(faults).toEqual([]);
    expect(Number(digital.motor?.steps)).toBeGreaterThan(50);
    expect(digital.motor?.skipped).toBe(0);
    expect(serial).toContain('Half a turn forwards');
  });

  it('[unit] MicroPython steps the X27 gauge to follow the knob', () => {
    const { digital, faults } = runTemplate('pico-gauge-stepper', 3.5);
    expect(faults).toEqual([]);
    expect(Number(digital.gauge?.angle)).toBeGreaterThan(100);
  });
});

describe('a continuous servo from C (#243)', () => {
  it('[unit] Servo.write(180) turns it one way, write(90) stops it and writeMicroseconds(1300) turns it slowly back', () => {
    const run = runCircuit(circuitOf('continuous-servo-c'));
    const at = (seconds: number) => Number(run.until(seconds).at(-1)?.digital?.wheel?.rpm);
    const fast = at(1.2);
    const stopped = at(2.3);
    const slowBack = at(3.8);
    expect(run.faults()).toEqual([]);
    expect(fast).toBeGreaterThan(80);
    expect(Math.abs(stopped)).toBeLessThan(5);
    expect(slowBack).toBeLessThan(-5);
    expect(Math.abs(slowBack)).toBeLessThan(fast);
  });
});

describe('the Robot chassis on N20 gear motors (#243)', () => {
  it('[unit] drives half a wheel turn counted by its encoders', () => {
    const { digital, faults, serial } = runTemplate('robot-chassis-n20-encoders', 0.8);
    expect(faults).toEqual([]);
    const right = [...serial.matchAll(/Right wheel: (\d+) pulses/g)].map((m) => Number(m[1]));
    // Both wheels at the same speed: the right one counted about as many as the left's 150.
    expect(right[0]).toBeGreaterThan(125);
    expect(right[0]).toBeLessThan(175);
    // The head's servo still reports its own angle, not an encoder's.
    expect(digital.robot?.angle).toBe(90);
  }, 120_000);
});

describe('PCA9685 at the wrong address (#243)', () => {
  it('[unit] a Program for 0x40 with the board set to 0x41 is the i2cWrongAddress Diagnosis', () => {
    const circuit = circuitOf('servo-driver-pca9685');
    const moved = {
      ...circuit,
      components: circuit.components.map((c) =>
        c.id === 'pwm' ? { ...c, settings: { ...c.settings, address: '0x41' } } : c,
      ),
    };
    const run = runCircuit(moved);
    const sample = run.until(0.3).at(-1) ?? null;
    const found = diagnose(moved, builtInDefinitions, { sample, faults: run.faults() });
    const wrong = found.find((d) => d.rule === 'i2cWrongAddress');
    expect(wrong?.data).toEqual({ address: '0x40', found: '0x41' });
    expect(wrong?.components).toContain('pwm');
  });
});
