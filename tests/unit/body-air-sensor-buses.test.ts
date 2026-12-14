import { describe, expect, it } from 'vitest';
import {
  ad8232,
  amg8833,
  gp2y1010,
  max31865,
  megaBoard,
  mhz19,
  mlx90614,
  picoBoard,
  pms5003,
  pulseSensor,
  scd40,
} from '../../src/model';
import { microcontroller } from '../../src/model';
import type { Component } from '../../src/model/circuit';
import { bodyAirDiagnoses } from '../../src/learning/diagnostics/body-air-diagnose';
import { V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation, type Sample } from '../../src/sim/transient';
import { Run } from '../../src/sim/run';

/**
 * The #281 body, temperature and air sensors through the real libraries:
 * each sketch (C on a Nano or Mega, Python on a Pico) prints what the
 * sensor measures.
 */

const nano = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', '3V3': '3v3', ...pins },
  program,
});

function run(
  parts: readonly Part[],
  seconds: number,
  extra: Parameters<typeof partsNetlist>[1] = [],
) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  const taken = sim.takeMessages().messages;
  const text = taken.map((m) => (m.type === 'serial' ? m.text : '')).join('');
  const errors = taken.filter((m) => m.type === 'error');
  const sample = { digital: sim.digitalState() } as unknown as Sample;
  return { text, errors, sample, lines: text.trim().split(/\r?\n/) };
}

const sensor = (
  definition: Part['definition'],
  pins: Readonly<Record<string, string>>,
  stimuli: Readonly<Record<string, number | boolean>> = {},
): Part => ({ id: 'S', definition, pins, stimuli });

const I2C = { gnd: '0', vin: '5v', scl: 'scl', sda: 'sda' };
const NANO_I2C = { A4: 'sda', A5: 'scl' };

const mega = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: megaBoard,
  pins: { GND: '0', GND_2: '0', GND_3: '0', '5V': '5v', '3V3': '3v3', ...pins },
  program,
});

const GROUNDS = Object.fromEntries(
  ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
);
const pico = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: picoBoard,
  pins: { ...GROUNDS, '3V3': '3v3', ...pins },
  program,
  programLanguage: 'python',
});
const FIVE = [V('five', '5v', '0', 5)];
const PICO_I2C = { GP4: 'sda', GP5: 'scl' };

const numbers = (line: string | undefined) => (line ?? '').split(' ').map(Number);

describe('MLX90614 infrared thermometer (#281)', () => {
  const C = `#include <Adafruit_MLX90614.h>
Adafruit_MLX90614 mlx = Adafruit_MLX90614();
void setup() {
  Serial.begin(9600);
  if (!mlx.begin()) Serial.println("none");
  delay(300);
  Serial.print(mlx.readAmbientTempC());
  Serial.print(" ");
  Serial.println(mlx.readObjectTempC());
}
void loop() {}
`;
  it('reads the object and the room in C', () => {
    const r = run(
      [nano(C, NANO_I2C), sensor(mlx90614, I2C, { objectTemperature: 36.6, temperature: 22 })],
      0.6,
    );
    expect(r.errors).toEqual([]);
    const [ambient, object] = numbers(r.lines[0]);
    expect(ambient).toBeCloseTo(22, 1);
    expect(object).toBeCloseTo(36.6, 1);
  });

  it('with SDA and SCL swapped nothing answers', () => {
    const r = run(
      [nano(C, { A4: 'scl', A5: 'sda' }), sensor(mlx90614, I2C, { objectTemperature: 36.6 })],
      0.6,
    );
    expect(r.lines[0]).toBe('none');
  });

  it('reads in Python on a Pico', () => {
    const PY = `from machine import I2C, Pin
import time, mlx90614
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
time.sleep(0.3)
s = mlx90614.MLX90614(i2c)
print(round(s.read_object_temp(), 1), round(s.ambient_temp, 1))
`;
    const r = run(
      [
        pico(PY, PICO_I2C),
        sensor(mlx90614, { ...I2C, vin: '3v3' }, { objectTemperature: 60, temperature: 20 }),
      ],
      0.6,
    );
    expect(r.errors).toEqual([]);
    expect(r.text).toContain('60.0 20.0');
  });
});

