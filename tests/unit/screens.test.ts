import { describe, expect, it } from 'vitest';
import {
  capacitor,
  epaper29,
  esp32Board,
  frameColours,
  ht16k33Alphanumeric,
  lcd1602,
  lcd1602I2c,
  lcd2004I2c,
  ledRing12,
  ledStrip,
  max7219Matrix,
  microcontroller,
  nokia5110,
  oled128x32,
  oledSh1106,
  oledSpi,
  resistor,
  tftIli9341,
  tftSt7735,
  tm1637Display,
  type ComponentDefinition,
  type ScreenFrame,
} from '../../src/model';
import type { DigitalMessage } from '../../src/sim/digital';
import { R, V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { Run } from '../../src/sim/run';
import { TransientSimulation, type Sample } from '../../src/sim/transient';
import type { Component } from '../../src/model/circuit';
import { busDiagnoses } from '../../src/learning/diagnostics/bus-diagnose';

/**
 * The screens and displays (#229–#233, #254) against their real Component
 * definitions: a C Program on an Uno-style board (or the ESP32-style board
 * for 3.3 V) drives each through its library, and the frame the part sends
 * shows what it should.
 */

const uno = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'M',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': 'M:5v', ...pins },
  program,
});

function run(
  parts: readonly Part[],
  seconds: number,
  extra: Parameters<typeof partsNetlist>[1] = [],
) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  return { sim, messages: sim.takeMessages().messages };
}

function lastFrame(messages: readonly DigitalMessage[], component = 'S') {
  const screens = messages.filter((m) => m.type === 'screen' && m.component === component);
  const last = screens.at(-1);
  return last?.type === 'screen' ? (last as ScreenFrame & { text: string }) : undefined;
}

/** How many of a frame's pixels are this colour (0xRRGGBB). */
function count(frame: ScreenFrame | undefined, colour: number): number {
  const colours = frameColours(frame ?? null);
  return colours ? colours.filter((c) => c === colour).length : 0;
}

/** The distinct colours in a frame. */
function colours(frame: ScreenFrame | undefined): Set<number> {
  return new Set(frameColours(frame ?? null) ?? []);
}

const part = (
  definition: ComponentDefinition,
  pins: Readonly<Record<string, string>>,
  settings = {},
): Part => ({
  id: 'S',
  definition,
  pins,
  settings,
});

// ---- #229 character LCDs ----------------------------------------------------------------

