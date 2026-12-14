import type { TemplateSpec } from '../layout';
import { ledWithResistor, part } from './parts';

/**
 * Templates for the body, temperature and air sensors (#281): each with a
 * sample Program in C (on the Nano-style board, or the Mega-style one for a
 * spare serial port) and in MicroPython on the Pico-style board, mirroring
 * the real libraries' examples, and each lighting an LED so the result is
 * visible. The pulse sensor, AD8232 and GP2Y1010 need no library: they are
 * read with analogRead. The MQ-2, MQ-4, MQ-5, MQ-8 and MQ-9 join the MQ
 * Family's Templates.
 */

const PULSE_C = `// A pulse sensor: S on A0, + on 5V, - on GND.
// Each heartbeat makes the reading rise above THRESHOLD, then fall again.
const int THRESHOLD = 600;
bool beat = false;
unsigned long lastBeat = 0;

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}

void loop() {
  int signal = analogRead(A0);
  if (signal > THRESHOLD && !beat) {
    beat = true;
    unsigned long now = millis();
    if (lastBeat > 0) {
      Serial.print("BPM: ");
      Serial.println(60000 / (now - lastBeat));
    }
    lastBeat = now;
  }
  // A gap below the threshold, so one beat isn't counted twice.
  if (signal < THRESHOLD - 50) {
    beat = false;
  }
  // The LED flashes with each beat.
  digitalWrite(13, beat);
  delay(20);
}
`;

const PULSE_PY = `from machine import Pin, ADC
import time

# A pulse sensor: S on GP26 (ADC0), + on 3V3, - on GND.
sensor = ADC(26)
led = Pin(15, Pin.OUT)
THRESHOLD = 40000
beat = False
last = 0

while True:
    signal = sensor.read_u16()
    if signal > THRESHOLD and not beat:
        beat = True
        now = time.ticks_ms()
        if last:
            print("BPM:", 60000 // time.ticks_diff(now, last))
        last = now
    # A gap below the threshold, so one beat isn't counted twice.
    if signal < THRESHOLD - 3000:
        beat = False
    # The LED flashes with each beat.
    led.value(beat)
    time.sleep_ms(20)
`;

const AD8232_C = `// An AD8232 heart monitor: OUTPUT on A0, LO+ on 10, LO- on 11.
// Open the Serial Plotter to see the ECG trace.
void setup() {
  Serial.begin(115200);
  pinMode(10, INPUT);
  pinMode(11, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  // LO+ or LO- goes HIGH when a pad comes off the skin.
  if (digitalRead(10) == HIGH || digitalRead(11) == HIGH) {
    Serial.println("!");
    digitalWrite(13, LOW);
  } else {
    int ecg = analogRead(A0);
    Serial.println(ecg);
    // The LED flashes on each tall R peak.
    digitalWrite(13, ecg > 450);
  }
  delay(5);
}
`;

const AD8232_PY = `from machine import Pin, ADC
import time

# An AD8232 heart monitor: OUTPUT on GP26, LO+ on GP14, LO- on GP13.
ecg = ADC(26)
lo_plus = Pin(14, Pin.IN)
lo_minus = Pin(13, Pin.IN)
led = Pin(15, Pin.OUT)

while True:
    # LO+ or LO- goes high when a pad comes off the skin.
    if lo_plus.value() or lo_minus.value():
        print("!")
        led.value(0)
    else:
        level = ecg.read_u16()
        print(level)
        # The LED flashes on each tall R peak.
        led.value(level > 45000)
    time.sleep_ms(5)
`;

const MLX90614_C = `#include <Adafruit_MLX90614.h>

// An MLX90614 infrared thermometer on I2C at 0x5A.
Adafruit_MLX90614 mlx = Adafruit_MLX90614();

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  if (!mlx.begin()) {
    Serial.println("No MLX90614 found: check the wiring");
  }
}

void loop() {
  float object = mlx.readObjectTempC();
  Serial.print("Ambient: ");
  Serial.print(mlx.readAmbientTempC());
  Serial.print(" C  Object: ");
  Serial.print(object);
  Serial.println(" C");
  // A fever check: the LED lights above 37.5 °C.
  digitalWrite(13, object > 37.5);
  delay(500);
}
`;

