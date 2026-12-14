/** Backfill Missions: #297 Transistors (ADR-0099). */
import { button, diode, ledWithResistor, part, res } from '../../templates/specs/parts';
import {
  current,
  exists,
  fam,
  MINUS,
  noShort,
  pin,
  PLUS,
  sameNet,
  type MissionSpec,
} from '../types';

const SMALL_NPN = fam('small-signal-npn');
const SMALL_PNP = fam('small-signal-pnp');
const POWER_NPN = fam('power-npn');
const POWER_PNP = fam('power-pnp');
const DARLINGTON_NPN = fam('darlington-npn');
const DARLINGTON_PNP = fam('darlington-pnp');

const SHORT = 'The + and − sides are joined directly. Remove the Wire that joins them.';

export const TRANSISTORS: MissionSpec[] = [
  {
    id: 'swap-the-switch-transistor',
    topic: 'transistors',
    title: 'Swap the switch transistor',
    summary:
      'Many small NPN transistors do the same job. Use any of them to switch an LED from a button.',
    complete:
      'Your LED lights. A BC337, a BC548, a BC549, a BC550, a 2N4401, an S8050, a 2N5551 or an MPSA42 would all do this job. They differ in gain, in the current they carry and in the voltage they stand. For a small LED switch, any of them works.',
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 10000),
      part('transistor', 'bc337-transistor', {
        collector: 'collector',
        base: 'base',
        emitter: '-',
      }),
      ...ledWithResistor('led', '+', 'collector', 'green', 470),
    ],
    steps: [
      {
        id: 'add-transistor',
        text: 'Add a small **NPN transistor**. A **BC337** is a good start. A **BC548**, **BC549**, **BC550**, **2N4401**, **S8050**, **2N5551** or **MPSA42** will do too. Its emitter (E) goes to the black wire. Its base (B) goes by the 10 kΩ resistor. Its collector (C) goes by the LED’s short leg.',
        add: ['transistor'],
        check: [
          exists('needs-transistor', SMALL_NPN),
          noShort(),
          sameNet('emitter-not-to-minus', pin(SMALL_NPN, 'emitter'), MINUS),
          sameNet('base-not-to-resistor', pin(SMALL_NPN, 'base'), pin('resistor', '2')),
          sameNet('collector-not-to-led', pin(SMALL_NPN, 'collector'), pin('led', 'cathode')),
        ],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the red wire to the 10 kΩ resistor. Press **Run** and hold it with **Press and hold**. The LED lights.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          current('led-current', 'led', { min: 0.008, max: 0.025 }, { tooLow: 'led-off' }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-transistor':
        'Drag a small NPN transistor from the **Parts** drawer. A BC337 is a good choice.',
      'short-circuit': SHORT,
      'emitter-not-to-minus':
        'The emitter (E) must share a column with the black wire, so it joins −.',
      'base-not-to-resistor':
        'The base (B, the middle leg) must share a column with the 10 kΩ resistor.',
      'collector-not-to-led': 'The collector (C) must share a column with the LED’s short leg.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'led-current': 'The LED current is not right yet.',
      'led-off':
        'The LED is off. Hold the button with **Press and hold**. Check the button joins the red wire to the 10 kΩ resistor.',
    },
    deeper: {
      lookalikes:
        'These transistors look alike and all use the same three legs: E, B and C. Their numbers show the differences. The BC337 carries up to 800 mA. The 2N5551 and MPSA42 stand a much higher voltage, over 100 V. The 2N4401 and S8050 are good all-rounders. None of that matters for one small LED, so any will do.',
    },
  },
  {
    id: 'swap-the-pnp-switch',
    topic: 'transistors',
    title: 'Swap the PNP switch',
    summary:
      'A PNP transistor switches on the + side. Many small PNP transistors do this same job.',
    complete:
      'Your PNP switch works. The base starts high, so the LED is off. The button pulls the base low, current flows out of the base, and the LED lights. A BC557, BC558, BC327, 2N2907, 2N4403, S8550 or 2N5401 would all do this job.',
    parts: [
      res('pull-up', '+', 'base', 10000),
      res('base-resistor', 'base', 'press', 10000),
      button('button', 'press', '-'),
      part('transistor', 'bc557-transistor', { collector: 'out', base: 'base', emitter: '+' }),
      ...ledWithResistor('led', 'out', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-pnp',
        text: 'Add a small **PNP transistor**. A **BC557** is a good start. A **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** or **2N5401** will do too. Its emitter (E) goes to the red wire. Its base (B) goes between the two 10 kΩ resistors. Its collector (C) goes by the LED’s resistor. Press **Run**. The LED stays off.',
        add: ['transistor'],
        check: [
          exists('needs-pnp', SMALL_PNP),
          noShort(),
          sameNet('emitter-not-to-plus', pin(SMALL_PNP, 'emitter'), PLUS),
          sameNet('base-not-to-divider', pin(SMALL_PNP, 'base'), pin('resistor', '2')),
          sameNet(
            'collector-not-to-led',
            pin(SMALL_PNP, 'collector'),
            pin('resistor', '1', { resistance: { min: 400, max: 500 } }),
          ),
          current('led-on-too-soon', 'led', { max: 0.0005 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the lower 10 kΩ resistor to the black wire. Press **Run** and hold it with **Press and hold**. The base is pulled low, and the LED lights.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          current('led-current', 'led', { min: 0.005, max: 0.025 }, { tooLow: 'led-off' }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-pnp':
        'Drag a small PNP transistor from the **Parts** drawer. A BC557 is a good choice.',
      'short-circuit': SHORT,
      'emitter-not-to-plus': 'A PNP’s emitter (E) goes to +. Put it in the red wire’s column.',
      'base-not-to-divider':
        'The base (B) must share a column with the point between the two 10 kΩ resistors.',
      'collector-not-to-led': 'The collector (C) must share a column with the LED’s resistor.',
      'led-on-too-soon':
        'The LED is on before the button is pressed. Check the PNP’s legs: emitter to +, base to the resistors.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'led-current': 'The LED current is not right yet.',
      'led-off': 'The LED is off. Hold the button with **Press and hold**.',
    },
    deeper: {
      pairs:
        'Many PNP transistors have an NPN partner with the same size and gain. The BC557 pairs with the BC547, the BC327 with the BC337, and the 2N2907 with the 2N2222. A pair lets you build circuits that push and pull.',
    },
  },
  {
    id: 'power-npn-motor-switch',
    topic: 'transistors',
    title: 'Power transistor motor switch',
    summary: 'A power NPN transistor can carry the current a motor needs. Use one to run a motor.',
    complete:
      'Your motor runs. A small current through the base resistor lets a much bigger current flow through the motor. A TIP31C, a TIP41C, an MJE3055 or a BD139 would all do this job. The diode catches the spike the motor makes when it stops.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 470),
      part('transistor', 'tip31c-transistor', { collector: 'low', base: 'base', emitter: '-' }),
      part('motor', 'dc-motor', { positive: '+', negative: 'low' }),
      diode('diode', 'low', '+', 'diode-1n4004'),
    ],
    steps: [
      {
        id: 'add-transistor',
        text: 'Add a **power NPN transistor**. A **TIP31C** is a good start. A **TIP41C**, **MJE3055** or **BD139** will do too. Its emitter (E) goes to the black wire. Its base (B) goes by the 470 Ω resistor. Its collector (C) goes by the motor’s lower leg.',
        add: ['transistor'],
        check: [
          exists('needs-transistor', POWER_NPN),
          noShort(),
          sameNet('emitter-not-to-minus', pin(POWER_NPN, 'emitter'), MINUS),
          sameNet('base-not-to-resistor', pin(POWER_NPN, 'base'), pin('resistor', '2')),
          sameNet(
            'collector-not-to-motor',
            pin(POWER_NPN, 'collector'),
            pin('dc-motor', 'negative'),
          ),
        ],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the red wire to the 470 Ω resistor. Press **Run** and hold it with **Press and hold**. The motor spins.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          current('motor-current', 'dc-motor', { min: 0.02 }, { tooLow: 'motor-off' }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-transistor':
        'Drag a power NPN transistor from the **Parts** drawer. A TIP31C is a good choice.',
      'short-circuit': SHORT,
      'emitter-not-to-minus':
        'The emitter (E) must share a column with the black wire, so it joins −.',
      'base-not-to-resistor':
        'The base (B, the middle leg) must share a column with the 470 Ω resistor.',
      'collector-not-to-motor': 'The collector (C) must share a column with the motor’s lower leg.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'motor-current': 'The motor current is not right yet.',
      'motor-off':
        'The motor is not running. Hold the button with **Press and hold**. Check the button joins the red wire to the 470 Ω resistor.',
    },
    deeper: {
      tab: 'Power transistors have a metal tab. It carries heat away. A motor can draw an amp or more, and a small TO-92 transistor would burn out. A TIP31C carries 3 A, a TIP41C 6 A and an MJE3055 10 A.',
    },
  },
  {
    id: 'power-pnp-high-side-lights',
    topic: 'transistors',
    title: 'Power PNP high-side lights',
    summary:
      'A power PNP transistor switches loads from the + side. Use one to light two LEDs at once.',
    complete:
      'Your lights work. The base is held high, so they start off. The button pulls the base low, and the power PNP transistor lets current flow from + to both LEDs. A TIP32C, a TIP42C or a BD140 would all do this job.',
    parts: [
      res('pull-up', '+', 'base', 4700),
      res('base-resistor', 'base', 'press', 4700),
      button('button', 'press', '-'),
      part('transistor', 'tip32c-transistor', { collector: 'out', base: 'base', emitter: '+' }),
      ...ledWithResistor('led-one', 'out', '-', 'red', 470),
      ...ledWithResistor('led-two', 'out', '-', 'blue', 470),
    ],
    steps: [
      {
        id: 'add-pnp',
        text: 'Add a **power PNP transistor**. A **TIP32C** is a good start. A **TIP42C** or **BD140** will do too. Its emitter (E) goes to the red wire. Its base (B) goes between the two 4.7 kΩ resistors. Its collector (C) goes where the two 470 Ω resistors meet. Press **Run**. The LEDs stay off.',
        add: ['transistor'],
        check: [
          exists('needs-pnp', POWER_PNP),
          noShort(),
          sameNet('emitter-not-to-plus', pin(POWER_PNP, 'emitter'), PLUS),
          sameNet('base-not-to-divider', pin(POWER_PNP, 'base'), pin('resistor', '2')),
          sameNet(
            'collector-not-to-leds',
            pin(POWER_PNP, 'collector'),
            pin('resistor', '1', { resistance: { min: 400, max: 500 } }),
          ),
          current('led-on-too-soon', 'led', { max: 0.0005 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the lower 4.7 kΩ resistor to the black wire. Press **Run** and hold it with **Press and hold**. Both LEDs light.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          current('led-current', 'led', { min: 0.005, max: 0.025 }, { tooLow: 'led-off' }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-pnp':
        'Drag a power PNP transistor from the **Parts** drawer. A TIP32C is a good choice.',
      'short-circuit': SHORT,
      'emitter-not-to-plus': 'A PNP’s emitter (E) goes to +. Put it in the red wire’s column.',
      'base-not-to-divider':
        'The base (B) must share a column with the point between the two 4.7 kΩ resistors.',
      'collector-not-to-leds':
        'The collector (C) must share a column with the LEDs’ 470 Ω resistors.',
      'led-on-too-soon':
        'The LEDs are on before the button is pressed. Check the legs: emitter to +, base to the resistors.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'led-current': 'The LED current is not right yet.',
      'led-off': 'The LEDs are off. Hold the button with **Press and hold**.',
    },
    deeper: {
      complementary:
        'A power NPN and a power PNP are a **complementary pair**: the TIP31C and TIP32C, the TIP41C and TIP42C, the BD139 and BD140. One switches on the − side and the other on the + side. Put them together and a circuit can push current out and pull it back.',
    },
  },
  {
    id: 'any-npn-darlington-switch',
    topic: 'transistors',
    title: 'NPN Darlington switch',
    summary:
      'A Darlington transistor holds two transistors in one case. Use one to switch an LED from a button.',
    complete:
      'Your Darlington switch works. Two transistors in one case give a huge gain, so a small base current switches the LED. An MPSA13, a TIP122 or the plain Darlington NPN would all do this job. A Darlington needs about 1.4 V at its base, and it never turns fully on.',
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 10000),
      part('transistor', 'mpsa13-transistor', { collector: 'out', base: 'base', emitter: '-' }),
      ...ledWithResistor('led', '+', 'out', 'blue', 470),
    ],
    steps: [
      {
        id: 'add-darlington',
        text: 'Add an **NPN Darlington transistor**. An **MPSA13** is a good start. A **TIP122** or the plain **Darlington NPN** will do too. Its emitter (E) goes to the black wire. Its base (B) goes by the 10 kΩ resistor. Its collector (C) goes by the LED’s short leg.',
        add: ['transistor'],
        check: [
          exists('needs-darlington', DARLINGTON_NPN),
          noShort(),
          sameNet('emitter-not-to-minus', pin(DARLINGTON_NPN, 'emitter'), MINUS),
          sameNet('base-not-to-resistor', pin(DARLINGTON_NPN, 'base'), pin('resistor', '2')),
          sameNet('collector-not-to-led', pin(DARLINGTON_NPN, 'collector'), pin('led', 'cathode')),
        ],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the red wire to the 10 kΩ resistor. Press **Run** and hold it with **Press and hold**. The LED lights.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          current('led-current', 'led', { min: 0.005, max: 0.025 }, { tooLow: 'led-off' }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.3 }],
      },
    ],
    hints: {
      'needs-darlington': 'Drag an NPN Darlington transistor from the **Parts** drawer.',
      'short-circuit': SHORT,
      'emitter-not-to-minus':
        'The emitter (E) must share a column with the black wire, so it joins −.',
      'base-not-to-resistor':
        'The base (B, the middle leg) must share a column with the 10 kΩ resistor.',
      'collector-not-to-led': 'The collector (C) must share a column with the LED’s short leg.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'led-current': 'The LED current is not right yet.',
      'led-off':
        'The LED is off. Hold the button with **Press and hold**. Check the button joins the red wire to the 10 kΩ resistor.',
    },
    deeper: {
      gain: 'A Darlington has a gain in the thousands, so it can switch a big load from a tiny current. The price is voltage: two base–emitter drops, about 1.4 V. The TIP122 also has small resistors inside, so it needs more base current than an MPSA13. That is why this Mission uses 10 kΩ and not 1 MΩ. The TIP122 can carry 5 A.',
    },
  },
  {
    id: 'pnp-darlington-switch',
    topic: 'transistors',
    title: 'PNP Darlington switch',
    summary: 'A PNP Darlington switches on the + side. Pull its base low and a big current flows.',
    complete:
      'Your Darlington switch works. The base is held high, so the LED starts off. The button pulls the base low, and the Darlington’s huge gain lets about 15 mA flow through the LED. A TIP127 or the plain Darlington PNP would both do this job.',
    parts: [
      res('pull-up', '+', 'base', 10000),
      res('base-resistor', 'base', 'press', 10000),
      button('button', 'press', '-'),
      part('transistor', 'tip127-transistor', { collector: 'out', base: 'base', emitter: '+' }),
      ...ledWithResistor('led', 'out', '-', 'red', 470),
    ],
    steps: [
      {
        id: 'add-darlington',
        text: 'Add a **PNP Darlington transistor**. A **TIP127** is a good start. The plain **Darlington PNP** will do too. Its emitter (E) goes to the red wire. Its base (B) goes between the two 10 kΩ resistors. Its collector (C) goes by the LED’s resistor. Press **Run**. The LED stays off.',
        add: ['transistor'],
        check: [
          exists('needs-darlington', DARLINGTON_PNP),
          noShort(),
          sameNet('emitter-not-to-plus', pin(DARLINGTON_PNP, 'emitter'), PLUS),
          sameNet('base-not-to-divider', pin(DARLINGTON_PNP, 'base'), pin('resistor', '2')),
          sameNet(
            'collector-not-to-led',
            pin(DARLINGTON_PNP, 'collector'),
            pin('resistor', '1', { resistance: { min: 400, max: 500 } }),
          ),
          current('led-on-too-soon', 'led', { max: 0.0005 }),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the lower 10 kΩ resistor to the black wire. Press **Run** and hold it with **Press and hold**. The base is pulled low, and the LED lights.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          current('led-current', 'led', { min: 0.005, max: 0.025 }, { tooLow: 'led-off' }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.3 }],
      },
    ],
    hints: {
      'needs-darlington': 'Drag a PNP Darlington transistor from the **Parts** drawer.',
      'short-circuit': SHORT,
      'emitter-not-to-plus': 'A PNP’s emitter (E) goes to +. Put it in the red wire’s column.',
      'base-not-to-divider':
        'The base (B) must share a column with the point between the two 10 kΩ resistors.',
      'collector-not-to-led': 'The collector (C) must share a column with the LED’s resistor.',
      'led-on-too-soon':
        'The LED is on before the button is pressed. Check the legs: emitter to +, base between the two resistors.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'led-current': 'The LED current is not right yet.',
      'led-off': 'The LED is off. Hold the button with **Press and hold**.',
    },
    deeper: {
      mirror:
        'A PNP Darlington is the mirror of an NPN one: a TIP127 pairs with a TIP122. Both carry up to 5 A, and both need about 1.4 V between the emitter and the base to turn on.',
    },
  },
];
