/**
 * The Microcontroller boards topic (#185): a "Meet the board" Lesson for each
 * board, fourteen Missions, and a Template of each Mission's finished build.
 * Written fresh in Sparkbench's own words.
 *
 * Each Mission starts with its board (or boards) already on the Bench, its
 * Program loaded, so nobody has to type code: the learner wires the parts,
 * reads the Program, then Runs and tries it. Layouts are explicit, Hole by
 * Hole; `tests/unit/missions-content.test.ts` plays each Mission from
 * `scripts/boards/plays.json` and checks every Step fails before and passes
 * after, and the Template tests Run each finished build.
 */
import type { Ghost } from '../../src/learning/content/types';
import type { Check } from '../../src/model/checks/types';
import type { Circuit, Component, SettingValue, Wire } from '../../src/model/circuit';
import type { ValueChip } from '../../src/model/value-chips';
import { HoleMap } from '../../src/model/boards/holes';
import { freeBenchSpot } from '../../src/model/bench-placement';
import { builtInDefinitions as definitions } from '../../src/model/definitions';
import { candidateFromAnchorHole } from '../../src/model/placement';
import {
  all,
  any,
  current,
  damaged,
  exists,
  netVoltage,
  networkPosted,
  not,
  pin,
  sameNet,
  screenShows,
  serialContains,
  series,
  toggles,
  // #279 microcontroller boards
  typedContains,
  type Action,
} from '../missions/types';

const BB = 'bb';

/** A part on the breadboard, by the Hole its first Pin sits in. */
interface OnBoard {
  readonly id: string;
  readonly def: string;
  readonly at: string;
  readonly rotation?: 0 | 90 | 180 | 270;
  readonly settings?: Readonly<Record<string, SettingValue>>;
  readonly program?: string;
  /** The Program's language, for a board that takes more than one (ADR-0061). */
  readonly language?: 'c' | 'python';
  /** Value chips in `program` (#251, ADR-0086). */
  readonly chips?: readonly ValueChip[];
}

/** A board that sits on the Bench, at a free spot near a point (mm). */
interface OnBench {
  readonly id: string;
  readonly def: string;
  readonly near: { readonly x: number; readonly z: number };
  readonly program?: string;
  readonly language?: 'c' | 'python';
  readonly chips?: readonly ValueChip[];
}

type Part = OnBoard | OnBench;
const onBench = (p: Part): p is OnBench => 'near' in p;

/** A Wire: Hole to Hole, or Hole to a board's header Pin. */
type Link =
  | { readonly from: string; readonly to: string }
  | { readonly from: string; readonly board: string; readonly pin: string };

export interface BoardStep {
  readonly id: string;
  readonly text: string;
  /** Words for a Step with nothing to place (Run it, move a hand closer). */
  readonly tip?: string;
  readonly add?: readonly Part[];
  readonly links?: readonly Link[];
  readonly check: Check;
  readonly play?: readonly Action[];
}

export interface BoardMission {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly complete: string;
  /** On the Bench from the start, Programs loaded. */
  readonly start: readonly Part[];
  readonly steps: readonly BoardStep[];
  readonly hints: Readonly<Record<string, string>>;
  readonly deeper: Readonly<Record<string, string>>;
  /** The Template of the finished build. */
  readonly template: {
    readonly id: string;
    readonly title: string;
    readonly summary: string;
    readonly run: string;
  };
}

export interface BoardLesson {
  readonly id: string;
  readonly board: string;
  readonly title: string;
  readonly summary: string;
  readonly overview: string;
  readonly components: string;
  readonly circuit: string;
  readonly maths: string;
  readonly parts: readonly Part[];
  readonly links: readonly Link[];
  readonly deeper: Readonly<Record<string, string>>;
}

// ---- Layout ---------------------------------------------------------------

const COLOURS = ['#d62828', '#1d4ed8', '#16a34a', '#f59e0b', '#7c3aed', '#0891b2', '#db2777'];

/** Builds a Circuit from parts and links, Hole by Hole. Throws on a bad layout. */
export class Layout {
  circuit: Circuit;
  readonly #holes: HoleMap;
  #wires = 0;
  /** Part id → definition id. */
  readonly kinds = new Map<string, string>();

