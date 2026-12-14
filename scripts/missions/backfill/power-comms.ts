/**
 * Backfill Missions: Bluetooth (#247, ADR-0099). The power control and power
 * module parts (#244, #246) are main's, with their own Missions.
 */
import { button, ledWithResistor, part, res } from '../../templates/specs/parts';
import { exists, netVoltage, noShort, pin, sameNet, type MissionSpec } from '../types';

// ---- the Bluetooth remote: two HC-05 modules ----------------------------------------

const REMOTE_C = `// The remote: its HC-05 is the master, paired to the name ROBOT.
// It sends 1 while the button is held and 0 while it isn't.
const int BUTTON = 2;

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(BUTTON) == LOW) {
    Serial.print('1');
  } else {
    Serial.print('0');
  }
  delay(100);
}
`;

const ROBOT_C = `// The robot: whatever its HC-05 hears arrives on Serial.
const int LAMP = 4;

void setup() {
  Serial.begin(9600);
  pinMode(LAMP, OUTPUT);
}

void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c == '1') digitalWrite(LAMP, HIGH);
    if (c == '0') digitalWrite(LAMP, LOW);
  }
}
`;

const UNO = (p: string) => pin('uno-board', p);

export const POWER_COMMS: MissionSpec[] = [
  {
    id: 'bluetooth-remote',
    topic: 'communication-and-wireless',
    title: 'Bluetooth remote',
    summary:
      'A remote control should light a lamp on a robot across the room. Pair two Bluetooth modules so the robot hears the remote’s button.',
    complete:
      'The robot hears the remote. Two **HC-05** modules with the same name pair up when one is the master and the other the slave. Then each byte one board prints arrives on the other board’s Serial, as if a long wire joined them.',
    parts: [
      {
        ...part('remote', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'a-5v',
          D1: 'a-tx',
          D2: 'press',
        }),
        program: REMOTE_C,
      },
      part(
        'bluetooth-a',
        'hc05',
        { vcc: 'a-5v', gnd: '-', rxd: 'a-rxd' },
        { role: 'master', pairName: 'ROBOT' },
      ),
      res('divider-top', 'a-tx', 'a-rxd', 1000),
      res('divider-bottom', 'a-rxd', '-', 2000),
      button('button', 'press', '-'),
      {
        ...part('robot', 'uno-board', {
          VIN: '+',
          GND: '-',
          '5V': 'b-5v',
          D0: 'b-rx',
          D4: 'lamp',
        }),
        program: ROBOT_C,
      },
      part('bluetooth-b', 'hc05', { vcc: 'b-5v', gnd: '-', txd: 'b-rx' }, { pairName: 'ROBOT' }),
      ...ledWithResistor('lamp', 'lamp', '-', 'yellow', 330),
    ],
    steps: [
      {
        id: 'add-module',
        text: 'The remote board has its **HC-05**, set as the master and named ROBOT. Add a second **HC-05** for the robot. Wire its **VCC** to the robot board’s **5V**, **GND** to − and **TXD** to the robot’s **D0**, its RX pin.',
        add: ['bluetooth-b'],
        check: [
          exists('needs-module', 'hc05', 2),
          noShort(),
          sameNet('module-not-powered', pin('hc05', 'vcc'), UNO('5V')),
          sameNet('module-not-on-rx', pin('hc05', 'txd'), UNO('D0')),
        ],
      },
      {
        id: 'pair',
        text: 'The two modules only pair when they share a name. Select the new module and set its **Pair name** to ROBOT. Press **Run** and hold the remote’s button: the robot’s lamp lights.',
        tip: 'Select the robot’s HC-05, set **Pair name** to ROBOT, then Run and hold the button.',
        check: [netVoltage('lamp-off', pin('led', 'anode'), { min: 1.5 })],
        play: [
          { set: ['bluetooth-b', 'pairName', 'ROBOT'] },
          { run: 0.3 },
          { stimulus: ['button', 'pressed', true] },
          { run: 0.6 },
        ],
      },
      {
        id: 'let-go',
        text: 'Let go of the button. The remote sends 0 now, and the lamp goes out. Open the **Network monitor** to see each message go across.',
        tip: 'Release the button while the Circuit runs.',
        check: [netVoltage('lamp-still-on', pin('led', 'anode'), { max: 1.5 })],
        play: [{ stimulus: ['button', 'pressed', false] }, { run: 0.6 }],
      },
    ],
    hints: {
      'needs-module': 'Drag an **HC-05** from the **Parts** drawer onto the breadboard.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'module-not-powered':
        'The robot’s HC-05 needs power: **VCC** to the robot board’s **5V** pin, **GND** to −.',
      'module-not-on-rx':
        'The module’s **TXD** sends what it hears, so it goes to the robot board’s **D0** (RX).',
      'lamp-off':
        'The lamp is dark. Set the robot module’s **Pair name** to ROBOT, then Run and hold the button. The **Network monitor** shows a lost message.',
      'lamp-still-on': 'Let go of the button while it runs. The lamp goes out on the next 0.',
    },
    deeper: {
      'master-and-slave':
        'A slave waits to be found, and a master goes looking for a slave with its pair name. A phone is always the master, so a module you use with a phone stays a slave.',
      'the-divider':
        'The HC-05 works at 3.3 V inside. The remote board’s TX gives 5 V, so two resistors bring it down to about 3.3 V before it reaches RXD. The module’s TXD gives 3.3 V, which a 5 V board reads as HIGH.',
    },
  },
];
