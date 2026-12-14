import type { TemplateSpec } from '../layout';
import { ledWithResistor, part, res } from './parts';

/**
 * Templates for the temperature and gas sensors (#238, ADR-0112): DS18B20
 * probes on the 1-Wire bus, the LM35, the MAX6675 thermocouple amplifier and
 * the MQ-7, MQ-135 and MQ-3 gas sensors, each with a Program in C on the
 * Uno-style board and in MicroPython on the Pico-style board.
 */

export const DS18B20_C = `#include <OneWire.h>
#include <DallasTemperature.h>

// Two DS18B20 probes share one wire on D2, with a 4.7k pull-up to 5V.
OneWire oneWire(2);
DallasTemperature sensors(&oneWire);

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  sensors.begin();
  Serial.print("Found ");
  Serial.print(sensors.getDeviceCount());
  Serial.println(" probes.");
}

void loop() {
  sensors.requestTemperatures();  // every probe converts at once
  float warmest = -127;
  for (int i = 0; i < sensors.getDeviceCount(); i++) {
    float t = sensors.getTempCByIndex(i);
    Serial.print("Probe ");
    Serial.print(i + 1);
    Serial.print(": ");
    Serial.print(t);
    Serial.println(" C");
    if (t > warmest) warmest = t;
  }
  // The LED warns when either probe is warmer than 26 C.
  digitalWrite(13, warmest > 26 ? HIGH : LOW);
  delay(1000);
}
`;

export const DS18B20_PY = `from machine import Pin
import onewire, ds18x20, time

# Two DS18B20 probes on GP2, with a 4.7k pull-up to 3V3.
ds = ds18x20.DS18X20(onewire.OneWire(Pin(2)))
led = Pin(15, Pin.OUT)
roms = ds.scan()
print("Found", len(roms), "probes")

while True:
    ds.convert_temp()
    time.sleep_ms(750)  # a 12-bit reading takes 750 ms
    warmest = -100
    for rom in roms:
        t = ds.read_temp(rom)
        print("%.2f C" % t)
        warmest = max(warmest, t)
    led.value(1 if warmest > 26 else 0)
`;

const DS18B20_PI = `from w1thermsensor import W1ThermSensor, Unit
from gpiozero import LED
import time

# A DS18B20 probe on GPIO 4, the kernel's 1-Wire Pin, with a 4.7k pull-up to 3V3.
sensor = W1ThermSensor()
led = LED(17)
print("Found probe", sensor.id)

while True:
    celsius, fahrenheit = sensor.get_temperatures([Unit.DEGREES_C, Unit.DEGREES_F])
    print("%.2f C  %.1f F" % (celsius, fahrenheit))
    if celsius > 26:
        led.on()
    else:
        led.off()
    time.sleep(1)
`;

export const LM35_C = `// The LM35 on A0 puts out 10 mV for every degree Celsius.
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}

void loop() {
  float volts = analogRead(A0) * 5.0 / 1023.0;
  float celsius = volts * 100.0;
  Serial.print(celsius, 1);
  Serial.println(" C");
  digitalWrite(13, celsius > 30 ? HIGH : LOW);  // too hot: LED on
  delay(500);
}
`;

const LM35_PY = `from machine import Pin, ADC
import time

# The LM35 on GP26 puts out 10 mV for every degree Celsius.
sensor = ADC(26)
led = Pin(15, Pin.OUT)

while True:
    volts = sensor.read_u16() * 3.3 / 65535
    celsius = volts * 100
    print("%.1f C" % celsius)
    led.value(1 if celsius > 30 else 0)
    time.sleep_ms(500)
`;

