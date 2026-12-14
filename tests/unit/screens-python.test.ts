import { describe, expect, it } from 'vitest';
import {
  epaper29,
  frameColours,
  ht16k33Alphanumeric,
  lcd1602,
  lcd1602I2c,
  ledRing12,
  max7219Matrix,
  nokia5110,
  oledSh1106,
  oledSpi,
  picoBoard,
  tftIli9341,
  tftSt7735,
  tm1637Display,
  ultrasonicSensor,
  type ComponentDefinition,
  type ScreenFrame,
} from '../../src/model';
import type { DigitalMessage } from '../../src/sim/digital';
import { REPL_GREETING } from '../../src/sim/python';
import { R, V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation } from '../../src/sim/transient';

/**
 * The screens and displays from MicroPython on the Pico-style board (#221,
 * #229–#233, #254): `machine.SPI`, `framebuf` and each display module, against
 * the real Component definitions. Each module draws through the same library
 * as C, so the frames are checked the same way.
 */

const GROUNDS = Object.fromEntries(
  ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
);

const pico = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'M',
  definition: picoBoard,
  pins: { ...GROUNDS, '3V3': 'M:3v3', ...pins },
  program,
  programLanguage: 'python',
});

const part = (
  definition: ComponentDefinition,
  pins: Readonly<Record<string, string>>,
  settings = {},
  stimuli?: Readonly<Record<string, number | boolean>>,
): Part => ({ id: 'S', definition, pins, settings, ...(stimuli && { stimuli }) });

/** A 5 V supply for the 5 V modules, beside the board's own 3.3 V. */
const FIVE_VOLTS = [V('five', '5v', '0', 5)];

function run(
  parts: readonly Part[],
  seconds: number,
  extra: Parameters<typeof partsNetlist>[1] = [],
) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  return sim.takeMessages().messages;
}

/** What the Program printed, not the REPL that starts once it ends (ADR-0083). */
const serial = (messages: readonly DigitalMessage[]) =>
  messages
    .flatMap((m) => (m.type === 'serial' ? [m.text] : []))
    .join('')
    .split(REPL_GREETING)[0]!;

function lastFrame(messages: readonly DigitalMessage[], component = 'S') {
  const last = messages.filter((m) => m.type === 'screen' && m.component === component).at(-1);
  return last?.type === 'screen' ? (last as ScreenFrame & { text: string }) : undefined;
}

const count = (frame: ScreenFrame | undefined, colour: number) =>
  (frameColours(frame ?? null) ?? []).filter((c) => c === colour).length;

/** SPI 0's Pins on the Pico-style board, and the usual control Pins. */
const SPI_PINS = { GP18: 'sck', GP19: 'mosi', GP16: 'miso', GP17: 'cs', GP20: 'dc', GP21: 'res' };
const SPI_SETUP = `from machine import Pin, SPI
spi = SPI(0, baudrate=4000000, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
`;

describe('machine.SPI and bytearray (#221)', () => {
  it('write_readinto and readinto exchange bytes with a device that answers (the touch controller)', () => {
    const program = `${SPI_SETUP}cs = Pin(4, Pin.OUT, value=1)
buf = bytearray(3)
cs.value(0)
spi.write_readinto(b'\\xd1\\x00\\x00', buf)
cs.value(1)
print(((buf[1] << 8) | buf[2]) >> 3)
cs.value(0)
spi.write(b'\\x91')
rest = bytearray(2)
spi.readinto(rest)
cs.value(1)
print(len(rest), ((rest[0] << 8) | rest[1]) >> 3)
`;
    const messages = run(
      [
        pico(program, { GP18: 'sck', GP19: 'mosi', GP16: 'miso', GP4: 'tcs' }),
        part(
          tftIli9341,
          { gnd: '0', vcc: 'M:3v3', tclk: 'sck', tdin: 'mosi', tdo: 'miso', tcs: 'tcs' },
          {},
          {
            touched: true,
            touchX: 1000,
            touchY: 3000,
          },
        ),
      ],
      0.2,
    );
    expect(serial(messages)).toBe('1000\n2 3000\n');
  });

  it('SoftSPI takes any three Pins', () => {
    const program = `from machine import Pin, SoftSPI
import ssd1306
spi = SoftSPI(baudrate=1000000, sck=Pin(2), mosi=Pin(3), miso=Pin(6))
oled = ssd1306.SSD1306_SPI(128, 64, spi, Pin(20), Pin(21), Pin(17))
oled.fill(0)
oled.fill_rect(0, 0, 10, 8, 1)
oled.show()
`;
    const frame = lastFrame(
      run(
        [
          pico(program, { GP2: 'sck', GP3: 'mosi', GP17: 'cs', GP20: 'dc', GP21: 'res' }),
          part(oledSpi, {
            gnd: '0',
            vcc: 'M:3v3',
            sck: 'sck',
            mosi: 'mosi',
            cs: 'cs',
            dc: 'dc',
            res: 'res',
          }),
        ],
        0.3,
      ),
    );
    expect(count(frame, frame!.palette![1]!)).toBe(80);
  });

  it('a bytearray indexes, assigns and has a length', () => {
    const program = `b = bytearray(4)
b[1] = 200
print(len(b), b[1], b[0])
c = bytearray(b'AB')
print(c[0] + c[1])
`;
    expect(serial(run([pico(program)], 0.05))).toBe('4 200 0\n131\n');
  });
});

