import { describe, expect, it } from 'vitest';
import {
  apa102Strip,
  frameColours,
  lcdSt7920,
  microcontroller,
  nixieHvSupply,
  nixieIn14,
  panelAmmeter,
  panelMeterDigital,
  panelVoltmeter,
  picoBoard,
  sevenSegment4Ca,
  sevenSegment4Cc,
  sixteenSegment,
  tftGc9a01,
  tftSt7789,
  vfdTube,
  type ComponentDefinition,
  type ScreenFrame,
} from '../../src/model';
import type { Component } from '../../src/model/circuit';
import { busDiagnoses } from '../../src/learning/diagnostics/bus-diagnose';
import type { DigitalMessage } from '../../src/sim/digital';
import { Apa102, St7920 } from '../../src/sim/display-controllers';
import { Needle, threeDigits } from '../../src/sim/displays-meters';
import { averageRecent } from '../../src/ui/simulation/persistence';
import { Run } from '../../src/sim/run';
import { R, V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation, type Sample } from '../../src/sim/transient';

/**
 * The #284 displays and meters against their real Component definitions:
 * multiplexed LED digits, the nixie tube on its high-voltage supply, the VFD
 * tube, the ST7789, GC9A01 and ST7920 screens and the APA102 strip from C
 * and MicroPython, and the panel meters.
 */

const uno = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'M',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': 'M:5v', ...pins },
  program,
});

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
  id = 'S',
): Part => ({ id, definition, pins, settings });

function simulate(parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1] = []) {
  return new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
}

function run(
  parts: readonly Part[],
  seconds: number,
  extra: Parameters<typeof partsNetlist>[1] = [],
) {
  const sim = simulate(parts, extra);
  const samples = sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  return { sim, samples, messages: sim.takeMessages().messages };
}

function lastFrame(messages: readonly DigitalMessage[], component = 'S') {
  const last = messages.filter((m) => m.type === 'screen' && m.component === component).at(-1);
  return last?.type === 'screen' ? (last as ScreenFrame & { text: string }) : undefined;
}
const count = (frame: ScreenFrame | undefined, colour: number) =>
  (frameColours(frame ?? null) ?? []).filter((c) => c === colour).length;
function lastLeds(messages: readonly DigitalMessage[], component = 'S') {
  const last = messages.filter((m) => m.type === 'leds' && m.component === component).at(-1);
  return last?.type === 'leds' ? last.colours : undefined;
}

/** A segment's current averaged as the eye sees it (40 ms), at the end of a Run. */
const seen = (samples: readonly Sample[], element: string) =>
  averageRecent(samples, 0.04)?.elements[element]?.current ?? 0;

// ---- Multiplexed LED digits --------------------------------------------------------------

