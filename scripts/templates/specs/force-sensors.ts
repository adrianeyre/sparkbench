import type { TemplateSpec } from '../layout';
import { ledWithResistor, part, res } from './parts';

/**
 * Templates for the force, electrical, water and body sensors (#240,
 * ADR-0093): the HX711 and load cell, the INA219, the ACS712, the voltage
 * sensor, the capacitive soil sensor, the YF-S201 flow sensor and the
 * MAX30102, each with a Program in C and, where a MicroPython driver exists,
 * in Python on the Pico-style board. The Uno-style kitchen scale and plant
 * Templates come with their Missions (`scripts/boards/content.ts`).
 */

const SCALE_PY = `from machine import Pin
from hx711 import HX711

# The HX711 on GP2 (SCK) and GP3 (DT) reads the load cell's bridge.
hx = HX711(Pin(2), Pin(3))
led = Pin(15, Pin.OUT)
hx.set_scale(429.5)  # counts per gram for this 5 kg load cell
hx.tare()            # whatever is on the platform now reads 0
print("Scale ready.")

while True:
    grams = hx.get_units()
    print(round(grams), "g")
    led.value(1 if grams > 10 else 0)
`;

const INA219_C = `#include <Wire.h>
#include <Adafruit_INA219.h>

// The INA219 at 0x40 measures the current into the LED through its 0.1 ohm shunt.
Adafruit_INA219 ina219;

void setup() {
  Serial.begin(9600);
  if (!ina219.begin()) {
    Serial.println("No INA219 found: check SDA, SCL and its address.");
    while (1) { delay(10); }
  }
}

void loop() {
  Serial.print(ina219.getBusVoltage_V(), 2);
  Serial.print(" V  ");
  Serial.print(ina219.getCurrent_mA(), 1);
  Serial.print(" mA  ");
  Serial.print(ina219.getPower_mW(), 0);
  Serial.println(" mW");
  delay(1000);
}
`;

const INA219_PY = `from machine import Pin, I2C
from ina219 import INA219
import time

# The INA219 at 0x40 measures the current into the LED through its 0.1 ohm shunt.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
ina = INA219(0.1, i2c)
ina.configure()

while True:
    print("%.2f V  %.1f mA  %.0f mW" % (ina.voltage(), ina.current(), ina.power()))
    time.sleep(1)
`;

const ACS712_C = `// The ACS712 on A0 measures the motor's current: 185 mV per amp around half the supply.
void setup() {
  Serial.begin(9600);
}

void loop() {
  long sum = 0;
  for (int i = 0; i < 20; i++) sum += analogRead(A0);
  float out = sum / 20.0 * 5.0 / 1023.0;
  float milliamps = (out - 2.5) / 0.185 * 1000.0;
  Serial.print(milliamps, 0);
  Serial.println(" mA");
  delay(100);
}
`;

const VOLTS_C = `// The voltage sensor module on A0 divides the battery's voltage by 5.
void setup() {
  Serial.begin(9600);
}

void loop() {
  float volts = analogRead(A0) * 5.0 / 1023.0 * 5.0;
  Serial.print(volts, 1);
  Serial.println(" V");
  delay(1000);
}
`;

const FLOW_C = `// The YF-S201 pulses 7.5 times a second for every litre a minute.
volatile unsigned long pulses = 0;
float litres = 0;

void count() { pulses++; }

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(2), count, FALLING);
}

void loop() {
  delay(1000);
  noInterrupts();
  unsigned long n = pulses;
  pulses = 0;
  interrupts();
  float perMinute = n / 7.5;
  litres += perMinute / 60.0;
  digitalWrite(13, n > 0 ? HIGH : LOW);
  Serial.print(perMinute, 1);
  Serial.print(" L/min  ");
  Serial.print(litres, 2);
  Serial.println(" L");
}
`;

const FLOW_PY = `from machine import Pin
import time

# The YF-S201 pulses 7.5 times a second for every litre a minute.
pulses = 0
litres = 0.0

def tick(pin):
    global pulses
    pulses += 1

flow = Pin(15, Pin.IN)
flow.irq(trigger=Pin.IRQ_FALLING, handler=tick)
led = Pin(14, Pin.OUT)

while True:
    time.sleep(1)
    n = pulses
    pulses = 0
    per_minute = n / 7.5
    litres += per_minute / 60
    led.value(1 if n > 0 else 0)
    print("%.1f L/min  %.2f L" % (per_minute, litres))
`;

