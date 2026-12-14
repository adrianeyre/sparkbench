import { describe, expect, it } from 'vitest';
import {
  aht20,
  bme280,
  bmp280,
  microcontroller,
  PI_BOOT_TIME,
  piBoard,
  picoBoard,
  sgp30,
  SGP30_WARM_UP,
  sht31,
} from '../model';
import type { DigitalMessage } from './digital';
// The Python runtime first: its modules import the weather sensors' module.
import { REPL_GREETING } from './python';
import {
  aht20Bytes,
  BMX280_CALIBRATION,
  bmxHumidity,
  bmxMeasureTime,
  bmxPressure,
  bmxRaw,
  bmxTemperature,
  bmxTFine,
  sensirionCrc,
  sgp30Raw,
  sht31Bytes,
} from './environment-sensors';
import { altitude, seaLevelFor, parseCalibration } from './environment-libraries';
import { bme280Float } from './python/environment-modules';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { TransientSimulation } from './transient';

/**
 * The weather and air sensors (#238): each against its real Component
 * definition, read by a Program through the Built-in library that mirrors
 * the real one, in C on the Nano-style board and Python on the Pico-style one.
 */

const nano = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', '3V3': '3v3', ...pins },
  program,
});

const pico = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: picoBoard,
  pins: { GND: '0', '3V3': '3v3', GP4: 'sda', GP5: 'scl', ...pins },
  program,
  programLanguage: 'python',
});

const pi = (program: string): Part => ({
  id: 'mcu',
  definition: piBoard,
  pins: {
    ...Object.fromEntries(piBoard.pins.filter((p) => /^GND/.test(p.id)).map((p) => [p.id, '0'])),
    '3V3': '3v3',
    GPIO2: 'sda',
    GPIO3: 'scl',
  },
  program,
});

const serial = (messages: readonly DigitalMessage[]) =>
  messages
    .map((m) => (m.type === 'serial' ? m.text : m.type === 'error' ? JSON.stringify(m) : ''))
    .join('')
    .split(REPL_GREETING)[0]!;