describe('bare 4-digit 7-segment displays (#284)', () => {
  // Segments a–g, dp on D2–D9 through 330 Ω; digits D1–D4 on A0–A3.
  const MUX = (common: 'cathode' | 'anode') => `
const int segs[8] = {2, 3, 4, 5, 6, 7, 8, 9};
const int digits[4] = {A0, A1, A2, A3};
// 1, 2, 3, 4 as segment patterns (bit 0 = a).
const byte shapes[4] = {0x06, 0x5B, 0x4F, 0x66};
void setup() {
  for (int i = 0; i < 8; i++) pinMode(segs[i], OUTPUT);
  for (int i = 0; i < 4; i++) { pinMode(digits[i], OUTPUT); digitalWrite(digits[i], ${common === 'cathode' ? 'HIGH' : 'LOW'}); }
}
void loop() {
  for (int d = 0; d < 4; d++) {
    for (int s = 0; s < 8; s++) digitalWrite(segs[s], ((shapes[d] >> s) & 1) ? ${common === 'cathode' ? 'HIGH : LOW' : 'LOW : HIGH'});
    digitalWrite(digits[d], ${common === 'cathode' ? 'LOW' : 'HIGH'});
    delay(3);
    digitalWrite(digits[d], ${common === 'cathode' ? 'HIGH' : 'LOW'});
  }
}
`;
  const build = (definition: ComponentDefinition, common: 'cathode' | 'anode') => {
    const segs = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'];
    return {
      parts: [
        uno(MUX(common), {
          ...Object.fromEntries(segs.map((s, i) => [`D${i + 2}`, `p${s}`])),
          A0: 'd1',
          A1: 'd2',
          A2: 'd3',
          A3: 'd4',
        }),
        part(definition, {
          ...Object.fromEntries(segs.map((s) => [s, s])),
          d1: 'd1',
          d2: 'd2',
          d3: 'd3',
          d4: 'd4',
        }),
      ],
      extra: segs.map((s) => R(`r${s}`, `p${s}`, s, 330)),
    };
  };

  for (const [definition, common] of [
    [sevenSegment4Cc, 'cathode'],
    [sevenSegment4Ca, 'anode'],
  ] as const) {
    it(`common ${common}: multiplexing shows 1 2 3 4, each digit lit a quarter of the time`, () => {
      const { parts, extra } = build(definition, common);
      const { samples } = run(parts, 0.15, extra);
      // Digit 1 shows 1 (b, c), digit 4 shows 4 (b, c, f, g): the eye sees both at once.
      expect(seen(samples, 'S/d1b')).toBeGreaterThan(0.001);
      expect(seen(samples, 'S/d1a')).toBeLessThan(1e-5);
      expect(seen(samples, 'S/d4f')).toBeGreaterThan(0.001);
      expect(seen(samples, 'S/d2c')).toBeLessThan(1e-5);
      expect(seen(samples, 'S/d3c')).toBeGreaterThan(0.001);
      // About a quarter of the full segment current, not all of it.
      expect(seen(samples, 'S/d1b')).toBeLessThan(0.006);
    });
  }

  it('a common-anode display wired as common cathode stays dark', () => {
    const { parts, extra } = build(sevenSegment4Ca, 'cathode');
    const { samples } = run(parts, 0.1, extra);
    expect(seen(samples, 'S/d1b')).toBeLessThan(1e-5);
  });

  it('9 V straight across a segment, no resistor, burns it out (a Fault)', () => {
    const r = new Run(
      partsNetlist([part(sevenSegment4Cc, { a: '9v', d1: '0' })], [V('bat', '9v', '0', 9)]),
      { sampleInterval: 1e-3 },
    );
    r.advance(0.01);
    expect(r.faults.some((f) => f.components.includes('S') && f.channel === 'd1a')).toBe(true);
  });
});

describe('16-segment display (#284)', () => {
  it('each of its 17 LEDs lights from its own Pin to COM', () => {
    const { samples } = run([part(sixteenSegment, { a1: 'r', i: 'r', com: '0' })], 0.05, [
      V('bat', '5v', '0', 5),
      R('r1', '5v', 'r', 330),
    ]);
    expect(seen(samples, 'S/a1')).toBeGreaterThan(0.002);
    expect(seen(samples, 'S/i')).toBeGreaterThan(0.002);
    expect(seen(samples, 'S/m')).toBeLessThan(1e-6);
  });
});

// ---- Nixie tube ----------------------------------------------------------------------------

