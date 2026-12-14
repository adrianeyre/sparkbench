import type { TemplateSpec } from '../layout';
import { button, ledWithResistor, part, pot, res } from './parts';

/**
 * Templates for the I2C I/O expanders, ADC, DAC and EEPROM (#245, ADR-0105):
 * the PCF8574, MCP23017, ADS1115, MCP4725 and 24LC256, each with a Program in
 * C on the Uno-style board and in Python on the Pico-style board. The bare
 * chips need pull-ups on SDA and SCL; the ADC and DAC modules have their own.
 */

export const PCF8574_C = `#include <Wire.h>
#include <PCF8574.h>

// The PCF8574 at 0x20. Buttons on P0-P3 pull their Pin to ground; the LEDs on
// P4-P7 come from 5V, so each lights when its Pin is 0.
PCF8574 pcf(0x20);
byte last = 0x0F;

void setup() {
  Serial.begin(9600);
  if (!pcf.begin()) {
    Serial.println("No PCF8574 found: check SDA, SCL, A0-A2 and the pull-ups.");
    while (1) { delay(10); }
  }
}

void loop() {
  byte keys = pcf.read8() & 0x0F;  // a pressed button reads 0
  pcf.write8((keys << 4) | 0x0F);  // its LED's Pin goes to 0 too, so it lights
  if (keys != last) {
    Serial.print("Buttons: ");
    Serial.println(keys, BIN);
    last = keys;
  }
  delay(20);
}
`;

const PCF8574_PY = `from machine import Pin, I2C
from pcf8574 import PCF8574
import time

# The PCF8574 at 0x20. The LEDs on P0-P3 come from 3.3 V, so each lights
# when its Pin is 0: one light runs along them.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
pcf = PCF8574(i2c, 0x20)
n = 0

while True:
    pcf.port = 0xFF ^ (1 << n)
    print("LED", n)
    n = (n + 1) % 4
    time.sleep_ms(250)
`;

export const MCP23017_C = `#include <Adafruit_MCP23X17.h>

// The MCP23017 at 0x20 counts in binary on four LEDs on GPA0-GPA3.
// A button on GPB0 (Pin 8), with the chip's own pull-up, starts the count again.
Adafruit_MCP23X17 mcp;
int count = 0;

void setup() {
  Serial.begin(9600);
  if (!mcp.begin_I2C()) {
    Serial.println("No MCP23017 found: check SDA, SCL, RESET and A0-A2.");
    while (1) { delay(10); }
  }
  for (int pin = 0; pin < 4; pin++) mcp.pinMode(pin, OUTPUT);
  mcp.pinMode(8, INPUT_PULLUP);
}

void loop() {
  if (mcp.digitalRead(8) == LOW) count = 0;
  mcp.writeGPIOA(count);
  Serial.print("Count: ");
  Serial.println(count);
  count = (count + 1) % 16;
  delay(500);
}
`;

const MCP23017_PY = `from machine import Pin, I2C
from mcp23017 import MCP23017
import time

# The MCP23017 at 0x20 counts in binary on four LEDs on GPA0-GPA3.
# A button on GPB0 (Pin 8), with the chip's own pull-up, starts the count again.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
mcp = MCP23017(i2c, 0x20)
mcp.porta.mode = 0xF0  # GPA0-GPA3 are outputs
mcp[8].input(pull=1)
count = 0

while True:
    if mcp[8].value() == 0:
        count = 0
    mcp.porta.gpio = count
    print("Count:", count)
    count = (count + 1) % 16
    time.sleep_ms(500)
`;

const ADS1115_C = `#include <Adafruit_ADS1X15.h>

// The ADS1115 at 0x48 reads the knob on A0, and A0 against the 2.5 V
// divider on A1. The LED on D13 lights above half way.
Adafruit_ADS1115 ads;

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  ads.setGain(GAIN_TWOTHIRDS);  // +/-6.144 V full scale, enough for 5 V
  if (!ads.begin()) {
    Serial.println("No ADS1115 found: check SDA, SCL and ADDR.");
    while (1) { delay(10); }
  }
}

void loop() {
  int16_t raw = ads.readADC_SingleEnded(0);
  float volts = ads.computeVolts(raw);
  float diff = ads.computeVolts(ads.readADC_Differential_0_1());
  Serial.print("A0: ");
  Serial.print(volts, 3);
  Serial.print(" V  A0-A1: ");
  Serial.print(diff, 3);
  Serial.println(" V");
  digitalWrite(13, diff > 0 ? HIGH : LOW);
  delay(500);
}
`;

