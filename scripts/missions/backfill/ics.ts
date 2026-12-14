/**
 * Backfill Missions: #245 ICs and expanders (ADR-0099). Each Mission has the
 * learner add one chip or module to a working build from its Templates: the
 * 74HC165, both analog multiplexers, the two I2C expanders, the DAC and ADC
 * together, the EEPROM, the level shifter and the radio link.
 */
import { NRF24_RECEIVER_PY, NRF24_SENDER_PY } from '../../templates/specs/comms';
import { EEPROM_C, MCP23017_C, PCF8574_C } from '../../templates/specs/expanders';
import { button, cap, ledWithResistor, part, pot, res } from '../../templates/specs/parts';
import {
  MUX_4051,
  MUX_4067,
  PICO_LEVEL_SHIFTED_SONAR,
  SHIFT_IN_BUTTONS,
} from '../../templates/specs/shift-mux';
import type { PartSpec } from '../../templates/layout';
import {
  exists,
  MINUS,
  netVoltage,
  noShort,
  pin,
  sameNet,
  serialContains,
  type MissionSpec,
} from '../types';

const topic = 'logic-and-digital';

/** The Nano-style board on the battery, its 5 V Pin on `v5`, with these Pins too. */
const nano = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', GND2: '-', '5V': 'v5', ...pins }),
  program,
});

const B = (id: string) => pin('microcontroller', id);

/** Checks that each of a part's Pins is on the same Net as a board Pin: `[part pin, board pin]`. */
const wired = (
  reason: string,
  kind: string,
  pairs: readonly (readonly [string, string])[],
  board: (id: string) => ReturnType<typeof pin> = B,
) => pairs.map(([p, b]) => sameNet(reason, pin(kind, p), board(b)));

/** 4.7 kΩ pull-ups on SDA and SCL, for the bare I2C chips. */
const pullups = [res('pullup-sda', 'v5', 'sda', 4700), res('pullup-scl', 'v5', 'scl', 4700)];

/** The 74HC165's A..H Pins. */
const D165 = ['11', '12', '13', '14', '3', '4', '5', '6'] as const;
/** The CD4051's channel 0..3 Pins. */
const CH4051 = ['13', '14', '15', '12'] as const;

/** Knobs from 5 V to GND, their wipers on `k0`..`k3`: a low wiper puts near 5 V on the channel. */
const knobs = (): PartSpec[] => [0, 1, 2, 3].map((i) => pot(`knob${i}`, 'v5', `k${i}`, '-'));

const DAC_AND_ADC = `#include <Wire.h>
#include <Adafruit_MCP4725.h>
#include <Adafruit_ADS1X15.h>

// The MCP4725 at 0x62 makes a voltage. The ADS1115 at 0x48 measures it.
Adafruit_MCP4725 dac;
Adafruit_ADS1115 ads;
bool haveAdc = false;

void setup() {
  Serial.begin(9600);
  if (!dac.begin(0x62)) {
    Serial.println("No MCP4725 found: check SDA, SCL and A0.");
    while (1) { delay(10); }
  }
  // 2048 out of 4096 steps: half of 5 V.
  dac.setVoltage(2048, false);
  ads.setGain(GAIN_TWOTHIRDS);  // +/-6.144 V full scale, enough for 5 V
  haveAdc = ads.begin();
}

void loop() {
  if (haveAdc) {
    float volts = ads.computeVolts(ads.readADC_SingleEnded(0));
    Serial.print("The ADS1115 reads ");
    Serial.print(volts, 3);
    Serial.println(" V");
  } else {
    Serial.println("OUT is set to 2.5 V. Add the ADS1115 to measure it.");
  }
  delay(500);
}
`;

const P = (id: string) => pin('pico-board', id);

const press = (id: string) => [{ stimulus: [id, 'pressed', true] } as const, { run: 0.6 }];

