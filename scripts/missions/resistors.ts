/** Missions: Resistors. */
import type { Endpoint } from '../../src/model/checks/types';
import { led, part, pot, res } from '../templates/specs/parts';
import {
  any,
  current,
  damaged,
  exists,
  MINUS,
  netVoltage,
  noShort,
  parallel,
  pin,
  PLUS,
  sameNet,
  sel,
  series,
  type MissionSpec,
} from './types';

const SHORT = 'The + and − sides are joined directly. Remove the Wire that joins them.';
const RED = { colour: { oneOf: ['red'] } };
const BLUE = { colour: { oneOf: ['blue'] } };

/** Either leg of a resistor shares a Net with `to`. */
const resistorTo = (reason: string, to: Endpoint) =>
  any(reason, [
    sameNet(reason, pin('resistor', '1'), to),
    sameNet(reason, pin('resistor', '2'), to),
  ]);

/** Some resistor leg sits at a voltage in the band. */
const tapAt = (reason: string, band: { min: number; max: number }) =>
  any(reason, [
    netVoltage(reason, pin('resistor', '1'), band),
    netVoltage(reason, pin('resistor', '2'), band),
  ]);

/** Two resistors chain on from the + rail (ending at either leg of the second). */
const endToEnd = () =>
  any('not-end-to-end', [
    series('not-end-to-end', ['resistor', 'resistor'], PLUS, pin('resistor', '1')),
    series('not-end-to-end', ['resistor', 'resistor'], PLUS, pin('resistor', '2')),
  ]);

const ohms = (min: number, max: number) => ({ resistance: { min, max } });

