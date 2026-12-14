/**
 * Templates for the IR light sensors (#235) and line following (#236): an IR
 * phototransistor and a bare TCRT5000 each switching an LED, the VEML6070 UV
 * sensor read over I2C in C and in Python, and a line-following robot that
 * steers by its 5-channel line sensor array round an oval of tape in the Arena.
 */
import { arenaPreset } from '../../../src/model/arena-presets';
import type { PartSpec, TemplateSpec } from '../layout';
import { ledWithResistor, npn, part, res } from './parts';
import { ROBOTS } from './robots';

const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;

/** The VEML6070 sample Program in C: the Adafruit library's own example. */
export const VEML6070_C = `#include <Wire.h>
#include "Adafruit_VEML6070.h"

// The UV sensor answers at I2C addresses 0x38 and 0x39.
Adafruit_VEML6070 uv = Adafruit_VEML6070();

void setup() {
  Serial.begin(9600);
  Serial.println("VEML6070 UV sensor");
  // 1 T: about 125 ms for each reading.
  uv.begin(VEML6070_1_T);
}

void loop() {
  Serial.print("UV light level: ");
  Serial.println(uv.readUV());
  delay(1000);
}
`;

/** The VEML6070 sample Program in MicroPython, as the CircuitPython driver's example. */
export const VEML6070_PYTHON = `from machine import Pin, I2C
from veml6070 import VEML6070
import time

# The sensor on I2C bus 0: SDA on GP4, SCL on GP5.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
uv = VEML6070(i2c, "VEML6070_1_T")

while True:
    raw = uv.uv_raw
    print("UV:", raw, "risk:", uv.get_index(raw))
    time.sleep(1)
`;

/** The line sensor array's digital outputs, on these board Pins: HIGH over a black line. */
const LINE_PINS = `// The line sensor array's outputs: HIGH over the black line.
const int FAR_LEFT = 12;
const int LEFT = 3;
const int MIDDLE = 10;
const int RIGHT = 11;
const int FAR_RIGHT = 13;`;

/**
 * Steers by the array: the line seen to one side turns the robot towards it
 * (that wheel stops), the line in the middle drives straight on, and a lost
 * line keeps the last turn until the line comes back.
 */
export const LINE_FOLLOWER = `#include <Servo.h>

// L293D inputs: 1A and 2A drive the left motor, 3A and 4A the right.
const int LEFT_A = 4;
const int LEFT_B = 7;
const int RIGHT_A = 8;
const int RIGHT_B = 2;
const int ENABLE_LEFT = 5;
const int ENABLE_RIGHT = 6;
${LINE_PINS}

Servo head;

// 1 turns a wheel forwards, -1 backwards and 0 stops it.
void drive(int left, int right) {
  digitalWrite(LEFT_A, left > 0 ? HIGH : LOW);
  digitalWrite(LEFT_B, left < 0 ? HIGH : LOW);
  digitalWrite(RIGHT_A, right > 0 ? HIGH : LOW);
  digitalWrite(RIGHT_B, right < 0 ? HIGH : LOW);
}

void setup() {
  pinMode(LEFT_A, OUTPUT);
  pinMode(LEFT_B, OUTPUT);
  pinMode(RIGHT_A, OUTPUT);
  pinMode(RIGHT_B, OUTPUT);
  pinMode(ENABLE_LEFT, OUTPUT);
  pinMode(ENABLE_RIGHT, OUTPUT);
  pinMode(FAR_LEFT, INPUT);
  pinMode(LEFT, INPUT);
  pinMode(MIDDLE, INPUT);
  pinMode(RIGHT, INPUT);
  pinMode(FAR_RIGHT, INPUT);
  digitalWrite(ENABLE_LEFT, HIGH);
  digitalWrite(ENABLE_RIGHT, HIGH);
  head.attach(9);
  head.write(90);
}

void loop() {
  int left = digitalRead(LEFT) == HIGH || digitalRead(FAR_LEFT) == HIGH;
  int right = digitalRead(RIGHT) == HIGH || digitalRead(FAR_RIGHT) == HIGH;
  if (left && !right) {
    // The line is to the left: stop the left wheel to turn towards it.
    drive(0, 1);
  } else if (right && !left) {
    drive(1, 0);
  } else if (digitalRead(MIDDLE) == HIGH) {
    drive(1, 1);
  }
  // No line seen: keep turning the way it last turned.
  delay(2);
}
`;

/** The obstacle avoider's robot (ADR-0072): board, driver and chassis, from a 4 × AA pack. */
const AVOIDER = ROBOTS.find((t) => t.id === 'obstacle-avoider')!;

/**
 * The line follower's parts: the avoider's board, driver and chassis (its
 * sensor and bump switches unwired), with the line sensor array on the
 * board's 5 V, mounted under the front of the chassis.
 */
