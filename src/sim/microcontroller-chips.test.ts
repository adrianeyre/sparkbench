import { describe, expect, it } from 'vitest';
import {
  analyseClocks,
  atmega328pChip,
  attiny85Chip,
  builtInDefinitions,
  deriveNetlist,
  validateComponentDefinition,
} from '../model';
import { compileProgram, boardCompileOptions } from './mcu';
import { netCircuit, type NetPart } from '../model/testing/net-circuit';
import { runCircuit } from './testing/run-circuit';

/**
 * Microcontroller chips (#269, ADR-0098): the bare ATmega328P and ATtiny85
 * run their own Program once powered, clocked and out of reset, and their
 * Pins are limited to what the real chips have.
 */

const BLINK_13 = `void setup() { pinMode(13, OUTPUT); }
void loop() { digitalWrite(13, HIGH); delay(100); digitalWrite(13, LOW); delay(100); }
`;

const battery = (volts = 5): NetPart => ({
  id: 'bat',
  def: 'battery',
  pins: { positive: 'vcc', negative: 'gnd' },
  settings: { voltage: volts },
});

/** An ATmega328P with an LED on D13 (Pin 19); `extra` adds parts, `pins` overrides its wiring. */
function uno(
  options: {
    clock?: 'internal' | 'crystal';
    pins?: Record<string, string>;
    extra?: readonly NetPart[];
    program?: string;
    language?: 'c' | 'python';
  } = {},
): NetPart[] {
  return [
    battery(),
    {
      id: 'chip',
      def: 'atmega328p-chip',
      pins: {
        '7': 'vcc',
        '8': 'gnd',
        '22': 'gnd',
        '20': 'vcc',
        '1': 'vcc',
        '19': 'd13',
        ...options.pins,
      },
      settings: { clock: options.clock ?? 'internal' },
      program: options.program ?? BLINK_13,
      ...(options.language && { programLanguage: options.language }),
    },
    { id: 'r', def: 'resistor', pins: { '1': 'd13', '2': 'led' }, settings: { resistance: 330 } },
    { id: 'led', def: 'led', pins: { anode: 'led', cathode: 'gnd' } },
    ...(options.extra ?? []),
  ];
}

const crystal16: NetPart[] = [
  { id: 'x', def: 'quartz-crystal', pins: { '1': 'x1', '2': 'x2' }, settings: { frequency: 16e6 } },
  {
    id: 'c1',
    def: 'ceramic-capacitor',
    pins: { '1': 'x1', '2': 'gnd' },
    settings: { capacitance: 22e-12 },
  },
  {
    id: 'c2',
    def: 'ceramic-capacitor',
    pins: { '1': 'x2', '2': 'gnd' },
    settings: { capacitance: 22e-12 },
  },
];

/** Whether the LED on D13 blinked during the first `seconds`. */
function blinks(parts: readonly NetPart[], seconds = 0.5): boolean {
  const run = runCircuit(netCircuit(parts));
  const samples = run.until(seconds);
  const current = samples.map((s) => Math.abs(s.elements['led/d']?.current ?? 0));
  expect(run.faults()).toEqual([]);
  return Math.max(...current) > 0.005 && Math.min(...current.slice(10)) < 1e-4;
}