describe('framebuf (#230)', () => {
  it('draws into the Program’s own bytearray in MONO_VLSB', () => {
    const program = `import framebuf
buf = bytearray(16 * 2)
fb = framebuf.FrameBuffer(buf, 16, 16, framebuf.MONO_VLSB)
fb.pixel(0, 0, 1)
fb.pixel(1, 9, 1)
fb.hline(0, 15, 4, 1)
print(buf[0], buf[17], buf[16], fb.pixel(1, 9))
`;
    // Pixel (1, 9) is bit 1 of byte 16 + 1; the line at y = 15 is bit 7 of bytes 16–19.
    expect(serial(run([pico(program)], 0.05))).toBe('1 130 128 1\n');
  });
});

describe('MicroPython display modules', () => {
  it('ssd1306.SSD1306_SPI draws on the 7-pin OLED', () => {
    const program = `${SPI_SETUP}import ssd1306
oled = ssd1306.SSD1306_SPI(128, 64, spi, Pin(20), Pin(21), Pin(17))
oled.fill(0)
oled.text('Hi', 0, 0)
oled.rect(10, 10, 20, 10, 1)
oled.show()
print(oled.width, oled.height)
`;
    const messages = run(
      [
        pico(program, SPI_PINS),
        part(oledSpi, {
          gnd: '0',
          vcc: 'M:3v3',
          sck: 'sck',
          mosi: 'mosi',
          cs: 'cs',
          dc: 'dc',
          res: 'res',
        }),
      ],
      0.3,
    );
    expect(serial(messages)).toBe('128 64\n');
    const frame = lastFrame(messages)!;
    expect(count(frame, frame.palette![1]!)).toBeGreaterThan(56);
  });

  it('sh1106.SH1106_I2C draws, and a missing screen raises OSError', () => {
    const program = (address: string) => `from machine import Pin, I2C
import sh1106
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
try:
    oled = sh1106.SH1106_I2C(128, 64, i2c, None, ${address})
    oled.fill(0)
    oled.fill_rect(0, 0, 4, 4, 1)
    oled.show()
    print('ok')
except OSError:
    print('no screen')
`;
    const parts = (address: string) => [
      pico(program(address), { GP4: 'sda', GP5: 'scl' }),
      part(oledSh1106, { gnd: '0', vcc: 'M:3v3', sda: 'sda', scl: 'scl' }),
    ];
    const pullups = [R('pu1', 'sda', 'M:3v3', 4700), R('pu2', 'scl', 'M:3v3', 4700)];
    const good = run(parts('0x3c'), 0.3, pullups);
    expect(serial(good)).toBe('ok\n');
    const frame = lastFrame(good)!;
    expect(count(frame, frame.palette![1]!)).toBe(16);
    expect(serial(run(parts('0x3d'), 0.3, pullups))).toBe('no screen\n');
  });

  it('pcd8544 draws on the Nokia 5110', () => {
    const program = `${SPI_SETUP}import pcd8544
lcd = pcd8544.PCD8544_FRAMEBUF(spi, Pin(17), Pin(20), Pin(21))
lcd.contrast(60)
lcd.fill(0)
lcd.fill_rect(0, 0, 10, 8, 1)
lcd.show()
`;
    const frame = lastFrame(
      run(
        [
          pico(program, SPI_PINS),
          part(nokia5110, {
            gnd: '0',
            vcc: 'M:3v3',
            light: 'M:3v3',
            sck: 'sck',
            mosi: 'mosi',
            cs: 'cs',
            dc: 'dc',
            res: 'res',
          }),
        ],
        0.3,
      ),
    );
    expect(frame?.width).toBe(84);
    expect(new Set(frameColours(frame ?? null)).size).toBe(2);
  });

  it('st7735 fills in RGB565 with color565', () => {
    const program = `${SPI_SETUP}import st7735
tft = st7735.ST7735(spi, Pin(17), Pin(20), Pin(21))
tft.fill(0)
tft.fill_rect(0, 0, 10, 10, st7735.color565(255, 0, 0))
`;
    const frame = lastFrame(
      run(
        [
          pico(program, SPI_PINS),
          part(tftSt7735, {
            gnd: '0',
            vcc: '5v',
            led: '5v',
            sck: 'sck',
            mosi: 'mosi',
            cs: 'cs',
            dc: 'dc',
            res: 'res',
          }),
        ],
        0.4,
        FIVE_VOLTS,
      ),
    );
    expect(count(frame, 0xff0000)).toBe(100);
  });

  it('ili9341.Display draws, and xpt2046.Touch reads a touch', () => {
    const program = `${SPI_SETUP}import ili9341, xpt2046
display = ili9341.Display(spi, Pin(17), Pin(20), Pin(21))
display.clear(0)
display.fill_rectangle(0, 0, 20, 10, ili9341.color565(0, 255, 0))
touch = xpt2046.Touch(spi, Pin(4))
print(touch.raw_touch())
`;
    const messages = run(
      [
        pico(program, { ...SPI_PINS, GP4: 'tcs' }),
        part(
          tftIli9341,
          {
            gnd: '0',
            vcc: '5v',
            led: '5v',
            sck: 'sck',
            mosi: 'mosi',
            miso: 'miso',
            cs: 'cs',
            dc: 'dc',
            res: 'res',
            tclk: 'sck',
            tdin: 'mosi',
            tdo: 'miso',
            tcs: 'tcs',
          },
          {},
          { touched: true, touchX: 1000, touchY: 3000 },
        ),
      ],
      0.5,
      FIVE_VOLTS,
    );
    expect(serial(messages)).toBe('(1000, 3000)\n');
    expect(count(lastFrame(messages), 0x00ff00)).toBe(200);
  });

  it('epaper.EPD_2in9: show() waits for BUSY, about 2 s', () => {
    const program = `${SPI_SETUP}import epaper, time
epd = epaper.EPD_2in9(spi, Pin(17), Pin(20), Pin(21), Pin(22))
epd.fill(0)
epd.fill_rect(0, 0, 40, 20, 1)
epd.show()
print(time.ticks_ms())
epd.sleep()
`;
    const messages = run(
      [
        pico(program, { ...SPI_PINS, GP22: 'busy' }),
        part(epaper29, {
          gnd: '0',
          vcc: 'M:3v3',
          sck: 'sck',
          mosi: 'mosi',
          cs: 'cs',
          dc: 'dc',
          res: 'res',
          busy: 'busy',
        }),
      ],
      3,
    );
    const done = Number(serial(messages).trim());
    expect(done).toBeGreaterThan(1800);
    expect(done).toBeLessThan(2600);
    const frame = lastFrame(messages)!;
    expect(count(frame, frame.palette?.[1] ?? -1)).toBeGreaterThan(0);
  });

  it('max7219.Matrix8x8 lights dots on show()', () => {
    const program = `${SPI_SETUP}import max7219
m = max7219.Matrix8x8(spi, Pin(17), 1)
m.brightness(5)
m.fill(0)
m.pixel(0, 0, 1)
m.pixel(7, 7, 1)
m.show()
`;
    const frame = lastFrame(
      run(
        [
          pico(program, SPI_PINS),
          part(max7219Matrix, { gnd: '0', vcc: '5v', sck: 'sck', mosi: 'mosi', cs: 'cs' }),
        ],
        0.3,
        FIVE_VOLTS,
      ),
    )!;
    expect(count(frame, frame.palette![2]!)).toBeGreaterThan(0);
  });

  it('tm1637 shows 12:34 with numbers()', () => {
    const program = `from machine import Pin
import tm1637
tm = tm1637.TM1637(clk=Pin(2), dio=Pin(3))
tm.numbers(12, 34)
`;
    const frame = lastFrame(
      run(
        [
          pico(program, { GP2: 'clk', GP3: 'dio' }),
          part(tm1637Display, { gnd: '0', vcc: '5v', clk: 'clk', dio: 'dio' }),
        ],
        0.3,
        FIVE_VOLTS,
      ),
    );
    expect(frame?.text).toBe('12:34');
  });

  it('ht16k33_seg shows four letters', () => {
    const program = `from machine import Pin, I2C
import ht16k33_seg
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
seg = ht16k33_seg.Seg14x4(i2c)
seg.print('COOL')
`;
    const frame = lastFrame(
      run(
        [
          pico(program, { GP4: 'sda', GP5: 'scl' }),
          part(ht16k33Alphanumeric, { gnd: '0', vcc: 'M:3v3', sda: 'sda', scl: 'scl' }),
        ],
        0.3,
        [R('pu1', 'sda', 'M:3v3', 4700), R('pu2', 'scl', 'M:3v3', 4700)],
      ),
    );
    expect(frame?.text).toBe('COOL');
  });

  it('neopixel sets each LED of a ring', () => {
    const program = `from machine import Pin
import neopixel
np = neopixel.NeoPixel(Pin(2), 12)
np.fill((0, 0, 0))
np[0] = (255, 0, 0)
np[11] = (0, 0, 255)
print(len(np), np[0])
np.write()
`;
    const messages = run(
      [pico(program, { GP2: 'din' }), part(ledRing12, { gnd: '0', vcc: '5v', din: 'din' })],
      0.2,
      FIVE_VOLTS,
    );
    expect(serial(messages)).toBe('12 (255, 0, 0)\n');
    const leds = messages.filter((m) => m.type === 'leds').at(-1);
    expect(leds?.type === 'leds' && leds.colours[0]).toBe(0xff0000);
    expect(leds?.type === 'leds' && leds.colours[11]).toBe(0x0000ff);
  });

  it('i2c_lcd.I2cLcd writes at the cursor and wraps on a new line', () => {
    const program = `from machine import Pin, I2C
from i2c_lcd import I2cLcd
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
lcd = I2cLcd(i2c, 0x27, 2, 16)
lcd.putstr('Hello\\nWorld')
`;
    const frame = lastFrame(
      run(
        [
          pico(program, { GP4: 'sda', GP5: 'scl' }),
          part(lcd1602I2c, { gnd: '0', vcc: '5v', sda: 'sda', scl: 'scl' }),
        ],
        0.3,
        [...FIVE_VOLTS, R('pu1', 'sda', 'M:3v3', 4700), R('pu2', 'scl', 'M:3v3', 4700)],
      ),
    );
    expect(frame?.text.split('\n')).toEqual(['Hello           ', 'World           ']);
  });

  it('gpio_lcd.GpioLcd writes over six wires', () => {
    const program = `from machine import Pin
from gpio_lcd import GpioLcd
lcd = GpioLcd(rs_pin=Pin(6), enable_pin=Pin(7), d4_pin=Pin(8), d5_pin=Pin(9), d6_pin=Pin(10), d7_pin=Pin(11), num_lines=2, num_columns=16)
lcd.move_to(3, 1)
lcd.putstr('Hi')
`;
    const frame = lastFrame(
      run(
        [
          pico(program, { GP6: 'rs', GP7: 'e', GP8: 'd4', GP9: 'd5', GP10: 'd6', GP11: 'd7' }),
          part(lcd1602, {
            vss: '0',
            vdd: '5v',
            v0: 'v0',
            rs: 'rs',
            rw: '0',
            e: 'e',
            d4: 'd4',
            d5: 'd5',
            d6: 'd6',
            d7: 'd7',
            a: '5v',
            k: '0',
          }),
        ],
        0.3,
        [...FIVE_VOLTS, R('contrast', 'v0', '0', 1000)],
      ),
    );
    expect(frame?.text.split('\n')[1]).toBe('   Hi           ');
  });
});