describe('nixie tube and its high-voltage supply (#284)', () => {
  const nixie = (anodeResistor: number) =>
    run(
      [
        part(nixieHvSupply, { vin: '12v', gnd: '0', hv: 'hv' }, {}, 'P'),
        part(nixieIn14, { a: 'a', k3: '0' }, {}, 'N'),
      ],
      0.4,
      [V('bat', '12v', '0', 12), R('ra', 'hv', 'a', anodeResistor)],
    );

  it('170 V through a 10 kΩ anode resistor glows the grounded cathode at about 2 mA', () => {
    const { sim, samples } = nixie(10_000);
    const glow = seen(samples, 'N/glow3');
    expect(glow).toBeGreaterThan(0.0015);
    expect(glow).toBeLessThan(0.0035);
    expect(seen(samples, 'N/glow4')).toBeLessThan(1e-6);
    // The supply draws its output's power from the 12 V: about 0.4 W over 85%.
    expect(Math.abs(sim.values().elements['bat']!.current)).toBeGreaterThan(0.02);
  });

  it('the supply waits for its input before it starts', () => {
    const { samples } = run(
      [
        part(nixieHvSupply, { vin: '5v', gnd: '0', hv: 'hv' }, {}, 'P'),
        part(nixieIn14, { a: 'a', k3: '0' }, {}, 'N'),
      ],
      0.3,
      [V('bat', '5v', '0', 5), R('ra', 'hv', 'a', 10_000)],
    );
    expect(seen(samples, 'N/glow3')).toBeLessThan(1e-6);
  });

  it('with no anode resistor the cathode takes too much current and burns out', () => {
    const r = new Run(
      partsNetlist(
        [
          part(nixieHvSupply, { vin: '12v', gnd: '0', hv: 'hv' }, {}, 'P'),
          part(nixieIn14, { a: 'hv', k0: '0' }, {}, 'N'),
        ],
        [V('bat', '12v', '0', 12)],
      ),
      { sampleInterval: 1e-3 },
    );
    r.advance(0.3);
    expect(r.faults.some((f) => f.components.includes('N') && f.kind === 'overCurrent')).toBe(true);
  });

  it('20 V on the supply input is a Fault', () => {
    const r = new Run(
      partsNetlist(
        [part(nixieHvSupply, { vin: 'in', gnd: '0' }, {}, 'P')],
        [V('b', 'in', '0', 20)],
      ),
      { sampleInterval: 1e-3 },
    );
    r.advance(0.01);
    expect(r.faults.some((f) => f.components.includes('P') && f.kind === 'overVoltage')).toBe(true);
  });
});

// ---- VFD tube ------------------------------------------------------------------------------

describe('VFD tube (#284)', () => {
  const vfd = (filament: number, anodes: readonly string[]) =>
    run(
      [
        part(vfdTube, {
          f1: '0',
          f2: 'fil',
          grid: '24v',
          ...Object.fromEntries(
            ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'].map((s) => [
              s,
              anodes.includes(s) ? '24v' : '0',
            ]),
          ),
        }),
      ],
      0.12,
      [V('heat', 'fil', '0', filament), V('hv', '24v', '0', 24)],
    );

  it('with the filament warm, the grid and anodes b and c up, it shows 1', () => {
    const frame = lastFrame(vfd(1.1, ['b', 'c']).messages);
    expect(frame?.text).toBe('1');
    expect(frame?.format).toBe('indexed');
  });

  it('a cold filament shows nothing', () => {
    expect(lastFrame(vfd(0, ['b', 'c']).messages)?.text ?? '').toBe('');
  });

  it('5 V across the filament burns it out', () => {
    const r = new Run(
      partsNetlist([part(vfdTube, { f1: '0', f2: 'fil' })], [V('heat', 'fil', '0', 5)]),
      { sampleInterval: 1e-3 },
    );
    r.advance(0.01);
    expect(r.faults.some((f) => f.components.includes('S'))).toBe(true);
  });
});

// ---- Colour TFTs ------------------------------------------------------------------------------

