/** Missions: Sensors, air quality with the MQ-135 (#238). */
import { MQ135_C } from '../templates/specs/temperature-sensors';
import { led, part, res } from '../templates/specs/parts';
import {
  current,
  exists,
  MINUS,
  noShort,
  pin,
  sameNet,
  serialContains,
  type MissionSpec,
} from './types';

const topic = 'sensors';

const ledSel = (colour: string) => ({ kind: 'led', settings: { colour: { oneOf: [colour] } } });

export const AIR_QUALITY_MISSIONS: MissionSpec[] = [
  {
    id: 'is-the-room-stuffy',
    topic,
    title: 'Is the room stuffy?',
    summary:
      'A classroom gets sleepy after lunch: thirty people breathing in a closed room. Build a meter that turns red when it is time to open a window.',
    complete:
      'The classroom has its air meter. The MQ-135 cannot count carbon dioxide molecules: its heated bead conducts better as the air fills with gases people breathe out, and the Program turns that into an estimate in parts per million.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          A0: 'ao',
          D12: 'd12',
          D13: 'd13',
        }),
        program: MQ135_C,
      },
      part('sensor', 'mq135-sensor', { vcc: 'v5', gnd: '-', ao: 'ao', do: 'do' }),
      res('red-resistor', 'd13', 'red-a', 330),
      led('red', 'red-a', '-', 'red'),
      res('green-resistor', 'd12', 'green-a', 330),
      led('green', 'green-a', '-', 'green'),
    ],
    programs: { board: { c: MQ135_C } },
    steps: [
      {
        id: 'add-sensor',
        text: 'The board already has its Program and two LEDs: green for fresh air, red for stuffy. It needs a nose. Add the **air-quality sensor (MQ-135)**: **VCC** to the board’s **5V** pin, **GND** to −, and **AO** to **A0**.',
        add: ['sensor'],
        check: [
          exists('needs-sensor', 'mq135-sensor'),
          noShort(),
          sameNet('sensor-vcc-not-on-5v', pin('mq135-sensor', 'vcc'), pin('microcontroller', '5V')),
          sameNet('sensor-gnd-not-on-minus', pin('mq135-sensor', 'gnd'), MINUS),
          sameNet('sensor-ao-not-on-a0', pin('mq135-sensor', 'ao'), pin('microcontroller', 'A0')),
        ],
      },
      {
        id: 'fresh-air',
        text: 'Press **Run** and open the **Serial monitor**. The sensor’s heater needs 20 seconds to warm up, so the Program waits. Then it reads about 400 ppm, the air outside, and the green LED lights.',
        tip: 'Press **Run** and wait 20 seconds for the warm-up.',
        check: [
          serialContains('not-warm', 'Fresh'),
          current('green-not-lit', ledSel('green'), { min: 0.003 }),
        ],
        play: [{ run: 22 }],
      },
      {
        id: 'stuffy',
        text: 'Lunch is over and the windows are shut. Select the sensor and raise its **Gas** to **2000 ppm**: the reading climbs, the red LED lights and the Program asks you to open a window.',
        tip: 'Select the sensor and set its **Gas** to 2000 ppm while it runs.',
        check: [
          serialContains('not-stuffy', 'Stuffy'),
          current('red-not-lit', ledSel('red'), { min: 0.003 }),
        ],
        play: [{ stimulus: ['sensor', 'gas', 2000] }, { run: 1.5 }],
      },
    ],
    hints: {
      'needs-sensor':
        'Drag an **air-quality sensor (MQ-135)** from the **Parts** drawer onto the breadboard.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'sensor-vcc-not-on-5v':
        'The sensor’s **VCC** needs the board’s **5V** pin: its heater needs 5 V and about 150 mA.',
      'sensor-gnd-not-on-minus': 'The sensor’s **GND** must reach the blue − rail.',
      'sensor-ao-not-on-a0':
        'The sensor’s **AO** must reach **A0**: that is the pin the Program reads.',
      'not-warm':
        'The Serial monitor doesn’t say **Fresh** yet. Keep it running: the warm-up takes 20 seconds.',
      'green-not-lit':
        'The green LED isn’t lit. Check that the sensor’s **Gas** is back at 400 ppm, and that **AO** is on **A0**.',
      'not-stuffy':
        'The Program doesn’t say **Stuffy** yet. Select the sensor and set its **Gas** to 2000 ppm while it runs.',
      'red-not-lit': 'The red LED isn’t lit. Raise the sensor’s **Gas** above 1000 ppm.',
    },
    deeper: {
      'parts-per-million':
        'Parts per million (ppm) counts molecules: 1000 ppm of carbon dioxide means 1 in every 1000 molecules of air. Outdoor air has about 420 ppm. Above about 1000 ppm people feel drowsy and find it harder to think, which is why classrooms and offices try to stay below it.',
      'the-formula':
        'The Program first finds the sensor’s resistance from the reading, using the 10 kΩ load resistor on the module. Then it compares that with the resistance in clean air, RZERO, and uses a curve from the datasheet: the resistance falls as a power of the gas level. A real meter is calibrated by running it outside, in fresh air, and setting RZERO to what it reads.',
    },
  },
];
