import type { Circuit, Component, ConnectionPointRef, Wire } from '../../model/circuit';
import { m } from '../../paraglide/messages.js';

/**
 * Example sketches for the microcontroller Board (#102), and example Python
 * Programs for the Pi-style board (#227) and MicroPython ones for the
 * ESP32-style board (#226), each with the Template Circuit it
 * runs on. Opening one from the code editor's Examples menu replaces the
 * Circuit (one undo step) and selects the Board.
 *
 * Sketch comments are translatable: a sketch holds `{{key}}` placeholders that
 * `exampleProgram` fills from Paraglide messages, so the code itself never
 * changes between languages.
 */
export const EXAMPLE_IDS = ['blink', 'button', 'fade', 'potentiometer', 'servo'] as const;
/** The Pi-style board's examples, shown when its Program is open (#227). */
export const PI_EXAMPLE_IDS = ['piDistance', 'piScreen', 'piServo'] as const;
/** The ESP32-style board's MicroPython examples, shown when its Program is in Python (#226). */
export const ESP32_PYTHON_EXAMPLE_IDS = ['esp32Fade', 'esp32Knob', 'esp32WiFi'] as const;
export type ExampleId =
  | (typeof EXAMPLE_IDS)[number]
  | (typeof PI_EXAMPLE_IDS)[number]
  | (typeof ESP32_PYTHON_EXAMPLE_IDS)[number];

export interface Example {
  readonly id: ExampleId;
  /** The Template Circuit; the Board is always `mcu` on breadboard `bb`. */
  readonly circuit: Circuit;
  /** Sketch source with `{{key}}` comment placeholders. */
  readonly sketch: string;
  /** The Program's language, on a board that takes more than one (#226). */
  readonly language?: 'c' | 'python';
}

/** The Board in every example. */
export const EXAMPLE_BOARD_ID = 'mcu';

/** Example names and descriptions for the menu. */
export const EXAMPLE_TEXT: Readonly<
  Record<ExampleId, { readonly name: () => string; readonly description: () => string }>
> = {
  blink: { name: m['code.example.blink.name'], description: m['code.example.blink.description'] },
  button: {
    name: m['code.example.button.name'],
    description: m['code.example.button.description'],
  },
  fade: { name: m['code.example.fade.name'], description: m['code.example.fade.description'] },
  potentiometer: {
    name: m['code.example.potentiometer.name'],
    description: m['code.example.potentiometer.description'],
  },
  servo: { name: m['code.example.servo.name'], description: m['code.example.servo.description'] },
  piDistance: {
    name: m['code.example.piDistance.name'],
    description: m['code.example.piDistance.description'],
  },
  piScreen: {
    name: m['code.example.piScreen.name'],
    description: m['code.example.piScreen.description'],
  },
  piServo: {
    name: m['code.example.piServo.name'],
    description: m['code.example.piServo.description'],
  },
  esp32Fade: {
    name: m['code.example.esp32Fade.name'],
    description: m['code.example.esp32Fade.description'],
  },
  esp32Knob: {
    name: m['code.example.esp32Knob.name'],
    description: m['code.example.esp32Knob.description'],
  },
  esp32WiFi: {
    name: m['code.example.esp32WiFi.name'],
    description: m['code.example.esp32WiFi.description'],
  },
};