describe('math and machine.time_pulse_us (#253)', () => {
  it('math gives sin, cos, sqrt, pi and whole-number floor', () => {
    const program = `import math
print(round(math.sin(math.pi / 2), 3), round(math.cos(0), 3), math.sqrt(16.0))
print(math.floor(2.7), math.ceil(2.1), round(math.degrees(math.radians(90))))
`;
    const out = serial(run([pico(program)], 0.05));
    expect(out).toBe('1.0 1.0 4.0\n2 3 90\n');
  });

  it('time_pulse_us times the echo of an ultrasonic sensor', () => {
    const program = `from machine import Pin, time_pulse_us
import time
trig = Pin(2, Pin.OUT)
echo = Pin(3, Pin.IN)
trig.value(0)
time.sleep_us(5)
trig.value(1)
time.sleep_us(10)
trig.value(0)
us = time_pulse_us(echo, 1, 30000)
print(round(us / 58))
`;
    const out = serial(
      run(
        [
          pico(program, { GP2: 'trig', GP3: 'echo' }),
          part(
            ultrasonicSensor,
            { vcc: 'M:3v3', trig: 'trig', echo: 'echo', gnd: '0' },
            {},
            {
              distance: 50,
            },
          ),
        ],
        0.1,
      ),
    );
    expect(Number(out.trim())).toBeCloseTo(50, -1);
  });
});