const MLX90614_PY = `from machine import I2C, Pin
import mlx90614
import time

# An MLX90614 on I2C0: SDA on GP4, SCL on GP5, at 0x5A.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
time.sleep(0.3)  # its readings are ready 0.25 s after power-up
sensor = mlx90614.MLX90614(i2c)
led = Pin(15, Pin.OUT)

while True:
    t = sensor.read_object_temp()
    print("Ambient:", round(sensor.read_ambient_temp(), 1), "C  Object:", round(t, 1), "C")
    # A fever check: the LED lights above 37.5 °C.
    led.value(t > 37.5)
    time.sleep(0.5)
`;

const AMG8833_C = `#include <Adafruit_AMG88xx.h>

// An AMG8833 thermal camera on I2C at 0x69: 8 x 8 pixels of heat.
Adafruit_AMG88xx amg;
float pixels[AMG88xx_PIXEL_ARRAY_SIZE];

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  if (!amg.begin()) {
    Serial.println("No AMG88xx found: check the wiring");
  }
  delay(100);
}

void loop() {
  amg.readPixels(pixels);
  float hottest = pixels[0];
  for (int row = 0; row < 8; row++) {
    for (int col = 0; col < 8; col++) {
      float t = pixels[row * 8 + col];
      if (t > hottest) {
        hottest = t;
      }
      Serial.print(t, 0);
      Serial.print(" ");
    }
    Serial.println();
  }
  Serial.println();
  // Something warm in view: the LED lights above 30 °C.
  digitalWrite(13, hottest > 30);
  delay(500);
}
`;

const AMG8833_PY = `from machine import I2C, Pin
import amg88xx
import time

# An AMG8833 on I2C0: SDA on GP4, SCL on GP5, at 0x69.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
camera = amg88xx.AMG88XX(i2c)
led = Pin(15, Pin.OUT)

while True:
    time.sleep(0.5)
    camera.refresh()
    hottest = 0
    for row in range(8):
        line = ""
        for col in range(8):
            t = camera[row, col]
            hottest = max(hottest, t)
            line += "%3d" % t
        print(line)
    print()
    # Something warm in view: the LED lights above 30 °C.
    led.value(hottest > 30)
`;

const MAX31865_C = `#include <Adafruit_MAX31865.h>

// A MAX31865 on its own Pins: CS 10, SDI 11, SDO 12, CLK 13.
Adafruit_MAX31865 thermo = Adafruit_MAX31865(10, 11, 12, 13);

// The board's reference resistor, and the probe's resistance at 0 °C.
#define RREF 430.0
#define RNOMINAL 100.0

void setup() {
  Serial.begin(9600);
  pinMode(7, OUTPUT);
  thermo.begin(MAX31865_3WIRE);
}

void loop() {
  uint16_t rtd = thermo.readRTD();
  float t = thermo.temperature(RNOMINAL, RREF);
  Serial.print("RTD: ");
  Serial.print(rtd);
  Serial.print("  Temperature: ");
  Serial.print(t);
  Serial.println(" C");
  uint8_t fault = thermo.readFault();
  if (fault) {
    Serial.print("Fault: ");
    Serial.println(fault);
    thermo.clearFault();
  }
  // Boiling: the LED lights above 100 °C.
  digitalWrite(7, t > 100);
  delay(1000);
}
`;

const MAX31865_PY = `from machine import SPI, Pin
import max31865
import time

# A MAX31865 on SPI0: SCK GP18, SDI (MOSI) GP19, SDO (MISO) GP16, CS GP17.
spi = SPI(0, baudrate=1000000, polarity=0, phase=1, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
sensor = max31865.MAX31865(spi, Pin(17), wires=3, rtd_nominal=100, ref_resistor=430)
led = Pin(15, Pin.OUT)

while True:
    t = sensor.temperature
    print("Resistance:", round(sensor.resistance, 2), "ohm  Temperature:", round(t, 1), "C")
    # Boiling: the LED lights above 100 °C.
    led.value(t > 100)
    time.sleep(1)
`;

