/**
 * The Robot chassis Templates (#206, ADR-0072): a microcontroller drives the
 * chassis's two motors through an L293D and sweeps its head with the servo,
 * all from a 4 × AA battery pack, as it would on a real robot. The obstacle
 * avoider (#209) also pings the head's ultrasonic sensor and reads the bump
 * switches.
 */
import type { TemplateSpec } from '../layout';
import { part } from './parts';

/** Forwards, a spin to the left, then backwards, sweeping the head each time. */
const PROGRAM = `#include <Servo.h>

// L293D inputs: 1A and 2A drive the left motor, 3A and 4A the right.
const int LEFT_A = 4;
const int LEFT_B = 7;
const int RIGHT_A = 8;
const int RIGHT_B = 2;
const int ENABLE_LEFT = 5;
const int ENABLE_RIGHT = 6;

Servo head;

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
  digitalWrite(ENABLE_LEFT, HIGH);
  digitalWrite(ENABLE_RIGHT, HIGH);
  head.attach(9);
}

void loop() {
  drive(1, 1);
  head.write(45);
  delay(1000);
  drive(-1, 1);
  head.write(135);
  delay(1000);
  drive(-1, -1);
  head.write(90);
  delay(1000);
}
`;

/**
 * Drives forward, pinging the ultrasonic sensor; stops before anything closer
 * than 20 cm and turns right until the way ahead is clear. A bump switch
 * closing (something the sensor missed) backs it away first.
 */
const AVOIDER_PROGRAM = `#include <Servo.h>

// L293D inputs: 1A and 2A drive the left motor, 3A and 4A the right.
const int LEFT_A = 4;
const int LEFT_B = 7;
const int RIGHT_A = 8;
const int RIGHT_B = 2;
const int ENABLE_LEFT = 5;
const int ENABLE_RIGHT = 6;
// The head's ultrasonic sensor, and the bump switches (closed pulls the Pin LOW).
const int TRIG = 10;
const int ECHO = 11;
const int BUMP_LEFT = 3;
const int BUMP_RIGHT = 12;
// Stop this close to an obstacle (cm), and turn until this much is clear.
const int STOP_DISTANCE = 20;
const int CLEAR_DISTANCE = 60;

Servo head;

void drive(int left, int right) {
  digitalWrite(LEFT_A, left > 0 ? HIGH : LOW);
  digitalWrite(LEFT_B, left < 0 ? HIGH : LOW);
  digitalWrite(RIGHT_A, right > 0 ? HIGH : LOW);
  digitalWrite(RIGHT_B, right < 0 ? HIGH : LOW);
}

// One ping: the echo's length in microseconds ÷ 58 is the distance in cm.
long distanceCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH);
  return echo / 58;
}

void setup() {
  pinMode(LEFT_A, OUTPUT);
  pinMode(LEFT_B, OUTPUT);
  pinMode(RIGHT_A, OUTPUT);
  pinMode(RIGHT_B, OUTPUT);
  pinMode(ENABLE_LEFT, OUTPUT);
  pinMode(ENABLE_RIGHT, OUTPUT);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BUMP_LEFT, INPUT_PULLUP);
  pinMode(BUMP_RIGHT, INPUT_PULLUP);
  digitalWrite(ENABLE_LEFT, HIGH);
  digitalWrite(ENABLE_RIGHT, HIGH);
  head.attach(9);
  head.write(90);
}

void loop() {
  if (digitalRead(BUMP_LEFT) == LOW || digitalRead(BUMP_RIGHT) == LOW) {
    // Bumped into something the sensor missed: back away.
    drive(-1, -1);
    delay(400);
  }
  if (distanceCm() < STOP_DISTANCE) {
    drive(0, 0);
    delay(300);
    // Turn right on the spot until the way ahead is clear.
    drive(1, -1);
    while (distanceCm() < CLEAR_DISTANCE) {
      delay(20);
    }
    delay(150);
  }
  drive(1, 1);
  delay(20);
}
`;

