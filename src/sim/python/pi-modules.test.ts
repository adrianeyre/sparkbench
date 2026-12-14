import { describe, expect, it } from 'vitest';
import { picoBoard, piBoard } from '../../model';
import type { HostArg, HostCall } from '../mcu';
import { noteFrequency } from './gpiozero-devices';
import { compilePython, createPythonMachine, pythonCompileOptions, type PySliceEnd } from './index';
import { FAKE_BOARD, FakePythonHost, runPython } from './testing';

/**
 * The Pi-style board's libraries (#227) against a recording host: smbus2,
 * spidev, luma's screens, RPLCD's character LCD and the gpiozero devices. The
 * whole board, with real Components, is in `src/sim/pi-board.test.ts`.
 */

/** A host with I2C devices (256 registers each), an SPI hook, `pulseIn` and edge reports. */
class FakeBusHost extends FakePythonHost {
  readonly devices = new Map<
    number,
    { writes: number[][]; registers: number[]; pointer: number }
  >();
  readonly library_: string[] = [];
  readonly printedTo: string[] = [];
  readonly spi: { device: number; data: number[] }[] = [];
  spiReply: (device: number, data: readonly number[]) => number[] = (_, d) => d.map(() => 0);
  pulse = 0;
  readonly watched = new Map<number, ((high: boolean, time: number) => void)[]>();
  private address = 0;
  private tx: number[] = [];
  private rx: number[] = [];

  addDevice(address: number): void {
    this.devices.set(address, { writes: [], registers: new Array(256).fill(0), pointer: 0 });
  }

  library(name: string, _object: number, args: readonly (number | string)[]): unknown {
    const n = (i: number) => Number(args[i] ?? 0);
    this.library_.push(`${name}(${args.join(',')})`);
    const device = this.devices.get(this.address);
    switch (name) {
      case 'TwoWire.beginTransmission':
        this.address = n(0);
        this.tx = [];
        return 0;
      case 'TwoWire.write':
        this.tx.push(n(0));
        return 1;
      case 'TwoWire.endTransmission': {
        if (!device) return 2;
        device.writes.push([...this.tx]);
        if (this.tx.length > 0) device.pointer = this.tx[0]!;
        for (const b of this.tx.slice(1)) device.registers[device.pointer++ & 0xff] = b;
        return 0;
      }
      case 'TwoWire.requestFrom': {
        const at = this.devices.get(n(0));
        if (!at) return 0;
        this.rx = Array.from({ length: n(1) }, () => at.registers[at.pointer++ & 0xff]!);
        return this.rx.length;
      }
      case 'TwoWire.read':
        return this.rx.shift() ?? -1;
      case 'Adafruit_SSD1306.begin':
        return 1;
    }
    return 0;
  }
  i2cScan(): number[] {
    return [...this.devices.keys()];
  }
  print(_object: number, text: string): void {
    this.printedTo.push(text);
  }
  spidevTransfer(_bus: number, device: number, data: readonly number[]): readonly number[] {
    this.spi.push({ device, data: [...data] });
    return this.spiReply(device, data);
  }
  call(call: HostCall, args: readonly HostArg[]): number | undefined {
    if (call.name === 'pulseIn') {
      this.calls.push(`pulseIn ${args.join(' ')}`);
      return this.pulse;
    }
    return undefined;
  }
  watchPin(pin: number, edge: (high: boolean, time: number) => void): () => void {
    this.watched.set(pin, [...(this.watched.get(pin) ?? []), edge]);
    return () =>
      this.watched.set(
        pin,
        (this.watched.get(pin) ?? []).filter((e) => e !== edge),
      );
  }
  /** Changes an input and reports the edge to anything watching it. */
  setInput(pin: number, high: boolean): void {
    this.digitalInputs.set(pin, high);
    for (const edge of this.watched.get(pin) ?? []) edge(high, 0);
  }
}

/** What a Program prints on a host, failing on a runtime error. */
function printedOn(host: FakeBusHost, source: string, seconds = 10): string {
  const { error } = runPython(source, seconds, { host });
  if (error?.type === 'error') throw new Error(error.error.message);
  return host.serial;
}