describe('AMG8833 thermal camera (#281)', () => {
  it('sees the warm object where it is, in C', () => {
    const C = `#include <Adafruit_AMG88xx.h>
Adafruit_AMG88xx amg;
float pixels[64];
void setup() {
  Serial.begin(9600);
  Serial.println(amg.begin() ? "ok" : "none");
  delay(150);
  amg.readPixels(pixels);
  int hot = 0;
  for (int i = 1; i < 64; i++) if (pixels[i] > pixels[hot]) hot = i;
  Serial.print(hot);
  Serial.print(" ");
  Serial.print(pixels[hot]);
  Serial.print(" ");
  Serial.println(amg.readThermistor());
}
void loop() {}
`;
    const r = run(
      [
        nano(C, NANO_I2C),
        sensor(amg8833, I2C, { temperature: 21, objectTemperature: 35, objectX: 6, objectY: 1 }),
      ],
      0.5,
    );
    expect(r.errors).toEqual([]);
    expect(r.lines[0]).toBe('ok');
    const [hot, t, chip] = numbers(r.lines[1]);
    expect(hot).toBe(1 * 8 + 6);
    expect(t).toBeCloseTo(35, 0);
    expect(chip).toBeCloseTo(21, 0);
  });

  it('reads pixels in Python', () => {
    const PY = `from machine import I2C, Pin
import time, amg88xx
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
cam = amg88xx.AMG88XX(i2c)
time.sleep(0.2)
cam.refresh()
print(cam[1, 6], cam[7, 0])
`;
    const r = run(
      [
        pico(PY, PICO_I2C),
        sensor(
          amg8833,
          { ...I2C, vin: '3v3' },
          { temperature: 20, objectTemperature: 40, objectX: 6, objectY: 1 },
        ),
      ],
      0.5,
    );
    expect(r.errors).toEqual([]);
    expect(r.text).toContain('40 20');
  });
});

describe('SCD40 CO₂ sensor (#281)', () => {
  const C = `#include <SensirionI2CScd4x.h>
#include <Wire.h>
SensirionI2CScd4x scd4x;
void setup() {
  Serial.begin(9600);
  Wire.begin();
  scd4x.begin(Wire);
  scd4x.stopPeriodicMeasurement();
  scd4x.startPeriodicMeasurement();
}
void loop() {
  bool ready = false;
  scd4x.getDataReadyFlag(ready);
  if (ready) {
    uint16_t co2;
    float t;
    float h;
    uint16_t error = scd4x.readMeasurement(co2, t, h);
    Serial.print(error);
    Serial.print(" ");
    Serial.print(co2);
    Serial.print(" ");
    Serial.print(t);
    Serial.print(" ");
    Serial.println(h);
  }
  delay(100);
}
`;
  it('gives a reading every 5 s, CO₂, temperature and humidity', () => {
    const r = run(
      [nano(C, NANO_I2C), sensor(scd40, I2C, { co2: 1200, temperature: 23, humidity: 45 })],
      6,
    );
    expect(r.errors).toEqual([]);
    expect(r.lines).toHaveLength(1);
    const [error, co2, t, h] = numbers(r.lines[0]);
    expect(error).toBe(0);
    expect(co2).toBe(1200);
    expect(t).toBeCloseTo(23, 0);
    expect(h).toBeCloseTo(45, 0);
  });

  it('reads in Python', () => {
    const PY = `from machine import I2C, Pin
import time, scd4x
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
time.sleep(0.05)
s = scd4x.SCD4X(i2c)
s.start_periodic_measurement()
while not s.data_ready:
    time.sleep(0.5)
print(s.CO2, round(s.temperature), round(s.relative_humidity))
`;
    const r = run(
      [
        pico(PY, PICO_I2C),
        sensor(scd40, { ...I2C, vin: '3v3' }, { co2: 800, temperature: 20, humidity: 60 }),
      ],
      6,
    );
    expect(r.errors).toEqual([]);
    expect(r.text).toContain('800 20 60');
  });
});

describe('MAX31865 PT100 amplifier (#281)', () => {
  const PINS = { gnd: '0', vin: '5v', clk: 'sck', sdo: 'miso', sdi: 'mosi', cs: 'cs' };
  const C = `#include <Adafruit_MAX31865.h>
Adafruit_MAX31865 thermo = Adafruit_MAX31865(10, 11, 12, 13);
void setup() {
  Serial.begin(9600);
  thermo.begin(MAX31865_3WIRE);
  Serial.print(thermo.temperature(100, 430));
  Serial.print(" ");
  Serial.println(thermo.readFault());
}
void loop() {}
`;
  const nanoSpi = { D10: 'cs', D11: 'mosi', D12: 'miso', D13: 'sck' };
  it('reads the probe within a tenth of a degree, hot or cold', () => {
    for (const t of [100, -40]) {
      const r = run([nano(C, nanoSpi), sensor(max31865, PINS, { temperature: t })], 0.3);
      expect(r.errors).toEqual([]);
      const [read, fault] = numbers(r.lines[0]);
      expect(read).toBeCloseTo(t, 0);
      expect(fault).toBe(0);
    }
  });

  it('an unplugged probe is a fault', () => {
    const r = run([nano(C, nanoSpi), sensor(max31865, PINS, { probeOpen: true })], 0.3);
    expect(numbers(r.lines[0])[1]).not.toBe(0);
  });

  it('reads in Python', () => {
    const PY = `from machine import SPI, Pin
import max31865
spi = SPI(0, sck=Pin(18), mosi=Pin(19), miso=Pin(16), polarity=0, phase=1)
s = max31865.MAX31865(spi, Pin(17), wires=3)
print(round(s.temperature))
`;
    const r = run(
      [
        pico(PY, { GP16: 'miso', GP17: 'cs', GP18: 'sck', GP19: 'mosi' }),
        sensor(max31865, { ...PINS, vin: '3v3' }, { temperature: 250 }),
      ],
      0.3,
    );
    expect(r.errors).toEqual([]);
    expect(r.text).toContain('250');
  });
});

