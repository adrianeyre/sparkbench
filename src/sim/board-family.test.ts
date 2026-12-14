import { describe, expect, it } from 'vitest';
import {
  bluePillBoard,
  esp32Board,
  esp32s3Board,
  megaBoard,
  microcontroller,
  nodemcuBoard,
  picoBoard,
  picoWBoard,
  unoBoard,
  type ComponentDefinition,
} from '../model';
import type { DigitalMessage } from './digital';
import { R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { Run } from './run';

/**
 * The board family (#165, #167–#169, ADR-0065): each board runs a C Program
 * from its own profile, with its own Pin numbers, Logic voltage and ADC.
 */

/** Every ground Pin of a board on Node 0. */
function grounds(definition: ComponentDefinition): Record<string, string> {
  return Object.fromEntries(
    definition.pins
      .filter((p) => p.nameKey === 'pin.ground' || /^GND/.test(p.id) || p.id === 'AGND')
      .map((p) => [p.id, '0']),
  );
}

function boardPart(
  definition: ComponentDefinition,
  program?: string,
  pins: Readonly<Record<string, string>> = {},
): Part {
  return { id: 'b', definition, pins: { ...grounds(definition), ...pins }, program };
}

const ledCurrent = (run: Run) => Math.abs(run.values().elements['b/ledL']?.current ?? 0);

const messages = (run: Run): DigitalMessage[] => [...run.takeMessages().messages];
const serial = (list: readonly DigitalMessage[]) =>
  list.flatMap((m) => (m.type === 'serial' ? [m.text] : [])).join('');

const sketch = (setup: string, loop = '') =>
  `void setup() {\n${setup}\n}\nvoid loop() {\n${loop}\n}\n`;

describe('Blink on each board lights its on-board LED (#165, #167, #168, #169)', () => {
  const boards: readonly ComponentDefinition[] = [
    microcontroller,
    unoBoard,
    megaBoard,
    esp32Board,
    esp32s3Board,
    nodemcuBoard,
    picoBoard,
    picoWBoard,
    bluePillBoard,
  ];
  for (const definition of boards) {
    it(`${definition.id}: the default Blink turns the LED on and off once a second`, () => {
      const run = new Run(partsNetlist([boardPart(definition)]), { sampleInterval: 0.05 });
      const lit = (t: number) => {
        run.advance(t);
        return ledCurrent(run) > 1e-3;
      };
      // Blink writes HIGH first: an active-high LED is lit, an active-low one is dark.
      const activeLow = definition.board?.ledActiveLow === true;
      expect(lit(0.5)).toBe(!activeLow);
      expect(lit(1.5)).toBe(activeLow);
      expect(lit(2.5)).toBe(!activeLow);
      expect(run.faults).toEqual([]);
    });
  }

  it('the Blue Pill-style board lights PC13 by writing LOW (active low)', () => {
    const run = new Run(
      partsNetlist([
        boardPart(bluePillBoard, sketch('pinMode(PC13, OUTPUT);\ndigitalWrite(PC13, LOW);'), {
          PC13: 'pc13',
        }),
      ]),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.01);
    expect(run.values().nodeVoltages['pc13']!).toBeLessThan(0.1);
    expect(ledCurrent(run)).toBeGreaterThan(1e-3);
  });

  it('the Pico-style board lights its LED on GPIO 25, which is not on a header', () => {
    const run = new Run(
      partsNetlist([boardPart(picoBoard, sketch('pinMode(25, OUTPUT);\ndigitalWrite(25, HIGH);'))]),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.01);
    expect(ledCurrent(run)).toBeGreaterThan(1e-3);
  });
});

describe('Nano-style board keeps its id (#165)', () => {
  it('is still the `microcontroller` definition, at 5 V', () => {
    expect(microcontroller.id).toBe('microcontroller');
    expect(microcontroller.board?.logicVoltage).toBe(5);
    expect(microcontroller.nameKey).toBe('component.microcontroller.name');
  });
});

/** Counts rising edges and the fraction of samples high on a Node over `seconds`. */
function watch(run: Run, node: string, seconds: number, step = 2e-5) {
  let rises = 0;
  let high = 0;
  let samples = 0;
  let last: boolean | null = null;
  const start = run.time;
  for (let t = start + step; t < start + seconds; t += step) {
    run.advance(t, undefined, { exact: true });
    const v = run.values().nodeVoltages[node] ?? 0;
    const now = v > 2.5;
    if (last === false && now) rises++;
    if (now) high++;
    samples++;
    last = now;
  }
  return { rises, duty: high / samples };
}

describe('Mega-style board PWM (#167)', () => {
  it('analogWrite on Mega-only PWM pin 44 gives PWM at about 490 Hz', () => {
    const run = new Run(
      partsNetlist([boardPart(megaBoard, sketch('analogWrite(44, 128);'), { D44: 'd44' })]),
      { sampleInterval: 1e-4 },
    );
    run.advance(0.005);
    const { rises, duty } = watch(run, 'd44', 0.02);
    // 490 Hz over 20 ms: about 10 rising edges, half the time high.
    expect(rises).toBeGreaterThanOrEqual(9);
    expect(rises).toBeLessThanOrEqual(11);
    expect(duty).toBeGreaterThan(0.45);
    expect(duty).toBeLessThan(0.56);
  });

  it('on a non-PWM pin it is HIGH from 128 and LOW below, as documented', () => {
    const run = new Run(
      partsNetlist([
        boardPart(megaBoard, sketch('analogWrite(22, 200);\nanalogWrite(23, 100);'), {
          D22: 'd22',
          D23: 'd23',
        }),
      ]),
      { sampleInterval: 1e-4 },
    );
    run.advance(0.005);
    const a = watch(run, 'd22', 0.01);
    const b = watch(run, 'd23', 0.01);
    expect(a).toEqual({ rises: 0, duty: 1 });
    expect(b).toEqual({ rises: 0, duty: 0 });
  });

  it('pin 44 has no PWM on the Uno-style board: there is no pin 44', () => {
    const run = new Run(partsNetlist([boardPart(unoBoard, sketch('analogWrite(44, 128);'))]), {
      sampleInterval: 1e-3,
    });
    run.advance(0.01);
    expect(messages(run).some((m) => m.type === 'error')).toBe(true);
  });
});

/** A board reading `analogRead(pin)` with a 10 kΩ divider from its 3.3 V rail. */
function halfSupplyReading(definition: ComponentDefinition, pinId: string, pin: string): number {
  const run = new Run(
    partsNetlist(
      [
        boardPart(
          definition,
          sketch('Serial.begin(9600);', `Serial.println(analogRead(${pin}));\ndelay(10);`),
          { [pinId]: 'adc', '3V3': 'rail' },
        ),
      ],
      [R('rtop', 'rail', 'adc', 10_000), R('rbottom', 'adc', '0', 10_000)],
    ),
    { sampleInterval: 1e-3 },
  );
  run.advance(0.05);
  const readings = serial(messages(run)).trim().split(/\s+/).map(Number);
  return readings.at(-1)!;
}

describe('ESP32 DevKit- and NodeMCU-style boards (#168)', () => {
  it('analogRead at half the supply returns 2047 ± 4 on the ESP32-style board (12-bit)', () => {
    expect(Math.abs(halfSupplyReading(esp32Board, 'D34', '34') - 2047)).toBeLessThanOrEqual(4);
  });

  it('analogRead at half the supply returns 511 ± 2 on the NodeMCU-style board (10-bit)', () => {
    expect(Math.abs(halfSupplyReading(nodemcuBoard, 'A0', 'A0') - 511)).toBeLessThanOrEqual(2);
  });

  it('pinMode(34, OUTPUT) on the ESP32-style board is a clear error naming the Pin', () => {
    const run = new Run(partsNetlist([boardPart(esp32Board, sketch('pinMode(34, OUTPUT);'))]), {
      sampleInterval: 1e-3,
    });
    run.advance(0.01);
    const error = messages(run).find((m) => m.type === 'error');
    expect(error).toMatchObject({ type: 'error', data: { reason: 'inputOnly', pin: 34 } });
  });

  for (const [definition, pin] of [
    [esp32Board, 'D25'],
    [nodemcuBoard, 'D5'],
  ] as const) {
    it(`${definition.id}: 5 V on a GPIO raises the over-voltage Fault (#164)`, () => {
      const run = new Run(
        partsNetlist(
          [boardPart(definition, sketch(''), { [pin]: 'p' })],
          [V('v5', 'src', '0', 5), R('r', 'src', 'p', 100)],
        ),
        { sampleInterval: 1e-3 },
      );
      const { faults } = run.advance(0.01);
      const fault = faults?.find((f) => f.kind === 'overVoltage');
      expect(fault).toMatchObject({ components: ['b'], values: { pin, logicVoltage: 3.3 } });
    });
  }

  it('the NodeMCU-style board maps D1 to GPIO 5', () => {
    const run = new Run(
      partsNetlist([
        boardPart(nodemcuBoard, sketch('pinMode(D1, OUTPUT);\ndigitalWrite(D1, HIGH);'), {
          D1: 'd1',
        }),
      ]),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.01);
    expect(run.values().nodeVoltages['d1']!).toBeGreaterThan(3.2);
    expect(run.values().nodeVoltages['d1']!).toBeLessThan(3.4);
  });
});

describe('Pico- and Blue Pill-style boards (#169)', () => {
  function fiveVoltsOn(pin: string) {
    const run = new Run(
      partsNetlist(
        [boardPart(bluePillBoard, sketch(''), { [pin]: 'p' })],
        [V('v5', 'src', '0', 5), R('r', 'src', 'p', 100)],
      ),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.01);
    return run.faults.filter((f) => f.kind === 'overVoltage');
  }

  it('5 V on a 5 V-tolerant Blue Pill Pin (PB8) raises no Fault', () => {
    expect(fiveVoltsOn('PB8')).toEqual([]);
  });

  it('5 V on a Pin that is not 5 V-tolerant (PA0) raises the over-voltage Fault', () => {
    expect(fiveVoltsOn('PA0')).toMatchObject([{ values: { pin: 'PA0' } }]);
  });

  it('the Pico-style board reads GP26 (A0) with a 12-bit ADC', () => {
    expect(Math.abs(halfSupplyReading(picoBoard, 'GP26', 'A0') - 2047)).toBeLessThanOrEqual(4);
  });

  it('the Blue Pill-style board reads PA0 with a 12-bit ADC', () => {
    expect(Math.abs(halfSupplyReading(bluePillBoard, 'PA0', 'PA0') - 2047)).toBeLessThanOrEqual(4);
  });
});

describe('two boards talk over serial (#185, a minimal part of #171)', () => {
  const SENDER = sketch(
    'Serial.begin(9600);',
    'Serial.write(\'1\');\ndelay(300);\nSerial.print("0");\ndelay(300);',
  );
  const LISTENER = sketch(
    'Serial.begin(9600);\npinMode(LED_BUILTIN, OUTPUT);',
    "if (Serial.available() > 0) {\n  int c = Serial.read();\n  if (c == '1') digitalWrite(LED_BUILTIN, HIGH);\n  if (c == '0') digitalWrite(LED_BUILTIN, LOW);\n}",
  );

  function pair(listener: ComponentDefinition, link: Readonly<Record<string, string>>) {
    const uart = listener.board!.uarts.find((u) => u.port === 'Serial')!;
    return new Run(
      partsNetlist([
        {
          id: 'a',
          definition: unoBoard,
          pins: { ...grounds(unoBoard), D1: 'tx' },
          program: SENDER,
        },
        {
          id: 'b',
          definition: listener,
          pins: { ...grounds(listener), [uart.rx]: link.rx ?? 'tx' },
          program: LISTENER,
        },
      ]),
      { sampleInterval: 0.01 },
    );
  }

  const lit = (run: Run, t: number) => {
    run.advance(t);
    return ledCurrent(run) > 1e-3;
  };

  it("one board's TX lights the other board's LED through its RX", () => {
    const run = pair(unoBoard, {});
    expect(lit(run, 0.15)).toBe(true);
    expect(lit(run, 0.45)).toBe(false);
    expect(lit(run, 0.75)).toBe(true);
    expect(run.faults).toEqual([]);
  });

  it('a byte that arrives is read once, and Serial.read gives -1 when nothing is waiting', () => {
    const counter = sketch(
      'Serial.begin(9600);',
      'delay(100);\nwhile (Serial.available() > 0) { Serial.read(); n = n + 1; }\nif (Serial.read() == -1 && n > 0) { Serial.println(n); delay(1000); }',
    ).replace('void setup', 'int n = 0;\nvoid setup');
    const run = new Run(
      partsNetlist([
        {
          id: 'a',
          definition: unoBoard,
          pins: { ...grounds(unoBoard), D1: 'tx' },
          program: sketch('Serial.begin(9600);\nSerial.print("abc");'),
        },
        {
          id: 'b',
          definition: unoBoard,
          pins: { ...grounds(unoBoard), D0: 'tx' },
          program: counter,
        },
      ]),
      { sampleInterval: 0.01 },
    );
    run.advance(0.2);
    const text = messages(run)
      .filter((m) => m.type === 'serial' && m.component === 'b')
      .map((m) => (m.type === 'serial' ? m.text : ''))
      .join('');
    expect(text).toBe('3\r\n');
  });
});

describe('Pico W- and ESP32-S3-style boards: wrong or reversed power is a Fault (#228)', () => {
  // A supply fighting a board's own rail (reversed, or the wrong voltage) is a short
  // through the board's regulator: the Fault names the board.
  for (const [definition, rail, volts] of [
    [picoWBoard, '3V3', -3.3],
    [picoWBoard, 'VSYS', -5],
    [picoWBoard, '3V3', 9],
    [esp32s3Board, '3V3', -3.3],
    [esp32s3Board, '5V', -5],
    [esp32s3Board, '3V3', 9],
  ] as const) {
    it(`${definition.id}: ${volts} V on ${rail} raises a Fault on the board`, () => {
      const run = new Run(
        partsNetlist(
          [boardPart(definition, sketch(''), { [rail]: 'p' })],
          [V('supply', 'p', '0', volts)],
        ),
        { sampleInterval: 1e-3 },
      );
      const { faults } = run.advance(0.01);
      expect((faults ?? run.faults).some((f) => f.components.includes('b'))).toBe(true);
    });
  }
});