const PMS5003_C = `#include <PMS.h>

// A PMS5003 on Serial1: its TX to RX1 (pin 19), its RX to TX1 (pin 18).
PMS pms(Serial1);
PMS::DATA data;

void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
  pinMode(13, OUTPUT);
}

void loop() {
  // A new message arrives every second.
  if (pms.read(data)) {
    Serial.print("PM1.0: ");
    Serial.print(data.PM_AE_UG_1_0);
    Serial.print("  PM2.5: ");
    Serial.print(data.PM_AE_UG_2_5);
    Serial.print("  PM10: ");
    Serial.println(data.PM_AE_UG_10_0);
    // Unhealthy air: the LED lights above 35 ug/m3 of PM2.5.
    digitalWrite(13, data.PM_AE_UG_2_5 > 35);
  }
}
`;

const PMS5003_PY = `from machine import UART, Pin
from pms5003 import PMS5003

# A PMS5003 on UART0: its RX on GP0 (TX), its TX on GP1 (RX).
uart = UART(0, baudrate=9600, tx=Pin(0), rx=Pin(1))
pms = PMS5003(uart)
led = Pin(15, Pin.OUT)

while True:
    # Waits for the next message (one a second).
    data = pms.read()
    pm25 = data.pm_ug_per_m3(2.5, True)
    print("PM1.0:", data.pm_ug_per_m3(1.0, True), " PM2.5:", pm25, " PM10:", data.pm_ug_per_m3(10, True))
    # Unhealthy air: the LED lights above 35 ug/m3 of PM2.5.
    led.value(pm25 > 35)
`;

const GP2Y1010_C = `// A GP2Y1010 dust sensor: its LED on pin 2, Vo on A0.
// The LED is lit while LED is LOW; Vo is read 0.28 ms after it lights.
void setup() {
  Serial.begin(9600);
  pinMode(2, OUTPUT);
  digitalWrite(2, HIGH);
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(2, LOW);
  delayMicroseconds(280);
  int raw = analogRead(A0);
  delayMicroseconds(40);
  digitalWrite(2, HIGH);

  float volts = raw * 5.0 / 1023;
  // About 0.9 V in clean air, and 0.5 V more for every 0.1 mg/m3 of dust.
  float dust = (volts - 0.9) / 5.0;
  if (dust < 0) {
    dust = 0;
  }
  Serial.print("Vo: ");
  Serial.print(volts);
  Serial.print(" V  Dust: ");
  Serial.print(dust * 1000);
  Serial.println(" ug/m3");
  // Dusty: the LED lights above 0.1 mg/m3.
  digitalWrite(13, dust > 0.1);
  delay(500);
}
`;

const MHZ19_C = `#include <MHZ19.h>

// An MH-Z19 on Serial1: its TX to RX1 (pin 19), its RX to TX1 (pin 18).
MHZ19 myMHZ19;

void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
  myMHZ19.begin(Serial1);
  myMHZ19.autoCalibration();
  pinMode(13, OUTPUT);
  Serial.println("Preheating for a minute: it reads 400 ppm until then");
}

void loop() {
  int co2 = myMHZ19.getCO2();
  if (myMHZ19.errorCode != RESULT_OK) {
    Serial.println("No answer: check TX, RX and 5 V");
  } else {
    Serial.print("CO2: ");
    Serial.print(co2);
    Serial.print(" ppm  Temperature: ");
    Serial.print(myMHZ19.getTemperature());
    Serial.println(" C");
    // Stuffy: open a window above 1000 ppm.
    digitalWrite(13, co2 > 1000);
  }
  delay(2000);
}
`;

const MHZ19_PY = `from machine import UART, Pin
import mhz19
import time

# An MH-Z19 on UART0: its RX on GP0 (TX), its TX on GP1 (RX).
uart = UART(0, baudrate=9600, tx=Pin(0), rx=Pin(1))
sensor = mhz19.MHZ19(uart)
led = Pin(15, Pin.OUT)
print("Preheating for a minute: it reads 400 ppm until then")

while True:
    co2 = sensor.read_co2()
    print("CO2:", co2, "ppm")
    # Stuffy: open a window above 1000 ppm.
    led.value(co2 > 1000)
    time.sleep(2)
`;

