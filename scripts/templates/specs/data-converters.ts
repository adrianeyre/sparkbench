import type { PartSpec, TemplateSpec } from '../layout';
import { ledWithResistor, part, pot, res } from './parts';

/**
 * Templates for the data converters and memory chips (#277): the MCP3008
 * (Adafruit_MCP3008 in C, the `mcp3008` driver in MicroPython), the MCP4131
 * digital potentiometer and 23LC1024 SRAM (plain SPI writes in each language),
 * the ADC0804's WR, INTR and RD handshake and the DAC0808 with an op-amp.
 */

const TOPIC = 'logic-and-digital';

/** An Uno-style board on the battery, its 5 V Pin on `v5`, with these Pins too. */
const uno = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});

/** A Pico-style board on its own USB running MicroPython: 3.3 V on `v3`, VBUS (5 V) on `v5`. */
const pico = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('pico', 'pico-board', { GND: '-', '3V3': 'v3', VBUS: 'v5', ...pins }),
  program,
  programLanguage: 'python',
});

/** The Uno-style board's SPI Pins: D13 SCK, D11 MOSI (COPI), D12 MISO (CIPO), D10 CS. */
const UNO_SPI = { D13: 'sck', D11: 'mosi', D12: 'miso', D10: 'cs' } as const;
/** The Pico-style board's SPI 0 Pins: GP18 SCK, GP19 MOSI, GP16 MISO, GP17 CS. */
const PICO_SPI = { GP18: 'sck', GP19: 'mosi', GP16: 'miso', GP17: 'cs' } as const;

/** An MCP3008 on `vdd`, reading two potentiometers on CH0 and CH1. */
const mcp3008WithPots = (vdd: string): PartSpec[] => [
  part('adc', 'mcp3008', {
    '1': 'ch0',
    '2': 'ch1',
    '9': '-',
    '10': 'cs',
    '11': 'mosi',
    '12': 'miso',
    '13': 'sck',
    '14': '-',
    '15': vdd,
    '16': vdd,
  }),
  pot('pot-a', vdd, 'ch0', '-'),
  pot('pot-b', vdd, 'ch1', '-'),
];

// ---- C Programs ------------------------------------------------------------------------

const MCP3008_C = `#include <SPI.h>
#include <Adafruit_MCP3008.h>

// An MCP3008: eight analogue inputs, read over SPI with CS on D10.
Adafruit_MCP3008 adc;

void setup() {
  Serial.begin(9600);
  adc.begin(10);
}

void loop() {
  // Each reading is 0 to 1023: 0 V to VREF (5 V here).
  Serial.print("CH0: ");
  Serial.print(adc.readADC(0));
  Serial.print("  CH1: ");
  Serial.println(adc.readADC(1));
  delay(500);
}
`;

const MCP4131_C = `#include <SPI.h>

// An MCP4131 digital potentiometer: CS on D10, its wiper read back on A0.
const int CS = 10;

void setWiper(int step) {
  digitalWrite(CS, LOW);
  SPI.transfer(0x00);  // "Write the wiper" command
  SPI.transfer(step);  // 0 (at P0B) to 128 (at P0A)
  digitalWrite(CS, HIGH);
}

void setup() {
  Serial.begin(9600);
  pinMode(CS, OUTPUT);
  digitalWrite(CS, HIGH);
  SPI.begin();
}

void loop() {
  for (int step = 0; step <= 128; step += 32) {
    setWiper(step);
    delay(100);
    Serial.print("Step ");
    Serial.print(step);
    Serial.print(": ");
    Serial.print(analogRead(A0) * 5.0 / 1023.0);
    Serial.println(" V");
    delay(400);
  }
}
`;

const SRAM_C = `#include <SPI.h>

// A 23LC1024: 128 KB of memory on SPI, CS on D10.
const int CS = 10;

void writeByte(long address, byte value) {
  digitalWrite(CS, LOW);
  SPI.transfer(0x02);  // WRITE
  SPI.transfer((address >> 16) & 0xFF);
  SPI.transfer((address >> 8) & 0xFF);
  SPI.transfer(address & 0xFF);
  SPI.transfer(value);
  digitalWrite(CS, HIGH);
}

byte readByte(long address) {
  digitalWrite(CS, LOW);
  SPI.transfer(0x03);  // READ
  SPI.transfer((address >> 16) & 0xFF);
  SPI.transfer((address >> 8) & 0xFF);
  SPI.transfer(address & 0xFF);
  byte value = SPI.transfer(0);
  digitalWrite(CS, HIGH);
  return value;
}

void setup() {
  Serial.begin(9600);
  pinMode(CS, OUTPUT);
  digitalWrite(CS, HIGH);
  SPI.begin();
  // Store the squares of 1 to 10, then read them back.
  for (int i = 1; i <= 10; i++) {
    writeByte(1000 + i, i * i);
  }
  for (int i = 1; i <= 10; i++) {
    Serial.print(i);
    Serial.print(" squared is ");
    Serial.println(readByte(1000 + i));
  }
}

void loop() {}
`;