/** Every comment used in a sketch (a static table keeps Paraglide's tree-shaking). */
const COMMENTS: Readonly<Record<string, () => string>> = {
  'blink.intro': m['code.sketch.blink.intro'],
  'blink.setup': m['code.sketch.blink.setup'],
  'blink.on': m['code.sketch.blink.on'],
  'blink.off': m['code.sketch.blink.off'],
  'button.intro': m['code.sketch.button.intro'],
  'button.pins': m['code.sketch.button.pins'],
  'button.pullup': m['code.sketch.button.pullup'],
  'button.press': m['code.sketch.button.press'],
  'button.toggle': m['code.sketch.button.toggle'],
  'button.bounce': m['code.sketch.button.bounce'],
  'fade.intro': m['code.sketch.fade.intro'],
  'fade.pwm': m['code.sketch.fade.pwm'],
  'fade.up': m['code.sketch.fade.up'],
  'fade.down': m['code.sketch.fade.down'],
  'potentiometer.intro': m['code.sketch.potentiometer.intro'],
  'potentiometer.serial': m['code.sketch.potentiometer.serial'],
  'potentiometer.read': m['code.sketch.potentiometer.read'],
  'potentiometer.print': m['code.sketch.potentiometer.print'],
  'servo.intro': m['code.sketch.servo.intro'],
  'servo.pulse': m['code.sketch.servo.pulse'],
  'servo.frame': m['code.sketch.servo.frame'],
  'servo.sweep': m['code.sketch.servo.sweep'],
  'servo.back': m['code.sketch.servo.back'],
  'piDistance.intro': m['code.sketch.piDistance.intro'],
  'piDistance.pins': m['code.sketch.piDistance.pins'],
  'piDistance.read': m['code.sketch.piDistance.read'],
  'piDistance.near': m['code.sketch.piDistance.near'],
  'piScreen.intro': m['code.sketch.piScreen.intro'],
  'piScreen.connect': m['code.sketch.piScreen.connect'],
  'piScreen.draw': m['code.sketch.piScreen.draw'],
  'piServo.intro': m['code.sketch.piServo.intro'],
  'piServo.pin': m['code.sketch.piServo.pin'],
  'piServo.sweep': m['code.sketch.piServo.sweep'],
  'piServo.back': m['code.sketch.piServo.back'],
  'esp32Fade.intro': m['code.sketch.esp32Fade.intro'],
  'esp32Fade.pin': m['code.sketch.esp32Fade.pin'],
  'esp32Fade.up': m['code.sketch.esp32Fade.up'],
  'esp32Fade.down': m['code.sketch.esp32Fade.down'],
  'esp32Knob.intro': m['code.sketch.esp32Knob.intro'],
  'esp32Knob.atten': m['code.sketch.esp32Knob.atten'],
  'esp32Knob.read': m['code.sketch.esp32Knob.read'],
  'esp32Knob.plot': m['code.sketch.esp32Knob.plot'],
  'esp32WiFi.intro': m['code.sketch.esp32WiFi.intro'],
  'esp32WiFi.join': m['code.sketch.esp32WiFi.join'],
  'esp32WiFi.post': m['code.sketch.esp32WiFi.post'],
  'esp32WiFi.get': m['code.sketch.esp32WiFi.get'],
};

/** The example's program with its comments in the current language. */
export function exampleProgram(example: Example): string {
  return example.sketch.replace(/\{\{([\w.]+)\}\}/g, (_, key: string) => {
    const text = COMMENTS[key];
    if (!text) throw new Error(`No comment "${key}" for sketch ${example.id}`);
    return text();
  });
}

/** The example's Template Circuit with the Board's program filled in. */
export function exampleCircuit(example: Example): Circuit {
  return {
    ...example.circuit,
    components: example.circuit.components.map((c) =>
      c.id === EXAMPLE_BOARD_ID
        ? {
            ...c,
            program: exampleProgram(example),
            // A board that takes both languages runs the example in its own (#226).
            ...(example.language && { programLanguage: example.language }),
          }
        : c,
    ),
  };
}

// ---- Template Circuits -------------------------------------------------------
//
// The Board straddles the breadboard's centre gap with its near header in row
// d and its far header in row h, D13 in column 10. So each column's a–e strip
// meets one near-header Pin and its f–j strip one far-header Pin:
//
//   column:  10  11  12 13 14 15 16 17 18 19 20 21  22 23  24
//   row d:   D13 3V3 ·  A0 A1 A2 A3 A4 A5 ·  ·  5V  ·  GND VIN
//   row h:   D12 D11 D10 D9 D8 D7 D6 D5 D4 D3 D2 GND ·  D0  D1