function run(parts: readonly Part[], seconds: number) {
  const sim = new TransientSimulation(partsNetlist(parts, []), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  return serial(sim.takeMessages().messages);
}

const lines = (text: string) =>
  text
    .trim()
    .split('\r\n')
    .flatMap((l) => l.split('\n'))
    .filter((l) => l !== '');

const I2C = { scl: 'scl', sda: 'sda' };
const bmp = (stimuli: Record<string, number>, pins: Record<string, string> = {}): Part => ({
  id: 'B',
  definition: bmp280,
  pins: { vcc: '3v3', gnd: '0', ...I2C, ...pins },
  stimuli,
});
const bme = (stimuli: Record<string, number>, pins: Record<string, string> = {}): Part => ({
  id: 'E',
  definition: bme280,
  pins: { vcc: '3v3', gnd: '0', ...I2C, ...pins },
  stimuli,
});
const sht = (stimuli: Record<string, number>, pins: Record<string, string> = {}): Part => ({
  id: 'S',
  definition: sht31,
  pins: { vin: '5v', gnd: '0', ...I2C, ...pins },
  stimuli,
});
const aht = (stimuli: Record<string, number>): Part => ({
  id: 'A',
  definition: aht20,
  pins: { vin: '5v', gnd: '0', ...I2C },
  stimuli,
});
const sgp = (stimuli: Record<string, number>): Part => ({
  id: 'G',
  definition: sgp30,
  pins: { vin: '5v', gnd: '0', ...I2C },
  stimuli,
});

// ---- The chips' sums ---------------------------------------------------------------------

describe('the chips’ own sums (#238)', () => {
  it('Sensirion’s CRC-8 gives the datasheet’s 0x92 for 0xBEEF', () => {
    expect(sensirionCrc([0xbe, 0xef])).toBe(0x92);
  });

  it('Bosch’s compensation gives the datasheet’s worked example', () => {
    const tFine = bmxTFine(519888);
    expect(tFine).toBe(128422);
    expect(bmxTemperature(tFine)).toBe(25.08);
    expect(bmxPressure(415148, tFine)).toBeCloseTo(100653.27, 1);
  });

  it.each([
    [-20, 300, 0],
    [21.5, 1013.25, 45],
    [60, 1100, 99],
  ])('raw readings found for %s °C, %s hPa, %s %% compensate back', (c, hPa, rh) => {
    const raw = bmxRaw(c, hPa, rh);
    expect(bmxTemperature(raw.tFine)).toBeCloseTo(c, 2);
    expect(bmxPressure(raw.adcP, raw.tFine) / 100).toBeCloseTo(hPa, 1);
    expect(bmxHumidity(raw.adcH, raw.tFine)).toBeCloseTo(rh, 1);
    const f = bme280Float(BMX280_CALIBRATION, raw.adcT, raw.adcP, raw.adcH);
    expect(f.t).toBeCloseTo(c, 1);
    expect(f.p / 100).toBeCloseTo(hPa, 0);
    expect(f.h).toBeCloseTo(rh, 0);
  });

  it('a measurement takes the datasheet’s typical time', () => {
    expect(bmxMeasureTime(1, 1)).toBeCloseTo(0.0055, 6);
    expect(bmxMeasureTime(5, 5, 5)).toBeCloseTo(0.098, 6);
  });

  it('the calibration bytes parse back to the coefficients', () => {
    const le = (v: number) => [v & 0xff, (v >> 8) & 0xff];
    const c = BMX280_CALIBRATION;
    const low = [c.T1, c.T2, c.T3, c.P1, c.P2, c.P3, c.P4, c.P5, c.P6, c.P7, c.P8, c.P9].flatMap(
      le,
    );
    const high = [...le(c.H2), c.H3, c.H4 >> 4, (c.H4 & 15) | ((c.H5 & 15) << 4), c.H5 >> 4, c.H6];
    expect(parseCalibration([...low, 0, c.H1], high)).toEqual(c);
  });

  it('altitude and sea-level pressure are each other’s inverse', () => {
    expect(altitude(1013.25, 1013.25)).toBe(0);
    expect(altitude(899, 1013.25)).toBeCloseTo(1000, -1);
    expect(seaLevelFor(altitude(950, 1013.25), 950)).toBeCloseTo(1013.25, 1);
  });

  it('readings carry their CRCs', () => {
    const b = sht31Bytes(25, 50);
    expect(b[2]).toBe(sensirionCrc(b.slice(0, 2)));
    expect(b[5]).toBe(sensirionCrc(b.slice(3, 5)));
    const a = aht20Bytes(0x18, 25, 50);
    expect(a[6]).toBe(sensirionCrc(a.slice(0, 6)));
  });

  it('the SGP30’s raw signals fall as there is more gas', () => {
    expect(sgp30Raw(2000, 0).h2).toBeLessThan(sgp30Raw(400, 0).h2);
    expect(sgp30Raw(400, 500).ethanol).toBeLessThan(sgp30Raw(400, 0).ethanol);
  });
});

// ---- BMP280 and BME280 in C -----------------------------------------------------------------

const BMP_C = (begin: string) => `#include <Wire.h>
#include <Adafruit_BMP280.h>
Adafruit_BMP280 bmp;
void setup() {
  Serial.begin(9600);
  Serial.println(bmp.begin(${begin}));
  Serial.println(bmp.sensorID(), HEX);
}
void loop() {
  Serial.print(bmp.readTemperature());
  Serial.print(" ");
  Serial.print(bmp.readPressure() / 100);
  Serial.print(" ");
  Serial.println(bmp.readAltitude(1013.25), 0);
  delay(200);
}
`;

describe('Adafruit_BMP280 and Adafruit_BME280 (#238)', () => {
  it('a BMP280 at 0x76 reads temperature, pressure and altitude', () => {
    const out = lines(
      run(
        [nano(BMP_C('0x76'), { A4: 'sda', A5: 'scl' }), bmp({ temperature: 23.4, pressure: 899 })],
        0.6,
      ),
    );
    expect(out.slice(0, 2)).toEqual(['1', '58']);
    const [t, p, h] = out.at(-1)!.split(' ').map(Number);
    expect(t).toBeCloseTo(23.4, 1);
    expect(p).toBeCloseTo(899, 0);
    expect(h).toBeCloseTo(altitude(899, 1013.25), -1);
  });

  it('SDO high moves it to 0x77, the library’s default: begin() at 0x76 fails', () => {
    const parts = (begin: string) => [
      nano(BMP_C(begin), { A4: 'sda', A5: 'scl' }),
      bmp({ temperature: 20, pressure: 1000 }, { sdo: '3v3' }),
    ];
    expect(lines(run(parts(''), 0.4))[0]).toBe('1');
    expect(lines(run(parts('0x76'), 0.4))[0]).toBe('0');
  });

  it('forced mode measures only when asked', () => {
    const program = `#include <Wire.h>
#include <Adafruit_BMP280.h>
Adafruit_BMP280 bmp;
void setup() {
  Serial.begin(9600);
  bmp.begin(0x76);
  bmp.setSampling(Adafruit_BMP280::MODE_FORCED, Adafruit_BMP280::SAMPLING_X2,
                  Adafruit_BMP280::SAMPLING_X16, Adafruit_BMP280::FILTER_OFF);
}
void loop() {
  if (bmp.takeForcedMeasurement()) {
    Serial.println(bmp.readPressure() / 100, 1);
  }
  delay(200);
}
`;
    const out = lines(
      run(
        [nano(program, { A4: 'sda', A5: 'scl' }), bmp({ temperature: 15, pressure: 1000.5 })],
        0.6,
      ),
    );
    expect(Number(out.at(-1))).toBeCloseTo(1000.5, 0);
  });

  it('a BME280 on hardware SPI reads temperature, humidity and pressure', () => {
    const program = `#include <SPI.h>
#include <Adafruit_BME280.h>
Adafruit_BME280 bme(10);
void setup() {
  Serial.begin(9600);
  Serial.println(bme.begin());
}
void loop() {
  Serial.print(bme.readTemperature());
  Serial.print(" ");
  Serial.print(bme.readHumidity());
  Serial.print(" ");
  Serial.println(bme.readPressure() / 100);
  delay(200);
}
`;
    const out = lines(
      run(
        [
          nano(program, { D13: 'sck', D11: 'mosi', D12: 'miso', D10: 'cs' }),
          bme(
            { temperature: -5.5, pressure: 1020, humidity: 63 },
            { scl: 'sck', sda: 'mosi', sdo: 'miso', csb: 'cs' },
          ),
        ],
        0.6,
      ),
    );
    expect(out[0]).toBe('1');
    expect(out.at(-1)!.split(' ').map(Number)).toEqual([-5.5, 63, 1020]);
  });

  it('a BME280 on software SPI, four Pins of the Program’s choosing', () => {
    const program = `#include <Adafruit_BME280.h>
Adafruit_BME280 bme(7, 6, 5, 4);
void setup() {
  Serial.begin(9600);
  Serial.println(bme.begin());
  Serial.println(bme.readHumidity(), 0);
}
void loop() {}
`;
    const out = lines(
      run(
        [
          nano(program, { D4: 'sck', D6: 'mosi', D5: 'miso', D7: 'cs' }),
          bme({ humidity: 41 }, { scl: 'sck', sda: 'mosi', sdo: 'miso', csb: 'cs' }),
        ],
        0.6,
      ),
    );
    expect(out).toEqual(['1', '41']);
  });

  it('begin() fails on a BMP280 when the Program expects a BME280', () => {
    const program = `#include <Wire.h>
#include <Adafruit_BME280.h>
Adafruit_BME280 bme;
void setup() {
  Serial.begin(9600);
  Serial.println(bme.begin(0x76));
}
void loop() {}
`;
    expect(lines(run([nano(program, { A4: 'sda', A5: 'scl' }), bmp({})], 0.4))).toEqual(['0']);
  });
});

// ---- SHT31, AHT20 and SGP30 in C ----------------------------------------------------------

describe('Adafruit_SHT31, Adafruit_AHTX0 and Adafruit_SGP30 (#238)', () => {
  it('SHT31: readBoth() fills both and says it worked; the heater warms it', () => {
    const program = `#include <Wire.h>
#include <Adafruit_SHT31.h>
Adafruit_SHT31 sht31 = Adafruit_SHT31();
void setup() {
  Serial.begin(9600);
  Serial.println(sht31.begin(0x44));
  float t, h;
  if (sht31.readBoth(&t, &h)) {
    Serial.print(t, 1);
    Serial.print(" ");
    Serial.println(h, 1);
  }
  sht31.heater(true);
  Serial.println(sht31.isHeaterEnabled());
  Serial.println(sht31.readTemperature(), 1);
}
void loop() {}
`;
    const out = lines(
      run([nano(program, { A4: 'sda', A5: 'scl' }), sht({ temperature: 31.2, humidity: 44 })], 0.4),
    );
    expect(out).toEqual(['1', '31.2 44.0', '1', '34.2']);
  });

  it('SHT31 with AD high is at 0x45', () => {
    const program = `#include <Wire.h>
#include <Adafruit_SHT31.h>
Adafruit_SHT31 sht31 = Adafruit_SHT31();
void setup() {
  Serial.begin(9600);
  Serial.println(sht31.begin(0x44));
  Serial.println(sht31.begin(0x45));
}
void loop() {}
`;
    const out = lines(run([nano(program, { A4: 'sda', A5: 'scl' }), sht({}, { ad: '5v' })], 0.4));
    expect(out).toEqual(['0', '1']);
  });

  it('AHTX0: getEvent() fills a humidity and a temperature event', () => {
    const program = `#include <Wire.h>
#include <Adafruit_AHTX0.h>
Adafruit_AHTX0 aht;
void setup() {
  Serial.begin(9600);
  Serial.println(aht.begin());
  sensors_event_t humidity, temp;
  aht.getEvent(&humidity, &temp);
  Serial.print(temp.temperature, 1);
  Serial.print(" ");
  Serial.println(humidity.relative_humidity, 1);
}
void loop() {}
`;
    const out = lines(
      run([nano(program, { A4: 'sda', A5: 'scl' }), aht({ temperature: 12.3, humidity: 77 })], 0.4),
    );
    expect(out).toEqual(['1', '12.3 77.0']);
  });

  it(`SGP30: 400 ppm and 0 ppb for ${SGP30_WARM_UP} s, then the air’s readings`, () => {
    const program = `#include <Wire.h>
#include <Adafruit_SGP30.h>
Adafruit_SGP30 sgp;
void setup() {
  Serial.begin(9600);
  Serial.println(sgp.begin());
}
void loop() {
  if (sgp.IAQmeasure()) {
    Serial.print(sgp.eCO2);
    Serial.print(" ");
    Serial.println(sgp.TVOC);
  }
  delay(1000);
}
`;
    const out = lines(
      run(
        [nano(program, { A4: 'sda', A5: 'scl' }), sgp({ eco2: 1500, tvoc: 220 })],
        SGP30_WARM_UP + 1.5,
      ),
    );
    expect(out[0]).toBe('1');
    expect(out[1]).toBe('400 0');
    expect(out.at(-1)).toBe('1500 220');
  });

  it('SGP30: getIAQBaseline() fills both words through its out-parameters', () => {
    const program = `#include <Wire.h>
#include <Adafruit_SGP30.h>
Adafruit_SGP30 sgp;
void setup() {
  Serial.begin(9600);
  sgp.begin();
  uint16_t eco2Base, tvocBase;
  if (sgp.getIAQBaseline(&eco2Base, &tvocBase)) {
    Serial.print(eco2Base, HEX);
    Serial.print(" ");
    Serial.println(tvocBase, HEX);
  }
}
void loop() {}
`;
    const out = lines(run([nano(program, { A4: 'sda', A5: 'scl' }), sgp({})], 0.4));
    expect(out).toEqual(['8973 8AAE']);
  });
});

// ---- MicroPython ---------------------------------------------------------------------------

describe('the weather sensor MicroPython modules (#238)', () => {
  it('every sensor answers a scan at its own address', () => {
    const program = `from machine import I2C, Pin
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
print(i2c.scan())
`;
    const out = run(
      [
        pico(program),
        { ...bmp({}), pins: { vcc: '3v3', gnd: '0', ...I2C } },
        { ...bme({}), pins: { vcc: '3v3', gnd: '0', ...I2C, sdo: '3v3' } },
        { ...sht({}), pins: { vin: '3v3', gnd: '0', ...I2C } },
        { ...aht({}), pins: { vin: '3v3', gnd: '0', ...I2C } },
        { ...sgp({}), pins: { vin: '3v3', gnd: '0', ...I2C } },
      ],
      0.3,
    );
    expect(out.trim()).toBe('[56, 68, 88, 118, 119]');
  });

  it('bmp280: temperature and pressure, and the use case it was given', () => {
    const program = `from machine import I2C, Pin
from bmp280 import BMP280, BMP280_CASE_WEATHER
import time
bmp = BMP280(I2C(0, sda=Pin(4), scl=Pin(5)), use_case=BMP280_CASE_WEATHER)
time.sleep(0.1)
print(bmp.chip_id, round(bmp.temperature, 1), round(bmp.pressure / 100, 1))
`;
    const out = run([pico(program), bmp({ temperature: 23.4, pressure: 990 })], 0.4);
    expect(out.trim()).toBe('88 23.4 990.0');
  });

  it('bme280: values as the driver formats them, and read_compensated_data()', () => {
    const program = `from machine import I2C, Pin
import bme280
bme = bme280.BME280(i2c=I2C(0, sda=Pin(4), scl=Pin(5)))
print(bme.values)
t, p, h = bme.read_compensated_data()
print(round(t), round(p / 100), round(h))
`;
    const out = lines(
      run([pico(program), bme({ temperature: 18, pressure: 1000, humidity: 55 })], 0.4),
    );
    expect(out).toEqual(["('18.00C', '1000.00hPa', '55.00%')", '18 1000 55']);
  });

  it('sht31: get_temp_humi()', () => {
    const program = `from machine import I2C, Pin
import sht31
sensor = sht31.SHT31(I2C(0, sda=Pin(4), scl=Pin(5)))
t, h = sensor.get_temp_humi()
print(round(t, 1), round(h, 1))
`;
    const out = run(
      [
        pico(program),
        { ...sht({ temperature: 31.2, humidity: 44 }), pins: { vin: '3v3', gnd: '0', ...I2C } },
      ],
      0.4,
    );
    expect(out.trim()).toBe('31.2 44.0');
  });

  it('ahtx0: temperature and relative_humidity', () => {
    const program = `from machine import I2C, Pin
import ahtx0
sensor = ahtx0.AHT20(I2C(0, sda=Pin(4), scl=Pin(5)))
print(round(sensor.temperature, 1), round(sensor.relative_humidity, 1))
`;
    const out = run(
      [
        pico(program),
        { ...aht({ temperature: 12.3, humidity: 77 }), pins: { vin: '3v3', gnd: '0', ...I2C } },
      ],
      0.5,
    );
    expect(out.trim()).toBe('12.3 77.0');
  });

  it('sgp30: warm-up, then eCO2 and TVOC', () => {
    const program = `from machine import I2C, Pin
import sgp30, time
sgp = sgp30.SGP30(I2C(0, sda=Pin(4), scl=Pin(5)))
print(sgp.iaq_measure())
time.sleep(${SGP30_WARM_UP})
print(sgp.eCO2, sgp.TVOC)
`;
    const out = lines(
      run(
        [
          pico(program),
          { ...sgp({ eco2: 1500, tvoc: 220 }), pins: { vin: '3v3', gnd: '0', ...I2C } },
        ],
        SGP30_WARM_UP + 0.5,
      ),
    );
    expect(out).toEqual(['[400, 0]', '1500 220']);
  });

  it('a missing sensor raises OSError', () => {
    const program = `from machine import I2C, Pin
import ahtx0
try:
    ahtx0.AHT20(I2C(0, sda=Pin(4), scl=Pin(5)))
except OSError as e:
    print('OSError')
`;
    expect(run([pico(program)], 0.3).trim()).toBe('OSError');
  });

  it('on the Pi-style board, sht31.SHT31() with no bus uses the board’s own', () => {
    const program = `import sht31
t, h = sht31.SHT31().get_temp_humi()
print(round(h))
`;
    const out = run(
      [pi(program), { ...sht({ humidity: 61 }), pins: { vin: '3v3', gnd: '0', ...I2C } }],
      PI_BOOT_TIME + 0.5,
    );
    expect(out.trim()).toBe('61');
  });
});

// ---- Supply ratings -------------------------------------------------------------------------

describe('a wrong or reversed supply is a Fault (#238)', () => {
  // Name, definition, supply Pin, a working supply, too high a supply.
  const modules = [
    ['BMP280 module', bmp280, 'vcc', 3.3, 5],
    ['BME280 module', bme280, 'vcc', 3.3, 5],
    ['SHT31 breakout', sht31, 'vin', 5, 9],
    ['AHT20 breakout', aht20, 'vin', 5, 9],
    ['SGP30 breakout', sgp30, 'vin', 5, 9],
  ] as const;

  it.each(modules)('%s: no Fault on a working supply', (_, definition, pin, working) => {
    expect(supplyFaults(definition, pin, working)).toEqual([]);
  });

  it.each(modules)('%s: too high a supply damages it', (_, definition, pin, __, high) => {
    expect(supplyFaults(definition, pin, high)).toContainEqual(OVER_VOLTAGE);
  });

  it.each(modules)('%s: a reversed supply damages it', (_, definition, pin, working) => {
    expect(supplyFaults(definition, pin, -working)).toContainEqual(REVERSED);
  });
});