describe('ST7789 and GC9A01 colour TFTs (#284)', () => {
  it('Adafruit_ST7789 on the CS-less module: init(240, 240, SPI_MODE3), then a red fill shows red', () => {
    const program = `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7789.h>
Adafruit_ST7789 tft(-1, 9, 8);
void setup() {
  tft.init(240, 240, SPI_MODE3);
  tft.fillScreen(ST77XX_RED);
  tft.setCursor(10, 10);
  tft.print("Hi");
}
void loop() {}
`;
    const { messages } = run(
      [
        uno(program, { D13: 'sck', D11: 'mosi', D9: 'dc', D8: 'res' }),
        part(tftSt7789, { gnd: '0', vcc: 'M:5v', sck: 'sck', mosi: 'mosi', dc: 'dc', res: 'res' }),
      ],
      0.3,
    );
    const frame = lastFrame(messages);
    expect(frame?.width).toBe(240);
    expect(frame?.height).toBe(240);
    expect(count(frame, 0xff0000)).toBeGreaterThan(240 * 200);
    expect(frame?.text).toContain('Hi');
  });

  it('BLK pulled LOW turns the backlight off', () => {
    const program = `#include <Adafruit_ST7789.h>
Adafruit_ST7789 tft(-1, 9, 8);
void setup() { tft.init(240, 240); tft.fillScreen(ST77XX_BLUE); }
void loop() {}
`;
    const { messages } = run(
      [
        uno(program, { D13: 'sck', D11: 'mosi', D9: 'dc', D8: 'res' }),
        part(tftSt7789, {
          gnd: '0',
          vcc: 'M:5v',
          sck: 'sck',
          mosi: 'mosi',
          dc: 'dc',
          res: 'res',
          blk: '0',
        }),
      ],
      0.3,
    );
    expect(lastFrame(messages)?.on).toBe(false);
  });

  it('Adafruit_GC9A01A fills the round panel; its SDA on MISO is a swapped Diagnosis', () => {
    const program = `#include <Adafruit_GC9A01A.h>
Adafruit_GC9A01A tft(10, 9, 8);
void setup() { tft.begin(); tft.fillScreen(GC9A01A_GREEN); }
void loop() {}
`;
    const parts = [
      uno(program, { D13: 'sck', D11: 'mosi', D10: 'cs', D9: 'dc', D8: 'res' }),
      part(tftGc9a01, {
        gnd: '0',
        vcc: 'M:5v',
        sck: 'sck',
        mosi: 'mosi',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
      }),
    ];
    const frame = lastFrame(run(parts, 0.3).messages);
    expect(count(frame, 0x00ff00)).toBe(240 * 240);
    const swapped = parts.map((p) =>
      p.id === 'M' ? { ...p, pins: { ...p.pins, D11: 'x', D12: 'mosi' } } : p,
    );
    expect(diagnose(swapped).map((d) => d.rule)).toContain('spiMosiMisoSwapped');
  });
});

// ---- ST7920 -----------------------------------------------------------------------------------

describe('ST7920 128×64 graphic LCD (#284)', () => {
  const U8G2 = `#include <U8g2lib.h>
U8G2_ST7920_128X64_F_SW_SPI u8g2(U8G2_R0, 13, 11, 10, 8);
void setup() {
  u8g2.begin();
  u8g2.clearBuffer();
  u8g2.setFont(u8g2_font_ncenB08_tr);
  u8g2.drawStr(0, 10, "Hello");
  u8g2.drawBox(100, 40, 10, 10);
  u8g2.sendBuffer();
}
void loop() {}
`;
  const lcd = (psb: string) =>
    run(
      [
        uno(U8G2, { D13: 'e', D11: 'rw', D10: 'rs', D8: 'rst' }),
        part(lcdSt7920, { vss: '0', vdd: 'M:5v', rs: 'rs', rw: 'rw', e: 'e', psb, rst: 'rst' }),
      ],
      0.4,
    );

  it('U8g2 draws text and a box with PSB tied LOW (serial mode)', () => {
    const frame = lastFrame(lcd('0').messages);
    expect(frame?.width).toBe(128);
    expect(frame?.height).toBe(64);
    expect(frame?.text).toContain('Hello');
    const colours = frameColours(frame!)!;
    // The box's pixels are the panel's pixel colour.
    const ink = colours[45 * 128 + 105]!;
    expect(ink).not.toBe(colours[60 * 128 + 5]);
  });

  it('PSB left open keeps it in parallel mode: nothing shows, and a Diagnosis says why', () => {
    const frame = lastFrame(lcd('psb-open').messages);
    const colours = new Set(frameColours(frame ?? null) ?? []);
    expect(colours.size).toBeLessThanOrEqual(1);
    const parts = [
      uno(U8G2, { D13: 'e', D11: 'rw', D10: 'rs', D8: 'rst' }),
      part(lcdSt7920, { vss: '0', vdd: 'M:5v', rs: 'rs', rw: 'rw', e: 'e', rst: 'rst' }),
    ];
    expect(diagnose(parts).map((d) => d.rule)).toContain('st7920SerialModeOff');
  });

  it('the controller takes sync bytes, nibbles and GDRAM addresses', () => {
    const c = new St7920();
    const send = (rs: boolean, bytes: number[]) =>
      c.receive([rs ? 0xfa : 0xf8, ...bytes.flatMap((b) => [b & 0xf0, (b << 4) & 0xf0])]);
    send(false, [0x30, 0x0c, 0x34, 0x36, 0x80 | 5, 0x80 | 9]);
    send(true, [0x80, 0x01]);
    // Word 9 of row 5 is in the lower half: row 37, columns 16–31.
    expect(c.pixel(16, 37)).toBe(true);
    expect(c.pixel(31, 37)).toBe(true);
    expect(c.pixel(17, 37)).toBe(false);
    expect(c.frame(true, true, 0).on).toBe(true);
  });
});

