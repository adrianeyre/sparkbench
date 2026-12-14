import type { TemplateSpec } from '../layout';
import { ledWithResistor, part } from './parts';

/**
 * Templates for the weather and air sensors (#238, ADR-0103): each sensor
 * with a sample Program in C and one in MicroPython on the Pico-style board,
 * mirroring the real libraries' examples. The BMP280 and BME280 run on
 * 3.3 V; the BME280's C Template talks SPI on the ESP32-style board.
 */

export const BMP280_C = `#include <Wire.h>
#include <Adafruit_BMP280.h>

// A BMP280 on I2C. Its SDO pin is pulled low, so its address is 0x76.
Adafruit_BMP280 bmp;

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  if (!bmp.begin(0x76)) {
    Serial.println("No BMP280 found: check the wiring and the address");
    while (1) delay(10);
  }
}

void loop() {
  float hPa = bmp.readPressure() / 100;
  Serial.print("Temperature: ");
  Serial.print(bmp.readTemperature());
  Serial.print(" C  Pressure: ");
  Serial.print(hPa);
  Serial.print(" hPa  Altitude: ");
  Serial.print(bmp.readAltitude(1013.25));
  Serial.println(" m");
  // Falling pressure brings rain: the LED warns below 1000 hPa.
  digitalWrite(13, hPa < 1000);
  delay(1000);
}
`;

const BMP280_PY = `from machine import I2C, Pin
from bmp280 import BMP280
import time

# A BMP280 on I2C0: SDA on GP4, SCL on GP5, at address 0x76.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
bmp = BMP280(i2c)
led = Pin(15, Pin.OUT)
time.sleep(0.1)

while True:
    hpa = bmp.pressure / 100
    # The height from the pressure, against 1013.25 hPa at sea level.
    metres = 44330 * (1 - (hpa / 1013.25) ** 0.1903)
    print("Temperature:", bmp.temperature, "C  Pressure:", round(hpa, 1), "hPa  Altitude:", round(metres), "m")
    # Falling pressure brings rain: the LED warns below 1000 hPa.
    led.value(hpa < 1000)
    time.sleep(1)
`;

const BME280_C = `#include <SPI.h>
#include <Adafruit_BME280.h>

// A BME280 on SPI: SCK on D18, SDI on D23, SDO on D19 and CSB on D5.
Adafruit_BME280 bme(5);

void setup() {
  Serial.begin(115200);
  pinMode(2, OUTPUT);
  if (!bme.begin()) {
    Serial.println("No BME280 found: check the wiring");
    while (1) delay(10);
  }
}

void loop() {
  float humidity = bme.readHumidity();
  Serial.print("Temperature: ");
  Serial.print(bme.readTemperature());
  Serial.print(" C  Humidity: ");
  Serial.print(humidity);
  Serial.print(" %  Pressure: ");
  Serial.print(bme.readPressure() / 100);
  Serial.println(" hPa");
  // A damp room: the LED lights above 70 %.
  digitalWrite(2, humidity > 70);
  delay(1000);
}
`;

const BME280_PY = `from machine import I2C, Pin
import bme280
import time

# A BME280 on I2C0: SDA on GP4, SCL on GP5, at address 0x76.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
bme = bme280.BME280(i2c=i2c)
led = Pin(15, Pin.OUT)

while True:
    temperature, pressure, humidity = bme.read_compensated_data()
    print(bme.values)
    # A damp room: the LED lights above 70 %.
    led.value(humidity > 70)
    time.sleep(1)
`;

export const SHT31_C = `#include <Wire.h>
#include <Adafruit_SHT31.h>

// An SHT31 on I2C at 0x44 (AD left low).
Adafruit_SHT31 sht31 = Adafruit_SHT31();

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  if (!sht31.begin(0x44)) {
    Serial.println("No SHT31 found: check the wiring");
    while (1) delay(10);
  }
}

void loop() {
  float t, h;
  if (sht31.readBoth(&t, &h)) {
    Serial.print("Temperature: ");
    Serial.print(t);
    Serial.print(" C  Humidity: ");
    Serial.print(h);
    Serial.println(" %");
    // A bathroom fan: on above 60 % humidity.
    digitalWrite(13, h > 60);
  } else {
    Serial.println("Failed to read the SHT31");
  }
  delay(1000);
}
`;

const SHT31_PY = `from machine import I2C, Pin
import sht31
import time

# An SHT31 on I2C0: SDA on GP4, SCL on GP5, at address 0x44.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
sensor = sht31.SHT31(i2c, addr=0x44)
fan = Pin(15, Pin.OUT)

while True:
    temperature, humidity = sensor.get_temp_humi()
    print("Temperature:", round(temperature, 1), "C  Humidity:", round(humidity, 1), "%")
    # A bathroom fan: on above 60 % humidity.
    fan.value(humidity > 60)
    time.sleep(1)
`;