describe('character LCDs (#229)', () => {
  const i2cLcd = (definition: ComponentDefinition, body: string, settings = {}, address = '0x27') =>
    run(
      [
        uno(
          `#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(${address}, ${definition === lcd2004I2c ? '20, 4' : '16, 2'});
void setup() {
  lcd.init();
  lcd.backlight();
  ${body}
}
void loop() {}
`,
          { A4: 'sda', A5: 'scl' },
        ),
        part(definition, { gnd: '0', vcc: 'M:5v', sda: 'sda', scl: 'scl' }, settings),
      ],
      0.2,
    );

  it('LiquidCrystal_I2C prints at the cursor on a 1602 with a backpack', () => {
    const { messages } = i2cLcd(lcd1602I2c, 'lcd.setCursor(3, 1);\n  lcd.print("Hi");');
    const frame = lastFrame(messages);
    expect(frame?.text.split('\n')[1]).toBe('   Hi           ');
    expect(frame?.width).toBe((16 * 6 - 1) * 4);
  });

  it('the 2004 has four rows of 20, and row 3 follows row 1 in memory', () => {
    const { messages } = i2cLcd(lcd2004I2c, 'lcd.setCursor(0, 3);\n  lcd.print("Row four");');
    const rows = lastFrame(messages)!.text.split('\n');
    expect(rows).toHaveLength(4);
    expect(rows[3]).toBe('Row four            ');
  });

  it('a wrong address loses every message: the screen shows its power-on blocks', () => {
    const { messages } = i2cLcd(lcd1602I2c, 'lcd.print("Hi");', { address: '0x3F' });
    expect(lastFrame(messages)?.text.trim()).toBe('');
  });

  it('with the backlight jumper off the glass stays dark whatever the Program says', () => {
    const on = lastFrame(i2cLcd(lcd1602I2c, 'lcd.print("Hi");').messages)!;
    const off = lastFrame(
      i2cLcd(lcd1602I2c, 'lcd.print("Hi");', { backlightJumper: false }).messages,
    )!;
    expect(off.palette![0]).not.toBe(on.palette![0]);
  });

  it('contrast too low shows nothing; turned up, the letters show', () => {
    const faint = lastFrame(i2cLcd(lcd1602I2c, 'lcd.print("Hi");', { contrast: 0 }).messages)!;
    expect(faint.palette![1]).toBe(faint.palette![2]);
    const good = lastFrame(i2cLcd(lcd1602I2c, 'lcd.print("Hi");').messages)!;
    expect(good.palette![1]).not.toBe(good.palette![2]);
  });

  it('createChar draws a custom character from CGRAM', () => {
    const { messages } = i2cLcd(
      lcd1602I2c,
      `byte heart[8] = {0, 10, 31, 31, 14, 4, 0, 0};
  lcd.createChar(0, heart);
  lcd.setCursor(0, 0);
  lcd.write(0);`,
    );
    // The heart's widest row lights all five dots of the first cell.
    expect(count(lastFrame(messages), lastFrame(messages)!.palette![2]!)).toBeGreaterThan(10);
  });

  const parallel = (v0: string, extra: Parameters<typeof partsNetlist>[1] = []) =>
    run(
      [
        uno(
          `#include <LiquidCrystal.h>
LiquidCrystal lcd(12, 11, 5, 4, 3, 2);
void setup() {
  lcd.begin(16, 2);
  lcd.print("Parallel");
}
void loop() {}
`,
          { D12: 'rs', D11: 'e', D5: 'd4', D4: 'd5', D3: 'd6', D2: 'd7' },
        ),
        part(lcd1602, {
          vss: '0',
          vdd: 'M:5v',
          v0,
          rs: 'rs',
          rw: '0',
          e: 'e',
          d4: 'd4',
          d5: 'd5',
          d6: 'd6',
          d7: 'd7',
          a: 'M:5v',
          k: '0',
        }),
      ],
      0.2,
      extra,
    );

  it('LiquidCrystal in 4-bit mode writes text over six wires', () => {
    // A pot set near ground on V0: the classic 10 kΩ contrast pot.
    const { messages } = parallel('v0', [
      R('top', 'M:5v', 'v0', 9000),
      R('bottom', 'v0', '0', 1000),
    ]);
    expect(lastFrame(messages)?.text.startsWith('Parallel')).toBe(true);
  });

  it('V0 left at the supply shows nothing (no contrast)', () => {
    const { messages } = parallel('M:5v');
    const frame = lastFrame(messages)!;
    expect(frame.palette![1]).toBe(frame.palette![2]);
  });
});

// ---- #230 monochrome graphic screens ----------------------------------------------------