describe('Microcontroller chips (#269)', () => {
  it.each([atmega328pChip, attiny85Chip])('$id is a valid definition with C and Python', (def) => {
    expect(validateComponentDefinition(def)).toEqual([]);
    expect(def.board?.languages).toEqual(['c', 'python']);
    expect(def.board?.bareChip).toBeDefined();
    expect(def.settings.clock).toMatchObject({ options: ['internal', 'crystal'] });
  });

  it('the ATmega328P has the datasheet pinout, with D0–D13 and A0–A5 where the Uno has them', () => {
    const name = (id: string) => atmega328pChip.pins.find((p) => p.id === id)?.name;
    expect(name('1')).toBe('RESET');
    expect(name('9')).toBe('XTAL1');
    expect(name('20')).toBe('AVCC');
    const io = atmega328pChip.board!.io;
    expect(io.find((p) => p.number === 13)?.pin).toBe('19');
    expect(io.find((p) => p.number === 14)?.pin).toBe('23');
    expect(io.filter((p) => p.pwm).map((p) => p.number)).toEqual([3, 5, 6, 9, 10, 11]);
  });

  it('blinks on its internal 8 MHz clock once powered', () => {
    expect(blinks(uno())).toBe(true);
  });

  it('runs a Python Program too', () => {
    const python = `from machine import Pin
import time
led = Pin(13, Pin.OUT)
while True:
    led.toggle()
    time.sleep(0.1)
`;
    expect(blinks(uno({ program: python, language: 'python' }))).toBe(true);
  });

  it('does nothing unpowered', () => {
    expect(blinks(uno({ pins: { '7': 'nowhere', '20': 'nowhere2' } }))).toBe(false);
  });

  it('stays in reset while RESET is held LOW, and runs from its internal pull-up', () => {
    expect(blinks(uno({ pins: { '1': 'gnd' } }))).toBe(false);
    expect(blinks(uno({ pins: { '1': 'floating' } }))).toBe(true);
  });

  it('on an external clock it runs only with a crystal and both load capacitors', () => {
    const wiring = { pins: { '9': 'x1', '10': 'x2' }, clock: 'crystal' as const };
    expect(blinks(uno({ ...wiring, extra: crystal16 }))).toBe(true);
    expect(blinks(uno({ ...wiring }))).toBe(false);
    expect(blinks(uno({ ...wiring, extra: crystal16.slice(0, 2) }))).toBe(false);
  });

  it('a ceramic resonator clocks it with its middle Pin on GND, and an oscillator can on XTAL1', () => {
    const resonator: NetPart = {
      id: 'y',
      def: 'ceramic-resonator',
      pins: { '1': 'x1', gnd: 'gnd', '2': 'x2' },
    };
    expect(
      blinks(uno({ clock: 'crystal', pins: { '9': 'x1', '10': 'x2' }, extra: [resonator] })),
    ).toBe(true);
    const can: NetPart = {
      id: 'osc',
      def: 'crystal-oscillator',
      pins: { '14': 'vcc', '7': 'gnd', '8': 'x1' },
    };
    expect(blinks(uno({ clock: 'crystal', pins: { '9': 'x1' }, extra: [can] }))).toBe(true);
  });

  it('a crystal sets the clock; a 32.768 kHz watch crystal is too slow for its oscillator', () => {
    const parts = uno({ clock: 'crystal', pins: { '9': 'x1', '10': 'x2' }, extra: crystal16 });
    const circuit = netCircuit(parts);
    const clocks = analyseClocks(
      circuit,
      builtInDefinitions,
      deriveNetlist(circuit, builtInDefinitions),
    );
    expect(clocks.chips).toEqual([
      { component: 'chip', setting: 'crystal', state: 'running', hz: 16e6, source: 'x' },
    ]);
    const run = runCircuit(circuit);
    expect(run.until(0.01).at(-1)?.digital?.chip?.clockHz).toBe(16e6);

    const watch = [
      { id: 'x', def: 'watch-crystal', pins: { '1': 'x1', '2': 'x2' } },
      ...crystal16.slice(1),
    ];
    const slow = netCircuit(
      uno({ clock: 'crystal', pins: { '9': 'x1', '10': 'x2' }, extra: watch }),
    );
    expect(
      analyseClocks(slow, builtInDefinitions, deriveNetlist(slow, builtInDefinitions)).chips[0]
        ?.state,
    ).toBe('outOfRange');
  });

  it('a supply above 6 V is a Fault, and so is a reversed one', () => {
    const over = runCircuit(netCircuit(uno().map((p) => (p.id === 'bat' ? battery(9) : p))));
    over.until(0.01);
    expect(over.faults().some((f) => f.components.includes('chip'))).toBe(true);
    const reversed = netCircuit(
      uno().map((p) =>
        p.id === 'bat' ? { ...battery(), pins: { positive: 'gnd', negative: 'vcc' } } : p,
      ),
    );
    const run = runCircuit(reversed);
    run.until(0.01);
    expect(run.faults().some((f) => f.components.includes('chip'))).toBe(true);
  });
});

describe('ATtiny85 (#269)', () => {
  const tiny = attiny85Chip.board!;
  const compile = (source: string) =>
    compileProgram([{ name: 'main.cpp', text: source }], boardCompileOptions(tiny));

  it('has PWM on 0, 1 and 4 and the ADC on 2, 3 and 4 only, and RESET on Pin 1', () => {
    expect(tiny.io.filter((p) => p.pwm).map((p) => p.number)).toEqual([0, 1, 4]);
    expect(tiny.io.filter((p) => p.adc !== undefined).map((p) => p.number)).toEqual([2, 3, 4]);
    expect(tiny.uarts).toEqual([]);
    expect(tiny.bareChip?.reset).toBe('1');
  });

  it('takes TinyWireM for I2C, but not Wire or SPI, which it has no hardware for', () => {
    expect(
      compile('#include <TinyWireM.h>\nvoid setup() { TinyWireM.begin(); }\nvoid loop() {}').ok,
    ).toBe(true);
    const wire = compile('#include <Wire.h>\nvoid setup() {}\nvoid loop() {}');
    expect(wire.ok).toBe(false);
    if (!wire.ok) expect(wire.errors[0]?.code).toBe('libraryNotOnChip');
    const spi = compile('#include <SPI.h>\nvoid setup() {}\nvoid loop() {}');
    expect(spi.ok).toBe(false);
  });

  it('TinyWireM is only on the ATtiny85', () => {
    const uno = compileProgram(
      [{ name: 'main.cpp', text: '#include <TinyWireM.h>\nvoid setup() {}\nvoid loop() {}' }],
      boardCompileOptions(atmega328pChip.board),
    );
    expect(uno.ok).toBe(false);
    if (!uno.ok) expect(uno.errors[0]?.code).toBe('libraryNotOnChip');
  });

  it('blinks an LED on pin 0 (Pin 5)', () => {
    const parts: NetPart[] = [
      battery(),
      {
        id: 'chip',
        def: 'attiny85-chip',
        pins: { '8': 'vcc', '4': 'gnd', '5': 'd0' },
        program: `void setup() { pinMode(0, OUTPUT); }
void loop() { digitalWrite(0, HIGH); delay(100); digitalWrite(0, LOW); delay(100); }`,
      },
      { id: 'r', def: 'resistor', pins: { '1': 'd0', '2': 'led' }, settings: { resistance: 330 } },
      { id: 'led', def: 'led', pins: { anode: 'led', cathode: 'gnd' } },
    ];
    expect(blinks(parts)).toBe(true);
  });
});