describe('framebuf poly and scroll, and ili9341 blit_buffer (#230, #231)', () => {
  const OLED = {
    gnd: '0',
    vcc: 'M:3v3',
    sck: 'sck',
    mosi: 'mosi',
    cs: 'cs',
    dc: 'dc',
    res: 'res',
  };

  it('framebuf.FrameBuffer draws a filled polygon', () => {
    const program = `import framebuf
buf = bytearray(8 * 8 // 8)
fb = framebuf.FrameBuffer(buf, 8, 8, framebuf.MONO_VLSB)
fb.poly(0, 0, [0, 0, 7, 0, 0, 7], 1, True)
print(fb.pixel(1, 1), fb.pixel(7, 7))
`;
    expect(serial(run([pico(program)], 0.05))).toBe('1 0\n');
  });

  it('a screen draws poly outlines and fills, and scroll moves the picture', () => {
    const program = `${SPI_SETUP}import ssd1306
oled = ssd1306.SSD1306_SPI(128, 64, spi, Pin(20), Pin(21), Pin(17))
oled.fill(0)
oled.poly(0, 0, [0, 0, 20, 0, 0, 20], 1, True)
oled.show()
`;
    const filled = lastFrame(run([pico(program, SPI_PINS), part(oledSpi, OLED)], 0.3))!;
    const lit = count(filled, filled.palette![1]!);
    // A right triangle with legs of 21 pixels: about 21 × 22 / 2.
    expect(lit).toBeGreaterThan(200);
    expect(lit).toBeLessThan(260);

    const scrolled = `${program.replace('oled.show()', 'oled.scroll(64, 0)\noled.show()')}`;
    const moved = lastFrame(run([pico(scrolled, SPI_PINS), part(oledSpi, OLED)], 0.3))!;
    // The top edge ran from x = 0 to 20; now it runs from 64 to 84. As in
    // MicroPython, the area left behind keeps its old pixels.
    expect(frameColours(filled)![84]).toBe(filled.palette![0]);
    expect(frameColours(moved)![84]).toBe(moved.palette![1]);
  });

  it('ili9341.Display.blit_buffer draws an RGB565 buffer', () => {
    const program = `${SPI_SETUP}import ili9341
display = ili9341.Display(spi, Pin(17), Pin(20), Pin(21))
display.clear(0)
red = ili9341.color565(255, 0, 0)
buf = bytearray([red >> 8, red & 0xff] * 16)
display.blit_buffer(buf, 0, 0, 4, 4)
`;
    const messages = run(
      [
        pico(program, SPI_PINS),
        part(tftIli9341, {
          gnd: '0',
          vcc: '5v',
          led: '5v',
          sck: 'sck',
          mosi: 'mosi',
          cs: 'cs',
          dc: 'dc',
          res: 'res',
        }),
      ],
      0.5,
      FIVE_VOLTS,
    );
    const frame = lastFrame(messages)!;
    expect(count(frame, 0xff0000)).toBe(16);
  });
});