export const AHT20_C = `#include <Wire.h>
#include <Adafruit_AHTX0.h>

// An AHT20 on I2C: it is always at 0x38.
Adafruit_AHTX0 aht;

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  if (!aht.begin()) {
    Serial.println("No AHT20 found: check the wiring");
    while (1) delay(10);
  }
}

void loop() {
  sensors_event_t humidity, temp;
  aht.getEvent(&humidity, &temp);
  Serial.print("Temperature: ");
  Serial.print(temp.temperature);
  Serial.print(" C  Humidity: ");
  Serial.print(humidity.relative_humidity);
  Serial.println(" %");
  // Too warm: the LED lights above 25 C.
  digitalWrite(13, temp.temperature > 25);
  delay(1000);
}
`;

const AHT20_PY = `from machine import I2C, Pin
import ahtx0
import time

# An AHT20 on I2C0: SDA on GP4, SCL on GP5. It is always at 0x38.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
sensor = ahtx0.AHT20(i2c)
led = Pin(15, Pin.OUT)

while True:
    temperature = sensor.temperature
    print("Temperature:", round(temperature, 1), "C  Humidity:", round(sensor.relative_humidity, 1), "%")
    # Too warm: the LED lights above 25 C.
    led.value(temperature > 25)
    time.sleep(1)
`;

export const SGP30_C = `#include <Wire.h>
#include <Adafruit_SGP30.h>

// An SGP30 air quality sensor on I2C at 0x58.
Adafruit_SGP30 sgp;

void setup() {
  Serial.begin(9600);
  pinMode(12, OUTPUT);
  pinMode(13, OUTPUT);
  if (!sgp.begin()) {
    Serial.println("No SGP30 found: check the wiring");
    while (1) delay(10);
  }
  Serial.println("Warming up for 15 s");
}

void loop() {
  // Read once a second: the sensor keeps track of clean air between readings.
  if (sgp.IAQmeasure()) {
    Serial.print("eCO2 ");
    Serial.print(sgp.eCO2);
    Serial.print(" ppm  TVOC ");
    Serial.print(sgp.TVOC);
    Serial.println(" ppb");
    // Green while the air is fresh, red above 1000 ppm: open a window.
    digitalWrite(12, sgp.eCO2 <= 1000);
    digitalWrite(13, sgp.eCO2 > 1000);
  }
  delay(1000);
}
`;

const SGP30_PY = `from machine import I2C, Pin
import sgp30
import time

# An SGP30 air quality sensor on I2C0: SDA on GP4, SCL on GP5.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
sgp = sgp30.SGP30(i2c)
fresh = Pin(14, Pin.OUT)
stuffy = Pin(15, Pin.OUT)
print("Warming up for 15 s")

while True:
    # Read once a second: the sensor keeps track of clean air between readings.
    eco2, tvoc = sgp.iaq_measure()
    print("eCO2", eco2, "ppm  TVOC", tvoc, "ppb")
    # Green while the air is fresh, red above 1000 ppm: open a window.
    fresh.value(eco2 <= 1000)
    stuffy.value(eco2 > 1000)
    time.sleep(1)
`;

const nano = (pins: Readonly<Record<string, string>>) =>
  part('board', 'microcontroller', { VIN: '+', GND: '-', ...pins });
const pico = (pins: Readonly<Record<string, string>>) =>
  part('pico', 'pico-board', { GND: '-', ...pins });