/** The runtime error a Program stops with. */
function errorOn(host: FakeBusHost, source: string) {
  const { error } = runPython(source, 10, { host });
  if (error?.type !== 'error') throw new Error('expected a runtime error');
  return error.error;
}

const CATCH = `def errno(f):
    try:
        f()
    except OSError as e:
        return e.args[0]
    except ValueError:
        return 'ValueError'
    return 'no error'
`;

describe('smbus2 (#227)', () => {
  it('writes and reads registers on the Pi’s bus 1 through the Wire library', () => {
    const host = new FakeBusHost();
    host.addDevice(0x48);
    expect(
      printedOn(
        host,
        `from smbus2 import SMBus
bus = SMBus(1)
bus.write_byte_data(0x48, 0x01, 0x60)
print(bus.read_byte_data(0x48, 0x01))
bus.write_i2c_block_data(0x48, 0x10, [1, 2, 3])
print(bus.read_i2c_block_data(0x48, 0x10, 3))
bus.write_word_data(0x48, 0x20, 0x1234)
print(hex(bus.read_word_data(0x48, 0x20)))
bus.write_byte(0x48, 0x10)
print(bus.read_byte(0x48))
bus.close()`,
      ),
    ).toBe('96\n[1, 2, 3]\n0x1234\n1\n');
    expect(host.devices.get(0x48)!.writes[0]).toEqual([0x01, 0x60]);
    expect(host.library_).toContain('TwoWire.begin()');
  });

  it('nobody at the address is OSError 121, bus 0 is OSError 2, a closed bus OSError 9', () => {
    const host = new FakeBusHost();
    expect(
      printedOn(
        host,
        `${CATCH}import smbus
bus = smbus.SMBus(1)
def absent():
    bus.read_byte_data(0x27, 0)
def bus0():
    smbus.SMBus(0)
def closed():
    b = smbus.SMBus(1)
    b.close()
    b.write_byte(0x27, 1)
def too_long():
    bus.write_i2c_block_data(0x27, 0, list(range(33)))
print(errno(absent), errno(bus0), errno(closed), errno(too_long))`,
      ),
    ).toBe('121 2 9 ValueError\n');
  });

  it('an uncaught OSError names its errno', () => {
    const error = errorOn(
      new FakeBusHost(),
      'from smbus2 import SMBus\nSMBus(1).write_byte(0x10, 1)\n',
    );
    expect(error).toMatchObject({ code: 'pyOS', line: 2, data: { errno: 121 } });
  });
});

describe('spidev (#227)', () => {
  it('xfer2 sends one transaction on CE0 or CE1 and returns what MISO gave back', () => {
    const host = new FakeBusHost();
    host.spiReply = (device, data) => data.map((b) => (b + device) & 0xff);
    expect(
      printedOn(
        host,
        `import spidev
spi = spidev.SpiDev()
spi.open(0, 0)
spi.max_speed_hz = 1000000
spi.mode = 1
print(spi.xfer2([1, 2, 3]), spi.xfer([9]), spi.readbytes(2), spi.max_speed_hz, spi.mode)
spi.writebytes([0xAA])
spi.close()
spi.open(0, 1)
print(spi.xfer2([1]))`,
      ),
    ).toBe('[1, 2, 3] [9] [0, 0] 1000000 1\n[2]\n');
    expect(host.spi.map((t) => [t.device, t.data])).toEqual([
      [0, [1, 2, 3]],
      [0, [9]],
      [0, [0, 0]],
      [0, [0xaa]],
      [1, [1]],
    ]);
  });

  it('with no SPI device (until #221) every byte read back is 0x00', () => {
    expect(
      printedOn(
        new FakeBusHost(),
        `from spidev import SpiDev
with SpiDev(0, 0) as spi:
    print(spi.xfer2([0xFF, 0x12]))`,
      ),
    ).toBe('[0, 0]\n');
    // A host without the SPI hook reads the same.
    const { host, error } = runPython(
      'import spidev\ns = spidev.SpiDev()\ns.open(0, 0)\nprint(s.readbytes(3))',
      1,
      { host: new FakePythonHost() },
    );
    expect(error).toBeUndefined();
    expect(host.serial).toBe('[0, 0, 0]\n');
  });

  it('only /dev/spidev0.0 and 0.1 open; a closed device and a bad mode are errors', () => {
    expect(
      printedOn(
        new FakeBusHost(),
        `${CATCH}import spidev
s = spidev.SpiDev()
def bus1():
    s.open(1, 0)
def ce2():
    s.open(0, 2)
def closed():
    s.xfer2([1])
def mode():
    s.mode = 4
print(errno(bus1), errno(ce2), errno(closed), errno(mode))`,
      ),
    ).toBe('2 2 9 ValueError\n');
  });
});

