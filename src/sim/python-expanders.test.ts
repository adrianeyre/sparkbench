import { describe, expect, it } from 'vitest';
import {
  ads1115Module,
  eeprom24lc256,
  esp32Board,
  mcp23017,
  mcp4725Module,
  PI_BOOT_TIME,
  pcf8574,
  piBoard,
  picoBoard,
  type ComponentDefinition,
} from '../model';
import type { DigitalMessage } from './digital';
import { REPL_GREETING } from './python';
import { R, S, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * The #245 MicroPython drivers (ADR-0105): `pcf8574`, `mcp23017`, `ads1x15`
 * and `mcp4725` on the Pico-, ESP32- and Pi-style boards, and the 24LC256
 * through `I2C.writeto_mem` and `readfrom_mem` with `addrsize=16`.
 */

const grounds = (definition: ComponentDefinition) =>
  Object.fromEntries(
    definition.pins.filter((p) => p.nameKey === 'pin.ground').map((p) => [p.id, '0']),
  );

const board = (
  definition: ComponentDefinition,
  program: string,
  pins: Readonly<Record<string, string>>,
): Part => ({
  id: 'M',
  definition,
  pins: { ...grounds(definition), '3V3': '3v3', ...pins },
  program,
  programLanguage: 'python',
});
const pico = (program: string, pins: Readonly<Record<string, string>> = {}) =>
  board(picoBoard, program, { GP4: 'sda', GP5: 'scl', ...pins });

const PULLUPS = [R('pullSda', 'sda', '3v3', 4700), R('pullScl', 'scl', '3v3', 4700)];

const serial = (messages: readonly DigitalMessage[]) =>
  messages
    .flatMap((m) => (m.type === 'serial' && m.component === 'M' ? [m.text] : []))
    .join('')
    .split(REPL_GREETING)[0]!;
const lines = (text: string) => text.trim().split(/\r?\n/).filter(Boolean);

function run(parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1], until: number) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  sim.advance(until);
  const { messages } = sim.takeMessages();
  return {
    sim,
    errors: messages.filter((m) => m.type === 'error'),
    out: lines(serial(messages)),
    v: (node: string) => sim.values().nodeVoltages[node] ?? 0,
  };
}

const pcf = (pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'P',
  definition: pcf8574,
  pins: { vcc: '3v3', gnd: '0', sda: 'sda', scl: 'scl', a0: '0', a1: '0', a2: '0', ...pins },
});

describe('pcf8574 (#245)', () => {
  const program = `from machine import I2C, Pin
import pcf8574
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
pcf = pcf8574.PCF8574(i2c, 0x20)
print(pcf.check())
pcf.port = 0xFF
pcf.pin(0, 0)
print(pcf.pin(7))
pcf.toggle(1)
print(hex(pcf.port))
`;

  it('writes the port, reads a Pin held low and toggles', () => {
    const x = run(
      [pico(program), pcf({ p0: 'led', p7: '0' })],
      [...PULLUPS, R('led', '3v3', 'led', 1000)],
      0.2,
    );
    expect(x.errors).toEqual([]);
    expect(x.out).toEqual(['True', '0', '0x7c']);
    expect(x.v('led')).toBeLessThan(0.3);
  });

  it('check() raises OSError at an address nothing answers', () => {
    const x = run([pico(program), pcf({ a2: '3v3' })], PULLUPS, 0.2);
    expect(x.errors[0]).toMatchObject({ code: 'pyOS' });
  });
});

describe('mcp23017 (#245)', () => {
  const program = `from machine import I2C, Pin
import mcp23017
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
mcp = mcp23017.MCP23017(i2c, 0x20)
mcp.pin(0, mode=0, value=1)
mcp[8].input(pull=1)
print(mcp[8].value())
mcp.porta.mode = 0x00
mcp.porta.gpio = 0x05
print(hex(mcp.porta.output_latch))
mcp.pin(9, mode=1, pullup=True, interrupt_enable=1)
print(mcp.interrupt_triggered_gpio(1))
`;

  it('sets direction, pull-ups and outputs Pin by Pin and port by port', () => {
    const x = run(
      [
        pico(program),
        {
          id: 'X',
          definition: mcp23017,
          pins: {
            vcc: '3v3',
            gnd: '0',
            sda: 'sda',
            scl: 'scl',
            a0: '0',
            a1: '0',
            a2: '0',
            reset: '3v3',
            gpa0: 'a0',
            gpa2: 'a2',
          },
        },
      ],
      [...PULLUPS, R('l0', 'a0', '0', 1000), R('l2', 'a2', '0', 1000)],
      0.3,
    );
    expect(x.errors).toEqual([]);
    expect(x.out).toEqual(['True', '0x5', '0']);
    expect(x.v('a0')).toBeGreaterThan(3);
    expect(x.v('a2')).toBeGreaterThan(3);
  });
});