const BB = 'bb';
const COLUMN = 10;
const NEAR = ['D13', '3V3', '', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', '', '', '5V', '', 'GND', 'VIN'];
const FAR = [
  'D12',
  'D11',
  'D10',
  'D9',
  'D8',
  'D7',
  'D6',
  'D5',
  'D4',
  'D3',
  'D2',
  'GND2',
  '',
  'D0',
  'D1',
];

/** The column of a Board Pin. */
export const boardColumn = (pin: string): number => {
  const near = NEAR.indexOf(pin);
  return COLUMN + (near >= 0 ? near : FAR.indexOf(pin));
};

function board(): Component {
  const pins: Record<string, { type: 'hole'; holeId: string }> = {};
  NEAR.forEach((pin, i) => {
    if (pin) pins[pin] = { type: 'hole', holeId: `d${COLUMN + i}` };
  });
  FAR.forEach((pin, i) => {
    if (pin) pins[pin] = { type: 'hole', holeId: `h${COLUMN + i}` };
  });
  return {
    id: EXAMPLE_BOARD_ID,
    definitionId: 'microcontroller',
    placement: { type: 'board', boardId: BB, pins },
    rotation: 0,
    settings: {},
  };
}

const onBoard = (
  id: string,
  definitionId: string,
  pins: Readonly<Record<string, string>>,
  settings: Component['settings'] = {},
): Component => ({
  id,
  definitionId,
  placement: {
    type: 'board',
    boardId: BB,
    pins: Object.fromEntries(
      Object.entries(pins).map(([pin, holeId]) => [pin, { type: 'hole', holeId }]),
    ),
  },
  rotation: 0,
  settings,
});

const hole = (holeId: string): ConnectionPointRef => ({ type: 'hole', boardId: BB, holeId });
const wire = (id: string, from: string, to: string, colour: string): Wire => ({
  id,
  from: hole(from),
  to: hole(to),
  bendPoints: [],
  colour,
});

const RED = '#d62828';
const BLACK = '#1d1d1d';
const YELLOW = '#f4c430';
const GREEN = '#2a9d3f';
const BLUE = '#1f6fd1';

/** A Circuit: the breadboard, the Board, and more Components and Wires. */
const circuit = (components: readonly Component[], wires: readonly Wire[]): Circuit => ({
  boards: [{ id: BB, kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
  components: [board(), ...components],
  wires: [
    // The Board's GND to the near − rail, and its far-side GND to the far − rail.
    wire('gnd-near', `a${boardColumn('GND')}`, 'bn19', BLACK),
    wire('gnd-far', `j${boardColumn('GND2')}`, 'tn19', BLACK),
    ...wires,
  ],
});

/** An LED and 220 Ω resistor on the near side from `pin`'s strip to the − rail. */
function nearLed(pin: string): { components: Component[]; wires: Wire[] } {
  return {
    components: [
      onBoard('resistor', 'resistor', { '1': 'e30', '2': 'e34' }, { resistance: 220 }),
      onBoard('led', 'led', { anode: 'c34', cathode: 'c35' }, { colour: 'red' }),
    ],
    wires: [
      wire('signal', `a${boardColumn(pin)}`, 'a30', YELLOW),
      wire('led-gnd', 'a35', 'bn29', BLACK),
    ],
  };
}

const blinkLed = nearLed('D13');

/** The examples, in menu order. */
export const EXAMPLES: readonly Example[] = [
  {
    id: 'blink',
    circuit: circuit(blinkLed.components, blinkLed.wires),
    sketch: `// {{blink.intro}}

void setup() {
  // {{blink.setup}}
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);  // {{blink.on}}
  delay(500);
  digitalWrite(13, LOW);   // {{blink.off}}
  delay(500);
}
`,
  },
  {
    id: 'button',
    circuit: circuit(
      [
        ...blinkLed.components,
        // Straddles the gap: legs 1 and 1b are joined inside, so are 2 and 2b.
        onBoard('button', 'push-button', { '1': 'e40', '2': 'e42', '1b': 'f40', '2b': 'f42' }),
      ],
      [
        ...blinkLed.wires,
        wire('button-signal', `j${boardColumn('D2')}`, 'j40', GREEN),
        wire('button-gnd', 'a42', 'bn37', BLACK),
      ],
    ),
    sketch: `// {{button.intro}}

const int BUTTON = 2;
const int LED = 13;

bool ledOn = false;
int lastButton = HIGH;

void setup() {
  // {{button.pins}}
  pinMode(BUTTON, INPUT_PULLUP);  // {{button.pullup}}
  pinMode(LED, OUTPUT);
}

void loop() {
  int button = digitalRead(BUTTON);
  // {{button.press}}
  if (button == LOW && lastButton == HIGH) {
    ledOn = !ledOn;  // {{button.toggle}}
    digitalWrite(LED, ledOn);
  }
  lastButton = button;
  delay(20);  // {{button.bounce}}
}
`,
  },
  {
    id: 'fade',
    circuit: circuit(
      [
        onBoard('resistor', 'resistor', { '1': 'h30', '2': 'h34' }, { resistance: 220 }),
        onBoard('led', 'led', { anode: 'i34', cathode: 'i35' }, { colour: 'green' }),
      ],
      [
        wire('signal', `j${boardColumn('D9')}`, 'f30', YELLOW),
        wire('led-gnd', 'j35', 'tn29', BLACK),
      ],
    ),
    sketch: `// {{fade.intro}}

const int LED = 9;  // {{fade.pwm}}

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  // {{fade.up}}
  for (int level = 0; level <= 255; level += 5) {
    analogWrite(LED, level);
    delay(30);
  }
  // {{fade.down}}
  for (int level = 255; level >= 0; level -= 5) {
    analogWrite(LED, level);
    delay(30);
  }
}
`,
  },
  {
    id: 'potentiometer',
    circuit: circuit(
      [
        onBoard(
          'pot',
          'potentiometer',
          { '1': 'e40', wiper: 'e41', '2': 'e42' },
          { resistance: 10_000, wiper: 0.5 },
        ),
      ],
      [
        wire('pot-5v', `a${boardColumn('5V')}`, 'a40', RED),
        wire('pot-wiper', `a${boardColumn('A0')}`, 'a41', BLUE),
        wire('pot-gnd', 'a42', 'bn37', BLACK),
      ],
    ),
    sketch: `// {{potentiometer.intro}}

void setup() {
  Serial.begin(9600);  // {{potentiometer.serial}}
}

void loop() {
  int value = analogRead(A0);  // {{potentiometer.read}}
  Serial.println(value);       // {{potentiometer.print}}
  delay(200);
}
`,
  },
  {
    id: 'servo',
    circuit: circuit(
      [onBoard('servo', 'servo', { gnd: 'e40', vplus: 'e41', signal: 'e42' })],
      [
        wire('servo-gnd', 'a40', 'bn37', BLACK),
        wire('servo-5v', `a${boardColumn('5V')}`, 'a41', RED),
        wire('servo-signal', `j${boardColumn('D9')}`, 'a42', YELLOW),
      ],
    ),
    sketch: `// {{servo.intro}}

const int SERVO = 9;

// {{servo.pulse}}
void moveTo(int angle) {
  int width = map(angle, 0, 180, 1000, 2000);
  digitalWrite(SERVO, HIGH);
  delayMicroseconds(width);
  digitalWrite(SERVO, LOW);
  delay(20);  // {{servo.frame}}
}

void setup() {
  pinMode(SERVO, OUTPUT);
}

void loop() {
  // {{servo.sweep}}
  for (int angle = 0; angle <= 180; angle += 2) {
    moveTo(angle);
  }
  // {{servo.back}}
  for (int angle = 180; angle >= 0; angle -= 2) {
    moveTo(angle);
  }
}
`,
  },
];

// ---- The Pi-style board's examples (#227) -----------------------------------------
//
// The Pi-style board sits on the Bench beside the breadboard (as in the
// pi-and-mega Template); Wires go from its header Pins to the breadboard.

const piBoard = (): Component => ({
  id: EXAMPLE_BOARD_ID,
  definitionId: 'pi-board',
  placement: { type: 'bench', position: { x: 117, y: 0, z: -24 } },
  rotation: 0,
  settings: {},
});

const piWire = (id: string, pin: string, to: string, colour: string): Wire => ({
  id,
  from: { type: 'pin', componentId: EXAMPLE_BOARD_ID, pinId: pin },
  to: hole(to),
  bendPoints: [],
  colour,
});

const piCircuit = (components: readonly Component[], wires: readonly Wire[]): Circuit => ({
  boards: [{ id: BB, kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
  components: [piBoard(), ...components],
  wires,
});

/** The Pi-style board's examples, in menu order. */
export const PI_EXAMPLES: readonly Example[] = [
  {
    id: 'piDistance',
    circuit: piCircuit(
      [
        onBoard('sensor', 'ultrasonic-sensor', {
          vcc: 'e40',
          trig: 'e41',
          echo: 'e42',
          gnd: 'e43',
        }),
        onBoard('resistor', 'resistor', { '1': 'e30', '2': 'e34' }, { resistance: 220 }),
        onBoard('led', 'led', { anode: 'c34', cathode: 'c35' }, { colour: 'red' }),
      ],
      [
        // The sensor runs from 3.3 V, so its echo is safe for the Pi's Pins.
        piWire('sensor-vcc', '3V3', 'a40', RED),
        piWire('sensor-trig', 'GPIO23', 'a41', YELLOW),
        piWire('sensor-echo', 'GPIO24', 'a42', BLUE),
        piWire('sensor-gnd', 'GND', 'a43', BLACK),
        piWire('signal', 'GPIO17', 'a30', GREEN),
        wire('led-gnd', 'a35', 'b43', BLACK),
      ],
    ),
    sketch: `# {{piDistance.intro}}
from gpiozero import DistanceSensor, LED
from time import sleep

sensor = DistanceSensor(echo=24, trigger=23)  # {{piDistance.pins}}
led = LED(17)

while True:
    cm = sensor.distance * 100  # {{piDistance.read}}
    print(f"{cm:.0f} cm")
    if cm < 20:
        led.on()  # {{piDistance.near}}
    else:
        led.off()
    sleep(0.2)
`,
  },
  {
    id: 'piScreen',
    circuit: piCircuit(
      [onBoard('screen', 'oled-screen', { gnd: 'e50', vcc: 'e51', scl: 'e52', sda: 'e53' })],
      [
        piWire('screen-gnd', 'GND', 'a50', BLACK),
        piWire('screen-vcc', '3V3', 'a51', RED),
        piWire('screen-scl', 'GPIO3', 'a52', YELLOW),
        piWire('screen-sda', 'GPIO2', 'a53', BLUE),
      ],
    ),
    sketch: `# {{piScreen.intro}}
from luma.core.interface.serial import i2c
from luma.core.render import canvas
from luma.oled.device import ssd1306
from time import sleep

device = ssd1306(i2c(port=1, address=0x3C))  # {{piScreen.connect}}

count = 0
while True:
    # {{piScreen.draw}}
    with canvas(device) as draw:
        draw.rectangle(device.bounding_box, outline="white")
        draw.text((10, 10), "Hello, Pi!", fill="white")
        draw.text((10, 30), f"Count: {count}", fill="white")
    count += 1
    sleep(1)
`,
  },
  {
    id: 'piServo',
    circuit: piCircuit(
      [onBoard('servo', 'servo', { gnd: 'e40', vplus: 'e41', signal: 'e42' })],
      [
        piWire('servo-gnd', 'GND', 'a40', BLACK),
        piWire('servo-5v', '5V', 'a41', RED),
        piWire('servo-signal', 'GPIO17', 'a42', YELLOW),
      ],
    ),
    sketch: `# {{piServo.intro}}
from gpiozero import AngularServo
from time import sleep

servo = AngularServo(17, min_angle=0, max_angle=180)  # {{piServo.pin}}

while True:
    # {{piServo.sweep}}
    for angle in range(0, 181, 10):
        servo.angle = angle
        sleep(0.1)
    # {{piServo.back}}
    for angle in range(180, -1, -10):
        servo.angle = angle
        sleep(0.1)
`,
  },
];

// ---- The ESP32-style board's MicroPython examples (#226) ---------------------------
//
// The board sits as in the esp32-blink Template: its near header in row a and its
// far header in row i, columns 21–35. Wires leave from row j, beside the far header:
//
//   column:  21  25  28 31 33 34    35
//   row i:   D23 D21 D5 D4 D15 GND_2 3V3

const ESP32_NEAR = [
  'EN',
  'VP',
  'VN',
  'D34',
  'D35',
  'D32',
  'D33',
  'D25',
  'D26',
  'D27',
  'D14',
  'D12',
  'GND',
  'D13',
  'VIN',
];
const ESP32_FAR = [
  'D23',
  'D22',
  'TX0',
  'RX0',
  'D21',
  'D19',
  'D18',
  'D5',
  'TX2',
  'RX2',
  'D4',
  'D2',
  'D15',
  'GND_2',
  '3V3',
];
const ESP32_COLUMN = 21;
/** The free Hole in row j beside a far-header Pin. */
const esp32Far = (pin: string): string => `j${ESP32_COLUMN + ESP32_FAR.indexOf(pin)}`;

const esp32Board = (): Component => ({
  id: EXAMPLE_BOARD_ID,
  definitionId: 'esp32-board',
  placement: {
    type: 'board',
    boardId: BB,
    pins: Object.fromEntries([
      ...ESP32_NEAR.map(
        (pin, i) => [pin, { type: 'hole', holeId: `a${ESP32_COLUMN + i}` }] as const,
      ),
      ...ESP32_FAR.map(
        (pin, i) => [pin, { type: 'hole', holeId: `i${ESP32_COLUMN + i}` }] as const,
      ),
    ]),
  },
  rotation: 0,
  settings: {},
});

const esp32Circuit = (components: readonly Component[], wires: readonly Wire[]): Circuit => ({
  boards: [{ id: BB, kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
  components: [esp32Board(), ...components],
  wires: [
    // The board's far-side GND to the far − rail, and that rail to the near one.
    wire('gnd', esp32Far('GND_2'), 'tn28', BLACK),
    wire('rail-minus', 'tn50', 'bn50', BLACK),
    ...wires,
  ],
});

/** An LED and 100 Ω resistor on the near side, from GPIO 23 to the near − rail. */
const esp32Led = {
  components: [
    onBoard('resistor', 'resistor', { '1': 'd44', '2': 'd40' }, { resistance: 100 }),
    onBoard('led', 'led', { anode: 'a40', cathode: 'a41' }, { colour: 'red' }),
  ],
  wires: [wire('signal', esp32Far('D23'), 'e44', YELLOW), wire('led-gnd', 'c41', 'bn36', BLACK)],
};

/** The ESP32-style board's MicroPython examples, in menu order. */
export const ESP32_PYTHON_EXAMPLES: readonly Example[] = [
  {
    id: 'esp32Fade',
    language: 'python',
    circuit: esp32Circuit(esp32Led.components, esp32Led.wires),
    sketch: `# {{esp32Fade.intro}}
from machine import Pin, PWM
import time

led = PWM(Pin(23), freq=1000)  # {{esp32Fade.pin}}

while True:
    # {{esp32Fade.up}}
    for duty in range(0, 1024, 32):
        led.duty(duty)
        time.sleep_ms(20)
    # {{esp32Fade.down}}
    for duty in range(1023, -1, -32):
        led.duty(duty)
        time.sleep_ms(20)
`,
  },
  {
    id: 'esp32Knob',
    language: 'python',
    circuit: esp32Circuit(
      [
        ...esp32Led.components,
        onBoard('knob', 'potentiometer', { '1': 'b54', wiper: 'b55', '2': 'b56' }),
      ],
      [
        ...esp32Led.wires,
        wire('knob-3v3', esp32Far('3V3'), 'a54', RED),
        wire('knob-wiper', esp32Far('D4'), 'a55', BLUE),
        wire('knob-gnd', 'a56', 'bn46', BLACK),
      ],
    ),
    sketch: `# {{esp32Knob.intro}}
from machine import ADC, Pin, PWM
import time

knob = ADC(Pin(4))
knob.atten(ADC.ATTN_11DB)  # {{esp32Knob.atten}}
led = PWM(Pin(23), freq=1000)

while True:
    reading = knob.read()  # {{esp32Knob.read}}
    led.duty(reading // 4)
    print("knob:" + str(reading))  # {{esp32Knob.plot}}
    time.sleep(0.1)
`,
  },
  {
    id: 'esp32WiFi',
    language: 'python',
    circuit: esp32Circuit([], []),
    sketch: `# {{esp32WiFi.intro}}
from machine import Pin
import network
import time
import urequests

led = Pin(2, Pin.OUT)
wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect("Sparkbench", "password")  # {{esp32WiFi.join}}
while not wlan.isconnected():
    time.sleep(0.25)
print("IP:", wlan.ifconfig()[0])

count = 0
while True:
    count += 1
    # {{esp32WiFi.post}}
    r = urequests.post("http://sparkbench.local/count", data=str(count))
    r.close()
    # {{esp32WiFi.get}}
    r = urequests.get("http://sparkbench.local/count")
    print("count =", r.text, r.status_code)
    led.value(1 if r.status_code == 200 else 0)
    r.close()
    time.sleep(2)
`,
  },
];

export const exampleById = (id: ExampleId): Example =>
  [...EXAMPLES, ...PI_EXAMPLES, ...ESP32_PYTHON_EXAMPLES].find((e) => e.id === id)!;