// ---- APA102 -----------------------------------------------------------------------------------

describe('APA102 LED strip (#284)', () => {
  const FAST = (order: string) => `#include <FastLED.h>
CRGB leds[8];
void setup() {
  FastLED.addLeds<APA102, 11, 13, ${order}>(leds, 8);
  leds[0] = CRGB(255, 0, 0);
  leds[1] = CRGB(0, 0, 255);
  FastLED.show();
}
void loop() {}
`;
  const strip = (order: string, pins: Readonly<Record<string, string>> = {}) =>
    run(
      [
        uno(FAST(order), { D11: 'di', D13: 'ci', ...pins }),
        part(apa102Strip, { gnd: '0', vcc: 'M:5v', sck: 'ci', mosi: 'di' }),
      ],
      0.1,
    ).messages;

  it('FastLED addLeds<APA102, DATA, CLOCK, BGR> shows red and blue', () => {
    const colours = lastLeds(strip('BGR'));
    expect(colours?.slice(0, 3)).toEqual([0xff0000, 0x0000ff, 0]);
  });

  it('the wrong colour order swaps red and blue, as on a real strip', () => {
    expect(lastLeds(strip('RGB'))?.slice(0, 2)).toEqual([0x0000ff, 0xff0000]);
  });

  it('CI and DI swapped: nothing arrives, and a Diagnosis says why', () => {
    const parts = [
      uno(FAST('BGR'), { D11: 'ci', D13: 'di' }),
      part(apa102Strip, { gnd: '0', vcc: 'M:5v', sck: 'ci', mosi: 'di' }),
    ];
    const { sim, messages } = run(parts, 0.1);
    expect((lastLeds(messages) ?? []).filter((c) => c !== 0)).toEqual([]);
    expect(
      diagnose(parts, { digital: sim.digitalState() } as unknown as Sample).map((d) => d.rule),
    ).toContain('spiClockDataSwapped');
  });

  it('frames: a start frame, then 111 + brightness and blue, green, red', () => {
    const a = new Apa102(2);
    a.receive([0, 0, 0, 0, 0xff, 0x10, 0x20, 0x30, 0xe0 | 15, 0, 0, 0xff, 0xff, 0xff, 0xff, 0xff]);
    expect(a.colours[0]).toBe(0x302010);
    expect(a.colours[1]).toBe(Math.round((255 * 15) / 31) << 16);
  });
});

// ---- MicroPython ------------------------------------------------------------------------------