describe('luma screens (#227)', () => {
  const HELLO = `from luma.core.interface.serial import i2c
from luma.core.render import canvas
from luma.oled.device import ssd1306
device = ssd1306(i2c(port=1, address=0x3C))
print(device.width, device.height, device.size, device.mode, device.bounding_box)
with canvas(device) as draw:
    draw.rectangle(device.bounding_box, outline="white", fill="black")
    draw.text((10, 10), "Hi", fill="white")
    draw.line((0, 0, 127, 63), fill=1)
    draw.point((5, 5), fill="white")
    draw.ellipse((40, 20, 60, 40), outline="white")
`;

  it('canvas draws on the OLED through the SSD1306 library and shows it when the with block ends', () => {
    const host = new FakeBusHost();
    host.addDevice(0x3c);
    expect(printedOn(host, HELLO)).toBe('128 64 (128, 64) 1 (0, 0, 127, 63)\n');
    const calls = host.library_.filter((c) => c.startsWith('Adafruit_SSD1306.'));
    expect(calls.slice(0, 2)).toEqual([
      'Adafruit_SSD1306.new(128,64)',
      'Adafruit_SSD1306.begin(2,60)',
    ]);
    // A fresh image, then the drawing, then display().
    const fresh = calls.indexOf('Adafruit_SSD1306.fillScreen(0)');
    expect(fresh).toBeGreaterThan(0);
    expect(calls).toContain('Adafruit_SSD1306.fillRect(0,0,128,64,0)');
    expect(calls).toContain('Adafruit_SSD1306.drawRect(0,0,128,64,1)');
    expect(calls).toContain('Adafruit_SSD1306.setCursor(10,10)');
    expect(calls).toContain('Adafruit_SSD1306.drawLine(0,0,127,63,1)');
    expect(calls).toContain('Adafruit_SSD1306.drawPixel(5,5,1)');
    expect(
      calls.filter((c) => c.startsWith('Adafruit_SSD1306.drawFastHLine')).length,
    ).toBeGreaterThan(20);
    expect(calls.at(-1)).toBe('Adafruit_SSD1306.display()');
    expect(host.printedTo).toEqual(['Hi']);
  });

  it('sh1106 is accepted too; show(), hide() and contrast() send SSD1306 commands', () => {
    const host = new FakeBusHost();
    host.addDevice(0x3d);
    printedOn(
      host,
      `from luma.core.interface.serial import i2c
from luma.oled.device import sh1106
device = sh1106(i2c(port=1, address=0x3D))
device.hide()
device.show()
device.contrast(128)
device.clear()`,
    );
    expect(host.devices.get(0x3d)!.writes).toEqual([
      [0x00, 0xae],
      [0x00, 0xaf],
      [0x00, 0x81, 128],
    ]);
    expect(host.library_.at(-1)).toBe('Adafruit_SSD1306.display()');
  });

  it('with no screen at the address the device raises OSError 121; nothing is drawn after an exception', () => {
    const host = new FakeBusHost();
    expect(printedOn(host, `${CATCH}import luma.oled.device as d\nprint(errno(d.ssd1306))`)).toBe(
      '121\n',
    );
    const drawn = new FakeBusHost();
    drawn.addDevice(0x3c);
    const error = errorOn(
      drawn,
      `from luma.core.render import canvas
from luma.oled.device import ssd1306
device = ssd1306()
with canvas(device) as draw:
    draw.text((0, 0), "x")
    draw.text((0, 0), 5)`,
    );
    expect(error).toMatchObject({ code: 'pyType', line: 6 });
    expect(drawn.library_).not.toContain('Adafruit_SSD1306.display()');
  });

  it('colours, polygons, wide lines and text sizes follow Pillow', () => {
    const host = new FakeBusHost();
    host.addDevice(0x3c);
    expect(
      printedOn(
        host,
        `from luma.core.render import canvas
from luma.oled.device import ssd1306
device = ssd1306()
with canvas(device, background="black") as draw:
    draw.polygon([(0, 0), (10, 0), (5, 8)], fill="#fff", outline=(255, 255, 255))
    draw.line([(0, 20), (30, 20)], fill="white", width=3)
    print(draw.textlength("Hello"), draw.textbbox((2, 3), "Hi"))
try:
    with canvas(device) as draw:
        draw.point((1, 1), fill="no-such-colour")
except ValueError as e:
    print('ValueError')`,
      ),
    ).toBe('30.0 (2, 3, 14, 11)\nValueError\n');
    const lines = host.library_.filter((c) => c.startsWith('Adafruit_SSD1306.drawLine(0,'));
    expect(lines).toEqual(
      expect.arrayContaining([
        'Adafruit_SSD1306.drawLine(0,19,30,19,1)',
        'Adafruit_SSD1306.drawLine(0,20,30,20,1)',
        'Adafruit_SSD1306.drawLine(0,21,30,21,1)',
      ]),
    );
  });

  it('a colour TFT (st7735, ili9341) on spi sends its commands and RGB565 pixels over SPI', () => {
    const host = new FakeBusHost();
    printedOn(
      host,
      `from luma.core.interface.serial import spi
from luma.core.render import canvas
from luma.lcd.device import st7735
device = st7735(spi(port=0, device=0, gpio_DC=24, gpio_RST=25))
print(device.width, device.height, device.mode)
with canvas(device) as draw:
    draw.rectangle((0, 0, 9, 9), fill="red")
    draw.text((20, 20), "Hi", fill="blue")`,
    );
    expect(host.serial).toBe('160 128 RGB\n');
    const sent = host.spi.flatMap((t) => t.data);
    // Display on, then the memory write command and 160 × 128 pixels of 2 bytes.
    expect(host.spi.some((t) => t.data.length === 1 && t.data[0] === 0x29)).toBe(true);
    const ramWrite = host.spi.findIndex((t) => t.data.length === 1 && t.data[0] === 0x2c);
    const pixels = host.spi.slice(ramWrite + 1).flatMap((t) => t.data);
    expect(pixels).toHaveLength(160 * 128 * 2);
    // Red is 0xF800 in RGB565.
    expect(pixels.slice(0, 2)).toEqual([0xf8, 0x00]);
    expect(sent.length).toBeGreaterThan(160 * 128 * 2);
    // DC (GPIO 24) low for commands and high for data.
    expect(host.calls.some((c) => c.startsWith('digitalWrite 24 HIGH'))).toBe(true);
    expect(host.calls.some((c) => c.startsWith('digitalWrite 24 LOW'))).toBe(true);
    // The TFTs come with SPI only.
    expect(
      printedOn(
        new FakeBusHost(),
        `${CATCH}from luma.lcd.device import ili9341\nfrom luma.core.interface.serial import i2c\ntry:\n    ili9341(i2c())\nexcept TypeError:\n    print('TypeError')`,
      ),
    ).toBe('TypeError\n');
  });
});

