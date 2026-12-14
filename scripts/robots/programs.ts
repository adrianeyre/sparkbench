/**
 * The robot Missions' and Challenges' Circuits (#211): the obstacle-avoider
 * Template's wiring (ADR-0072), a microcontroller driving the Robot chassis'
 * motors through the L293D-style motor driver from a 4 × AA pack, with its
 * head's servo, ultrasonic sensor and bump switches, and a Program per item.
 * Nothing here runs in the app.
 */
import type { ArenaDescription, ArenaGoal, ArenaObstacle } from '../../src/model/arena';
import type { PartSpec } from '../templates/layout';
import { ROBOTS } from '../templates/specs/robots';

/** The obstacle avoider's parts: the board, the driver and the chassis, every terminal wired. */
const AVOIDER = ROBOTS.find((t) => t.id === 'obstacle-avoider')!;

/** The avoider's Program, unchanged (it stops before a wall and turns away). */
export const AVOIDER_PROGRAM = AVOIDER.parts.find((p) => p.id === 'board')!.program!;

/** The robot's parts with this Program on the board. */
export function robotParts(program: string): PartSpec[] {
  return AVOIDER.parts.map((p) => (p.id === 'board' ? { ...p, program } : { ...p }));
}

export const ROBOT_SUPPLY = { def: 'battery-pack-4aa' } as const;

const PINS = `// L293D inputs: 1A and 2A drive the left motor, 3A and 4A the right.
const int LEFT_A = 4;
const int LEFT_B = 7;
const int RIGHT_A = 8;
const int RIGHT_B = 2;
const int ENABLE_LEFT = 5;
const int ENABLE_RIGHT = 6;`;

const SONAR_PINS = `
// The head's ultrasonic sensor.
const int TRIG = 10;
const int ECHO = 11;`;

const DRIVE = `
// 1 turns a wheel forwards, -1 backwards and 0 stops it.
void drive(int left, int right) {
  digitalWrite(LEFT_A, left > 0 ? HIGH : LOW);
  digitalWrite(LEFT_B, left < 0 ? HIGH : LOW);
  digitalWrite(RIGHT_A, right > 0 ? HIGH : LOW);
  digitalWrite(RIGHT_B, right < 0 ? HIGH : LOW);
}`;

const DISTANCE = `
// One ping: the echo's length in microseconds ÷ 58 is the distance in cm.
long distanceCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH);
  return echo / 58;
}`;

/** Stops the robot for good: the end of a Program that runs once. */
export const STOP = `  drive(0, 0);
  // Done: wait here for ever.
  while (true) {
    delay(1000);
  }`;

/**
 * A robot Program: the pins, `drive` (and `distanceCm` with the sensor), a
 * `setup` that readies them and points the head ahead, and this `loop` body.
 */
export function robotProgram(loop: string, options: { sensor?: boolean } = {}): string {
  const sensor = options.sensor ?? false;
  return `#include <Servo.h>

${PINS}${sensor ? SONAR_PINS : ''}

Servo head;
${DRIVE}
${sensor ? `${DISTANCE}\n` : ''}
void setup() {
  pinMode(LEFT_A, OUTPUT);
  pinMode(LEFT_B, OUTPUT);
  pinMode(RIGHT_A, OUTPUT);
  pinMode(RIGHT_B, OUTPUT);
  pinMode(ENABLE_LEFT, OUTPUT);
  pinMode(ENABLE_RIGHT, OUTPUT);
${sensor ? '  pinMode(TRIG, OUTPUT);\n  pinMode(ECHO, INPUT);\n' : ''}  digitalWrite(ENABLE_LEFT, HIGH);
  digitalWrite(ENABLE_RIGHT, HIGH);
  head.attach(9);
  head.write(90);
}

void loop() {
${loop}
}
`;
}

/** A wooden floor this size (m) with the robot starting at (x, z), facing −z unless turned. */
export function arena(
  size: number,
  start: { x: number; z: number; heading?: number },
  obstacles: ArenaObstacle[] = [],
  goals: ArenaGoal[] = [],
  grip: ArenaDescription['floor']['grip'] = 'wood',
): ArenaDescription {
  return {
    floor: { grip, size: { x: size, z: size } },
    obstacles,
    start: { x: start.x, z: start.z, heading: start.heading ?? 0 },
    ...(goals.length > 0 && { goals }),
  };
}

/** A goal zone on the floor (or `y` m up), `x` × `z` m, its middle at (px, pz). */
export function goal(id: string, px: number, pz: number, x: number, z: number, y = 0): ArenaGoal {
  return { id, position: { x: px, y, z: pz }, size: { x, z }, rotation: 0 };
}

/** A box on the floor: its middle at (px, pz), `x` × `y` (tall) × `z` m. */
export function box(
  id: string,
  px: number,
  pz: number,
  x: number,
  y: number,
  z: number,
): ArenaObstacle {
  return { id, kind: 'box', position: { x: px, y: 0, z: pz }, size: { x, y, z }, rotation: 0 };
}