describe('the #284 screens and strip from MicroPython', () => {
  const SPI = `from machine import Pin, SPI
spi = SPI(0, baudrate=4000000, sck=Pin(18), mosi=Pin(19))
`;
  const FIVE = [V('five', '5v', '0', 5)];

  it('st7789.ST7789 fills red', () => {
    const program = `${SPI}import st7789
tft = st7789.ST7789(spi, 240, 240, reset=Pin(21, Pin.OUT), dc=Pin(20, Pin.OUT))
tft.fill(st7789.RED)
tft.text('Hi', 10, 10, st7789.WHITE)
`;
    const frame = lastFrame(
      run(
        [
          pico(program, { GP18: 'sck', GP19: 'mosi', GP20: 'dc', GP21: 'res' }),
          part(tftSt7789, { gnd: '0', vcc: '5v', sck: 'sck', mosi: 'mosi', dc: 'dc', res: 'res' }),
        ],
        0.4,
        FIVE,
      ).messages,
    );
    expect(count(frame, 0xff0000)).toBeGreaterThan(240 * 200);
    expect(frame?.text).toContain('Hi');
  });

  it('gc9a01.GC9A01 fills blue', () => {
    const program = `${SPI}import gc9a01
tft = gc9a01.GC9A01(spi, dc=Pin(20, Pin.OUT), cs=Pin(17, Pin.OUT), reset=Pin(21, Pin.OUT))
tft.fill(gc9a01.BLUE)
`;
    const frame = lastFrame(
      run(
        [
          pico(program, { GP18: 'sck', GP19: 'mosi', GP17: 'cs', GP20: 'dc', GP21: 'res' }),
          part(tftGc9a01, {
            gnd: '0',
            vcc: '5v',
            sck: 'sck',
            mosi: 'mosi',
            cs: 'cs',
            dc: 'dc',
            res: 'res',
          }),
        ],
        0.4,
        FIVE,
      ).messages,
    );
    expect(count(frame, 0x0000ff)).toBe(240 * 240);
  });

  it('st7920.ST7920 draws a framebuf and show() sends it', () => {
    const program = `${SPI}import st7920
lcd = st7920.ST7920(spi, Pin(17, Pin.OUT))
lcd.fill(0)
lcd.fill_rect(0, 0, 20, 10, 1)
lcd.text('Pico', 30, 0, 1)
lcd.show()
`;
    const frame = lastFrame(
      run(
        [
          pico(program, { GP18: 'e', GP19: 'rw', GP17: 'rs' }),
          part(lcdSt7920, { vss: '0', vdd: '5v', rs: 'rs', rw: 'rw', e: 'e', psb: '0' }),
        ],
        0.4,
        FIVE,
      ).messages,
    );
    const colours = frameColours(frame!)!;
    expect(colours[5 * 128 + 5]).not.toBe(colours[50 * 128 + 5]);
    expect(frame?.text).toContain('Pico');
  });

  it('micropython_dotstar.DotStar sets colours and show() clocks them out', () => {
    const program = `${SPI}from micropython_dotstar import DotStar
dots = DotStar(spi, 8, brightness=1.0, auto_write=False)
dots[0] = (0, 255, 0)
dots.fill((0, 0, 0))
dots[2] = (255, 128, 0)
dots.show()
`;
    const colours = lastLeds(
      run(
        [
          pico(program, { GP18: 'ci', GP19: 'di' }),
          part(apa102Strip, { gnd: '0', vcc: '5v', sck: 'ci', mosi: 'di' }),
        ],
        0.3,
        FIVE,
      ).messages,
    );
    expect(colours?.slice(0, 3)).toEqual([0, 0, 0xff8000]);
  });
});

// ---- Panel meters -----------------------------------------------------------------------------

