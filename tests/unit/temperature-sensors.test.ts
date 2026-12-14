import { describe, expect, it } from 'vitest';
import {
  ds18b20Probe,
  lm35,
  max6675Module,
  microcontroller,
  mq135Sensor,
  mq3Sensor,
  mq7Sensor,
  piBoard,
  picoBoard,
  type StimulusValue,
} from '../../src/model';
import type { Component } from '../../src/model/circuit';
import { temperatureDiagnoses } from '../../src/learning/diagnostics/temperature-diagnose';
import { DIAGNOSIS_RULES } from '../../src/learning/diagnostics/diagnose';
import type { BusTrace } from '../../src/sim/bus';
import { R, V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import {
  crc8,
  ds18b20ConversionTime,
  ds18b20Raw,
  max6675Word,
  romCode,
} from '../../src/sim/temperature-sensors';
import { Run } from '../../src/sim/run';
import { TransientSimulation, type Sample } from '../../src/sim/transient';

/**
 * The temperature and gas sensors (#238, ADR-0112): DS18B20 probes on a
 * simulated 1-Wire bus, the LM35, the MAX6675 thermocouple amplifier and the
 * MQ-7, MQ-135 and MQ-3 gas sensors, in C and Python, with the wiring
 * mistakes the Diagnoses name.
 */

const uno = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', '3V3': '3v3', ...pins },
  program,
});

const pico = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: picoBoard,
  pins: { GND: '0', '3V3': '3v3', ...pins },
  program,
  programLanguage: 'python',
});

const probe = (id: string, temperature: number, pins: Record<string, string> = {}): Part => ({
  id,
  definition: ds18b20Probe,
  pins: { gnd: '0', dq: 'dq', vdd: '5v', ...pins },
  stimuli: { temperature },
});

function run(parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1], seconds: number) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  let text = '';
  const traces: BusTrace[] = [];
  let t = 0;
  const advance = (dt: number) => {
    t += dt;
    sim.advance(t);
    for (const m of sim.takeMessages().messages) {
      if (m.type === 'serial') text += m.text;
      if (m.type === 'error') text += `ERROR ${JSON.stringify(m)}\n`;
      if (m.type === 'busTrace') traces.push(...m.traces);
    }
  };
  advance(seconds);
  return {
    sim,
    advance,
    text: () => text,
    lines: () => text.trim().split(/\r?\n/),
    traces,
    set(component: string, stimulus: string, value: StimulusValue) {
      sim.apply({ type: 'stimulus', component, stimulus, value });
    },
    voltage: (node: string) => sim.values().nodeVoltages[node] ?? 0,
  };
}