export const MAX6675_C = `#include "max6675.h"

// The MAX6675 reads the K-type thermocouple in the oven.
int thermoDO = 4;
int thermoCS = 5;
int thermoCLK = 6;
MAX6675 thermocouple(thermoCLK, thermoCS, thermoDO);

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  delay(500);  // let the MAX6675 make its first reading
}

void loop() {
  float c = thermocouple.readCelsius();
  if (isnan(c)) {
    Serial.println("Thermocouple open: check the probe.");
  } else {
    Serial.print(c);
    Serial.println(" C");
  }
  digitalWrite(13, c >= 180 ? HIGH : LOW);  // the oven is ready
  delay(1000);
}
`;

const MAX6675_PY = `from machine import Pin
from max6675 import MAX6675
import time

# The MAX6675 on GP2 (SCK), GP3 (CS) and GP4 (SO).
tc = MAX6675(Pin(2), Pin(3), Pin(4))
led = Pin(15, Pin.OUT)

while True:
    time.sleep(1)
    c = tc.read()
    if tc.error():
        print("Thermocouple open: check the probe.")
    else:
        print("%.2f C" % c)
    led.value(1 if c >= 180 else 0)
`;

const MQ7_C = `// The MQ-7 on A0 reads higher as carbon monoxide (CO) rises.
const int ALARM = 500;  // about 100 ppm of CO

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  Serial.println("Warming up the sensor...");
  delay(30000);  // the heater needs about 30 s
}

void loop() {
  int reading = analogRead(A0);
  Serial.println(reading);
  digitalWrite(13, reading > ALARM ? HIGH : LOW);
  delay(500);
}
`;

const MQ7_PY = `from machine import Pin, ADC
import time

# The MQ-7's AO, divided by 10k and 20k to fit the 3.3 V ADC on GP26.
sensor = ADC(26)
led = Pin(15, Pin.OUT)
ALARM = 32000  # about 100 ppm of CO

print("Warming up the sensor...")
time.sleep(30)
while True:
    reading = sensor.read_u16()
    print(reading)
    led.value(1 if reading > ALARM else 0)
    time.sleep_ms(500)
`;

export const MQ135_C = `// The MQ-135 on A0: fresh air reads about 400 ppm of CO2.
const float RLOAD = 10.0;  // the module's load resistor, kilohms
const float RZERO = 76.63; // the sensor in clean air, kilohms

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);  // red: stuffy
  pinMode(12, OUTPUT);  // green: fresh
  Serial.println("Warming up the sensor...");
  delay(20000);
}

void loop() {
  int reading = analogRead(A0);
  float rs = (1023.0 / reading - 1.0) * RLOAD;
  float ppm = 116.6 * pow(rs / RZERO, -2.769);
  Serial.print("CO2: ");
  Serial.print(ppm, 0);
  Serial.println(ppm > 1000 ? " ppm  Stuffy! Open a window." : " ppm  Fresh");
  digitalWrite(13, ppm > 1000 ? HIGH : LOW);
  digitalWrite(12, ppm > 1000 ? LOW : HIGH);
  delay(1000);
}
`;

export const MQ135_PY = `from machine import Pin, ADC
import time

# The MQ-135's AO, divided by 10k and 20k to fit the 3.3 V ADC on GP26.
RLOAD = 7.5    # the module's 10k load beside the 30k divider, kilohms
RZERO = 76.63  # the sensor in clean air, kilohms
sensor = ADC(26)
red = Pin(15, Pin.OUT)
green = Pin(14, Pin.OUT)

print("Warming up the sensor...")
time.sleep(20)
while True:
    volts = sensor.read_u16() * 3.3 / 65535 * 1.5  # undo the divider
    rs = (5.0 / volts - 1) * RLOAD
    ppm = 116.6 * (rs / RZERO) ** -2.769
    stuffy = ppm > 1000
    print("CO2: %d ppm  %s" % (ppm, "Stuffy! Open a window." if stuffy else "Fresh"))
    red.value(1 if stuffy else 0)
    green.value(0 if stuffy else 1)
    time.sleep(1)
`;