export const ICS: MissionSpec[] = [
  {
    id: 'eight-buttons-on-three-pins',
    topic,
    title: 'Eight buttons on three Pins',
    summary:
      'A game pad needs lots of buttons, but the board has only a few Pins free. A 74HC165 shift register reads eight inputs through three Pins.',
    complete:
      'The board reads every button through three Pins. A LOW on SH/LD copies all eight inputs into the chip at once. Then each clock moves the next bit out on QH.',
    parts: [
      nano(SHIFT_IN_BUTTONS, { D8: 'load', D12: 'clk', D11: 'qh', D13: 'd13' }),
      part('sr', 'shift-register-74hc165', {
        '16': 'v5',
        '8': '-',
        '1': 'load',
        '2': 'clk',
        '15': '-',
        '10': '-',
        '9': 'qh',
        ...Object.fromEntries(D165.map((p, i) => [p, i < 4 ? `in${i}` : '-'])),
      }),
      ...[0, 1, 2, 3].flatMap((i) => [
        button(`button${i}`, 'v5', `in${i}`),
        res(`pull${i}`, `in${i}`, '-', 10000),
      ]),
      ...ledWithResistor('led', 'd13', '-', 'green', 330),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'The buttons, their resistors and the board’s **C** Program are ready. Select the board to read it.\n\nAdd the **74HC165 shift register** across the middle of the breadboard. Its wires give it power on **pin 16** (VCC, **5V**) and **pin 8** (**GND**). **Pin 1** (SH/LD) goes to **D8**, **pin 2** (CLK) to **D12** and **pin 9** (QH) to **D11**. **Pin 15** (CLK INH) goes to **GND**, so the clock is always on.',
        add: ['sr'],
        check: [
          exists('needs-chip', 'shift-register-74hc165'),
          ...wired('chip-not-powered', 'shift-register-74hc165', [
            ['16', '5V'],
            ['8', 'GND'],
          ]),
          ...wired('three-pins-not-wired', 'shift-register-74hc165', [
            ['1', 'D8'],
            ['2', 'D12'],
            ['9', 'D11'],
          ]),
          sameNet('clock-held-off', pin('shift-register-74hc165', '15'), B('GND')),
        ],
      },
      {
        id: 'press-a-button',
        text: 'Press **Run** and open the **Serial monitor**. It says **Buttons: 0**. Hold the first button: its bit turns to 1, so it says **Buttons: 1**, and the green LED lights.',
        tip: 'Press **Run**, then hold the first button.',
        check: [serialContains('no-press-seen', 'Buttons: 1')],
        play: [{ run: 0.3 }, ...press('button0')],
      },
    ],
    hints: {
      'needs-chip':
        'Drag a **74HC165 shift register** from the **Parts** drawer and push it across the middle gap.',
      'chip-not-powered':
        'The chip needs power: **pin 16** (VCC) to **5V** and **pin 8** (GND) to **GND**.',
      'three-pins-not-wired':
        'Wire **pin 1** (SH/LD) to **D8**, **pin 2** (CLK) to **D12** and **pin 9** (QH) to **D11**.',
      'clock-held-off':
        '**Pin 15** (CLK INH) stops the clock while it is HIGH. Wire it to **GND**.',
      'no-press-seen':
        'The Serial monitor doesn’t show **Buttons: 1** yet. Press **Run**, then hold the first button. Check that **D11** and **D12** are not swapped.',
    },
    deeper: {
      'load-then-shift':
        'The 74HC165 works the other way round from the 74HC595. A LOW on SH/LD takes a snapshot of all eight inputs. Then each rising clock edge moves the bits along, and the board reads one at a time on QH.',
      chain:
        'Need more than eight inputs? **Pin 10** (SER) takes in bits from another 74HC165’s QH. Share the load and clock wires, read 16 bits instead of 8, and you still use only three Pins.',
    },
  },
  {
    id: 'four-knobs-on-one-pin',
    topic,
    title: 'Four knobs on one Pin',
    summary:
      'A mixing desk has a knob for every sound. The board has few analog Pins, so a CD4051 multiplexer lets one Pin read many knobs in turn.',
    complete:
      'One analog Pin reads all four knobs. The board sets A, B and C to a channel number in binary. The CD4051 joins that channel to COM, and the board reads it on A0.',
    parts: [
      nano(MUX_4051, { D2: 'a', D3: 'b', D4: 'c', A0: 'com', D9: 'd9' }),
      part('mux', 'mux-cd4051', {
        '16': 'v5',
        '8': '-',
        '7': '-',
        '6': '-',
        '11': 'a',
        '10': 'b',
        '9': 'c',
        '3': 'com',
        ...Object.fromEntries(CH4051.map((p, i) => [p, `k${i}`])),
      }),
      ...knobs(),
      ...ledWithResistor('led', 'd9', '-', 'yellow', 330),
    ],
    steps: [
      {
        id: 'add-mux',
        text: 'The four knobs and the board’s **C** Program are ready. Select the board to read it.\n\nAdd the **CD4051 multiplexer** across the middle of the breadboard. It gets power on **pin 16** (VDD, **5V**) and **pin 8** (**GND**). **Pins 6** (INH) and **7** (VEE) go to **GND** too. The select Pins **11** (A), **10** (B) and **9** (C) go to **D2**, **D3** and **D4**. **Pin 3** (COM) goes to **A0**.',
        add: ['mux'],
        check: [
          exists('needs-mux', 'mux-cd4051'),
          ...wired('mux-not-powered', 'mux-cd4051', [
            ['16', '5V'],
            ['8', 'GND'],
            ['7', 'GND'],
            ['6', 'GND'],
          ]),
          ...wired('select-not-wired', 'mux-cd4051', [
            ['11', 'D2'],
            ['10', 'D3'],
            ['9', 'D4'],
          ]),
          sameNet('com-not-wired', pin('mux-cd4051', '3'), B('A0')),
        ],
      },
      {
        id: 'turn-a-knob',
        text: 'Press **Run** and open the **Serial monitor**. Each line shows the four knobs. Select the third knob and set **Knob position** to 0.1, near the 5 V end. Its column reads **921**, and the LED gets brighter.',
        tip: 'Press **Run**, then set the third knob’s **Knob position** to 0.1.',
        check: [serialContains('knob-not-read', '921')],
        play: [{ run: 0.3 }, { set: ['knob2', 'wiper', 0.1] }, { run: 0.8 }],
      },
    ],
    hints: {
      'needs-mux':
        'Drag a **CD4051 multiplexer** from the **Parts** drawer and push it across the middle gap.',
      'mux-not-powered':
        'The chip needs **pin 16** on **5V**, and **pins 8**, **7** and **6** on **GND**.',
      'select-not-wired':
        'Wire **pin 11** to **D2**, **pin 10** to **D3** and **pin 9** to **D4**.',
      'com-not-wired': 'Wire **pin 3** (COM) to **A0**.',
      'knob-not-read':
        'No knob reads 921 yet. Press **Run**, then set the third knob’s **Knob position** to 0.1. Check that the select wires are not swapped.',
    },
    deeper: {
      'both-ways':
        'The CD4051 is a set of switches, not an amplifier. A signal can go either way through it, so it can also share one output Pin between eight things.',
      'binary-select':
        'Three select Pins make 2 × 2 × 2 = 8 numbers, from 000 to 111. Each number picks one channel. That is why a CD4051 has eight channels.',
    },
  },
  {
    id: 'sixteen-channels-on-one-pin',
    topic,
    title: 'Sixteen channels on one Pin',
    summary:
      'A plant shelf has lots of soil sensors to read. A 74HC4067 breakout reads up to 16 analog inputs through one Pin. Try it with four knobs.',
    complete:
      'The board reads C0 to C3 on one Pin. Four select Pins make 16 numbers, so the 74HC4067 has 16 channels: twice as many as the CD4051, for one more Pin.',
    parts: [
      nano(MUX_4067, { D2: 's0', D3: 's1', D4: 's2', D5: 's3', A0: 'sig' }),
      part('mux', 'mux-74hc4067', {
        vcc: 'v5',
        gnd: '-',
        en: '-',
        sig: 'sig',
        s0: 's0',
        s1: 's1',
        s2: 's2',
        s3: 's3',
        c0: 'k0',
        c1: 'k1',
        c2: 'k2',
        c3: 'k3',
      }),
      ...knobs(),
    ],
    steps: [
      {
        id: 'add-mux',
        text: 'The four knobs and the board’s **C** Program are ready. Select the board to read it.\n\nAdd the **74HC4067 breakout**. Wire **VCC** to **5V** and **GND** to **GND**. **EN** goes to **GND** too, which turns the switches on. **S0** to **S3** go to **D2** to **D5**, and **SIG** goes to **A0**.',
        add: ['mux'],
        check: [
          exists('needs-mux', 'mux-74hc4067'),
          ...wired('mux-not-powered', 'mux-74hc4067', [
            ['vcc', '5V'],
            ['gnd', 'GND'],
          ]),
          sameNet('mux-off', pin('mux-74hc4067', 'en'), B('GND')),
          ...wired('select-not-wired', 'mux-74hc4067', [
            ['s0', 'D2'],
            ['s1', 'D3'],
            ['s2', 'D4'],
            ['s3', 'D5'],
          ]),
          sameNet('sig-not-wired', pin('mux-74hc4067', 'sig'), B('A0')),
        ],
      },
      {
        id: 'turn-a-knob',
        text: 'Press **Run** and open the **Serial monitor**. Select the last knob and set **Knob position** to 0.1, near the 5 V end: **C3** reads **921**.',
        tip: 'Press **Run**, then set the last knob’s **Knob position** to 0.1.',
        check: [serialContains('knob-not-read', 'C3=921')],
        play: [{ run: 0.3 }, { set: ['knob3', 'wiper', 0.1] }, { run: 0.8 }],
      },
    ],
    hints: {
      'needs-mux': 'Drag a **74HC4067 breakout** from the **Parts** drawer onto the breadboard.',
      'mux-not-powered': 'Wire the breakout’s **VCC** to **5V** and its **GND** to **GND**.',
      'mux-off': '**EN** turns every switch off while it is HIGH. Wire it to **GND**.',
      'select-not-wired':
        'Wire **S0** to **D2**, **S1** to **D3**, **S2** to **D4** and **S3** to **D5**.',
      'sig-not-wired': 'Wire **SIG** to **A0**.',
      'knob-not-read':
        '**C3** doesn’t read 921 yet. Press **Run**, then set the last knob’s **Knob position** to 0.1. Check the order of the select wires.',
    },
    deeper: {
      'how-many':
        'Each select Pin doubles the number of channels. Three Pins pick one of 8, four pick one of 16. Five would pick one of 32, but then you would chain two chips instead.',
      settle:
        'After the select Pins change, the voltage on SIG needs a moment to settle. A careful Program reads each channel twice and keeps the second reading.',
    },
  },
  {
    id: 'eight-more-pins-over-i2c',
    topic,
    title: 'Eight more Pins over I2C',
    summary:
      'A control panel needs buttons and lights, but the board’s Pins are full. A PCF8574 adds eight more Pins using just the two I2C wires.',
    complete:
      'Each button lights the LED opposite it. The board and the PCF8574 talk over SDA and SCL. The board asks the chip at address 0x20 for its eight Pins, then sends new values back.',
    parts: [
      nano(PCF8574_C, { A4: 'sda', A5: 'scl' }),
      part('expander', 'pcf8574', {
        vcc: 'v5',
        gnd: '-',
        sda: 'sda',
        scl: 'scl',
        a0: '-',
        a1: '-',
        a2: '-',
        p0: 'k0',
        p1: 'k1',
        p2: 'k2',
        p3: 'k3',
        p4: 'l4',
        p5: 'l5',
        p6: 'l6',
        p7: 'l7',
      }),
      ...pullups,
      ...[0, 1, 2, 3].map((n) => button(`button${n}`, `k${n}`, '-')),
      ...[4, 5, 6, 7].flatMap((n) => ledWithResistor(`led${n}`, 'v5', `l${n}`, 'red', 330)),
    ],
    steps: [
      {
        id: 'add-expander',
        text: 'The buttons, the LEDs, the pull-up resistors and the board’s **C** Program are ready. Select the board to read it.\n\nAdd the **PCF8574**. Wire **VCC** to **5V** and **GND** to **GND**. **SDA** goes to **A4** and **SCL** to **A5**. **A0**, **A1** and **A2** go to **GND**, which sets its address to 0x20.',
        add: ['expander'],
        check: [
          exists('needs-expander', 'pcf8574'),
          ...wired('expander-not-powered', 'pcf8574', [
            ['vcc', '5V'],
            ['gnd', 'GND'],
          ]),
          ...wired('bus-not-wired', 'pcf8574', [
            ['sda', 'A4'],
            ['scl', 'A5'],
          ]),
          ...wired('address-not-set', 'pcf8574', [
            ['a0', 'GND'],
            ['a1', 'GND'],
            ['a2', 'GND'],
          ]),
        ],
      },
      {
        id: 'press-a-button',
        text: 'Press **Run** and open the **Serial monitor**. Hold the first button: the LED opposite it lights, and the board prints **Buttons: 1110**. A pressed button reads 0.',
        tip: 'Press **Run**, then hold the first button.',
        check: [serialContains('no-press-seen', 'Buttons: 1110')],
        play: [{ run: 0.3 }, ...press('button0')],
      },
    ],
    hints: {
      'needs-expander': 'Drag a **PCF8574** from the **Parts** drawer onto the breadboard.',
      'expander-not-powered': 'Wire the chip’s **VCC** to **5V** and its **GND** to **GND**.',
      'bus-not-wired': 'Wire **SDA** to **A4** and **SCL** to **A5**.',
      'address-not-set':
        'Wire **A0**, **A1** and **A2** to **GND**. The Program looks for the chip at 0x20.',
      'no-press-seen':
        'The Serial monitor doesn’t show **Buttons: 1110** yet. Press **Run**, then hold the first button. If it says “No PCF8574 found”, check SDA and SCL.',
    },
    deeper: {
      'weak-high':
        'A PCF8574 Pin set to 1 is only a weak pull-up, so a button can still pull it to 0. That is how the same Pins work as inputs and outputs. An LED from 5 V lights when its Pin goes to 0.',
      addresses:
        'A0, A1 and A2 give eight addresses, from 0x20 to 0x27. Up to eight PCF8574s can share the same two wires: 64 more Pins.',
    },
  },
  {
    id: 'sixteen-pins-counter',
    topic,
    title: 'Sixteen more Pins: a counter',
    summary:
      'A scoreboard needs lots of lights. An MCP23017 adds sixteen Pins over I2C. Start with four LEDs that count in binary.',
    complete:
      'The LEDs count from 0 to 15. The MCP23017 has two ports of eight Pins, A and B. The Program writes the count to port A all at once, and reads the button on port B.',
    parts: [
      nano(MCP23017_C, { A4: 'sda', A5: 'scl' }),
      part('expander', 'mcp23017', {
        vcc: 'v5',
        gnd: '-',
        sda: 'sda',
        scl: 'scl',
        a0: '-',
        a1: '-',
        a2: '-',
        reset: 'v5',
        gpa0: 'gpa0',
        gpa1: 'gpa1',
        gpa2: 'gpa2',
        gpa3: 'gpa3',
        gpb0: 'key',
      }),
      ...pullups,
      button('restart', 'key', '-'),
      ...[0, 1, 2, 3].flatMap((n) => ledWithResistor(`led${n}`, `gpa${n}`, '-', 'green', 330)),
    ],
    steps: [
      {
        id: 'add-expander',
        text: 'The LEDs, the button, the pull-up resistors and the board’s **C** Program are ready. Select the board to read it.\n\nAdd the **MCP23017**. Wire **VDD** to **5V** and **VSS** to **GND**. **SDA** goes to **A4** and **SCL** to **A5**. **A0**, **A1** and **A2** go to **GND**, for address 0x20. **RESET** goes to **5V**: while it is LOW, the chip does nothing.',
        add: ['expander'],
        check: [
          exists('needs-expander', 'mcp23017'),
          ...wired('expander-not-powered', 'mcp23017', [
            ['vcc', '5V'],
            ['gnd', 'GND'],
          ]),
          ...wired('bus-not-wired', 'mcp23017', [
            ['sda', 'A4'],
            ['scl', 'A5'],
          ]),
          ...wired('address-not-set', 'mcp23017', [
            ['a0', 'GND'],
            ['a1', 'GND'],
            ['a2', 'GND'],
          ]),
          sameNet('held-in-reset', pin('mcp23017', 'reset'), B('5V')),
        ],
      },
      {
        id: 'count',
        text: 'Press **Run** and open the **Serial monitor**. The LEDs count up twice a second, and the board prints each count. Wait for **Count: 3**: the first two LEDs are lit.',
        tip: 'Press **Run** and wait two seconds.',
        check: [serialContains('not-counting', 'Count: 3')],
        play: [{ run: 2.2 }],
      },
    ],
    hints: {
      'needs-expander': 'Drag an **MCP23017** from the **Parts** drawer onto the breadboard.',
      'expander-not-powered': 'Wire the chip’s **VDD** to **5V** and its **VSS** to **GND**.',
      'bus-not-wired': 'Wire **SDA** to **A4** and **SCL** to **A5**.',
      'address-not-set':
        'Wire **A0**, **A1** and **A2** to **GND**. The Program looks for the chip at 0x20.',
      'held-in-reset': 'Wire **RESET** to **5V**. While it is LOW, the chip stays switched off.',
      'not-counting':
        'The count hasn’t reached 3 yet. Press **Run** and wait. If it says “No MCP23017 found”, check SDA, SCL and RESET.',
    },
    deeper: {
      'two-ports':
        'The MCP23017 has 16 Pins in two ports of eight: GPA0 to GPA7 and GPB0 to GPB7. A Program can set a whole port in one go, or one Pin at a time.',
      'own-pull-ups':
        'Each Pin has its own pull-up inside the chip, turned on in the Program. That is why the button on GPB0 needs no resistor.',
    },
  },
  {
    id: 'make-a-voltage-then-measure-it',
    topic,
    title: 'Make a voltage, then measure it',
    summary:
      'A lab bench needs a voltage it can set, and a meter to check it. An MCP4725 turns a number into a voltage, and an ADS1115 reads it back finely.',
    complete:
      'The ADS1115 reads about 2.5 V. The MCP4725 turned the number 2048 into half of 5 V. The ADS1115 turned that voltage back into a number, in much finer steps than the board’s own A0.',
    parts: [
      nano(DAC_AND_ADC, { A4: 'sda', A5: 'scl' }),
      part('dac', 'mcp4725-module', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda', out: 'out' }),
      part('adc', 'ads1115-module', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda', a0: 'out' }),
    ],
    steps: [
      {
        id: 'add-dac',
        text: 'The board has a **C** Program for both modules. Select the board to read it.\n\nAdd the **MCP4725 DAC module**. Wire **VCC** to **5V** and **GND** to **GND**. **SDA** goes to **A4** and **SCL** to **A5**. Press **Run**: the Program sets **OUT** to 2.5 V.',
        add: ['dac'],
        check: [
          exists('needs-dac', 'mcp4725-module'),
          ...wired('dac-not-powered', 'mcp4725-module', [
            ['vcc', '5V'],
            ['gnd', 'GND'],
          ]),
          ...wired('dac-bus-not-wired', 'mcp4725-module', [
            ['sda', 'A4'],
            ['scl', 'A5'],
          ]),
          netVoltage('dac-not-set', pin('mcp4725-module', 'out'), { min: 2.3, max: 2.7 }),
        ],
        play: [{ run: 0.5 }],
      },
      {
        id: 'add-adc',
        text: 'Now measure it. Add the **ADS1115 ADC module**. Wire **VCC** to **5V**, **GND** to **GND**, **SDA** to **A4** and **SCL** to **A5**. Then wire its **A0** to the DAC’s **OUT**. Press **Run** and open the **Serial monitor**: it reads about 2.5 V.',
        add: ['adc'],
        check: [
          exists('needs-adc', 'ads1115-module'),
          ...wired('adc-not-powered', 'ads1115-module', [
            ['vcc', '5V'],
            ['gnd', 'GND'],
          ]),
          ...wired('adc-bus-not-wired', 'ads1115-module', [
            ['sda', 'A4'],
            ['scl', 'A5'],
          ]),
          sameNet('adc-not-on-out', pin('ads1115-module', 'a0'), pin('mcp4725-module', 'out')),
          serialContains('no-reading', 'The ADS1115 reads 2.'),
        ],
        play: [{ run: 1.2 }],
      },
    ],
    hints: {
      'needs-dac': 'Drag an **MCP4725 DAC module** from the **Parts** drawer onto the breadboard.',
      'dac-not-powered': 'Wire the DAC’s **VCC** to **5V** and its **GND** to **GND**.',
      'dac-bus-not-wired': 'Wire the DAC’s **SDA** to **A4** and its **SCL** to **A5**.',
      'dac-not-set':
        '**OUT** isn’t at 2.5 V yet. Press **Run**. If the Serial monitor says “No MCP4725 found”, check SDA and SCL.',
      'needs-adc': 'Drag an **ADS1115 ADC module** from the **Parts** drawer onto the breadboard.',
      'adc-not-powered': 'Wire the ADC’s **VCC** to **5V** and its **GND** to **GND**.',
      'adc-bus-not-wired':
        'Wire the ADC’s **SDA** to **A4** and its **SCL** to **A5**. Both modules share the same two wires.',
      'adc-not-on-out': 'Wire the ADC’s **A0** to the DAC’s **OUT**.',
      'no-reading':
        'The Serial monitor doesn’t show a reading yet. Press **Run** again: the Program looks for the ADS1115 only when it starts.',
    },
    deeper: {
      'two-addresses':
        'Both modules share SDA and SCL. They can, because each has its own address: the MCP4725 answers to 0x62 and the ADS1115 to 0x48.',
      steps:
        'The MCP4725 has 4096 steps, about 1.2 mV each at 5 V. The ADS1115 has 65536 steps across its range, so it can tell apart voltages far closer together than the board’s own 1024-step A0.',
    },
  },
  {
    id: 'a-memory-that-keeps-its-words',
    topic,
    title: 'A memory that keeps its words',
    summary:
      'A game should remember the high score, even with the power off. A 24LC256 EEPROM chip keeps bytes with no power at all.',
    complete:
      'The board wrote “Hello” into the chip and read it back, and the count goes up. Each byte in the chip has a two-byte address, so 32768 of them fit. They stay put when the power goes off.',
    parts: [
      nano(EEPROM_C, { A4: 'sda', A5: 'scl', D13: 'd13' }),
      part('memory', 'eeprom-24lc256', {
        vcc: 'v5',
        gnd: '-',
        sda: 'sda',
        scl: 'scl',
        a0: '-',
        a1: '-',
        a2: '-',
        wp: '-',
      }),
      ...pullups,
      ...ledWithResistor('led', 'd13', '-', 'yellow', 330),
    ],
    steps: [
      {
        id: 'add-memory',
        text: 'The pull-up resistors and the board’s **C** Program are ready. Select the board to read it.\n\nAdd the **24LC256 EEPROM** across the middle of the breadboard. Wire **VCC** to **5V** and **GND** to **GND**. **SDA** goes to **A4** and **SCL** to **A5**. **A0**, **A1** and **A2** go to **GND**, for address 0x50. **WP** goes to **GND** too, so the chip can be written.',
        add: ['memory'],
        check: [
          exists('needs-memory', 'eeprom-24lc256'),
          ...wired('memory-not-powered', 'eeprom-24lc256', [
            ['vcc', '5V'],
            ['gnd', 'GND'],
          ]),
          ...wired('bus-not-wired', 'eeprom-24lc256', [
            ['sda', 'A4'],
            ['scl', 'A5'],
          ]),
          ...wired('address-not-set', 'eeprom-24lc256', [
            ['a0', 'GND'],
            ['a1', 'GND'],
            ['a2', 'GND'],
          ]),
          sameNet('write-protected', pin('eeprom-24lc256', 'wp'), B('GND')),
        ],
      },
      {
        id: 'read-it-back',
        text: 'Press **Run** and open the **Serial monitor**. The board reads back **Hello**. Then the stored count goes up once a second: wait for **Stored: 1**.',
        tip: 'Press **Run** and wait two seconds.',
        check: [
          serialContains('nothing-read-back', 'Read back: Hello'),
          serialContains('not-counting', 'Stored: 1'),
        ],
        play: [{ run: 2.5 }],
      },
    ],
    hints: {
      'needs-memory':
        'Drag a **24LC256 EEPROM** from the **Parts** drawer and push it across the middle gap.',
      'memory-not-powered': 'Wire the chip’s **VCC** to **5V** and its **GND** to **GND**.',
      'bus-not-wired': 'Wire **SDA** to **A4** and **SCL** to **A5**.',
      'address-not-set':
        'Wire **A0**, **A1** and **A2** to **GND**. The Program looks for the chip at 0x50.',
      'write-protected': 'Wire **WP** to **GND**. While it is HIGH, the chip ignores every write.',
      'nothing-read-back':
        'The board didn’t read back **Hello**. Check SDA and SCL, then press **Run** again.',
      'not-counting': 'Keep it running for two seconds, until it says **Stored: 1**.',
    },
    deeper: {
      'busy-after-writing':
        'Writing a byte takes the chip up to 5 ms. While it is busy it doesn’t answer, so the Program waits 5 ms after each write.',
      'wears-out':
        'Each byte can be written about a million times before it wears out. Reading never wears it out. Save a high score when it changes, not on every loop.',
    },
  },
  {
    id: 'a-5-v-sensor-on-a-3-v-board',
    topic: 'sensors',
    title: 'A 5 V sensor on a 3.3 V board',
    summary:
      'A parking sensor runs on 5 V, but the Pico-style board’s Pins take only 3.3 V. A TXS0108 level shifter lets them talk safely.',
    complete:
      'The board hears the sensor, and no Pin sees 5 V. The TXS0108 turns the 3.3 V trigger into 5 V on its B side, and turns the 5 V echo into 3.3 V on its A side.',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          '3V3': 'p3v3',
          VBUS: 'v5',
          GP14: 'trig-a',
          GP15: 'echo-a',
          GP16: 'gp16',
          GP17: 'oe',
        }),
        program: PICO_LEVEL_SHIFTED_SONAR,
        programLanguage: 'python',
      },
      part('shifter', 'level-shifter-txs0108', {
        va: 'p3v3',
        oe: 'oe',
        a1: 'trig-a',
        a2: 'echo-a',
        vb: 'v5',
        b1: 'trig-b',
        b2: 'echo-b',
        gnd: '-',
      }),
      part('sonar', 'ultrasonic-sensor', { vcc: 'v5', trig: 'trig-b', echo: 'echo-b', gnd: '-' }),
      ...ledWithResistor('led', 'gp16', '-', 'red', 100),
    ],
    steps: [
      {
        id: 'add-shifter',
        text: 'The sensor, the LED and the board’s **Python** Program are ready. Select the board to read it.\n\nAdd the **TXS0108 level shifter** between them. Its low side: **VA** to **3V3**, **A1** to **GP14** (trigger) and **A2** to **GP15** (echo). Its high side: **VB** to **VBUS** (5 V), **B1** to the sensor’s **Trig** and **B2** to its **Echo**. **GND** goes to **GND**, and **OE** to **GP17**.',
        add: ['shifter'],
        check: [
          exists('needs-shifter', 'level-shifter-txs0108'),
          noShort(),
          ...wired(
            'shifter-not-powered',
            'level-shifter-txs0108',
            [
              ['va', '3V3'],
              ['vb', 'VBUS'],
              ['gnd', 'GND'],
            ],
            P,
          ),
          ...wired(
            'low-side-not-wired',
            'level-shifter-txs0108',
            [
              ['a1', 'GP14'],
              ['a2', 'GP15'],
              ['oe', 'GP17'],
            ],
            P,
          ),
          sameNet(
            'high-side-not-wired',
            pin('level-shifter-txs0108', 'b1'),
            pin('ultrasonic-sensor', 'trig'),
          ),
          sameNet(
            'high-side-not-wired',
            pin('level-shifter-txs0108', 'b2'),
            pin('ultrasonic-sensor', 'echo'),
          ),
        ],
      },
      {
        id: 'park',
        text: 'Press **Run** and open the **Serial monitor**: it says 100 cm. Now park closer: select the sensor and set its **Distance** to **10 cm**. The board prints **Distance: 10 cm** and the LED lights.',
        tip: 'Press **Run**, then select the sensor and set **Distance** to 10 cm.',
        check: [serialContains('not-closer', 'Distance: 10 cm')],
        play: [{ run: 0.5 }, { stimulus: ['sonar', 'distance', 10] }, { run: 0.6 }],
      },
    ],
    hints: {
      'needs-shifter': 'Drag a **TXS0108 level shifter** from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'shifter-not-powered':
        'The shifter needs both supplies: **VA** to **3V3**, **VB** to **VBUS** and **GND** to **GND**.',
      'low-side-not-wired': 'Wire **A1** to **GP14**, **A2** to **GP15** and **OE** to **GP17**.',
      'high-side-not-wired': 'Wire **B1** to the sensor’s **Trig** and **B2** to its **Echo**.',
      'not-closer':
        'The board doesn’t print **Distance: 10 cm** yet. Keep it running and set the sensor’s **Distance** to 10. If it says “No echo”, check **OE** and the B side.',
    },
    deeper: {
      'two-sides':
        'VA sets the low side’s voltage and VB the high side’s, so the TXS0108 can join 1.8 V to 3.3 V, or 3.3 V to 5 V. Each channel works both ways and finds out which side is talking by itself.',
      'output-enable':
        'While OE is LOW, every channel is cut off. A board can hold OE LOW while it starts up, so nothing gets a half-made signal.',
    },
  },
  {
    id: 'radio-link-in-python',
    topic,
    title: 'Radio link in Python',
    summary:
      'A gate button should light a lamp at the far end of the garden. Two Pico-style boards with nRF24L01 radios carry the press, with no wire between them.',
    complete:
      'The garden lamp follows the button. The sender’s radio sends a 4-byte message to the address NODE1. The receiver’s radio listens on that address and answers, so the sender knows it got there.',
    parts: [
      {
        ...part('sender', 'pico-board', {
          GND: '-',
          '3V3': 'a-3v3',
          GP20: 'a-ce',
          GP17: 'a-csn',
          GP19: 'a-mosi',
          GP16: 'a-miso',
          GP18: 'a-sck',
          GP15: 'press',
        }),
        program: NRF24_SENDER_PY,
        programLanguage: 'python',
      },
      part('radio-a', 'nrf24l01', {
        vcc: 'a-3v3',
        gnd: '-',
        ce: 'a-ce',
        csn: 'a-csn',
        sck: 'a-sck',
        mosi: 'a-mosi',
        miso: 'a-miso',
      }),
      cap('capacitor-a', 'a-3v3', '-', 10e-6),
      button('button', 'press', '-'),
      {
        ...part('receiver', 'pico-board', {
          GND: '-',
          '3V3': 'b-3v3',
          GP20: 'b-ce',
          GP17: 'b-csn',
          GP19: 'b-mosi',
          GP16: 'b-miso',
          GP18: 'b-sck',
          GP14: 'got',
        }),
        program: NRF24_RECEIVER_PY,
        programLanguage: 'python',
      },
      part('radio-b', 'nrf24l01', {
        vcc: 'b-3v3',
        gnd: '-',
        ce: 'b-ce',
        csn: 'b-csn',
        sck: 'b-sck',
        mosi: 'b-mosi',
        miso: 'b-miso',
      }),
      cap('capacitor-b', 'b-3v3', '-', 10e-6),
      ...ledWithResistor('led', 'got', '-', 'red', 220),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'Both boards have their radios and **Python** Programs. Select each board to read its Program: one sends the button, the other listens.\n\nA radio draws short bursts of current when it sends, and its supply can dip. Add a **10 µF capacitor** across the receiver radio’s supply: **+** to its **VCC** (the receiver board’s **3V3**) and **−** to −.',
        add: ['capacitor-b'],
        check: [
          exists('needs-capacitor', 'capacitor', 2),
          noShort(),
          sameNet('capacitor-not-across', pin('capacitor', 'positive'), pin('nrf24l01', 'vcc')),
          sameNet('capacitor-not-across', pin('capacitor', 'negative'), MINUS),
        ],
        play: [{ set: ['capacitor-b', 'capacitance', 10e-6] }],
      },
      {
        id: 'add-lamp',
        text: 'Now add the garden lamp: a **220 Ω resistor** from the receiver board’s **GP14** to a **red LED**, with the LED’s short leg on −.',
        add: ['led-resistor', 'led'],
        check: [exists('needs-lamp', 'led')],
      },
      {
        id: 'press-the-button',
        text: 'Press **Run** and hold the button. The lamp comes on, and the receiver prints **Got 1**. Open the **Network monitor** to see each 4-byte message.',
        tip: 'Press **Run**, then hold the button.',
        check: [
          serialContains('nothing-heard', 'Got 1'),
          netVoltage('lamp-off', pin('led', 'anode'), { min: 1.5 }),
        ],
        play: [{ run: 0.3 }, ...press('button')],
      },
    ],
    hints: {
      'needs-capacitor': 'Drag a **capacitor** from the **Parts** drawer and set it to 10 µF.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'capacitor-not-across':
        'Put the capacitor’s **+** leg on the receiver radio’s **VCC** and its **−** leg on −.',
      'needs-lamp': 'Drag a **red LED** and a **220 Ω resistor** from the **Parts** drawer.',
      'nothing-heard':
        'The receiver hasn’t heard a press yet. Press **Run** and hold the button. The **Network monitor** says why a message was lost.',
      'lamp-off':
        'The lamp didn’t come on. Check that the resistor goes to **GP14** and the LED’s short leg is on −.',
    },
    deeper: {
      'three-volts':
        'The nRF24L01 runs on 1.9 V to 3.6 V, so it takes power from **3V3**. On 5 V it would be damaged. Its signal Pins can take 5 V, so it can still talk to a 5 V board.',
      'spi-and-ce':
        'SPI carries the settings and the message between board and radio. CSN picks the radio on the bus. CE tells it to start sending or listening.',
    },
  },
];