function diagnose(parts: readonly Part[], sample: Sample | null) {
  const known = parts.map((p) => ({
    component: { id: p.id, definitionId: p.definition.id, settings: {} } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (componentId: string, pinId: string) => {
    const part = parts.find((p) => p.id === componentId)!;
    return part.pins[pinId] ?? `${componentId}:${pinId}`;
  };
  return temperatureDiagnoses(known, netOf, sample);
}

const PULLUP = R('pullup', '5v', 'dq', 4700);

const DALLAS = `#include <OneWire.h>
#include <DallasTemperature.h>

OneWire oneWire(2);
DallasTemperature sensors(&oneWire);
DeviceAddress addr;

void setup() {
  Serial.begin(9600);
  sensors.begin();
  Serial.print("n=");
  Serial.println(sensors.getDeviceCount());
  if (sensors.getAddress(addr, 0)) {
    Serial.print("family=");
    Serial.println(addr[0], HEX);
  }
}

void loop() {
  sensors.requestTemperatures();
  Serial.print(sensors.getTempCByIndex(0));
  Serial.print(" ");
  Serial.println(sensors.getTempCByIndex(1));
}
`;

describe('DS18B20 on the 1-Wire bus (#238)', () => {
  it('ROM codes are 8 bytes with family 0x28 and a good CRC, one per probe', () => {
    const a = romCode('P1');
    const b = romCode('P2');
    expect(a).toHaveLength(8);
    expect(a[0]).toBe(0x28);
    expect(crc8(a)).toBe(0);
    expect(crc8(b)).toBe(0);
    expect(a).not.toEqual(b);
    // Maxim's own example: CRC of 02 1C B8 01 00 00 00 is A2.
    expect(crc8([0x02, 0x1c, 0xb8, 0x01, 0x00, 0x00, 0x00])).toBe(0xa2);
  });

  it('the conversion time and raw value follow the resolution', () => {
    expect(ds18b20ConversionTime(12)).toBeCloseTo(0.75, 6);
    expect(ds18b20ConversionTime(9)).toBeCloseTo(0.09375, 6);
    expect(ds18b20Raw(25.0625, 12)).toBe(0x0191);
    expect(ds18b20Raw(-10.125, 12)).toBe(0xff5e);
    expect(ds18b20Raw(25.0625, 9) & 0x7).toBe(0);
  });

  it('two probes on one wire, found by search, each read in C with DallasTemperature', () => {
    const x = run([uno(DALLAS, { D2: 'dq' }), probe('P1', 21.5), probe('P2', -3.25)], [PULLUP], 2);
    expect(x.text()).not.toContain('ERROR');
    expect(x.text()).toContain('n=2');
    expect(x.text()).toContain('family=28');
    const readings = x
      .lines()
      .at(-1)!
      .split(' ')
      .map(Number)
      .sort((p, q) => p - q);
    expect(readings).toEqual([-3.25, 21.5]);
    expect(
      diagnose([uno(DALLAS, { D2: 'dq' }), probe('P1', 21.5)], {
        digital: x.sim.digitalState(),
      } as unknown as Sample),
    ).toEqual([]);
  });

  it("emits one 'onewire' bus trace per reset, with every byte on the wire", () => {
    const x = run([uno(DALLAS, { D2: 'dq' }), probe('P1', 30)], [PULLUP], 1.5);
    const oneWire = x.traces.filter((t) => t.kind === 'onewire');
    expect(oneWire.length).toBeGreaterThan(2);
    const t = oneWire.find((tr) => tr.bytes[0] === 0xcc && tr.bytes[1] === 0x44);
    expect(t).toBeDefined();
    expect(t!.bitTime).toBe(60e-6);
    expect(t!.nets).toEqual({ DQ: 'dq' });
    expect(t!.high).toBe(5);
    // A Read Scratchpad by Match ROM: 55, the 8-byte ROM, BE, then 9 bytes back.
    const read = oneWire.find((tr) => tr.bytes[0] === 0x55 && tr.bytes[9] === 0xbe);
    expect(read?.bytes.slice(1, 9)).toEqual(romCode('P1'));
  });

  it('with no 4.7 kΩ pull-up nothing answers: −127 and the oneWireNoPullup Diagnosis', () => {
    const parts = [uno(DALLAS, { D2: 'dq' }), probe('P1', 21.5)];
    const x = run(parts, [], 1.5);
    expect(x.text()).toContain('n=0');
    expect(x.lines().at(-1)).toBe('-127.00 -127.00');
    const report = x.sim.digitalState()?.mcu;
    expect(report?.oneWireNoPullup).toBe(true);
    const found = diagnose(parts, { digital: x.sim.digitalState() } as unknown as Sample);
    expect(found.map((d) => d.rule)).toEqual(['oneWireNoPullup']);
    expect(found[0]!.data).toEqual({ pin: '2' });
    expect(found[0]!.components).toEqual(['mcu', 'P1']);
  });

  it('a probe on another pin than the Program uses: oneWireNotFound', () => {
    const parts = [uno(DALLAS, { D3: 'dq' }), probe('P1', 21.5)];
    const x = run(parts, [R('pullup2', '5v', 'mcu:D2', 4700), PULLUP], 1.5);
    expect(x.text()).toContain('n=0');
    const found = diagnose([uno(DALLAS, { D3: 'dq', D2: 'mcu:D2' }), probe('P1', 21.5)], {
      digital: x.sim.digitalState(),
    } as unknown as Sample);
    expect(found.map((d) => d.rule)).toEqual(['oneWireNotFound']);
  });

  it("a probe whose GND isn't joined to the board's: oneWireNoCommonGround", () => {
    const parts = [uno(DALLAS, { D2: 'dq' }), probe('P1', 21.5, { gnd: 'floating' })];
    const found = diagnose(parts, null);
    expect(found.map((d) => d.rule)).toEqual(['oneWireNoCommonGround']);
  });

  it('a probe with no VDD gives no reading (parasite power is not modelled)', () => {
    const x = run(
      [uno(DALLAS, { D2: 'dq' }), probe('P1', 21.5, { vdd: 'nothing' })],
      [PULLUP],
      1.5,
    );
    expect(x.text()).toContain('n=0');
  });

  it('setResolution(9) reads in 0.5 °C steps', () => {
    const program = `#include <OneWire.h>
#include <DallasTemperature.h>
OneWire oneWire(2);
DallasTemperature sensors(&oneWire);
void setup() {
  Serial.begin(9600);
  sensors.begin();
  sensors.setResolution(9);
  Serial.println(sensors.getResolution());
  Serial.println(sensors.millisToWaitForConversion(9));
}
void loop() {
  sensors.requestTemperatures();
  Serial.println(sensors.getTempCByIndex(0), 4);
  Serial.println(sensors.getTempFByIndex(0), 1);
  delay(200);
}
`;
    const x = run([uno(program, { D2: 'dq' }), probe('P1', 21.8)], [PULLUP], 1);
    expect(x.lines().slice(0, 2)).toEqual(['9', '94']);
    expect(x.lines()).toContain('21.5000');
    expect(x.lines()).toContain('70.7');
  });

  it('reads the 85 °C power-up value if the Program skips Convert T', () => {
    const program = `#include <OneWire.h>
OneWire ds(2);
byte data[9];
void setup() {
  Serial.begin(9600);
  ds.reset();
  ds.skip();
  ds.write(0xBE);
  for (int i = 0; i < 9; i++) data[i] = ds.read();
  int16_t raw = (data[1] << 8) | data[0];
  Serial.println(raw / 16.0);
  Serial.println(OneWire::crc8(data, 8) == data[8] ? "crc ok" : "crc bad");
}
void loop() {}
`;
    const x = run([uno(program, { D2: 'dq' }), probe('P1', 20)], [PULLUP], 0.2);
    expect(x.text()).not.toContain('ERROR');
    expect(x.lines()).toEqual(['85.00', 'crc ok']);
  });

  it('Python: onewire and ds18x20 scan two probes and read them on the Pico', () => {
    const program = `from machine import Pin
import onewire, ds18x20, time

ow = onewire.OneWire(Pin(15))
ds = ds18x20.DS18X20(ow)
roms = ds.scan()
print("found", len(roms), hex(roms[0][0]))
while True:
    ds.convert_temp()
    time.sleep_ms(750)
    temps = []
    for rom in roms:
        temps.append(ds.read_temp(rom))
    print(sorted(temps))
`;
    const x = run(
      [
        pico(program, { GP15: 'dq' }),
        probe('P1', 24.0625, { vdd: '3v3' }),
        probe('P2', 18.5, { vdd: '3v3' }),
      ],
      [R('pullup', '3v3', 'dq', 4700)],
      1.2,
    );
    expect(x.text()).not.toContain('ERROR');
    expect(x.lines()[0]).toBe('found 2 0x28');
    expect(x.lines().at(-1)).toBe('[18.5, 24.0625]');
  });

  it('Python: reset raises OneWireError when nothing answers', () => {
    const program = `from machine import Pin
import onewire
ow = onewire.OneWire(Pin(15))
try:
    ow.reset(True)
except onewire.OneWireError:
    print("no presence")
print(ow.reset())
`;
    const x = run([pico(program, { GP15: 'dq' })], [R('pullup', '3v3', 'dq', 4700)], 0.2);
    expect(x.lines().slice(0, 2)).toEqual(['no presence', 'False']);
  });
});

/** A Pi-style board running `program`, every GND on 0 and 3V3 on `3v3`. */
const pi = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: piBoard,
  pins: {
    ...Object.fromEntries(
      piBoard.pins.filter((p) => p.id.startsWith('GND')).map((p) => [p.id, '0']),
    ),
    '3V3': '3v3',
    ...pins,
  },
  program,
});

describe('w1thermsensor on the Pi-style board (#238)', () => {
  const program = `from w1thermsensor import W1ThermSensor, Unit
from w1thermsensor.errors import NoSensorFoundError
try:
    sensors = W1ThermSensor.get_available_sensors()
    print("found", len(sensors))
    sensor = W1ThermSensor()
    print("id", len(sensor.id))
    print(sensor.get_temperature())
    c, f = sensor.get_temperatures([Unit.DEGREES_C, Unit.DEGREES_F])
    print(f, sensor.get_temperature(Unit.DEGREES_F))
except NoSensorFoundError:
    print("no sensor")
`;

  it('reads a DS18B20 on GPIO4 with its 4.7 kΩ pull-up', () => {
    const x = run(
      [pi(program, { GPIO4: 'dq' }), probe('P1', 21.5, { vdd: '3v3' })],
      [R('pullup', '3v3', 'dq', 4700)],
      4,
    );
    expect(x.text()).not.toContain('ERROR');
    expect(x.lines().slice(0, 4)).toEqual(['found 1', 'id 12', '21.5', '70.7 70.7']);
  });

  it('finds no sensor without the pull-up', () => {
    const x = run([pi(program, { GPIO4: 'dq' }), probe('P1', 21.5, { vdd: '3v3' })], [], 2.5);
    expect(x.lines().slice(0, 2)).toEqual(['found 0', 'no sensor']);
  });

  it('the id is the ROM code’s serial, high byte first, and sensor_id picks a probe', () => {
    const code = `from w1thermsensor import W1ThermSensor
ids = []
for s in W1ThermSensor.get_available_sensors():
    ids.append(s.id)
ids.sort()
print(ids[1])
print(W1ThermSensor(sensor_id=ids[1]).get_temperature())
`;
    const x = run(
      [
        pi(code, { GPIO4: 'dq' }),
        probe('P1', 18.5, { vdd: '3v3' }),
        probe('P2', 30.25, { vdd: '3v3' }),
      ],
      [R('pullup', '3v3', 'dq', 4700)],
      3.5,
    );
    expect(x.text()).not.toContain('ERROR');
    const hexOf = (id: string) =>
      romCode(id)
        .slice(1, 7)
        .reverse()
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    const ids = [hexOf('P1'), hexOf('P2')].sort();
    expect(x.lines()[0]).toBe(ids[1]);
    expect(Number(x.lines()[1])).toBe(ids[1] === hexOf('P1') ? 18.5 : 30.25);
  });
});

const LM35_C = `void setup() { Serial.begin(9600); }
void loop() {
  float volts = analogRead(A0) * 5.0 / 1023.0;
  Serial.println(volts * 100.0, 1);
  delay(100);
}
`;

describe('LM35 (#238)', () => {
  it('puts out 10 mV per °C, which analogRead turns back into degrees', () => {
    const x = run(
      [
        uno(LM35_C, { A0: 'out' }),
        {
          id: 'T1',
          definition: lm35,
          pins: { vs: '5v', out: 'out', gnd: '0' },
          stimuli: { temperature: 25 },
        },
      ],
      [],
      0.3,
    );
    expect(x.voltage('out')).toBeCloseTo(0.25, 2);
    expect(Number(x.lines().at(-1))).toBeCloseTo(25, 0);
    x.set('T1', 'temperature', 80);
    x.advance(0.3);
    expect(x.voltage('out')).toBeCloseTo(0.8, 2);
    expect(Number(x.lines().at(-1))).toBeCloseTo(80, 0);
  });

  it('wired backwards across the supply it is damaged', () => {
    const r = new Run(
      partsNetlist(
        [{ id: 'T1', definition: lm35, pins: { vs: '0', out: 'out', gnd: '5v' } }],
        [V('V1', '5v', '0', 5)],
      ),
      { sampleInterval: 1e-3 },
    );
    const { faults } = r.advance(0.01);
    expect(faults?.find((f) => f.kind === 'overVoltage')?.components).toContain('T1');
  });
});

const MAX_C = `#include "max6675.h"

int thermoDO = 4;
int thermoCS = 5;
int thermoCLK = 6;
MAX6675 thermocouple(thermoCLK, thermoCS, thermoDO);

void setup() {
  Serial.begin(9600);
  delay(500);
}

void loop() {
  Serial.println(thermocouple.readCelsius());
  delay(250);
}
`;

const thermocouple = (pins: Record<string, string> = {}, temperature = 350): Part => ({
  id: 'TC',
  definition: max6675Module,
  pins: { gnd: '0', vcc: '5v', sck: 'sck', cs: 'cs', so: 'so', ...pins },
  stimuli: { temperature },
});

describe('MAX6675 thermocouple amplifier (#238)', () => {
  it('packs the temperature in quarter degrees, with the open-thermocouple bit', () => {
    expect(max6675Word(25, false)).toBe(100 << 3);
    expect(max6675Word(1023.75, false)).toBe(4095 << 3);
    expect(max6675Word(25, true) & 0x4).toBe(0x4);
  });

  it('C: readCelsius reads the probe over SPI, and NaN once the probe is open', () => {
    const parts = [uno(MAX_C, { D4: 'so', D5: 'cs', D6: 'sck' }), thermocouple()];
    const x = run(parts, [], 1.2);
    expect(x.text()).not.toContain('ERROR');
    expect(x.lines().at(-1)).toBe('350.00');
    x.set('TC', 'temperature', 812.3);
    x.advance(0.6);
    expect(x.lines().at(-1)).toBe('812.25');
    x.set('TC', 'probeOpen', true);
    x.advance(0.6);
    expect(x.lines().at(-1)).toBe('nan');
    expect(diagnose(parts, { digital: x.sim.digitalState() } as unknown as Sample)).toEqual([]);
  });

  it('SO on the wrong pin: no answer, and max6675NotFound names the pins', () => {
    const parts = [uno(MAX_C, { D7: 'so', D5: 'cs', D6: 'sck' }), thermocouple()];
    const x = run(parts, [], 1.2);
    expect(x.lines().at(-1)).toBe('nan');
    const found = diagnose(parts, { digital: x.sim.digitalState() } as unknown as Sample);
    expect(found.map((d) => d.rule)).toEqual(['max6675NotFound']);
    expect(found[0]!.data).toEqual({ sck: '6', cs: '5', so: '4' });
  });

  it("a module whose GND isn't joined to the board's: max6675NoCommonGround", () => {
    const parts = [
      uno(MAX_C, { D4: 'so', D5: 'cs', D6: 'sck' }),
      thermocouple({ gnd: 'floating' }),
    ];
    expect(diagnose(parts, null).map((d) => d.rule)).toEqual(['max6675NoCommonGround']);
  });

  it('Pi: spidev reads the MAX6675’s 16 bits on CE0', () => {
    const program = `import spidev, time
spi = spidev.SpiDev()
spi.open(0, 0)
spi.max_speed_hz = 1000000
time.sleep(0.3)
hi, lo = spi.xfer2([0, 0])
word = (hi << 8) | lo
print(word >> 3, (word >> 2) & 1)
`;
    const grounds = Object.fromEntries(
      piBoard.pins.filter((p) => p.id.startsWith('GND')).map((p) => [p.id, '0']),
    );
    const x = run(
      [
        {
          id: 'mcu',
          definition: piBoard,
          pins: { ...grounds, '3V3': '3v3', GPIO11: 'sck', GPIO8: 'cs', GPIO9: 'so' },
          program,
        },
        thermocouple({ vcc: '3v3' }, 100.5),
      ],
      [],
      2.5,
    );
    expect(x.text()).not.toContain('ERROR');
    expect(x.lines()).toContain('402 0');
  });

  it('Python: max6675 on the Pico reads the probe', () => {
    const program = `from machine import Pin
from max6675 import MAX6675
import time

tc = MAX6675(Pin(2), Pin(3), Pin(4))
while True:
    time.sleep_ms(300)
    print(tc.read(), tc.error())
`;
    const x = run(
      [pico(program, { GP2: 'sck', GP3: 'cs', GP4: 'so' }), thermocouple({ vcc: '3v3' }, 100.5)],
      [],
      1,
    );
    expect(x.text()).not.toContain('ERROR');
    expect(x.lines().at(-1)).toBe('100.5 0');
  });
});

const GAS_C = `void setup() { Serial.begin(9600); }
void loop() {
  Serial.print(analogRead(A0));
  Serial.print(" ");
  Serial.println(digitalRead(2));
  delay(100);
}
`;

describe('MQ-7, MQ-135 and MQ-3 gas sensors (#238)', () => {
  const gas = (definition: Part['definition'], value: number): Part => ({
    id: 'G1',
    definition,
    pins: { vcc: '5v', gnd: '0', ao: 'ao', do: 'do' },
    stimuli: { gas: value },
  });

  it.each([
    ['MQ-7', mq7Sensor, 30, 10, 1000],
    ['MQ-135', mq135Sensor, 20, 400, 3000],
    ['MQ-3', mq3Sensor, 10, 20, 2000],
  ] as const)(
    '%s: AO sits high while the heater warms, then rises with the gas',
    (_n, def, warmup, clean, dirty) => {
      const x = run([uno(GAS_C, { A0: 'ao', D2: 'do' }), gas(def, clean)], [], 1);
      // Warming up: AO high.
      expect(Number(x.lines().at(-1)!.split(' ')[0])).toBeGreaterThan(800);
      x.advance(warmup);
      const cleanReading = Number(x.lines().at(-1)!.split(' ')[0]);
      expect(cleanReading).toBeLessThan(600);
      x.set('G1', 'gas', dirty);
      x.advance(0.3);
      const dirtyReading = Number(x.lines().at(-1)!.split(' ')[0]);
      expect(dirtyReading).toBeGreaterThan(cleanReading + 30);
    },
  );

  it.each([mq7Sensor, mq135Sensor, mq3Sensor])(
    '$id: the heater draws about 150 mA from 5 V',
    (def) => {
      const draw = def.electrical.find((p) => p.id === 'draw');
      expect(draw?.kind).toBe('resistor');
      const ohms = Number((draw as { resistance: unknown }).resistance);
      expect(5 / ohms).toBeGreaterThan(0.14);
      expect(5 / ohms).toBeLessThan(0.17);
    },
  );
});

describe('Diagnosis rules (#238)', () => {
  it('every temperature rule has a place in the order', () => {
    for (const rule of [
      'oneWireNoPullup',
      'oneWireNoCommonGround',
      'oneWireNotFound',
      'max6675NoCommonGround',
      'max6675NotFound',
    ] as const)
      expect(DIAGNOSIS_RULES).toContain(rule);
  });
});
