import { describe, expect, it } from 'vitest';
import {
  ldr,
  oledScreen,
  PI_BOOT_TIME,
  piBoard,
  servo,
  ultrasonicSensor,
  type ComponentDefinition,
} from '../model';
import { frameFromBase64 } from './devices';
import type { DigitalMessage } from './digital';
import { REPL_GREETING } from './python';
import { C, R } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * The Pi-style board's buses, screens and gpiozero devices (#227) with real
 * Components: smbus2 on the I2C bus, luma on the OLED screen, RPLCD with
 * nothing wired, and the distance sensor, servo, light sensor and rotary
 * encoder on its GPIO Pins.
 */

const GROUNDS = Object.fromEntries(
  ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
);

const pi = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'pi',
  definition: piBoard,
  pins: { ...GROUNDS, '3V3': '3v3', '5V': '5v', ...pins },
  program,
});

/** What the Program printed, not the REPL that starts once it ends (ADR-0083). */
const serialText = (messages: readonly DigitalMessage[]) =>
  messages
    .map((m) => (m.type === 'serial' ? m.text : ''))
    .join('')
    .split(REPL_GREETING)[0]!;

function run(
  parts: readonly Part[],
  seconds: number,
  extra: Parameters<typeof partsNetlist>[1] = [],
) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  sim.advance(PI_BOOT_TIME + seconds);
  expect(sim.result.status).toBe('ok');
  return { sim, messages: sim.takeMessages().messages };
}

/** A test-only I2C device: 256 registers at `address` (as in tests/unit/buses.test.ts). */
const registers = (address: number): ComponentDefinition => ({
  id: `test-i2c-${address}`,
  nameKey: 'component.oled.name',
  descriptionKey: 'component.oled.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'oledScreen' },
  pins: [
    { id: 'gnd', name: 'GND', nameKey: 'pin.ground', offset: { x: 0, z: 0 } },
    { id: 'vcc', name: 'VCC', nameKey: 'pin.supply', offset: { x: 1, z: 0 } },
    { id: 'scl', name: 'SCL', nameKey: 'pin.i2c.scl', offset: { x: 2, z: 0 } },
    { id: 'sda', name: 'SDA', nameKey: 'pin.i2c.sda', offset: { x: 3, z: 0 } },
  ],
  settings: {},
  electrical: [
    { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: 10_000 },
    {
      id: 'chip',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: {},
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address, device: 0 },
    },
  ],
  referencePin: 'gnd',
});

const I2C_PINS = { GPIO2: 'sda', GPIO3: 'scl' };
const PULLUPS = [R('psda', '3v3', 'sda', 4700), R('pscl', '3v3', 'scl', 4700)];

describe('I2C on the Pi-style board (#227)', () => {
  it('smbus2 writes a register over GPIO 2 and 3 and reads it back from the device', () => {
    const program = `from smbus2 import SMBus
with SMBus(1) as bus:
    bus.write_byte_data(0x48, 0x05, 0x2A)
    print(bus.read_byte_data(0x48, 0x05))
    try:
        bus.read_byte_data(0x49, 0)
    except OSError as e:
        print('errno', e.args[0])
`;
    const { messages } = run(
      [
        pi(program, I2C_PINS),
        {
          id: 'T',
          definition: registers(0x48),
          pins: { gnd: '0', vcc: '3v3', sda: 'sda', scl: 'scl' },
        },
      ],
      0.1,
      PULLUPS,
    );
    expect(serialText(messages)).toBe('42\nerrno 121\n');
  });

  it('luma draws on the OLED screen: a canvas with text shows when the with block ends', () => {
    const program = `from luma.core.interface.serial import i2c
from luma.core.render import canvas
from luma.oled.device import ssd1306
device = ssd1306(i2c(port=1, address=0x3C))
with canvas(device) as draw:
    draw.rectangle(device.bounding_box, outline="white")
    draw.text((10, 10), "Hi", fill="white")
`;
    const { messages } = run(
      [
        pi(program, I2C_PINS),
        { id: 'S', definition: oledScreen, pins: { gnd: '0', vcc: '3v3', sda: 'sda', scl: 'scl' } },
      ],
      0.1,
    );
    const screens = messages.filter((m) => m.type === 'screen' && m.component === 'S');
    const last = screens.at(-1);
    if (last?.type !== 'screen') throw new Error('no screen message');
    expect(last.on).toBe(true);
    expect(last.text).toBe('Hi');
    const frame = frameFromBase64(last.frame);
    const lit = (x: number, y: number) => ((frame[x + (y >> 3) * 128]! >> (y & 7)) & 1) === 1;
    // The outline's corners, and the "H" at (10, 10).
    expect(lit(0, 0) && lit(127, 0) && lit(0, 63) && lit(127, 63)).toBe(true);
    expect(lit(10, 10)).toBe(true);
    expect(lit(64, 32)).toBe(false);
  });

  it('a CharLCD with nothing at 0x27 stops with OSError 121, as smbus2 raises on a Pi', () => {
    const program = `from RPLCD.i2c import CharLCD
lcd = CharLCD('PCF8574', 0x27, cols=16, rows=2)
lcd.write_string('Hello')
`;
    const { messages } = run([pi(program, I2C_PINS)], 0.1, PULLUPS);
    const error = messages.find((m) => m.type === 'error');
    expect(error).toMatchObject({ code: 'pyOS', line: 2, data: { errno: 121 } });
  });
});