export const ENVIRONMENT_SENSORS: readonly TemplateSpec[] = [
  {
    id: 'bmp280-barometer',
    topic: 'sensors',
    title: 'BMP280 barometer',
    summary:
      'A board reads air pressure and temperature from a BMP280 over I2C and works out its height. When the pressure falls below 1000 hPa, an LED warns of rain.',
    run: 'Press **Run** and open the **Serial monitor**. Select the pressure sensor and lower its **Pressure** below 1000 hPa: the LED comes on and the height goes up.',
    parts: [
      { ...nano({ '3V3': 'v33', A4: 'sda', A5: 'scl', D13: 'rain' }), program: BMP280_C },
      part('sensor', 'bmp280', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'rain', '-', 'blue', 330),
    ],
  },
  {
    id: 'pico-bmp280-barometer',
    topic: 'sensors',
    title: 'Pico barometer in Python',
    summary:
      'A Pico-style board reads a BMP280 with the bmp280 MicroPython driver, works out its height from the pressure and lights an LED when rain is coming.',
    run: 'Press **Run** and open the **Serial monitor**. Select the pressure sensor and lower its **Pressure** below 1000 hPa: the LED lights.',
    parts: [
      {
        ...pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP15: 'rain' }),
        program: BMP280_PY,
        programLanguage: 'python',
      },
      part('sensor', 'bmp280', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'rain', '-', 'blue', 100),
    ],
  },
  {
    id: 'bme280-spi-weather',
    topic: 'sensors',
    title: 'BME280 weather on SPI',
    summary:
      'An ESP32-style board reads temperature, humidity and pressure from a BME280 over SPI, with its own chip select Pin. An LED lights when the room is damp.',
    run: 'Press **Run** and open the **Serial monitor**. Select the weather sensor and raise its **Humidity** above 70 %: the LED comes on.',
    parts: [
      {
        ...part('board', 'esp32-board', {
          GND_2: '-',
          '3V3': 'v33',
          D18: 'sck',
          D23: 'mosi',
          D19: 'miso',
          D5: 'cs',
          D2: 'damp',
        }),
        program: BME280_C,
      },
      part('sensor', 'bme280', {
        vcc: 'v33',
        gnd: '-',
        scl: 'sck',
        sda: 'mosi',
        csb: 'cs',
        sdo: 'miso',
      }),
      ...ledWithResistor('led', 'damp', '-', 'yellow', 100),
    ],
  },
  {
    id: 'pico-bme280-weather',
    topic: 'sensors',
    title: 'Pico weather in Python',
    summary:
      'A Pico-style board reads a BME280 with the bme280 driver. It prints the heat, the air pressure and how damp the air is. An LED lights when the room is damp.',
    run: 'Press **Run** and open the **Serial monitor**. Select the weather sensor and raise its **Humidity** above 70 %: the LED lights.',
    parts: [
      {
        ...pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP15: 'damp' }),
        program: BME280_PY,
        programLanguage: 'python',
      },
      part('sensor', 'bme280', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'damp', '-', 'yellow', 100),
    ],
  },
  {
    id: 'sht31-bathroom-fan',
    topic: 'sensors',
    title: 'SHT31 bathroom fan',
    summary:
      'A board reads the heat and how damp the air is from an SHT31. It checks each reading for errors. Above 60 %, it turns on a fan LED.',
    run: 'Press **Run** and open the **Serial monitor**. Select the humidity sensor and raise its **Humidity** above 60 %: the fan LED comes on.',
    parts: [
      { ...nano({ '5V': 'v5', A4: 'sda', A5: 'scl', D13: 'fan' }), program: SHT31_C },
      part('sensor', 'sht31', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'fan', '-', 'green', 330),
    ],
  },
  {
    id: 'pico-sht31-humidity',
    topic: 'sensors',
    title: 'Pico humidity in Python',
    summary:
      'A Pico-style board reads an SHT31 with the sht31 driver. When the air gets damp, above 60 %, it turns on a fan LED.',
    run: 'Press **Run** and open the **Serial monitor**. Select the humidity sensor and raise its **Humidity** above 60 %: the LED lights.',
    parts: [
      {
        ...pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP15: 'fan' }),
        program: SHT31_PY,
        programLanguage: 'python',
      },
      part('sensor', 'sht31', { vin: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'fan', '-', 'green', 100),
    ],
  },
  {
    id: 'aht20-thermometer',
    topic: 'sensors',
    title: 'AHT20 thermometer',
    summary:
      'A board reads temperature and humidity from an AHT20 over I2C, as two sensor events, and lights an LED when it gets above 25 °C.',
    run: 'Press **Run** and open the **Serial monitor**. Select the sensor and raise its **Temperature** above 25 °C: the LED comes on.',
    parts: [
      { ...nano({ '5V': 'v5', A4: 'sda', A5: 'scl', D13: 'warm' }), program: AHT20_C },
      part('sensor', 'aht20', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'warm', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-aht20-thermometer',
    topic: 'sensors',
    title: 'Pico AHT20 in Python',
    summary:
      'A Pico-style board reads an AHT20 with the ahtx0 MicroPython driver and lights an LED when it gets above 25 °C.',
    run: 'Press **Run** and open the **Serial monitor**. Select the sensor and raise its **Temperature** above 25 °C: the LED lights.',
    parts: [
      {
        ...pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP15: 'warm' }),
        program: AHT20_PY,
        programLanguage: 'python',
      },
      part('sensor', 'aht20', { vin: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'warm', '-', 'red', 100),
    ],
  },
  {
    id: 'sgp30-air-quality',
    topic: 'sensors',
    title: 'SGP30 air quality',
    summary:
      'A board reads eCO₂ and TVOC from an SGP30 every second. After its 15 s warm-up, a red LED says the air is stuffy and a green one that it is fresh.',
    run: 'Press **Run** and open the **Serial monitor**. It reads 400 ppm while it warms up. Then select the air sensor and raise its **eCO₂** above 1000 ppm: the red LED comes on.',
    parts: [
      {
        ...nano({ '5V': 'v5', A4: 'sda', A5: 'scl', D12: 'fresh', D13: 'stuffy' }),
        program: SGP30_C,
      },
      part('sensor', 'sgp30', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('fresh', 'fresh', '-', 'green', 330),
      ...ledWithResistor('stuffy', 'stuffy', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-sgp30-air-quality',
    topic: 'sensors',
    title: 'Pico air quality in Python',
    summary:
      'A Pico-style board reads an SGP30 with the sgp30 MicroPython driver and shows fresh or stuffy air on two LEDs, after its 15 s warm-up.',
    run: 'Press **Run** and open the **Serial monitor**. After 15 s, select the air sensor and raise its **eCO₂** above 1000 ppm: the red LED lights.',
    parts: [
      {
        ...pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP14: 'fresh', GP15: 'stuffy' }),
        program: SGP30_PY,
        programLanguage: 'python',
      },
      part('sensor', 'sgp30', { vin: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('fresh', 'fresh', '-', 'green', 100),
      ...ledWithResistor('stuffy', 'stuffy', '-', 'red', 100),
    ],
  },
];
