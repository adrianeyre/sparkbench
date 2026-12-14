/**
 * Mission: Weather station on a screen (#238). A BME280 and an SSD1306 OLED
 * share one I2C bus on the Pico-style board: the Program reads temperature,
 * humidity and pressure and draws them, with a forecast from the pressure.
 * It starts with a MicroPython Program and has a C one too (`programs`).
 */
import { part } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import { exists, pin, sameNet, screenShows, type MissionSpec } from './types';

const WEATHER_PY = `from machine import Pin, I2C
import bme280, ssd1306
import time

# A weather station: the sensor and the screen share one I2C bus.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
oled = ssd1306.SSD1306_I2C(128, 64, i2c)
bme = bme280.BME280(i2c=i2c)

while True:
    temperature, pressure, humidity = bme.read_compensated_data()
    hpa = round(pressure / 100)
    oled.fill(0)
    oled.text('Weather', 0, 0)
    oled.text(str(round(temperature, 1)) + ' C', 0, 16)
    oled.text(str(round(humidity)) + ' %', 0, 28)
    oled.text(str(hpa) + ' hPa', 0, 40)
    # Low pressure brings clouds and rain; high pressure, clear skies.
    oled.text('Rain' if hpa < 1000 else 'Fair', 0, 54)
    oled.show()
    time.sleep(0.5)
`;

const WEATHER_C = `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <Adafruit_BME280.h>

// A weather station: the sensor and the screen share one I2C bus.
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
Adafruit_BME280 bme;

void setup() {
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  bme.begin(0x76);
}

void loop() {
  long hPa = bme.readPressure() / 100 + 0.5;
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(0, 0);
  oled.print("Weather");
  oled.setCursor(0, 16);
  oled.print(bme.readTemperature(), 1);
  oled.print(" C");
  oled.setCursor(0, 28);
  oled.print(bme.readHumidity(), 0);
  oled.print(" %");
  oled.setCursor(0, 40);
  oled.print(hPa);
  oled.print(" hPa");
  // Low pressure brings clouds and rain; high pressure, clear skies.
  oled.setCursor(0, 54);
  oled.print(hPa < 1000 ? "Rain" : "Fair");
  oled.display();
  delay(500);
}
`;

const pico = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('pico', 'pico-board', { GND: '-', ...pins }),
  program,
  programLanguage: 'python',
});

const P = (id: string) => pin('pico-board', id);

export const WEATHER_MISSIONS: MissionSpec[] = [
  {
    id: 'weather-station-on-a-screen',
    topic: 'screens-and-displays',
    title: 'Weather station on a screen',
    summary:
      'Build a weather station for a kitchen windowsill: a BME280 measures temperature, humidity and air pressure, and an OLED shows them with a forecast.',
    complete:
      'Your weather station works. Two parts share the same two wires, because each answers only to its own I2C address. Falling pressure is still how barometers forecast rain.',
    // The board's 3.3 V feeds the red rail, for the sensor and the screen.
    supply: null,
    parts: [
      pico(WEATHER_PY, { GP4: 'sda', GP5: 'scl', '3V3': '+' }),
      part('oled', 'oled-screen', { gnd: '-', vcc: '+', scl: 'scl', sda: 'sda' }),
      part('sensor', 'bme280', { vcc: '+', gnd: '-', scl: 'scl', sda: 'sda' }),
    ],
    programs: { pico: { python: WEATHER_PY, c: WEATHER_C } },
    steps: [
      {
        id: 'add-sensor',
        text: 'The board’s **Python** Program reads a **BME280** and draws its readings on an OLED. Select the board to read it.\n\nAdd the **BME280**. It runs on 3.3 V only: wire **VCC** to **3V3** and **GND** to **GND**. Then **SDA** to **GP4** and **SCL** to **GP5**.',
        add: ['sensor'],
        check: [
          exists('needs-sensor', 'bme280'),
          sameNet('sensor-not-powered', pin('bme280', 'vcc'), P('3V3')),
          sameNet('sensor-not-powered', pin('bme280', 'gnd'), P('GND')),
          sameNet('sensor-not-wired', pin('bme280', 'sda'), P('GP4')),
          sameNet('sensor-not-wired', pin('bme280', 'scl'), P('GP5')),
        ],
      },
      {
        id: 'add-screen',
        text: 'Now add the **OLED screen** on the same bus. Wire **GND** to **GND**, **VCC** to **3V3**, **SCL** to **GP5** and **SDA** to **GP4**. Press **Run**: the screen shows the weather.',
        add: ['oled'],
        check: [
          sameNet('screen-not-wired', pin('oled-screen', 'gnd'), P('GND')),
          sameNet('screen-not-wired', pin('oled-screen', 'vcc'), P('3V3')),
          sameNet('screen-not-wired', pin('oled-screen', 'scl'), P('GP5')),
          sameNet('screen-not-wired', pin('oled-screen', 'sda'), P('GP4')),
          screenShows('screen-blank', 'Fair', 'oled-screen'),
        ],
        play: [{ run: 1 }],
      },
      {
        id: 'storm',
        text: 'A storm is coming. Keep it running, select the sensor and lower its **Pressure** to **990 hPa**. The forecast changes to **Rain**.',
        tip: 'Press **Run**, then select the sensor and set **Pressure** to 990 hPa.',
        check: [
          screenShows('no-storm', '990 hPa', 'oled-screen'),
          screenShows('no-storm', 'Rain', 'oled-screen'),
        ],
        play: [{ run: 0.5 }, { stimulus: ['sensor', 'pressure', 990] }, { run: 1.2 }],
      },
    ],
    hints: {
      'needs-sensor': 'Drag a **BME280** from the **Parts** drawer.',
      'sensor-not-powered':
        'The BME280 needs **VCC** on **3V3** (not 5 V: it is a 3.3 V part) and **GND** on **GND**.',
      'sensor-not-wired': 'The sensor talks over I2C: **SDA** to **GP4** and **SCL** to **GP5**.',
      'screen-not-wired':
        'The screen needs four wires: **GND** to **GND**, **VCC** to **3V3**, **SCL** to **GP5** and **SDA** to **GP4**.',
      'screen-blank':
        'The screen shows no weather yet. Check **SDA** and **SCL** aren’t swapped on either part, then press **Run**. **Why isn’t it working?** can tell you more.',
      'no-storm':
        'The screen doesn’t show 990 hPa yet. Keep it running, select the sensor and set **Pressure** to 990.',
    },
    deeper: {
      'shared-bus':
        'The OLED answers at address 0x3C and the BME280 at 0x76, so the board can talk to each on the same two wires. With its SDO pin pulled high, the BME280 moves to 0x77, so two of them can share a bus too.',
      calibration:
        'Each BME280 is measured in the factory, and its own correction numbers are stored inside it. The library reads them once at the start, then uses them to turn every raw reading into °C, % and hPa.',
      forecast:
        'Air pressure at sea level is about 1013 hPa. Below about 1000 hPa, air rises, cools and forms clouds, so rain is likely. A real barometer also watches how fast the pressure falls: a quick drop means a storm.',
    },
  },
];
