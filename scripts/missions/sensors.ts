/** Missions: Sensors. */
import { led, npn, part, res } from '../templates/specs/parts';
import {
  any,
  current,
  exists,
  MINUS,
  netVoltage,
  noShort,
  parallel,
  pin,
  PLUS,
  sameNet,
  series,
  type MissionSpec,
} from './types';

const band = (min: number, max: number) => ({ resistance: { min, max } });
const R470 = band(400, 500);
const R4K7 = band(4000, 5000);
const R1K = { kind: 'resistor', settings: band(900, 1100) };

const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;

export const SENSORS: MissionSpec[] = [
  {
    id: 'doormat-sensor',
    topic: 'sensors',
    title: 'Doormat sensor',
    summary:
      'A force sensor lets current through when you step on it. Build a doormat with two pads.',
    complete:
      'Your doormat works. A force sensor’s resistance falls as you press it. With two pads side by side, a step on either one lights the LED.',
    parts: [
      part('pad', 'force-sensor', { '1': '+', '2': 'pressed' }),
      part('pad2', 'force-sensor', { '1': '+', '2': 'pressed' }),
      res('resistor', 'pressed', 'led-a', 220),
      led('led', 'led-a', '-', 'yellow'),
    ],
    steps: [
      {
        id: 'add-pad',
        text: 'Add a **force sensor** from the red wire to the resistor. Then press **Run**. Nobody is on the mat, so the LED stays dark.',
        add: ['pad'],
        carry: false,
        check: [
          exists('needs-pad', 'force-sensor'),
          noShort(),
          series('pad-not-in-loop', ['force-sensor', 'resistor', 'led']),
          current('led-dark', 'led', { max: 0.0005 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-second-pad',
        text: 'A wide mat needs two pads. Add a second **force sensor** beside the first, with the same two ends. Press **Run**. Select the new pad and raise **Force** to 20 N, as if someone stepped on it.',
        add: ['pad2'],
        check: [
          exists('needs-two-pads', 'force-sensor', 2),
          noShort(),
          parallel('pads-not-side-by-side', ['force-sensor', 'force-sensor']),
          current('led-current', 'led', { min: 0.003, max: 0.03 }, { tooLow: 'nobody-on-mat' }),
        ],
        play: [{ run: 0.1 }, { stimulus: ['pad2', 'force', 20] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-pad': 'Drag a force sensor from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'pad-not-in-loop':
        'The force sensor, the resistor and the LED must make one loop from + to −. Put one leg of the sensor by the red wire and the other by the resistor.',
      'led-dark':
        'The LED is lit, but nobody is pressing the pad. Check that the sensor is in the loop, not a Wire.',
      'needs-two-pads': 'You need two force sensors. Drag another one from the **Parts** drawer.',
      'pads-not-side-by-side':
        'The two pads must sit side by side: both join the red wire at one end and the resistor at the other.',
      'led-current': 'The LED current is not right yet.',
      'nobody-on-mat':
        'The LED is still dark. Select the new pad and raise **Force** while the Circuit runs.',
    },
    deeper: {
      'two-paths':
        'Two pads in parallel give the current two paths. Each pad on its own is about 600 kΩ when nobody touches it, so hardly any current flows. Press one with 20 N and it falls to under 1 kΩ. The current takes the easy path, and the LED lights. This is how an OR works with sensors: either one will do.',
    },
  },
  {
    id: 'magnet-detector',
    topic: 'sensors',
    title: 'Magnet detector',
    summary: 'A Hall-effect sensor feels a magnet with no moving parts. Use it to light an LED.',
    complete:
      'Your magnet detector works. The Hall-effect sensor switches its output high when a magnet is close. It has no contacts to wear out, so it is used in bikes, phones and doors.',
    supply: FIVE_VOLTS,
    parts: [
      part('hall', 'hall-sensor', { vcc: '+', gnd: '-', out: 'field' }),
      res('resistor', 'field', 'led-a', 220),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-sensor',
        text: 'Add a **Hall-effect sensor**. Its VCC leg goes to the red wire, GND to the black wire, and OUT to the resistor. Press **Run**. No magnet is near, so OUT stays low.',
        add: ['hall'],
        check: [
          exists('needs-sensor', 'hall-sensor'),
          noShort(),
          sameNet('vcc-not-to-plus', pin('hall-sensor', 'vcc'), PLUS),
          sameNet('gnd-not-to-minus', pin('hall-sensor', 'gnd'), MINUS),
          netVoltage('out-high', pin('hall-sensor', 'out'), { max: 0.5 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** from the resistor to the black wire. Press **Run**. Then select the sensor and slide **Magnet distance** down to 5 mm. The LED lights.',
        add: ['led'],
        check: [
          series('led-not-on-out', ['resistor', 'led'], pin('hall-sensor', 'out'), MINUS),
          current('led-current', 'led', { min: 0.005, max: 0.025 }, { tooLow: 'magnet-far' }),
        ],
        play: [{ run: 0.1 }, { stimulus: ['hall', 'magnetDistance', 5] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-sensor': 'Drag a Hall-effect sensor from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'vcc-not-to-plus': 'The sensor’s VCC leg must share a column with the red wire.',
      'gnd-not-to-minus': 'The sensor’s GND leg must share a column with the black wire.',
      'out-high':
        'OUT is high, but no magnet is near. Check that OUT is not joined to the + side, and that **Magnet distance** is large.',
      'led-not-on-out':
        'The resistor and the LED must make a chain from the sensor’s OUT leg to the − side. The LED’s long leg faces the resistor.',
      'led-current': 'The LED current is not right yet.',
      'magnet-far':
        'The LED is dark. Bring the magnet close: slide **Magnet distance** below 10 mm while the Circuit runs.',
    },
    deeper: {
      'hall-effect':
        'A magnetic field pushes the moving charges in a thin slice of metal to one side. That makes a tiny voltage across the slice: the **Hall voltage**. The module amplifies it and compares it with a set level. It switches on at 10 mm and only switches off again past 15 mm. That gap stops the output flickering when the magnet sits right at the edge.',
    },
  },
  {
    id: 'thirsty-plant',
    topic: 'sensors',
    title: 'Thirsty plant',
    summary: 'A soil probe and a transistor sound a buzzer when a plant needs water.',
    complete:
      'Your plant alarm works. Wet soil conducts, so the probe pulls the transistor’s base low and the buzzer stops. Dry soil hardly conducts, so the 47 kΩ resistor turns the transistor on.',
    parts: [
      res('pull-up', '+', 'base', 47000),
      part('probe', 'soil-moisture-sensor', { '1': 'base', '2': '-' }),
      npn('transistor', 'collector', 'base'),
      part('buzzer', 'active-buzzer', { positive: '+', negative: 'collector' }),
    ],
    steps: [
      {
        id: 'add-transistor',
        text: 'Add an **NPN transistor**. Its emitter goes to the black wire. Its base goes to the 47 kΩ resistor. Its collector goes to the buzzer. Press **Run**. With no probe, the buzzer sounds.',
        add: ['transistor'],
        check: [
          exists('needs-transistor', 'npn-transistor'),
          noShort(),
          sameNet('emitter-not-to-minus', pin('npn-transistor', 'emitter'), MINUS),
          sameNet(
            'collector-not-to-buzzer',
            pin('npn-transistor', 'collector'),
            pin('active-buzzer', 'negative'),
          ),
          series('base-not-to-resistor', ['resistor'], PLUS, pin('npn-transistor', 'base')),
          current('buzzer-current', 'active-buzzer', { min: 0.005 }, { tooLow: 'buzzer-quiet' }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-probe',
        text: 'Now add the **soil moisture probe** from the transistor’s base to the black wire. Press **Run**. The soil is dry, so the buzzer still sounds. Select the probe and raise **Moisture** to 80 %, as if you watered the plant.',
        add: ['probe'],
        check: [
          exists('needs-probe', 'soil-moisture-sensor'),
          series(
            'probe-not-base-to-minus',
            ['soil-moisture-sensor'],
            pin('npn-transistor', 'base'),
            MINUS,
          ),
          current('buzzer-still-on', 'active-buzzer', { max: 0.001 }),
        ],
        play: [{ run: 0.1 }, { stimulus: ['probe', 'moisture', 80] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-transistor': 'Drag an NPN transistor from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'emitter-not-to-minus':
        'The emitter (the leg marked E) must share a column with the black wire.',
      'collector-not-to-buzzer':
        'The collector (the leg marked C) must share a column with the buzzer’s − leg.',
      'base-not-to-resistor':
        'The base (the middle leg, B) must share a column with the 47 kΩ resistor’s free end.',
      'buzzer-current': 'The buzzer is not doing what it should yet.',
      'buzzer-quiet':
        'The buzzer is quiet. Check the three legs of the transistor: E to the black wire, B to the resistor, C to the buzzer.',
      'needs-probe': 'Drag a soil moisture probe from the **Parts** drawer.',
      'probe-not-base-to-minus':
        'The probe must join the transistor’s base to the − side. Put one leg by the base and the other by the black wire.',
      'buzzer-still-on':
        'The buzzer still sounds. Water the plant: select the probe and raise **Moisture** while the Circuit runs.',
    },
    deeper: {
      'divider-on-the-base':
        'The 47 kΩ resistor and the probe make a voltage divider. Dry soil at 10 % is about 10 kΩ, so the base sits near 1.6 V and the transistor is on. Wet soil at 80 % is about 1.3 kΩ, so the base falls to about 0.2 V. That is well under the 0.7 V a silicon transistor needs, so it turns off.',
    },
  },
  {
    id: 'heat-alarm-buzzer',
    topic: 'sensors',
    title: 'Too hot!',
    summary: 'A thermistor and a transistor sound a buzzer and light an LED when it gets hot.',
    complete:
      'Your heat alarm works. As the thermistor warms up, its resistance falls. The middle of the divider rises, the transistor turns on, and the buzzer and LED come on together.',
    parts: [
      part('thermistor', 'thermistor', { '1': 'sense', '2': '+' }),
      res('bottom', '-', 'sense', 470),
      res('base-resistor', 'sense', 'base', 1000),
      npn('transistor', 'collector', 'base'),
      res('led-resistor', 'collector', 'led-k', 390),
      led('led', '+', 'led-k'),
      part('buzzer', 'active-buzzer', { positive: '+', negative: 'collector' }),
    ],
    steps: [
      {
        id: 'add-thermistor',
        text: 'A **thermistor** changes its resistance with heat. Add one from the red wire to the column with the two resistors. Press **Run**. The room is cool, so the LED stays dark.',
        add: ['thermistor'],
        check: [
          exists('needs-thermistor', 'thermistor'),
          noShort(),
          any('thermistor-not-to-plus', [
            sameNet('thermistor-not-to-plus', pin('thermistor', '1'), PLUS),
            sameNet('thermistor-not-to-plus', pin('thermistor', '2'), PLUS),
          ]),
          any('thermistor-not-to-divider', [
            series('thermistor-not-to-divider', ['thermistor'], PLUS, pin('resistor', '2', R470)),
            series('thermistor-not-to-divider', ['thermistor'], PLUS, pin('resistor', '1', R470)),
          ]),
          current('led-on-when-cool', 'led', { max: 0.001 }),
        ],
        carry: false,
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-buzzer',
        text: 'Add an **active buzzer**. Its + leg goes to the red wire and its − leg to the transistor’s collector. Press **Run**. Then select the thermistor and raise **Temperature** to 70 °C.',
        add: ['buzzer'],
        check: [
          exists('needs-thermistor', 'thermistor'),
          noShort(),
          exists('needs-buzzer', 'active-buzzer'),
          sameNet('buzzer-not-to-plus', pin('active-buzzer', 'positive'), PLUS),
          sameNet(
            'buzzer-not-to-collector',
            pin('active-buzzer', 'negative'),
            pin('npn-transistor', 'collector'),
          ),
          current('buzzer-current', 'active-buzzer', { min: 0.005 }, { tooLow: 'still-cool' }),
          current('led-current', 'led', { min: 0.005 }, { tooLow: 'still-cool' }),
        ],
        play: [{ run: 0.1 }, { stimulus: ['thermistor', 'temperature', 70] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-thermistor': 'Drag a thermistor from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'thermistor-not-to-plus': 'One leg of the thermistor must share a column with the red wire.',
      'thermistor-not-to-divider':
        'The thermistor’s other leg must share a column with the 470 Ω resistor, so the two make a divider from + to −.',
      'led-on-when-cool':
        'The LED is lit, but the room is cool. Check that the thermistor is not joined straight to the transistor’s base.',
      'needs-buzzer': 'Drag an active buzzer from the **Parts** drawer.',
      'buzzer-not-to-plus': 'The buzzer’s + leg must share a column with the red wire.',
      'buzzer-not-to-collector':
        'The buzzer’s − leg must share a column with the transistor’s collector (the leg marked C).',
      'buzzer-current': 'The buzzer is not doing what it should yet.',
      'led-current': 'The LED is not doing what it should yet.',
      'still-cool':
        'Nothing sounds yet. Select the thermistor and raise **Temperature** while the Circuit runs.',
    },
    deeper: {
      ntc: 'This thermistor is **NTC**: negative temperature coefficient. Its resistance falls as it warms. It is 10 kΩ at 25 °C, so the divider’s middle is only about 0.4 V. At 70 °C it is under 2 kΩ, and the middle climbs past 1.8 V. That is plenty to turn the transistor on through the 1 kΩ base resistor.',
    },
  },
  {
    id: 'bend-detector',
    topic: 'sensors',
    title: 'Bend detector',
    summary: 'A flex sensor and a transistor keep an LED lit while the strip is straight.',
    complete:
      'Your bend detector works. Bending the flex sensor raises its resistance. The middle of the divider falls below 0.7 V, so the transistor turns off and the LED goes out. Robot hands and game gloves use flex sensors like this.',
    parts: [
      part('flex', 'flex-sensor', { '1': '+', '2': 'sense' }),
      res('bottom', 'sense', '-', 4700),
      res('base-resistor', 'sense', 'base', 1000),
      npn('transistor', 'collector', 'base'),
      res('led-resistor', '+', 'led-a', 470),
      part('led', 'led', { anode: 'led-a', cathode: 'collector' }, { colour: 'green' }),
    ],
    steps: [
      {
        id: 'add-flex',
        text: 'Add a **flex sensor** from the red wire to the column with the 4.7 kΩ and 1 kΩ resistors. With the 4.7 kΩ resistor it makes a voltage divider.',
        add: ['flex'],
        check: [
          exists('needs-flex', 'flex-sensor'),
          noShort(),
          any('flex-not-to-plus', [
            sameNet('flex-not-to-plus', pin('flex-sensor', '1'), PLUS),
            sameNet('flex-not-to-plus', pin('flex-sensor', '2'), PLUS),
          ]),
        ],
      },
      {
        id: 'add-transistor',
        text: 'Add an **NPN transistor**. Emitter to the black wire, base to the 1 kΩ resistor, collector to the LED’s short leg. Press **Run**: the strip is flat, and the LED lights. Now select the flex sensor and raise **Bend** to 90°.',
        add: ['transistor'],
        check: [
          exists('needs-transistor', 'npn-transistor'),
          sameNet('emitter-not-to-minus', pin('npn-transistor', 'emitter'), MINUS),
          sameNet(
            'collector-not-to-led',
            pin('npn-transistor', 'collector'),
            pin('led', 'cathode'),
          ),
          current('led-on-when-bent', 'led', { max: 0.001 }),
          any('base-not-on-divider', [
            series(
              'base-not-on-divider',
              [R1K],
              pin('npn-transistor', 'base'),
              pin('resistor', '1', R4K7),
            ),
            series(
              'base-not-on-divider',
              [R1K],
              pin('npn-transistor', 'base'),
              pin('resistor', '2', R4K7),
            ),
          ]),
        ],
        play: [{ run: 0.2 }, { stimulus: ['flex', 'bend', 90] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-flex': 'Drag a flex sensor from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'flex-not-to-plus': 'One leg of the flex sensor must share a column with the red wire.',
      'needs-transistor': 'Drag an NPN transistor from the **Parts** drawer.',
      'emitter-not-to-minus':
        'The emitter (the leg marked E) must share a column with the black wire.',
      'collector-not-to-led':
        'The collector (the leg marked C) must share a column with the LED’s short leg.',
      'base-not-on-divider':
        'The base (the middle leg, B) must share a column with the 1 kΩ resistor’s free end.',
      'led-on-when-bent':
        'The LED is still lit. Bend the strip: select the flex sensor and raise **Bend** to 90° while the Circuit runs.',
    },
    deeper: {
      'how-much-bend':
        'Flat, the flex sensor is about 25 kΩ. The divider’s middle sits near 1.4 V, so the transistor is on. Bent through 90° it rises to about 100 kΩ, and the middle drops to about 0.4 V. That is under the 0.7 V the transistor needs, so it turns off.',
    },
  },
  {
    id: 'parking-sensor',
    topic: 'sensors',
    title: 'Parking sensor',
    summary:
      'An infrared sensor pulls its output low when something is close. Use it to warn a driver.',
    complete:
      'Your parking sensor works. The IR sensor’s output is **active low**: it drops to 0 V when something is near. The LED and the buzzer hang from the + side, so a low output turns them both on.',
    supply: FIVE_VOLTS,
    parts: [
      part('ir', 'ir-obstacle-sensor', { vcc: '+', gnd: '-', out: 'near' }),
      res('led-resistor', '+', 'led-a', 220),
      led('led', 'led-a', 'near', 'red'),
      part('buzzer', 'active-buzzer', { positive: '+', negative: 'near' }),
    ],
    steps: [
      {
        id: 'add-led',
        text: 'Add a red **LED**. Its long leg goes to the resistor, and its short leg to the sensor’s OUT leg. Press **Run**. The wall is far away, so the LED stays dark.',
        add: ['led'],
        check: [
          exists('needs-led', 'led'),
          noShort(),
          series('led-not-to-out', ['resistor', 'led'], PLUS, pin('ir-obstacle-sensor', 'out')),
          current('led-on-when-far', 'led', { max: 0.0005 }),
        ],
        carry: false,
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-buzzer',
        text: 'Add an **active buzzer** from the red wire to the sensor’s OUT leg. Its + leg goes to the red wire. Press **Run**. Then select the sensor and slide **Obstacle distance** down to 5 cm.',
        add: ['buzzer'],
        check: [
          exists('needs-led', 'led'),
          noShort(),
          exists('needs-buzzer', 'active-buzzer'),
          series('buzzer-not-to-out', ['active-buzzer'], PLUS, pin('ir-obstacle-sensor', 'out')),
          current('led-current', 'led', { min: 0.005 }, { tooLow: 'wall-far' }),
          current('buzzer-current', 'active-buzzer', { min: 0.005 }, { tooLow: 'wall-far' }),
        ],
        play: [{ run: 0.1 }, { stimulus: ['ir', 'distance', 5] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'led-not-to-out':
        'The resistor and the LED must make a chain from the + side to the sensor’s OUT leg, with the LED’s short leg at OUT.',
      'led-on-when-far':
        'The LED is lit, but nothing is near. Check that its short leg goes to OUT, not to the black wire.',
      'needs-buzzer': 'Drag an active buzzer from the **Parts** drawer.',
      'buzzer-not-to-out':
        'The buzzer must go from the + side to the sensor’s OUT leg, with its + leg at the red wire.',
      'led-current': 'The LED is not doing what it should yet.',
      'buzzer-current': 'The buzzer is not doing what it should yet.',
      'wall-far':
        'Nothing comes on yet. Select the sensor and slide **Obstacle distance** below 10 cm while the Circuit runs.',
    },
    deeper: {
      'active-low':
        'Far away, a 10 kΩ resistor inside the module holds OUT near 5 V. Both ends of the LED are then at about 5 V, so no current flows. Close up, a switch inside joins OUT to 0 V. Now the LED and the buzzer each have the full 5 V across them. Outputs that **sink** current like this are very common.',
    },
  },
  {
    id: 'clap-light',
    topic: 'sensors',
    title: 'Clap light',
    summary: 'A sound sensor switches its output high when it hears a loud noise.',
    complete:
      'Your clap light works. The sound sensor’s output goes high while it is loud. It can light two LEDs at once, each with its own resistor.',
    supply: FIVE_VOLTS,
    parts: [
      part('mic', 'sound-sensor', { vcc: '+', gnd: '-', out: 'loud' }),
      res('blue-resistor', 'loud', 'blue-a', 220),
      led('blue', 'blue-a', '-', 'blue'),
      res('red-resistor', 'loud', 'red-a', 220),
      led('red', 'red-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-sensor',
        text: 'Add a **sound sensor**. VCC goes to the red wire, GND to the black wire, and OUT to the column with the two resistors. Press **Run**. The room is quiet, so the LED stays dark.',
        add: ['mic'],
        check: [
          exists('needs-sensor', 'sound-sensor'),
          noShort(),
          sameNet('vcc-not-to-plus', pin('sound-sensor', 'vcc'), PLUS),
          sameNet('gnd-not-to-minus', pin('sound-sensor', 'gnd'), MINUS),
          current('led-on-when-quiet', 'led', { max: 0.0005 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-second-led',
        text: 'Add a red **LED** from the free resistor to the black wire. Press **Run**. Then select the sound sensor and lower **Quietness** to 20 %, like a loud clap. Both LEDs light.',
        add: ['red'],
        check: [
          exists('needs-two-leds', 'led', 2),
          series(
            'red-not-on-out',
            ['resistor', { kind: 'led', settings: { colour: { oneOf: ['red'] } } }],
            pin('sound-sensor', 'out'),
            MINUS,
          ),
          current(
            'led-current',
            { kind: 'led', settings: { colour: { oneOf: ['red'] } } },
            { min: 0.003 },
            { tooLow: 'still-quiet' },
          ),
          current(
            'led-current',
            { kind: 'led', settings: { colour: { oneOf: ['blue'] } } },
            { min: 0.003 },
            { tooLow: 'still-quiet' },
          ),
        ],
        play: [{ run: 0.1 }, { stimulus: ['mic', 'quietness', 20] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-sensor': 'Drag a sound sensor from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'vcc-not-to-plus': 'The sensor’s VCC leg must share a column with the red wire.',
      'gnd-not-to-minus': 'The sensor’s GND leg must share a column with the black wire.',
      'led-on-when-quiet':
        'The LED is lit, but the room is quiet. Check that OUT is not joined to the + side.',
      'needs-two-leds': 'You need a second LED. Drag one from the **Parts** drawer.',
      'red-not-on-out':
        'The new LED must make a chain with the free resistor from OUT to the − side. Its long leg faces the resistor.',
      'led-current': 'The LEDs are not doing what they should yet.',
      'still-quiet':
        'The LEDs are dark. Make a noise: select the sensor and lower **Quietness** below 40 % while the Circuit runs.',
    },
    deeper: {
      'from-sound-to-switch':
        'Inside the module a microphone turns sound into a small wobbling voltage. A comparator checks it against a level that a tiny knob sets. Loud enough, and the output switches high. It switches back once the room is quieter than 50 %, so it does not flicker.',
    },
  },
];
