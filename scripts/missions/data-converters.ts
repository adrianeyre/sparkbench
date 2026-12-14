/**
 * Missions: data converters and memory chips (#277). Eight analogue inputs on
 * the Pi-style board through an MCP3008, a volume knob the board turns (an
 * MCP4131), readings kept in a 23LC1024, an ADC0804 voltmeter and a DAC0808
 * that turns numbers into voltages. They come after the Screens and displays
 * Missions (`index.ts`), so no earlier Mission moves.
 */
import { part, pot, res } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import { all, exists, not, pin, sameNet, serialContains, voltage, type MissionSpec } from './types';

const topic = 'microcontroller-boards';

/** An Uno-style board on the battery, its 5 V Pin on `v5`. */
const uno = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});

const U = (id: string) => pin('microcontroller', id);
const PI = (id: string) => pin('pi-board', id);
const ADC = (n: number) => pin('mcp3008', String(n));
const POT = (n: number) => pin('mcp4131', String(n));
const RAM = (n: number) => pin('sram-23lc1024', String(n));
const A8 = (n: number) => pin('adc0804', String(n));
const DAC = (n: number) => pin('dac0808', String(n));

// ---- 1. Eight analogue inputs on a Pi-style board -----------------------------------

const PI_KNOBS_PY = `from gpiozero import MCP3008
from time import sleep

# The Pi has no analogue inputs: an MCP3008 on its SPI Pins (CE0 is GPIO8) gives it eight.
left = MCP3008(channel=0)
right = MCP3008(channel=1)

while True:
    print('CH0', round(left.value * 100), '%  CH1', round(right.value * 100), '%')
    sleep(0.5)
`;

// ---- 2. Volume control with a digital pot -------------------------------------------

const VOLUME_C = `#include <SPI.h>

// A tone on D8 goes into the MCP4131's P0A; its wiper (P0W) feeds the earphone.
// Moving the wiper over SPI turns the volume up, step by step.
const int CS = 10;

void setVolume(int step) {
  digitalWrite(CS, LOW);
  SPI.transfer(0x00);  // "Write the wiper"
  SPI.transfer(step);  // 0 (silent) to 128 (full)
  digitalWrite(CS, HIGH);
}

void setup() {
  Serial.begin(9600);
  pinMode(CS, OUTPUT);
  digitalWrite(CS, HIGH);
  SPI.begin();
  tone(8, 440);
}

void loop() {
  for (int volume = 0; volume <= 128; volume += 32) {
    setVolume(volume);
    Serial.print("Volume ");
    Serial.println(volume);
    delay(300);
  }
  delay(1000);
}
`;

// ---- 3. Remember readings in an SRAM chip ------------------------------------------

const SRAM_LOG_C = `#include <SPI.h>

// A 23LC1024 keeps readings from the knob on A0: two bytes each, from address 0.
const int CS = 10;

void writeBytes(long address, byte high, byte low) {
  digitalWrite(CS, LOW);
  SPI.transfer(0x02);  // WRITE, then a 24-bit address
  SPI.transfer((address >> 16) & 0xFF);
  SPI.transfer((address >> 8) & 0xFF);
  SPI.transfer(address & 0xFF);
  SPI.transfer(high);
  SPI.transfer(low);
  digitalWrite(CS, HIGH);
}

int readWord(long address) {
  digitalWrite(CS, LOW);
  SPI.transfer(0x03);  // READ
  SPI.transfer((address >> 16) & 0xFF);
  SPI.transfer((address >> 8) & 0xFF);
  SPI.transfer(address & 0xFF);
  int high = SPI.transfer(0);
  int low = SPI.transfer(0);
  digitalWrite(CS, HIGH);
  return high * 256 + low;
}

void setup() {
  Serial.begin(9600);
  pinMode(CS, OUTPUT);
  digitalWrite(CS, HIGH);
  SPI.begin();
}

void loop() {
  int reading = analogRead(A0);
  writeBytes(0, reading / 256, reading % 256);
  int back = readWord(0);
  Serial.print("Saved ");
  Serial.print(reading);
  Serial.print(", read back ");
  Serial.println(back);
  if (back == reading && reading > 0) {
    Serial.println("Memory OK");
  }
  delay(500);
}
`;

