/** Missions: LEDs and diodes. */
import { diode, led, part, res } from '../templates/specs/parts';
import {
  all,
  any,
  current,
  exists,
  MINUS,
  netVoltage,
  noShort,
  not,
  pin,
  PLUS,
  sameNet,
  sel,
  series,
  voltage,
  type MissionSpec,
} from './types';

const RED = sel('led', { colour: { oneOf: ['red'] } });
const GREEN = sel('led', { colour: { oneOf: ['green'] } });
const BLUE = sel('led', { colour: { oneOf: ['blue'] } });

export const LEDS: MissionSpec[] = [
  {
    id: 'mix-a-colour',
    topic: 'leds-and-diodes',
    title: 'Mix a colour',
    summary:
      'An RGB LED has a red, a green and a blue LED inside. Light two of them to mix purple.',
    complete:
      'You mixed purple from red and blue. Each colour inside the RGB LED has its own resistor, so each gets a safe current. Screens mix every colour this way.',
    parts: [
      part('rgb', 'rgb-led-cc', { common: '-', red: 'red', blue: 'blue' }),
      res('red-resistor', '+', 'red', 470),
      res('blue-resistor', '+', 'blue', 330),
    ],
    steps: [
      {
        id: 'add-red',
        text: 'The RGB LED has four legs. The long one is shared and goes to −. Add a **resistor** from the red wire to the **red** leg. Set its **Resistance** to 470 Ω. Press **Run**. The LED glows red.',
        add: ['red-resistor'],
        play: [{ set: ['red-resistor', 'resistance', 470] }, { run: 0.1 }],
        check: [
          exists('needs-resistor', 'resistor'),
          noShort(),
          series('red-not-fed', ['resistor'], PLUS, pin('rgb-led-cc', 'red')),
          current(
            'red-current',
            sel('resistor', { resistance: { min: 400, max: 560 } }),
            { min: 0.008, max: 0.02 },
            { tooLow: 'red-dim' },
          ),
        ],
      },
      {
        id: 'add-blue',
        text: 'Now add a second **resistor** from the red wire to the **blue** leg. Set it to 330 Ω. Press **Run**. Red and blue light together, and your eye sees purple.',
        add: ['blue-resistor'],
        play: [{ set: ['blue-resistor', 'resistance', 330] }, { run: 0.1 }],
        check: [
          series('blue-not-fed', ['resistor'], PLUS, pin('rgb-led-cc', 'blue')),
          current(
            'blue-current',
            sel('resistor', { resistance: { min: 300, max: 400 } }),
            { min: 0.008, max: 0.02 },
            { tooLow: 'blue-dim' },
          ),
        ],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a resistor from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'red-not-fed':
        'The resistor must join the red wire to the leg marked R. Hover over the legs to see their names.',
      'red-current': 'The current through the red resistor isn’t right. Is it set to 470 Ω?',
      'red-dim': 'Hardly any current flows to red. Check the resistor joins + to the red leg.',
      'blue-not-fed': 'A resistor must join the red wire to the leg marked B.',
      'blue-current': 'The current through the blue resistor isn’t right. Is it set to 330 Ω?',
      'blue-dim': 'Hardly any current flows to blue. Check the resistor joins + to the blue leg.',
    },
    deeper: {
      'why-different-resistors':
        'Blue needs about 3 V to light, red only about 2 V. With the same resistor, blue would get less current and look dimmer. A smaller resistor on blue (330 Ω) evens them out, so the mix looks purple rather than pink.',
    },
  },
  {
    id: 'one-way-street',
    topic: 'leds-and-diodes',
    title: 'One-way street',
    summary: 'A diode lets current through one way only. Fit one each way round and see.',
    complete:
      'The green LED lights through the diode that faces forward. The red one stays dark, because its diode faces the wrong way and blocks the current.',
    parts: [
      diode('forward', '+', 'f'),
      res('green-resistor', 'f', 'ga', 470),
      led('green', 'ga', '-', 'green'),
      diode('backward', 'b', '+'),
      res('red-resistor', 'b', 'ra', 470),
      led('red', 'ra', '-', 'red'),
    ],
    steps: [
      {
        id: 'forward-diode',
        text: 'Add a **diode** from the red wire to the green LED’s resistor. The stripe end (the cathode) faces the resistor. Press **Run**. The green LED lights.',
        add: ['forward'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-diode', 'diode'),
          noShort(),
          series('diode-not-forward', ['diode', 'resistor', GREEN]),
          current('green-current', GREEN, { min: 0.005 }, { tooLow: 'green-dark' }),
        ],
      },
      {
        id: 'backward-diode',
        text: 'Add a second **diode** for the red LED, but turn it round. Its stripe goes to the red wire. Press **Run**. The red LED stays dark.',
        add: ['backward'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-second-diode', 'diode', 2),
          sameNet('diode-not-backward', pin('diode', 'cathode'), PLUS),
          current('red-current', RED, { max: 0.0001 }, { tooHigh: 'red-lit' }),
        ],
      },
    ],
    hints: {
      'needs-diode': 'Drag a diode from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'diode-not-forward':
        'The diode must point from + towards the green LED: its plain end by the red wire, its stripe by the resistor.',
      'green-current': 'The green LED’s current isn’t right yet.',
      'green-dark': 'The green LED is dark. Is the diode the right way round?',
      'needs-second-diode': 'You need a second diode, for the red LED.',
      'diode-not-backward':
        'The second diode must face backwards: its stripe (the cathode) in the red wire’s column.',
      'red-current': 'The red LED should stay dark.',
      'red-lit': 'Current gets through to the red LED. Turn its diode the other way round.',
    },
    deeper: {
      'forward-and-reverse':
        'A silicon diode conducts once its anode is about 0.7 V above its cathode: it is **forward biased**. Turned round, it is **reverse biased** and only a tiny leakage current flows, far too little to light an LED. An LED is a diode too, which is why it only lights one way round.',
    },
  },
  {
    id: 'steady-with-a-zener',
    topic: 'leds-and-diodes',
    title: 'Steady with a Zener',
    summary: 'A Zener diode holds a steady voltage, even when the battery changes.',
    complete:
      'The Zener held about 5 V at 9 V and at 12 V. The resistor takes the extra voltage, and the Zener lets just enough current pass to keep its own voltage the same.',
    parts: [
      res('feed', '+', 'reg', 470),
      diode('zener', '-', 'reg', 'zener-diode'),
      res('led-resistor', 'reg', 'led-a', 1000),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-zener',
        text: 'Add a **Zener diode** from the end of the 470 Ω resistor to −. Put it in backwards: the stripe goes to the resistor. Press **Run**. The voltage there is now about 5 V.',
        add: ['zener'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-zener', 'zener-diode'),
          noShort(),
          sameNet('zener-not-to-minus', pin('zener-diode', 'anode'), MINUS),
          netVoltage(
            'zener-voltage',
            pin('zener-diode', 'cathode'),
            { min: 4.6, max: 5.6 },
            { tooLow: 'zener-low', tooHigh: 'zener-high' },
          ),
        ],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** after the 1 kΩ resistor. Then select the battery and set its **Voltage** to 12 V. Press **Run**. The Zener still holds about 5 V.',
        add: ['led'],
        play: [{ set: ['supply', 'voltage', 12] }, { run: 0.1 }],
        check: [
          exists('needs-led', 'led'),
          series('led-not-in-place', ['resistor', 'led'], pin('zener-diode', 'cathode'), MINUS),
          netVoltage(
            'zener-voltage',
            pin('zener-diode', 'cathode'),
            { min: 4.6, max: 5.6 },
            { tooLow: 'zener-low', tooHigh: 'zener-high' },
          ),
          current('led-current', 'led', { min: 0.001 }, { tooLow: 'led-dark' }),
          netVoltage('battery-not-12', PLUS, { min: 11.5 }),
        ],
      },
    ],
    hints: {
      'needs-zener': 'Drag a Zener diode from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'zener-not-to-minus': 'The Zener’s plain end (the anode) must join the − rail.',
      'zener-voltage': 'The voltage across the Zener isn’t about 5 V yet.',
      'zener-low':
        'The voltage is too low. Is the Zener the right way? Its stripe goes to the resistor.',
      'zener-high': 'The voltage is too high. Check that the Zener joins the resistor to −.',
      'needs-led': 'Drag an LED from the **Parts** drawer onto the board.',
      'led-not-in-place':
        'The LED must follow the 1 kΩ resistor: long leg by the resistor, short leg to −.',
      'led-current': 'The LED current isn’t right yet.',
      'led-dark': 'The LED is dark. Is it the right way round?',
      'battery-not-12': 'Select the battery and set its **Voltage** to 12 V.',
    },
    deeper: {
      breakdown:
        'Turned backwards, a normal diode blocks. A Zener is built to give way at one exact voltage, here 5.1 V. Above that it conducts as much as it must to stay at 5.1 V. The 470 Ω resistor drops the rest: (12 − 5.1) / 470 ≈ 15 mA flows, shared between the Zener and the LED.',
    },
  },
  {
    id: 'draw-a-seven',
    topic: 'leds-and-diodes',
    title: 'Draw a 7',
    summary: 'A seven-segment display is seven LEDs in one case. Light the right ones to draw a 7.',
    complete:
      'You drew a 7 with segments a, b and c. Every digit from 0 to 9 is just a different set of segments, each with its own resistor.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      part('display', 'seven-segment-cc', { com1: '-', a: 'a', b: 'b', c: 'c' }),
      res('ra', '+', 'a', 220),
      res('rb', '+', 'b', 220),
      res('rc', '+', 'c', 220),
    ],
    steps: [
      {
        id: 'draw-a-one',
        text: 'The display’s shared leg is joined to −. Add two **resistors**: one from the red wire to segment **b**, one to segment **c**. Those two make a 1.',
        add: ['rb', 'rc'],
        check: [
          exists('needs-resistors', 'resistor', 2),
          noShort(),
          series('b-not-fed', ['resistor'], PLUS, pin('seven-segment-cc', 'b')),
          series('c-not-fed', ['resistor'], PLUS, pin('seven-segment-cc', 'c')),
        ],
      },
      {
        id: 'draw-a-seven',
        text: 'Add one more **resistor**, from the red wire to segment **a** at the top. Press **Run**. Now it reads 7.',
        add: ['ra'],
        play: [{ run: 0.1 }],
        check: [
          series('a-not-fed', ['resistor'], PLUS, pin('seven-segment-cc', 'a')),
          current('segment-current', 'resistor', { min: 0.005, max: 0.025 }, { tooLow: 'dark' }),
        ],
      },
    ],
    hints: {
      'needs-resistors': 'You need two resistors. Drag them from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'b-not-fed':
        'A resistor must join the red wire to the leg for segment b. Hover over the legs to see their names.',
      'c-not-fed': 'A resistor must join the red wire to the leg for segment c.',
      'a-not-fed': 'A resistor must join the red wire to the leg for segment a.',
      'segment-current': 'The segments aren’t getting a safe current yet.',
      dark: 'No current flows. Check each resistor joins + to a segment leg.',
    },
    deeper: {
      'common-cathode':
        'In a **common cathode** display all seven LED cathodes share one leg, joined to −. Each anode has its own leg, so you light a segment by feeding it through a resistor. A common anode display is the other way round: the shared leg goes to +, and you light a segment by joining its leg to − through a resistor.',
    },
  },
  {
    id: 'battery-guard',
    topic: 'leds-and-diodes',
    title: 'Battery guard',
    summary: 'A diode in the supply line protects a gadget if the battery goes in backwards.',
    complete:
      'Your guard diode lets current in the right way and would block it the wrong way. A Schottky diode only uses about 0.3 V, so little is wasted.',
    parts: [
      diode('guard', '+', 'safe', 'schottky-diode'),
      res('led-resistor', 'safe', 'led-a', 470),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-guard',
        text: 'Add a **Schottky diode** from the red wire to the resistor. Its stripe faces the resistor, away from the battery.',
        add: ['guard'],
        check: [
          exists('needs-guard', 'schottky-diode'),
          noShort(),
          series('guard-backwards', ['schottky-diode'], PLUS, pin('resistor', '1')),
        ],
      },
      {
        id: 'add-led',
        text: 'Now add the **LED** from the resistor to −. Press **Run**. The LED lights, and the diode uses only a small part of the 9 V.',
        add: ['led'],
        play: [{ run: 0.1 }],
        check: [
          series('led-not-in-loop', ['schottky-diode', 'resistor', 'led']),
          current('led-current', 'led', { min: 0.005, max: 0.025 }, { tooLow: 'led-dark' }),
          voltage('guard-drop', 'schottky-diode', { max: 0.5 }),
        ],
      },
    ],
    hints: {
      'needs-guard': 'Drag a Schottky diode from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'guard-backwards':
        'The diode must point from + towards the resistor: its stripe (the cathode) by the resistor.',
      'led-not-in-loop':
        'The diode, resistor and LED must make one loop: +, diode, resistor, LED, −.',
      'led-current': 'The LED current isn’t right yet.',
      'led-dark': 'The LED is dark. Is it the right way round? The long leg goes to the resistor.',
      'guard-drop': 'The guard diode is using too much voltage. Is it a Schottky diode?',
    },
    deeper: {
      'why-schottky':
        'A silicon diode drops about 0.7 V, a Schottky about 0.3 V. From a 3 V coin cell, 0.7 V is nearly a quarter of the battery. If the battery goes in backwards, the diode is reverse biased and no current flows, so nothing can be damaged.',
    },
  },
  {
    id: 'one-way-from-ac',
    topic: 'leds-and-diodes',
    title: 'One way from AC',
    summary:
      'A bridge of four diodes turns current that swings both ways into current that flows one way.',
    complete:
      'The bridge sends both halves of each wave the same way through the LED. The LED lights on every half wave, even though the generator keeps swapping + and −.',
    supply: {
      def: 'function-generator',
      settings: { waveform: 'sine', frequency: 50, amplitude: 9, offset: 0 },
    },
    parts: [
      part('bridge', 'bridge-rectifier', { ac1: '+', ac2: '-', positive: 'dc', negative: 'gnd' }),
      res('led-resistor', 'dc', 'led-a', 470),
      led('led', 'led-a', 'gnd', 'red'),
    ],
    steps: [
      {
        id: 'add-bridge',
        text: 'The supply is a function generator. Its voltage swings + and − 50 times a second. Add a **bridge rectifier**. Its two **~** legs go to the red and black wires. Its **+** leg goes to the resistor.',
        add: ['bridge'],
        check: [
          exists('needs-bridge', 'bridge-rectifier'),
          noShort(),
          any('ac-not-joined', [
            all([
              sameNet('ac-not-joined', pin('bridge-rectifier', 'ac1'), PLUS),
              sameNet('ac-not-joined', pin('bridge-rectifier', 'ac2'), MINUS),
            ]),
            all([
              sameNet('ac-not-joined', pin('bridge-rectifier', 'ac2'), PLUS),
              sameNet('ac-not-joined', pin('bridge-rectifier', 'ac1'), MINUS),
            ]),
          ]),
          sameNet('dc-not-to-resistor', pin('bridge-rectifier', 'positive'), pin('resistor', '1')),
        ],
      },
      {
        id: 'add-led',
        text: 'Add a **LED** from the resistor to the bridge’s **−** leg. Press **Run**. The LED lights, because current now flows through it one way only.',
        add: ['led'],
        play: [{ run: 0.3 }],
        check: [
          series(
            'led-not-in-place',
            ['resistor', 'led'],
            pin('bridge-rectifier', 'positive'),
            pin('bridge-rectifier', 'negative'),
          ),
          current('keep-running', 'led', { min: 0 }, { window: 0.2 }),
          not('led-dark', current('led-dark', 'led', { max: 0.004 }, { window: 0.2 })),
        ],
      },
    ],
    hints: {
      'needs-bridge': 'Drag a bridge rectifier from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'ac-not-joined':
        'The two legs marked ~ take the swinging voltage: one to the red wire, one to the black wire.',
      'dc-not-to-resistor': 'The bridge’s + leg must share a column with the resistor.',
      'led-not-in-place':
        'The LED goes from the resistor to the bridge’s − leg: long leg by the resistor.',
      'keep-running': 'Keep the Run going for a moment.',
      'led-dark': 'The LED stays dark. Is it the right way round?',
    },
    deeper: {
      'how-the-bridge-works':
        'On each half wave, two of the four diodes conduct and two block. Whichever way the generator pushes, current leaves the bridge by its + leg and comes back by its − leg. Each path goes through two diodes, so about 1.4 V is lost. A capacitor after the bridge would smooth the bumps into a steady voltage.',
    },
  },
  {
    id: 'colours-need-volts',
    topic: 'leds-and-diodes',
    title: 'Colours need volts',
    summary: 'Each LED colour needs a different voltage. See it in the current.',
    complete:
      'With the same resistor, blue got the least current. Blue light carries more energy, so a blue LED needs about 3 V, while red needs only about 2 V.',
    parts: [
      res('red-resistor', '+', 'red-a', 680),
      led('red', 'red-a', '-', 'red'),
      res('blue-resistor', '+', 'blue-a', 680),
      led('blue', 'blue-a', '-', 'blue'),
      res('green-resistor', '+', 'green-a', 680),
      led('green', 'green-a', '-', 'green'),
    ],
    steps: [
      {
        id: 'add-blue',
        text: 'A red LED is lit through a 680 Ω resistor. Add an **LED** after the second 680 Ω resistor. Select it and set its **Colour** to blue. Press **Run**.',
        add: ['blue'],
        play: [{ set: ['blue', 'colour', 'blue'] }, { run: 0.1 }],
        check: [
          exists('needs-blue', 'led', 1, { colour: { oneOf: ['blue'] } }),
          noShort(),
          series('blue-not-in-place', ['resistor', BLUE]),
          current('blue-current', BLUE, { min: 0.005, max: 0.0098 }, { tooLow: 'blue-dark' }),
        ],
      },
      {
        id: 'add-green',
        text: 'Add one more **LED** after the third resistor and set its **Colour** to green. Press **Run**. Compare the three currents: red gets the most and blue the least.',
        add: ['green'],
        play: [{ set: ['green', 'colour', 'green'] }, { run: 0.1 }],
        check: [
          exists('needs-green', 'led', 1, { colour: { oneOf: ['green'] } }),
          series('green-not-in-place', ['resistor', GREEN]),
          current('green-current', GREEN, { min: 0.005, max: 0.0105 }, { tooLow: 'green-dark' }),
          current('red-current', RED, { min: 0.0099 }),
        ],
      },
    ],
    hints: {
      'needs-blue': 'Add an LED and set its **Colour** to blue in the Properties panel.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'blue-not-in-place':
        'The blue LED goes from the second resistor to −: long leg by the resistor.',
      'blue-current': 'The blue LED’s current isn’t what we expect. Is its resistor 680 Ω?',
      'blue-dark': 'The blue LED is dark. Is it the right way round?',
      'needs-green': 'Add an LED and set its **Colour** to green.',
      'green-not-in-place':
        'The green LED goes from the third resistor to −: long leg by the resistor.',
      'green-current': 'The green LED’s current isn’t what we expect. Is its resistor 680 Ω?',
      'green-dark': 'The green LED is dark. Is it the right way round?',
      'red-current': 'The red LED should still be lit through its 680 Ω resistor.',
    },
    deeper: {
      'forward-voltage':
        'Each resistor gets what the LED leaves of the 9 V. Red uses about 1.8 V, so its resistor has 7.2 V across it: 7.2 / 680 ≈ 10.6 mA. Blue uses about 3 V, leaving 6 V: 6 / 680 ≈ 8.8 mA. The colour of the light is set by the material of the LED, and so is its forward voltage.',
    },
  },
];