/** The bytes an HD44780 received in 4-bit mode, from the PCF8574 writes: [RS, byte] pairs. */
function lcdBytes(writes: readonly (readonly number[])[]): [number, number][] {
  // Each nibble is latched as E (0x04) falls.
  const nibbles: [number, number][] = [];
  let previous = 0;
  for (const [b = 0] of writes) {
    if (previous & 0x04 && !(b & 0x04)) nibbles.push([b & 0x01, b >> 4]);
    previous = b;
  }
  // The wake-up sends four lone nibbles (0x3, 0x3, 0x3, 0x2) before whole bytes.
  const bytes: [number, number][] = [];
  for (let i = 4; i + 1 < nibbles.length; i += 2)
    bytes.push([nibbles[i]![0], (nibbles[i]![1] << 4) | nibbles[i + 1]![1]]);
  return bytes;
}

describe('RPLCD CharLCD (#227)', () => {
  it('writes PCF8574 bytes for the HD44780: commands, then the text with RS high', () => {
    const host = new FakeBusHost();
    host.addDevice(0x27);
    expect(
      printedOn(
        host,
        `from RPLCD.i2c import CharLCD
lcd = CharLCD('PCF8574', 0x27, cols=16, rows=2)
lcd.write_string('Hi')
print(lcd.cursor_pos)
lcd.cursor_pos = (1, 3)
lcd.write_string('!')
lcd.backlight_enabled = False
print(lcd.backlight_enabled, lcd.cursor_pos)
lcd.home()
lcd.clear()`,
      ),
    ).toBe('(0, 2)\nFalse (1, 4)\n');
    const writes = host.devices.get(0x27)!.writes;
    const bytes = lcdBytes(writes);
    // 4-bit, 2 lines; display on; clear; entry mode.
    expect(bytes.slice(0, 4)).toEqual([
      [0, 0x28],
      [0, 0x0c],
      [0, 0x01],
      [0, 0x06],
    ]);
    expect(bytes.slice(4, 6)).toEqual([
      [1, 'H'.charCodeAt(0)],
      [1, 'i'.charCodeAt(0)],
    ]);
    // Row 1, column 3 is display address 0x43.
    expect(bytes[6]).toEqual([0, 0x80 | 0x43]);
    expect(bytes[7]).toEqual([1, '!'.charCodeAt(0)]);
    // The backlight bit (0x08) is on until it is turned off.
    expect(writes[0]![0]! & 0x08).toBe(0x08);
    expect(writes.at(-1)![0]! & 0x08).toBe(0);
  });

  it('long text wraps to the next row, and nothing at the address is OSError 121', () => {
    const host = new FakeBusHost();
    host.addDevice(0x27);
    expect(
      printedOn(
        host,
        `from RPLCD.i2c import CharLCD
lcd = CharLCD('PCF8574', 0x27, cols=16, rows=2)
lcd.write_string('0123456789abcdefXY')
print(lcd.cursor_pos)`,
      ),
    ).toBe('(1, 2)\n');
    const error = errorOn(
      new FakeBusHost(),
      "from RPLCD.i2c import CharLCD\nlcd = CharLCD('PCF8574', 0x27, cols=16, rows=2)\n",
    );
    expect(error).toMatchObject({ code: 'pyOS', line: 2, data: { errno: 121 } });
  });
});