// ---- 4. An 8-bit voltmeter ---------------------------------------------------------

const VOLTMETER_C = `// An ADC0804 voltmeter: WR (D11) starts a conversion, INTR (D12) goes LOW when
// it's done, then RD (D10) LOW puts the result on DB0 to DB7 (D2 to D9).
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
  digitalWrite(WR, LOW);
  digitalWrite(WR, HIGH);
  while (digitalRead(INTR) == HIGH) {}
  digitalWrite(RD, LOW);
  int value = 0;
  for (int bit = 0; bit < 8; bit++) {
    value = value + (digitalRead(2 + bit) << bit);
  }
  digitalWrite(RD, HIGH);
  Serial.print("Reading ");
  Serial.print(value);
  Serial.print(" of 255, about ");
  Serial.print((value * 50 + 127) / 255);
  Serial.println(" tenths of a volt");
  delay(500);
}
`;

// ---- 5. Numbers into voltages -----------------------------------------------------

const DAC_C = `// A DAC0808 turns the number on D9 (A1, the MSB) down to D2 (A8) into a current;
// the op-amp turns that into a voltage, read back on A0.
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
  writeDac(255);
  delay(200);
  int out = analogRead(A0);
  Serial.print("255 makes about ");
  Serial.print((out * 50L + 511) / 1023);
  Serial.println(" tenths of a volt");
  delay(500);
}
`;

const DATA_BITS = ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'] as const;

