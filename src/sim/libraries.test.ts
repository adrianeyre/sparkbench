import { describe, expect, it } from 'vitest';
import { microcontroller, passiveBuzzer, servo, ultrasonicSensor } from '../model';
import type { DigitalMessage } from './digital';
import { SPEED_OF_SOUND } from './logic';
import { SERVO_MAX_PULSE, SERVO_MIN_PULSE } from './microcontroller';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * Built-in libraries (#170, ADR-0062) running on the Nano-style board: the
 * Servo library's pulses, `tone` and `pulseIn`, each against the real
 * Component it is meant for.
 */

const board = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', ...pins },
  program,
});

const serialText = (messages: readonly DigitalMessage[]) =>
  messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');

const servoAngle = (sim: TransientSimulation) => Number(sim.digitalState()!['M1']!.angle);

const withServo = (program: string) =>
  new TransientSimulation(
    partsNetlist([
      board(program, { D9: 'sig' }),
      { id: 'M1', definition: servo, pins: { gnd: '0', vplus: '5v', signal: 'sig' } },
    ]),
    { sampleInterval: 1e-3 },
  );

describe('the Servo library (#170)', () => {
  it('s.attach(9); s.write(90); moves the servo to 90° ± 2°', () => {
    const sim = withServo(`#include <Servo.h>
Servo s;
void setup() {
  s.attach(9);
  s.write(90);
}
void loop() {}
`);
    sim.advance(0.5);
    expect(sim.result.status).toBe('ok');
    expect(Math.abs(servoAngle(sim) - 90)).toBeLessThanOrEqual(2);
  });

  it('sends 50 Hz pulses whose width follows the angle written', () => {
    const sim = withServo(`#include <Servo.h>
Servo s;
void setup() { s.attach(9); s.write(0); }
void loop() {}
`);
    sim.advance(0.2);
    const rises = sim.digitalEvents.filter(
      (e) => e.block === 'M1/control' && e.signal === 'in:signal' && e.value === true,
    );
    expect(rises.length).toBeGreaterThanOrEqual(9);
    const gaps = rises.slice(1).map((r, i) => r.time - rises[i]!.time);
    for (const gap of gaps) expect(gap).toBeCloseTo(0.02, 4);
    expect(Number(sim.digitalState()!['M1']!.pulse)).toBeCloseTo(SERVO_MIN_PULSE * 1e-6, 5);
    expect(Math.abs(servoAngle(sim))).toBeLessThanOrEqual(2);
  });

  it('writeMicroseconds, read and detach behave as the real library', () => {
    const sim = withServo(`#include <Servo.h>
Servo arm;
void setup() {
  Serial.begin(9600);
  arm.attach(9);
  arm.writeMicroseconds(${SERVO_MAX_PULSE});
  Serial.println(arm.read());
  arm.write(45);
  Serial.println(arm.readMicroseconds());
  Serial.println(arm.attached());
  delay(300);
  arm.detach();
  Serial.println(arm.attached());
}
void loop() {}
`);
    sim.advance(0.25);
    expect(Math.abs(servoAngle(sim) - 45)).toBeLessThanOrEqual(2);
    sim.advance(0.5);
    expect(serialText(sim.takeMessages().messages)).toBe('180\r\n1250\r\n1\r\n0\r\n');
    // Detached: no more pulses, so the arm stays where it was.
    expect(Math.abs(servoAngle(sim) - 45)).toBeLessThanOrEqual(2);
  });

  it('attach(pin, min, max) uses the pulse widths given', () => {
    const sim = withServo(`#include <Servo.h>
Servo s;
void setup() { s.attach(9, 1200, 1800); s.write(180); }
void loop() {}
`);
    sim.advance(0.3);
    expect(Number(sim.digitalState()!['M1']!.pulse)).toBeCloseTo(1800e-6, 5);
  });
});