  constructor() {
    this.circuit = {
      boards: [{ id: BB, kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
      components: [],
      wires: [],
    };
    this.#holes = new HoleMap(this.circuit.boards[0]!, definitions.requireBoard('breadboard'));
  }

  /** Places a part and returns its Component (for a Ghost). */
  add(part: Part): Component {
    const def = definitions.requireComponent(part.def);
    let component: Component;
    if (onBench(part)) {
      const position = freeBenchSpot(this.circuit, definitions, def, 0, part.near);
      if (!position) throw new Error(`${part.id}: no free spot on the Bench`);
      component = {
        id: part.id,
        definitionId: part.def,
        placement: { type: 'bench', position },
        rotation: 0,
        settings: {},
        ...(part.program && { program: part.program }),
        ...(part.language && { programLanguage: part.language }),
        ...(part.chips && { valueChips: part.chips }),
      };
    } else {
      const rotation = part.rotation ?? 0;
      const c = candidateFromAnchorHole(this.circuit, this.#holes, def, rotation, part.at);
      if (!c?.valid) throw new Error(`${part.id}: ${part.def} doesn't fit at ${part.at}`);
      component = {
        id: part.id,
        definitionId: part.def,
        placement: {
          type: 'board',
          boardId: BB,
          pins: Object.fromEntries(
            Object.entries(c.pins).map(([p, hole]) => [p, { type: 'hole', holeId: hole! }]),
          ),
        },
        rotation,
        settings: { ...(part.settings ?? {}) },
        ...(part.program && { program: part.program }),
        ...(part.language && { programLanguage: part.language }),
        ...(part.chips && { valueChips: part.chips }),
      } as Component;
    }
    this.kinds.set(part.id, part.def);
    this.circuit = { ...this.circuit, components: [...this.circuit.components, component] };
    return component;
  }

  link(link: Link): Wire {
    const id = `wire-${++this.#wires}`;
    const hole = (holeId: string) => ({ type: 'hole' as const, boardId: BB, holeId });
    const to =
      'pin' in link
        ? { type: 'pin' as const, componentId: link.board, pinId: link.pin }
        : hole(link.to);
    if ('pin' in link && !this.kinds.has(link.board)) throw new Error(`No board ${link.board}`);
    const wire: Wire = {
      id,
      from: hole(link.from),
      to,
      bendPoints: [],
      colour: COLOURS[(this.#wires - 1) % COLOURS.length]!,
    };
    this.circuit = { ...this.circuit, wires: [...this.circuit.wires, wire] };
    return wire;
  }

  /** The Ghost hint for a placed part. */
  ghostOf(component: Component): Ghost {
    if (component.placement.type === 'bench')
      return {
        type: 'benchComponent',
        definitionId: component.definitionId,
        x: component.placement.position.x,
        z: component.placement.position.z,
        rotation: component.rotation,
      };
    const pins = component.placement.type === 'board' ? component.placement.pins : {};
    return {
      type: 'component',
      definitionId: component.definitionId,
      boardId: BB,
      pins: Object.fromEntries(
        Object.entries(pins).map(([p, seat]) => [p, seat.type === 'hole' ? seat.holeId : '']),
      ),
      rotation: component.rotation,
    };
  }

  /** The Ghost hint for a link. */
  ghostOfLink(link: Link): Ghost {
    if ('pin' in link)
      return {
        type: 'headerWire',
        boardId: BB,
        from: link.from,
        definitionId: this.kinds.get(link.board)!,
        pin: link.pin,
      };
    return { type: 'wire', boardId: BB, from: link.from, to: link.to };
  }
}

// ---- Programs -------------------------------------------------------------

const BLINK_13 = `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}
`;

/**
 * Value chips (#251, ADR-0086): the values in these Programs a learner can
 * tweak with a control, each linked to the part it changes on the Bench.
 */
const BLINK_CHIPS: readonly ValueChip[] = [
  {
    id: 'on-time',
    kind: 'number',
    label: 'onTime',
    match: { before: 'delay(', occurrence: 1 },
    unit: 'milliseconds',
    min: 50,
    max: 2000,
    step: 50,
    componentId: 'led',
  },
  {
    id: 'off-time',
    kind: 'number',
    label: 'offTime',
    match: { before: 'delay(', occurrence: 2 },
    unit: 'milliseconds',
    min: 50,
    max: 2000,
    step: 50,
    componentId: 'led',
  },
];

const PUSH_TO_LIGHT = `void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}
`;

const KNOB_DIMMER = `void setup() {
  pinMode(D5, OUTPUT);
}

void loop() {
  int knob = analogRead(A0);
  analogWrite(D5, knob / 4);
  delay(20);
}
`;

const KNOB_DIMMER_CHIPS: readonly ValueChip[] = [
  {
    id: 'divider',
    kind: 'number',
    label: 'brightnessDivider',
    match: { before: 'knob / ' },
    min: 4,
    max: 32,
    componentId: 'led',
  },
  {
    id: 'pause',
    kind: 'number',
    label: 'pause',
    match: { before: 'delay(' },
    unit: 'milliseconds',
    min: 5,
    max: 500,
    step: 5,
  },
];

const SERVO_KNOB = `#include <Servo.h>

Servo arm;

void setup() {
  arm.attach(15);
}

void loop() {
  int knob = analogRead(26);
  arm.write(map(knob, 0, 4095, 0, 180));
  delay(20);
}
`;

const SERVO_KNOB_CHIPS: readonly ValueChip[] = [
  {
    id: 'end-angle',
    kind: 'number',
    label: 'endAngle',
    match: { before: '4095, 0, ' },
    unit: 'degrees',
    min: 0,
    max: 180,
    componentId: 'servo',
  },
];

const PARKING = `void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(9, HIGH);
  delayMicroseconds(10);
  digitalWrite(9, LOW);
  long echo = pulseIn(10, HIGH);
  long cm = echo / 58;
  if (cm < 30) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(60);
}
`;

const PARKING_CHIPS: readonly ValueChip[] = [
  {
    id: 'distance',
    kind: 'number',
    label: 'distance',
    match: { before: 'cm < ' },
    unit: 'centimetres',
    min: 5,
    max: 200,
    componentId: 'sonar',
  },
];

const NIGHT_LIGHT = `void setup() {
  pinMode(PB0, OUTPUT);
}

void loop() {
  int light = analogRead(PA0);
  if (light < 1500) {
    digitalWrite(PB0, HIGH);
  } else {
    digitalWrite(PB0, LOW);
  }
  delay(50);
}
`;

const NIGHT_LIGHT_CHIPS: readonly ValueChip[] = [
  {
    id: 'threshold',
    kind: 'number',
    label: 'lightThreshold',
    match: { before: 'light < ' },
    min: 100,
    max: 4000,
    step: 50,
    componentId: 'ldr',
  },
];

const SENDER = `void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.write('1');
  delay(500);
  Serial.write('0');
  delay(500);
}
`;

const listener = (led: number) => `void setup() {
  Serial.begin(9600);
  pinMode(${led}, OUTPUT);
}

void loop() {
  if (Serial.available() > 0) {
    int c = Serial.read();
    if (c == '1') {
      digitalWrite(${led}, HIGH);
    }
    if (c == '0') {
      digitalWrite(${led}, LOW);
    }
  }
}
`;

const blinkOn = (led: string | number) => `void setup() {
  pinMode(${led}, OUTPUT);
}

void loop() {
  digitalWrite(${led}, HIGH);
  delay(500);
  digitalWrite(${led}, LOW);
  delay(500);
}
`;

const PICO_WEATHER = `# Reads the DHT22 every two seconds and shows it on the OLED screen.
from machine import Pin, I2C
import dht
import ssd1306
import time

sensor = dht.DHT22(Pin(15))
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
screen = ssd1306.SSD1306_I2C(128, 64, i2c)

while True:
    sensor.measure()
    screen.fill(0)
    screen.text("Weather", 0, 0)
    screen.text("Temp " + str(sensor.temperature()) + " C", 0, 24)
    screen.text("Humidity " + str(sensor.humidity()) + " %", 0, 40)
    screen.show()
    time.sleep(2)
`;

const WEATHER_NODE = `#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <DHT.h>

// Joins the pretend network, then sends the temperature every two seconds.
DHT dht(D2, DHT22);
HTTPClient http;

void setup() {
  Serial.begin(115200);
  dht.begin();
  WiFi.begin("Sparkbench", "password");
  while (WiFi.status() != WL_CONNECTED) {
    delay(250);
  }
  Serial.println("On the network");
}

void loop() {
  float t = dht.readTemperature();
  if (isnan(t)) {
    Serial.println("No reading: check the DATA wire.");
  } else {
    String body = "t=" + String(t, 1);
    http.begin("http://sparkbench.local/weather");
    int code = http.POST(body);
    http.end();
    Serial.print("Sent ");
    Serial.print(body);
    Serial.print(", answer ");
    Serial.println(code);
  }
  delay(2000);
}
`;

const PI_BRAIN = `# The brain: tells the Mega-style board what to do, over the USB link.
import serial
import time

mega = serial.Serial('/dev/ttyACM0', 9600)

while True:
    mega.write(b'F')
    print('Sent F: go forward')
    time.sleep(2)
    mega.write(b'S')
    print('Sent S: stop')
    time.sleep(1)
`;

const MEGA_MUSCLE = `// The muscle: turns each letter from the Pi into motor moves.
void setup() {
  Serial.begin(9600);
  pinMode(8, OUTPUT);
  pinMode(9, OUTPUT);
  pinMode(10, OUTPUT);
  pinMode(11, OUTPUT);
}

void loop() {
  if (Serial.available() > 0) {
    int c = Serial.read();
    if (c == 'F') {
      digitalWrite(8, HIGH);
      digitalWrite(9, LOW);
      digitalWrite(10, HIGH);
      digitalWrite(11, LOW);
      Serial.println("Forward");
    }
    if (c == 'S') {
      digitalWrite(8, LOW);
      digitalWrite(9, LOW);
      digitalWrite(10, LOW);
      digitalWrite(11, LOW);
      Serial.println("Stop");
    }
  }
}
`;

/** The sweet sorter (#237): a TCS34725 under the tray, a servo turning the chute. */
const SWEET_SORTER = `#include <Wire.h>
#include <Servo.h>
#include "Adafruit_TCS34725.h"

// The colour sensor looks at the sweet on the tray; the servo turns the chute.
Adafruit_TCS34725 tcs = Adafruit_TCS34725(TCS34725_INTEGRATIONTIME_50MS, TCS34725_GAIN_4X);
Servo chute;
String last = "";

void setup() {
  Serial.begin(9600);
  Wire.begin();
  chute.attach(9);
  chute.write(90);
  if (!tcs.begin()) {
    Serial.println("No colour sensor: check the wiring");
  }
}

void loop() {
  uint16_t r, g, b, c;
  tcs.getRawData(&r, &g, &b, &c);
  float total = r;
  total = total + g + b;
  // Which colour is most of the light? Each colour has its own bin.
  String colour = "empty";
  int angle = 90;
  if (r > 0.6 * total) {
    colour = "red";
    angle = 20;
  } else if (g > 0.6 * total) {
    colour = "green";
    angle = 110;
  } else if (b > 0.6 * total) {
    colour = "blue";
    angle = 160;
  } else if (r > 0.3 * total && g > 0.3 * total && b < 0.1 * total) {
    colour = "yellow";
    angle = 65;
  }
  if (colour != last) {
    chute.write(angle);
    if (colour == "empty") {
      Serial.println("Tray empty");
    } else {
      Serial.print("A ");
      Serial.print(colour);
      Serial.println(" sweet: the chute turns to its bin");
    }
    last = colour;
  }
}
`;

const KITCHEN_SCALE = `#include <HX711.h>

// The HX711 on D3 (DT) and D2 (SCK); a tare button from D4 to GND.
HX711 scale;

void setup() {
  Serial.begin(9600);
  pinMode(4, INPUT_PULLUP);
  scale.begin(3, 2);
  scale.set_scale(429.5);  // counts per gram for this 5 kg load cell
  scale.tare();            // whatever is on it now reads 0
  Serial.println("Scale ready.");
}

void loop() {
  if (digitalRead(4) == LOW) {
    scale.tare();
    Serial.println("Tared.");
  }
  Serial.print(scale.get_units(5), 0);
  Serial.println(" g");
}
`;

const THIRSTY_PLANT = `// The soil sensor on A0 reads lower the wetter the soil is.
const int DRY = 330;  // drier than about 30 %

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}

void loop() {
  int soil = analogRead(A0);
  Serial.print("Soil: ");
  Serial.println(soil);
  if (soil > DRY) {
    digitalWrite(13, HIGH);  // please water me
  } else {
    digitalWrite(13, LOW);
  }
  delay(500);
}
`;

// ---- Checks ---------------------------------------------------------------

const LIT = 0.002;
const DARK = 0.0002;

const blinks = (window = 1.3) =>
  toggles(
    { keepRunning: 'keep-running', neverOn: 'led-never-on', neverOff: 'led-never-off' },
    (band, reason, w) => current(reason, 'led', band, { window: w }),
    DARK,
    LIT,
    window,
  );

const lit = (reason = 'led-dark') =>
  current(reason, 'led', { min: LIT }, { settle: 0.1, window: 0.2 });
const dark = (reason = 'led-still-lit') =>
  current(reason, 'led', { max: DARK }, { settle: 0.1, window: 0.2 });

/** A resistor and LED in a chain from a board's Pin to its ground. */
const ledChain = (board: string, from: string, ground = 'GND') =>
  series('led-not-wired', ['resistor', 'led'], pin(board, from), pin(board, ground));

/** A potentiometer across a supply, its wiper on an input. */
const knob = (board: string, input: string, supply: string, ground: string) =>
  all([
    sameNet('knob-not-wired', pin('potentiometer', 'wiper'), pin(board, input)),
    any('knob-not-wired', [
      all([
        sameNet('knob-not-wired', pin('potentiometer', '1'), pin(board, supply)),
        sameNet('knob-not-wired', pin('potentiometer', '2'), pin(board, ground)),
      ]),
      all([
        sameNet('knob-not-wired', pin('potentiometer', '2'), pin(board, supply)),
        sameNet('knob-not-wired', pin('potentiometer', '1'), pin(board, ground)),
      ]),
    ]),
  ]);

const LED_HINTS = {
  'led-not-wired':
    "The resistor and LED must make one path: from the board pin, through the resistor and the LED, to **GND**. The LED's long leg (the anode) must face the pin.",
  'keep-running': 'Keep it running for a little longer.',
  'led-never-on': 'The LED never lit. Check the wires go to the pins the Program uses.',
  'led-never-off': 'The LED never went dark. Is it joined straight to a power pin instead?',
};

const KEYPAD_LOCK = `#include <Keypad.h>
#include <Servo.h>

// The secret code. Type it, then press # to open, or * to lock again.
char code[4] = {'2', '5', '8', '0'};

const byte ROWS = 4;
const byte COLS = 3;
char keys[ROWS][COLS] = {
  {'1', '2', '3'},
  {'4', '5', '6'},
  {'7', '8', '9'},
  {'*', '0', '#'}
};
byte rowPins[ROWS] = {9, 8, 7, 6};
byte colPins[COLS] = {5, 4, 3};
Keypad keypad = Keypad(makeKeymap(keys), rowPins, colPins, ROWS, COLS);

Servo latch;
char typed[4];
int count = 0;

void setup() {
  Serial.begin(9600);
  latch.attach(10);
  latch.write(0);
  Serial.println("Locked. Type the code, then #.");
}

void loop() {
  char key = keypad.getKey();
  if (key == NO_KEY) {
    return;
  }
  if (key == '*') {
    count = 0;
    latch.write(0);
    Serial.println("Locked.");
  } else if (key == '#') {
    bool right = count == 4;
    for (int i = 0; i < count; i++) {
      if (typed[i] != code[i]) {
        right = false;
      }
    }
    if (right) {
      latch.write(90);
      Serial.println("Open!");
    } else {
      Serial.println("Wrong code.");
    }
    count = 0;
  } else if (count < 4) {
    typed[count] = key;
    count++;
    Serial.print('*');
  }
}
`;

/** Taps keys on the keypad: each held for 0.1 s, then let go for 0.1 s. */
const tap = (part: string, ...keys: string[]): Action[] =>
  keys.flatMap((key): Action[] => [
    { stimulus: [part, key, true] },
    { run: 0.1 },
    { stimulus: [part, key, false] },
    { run: 0.1 },
  ]);

// ---- Missions -------------------------------------------------------------

/** Where the Uno-style and Mega-style boards sit: behind the breadboard. */
const BEHIND = { x: -20, z: -95 };

// ---- #279 microcontroller boards: Programs -------------------------------

const NANO_A7_DIMMER = `// A7 is an analog input the Nano-style board has and the Uno doesn't.
void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  int level = analogRead(A7);
  analogWrite(9, level / 4);
  delay(20);
}
`;

const PRO_MINI_HELLO = `// The Pro Mini-style board has no USB: Serial goes out on its TXO pin.
void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println("Hello from the Pro Mini");
  delay(1000);
}
`;

const PRO_MICRO_KEYS = `#include <Keyboard.h>

// The Pro Micro-style board's chip speaks USB, so it can be a keyboard.
void setup() {
  pinMode(2, INPUT_PULLUP);
  Keyboard.begin();
}

void loop() {
  if (digitalRead(2) == LOW) {
    Keyboard.println("Hello from my keyboard!");
    while (digitalRead(2) == LOW) {
      delay(10);
    }
  }
  delay(10);
}
`;

const DUE_DAC = `// DAC0 gives a true, steady voltage, not a PWM pulse.
void setup() {
  analogWrite(DAC0, 255);
}

void loop() {
}
`;

const XIAO_DAC = `// A0 on the XIAO-style board is a DAC: 0 to 255 gives 0 V to 3.3 V.
void setup() {
  analogWrite(A0, 128);
}

void loop() {
}
`;

const BLACK_PILL_BLINK = `# MicroPython on the Black Pill-style board: pins are named by port.
from machine import Pin
import time

led = Pin("B9", Pin.OUT)
while True:
    led.value(1)
    time.sleep(0.5)
    led.value(0)
    time.sleep(0.5)
`;

const DIGISPARK_KEYS = `#include <DigiKeyboard.h>

// The Digispark-style board is a USB keyboard: it types when P0 goes LOW.
void setup() {
  pinMode(0, INPUT_PULLUP);
}

void loop() {
  DigiKeyboard.sendKeyStroke(0);
  if (digitalRead(0) == LOW) {
    DigiKeyboard.println("Hi from the Digispark");
    DigiKeyboard.delay(500);
  }
  DigiKeyboard.delay(10);
}
`;

/** A push button with one side on a board's input and the other on its ground (#279). */
const buttonTo = (board: string, input: string, ground: string) =>
  any('button-not-wired', [
    all([
      sameNet('button-not-wired', pin('push-button', '1'), pin(board, input)),
      sameNet('button-not-wired', pin('push-button', '2'), pin(board, ground)),
    ]),
    all([
      sameNet('button-not-wired', pin('push-button', '2'), pin(board, input)),
      sameNet('button-not-wired', pin('push-button', '1'), pin(board, ground)),
    ]),
  ]);

export const MISSIONS: readonly BoardMission[] = [
  {
    id: 'uno-blink',
    title: 'Blink on the Uno-style board',
    summary: 'Wire an LED to the Uno-style board and watch its Program make it blink.',
    complete:
      'Your LED blinks under the board\'s control. Every "thinking" gadget starts with this: a Program switching a pin on and off.',
    start: [{ id: 'uno', def: 'uno-board', near: BEHIND, program: BLINK_13, chips: BLINK_CHIPS }],
    steps: [
      {
        id: 'add-led',
        text: "The **Uno-style board** sits on the Bench behind the breadboard. Its Program is loaded already. Select the board to read it: it turns pin 13 on, waits half a second, turns it off, and waits again.\n\nPut a **resistor** and an **LED** on the breadboard. The LED's long leg must share a column with the resistor. Press **Hint** to see where they go.",
        add: [
          { id: 'r', def: 'resistor', at: 'e10' },
          { id: 'led', def: 'led', at: 'a14' },
        ],
        check: all([exists('needs-resistor', 'resistor'), exists('needs-led', 'led')]),
      },
      {
        id: 'wire-board',
        text: "Now join them to the board. Run a wire from the resistor's free end to the board's **D13** socket, and one from the LED's short leg to a **GND** socket.",
        links: [
          { from: 'a10', board: 'uno', pin: 'D13' },
          { from: 'b15', board: 'uno', pin: 'GND' },
        ],
        check: ledChain('uno-board', 'D13'),
      },
      {
        id: 'run-blink',
        text: 'Press **Run**. The LED should flash on and off, once a second.',
        tip: 'Press **Run** and watch the LED for a second or two.',
        check: blinks(),
        play: [{ run: 1.4 }],
      },
    ],
    hints: {
      'needs-resistor': 'Add a **resistor** from the Parts drawer. 220 Ω is a good value.',
      'needs-led': 'Add an **LED** from the Parts drawer.',
      ...LED_HINTS,
    },
    deeper: {
      sockets:
        "The Uno-style board has sockets, not pins, along its edges. A jumper wire's pin pushes into a socket, so the board never sits in the breadboard itself. Pin 13 also drives the small LED marked L on the board, so it blinks in step with yours.",
    },
    template: {
      id: 'uno-blink',
      title: 'Uno-style board blink',
      summary: 'An Uno-style board blinks an LED on pin 13, once a second.',
      run: 'Press **Run**. The LED on the breadboard and the small LED on the board blink together.',
    },
  },
  {
    id: 'nano-push-to-light',
    title: 'Push to light on the Nano-style board',
    summary: 'A button tells the Nano-style board when to light an LED.',
    complete:
      'The board read the button and chose what to do. Inputs in, outputs out: that is the whole job of a microcontroller.',
    start: [{ id: 'nano', def: 'microcontroller', at: 'e30', program: PUSH_TO_LIGHT }],
    steps: [
      {
        id: 'add-led',
        text: 'The **Nano-style board** sits across the middle of the breadboard. Its Program is loaded. It lights pin 13 while pin 2 reads LOW.\n\nPut a **resistor** and an **LED** on the left of the breadboard, then wire them from pin **D13** to **GND**. Press **Hint** to see where.',
        add: [
          { id: 'r', def: 'resistor', at: 'e10' },
          { id: 'led', def: 'led', at: 'a14' },
        ],
        links: [
          { from: 'a10', to: 'a30' },
          { from: 'b15', to: 'a43' },
        ],
        check: ledChain('microcontroller', 'D13'),
      },
      {
        id: 'add-button',
        text: 'Add a **push button** on the right. Wire one side to pin **D2** and the other side to **GND**.',
        add: [{ id: 'button', def: 'push-button', at: 'e50' }],
        links: [
          { from: 'j40', to: 'j50' },
          { from: 'a52', to: 'b43' },
        ],
        check: any('button-not-wired', [
          all([
            sameNet('button-not-wired', pin('push-button', '1'), pin('microcontroller', 'D2')),
            sameNet('button-not-wired', pin('push-button', '2'), pin('microcontroller', 'GND')),
          ]),
          all([
            sameNet('button-not-wired', pin('push-button', '2'), pin('microcontroller', 'D2')),
            sameNet('button-not-wired', pin('push-button', '1'), pin('microcontroller', 'GND')),
          ]),
        ]),
      },
      {
        id: 'press',
        text: 'Press **Run**. Then press and hold the button. The LED should light while you hold it.',
        tip: 'Press **Run**, then click and hold the button for a moment.',
        check: lit(),
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.5 }],
      },
      {
        id: 'let-go',
        text: 'Now let go of the button. The LED should go dark.',
        tip: 'Let go of the button and watch the LED.',
        check: dark(),
        play: [{ stimulus: ['button', 'pressed', false] }, { run: 0.4 }],
      },
    ],
    hints: {
      ...LED_HINTS,
      'button-not-wired':
        'One side of the button must join **D2**, and the other side must join **GND**. The legs on each side are joined inside the button.',
      'led-dark': 'Hold the button down. If the LED stays dark, check the button joins D2 and GND.',
      'led-still-lit': 'Let go of the button. The LED should go out.',
    },
    deeper: {
      'pull-up':
        '`INPUT_PULLUP` turns on a resistor inside the chip that pulls pin 2 up to 5 V. So the pin reads HIGH on its own. The button joins it to GND, and then it reads LOW. That is why the Program lights the LED on LOW.',
    },
    template: {
      id: 'nano-push-to-light',
      title: 'Nano-style board push to light',
      summary: 'A Nano-style board lights an LED while a button is held down.',
      run: 'Press **Run**, then hold the button down. The LED lights while you hold it.',
    },
  },
  {
    id: 'knob-dimmer',
    title: 'Knob dimmer',
    summary: 'Turn a knob to set how bright an LED glows, with the NodeMCU-style board in charge.',
    complete:
      'The board read a voltage from the knob and turned it into a brightness. That is analog in, PWM out.',
    start: [
      {
        id: 'node',
        def: 'nodemcu-board',
        at: 'a30',
        program: KNOB_DIMMER,
        chips: KNOB_DIMMER_CHIPS,
      },
    ],
    steps: [
      {
        id: 'add-knob',
        text: 'The **NodeMCU-style board** runs at 3.3 V. Its Program reads pin **A0** and sets how brightly pin **D5** glows.\n\nAdd a **potentiometer** (the knob). Wire one end to **3V3**, the other end to **GND**, and the middle pin to **A0**.',
        add: [{ id: 'pot', def: 'potentiometer', at: 'c10' }],
        links: [
          { from: 'b10', to: 'b39' },
          { from: 'b11', to: 'b30' },
          { from: 'b12', to: 'b40' },
        ],
        check: knob('nodemcu-board', 'A0', '3V3', 'GND'),
      },
      {
        id: 'add-led',
        text: 'Now add a **resistor** and an **LED** on the lower half. Wire them from **D5** to **GND**.',
        add: [
          { id: 'r', def: 'resistor', at: 'f15' },
          { id: 'led', def: 'led', at: 'j19' },
        ],
        links: [
          { from: 'j37', to: 'j15' },
          { from: 'i20', to: 'j36' },
        ],
        check: ledChain('nodemcu-board', 'D5'),
      },
      {
        id: 'turn-up',
        text: 'Press **Run**. Select the potentiometer and turn **Wiper** all the way up. The LED glows at full brightness.',
        tip: 'Press **Run**, then turn the knob all the way up.',
        check: lit('turn-it-up'),
        play: [{ set: ['pot', 'wiper', 1] }, { run: 0.5 }],
      },
      {
        id: 'turn-down',
        text: 'Now turn it all the way down. The LED fades out.',
        tip: 'Turn the knob all the way down and watch the LED fade.',
        check: dark('turn-it-down'),
        play: [{ set: ['pot', 'wiper', 0] }, { run: 0.4 }],
      },
    ],
    hints: {
      'knob-not-wired':
        "The potentiometer's middle pin (the wiper) must join **A0**. Its two ends join **3V3** and **GND**, either way round.",
      ...LED_HINTS,
      'turn-it-up': 'Turn the knob all the way up while it runs.',
      'turn-it-down': 'Turn the knob all the way down while it runs.',
    },
    deeper: {
      pwm: 'A pin can only be on or off. To dim the LED, the board flicks pin D5 on and off hundreds of times a second. The more of each moment it is on, the brighter the LED looks. This is called PWM. `analogRead` gives 0 to 1023, and `analogWrite` takes 0 to 255, so the Program divides by 4.',
    },
    template: {
      id: 'knob-dimmer',
      title: 'Knob dimmer',
      summary: "A NodeMCU-style board reads a knob and sets an LED's brightness to match.",
      run: 'Press **Run**, then select the potentiometer and change **Wiper**. The LED brightens and dims as you turn it.',
    },
  },
  {
    id: 'servo-follows-knob',
    title: 'Servo follows the knob',
    summary: 'Make a servo arm point wherever a knob points, with the Pico-style board.',
    complete:
      'The arm follows your hand on the knob. Robot arms and camera mounts work just like this.',
    start: [
      { id: 'pico', def: 'pico-board', at: 'e30', program: SERVO_KNOB, chips: SERVO_KNOB_CHIPS },
    ],
    steps: [
      {
        id: 'add-knob',
        text: 'The **Pico-style board** runs at 3.3 V. Its Program reads the knob on **GP26** and turns a servo on **GP15** to match.\n\nAdd a **potentiometer**. Wire its ends to **3V3** and **GND**, and its middle pin to **GP26**.',
        add: [{ id: 'pot', def: 'potentiometer', at: 'c10' }],
        links: [
          { from: 'b10', to: 'f34' },
          { from: 'b11', to: 'f39' },
          { from: 'b12', to: 'f32' },
        ],
        check: knob('pico-board', 'GP26', '3V3', 'GND'),
      },
      {
        id: 'add-servo',
        text: 'Add a **servo** on the lower half. Wire its **V+** to **VBUS** (5 V from USB), its **GND** to a **GND** pin, and its signal wire to **GP15**.',
        add: [{ id: 'servo', def: 'servo', at: 'g58' }],
        links: [
          { from: 'f58', to: 'b47' },
          { from: 'i59', to: 'i30' },
          { from: 'f60', to: 'a49' },
        ],
        check: all([
          sameNet('servo-not-wired', pin('servo', 'signal'), pin('pico-board', 'GP15')),
          sameNet('servo-not-wired', pin('servo', 'vplus'), pin('pico-board', 'VBUS')),
          sameNet('servo-not-wired', pin('servo', 'gnd'), pin('pico-board', 'GND')),
        ]),
      },
      {
        id: 'run-it',
        text: 'Press **Run**. Then select the potentiometer and change **Wiper**. The servo arm swings to follow it.',
        tip: 'Press **Run**, then turn the knob and watch the arm.',
        check: toggles(
          { keepRunning: 'keep-running', neverOn: 'no-pulses', neverOff: 'no-pulses' },
          (band, reason, w) => netVoltage(reason, pin('servo', 'signal'), band, { window: w }),
          0.5,
          2.5,
          0.1,
        ),
        play: [{ run: 0.3 }, { set: ['pot', 'wiper', 0.9] }, { run: 0.3 }],
      },
    ],
    hints: {
      'knob-not-wired':
        "The potentiometer's middle pin must join **GP26**. Its two ends join **3V3** and **GND**, either way round.",
      'servo-not-wired':
        'The servo has three wires: **V+** to **VBUS**, **GND** to a **GND** pin, and its signal to **GP15**.',
      'keep-running': 'Keep it running for a little longer.',
      'no-pulses': 'No pulses reach the servo. Check its signal wire goes to GP15.',
    },
    deeper: {
      pulses:
        "A servo listens for a pulse every 20 ms. A 1 ms pulse turns it to one end, 2 ms to the other, and 1.5 ms to the middle. The `Servo` library makes these pulses for you. `map` turns the knob's 0 to 4095 into 0 to 180 degrees.",
    },
    template: {
      id: 'servo-follows-knob',
      title: 'Servo follows the knob',
      summary: 'A Pico-style board turns a servo to match a knob.',
      run: 'Press **Run**, then select the potentiometer and change **Wiper**. The servo arm follows.',
    },
  },
  {
    id: 'ultrasonic-parking-sensor',
    title: 'Parking sensor',
    summary:
      'Light a warning LED when something comes close, with an ultrasonic sensor and the Mega-style board.',
    complete:
      'The board timed an echo and worked out a distance. Cars, robots and tap-free taps all sense the world this way.',
    start: [
      { id: 'mega', def: 'mega-board', near: BEHIND, program: PARKING, chips: PARKING_CHIPS },
    ],
    steps: [
      {
        id: 'add-sensor',
        text: 'The **Mega-style board** sits behind the breadboard. Its Program sends a ping from pin 9 and times the echo on pin 10.\n\nAdd an **ultrasonic sensor**. Wire **VCC** to **5V**, **Trig** to **D9**, **Echo** to **D10** and **GND** to **GND**.',
        add: [{ id: 'sonar', def: 'ultrasonic-sensor', at: 'c10' }],
        links: [
          { from: 'b10', board: 'mega', pin: '5V' },
          { from: 'b11', board: 'mega', pin: 'D9' },
          { from: 'b12', board: 'mega', pin: 'D10' },
          { from: 'b13', board: 'mega', pin: 'GND' },
        ],
        check: all([
          sameNet('sensor-not-wired', pin('ultrasonic-sensor', 'trig'), pin('mega-board', 'D9')),
          sameNet('sensor-not-wired', pin('ultrasonic-sensor', 'echo'), pin('mega-board', 'D10')),
          sameNet('sensor-not-wired', pin('ultrasonic-sensor', 'vcc'), pin('mega-board', '5V')),
          sameNet('sensor-not-wired', pin('ultrasonic-sensor', 'gnd'), pin('mega-board', 'GND')),
        ]),
      },
      {
        id: 'add-led',
        text: 'Add a **resistor** and an **LED** on the lower half. Wire them from **D13** to **GND**.',
        add: [
          { id: 'r', def: 'resistor', at: 'f20' },
          { id: 'led', def: 'led', at: 'j24' },
        ],
        links: [
          { from: 'j20', board: 'mega', pin: 'D13' },
          { from: 'i25', board: 'mega', pin: 'GND_2' },
        ],
        check: ledChain('mega-board', 'D13'),
      },
      {
        id: 'come-close',
        text: 'Press **Run**. Select the sensor and bring the obstacle close: set **Obstacle distance** to 10 cm. The LED lights.',
        tip: 'Press **Run**, then move the obstacle close to the sensor.',
        check: lit('bring-it-close'),
        play: [{ stimulus: ['sonar', 'distance', 10] }, { run: 0.5 }],
      },
      {
        id: 'move-away',
        text: 'Now move it away, past 30 cm. The LED goes dark.',
        tip: 'Move the obstacle far from the sensor.',
        check: dark('move-it-away'),
        play: [{ stimulus: ['sonar', 'distance', 150] }, { run: 0.5 }],
      },
    ],
    hints: {
      'sensor-not-wired':
        'The sensor needs four wires: **VCC** to **5V**, **Trig** to **D9**, **Echo** to **D10**, and **GND** to **GND**.',
      ...LED_HINTS,
      'bring-it-close': 'Bring the obstacle closer than 30 cm while it runs.',
      'move-it-away': 'Move the obstacle further than 30 cm away.',
    },
    deeper: {
      echo: 'Sound travels about 343 metres a second. The ping goes out and back, so each centimetre away adds about 58 microseconds to the echo. That is why the Program divides by 58.',
    },
    template: {
      id: 'parking-sensor-board',
      title: 'Board parking sensor',
      summary:
        'A Mega-style board times an ultrasonic echo and lights an LED when something is close.',
      run: 'Press **Run**, then select the ultrasonic sensor and change **Obstacle distance**. Closer than 30 cm, the LED lights.',
    },
  },
  {
    id: 'blue-pill-night-light',
    title: 'Night light on the Blue Pill-style board',
    summary: 'A 3.3 V board reads a light sensor and switches an LED on when it gets dark.',
    complete:
      'Your night light decides for itself when to come on. Street lights use the same idea.',
    start: [
      {
        id: 'pill',
        def: 'blue-pill-board',
        at: 'e30',
        program: NIGHT_LIGHT,
        chips: NIGHT_LIGHT_CHIPS,
      },
    ],
    steps: [
      {
        id: 'add-sensor',
        text: 'The **Blue Pill-style board** runs at 3.3 V. Its Program reads pin **PA0** and lights pin **PB0** when the reading is low.\n\nMake a light sensor: put an **LDR** and a 10 kΩ **resistor** in a chain from **3V3** to **GND**, with the middle joined to **PA0**. Set the resistor to 10 kΩ.',
        add: [
          { id: 'ldr', def: 'ldr', at: 'e10' },
          { id: 'rs', def: 'resistor', at: 'a12', settings: { resistance: 10000 } },
        ],
        links: [
          { from: 'b10', to: 'f47' },
          { from: 'b12', to: 'f34' },
          { from: 'b16', to: 'f48' },
        ],
        play: [{ set: ['rs', 'resistance', 10000] }],
        check: all([
          sameNet('sensor-not-wired', pin('ldr', '2'), pin('blue-pill-board', 'PA0')),
          any('sensor-not-wired', [
            sameNet('sensor-not-wired', pin('ldr', '1'), pin('blue-pill-board', '3V3')),
            sameNet('sensor-not-wired', pin('ldr', '1'), pin('blue-pill-board', '3V3_2')),
          ]),
          sameNet('sensor-not-wired', pin('resistor', '2'), pin('blue-pill-board', 'GND')),
        ]),
      },
      {
        id: 'add-led',
        text: 'Add another **resistor** (220 Ω) and an **LED** on the lower half. Wire them from **PB0** to **GND**.',
        add: [
          { id: 'r', def: 'resistor', at: 'f20' },
          { id: 'led', def: 'led', at: 'j24' },
        ],
        links: [
          { from: 'j20', to: 'j42' },
          { from: 'i25', to: 'a48' },
        ],
        check: series(
          'led-not-wired',
          [{ kind: 'resistor', settings: { resistance: { max: 1000 } } }, 'led'],
          pin('blue-pill-board', 'PB0'),
          pin('blue-pill-board', 'GND'),
        ),
      },
      {
        id: 'make-it-dark',
        text: 'Press **Run**. Select the LDR and turn its **Light** right down, to 1 lux. The LED comes on.',
        tip: 'Press **Run**, then make it dark around the LDR.',
        check: lit('make-it-dark'),
        play: [{ stimulus: ['ldr', 'light', 1] }, { run: 0.4 }],
      },
      {
        id: 'make-it-bright',
        text: 'Now make it bright again, 1000 lux or more. The LED goes out.',
        tip: 'Turn the light back up.',
        check: dark('make-it-bright'),
        play: [{ stimulus: ['ldr', 'light', 1000] }, { run: 0.4 }],
      },
    ],
    hints: {
      'sensor-not-wired':
        'The LDR and the 10 kΩ resistor make a chain from **3V3** to **GND**. The point between them joins **PA0**.',
      ...LED_HINTS,
      'make-it-dark': 'Turn the light on the LDR right down while it runs.',
      'make-it-bright': 'Turn the light on the LDR back up.',
    },
    deeper: {
      divider:
        "In the dark, the LDR's resistance rises, so more of the 3.3 V is lost across it and PA0 falls. The board reads 0 to 4095 here, because its converter has 12 bits. Below 1500 counts as dark.",
    },
    template: {
      id: 'blue-pill-night-light',
      title: 'Blue Pill-style night light',
      summary: 'A Blue Pill-style board lights an LED when its light sensor reads dark.',
      run: 'Press **Run**, then select the LDR and turn **Light** down. When it gets dark, the LED comes on.',
    },
  },
  {
    id: 'two-boards-talking',
    title: 'Two boards talking',
    summary: 'One board sends messages down a wire, and another board acts on them.',
    complete:
      'Two boards just had a conversation down one wire. This is serial: one bit after another, at an agreed speed.',
    start: [
      { id: 'uno', def: 'uno-board', near: BEHIND, program: SENDER },
      { id: 'nano', def: 'microcontroller', at: 'e30', program: listener(13) },
    ],
    steps: [
      {
        id: 'add-led',
        text: "Two boards are ready. The **Uno-style board** sends the character 1, waits half a second, then sends 0. The **Nano-style board** listens, and turns pin 13 on for 1 and off for 0. Select each board to read its Program.\n\nFirst give the listener an LED. Add a **resistor** and an **LED**, wired from the Nano's **D13** to **GND**.",
        add: [
          { id: 'r', def: 'resistor', at: 'e10' },
          { id: 'led', def: 'led', at: 'a14' },
        ],
        links: [
          { from: 'a10', to: 'a30' },
          { from: 'b15', to: 'a43' },
        ],
        check: ledChain('microcontroller', 'D13'),
      },
      {
        id: 'link-boards',
        text: 'Now join the boards. A wire goes from the sender\'s **TX** pin (D1, "transmit") to the listener\'s **RX** pin (D0, "receive"). A second wire joins their **GND** pins, so both boards agree on what 0 V is.',
        links: [
          { from: 'j43', board: 'uno', pin: 'D1' },
          { from: 'j41', board: 'uno', pin: 'GND' },
        ],
        check: all([
          sameNet('boards-not-linked', pin('uno-board', 'D1'), pin('microcontroller', 'D0')),
          sameNet('no-common-ground', pin('uno-board', 'GND'), pin('microcontroller', 'GND')),
        ]),
      },
      {
        id: 'run-it',
        text: 'Press **Run**. Every half second a message crosses the wire, and the LED turns on or off.',
        tip: 'Press **Run** and watch the LED on the breadboard.',
        check: blinks(),
        play: [{ run: 1.4 }],
      },
    ],
    hints: {
      ...LED_HINTS,
      'boards-not-linked':
        "Join the Uno-style board's **D1** (TX) to the Nano-style board's **D0** (RX). TX always goes to RX.",
      'no-common-ground': 'Join a **GND** pin of one board to a **GND** pin of the other.',
      'led-never-on':
        'The LED never lit. Check TX goes to RX, not TX to TX, and that the grounds are joined.',
    },
    deeper: {
      bits: 'At 9600 baud, each bit lasts about 104 microseconds. Each character is sent as a start bit (low), 8 data bits, then a stop bit (high). Both boards must use the same speed, set by `Serial.begin(9600)`, or the listener reads nonsense.',
    },
    template: {
      id: 'two-boards-talking',
      title: 'Two boards talking',
      summary:
        'An Uno-style board sends 1 and 0 over serial; a Nano-style board turns an LED on and off to match.',
      run: 'Press **Run**. Every half second a character crosses the wire and the LED changes.',
    },
  },
  {
    id: 'five-volts-meets-three',
    title: '5 V meets 3.3 V',
    summary: 'Let a 5 V board talk to a 3.3 V board safely, through a level shifter.',
    complete:
      'The message got through, and the 3.3 V board is unharmed. Whenever 5 V and 3.3 V parts meet, a level shifter keeps the peace.',
    start: [
      { id: 'uno', def: 'uno-board', near: BEHIND, program: SENDER },
      { id: 'esp', def: 'esp32-board', at: 'a30', program: listener(4) },
    ],
    steps: [
      {
        id: 'add-shifter',
        text: "The **Uno-style board** sends 1 and 0 at 5 V. The **ESP32 DevKit-style board** listens, but its pins only take 3.3 V: 5 V would damage them.\n\nAdd a **level shifter** across the middle of the breadboard. On its **HV** side, wire **HV** to the Uno's **5V**, **GND** to its **GND**, and **HV1** to its **D1** (TX).",
        add: [{ id: 'shifter', def: 'level-shifter', at: 'e10' }],
        links: [
          { from: 'a12', board: 'uno', pin: '5V' },
          { from: 'a13', board: 'uno', pin: 'GND' },
          { from: 'a10', board: 'uno', pin: 'D1' },
        ],
        check: all([
          sameNet('high-side', pin('level-shifter', 'hv'), pin('uno-board', '5V')),
          sameNet('high-side', pin('level-shifter', 'gnd2'), pin('uno-board', 'GND')),
          sameNet('high-side', pin('level-shifter', 'hv1'), pin('uno-board', 'D1')),
        ]),
      },
      {
        id: 'low-side',
        text: "Now the **LV** side. Wire **LV** to the ESP32's **3V3**, the shifter's other **GND** to the ESP32's **GND**, and **LV1** to its **RX0**.",
        links: [
          { from: 'j12', to: 'j44' },
          { from: 'j13', to: 'j43' },
          { from: 'j10', to: 'j33' },
        ],
        check: all([
          sameNet('low-side', pin('level-shifter', 'lv'), pin('esp32-board', '3V3')),
          sameNet('low-side', pin('level-shifter', 'gnd'), pin('esp32-board', 'GND')),
          sameNet('low-side', pin('level-shifter', 'lv1'), pin('esp32-board', 'RX0')),
        ]),
      },
      {
        id: 'add-led',
        text: "Give the listener an LED: a **resistor** and an **LED** from the ESP32's **D4** to **GND**.",
        add: [
          { id: 'r', def: 'resistor', at: 'f50' },
          { id: 'led', def: 'led', at: 'j54' },
        ],
        links: [
          { from: 'j40', to: 'j50' },
          { from: 'i55', to: 'b42' },
        ],
        check: ledChain('esp32-board', 'D4'),
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The messages cross from 5 V to 3.3 V, and the LED blinks in time.',
        tip: 'Press **Run** and watch the LED.',
        check: all([blinks(), not('board-damaged', damaged('board-damaged', 'esp32-board'))]),
        play: [{ run: 1.4 }],
      },
    ],
    hints: {
      'high-side':
        'On the **HV** side: **HV** to **5V**, **GND** to **GND**, and **HV1** to **D1** of the Uno-style board.',
      'low-side':
        'On the **LV** side: **LV** to **3V3**, the other **GND** to **GND**, and **LV1** to **RX0** of the ESP32 DevKit-style board.',
      ...LED_HINTS,
      'board-damaged':
        "A 3.3 V pin was damaged. Make sure the Uno-style board's TX only reaches the ESP32 through the level shifter. Press **Reset** to try again.",
    },
    deeper: {
      'one-transistor':
        'Each channel is one small MOSFET with a pull-up resistor on each side. When the 5 V side pulls low, the MOSFET pulls the 3.3 V side low too. When it lets go, each pull-up lifts its own side to its own voltage. So 5 V never reaches the 3.3 V pin.',
    },
    template: {
      id: 'five-volts-meets-three',
      title: '5 V meets 3.3 V',
      summary: 'An Uno-style board talks to an ESP32 DevKit-style board through a level shifter.',
      run: 'Press **Run**. The LED on the ESP32 side blinks as each message arrives.',
    },
  },
  {
    id: 'pico-weather-screen',
    title: 'A Pico weather screen in Python',
    summary:
      'Build a small weather screen: a Python Program on the Pico-style board reads a DHT22 and draws it on an OLED screen.',
    complete:
      'Your weather screen works. A sensor, a screen and a few lines of Python: that is how a home thermostat shows you the room.',
    start: [
      { id: 'pico', def: 'pico-board', at: 'e30', program: PICO_WEATHER, language: 'python' },
    ],
    steps: [
      {
        id: 'add-sensor',
        text: 'The **Pico-style board** has a **Python** Program loaded. Select the board to read it. Every two seconds it asks a **DHT22** for the temperature and the humidity (how damp the air is), then draws them on a screen.\n\nFirst add the **DHT22**. Wire its **VCC** to **3V3**, its **DATA** to **GP15** and its **GND** to **GND**.',
        add: [{ id: 'dht', def: 'dht22', at: 'a10' }],
        links: [
          { from: 'b10', to: 'f34' },
          { from: 'b11', to: 'a49' },
          { from: 'b13', to: 'a32' },
        ],
        check: all([
          sameNet('sensor-not-wired', pin('dht22', 'vcc'), pin('pico-board', '3V3')),
          sameNet('sensor-not-wired', pin('dht22', 'data'), pin('pico-board', 'GP15')),
          sameNet('sensor-not-wired', pin('dht22', 'gnd'), pin('pico-board', 'GND')),
        ]),
      },
      {
        id: 'add-screen',
        text: 'Now add the **OLED screen**. It talks over **I2C**: two wires, **SDA** for data and **SCL** for the clock. Wire **GND** to **GND**, **VCC** to **3V3**, **SCL** to **GP5** and **SDA** to **GP4**.',
        add: [{ id: 'screen', def: 'oled-screen', at: 'a20' }],
        links: [
          { from: 'b20', to: 'a37' },
          { from: 'b21', to: 'g34' },
          { from: 'b22', to: 'a36' },
          { from: 'b23', to: 'a35' },
        ],
        check: all([
          sameNet('screen-not-wired', pin('oled-screen', 'gnd'), pin('pico-board', 'GND')),
          sameNet('screen-not-wired', pin('oled-screen', 'vcc'), pin('pico-board', '3V3')),
          sameNet('screen-not-wired', pin('oled-screen', 'scl'), pin('pico-board', 'GP5')),
          sameNet('screen-not-wired', pin('oled-screen', 'sda'), pin('pico-board', 'GP4')),
        ]),
      },
      {
        id: 'run-it',
        text: 'Press **Run**. After a moment the screen shows the temperature and the humidity. Select the DHT22 and change its **Temperature**: the screen follows two seconds later.',
        tip: 'Press **Run** and watch the OLED screen.',
        check: screenShows('screen-blank', 'Temp 20.0 C', 'oled-screen'),
        play: [{ run: 1 }],
      },
    ],
    hints: {
      'sensor-not-wired':
        'The DHT22 has three wires to join: **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**. Its third pin stays empty.',
      'screen-not-wired':
        'The screen needs four wires: **GND** to **GND**, **VCC** to **3V3**, **SCL** to **GP5** and **SDA** to **GP4**. Check SDA and SCL are not swapped.',
      'screen-blank':
        'The screen shows no reading yet. Keep it running for a moment. If it stays blank, read the error under the code: it names the line that failed.',
    },
    deeper: {
      'one-wire':
        'The DHT22 sends its whole reading down one DATA wire: 40 bits, made of short and long pulses. `sensor.measure()` asks for a reading and decodes the pulses. The sensor needs about two seconds between readings, so the Program sleeps for two seconds.',
      i2c: 'I2C lets many Components share the same two wires. Each one has an address, and the screen answers to 0x3C. The Program never names it: `SSD1306_I2C` uses 0x3C unless you give it another.',
    },
    template: {
      id: 'pico-weather-screen',
      title: 'Pico weather screen',
      summary:
        'A Pico-style board runs a Python Program that reads a DHT22 and shows its reading on an OLED screen.',
      run: 'Press **Run** and watch the screen. Select the DHT22 and change **Temperature** or **Humidity**: the screen follows.',
    },
  },
  {
    id: 'wifi-weather-node',
    title: 'A Wi-Fi weather node',
    summary:
      'Send temperature readings over pretend Wi-Fi from the NodeMCU-style board, and watch them arrive in the Network monitor.',
    complete:
      'Your weather node is online. Its readings travel over Wi-Fi to a server, like a smart home sensor. Nothing left your browser: the network is pretend.',
    start: [{ id: 'node', def: 'nodemcu-board', at: 'a30', program: WEATHER_NODE }],
    steps: [
      {
        id: 'add-sensor',
        text: 'The **NodeMCU-style board** has Wi-Fi built in. Its Program joins a pretend network, then sends the temperature to a server every two seconds. Select the board to read it.\n\nAdd a **DHT22**. Wire its **VCC** to **3V3**, its **DATA** to **D2** and its **GND** to **GND**.',
        add: [{ id: 'dht', def: 'dht22', at: 'a10' }],
        links: [
          { from: 'b10', to: 'b40' },
          { from: 'b11', to: 'j32' },
          { from: 'b13', to: 'b39' },
        ],
        check: all([
          sameNet('sensor-not-wired', pin('dht22', 'vcc'), pin('nodemcu-board', '3V3')),
          sameNet('sensor-not-wired', pin('dht22', 'data'), pin('nodemcu-board', 'D2')),
          sameNet('sensor-not-wired', pin('dht22', 'gnd'), pin('nodemcu-board', 'GND')),
        ]),
      },
      {
        id: 'run-it',
        text: 'Press **Run** and open the **Network monitor**. The board joins the network, then each reading shows up as a **POST** to **/weather**, with the temperature in it.',
        tip: 'Press **Run**, then open the **Network monitor** to see what the board sends.',
        check: networkPosted('nothing-sent', '/weather'),
        play: [{ run: 3 }],
      },
      {
        id: 'warm-it',
        text: 'Now warm the room. Select the **DHT22** and set its **Temperature** to **30**. The next POST carries **t=30.0**.',
        tip: 'Select the DHT22 and set **Temperature** to **30** while it runs.',
        check: networkPosted('not-warmer', '/weather', 't=30.0'),
        play: [{ stimulus: ['dht', 'temperature', 30] }, { run: 2.5 }],
      },
    ],
    hints: {
      'sensor-not-wired':
        'The DHT22 needs three wires: **VCC** to **3V3**, **DATA** to **D2** and **GND** to **GND**. Leave its third pin empty.',
      'nothing-sent':
        'Nothing has reached the server yet. Keep it running: joining the network takes a moment. Open the **Serial monitor** to see what the board says.',
      'not-warmer': 'Set the DHT22 **Temperature** to exactly **30**, then wait for the next POST.',
    },
    deeper: {
      post: 'A POST sends data to a server. Here the body is `t=` and the temperature, and the server answers with a code: 200 means it was stored. A real weather node would send to a server on the internet. Sparkbench keeps it all inside your browser.',
    },
    template: {
      id: 'wifi-weather-node',
      title: 'Wi-Fi weather node',
      summary:
        'A NodeMCU-style board reads a DHT22. Every two seconds it sends the temperature over pretend Wi-Fi.',
      run: 'Press **Run** and open the **Network monitor**. Change the DHT22 **Temperature**: the next POST carries the new value.',
    },
  },
  {
    id: 'pi-and-mega-robot',
    title: 'A Pi-and-Mega robot: brain and muscle',
    summary:
      'Let a Pi-style computer decide and a Mega-style board act: serial commands from the Pi make two motors turn.',
    complete:
      'The brain thinks and the muscle moves. Many robots split the work like this: a computer decides, and a microcontroller board drives the motors.',
    start: [
      { id: 'pi', def: 'pi-board', near: { x: -110, z: -95 }, program: PI_BRAIN },
      { id: 'mega', def: 'mega-board', near: { x: 40, z: -95 }, program: MEGA_MUSCLE },
    ],
    steps: [
      {
        id: 'add-driver',
        text: "Two boards wait on the Bench. The **Pi-style computer** is the brain: its Python Program sends the letter F (forward), then S (stop). The **Mega-style board** is the muscle: its Program turns each letter into motor moves. Select each one to read it.\n\nMotors need more current than a board pin can give, so add an **L298N-style motor driver** and a **battery** for the motors. Wire the battery **+** to the driver's **12V**, its **−** to the driver's **GND**, and join that **GND** to the Mega's **GND**.",
        add: [
          { id: 'driver', def: 'l298n-driver', at: 'e10' },
          { id: 'battery', def: 'battery', at: 'j5', rotation: 90 },
        ],
        links: [
          { from: 'f5', to: 'd12' },
          { from: 'f6', to: 'c13' },
          { from: 'b13', board: 'mega', pin: 'GND' },
        ],
        check: all([
          sameNet('driver-not-powered', pin('l298n-driver', 'vs'), pin('battery', 'positive')),
          sameNet('driver-not-powered', pin('l298n-driver', 'gnd'), pin('battery', 'negative')),
          sameNet('no-common-ground', pin('l298n-driver', 'gnd'), pin('mega-board', 'GND')),
        ]),
      },
      {
        id: 'control-wires',
        text: "Now the control wires. Join the Mega's **D8** to the driver's **IN1**, **D9** to **IN2**, **D10** to **IN3** and **D11** to **IN4**.",
        links: [
          { from: 'a16', board: 'mega', pin: 'D8' },
          { from: 'a17', board: 'mega', pin: 'D9' },
          { from: 'a18', board: 'mega', pin: 'D10' },
          { from: 'a19', board: 'mega', pin: 'D11' },
        ],
        check: all([
          sameNet('control-not-wired', pin('l298n-driver', 'in1'), pin('mega-board', 'D8')),
          sameNet('control-not-wired', pin('l298n-driver', 'in2'), pin('mega-board', 'D9')),
          sameNet('control-not-wired', pin('l298n-driver', 'in3'), pin('mega-board', 'D10')),
          sameNet('control-not-wired', pin('l298n-driver', 'in4'), pin('mega-board', 'D11')),
        ]),
      },
      {
        id: 'add-motors',
        text: "Add two **DC motors**, one for each wheel. Wire the left motor to the driver's **OUT1** and **OUT2**, and the right motor to **OUT3** and **OUT4**.",
        add: [
          { id: 'left', def: 'dc-motor', at: 'a30' },
          { id: 'right', def: 'dc-motor', at: 'a40' },
        ],
        links: [
          { from: 'a10', to: 'b30' },
          { from: 'a11', to: 'b33' },
          { from: 'a21', to: 'b40' },
          { from: 'a22', to: 'b43' },
        ],
        check: all([
          sameNet('motors-not-wired', pin('l298n-driver', 'out1'), pin('dc-motor', 'positive')),
          sameNet('motors-not-wired', pin('l298n-driver', 'out2'), pin('dc-motor', 'negative')),
          sameNet('motors-not-wired', pin('l298n-driver', 'out3'), pin('dc-motor', 'positive')),
          sameNet('motors-not-wired', pin('l298n-driver', 'out4'), pin('dc-motor', 'negative')),
        ]),
      },
      {
        id: 'usb-link',
        text: "Last, join the brain to the muscle. A wire from the Pi's **USB** pin to the Mega's **USB** pin is a USB link: it carries the commands, and it powers the Mega too. Here both wires meet in one column of the breadboard.",
        links: [
          { from: 'j55', board: 'pi', pin: 'USB' },
          { from: 'i55', board: 'mega', pin: 'USB' },
        ],
        check: sameNet('boards-not-linked', pin('pi-board', 'USB'), pin('mega-board', 'USB')),
      },
      {
        id: 'run-it',
        text: "Press **Run**. The Pi starts up, then sends F: both motors turn. Two seconds later it sends S, and they stop. Open the Mega's **Serial monitor** to see each command arrive.",
        tip: 'Press **Run**, wait for the Pi to start, and watch the motors.',
        check: all([
          serialContains('no-commands', 'Forward', 'mega-board'),
          current('motors-still', 'dc-motor', { min: 0.02 }, { settle: 0.05, window: 0.2 }),
        ]),
        play: [{ run: 2.3 }],
      },
    ],
    hints: {
      'driver-not-powered':
        "Join the battery **+** to the driver's **12V**, and the battery **−** to the driver's **GND**.",
      'no-common-ground':
        "Join the driver's **GND** to a **GND** pin on the Mega-style board, so both agree on 0 V.",
      'control-not-wired':
        "Join the Mega's **D8**, **D9**, **D10** and **D11** to the driver's **IN1**, **IN2**, **IN3** and **IN4**, in that order.",
      'motors-not-wired':
        "Each motor joins two outputs: the left one **OUT1** and **OUT2**, the right one **OUT3** and **OUT4**. The motor's **+** goes to the first of each pair.",
      'boards-not-linked':
        "Join the Pi's **USB** pin and the Mega's **USB** pin, through the same breadboard column or with one wire.",
      'no-commands':
        'No command reached the Mega yet. Keep it running: the Pi takes a moment to start. Check the USB link joins the two **USB** pins.',
      'motors-still':
        'The command arrived, but the motors did not turn. Check the battery reaches the driver, and the control wires go to IN1 to IN4.',
    },
    deeper: {
      'why-two':
        'A computer like the Pi is good at deciding: it can run big Programs, see with a camera or talk to the internet. But it can stop for a moment to do other jobs. A microcontroller board does one small job, always on time. So the Pi decides, and the Mega keeps the motors moving.',
      'h-bridge':
        'Each half of the driver is an H-bridge: four switches round a motor. IN1 high and IN2 low turn it one way. Swap them and it turns the other way. Both low, and it stops.',
    },
    template: {
      id: 'pi-and-mega-robot',
      title: 'Pi-and-Mega robot',
      summary:
        'A Pi-style computer sends F and S over a USB link; a Mega-style board drives two motors through an L298N-style driver.',
      run: "Press **Run**. Once the Pi starts, the motors turn for two seconds and stop for one. Open the Mega's **Serial monitor** to see each command.",
    },
  },
  {
    id: 'sort-the-sweets',
    title: 'Sort the sweets by colour',
    summary:
      'A sweet factory mixes red, green, blue and yellow sweets. Build the sorting machine: a colour sensor reads each sweet, and a servo turns the chute to its bin.',
    complete:
      'Your sorting machine works. Real factories sort sweets, coffee beans and recycling the same way: a colour sensor looks, and a motor sends each one to the right place.',
    start: [{ id: 'uno', def: 'uno-board', near: BEHIND, program: SWEET_SORTER }],
    steps: [
      {
        id: 'add-sensor',
        text: 'Sweets roll onto a tray, one at a time. The **Uno-style board** has the sorting Program loaded: select it to read it.\n\nFirst give the machine an eye. Add a **TCS34725 colour sensor** to the breadboard. Wire its **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.',
        add: [{ id: 'sensor', def: 'tcs34725', at: 'a10' }],
        links: [
          { from: 'b10', board: 'uno', pin: '5V' },
          { from: 'b11', board: 'uno', pin: 'GND' },
          { from: 'b13', board: 'uno', pin: 'A5' },
          { from: 'b14', board: 'uno', pin: 'A4' },
        ],
        check: all([
          sameNet('sensor-not-wired', pin('tcs34725', 'vin'), pin('uno-board', '5V')),
          sameNet('sensor-not-wired', pin('tcs34725', 'gnd'), pin('uno-board', 'GND')),
          sameNet('sensor-not-wired', pin('tcs34725', 'scl'), pin('uno-board', 'A5')),
          sameNet('sensor-not-wired', pin('tcs34725', 'sda'), pin('uno-board', 'A4')),
        ]),
      },
      {
        id: 'add-chute',
        text: "Now the chute. Add a **servo** on the lower half: it turns the chute to the bin for each colour. Wire its **V+** to the sensor's **VIN** column, its **GND** to the sensor's **GND** column, and its signal wire to **D9**.",
        add: [{ id: 'chute', def: 'servo', at: 'g30' }],
        links: [
          { from: 'h30', to: 'c11' },
          { from: 'h31', to: 'c10' },
          { from: 'h32', board: 'uno', pin: 'D9' },
        ],
        check: all([
          sameNet('chute-not-wired', pin('servo', 'signal'), pin('uno-board', 'D9')),
          sameNet('chute-not-wired', pin('servo', 'vplus'), pin('uno-board', '5V')),
          sameNet('chute-not-wired', pin('servo', 'gnd'), pin('uno-board', 'GND')),
        ]),
      },
      {
        id: 'red-sweet',
        text: 'Press **Run** and open the **Serial monitor**. The tray is empty. Now drop in a red sweet: select the colour sensor and press **Red**. The board names it and turns the chute to the red bin.',
        tip: 'Press **Run**, select the colour sensor and press **Red**.',
        check: serialContains('not-red', 'A red sweet'),
        play: [
          { run: 0.3 },
          { stimulus: ['sensor', 'colour', { r: 0xd3, g: 0x2f, b: 0x2f, brightness: 0.3 }] },
          { run: 0.6 },
        ],
      },
      {
        id: 'more-sweets',
        text: 'Next comes a yellow sweet, then a green one. Press **Yellow**, wait for the chute to turn, then press **Green**.',
        tip: 'Select the colour sensor and press **Yellow**, then **Green**.',
        check: all([
          serialContains('not-yellow', 'A yellow sweet'),
          serialContains('not-green', 'A green sweet'),
        ]),
        play: [
          { stimulus: ['sensor', 'colour', { r: 0xf5, g: 0xd9, b: 0x0a, brightness: 0.3 }] },
          { run: 0.9 },
          { stimulus: ['sensor', 'colour', { r: 0x2e, g: 0x9e, b: 0x44, brightness: 0.3 }] },
          { run: 1.2 },
        ],
      },
    ],
    hints: {
      'sensor-not-wired':
        'The colour sensor needs four wires: **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Check SDA and SCL are not swapped.',
      'chute-not-wired':
        "The servo's **V+** must share 5 V with the sensor's **VIN**, its **GND** must reach **GND**, and its signal wire must go to **D9**.",
      'not-red':
        'Keep it running, select the colour sensor and press **Red**. If the Serial monitor says there is no colour sensor, check its four wires.',
      'not-yellow': 'Select the colour sensor and press **Yellow**, and keep it running.',
      'not-green': 'Now press **Green** and keep it running.',
    },
    deeper: {
      'colour-share':
        'The sensor counts red, green and blue light. The Program adds them up and asks which colour is most of the total. A red sweet sends back mostly red light. A yellow one sends back red and green but hardly any blue.',
      'white-led':
        'A white LED on the sensor lights the sweet, so it reads the same in a dark factory. Hold the LED pin low and the LED goes out: then only the room light shows the colour.',
    },
    template: {
      id: 'sort-the-sweets',
      title: 'Sweet sorter',
      summary:
        'An Uno-style board reads each sweet with a TCS34725 colour sensor and turns a servo chute to the bin for red, yellow, green or blue.',
      run: 'Press **Run** and open the **Serial monitor**. Select the colour sensor and press **Red**, **Yellow**, **Green** or **Blue**: the board names the sweet and the chute turns.',
    },
  },
  {
    id: 'keypad-lock',
    title: 'Keypad lock with a servo latch',
    summary:
      'Build a door lock: type a secret code on a keypad, and a servo slides the latch open.',
    complete:
      'The right code opened the latch, and the wrong one did not. Door locks, safes and alarm panels all work like this.',
    start: [{ id: 'nano', def: 'microcontroller', at: 'e30', program: KEYPAD_LOCK }],
    steps: [
      {
        id: 'add-keypad',
        text: 'The **Nano-style board** sits across the middle of the breadboard. Its Program is a lock: the secret code is **2580**.\n\nPut a **3×4 membrane keypad** on the Bench in front of the breadboard. Wire its rows **R1** to **R4** to pins **D9**, **D8**, **D7** and **D6**. Wire its columns **C1** to **C3** to pins **D5**, **D4** and **D3**.',
        add: [{ id: 'pad', def: 'keypad-3x4', near: { x: 40, z: 95 } }],
        links: [
          { from: 'j33', board: 'pad', pin: 'r1' },
          { from: 'j34', board: 'pad', pin: 'r2' },
          { from: 'j35', board: 'pad', pin: 'r3' },
          { from: 'j36', board: 'pad', pin: 'r4' },
          { from: 'j37', board: 'pad', pin: 'c1' },
          { from: 'j38', board: 'pad', pin: 'c2' },
          { from: 'j39', board: 'pad', pin: 'c3' },
        ],
        check: all([
          sameNet('keypad-rows', pin('keypad-3x4', 'r1'), pin('microcontroller', 'D9')),
          sameNet('keypad-rows', pin('keypad-3x4', 'r2'), pin('microcontroller', 'D8')),
          sameNet('keypad-rows', pin('keypad-3x4', 'r3'), pin('microcontroller', 'D7')),
          sameNet('keypad-rows', pin('keypad-3x4', 'r4'), pin('microcontroller', 'D6')),
          sameNet('keypad-columns', pin('keypad-3x4', 'c1'), pin('microcontroller', 'D5')),
          sameNet('keypad-columns', pin('keypad-3x4', 'c2'), pin('microcontroller', 'D4')),
          sameNet('keypad-columns', pin('keypad-3x4', 'c3'), pin('microcontroller', 'D3')),
        ]),
      },
      {
        id: 'add-servo',
        text: 'The latch is a **servo**. Add one on the right of the breadboard. Wire its **GND** to **GND**, its **V+** to **5V**, and its signal to pin **D10**.',
        add: [{ id: 'servo', def: 'servo', at: 'g55' }],
        links: [
          { from: 'f55', to: 'a43' },
          { from: 'f56', to: 'a41' },
          { from: 'f57', to: 'i32' },
        ],
        check: all([
          sameNet('servo-not-wired', pin('servo', 'signal'), pin('microcontroller', 'D10')),
          sameNet('servo-not-wired', pin('servo', 'vplus'), pin('microcontroller', '5V')),
          sameNet('servo-not-wired', pin('servo', 'gnd'), pin('microcontroller', 'GND')),
        ]),
      },
      {
        id: 'wrong-code',
        text: 'Press **Run** and open the **Serial monitor**. Try a wrong code first: press **1**, then **#**. The lock says no, and the latch stays shut.',
        tip: 'Press **Run**, then press 1 and # on the keypad.',
        check: serialContains('no-answer', 'Wrong code.', 'microcontroller'),
        play: [{ run: 0.2 }, ...tap('pad', 'key1', 'keyHash')],
      },
      {
        id: 'right-code',
        text: 'Now type the secret code, **2580**, and press **#**. The servo swings round to open the latch.',
        tip: 'Press 2, 5, 8, 0 and then #.',
        check: serialContains('not-open', 'Open!', 'microcontroller'),
        play: tap('pad', 'key2', 'key5', 'key8', 'key0', 'keyHash'),
      },
    ],
    hints: {
      'keypad-rows':
        "The keypad's first four lines are its rows: **R1** to **D9**, **R2** to **D8**, **R3** to **D7** and **R4** to **D6**.",
      'keypad-columns':
        'The last three lines are its columns: **C1** to **D5**, **C2** to **D4** and **C3** to **D3**.',
      'servo-not-wired':
        'The servo has three wires: **GND** to **GND**, **V+** to **5V**, and its signal to **D10**.',
      'no-answer':
        'Press **1** and then **#**, one key at a time. If nothing is printed, check the keypad wires go to the right pins, in order.',
      'not-open':
        'Type **2**, **5**, **8**, **0** and then **#**. Press **\\*** first to start again.',
    },
    deeper: {
      scanning:
        'A keypad has no chip inside. Each key joins a row line to a column line. The Keypad library pulls one column LOW at a time, then looks for a row that reads LOW too. Where they meet is the pressed key. It checks every column many times a second.',
      ghosting:
        'Hold three keys at three corners of a square, and the fourth corner looks pressed too. The current finds a path round the other three keys. That is called ghosting. Better keypads put a diode on each key to stop it.',
    },
    template: {
      id: 'keypad-lock',
      title: 'Keypad lock',
      summary:
        'A Nano-style board reads a code from a 3×4 keypad and turns a servo to open a latch.',
      run: 'Press **Run** and open the **Serial monitor**. Type 2580 on the keypad and press #: the servo opens the latch. Press * to lock it again.',
    },
  },
  {
    id: 'kitchen-scale-with-tare',
    title: 'Kitchen scale with tare',
    summary:
      'Build a kitchen scale: a load cell, an HX711 and the Uno-style board, with a button that sets the scale back to 0 g.',
    complete:
      'Your scale weighs and tares. Put a bowl on, press tare, and it weighs only what you add. Shop scales and kitchen scales work just like this.',
    start: [{ id: 'uno', def: 'uno-board', near: BEHIND, program: KITCHEN_SCALE }],
    steps: [
      {
        id: 'add-amp',
        text: 'The **Uno-style board** has a Program loaded. Select the board to read it. It reads an **HX711**, a chip made to measure a load cell.\n\nPut the **HX711** across the middle of the breadboard. Wire **GND** to **GND**, **DT** to **D3**, **SCK** to **D2** and **VCC** to **5V**.',
        add: [{ id: 'amp', def: 'hx711-module', at: 'e10' }],
        links: [
          { from: 'a10', board: 'uno', pin: 'GND' },
          { from: 'a11', board: 'uno', pin: 'D3' },
          { from: 'a12', board: 'uno', pin: 'D2' },
          { from: 'a13', board: 'uno', pin: '5V' },
        ],
        check: all([
          sameNet('amp-not-wired', pin('hx711-module', 'gnd'), pin('uno-board', 'GND')),
          sameNet('amp-not-wired', pin('hx711-module', 'dt'), pin('uno-board', 'D3')),
          sameNet('amp-not-wired', pin('hx711-module', 'sck'), pin('uno-board', 'D2')),
          sameNet('amp-not-wired', pin('hx711-module', 'vcc'), pin('uno-board', '5V')),
        ]),
      },
      {
        id: 'add-cell',
        text: 'Now add the **load cell**. It stands on the Bench. Join its four wires to the HX711: **E+** to **E+**, **E−** to **E−**, **A−** to **A−** and **A+** to **A+**.',
        add: [{ id: 'cell', def: 'load-cell', near: { x: 90, z: -40 } }],
        links: [
          { from: 'j9', board: 'cell', pin: 'ep' },
          { from: 'j10', board: 'cell', pin: 'em' },
          { from: 'j11', board: 'cell', pin: 'am' },
          { from: 'j12', board: 'cell', pin: 'ap' },
        ],
        check: all([
          sameNet('cell-not-wired', pin('load-cell', 'ep'), pin('hx711-module', 'ep')),
          sameNet('cell-not-wired', pin('load-cell', 'em'), pin('hx711-module', 'em')),
          sameNet('cell-not-wired', pin('load-cell', 'am'), pin('hx711-module', 'am')),
          sameNet('cell-not-wired', pin('load-cell', 'ap'), pin('hx711-module', 'ap')),
        ]),
      },
      {
        id: 'weigh',
        text: 'Press **Run** and open the **Serial monitor**. The scale says **0 g**. Select the load cell and set its **Weight** to **500** g: the scale reads **500 g**.',
        tip: 'Press **Run**, then set the load cell **Weight** to 500.',
        check: serialContains('no-weight', '500 g'),
        play: [{ run: 2 }, { stimulus: ['cell', 'weight', 500] }, { run: 1.5 }],
      },
      {
        id: 'add-button',
        text: 'A tare button sets the scale back to 0 g, so you can weigh what goes into a bowl. Add a **push button**. Wire one side to **D4** and the other side to **GND**.',
        add: [{ id: 'button', def: 'push-button', at: 'e20' }],
        links: [
          { from: 'j20', board: 'uno', pin: 'D4' },
          { from: 'a22', board: 'uno', pin: 'GND_2' },
        ],
        check: any('button-not-wired', [
          all([
            sameNet('button-not-wired', pin('push-button', '1'), pin('uno-board', 'D4')),
            sameNet('button-not-wired', pin('push-button', '2'), pin('uno-board', 'GND_2')),
          ]),
          all([
            sameNet('button-not-wired', pin('push-button', '2'), pin('uno-board', 'D4')),
            sameNet('button-not-wired', pin('push-button', '1'), pin('uno-board', 'GND_2')),
          ]),
        ]),
      },
      {
        id: 'tare',
        text: 'Press **Run**. Set the **Weight** to **300** g, like an empty bowl. Then press and hold the button for a moment. The Serial monitor says **Tared.** and the scale reads **0 g** again.',
        tip: 'Press **Run**, set a **Weight**, then hold the button down for a second.',
        check: serialContains('not-tared', 'Tared.'),
        play: [
          { run: 2 },
          { stimulus: ['cell', 'weight', 300] },
          { run: 1 },
          { stimulus: ['button', 'pressed', true] },
          { run: 0.8 },
          { stimulus: ['button', 'pressed', false] },
          { run: 1.5 },
        ],
      },
    ],
    hints: {
      'amp-not-wired':
        'The HX711 needs four wires to the board: **GND** to **GND**, **DT** to **D3**, **SCK** to **D2** and **VCC** to **5V**. Check DT and SCK are not swapped.',
      'cell-not-wired':
        'Each load cell wire goes to the HX711 pad with the same name: **E+**, **E−**, **A−** and **A+**. Two swapped wires give a reading that makes no sense.',
      'no-weight':
        'The scale has not read 500 g yet. Keep it running, and set the load cell **Weight** to exactly 500. If it reads 0, open **Why isn’t it working?**.',
      'button-not-wired':
        'One side of the button goes to **D4** and the other side to **GND**. Pressing it joins D4 to ground.',
      'not-tared':
        'The board has not tared yet. Hold the button down for about a second while it runs: it checks the button between readings.',
    },
    deeper: {
      bridge:
        'A load cell is a metal bar with four strain gauges glued on. Weight bends the bar a tiny amount: two gauges stretch and two squash. They make a bridge, so the output is the small difference between two halves. At 5 kg it is only about 5 mV.',
      tare: 'The HX711 turns that tiny voltage into a number. `tare()` takes ten readings and keeps their average as the new zero. `get_units()` takes the zero away and divides by the scale: 429.5 counts for each gram.',
    },
    template: {
      id: 'kitchen-scale-with-tare',
      title: 'Kitchen scale with tare',
      summary:
        'An Uno-style board reads a load cell through an HX711 and prints the weight in grams; a button tares it.',
      run: 'Press **Run** and open the **Serial monitor**. Change the load cell **Weight**, then hold the button to tare.',
    },
  },
  {
    id: 'plant-asks-for-water',
    title: 'Plant that asks for water',
    summary:
      'Give a plant a voice: a soil sensor tells the Uno-style board when the soil is dry, and a red LED asks for water.',
    complete:
      'Your plant asks for water when it needs it, and stops asking once it has had a drink. Smart plant pots and garden waterers start with this idea.',
    start: [{ id: 'uno', def: 'uno-board', near: BEHIND, program: THIRSTY_PLANT }],
    steps: [
      {
        id: 'add-sensor',
        text: 'The **Uno-style board** has a Program loaded. Select the board to read it. It reads a soil sensor on **A0**. Dry soil gives a high reading, wet soil a low one.\n\nAdd a **capacitive soil-moisture sensor**. Wire **GND** to **GND**, **VCC** to **5V** and **AOUT** to **A0**.',
        add: [{ id: 'soil', def: 'capacitive-soil-sensor', at: 'c10' }],
        links: [
          { from: 'b10', board: 'uno', pin: 'GND' },
          { from: 'b11', board: 'uno', pin: '5V' },
          { from: 'b12', board: 'uno', pin: 'A0' },
        ],
        check: all([
          sameNet(
            'sensor-not-wired',
            pin('capacitive-soil-sensor', 'gnd'),
            pin('uno-board', 'GND'),
          ),
          sameNet('sensor-not-wired', pin('capacitive-soil-sensor', 'vcc'), pin('uno-board', '5V')),
          sameNet(
            'sensor-not-wired',
            pin('capacitive-soil-sensor', 'aout'),
            pin('uno-board', 'A0'),
          ),
        ]),
      },
      {
        id: 'add-led',
        text: 'Add a **resistor** and a red **LED** on the lower half. Wire them from **D13** to **GND**.',
        add: [
          { id: 'r', def: 'resistor', at: 'f20' },
          { id: 'led', def: 'led', at: 'j24' },
        ],
        links: [
          { from: 'j20', board: 'uno', pin: 'D13' },
          { from: 'i25', board: 'uno', pin: 'GND_2' },
        ],
        check: ledChain('uno-board', 'D13', 'GND_2'),
      },
      {
        id: 'dry',
        text: 'Press **Run**. The soil starts dry, so the LED lights: the plant is asking for water. Open the **Serial monitor** to see the reading.',
        tip: 'Press **Run** and watch the LED.',
        check: lit('not-asking'),
        play: [{ run: 1 }],
      },
      {
        id: 'water',
        text: 'Now water the plant. Select the sensor and raise its **Moisture** to **60** %. The reading falls and the LED goes out.',
        tip: 'Select the sensor and raise **Moisture** while it runs.',
        check: dark('still-thirsty'),
        play: [{ stimulus: ['soil', 'moisture', 60] }, { run: 1 }],
      },
    ],
    hints: {
      'sensor-not-wired':
        'The sensor needs three wires: **GND** to **GND**, **VCC** to **5V** and **AOUT** to **A0**.',
      ...LED_HINTS,
      'not-asking':
        'The LED is dark, but the soil is dry. Check the LED wiring and that **AOUT** goes to **A0**.',
      'still-thirsty':
        'The LED is still lit. Raise the sensor **Moisture** above 30 % while it runs.',
    },
    deeper: {
      capacitive:
        'The probe has no bare metal in the soil. Its two copper areas sit under the coating, and the soil between them changes how much charge they hold. Wet soil holds more, so the output falls. A bare-metal probe would rust away within weeks.',
      threshold:
        'The Program compares the reading with 330. Real soils differ, so a gardener tries the sensor in dry soil and in just-watered soil, then picks a number between the two.',
    },
    template: {
      id: 'plant-asks-for-water',
      title: 'Plant that asks for water',
      summary:
        'An Uno-style board reads a capacitive soil-moisture sensor and lights a red LED when the soil is dry.',
      run: 'Press **Run**, then select the sensor and change **Moisture**. Drier than about 30 %, the LED lights.',
    },
  }, // ---- #279 microcontroller boards ----------------------------------------
  {
    id: 'nano-a7-dimmer',
    title: 'Dimmer on the Nano-style A7 pin',
    summary: 'Use A7, an analog pin only the Nano-style board has, to set how bright an LED glows.',
    complete:
      'The board read the knob on A7 and set the LED to match. The Uno-style board has no A6 or A7: those two extra analog inputs are one thing that makes the Nano-style board different.',
    start: [{ id: 'nano', def: 'microcontroller', at: 'e30', program: NANO_A7_DIMMER }],
    steps: [
      {
        id: 'add-knob',
        text: 'The **Nano-style board** sits across the middle of the breadboard. Its Program reads pin **A7** and sets how brightly pin **D9** glows.\n\nAdd a **potentiometer**. Wire one end to **5V**, the other end to **GND**, and the middle pin to **A7**.',
        add: [{ id: 'pot', def: 'potentiometer', at: 'c10' }],
        links: [
          { from: 'b10', to: 'b43' },
          { from: 'b11', to: 'b40' },
          { from: 'b12', to: 'b41' },
        ],
        check: knob('microcontroller', 'A7', '5V', 'GND'),
      },
      {
        id: 'add-led',
        text: 'Now add a **resistor** and an **LED** on the lower half. Wire them from **D9** to the **GND** pin on that side.',
        add: [
          { id: 'r', def: 'resistor', at: 'f15' },
          { id: 'led', def: 'led', at: 'j19' },
        ],
        links: [
          { from: 'j15', to: 'j33' },
          { from: 'i20', to: 'j41' },
        ],
        check: ledChain('microcontroller', 'D9', 'GND2'),
      },
      {
        id: 'turn-up',
        text: 'Press **Run**. Select the potentiometer and turn **Wiper** all the way up. The LED glows at full brightness.',
        tip: 'Press **Run**, then turn the knob all the way up.',
        check: lit('turn-it-up'),
        play: [{ set: ['pot', 'wiper', 1] }, { run: 0.5 }],
      },
      {
        id: 'turn-down',
        text: 'Now turn it all the way down. The LED fades out.',
        tip: 'Turn the knob all the way down and watch the LED fade.',
        check: dark('turn-it-down'),
        play: [{ set: ['pot', 'wiper', 0] }, { run: 0.4 }],
      },
    ],
    hints: {
      'knob-not-wired':
        "The potentiometer's middle pin (the wiper) must join **A7**. Its two ends join **5V** and **GND**, either way round.",
      ...LED_HINTS,
      'turn-it-up': 'Turn the knob all the way up while it runs.',
      'turn-it-down': 'Turn the knob all the way down while it runs.',
    },
    deeper: {
      'analog-only':
        'A6 and A7 can only read voltages. They have no digital circuit inside the chip, so `digitalWrite` and `pinMode` do nothing on them. The chip in the Uno-style board is in a bigger package with fewer legs, so A6 and A7 are not there at all.',
    },
    template: {
      id: 'nano-a7-dimmer',
      title: 'Nano-style board A7 dimmer',
      summary: "A Nano-style board reads a knob on A7 and sets an LED's brightness to match.",
      run: 'Press **Run**, then select the potentiometer and change **Wiper**. The LED brightens and dims as you turn it.',
    },
  },
  {
    id: 'pro-mini-says-hello',
    title: 'The Pro Mini-style board says hello',
    summary: 'A board with no USB needs a USB-serial adapter to talk to the Serial monitor.',
    complete:
      "The adapter carried the board's serial bytes to the computer. The Pro Mini-style board has no USB of its own, and that is what makes it so small.",
    start: [{ id: 'mini', def: 'pro-mini-board', near: BEHIND, program: PRO_MINI_HELLO }],
    steps: [
      {
        id: 'add-adapter',
        text: 'The **Pro Mini-style board** sits on the Bench. Its Program prints a line on **Serial** each second. But this board has no USB socket, so nothing can reach the computer yet.\n\nPut a **USB-serial adapter** on the breadboard. Press **Hint** to see where.',
        add: [{ id: 'usb', def: 'usb-serial-adapter', at: 'e10' }],
        check: exists('needs-adapter', 'usb-serial-adapter'),
      },
      {
        id: 'power',
        text: "The adapter can power the board. Wire the adapter's **VCC** to the board's **VCC** pin, and its **GND** to the board's **GND**.",
        links: [
          { from: 'a13', board: 'mini', pin: 'VCC' },
          { from: 'a15', board: 'mini', pin: 'GND' },
        ],
        check: all([
          sameNet(
            'adapter-no-power',
            pin('usb-serial-adapter', 'vcc'),
            pin('pro-mini-board', 'VCC'),
          ),
          sameNet(
            'adapter-no-power',
            pin('usb-serial-adapter', 'gnd'),
            pin('pro-mini-board', 'GND'),
          ),
        ]),
      },
      {
        id: 'cross',
        text: "Now the data. Cross the wires: the adapter's **TXD** goes to the board's **RXI**, and the adapter's **RXD** goes to the board's **TXO**.",
        links: [
          { from: 'a12', board: 'mini', pin: 'RXI' },
          { from: 'a11', board: 'mini', pin: 'TXO' },
        ],
        check: all([
          sameNet('not-crossed', pin('usb-serial-adapter', 'txd'), pin('pro-mini-board', 'RXI')),
          sameNet('not-crossed', pin('usb-serial-adapter', 'rxd'), pin('pro-mini-board', 'TXO')),
        ]),
      },
      {
        id: 'run',
        text: 'Press **Run** and open the **Serial monitor**. The adapter passes on what the board says.',
        tip: 'Press **Run** and watch the Serial monitor.',
        check: serialContains('no-hello', 'Hello from the Pro Mini', 'usb-serial-adapter'),
        play: [{ run: 1.2 }],
      },
    ],
    hints: {
      'needs-adapter': 'Add a **USB-serial adapter** from the Parts drawer.',
      'adapter-no-power':
        "The adapter's **VCC** must join the board's **VCC**, and its **GND** the board's **GND**.",
      'not-crossed':
        "Each end sends on TX and listens on RX. So the adapter's **TXD** goes to the board's **RXI**, and its **RXD** to the board's **TXO**.",
      'no-hello':
        'Nothing arrived. Check the TX and RX wires cross over, and that both share **GND**.',
    },
    deeper: {
      'why-no-usb':
        'A USB-to-serial chip costs money and takes space. On a board that goes inside a finished gadget, you only need it while you upload the Program. So the Pro Mini-style board leaves it off, and you plug an adapter in when you need one.',
    },
    template: {
      id: 'pro-mini-says-hello',
      title: 'Pro Mini-style board says hello',
      summary: 'A Pro Mini-style board sends a line to the Serial monitor through an adapter.',
      run: 'Press **Run** and open the **Serial monitor**. A line arrives each second.',
    },
  },
  {
    id: 'pro-micro-keyboard',
    title: 'The Pro Micro-style board types',
    summary: 'A board whose chip speaks USB can be a keyboard. Press a button and it types.',
    complete:
      'The board typed into the computer as if it were a keyboard. Its ATmega32U4 chip has USB built in, which is what makes the Pro Micro-style board different.',
    start: [{ id: 'micro', def: 'pro-micro-board', at: 'e30', program: PRO_MICRO_KEYS }],
    steps: [
      {
        id: 'add-button',
        text: 'The **Pro Micro-style board** sits across the middle of the breadboard. Its Program types a line each time pin **2** reads LOW.\n\nAdd a **push button**. Wire one side to pin **D2** and the other side to **GND**.',
        add: [{ id: 'button', def: 'push-button', at: 'e50' }],
        links: [
          { from: 'j50', to: 'a34' },
          { from: 'a52', to: 'a33' },
        ],
        check: buttonTo('pro-micro-board', 'D2', 'GND_2'),
      },
      {
        id: 'type',
        text: 'Press **Run** and open the **Computer** panel. Then press the button. The board types a line into the text box.',
        tip: 'Press **Run**, open the Computer panel, then click the button.',
        check: typedContains('nothing-typed', 'Hello from my keyboard!', 'pro-micro-board'),
        play: [
          { run: 0.1 },
          { stimulus: ['button', 'pressed', true] },
          { run: 0.2 },
          { stimulus: ['button', 'pressed', false] },
          { run: 0.1 },
        ],
      },
    ],
    hints: {
      'button-not-wired':
        'One side of the button must join **D2**, and the other side must join **GND**. The legs on each side are joined inside the button.',
      'nothing-typed':
        'Press the button while it runs. If nothing appears, check the button joins D2 and GND.',
    },
    deeper: {
      hid: 'A keyboard tells the computer which keys are down using USB HID, a set of rules every computer knows. The Keyboard library sends those same messages, so no driver is needed.',
    },
    template: {
      id: 'pro-micro-keyboard',
      title: 'Pro Micro-style board keyboard',
      summary: 'A Pro Micro-style board types a line on the computer when a button is pressed.',
      run: 'Press **Run**, open the **Computer** panel, then press the button. A line of text appears.',
    },
  },
  {
    id: 'due-true-voltage',
    title: 'A true voltage from the Due-style board',
    summary: 'The Due-style board has DAC pins that give a steady voltage instead of a PWM pulse.',
    complete:
      "DAC0 held a steady voltage. Most boards can only flick a pin on and off; the Due-style board's two DACs are what make it different.",
    start: [{ id: 'due', def: 'due-board', near: BEHIND, program: DUE_DAC }],
    steps: [
      {
        id: 'add-led',
        text: 'The **Due-style board** sits on the Bench. Its Program sets pin **DAC0** to its top level.\n\nPut a **resistor** and an **LED** on the breadboard. Wire them from **DAC0** to **GND**.',
        add: [
          { id: 'r', def: 'resistor', at: 'e10' },
          { id: 'led', def: 'led', at: 'a14' },
        ],
        links: [
          { from: 'a10', board: 'due', pin: 'DAC0' },
          { from: 'b15', board: 'due', pin: 'GND' },
        ],
        check: ledChain('due-board', 'DAC0'),
      },
      {
        id: 'run',
        text: 'Press **Run**. The LED glows steadily: DAC0 sits at about 2.7 V all the time, not on and off.',
        tip: 'Press **Run** and watch the LED.',
        check: all([
          lit(),
          netVoltage(
            'not-steady',
            pin('due-board', 'DAC0'),
            { min: 2.2, max: 2.9 },
            { settle: 0.1, window: 0.2 },
          ),
        ]),
        play: [{ run: 0.5 }],
      },
    ],
    hints: {
      ...LED_HINTS,
      'led-dark':
        'Press **Run**. If the LED stays dark, check it runs from **DAC0** through the resistor to **GND**.',
      'not-steady':
        'DAC0 should sit near 2.7 V. Check the wire goes to **DAC0** and not to a D pin.',
    },
    deeper: {
      range:
        "The SAM3X8E's DACs cannot reach 0 V or 3.3 V. Their output runs from 1/6 to 5/6 of 3.3 V: about 0.55 V to 2.75 V. That is why the LED never goes fully dark on a DAC pin set to 0.",
    },
    template: {
      id: 'due-true-voltage',
      title: 'Due-style board DAC',
      summary: 'A Due-style board lights an LED from a steady DAC voltage.',
      run: 'Press **Run**. The LED glows steadily from the voltage on DAC0.',
    },
  },
  {
    id: 'xiao-half-voltage',
    title: 'Half of 3.3 V from the XIAO-style board',
    summary: 'The tiny XIAO-style board has a DAC on A0 that goes all the way from 0 V to 3.3 V.',
    complete:
      'A0 sat at half of 3.3 V. On most boards that would be a fast on-off pulse; on the XIAO-style board it is a true voltage.',
    start: [{ id: 'xiao', def: 'xiao-board', at: 'e30', program: XIAO_DAC }],
    steps: [
      {
        id: 'add-load',
        text: 'The **XIAO-style board** sits across the middle of the breadboard. Its Program sets **A0** (pin **D0**) to 128 out of 255.\n\nAdd a **resistor** as a load, wired from **D0** to **GND**. Select it and set its resistance to **10 kΩ**, so it draws only a little current.',
        add: [{ id: 'r', def: 'resistor', at: 'a20', settings: { resistance: 10000 } }],
        links: [
          { from: 'b20', to: 'b30' },
          { from: 'b24', to: 'j31' },
        ],
        check: all([
          series('load-not-wired', ['resistor'], pin('xiao-board', 'D0'), pin('xiao-board', 'GND')),
          exists('needs-10k', 'resistor', 1, { resistance: { min: 9000, max: 11000 } }),
        ]),
        play: [{ set: ['r', 'resistance', 10000] }],
      },
      {
        id: 'run',
        text: 'Press **Run**. Hover over the wire on **D0**: it sits at about 1.65 V, half of 3.3 V.',
        tip: 'Press **Run** and look at the voltage on D0.',
        check: netVoltage(
          'not-half',
          pin('xiao-board', 'D0'),
          { min: 1.5, max: 1.8 },
          { settle: 0.1, window: 0.2 },
        ),
        play: [{ run: 0.5 }],
      },
    ],
    hints: {
      'load-not-wired': 'The resistor must join **D0** at one end and **GND** at the other.',
      'needs-10k': 'Select the resistor and set its resistance to **10 kΩ** (10000 Ω).',
      'not-half': 'D0 should sit near 1.65 V. Check the resistor joins **D0**, not another pin.',
    },
    deeper: {
      dac: 'DAC stands for digital-to-analog converter. 128 is about half of 255, so A0 gives about half of 3.3 V. PWM would give 3.3 V for half of each moment and 0 V for the other half instead.',
    },
    template: {
      id: 'xiao-half-voltage',
      title: 'XIAO-style board DAC',
      summary: 'A XIAO-style board sets A0 to half of 3.3 V with its DAC.',
      run: 'Press **Run**, then look at the voltage on D0: about 1.65 V.',
    },
  },
  {
    id: 'black-pill-micropython',
    title: 'MicroPython on the Black Pill-style board',
    summary: 'Blink an LED from MicroPython, naming the pin by its port, as on the real board.',
    complete:
      'MicroPython named the pin "B9", just as it is printed on the board. Running MicroPython on a fast STM32 chip is what makes the Black Pill-style board different from the Blue Pill-style one.',
    start: [
      {
        id: 'pill',
        def: 'black-pill-board',
        at: 'c20',
        program: BLACK_PILL_BLINK,
        language: 'python',
      },
    ],
    steps: [
      {
        id: 'add-led',
        text: 'The **Black Pill-style board** sits across the breadboard. Its MicroPython Program blinks pin **B9**.\n\nPut a **resistor** and an **LED** on the right. Wire them from **PB9** to **GND**.',
        add: [
          { id: 'r', def: 'resistor', at: 'e45' },
          { id: 'led', def: 'led', at: 'a49' },
        ],
        links: [
          { from: 'a45', to: 'a36' },
          { from: 'b50', to: 'a38' },
        ],
        check: ledChain('black-pill-board', 'PB9'),
      },
      {
        id: 'run',
        text: 'Press **Run**. The LED blinks once a second.',
        tip: 'Press **Run** and watch the LED.',
        check: blinks(),
        play: [{ run: 1.4 }],
      },
    ],
    hints: { ...LED_HINTS },
    deeper: {
      names:
        'MicroPython on STM32 boards names each pin by its port letter and number, so `Pin("B9")` is the pin printed PB9. The C Program would use `PB9` too.',
    },
    template: {
      id: 'black-pill-micropython',
      title: 'Black Pill-style board MicroPython blink',
      summary: 'A Black Pill-style board blinks an LED on PB9 from MicroPython.',
      run: 'Press **Run**. The LED blinks once a second.',
    },
  },
  {
    id: 'digispark-keyboard',
    title: 'The Digispark-style board types',
    summary:
      'The tiny board that plugs straight into USB can be a keyboard. Press a button and it types.',
    complete:
      'The board typed on the computer. It has no serial port at all: its USB is a keyboard, which is what makes the Digispark-style board different.',
    start: [{ id: 'spark', def: 'digispark-board', near: BEHIND, program: DIGISPARK_KEYS }],
    steps: [
      {
        id: 'add-button',
        text: 'The **Digispark-style board** sits on the Bench. Its Program types a line when pin **P0** reads LOW.\n\nAdd a **push button** to the breadboard. Wire one side to **P0** and the other side to **GND**.',
        add: [{ id: 'button', def: 'push-button', at: 'e50' }],
        links: [
          { from: 'j50', board: 'spark', pin: 'P0' },
          { from: 'a52', board: 'spark', pin: 'GND' },
        ],
        check: buttonTo('digispark-board', 'P0', 'GND'),
      },
      {
        id: 'type',
        text: 'Press **Run** and open the **Computer** panel. Then press the button.',
        tip: 'Press **Run**, open the Computer panel, then click the button.',
        check: typedContains('nothing-typed', 'Hi from the Digispark', 'digispark-board'),
        play: [
          { run: 0.1 },
          { stimulus: ['button', 'pressed', true] },
          { run: 0.2 },
          { stimulus: ['button', 'pressed', false] },
          { run: 0.1 },
        ],
      },
    ],
    hints: {
      'button-not-wired':
        'One side of the button must join **P0**, and the other side must join **GND**. The legs on each side are joined inside the button.',
      'nothing-typed':
        'Press the button while it runs. If nothing appears, check the button joins P0 and GND.',
    },
    deeper: {
      'usb-in-code':
        "The ATtiny85 has no USB inside. The board's Program talks USB itself by switching P3 and P4 very fast, which is why those two pins are best left free. `DigiKeyboard.delay` waits while keeping that going.",
    },
    template: {
      id: 'digispark-keyboard',
      title: 'Digispark-style board keyboard',
      summary: 'A Digispark-style board types a line on the computer when a button is pressed.',
      run: 'Press **Run**, open the **Computer** panel, then press the button. A line of text appears.',
    },
  },
];

// ---- Lessons --------------------------------------------------------------

const ledMaths = (volts: number, resistance: number) =>
  `When the pin is on, it sits at ${volts} V. The LED uses about 2 V, so the resistor has the rest:

$$ V_R = ${volts} − 2 = {{ ${volts} - 2 : V }} $$

The current through the resistor, and so the LED, is:

$$ I = V_R / R = {{ ${volts} - 2 }} / {{ r.resistance }} = {{ (${volts} - 2) / r.resistance : A }} $$

That is safe for the LED and the pin. Try a ${resistance * 2} Ω resistor: half the current, and a dimmer LED.`;

export const LESSONS: readonly BoardLesson[] = [
  {
    id: 'meet-the-nano',
    board: 'microcontroller',
    title: 'Meet the Nano-style board',
    summary: 'A tiny board that plugs straight into a breadboard.',
    overview:
      'The **Nano-style board** is small enough to sit across the middle of a breadboard. Its pins go straight into the holes, so wiring is quick.\n\nIts brain is an **ATmega328P** chip. It works at 5 V: an output pin is 0 V when off and 5 V when on. You program it in C.\n\nSelect the board and press **F** to step through its parts: the chip, the USB socket, the reset button and more.',
    components:
      '- **Nano-style board**: across the middle of the breadboard.\n- **Resistor**: 220 Ω, to keep the LED safe.\n- **LED**: on pin D13.',
    circuit:
      'Press **Run**. The LED blinks once a second, and so does the small LED on the board, because both are on pin 13.\n\nSelect the board to read its Program. Change `500` to `100` and press **Run** again: it blinks faster.',
    maths: ledMaths(5, 220),
    parts: [
      { id: 'board', def: 'microcontroller', at: 'e30', program: BLINK_13 },
      { id: 'r', def: 'resistor', at: 'e10', settings: { resistance: 220 } },
      { id: 'led', def: 'led', at: 'a14' },
    ],
    links: [
      { from: 'a10', to: 'a30' },
      { from: 'b15', to: 'a43' },
    ],
    deeper: {
      clock:
        'The 16 MHz crystal sets the pace: the chip does up to 16 million simple steps each second. It has 32 KB of flash for your Program and 2 KB of RAM for its variables.',
    },
  },
  {
    id: 'meet-the-uno',
    board: 'uno-board',
    title: 'Meet the Uno-style board',
    summary: 'The classic first board, with sockets along its edges.',
    overview:
      'The **Uno-style board** is the board many people start with. It sits on the Bench next to the breadboard, and jumper wires push into the sockets along its edges.\n\nIt has the same **ATmega328P** chip as the Nano-style board, so the same Programs run on both. It works at 5 V, and you program it in C.\n\nSelect the board and press **F** to step through its parts. Find the USB socket, the power jack and the second chip that talks to USB.',
    components:
      '- **Uno-style board**: on the Bench, behind the breadboard.\n- **Resistor**: 220 Ω.\n- **LED**: wired to D13 and GND.',
    circuit:
      "Press **Run**. The LED blinks with the board's own LED marked L.\n\nTry moving the wire from **D13** to **D8**, then change both 13s in the Program to 8. Press **Run**: your LED still blinks, but the L LED stays dark.",
    maths: ledMaths(5, 220),
    parts: [
      { id: 'board', def: 'uno-board', near: BEHIND, program: BLINK_13 },
      { id: 'r', def: 'resistor', at: 'e10', settings: { resistance: 220 } },
      { id: 'led', def: 'led', at: 'a14' },
    ],
    links: [
      { from: 'a10', board: 'board', pin: 'D13' },
      { from: 'b15', board: 'board', pin: 'GND' },
    ],
    deeper: {
      'power-jack':
        'The round jack takes 7 to 12 V from a plug-in supply. A regulator on the board drops it to a steady 5 V for the chip. Over USB, the board takes 5 V straight from the computer.',
    },
  },
  {
    id: 'meet-the-mega',
    board: 'mega-board',
    title: 'Meet the Mega-style board',
    summary: 'A big board with dozens of extra pins.',
    overview:
      'The **Mega-style board** looks like a long Uno-style board. Its chip, the **ATmega2560**, has far more pins: 54 digital pins, 16 analog inputs and four serial ports.\n\nIt still works at 5 V and runs C. Programs for the Uno-style board run on it too.\n\nPick it when a project needs lots of buttons, lights or sensors at once. Select it and press **F** to find the long double header at the end.',
    components:
      '- **Mega-style board**: on the Bench, behind the breadboard.\n- **Resistor**: 220 Ω.\n- **LED**: wired to D13 and GND.',
    circuit:
      'Press **Run**. The LED blinks once a second.\n\nThe Mega has PWM on more pins than the Uno-style board, including pins 44, 45 and 46 on the double header.',
    maths: ledMaths(5, 220),
    parts: [
      { id: 'board', def: 'mega-board', near: BEHIND, program: BLINK_13 },
      { id: 'r', def: 'resistor', at: 'e10', settings: { resistance: 220 } },
      { id: 'led', def: 'led', at: 'a14' },
    ],
    links: [
      { from: 'a10', board: 'board', pin: 'D13' },
      { from: 'b15', board: 'board', pin: 'GND' },
    ],
    deeper: {
      memory:
        'The ATmega2560 has 256 KB of flash and 8 KB of RAM: eight times the flash and four times the RAM of the ATmega328P. Big Programs with lots of text to print fit easily.',
    },
  },
  {
    id: 'meet-the-esp32',
    board: 'esp32-board',
    title: 'Meet the ESP32 DevKit-style board',
    summary: 'A fast 3.3 V board with Wi-Fi and Bluetooth in a metal can.',
    overview:
      "The **ESP32 DevKit-style board** is wide: it covers most of the breadboard. Its chip hides under a metal can with its memory and radio. It has Wi-Fi and Bluetooth.\n\nIt works at **3.3 V**, not 5 V. An output pin is 3.3 V when on, and its inputs must never see more than 3.3 V.\n\nIts pins are numbered by the chip's GPIO numbers, so pin D4 is `4` in a Program. Pins 34 to 39 are inputs only.",
    components:
      '- **ESP32 DevKit-style board**: across the breadboard.\n- **Resistor**: 100 Ω.\n- **LED**: wired to D4 and GND.',
    circuit:
      'Press **Run**. The LED blinks once a second.\n\nWith only 3.3 V, there is less voltage left for the resistor, so a smaller resistor gives the LED enough current.',
    maths: ledMaths(3.3, 100),
    parts: [
      { id: 'board', def: 'esp32-board', at: 'a30', program: blinkOn(4) },
      { id: 'r', def: 'resistor', at: 'f50', settings: { resistance: 100 } },
      { id: 'led', def: 'led', at: 'j54' },
    ],
    links: [
      { from: 'j40', to: 'j50' },
      { from: 'i55', to: 'b42' },
    ],
    deeper: {
      adc: 'Its analog inputs have 12 bits, so `analogRead` gives 0 to 4095 instead of 0 to 1023. Each step is about 0.8 mV.',
    },
  },
  {
    id: 'meet-the-nodemcu',
    board: 'nodemcu-board',
    title: 'Meet the NodeMCU-style board',
    summary: 'A low-cost 3.3 V Wi-Fi board built round the ESP8266.',
    overview:
      'The **NodeMCU-style board** carries an **ESP8266** module, a Wi-Fi chip under a metal can. It works at **3.3 V**.\n\nIts pins are labelled D0 to D8, but the chip knows them by other numbers. In a Program, write `D5` and the board turns it into the right number for you.\n\nIt has just one analog input, **A0**.',
    components:
      '- **NodeMCU-style board**: across the breadboard.\n- **Resistor**: 100 Ω.\n- **LED**: wired to D5 and GND.',
    circuit:
      "Press **Run**. The LED blinks once a second.\n\nThe board's own blue LED is on D4, and it lights when D4 is LOW. Change `D5` to `D4` in the Program and watch it.",
    maths: ledMaths(3.3, 100),
    parts: [
      { id: 'board', def: 'nodemcu-board', at: 'a30', program: blinkOn('D5') },
      { id: 'r', def: 'resistor', at: 'f15', settings: { resistance: 100 } },
      { id: 'led', def: 'led', at: 'j19' },
    ],
    links: [
      { from: 'j37', to: 'j15' },
      { from: 'i20', to: 'j36' },
    ],
    deeper: {
      'active-low':
        'An "active low" LED lights when its pin is LOW. Its other leg joins 3.3 V, so current flows only when the pin pulls down to 0 V.',
    },
  },
  {
    id: 'meet-the-pico',
    board: 'pico-board',
    title: 'Meet the Pico-style board',
    summary: 'A small 3.3 V board with two fast cores.',
    overview:
      'The **Pico-style board** is long and thin, and sits across the breadboard. Its **RP2040** chip has two cores, so it can do two jobs at once.\n\nIt works at **3.3 V**. Its pins are named GP0 to GP28. Its own LED is on GP25, which is not on the header.\n\nHold its **BOOTSEL** button while plugging it in, and it appears as a USB drive for a new Program.',
    components:
      '- **Pico-style board**: across the middle of the breadboard.\n- **Resistor**: 100 Ω.\n- **LED**: wired to GP15 and GND.',
    circuit:
      "Press **Run**. The LED blinks once a second.\n\nChange `15` to `25` in the Program to blink the board's own LED instead.",
    maths: ledMaths(3.3, 100),
    parts: [
      { id: 'board', def: 'pico-board', at: 'e30', program: blinkOn(15) },
      { id: 'r', def: 'resistor', at: 'e55', settings: { resistance: 100 } },
      { id: 'led', def: 'led', at: 'a59' },
    ],
    links: [
      { from: 'a55', to: 'a49' },
      { from: 'b60', to: 'a47' },
    ],
    deeper: {
      vbus: 'VBUS gives 5 V straight from USB, for parts such as servos that need it. The chip itself still works at 3.3 V, so never wire VBUS to an input pin.',
    },
  },
  {
    id: 'meet-the-blue-pill',
    board: 'blue-pill-board',
    title: 'Meet the Blue Pill-style board',
    summary: 'A small 3.3 V board built round an STM32 chip.',
    overview:
      'The **Blue Pill-style board** is small and blue, with an **STM32F103** chip. It works at **3.3 V**, and is quick for its size.\n\nIts pins are named by port and number: PA0 to PA15, PB0 to PB15, and a few PC pins. Its own LED is on **PC13**, and lights when PC13 is LOW.\n\nSome of its pins can take 5 V on their inputs. The datasheet lists them.',
    components:
      '- **Blue Pill-style board**: across the middle of the breadboard.\n- **Resistor**: 100 Ω.\n- **LED**: wired to PB0 and GND.',
    circuit:
      'Press **Run**. The LED blinks once a second.\n\nSelect the board and press **F** to find its two yellow boot jumpers. They choose what runs when it starts.',
    maths: ledMaths(3.3, 100),
    parts: [
      { id: 'board', def: 'blue-pill-board', at: 'e30', program: blinkOn('PB0') },
      { id: 'r', def: 'resistor', at: 'f20', settings: { resistance: 100 } },
      { id: 'led', def: 'led', at: 'j24' },
    ],
    links: [
      { from: 'j20', to: 'j42' },
      { from: 'i25', to: 'a48' },
    ],
    deeper: {
      'five-volt-tolerant':
        'A pin marked FT is "five-volt tolerant": its input survives 5 V even though the chip runs at 3.3 V. Other pins do not. When in doubt, use a level shifter.',
    },
  },
];

/** Builds a Lesson's live Circuit. */
export function lessonCircuit(lesson: BoardLesson): Circuit {
  const layout = new Layout();
  for (const part of lesson.parts) layout.add(part);
  for (const link of lesson.links) layout.link(link);
  return layout.circuit;
}

/** A Mission built: its start Circuit, each Step's Ghosts, the finished Circuit and the play. */
export interface BuiltMission {
  readonly start: Circuit;
  readonly steps: readonly {
    readonly id: string;
    readonly check: Check;
    readonly ghost: readonly Ghost[];
  }[];
  readonly finished: Circuit;
  readonly play: {
    readonly steps: readonly {
      readonly id: string;
      readonly ghosts: readonly (string | null)[];
      readonly play: readonly Action[];
    }[];
    readonly damage: false;
  };
}

export function buildMission(mission: BoardMission): BuiltMission {
  const layout = new Layout();
  for (const part of mission.start) layout.add(part);
  const start = layout.circuit;
  const steps = mission.steps.map((step) => {
    const ghost: Ghost[] = [];
    const ghosts: (string | null)[] = [];
    for (const part of step.add ?? []) {
      ghost.push(layout.ghostOf(layout.add(part)));
      ghosts.push(part.id);
    }
    for (const link of step.links ?? []) {
      layout.link(link);
      ghost.push(layout.ghostOfLink(link));
      ghosts.push(null);
    }
    return { id: step.id, check: step.check, ghost, ghosts, play: step.play ?? [] };
  });
  return {
    start,
    steps: steps.map(({ id, check, ghost }) => ({ id, check, ghost })),
    finished: layout.circuit,
    play: { steps: steps.map(({ id, ghosts, play }) => ({ id, ghosts, play })), damage: false },
  };
}

/** Every reason code a Check can give. */
function reasons(check: Check, into = new Set<string>()): Set<string> {
  const c = check as unknown as Record<string, unknown>;
  for (const key of ['reason', 'tooLow', 'tooHigh'])
    if (typeof c[key] === 'string') into.add(c[key] as string);
  if (Array.isArray(c.checks)) for (const sub of c.checks as Check[]) reasons(sub, into);
  if (c.check) reasons(c.check as Check, into);
  return into;
}

/** A Mission's Markdown: a hint for every reason its checks can give, and no others. */
export function missionMarkdown(mission: BoardMission, order: number): string {
  const used = new Set<string>();
  for (const step of mission.steps) reasons(step.check, used);
  for (const reason of used)
    if (!(reason in mission.hints)) throw new Error(`${mission.id}: no hint for ${reason}`);
  const out = [
    `<!-- Mission ${order}. Words only: the circuit and checks are in ${mission.id}.json. -->`,
    '',
    '## title',
    '',
    mission.title,
    '',
    '## summary',
    '',
    mission.summary,
    '',
    '## complete',
    '',
    mission.complete,
  ];
  for (const step of mission.steps) {
    out.push('', `## step:${step.id}`, '', step.text);
    if (step.tip) out.push('', `## tip:${step.id}`, '', step.tip);
  }
  for (const [reason, text] of Object.entries(mission.hints))
    if (used.has(reason)) out.push('', `## hint:${reason}`, '', text);
  for (const [id, text] of Object.entries(mission.deeper))
    out.push('', `## deeper:${id}`, '', text);
  return `${out.join('\n')}\n`;
}

/** A Lesson's Markdown. */
export function lessonMarkdown(lesson: BoardLesson): string {
  const out = [
    '<!-- Lesson. Words only: the circuit is in the JSON. -->',
    '',
    '## title',
    '',
    lesson.title,
    '',
    '## summary',
    '',
    lesson.summary,
    '',
    '## overview',
    '',
    lesson.overview,
    '',
    '## components',
    '',
    lesson.components,
    '',
    '## circuit',
    '',
    lesson.circuit,
    '',
    '## maths',
    '',
    lesson.maths,
  ];
  for (const [id, text] of Object.entries(lesson.deeper)) out.push('', `## deeper:${id}`, '', text);
  return `${out.join('\n')}\n`;
}