describe('gpiozero devices (#227)', () => {
  it('DistanceSensor pulses Trig for 10 µs and times the echo: metres, capped at max_distance', () => {
    const host = new FakeBusHost();
    // 2 × 0.5 m at 343.26 m/s.
    host.pulse = 2913.2;
    expect(
      printedOn(
        host,
        `from gpiozero import DistanceSensor
sensor = DistanceSensor(echo=24, trigger=23, max_distance=2)
print(round(sensor.distance, 3), round(sensor.value, 3), sensor.max_distance, sensor.in_range)`,
      ),
    ).toBe('0.5 0.25 2.0 False\n');
    const trig = host.calls.filter((c) => c.startsWith('digitalWrite 23'));
    expect(trig.slice(-2).map((c) => c.split(' ')[2])).toEqual(['HIGH', 'LOW']);
    const [high, low] = trig.slice(-2).map((c) => Number(c.split('@')[1]));
    expect(low! - high!).toBeCloseTo(10e-6, 7);
    expect(host.calls).toContain('pulseIn 24 1 40000');
    // No echo before the time-out: as far as it measures.
    expect(
      printedOn(
        new FakeBusHost(),
        'from gpiozero import DistanceSensor\nprint(DistanceSensor(24, 23).distance)',
      ),
    ).toBe('1.0\n');
  });

  it('MotionSensor and LineSensor read their Pins; wait_for_… times out with False', () => {
    const host = new FakeBusHost();
    host.digitalInputs.set(4, true);
    host.digitalInputs.set(5, false);
    expect(
      printedOn(
        host,
        `from gpiozero import MotionSensor, LineSensor
pir = MotionSensor(4)
line = LineSensor(5)
print(pir.motion_detected, pir.value, line.line_detected, line.value)
print(pir.wait_for_no_motion(timeout=0.01), line.wait_for_line(timeout=0.01))`,
      ),
    ).toBe('True 1.0 True 0.0\nFalse True\n');
  });

  it('LightSensor times the capacitor charging: quick in the light, never in the dark', () => {
    const lit = new FakeBusHost();
    lit.digitalInputs.set(18, true);
    expect(
      printedOn(
        lit,
        'from gpiozero import LightSensor\ns = LightSensor(18)\nprint(s.value, s.light_detected)',
      ),
    ).toBe('1.0 True\n');
    // Discharges the capacitor through the Pin first, then lets it charge.
    expect(lit.calls.some((c) => c.startsWith('pinMode 18 output'))).toBe(true);
    expect(lit.calls.some((c) => c.startsWith('pinMode 18 input'))).toBe(true);
    const dark = new FakeBusHost();
    expect(
      printedOn(
        dark,
        'from gpiozero import LightSensor\ns = LightSensor(18)\nprint(s.value, s.light_detected, s.wait_for_light(timeout=0.05))',
      ),
    ).toBe('0.0 False False\n');
  });

  it('Servo sends 50 Hz pulses: 1 ms at min, 1.5 ms at mid, 2 ms at max, none when detached', () => {
    const host = new FakeBusHost();
    printedOn(
      host,
      `from gpiozero import Servo, AngularServo
s = Servo(17)
s.max()
s.min()
s.value = None
a = AngularServo(18, min_angle=0, max_angle=180)
a.angle = 90
print(a.angle, a.value, s.is_active)`,
    );
    expect(host.serial).toBe('90.0 0.0 False\n');
    const pwm = host.calls
      .filter((c) => c.startsWith('pwm 17'))
      .map((c) => c.split(' ').slice(2, 4));
    expect(pwm).toEqual([
      ['0.0750', '50'],
      ['0.1000', '50'],
      ['0.0500', '50'],
      ['0.0000', '50'],
    ]);
    expect(host.calls.filter((c) => c.startsWith('pwm 18')).at(-1)).toContain('0.0750 50');
  });

  it('RGBLED sets each colour as a duty cycle; Buzzer turns on, off and beeps', () => {
    const host = new FakeBusHost();
    printedOn(
      host,
      `from gpiozero import RGBLED, Buzzer
led = RGBLED(red=9, green=10, blue=11)
led.color = (1, 0, 0.5)
led.green = 0.25
print(led.color, led.red, led.is_lit)
led.toggle()
print(led.value)
b = Buzzer(4)
b.on()
print(b.is_active)
b.beep(0.1, 0.3)`,
    );
    expect(host.serial).toBe('(1.0, 0.25, 0.5) 1.0 True\n(0.0, 0.75, 0.5)\nTrue\n');
    expect(host.calls.filter((c) => c.startsWith('pwm 9')).at(-1)).toContain('pwm 9 0.0000');
    expect(host.calls.filter((c) => c.startsWith('pwm 4')).at(-1)).toContain('pwm 4 0.2500 2.5');
  });

  it('TonalBuzzer plays notes and frequencies as a 50 % square wave, within its octaves', () => {
    expect(noteFrequency('A4')).toBe(440);
    expect(noteFrequency('C4')).toBeCloseTo(261.63, 2);
    expect(noteFrequency('Bb3')).toBeCloseTo(233.08, 2);
    expect(noteFrequency('H2')).toBeNull();
    const host = new FakeBusHost();
    expect(
      printedOn(
        host,
        `from gpiozero import TonalBuzzer
b = TonalBuzzer(12)
b.play("A4")
print(b.tone, b.is_active, b.value)
b.play(880)
print(b.value)
try:
    b.play(2000)
except ValueError:
    print('out of range')
b.stop()
print(b.tone, b.is_active)`,
      ),
    ).toBe('440.0 True 0.0\n1.0\nout of range\nNone False\n');
    const pwm = host.calls.filter((c) => c.startsWith('pwm 12'));
    expect(pwm.map((c) => c.split(' ').slice(2, 4))).toEqual([
      ['0.0000', '1'],
      ['0.5000', '440'],
      ['0.5000', '880'],
      ['0.0000', '1'],
    ]);
  });

  it('RotaryEncoder decodes quadrature from each edge: a detent clockwise is +1 step', () => {
    const host = new FakeBusHost();
    host.digitalInputs.set(20, true);
    host.digitalInputs.set(21, true);
    const compiled = compilePython(
      `from gpiozero import RotaryEncoder
import time
enc = RotaryEncoder(20, 21, max_steps=2)
time.sleep(1)
print(enc.steps, enc.value)
`,
    );
    if (!compiled.ok) throw new Error('compile');
    const machine = createPythonMachine(compiled.program, host, FAKE_BOARD, ['gpiozero', 'time']);
    let end: PySliceEnd = machine.run(0);
    // Three detents clockwise (A falls first), then one back.
    const turn = (clockwise: boolean) => {
      const [first, second] = clockwise ? [20, 21] : [21, 20];
      host.setInput(first, false);
      host.setInput(second, false);
      host.setInput(first, true);
      host.setInput(second, true);
    };
    turn(true);
    turn(true);
    turn(true);
    turn(false);
    while (end.type === 'delay' || end.type === 'budget') end = machine.run(end.resumeAt);
    // Three clockwise clamp at max_steps = 2; one back leaves 1.
    expect(host.serial).toBe('1 0.5\n');
  });

  it('MCP3008 reads a channel over SPI: start bit, single-ended channel, 10 bits back', () => {
    const host = new FakeBusHost();
    host.spiReply = (_, data) => (data[1] === (0x80 | (5 << 4)) ? [0, 0x02, 0x00] : [0, 0, 0]);
    expect(
      printedOn(
        host,
        `from gpiozero import MCP3008
pot = MCP3008(channel=5)
print(pot.raw_value, round(pot.value, 3), round(pot.voltage, 2))
print(MCP3008(0).value)`,
      ),
    ).toBe('512 0.5 1.65\n0.0\n');
    expect(host.spi[0]).toEqual({ device: 0, data: [0x01, 0xd0, 0x00] });
  });

  it('when_pressed and other callbacks are not there yet (#225): setting one is an error', () => {
    const error = errorOn(
      new FakeBusHost(),
      'from gpiozero import MotionSensor\ndef moved():\n    pass\npir = MotionSensor(4)\npir.when_motion = moved\n',
    );
    expect(error).toMatchObject({ code: 'pyAttribute', line: 5 });
  });
});