const MQ3_C = `// The MQ-3 on A0 reads higher with more alcohol in the breath.
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  Serial.println("Warming up the sensor...");
  delay(10000);
}

void loop() {
  int reading = analogRead(A0);
  Serial.print("Alcohol: ");
  Serial.println(reading);
  digitalWrite(13, reading > 150 ? HIGH : LOW);  // over the limit
  delay(500);
}
`;

const MQ3_PY = `from machine import Pin, ADC
import time

# The MQ-3's AO, divided by 100k and 200k to fit the 3.3 V ADC on GP26.
# Its 200k load resistor is large, so the divider must be large too.
sensor = ADC(26)
led = Pin(15, Pin.OUT)

print("Warming up the sensor...")
time.sleep(10)
while True:
    reading = sensor.read_u16()
    print("Alcohol:", reading)
    led.value(1 if reading > 6000 else 0)  # over the limit
    time.sleep_ms(500)
`;

/** An Uno-style board powered from the top rail, with its 5V pin on `v5`. */
const uno = (pins: Record<string, string>, program: string) => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});

/** A Pico-style board running Python, grounded to the bottom rail; VBUS (5 V) on `v5`. */
const pico = (pins: Record<string, string>, program: string) => ({
  ...part('pico', 'pico-board', { GND: '-', VBUS: 'v5', ...pins }),
  program,
  programLanguage: 'python' as const,
});

/** A Pi-style board running Python, grounded to the bottom rail. */
const pi = (pins: Record<string, string>, program: string) => ({
  ...part('pi', 'pi-board', { GND: '-', ...pins }),
  program,
  programLanguage: 'python' as const,
});

const probe = (id: string, vdd: string) => part(id, 'ds18b20-probe', { gnd: '-', dq: 'dq', vdd });

const thermocouple = (vcc: string) =>
  part('thermocouple', 'max6675-module', { gnd: '-', vcc, sck: 'sck', cs: 'cs', so: 'so' });

/** A gas sensor module on 5 V, AO on `ao`. */
const gas = (def: string) => part('gas', def, { vcc: 'v5', gnd: '-', ao: 'ao', do: 'do' });

/** AO divided by `top` and twice `top` to `adc`, so 5 V becomes 3.3 V. */
const divider = (top = 10000) => [
  res('divider-top', 'ao', 'adc', top),
  res('divider-bottom', 'adc', '-', 2 * top),
];