const HEART_C = `#include <Wire.h>
#include "MAX30105.h"
#include "heartRate.h"

// The MAX30102 at 0x57: its infrared reading dips with every heartbeat.
MAX30105 particleSensor;
long lastBeat = 0;

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("MAX30102 was not found: check SDA, SCL and power.");
    while (1) { delay(10); }
  }
  particleSensor.setup();
  particleSensor.setPulseAmplitudeRed(0x0A);
  Serial.println("Place your finger on the sensor.");
}

void loop() {
  long irValue = particleSensor.getIR();
  if (irValue < 50000) {
    digitalWrite(13, LOW);
    return;
  }
  if (checkForBeat(irValue)) {
    long delta = millis() - lastBeat;
    lastBeat = millis();
    digitalWrite(13, HIGH);
    Serial.print("BPM: ");
    Serial.println(60 / (delta / 1000.0), 0);
  } else if (millis() - lastBeat > 100) {
    digitalWrite(13, LOW);
  }
}
`;

const HEART_PY = `from machine import Pin, SoftI2C
from max30102 import MAX30102
import time

# The MAX30102 at 0x57: the LED lights while a finger is on the sensor.
i2c = SoftI2C(sda=Pin(4), scl=Pin(5), freq=400000)
sensor = MAX30102(i2c=i2c)
sensor.setup_sensor()
led = Pin(15, Pin.OUT)
n = 0

while True:
    sensor.check()
    if sensor.available():
        red = sensor.pop_red_from_storage()
        ir = sensor.pop_ir_from_storage()
        led.value(1 if ir > 50000 else 0)
        n += 1
        if n % 25 == 0:
            print("red", red, "IR", ir)
    time.sleep_ms(5)
`;

const ACS712_PY = `from machine import Pin, ADC
import time

# The ACS712 on GP26 measures the motor's current. Its output sits at half
# of its 5 V supply, 2.5 V, and moves 185 mV per amp.
sensor = ADC(26)
led = Pin(15, Pin.OUT)

while True:
    total = 0
    for i in range(20):
        total += sensor.read_u16()
    volts = total / 20 * 3.3 / 65535
    milliamps = (volts - 2.5) / 0.185 * 1000
    print("%.0f mA" % milliamps)
    led.value(1 if milliamps > 20 else 0)
    time.sleep_ms(100)
`;

const VOLTS_PY = `from machine import Pin, ADC
import time

# The voltage sensor module on GP26 divides the battery's voltage by 5.
sensor = ADC(26)
led = Pin(15, Pin.OUT)

while True:
    volts = sensor.read_u16() * 3.3 / 65535 * 5
    print("%.1f V" % volts)
    led.value(1 if volts > 7 else 0)  # lit while the battery is still good
    time.sleep(1)
`;

const SOIL_PY = `from machine import Pin, ADC
import time

# The capacitive soil sensor on GP26 reads lower the wetter the soil is.
DRY = 21000  # drier than about 30 %
soil = ADC(26)
led = Pin(15, Pin.OUT)

while True:
    reading = soil.read_u16()
    print("Soil:", reading)
    led.value(1 if reading > DRY else 0)  # please water me
    time.sleep_ms(500)
`;

/** An Uno-style board powered from the top rail, with its 5V pin on `v5`. */
const uno = (pins: Record<string, string>, program: string) => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});

/** A Pico-style board running Python, grounded to the bottom rail. */
const pico = (pins: Record<string, string>, program: string) => ({
  ...part('pico', 'pico-board', { GND: '-', ...pins }),
  program,
  programLanguage: 'python' as const,
});

const hx711 = (vcc: string) =>
  part('amp', 'hx711-module', {
    gnd: '-',
    vcc,
    dt: 'dt',
    sck: 'sck',
    ep: 'e+',
    em: 'e-',
    am: 'a-',
    ap: 'a+',
  });
const loadCell = part('cell', 'load-cell', { ep: 'e+', em: 'e-', am: 'a-', ap: 'a+' });

