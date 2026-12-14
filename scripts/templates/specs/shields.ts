/**
 * Templates for the starter-kit Shields (#280, ADR-0096): each Shield stacked
 * on an Uno-style board, which runs a sample C Program through it. The
 * Uno-style board takes C only, so these Programs are C.
 */
import type { TemplateSpec } from '../layout';
import { ledWithResistor, part } from './parts';

const topic = 'microcontroller-boards';

/** The Uno-style board, powered from the battery on VIN. */
const uno = (program: string, pins: Readonly<Record<string, string>> = {}) => ({
  ...part('uno', 'uno-board', { VIN: '+', GND: '-', ...pins }),
  program,
});

export const MOTOR_SHIELD_C = `#include <AFMotor.h>

// A DC motor on the motor shield's M1 terminals.
AF_DCMotor motor(1);

void setup() {
  Serial.begin(9600);
  motor.setSpeed(200);  // 0 to 255
}

void loop() {
  Serial.println("Forwards");
  motor.run(FORWARD);
  delay(2000);
  Serial.println("Stop");
  motor.run(RELEASE);
  delay(1000);
  Serial.println("Backwards");
  motor.run(BACKWARD);
  delay(2000);
  motor.run(RELEASE);
  delay(1000);
}
`;

export const KEYPAD_C = `#include <LiquidCrystal.h>

// The LCD keypad shield: RS on 8, E on 9, D4 to D7 on 4 to 7.
LiquidCrystal lcd(8, 9, 4, 5, 6, 7);

// The five buttons share A0: each pulls it to a different voltage.
const char* button(int a0) {
  if (a0 < 60) return "RIGHT ";
  if (a0 < 200) return "UP    ";
  if (a0 < 400) return "DOWN  ";
  if (a0 < 600) return "LEFT  ";
  if (a0 < 800) return "SELECT";
  return "none  ";
}

void setup() {
  lcd.begin(16, 2);
  lcd.print("Press a button");
}

void loop() {
  int a0 = analogRead(A0);
  lcd.setCursor(0, 1);
  lcd.print(button(a0));
  lcd.print(" ");
  lcd.print(a0);
  lcd.print("   ");
  delay(100);
}
`;

export const SENSOR_SHIELD_C = `#include <Servo.h>

// A servo plugged into the sensor shield's column for pin 9 (S, V, G).
Servo arm;

void setup() {
  arm.attach(9);
}

void loop() {
  arm.write(20);
  delay(800);
  arm.write(160);
  delay(800);
}
`;

export const PROTO_SHIELD_C = `// An LED on the prototyping shield, wired from pin 13 of its header.
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}
`;

export const SHIELD_TEMPLATES: readonly TemplateSpec[] = [
  {
    id: 'motor-shield-dc-motor',
    topic,
    title: 'DC motor on a motor shield',
    summary:
      'A motor shield stacked on an Uno-style board drives a DC motor on M1 with the AFMotor library: forwards, stop, backwards.',
    run: 'Press **Run**. The motor turns one way for two seconds, stops, then turns the other way. The battery powers the board on VIN and the motors on EXT_PWR: take the EXT_PWR wire off and the motor stops, though the board still runs.',
    parts: [uno(MOTOR_SHIELD_C), part('motor', 'dc-motor', { positive: 'm1a', negative: 'm1b' })],
    shields: [
      {
        kind: 'motor-shield',
        on: 'uno',
        wires: [
          ['M1A', 'm1a'],
          ['M1B', 'm1b'],
          ['EXT+', '+'],
          ['EXT-', '-'],
        ],
      },
    ],
  },
  {
    id: 'lcd-keypad-shield-buttons',
    topic,
    title: 'Buttons on an LCD keypad shield',
    summary:
      'An LCD keypad shield on an Uno-style board shows which of its five buttons is held, read from one analogue pin, A0.',
    run: 'Press **Run**, then hold each button on the shield. The LCD shows its name and the number `analogRead(A0)` gives: about 0 for RIGHT, 145 UP, 329 DOWN, 505 LEFT and 741 SELECT.',
    parts: [uno(KEYPAD_C)],
    shields: [{ kind: 'lcd-keypad-shield', on: 'uno' }],
  },
  {
    id: 'sensor-shield-servo',
    topic,
    title: 'Servo on a sensor shield',
    summary:
      'A sensor shield on an Uno-style board gives every pin a G, V, S column of three. A servo on pin 9’s column sweeps back and forth.',
    run: 'Press **Run**. The servo swings between 20° and 160°. Its three wires go to S, V and G of the column for pin 9: signal, 5 V and ground, all from one header.',
    parts: [uno(SENSOR_SHIELD_C), part('arm', 'servo', { gnd: '-', vplus: 'v5', signal: 'sig' })],
    shields: [
      {
        kind: 'sensor-shield',
        on: 'uno',
        wires: [
          ['D9-s', 'sig'],
          ['D9-v', 'v5'],
        ],
      },
    ],
  },
  {
    id: 'prototyping-shield-blink',
    topic,
    title: 'Blink through a prototyping shield',
    summary:
      'A prototyping shield stacked on an Uno-style board passes every header pin up to its top. An LED wired from its pin 13 socket blinks with the board.',
    run: 'Press **Run**. The LED blinks once a second. Its wire goes into the shield’s 13 socket, not the board’s: the shield’s stacking header joins the two with no wire.',
    parts: [
      uno(PROTO_SHIELD_C, { D13: 'd13' }),
      ...ledWithResistor('led', 'd13', '-', 'green', 330),
    ],
    shields: [{ kind: 'prototyping-shield', on: 'uno' }],
  },
];