describe('a board with no analog inputs (#227)', () => {
  it('reading machine.ADC on the Pi-style board is an error before the Run that points to an ADC', () => {
    const options = pythonCompileOptions(piBoard.board);
    const first = (source: string) => {
      const result = compilePython(source, options);
      return result.ok ? null : result.errors[0]!;
    };
    expect(first('from machine import Pin, ADC\npot = ADC(26)\n')).toMatchObject({
      code: 'noAnalogInputs',
      line: 1,
    });
    expect(first('import time\nimport machine\nprint(machine.ADC(0).read_u16())\n')).toMatchObject({
      code: 'noAnalogInputs',
      line: 2,
    });
    // Without an ADC read, machine is just a module the Pi doesn't have.
    expect(first('import machine\n')).toMatchObject({ code: 'unknownModule' });
    expect(first('from gpiozero import MCP3008\nfrom luma.core.render import canvas\n')).toBeNull();
    // The Pico-style board has its ADC.
    expect(
      compilePython('from machine import ADC\n', pythonCompileOptions(picoBoard.board)).ok,
    ).toBe(true);
  });

  it('machine.ADC is an error that points to an ADC chip', () => {
    const compiled = compilePython('from machine import ADC\nADC(0).read_u16()\n');
    if (!compiled.ok) throw new Error('compile');
    const machine = createPythonMachine(
      compiled.program,
      new FakeBusHost(),
      { ...FAKE_BOARD, adcBits: 0, analog: () => false },
      ['machine'],
    );
    const end = machine.run(0);
    expect(end).toMatchObject({ type: 'error', error: { code: 'noAnalogInputs', line: 2 } });
  });
});