export const FORCE_SENSORS: readonly TemplateSpec[] = [
  {
    id: 'hx711-scale-python',
    topic: 'sensors',
    title: 'Kitchen scale in Python',
    summary:
      'The same load cell and HX711 on a Pico-style board, read with the MicroPython hx711 driver.',
    run: 'Press **Run** and open the **Serial monitor**. Select the load cell and change its **Weight**: the grams follow, and the LED lights above 10 g.',
    parts: [
      hx711('v33'),
      pico({ '3V3': 'v33', GP2: 'sck', GP3: 'dt', GP15: 'led' }, SCALE_PY),
      loadCell,
      ...ledWithResistor('led', 'led', '-', 'green', 100),
    ],
  },
  {
    id: 'ina219-power-meter',
    topic: 'sensors',
    title: 'INA219 power meter',
    summary:
      "An INA219 sits between the battery and an LED and tells a board, over I2C, the LED's voltage, current and power.",
    run: 'Press **Run** and open the **Serial monitor**: about 20 mA flows into the LED. Change the resistor and run again.',
    parts: [
      uno({ A4: 'sda', A5: 'scl' }, INA219_C),
      part('meter', 'ina219-module', {
        vcc: 'v5',
        gnd: '-',
        scl: 'scl',
        sda: 'sda',
        vinm: 'load',
        vinp: '+',
      }),
      ...ledWithResistor('led', 'load', '-', 'yellow', 330),
    ],
  },
  {
    id: 'ina219-python',
    topic: 'sensors',
    title: 'INA219 in Python',
    summary:
      'A Pico-style board reads an INA219 with the MicroPython ina219 driver: volts, milliamps and milliwatts into an LED.',
    run: 'Press **Run** and open the **Serial monitor**: a new line every second.',
    parts: [
      pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl' }, INA219_PY),
      part('meter', 'ina219-module', {
        vcc: 'v33',
        gnd: '-',
        scl: 'scl',
        sda: 'sda',
        vinm: 'load',
        vinp: '+',
      }),
      ...ledWithResistor('led', 'load', '-', 'yellow', 330),
    ],
  },
  {
    id: 'acs712-motor-current',
    topic: 'sensors',
    title: 'ACS712 motor current',
    summary:
      "An ACS712 Hall-effect sensor carries the motor's current; its output sits at half of 5 V and moves 185 mV per amp, which a board reads on A0.",
    run: 'Press **Run** and open the **Serial monitor**: the current jumps as the motor starts, then settles to the little it needs to spin with nothing to turn. Each step of the reading is about 26 mA.',
    parts: [
      uno({ A0: 'amps' }, ACS712_C),
      part('current', 'acs712-module', {
        vcc: 'v5',
        out: 'amps',
        gnd: '-',
        ipp: '+',
        ipm: 'motor',
      }),
      part('motor', 'dc-motor', { positive: 'motor', negative: '-' }),
    ],
  },
  {
    id: 'battery-voltage-sensor',
    topic: 'sensors',
    title: 'Battery voltage sensor',
    summary:
      'A voltage sensor module divides the battery by five so a 5 V board can read up to 25 V on A0; the board multiplies back.',
    run: 'Press **Run** and open the **Serial monitor**. Select the battery and change its voltage: the reading follows.',
    parts: [
      uno({ A0: 'volts' }, VOLTS_C),
      part('voltage', 'voltage-sensor-module', { s: 'volts', vin: '+', gnd: '-' }),
    ],
  },
  {
    id: 'water-flow-meter',
    topic: 'sensors',
    title: 'Water-flow meter',
    summary:
      'A YF-S201 flow sensor on the Bench pulses 7.5 times a second per litre a minute; the board counts the pulses with attachInterrupt and adds up the litres.',
    run: 'Press **Run** and open the **Serial monitor**. Select the flow sensor and change its **Water flow**: the litres add up and the LED lights while water flows.',
    parts: [
      uno({ D2: 'pulse', D13: 'd13' }, FLOW_C),
      part('flow', 'water-flow-sensor', { vcc: 'v5', gnd: '-', out: 'pulse' }),
      ...ledWithResistor('led', 'd13', '-', 'blue', 330),
    ],
  },
  {
    id: 'water-flow-python',
    topic: 'sensors',
    title: 'Water-flow meter in Python',
    summary:
      'The flow sensor on a Pico-style board: Pin.irq counts the pulses. The sensor pulls its output up to 5 V inside, too much for a 3.3 V Pin, so a 10 kΩ resistor to ground halves it to 2.5 V.',
    run: 'Press **Run** and open the **Serial monitor**. Select the flow sensor and change its **Water flow**.',
    parts: [
      pico({ VBUS: 'v5', GP15: 'pulse', GP14: 'led' }, FLOW_PY),
      part('flow', 'water-flow-sensor', { vcc: 'v5', gnd: '-', out: 'pulse' }),
      res('divider', 'pulse', '-', 10000),
      ...ledWithResistor('led', 'led', '-', 'blue', 100),
    ],
  },
  {
    id: 'heart-rate-monitor',
    topic: 'sensors',
    title: 'Heart-rate monitor',
    summary:
      'A MAX30102 shines infrared light into a fingertip; the SparkFun library finds each heartbeat in the reading, and the board prints the beats per minute and flashes an LED.',
    run: 'Press **Run** and open the **Serial monitor**. Select the sensor and turn on **Finger on the sensor**: after a few beats the BPM settles near the **Heart rate**.',
    parts: [
      uno({ A4: 'sda', A5: 'scl', D13: 'd13' }, HEART_C),
      part('pulse', 'max30102-module', { vin: 'v5', gnd: '-', sda: 'sda', scl: 'scl' }),
      ...ledWithResistor('led', 'd13', '-', 'red', 330),
    ],
  },
  {
    id: 'heart-rate-python',
    topic: 'sensors',
    title: 'Pulse sensor in Python',
    summary:
      'A Pico-style board reads red and infrared samples from a MAX30102 with the MicroPython max30102 driver.',
    run: 'Press **Run** and open the **Serial monitor**. Select the sensor and turn on **Finger on the sensor**: the LED lights and the readings jump.',
    parts: [
      pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP15: 'led' }, HEART_PY),
      part('pulse', 'max30102-module', { vin: 'v33', gnd: '-', sda: 'sda', scl: 'scl' }),
      ...ledWithResistor('led', 'led', '-', 'red', 100),
    ],
  },
  {
    id: 'acs712-python',
    topic: 'sensors',
    title: 'ACS712 in Python',
    summary:
      "The ACS712 on a Pico-style board: its output, 2.5 V with no current, fits under the board's 3.3 V, so ADC on GP26 reads it directly.",
    run: 'Press **Run** and open the **Serial monitor**: the current jumps as the motor starts, then settles. The LED lights while more than 20 mA flows.',
    parts: [
      pico({ VBUS: 'v5', GP26: 'amps', GP15: 'led' }, ACS712_PY),
      part('current', 'acs712-module', {
        vcc: 'v5',
        out: 'amps',
        gnd: '-',
        ipp: '+',
        ipm: 'motor',
      }),
      part('motor', 'dc-motor', { positive: 'motor', negative: '-' }),
      ...ledWithResistor('led', 'led', '-', 'yellow', 100),
    ],
  },
  {
    id: 'voltage-sensor-python',
    topic: 'sensors',
    title: 'Battery voltage in Python',
    summary:
      'A Pico-style board reads a voltage sensor module with ADC on GP26 and multiplies by five. Up to 16.5 V fits under its 3.3 V Pin.',
    run: 'Press **Run** and open the **Serial monitor**. Select the battery and change its voltage: the reading follows, and the LED stays lit above 7 V.',
    parts: [
      pico({ GP26: 'volts', GP15: 'led' }, VOLTS_PY),
      part('voltage', 'voltage-sensor-module', { s: 'volts', vin: '+', gnd: '-' }),
      ...ledWithResistor('led', 'led', '-', 'green', 100),
    ],
  },
  {
    id: 'soil-sensor-python',
    topic: 'sensors',
    title: 'Thirsty plant in Python',
    summary:
      'A capacitive soil-moisture sensor on a Pico-style board: wetter soil reads lower, and a red LED asks for water when the soil is dry.',
    run: 'Press **Run** and open the **Serial monitor**. Select the sensor and change its **Moisture**: below about 30 % the LED lights.',
    parts: [
      pico({ '3V3': 'v33', GP26: 'soil', GP15: 'led' }, SOIL_PY),
      part('soil', 'capacitive-soil-sensor', { gnd: '-', vcc: 'v33', aout: 'soil' }),
      ...ledWithResistor('led', 'led', '-', 'red', 100),
    ],
  },
];