const SCD40_C = `#include <SensirionI2CScd4x.h>
#include <Wire.h>

// An SCD40 on I2C at 0x62: a new reading every 5 seconds.
SensirionI2CScd4x scd4x;

void setup() {
  Serial.begin(9600);
  Wire.begin();
  scd4x.begin(Wire);
  pinMode(13, OUTPUT);
  // Stop any measurement already running, then start.
  scd4x.stopPeriodicMeasurement();
  uint16_t error = scd4x.startPeriodicMeasurement();
  if (error) {
    Serial.println("No SCD40 found: check the wiring");
  }
}

void loop() {
  delay(1000);
  bool ready = false;
  scd4x.getDataReadyFlag(ready);
  if (!ready) {
    return;
  }
  uint16_t co2 = 0;
  float temperature = 0;
  float humidity = 0;
  uint16_t error = scd4x.readMeasurement(co2, temperature, humidity);
  if (error) {
    Serial.println("Read error");
    return;
  }
  Serial.print("CO2: ");
  Serial.print(co2);
  Serial.print(" ppm  Temperature: ");
  Serial.print(temperature);
  Serial.print(" C  Humidity: ");
  Serial.print(humidity);
  Serial.println(" %");
  // Stuffy: open a window above 1000 ppm.
  digitalWrite(13, co2 > 1000);
}
`;

const SCD40_PY = `from machine import I2C, Pin
import scd4x
import time

# An SCD40 on I2C0: SDA on GP4, SCL on GP5, at 0x62.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
time.sleep(0.1)
sensor = scd4x.SCD4X(i2c)
sensor.start_periodic_measurement()
led = Pin(15, Pin.OUT)

while True:
    time.sleep(1)
    if sensor.data_ready:
        co2 = sensor.CO2
        print("CO2:", co2, "ppm  Temperature:", round(sensor.temperature, 1), "C  Humidity:", round(sensor.relative_humidity), "%")
        # Stuffy: open a window above 1000 ppm.
        led.value(co2 > 1000)
`;

const nano = (pins: Readonly<Record<string, string>>) =>
  part('board', 'microcontroller', { VIN: '+', GND: '-', ...pins });

const mqC = (gas: string, warmUp: number) => `// An ${gas} sensor: AO on A0, DO on pin 7.
// Its heater needs about ${warmUp} seconds to warm up: until then a cold element
// reads high, so the Program waits before it reads.
void setup() {
  Serial.begin(9600);
  pinMode(7, INPUT);
  pinMode(13, OUTPUT);
  Serial.println("Warming up the sensor...");
  delay(${warmUp}000);
}

void loop() {
  int level = analogRead(A0);
  // DO goes LOW once AO passes the level set by the blue trimmer.
  bool alarm = digitalRead(7) == LOW;
  Serial.print("Level: ");
  Serial.print(level);
  if (alarm) {
    Serial.print("  ALARM");
  }
  Serial.println();
  digitalWrite(13, alarm);
  delay(500);
}
`;

const mqTemplate = (
  def: string,
  id: string,
  title: string,
  gas: string,
  warmUp: number,
  stimulus: string,
): TemplateSpec => ({
  id,
  topic: 'sensors',
  title,
  summary: `A board reads an ${def.toUpperCase()} ${gas} sensor's analogue level with analogRead and its alarm output with digitalRead, and lights an LED when the alarm goes off. Its heater needs ${warmUp} seconds to warm up first.`,
  run: `Press **Run** and open the **Serial monitor**. Wait ${warmUp} seconds for the heater, then select the sensor and raise its **${stimulus}**: the level climbs and the LED lights.`,
  parts: [
    { ...nano({ '5V': 'v5', A0: 'ao', D7: 'do', D13: 'warn' }), program: mqC(gas, warmUp) },
    part('sensor', def, { vcc: 'v5', gnd: '-', do: 'do', ao: 'ao' }),
    ...ledWithResistor('led', 'warn', '-', 'red', 330),
  ],
});
const mega = (pins: Readonly<Record<string, string>>) =>
  part('board', 'mega-board', { VIN: '+', GND: '-', '5V': 'v5', ...pins });
const pico = (pins: Readonly<Record<string, string>>, program: string) => ({
  ...part('pico', 'pico-board', { GND: '-', ...pins }),
  program,
  programLanguage: 'python' as const,
});