const ADC0804_C = `// An ADC0804: WR (D11) starts a conversion, INTR (D12) goes LOW when it's done,
// then RD (D10) LOW puts the 8-bit result on DB0 to DB7 (D2 to D9).
const int RD = 10;
const int WR = 11;
const int INTR = 12;

void setup() {
  Serial.begin(9600);
  pinMode(RD, OUTPUT);
  pinMode(WR, OUTPUT);
  pinMode(INTR, INPUT);
  digitalWrite(RD, HIGH);
  digitalWrite(WR, HIGH);
}

void loop() {
  digitalWrite(WR, LOW);   // start a conversion
  digitalWrite(WR, HIGH);
  while (digitalRead(INTR) == HIGH) {}  // wait about 100 microseconds
  digitalWrite(RD, LOW);   // the chip drives its outputs
  int value = 0;
  for (int bit = 0; bit < 8; bit++) {
    value = value + (digitalRead(2 + bit) << bit);
  }
  digitalWrite(RD, HIGH);  // and lets go of them again
  Serial.print(value);
  Serial.print(" = ");
  Serial.print(value * 5.0 / 255.0);
  Serial.println(" V");
  delay(500);
}
`;

const DAC0808_C = `// A DAC0808: the number on A1 (MSB) to A8 (LSB), from D9 down to D2, sets the current
// it sinks. The op-amp turns that current into 0 to 2.5 V, read back on A0.
void setup() {
  Serial.begin(9600);
  for (int pin = 2; pin <= 9; pin++) {
    pinMode(pin, OUTPUT);
  }
}

void writeDac(int value) {
  for (int bit = 0; bit < 8; bit++) {
    digitalWrite(2 + bit, (value >> bit) & 1);
  }
}

void loop() {
  for (int value = 0; value <= 255; value += 51) {
    writeDac(value);
    delay(200);
    Serial.print(value);
    Serial.print(" -> ");
    Serial.print(analogRead(A0) * 5.0 / 1023.0);
    Serial.println(" V");
    delay(300);
  }
}
`;

// ---- Python Programs -------------------------------------------------------------------

const MCP3008_PY = `from machine import Pin, SPI
import mcp3008
import time

# An MCP3008 on SPI 0, CS on GP17, its VREF on 3.3 V.
spi = SPI(0, baudrate=1000000, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
adc = mcp3008.MCP3008(spi, Pin(17, Pin.OUT), ref_voltage=3.3)

while True:
    a = adc.read(0)
    b = adc.read(1)
    print('CH0', a, round(a * adc.reference_voltage() / 1023, 2), 'V  CH1', b)
    time.sleep(0.5)
`;

const MCP4131_PY = `from machine import Pin, SPI, ADC
import time

# An MCP4131 digital potentiometer: CS on GP17, its wiper read back on GP26.
spi = SPI(0, baudrate=1000000, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
cs = Pin(17, Pin.OUT, value=1)
wiper = ADC(26)

def set_wiper(step):
    cs.value(0)
    spi.write(bytes([0x00, step]))  # "Write the wiper", then 0 to 128
    cs.value(1)

while True:
    for step in range(0, 129, 32):
        set_wiper(step)
        time.sleep(0.1)
        print('Step', step, round(wiper.read_u16() * 3.3 / 65535, 2), 'V')
        time.sleep(0.4)
`;

const SRAM_PY = `from machine import Pin, SPI

# A 23LC1024: 128 KB of memory on SPI 0, CS on GP17.
spi = SPI(0, baudrate=1000000, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
cs = Pin(17, Pin.OUT, value=1)

def write(address, data):
    cs.value(0)
    spi.write(bytes([0x02, address >> 16, (address >> 8) & 0xFF, address & 0xFF]))
    spi.write(data)
    cs.value(1)

def read(address, count):
    cs.value(0)
    spi.write(bytes([0x03, address >> 16, (address >> 8) & 0xFF, address & 0xFF]))
    data = spi.read(count)
    cs.value(1)
    return data

write(0x100, b'Hello, SRAM!')
print(read(0x100, 12))
`;

