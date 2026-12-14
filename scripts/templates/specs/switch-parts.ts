import type { TemplateSpec } from '../layout';
import { ledWithResistor, part } from './parts';

/**
 * Templates for the switch parts (#289): the rotary selector switch, the BCD
 * thumbwheel switch, the pressure mat, the emergency stop and the footswitch.
 * The selector and the thumbwheel are read by a board; the others switch a
 * load straight from the battery.
 */

/** Reads which of four ways a rotary selector points at, and lights that mode's LED. */
export const SELECTOR_MODES = `// The selector's common (C) is on GND. With INPUT_PULLUP,
// the way the knob points at reads LOW and the others read HIGH.
int wayPins[4] = {2, 3, 4, 5};
int ledPins[4] = {9, 10, 11, 12};
int shown = -1;

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 4; i++) {
    pinMode(wayPins[i], INPUT_PULLUP);
    pinMode(ledPins[i], OUTPUT);
  }
}

void loop() {
  int mode = 0;
  for (int i = 0; i < 4; i++) {
    if (digitalRead(wayPins[i]) == LOW) {
      mode = i + 1;
    }
  }
  for (int i = 0; i < 4; i++) {
    digitalWrite(ledPins[i], mode == i + 1 ? HIGH : LOW);
  }
  if (mode != shown) {
    shown = mode;
    Serial.print("Mode: ");
    Serial.println(mode);
  }
}
`;

/** Adds up the thumbwheel's four BCD bits into a digit, and lights the LED for 7. */
export const THUMBWHEEL_DIGIT = `// The thumbwheel's common (C) is on GND. Each bit that is on
// joins its Pin to C, so with INPUT_PULLUP it reads LOW.
int bitPins[4] = {2, 3, 4, 5};
int bitValues[4] = {1, 2, 4, 8};
int shown = -1;

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 4; i++) {
    pinMode(bitPins[i], INPUT_PULLUP);
  }
  pinMode(9, OUTPUT);
}

void loop() {
  int digit = 0;
  for (int i = 0; i < 4; i++) {
    if (digitalRead(bitPins[i]) == LOW) {
      digit = digit + bitValues[i];
    }
  }
  // The secret digit is 7.
  digitalWrite(9, digit == 7 ? HIGH : LOW);
  if (digit != shown) {
    shown = digit;
    Serial.print("Digit: ");
    Serial.println(digit);
  }
}
`;

const NANO_POWER = { VIN: '+', GND: '-', GND2: '-' };

export const SWITCH_PARTS: readonly TemplateSpec[] = [
  {
    id: 'rotary-mode-picker',
    topic: 'switches-and-buttons',
    title: 'Rotary mode picker',
    summary:
      'A rotary selector switch joins its common to one of twelve ways. Four of them go to board Pins, and the board lights the LED for the mode the knob points at.',
    run: 'Press **Run** and open the **Serial monitor**. Click the knob to step it round, or drag it. Ways 1 to 4 each light their own LED and print the mode. Ways 5 to 12 are not wired, so all the LEDs go out.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          D2: 'w1',
          D3: 'w2',
          D4: 'w3',
          D5: 'w4',
          D9: 'l1',
          D10: 'l2',
          D11: 'l3',
          D12: 'l4',
        }),
        program: SELECTOR_MODES,
      },
      part('selector', 'rotary-selector-switch', {
        com: '-',
        p1: 'w1',
        p2: 'w2',
        p3: 'w3',
        p4: 'w4',
      }),
      ...ledWithResistor('led1', 'l1', '-', 'red', 330),
      ...ledWithResistor('led2', 'l2', '-', 'yellow', 330),
      ...ledWithResistor('led3', 'l3', '-', 'green', 330),
      ...ledWithResistor('led4', 'l4', '-', 'blue', 330),
    ],
  },
  {
    id: 'thumbwheel-digit',
    topic: 'switches-and-buttons',
    title: 'Thumbwheel digit',
    summary:
      'A BCD thumbwheel switch gives its digit as four bits: 1, 2, 4 and 8. The board adds up the bits that read LOW and lights the LED for the secret digit, 7.',
    run: 'Press **Run** and open the **Serial monitor**. Click + or − on the thumbwheel: the board prints each digit. At 7, bits 1, 2 and 4 are on and the LED lights.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          D2: 'b1',
          D3: 'b2',
          D4: 'b4',
          D5: 'b8',
          D9: 'd9',
        }),
        program: THUMBWHEEL_DIGIT,
      },
      part('wheel', 'bcd-thumbwheel', { c: '-', b1: 'b1', b2: 'b2', b4: 'b4', b8: 'b8' }),
      ...ledWithResistor('led', 'd9', '-', 'green', 330),
    ],
  },
  {
    id: 'doormat-alarm',
    topic: 'switches-and-buttons',
    title: 'Doormat alarm',
    summary:
      'A pressure mat closes its alarm contacts when someone steps on it, and the buzzer sounds. Its tamper loop is always closed, so the green LED shows the cable is whole.',
    run: 'Press **Run** and turn on sound. The green LED is lit: the tamper loop is whole. Click and hold the mat to step on it: the buzzer sounds until you step off.',
    parts: [
      part('mat', 'pressure-mat', { a1: '+', a2: 'bell', t1: '+', t2: 'loop' }),
      part('buzzer', 'active-buzzer', { positive: 'bell', negative: '-' }),
      ...ledWithResistor('armed', 'loop', '-', 'green', 1000),
    ],
  },
  {
    id: 'emergency-stop-motor',
    topic: 'switches-and-buttons',
    title: 'Emergency stop',
    summary:
      'An emergency stop is normally closed: the motor runs until you hit the red button. It latches, so the motor stays stopped until you twist it free.',
    run: 'Press **Run**: the motor spins. Click the red button to hit it: the motor stops, and stays stopped. Click it again to twist it free, and the motor starts.',
    parts: [
      part('stop', 'emergency-stop', { '11': '+', '12': 'run' }),
      part('motor', 'dc-motor', { positive: 'run', negative: '-' }),
    ],
  },
  {
    id: 'footswitch-lights',
    topic: 'switches-and-buttons',
    title: 'Foot pedal lights',
    summary:
      'A footswitch is a changeover switch you press with your foot. Its common goes to NC while the pedal is up, and to NO while it is down.',
    run: 'Press **Run**: the green LED is lit, from NC. Hold the pedal down: the red LED lights from NO, and the green one goes out.',
    parts: [
      part('pedal', 'footswitch', { com: '+', no: 'down', nc: 'up' }),
      ...ledWithResistor('red', 'down', '-', 'red', 470),
      ...ledWithResistor('green', 'up', '-', 'green', 1000),
    ],
  },
];