/** A C Template and a Python Template for an I2C sensor, `vin` its supply Pin. */
function i2cPair(
  def: string,
  ids: readonly [string, string],
  titles: readonly [string, string],
  summaries: readonly [string, string],
  run: string,
  programs: readonly [string, string],
): TemplateSpec[] {
  return [
    {
      id: ids[0],
      topic: 'sensors',
      title: titles[0],
      summary: summaries[0],
      run,
      parts: [
        { ...nano({ '5V': 'v5', A4: 'sda', A5: 'scl', D13: 'warn' }), program: programs[0] },
        part('sensor', def, { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
        ...ledWithResistor('led', 'warn', '-', 'red', 330),
      ],
    },
    {
      id: ids[1],
      topic: 'sensors',
      title: titles[1],
      summary: summaries[1],
      run,
      parts: [
        pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP15: 'warn' }, programs[1]),
        part('sensor', def, { vin: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
        ...ledWithResistor('led', 'warn', '-', 'red', 100),
      ],
    },
  ];
}

/** A C Template on the Mega-style board's Serial1 and a Python one on a Pico UART. */
function serialPair(
  def: string,
  vcc: string,
  ids: readonly [string, string],
  titles: readonly [string, string],
  summaries: readonly [string, string],
  run: string,
  programs: readonly [string, string],
): TemplateSpec[] {
  return [
    {
      id: ids[0],
      topic: 'sensors',
      title: titles[0],
      summary: summaries[0],
      run,
      parts: [
        { ...mega({ D18: 'tx1', D19: 'rx1', D13: 'warn' }), program: programs[0] },
        part('sensor', def, { [vcc]: 'v5', gnd: '-', tx: 'rx1', rx: 'tx1' }),
        ...ledWithResistor('led', 'warn', '-', 'red', 330),
      ],
    },
    {
      id: ids[1],
      topic: 'sensors',
      title: titles[1],
      summary: summaries[1],
      run,
      parts: [
        pico({ VBUS: 'v5', GP0: 'tx0', GP1: 'rx0', GP15: 'warn' }, programs[1]),
        part('sensor', def, { [vcc]: 'v5', gnd: '-', tx: 'rx0', rx: 'tx0' }),
        ...ledWithResistor('led', 'warn', '-', 'red', 100),
      ],
    },
  ];
}

export const BODY_AIR_SENSORS: readonly TemplateSpec[] = [
  {
    id: 'pulse-sensor-heart-rate',
    topic: 'sensors',
    title: 'Pulse sensor heart rate',
    summary:
      'A board reads a pulse sensor with analogRead, counts the time between beats to work out beats per minute, and flashes an LED with each beat.',
    run: 'Press **Run** and open the **Serial monitor**. Select the pulse sensor and tick **Finger on the sensor**: the LED flashes with each beat. Change the **Heart rate** and watch the BPM follow.',
    parts: [
      { ...nano({ '5V': 'v5', A0: 'pulse', D13: 'warn' }), program: PULSE_C },
      part('sensor', 'pulse-sensor', { s: 'pulse', vcc: 'v5', gnd: '-' }),
      ...ledWithResistor('led', 'warn', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-pulse-sensor-heart-rate',
    topic: 'sensors',
    title: 'Pico pulse sensor in Python',
    summary:
      'A Pico-style board reads a pulse sensor on an ADC Pin, prints the beats per minute and flashes an LED with each beat.',
    run: 'Press **Run** and open the **Serial monitor**. Select the pulse sensor and tick **Finger on the sensor**: the LED flashes with each beat.',
    parts: [
      pico({ '3V3': 'v33', GP26: 'pulse', GP15: 'warn' }, PULSE_PY),
      part('sensor', 'pulse-sensor', { s: 'pulse', vcc: 'v33', gnd: '-' }),
      ...ledWithResistor('led', 'warn', '-', 'red', 100),
    ],
  },
  {
    id: 'ad8232-ecg',
    topic: 'sensors',
    title: 'AD8232 heart trace (ECG)',
    summary:
      'A board reads an AD8232 heart monitor 200 times a second for the Serial Plotter, flashes an LED on each R peak, and prints ! when LO+ or LO− says a pad is off.',
    run: 'Press **Run** and open the **Serial plotter** to see the heartbeat trace. Untick **Pads on the skin**: the trace stops and the LED goes out.',
    parts: [
      {
        ...nano({ '3V3': 'v33', A0: 'ecg', D10: 'lop', D11: 'lom', D13: 'warn' }),
        program: AD8232_C,
      },
      part('sensor', 'ad8232', { gnd: '-', vcc: 'v33', out: 'ecg', lop: 'lop', lom: 'lom' }),
      ...ledWithResistor('led', 'warn', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-ad8232-ecg',
    topic: 'sensors',
    title: 'Pico AD8232 in Python',
    summary:
      'A Pico-style board reads an AD8232 on an ADC Pin and its lead-off Pins, prints the trace and flashes an LED on each R peak.',
    run: 'Press **Run** and open the **Serial plotter**. Untick **Pads on the skin**: it prints ! and the LED goes out.',
    parts: [
      pico({ '3V3': 'v33', GP26: 'ecg', GP14: 'lop', GP13: 'lom', GP15: 'warn' }, AD8232_PY),
      part('sensor', 'ad8232', { gnd: '-', vcc: 'v33', out: 'ecg', lop: 'lop', lom: 'lom' }),
      ...ledWithResistor('led', 'warn', '-', 'red', 100),
    ],
  },
  ...i2cPair(
    'mlx90614',
    ['mlx90614-thermometer', 'pico-mlx90614-thermometer'],
    ['MLX90614 no-touch thermometer', 'Pico MLX90614 in Python'],
    [
      'A board reads an MLX90614 infrared thermometer over I2C with the Adafruit_MLX90614 library: the temperature of what it points at, and of the room. Above 37.5 °C it lights an LED.',
      'A Pico-style board reads an MLX90614 with the mlx90614 MicroPython driver and lights an LED above 37.5 °C.',
    ],
    'Press **Run** and open the **Serial monitor**. Select the thermometer and raise its **Object temperature** above 37.5 °C: the LED comes on.',
    [MLX90614_C, MLX90614_PY],
  ),
  ...i2cPair(
    'amg8833',
    ['amg8833-thermal-camera', 'pico-amg8833-thermal-camera'],
    ['AMG8833 thermal camera', 'Pico AMG8833 in Python'],
    [
      'A board reads the 64 pixels of an AMG8833 thermal camera with the Adafruit_AMG88xx library and prints the heat picture. When something above 30 °C is in view it lights an LED.',
      'A Pico-style board reads an AMG8833 with the amg88xx MicroPython driver, prints the 8 × 8 picture and lights an LED above 30 °C.',
    ],
    'Press **Run** and open the **Serial monitor**: the warm blob shows in the grid. Select the camera and move the **Object across** and **Object down**, or cool the **Object temperature** below 30 °C: the LED goes out.',
    [AMG8833_C, AMG8833_PY],
  ),
  {
    id: 'max31865-pt100',
    topic: 'sensors',
    title: 'MAX31865 PT100 thermometer',
    summary:
      'A board reads a PT100 probe through a MAX31865 with the Adafruit_MAX31865 library, to a fraction of a degree, and checks for faults. Above 100 °C it lights an LED.',
    run: 'Press **Run** and open the **Serial monitor**. Select the amplifier and raise its **Temperature** above 100 °C: the LED comes on. Tick **Probe unplugged** to see the fault.',
    parts: [
      {
        ...nano({ '5V': 'v5', D10: 'cs', D11: 'sdi', D12: 'sdo', D13: 'clk', D7: 'warn' }),
        program: MAX31865_C,
      },
      part('sensor', 'max31865', {
        vin: 'v5',
        gnd: '-',
        clk: 'clk',
        sdo: 'sdo',
        sdi: 'sdi',
        cs: 'cs',
      }),
      ...ledWithResistor('led', 'warn', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-max31865-pt100',
    topic: 'sensors',
    title: 'Pico MAX31865 in Python',
    summary:
      'A Pico-style board reads a PT100 probe through a MAX31865 on SPI with the max31865 MicroPython driver and lights an LED above 100 °C.',
    run: 'Press **Run** and open the **Serial monitor**. Select the amplifier and raise its **Temperature** above 100 °C: the LED comes on.',
    parts: [
      pico(
        { '3V3': 'v33', GP16: 'sdo', GP17: 'cs', GP18: 'clk', GP19: 'sdi', GP15: 'warn' },
        MAX31865_PY,
      ),
      part('sensor', 'max31865', {
        vin: 'v33',
        gnd: '-',
        clk: 'clk',
        sdo: 'sdo',
        sdi: 'sdi',
        cs: 'cs',
      }),
      ...ledWithResistor('led', 'warn', '-', 'red', 100),
    ],
  },
  ...serialPair(
    'pms5003',
    'vcc',
    ['pms5003-air-quality', 'pico-pms5003-air-quality'],
    ['PMS5003 particle counter', 'Pico PMS5003 in Python'],
    [
      'A Mega-style board reads the PMS5003’s message every second on Serial1 with the PMS library: PM1.0, PM2.5 and PM10. Above 35 µg/m³ of PM2.5 it lights an LED.',
      'A Pico-style board reads a PMS5003 on a UART with the pms5003 MicroPython driver and lights an LED above 35 µg/m³ of PM2.5.',
    ],
    'Press **Run** and open the **Serial monitor**. Select the sensor and raise its **PM2.5 (fine dust)** to 100: the readings climb as its fan settles (about 30 seconds), and the LED comes on.',
    [PMS5003_C, PMS5003_PY],
  ),
  {
    id: 'gp2y1010-dust',
    topic: 'sensors',
    title: 'GP2Y1010 dust sensor',
    summary:
      'A board flashes the GP2Y1010’s infrared LED, reads Vo with analogRead 0.28 ms later and works out the dust. Above 0.1 mg/m³ it lights an LED.',
    run: 'Press **Run** and open the **Serial monitor**. Select the dust sensor and raise its **Dust** above 0.1 mg/m³: the LED comes on.',
    parts: [
      { ...nano({ '5V': 'v5', D2: 'ledctl', A0: 'vo', D13: 'warn' }), program: GP2Y1010_C },
      part('sensor', 'gp2y1010', {
        vled: 'v5',
        ledgnd: '-',
        led: 'ledctl',
        sgnd: '-',
        vo: 'vo',
        vcc: 'v5',
      }),
      ...ledWithResistor('led', 'warn', '-', 'red', 330),
    ],
  },
  ...serialPair(
    'mh-z19',
    'vin',
    ['mhz19-co2', 'pico-mhz19-co2'],
    ['MH-Z19 CO₂ meter', 'Pico MH-Z19 in Python'],
    [
      'A Mega-style board asks an MH-Z19 for the CO₂ level on Serial1 with the MHZ19 library every 2 seconds. Above 1000 ppm it lights an LED: time to open a window.',
      'A Pico-style board asks an MH-Z19 for the CO₂ level on a UART with the mhz19 MicroPython driver and lights an LED above 1000 ppm.',
    ],
    'Press **Run** and open the **Serial monitor**. It preheats for a minute, reading 400 ppm. Then select the sensor and raise its **CO₂ level** above 1000 ppm: the LED comes on.',
    [MHZ19_C, MHZ19_PY],
  ),
  ...i2cPair(
    'scd40',
    ['scd40-co2', 'pico-scd40-co2'],
    ['SCD40 CO₂ monitor', 'Pico SCD40 in Python'],
    [
      'A board starts an SCD40’s periodic measurement with the SensirionI2CScd4x library and reads CO₂, temperature and humidity every 5 seconds. Above 1000 ppm it lights an LED.',
      'A Pico-style board reads an SCD40 with the scd4x MicroPython driver and lights an LED above 1000 ppm.',
    ],
    'Press **Run** and open the **Serial monitor**: a reading every 5 seconds. Select the sensor and raise its **CO₂ level** above 1000 ppm: the LED comes on at the next reading.',
    [SCD40_C, SCD40_PY],
  ),
  mqTemplate('mq-2', 'mq2-smoke', 'MQ-2 smoke and gas sensor', 'smoke and gas', 20, 'Gas'),
  mqTemplate('mq-4', 'mq4-methane', 'MQ-4 methane sensor', 'methane', 30, 'Gas'),
  mqTemplate('mq-5', 'mq5-lpg', 'MQ-5 LPG sensor', 'LPG and natural gas', 20, 'Gas'),
  mqTemplate('mq-8', 'mq8-hydrogen', 'MQ-8 hydrogen sensor', 'hydrogen', 30, 'Gas'),
  mqTemplate('mq-9', 'mq9-carbon-monoxide', 'MQ-9 CO and gas sensor', 'carbon monoxide', 30, 'Gas'),
];