const ADS1115_PY = `from machine import Pin, I2C
from ads1x15 import ADS1115
import time

# The ADS1115 at 0x48 reads the knob on A0 at gain 1 (+/-4.096 V full scale).
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
adc = ADS1115(i2c, 0x48, 1)
led = Pin(15, Pin.OUT)

while True:
    raw = adc.read(4, 0)  # rate 4: 128 readings a second; input A0
    volts = adc.raw_to_v(raw)
    print("%d  %.3f V" % (raw, volts))
    led.value(1 if volts > 1.65 else 0)
    time.sleep_ms(500)
`;

const MCP4725_C = `#include <Wire.h>
#include <Adafruit_MCP4725.h>

// The MCP4725 at 0x62 steps its output up from 0 V to 5 V and back: the LED
// on OUT brightens and dims, and A0 reads the voltage back.
Adafruit_MCP4725 dac;
int code = 0;
int step = 256;

void setup() {
  Serial.begin(9600);
  if (!dac.begin(0x62)) {
    Serial.println("No MCP4725 found: check SDA, SCL and A0.");
    while (1) { delay(10); }
  }
}

void loop() {
  dac.setVoltage(code, false);
  delay(50);
  Serial.print(code);
  Serial.print(" -> ");
  Serial.print(analogRead(A0) * 5.0 / 1023.0, 2);
  Serial.println(" V");
  code += step;
  if (code > 4095) { code = 4095; step = -256; }
  if (code < 0) { code = 0; step = 256; }
  delay(200);
}
`;

const MCP4725_PY = `from machine import Pin, I2C, ADC
from mcp4725 import MCP4725
import time

# The MCP4725 at 0x62 steps its output from 0 V to 3.3 V: the LED on OUT
# brightens, and ADC on GP26 reads the voltage back.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
dac = MCP4725(i2c, 0x62)
sense = ADC(26)

while True:
    for code in range(0, 4096, 512):
        dac.write(code)
        time.sleep_ms(50)
        print(code, "-> %.2f V" % (sense.read_u16() * 3.3 / 65535))
        time.sleep_ms(200)
`;

export const EEPROM_C = `#include <Wire.h>

// A 24LC256 at 0x50, read and written with Wire. Each byte has a two-byte
// address; after a write the chip is busy for up to 5 ms.
const int ROM = 0x50;

void writeByte(unsigned int address, byte value) {
  Wire.beginTransmission(ROM);
  Wire.write(address >> 8);
  Wire.write(address & 0xFF);
  Wire.write(value);
  Wire.endTransmission();
  delay(5);
}

byte readByte(unsigned int address) {
  Wire.beginTransmission(ROM);
  Wire.write(address >> 8);
  Wire.write(address & 0xFF);
  Wire.endTransmission();
  Wire.requestFrom(ROM, 1);
  return Wire.read();
}

void setup() {
  Serial.begin(9600);
  Wire.begin();
  pinMode(13, OUTPUT);
  // A page write: up to 64 bytes in one go, all on one page.
  Wire.beginTransmission(ROM);
  Wire.write(0x01);
  Wire.write(0x00);
  Wire.write('H');
  Wire.write('e');
  Wire.write('l');
  Wire.write('l');
  Wire.write('o');
  Wire.endTransmission();
  delay(5);
  Serial.print("Read back: ");
  for (int i = 0; i < 5; i++) Serial.print((char)readByte(0x0100 + i));
  Serial.println();
}

void loop() {
  byte count = readByte(0) + 1;  // a new chip reads 0xFF, so this starts at 0
  writeByte(0, count);
  Serial.print("Stored: ");
  Serial.println(readByte(0));
  digitalWrite(13, count % 2);
  delay(1000);
}
`;

const EEPROM_PY = `from machine import Pin, I2C
import time

# A 24LC256 at 0x50: writeto_mem and readfrom_mem with addrsize=16 send each
# memory address as two bytes. After a write the chip is busy for up to 5 ms.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
led = Pin(15, Pin.OUT)
ROM = 0x50

i2c.writeto_mem(ROM, 0x0100, b'Hello', addrsize=16)
time.sleep_ms(5)
print("Read back:", i2c.readfrom_mem(ROM, 0x0100, 5, addrsize=16))

while True:
    count = (i2c.readfrom_mem(ROM, 0, 1, addrsize=16)[0] + 1) % 256
    i2c.writeto_mem(ROM, 0, bytes([count]), addrsize=16)
    time.sleep_ms(5)
    print("Stored:", i2c.readfrom_mem(ROM, 0, 1, addrsize=16)[0])
    led.value(count % 2)
    time.sleep(1)
`;

/** An Uno-style board powered from the top rail, with its 5V pin on `v5`. */
const uno = (pins: Record<string, string>, program: string) => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});

