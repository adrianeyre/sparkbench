/**
 * Missions: shift registers (#245). "Eight LEDs from three pins": a 74HC595
 * gives a Pico-style board eight outputs from three of its Pins. It starts
 * with a MicroPython Program loaded and has a C one too (`programs`).
 */
import { ledWithResistor, part } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import { current, exists, pin, sameNet, sel, type MissionSpec } from './types';

const topic = 'microcontroller-boards';

const SHOP_PY = `from machine import Pin
from sr_74hc595_bitbang import SR
import time

# A shop window: 8 lights from 3 Pins, through a 74HC595.
# SER (data) on GP16, SRCLK (clock) on GP17, RCLK (latch) on GP18.
sr = SR(Pin(16, Pin.OUT), Pin(17, Pin.OUT), Pin(18, Pin.OUT))

lights = 0
for i in range(8):
    # One more 1 each time: the lights fill up from Q0 to Q7.
    lights = (lights << 1) | 1
    sr.bits(lights, 8, latch=True)
    time.sleep_ms(150)
print("Open!")
`;

const SHOP_C = `// A shop window: 8 lights from 3 Pins, through a 74HC595.
const int DATA = 16;   // SER
const int CLOCK = 17;  // SRCLK
const int LATCH = 18;  // RCLK

void show(byte lights) {
  digitalWrite(LATCH, LOW);
  shiftOut(DATA, CLOCK, MSBFIRST, lights);
  digitalWrite(LATCH, HIGH);
}

void setup() {
  Serial.begin(9600);
  pinMode(DATA, OUTPUT);
  pinMode(CLOCK, OUTPUT);
  pinMode(LATCH, OUTPUT);
  byte lights = 0;
  for (int i = 0; i < 8; i++) {
    // One more 1 each time: the lights fill up from Q0 to Q7.
    lights = (lights << 1) | 1;
    show(lights);
    delay(150);
  }
  Serial.println("Open!");
}

void loop() {}
`;

/** The 74HC595's Q0..Q7 Pins and the colour of each one's LED. */
const OUTPUTS = [
  ['15', 'red'],
  ['1', 'red'],
  ['2', 'yellow'],
  ['3', 'yellow'],
  ['4', 'green'],
  ['5', 'green'],
  ['6', 'blue'],
  ['7', 'blue'],
] as const;

const chipPins: Record<string, string> = {
  '16': 'v3',
  '8': '-',
  '10': 'v3',
  '13': '-',
  '14': 'ser',
  '11': 'srclk',
  '12': 'rclk',
};
OUTPUTS.forEach(([p], i) => (chipPins[p] = `q${i}`));

const leds: PartSpec[] = OUTPUTS.flatMap(([, colour], i) =>
  ledWithResistor(`led${i}`, `q${i}`, '-', colour, 220),
);

const SR = (id: string) => pin('shift-register-74hc595', id);
const P = (id: string) => pin('pico-board', id);

export const SHIFT_REGISTER_MISSIONS: MissionSpec[] = [
  {
    id: 'eight-leds-from-three-pins',
    topic,
    title: 'Eight LEDs from three pins',
    summary:
      'A shop wants eight lights in its window, but the board has only three Pins to spare. A 74HC595 shift register turns those three into eight outputs.',
    complete:
      'The window lights up. Three Pins carry all eight: the board sends the bits one at a time on SER, clocks each one in on SRCLK, then pulses RCLK so all eight outputs change at once.',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          '3V3': 'v3',
          GP16: 'ser',
          GP17: 'srclk',
          GP18: 'rclk',
        }),
        program: SHOP_PY,
        programLanguage: 'python',
      },
      part('sr', 'shift-register-74hc595', chipPins),
      ...leds,
    ],
    programs: { pico: { python: SHOP_PY, c: SHOP_C } },
    steps: [
      {
        id: 'add-chip',
        text: 'The eight LEDs and the wires are ready. The board’s **Python** Program uses **sr_74hc595_bitbang** to drive the chip. Select the board to read it.\n\nAdd the **74HC595 shift register** across the middle of the breadboard, where its Ghost shows. Its wires then give it power on **pin 16** (VCC, **3V3**) and **pin 8** (**GND**), hold **pin 10** (SRCLR) HIGH so it never clears, and hold **pin 13** (OE) LOW so its outputs are on. The three Pins go to **pin 14** (SER, the data) from **GP16**, **pin 11** (SRCLK, the clock) from **GP17** and **pin 12** (RCLK, the latch) from **GP18**.',
        add: ['sr'],
        check: [
          exists('needs-chip', 'shift-register-74hc595'),
          sameNet('chip-not-powered', SR('16'), P('3V3')),
          sameNet('chip-not-powered', SR('8'), P('GND')),
          sameNet('chip-held-clear', SR('10'), P('3V3')),
          sameNet('outputs-off', SR('13'), P('GND')),
          sameNet('three-pins-not-wired', SR('14'), P('GP16')),
          sameNet('three-pins-not-wired', SR('11'), P('GP17')),
          sameNet('three-pins-not-wired', SR('12'), P('GP18')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The lights fill up one by one, red to blue. To try **C**, choose it for the board above the code: the C Program uses **shiftOut** and does the same.',
        tip: 'Press **Run** and watch the eight LEDs.',
        check: [
          current(
            'not-lit',
            sel('led', { colour: { oneOf: ['red'] } }),
            { min: 0.001 },
            { settle: 1.3 },
          ),
          current(
            'not-all-lit',
            sel('led', { colour: { oneOf: ['blue'] } }),
            { min: 0.001 },
            { settle: 1.3 },
          ),
        ],
        play: [{ run: 1.5 }],
      },
    ],
    hints: {
      'needs-chip':
        'Drag a **74HC595 shift register** from the **Parts** drawer and push it across the middle gap.',
      'chip-not-powered':
        'The chip needs power: **pin 16** (VCC) to **3V3** and **pin 8** (GND) to **GND**.',
      'chip-held-clear':
        '**Pin 10** (SRCLR) clears the chip while it is LOW. Wire it to **3V3** so it stays HIGH.',
      'outputs-off':
        '**Pin 13** (OE) turns the outputs off while it is HIGH. Wire it to **GND** so they stay on.',
      'three-pins-not-wired':
        'Wire **pin 14** (SER) to **GP16**, **pin 11** (SRCLK) to **GP17** and **pin 12** (RCLK) to **GP18**.',
      'not-lit':
        'No LED lights yet. Check the three Pins are not swapped: a clock on the data Pin shifts in nothing. **Why isn’t it working?** can tell you more.',
      'not-all-lit':
        'The first lights work, but not the last ones. Check the wires from **pins 6** and **7** to the blue LEDs.',
    },
    deeper: {
      latch:
        'The 74HC595 has two sets of 8 bits. Each rising edge on SRCLK pushes the bits along one place and takes a new one from SER. The outputs don’t change while that happens. Only a rising edge on RCLK copies all 8 to the outputs at once, so you never see the bits slide past.',
      chain:
        'Need more than 8? **Pin 9** (QH′) gives out each bit as it falls off the end. Wire it to the next 74HC595’s SER, share the clock and latch, and send 16 bits instead of 8. Three Pins can drive as many chips as you like.',
      current:
        'Each output can give about 6 mA and keep its voltage, and the whole chip about 70 mA. Eight LEDs at full brightness would be too much, so each has a resistor that keeps its current small.',
    },
  },
];
