/**
 * Missions: Shields (#280, ADR-0096). Four builds on an Uno-style board with a
 * Shield stacked on it: a robot arm whose base motor and shoulder servo run
 * from a motor shield (its latch holding the motor directions), a menu on an
 * LCD keypad shield, a knob that steers a servo through a sensor shield's
 * G/V/S headers, and a button lamp wired through a prototyping shield. The
 * Uno-style board takes C only, so every Program is C.
 */
import { button, ledWithResistor, part, pot } from '../templates/specs/parts';
import {
  all,
  any,
  exists,
  MINUS,
  netVoltage,
  pin,
  sameNet,
  screenShows,
  serialContains,
  series,
  voltage,
  type MissionSpec,
} from './types';

const topic = 'microcontroller-boards';

const U = (id: string) => pin('uno-board', id);

// ---- 1. Robot arm on a motor shield ---------------------------------------------------

const ARM_C = `#include <AFMotor.h>
#include <Servo.h>

// The arm's base turns on a DC motor on M1; its shoulder is a servo on SER1 (pin 10).
AF_DCMotor base(1);
Servo shoulder;

void setup() {
  Serial.begin(9600);
  shoulder.attach(10);
  base.setSpeed(255);
  base.run(FORWARD);
}

void loop() {
  Serial.println("Shoulder up");
  shoulder.write(150);
  delay(700);
  Serial.println("Shoulder down");
  shoulder.write(30);
  delay(700);
}
`;

// ---- 2. Menu on an LCD keypad shield --------------------------------------------------

const MENU_C = `#include <LiquidCrystal.h>

// The LCD keypad shield: RS 8, E 9, D4 to D7 on 4 to 7; the buttons on A0.
LiquidCrystal lcd(8, 9, 4, 5, 6, 7);
const char* items[] = {"Lamp ON ", "Lamp OFF"};
int choice = 0;

int readButton() {
  int a0 = analogRead(A0);
  if (a0 < 60) return 0;    // RIGHT
  if (a0 < 200) return 1;   // UP
  if (a0 < 400) return 2;   // DOWN
  if (a0 < 600) return 3;   // LEFT
  if (a0 < 800) return 4;   // SELECT
  return -1;                // none
}

void show() {
  lcd.setCursor(0, 1);
  lcd.print("> ");
  lcd.print(items[choice]);
}

void setup() {
  pinMode(2, OUTPUT);
  lcd.begin(16, 2);
  lcd.print("Menu");
  show();
}

void loop() {
  int b = readButton();
  if (b == 1) choice = 0;
  if (b == 2) choice = 1;
  if (b == 4) digitalWrite(2, choice == 0 ? HIGH : LOW);
  show();
  delay(100);
}
`;

// ---- 3. Knob and servo on a sensor shield ---------------------------------------------

const STEER_C = `#include <Servo.h>

// A knob on the sensor shield's A0 column, a servo on pin 9's column.
Servo pointer;

void setup() {
  Serial.begin(9600);
  pointer.attach(9);
}

void loop() {
  int knob = analogRead(A0);              // 0 to 1023
  int angle = map(knob, 0, 1023, 0, 180); // 0 to 180 degrees
  pointer.write(angle);
  Serial.print("Knob ");
  Serial.print(knob);
  Serial.print("  Angle ");
  Serial.println(angle);
  delay(200);
}
`;

// ---- 4. Button lamp through a prototyping shield --------------------------------------

const PROTO_LAMP_C = `// A button on pin 2 and a lamp on pin 13, both wired to the prototyping shield.
void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);  // reads HIGH until the button joins it to GND
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
    Serial.println("Pressed");
  } else {
    digitalWrite(13, LOW);
  }
  delay(50);
}
`;

