/** Backfill Missions: #299 Switches and buttons (ADR-0099). */
import { button, led, ledWithResistor, part, res, toggle } from '../../templates/specs/parts';
import type { PartSelector } from '../../../src/model/checks/types';
import {
  any,
  current,
  exists,
  fam,
  MINUS,
  netVoltage,
  noShort,
  pin,
  PLUS,
  sameNet,
  serialContains,
  series,
  type MissionSpec,
} from '../types';

const PUSH = fam('push-buttons');
const ON_OFF = fam('on-off-switches');
const CHANGEOVER = fam('changeover-switches');
const LIMIT = fam('limit-switches');
const DIPS = fam('dip-switches');
const RELAYS = fam('relays');

/** Either leg of a two-leg part shares a column with the resistor's far end. */
const touches = (reason: string, kind: PartSelector) =>
  any(reason, [
    sameNet(reason, pin(kind, '1'), pin('resistor', '2')),
    sameNet(reason, pin(kind, '2'), pin('resistor', '2')),
  ]);

const SHORT = 'The + and − sides are joined directly. Remove the Wire that joins them.';

/** The 4×4 keypad scanned with the Keypad library; each key press is printed. */
const KEYPAD_C = `#include <Keypad.h>

// The 4x4 keypad: 4 row Pins and 4 column Pins. The library scans them.
const byte ROWS = 4;
const byte COLS = 4;
char keys[ROWS][COLS] = {
  {'1', '2', '3', 'A'},
  {'4', '5', '6', 'B'},
  {'7', '8', '9', 'C'},
  {'*', '0', '#', 'D'}
};
byte rowPins[ROWS] = {9, 8, 7, 6};
byte colPins[COLS] = {5, 4, 3, 2};
Keypad keypad = Keypad(makeKeymap(keys), rowPins, colPins, ROWS, COLS);

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  Serial.println("Press a key.");
}

void loop() {
  char key = keypad.getKey();
  if (key != NO_KEY) {
    Serial.print("Key: ");
    Serial.println(key);
  }
  // The LED stays lit while a key is held down.
  digitalWrite(13, keypad.getState() == PRESSED || keypad.getState() == HOLD ? HIGH : LOW);
}
`;

/** Four keys on four Pins with pull-ups: each key lights the LED in the same place. */
const STRIP_C = `// The 1x4 keypad: COM to GND, and each key to its own Pin.
// A key reads LOW while it is pressed.
int keyPins[4] = {2, 3, 4, 5};
int ledPins[4] = {9, 10, 11, 12};

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 4; i++) {
    pinMode(keyPins[i], INPUT_PULLUP);
    pinMode(ledPins[i], OUTPUT);
  }
}

void loop() {
  for (int i = 0; i < 4; i++) {
    bool down = digitalRead(keyPins[i]) == LOW;
    digitalWrite(ledPins[i], down ? HIGH : LOW);
    if (down) {
      Serial.print("Key ");
      Serial.println(i + 1);
    }
  }
  delay(50);
}
`;

/** The Encoder library counts the knob's clicks; the count sets the LED's brightness. */
const ENCODER_C = `#include <Encoder.h>

// The Encoder library counts 4 steps for each click of the knob.
Encoder knob(2, 3);
long shown = -1;

void setup() {
  Serial.begin(9600);
  pinMode(4, INPUT_PULLUP);
  pinMode(9, OUTPUT);
}

void loop() {
  long clicks = knob.read() / 4;
  if (clicks < 0) {
    clicks = 0;
    knob.write(0);
  }
  if (clicks > 10) {
    clicks = 10;
    knob.write(40);
  }
  // Press the knob to go back to 0.
  if (digitalRead(4) == LOW) {
    clicks = 0;
    knob.write(0);
  }
  if (clicks != shown) {
    shown = clicks;
    Serial.print("Brightness: ");
    Serial.println(clicks);
    analogWrite(9, clicks * 25);
  }
}
`;

/** The joystick's two voltages on A0 and A1, and its push switch. */
const JOYSTICK_C = `// The joystick gives two voltages: X on A0 and Y on A1.
// The LEDs brighten as you push the stick right and up.
void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);
  pinMode(9, OUTPUT);
  pinMode(10, OUTPUT);
}

void loop() {
  int x = analogRead(A0);
  int y = analogRead(A1);
  bool pressed = digitalRead(2) == LOW;
  analogWrite(9, x / 4);
  analogWrite(10, y / 4);
  Serial.print("X: ");
  Serial.print(x);
  Serial.print("  Y: ");
  Serial.print(y);
  Serial.println(pressed ? "  pressed" : "");
  delay(200);
}
`;