export const RESISTORS: MissionSpec[] = [
  {
    id: 'resistors-add-up',
    topic: 'resistors',
    title: 'Resistors add up',
    summary: 'Join three resistors end to end and see how they share the job.',
    complete:
      'Three 470 Ω resistors in a row act like one 1410 Ω resistor. Resistors in series add up. More resistance means less current, so the LED is dimmer.',
    parts: [
      res('r1', '+', 'a', 470),
      res('r2', 'a', 'b', 470),
      res('r3', 'b', 'led-a', 470),
      led('led', 'led-a', '-'),
    ],
    steps: [
      {
        id: 'second-resistor',
        text: 'One 470 Ω resistor hangs from the red wire. Add a second **resistor** that carries on from its free leg. Set its **Resistance** to 470 Ω too.',
        add: ['r2'],
        play: [{ set: ['r2', 'resistance', 470] }],
        check: [exists('needs-second-resistor', 'resistor', 2, ohms(400, 560)), endToEnd()],
      },
      {
        id: 'third-resistor',
        text: 'Add a third **resistor** from the second one’s free leg to the LED’s long leg. Set it to 470 Ω. Press **Run**. The LED glows, but only dimly.',
        add: ['r3'],
        play: [{ set: ['r3', 'resistance', 470] }, { run: 0.2 }],
        check: [
          exists('needs-third-resistor', 'resistor', 3, ohms(400, 560)),
          noShort(),
          series('not-one-chain', ['resistor', 'resistor', 'resistor', 'led']),
          current(
            'led-current',
            'led',
            { min: 0.0035, max: 0.007 },
            { tooLow: 'led-dark', tooHigh: 'too-much-current' },
          ),
        ],
      },
    ],
    hints: {
      'needs-second-resistor': 'Add a second resistor and set its **Resistance** to 470 Ω.',
      'not-end-to-end':
        'The new resistor must carry on from the first: one of its legs shares a column with the first resistor’s free leg.',
      'needs-third-resistor': 'Add a third resistor and set its **Resistance** to 470 Ω.',
      'short-circuit': SHORT,
      'not-one-chain':
        'The parts must make one chain: + rail, three resistors, LED, − rail, with no Wire jumping over any of them.',
      'led-current': 'The LED current isn’t what three resistors should give.',
      'led-dark': 'The LED is dark. Is its long leg on the resistor side?',
      'too-much-current':
        'Too much current is flowing. Check all three resistors are 470 Ω and none is bypassed by a Wire.',
    },
    deeper: {
      'series-sum':
        'In series, resistances add: R = 470 + 470 + 470 = 1410 Ω. The LED takes about 1.8 V, so the current is about (9 − 1.8) / 1410 ≈ 5 mA. One resistor alone would give about 15 mA.',
    },
  },
  {
    id: 'two-roads',
    topic: 'resistors',
    title: 'Two roads',
    summary: 'Put two resistors side by side and give the current two ways through.',
    complete:
      'Two 1 kΩ resistors side by side act like one 500 Ω resistor. Each one carries half the current. Resistors in parallel let more current through, not less.',
    parts: [
      res('r1', '+', 'feed', 1000),
      res('r2', '+', 'feed', 1000),
      led('led', 'feed', '-', 'green'),
    ],
    steps: [
      {
        id: 'one-road',
        text: 'Add a **resistor** from the red wire to the green LED’s long leg. Set its **Resistance** to 1 kΩ (1000 Ω). Press **Run** and note how bright the LED is.',
        add: ['r1'],
        carry: false,
        play: [{ set: ['r1', 'resistance', 1000] }, { run: 0.2 }],
        check: [
          exists('needs-resistor', 'resistor', 1, ohms(900, 1100)),
          series('resistor-not-to-led', ['resistor', 'led']),
          current('one-road-current', 'led', { min: 0.004, max: 0.009 }),
        ],
      },
      {
        id: 'two-roads',
        text: 'Add a second 1 kΩ **resistor** right next to the first. Its legs share the same two columns. Press **Run**. The LED is brighter.',
        add: ['r2'],
        play: [{ set: ['r2', 'resistance', 1000] }, { run: 0.2 }],
        check: [
          exists('needs-second-resistor', 'resistor', 2, ohms(900, 1100)),
          noShort(),
          parallel('not-side-by-side', [
            sel('resistor', ohms(900, 1100)),
            sel('resistor', ohms(900, 1100)),
          ]),
          current('two-roads-current', 'led', { min: 0.01, max: 0.018 }),
        ],
      },
    ],
    hints: {
      'needs-resistor': 'Add a resistor and set its **Resistance** to 1 kΩ.',
      'resistor-not-to-led':
        'The resistor goes from the red wire to the LED’s long leg, so the loop is + rail, resistor, LED, − rail.',
      'one-road-current':
        'The LED current isn’t right for one 1 kΩ resistor. Check the **Resistance** is 1 kΩ.',
      'needs-second-resistor': 'Add a second resistor and set its **Resistance** to 1 kΩ.',
      'short-circuit': SHORT,
      'not-side-by-side':
        'The two resistors must sit side by side: both have one leg in the red wire’s column and the other in the LED’s long-leg column.',
      'two-roads-current':
        'The LED current isn’t right for two roads. Check both resistors are 1 kΩ and side by side.',
    },
    deeper: {
      'parallel-sum':
        'For two resistors in parallel, 1 / R = 1 / R1 + 1 / R2. With two 1 kΩ resistors, 1 / R = 2 / 1000, so R = 500 Ω. The current doubles, from about 7 mA to about 14 mA.',
    },
  },
  {
    id: 'turn-the-dimmer',
    topic: 'resistors',
    title: 'Turn the dimmer',
    summary: 'Use a potentiometer as a resistor you can change by turning a knob.',
    complete:
      'Turning the knob changes how much of the potentiometer’s track the current passes through. Less track means less resistance and a brighter LED. The fixed resistor keeps the LED safe at full turn.',
    parts: [
      { ...pot('pot', 'nc-end', 'wiper', '+', 10000), settings: { resistance: 10000, wiper: 1 } },
      res('safety', 'wiper', 'led-a', 330),
      led('led', 'led-a', '-', 'yellow'),
    ],
    steps: [
      {
        id: 'add-safety',
        text: 'Add a **resistor** with one leg in the LED’s long-leg column. Set its **Resistance** to 330 Ω. It keeps the LED safe, whatever the knob does.',
        add: ['safety'],
        play: [{ set: ['safety', 'resistance', 330] }],
        check: [
          exists('needs-safety', 'resistor', 1, ohms(300, 360)),
          resistorTo('safety-not-to-led', pin('led', 'anode')),
        ],
      },
      {
        id: 'add-pot',
        text: 'Add a **Potentiometer**. Its middle leg (the wiper) goes to the resistor’s free leg. One end leg goes to the red wire. Press **Run**. Then set **Knob position** all the way to 1. The LED is at full brightness.',
        add: ['pot'],
        play: [{ run: 0.1 }, { set: ['pot', 'wiper', 1] }, { run: 0.2 }],
        check: [
          exists('needs-pot', 'potentiometer'),
          noShort(),
          series('pot-not-in-chain', ['potentiometer', 'resistor', 'led']),
          current('bright-current', 'led', { min: 0.012, max: 0.025 }, { tooLow: 'still-dim' }),
        ],
      },
    ],
    hints: {
      'needs-safety': 'Add a resistor and set its **Resistance** to 330 Ω.',
      'safety-not-to-led': 'One leg of the resistor must share a column with the LED’s long leg.',
      'needs-pot': 'Drag a **Potentiometer** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'pot-not-in-chain':
        'The chain must go + rail, potentiometer, resistor, LED, − rail. The wiper (middle leg) goes to the resistor, and one end leg to the red wire.',
      'bright-current': 'The LED isn’t at full brightness yet.',
      'still-dim':
        'The LED is still dim. Set **Knob position** to the other end. If it gets dimmer, your end leg is on the other side: try 0 instead of 1.',
    },
    deeper: {
      rheostat:
        'Used with only the wiper and one end, a potentiometer is a **variable resistor** (a rheostat). Here it goes from 0 to 10 kΩ. At 10 kΩ the LED gets less than 1 mA. At 0 Ω only the 330 Ω resistor is left, so about (9 − 2) / 330 ≈ 21 mA.',
    },
  },
  {
    id: 'fader-divider',
    topic: 'resistors',
    title: 'Slide the voltage',
    summary:
      'A slide potentiometer splits the battery voltage. Slide it to pick any voltage you like.',
    complete:
      'A potentiometer with both ends on the rails is a voltage divider. Its wiper can sit anywhere from 0 V to the full battery voltage. Mixing desks use faders like this.',
    parts: [
      {
        ...pot('fader', '-', 'wiper', '+', 10000, 'slide-potentiometer'),
        settings: { resistance: 10000, wiper: 0.8 },
      },
      res('safety', 'wiper', 'led-a', 220),
      led('led', 'led-a', '-', 'blue'),
    ],
    steps: [
      {
        id: 'add-fader',
        text: 'Add a **Slide potentiometer**. One end leg goes to the red wire and the other to the black wire. Press **Run** and measure its middle leg (the wiper). It sits at about half the battery voltage.',
        add: ['fader'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-fader', 'slide-potentiometer'),
          noShort(),
          sameNet('fader-ends', pin('slide-potentiometer', '1'), MINUS),
          sameNet('fader-ends', pin('slide-potentiometer', '2'), PLUS),
          netVoltage('wiper-voltage', pin('slide-potentiometer', 'wiper'), { min: 3.5, max: 5.5 }),
        ],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** from the 220 Ω resistor’s free leg to the black wire. Set its **Colour** to blue. Press **Run** and slide **Knob position** to 0.8. The blue LED glows softly.',
        add: ['led'],
        play: [{ set: ['led', 'colour', 'blue'] }, { set: ['fader', 'wiper', 0.8] }, { run: 0.2 }],
        check: [
          exists('needs-blue-led', 'led', 1, BLUE),
          series(
            'led-not-on-wiper',
            ['resistor', sel('led', BLUE)],
            pin('slide-potentiometer', 'wiper'),
            MINUS,
          ),
          current('led-current', 'led', { min: 0.0012, max: 0.006 }, { tooLow: 'led-dark' }),
        ],
      },
    ],
    hints: {
      'needs-fader': 'Drag a **Slide potentiometer** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'fader-ends':
        'The two end legs go to the rails: one to the red wire (+), the other to the black wire (−). The middle leg is the wiper.',
      'wiper-voltage':
        'The wiper isn’t near half the battery voltage. Set **Knob position** back to 0.5, and check the end legs are on + and −.',
      'needs-blue-led': 'Add an LED, select it and set its **Colour** to blue.',
      'led-not-on-wiper':
        'The chain must go wiper, 220 Ω resistor, LED, − rail. The LED’s long leg goes by the resistor.',
      'led-current': 'The LED current isn’t right yet.',
      'led-dark':
        'The LED is dark. A blue LED needs about 3 V. Slide **Knob position** higher to give it more.',
    },
    deeper: {
      'divider-sum':
        'With the wiper at a fraction k of the way along, the wiper voltage is about k × 9 V. At 0.5 that is 4.5 V. Once the LED draws current, the wiper voltage sags a little, because the LED’s current also flows through the top part of the track.',
    },
  },
  {
    id: 'brightness-ladder',
    topic: 'resistors',
    title: 'Brightness ladder',
    summary: 'Three LEDs, three resistors. See how the size of a resistor sets the current.',
    complete:
      'The bigger the resistor, the smaller the current. 2.2 kΩ lets through about a fifth of what 470 Ω does, and 10 kΩ about a twentieth. Ohm’s law says so: I = V / R.',
    parts: [
      res('r-bright', '+', 'a1', 470),
      led('bright', 'a1', '-'),
      res('r-medium', '+', 'a2', 2200),
      led('medium', 'a2', '-'),
      res('r-dim', '+', 'a3', 10000),
      led('dim', 'a3', '-'),
    ],
    steps: [
      {
        id: 'medium',
        text: 'One LED already glows through a 470 Ω resistor. Add a second **resistor** and **LED** path next to it. Set the resistor’s **Resistance** to 2.2 kΩ. Press **Run**.',
        add: ['r-medium', 'medium'],
        play: [{ set: ['r-medium', 'resistance', 2200] }, { run: 0.2 }],
        check: [
          exists('needs-2k2', 'resistor', 1, ohms(2000, 2500)),
          series('medium-path', [sel('resistor', ohms(2000, 2500)), 'led']),
          current('medium-current', sel('resistor', ohms(2000, 2500)), { min: 0.002, max: 0.0045 }),
        ],
      },
      {
        id: 'dim',
        text: 'Add a third path with a 10 kΩ **resistor** and an **LED**. Press **Run** and compare the three LEDs. Select each resistor to see its current.',
        add: ['r-dim', 'dim'],
        play: [{ set: ['r-dim', 'resistance', 10000] }, { run: 0.2 }],
        check: [
          exists('needs-10k', 'resistor', 1, ohms(9000, 11000)),
          noShort(),
          series('dim-path', [sel('resistor', ohms(9000, 11000)), 'led']),
          current('dim-current', sel('resistor', ohms(9000, 11000)), { min: 0.0004, max: 0.0011 }),
          current('bright-current', sel('resistor', ohms(400, 560)), { min: 0.011, max: 0.019 }),
        ],
      },
    ],
    hints: {
      'needs-2k2': 'Add a resistor and set its **Resistance** to 2.2 kΩ (2200 Ω).',
      'medium-path':
        'The new path goes + rail, 2.2 kΩ resistor, LED, − rail. The LED’s long leg goes by the resistor.',
      'medium-current': 'The current through the 2.2 kΩ resistor isn’t right yet.',
      'needs-10k': 'Add a resistor and set its **Resistance** to 10 kΩ (10000 Ω).',
      'short-circuit': SHORT,
      'dim-path':
        'The third path goes + rail, 10 kΩ resistor, LED, − rail. The LED’s long leg goes by the resistor.',
      'dim-current': 'The current through the 10 kΩ resistor isn’t right yet.',
      'bright-current':
        'The first LED’s path has changed. Put its 470 Ω resistor and LED back as they were.',
    },
    deeper: {
      'ohms-law':
        'Each resistor gets about 9 − 1.8 = 7.2 V. So I = 7.2 / 470 ≈ 15 mA, 7.2 / 2200 ≈ 3.3 mA and 7.2 / 10000 ≈ 0.7 mA. Your eye is not a good meter, though: the dim LED still looks lit, because eyes respond to light on a sliding scale.',
    },
  },
  {
    id: 'hit-the-target',
    topic: 'resistors',
    title: 'Hit the target',
    summary: 'Work out the right resistor to give an LED about 10 mA.',
    complete:
      'You picked resistors with Ohm’s law. Take the LED’s voltage from the battery’s. Then divide what is left by the current you want. Blue LEDs need more voltage, so they need a smaller resistor.',
    parts: [
      res('r-red', '+', 'ra', 680),
      led('red', 'ra', '-', 'red'),
      res('r-blue', '+', 'rb', 560),
      led('blue', 'rb', '-', 'blue'),
    ],
    steps: [
      {
        id: 'red-target',
        text: 'Aim for 10 mA through the red LED. It needs about 1.8 V, so the resistor gets 7.2 V. 7.2 / 0.01 = 720 Ω, and the nearest real value is 680 Ω. Add a **resistor** to the red LED. Set it to 680 Ω and press **Run**.',
        add: ['r-red'],
        play: [{ set: ['r-red', 'resistance', 680] }, { run: 0.2 }],
        check: [
          exists('needs-resistor', 'resistor'),
          series('red-path', ['resistor', sel('led', RED)]),
          current(
            'red-current',
            sel('led', RED),
            { min: 0.008, max: 0.012 },
            { tooLow: 'red-too-dim', tooHigh: 'red-too-bright' },
          ),
        ],
      },
      {
        id: 'blue-target',
        text: 'Now a blue LED, also at 10 mA. It needs about 3 V, so the resistor gets 6 V. That makes 600 Ω, so use 560 Ω. Add a **resistor** and an **LED**. Set them to 560 Ω and blue. Press **Run**.',
        add: ['r-blue', 'blue'],
        play: [
          { set: ['r-blue', 'resistance', 560] },
          { set: ['blue', 'colour', 'blue'] },
          { run: 0.2 },
        ],
        check: [
          exists('needs-blue-led', 'led', 1, BLUE),
          noShort(),
          series('blue-path', ['resistor', sel('led', BLUE)]),
          current(
            'blue-current',
            sel('led', BLUE),
            { min: 0.008, max: 0.012 },
            { tooLow: 'blue-too-dim', tooHigh: 'blue-too-bright' },
          ),
        ],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a resistor from the **Parts** drawer.',
      'red-path':
        'The resistor goes from the red wire to the red LED’s long leg: + rail, resistor, LED, − rail.',
      'red-current': 'The red LED isn’t at about 10 mA yet.',
      'red-too-dim': 'Too little current. Pick a smaller **Resistance**, such as 680 Ω.',
      'red-too-bright': 'Too much current. Pick a bigger **Resistance**, such as 680 Ω.',
      'needs-blue-led': 'Add an LED and set its **Colour** to blue.',
      'short-circuit': SHORT,
      'blue-path': 'The blue LED needs its own path: + rail, new resistor, blue LED, − rail.',
      'blue-current': 'The blue LED isn’t at about 10 mA yet.',
      'blue-too-dim': 'Too little current. Pick a smaller **Resistance**, such as 560 Ω.',
      'blue-too-bright': 'Too much current. Pick a bigger **Resistance**, such as 560 Ω.',
    },
    deeper: {
      'e12-values':
        'Resistors come in a fixed set of values, the E12 series: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68 and 82, times 1, 10, 100 and so on. When your sum gives a value that isn’t on the list, pick the nearest one, or the next one up to be safe.',
    },
  },
  {
    id: 'blow-a-fuse',
    topic: 'resistors',
    title: 'Blow a fuse',
    summary: 'Protect a circuit with a fuse, then see what it does when something goes wrong.',
    complete:
      'The fuse blew and cut off the current. The short could not draw a huge current from the battery. A fuse is a thin wire made to melt first, before anything worse happens. Press **Reset** to mend it.',
    damage: true,
    parts: [
      part('fuse', 'fuse', { '1': '+', '2': 'fused' }),
      res('resistor', 'fused', 'a', 470),
      led('led', 'a', '-'),
    ],
    steps: [
      {
        id: 'add-fuse',
        text: 'The LED and its resistor wait for power. Add a **Fuse** from the red wire to the resistor’s free leg. Press **Run**. The LED lights, and the fuse is fine.',
        add: ['fuse'],
        carry: false,
        play: [{ run: 0.2 }],
        check: [
          exists('needs-fuse', 'fuse'),
          noShort(),
          series('fuse-not-in-line', ['fuse', 'resistor', 'led']),
          current('led-current', 'led', { min: 0.01, max: 0.02 }),
        ],
      },
      {
        id: 'make-a-fault',
        text: 'Now make a fault on purpose. Add a **Wire** from the fuse’s lower leg straight to the − rail. That skips the LED and its resistor. Press **Run** and watch the fuse.',
        link: [['fused', '-']],
        play: [{ run: 0.2 }],
        check: [exists('needs-fuse', 'fuse'), damaged('fuse-intact', 'fuse')],
      },
    ],
    hints: {
      'needs-fuse': 'Drag a **Fuse** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'fuse-not-in-line':
        'The fuse must be in line with everything else: + rail, fuse, resistor, LED, − rail.',
      'led-current':
        'The LED isn’t getting the right current. Check the loop goes through the fuse.',
      'fuse-intact':
        'The fuse hasn’t blown yet. Add a Wire from the fuse’s lower leg to the − rail, then press **Run**.',
    },
    deeper: {
      rating:
        'This fuse’s **Fuse rating** is 0.5 A. The LED draws about 15 mA, far below it. The short draws as much as the battery can give, well over the rating, so the fuse wire heats up and melts. Fuses always go in the + line, close to the supply, so they protect everything after them.',
    },
  },
  {
    id: 'resistor-ladder',
    topic: 'resistors',
    title: 'Resistor ladder',
    summary: 'Stack three equal resistors from + to − and find the voltages between them.',
    complete:
      'Three equal resistors split 9 V into three equal steps of 3 V. The point between the top two sits at 6 V, and the next one at 3 V. A ladder like this can give a circuit several voltages at once.',
    parts: [
      res('r1', '+', 'high', 1000),
      res('r2', 'high', 'low', 1000),
      res('r3', 'low', '-', 1000),
    ],
    steps: [
      {
        id: 'middle-rung',
        text: 'A 1 kΩ resistor hangs from the red wire. Add a second **resistor** that carries on from its free leg. Set its **Resistance** to 1 kΩ.',
        add: ['r2'],
        play: [{ set: ['r2', 'resistance', 1000] }],
        check: [exists('needs-second-resistor', 'resistor', 2, ohms(900, 1100)), endToEnd()],
      },
      {
        id: 'bottom-rung',
        text: 'Add a third 1 kΩ **resistor** from the second one’s free leg to the black wire. Press **Run**. Use the **Multimeter** to find 6 V and 3 V between the rungs.',
        add: ['r3'],
        play: [{ set: ['r3', 'resistance', 1000] }, { run: 0.1 }],
        check: [
          exists('needs-third-resistor', 'resistor', 3, ohms(900, 1100)),
          noShort(),
          series('not-one-ladder', ['resistor', 'resistor', 'resistor']),
          tapAt('no-six-volts', { min: 5.5, max: 6.5 }),
          tapAt('no-three-volts', { min: 2.5, max: 3.5 }),
        ],
      },
    ],
    hints: {
      'needs-second-resistor': 'Add a second resistor and set its **Resistance** to 1 kΩ.',
      'not-end-to-end':
        'The new resistor must carry on from the first: one leg shares a column with the first resistor’s free leg.',
      'needs-third-resistor': 'Add a third resistor and set its **Resistance** to 1 kΩ.',
      'short-circuit': SHORT,
      'not-one-ladder':
        'The three resistors must make one chain from the + rail to the − rail, with nothing else joined in between.',
      'no-six-volts': 'No point sits at 6 V. Check all three resistors are 1 kΩ and in one chain.',
      'no-three-volts':
        'No point sits at 3 V. Check all three resistors are 1 kΩ and in one chain.',
    },
    deeper: {
      'ladder-sum':
        'The same current flows through all three: 9 / 3000 = 3 mA. Each resistor drops 3 mA × 1 kΩ = 3 V. Use unequal resistors and the steps are unequal: the bigger resistor always gets the bigger share.',
    },
  },
];
