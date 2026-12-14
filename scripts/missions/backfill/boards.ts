/** Backfill Missions: #304 Microcontroller boards, robots and basics (ADR-0099). */
import { ledWithResistor, part, pot, res } from '../../templates/specs/parts';
import {
  current,
  exists,
  MINUS,
  netVoltage,
  noShort,
  networkPosted,
  pin,
  sameNet,
  series,
  type MissionSpec,
} from '../types';

const SHORT = 'The + and − sides are joined directly. Remove the Wire that joins them.';

const PICO_W_BLINK_PYTHON = `from machine import Pin
import time

# The Pico W's own LED is on the Wi-Fi chip, so it is Pin("LED"), not Pin(25).
onboard = Pin("LED", Pin.OUT)
led = Pin(15, Pin.OUT)

while True:
    onboard.value(1)
    led.value(0)
    time.sleep(0.5)
    onboard.value(0)
    led.value(1)
    time.sleep(0.5)
`;

const ESP32S3_WIFI_PYTHON = `from machine import Pin, ADC
import network
import neopixel
import time
import urequests

# Joins the pretend Wi-Fi, then posts the knob's reading every 3 seconds.
# The RGB LED turns green after a good POST and red after a failed one.
rgb = neopixel.NeoPixel(Pin(48), 1)
knob = ADC(Pin(4))
knob.atten(ADC.ATTN_11DB)

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect("Sparkbench", "password")
while not wlan.isconnected():
    time.sleep(0.25)
print("Connected:", wlan.ifconfig()[0])

while True:
    reading = knob.read()
    r = urequests.post("http://sparkbench.local/knob", data="knob=" + str(reading))
    print("POST knob=" + str(reading), "->", r.status_code)
    rgb[0] = (0, 64, 0) if r.status_code == 200 else (64, 0, 0)
    rgb.write()
    r.close()
    time.sleep(3)
`;

const near = (ohms: number) => ({ resistance: { min: ohms * 0.99, max: ohms * 1.01 } });