describe('monochrome graphic screens (#230)', () => {
  const i2c = (
    definition: ComponentDefinition,
    header: string,
    ctor: string,
    begin: string,
    settings = {},
  ) =>
    run(
      [
        uno(
          `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <${header}.h>
${ctor}
void setup() {
  ${begin}
  display.clearDisplay();
  display.fillRect(0, 0, 10, 8, 1);
  display.display();
}
void loop() {}
`,
          { A4: 'sda', A5: 'scl' },
        ),
        part(definition, { gnd: '0', vcc: 'M:5v', sda: 'sda', scl: 'scl' }, settings),
      ],
      0.2,
    );

  it('the 128×32 OLED takes the SSD1306 library', () => {
    const frame = lastFrame(
      i2c(
        oled128x32,
        'Adafruit_SSD1306',
        'Adafruit_SSD1306 display(128, 32, &Wire, -1);',
        'display.begin(SSD1306_SWITCHCAPVCC, 0x3C);',
      ).messages,
    );
    expect(frame?.height).toBe(32);
    expect(count(frame, frame!.palette![1]!)).toBe(80);
  });

  it('the SH1106 with its own driver draws where it should', () => {
    const frame = lastFrame(
      i2c(
        oledSh1106,
        'Adafruit_SH110X',
        'Adafruit_SH1106G display(128, 64, &Wire, -1);',
        'display.begin(0x3C, true);',
      ).messages,
    );
    const lit = frameColours(frame!)!;
    expect(lit[0]).toBe(frame!.palette![1]);
    expect(count(frame, frame!.palette![1]!)).toBe(80);
  });

  it('the SH1106 driven by the SSD1306 library shows the picture shifted, as on real hardware', () => {
    const frame = lastFrame(
      i2c(
        oledSh1106,
        'Adafruit_SSD1306',
        'Adafruit_SSD1306 display(128, 64, &Wire, -1);',
        'display.begin(SSD1306_SWITCHCAPVCC, 0x3C);',
      ).messages,
    );
    const lit = frameColours(frame!)!;
    // Columns 0 and 1 of RAM are off the panel: the rectangle starts 2 pixels left, so 8 columns show.
    expect(lit[0]).toBe(frame!.palette![1]);
    expect(lit[8]).toBe(frame!.palette![0]);
  });

  it('a yellow/blue panel shows its top rows yellow', () => {
    const frame = lastFrame(
      i2c(
        oled128x32,
        'Adafruit_SSD1306',
        'Adafruit_SSD1306 display(128, 32, &Wire, -1);',
        'display.begin(SSD1306_SWITCHCAPVCC, 0x3C);',
        {
          colour: 'yellowBlue',
        },
      ).messages,
    );
    expect(frame?.format).toBe('indexed');
    expect(colours(frame).size).toBe(2);
  });

  it('the 7-pin SPI OLED takes the SSD1306 library on hardware SPI', () => {
    const { messages } = run(
      [
        uno(
          `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128, 64, &SPI, 9, 8, 10);
void setup() {
  display.begin(SSD1306_SWITCHCAPVCC);
  display.clearDisplay();
  display.fillRect(0, 0, 10, 8, 1);
  display.display();
}
void loop() {}
`,
          { D13: 'sck', D11: 'mosi', D10: 'cs', D9: 'dc', D8: 'res' },
        ),
        part(oledSpi, {
          gnd: '0',
          vcc: 'M:5v',
          sck: 'sck',
          mosi: 'mosi',
          cs: 'cs',
          dc: 'dc',
          res: 'res',
        }),
      ],
      0.2,
    );
    const frame = lastFrame(messages);
    expect(count(frame, frame!.palette![1]!)).toBe(80);
  });

  it('with MOSI and SCK swapped the SPI OLED stays dark', () => {
    const { messages } = run(
      [
        uno(
          `#include <SPI.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128, 64, &SPI, 9, 8, 10);
void setup() {
  display.begin(SSD1306_SWITCHCAPVCC);
  display.fillRect(0, 0, 10, 8, 1);
  display.display();
}
void loop() {}
`,
          { D13: 'mosi', D11: 'sck', D10: 'cs', D9: 'dc', D8: 'res' },
        ),
        part(oledSpi, {
          gnd: '0',
          vcc: 'M:5v',
          sck: 'sck',
          mosi: 'mosi',
          cs: 'cs',
          dc: 'dc',
          res: 'res',
        }),
      ],
      0.2,
    );
    expect(lastFrame(messages)?.on ?? false).toBe(false);
  });

  it('the Nokia 5110 draws over SPI from a 3.3 V board', () => {
    const { messages } = run(
      [
        {
          id: 'M',
          definition: esp32Board,
          pins: {
            GND: '0',
            GND_2: '0',
            '3V3': 'M:3v3',
            D18: 'sck',
            D23: 'mosi',
            D5: 'cs',
            D2: 'dc',
            D4: 'res',
          },
          program: `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_PCD8544.h>
Adafruit_PCD8544 display(2, 5, 4);
void setup() {
  display.begin();
  display.setContrast(60);
  display.clearDisplay();
  display.fillRect(0, 0, 10, 8, BLACK);
  display.display();
}
void loop() {}
`,
        },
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
      0.2,
    );
    const frame = lastFrame(messages);
    expect(frame?.width).toBe(84);
    expect(colours(frame).size).toBe(2);
  });
});

// ---- #231 colour TFTs and e-paper --------------------------------------------------------

describe('colour TFTs and e-paper (#231)', () => {
  it('ST7735: fillScreen and a red rectangle arrive as RGB565', () => {
    const { messages } = run(
      [
        uno(
          `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7735.h>
Adafruit_ST7735 tft(10, 9, 8);
void setup() {
  tft.initR(INITR_BLACKTAB);
  tft.fillScreen(ST77XX_BLUE);
  tft.fillRect(0, 0, 20, 10, ST77XX_RED);
}
void loop() {}
`,
          { D13: 'sck', D11: 'mosi', D10: 'cs', D9: 'dc', D8: 'res' },
        ),
        part(tftSt7735, {
          gnd: '0',
          vcc: 'M:5v',
          led: 'M:5v',
          sck: 'sck',
          mosi: 'mosi',
          cs: 'cs',
          dc: 'dc',
          res: 'res',
        }),
      ],
      0.3,
    );
    const frame = lastFrame(messages);
    expect(frame?.format).toBe('rgb565');
    expect(count(frame, 0xff0000)).toBe(200);
    expect(count(frame, 0x0000ff)).toBe(128 * 160 - 200);
  });

  it('an RGB panel driven as BGR swaps red and blue', () => {
    const { messages } = run(
      [
        uno(
          `#include <Adafruit_ST7735.h>
Adafruit_ST7735 tft(10, 9, 8);
void setup() {
  tft.initR(INITR_BLACKTAB);
  tft.fillScreen(ST77XX_RED);
}
void loop() {}
`,
          { D13: 'sck', D11: 'mosi', D10: 'cs', D9: 'dc', D8: 'res' },
        ),
        part(
          tftSt7735,
          {
            gnd: '0',
            vcc: 'M:5v',
            led: 'M:5v',
            sck: 'sck',
            mosi: 'mosi',
            cs: 'cs',
            dc: 'dc',
            res: 'res',
          },
          { colourOrder: 'rgb' },
        ),
      ],
      0.3,
    );
    expect(count(lastFrame(messages), 0x0000ff)).toBe(128 * 160);
  });

  it('ILI9341: setRotation(1) draws in landscape', () => {
    const { messages } = run(
      [
        uno(
          `#include <Adafruit_ILI9341.h>
Adafruit_ILI9341 tft(10, 9, 8);
void setup() {
  tft.begin();
  tft.setRotation(1);
  tft.fillScreen(ILI9341_BLACK);
  tft.fillRect(0, 0, 300, 10, ILI9341_GREEN);
}
void loop() {}
`,
          { D13: 'sck', D11: 'mosi', D12: 'miso', D10: 'cs', D9: 'dc', D8: 'res' },
        ),
        part(tftIli9341, {
          gnd: '0',
          vcc: 'M:5v',
          led: 'M:5v',
          sck: 'sck',
          mosi: 'mosi',
          miso: 'miso',
          cs: 'cs',
          dc: 'dc',
          res: 'res',
        }),
      ],
      0.5,
    );
    const frame = lastFrame(messages)!;
    // 300 × 10 in landscape is 10 columns × 300 rows on the portrait panel.
    expect(count(frame, 0x00ff00)).toBe(3000);
    expect(frame.width).toBe(240);
  });

  it('e-paper: a full refresh holds BUSY for about 2 s, and the image stays with the power off', () => {
    const program = `#include <SPI.h>
#include <GxEPD2_BW.h>
GxEPD2_BW<GxEPD2_290_T94, GxEPD2_290_T94::HEIGHT> display(GxEPD2_290_T94(10, 9, 8, 7));
void setup() {
  Serial.begin(9600);
  display.init();
  display.setRotation(1);
  display.setFullWindow();
  display.firstPage();
  do {
    display.fillScreen(GxEPD_WHITE);
    display.fillRect(0, 0, 40, 20, GxEPD_BLACK);
  } while (display.nextPage());
  Serial.println(millis());
  display.hibernate();
}
void loop() {}
`;
    const parts = [
      uno(program, { D13: 'sck', D11: 'mosi', D10: 'cs', D9: 'dc', D8: 'res', D7: 'busy' }),
      part(epaper29, {
        gnd: '0',
        vcc: 'M:5v',
        sck: 'sck',
        mosi: 'mosi',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
        busy: 'busy',
      }),
    ];
    const { messages } = run(parts, 3);
    const serial = messages.flatMap((m) => (m.type === 'serial' ? [m.text] : [])).join('');
    const done = Number(serial.trim());
    expect(done).toBeGreaterThan(1800);
    expect(done).toBeLessThan(2600);
    const frame = lastFrame(messages)!;
    expect(count(frame, frame.palette?.[1] ?? 0x111111)).toBeGreaterThan(0);
  });
});

// ---- #232 LED matrix and segment drivers ------------------------------------------------

describe('LED matrix and segment drivers (#232)', () => {
  it('LedControl lights one LED on a MAX7219 matrix', () => {
    const { messages } = run(
      [
        uno(
          `#include <LedControl.h>
LedControl lc(11, 13, 10, 1);
void setup() {
  lc.shutdown(0, false);
  lc.setIntensity(0, 8);
  lc.clearDisplay(0);
  lc.setRow(0, 0, B10000001);
}
void loop() {}
`,
          { D13: 'sck', D11: 'mosi', D10: 'cs' },
        ),
        part(max7219Matrix, { gnd: '0', vcc: 'M:5v', sck: 'sck', mosi: 'mosi', cs: 'cs' }),
      ],
      0.2,
    );
    const frame = lastFrame(messages)!;
    const lit = frame.palette![2]!;
    expect(count(frame, lit)).toBeGreaterThan(0);
  });

  it('a chain of four modules scrolls text with MD_Parola: each module shows its part', () => {
    const chain: Part[] = [0, 1, 2, 3].map((i) => ({
      id: `X${i}`,
      definition: max7219Matrix,
      pins: {
        gnd: '0',
        vcc: 'M:5v',
        sck: 'sck',
        cs: 'cs',
        mosi: i === 0 ? 'mosi' : `d${i}`,
        dout: `d${i + 1}`,
      },
    }));
    const { messages } = run(
      [
        uno(
          `#include <MD_Parola.h>
#include <MD_MAX72xx.h>
#include <SPI.h>
MD_Parola P = MD_Parola(MD_MAX72XX::FC16_HW, 10, 4);
void setup() {
  P.begin();
  P.displayText("HELLO", PA_CENTER, 20, 0, PA_SCROLL_LEFT, PA_SCROLL_LEFT);
}
void loop() {
  P.displayAnimate();
}
`,
          { D13: 'sck', D11: 'mosi', D10: 'cs' },
        ),
        ...chain,
      ],
      0.6,
    );
    // Partway through the scroll several modules have lit dots.
    const litModules = chain.filter((c) => {
      const f = lastFrame(messages, c.id);
      return f !== undefined && count(f, f.palette![2]!) > 0;
    });
    expect(litModules.length).toBeGreaterThanOrEqual(2);
  });

  it('TM1637Display shows a number with the colon', () => {
    const { messages } = run(
      [
        uno(
          `#include <TM1637Display.h>
TM1637Display display(2, 3);
void setup() {
  display.setBrightness(7);
  display.showNumberDecEx(1234, 0b01000000, false);
}
void loop() {}
`,
          { D2: 'clk', D3: 'dio' },
        ),
        part(tm1637Display, { gnd: '0', vcc: 'M:5v', clk: 'clk', dio: 'dio' }),
      ],
      0.2,
    );
    const frame = lastFrame(messages);
    expect(frame?.text).toBe('12:34');
  });

  it('TM1637 with CLK and DIO swapped shows nothing', () => {
    const { messages } = run(
      [
        uno(
          `#include <TM1637Display.h>
TM1637Display display(2, 3);
void setup() {
  display.showNumberDec(42);
}
void loop() {}
`,
          { D2: 'dio', D3: 'clk' },
        ),
        part(tm1637Display, { gnd: '0', vcc: 'M:5v', clk: 'clk', dio: 'dio' }),
      ],
      0.2,
    );
    expect(lastFrame(messages)?.text ?? '').toBe('');
  });

  it('HT16K33 shows four letters at its address', () => {
    const { messages } = run(
      [
        uno(
          `#include <Wire.h>
#include <Adafruit_LEDBackpack.h>
Adafruit_AlphaNum4 alpha4 = Adafruit_AlphaNum4();
void setup() {
  alpha4.begin(0x71);
  alpha4.writeDigitAscii(0, 'C');
  alpha4.writeDigitAscii(1, 'O');
  alpha4.writeDigitAscii(2, 'O');
  alpha4.writeDigitAscii(3, 'L');
  alpha4.writeDisplay();
}
void loop() {}
`,
          { A4: 'sda', A5: 'scl' },
        ),
        part(
          ht16k33Alphanumeric,
          { gnd: '0', vcc: 'M:5v', sda: 'sda', scl: 'scl' },
          { address: '0x71' },
        ),
      ],
      0.2,
    );
    expect(lastFrame(messages)?.text).toBe('COOL');
  });
});

// ---- #233 addressable RGB LEDs ----------------------------------------------------------

function lastLeds(messages: readonly DigitalMessage[], component = 'S') {
  const all = messages.filter((m) => m.type === 'leds' && m.component === component);
  const last = all.at(-1);
  return last?.type === 'leds' ? last.colours : undefined;
}

describe('addressable RGB LEDs (#233)', () => {
  const neo = (body: string, count = 12) => `#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel strip(${count}, 6, NEO_GRB + NEO_KHZ800);
void setup() {
  strip.begin();
  ${body}
  strip.show();
}
void loop() {}
`;

  it('Adafruit_NeoPixel sets each LED of a ring', () => {
    const { messages } = run(
      [
        uno(
          neo(
            'strip.setPixelColor(0, strip.Color(255, 0, 0));\n  strip.setPixelColor(11, 0, 0, 255);',
          ),
          { D6: 'din' },
        ),
        part(ledRing12, { gnd: '0', vcc: 'M:5v', din: 'din' }),
      ],
      0.1,
    );
    const leds = lastLeds(messages)!;
    expect(leds[0]).toBe(0xff0000);
    expect(leds[11]).toBe(0x0000ff);
    expect(leds[5]).toBe(0);
  });

  it('a frame passes on through DOUT to the next part in the chain', () => {
    const { messages } = run(
      [
        uno(neo('strip.fill(strip.Color(0, 255, 0));', 20), { D6: 'din' }),
        part(ledRing12, { gnd: '0', vcc: 'M:5v', din: 'din', dout: 'link' }),
        {
          id: 'T',
          definition: ledStrip,
          pins: { gnd: '0', vcc: 'M:5v', din: 'link' },
          settings: { length: 8 },
        },
      ],
      0.1,
    );
    expect(lastLeds(messages, 'S')!.every((c) => c === 0x00ff00)).toBe(true);
    expect(lastLeds(messages, 'T')!.every((c) => c === 0x00ff00)).toBe(true);
  });

  it('the frame passes through a 330 Ω resistor in the data wire, as guides wire it', () => {
    const through = (ohms: number) =>
      lastLeds(
        run(
          [
            uno(neo('strip.setPixelColor(0, strip.Color(255, 0, 0));'), { D6: 'd6' }),
            part(ledRing12, { gnd: '0', vcc: 'M:5v', din: 'din' }),
          ],
          0.1,
          [R('series', 'd6', 'din', ohms)],
        ).messages,
      );
    expect(through(330)?.[0]).toBe(0xff0000);
    // A large resistor is not a data wire.
    expect(through(10_000)?.[0] ?? 0).toBe(0);
  });

  it('FastLED-lite: addLeds, CRGB colours and show', () => {
    const { messages } = run(
      [
        uno(
          `#include <FastLED.h>
#define NUM_LEDS 12
CRGB leds[NUM_LEDS];
void setup() {
  FastLED.addLeds<WS2812B, 6, GRB>(leds, NUM_LEDS);
  fill_solid(leds, NUM_LEDS, CRGB::Blue);
  leds[3] = CRGB(255, 255, 0);
  FastLED.show();
}
void loop() {}
`,
          { D6: 'din' },
        ),
        part(ledRing12, { gnd: '0', vcc: 'M:5v', din: 'din' }),
      ],
      0.1,
    );
    const leds = lastLeds(messages)!;
    expect(leds[0]).toBe(0x0000ff);
    expect(leds[3]).toBe(0xffff00);
  });

  it('brightness scales the current: 60 full-white LEDs draw about 3.6 A', () => {
    const { sim } = run(
      [
        uno(neo('strip.fill(strip.Color(255, 255, 255));', 60), { D6: 'din' }),
        {
          id: 'S',
          definition: ledStrip,
          pins: { gnd: '0', vcc: 'supply', din: 'din' },
          settings: { length: 60 },
        },
      ],
      0.1,
      [V('psu', 'supply', '0', 5)],
    );
    const current = Math.abs(sim.branchCurrent('psu'));
    expect(current).toBeGreaterThan(3.2);
    expect(current).toBeLessThan(4);
  });

  it('half brightness draws about half the current', () => {
    const { sim } = run(
      [
        uno(neo('strip.setBrightness(128);\n  strip.fill(strip.Color(255, 255, 255));', 60), {
          D6: 'din',
        }),
        {
          id: 'S',
          definition: ledStrip,
          pins: { gnd: '0', vcc: 'supply', din: 'din' },
          settings: { length: 60 },
        },
      ],
      0.1,
      [V('psu', 'supply', '0', 5)],
    );
    const current = Math.abs(sim.branchCurrent('psu'));
    expect(current).toBeGreaterThan(1.5);
    expect(current).toBeLessThan(2.1);
  });

  it('a long strip at full white off the board 5 V pin is an over-current Fault', () => {
    const r = new Run(
      partsNetlist([
        uno(neo('strip.fill(strip.Color(255, 255, 255));', 60), { D6: 'din' }),
        {
          id: 'S',
          definition: ledStrip,
          pins: { gnd: '0', vcc: 'M:5v', din: 'din' },
          settings: { length: 60 },
        },
      ]),
      { sampleInterval: 1e-3 },
    );
    const faults = [...(r.advance(0.05).faults ?? []), ...(r.advance(0.1).faults ?? [])];
    expect(faults.some((f) => f.components.includes('M') && f.kind === 'overCurrent')).toBe(true);
  });

  it('eight LEDs at a moderate colour are fine on the board 5 V pin', () => {
    const r = new Run(
      partsNetlist([
        uno(neo('strip.fill(strip.Color(40, 0, 40));', 8), { D6: 'din' }),
        {
          id: 'S',
          definition: ledStrip,
          pins: { gnd: '0', vcc: 'M:5v', din: 'din' },
          settings: { length: 8 },
        },
      ]),
      { sampleInterval: 1e-3 },
    );
    const faults = [...(r.advance(0.05).faults ?? []), ...(r.advance(0.1).faults ?? [])];
    expect(faults.filter((f) => f.kind === 'overCurrent')).toEqual([]);
  });
});

// ---- #254 touch on the ILI9341 ----------------------------------------------------------

describe('XPT2046 touch on the ILI9341 (#254)', () => {
  const touchProgram = `#include <SPI.h>
#include <XPT2046_Touchscreen.h>
XPT2046_Touchscreen ts(4);
void setup() {
  Serial.begin(9600);
  ts.begin();
}
void loop() {
  if (ts.touched()) {
    Serial.println(ts.getX());
  }
  delay(20);
}
`;
  const parts = (touched: boolean) => [
    uno(touchProgram, { D13: 'sck', D11: 'mosi', D12: 'miso', D4: 'tcs' }),
    {
      ...part(tftIli9341, {
        gnd: '0',
        vcc: 'M:5v',
        tclk: 'sck',
        tdin: 'mosi',
        tdo: 'miso',
        tcs: 'tcs',
      }),
      stimuli: { touched, touchX: 1000, touchY: 3000 },
    },
  ];

  it('a touch Stimulus reads back as a press at that point', () => {
    const { messages } = run(parts(true), 0.1);
    const serial = messages.flatMap((m) => (m.type === 'serial' ? [m.text] : [])).join('');
    expect(serial.split('\r\n')[0]).toBe('1000');
  });

  it('no touch, no press', () => {
    const { messages } = run(parts(false), 0.1);
    const serial = messages.flatMap((m) => (m.type === 'serial' ? [m.text] : [])).join('');
    expect(serial).toBe('');
  });
});

// ---- Diagnoses for SPI, the LED line and the TM1637 line (#221, #232, #233) ---------------

/** What `busDiagnoses` needs, from test Parts, with the Run's report when there was one. */
function diagnoseParts(parts: readonly Part[], sample: Sample | null = null) {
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

const rulesAfterRun = (
  parts: readonly Part[],
  seconds = 0.2,
  extra: Parameters<typeof partsNetlist>[1] = [],
) => {
  const { sim } = run(parts, seconds, extra);
  return diagnoseParts(parts, { digital: sim.digitalState() } as unknown as Sample).map(
    (d) => d.rule,
  );
};

describe('Diagnoses for screens and LEDs', () => {
  const OLED = `#include <SPI.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128, 64, &SPI, 9, 8, 10);
void setup() {
  display.begin(SSD1306_SWITCHCAPVCC);
  display.fillRect(0, 0, 10, 8, 1);
  display.display();
}
void loop() {}
`;
  const oled = (
    pins: Readonly<Record<string, string>>,
    oledPins: Readonly<Record<string, string>> = {},
  ) => [
    uno(OLED, { D13: 'sck', D11: 'mosi', D10: 'cs', D9: 'dc', D8: 'res', ...pins }),
    part(oledSpi, {
      gnd: '0',
      vcc: 'M:5v',
      sck: 'sck',
      mosi: 'mosi',
      cs: 'cs',
      dc: 'dc',
      res: 'res',
      ...oledPins,
    }),
  ];

  it('a correctly wired SPI screen has no SPI Diagnosis', () => {
    expect(rulesAfterRun(oled({})).filter((r) => r.startsWith('spi'))).toEqual([]);
  });

  it("the screen's data in on the board's MISO is MOSI/MISO swapped", () => {
    const parts = oled({ D11: 'x', D12: 'mosi' });
    expect(diagnoseParts(parts).map((d) => d.rule)).toContain('spiMosiMisoSwapped');
  });

  it("the screen's clock off the board's SCK is a missing clock", () => {
    const parts = oled({ D13: 'x', D7: 'sck' });
    expect(diagnoseParts(parts).map((d) => d.rule)).toContain('spiNoSck');
  });

  it('CS on no board Pin is chip select not driven', () => {
    const parts = oled({ D10: 'x' }, { cs: 'floating' });
    const found = diagnoseParts(parts).find((d) => d.rule === 'spiCsNotDriven');
    expect(found?.components).toEqual(['S', 'M']);
  });

  it('a screen with its own ground is no common ground', () => {
    const parts = oled({}, { gnd: 'g2' });
    expect(diagnoseParts(parts).map((d) => d.rule)).toContain('spiNoCommonGround');
  });

  it('a Program using an SPI mode the screen does not take is a mode mismatch after the Run', () => {
    const program = OLED.replace(
      'display.begin(SSD1306_SWITCHCAPVCC);',
      'pinMode(10, OUTPUT);\n  SPI.begin();\n  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE3));\n  digitalWrite(10, LOW);\n  SPI.transfer(0xAF);\n  digitalWrite(10, HIGH);',
    )
      .replace('display.display();', '')
      .replace('display.fillRect(0, 0, 10, 8, 1);', '');
    const parts = [
      uno(program, { D13: 'sck', D11: 'mosi', D10: 'cs', D9: 'dc', D8: 'res' }),
      part(oledSpi, {
        gnd: '0',
        vcc: 'M:5v',
        sck: 'sck',
        mosi: 'mosi',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
      }),
    ];
    expect(rulesAfterRun(parts)).toContain('spiModeMismatch');
  });

  const NEO = `#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel strip(12, 6, NEO_GRB + NEO_KHZ800);
void setup() {
  strip.begin();
  strip.fill(strip.Color(0, 0, 40));
  strip.show();
}
void loop() {}
`;

  it('LED data straight from a board Pin with no capacitor: two gentle tips', () => {
    const parts = [uno(NEO, { D6: 'din' }), part(ledRing12, { gnd: '0', vcc: 'M:5v', din: 'din' })];
    const rules = diagnoseParts(parts).map((d) => d.rule);
    expect(rules).toContain('ledNoSeriesResistor');
    expect(rules).toContain('ledNoCapacitor');
  });

  it('with a series resistor and a capacitor there are no LED tips', () => {
    const parts: Part[] = [
      uno(NEO, { D6: 'd6' }),
      { id: 'R1', definition: resistor, pins: { '1': 'd6', '2': 'din' } },
      { id: 'C1', definition: capacitor, pins: { positive: 'M:5v', negative: '0' } },
      part(ledRing12, { gnd: '0', vcc: 'M:5v', din: 'din' }),
    ];
    const rules = diagnoseParts(parts).map((d) => d.rule);
    expect(rules).not.toContain('ledNoSeriesResistor');
    expect(rules).not.toContain('ledNoCapacitor');
  });

  it('3.3 V data into a 5 V ring works but is marginal', () => {
    const parts: Part[] = [
      {
        id: 'M',
        definition: esp32Board,
        pins: { GND: '0', GND_2: '0', '3V3': 'M:3v3', D5: 'din' },
        program: NEO.replace('strip(12, 6,', 'strip(12, 5,'),
      },
      part(ledRing12, { gnd: '0', vcc: 'ext5', din: 'din' }),
    ];
    const { sim, messages } = run(parts, 0.1, [V('ext', 'ext5', '0', 5)]);
    expect(lastLeds(messages)?.[0]).toBe(0x000028);
    const rules = diagnoseParts(parts, { digital: sim.digitalState() } as unknown as Sample).map(
      (d) => d.rule,
    );
    expect(rules).toContain('ledDataMarginal');
    expect(rules).not.toContain('ledDataLevel');
  });

  it("a Run's lost LED data and lost ground are reported against the chain", () => {
    const parts = [uno(NEO, { D6: 'din' }), part(ledRing12, { gnd: '0', vcc: 'M:5v', din: 'din' })];
    const sample = { digital: { M: { ledLevel: true, ledNoGround: true } } } as unknown as Sample;
    const found = diagnoseParts(parts, sample);
    expect(found.find((d) => d.rule === 'ledDataLevel')?.components).toEqual(['S', 'M']);
    expect(found.map((d) => d.rule)).toContain('ledNoCommonGround');
  });

  it('TM1637 with CLK and DIO swapped is a Diagnosis after the Run', () => {
    const parts = [
      uno(
        `#include <TM1637Display.h>
TM1637Display display(2, 3);
void setup() {
  display.showNumberDec(42);
}
void loop() {}
`,
        { D2: 'dio', D3: 'clk' },
      ),
      part(tm1637Display, { gnd: '0', vcc: 'M:5v', clk: 'clk', dio: 'dio' }),
    ];
    expect(rulesAfterRun(parts)).toContain('twoWireSwapped');
  });
});
