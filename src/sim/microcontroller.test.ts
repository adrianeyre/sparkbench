import { describe, expect, it } from 'vitest';
import {
  microcontroller,
  MCU_PIN_MAX_CURRENT,
  MCU_PWM_FREQUENCY,
  pinResistor,
  potentiometer,
} from '../model';
import { SERIAL_BUFFER_LIMIT, type DigitalMessage } from './digital';
import type { Circuit, Component } from '../model/circuit';
import { runCircuit } from './testing/run-circuit';
import { R } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * The microcontroller Board (#99) running programs in step with the solver,
 * and its Serial output (#101).
 */

/** The Board with GND on the reference Node and each named Pin on a Node of the same name. */
function board(program: string, pins: Readonly<Record<string, string>> = {}): Part {
  return {
    id: 'mcu',
    definition: microcontroller,
    pins: { GND: '0', GND2: '0', '5V': '5v', ...pins },
    program,
  };
}

const sketch = (setup: string, loop = '') =>
  `void setup() {\n${setup}\n}\nvoid loop() {\n${loop}\n}\n`;

const NEAR = ['D13', '3V3', '', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', '', '', '5V', '', 'GND', 'VIN'];
const FAR = [
  'D12',
  'D11',
  'D10',
  'D9',
  'D8',
  'D7',
  'D6',
  'D5',
  'D4',
  'D3',
  'D2',
  'GND2',
  '',
  'D0',
  'D1',
];

const onBreadboard = (
  id: string,
  definitionId: string,
  pins: Readonly<Record<string, string>>,
  settings: Component['settings'] = {},
): Component => ({
  id,
  definitionId,
  placement: {
    type: 'board',
    boardId: 'bb',
    pins: Object.fromEntries(
      Object.entries(pins).map(([pin, holeId]) => [pin, { type: 'hole' as const, holeId }]),
    ),
  },
  rotation: 0,
  settings,
});

/** The Board on a breadboard (D13 in column 10, rows d and h) with more Components. */
function breadboardCircuit(program: string, components: readonly Component[]): Circuit {
  const pins: Record<string, string> = {};
  NEAR.forEach((p, i) => p && (pins[p] = `d${10 + i}`));
  FAR.forEach((p, i) => p && (pins[p] = `h${10 + i}`));
  return {
    boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
    components: [{ ...onBreadboard('mcu', 'microcontroller', pins), program }, ...components],
    wires: [],
  };
}

const serialText = (messages: readonly DigitalMessage[]) =>
  messages
    .filter((m) => m.type === 'serial')
    .map((m) => (m.type === 'serial' ? m.text : ''))
    .join('');

describe('microcontroller Board (#99)', () => {
  it('digitalWrite(13, HIGH) drives D13 to about 5 V and lights the on-board LED', () => {
    const sim = new TransientSimulation(
      partsNetlist([
        board(sketch('pinMode(13, OUTPUT);\ndigitalWrite(13, HIGH);'), { D13: 'd13' }),
      ]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.01);
    const v = sim.values();
    expect(v.nodeVoltages['d13']).toBeGreaterThan(4.9);
    expect(v.nodeVoltages['d13']).toBeLessThanOrEqual(5.001);
    // The "L" LED's current is near its full-brightness current (3 mA).
    const ledCurrent = Math.abs(v.elements['mcu/ledL']?.current ?? 0);
    expect(ledCurrent).toBeGreaterThan(2e-3);

    // LOW turns it off again.
    const off = new TransientSimulation(
      partsNetlist([board(sketch('pinMode(13, OUTPUT);\ndigitalWrite(13, LOW);'), { D13: 'd13' })]),
      { sampleInterval: 1e-3 },
    );
    off.advance(0.01);
    expect(off.values().nodeVoltages['d13']).toBeLessThan(0.05);
    expect(Math.abs(off.values().elements['mcu/ledL']?.current ?? 0)).toBeLessThan(1e-6);
  });

  it('the default program blinks the on-board LED once a second', () => {
    const sim = new TransientSimulation(partsNetlist([{ ...board(''), program: undefined }]), {
      sampleInterval: 0.05,
    });
    const lit = (t: number) => {
      sim.advance(t);
      return Math.abs(sim.values().elements['mcu/ledL']?.current ?? 0) > 1e-3;
    };
    expect(lit(0.5)).toBe(true);
    expect(lit(1.5)).toBe(false);
    expect(lit(2.5)).toBe(true);
  });

  it('analogRead(A0) on a potentiometer midpoint returns 511 ± 2', () => {
    const sim = new TransientSimulation(
      partsNetlist([
        board(sketch('Serial.begin(9600);\nSerial.println(analogRead(A0));'), { A0: 'a0' }),
        {
          id: 'pot',
          definition: potentiometer,
          pins: { '1': '5v', wiper: 'a0', '2': '0' },
          settings: { resistance: 10_000, wiper: 0.5 },
        },
      ]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.01);
    const value = Number(serialText(sim.takeMessages().messages).trim());
    expect(Math.abs(value - 511)).toBeLessThanOrEqual(2);
  });

  // #319: at either end one of the potentiometer's two resistors is 0 Ω.
  it.each([
    [0, 0],
    [1, 1023],
  ])('analogRead(A0) on a potentiometer at Knob position %d prints %d', (wiper, expected) => {
    const sim = new TransientSimulation(
      partsNetlist([
        board(sketch('Serial.begin(9600);', 'Serial.println(analogRead(A0));\ndelay(5);'), {
          A0: 'a0',
        }),
        {
          id: 'pot',
          definition: potentiometer,
          pins: { '1': '0', wiper: 'a0', '2': '5v' },
          settings: { resistance: 10_000, wiper },
        },
      ]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.05);
    const { messages } = sim.takeMessages();
    expect(messages.filter((m) => m.type === 'error')).toEqual([]);
    const values = serialText(messages).trim().split(/\r?\n/).map(Number);
    expect(values.length).toBeGreaterThan(2);
    expect(new Set(values)).toEqual(new Set([expected]));
  });

  it('analogWrite(9, 128) is a ~50 % duty PWM wave at about 490 Hz', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [board(sketch('pinMode(9, OUTPUT);\nanalogWrite(9, 128);'), { D9: 'd9' })],
        [R('load', 'd9', '0', 10_000)],
      ),
      { sampleInterval: 1e-5 },
    );
    const samples = sim.advance(0.1).filter((s) => s.time > 0.01);
    const high = samples.map((s) => (s.nodeVoltages['d9'] ?? 0) > 2.5);
    const duty = high.filter(Boolean).length / high.length;
    expect(duty).toBeGreaterThan(0.47);
    expect(duty).toBeLessThan(0.53);
    // Rising edges per second.
    let rises = 0;
    for (let i = 1; i < high.length; i++) if (high[i] && !high[i - 1]) rises++;
    const span = samples.at(-1)!.time - samples[0]!.time;
    const frequency = rises / span;
    expect(frequency).toBeGreaterThan(MCU_PWM_FREQUENCY * 0.95);
    expect(frequency).toBeLessThan(MCU_PWM_FREQUENCY * 1.05);
  });

  it('a Pin sourcing more than its rating raises an over-current Fault naming the Pin', () => {
    // D7 is in h15 and the far-side GND in h21 (see boardOnBreadboard).
    const shorted = runCircuit(
      breadboardCircuit(sketch('pinMode(7, OUTPUT);\ndigitalWrite(7, HIGH);'), [
        // 22 Ω straight to GND: about 5 / (1 + 24 + 22) ≈ 106 mA.
        onBreadboard('r', 'resistor', { '1': 'j15', '2': 'j21' }, { resistance: 22 }),
      ]),
    );
    shorted.until(0.2);
    const fault = shorted.faults().find((f) => f.components.includes('mcu'));
    expect(fault).toBeDefined();
    expect(fault!.channel).toBe(pinResistor('D7'));
    expect(MCU_PIN_MAX_CURRENT).toBe(0.04);

    // Through 220 Ω and an LED the same Pin is well inside its rating.
    const ok = runCircuit(
      breadboardCircuit(sketch('pinMode(7, OUTPUT);\ndigitalWrite(7, HIGH);'), [
        onBreadboard('r', 'resistor', { '1': 'j15', '2': 'j30' }, { resistance: 220 }),
        onBreadboard('led', 'led', { anode: 'i30', cathode: 'i31' }),
        onBreadboard('w', 'resistor', { '1': 'g31', '2': 'g21' }, { resistance: 0.01 }),
      ]),
    );
    ok.until(0.2);
    expect(ok.faults().filter((f) => f.components.includes('mcu'))).toEqual([]);
  });

  it('INPUT_PULLUP reads HIGH when open and LOW when a button pulls the Pin to GND', () => {
    const program = sketch(
      'Serial.begin(9600);\npinMode(2, INPUT_PULLUP);',
      'Serial.println(digitalRead(2));\ndelay(10);',
    );
    const open = new TransientSimulation(partsNetlist([board(program, { D2: 'd2' })]), {
      sampleInterval: 1e-3,
    });
    open.advance(0.005);
    expect(serialText(open.takeMessages().messages).trim().split(/\r\n/)[0]).toBe('1');
    expect(open.values().nodeVoltages['d2']).toBeGreaterThan(4.5);

    const pressed = new TransientSimulation(
      partsNetlist([board(program, { D2: 'd2' })], [R('button', 'd2', '0', 0.1)]),
      { sampleInterval: 1e-3 },
    );
    pressed.advance(0.005);
    expect(serialText(pressed.takeMessages().messages).trim().split(/\r\n/)[0]).toBe('0');
  });

  it('the same program and Circuit give identical Pin activity on two Runs (ADR-0003)', () => {
    const program = sketch(
      'pinMode(13, OUTPUT);\npinMode(9, OUTPUT);',
      'for (int i = 0; i < 10; i++) {\n  analogWrite(9, i * 25);\n  digitalWrite(13, i % 2);\n  delay(7);\n}',
    );
    const trace = () => {
      const sim = new TransientSimulation(
        partsNetlist([board(program, { D13: 'd13', D9: 'd9' })], [R('load', 'd9', '0', 1e4)]),
        { sampleInterval: 1e-4 },
      );
      const samples = sim.advance(0.2);
      return {
        events: sim.digitalEvents.map((e) => JSON.stringify(e)),
        volts: samples.map((s) => [s.time, s.nodeVoltages['d13'], s.nodeVoltages['d9']]),
      };
    };
    const a = trace();
    const b = trace();
    expect(a.events.length).toBeGreaterThan(10);
    expect(b).toEqual(a);
  });

  it('a runtime error stops the program and is reported with its line', () => {
    const sim = new TransientSimulation(
      partsNetlist([board('int z = 0;\nvoid setup() {}\nvoid loop() {\n  int x = 10 / z;\n}\n')]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.01);
    const errors = sim.takeMessages().messages.filter((m) => m.type === 'error');
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({ component: 'mcu', code: 'divisionByZero', line: 4 });
  });

  it('reports the running line, and the line in loop() that called a user function (#189)', () => {
    const program = [
      'void wait() {', // 1
      '  delay(100);', // 2
      '}', // 3
      'void setup() {}', // 4
      'void loop() {', // 5
      '  delay(100);', // 6
      '  wait();', // 7
      '}', // 8
    ].join('\n');
    const sim = new TransientSimulation(partsNetlist([board(program)]), { sampleInterval: 1e-3 });
    sim.advance(0.05);
    expect(sim.digitalState()?.mcu).toMatchObject({ running: true, line: 6, entryLine: 6 });
    sim.advance(0.15);
    expect(sim.digitalState()?.mcu).toMatchObject({ running: true, line: 2, entryLine: 7 });
  });
});

describe('Serial output (#101)', () => {
  it('Serial.println(42) in setup() gives exactly the text "42" and one line end', () => {
    const sim = new TransientSimulation(
      partsNetlist([board(sketch('Serial.begin(9600);\nSerial.println(42);'))]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.5);
    expect(serialText(sim.takeMessages().messages)).toBe('42\r\n');
    // Nothing more is printed later.
    sim.advance(1);
    expect(sim.takeMessages().messages).toEqual([]);
  });

  it('printing in a tight loop is capped: the oldest text is dropped', () => {
    const sim = new TransientSimulation(
      partsNetlist([
        board(sketch('Serial.begin(9600);', 'Serial.println("A line of text from a tight loop");')),
      ]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(1);
    const { messages, dropped } = sim.takeMessages();
    expect(serialText(messages).length).toBeLessThanOrEqual(SERIAL_BUFFER_LIMIT);
    expect(dropped).toBeGreaterThan(0);
    // Taking empties the buffer: memory doesn't grow between takes.
    sim.advance(1.01);
    expect(serialText(sim.takeMessages().messages).length).toBeLessThanOrEqual(SERIAL_BUFFER_LIMIT);
  });
});