export const ROBOTS: TemplateSpec[] = [
  {
    id: 'robot-chassis',
    topic: 'robots',
    title: 'Robot chassis',
    summary:
      'A microcontroller drives a two-wheeled robot through an L293D motor driver and turns its head with the servo.',
    run: 'Press **Run**: both wheels turn forwards, then the robot spins on the spot, then it backs up, and the head looks one way, then the other. Select the board to read and change its program.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          D2: 'right-b',
          D4: 'left-a',
          D5: 'enable-left',
          D6: 'enable-right',
          D7: 'left-b',
          D8: 'right-a',
          D9: 'head',
        }),
        program: PROGRAM,
        // Value chip (#251): where the head looks first.
        valueChips: [
          {
            id: 'head-angle',
            kind: 'number',
            label: 'angle',
            match: { before: 'head.write(' },
            unit: 'degrees',
            min: 0,
            max: 180,
            step: 5,
            componentId: 'robot',
          },
        ],
      },
      part('driver', 'motor-driver', {
        '1': 'enable-left',
        '2': 'left-a',
        '3': 'left-plus',
        '4': '-',
        '6': 'left-minus',
        '7': 'left-b',
        '8': '+',
        '9': 'enable-right',
        '10': 'right-a',
        '11': 'right-plus',
        '14': 'right-minus',
        '15': 'right-b',
        '16': 'logic',
      }),
      part('robot', 'robot-chassis', {
        leftPlus: 'left-plus',
        leftMinus: 'left-minus',
        rightPlus: 'right-plus',
        rightMinus: 'right-minus',
        servoSignal: 'head',
        servoPower: '+',
        servoGround: '-',
      }),
    ],
  },
  {
    id: 'obstacle-avoider',
    topic: 'robots',
    title: 'Obstacle avoider',
    summary:
      'A two-wheeled robot drives forwards, measures the way ahead with its ultrasonic sensor, and stops and turns before it reaches a wall.',
    run: 'Press **Run**: both wheels turn forwards. On the Bench, set the robot’s distance below 20 cm and it stops and spins until the way is clear; close a bump switch and it backs away. In the Arena its sensors read the walls instead.',
    supply: { def: 'battery-pack-4aa' },
    // A wall across the floor, its near face 80 cm ahead of the robot (forward is −z).
    arena: {
      floor: { grip: 'wood', size: { x: 4, z: 4 } },
      obstacles: [
        {
          id: 'wall',
          kind: 'box',
          position: { x: 0, y: 0, z: -0.95 },
          size: { x: 3, y: 0.3, z: 0.3 },
          rotation: 0,
        },
      ],
      start: { x: 0, z: 0, heading: 0 },
    },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          D2: 'right-b',
          D3: 'bump-left',
          D4: 'left-a',
          D5: 'enable-left',
          D6: 'enable-right',
          D7: 'left-b',
          D8: 'right-a',
          D9: 'head',
          D10: 'trig',
          D11: 'echo',
          D12: 'bump-right',
        }),
        program: AVOIDER_PROGRAM,
      },
      part('driver', 'motor-driver', {
        '1': 'enable-left',
        '2': 'left-a',
        '3': 'left-plus',
        '4': '-',
        '6': 'left-minus',
        '7': 'left-b',
        '8': '+',
        '9': 'enable-right',
        '10': 'right-a',
        '11': 'right-plus',
        '14': 'right-minus',
        '15': 'right-b',
        '16': 'logic',
      }),
      part('robot', 'robot-chassis', {
        leftPlus: 'left-plus',
        leftMinus: 'left-minus',
        rightPlus: 'right-plus',
        rightMinus: 'right-minus',
        servoSignal: 'head',
        servoPower: '+',
        servoGround: '-',
        sonarVcc: 'logic',
        sonarTrig: 'trig',
        sonarEcho: 'echo',
        sonarGnd: '-',
        bumpLeftCom: 'bump-left',
        bumpLeftNo: '-',
        bumpRightCom: 'bump-right',
        bumpRightNo: '-',
      }),
    ],
  },
];