/** A Pico-style board running Python on I2C0 (GP4 SDA, GP5 SCL), 3V3 on `v33`. */
const pico = (pins: Record<string, string>, program: string) => ({
  ...part('pico', 'pico-board', { GND: '-', '3V3': 'v33', GP4: 'sda', GP5: 'scl', ...pins }),
  program,
  programLanguage: 'python' as const,
});

/** 4.7 kΩ pull-ups on SDA and SCL, for the bare chips. */
const pullups = (supply: string) => [
  res('pullup-sda', supply, 'sda', 4700),
  res('pullup-scl', supply, 'scl', 4700),
];

const pcf8574 = (vcc: string, pins: Record<string, string>) =>
  part('expander', 'pcf8574', {
    vcc,
    gnd: '-',
    sda: 'sda',
    scl: 'scl',
    a0: '-',
    a1: '-',
    a2: '-',
    ...pins,
  });

const mcp23017 = (vcc: string, pins: Record<string, string>) =>
  part('expander', 'mcp23017', {
    vcc,
    gnd: '-',
    sda: 'sda',
    scl: 'scl',
    a0: '-',
    a1: '-',
    a2: '-',
    reset: vcc,
    ...pins,
  });

/** Four LEDs from GPA0-GPA3 to ground. */
const countLeds = (resistance: number) =>
  [0, 1, 2, 3].flatMap((n) => ledWithResistor(`led${n}`, `gpa${n}`, '-', 'green', resistance));

const eeprom = (vcc: string) =>
  part('memory', 'eeprom-24lc256', {
    vcc,
    gnd: '-',
    sda: 'sda',
    scl: 'scl',
    a0: '-',
    a1: '-',
    a2: '-',
    wp: '-',
  });