const DAC0808_PY = `from machine import Pin, ADC
import time

# A DAC0808: the number on A1 (MSB) to A8 (LSB), from GP9 down to GP2, sets the current
# it sinks. The op-amp turns that current into 0 to 2.5 V, read back on GP26.
bits = []
for i in range(8):
    bits.append(Pin(2 + i, Pin.OUT))
out = ADC(26)

def write_dac(value):
    for i in range(8):
        bits[i].value((value >> i) & 1)

while True:
    for value in range(0, 256, 51):
        write_dac(value)
        time.sleep(0.2)
        print(value, '->', round(out.read_u16() * 3.3 / 65535, 2), 'V')
        time.sleep(0.3)
`;

// ---- The DAC0808 and its op-amp ------------------------------------------------------

/**
 * The DAC0808 needs a negative supply as well as 5 V. Here the 9 V battery
 * gives it: its + rail is the Circuit's 0 V (the board's GND), so its − rail
 * is −9 V for the DAC's VEE and the op-amp's V−. The board's own 5 V (`v5`)
 * feeds VCC, the op-amp's V+ and 0.5 mA into VREF(+) through 10 kΩ; the
 * op-amp and 5 kΩ turn IOUT into 0 to 2.5 V on `out`, and an LED there glows
 * brighter as it rises.
 */
const dac0808Circuit = (d: readonly string[]): PartSpec[] => [
  part('dac', 'dac0808', {
    '2': '+',
    '3': '-',
    '4': 'iout',
    '5': d[7]!,
    '6': d[6]!,
    '7': d[5]!,
    '8': d[4]!,
    '9': d[3]!,
    '10': d[2]!,
    '11': d[1]!,
    '12': d[0]!,
    '13': 'v5',
    '14': 'vref',
    '15': 'vrefm',
  }),
  res('r-ref', 'v5', 'vref', 10_000),
  res('r-ref-minus', 'vrefm', '+', 10_000),
  part('op-amp', 'op-amp', { vpos: 'v5', vneg: '-', inp: '+', inm: 'iout', out: 'out' }),
  res('r-feedback', 'iout', 'out', 5_000),
  ...ledWithResistor('led', 'out', '+', 'green', 100),
];

const DATA_BITS = ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'] as const;