export const SHIELD_MISSIONS: MissionSpec[] = [
  {
    id: 'robot-arm-on-a-motor-shield',
    topic,
    title: 'Robot arm on a motor shield',
    summary:
      'A motor shield sits on the Uno-style board. Give a robot arm its base motor on M1 and its shoulder servo on SER1, and run both from one Program.',
    complete:
      'The arm moves. The shield’s two L293D chips drive the base motor from the battery on EXT_PWR, and its latch chip holds the motors’ directions, so the board needs only a few pins for four motors.',
    parts: [
      { ...part('uno', 'uno-board', { VIN: '+', GND: '-' }), program: ARM_C },
      part('base', 'dc-motor', { positive: 'm1a', negative: 'm1b' }),
      part('shoulder', 'servo', { gnd: '-', vplus: 'v5', signal: 'sh' }),
    ],
    shields: [
      {
        kind: 'motor-shield',
        on: 'uno',
        wires: [
          ['M1A', 'm1a'],
          ['M1B', 'm1b'],
          ['EXT+', '+'],
          ['EXT-', '-'],
          ['SER1-s', 'sh'],
          ['SER1-v', 'v5'],
        ],
      },
    ],
    steps: [
      {
        id: 'add-base',
        text: 'A **motor shield** is stacked on the **Uno-style board**, and its **M1** terminals and **EXT_PWR** are already wired to the breadboard. Select the board to read its Program.\n\nAdd a **DC motor** for the arm’s base, its two leads in the strips the **M1** wires go to.',
        add: ['base'],
        check: [
          exists('needs-base', 'dc-motor'),
          sameNet('base-not-on-m1', pin('dc-motor', 'positive'), pin('motor-driver', '3')),
          sameNet('base-not-on-m1', pin('dc-motor', 'negative'), pin('motor-driver', '6')),
        ],
      },
      {
        id: 'add-shoulder',
        text: 'Add a **servo** for the shoulder. Its **signal** goes to the strip wired to **SER1**’s S pin (pin 10), **V+** to the strip from SER1’s + pin, and **GND** to the **−** rail.',
        add: ['shoulder'],
        check: [
          exists('needs-shoulder', 'servo'),
          sameNet('shoulder-not-on-ser1', pin('servo', 'signal'), U('D10')),
          sameNet('shoulder-not-on-ser1', pin('servo', 'vplus'), U('5V')),
          sameNet('shoulder-no-ground', pin('servo', 'gnd'), MINUS),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The base motor turns and the shoulder lifts and lowers. The **Serial monitor** says what the shoulder is doing.\n\nThe board never wires M1’s direction itself: it sends it, one bit at a time, to the shield’s **74HC595 latch** (data on pin 8, clock on 4, latch on 12). The latch holds the bit on its **QC** Pin, which tells the L293D which way to turn M1.',
        tip: 'Press **Run** and watch the arm.',
        check: [
          voltage('base-still', 'dc-motor', { min: 1 }, { settle: 0.3 }),
          netVoltage('latch-not-set', pin('shield-latch', '2'), { min: 3 }, { settle: 0.3 }),
          serialContains('no-serial', 'Shoulder'),
        ],
        play: [{ run: 1 }],
      },
    ],
    hints: {
      'needs-base': 'Drag a **DC motor** from the **Parts** drawer onto the breadboard.',
      'base-not-on-m1':
        'Put the motor’s two leads in the two strips the wires from the shield’s **M1** terminals go to.',
      'needs-shoulder': 'Drag a **servo** from the **Parts** drawer.',
      'shoulder-not-on-ser1':
        'The servo’s **signal** goes to the strip wired to **SER1 S** (pin 10), and **V+** to the strip wired to **SER1 +** (5 V).',
      'shoulder-no-ground': 'Wire the servo’s **GND** to the **−** rail.',
      'base-still':
        'The base motor isn’t turning. Check its leads are in the **M1** strips, and that **EXT_PWR** is still wired to the battery: the motors take their power from there, not from the board.',
      'no-serial': 'Open the **Serial monitor** under the board while it Runs.',
      'latch-not-set':
        'The latch’s **QC** Pin is still low, so M1 has no direction. Press **Run**: the Program’s `base.run(FORWARD)` shifts the direction bits into the latch on pins 8 and 4, then pulses pin 12 to show them.',
    },
    deeper: {
      latch:
        'Four motors need eight direction signals, but the shield uses only four of the board’s pins for them. **AFMotor** sends the eight bits one at a time to a **74HC595 latch** (data on 8, clock on 4, latch on 12, enable on 7), which holds them on its eight outputs. Each motor’s speed is PWM on its own pin: 11, 3, 6 and 5.',
      'ext-pwr':
        'A motor can take more current than the board’s USB or regulator can give, and it makes electrical noise. So the L293Ds take the motors’ power from **EXT_PWR**, and only the logic runs from the board’s 5 V. The grounds are joined, so the signals have a common reference.',
    },
  },
  {
    id: 'menu-on-an-lcd-keypad-shield',
    topic,
    title: 'Menu on an LCD keypad shield',
    summary:
      'An LCD keypad shield gives the Uno-style board a screen and five buttons. Add a lamp, then use the menu to switch it on and off.',
    complete:
      'The menu works. Five buttons share one pin: each pulls A0 to its own voltage through a chain of resistors, and the Program tells them apart by the number analogRead gives.',
    parts: [
      { ...part('uno', 'uno-board', { VIN: '+', GND: '-', D2: 'd2' }), program: MENU_C },
      ...ledWithResistor('lamp', 'd2', '-', 'yellow', 330),
    ],
    shields: [{ kind: 'lcd-keypad-shield', on: 'uno' }],
    steps: [
      {
        id: 'add-lamp',
        text: 'An **LCD keypad shield** is stacked on the **Uno-style board**. Select the board to read its Program.\n\nAdd the lamp: a **330 Ω resistor** from the strip wired to pin **2** to a **yellow LED**, its short leg to the **−** rail.',
        add: ['lamp-resistor', 'lamp'],
        play: [
          { set: ['lamp-resistor', 'resistance', 330] },
          { set: ['lamp', 'colour', 'yellow'] },
        ],
        check: [
          exists('needs-lamp', 'led'),
          series('lamp-not-wired', ['resistor', 'led'], U('D2'), MINUS),
        ],
      },
      {
        id: 'run-menu',
        text: 'Press **Run**. The LCD shows the menu, with **Lamp ON** chosen.',
        tip: 'Press **Run** and look at the LCD.',
        check: [screenShows('lcd-blank', 'Menu', 'lcd-1602')],
        play: [{ run: 0.5 }],
      },
      {
        id: 'choose-off',
        text: 'Hold the shield’s **DOWN** button. The arrow moves to **Lamp OFF**: analogRead(A0) gave about 329, which the Program reads as DOWN.',
        tip: 'Hold **DOWN** on the shield while it Runs.',
        check: [screenShows('menu-stuck', 'Lamp OFF', 'lcd-1602')],
        play: [{ stimulus: ['shield-key-down', 'pressed', true] }, { run: 0.4 }],
      },
    ],
    hints: {
      'needs-lamp': 'Drag a **yellow LED** and a **resistor** from the **Parts** drawer.',
      'lamp-not-wired':
        'The resistor and the LED go in a row from the strip wired to pin **2** to the **−** rail, the LED’s short leg (the cathode) to −.',
      'lcd-blank':
        'The LCD shows nothing yet. Press **Run**: the Program writes the menu as it starts.',
      'menu-stuck':
        'The arrow hasn’t moved. Hold **DOWN** while the Program Runs: it reads A0 ten times a second.',
    },
    deeper: {
      ladder:
        'The buttons sit on a **resistor ladder**: 2 kΩ from 5 V to A0, then 330 Ω, 620 Ω, 1 kΩ and 3.3 kΩ in a chain. Each button joins a different point of the chain to ground, making a different voltage divider. RIGHT joins A0 itself to ground, so it reads 0; SELECT is at the far end, about 741.',
      'one-at-a-time':
        'A ladder can only tell one button at a time: hold two and A0 shows the one nearer the start. That is fine for a menu, and it leaves the other pins free for the LCD and your own parts.',
    },
  },
  {
    id: 'knob-and-servo-on-a-sensor-shield',
    topic,
    title: 'Knob and servo on a sensor shield',
    summary:
      'A sensor shield gives every pin of the Uno-style board its own G, V and S header. Plug a knob into A0’s and a servo into pin 9’s, and make the servo follow the knob.',
    complete:
      'The servo follows the knob. Each of the shield’s columns brings one Pin out with its own 5 V and ground beside it, so a three-wire part plugs straight in with no extra Wires to the rails.',
    parts: [
      { ...part('uno', 'uno-board', { VIN: '+', GND: '-' }), program: STEER_C },
      { ...pot('knob', '-', 'a0s', 'a0v'), settings: { resistance: 10000, wiper: 1 } },
      part('pointer', 'servo', { gnd: '-', vplus: 'd9v', signal: 'd9s' }),
    ],
    shields: [
      {
        kind: 'sensor-shield',
        on: 'uno',
        wires: [
          ['A0-s', 'a0s'],
          ['A0-v', 'a0v'],
          ['D9-s', 'd9s'],
          ['D9-v', 'd9v'],
        ],
      },
    ],
    steps: [
      {
        id: 'add-knob',
        text: 'A **sensor shield** is stacked on the **Uno-style board**. Its **A0** column’s **S** and **V** pins are already wired to the breadboard. Select the board to read its Program.\n\nAdd a **potentiometer** as the knob: its middle pin (the wiper) in the strip wired to **A0 S**, one end in the strip from **A0 V** (5 V), and the other end on the **−** rail.',
        add: ['knob'],
        check: [
          exists('needs-knob', 'potentiometer'),
          sameNet('knob-not-on-a0', pin('potentiometer', 'wiper'), U('A0')),
          any('knob-ends', [
            all([
              sameNet('knob-ends', pin('potentiometer', '1'), U('5V')),
              sameNet('knob-ends', pin('potentiometer', '2'), MINUS),
            ]),
            all([
              sameNet('knob-ends', pin('potentiometer', '2'), U('5V')),
              sameNet('knob-ends', pin('potentiometer', '1'), MINUS),
            ]),
          ]),
        ],
      },
      {
        id: 'add-servo',
        text: 'Add a **servo**. Its **signal** goes in the strip wired to pin **9**’s **S**, **V+** in the strip from pin 9’s **V**, and **GND** on the **−** rail.',
        add: ['pointer'],
        check: [
          exists('needs-servo', 'servo'),
          sameNet('servo-not-on-d9', pin('servo', 'signal'), U('D9')),
          sameNet('servo-not-on-d9', pin('servo', 'vplus'), U('5V')),
          sameNet('servo-no-ground', pin('servo', 'gnd'), MINUS),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The knob is halfway, so **A0** reads about 512 and the servo turns to about 90°. The **Serial monitor** shows both numbers.',
        tip: 'Press **Run** and open the **Serial monitor**.',
        check: [serialContains('no-angle', 'Angle')],
        play: [{ run: 0.5 }],
      },
      {
        id: 'turn-knob',
        text: 'While it Runs, turn the knob all the way up. **A0** reads 1023 and the servo swings round to **180°**.',
        tip: 'Turn the knob all the way while it Runs.',
        check: [serialContains('not-at-180', 'Angle 180')],
        play: [{ set: ['knob', 'wiper', 1] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-knob': 'Drag a **potentiometer** from the **Parts** drawer onto the breadboard.',
      'knob-not-on-a0':
        'The potentiometer’s middle pin (its wiper) goes in the strip wired to the shield’s **A0 S** pin.',
      'knob-ends':
        'One end of the potentiometer goes in the strip wired to **A0 V** (5 V), the other on the **−** rail.',
      'needs-servo': 'Drag a **servo** from the **Parts** drawer.',
      'servo-not-on-d9':
        'The servo’s **signal** goes to the strip wired to pin **9 S**, and **V+** to the strip wired to pin **9 V** (5 V).',
      'servo-no-ground': 'Wire the servo’s **GND** to the **−** rail.',
      'no-angle':
        'Press **Run** and open the **Serial monitor** under the board: the Program prints the knob and the angle five times a second.',
      'not-at-180':
        'Turn the knob all the way up while the Program Runs, so its wiper is at the end wired to 5 V.',
    },
    deeper: {
      gvs: 'On a sensor shield, **G** is ground, **V** is 5 V and **S** is the signal Pin. Servos and most sensor modules have three wires in the same order, so they plug in with one connector each, and every part gets its own power pins.',
      map: '`map(knob, 0, 1023, 0, 180)` scales one range onto another: 0 becomes 0°, 1023 becomes 180°, and 512 lands about halfway, at 90°. The servo library turns the angle into a pulse 1 to 2 milliseconds long, 50 times a second.',
    },
  },
  {
    id: 'button-lamp-on-a-prototyping-shield',
    topic,
    title: 'Button lamp on a prototyping shield',
    summary:
      'A prototyping shield stacks on the Uno-style board and passes every pin up to its own sockets. Wire a lamp and a button to those sockets, and light the lamp while the button is held.',
    complete:
      'The lamp lights while you hold the button. The shield’s long stacking pins join each of its sockets to the board Pin under it, so a Wire in the shield’s **13** socket is on pin 13, with no Wire to the board at all.',
    parts: [
      {
        ...part('uno', 'uno-board', { VIN: '+', GND: '-', D13: 'd13', D2: 'd2' }),
        program: PROTO_LAMP_C,
      },
      ...ledWithResistor('lamp', 'd13', '-', 'green', 330),
      button('press', 'd2', '-'),
    ],
    shields: [{ kind: 'prototyping-shield', on: 'uno' }],
    steps: [
      {
        id: 'add-lamp',
        text: 'A **prototyping shield** is stacked on the **Uno-style board**. The Wires from pins **2** and **13** go into the shield’s sockets, not the board’s: the board’s header is underneath. Select the board to read its Program.\n\nAdd the lamp: a **330 Ω resistor** from the strip wired to pin **13** to a **green LED**, its short leg on the **−** rail.',
        add: ['lamp-resistor', 'lamp'],
        play: [{ set: ['lamp-resistor', 'resistance', 330] }, { set: ['lamp', 'colour', 'green'] }],
        check: [
          exists('needs-lamp', 'led'),
          series('lamp-not-wired', ['resistor', 'led'], U('D13'), MINUS),
        ],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the strip wired to pin **2** to the **−** rail. The Program turns on pin 2’s own pull-up resistor, so pin 2 reads HIGH until the button joins it to ground.',
        add: ['press'],
        check: [
          exists('needs-button', 'push-button'),
          any('button-not-wired', [
            all([
              sameNet('button-not-wired', pin('push-button', '1'), U('D2')),
              sameNet('button-not-wired', pin('push-button', '2'), MINUS),
            ]),
            all([
              sameNet('button-not-wired', pin('push-button', '2'), U('D2')),
              sameNet('button-not-wired', pin('push-button', '1'), MINUS),
            ]),
          ]),
        ],
      },
      {
        id: 'press-it',
        text: 'Press **Run**, then hold the button. The lamp lights, and the **Serial monitor** says **Pressed**.',
        tip: 'Press **Run** and hold the button.',
        check: [
          netVoltage('lamp-dark', pin('led', 'anode'), { min: 1.5 }),
          serialContains('not-pressed', 'Pressed'),
        ],
        play: [{ stimulus: ['press', 'pressed', true] }, { run: 0.4 }],
      },
    ],
    hints: {
      'needs-lamp': 'Drag a **green LED** and a **resistor** from the **Parts** drawer.',
      'lamp-not-wired':
        'The resistor and the LED go in a row from the strip wired to pin **13** to the **−** rail, the LED’s short leg (the cathode) to −.',
      'needs-button': 'Drag a **push button** from the **Parts** drawer.',
      'button-not-wired':
        'One side of the button goes in the strip wired to pin **2**, the other on the **−** rail.',
      'lamp-dark':
        'The lamp is dark. Hold the button while the Program Runs, and check the LED’s long leg faces the resistor.',
      'not-pressed':
        'The Program hasn’t seen the button. Check it joins pin **2** to the **−** rail, and hold it while it Runs.',
    },
    deeper: {
      'stacking-header':
        'A Shield’s **stacking header** has long pins underneath and sockets on top. The pins push into the board’s sockets, so every socket on top is joined to the board Pin below it, and you can stack another Shield on top.',
      'proto-area':
        'The shield also has a small breadboard and rows of **Pads** to solder parts to. Once a build works on a breadboard, you can solder it onto the Pads, so it stays on the board for good and nothing falls out.',
    },
  },
];