export const TEMPERATURE_SENSORS: readonly TemplateSpec[] = [
  {
    id: 'ds18b20-two-probes',
    topic: 'sensors',
    title: 'Two DS18B20 probes on one wire',
    summary:
      'Two waterproof DS18B20 probes share one data wire on D2, the 1-Wire bus, with one 4.7 kΩ pull-up. The DallasTemperature library finds each by its own address.',
    run: 'Press **Run** and open the **Serial monitor**. Select a probe and change its **Temperature**: above 26 °C, the LED lights.',
    parts: [
      uno({ D2: 'dq', D13: 'd13' }, DS18B20_C),
      probe('tank', 'v5'),
      probe('room', 'v5'),
      res('pullup', 'v5', 'dq', 4700),
      ...ledWithResistor('led', 'd13', '-', 'red', 330),
    ],
  },
  {
    id: 'ds18b20-python',
    topic: 'sensors',
    title: 'DS18B20 probes in Python',
    summary:
      'The same two probes on a Pico-style board, read with MicroPython’s onewire and ds18x20 modules: scan finds each probe’s ROM code.',
    run: 'Press **Run** and open the **Serial monitor**. Select a probe and change its **Temperature**: above 26 °C the LED lights.',
    parts: [
      pico({ '3V3': 'v33', GP2: 'dq', GP15: 'led' }, DS18B20_PY),
      probe('tank', 'v33'),
      probe('room', 'v33'),
      res('pullup', 'v33', 'dq', 4700),
      ...ledWithResistor('led', 'led', '-', 'red', 100),
    ],
  },
  {
    id: 'pi-ds18b20-w1thermsensor',
    topic: 'sensors',
    title: 'DS18B20 probe on the Pi',
    summary:
      'A DS18B20 probe on a Pi-style board’s GPIO 4, the Pin the kernel’s 1-Wire driver reads, with a 4.7 kΩ pull-up. The w1thermsensor library finds the probe and reads it in °C and °F.',
    run: 'Press **Run** and open the **Serial monitor**: after the board starts up it prints the probe’s id, then a reading every second or so. Select the probe and change its **Temperature**: above 26 °C the LED lights. Take out the pull-up and the Program finds no probe.',
    parts: [
      pi({ '3V3': 'v33', GPIO4: 'dq', GPIO17: 'led' }, DS18B20_PI),
      probe('probe', 'v33'),
      res('pullup', 'v33', 'dq', 4700),
      ...ledWithResistor('led', 'led', '-', 'red', 100),
    ],
  },
  {
    id: 'lm35-thermometer',
    topic: 'sensors',
    title: 'LM35 thermometer',
    summary:
      'An LM35 puts out 10 mV for each degree Celsius. The board reads it on A0 and multiplies by 100: no library needed.',
    run: 'Press **Run** and open the **Serial monitor**. Select the LM35 and change its **Temperature**: above 30 °C the LED lights.',
    parts: [
      uno({ A0: 'temp', D13: 'd13' }, LM35_C),
      part('lm35', 'lm35', { vs: 'v5', out: 'temp', gnd: '-' }),
      ...ledWithResistor('led', 'd13', '-', 'red', 330),
    ],
  },
  {
    id: 'lm35-python',
    topic: 'sensors',
    title: 'LM35 in Python',
    summary:
      'The LM35 needs at least 4 V, so it runs from the Pico-style board’s 5 V VBUS pin. Its output stays under 1.5 V, safe for the 3.3 V ADC on GP26.',
    run: 'Press **Run** and open the **Serial monitor**. Select the LM35 and change its **Temperature**: above 30 °C the LED lights.',
    parts: [
      pico({ GP26: 'temp', GP15: 'led' }, LM35_PY),
      part('lm35', 'lm35', { vs: 'v5', out: 'temp', gnd: '-' }),
      ...ledWithResistor('led', 'led', '-', 'red', 100),
    ],
  },
  {
    id: 'max6675-oven',
    topic: 'sensors',
    title: 'Oven thermometer with a thermocouple',
    summary:
      'A K-type thermocouple reads up to 1024 °C, far hotter than any other sensor here. The MAX6675 turns it into quarter degrees and sends them over SPI.',
    run: 'Press **Run** and open the **Serial monitor**. Select the thermocouple and raise its **Temperature** to 180 °C: the oven is ready and the LED lights. Turn on **Thermocouple unplugged** to see the open-probe check.',
    parts: [
      uno({ D4: 'so', D5: 'cs', D6: 'sck', D13: 'd13' }, MAX6675_C),
      thermocouple('v5'),
      ...ledWithResistor('led', 'd13', '-', 'yellow', 330),
    ],
  },
  {
    id: 'max6675-python',
    topic: 'sensors',
    title: 'Thermocouple in Python',
    summary:
      'The MAX6675 on a Pico-style board, read with the MicroPython max6675 driver. It runs from 3.3 V too.',
    run: 'Press **Run** and open the **Serial monitor**. Select the thermocouple and raise its **Temperature** past 180 °C: the LED lights.',
    parts: [
      pico({ '3V3': 'v33', GP2: 'sck', GP3: 'cs', GP4: 'so', GP15: 'led' }, MAX6675_PY),
      thermocouple('v33'),
      ...ledWithResistor('led', 'led', '-', 'yellow', 100),
    ],
  },
  {
    id: 'mq7-co-alarm',
    topic: 'sensors',
    title: 'Carbon monoxide alarm',
    summary:
      'An MQ-7 gas sensor’s AO rises as carbon monoxide rises. Its heater needs 30 s to warm up, so the Program waits before it reads A0.',
    run: 'Press **Run** and open the **Serial monitor**. After the warm-up, select the sensor and raise its **Gas** level: above about 100 ppm the LED lights.',
    parts: [
      uno({ A0: 'ao', D13: 'd13' }, MQ7_C),
      gas('mq7-sensor'),
      ...ledWithResistor('led', 'd13', '-', 'red', 330),
    ],
  },
  {
    id: 'mq7-python',
    topic: 'sensors',
    title: 'Carbon monoxide alarm in Python',
    summary:
      'The MQ-7 on a Pico-style board. AO can reach 5 V, too much for a Pico pin, so a 10 kΩ and 20 kΩ divider brings it down to 3.3 V.',
    run: 'Press **Run** and open the **Serial monitor**. After the 30 s warm-up, raise the sensor’s **Gas** level: the LED lights.',
    parts: [
      pico({ GP26: 'adc', GP15: 'led' }, MQ7_PY),
      gas('mq7-sensor'),
      ...divider(),
      ...ledWithResistor('led', 'led', '-', 'red', 100),
    ],
  },
  {
    id: 'mq135-air-quality',
    topic: 'sensors',
    title: 'Air-quality meter',
    summary:
      'An MQ-135 smells the carbon dioxide that builds up in a closed room. The Program turns AO into an estimate in ppm: fresh air is about 400, stuffy is over 1000.',
    run: 'Press **Run** and open the **Serial monitor**. After the 20 s warm-up, select the sensor and raise its **Gas** level past 1000 ppm: red replaces green.',
    parts: [
      uno({ A0: 'ao', D12: 'd12', D13: 'd13' }, MQ135_C),
      gas('mq135-sensor'),
      ...ledWithResistor('red', 'd13', '-', 'red', 330),
      ...ledWithResistor('green', 'd12', '-', 'green', 330),
    ],
  },
  {
    id: 'mq135-python',
    topic: 'sensors',
    title: 'Air-quality meter in Python',
    summary:
      'The MQ-135 on a Pico-style board, with a divider so AO fits the 3.3 V ADC. The Program multiplies back before it works out the ppm.',
    run: 'Press **Run** and open the **Serial monitor**. After the 20 s warm-up, raise the sensor’s **Gas** level past 1000 ppm: red replaces green.',
    parts: [
      pico({ GP26: 'adc', GP15: 'red', GP14: 'green' }, MQ135_PY),
      gas('mq135-sensor'),
      ...divider(),
      ...ledWithResistor('red', 'red', '-', 'red', 100),
      ...ledWithResistor('green', 'green', '-', 'green', 100),
    ],
  },
  {
    id: 'mq3-breathalyser',
    topic: 'sensors',
    title: 'Breathalyser',
    summary:
      'An MQ-3 gas sensor reads alcohol vapour. Breathe on it and AO rises; the Program lights the LED over a limit.',
    run: 'Press **Run** and open the **Serial monitor**. After the 10 s warm-up, select the sensor and raise its **Gas** level: the reading climbs and the LED lights.',
    parts: [
      uno({ A0: 'ao', D13: 'd13' }, MQ3_C),
      gas('mq3-sensor'),
      ...ledWithResistor('led', 'd13', '-', 'red', 330),
    ],
  },
  {
    id: 'mq3-python',
    topic: 'sensors',
    title: 'Breathalyser in Python',
    summary:
      'The MQ-3 on a Pico-style board, with a 100 kΩ and 200 kΩ divider so AO fits the 3.3 V ADC on GP26. Its own 200 kΩ load is large, so a smaller divider would pull AO down.',
    run: 'Press **Run** and open the **Serial monitor**. After the 10 s warm-up, raise the sensor’s **Gas** level: the LED lights.',
    parts: [
      pico({ GP26: 'adc', GP15: 'led' }, MQ3_PY),
      gas('mq3-sensor'),
      ...divider(100000),
      ...ledWithResistor('led', 'led', '-', 'red', 100),
    ],
  },
];