export const EXPANDERS: readonly TemplateSpec[] = [
  {
    id: 'pcf8574-buttons-leds',
    topic: 'logic-and-digital',
    title: 'PCF8574 buttons and LEDs',
    summary:
      'A PCF8574 gives a board eight more Pins over I2C. Four read buttons and four drive LEDs: a Pin set to 1 is only a weak pull-up, so the same Pins work both ways.',
    run: 'Press **Run** and open the **Serial monitor**. Press a button: the LED opposite it lights, and the board prints which buttons are down.',
    parts: [
      uno({ A4: 'sda', A5: 'scl' }, PCF8574_C),
      pcf8574('v5', {
        p0: 'k0',
        p1: 'k1',
        p2: 'k2',
        p3: 'k3',
        p4: 'l4',
        p5: 'l5',
        p6: 'l6',
        p7: 'l7',
      }),
      ...pullups('v5'),
      ...[0, 1, 2, 3].map((n) => button(`button${n}`, `k${n}`, '-')),
      ...[4, 5, 6, 7].flatMap((n) => ledWithResistor(`led${n}`, 'v5', `l${n}`, 'red', 330)),
    ],
  },
  {
    id: 'pcf8574-python',
    topic: 'logic-and-digital',
    title: 'PCF8574 running light in Python',
    summary:
      "A Pico-style board sets a PCF8574's port with the MicroPython pcf8574 driver: one light runs along four LEDs that light when their Pin is 0.",
    run: 'Press **Run**: the light runs along the LEDs, and the **Serial monitor** names each one.',
    parts: [
      pico({}, PCF8574_PY),
      pcf8574('v33', { p0: 'l0', p1: 'l1', p2: 'l2', p3: 'l3' }),
      ...pullups('v33'),
      ...[0, 1, 2, 3].flatMap((n) => ledWithResistor(`led${n}`, 'v33', `l${n}`, 'yellow', 100)),
    ],
  },
  {
    id: 'mcp23017-binary-counter',
    topic: 'logic-and-digital',
    title: 'MCP23017 binary counter',
    summary:
      "An MCP23017 counts from 0 to 15 in binary on four LEDs; a button on another port, read with the chip's own pull-up, starts the count again. RESET is tied to VDD.",
    run: 'Press **Run**: the LEDs count up twice a second. Press the button to start again from 0.',
    parts: [
      uno({ A4: 'sda', A5: 'scl' }, MCP23017_C),
      mcp23017('v5', { gpa0: 'gpa0', gpa1: 'gpa1', gpa2: 'gpa2', gpa3: 'gpa3', gpb0: 'key' }),
      ...pullups('v5'),
      button('restart', 'key', '-'),
      ...countLeds(330),
    ],
  },
  {
    id: 'mcp23017-python',
    topic: 'logic-and-digital',
    title: 'MCP23017 counter in Python',
    summary:
      'The same binary counter on a Pico-style board with the MicroPython mcp23017 driver: a whole port at once with porta.gpio, and one Pin with mcp[8].',
    run: 'Press **Run**: the LEDs count up. Press the button to start again.',
    parts: [
      pico({}, MCP23017_PY),
      mcp23017('v33', { gpa0: 'gpa0', gpa1: 'gpa1', gpa2: 'gpa2', gpa3: 'gpa3', gpb0: 'key' }),
      ...pullups('v33'),
      button('restart', 'key', '-'),
      ...countLeds(100),
    ],
  },
  {
    id: 'ads1115-voltmeter',
    topic: 'logic-and-digital',
    title: 'ADS1115 voltmeter',
    summary:
      "An ADS1115 reads a knob far more finely than the board's own ADC, and also measures it against a 2.5 V divider: a differential reading that goes negative below half way.",
    run: 'Press **Run** and open the **Serial monitor**. Turn the knob: A0 follows to the millivolt, A0-A1 crosses zero at half way, and the LED lights above it.',
    parts: [
      uno({ A4: 'sda', A5: 'scl', D13: 'd13' }, ADS1115_C),
      part('adc', 'ads1115-module', {
        vcc: 'v5',
        gnd: '-',
        scl: 'scl',
        sda: 'sda',
        a0: 'knob',
        a1: 'half',
      }),
      pot('knob', 'v5', 'knob', '-'),
      res('upper', 'v5', 'half', 10000),
      res('lower', 'half', '-', 10000),
      ...ledWithResistor('led', 'd13', '-', 'green', 330),
    ],
  },
  {
    id: 'ads1115-python',
    topic: 'logic-and-digital',
    title: 'ADS1115 in Python',
    summary:
      'A Pico-style board reads a knob through an ADS1115 with the MicroPython ads1x15 driver: 16-bit readings and their voltage.',
    run: 'Press **Run** and open the **Serial monitor**. Turn the knob: the reading follows, and the LED lights above 1.65 V.',
    parts: [
      pico({ GP15: 'led' }, ADS1115_PY),
      pot('knob', '-', 'knob', 'v33'),
      part('adc', 'ads1115-module', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda', a0: 'knob' }),
      ...ledWithResistor('led', 'led', '-', 'green', 100),
    ],
  },
  {
    id: 'mcp4725-dimmer',
    topic: 'logic-and-digital',
    title: 'MCP4725 voltage steps',
    summary:
      'An MCP4725 turns numbers from 0 to 4095 into a steady voltage. The board steps it up and down: an LED on the output brightens and dims, and A0 reads the voltage back.',
    run: 'Press **Run** and open the **Serial monitor**: each number and the voltage it made. Watch the LED.',
    parts: [
      uno({ A4: 'sda', A5: 'scl', A0: 'out' }, MCP4725_C),
      part('dac', 'mcp4725-module', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda', out: 'out' }),
      ...ledWithResistor('led', 'out', '-', 'blue', 220),
    ],
  },
  {
    id: 'mcp4725-python',
    topic: 'logic-and-digital',
    title: 'MCP4725 in Python',
    summary:
      'A Pico-style board sets an MCP4725 with the MicroPython mcp4725 driver and reads the voltage back with ADC on GP26.',
    run: 'Press **Run** and open the **Serial monitor**: the voltage climbs in steps of about 0.4 V and the LED brightens.',
    parts: [
      pico({ GP26: 'out' }, MCP4725_PY),
      part('dac', 'mcp4725-module', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda', out: 'out' }),
      ...ledWithResistor('led', 'out', '-', 'red', 100),
    ],
  },
  {
    id: 'eeprom-24lc256-wire',
    topic: 'logic-and-digital',
    title: '24LC256 EEPROM with Wire',
    summary:
      "A board writes a word into a 24LC256 in one page write, reads it back, then keeps a count in the chip's first byte, all with Wire and two-byte memory addresses.",
    run: 'Press **Run** and open the **Serial monitor**: "Hello" comes back, then the stored count goes up every second and the LED blinks with it.',
    parts: [
      uno({ A4: 'sda', A5: 'scl', D13: 'd13' }, EEPROM_C),
      eeprom('v5'),
      ...pullups('v5'),
      ...ledWithResistor('led', 'd13', '-', 'yellow', 330),
    ],
  },
  {
    id: 'eeprom-24lc256-python',
    topic: 'logic-and-digital',
    title: '24LC256 EEPROM in Python',
    summary:
      'A Pico-style board writes a word into a 24LC256 and reads it back. Each byte has a two-byte address, so writeto_mem and readfrom_mem get addrsize=16.',
    run: "Press **Run** and open the **Serial monitor**: b'Hello' comes back, then the stored count goes up every second.",
    parts: [
      pico({ GP15: 'led' }, EEPROM_PY),
      eeprom('v33'),
      ...pullups('v33'),
      ...ledWithResistor('led', 'led', '-', 'yellow', 100),
    ],
  },
];