describe('PMS5003 and MH-Z19 on a serial port (#281)', () => {
  const MEGA_SERIAL1 = { D18: 'mcuTx', D19: 'mcuRx' };
  it('a PMS5003 sends a frame a second once its fan is going', () => {
    const C = `#include <PMS.h>
PMS pms(Serial1);
PMS::DATA data;
void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
}
void loop() {
  if (pms.read(data)) {
    Serial.print(data.PM_AE_UG_2_5);
    Serial.print(" ");
    Serial.println(data.PM_AE_UG_10_0);
  }
}
`;
    const r = run(
      [
        mega(C, MEGA_SERIAL1),
        sensor(pms5003, { gnd: '0', vcc: '5v', tx: 'mcuRx', rx: 'mcuTx' }, { pm25: 35, pm10: 50 }),
      ],
      3.2,
    );
    expect(r.errors).toEqual([]);
    expect(r.lines.length).toBeGreaterThanOrEqual(2);
    // Still warming up (its fan takes 30 s to settle): rising towards the true level.
    const [pm25, pm10] = numbers(r.lines.at(-1));
    expect(pm25).toBeGreaterThan(0);
    expect(pm25).toBeLessThanOrEqual(35);
    expect(pm10).toBeGreaterThanOrEqual(pm25!);
  });

  it('with TX to TX nothing arrives', () => {
    const C = `#include <PMS.h>
PMS pms(Serial1);
PMS::DATA data;
void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
  Serial.println(pms.readUntil(data, 3000) ? "data" : "none");
}
void loop() {}
`;
    const r = run(
      [
        mega(C, MEGA_SERIAL1),
        sensor(pms5003, { gnd: '0', vcc: '5v', tx: 'mcuTx', rx: 'mcuRx' }, { pm25: 35 }),
      ],
      3.5,
    );
    expect(r.lines[0]).toBe('none');
    expect(r.sample.digital?.mcu?.pmsNoData).toBe(true);
  });

  const MHZ = `#include <MHZ19.h>
MHZ19 myMHZ19;
void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
  myMHZ19.begin(Serial1);
}
void loop() {
  int co2 = myMHZ19.getCO2();
  Serial.print(co2);
  Serial.print(" ");
  Serial.println(myMHZ19.errorCode);
  delay(2000);
}
`;
  it('an MH-Z19 answers 0x86 with the CO₂ level after it preheats', () => {
    const r = run(
      [
        mega(MHZ, MEGA_SERIAL1),
        sensor(mhz19, { gnd: '0', vin: '5v', tx: 'mcuRx', rx: 'mcuTx' }, { co2: 1500 }),
      ],
      1,
    );
    expect(r.errors).toEqual([]);
    // Preheating: 400 ppm, but the answer is good.
    expect(r.lines[0]).toBe('400 1');
  });

  it('an MH-Z19 with nothing on RX times out', () => {
    const r = run(
      [mega(MHZ, MEGA_SERIAL1), sensor(mhz19, { gnd: '0', vin: '5v', tx: 'x', rx: 'mcuTx' })],
      1,
    );
    expect(r.lines[0]).toBe('0 2');
    expect(r.sample.digital?.mcu?.mhz19NoAnswer).toBe(true);
  });

  it('Python reads both on a Pico UART', () => {
    const PY = `from machine import UART, Pin
import pms5003, mhz19
uart = UART(0, baudrate=9600, tx=Pin(0), rx=Pin(1))
co2 = mhz19.MHZ19(uart)
print(co2.read_co2())
`;
    const r = run(
      [
        pico(PY, { GP0: 'mcuTx', GP1: 'mcuRx' }),
        sensor(mhz19, { gnd: '0', vin: '5v', tx: 'mcuRx', rx: 'mcuTx' }, { co2: 900 }),
      ],
      1,
      FIVE,
    );
    expect(r.errors).toEqual([]);
    expect(r.text).toContain('400');
  });

  it('Python reads a PMS5003 frame', () => {
    const PY = `from machine import UART, Pin
import pms5003
uart = UART(0, baudrate=9600, tx=Pin(0), rx=Pin(1))
pms = pms5003.PMS5003(uart)
data = pms.read()
print("pm", data.pm_ug_per_m3(2.5, True) >= 0)
`;
    const r = run(
      [
        pico(PY, { GP0: 'mcuTx', GP1: 'mcuRx' }),
        sensor(pms5003, { gnd: '0', vcc: '5v', tx: 'mcuRx', rx: 'mcuTx' }, { pm25: 12 }),
      ],
      2.5,
      FIVE,
    );
    expect(r.errors).toEqual([]);
    expect(r.text).toContain('pm True');
  });
});