export function lineFollowerParts(program = LINE_FOLLOWER): PartSpec[] {
  const board = AVOIDER.parts.find((p) => p.id === 'board')!;
  const robot = AVOIDER.parts.find((p) => p.id === 'robot')!;
  const driver = AVOIDER.parts.find((p) => p.id === 'driver')!;
  const { D3: _d3, D10: _d10, D11: _d11, D12: _d12, ...boardPins } = board.pins;
  void [_d3, _d10, _d11, _d12];
  const robotPins = Object.fromEntries(
    Object.entries(robot.pins).filter(([pin]) => !/^(sonar|bump)/.test(pin)),
  );
  return [
    {
      ...board,
      pins: {
        ...boardPins,
        D3: 'line-left',
        D10: 'line-middle',
        D11: 'line-right',
        D12: 'line-far-left',
        D13: 'line-far-right',
      },
      program,
    },
    { ...driver },
    { ...robot, pins: robotPins },
    part(
      'array',
      'line-sensor-array',
      {
        gnd: '-',
        vcc: 'logic',
        d1: 'line-far-left',
        d2: 'line-left',
        d3: 'line-middle',
        d4: 'line-right',
        d5: 'line-far-right',
      },
      { mount: 'centre' },
    ),
  ];
}

export const LINE_SENSOR_TEMPLATES: TemplateSpec[] = [
  {
    id: 'ir-dark-detector',
    topic: 'sensors',
    title: 'IR light detector',
    summary:
      'An IR phototransistor pulls its output low when infrared light shines on it. In the dark a transistor lights the LED.',
    run: 'Press **Run**. The IR light is bright, so the LED is off. Select the IR phototransistor and slide **IR light** below about 0.05 mW/cm²: the LED comes on.',
    parts: [
      res('pull-up', '+', 'sense', 10000),
      part('photo', 'ir-phototransistor', { c: 'sense', e: '-' }),
      res('base-resistor', 'sense', 'base', 10000),
      npn('transistor', 'collector', 'base'),
      ...ledWithResistor('led', '+', 'collector', 'red', 470),
    ],
  },
  {
    id: 'tcrt5000-line-detector',
    topic: 'sensors',
    title: 'Black line detector',
    summary:
      'A TCRT5000 shines infrared at the surface below and its phototransistor sees what bounces back. Over a black line little comes back, and the LED lights.',
    run: 'Press **Run**. The surface is white, so the LED is off. Select the TCRT5000 and slide **Surface below** down towards black (0): the LED comes on. Raise **Distance to the surface** and less light comes back.',
    supply: FIVE_VOLTS,
    parts: [
      res('emitter-resistor', '+', 'ir-anode', 220),
      res('pull-up', '+', 'sense', 10000),
      part('sensor', 'tcrt5000', { a: 'ir-anode', k: '-', c: 'sense', e: '-' }),
      res('base-resistor', 'sense', 'base', 10000),
      npn('transistor', 'collector', 'base'),
      ...ledWithResistor('led', '+', 'collector', 'yellow', 330),
    ],
  },
  {
    id: 'uv-meter',
    topic: 'sensors',
    title: 'UV meter',
    summary:
      'A board reads a VEML6070 UV sensor over I2C with the Adafruit_VEML6070 library and prints the UV level once a second.',
    run: 'Press **Run** and open the **Serial monitor**: it prints the UV light level. Select the UV sensor and raise **UV index**: the number goes up. The sensor board has no pull-up resistors of its own, so the two 4.7 kΩ resistors pull SDA and SCL up.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          A4: 'sda',
          A5: 'scl',
        }),
        program: VEML6070_C,
      },
      res('sda-pull-up', 'v5', 'sda', 4700),
      res('scl-pull-up', 'v5', 'scl', 4700),
      part('uv', 'veml6070-uv-sensor', { vin: 'v5', gnd: '-', sda: 'sda', scl: 'scl' }),
    ],
  },
  {
    id: 'uv-meter-python',
    topic: 'sensors',
    title: 'UV meter in Python',
    summary:
      'A Pico-style board reads a VEML6070 UV sensor with the veml6070 MicroPython module and prints the reading and its risk level.',
    run: 'Press **Run** and open the **Serial monitor**: it prints the UV reading and a risk level such as LOW or HIGH. Select the UV sensor and change **UV index** to see the risk level change.',
    parts: [
      {
        ...part('pico', 'pico-board', { GND: '-', '3V3': 'v33', GP4: 'sda', GP5: 'scl' }),
        program: VEML6070_PYTHON,
        programLanguage: 'python',
      },
      res('sda-pull-up', 'v33', 'sda', 4700),
      res('scl-pull-up', 'v33', 'scl', 4700),
      part('uv', 'veml6070-uv-sensor', { vin: 'v33', gnd: '-', sda: 'sda', scl: 'scl' }),
    ],
  },
  {
    id: 'line-follower',
    topic: 'robots',
    title: 'Line follower',
    summary:
      'A robot steers by the five sensors of a line sensor array under its front, following an oval of black tape in the Arena.',
    run: 'Choose **Arena** and press **Run**: the robot drives round the oval, turning towards the line whenever a sensor to one side sees it. On the Bench, select the array and set **Surface under sensor 2** to black (0) to see it turn left.',
    supply: { def: 'battery-pack-4aa' },
    arena: arenaPreset('oval'),
    parts: lineFollowerParts(),
  },
];