describe('panel meters (#284)', () => {
  const needleAt = (samples: readonly Sample[], t: number) =>
    Number(samples.find((s) => s.time >= t - 1e-9)?.digital?.['S']?.needle ?? NaN);

  it('a moving-coil voltmeter on 9 V (15 V scale) swings to 0.6 of full scale in about a second', () => {
    const { samples } = run([part(panelVoltmeter, { pos: '9v', neg: '0' })], 1.5, [
      V('bat', '9v', '0', 9),
    ]);
    // On the way: well short of its reading after 50 ms, and settled by 1.5 s.
    expect(needleAt(samples, 0.05)).toBeLessThan(0.3);
    expect(needleAt(samples, 1.5)).toBeCloseTo(0.6, 2);
    expect(Number(samples.at(-1)!.digital!['S']!.reading)).toBeCloseTo(9, 1);
  });

  it('the voltmeter takes 1 mA at full scale (15 kΩ on 15 V)', () => {
    const { sim } = run([part(panelVoltmeter, { pos: 'v', neg: '0' })], 0.01, [
      V('bat', 'v', '0', 15),
    ]);
    expect(Math.abs(sim.values().elements['S/coil']!.current)).toBeCloseTo(0.001, 5);
  });

  it('backwards, the needle rests against its stop', () => {
    const { samples } = run([part(panelVoltmeter, { pos: '0', neg: '9v' })], 1, [
      V('bat', '9v', '0', 9),
    ]);
    expect(needleAt(samples, 1)).toBeLessThan(0);
    expect(needleAt(samples, 1)).toBeGreaterThan(-0.05);
  });

  it('an ammeter in series reads the current and barely changes it', () => {
    const { samples } = run([part(panelAmmeter, { pos: '9v', neg: 'load' })], 1.5, [
      V('bat', '9v', '0', 9),
      R('rl', 'load', '0', 18),
    ]);
    expect(Number(samples.at(-1)!.digital!['S']!.reading)).toBeCloseTo(0.5, 2);
    expect(needleAt(samples, 1.5)).toBeCloseTo(0.5, 2);
  });

  it('an ammeter across a 9 V battery burns out its shunt', () => {
    const r = new Run(
      partsNetlist([part(panelAmmeter, { pos: '9v', neg: '0' })], [V('bat', '9v', '0', 9, 0.5)]),
      { sampleInterval: 1e-3 },
    );
    r.advance(0.01);
    expect(r.faults.some((f) => f.components.includes('S') && f.kind === 'overCurrent')).toBe(true);
  });

  it('the needle is a damped movement: it settles without ringing on', () => {
    const n = new Needle();
    n.step(1, 0.3);
    const early = n.position;
    n.step(1, 2);
    expect(early).toBeLessThan(0.98);
    expect(n.position).toBeCloseTo(1, 3);
  });

  it('a digital panel meter shows the volts and the amps through its shunt', () => {
    const { messages } = run(
      [part(panelMeterDigital, { vcc: '12v', vsense: '12v', gnd: '0', load: 'load' })],
      0.5,
      [V('bat', '12v', '0', 12), R('rl', '12v', 'load', 24)],
    );
    expect(lastFrame(messages)?.text).toBe('12.0V 0.50A');
    expect(threeDigits(5).text).toBe('5.00');
    expect(threeDigits(100).text).toBe('100');
  });

  it('a digital meter on 3 V is too low to run: its display stays off', () => {
    const { messages } = run(
      [part(panelMeterDigital, { vcc: '3v', vsense: '3v', gnd: '0' })],
      0.5,
      [V('bat', '3v', '0', 3)],
    );
    expect(lastFrame(messages)).toBeUndefined();
  });
});

// ---- Diagnoses ----------------------------------------------------------------------------------

function diagnose(parts: readonly Part[], sample: Sample | null = null) {
  const known = parts.map((p) => ({
    component: {
      id: p.id,
      definitionId: p.definition.id,
      settings: p.settings ?? {},
    } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (componentId: string, pinId: string) =>
    parts.find((p) => p.id === componentId)!.pins[pinId] ?? `${componentId}:${pinId}`;
  return busDiagnoses(known, netOf, sample);
}