export const DATA_CONVERTERS: readonly TemplateSpec[] = [
  {
    id: 'mcp3008-two-pots',
    topic: TOPIC,
    title: 'Eight analogue inputs: the MCP3008',
    summary:
      'An MCP3008 gives a board eight more analogue inputs over SPI: Adafruit_MCP3008 reads two potentiometers on CH0 and CH1 as numbers from 0 to 1023.',
    run: 'Press **Run** and open the **Serial monitor**, then turn either potentiometer: its number follows. Six more channels are free for more sensors.',
    parts: [uno(MCP3008_C, UNO_SPI), ...mcp3008WithPots('v5')],
  },
  {
    id: 'pico-mcp3008',
    topic: TOPIC,
    title: 'Python: an MCP3008 on SPI',
    summary:
      'The mcp3008 driver reads the chip on SPI 0. Two knobs sit on CH0 and CH1. Each reads from 0 to 1023, and 1023 is 3.3 V.',
    run: 'Press **Run** and open the **Serial monitor**, then turn either potentiometer.',
    parts: [pico(MCP3008_PY, PICO_SPI), ...mcp3008WithPots('v3')],
  },
  {
    id: 'mcp4131-digital-pot',
    topic: TOPIC,
    title: 'A potentiometer the board turns: the MCP4131',
    summary:
      'Two bytes over SPI move an MCP4131’s wiper to one of 129 steps; the board reads the wiper’s voltage back on A0.',
    run: 'Press **Run** and open the **Serial monitor**: the wiper climbs from 0 V to 5 V in five steps, then starts again.',
    parts: [
      uno(MCP4131_C, { ...UNO_SPI, A0: 'wiper' }),
      part('pot', 'mcp4131', {
        '1': 'cs',
        '2': 'sck',
        '3': 'mosi',
        '4': '-',
        '5': 'v5',
        '6': 'wiper',
        '7': '-',
        '8': 'v5',
      }),
    ],
  },
  {
    id: 'pico-mcp4131',
    topic: TOPIC,
    title: 'Python: an MCP4131 on SPI',
    summary:
      'machine.SPI writes the MCP4131’s wiper command and step; the Pico-style board reads the wiper back on GP26.',
    run: 'Press **Run** and open the **Serial monitor**: the wiper climbs from 0 V to 3.3 V in five steps.',
    parts: [
      pico(MCP4131_PY, { ...PICO_SPI, GP26: 'wiper' }),
      part('pot', 'mcp4131', {
        '1': 'cs',
        '2': 'sck',
        '3': 'mosi',
        '4': '-',
        '5': 'v3',
        '6': 'wiper',
        '7': '-',
        '8': 'v3',
      }),
    ],
  },
  {
    id: 'sram-23lc1024-squares',
    topic: TOPIC,
    title: 'Extra memory: the 23LC1024',
    summary:
      'A 23LC1024 adds 128 KB of memory on SPI: the board writes the squares of 1 to 10 with the WRITE command, then reads them back with READ.',
    run: 'Press **Run** and open the **Serial monitor**. Unplug the wire from HOLD to 5 V and run it again: the chip pauses and every number comes back 0.',
    parts: [
      uno(SRAM_C, UNO_SPI),
      part('sram', 'sram-23lc1024', {
        '1': 'cs',
        '2': 'miso',
        '4': '-',
        '5': 'mosi',
        '6': 'sck',
        '7': 'v5',
        '8': 'v5',
      }),
    ],
  },
  {
    id: 'pico-sram-23lc1024',
    topic: TOPIC,
    title: 'Python: a 23LC1024 on SPI',
    summary: 'machine.SPI writes a message into the 23LC1024 at address 0x100 and reads it back.',
    run: 'Press **Run** and open the **Serial monitor**: the message comes back from the chip.',
    parts: [
      pico(SRAM_PY, PICO_SPI),
      part('sram', 'sram-23lc1024', {
        '1': 'cs',
        '2': 'miso',
        '4': '-',
        '5': 'mosi',
        '6': 'sck',
        '7': 'v3',
        '8': 'v3',
      }),
    ],
  },
  {
    id: 'adc0804-handshake',
    topic: TOPIC,
    title: 'An 8-bit ADC with a handshake: the ADC0804',
    summary:
      'The board pulses WR to start a conversion, waits for INTR to go LOW, then takes RD LOW and reads eight data Pins at once: a number from 0 to 255.',
    run: 'Press **Run** and open the **Serial monitor**, then turn the potentiometer: the number and its voltage follow.',
    parts: [
      uno(ADC0804_C, {
        D2: 'db0',
        D3: 'db1',
        D4: 'db2',
        D5: 'db3',
        D6: 'db4',
        D7: 'db5',
        D8: 'db6',
        D9: 'db7',
        D10: 'rd',
        D11: 'wr',
        D12: 'intr',
      }),
      part('adc', 'adc0804', {
        '1': '-',
        '2': 'rd',
        '3': 'wr',
        '5': 'intr',
        '6': 'vin',
        '7': '-',
        '8': '-',
        '10': '-',
        '11': 'db7',
        '12': 'db6',
        '13': 'db5',
        '14': 'db4',
        '15': 'db3',
        '16': 'db2',
        '17': 'db1',
        '18': 'db0',
        '20': 'v5',
      }),
      pot('pot', 'v5', 'vin', '-'),
    ],
  },
  {
    id: 'dac0808-op-amp',
    topic: TOPIC,
    title: 'Numbers to voltages: the DAC0808',
    summary:
      'A DAC0808 sinks a current set by the 8-bit number on its inputs; an op-amp turns the current into 0 to 2.5 V, which lights an LED and goes back to A0.',
    run: 'Press **Run** and open the **Serial monitor**: the number climbs in steps of 51 and the voltage climbs with it. The battery’s + rail is 0 V here, so its − rail gives the −9 V the DAC and op-amp need; the board runs on its USB.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          GND: '+',
          '5V': 'v5',
          A0: 'out',
          ...Object.fromEntries(DATA_BITS.map((n, i) => [`D${2 + i}`, n])),
        }),
        program: DAC0808_C,
      },
      ...dac0808Circuit(DATA_BITS),
    ],
  },
  {
    id: 'pico-dac0808',
    topic: TOPIC,
    title: 'Python: a DAC0808 and an op-amp',
    summary:
      'MicroPython sets eight Pins to a number; the DAC0808 and an op-amp turn it into 0 to 2.5 V, read back on GP26.',
    run: 'Press **Run** and open the **Serial monitor**: the number climbs in steps of 51 and the voltage climbs with it. The battery’s + rail is 0 V here, so its − rail gives the −9 V the DAC and op-amp need.',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '+',
          VBUS: 'v5',
          GP26: 'out',
          ...Object.fromEntries(DATA_BITS.map((n, i) => [`GP${2 + i}`, n])),
        }),
        program: DAC0808_PY,
        programLanguage: 'python',
      },
      ...dac0808Circuit(DATA_BITS),
    ],
  },
];