describe('tone and noTone (#170)', () => {
  const buzz = (program: string, seconds: number) => {
    const sim = new TransientSimulation(
      partsNetlist([
        board(program, { D8: 'buzz' }),
        { id: 'B1', definition: passiveBuzzer, pins: { positive: 'buzz', negative: '0' } },
      ]),
      { sampleInterval: 1e-4 },
    );
    sim.advance(seconds);
    expect(sim.result.status).toBe('ok');
    return sim;
  };
  const edges = (sim: TransientSimulation, from: number) =>
    sim.digitalEvents.filter(
      (e) => e.block === 'mcu/mcu' && e.signal === 'out:D8' && e.time >= from,
    );

  it('tone(8, 440) on a buzzer Pin gives a 440 Hz square wave', () => {
    const sim = buzz('void setup() { tone(8, 440); }\nvoid loop() {}\n', 0.25);
    const changes = edges(sim, 0.05);
    const rises = changes.filter((e) => e.value === 'high');
    const periods = rises.slice(1).map((r, i) => r.time - rises[i]!.time);
    expect(periods.length).toBeGreaterThan(50);
    for (const p of periods) expect(1 / p).toBeCloseTo(440, 0);
    // Square: high for half of each period.
    const falls = changes.filter((e) => e.value === 'low');
    const firstFall = falls.find((f) => f.time > rises[0]!.time)!;
    expect((firstFall.time - rises[0]!.time) * 440).toBeCloseTo(0.5, 3);
    expect(Number(sim.digitalState()!['B1']!.tone)).toBeCloseTo(440, -1);
  });

  it('noTone stops it, and tone with a duration stops by itself', () => {
    const stopped = buzz(
      'void setup() { tone(8, 1000); delay(50); noTone(8); }\nvoid loop() {}\n',
      0.2,
    );
    expect(edges(stopped, 0.06)).toHaveLength(0);
    const timed = buzz('void setup() { tone(8, 1000, 30); }\nvoid loop() {}\n', 0.2);
    expect(edges(timed, 0.01).length).toBeGreaterThan(10);
    expect(edges(timed, 0.035)).toHaveLength(0);
  });
});

describe('pulseIn (#170)', () => {
  it.each([10, 50, 200])(
    'pulseIn on the ultrasonic sensor’s echo gives a time matching %d cm ± 2 %%',
    (cm) => {
      const sim = new TransientSimulation(
        partsNetlist([
          board(
            `const int TRIG = 7;
const int ECHO = 6;
void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}
void loop() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH);
  Serial.println(us);
  delay(60);
}
`,
            { D7: 'trig', D6: 'echo' },
          ),
          {
            id: 'U1',
            definition: ultrasonicSensor,
            pins: { vcc: '5v', gnd: '0', trig: 'trig', echo: 'echo' },
            stimuli: { distance: cm },
          },
        ]),
        { sampleInterval: 1e-3 },
      );
      sim.advance(0.3);
      expect(sim.result.status).toBe('ok');
      const readings = serialText(sim.takeMessages().messages).trim().split('\r\n').map(Number);
      expect(readings.length).toBeGreaterThanOrEqual(2);
      const expected = ((2 * (cm / 100)) / SPEED_OF_SOUND) * 1e6;
      for (const us of readings) expect(Math.abs(us - expected) / expected).toBeLessThan(0.02);
    },
  );

  it('returns 0 when no pulse comes before the timeout', () => {
    const sim = new TransientSimulation(
      partsNetlist([
        board(
          `void setup() {
  Serial.begin(9600);
  pinMode(6, INPUT);
  Serial.println(pulseIn(6, HIGH, 5000));
  Serial.println(millis());
}
void loop() {}
`,
          { D6: '0' },
        ),
      ]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.05);
    const [result, after] = serialText(sim.takeMessages().messages)
      .trim()
      .split('\r\n')
      .map(Number);
    expect(result).toBe(0);
    expect(after).toBeGreaterThanOrEqual(5);
    expect(after).toBeLessThan(7);
  });
});
