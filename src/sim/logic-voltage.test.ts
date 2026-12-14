import { describe, expect, it } from 'vitest';
import {
  ATMEGA328P_PROFILE,
  defineBoard,
  microcontroller,
  type BoardProfile,
  type ComponentDefinition,
} from '../model';
import { R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { Run } from './run';

/**
 * #164: each board declares its Logic voltage. An I/O Pin driven above it
 * (plus a small margin) raises an over-voltage Fault naming the Pin and is
 * damaged for the rest of the Run: it drives nothing and reads as unknown,
 * while the rest of the board works on. Reset clears the damage (ADR-0016).
 */

/** A 3.3 V test board: Pins P0–P3 are 0–3, P3 is 5 V-tolerant, the LED is on P0. */
const PROFILE: BoardProfile = {
  ...ATMEGA328P_PROFILE,
  chip: 'TEST33',
  logicVoltage: 3.3,
  inputThreshold: { low: 0.25, high: 0.75 },
  adcBits: 12,
  io: [
    { pin: 'P0', number: 0 },
    { pin: 'P1', number: 1 },
    { pin: 'P2', number: 2, adc: 0 },
    { pin: 'P3', number: 3, fiveVoltTolerant: true },
  ],
  constants: { LED_BUILTIN: 0 },
  ledBuiltin: 0,
  fastPwm: undefined,
  uarts: [],
};

const board33: ComponentDefinition = defineBoard({
  id: 'test-board-33',
  nameKey: 'component.microcontroller.name',
  descriptionKey: 'component.microcontroller.description',
  geometry: { kind: 'microcontroller' },
  profile: PROFILE,
  rows: [{ z: 0, pins: ['P0', 'P1', 'P2', 'P3', '3V3', 'GND'] }],
  logicRail: '3V3',
  rails: [{ pin: '3V3', volts: 3.3, seriesResistance: 0.1 }],
  grounds: ['GND'],
  program: { default: 'void setup() {}\nvoid loop() {}\n' },
});

/** Reads P1 and P2 every millisecond and prints both as `<p1><p2>`. */
const READER = `void setup() {
  Serial.begin(9600);
  pinMode(1, INPUT);
  pinMode(2, INPUT);
}
void loop() {
  Serial.print(digitalRead(1));
  Serial.print(digitalRead(2));
  Serial.print(' ');
  delay(1);
}
`;

function circuit(p1Volts: number, program = READER): Run {
  const part: Part = {
    id: 'b',
    definition: board33,
    pins: { GND: '0', P1: 'p1', P2: 'p2', P3: 'p3' },
    program,
  };
  return new Run(
    partsNetlist(
      [part],
      [
        // P1 driven from outside through 100 Ω; P2 held at 3.3 V; P3 at 5 V (tolerant).
        V('vp1', 'src1', '0', p1Volts),
        R('rp1', 'src1', 'p1', 100),
        V('vp2', 'p2', '0', 3.3),
        V('vp3', 'p3', '0', 5),
      ],
    ),
    { sampleInterval: 1e-3 },
  );
}

const serial = (run: Run) =>
  run
    .takeMessages()
    .messages.flatMap((m) => (m.type === 'serial' ? [m.text] : []))
    .join('');

describe('Logic voltage and the over-voltage Fault (#164)', () => {
  it('raises an over-voltage Fault naming the Pin when 5 V reaches a 3.3 V input', () => {
    const run = circuit(5);
    const { faults } = run.advance(0.01);
    const fault = faults?.find((f) => f.kind === 'overVoltage');
    expect(fault).toMatchObject({
      severity: 'damage',
      components: ['b'],
      definitionId: 'test-board-33',
      channel: 'pP1',
      values: { pin: 'P1', logicVoltage: 3.3 },
    });
    expect(fault!.values.voltage).toBeGreaterThan(4.9);
    // P3 is 5 V-tolerant: no Fault for it.
    expect(faults!.filter((f) => f.kind === 'overVoltage')).toHaveLength(1);
  });

  it('raises nothing for 3.3 V on the same Pin', () => {
    const run = circuit(3.3);
    run.advance(0.01);
    expect(run.faults.filter((f) => f.kind === 'overVoltage')).toEqual([]);
  });

  it('after the Fault, the Pin no longer follows the Net, and another Pin still works', () => {
    const run = circuit(5);
    run.advance(0.2);
    const readings = serial(run).trim().split(' ').slice(5);
    // P1 is held at 5 V, yet reads as noise (both values), not a steady HIGH.
    const p1 = new Set(readings.map((r) => r[0]));
    expect(p1).toEqual(new Set(['0', '1']));
    // P2 is undamaged and held at 3.3 V: always HIGH.
    expect(readings.every((r) => r[1] === '1')).toBe(true);
  });

  it('a damaged Pin drives nothing', () => {
    // An input while the 5 V damages it, then driven LOW.
    const blink = `void setup() { delay(10); pinMode(1, OUTPUT); }
void loop() { digitalWrite(1, LOW); delay(5); }
`;
    const run = circuit(5, blink);
    run.advance(0.05);
    // Driven LOW by the program but damaged: the 100 Ω source holds it near 5 V.
    expect(run.values().nodeVoltages['p1']!).toBeGreaterThan(4.9);
  });

  it('Reset clears the damage (ADR-0016)', () => {
    const run = circuit(5);
    run.advance(0.01);
    expect(run.isDamaged('b')).toBe(true);
    run.reset();
    expect(run.isDamaged('b')).toBe(false);
    expect(run.faults).toEqual([]);
  });

  it('the Nano-style board is 5 V: 5 V on a Pin raises no Fault', () => {
    const run = new Run(
      partsNetlist(
        [
          {
            id: 'n',
            definition: microcontroller,
            pins: { GND: '0', GND2: '0', D2: 'd2' },
            program: READER,
          },
        ],
        [V('v', 'd2', '0', 5)],
      ),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.01);
    expect(microcontroller.board?.logicVoltage).toBe(5);
    expect(run.faults).toEqual([]);
  });
});
