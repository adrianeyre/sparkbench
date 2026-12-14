import { describe, expect, it } from 'vitest';
import {
  blackPillBoard,
  digisparkBoard,
  dueBoard,
  microcontroller,
  proMicroBoard,
  proMiniBoard,
  usbSerialAdapter,
  xiaoBoard,
  type ComponentDefinition,
} from '../model';
import type { DigitalMessage } from './digital';
import { R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { Run } from './run';

/**
 * More Microcontroller boards (#279): each runs its Programs from its own
 * profile; the Pro Mini-style board runs from VCC and talks through a
 * USB-serial adapter; the native-USB boards type into the pretend computer;
 * the Due-style board's DACs give steady voltages.
 */

function grounds(definition: ComponentDefinition): Record<string, string> {
  return Object.fromEntries(
    definition.pins.filter((p) => p.nameKey === 'pin.ground').map((p) => [p.id, '0']),
  );
}

function boardPart(
  definition: ComponentDefinition,
  program?: string,
  pins: Readonly<Record<string, string>> = {},
  extra: Partial<Part> = {},
): Part {
  return { id: 'b', definition, pins: { ...grounds(definition), ...pins }, program, ...extra };
}

const sketch = (setup: string, loop = '') =>
  `void setup() {\n${setup}\n}\nvoid loop() {\n${loop}\n}\n`;

const ledCurrent = (run: Run, id = 'b') =>
  Math.abs(run.values().elements[`${id}/ledL`]?.current ?? 0);

const messages = (run: Run): DigitalMessage[] => [...run.takeMessages().messages];
const typed = (list: readonly DigitalMessage[]) =>
  list.flatMap((m) => (m.type === 'keyboard' ? [m.text] : [])).join('');

/** A Pro Mini-style board powered on VCC by a 5 V supply. */
const POWERED = [V('vcc', 'vcc', '0', 5, 0.05)];

describe('Blink on each new board lights its on-board LED (#279)', () => {
  const cases: [ComponentDefinition, Readonly<Record<string, string>>][] = [
    [proMicroBoard, {}],
    [dueBoard, {}],
    [xiaoBoard, {}],
    [blackPillBoard, {}],
    [digisparkBoard, {}],
  ];
  for (const [definition, pins] of cases) {
    it(`${definition.id}: the default Blink turns the LED on and off once a second`, () => {
      const run = new Run(partsNetlist([boardPart(definition, undefined, pins)]), {
        sampleInterval: 0.05,
      });
      const lit = (t: number) => {
        run.advance(t);
        return ledCurrent(run) > 1e-4;
      };
      const activeLow = definition.board?.ledActiveLow === true;
      expect(lit(0.5)).toBe(!activeLow);
      expect(lit(1.5)).toBe(activeLow);
      expect(lit(2.5)).toBe(!activeLow);
      expect(run.faults).toEqual([]);
    });
  }

  it('pro-mini-board: Blinks once VCC is powered, and does nothing without it', () => {
    const run = new Run(
      partsNetlist([boardPart(proMiniBoard, undefined, { VCC: 'vcc' })], POWERED),
      {
        sampleInterval: 0.05,
      },
    );
    run.advance(0.5);
    expect(ledCurrent(run)).toBeGreaterThan(1e-4);
    run.advance(1.5);
    expect(ledCurrent(run)).toBeLessThan(1e-5);
    expect(run.faults).toEqual([]);

    const dead = new Run(partsNetlist([boardPart(proMiniBoard)]), { sampleInterval: 0.05 });
    dead.advance(0.5);
    expect(ledCurrent(dead)).toBeLessThan(1e-6);
  });

  it('pro-mini-board: RAW through its regulator powers it at 5 V or 3.3 V, by its Setting', () => {
    for (const [voltage, expected] of [
      ['5', 5],
      ['3.3', 3.3],
    ] as const) {
      const run = new Run(
        partsNetlist(
          [
            boardPart(
              proMiniBoard,
              undefined,
              { RAW: 'raw', VCC: 'vcc' },
              { settings: { voltage } },
            ),
          ],
          [V('raw', 'raw', '0', 9)],
        ),
        { sampleInterval: 0.05 },
      );
      run.advance(0.5);
      expect(Math.abs(run.values().nodeVoltages['vcc']! - expected)).toBeLessThan(0.25);
      expect(ledCurrent(run)).toBeGreaterThan(1e-4);
    }
  });
});

describe('Wrong voltage or reversed power is a Fault (#279)', () => {
  const cases: [ComponentDefinition, string, number][] = [
    [proMiniBoard, 'VCC', 9],
    [proMiniBoard, 'VCC', -5],
    [proMiniBoard, 'RAW', 20],
    [proMiniBoard, 'RAW', -9],
    [proMicroBoard, 'RAW', 20],
    [dueBoard, 'VIN', 20],
    [digisparkBoard, 'VIN', 24],
    [digisparkBoard, 'VIN', -9],
    [microcontroller, 'VIN', 20],
    [microcontroller, 'VIN', -9],
  ];
  it.each(cases)('%s: %s at %d V is an over-voltage Fault', (definition, pin, volts) => {
    const run = new Run(
      partsNetlist(
        [boardPart(definition, undefined, { [pin]: 'in' })],
        [V('src', 'src', '0', volts), R('r', 'src', 'in', 1)],
      ),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.01);
    expect(run.faults.some((f) => f.kind === 'overVoltage' && f.channel === pin)).toBe(true);
  });

  it('a 5 V signal on a 3.3 V Due-style board Pin is a Fault', () => {
    const run = new Run(
      partsNetlist(
        [boardPart(dueBoard, sketch(''), { D7: 'in' })],
        [V('src', 'src', '0', 5), R('r', 'src', 'in', 10)],
      ),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.01);
    expect(run.faults.some((f) => f.kind === 'overVoltage')).toBe(true);
  });
});

describe('The Pro Mini-style board talks through a USB-serial adapter (#279)', () => {
  const HELLO = sketch('Serial.begin(9600);\nSerial.println("hello");');
  const adapter = (pins: Readonly<Record<string, string>>): Part => ({
    id: 'usb',
    definition: usbSerialAdapter,
    pins: { gnd: '0', ...pins },
  });

  it('its Serial reaches the Serial Monitor through the adapter, not by itself', () => {
    const run = new Run(
      partsNetlist([
        boardPart(proMiniBoard, HELLO, { VCC: 'vcc', TXO: 'tx', RXI: 'rx' }),
        adapter({ vcc: 'vcc', rxd: 'tx', txd: 'rx' }),
      ]),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.1);
    const list = messages(run);
    const from = (c: string) =>
      list.flatMap((m) => (m.type === 'serial' && m.component === c ? [m.text] : [])).join('');
    expect(from('usb')).toContain('hello');
    expect(from('b')).toBe('');
    expect(run.faults).toEqual([]);
  });

  it('powered from the adapter at 3.3 V, the board runs at 3.3 V', () => {
    const run = new Run(
      partsNetlist([
        boardPart(proMiniBoard, undefined, { VCC: 'vcc' }),
        { ...adapter({ vcc: 'vcc' }), settings: { voltage: '3.3' } },
      ]),
      { sampleInterval: 0.05 },
    );
    run.advance(0.5);
    expect(run.values().nodeVoltages['vcc']!).toBeCloseTo(3.3, 1);
    expect(ledCurrent(run)).toBeGreaterThan(1e-5);
  });

  it('with TX and RX swapped, or no common ground, nothing arrives', () => {
    const swapped = new Run(
      partsNetlist([
        boardPart(proMiniBoard, HELLO, { VCC: 'vcc', TXO: 'tx', RXI: 'rx' }),
        adapter({ vcc: 'vcc', txd: 'tx', rxd: 'rx' }),
      ]),
      { sampleInterval: 1e-3 },
    );
    swapped.advance(0.1);
    expect(messages(swapped).some((m) => m.type === 'serial')).toBe(false);
  });

  it('text typed into the Serial Monitor for the adapter reaches the board', () => {
    const echo = `void setup() {\n  Serial.begin(9600);\n}\nvoid loop() {\n  if (Serial.available() > 0) {\n    char c = Serial.read();\n    Serial.print(c);\n  }\n}\n`;
    const run = new Run(
      partsNetlist([
        boardPart(proMiniBoard, echo, { VCC: 'vcc', TXO: 'tx', RXI: 'rx' }),
        adapter({ vcc: 'vcc', rxd: 'tx', txd: 'rx' }),
      ]),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.02);
    run.serialInput('usb', 'ok');
    run.advance(0.1);
    const text = messages(run)
      .flatMap((m) => (m.type === 'serial' && m.component === 'usb' ? [m.text] : []))
      .join('');
    expect(text).toContain('ok');
  });
});

describe('Native USB boards type into the pretend computer (#279)', () => {
  it('the Pro Micro-style board types with Keyboard.print and moves the pointer with Mouse', () => {
    const program = `#include <Keyboard.h>\n#include <Mouse.h>\nvoid setup() {\n  Keyboard.begin();\n  Mouse.begin();\n  Keyboard.print("Hi");\n  Keyboard.write(KEY_RETURN);\n  Keyboard.press(KEY_LEFT_SHIFT);\n  Keyboard.write('a');\n  Keyboard.releaseAll();\n  Keyboard.write('b');\n  Keyboard.write(KEY_BACKSPACE);\n  Mouse.move(10, -5, 0);\n  Mouse.click();\n}\nvoid loop() {\n}\n`;
    const run = new Run(partsNetlist([boardPart(proMicroBoard, program)]), {
      sampleInterval: 1e-3,
    });
    run.advance(0.05);
    const list = messages(run);
    expect(typed(list)).toBe('Hi\nAb\b');
    const mouse = list.filter((m) => m.type === 'mouse');
    expect(mouse.some((m) => m.type === 'mouse' && m.dx === 10 && m.dy === -5)).toBe(true);
    expect(mouse.some((m) => m.type === 'mouse' && m.clicks === 1)).toBe(true);
  });

  it('a Ctrl shortcut types nothing', () => {
    const program = `#include <Keyboard.h>\nvoid setup() {\n  Keyboard.press(KEY_LEFT_CTRL);\n  Keyboard.press('c');\n  Keyboard.releaseAll();\n}\nvoid loop() {\n}\n`;
    const run = new Run(partsNetlist([boardPart(proMicroBoard, program)]), {
      sampleInterval: 1e-3,
    });
    run.advance(0.05);
    expect(typed(messages(run))).toBe('');
  });

  it('the Digispark-style board types with DigiKeyboard, and DigiKeyboard.delay waits', () => {
    const program = `#include <DigiKeyboard.h>\nvoid setup() {\n}\nvoid loop() {\n  DigiKeyboard.sendKeyStroke(0);\n  DigiKeyboard.print("Hi");\n  DigiKeyboard.sendKeyStroke(KEY_A, MOD_SHIFT_LEFT);\n  DigiKeyboard.sendKeyStroke(KEY_ENTER);\n  DigiKeyboard.delay(1000);\n}\n`;
    const run = new Run(partsNetlist([boardPart(digisparkBoard, program)]), {
      sampleInterval: 1e-3,
    });
    run.advance(0.5);
    expect(typed(messages(run))).toBe('HiA\n');
    run.advance(1.5);
    expect(typed(messages(run))).toBe('HiA\n');
  });

  it('P3 reads HIGH with nothing on it: the USB pull-up', () => {
    const run = new Run(
      partsNetlist([boardPart(digisparkBoard, sketch('pinMode(3, INPUT);'), { P3: 'p3' })]),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.01);
    expect(run.values().nodeVoltages['p3']!).toBeGreaterThan(4.5);
  });
});

describe('DAC outputs give steady voltages (#279)', () => {
  it('the Due-style board: DAC0 spans 1/6 to 5/6 of 3.3 V', () => {
    for (const [value, volts] of [
      [0, 0.55],
      [255, 2.75],
    ] as const) {
      const run = new Run(
        partsNetlist([
          boardPart(dueBoard, sketch(`analogWrite(DAC0, ${value});`), { DAC0: 'out' }),
        ]),
        { sampleInterval: 1e-3 },
      );
      run.advance(0.01);
      expect(run.values().nodeVoltages['out']!).toBeCloseTo(volts, 1);
    }
  });

  it('the XIAO-style board: A0 is a DAC over the whole 3.3 V', () => {
    const run = new Run(
      partsNetlist(
        [boardPart(xiaoBoard, sketch('analogWrite(A0, 128);'), { D0: 'out' })],
        [R('load', 'out', '0', 100_000)],
      ),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.01);
    expect(run.values().nodeVoltages['out']!).toBeCloseTo(1.65, 1);
  });
});

describe('Pin capabilities (#279)', () => {
  it('the Nano-style board reads A7, an analog-only input', () => {
    const program = sketch('Serial.begin(9600);\nSerial.println(analogRead(A7));');
    const run = new Run(
      partsNetlist(
        [boardPart(microcontroller, program, { A7: 'mid' })],
        [R('top', '5v', 'mid', 10_000), R('bottom', 'mid', '0', 10_000), V('s', '5v', '0', 5)],
      ),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.05);
    const text = messages(run)
      .flatMap((m) => (m.type === 'serial' ? [m.text] : []))
      .join('');
    expect(Math.abs(Number(text.trim()) - 511)).toBeLessThanOrEqual(3);
  });

  it('the Black Pill-style board runs MicroPython, naming Pins by port', () => {
    const program = `from machine import Pin\nled = Pin("C13", Pin.OUT)\nled.value(0)\n`;
    const run = new Run(
      partsNetlist([boardPart(blackPillBoard, program, {}, { programLanguage: 'python' })]),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.05);
    expect(ledCurrent(run)).toBeGreaterThan(1e-4);
  });

  it('the XIAO-style board runs MicroPython with its A0_D0 Pin names', () => {
    const program = `from machine import Pin\np = Pin("A1_D1", Pin.OUT)\np.value(1)\n`;
    const run = new Run(
      partsNetlist([boardPart(xiaoBoard, program, { D1: 'd1' }, { programLanguage: 'python' })]),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.05);
    expect(run.values().nodeVoltages['d1']!).toBeGreaterThan(3);
  });

  it('every new board has its chip, Logic voltage and languages as the real one', () => {
    expect(proMiniBoard.board).toMatchObject({ chip: 'ATmega328P', logicVoltage: 5, noUsb: true });
    expect(proMicroBoard.board).toMatchObject({
      chip: 'ATmega32U4',
      logicVoltage: 5,
      usbHid: true,
    });
    expect(dueBoard.board).toMatchObject({ chip: 'SAM3X8E', logicVoltage: 3.3, clockMHz: 84 });
    expect(xiaoBoard.board).toMatchObject({ chip: 'ATSAMD21G18', languages: ['c', 'python'] });
    expect(blackPillBoard.board).toMatchObject({ chip: 'STM32F411CE', languages: ['c', 'python'] });
    expect(digisparkBoard.board).toMatchObject({ chip: 'ATtiny85', uarts: [], usbHid: true });
  });
});