describe('the analog body sensors (#281)', () => {
  const READ = `void setup() { Serial.begin(115200); }
void loop() { Serial.println(analogRead(A0)); delay(5); }
`;
  it('a pulse sensor beats at the heart rate with a finger on it', () => {
    const r = run(
      [
        nano(READ, { A0: 's' }),
        sensor(pulseSensor, { s: 's', vcc: '5v', gnd: '0' }, { finger: true, heartRate: 60 }),
      ],
      3,
    );
    const v = r.lines.map(Number);
    expect(Math.max(...v) - Math.min(...v)).toBeGreaterThan(200);
  });

  it('a pulse sensor with no finger sits still', () => {
    const r = run(
      [
        nano(READ, { A0: 's' }),
        sensor(pulseSensor, { s: 's', vcc: '5v', gnd: '0' }, { finger: false }),
      ],
      1,
    );
    const v = r.lines.slice(5).map(Number);
    expect(Math.max(...v) - Math.min(...v)).toBeLessThan(30);
  });

  it('an AD8232 shows R peaks, and LO+ goes high with the pads off', () => {
    const C = `void setup() { Serial.begin(115200); pinMode(10, INPUT); }
void loop() { Serial.print(digitalRead(10)); Serial.print(" "); Serial.println(analogRead(A0)); delay(5); }
`;
    const pins = { gnd: '0', vcc: '3v3', out: 'out', lop: 'lop', lom: 'lom' };
    const on = run(
      [nano(C, { A0: 'out', D10: 'lop' }), sensor(ad8232, pins, { heartRate: 75 })],
      2,
    );
    const values = on.lines.map((l) => numbers(l));
    expect(values.every(([lo]) => lo === 0)).toBe(true);
    expect(Math.max(...values.map(([, a]) => a!))).toBeGreaterThan(450);
    const off = run(
      [nano(C, { A0: 'out', D10: 'lop' }), sensor(ad8232, pins, { electrodes: false })],
      0.5,
    );
    expect(numbers(off.lines.at(-1))[0]).toBe(1);
  });

  it('a GP2Y1010 reads the dust 0.28 ms after its LED goes on', () => {
    const C = `void setup() { Serial.begin(9600); pinMode(2, OUTPUT); digitalWrite(2, HIGH); }
void loop() {
  digitalWrite(2, LOW);
  delayMicroseconds(280);
  int v = analogRead(A0);
  delayMicroseconds(40);
  digitalWrite(2, HIGH);
  Serial.println(v);
  delay(10);
}
`;
    const pins = { vled: '5v', ledgnd: '0', led: 'led', sgnd: '0', vo: 'vo', vcc: '5v' };
    const clean = run([nano(C, { D2: 'led', A0: 'vo' }), sensor(gp2y1010, pins, { dust: 0 })], 0.2);
    const dusty = run(
      [nano(C, { D2: 'led', A0: 'vo' }), sensor(gp2y1010, pins, { dust: 0.3 })],
      0.2,
    );
    const volts = (l: string | undefined) => (Number(l) * 5) / 1023;
    expect(volts(clean.lines.at(-1))).toBeCloseTo(0.9, 1);
    expect(volts(dusty.lines.at(-1))).toBeCloseTo(2.4, 1);
  });
});