/** A 5-way switch on five Pins and an AD keypad on one analog Pin. */
const MENU_C = `// The 5-way switch: one Pin for each way, LOW while pushed.
// The AD keypad: 5 buttons on A0, each with its own reading.
int navPins[5] = {2, 3, 4, 5, 6};
String navNames[5] = {"Up", "Down", "Left", "Right", "Middle"};

String adButton(int reading) {
  if (reading < 70) return "Button 1";
  if (reading < 240) return "Button 2";
  if (reading < 420) return "Button 3";
  if (reading < 620) return "Button 4";
  if (reading < 880) return "Button 5";
  return "";
}

String shown = "";

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  for (int i = 0; i < 5; i++) {
    pinMode(navPins[i], INPUT_PULLUP);
  }
}

void loop() {
  String now = adButton(analogRead(A0));
  for (int i = 0; i < 5; i++) {
    if (digitalRead(navPins[i]) == LOW) {
      now = navNames[i];
    }
  }
  if (now != shown) {
    if (now != "") {
      Serial.println(now);
    }
    shown = now;
  }
  digitalWrite(13, now != "" ? HIGH : LOW);
  delay(10);
}
`;

const NANO_POWER = { VIN: '+', GND: '-', GND2: '-' };

export const SWITCHES: MissionSpec[] = [
  {
    id: 'pick-a-push-button',
    topic: 'switches-and-buttons',
    title: 'Pick a push button',
    summary:
      'Push buttons come in many sizes. They all work the same way: current flows only while you press.',
    complete:
      'Your LED lit while you held the button down. A small push button, a 12 mm tactile button and a big arcade button all do this job. They differ in size and feel, but each one is a switch that closes while pressed.',
    parts: [
      res('resistor', '+', 'a', 470),
      button('button', 'a', 'b'),
      led('lamp', 'b', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-button',
        text: 'A 470 Ω resistor is on the board. Add a **push button** after it, so its legs sit between the resistor and an empty column. A plain **push button** is a good start. A **12 mm tactile button** or an **arcade button** will do too.',
        add: ['button'],
        check: [exists('needs-button', PUSH), noShort(), touches('button-not-in-place', PUSH)],
      },
      {
        id: 'add-led',
        text: 'Add the **LED** after the button, with its long leg by the button and its short leg to −. Press **Run**. Select the button and use **Press and hold**. The LED lights while you hold it.',
        add: ['lamp'],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.2 }],
        check: [
          exists('needs-led', 'led'),
          series('led-not-in-place', ['resistor', PUSH, 'led'], PLUS, MINUS),
          current('led-current', 'led', { min: 0.004, max: 0.025 }, { tooLow: 'led-dark' }),
        ],
      },
    ],
    hints: {
      'needs-button':
        'Drag a push button from the **Parts** drawer onto the board. Any kind will do.',
      'short-circuit': SHORT,
      'button-not-in-place':
        'One leg of the button must share a column with the resistor. The other leg goes to an empty column.',
      'needs-led': 'Drag an LED from the **Parts** drawer onto the board.',
      'led-not-in-place':
        'The loop must go + rail, resistor, button, LED, − rail. The LED’s long leg goes by the button.',
      'led-current': 'The LED current is not right yet.',
      'led-dark':
        'The LED is dark. Select the button and hold **Press and hold**, and check the LED faces the right way.',
    },
    deeper: {
      'button-sizes':
        'A push button is a **momentary** switch: it springs open when you let go. The 12 mm tactile button has a bigger cap and a firmer click. An arcade button is the same switch under a big cap you can slap. Inside, all three are two metal contacts that touch while pressed.',
    },
  },
  {
    id: 'pick-an-on-off-switch',
    topic: 'switches-and-buttons',
    title: 'Pick an on-off switch',
    summary:
      'A toggle, a rocker, a key switch and a latching button all stay where you leave them.',
    complete:
      'Your switch kept the LED on until you turned it off. A toggle switch, a rocker switch, a mini toggle switch, a key switch and a latching push button all do this. Each one is open or closed, and it stays that way.',
    parts: [
      res('resistor', '+', 'a', 470),
      toggle('switch', 'a', 'b', true),
      led('lamp', 'b', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-switch',
        text: 'A 470 Ω resistor is on the board. Add a **switch** after it. A **toggle switch** is a good start. A **rocker switch**, **mini toggle switch**, **key switch** or **latching push button** will do too.',
        add: ['switch'],
        play: [{ set: ['switch', 'on', false] }],
        check: [exists('needs-switch', ON_OFF), noShort(), touches('switch-not-in-place', ON_OFF)],
      },
      {
        id: 'add-led',
        text: 'Add the **LED** after the switch, with its long leg by the switch and its short leg to −. Select the switch and tick **Switch on**. Press **Run**.',
        add: ['lamp'],
        play: [{ set: ['switch', 'on', true] }, { run: 0.2 }],
        check: [
          exists('needs-led', 'led'),
          series('led-not-in-place', ['resistor', ON_OFF, 'led'], PLUS, MINUS),
          current('led-current', 'led', { min: 0.004, max: 0.025 }, { tooLow: 'led-dark' }),
        ],
      },
    ],
    hints: {
      'needs-switch':
        'Drag a switch from the **Parts** drawer onto the board. Any on-off kind will do.',
      'short-circuit': SHORT,
      'switch-not-in-place':
        'One leg of the switch must share a column with the resistor. The other leg goes to an empty column.',
      'needs-led': 'Drag an LED from the **Parts** drawer onto the board.',
      'led-not-in-place':
        'The loop must go + rail, resistor, switch, LED, − rail. The LED’s long leg goes by the switch.',
      'led-current': 'The LED current is not right yet.',
      'led-dark':
        'The LED is dark. Select the switch and tick **Switch on**, and check the LED faces the right way.',
    },
    deeper: {
      'latching-button':
        'A latching push button looks like a push button, but it clicks in and stays in, then clicks out the next time. A key switch only turns with the right key, so it keeps others from switching a machine on. A rocker switch is a toggle you press at either end. They are all single-pole, single-throw: one path, open or closed.',
    },
  },
  {
    id: 'pick-a-changeover-switch',
    topic: 'switches-and-buttons',
    title: 'Pick a changeover switch',
    summary:
      'A changeover switch has a middle leg that joins one side or the other. Use one to choose between two lights.',
    complete:
      'Your switch picked the light. Its middle leg joins side 1 or side 2, never both. A slide switch, a toggle SPDT switch and a mini slide switch all work this way.',
    parts: [
      part('selector', 'slide-switch', { common: '+', '1': 'one', '2': 'two' }, { on: true }),
      ...ledWithResistor('red', 'one', '-', 'red', 470),
      ...ledWithResistor('green', 'two', '-', 'green', 470),
    ],
    steps: [
      {
        id: 'add-switch',
        text: 'A red LED and a green LED are on the board, each with its resistor. Add a **changeover switch** with its middle leg by the red wire. One outer leg goes to the red LED’s resistor, and the other to the green LED’s resistor. A **slide switch** is a good start. A **toggle SPDT switch** or a **mini slide switch** will do too. Press **Run**. The red LED lights.',
        add: ['selector'],
        play: [{ set: ['selector', 'on', false] }, { run: 0.2 }],
        check: [
          exists('needs-switch', CHANGEOVER),
          noShort(),
          sameNet('common-not-to-plus', pin(CHANGEOVER, 'common'), PLUS),
          current(
            'red-current',
            { kind: 'led', settings: { colour: { oneOf: ['red'] } } },
            { min: 0.004, max: 0.025 },
            { tooLow: 'red-off' },
          ),
        ],
      },
      {
        id: 'flip',
        tip: 'Select the switch, then tick **Switch on**. Press **Run**.',
        text: 'Select the switch and tick **Switch on**. Press **Run**. Now the green LED lights, and the red one goes out.',
        play: [{ set: ['selector', 'on', true] }, { run: 0.2 }],
        check: [
          current(
            'green-current',
            { kind: 'led', settings: { colour: { oneOf: ['green'] } } },
            { min: 0.004, max: 0.025 },
            { tooLow: 'green-off' },
          ),
          current(
            'red-still-on',
            { kind: 'led', settings: { colour: { oneOf: ['red'] } } },
            { max: 0.0005 },
          ),
        ],
      },
    ],
    hints: {
      'needs-switch': 'Drag a changeover switch from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'common-not-to-plus': 'The switch’s middle leg (C) must share a column with the red wire.',
      'red-current': 'The red LED current is not right yet.',
      'red-off':
        'The red LED is off. One outer leg must share a column with the red LED’s resistor. Is **Switch on** ticked? Untick it.',
      'green-current': 'The green LED current is not right yet.',
      'green-off':
        'The green LED is off. The other outer leg must share a column with the green LED’s resistor. Is **Switch on** ticked?',
      'red-still-on':
        'The red LED is still lit. A changeover switch joins only one side at a time: tick **Switch on**.',
    },
    deeper: {
      'spdt-names':
        'This kind of switch is called **SPDT**: single pole, double throw. A slide switch, a toggle SPDT switch and a mini slide switch all have three legs. The middle one is the **common**. It always joins one of the two outer legs.',
    },
  },
  {
    id: 'pick-a-limit-switch',
    topic: 'switches-and-buttons',
    title: 'Pick a limit switch',
    summary:
      'A limit switch has a lever. A moving part presses it to say “I have gone far enough”.',
    complete:
      'Your LED lit while the lever was pressed. A limit switch and a roller microswitch are the same switch with different levers. A roller lever lets a moving part roll over it without wearing it out.',
    parts: [
      res('resistor', '+', 'a', 470),
      part('limit', 'limit-switch', { '1': 'a', '2': 'b' }),
      led('lamp', 'b', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-limit',
        text: 'A 470 Ω resistor and an LED are on the board. Add a **limit switch** between them. A **microswitch** is a good start. A **roller microswitch** will do too.',
        add: ['limit'],
        check: [
          exists('needs-limit', LIMIT),
          noShort(),
          series('limit-not-in-place', ['resistor', LIMIT, 'led'], PLUS, MINUS),
        ],
      },
      {
        id: 'press-lever',
        tip: 'Press **Run**. Select the switch and use **Press and hold**.',
        text: 'Press **Run**. Select the switch and use **Press and hold**, as a moving part would. The LED lights while the lever is down.',
        play: [{ stimulus: ['limit', 'pressed', true] }, { run: 0.2 }],
        check: [current('led-current', 'led', { min: 0.004, max: 0.025 }, { tooLow: 'led-dark' })],
      },
    ],
    hints: {
      'needs-limit': 'Drag a limit switch from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'limit-not-in-place':
        'The switch goes between the resistor and the LED: one leg in the resistor’s column, the other in the LED’s long-leg column.',
      'led-current': 'The LED current is not right yet.',
      'led-dark':
        'The LED is dark. Select the switch and hold **Press and hold**. Check the legs share the right columns.',
    },
    deeper: {
      'end-stops':
        'A 3D printer and a garage door use limit switches as **end stops**. When the moving part hits the lever, the switch changes and the controller stops the motor. A roller on the lever is gentler on the moving part.',
    },
  },
  {
    id: 'pick-a-dip-switch',
    topic: 'switches-and-buttons',
    title: 'Pick a DIP switch',
    summary:
      'A DIP switch is a row of tiny switches in one chip-shaped case. They come with 2, 4 or 8 switches.',
    complete:
      'Your LED lit when you turned switch 1 on. Each tiny switch joins one leg to the leg straight across from it. A 2-way, a 4-way and an 8-way DIP switch all work like this. They only differ in how many switches they hold.',
    parts: [
      res('resistor', '+', 'a', 470),
      part(
        'dip',
        'dip-switch',
        { '1': 'a', '2': '-', '3': '-', '4': '-', '5': '-', '6': '-', '7': '-', '8': 'b' },
        { on1: true },
      ),
      led('lamp', 'b', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-dip',
        text: 'A 470 Ω resistor and an LED are on the board. Add a **DIP switch** across the gap in the middle of the breadboard. Its leg 1 goes in the resistor’s column. The leg straight across the gap from leg 1 goes in the LED’s long-leg column. A **DIP switch** (4-way) is a good start. A **DIP switch 2-way** or **8-way** will do too.',
        add: ['dip'],
        play: [{ set: ['dip', 'on1', false] }],
        check: [
          exists('needs-dip', DIPS),
          noShort(),
          series('dip-not-in-place', ['resistor', DIPS, 'led'], PLUS, MINUS),
        ],
      },
      {
        id: 'switch-on',
        tip: 'Select the DIP switch and tick **Switch 1 on**. Press **Run**.',
        text: 'Select the DIP switch and tick **Switch 1 on**. Press **Run**. The LED lights.',
        play: [{ set: ['dip', 'on1', true] }, { run: 0.2 }],
        check: [current('led-current', 'led', { min: 0.004, max: 0.025 }, { tooLow: 'led-dark' })],
      },
    ],
    hints: {
      'needs-dip': 'Drag a DIP switch from the **Parts** drawer onto the board. Any size will do.',
      'short-circuit': SHORT,
      'dip-not-in-place':
        'Leg 1 of the DIP switch must share a column with the resistor. The leg across the gap from it must share the LED’s long-leg column.',
      'led-current': 'The LED current is not right yet.',
      'led-dark':
        'The LED is dark. Tick **Switch 1 on**, and check the two legs are directly across from each other.',
    },
    deeper: {
      'dip-pairs':
        'In a DIP switch, switch 1 joins leg 1 to the leg opposite it, switch 2 joins leg 2 to the leg opposite it, and so on. A 2-way DIP has 4 legs. A 4-way has 8. An 8-way has 16. Because the number of the opposite leg changes with the size, look at the number printed on the case.',
    },
  },
  {
    id: 'pick-a-relay',
    topic: 'thyristors-and-power-switching',
    title: 'Pick a relay',
    summary:
      'A relay is a switch worked by a magnet. Its coil needs the right voltage: 3, 5, 12 or 24 V.',
    complete:
      'The coil clicked the relay over, and the contacts lit the LED. A 3 V, 5 V, 12 V or 24 V relay all work, but each one needs a supply that matches its coil. The coil and the contacts are not joined, so a small circuit can switch a different one.',
    supply: { def: 'dc-supply', settings: { voltage: 5 } },
    parts: [
      part('relay', 'relay-12v', { coil1: '+', coil2: '-', com: '+', no: 'closed' }),
      ...ledWithResistor('lamp', 'closed', '-', 'green', 1000),
    ],
    steps: [
      {
        id: 'add-relay',
        text: 'A green LED with a 1 kΩ resistor is on the board. Add a **relay**. Its **C1** Pin goes by the red wire and its **C2** Pin by the black wire. Its **COM** Pin goes by the red wire, and its **NO** Pin to the resistor. Use the **12 V relay**, or any other: **3 V**, **5 V** or **24 V**.',
        add: ['relay'],
        check: [
          exists('needs-relay', RELAYS),
          noShort(),
          sameNet('coil1-not-to-plus', pin(RELAYS, 'coil1'), PLUS),
          sameNet('coil2-not-to-minus', pin(RELAYS, 'coil2'), MINUS),
          sameNet('com-not-to-plus', pin(RELAYS, 'com'), PLUS),
          sameNet('no-not-to-lamp', pin(RELAYS, 'no'), pin('resistor', '1')),
        ],
      },
      {
        id: 'match-coil',
        tip: 'Select the **DC supply** and set its **Voltage** to match the relay’s coil. Press **Run**.',
        text: 'Select the **DC supply** and set its **Voltage** to match the relay’s coil: 12 V for the 12 V relay. Press **Run**. The relay clicks over and the LED lights.',
        play: [{ set: ['supply', 'voltage', 12] }, { run: 0.5 }],
        check: [
          netVoltage('coil-current', pin(RELAYS, 'coil1'), { min: 2.5 }, { tooLow: 'coil-weak' }),
          current('lamp-current', 'led', { min: 0.0005, max: 0.03 }, { tooLow: 'lamp-dark' }),
        ],
      },
    ],
    hints: {
      'needs-relay': 'Drag a relay from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'coil1-not-to-plus': 'The relay’s C1 Pin must share a column with the red wire.',
      'coil2-not-to-minus': 'The relay’s C2 Pin must share a column with the black wire.',
      'com-not-to-plus': 'The relay’s COM Pin must share a column with the red wire.',
      'no-not-to-lamp': 'The relay’s NO Pin must share a column with the resistor’s free leg.',
      'coil-current': 'The coil current is not right yet.',
      'coil-weak':
        'Almost no current flows through the coil. Is the coil across the red and black wires?',
      'lamp-current': 'The LED current is not right yet.',
      'lamp-dark':
        'The LED is dark, so the relay has not clicked over. Set the **DC supply** voltage to match the relay’s coil.',
    },
    deeper: {
      'coil-voltages':
        'A relay’s coil works like a resistor. A 5 V relay coil is about 70 Ω, so it takes about 70 mA at 5 V. A 12 V coil is about 400 Ω and takes 30 mA. A 24 V coil is about 1600 Ω and takes 15 mA. A relay needs about three quarters of its coil voltage to pull in, and lets go at about a tenth.',
    },
  },
  {
    id: 'type-on-a-keypad',
    topic: 'switches-and-buttons',
    title: 'Type on a keypad',
    summary:
      'A 4×4 keypad is sixteen keys in a grid. A board scans the rows and columns to find which key you pressed.',
    complete:
      'The board saw your key and printed its legend. A 4×4 keypad has 8 wires, not 16. Each key joins one row wire to one column wire. The board pulls the columns low one at a time and looks for the row that goes low with it.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          D9: 'r1',
          D8: 'r2',
          D7: 'r3',
          D6: 'r4',
          D5: 'c1',
          D4: 'c2',
          D3: 'c3',
          D2: 'c4',
          D13: 'd13',
        }),
        program: KEYPAD_C,
      },
      part('keypad', 'keypad-4x4', {
        r1: 'r1',
        r2: 'r2',
        r3: 'r3',
        r4: 'r4',
        c1: 'c1',
        c2: 'c2',
        c3: 'c3',
        c4: 'c4',
      }),
      ...ledWithResistor('led', 'd13', '-', 'green', 330),
    ],
    steps: [
      {
        id: 'start-board',
        tip: 'Press **Run** and open the **Serial monitor**.',
        text: 'A **microcontroller** board, a **4×4 keypad** and a green LED are wired up. Press **Run** and open the **Serial monitor**. The board says “Press a key.”.',
        play: [{ run: 0.5 }],
        check: [
          exists('needs-keypad', 'keypad-4x4'),
          noShort(),
          serialContains('program-silent', 'Press a key.'),
        ],
      },
      {
        id: 'press-key',
        tip: 'Select the keypad and press the 5 key.',
        text: 'Select the **keypad** and press the **5** key. The board prints “Key: 5”.',
        play: [{ stimulus: ['keypad', 'key5', true] }, { run: 0.5 }],
        check: [serialContains('key-not-seen', 'Key: 5')],
      },
    ],
    hints: {
      'needs-keypad':
        'The keypad is missing. Drag a **4×4 keypad** from the **Parts** drawer onto the bench and wire it to the board.',
      'short-circuit': SHORT,
      'program-silent': 'Press **Run** and wait a moment for the board to start its Program.',
      'key-not-seen':
        'The board has not seen the key. Press **Run**, then select the keypad and press the **5** key. Check the eight wires.',
    },
    deeper: {
      scanning:
        'Sixteen keys on sixteen Pins would use up a small board. A grid needs only rows plus columns: 4 + 4 = 8 Pins. The Keypad library sets one column low at a time. If a row reads low too, the key where they cross is pressed. A 3×4 keypad, like a phone’s, uses the same trick with 7 wires.',
    },
  },
  {
    id: 'four-keys-four-lamps',
    topic: 'switches-and-buttons',
    title: 'Four keys, four lamps',
    summary:
      'A 1×4 keypad has one common wire and a wire for each key. Each key lights the lamp beside it.',
    complete:
      'Each key lit its own LED. The common wire goes to ground, and each key wire goes to a Pin with a pull-up. Pressing a key joins its Pin to ground, so the Pin reads low.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          D2: 'k1',
          D3: 'k2',
          D4: 'k3',
          D5: 'k4',
          D9: 'l1',
          D10: 'l2',
          D11: 'l3',
          D12: 'l4',
        }),
        program: STRIP_C,
      },
      part('keys', 'keypad-1x4', { com: '-', k1: 'k1', k2: 'k2', k3: 'k3', k4: 'k4' }),
      ...ledWithResistor('led1', 'l1', '-', 'red', 330),
      ...ledWithResistor('led2', 'l2', '-', 'yellow', 330),
      ...ledWithResistor('led3', 'l3', '-', 'green', 330),
      ...ledWithResistor('led4', 'l4', '-', 'blue', 330),
    ],
    steps: [
      {
        id: 'start-board',
        tip: 'Press **Run**.',
        text: 'A **microcontroller** board, a **1×4 keypad** and four LEDs are wired up. Press **Run**. The LEDs stay dark.',
        play: [{ run: 0.5 }],
        check: [
          exists('needs-keys', 'keypad-1x4'),
          noShort(),
          current('led-lit-early', 'led', { max: 0.0005 }),
        ],
      },
      {
        id: 'press-key',
        tip: 'Select the keypad and press the 3 key.',
        text: 'Select the **keypad** and press the **3** key. The board prints “Key 3” and the third LED lights.',
        play: [{ stimulus: ['keys', 'key3', true] }, { run: 0.5 }],
        check: [serialContains('key-not-seen', 'Key 3')],
      },
    ],
    hints: {
      'needs-keys':
        'The keypad is missing. Drag a **1×4 keypad** from the **Parts** drawer onto the bench and wire it to the board.',
      'short-circuit': SHORT,
      'led-lit-early': 'An LED is lit before any key is pressed. Check the keypad wires.',
      'key-not-seen':
        'The board has not seen the key. Press **Run**, then select the keypad and press the **3** key. Check the five wires.',
    },
    deeper: {
      'pull-up':
        'The board’s Pins are set to INPUT_PULLUP, which pulls each one up to 5 V with a big resistor inside the chip. A pressed key joins the Pin to ground, and ground wins. So the Pin reads **low** while the key is pressed.',
    },
  },
  {
    id: 'turn-a-knob-to-dim',
    topic: 'switches-and-buttons',
    title: 'Turn a knob to dim',
    summary:
      'A rotary encoder turns round and round with a click at each step. A board counts the clicks and dims an LED.',
    complete:
      'You turned the knob three clicks and the board counted 3. A rotary encoder sends two pulse signals, CLK and DT. The order they change in tells the board which way you turned, and each click is one count.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          '5V': 'v5',
          D2: 'clk',
          D3: 'dt',
          D4: 'sw',
          D9: 'd9',
        }),
        program: ENCODER_C,
      },
      part('encoder', 'rotary-encoder', { clk: 'clk', dt: 'dt', sw: 'sw', vcc: 'v5', gnd: '-' }),
      ...ledWithResistor('led', 'd9', '-', 'yellow', 330),
    ],
    steps: [
      {
        id: 'add-encoder',
        text: 'A **microcontroller** board with a yellow LED is on the board. Add a **rotary encoder**. Wire its CLK, DT and SW Pins to the board’s pins 2, 3 and 4. Wire its **+** Pin to the board’s 5V Pin, and its GND Pin to the black wire.',
        add: ['encoder'],
        check: [
          exists('needs-encoder', 'rotary-encoder'),
          noShort(),
          sameNet('clk-not-on-pin', pin('rotary-encoder', 'clk'), pin('microcontroller', 'D2')),
          sameNet('dt-not-on-pin', pin('rotary-encoder', 'dt'), pin('microcontroller', 'D3')),
          sameNet('sw-not-on-pin', pin('rotary-encoder', 'sw'), pin('microcontroller', 'D4')),
          sameNet('vcc-not-on-5v', pin('rotary-encoder', 'vcc'), pin('microcontroller', '5V')),
          sameNet('gnd-not-to-minus', pin('rotary-encoder', 'gnd'), MINUS),
        ],
      },
      {
        id: 'turn-knob',
        tip: 'Press **Run**. Open the **Serial monitor**. Turn the knob three clicks.',
        text: 'Press **Run** and open the **Serial monitor**. Turn the knob three clicks. The board prints “Brightness: 3” and the LED glows brighter.',
        play: [{ run: 0.3 }, { stimulus: ['encoder', 'turn', 54] }, { run: 0.5 }],
        check: [serialContains('turn-not-seen', 'Brightness: 3')],
      },
    ],
    hints: {
      'needs-encoder': 'Drag a **rotary encoder** from the **Parts** drawer onto the bench.',
      'short-circuit': SHORT,
      'clk-not-on-pin': 'The encoder’s CLK must join the board’s pin 2.',
      'dt-not-on-pin': 'The encoder’s DT must join the board’s pin 3.',
      'sw-not-on-pin': 'The encoder’s SW must join the board’s pin 4.',
      'vcc-not-on-5v': 'The encoder’s + Pin must join the board’s 5V Pin.',
      'gnd-not-to-minus': 'The encoder’s GND Pin must join the black wire.',
      'turn-not-seen':
        'The board has not counted three clicks. Press **Run**, then select the encoder and turn the knob. Check the five wires.',
    },
    deeper: {
      quadrature:
        'The encoder has two switches inside that open and close a quarter-turn apart. Turn one way and CLK changes before DT. Turn the other way and DT changes first. The board only has to see which came first. That is called **quadrature**. Unlike a potentiometer, an encoder has no end stop and no fixed position: it only reports how far it moved.',
    },
  },
  {
    id: 'read-a-joystick',
    topic: 'switches-and-buttons',
    title: 'Read a joystick',
    summary:
      'A thumb joystick is two potentiometers and a button. A board reads where the stick is.',
    complete:
      'The board read your stick. At rest each side sits near the middle, about 512. Pushed all the way to one end it reads about 1023. The stick is two potentiometers, one for left and right and one for up and down. Pressing the stick in is a button.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          '5V': 'v5',
          A0: 'vrx',
          A1: 'vry',
          D2: 'sw',
          D9: 'd9',
          D10: 'd10',
        }),
        program: JOYSTICK_C,
      },
      part('stick', 'joystick-module', { gnd: '-', vcc: 'v5', vrx: 'vrx', vry: 'vry', sw: 'sw' }),
      ...ledWithResistor('ledx', 'd9', '-', 'red', 330),
      ...ledWithResistor('ledy', 'd10', '-', 'green', 330),
    ],
    steps: [
      {
        id: 'add-stick',
        text: 'A **microcontroller** board with a red and a green LED is on the board. Add a **joystick**. Wire its VRx and VRy Pins to the board’s A0 and A1 Pins, and its SW Pin to pin 2. Wire its **+5V** Pin to the board’s 5V Pin, and its GND Pin to the black wire.',
        add: ['stick'],
        check: [
          exists('needs-stick', 'joystick-module'),
          noShort(),
          sameNet('vrx-not-on-a0', pin('joystick-module', 'vrx'), pin('microcontroller', 'A0')),
          sameNet('vry-not-on-a1', pin('joystick-module', 'vry'), pin('microcontroller', 'A1')),
          sameNet('sw-not-on-pin', pin('joystick-module', 'sw'), pin('microcontroller', 'D2')),
          sameNet('vcc-not-on-5v', pin('joystick-module', 'vcc'), pin('microcontroller', '5V')),
          sameNet('gnd-not-to-minus', pin('joystick-module', 'gnd'), MINUS),
        ],
      },
      {
        id: 'press-stick',
        tip: 'Press **Run**. Open the **Serial monitor**. Press the stick in.',
        text: 'Press **Run** and open the **Serial monitor**. The board prints X and Y, both near 512. Select the joystick and use **Press and hold**. The board adds the word “pressed”.',
        play: [{ run: 0.5 }, { stimulus: ['stick', 'pressed', true] }, { run: 0.5 }],
        check: [serialContains('press-not-seen', 'pressed')],
      },
    ],
    hints: {
      'needs-stick': 'Drag a **joystick** from the **Parts** drawer onto the bench.',
      'short-circuit': SHORT,
      'vrx-not-on-a0': 'The joystick’s VRx must join the board’s A0 Pin.',
      'vry-not-on-a1': 'The joystick’s VRy must join the board’s A1 Pin.',
      'sw-not-on-pin': 'The joystick’s SW must join the board’s pin 2.',
      'vcc-not-on-5v': 'The joystick’s +5V Pin must join the board’s 5V Pin.',
      'gnd-not-to-minus': 'The joystick’s GND Pin must join the black wire.',
      'press-not-seen':
        'The board has not seen the press. Press **Run**, then select the joystick and use **Press and hold**. Check the five wires.',
    },
    deeper: {
      'two-pots':
        'Each axis is a 10 kΩ potentiometer with the stick on its wiper. Centred, the wiper sits at half the supply, so the board reads about 512 out of 1023. Push the stick one way and the voltage rises. Push it the other way and it falls.',
    },
  },
  {
    id: 'menu-with-two-pads',
    topic: 'switches-and-buttons',
    title: 'Menu with two pads',
    summary:
      'A 5-way switch uses a Pin for each way. An AD keypad puts five buttons on a single analog Pin.',
    complete:
      'The board named each button you pressed. The 5-way switch needed five Pins and a common wire. The AD keypad needed only one Pin: each button makes its own voltage, and the board tells them apart by the reading.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          '5V': 'v5',
          A0: 'ad',
          D2: 'up',
          D3: 'down',
          D4: 'left',
          D5: 'right',
          D6: 'mid',
          D13: 'd13',
        }),
        program: MENU_C,
      },
      part('nav', 'nav-switch', {
        com: '-',
        up: 'up',
        down: 'down',
        left: 'left',
        right: 'right',
        mid: 'mid',
      }),
      part('ad', 'ad-keypad', { out: 'ad', vcc: 'v5', gnd: '-' }),
      ...ledWithResistor('led', 'd13', '-', 'yellow', 330),
    ],
    steps: [
      {
        id: 'add-ad',
        text: 'A **microcontroller** board with a yellow LED is on the board. Add an **AD keypad**. Wire its OUT Pin to the board’s A0 Pin, its **+** Pin to the 5V Pin, and its GND Pin to the black wire. Press **Run**, select the keypad and press **Button 3**.',
        add: ['ad'],
        check: [
          exists('needs-ad', 'ad-keypad'),
          sameNet('out-not-on-a0', pin('ad-keypad', 'out'), pin('microcontroller', 'A0')),
          sameNet('vcc-not-on-5v', pin('ad-keypad', 'vcc'), pin('microcontroller', '5V')),
          sameNet('ad-gnd-not-to-minus', pin('ad-keypad', 'gnd'), MINUS),
          serialContains('button-not-seen', 'Button 3'),
        ],
        play: [{ run: 0.5 }, { stimulus: ['ad', 'button3', true] }, { run: 1 }],
        carry: false,
      },
      {
        id: 'add-nav',
        text: 'Add a **5-way switch**. Wire its COM Pin to the black wire. Wire its UP, DWN, LFT, RHT and MID Pins to the board’s pins 2, 3, 4, 5 and 6. Press **Run**, select the switch and push **Up**.',
        add: ['nav'],
        check: [
          exists('needs-nav', 'nav-switch'),
          noShort(),
          sameNet('com-not-to-minus', pin('nav-switch', 'com'), MINUS),
          sameNet('up-not-on-pin', pin('nav-switch', 'up'), pin('microcontroller', 'D2')),
          sameNet('mid-not-on-pin', pin('nav-switch', 'mid'), pin('microcontroller', 'D6')),
          serialContains('up-not-seen', 'Up'),
        ],
        play: [{ run: 0.3 }, { stimulus: ['nav', 'navUp', true] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-nav': 'Drag a **5-way switch** from the **Parts** drawer onto the bench.',
      'short-circuit': SHORT,
      'com-not-to-minus': 'The switch’s COM Pin must join the black wire.',
      'up-not-on-pin': 'The switch’s UP Pin must join the board’s pin 2.',
      'mid-not-on-pin': 'The switch’s MID Pin must join the board’s pin 6.',
      'up-not-seen':
        'The board has not seen “Up”. Press **Run**, then select the switch and push **Up**.',
      'needs-ad': 'Drag an **AD keypad** from the **Parts** drawer onto the bench.',
      'out-not-on-a0': 'The keypad’s OUT Pin must join the board’s A0 Pin.',
      'vcc-not-on-5v': 'The keypad’s + Pin must join the board’s 5V Pin.',
      'ad-gnd-not-to-minus': 'The keypad’s GND Pin must join the black wire.',
      'button-not-seen':
        'The board has not seen “Button 3”. Press **Run**, then select the keypad and press **Button 3**.',
    },
    deeper: {
      'ladder-of-voltages':
        'Inside the AD keypad, a string of resistors sits between the supply and the OUT Pin. Each button taps the string at a different place, so each makes its own voltage. One analog Pin can tell five buttons apart. The cost is that two buttons pressed together give a muddled reading.',
    },
  },
];