describe('ads1x15 (#245)', () => {
  const program = `from machine import I2C, Pin
from ads1x15 import ADS1115
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
adc = ADS1115(i2c, 0x48, 1)
raw = adc.read(4, 0)
print(raw)
print(round(adc.raw_to_v(raw), 3))
print(round(adc.raw_to_v(adc.read(4, 0, 1)), 3))
`;

  it('reads single-ended and differential at ±4.096 V', () => {
    const x = run(
      [
        pico(program),
        {
          id: 'A',
          definition: ads1115Module,
          pins: { vcc: '3v3', gnd: '0', sda: 'sda', scl: 'scl', a0: 'in0', a1: 'in1' },
        },
      ],
      [V('in0', 'in0', '0', 1.5), V('in1', 'in1', '0', 1.0)],
      0.3,
    );
    expect(x.errors).toEqual([]);
    expect(Number(x.out[0])).toBe(Math.round((1.5 / 4.096) * 32768));
    expect(x.out.slice(1)).toEqual(['1.5', '0.5']);
  });
});

describe('mcp4725 (#245)', () => {
  it('write() sets OUT; read() gives the DAC and EEPROM codes', () => {
    const program = `from machine import I2C, Pin
import mcp4725
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
dac = mcp4725.MCP4725(i2c, mcp4725.BUS_ADDRESS[0])
print(dac.write(2048))
print(dac.read())
`;
    const x = run(
      [
        pico(program),
        {
          id: 'D',
          definition: mcp4725Module,
          pins: { vcc: '3v3', gnd: '0', sda: 'sda', scl: 'scl', out: 'out' },
        },
      ],
      [R('load', 'out', '0', 10_000)],
      0.2,
    );
    expect(x.errors).toEqual([]);
    expect(x.out).toEqual(['True', "(False, 'Off', 2048, 'Off', 0)"]);
    expect(x.v('out')).toBeCloseTo(x.v('3v3') / 2, 2);
  });
});

describe('24LC256 from Python (#245)', () => {
  const program = `from machine import I2C, Pin
import time
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
i2c.writeto_mem(0x50, 0x0100, b'Hello', addrsize=16)
time.sleep_ms(5)
print(i2c.readfrom_mem(0x50, 0x0100, 5, addrsize=16))
`;
  const rom: Part = {
    id: 'E',
    definition: eeprom24lc256,
    pins: { vcc: '3v3', gnd: '0', sda: 'sda', scl: 'scl' },
  };

  it('writes and reads back with 16-bit memory addresses', () => {
    const x = run([pico(program), rom], PULLUPS, 0.2);
    expect(x.errors).toEqual([]);
    expect(x.out).toEqual(["b'Hello'"]);
  });

  it('read back before its 5 ms write time is up, it does not answer (OSError)', () => {
    const x = run([pico(program.replace('time.sleep_ms(5)\n', '')), rom], PULLUPS, 0.2);
    expect(x.errors[0]).toMatchObject({ code: 'pyOS' });
  });
});

describe('on the ESP32- and Pi-style boards (#245)', () => {
  it('the ESP32-style board drives a PCF8574 on GPIO 21 and 22', () => {
    const program = `from machine import I2C, Pin
from pcf8574 import PCF8574
pcf = PCF8574(I2C(0, sda=Pin(21), scl=Pin(22)))
pcf.port = 0xFE
`;
    const x = run(
      [board(esp32Board, program, { D21: 'sda', D22: 'scl' }), pcf({ p0: 'led' })],
      [...PULLUPS, R('led', '3v3', 'led', 1000)],
      0.3,
    );
    expect(x.errors).toEqual([]);
    expect(x.v('led')).toBeLessThan(0.3);
  });

  it('on the Pi-style board each driver takes no bus and uses GPIO2 and GPIO3', () => {
    const program = `from ads1x15 import ADS1115
from mcp4725 import MCP4725
dac = MCP4725()
dac.write(1024)
adc = ADS1115(None, 0x48, 1)
print(round(adc.raw_to_v(adc.read(4, 0)), 2))
`;
    const x = run(
      [
        { ...board(piBoard, program, { GPIO2: 'sda', GPIO3: 'scl' }), programLanguage: undefined },
        {
          id: 'D',
          definition: mcp4725Module,
          pins: { vcc: '3v3', gnd: '0', sda: 'sda', scl: 'scl', out: 'out' },
        },
        {
          id: 'A',
          definition: ads1115Module,
          pins: { vcc: '3v3', gnd: '0', sda: 'sda', scl: 'scl', a0: 'out' },
        },
      ],
      [S('nothing', 'x', '0', false)],
      PI_BOOT_TIME + 0.5,
    );
    expect(x.errors).toEqual([]);
    expect(Number(x.out[0])).toBeCloseTo((x.v('3v3') * 1024) / 4096, 1);
  });
});