export const DATA_CONVERTER_MISSIONS: MissionSpec[] = [
  {
    id: 'pi-eight-analogue-inputs',
    topic,
    title: 'Eight analogue inputs on a Pi-style board',
    summary:
      'The Pi-style computer has no analogue inputs at all. Give it eight with an MCP3008 on its SPI Pins, then read two knobs.',
    complete:
      'The Pi reads both knobs. The MCP3008 measures each voltage and sends it back over SPI as a 10-bit number, which gpiozero turns into a value from 0 to 1.',
    // The Pi's 3V3 feeds the + rail: no battery.
    supply: null,
    parts: [
      {
        ...part('pi', 'pi-board', {
          '3V3': '+',
          GND: '-',
          GPIO11: 'sck',
          GPIO10: 'mosi',
          GPIO9: 'miso',
          GPIO8: 'cs',
        }),
        program: PI_KNOBS_PY,
        programLanguage: 'python',
      },
      part('adc', 'mcp3008', {
        '1': 'ch0',
        '2': 'ch1',
        '9': '-',
        '10': 'cs',
        '11': 'mosi',
        '12': 'miso',
        '13': 'sck',
        '14': '-',
        '15': '+',
        '16': '+',
      }),
      pot('left', '+', 'ch0', '-'),
      pot('right', '+', 'ch1', '-'),
    ],
    programs: { pi: { python: PI_KNOBS_PY } },
    steps: [
      {
        id: 'add-adc',
        text: 'The **Pi-style computer** has a **Python** Program loaded that reads an **MCP3008**. Select the board to read it.\n\nAdd the **MCP3008**. Power it from the Pi: **VDD** (pin 16) and **VREF** (pin 15) to **3V3**, **AGND** (pin 14) and **DGND** (pin 9) to **GND**. Then the SPI Pins: **CLK** (pin 13) to **GPIO11**, **DIN** (pin 11) to **GPIO10**, **DOUT** (pin 12) to **GPIO9** and **CS** (pin 10) to **GPIO8**.',
        add: ['adc'],
        check: [
          exists('needs-adc', 'mcp3008'),
          sameNet('adc-not-powered', ADC(16), PI('3V3')),
          sameNet('adc-not-powered', ADC(15), PI('3V3')),
          sameNet('adc-not-powered', ADC(14), PI('GND')),
          sameNet('adc-not-powered', ADC(9), PI('GND')),
          sameNet('adc-not-on-spi', ADC(13), PI('GPIO11')),
          sameNet('adc-not-on-spi', ADC(11), PI('GPIO10')),
          sameNet('adc-not-on-spi', ADC(12), PI('GPIO9')),
          sameNet('adc-not-on-spi', ADC(10), PI('GPIO8')),
        ],
      },
      {
        id: 'add-left-knob',
        text: 'Add a **potentiometer**: one end to **3V3**, the other to **GND**, and its middle pin (the wiper) to **CH0** (pin 1). Press **Run**: after the Pi starts up, the Serial monitor shows CH0 at 50 %.',
        add: ['left'],
        check: [
          sameNet('knob-not-on-ch0', pin('potentiometer', 'wiper'), ADC(1)),
          serialContains('no-reading', 'CH0 50 %'),
        ],
        play: [{ run: 3 }],
      },
      {
        id: 'add-right-knob',
        text: 'CH1 reads 0 % with nothing on it. Add a second **potentiometer** the same way, its wiper on **CH1** (pin 2), and **Run** again.',
        add: ['right'],
        check: [serialContains('no-ch1-reading', 'CH1 50 %')],
        play: [{ run: 3 }],
      },
    ],
    hints: {
      'needs-adc': 'Drag an **MCP3008** from the **Parts** drawer (it is with the chips).',
      'adc-not-powered':
        'The MCP3008 needs **VDD** (16) and **VREF** (15) on **3V3**, and **AGND** (14) and **DGND** (9) on **GND**. Pin 1 is at the end with the notch.',
      'adc-not-on-spi':
        'Four SPI wires: **CLK** (13) to **GPIO11**, **DIN** (11) to **GPIO10**, **DOUT** (12) to **GPIO9** and **CS** (10) to **GPIO8**. DIN is data _into_ the chip, so it goes to the Pi’s MOSI.',
      'knob-not-on-ch0':
        'The potentiometer’s middle pin is its wiper: wire it to **CH0**, pin 1 of the MCP3008.',
      'no-reading':
        'No 50 % yet. Press **Run** and wait for the Pi to start up (about 2 seconds). If CH0 stays at 0 %, check the four SPI wires: a swapped DIN and DOUT loses every reading.',
      'no-ch1-reading':
        'Wire the second potentiometer’s wiper to **CH1** (pin 2), its ends to **3V3** and **GND**, then **Run** again.',
    },
    deeper: {
      'why-no-analogue':
        'A Pi’s chip has only digital GPIO: each Pin is HIGH or LOW. An **ADC** (analogue-to-digital converter) measures a voltage and turns it into a number. The MCP3008 compares the input with **VREF** and gives 0 to 1023: here 1023 means 3.3 V.',
      'spi-message':
        'Each reading is one short SPI conversation. The Pi takes **CS** LOW, sends a start bit and the channel number on **DIN**, and the chip answers with ten bits on **DOUT** while the Pi ticks **CLK**. Then CS goes HIGH again.',
    },
  },
  {
    id: 'digital-pot-volume',
    topic,
    title: 'Volume control with a digital pot',
    summary:
      'A potentiometer the board can turn: an MCP4131 sits between a tone and an earphone, and the board raises the volume one step at a time over SPI.',
    complete:
      'The tone gets louder in steps. The MCP4131 is a row of tiny resistors with switches between them: each SPI message closes a different switch, so the wiper moves with no knob at all.',
    parts: [
      uno(VOLUME_C, { D8: 'tone', D10: 'cs', D11: 'mosi', D13: 'sck' }),
      part('pot', 'mcp4131', {
        '1': 'cs',
        '2': 'sck',
        '3': 'mosi',
        '4': '-',
        '5': 'tone',
        '6': 'wiper',
        '7': '-',
        '8': 'v5',
      }),
      res('series', 'wiper', 'ear', 1_000),
      part('earphone', 'earphone', { positive: 'ear', negative: '-' }),
    ],
    programs: { board: { c: VOLUME_C } },
    steps: [
      {
        id: 'add-digital-pot',
        text: 'The board’s Program plays a tone on **D8** and moves an **MCP4131**’s wiper over SPI. Select the board to read it.\n\nAdd the **MCP4131**. Power it: **VDD** (pin 8) to **5V** and **VSS** (pin 4) to **GND**. Wire SPI: **CS** (pin 1) to **D10**, **SCK** (pin 2) to **D13** and **SDI** (pin 3) to **D11**. Then the track: **P0A** (pin 5) to **D8**, where the tone comes out, and **P0B** (pin 7) to **GND**.',
        add: ['pot'],
        check: [
          exists('needs-digital-pot', 'mcp4131'),
          sameNet('pot-not-powered', POT(8), U('5V')),
          sameNet('pot-not-powered', POT(4), U('GND')),
          sameNet('pot-not-on-spi', POT(1), U('D10')),
          sameNet('pot-not-on-spi', POT(2), U('D13')),
          sameNet('pot-not-on-spi', POT(3), U('D11')),
          sameNet('track-not-wired', POT(5), U('D8')),
          sameNet('track-not-wired', POT(7), U('GND')),
        ],
      },
      {
        id: 'add-earphone',
        text: 'Add a **resistor** from the wiper, **P0W** (pin 6), and set it to **1 kΩ**. Add an **earphone** from the resistor to **GND**. Press **Run**: the Serial monitor counts the volume up to 128, and the tone gets louder.',
        add: ['series', 'earphone'],
        check: [
          exists('needs-earphone', 'earphone'),
          all([
            serialContains('no-volume', 'Volume 128'),
            not(
              'too-quiet',
              voltage('too-quiet', 'earphone', { max: 0.08 }, { window: 1.5, settle: 0.5 }),
            ),
          ]),
        ],
        play: [{ set: ['series', 'resistance', 1000] }, { run: 2.5 }],
      },
    ],
    hints: {
      'needs-digital-pot': 'Drag an **MCP4131** from the **Parts** drawer (it is with the chips).',
      'pot-not-powered':
        'The MCP4131 needs **VDD** (pin 8) on **5V** and **VSS** (pin 4) on **GND**.',
      'pot-not-on-spi':
        'Three SPI wires: **CS** (1) to **D10**, **SCK** (2) to **D13** and **SDI** (3) to **D11**. The MCP4131 has one data Pin for both ways, so it takes the board’s MOSI.',
      'track-not-wired':
        'The track runs from **P0A** (pin 5) to **P0B** (pin 7): the tone from **D8** into P0A, and P0B to **GND**.',
      'needs-earphone':
        'Drag an **earphone** and a **resistor** from the **Parts** drawer: wiper → 1 kΩ → earphone → GND.',
      'no-volume':
        'Press **Run** and wait for “Volume 128” in the Serial monitor: the Program steps up every 0.3 seconds.',
      'too-quiet':
        'The earphone hears almost nothing. Check that the resistor joins the wiper (**P0W**, pin 6) to the earphone, and that the earphone’s other side is on **GND**.',
    },
    deeper: {
      'steps-not-turns':
        'A knob slides smoothly; the MCP4131 jumps between **129 positions**. Two bytes over SPI pick one: the command (0x00 means “write the wiper”) and the position, 0 to 128.',
      'track-and-wiper':
        'Like any potentiometer it is a divider: the wiper gives the part of the signal between P0A and P0B. At 0 it sits on P0B (ground: silent); at 128 it sits on P0A (the whole tone). The chip can only handle signals between its own GND and 5V.',
    },
  },
  {
    id: 'remember-readings-in-sram',
    topic,
    title: 'Remember readings in an SRAM chip',
    summary:
      'An Uno-style board has 2 KB of memory. A 23LC1024 adds 128 KB more on SPI: save a knob reading in it, read it back and check that it matches.',
    complete:
      'The memory matches. The 23LC1024 holds 131,072 bytes: the board sends WRITE or READ, a 24-bit address, then the data. It forgets everything when its power goes off.',
    parts: [
      uno(SRAM_LOG_C, { D10: 'cs', D11: 'mosi', D12: 'miso', D13: 'sck', A0: 'knob' }),
      pot('knob', 'v5', 'knob', '-'),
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
    programs: { board: { c: SRAM_LOG_C } },
    steps: [
      {
        id: 'add-knob',
        text: 'The board’s Program saves the reading on **A0** in a memory chip and reads it back. Select the board to read it.\n\nAdd a **potentiometer**: one end to **5V**, the other to **GND**, the wiper to **A0**.',
        add: ['knob'],
        check: [sameNet('knob-not-on-a0', pin('potentiometer', 'wiper'), U('A0'))],
      },
      {
        id: 'add-sram',
        text: 'Add the **23LC1024**. Power it: **VCC** (pin 8) to **5V**, **VSS** (pin 4) to **GND**, and **HOLD** (pin 7) to **5V** too, or the chip pauses and ignores the board. Wire SPI: **CS** (pin 1) to **D10**, **SO** (pin 2) to **D12**, **SI** (pin 5) to **D11** and **SCK** (pin 6) to **D13**. Press **Run**.',
        add: ['sram'],
        check: [
          exists('needs-sram', 'sram-23lc1024'),
          sameNet('sram-not-powered', RAM(8), U('5V')),
          sameNet('sram-not-powered', RAM(4), U('GND')),
          sameNet('hold-not-high', RAM(7), U('5V')),
          sameNet('sram-not-on-spi', RAM(1), U('D10')),
          sameNet('sram-not-on-spi', RAM(2), U('D12')),
          sameNet('sram-not-on-spi', RAM(5), U('D11')),
          sameNet('sram-not-on-spi', RAM(6), U('D13')),
          serialContains('memory-not-ok', 'Memory OK'),
        ],
        play: [{ run: 1 }],
      },
    ],
    hints: {
      'knob-not-on-a0':
        'Wire the potentiometer’s middle pin (its wiper) to **A0**, and its two ends to **5V** and **GND**.',
      'needs-sram': 'Drag a **23LC1024** from the **Parts** drawer (it is with the chips).',
      'sram-not-powered':
        'The 23LC1024 needs **VCC** (pin 8) on **5V** and **VSS** (pin 4) on **GND**.',
      'hold-not-high':
        '**HOLD** (pin 7) pauses the chip while it is LOW. Wire it to **5V** so the chip always listens.',
      'sram-not-on-spi':
        'Four SPI wires: **CS** (1) to **D10**, **SO** (2) to **D12**, **SI** (5) to **D11** and **SCK** (6) to **D13**. SO is data _out_ of the chip, so it goes to the board’s MISO.',
      'memory-not-ok':
        'Press **Run** and look for “Memory OK”. If it reads back 0, check **HOLD** and the four SPI wires.',
    },
    deeper: {
      'sram-vs-eeprom':
        '**SRAM** (static RAM) is fast and wears out never, but forgets when the power goes. **EEPROM** and flash keep data with no power, but are slower to write and wear out after many writes.',
      'address-bytes':
        '128 KB needs 17 address bits, so the chip takes three address bytes after each command. In its normal **sequential mode**, the address goes up by one after every byte, so one message can write or read a whole block.',
    },
  },
  {
    id: 'adc0804-voltmeter',
    topic,
    title: 'An 8-bit voltmeter with the ADC0804',
    summary:
      'Older ADCs have no SPI: the ADC0804 puts all eight bits of its answer on eight Pins at once. Build a voltmeter with its WR, INTR and RD handshake.',
    complete:
      'The voltmeter works. WR starts a conversion, INTR says it is done, and RD asks the chip to drive its eight data Pins: a parallel interface, faster than SPI but hungry for Pins.',
    parts: [
      uno(VOLTMETER_C, {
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
      pot('knob', 'v5', 'vin', '-'),
    ],
    programs: { board: { c: VOLTMETER_C } },
    steps: [
      {
        id: 'add-adc',
        text: 'The board’s Program reads an **ADC0804**. Select the board to read it.\n\nAdd the **ADC0804**. Power it: **VCC** (pin 20) to **5V**; **A GND** (8), **D GND** (10), **CS** (1) and **VIN(−)** (7) to **GND**. The handshake: **RD** (2) to **D10**, **WR** (3) to **D11**, **INTR** (5) to **D12**. The data: **DB0** (18) to **DB7** (11) on **D2** to **D9**.',
        add: ['adc'],
        check: [
          exists('needs-adc0804', 'adc0804'),
          sameNet('adc0804-not-powered', A8(20), U('5V')),
          sameNet('adc0804-not-powered', A8(8), U('GND')),
          sameNet('adc0804-not-powered', A8(10), U('GND')),
          sameNet('adc0804-not-powered', A8(1), U('GND')),
          sameNet('adc0804-not-powered', A8(7), U('GND')),
          sameNet('handshake-not-wired', A8(2), U('D10')),
          sameNet('handshake-not-wired', A8(3), U('D11')),
          sameNet('handshake-not-wired', A8(5), U('D12')),
          ...[18, 17, 16, 15, 14, 13, 12, 11].map((p, i) =>
            sameNet('data-not-wired', A8(p), U(`D${2 + i}`)),
          ),
        ],
      },
      {
        id: 'add-knob',
        text: 'Add a **potentiometer**: one end to **5V**, the other to **GND**, the wiper to **VIN(+)** (pin 6). Press **Run**: with the knob halfway, the reading is about 128 of 255.',
        add: ['knob'],
        check: [
          sameNet('knob-not-on-vin', pin('potentiometer', 'wiper'), A8(6)),
          serialContains('no-reading', 'about 25 tenths'),
        ],
        play: [{ run: 1 }],
      },
    ],
    hints: {
      'needs-adc0804': 'Drag an **ADC0804** from the **Parts** drawer (it is with the chips).',
      'adc0804-not-powered':
        '**VCC** (pin 20) goes to **5V**. **A GND** (8), **D GND** (10), **CS** (1) and **VIN(−)** (7) all go to **GND**: CS LOW keeps the chip selected.',
      'handshake-not-wired':
        'Three control wires: **RD** (2) to **D10**, **WR** (3) to **D11** and **INTR** (5) to **D12**.',
      'data-not-wired':
        'Eight data wires: **DB0** is pin 18 and goes to **D2**; **DB7** is pin 11 and goes to **D9**. The bits run backwards along the chip.',
      'knob-not-on-vin':
        'Wire the potentiometer’s wiper to **VIN(+)**, pin 6, and its ends to **5V** and **GND**.',
      'no-reading':
        'Press **Run**. If the Program never prints, INTR is not reaching **D12**. If the number looks wrong, check the order of the eight data wires.',
    },
    deeper: {
      'successive-approximation':
        'Inside, the ADC0804 guesses: is the input above half of full scale? Above three quarters? Each answer fixes one bit, from the top bit down, so eight guesses give eight bits. That takes about 100 microseconds.',
      'parallel-vs-serial':
        'Eight wires carry all eight bits at once, so a parallel ADC is quick to read but uses 11 of the board’s Pins. The MCP3008 sends its bits one after another on SPI: slower, but four Pins for eight channels.',
    },
  },
  {
    id: 'dac0808-numbers-to-volts',
    topic,
    title: 'Numbers into voltages with the DAC0808',
    summary:
      'A DAC does the opposite of an ADC: the DAC0808 turns an 8-bit number into a current, and an op-amp turns the current into a voltage you can measure.',
    complete:
      'The board makes its own voltage. Each bit of the number switches in a current, the biggest for A1 and half as much for each bit after; the op-amp adds them up through its feedback resistor.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          GND: '+',
          '5V': 'v5',
          A0: 'out',
          ...Object.fromEntries(DATA_BITS.map((n, i) => [`D${2 + i}`, n])),
        }),
        program: DAC_C,
      },
      part('dac', 'dac0808', {
        '2': '+',
        '3': '-',
        '4': 'iout',
        '5': 'd7',
        '6': 'd6',
        '7': 'd5',
        '8': 'd4',
        '9': 'd3',
        '10': 'd2',
        '11': 'd1',
        '12': 'd0',
        '13': 'v5',
        '14': 'vref',
        '15': 'vrefm',
      }),
      res('r-ref', 'v5', 'vref', 10_000),
      res('r-ref-minus', 'vrefm', '+', 10_000),
      part('op-amp', 'op-amp', { vpos: 'v5', vneg: '-', inp: '+', inm: 'iout', out: 'out' }),
      res('r-feedback', 'iout', 'out', 5_000),
    ],
    programs: { board: { c: DAC_C } },
    steps: [
      {
        id: 'add-dac',
        text: 'Here the battery’s **+** rail is 0 V, joined to the board’s **GND**, so its **−** rail is −9 V: the DAC and op-amp need a negative supply. The board runs from its USB.\n\nAdd the **DAC0808**. Power it: **VCC** (pin 13) to **5V**, **GND** (2) to the **+** rail and **VEE** (3) to the **−** rail. Wire the number: **A1** (pin 5, the biggest bit) to **D9**, down to **A8** (pin 12) on **D2**. Then two **resistors**, each set to **10 kΩ**: one from **5V** to **VREF(+)** (14), one from **VREF(−)** (15) to the **+** rail.',
        add: ['dac', 'r-ref', 'r-ref-minus'],
        play: [
          { set: ['r-ref', 'resistance', 10_000] },
          { set: ['r-ref-minus', 'resistance', 10_000] },
        ],
        check: [
          exists('needs-dac', 'dac0808'),
          sameNet('dac-not-powered', DAC(13), U('5V')),
          sameNet('dac-not-powered', DAC(2), U('GND')),
          sameNet('dac-no-vee', DAC(3), { supply: '-' }),
          ...[12, 11, 10, 9, 8, 7, 6, 5].map((p, i) =>
            sameNet('dac-data-not-wired', DAC(p), U(`D${2 + i}`)),
          ),
          exists('dac-no-reference', 'resistor', 2),
        ],
      },
      {
        id: 'add-op-amp',
        text: 'Add the **op-amp**: **V+** to **5V**, **V−** to the **−** rail, **+** input to the **+** rail (0 V), **−** input to **IOUT** (pin 4). Add a feedback **resistor** from **IOUT** to the op-amp’s **OUT** and set it to **5 kΩ**, and wire **OUT** to **A0**. Press **Run**.',
        add: ['op-amp', 'r-feedback'],
        check: [
          sameNet('op-amp-not-wired', pin('op-amp', 'inm'), DAC(4)),
          sameNet('op-amp-not-wired', pin('op-amp', 'out'), U('A0')),
          sameNet('op-amp-not-wired', pin('op-amp', 'vneg'), { supply: '-' }),
          serialContains('no-voltage', 'about 25 tenths'),
        ],
        play: [{ set: ['r-feedback', 'resistance', 5_000] }, { run: 1 }],
      },
    ],
    hints: {
      'needs-dac': 'Drag a **DAC0808** from the **Parts** drawer (it is with the chips).',
      'dac-not-powered':
        '**VCC** (pin 13) goes to the board’s **5V**, and the DAC’s **GND** (pin 2) to the board’s **GND**, on the **+** rail.',
      'dac-no-vee': '**VEE** (pin 3) goes to the **−** rail: −9 V here.',
      'dac-data-not-wired':
        'Eight data wires: **A1** (pin 5) is the biggest bit and goes to **D9**; **A8** (pin 12) is the smallest and goes to **D2**.',
      'dac-no-reference':
        'The reference current: a **10 kΩ** resistor from **5V** to **VREF(+)** (pin 14) gives 0.5 mA, and another **10 kΩ** joins **VREF(−)** (pin 15) to 0 V.',
      'op-amp-not-wired':
        'The op-amp’s **−** input goes to **IOUT** (pin 4), its **OUT** to **A0**, and its **V−** to the **−** rail.',
      'no-voltage':
        'Press **Run**. If the voltage stays at 0, check the **5 kΩ** resistor between **IOUT** and the op-amp’s **OUT**, and that the op-amp’s **+** input is on 0 V.',
    },
    deeper: {
      'current-output':
        'The DAC0808 doesn’t make a voltage. It **sinks** a current into IOUT: the reference current (0.5 mA here) times the number over 256. For 255 that is about 0.498 mA.',
      'op-amp-converter':
        'The op-amp keeps its − input at 0 V, so all of IOUT’s current flows through the 5 kΩ feedback resistor. Ohm’s law: 0.498 mA × 5 kΩ ≈ 2.49 V on OUT.',
    },
  },
];