describe('gpiozero devices on the Pi-style board (#227)', () => {
  it.each([20, 50, 150])(
    'DistanceSensor reads the ultrasonic sensor at %d cm within 2 %%',
    (cm) => {
      const program = `from gpiozero import DistanceSensor
import time
sensor = DistanceSensor(echo=24, trigger=23, max_distance=2)
for i in range(3):
    print(sensor.distance)
    time.sleep(0.06)
`;
      const { messages } = run(
        [
          pi(program, { GPIO23: 'trig', GPIO24: 'echo' }),
          {
            id: 'U',
            definition: ultrasonicSensor,
            // Powered from 3.3 V so its echo is safe for the Pi's Pins.
            pins: { vcc: '3v3', gnd: '0', trig: 'trig', echo: 'echo' },
            stimuli: { distance: cm },
          },
        ],
        0.4,
      );
      const readings = serialText(messages).trim().split('\n').map(Number);
      expect(readings).toHaveLength(3);
      for (const m of readings) expect(Math.abs(m - cm / 100) / (cm / 100)).toBeLessThan(0.02);
    },
  );

  it('Servo and AngularServo move a servo with 50 Hz pulses', () => {
    const program = `from gpiozero import AngularServo
import time
s = AngularServo(17, min_angle=0, max_angle=180)
s.angle = 45
time.sleep(0.6)
s.angle = 135
`;
    const sim = new TransientSimulation(
      partsNetlist([
        pi(program, { GPIO17: 'sig' }),
        { id: 'M1', definition: servo, pins: { gnd: '0', vplus: '5v', signal: 'sig' } },
      ]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(PI_BOOT_TIME + 0.5);
    expect(Number(sim.digitalState()!['M1']!.angle)).toBeCloseTo(45, -1);
    sim.advance(PI_BOOT_TIME + 1.3);
    expect(Number(sim.digitalState()!['M1']!.angle)).toBeCloseTo(135, -1);
  });

  it('LightSensor times an LDR charging a capacitor: light in the light, none in the dark', () => {
    const program = `from gpiozero import LightSensor
sensor = LightSensor(18)
print(sensor.light_detected)
`;
    const lightAt = (lux: number) =>
      serialText(
        run(
          [
            pi(program, { GPIO18: 'ldr' }),
            { id: 'L', definition: ldr, pins: { '1': '3v3', '2': 'ldr' }, stimuli: { light: lux } },
          ],
          0.2,
          [C('cap', 'ldr', '0', 1e-6)],
        ).messages,
      );
    expect(lightAt(5000)).toBe('True\n');
    expect(lightAt(1)).toBe('False\n');
  });

  it('RotaryEncoder counts the quadrature edges it sees on its Pins', () => {
    // GPIO 5 and 6 play the encoder's A and B, wired to GPIO 20 and 21.
    const program = `from gpiozero import RotaryEncoder, LED
import time
a = LED(5, initial_value=True)
b = LED(6, initial_value=True)
enc = RotaryEncoder(20, 21, max_steps=0)
for i in range(3):
    a.off()
    time.sleep(0.002)
    b.off()
    time.sleep(0.002)
    a.on()
    time.sleep(0.002)
    b.on()
    time.sleep(0.002)
print(enc.steps)
`;
    const { messages } = run(
      [pi(program, { GPIO5: 'a', GPIO20: 'a', GPIO6: 'b', GPIO21: 'b' })],
      0.2,
    );
    expect(serialText(messages)).toBe('3\n');
  });

  it('MCP3008 reads 0 with nothing on the SPI bus (#221)', () => {
    const { messages } = run(
      [pi('from gpiozero import MCP3008\nprint(MCP3008(channel=0).value)\n')],
      0.05,
    );
    expect(serialText(messages)).toBe('0.0\n');
  });
});