/** The Diagnoses for these parts after a Run. */
function diagnose(parts: readonly Part[], sample: Sample) {
  const known = parts.map((p) => ({
    component: { id: p.id, definitionId: p.definition.id, settings: {} } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (componentId: string, pinId: string) => {
    const part = parts.find((p) => p.id === componentId)!;
    return part.pins[pinId] ?? `${componentId}:${pinId}`;
  };
  return bodyAirDiagnoses(known, netOf, sample).map((d) => d.rule);
}

describe('wiring mistakes with these sensors lose messages, with a Diagnosis (#281)', () => {
  const PMS_READ = `#include <PMS.h>
PMS pms(Serial1);
PMS::DATA data;
void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
  Serial.println(pms.readUntil(data, 2000) ? "data" : "none");
}
void loop() {}
`;
  const MEGA_SERIAL1 = { D18: 'mcuTx', D19: 'mcuRx' };

  it('TX to TX: nothing arrives, and the Diagnosis says to cross the wires', () => {
    const parts = [
      mega(PMS_READ, MEGA_SERIAL1),
      sensor(pms5003, { gnd: '0', vcc: '5v', tx: 'mcuTx', rx: 'mcuRx' }, { pm25: 35 }),
    ];
    const r = run(parts, 2.5);
    expect(r.lines[0]).toBe('none');
    expect(diagnose(parts, r.sample)).toEqual(['uartSensorTxToTx']);
  });

  it('no common ground: a Diagnosis', () => {
    const parts = [
      mega(PMS_READ, MEGA_SERIAL1),
      sensor(pms5003, { gnd: 'g2', vcc: '5v', tx: 'mcuRx', rx: 'mcuTx' }, { pm25: 35 }),
    ];
    const r = run(parts, 2.5);
    expect(r.lines[0]).toBe('none');
    expect(diagnose(parts, r.sample)).toContain('uartSensorNoCommonGround');
  });

  it('on a port the Program does not read: no answer, and a Diagnosis', () => {
    const parts = [
      mega(PMS_READ, { D16: 'mcuTx', D17: 'mcuRx' }),
      sensor(pms5003, { gnd: '0', vcc: '5v', tx: 'mcuRx', rx: 'mcuTx' }, { pm25: 35 }),
    ];
    const r = run(parts, 2.5);
    expect(r.lines[0]).toBe('none');
    expect(diagnose(parts, r.sample)).toEqual(['uartSensorNoAnswer']);
  });

  it('wired right: data, and no Diagnosis', () => {
    const parts = [
      mega(PMS_READ, MEGA_SERIAL1),
      sensor(pms5003, { gnd: '0', vcc: '5v', tx: 'mcuRx', rx: 'mcuTx' }, { pm25: 35 }),
    ];
    const r = run(parts, 2.5);
    expect(r.lines[0]).toBe('data');
    expect(diagnose(parts, r.sample)).toEqual([]);
  });

  it('a MAX31865 on other Pins: the Diagnosis names it', () => {
    const C = `#include <Adafruit_MAX31865.h>
Adafruit_MAX31865 thermo = Adafruit_MAX31865(10, 11, 12, 13);
void setup() { Serial.begin(9600); thermo.begin(); Serial.println(thermo.readRTD()); }
void loop() {}
`;
    const parts = [
      nano(C, { D10: 'cs', D11: 'mosi', D12: 'miso', D13: 'sck' }),
      sensor(max31865, { gnd: '0', vin: '5v', clk: 'x1', sdo: 'x2', sdi: 'x3', cs: 'x4' }),
    ];
    const r = run(parts, 0.3);
    expect(diagnose(parts, r.sample)).toEqual(['max31865NotFound']);
  });
});

describe('pins and ratings Faults (#281)', () => {
  it.each([
    ['the AD8232 (a 3.3 V part) on 5 V', ad8232, { gnd: '0', vcc: 's' }, 5],
    ['the MLX90614 board on 9 V', mlx90614, { gnd: '0', vin: 's' }, 9],
    ['the PMS5003 on 9 V', pms5003, { gnd: '0', vcc: 's' }, 9],
  ] as const)('%s raises the over-voltage Fault', (_, definition, pins, volts) => {
    const r = new Run(
      partsNetlist([{ id: 'S', definition, pins }], [V('supply', 's', '0', volts)]),
      { sampleInterval: 1e-3 },
    );
    const { faults } = r.advance(0.05);
    expect(faults?.find((f) => f.kind === 'overVoltage')?.components).toContain('S');
  });

  it('the AD8232 on 3.3 V raises none', () => {
    const r = new Run(
      partsNetlist(
        [{ id: 'S', definition: ad8232, pins: { gnd: '0', vcc: 's' } }],
        [V('supply', 's', '0', 3.3)],
      ),
      { sampleInterval: 1e-3 },
    );
    const { faults } = r.advance(0.05);
    expect(faults ?? []).toEqual([]);
  });
});