export const BOARDS: MissionSpec[] = [
  {
    id: 'blink-an-led-on-a-pico-w',
    topic: 'microcontroller-boards',
    title: 'Blink an LED on a Pico W',
    summary:
      'A Pico W-style board has Wi-Fi, and its own little LED hangs off the Wi-Fi chip. Wire a second LED to pin GP15 and watch the two take turns.',
    complete:
      'The two LEDs take turns. The Program on the Pico W sets its own LED and pin GP15 in opposite ways every half second. The own LED has no pin number: it sits on the Wi-Fi chip, so MicroPython calls it Pin("LED"). Your LED needs a resistor, because a pin has no way to limit its own current.',
    supply: null,
    parts: [
      {
        ...part('board', 'pico-w-board', { GND_4: '-', GP15: 'led' }),
        program: PICO_W_BLINK_PYTHON,
        programLanguage: 'python',
      },
      ...ledWithResistor('led', 'led', '-', 'red', 220),
    ],
    steps: [
      {
        id: 'add-led',
        text: 'The **Pico W-style board** is on the Bench with its Program loaded. Select it and read the Program. Add a **resistor** from pin **GP15** to an **LED**’s long leg. Put the LED’s short leg in the column of the board’s **GND** pin. Press **Hint** to see where they go.',
        add: ['led-resistor', 'led'],
        check: [
          exists('needs-led', 'led'),
          exists('needs-resistor', 'resistor'),
          series(
            'led-not-wired',
            ['resistor', 'led'],
            pin('pico-w-board', 'GP15'),
            pin('pico-w-board', 'GND_4'),
          ),
        ],
      },
      {
        id: 'run',
        text: 'Press **Run**. Watch your LED and the little one on the board. They take turns.',
        tip: 'Press **Run** and watch the two LEDs take turns.',
        play: [{ run: 0.8 }],
        check: [current('led-dark', 'led', { min: 0.002 }, { tooLow: 'led-dark' })],
      },
    ],
    hints: {
      'needs-led': 'Drag an **LED** from the **Parts** drawer.',
      'needs-resistor': 'Drag a **resistor** from the **Parts** drawer.',
      'led-not-wired':
        'The resistor and LED must make one path from the board’s **GP15** pin to its **GND** pin. The LED’s long leg (the anode) must face the resistor.',
      'led-dark': 'Press **Run** and wait a second. The LED glows while the board holds GP15 high.',
    },
    deeper: {
      'why-resistor':
        'A pin on the board gives 3.3 V. A red LED drops about 2 V, so the resistor takes the rest:\n\n$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$\n\nThat is bright enough and safe. A pin cannot give much more than 12 mA, so the resistor also keeps the board happy.',
    },
  },
  {
    id: 'post-a-knob-reading-from-an-esp32-s3',
    topic: 'microcontroller-boards',
    title: 'Post a knob reading from an ESP32-S3',
    summary:
      'An ESP32-S3-style board can join Wi-Fi. Wire a knob to pin IO4 and the board posts its reading to a pretend server.',
    complete:
      'Your board joined the pretend Wi-Fi and posted the knob’s reading. The knob is a voltage divider: its middle leg gives a voltage between 0 V and 3.3 V, and the board’s ADC turns that into a number. The RGB LED on the board shows green when a POST works. Nothing leaves your browser.',
    supply: null,
    parts: [
      {
        ...part('board', 'esp32-s3-board', { GND: '-', '3V3': 'v33', IO4: 'knob' }),
        program: ESP32S3_WIFI_PYTHON,
        programLanguage: 'python',
      },
      pot('knob', 'v33', 'knob', '-'),
    ],
    steps: [
      {
        id: 'add-knob',
        text: 'The **ESP32-S3-style board** is on the Bench with its Program loaded. Add a **potentiometer** (a knob). One outer leg goes to the board’s **3V3** pin and the other to its **GND** pin. Its middle leg goes to pin **IO4**. Press **Hint** to see where.',
        add: ['knob'],
        check: [
          exists('needs-knob', 'potentiometer'),
          sameNet('knob-not-on-io4', pin('potentiometer', 'wiper'), pin('esp32-s3-board', 'IO4')),
          sameNet('knob-not-on-3v3', pin('potentiometer', '1'), pin('esp32-s3-board', '3V3')),
          sameNet('knob-not-on-gnd', pin('potentiometer', '2'), pin('esp32-s3-board', 'GND')),
        ],
      },
      {
        id: 'run',
        text: 'Press **Run** and open the **Network monitor**. Wait a few seconds. Each POST carries the knob’s reading.',
        tip: 'Press **Run**, then open the **Network monitor** and wait a few seconds.',
        play: [{ run: 4 }],
        check: [networkPosted('no-post', '/knob', 'knob=')],
      },
    ],
    hints: {
      'needs-knob': 'Drag a **potentiometer** from the **Parts** drawer.',
      'knob-not-on-io4': 'The knob’s middle leg must share a column with the board’s **IO4** pin.',
      'knob-not-on-3v3':
        'One outer leg of the knob must share a column with the board’s **3V3** pin.',
      'knob-not-on-gnd': 'The other outer leg must share a column with the board’s **GND** pin.',
      'no-post': 'Press **Run** and wait a few seconds. The board must join Wi-Fi first.',
    },
    deeper: {
      'adc-reading':
        'The ESP32-S3 has a 12-bit ADC, so it reads 0 to 4095. With the knob in the middle, IO4 sits at about 1.65 V, so the reading is about half of 4095. Turn the knob and the next POST shows a new number.',
    },
  },
  {
    id: 'measure-from-a-ground',
    topic: 'basics',
    title: 'Measure from a ground',
    summary:
      'Every voltage is measured from somewhere. A Ground marks that 0 V point. Add one, then read the middle of a divider.',
    complete:
      'You marked the − rail as the 0 V point, and the middle of the divider reads half of the battery’s voltage. A Ground has one connection and no effect on the current. It only says: measure from here. Every other voltage in a circuit means this much above the ground.',
    parts: [
      res('top', '+', 'middle', 10000),
      res('bottom', 'middle', '-', 10000),
      part('ground', 'ground', { gnd: '-' }),
    ],
    steps: [
      {
        id: 'add-ground',
        text: 'Two 10 kΩ resistors make a divider. Add a **Ground** and put its one Pin in the column of the black wire (the − rail). That is now the 0 V point.',
        add: ['ground'],
        check: [
          exists('needs-ground', 'ground'),
          noShort(),
          sameNet('ground-not-on-minus', pin('ground', 'gnd'), MINUS),
        ],
      },
      {
        id: 'read-middle',
        text: 'Press **Run**. The middle of the two resistors is at half of 9 V above the ground. Use **Measure** on the middle to see it.',
        tip: 'Press **Run**, then measure the middle of the two resistors.',
        play: [{ run: 0.1 }],
        check: [
          exists('needs-ground', 'ground'),
          netVoltage('middle-not-half', pin('resistor', '2', near(10000)), { min: 4.2, max: 4.8 }),
        ],
      },
    ],
    hints: {
      'needs-ground': 'Drag a **Ground** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'ground-not-on-minus': 'The Ground’s Pin must share a column with the black wire.',
      'middle-not-half': 'Press **Run**. The middle should sit at about 4.5 V above the ground.',
    },
    deeper: {
      'why-ground':
        'A voltage is a difference between two points, so you need a point to compare with. Ground is that point, called 0 V. In a battery circuit it is almost always the − side. Then the + side is 9 V above it, and the middle of an equal divider is half of that:\n\n$$ V = 9 V × 10 kΩ / (10 kΩ + 10 kΩ) = 4.5 V $$',
    },
  },
];
