/** Missions: Transistors. */
import {
  button,
  led,
  ledWithResistor,
  npn,
  part,
  pnp,
  pot,
  res,
  toggle,
} from '../templates/specs/parts';
import {
  current,
  exists,
  MINUS,
  netVoltage,
  noShort,
  pin,
  PLUS,
  sameNet,
  sel,
  type MissionSpec,
} from './types';

const bigResistor = sel('resistor', { resistance: { min: 100000 } });

export const TRANSISTORS: MissionSpec[] = [
  {
    id: 'small-current-big-current',
    topic: 'transistors',
    title: 'Small current, big current',
    summary: 'A transistor lets a tiny current switch a much bigger one. Use it to light an LED.',
    complete:
      'Your transistor switch works. Less than 1 mA flows into the base. It lets about 15 mA flow through the LED. That is why transistors are used to switch big loads from small signals.',
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 10000),
      npn('transistor', 'collector', 'base'),
      res('led-resistor', '+', 'led-a', 470),
      led('led', 'led-a', 'collector', 'green'),
    ],
    steps: [
      {
        id: 'add-transistor',
        text: 'Add an **NPN transistor**. Its emitter (E) goes to the black wire. Its base (B) goes by the 10 kΩ resistor. Its collector (C) goes by the LED’s short leg.',
        add: ['transistor'],
        check: [
          exists('needs-transistor', 'npn-transistor'),
          noShort(),
          sameNet('emitter-not-to-minus', pin('npn-transistor', 'emitter'), MINUS),
          sameNet('base-not-to-resistor', pin('npn-transistor', 'base'), pin('resistor', '2')),
          sameNet(
            'collector-not-to-led',
            pin('npn-transistor', 'collector'),
            pin('led', 'cathode'),
          ),
        ],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the red wire to the 10 kΩ resistor. Press **Run** and hold the button with **Press and hold**. A tiny current flows into the base, and the LED lights.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          current('led-current', 'led', { min: 0.008, max: 0.025 }, { tooLow: 'led-off' }),
          current('base-current', sel('resistor', { resistance: { min: 5000 } }), { max: 0.002 }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-transistor': 'Drag an NPN transistor from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'emitter-not-to-minus':
        'The emitter (E) must share a column with the black wire, so it joins −.',
      'base-not-to-resistor':
        'The base (B, the middle leg) must share a column with the 10 kΩ resistor.',
      'collector-not-to-led': 'The collector (C) must share a column with the LED’s short leg.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'led-current': 'The LED current is not right yet.',
      'led-off':
        'The LED is off. Hold the button with **Press and hold**. Check the button joins the red wire to the 10 kΩ resistor.',
      'base-current':
        'Too much current flows into the base. Keep the 10 kΩ resistor between the button and the base.',
    },
    deeper: {
      gain: 'The base current here is about (9 − 0.7) / 10 000 ≈ 0.8 mA. The transistor could pass a hundred times that, but the LED’s 470 Ω resistor only asks for about 15 mA. So the transistor is fully on: we say it is **saturated**, and it acts like a closed switch.',
    },
  },
  {
    id: 'pnp-high-side',
    topic: 'transistors',
    title: 'PNP switch on the + side',
    summary:
      'A PNP transistor sits on the + side. It turns on when its base is pulled low. Try it.',
    complete:
      'Your PNP switch works. Its base is held high, so it starts off. Pressing the button pulls the base low. Current then flows out of the base, and the transistor turns on.',
    parts: [
      res('pull-up', '+', 'base', 10000),
      res('base-resistor', 'base', 'press', 10000),
      button('button', 'press', '-'),
      pnp('transistor', 'out', 'base'),
      ...ledWithResistor('led', 'out', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-pnp',
        text: 'Add a **PNP transistor**. Its emitter (E) goes to the red wire. Its base (B) goes between the two 10 kΩ resistors. Its collector (C) goes by the LED’s resistor. Press **Run**. The LED stays off.',
        add: ['transistor'],
        check: [
          exists('needs-pnp', 'pnp-transistor'),
          noShort(),
          sameNet('emitter-not-to-plus', pin('pnp-transistor', 'emitter'), PLUS),
          sameNet('base-not-to-divider', pin('pnp-transistor', 'base'), pin('resistor', '2')),
          sameNet(
            'collector-not-to-led',
            pin('pnp-transistor', 'collector'),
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
      'needs-pnp': 'Drag a PNP transistor from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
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
      'high-side':
        'An NPN usually sits between the load and − (a **low-side** switch). A PNP sits between + and the load (a **high-side** switch). Cars use high-side switches, because the metal body is the − side. A load switched on its + side is safe to touch to the body.',
    },
  },
  {
    id: 'darlington-touch',
    topic: 'transistors',
    title: 'Darlington touch switch',
    summary:
      'Two transistors, one feeding the other, multiply their gains. Even a 1 MΩ path lights an LED.',
    complete:
      'Your Darlington pair works. The first transistor boosts the tiny current through 1 MΩ. The second one boosts it again. Together the gain is tens of thousands, enough to work from a fingertip.',
    parts: [
      button('touch', '+', 'touch'),
      res('finger', 'touch', 'b1', 1000000),
      part('first', 'bc547-transistor', { collector: 'c', base: 'b1', emitter: 'b2' }),
      part('second', 'bc547-transistor', { collector: 'c', base: 'b2', emitter: '-' }),
      res('pull-down', 'b2', '-', 100000),
      res('led-resistor', '+', 'led-a', 470),
      part('led', 'led', { anode: 'led-a', cathode: 'c' }, { colour: 'blue' }),
    ],
    steps: [
      {
        id: 'add-second',
        text: 'One BC547 is on the board. Add a second **NPN transistor (BC547)**. Its base goes by the first one’s emitter. Its collector goes by the LED’s short leg. Its emitter goes to the black wire.',
        add: ['second'],
        check: [
          exists('needs-second', 'bc547-transistor', 2),
          noShort(),
          sameNet('second-emitter', pin('bc547-transistor', 'emitter'), MINUS),
          sameNet(
            'second-base',
            pin('bc547-transistor', 'base'),
            pin('bc547-transistor', 'emitter'),
          ),
          sameNet('second-collector', pin('bc547-transistor', 'collector'), pin('led', 'cathode')),
        ],
      },
      {
        id: 'add-touch',
        text: 'Add a **push button** from the red wire to the 1 MΩ resistor. It stands in for a fingertip. Press **Run** and hold it with **Press and hold**. The LED lights, through a million ohms!',
        add: ['touch'],
        check: [
          exists('needs-button', 'push-button'),
          current('led-current', 'led', { min: 0.005, max: 0.025 }, { tooLow: 'led-off' }),
        ],
        play: [{ stimulus: ['touch', 'pressed', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-second': 'Drag an NPN transistor (BC547) from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'second-emitter': 'The second transistor’s emitter (E) must reach the − rail.',
      'second-base':
        'The second transistor’s base (B) must share a column with the first one’s emitter.',
      'second-collector':
        'The second transistor’s collector (C) must share a column with the LED’s short leg.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'led-current': 'The LED current is not right yet.',
      'led-off':
        'The LED is off. Hold the button with **Press and hold**. Check both collectors meet at the LED.',
    },
    deeper: {
      multiply:
        'If each transistor has a gain of 200, the pair has a gain of about 200 × 200 = 40 000. The price is voltage: there are two base–emitter drops, so the pair needs about 1.4 V to turn on. The TIP120 is a Darlington pair in one package.',
    },
  },
  {
    id: 'measure-current-gain',
    topic: 'transistors',
    title: 'Measure current gain',
    summary: 'Feed a transistor a tiny base current and see how much bigger the LED current is.',
    complete:
      'You measured current gain. A few tens of microamps go into the base. Milliamps flow through the LED, more than a hundred times as much. Turn the knob and both change together.',
    parts: [
      pot('knob', '-', 'wiper', '+', 10000),
      res('base-resistor', 'wiper', 'base', 220000),
      npn('transistor', 'collector', 'base'),
      res('led-resistor', '+', 'led-a', 470),
      led('led', 'led-a', 'collector', 'red'),
    ],
    steps: [
      {
        id: 'add-base-resistor',
        text: 'Add a **resistor** from the knob’s middle leg to the transistor’s base. Select it and set its **Resistance** to 220 kΩ. Press **Run**. A tiny base current flows: tens of microamps.',
        add: ['base-resistor'],
        check: [
          exists('needs-big-resistor', 'resistor', 1, { resistance: { min: 100000 } }),
          noShort(),
          sameNet('resistor-not-to-wiper', pin('potentiometer', 'wiper'), pin('resistor', '1')),
          sameNet('resistor-not-to-base', pin('npn-transistor', 'base'), pin('resistor', '2')),
          current('base-current', bigResistor, { min: 0.000005, max: 0.00005 }),
        ],
        play: [{ set: ['base-resistor', 'resistance', 220000] }, { run: 0.2 }],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** from the 470 Ω resistor to the collector. Select the knob and set **Knob position** all the way up. Press **Run**. The LED current is over a hundred times the base current.',
        add: ['led'],
        check: [
          exists('needs-led', 'led'),
          current('led-current', 'led', { min: 0.004, max: 0.025 }, { tooLow: 'led-dim' }),
          current('base-current', bigResistor, { max: 0.0001 }),
        ],
        play: [{ set: ['knob', 'wiper', 1] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-big-resistor':
        'Add a resistor and set its **Resistance** to 220 kΩ. It must be at least 100 kΩ.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'resistor-not-to-wiper':
        'One leg of the resistor must share a column with the knob’s middle leg.',
      'resistor-not-to-base':
        'The resistor’s other leg must share a column with the transistor’s base.',
      'base-current':
        'The base current is not in the tiny range yet. Is the resistor set to 220 kΩ?',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'led-current': 'The LED current is not right yet.',
      'led-dim':
        'The LED is dim. Set **Knob position** all the way up, and check the LED’s short leg is on the collector.',
    },
    deeper: {
      beta: 'Current gain is called **β** (beta) or **hFE**: collector current ÷ base current. Here the base gets about (9 − 0.7) / 220 000 ≈ 38 µA. A gain of 200 would allow 7.6 mA. Real transistors vary a lot, so good designs never depend on an exact gain.',
    },
  },
  {
    id: 'transistor-not-gate',
    topic: 'transistors',
    title: 'Transistor NOT gate',
    summary:
      'A transistor can turn a signal upside down. The LED is on until you press the button.',
    complete:
      'You built a NOT gate. Button up means input low, so the transistor is off and the LED is lit. Button down means input high: the transistor pulls the output low, and the LED goes out.',
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 10000),
      res('pull-down', 'base', '-', 47000),
      part('transistor', '2n2222-transistor', { collector: 'out', base: 'base', emitter: '-' }),
      res('collector-resistor', '+', 'out', 1000),
      ...ledWithResistor('led', 'out', '-', 'red', 470),
    ],
    steps: [
      {
        id: 'add-transistor',
        text: 'Add an **NPN transistor (2N2222)**. Its emitter goes to the black wire. Its base goes by the two resistors on the input side. Its collector goes by the 1 kΩ resistor and the LED’s resistor. Press **Run**. The LED is lit.',
        add: ['transistor'],
        check: [
          exists('needs-transistor', '2n2222-transistor'),
          noShort(),
          sameNet('emitter-not-to-minus', pin('2n2222-transistor', 'emitter'), MINUS),
          sameNet(
            'base-not-to-input',
            pin('2n2222-transistor', 'base'),
            pin('resistor', '2', { resistance: { min: 9000, max: 11000 } }),
          ),
          sameNet(
            'collector-not-to-output',
            pin('2n2222-transistor', 'collector'),
            pin('resistor', '2', { resistance: { min: 900, max: 1100 } }),
          ),
          current('led-current', 'led', { min: 0.002, max: 0.02 }, { tooLow: 'led-off' }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the red wire to the 10 kΩ input resistor. Press **Run** and hold it with **Press and hold**. Input high, output low: the LED goes out.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          netVoltage('output-high', pin('2n2222-transistor', 'collector'), { max: 0.5 }),
          current('led-still-on', 'led', { max: 0.0005 }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-transistor': 'Drag an NPN transistor (2N2222) from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'emitter-not-to-minus': 'The emitter (E) must reach the − rail.',
      'base-not-to-input':
        'The base (B) must share a column with the 10 kΩ and 47 kΩ resistors on the input side.',
      'collector-not-to-output':
        'The collector (C) must share a column with the 1 kΩ resistor and the LED’s resistor.',
      'led-current': 'The LED current is not right yet.',
      'led-off':
        'The LED is off, but the button is not pressed yet. Check the transistor’s legs, and that nothing holds the base high.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'output-high': 'The output is still high. Hold the button so the transistor turns on.',
      'led-still-on': 'The LED is still lit. Hold the button with **Press and hold**.',
    },
    deeper: {
      rtl: 'Early computers were built from gates just like this, called **resistor–transistor logic** (RTL). The Apollo guidance computer used thousands of them. The 47 kΩ **pull-down** keeps the base at 0 V when the button is up, so the input never floats.',
    },
  },
  {
    id: 'power-transistor-leds',
    topic: 'thyristors-and-power-switching',
    title: 'Power transistor',
    summary: 'A power transistor can carry far more current. Use one to switch three LEDs at once.',
    complete:
      'One BD139 now switches all three LEDs. Their currents add up in its collector. A power transistor has a bigger chip and a metal tab, so it can carry amps without getting too hot.',
    parts: [
      toggle('switch', '+', 'on'),
      res('base-resistor', 'on', 'base', 2200),
      part('transistor', 'bd139-transistor', { base: 'base', collector: 'c', emitter: '-' }),
      res('r1', '+', 'a1', 470),
      led('led1', 'a1', 'c', 'white'),
      res('r2', '+', 'a2', 470),
      led('led2', 'a2', 'c', 'white'),
      res('r3', '+', 'a3', 470),
      led('led3', 'a3', 'c', 'red'),
    ],
    steps: [
      {
        id: 'add-transistor',
        text: 'Add a **power transistor (BD139)**. Its base goes by the 2.2 kΩ resistor. Its emitter goes to the black wire. Its collector goes where the LEDs’ short legs meet.',
        add: ['transistor'],
        check: [
          exists('needs-transistor', 'bd139-transistor'),
          noShort(),
          sameNet('emitter-not-to-minus', pin('bd139-transistor', 'emitter'), MINUS),
          sameNet('base-not-to-resistor', pin('bd139-transistor', 'base'), pin('resistor', '2')),
          sameNet(
            'collector-not-to-leds',
            pin('bd139-transistor', 'collector'),
            pin('led', 'cathode'),
          ),
        ],
      },
      {
        id: 'add-third-led',
        text: 'Add a third **LED** after the last 470 Ω resistor, with its short leg on the collector too. Select the switch and tick **Switch on**. Press **Run**. All three LEDs light.',
        add: ['led3'],
        check: [
          exists('needs-led', 'led', 3),
          netVoltage('transistor-not-on', pin('bd139-transistor', 'collector'), { max: 1 }),
          current('led-current', 'led', { min: 0.008, max: 0.025 }, { tooLow: 'led-off' }),
        ],
        play: [{ set: ['switch', 'on', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-transistor': 'Drag a power transistor (BD139) from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'emitter-not-to-minus': 'The emitter (E) must reach the − rail.',
      'base-not-to-resistor': 'The base (B) must share a column with the 2.2 kΩ resistor.',
      'collector-not-to-leds': 'The collector (C) must share a column with the LEDs’ short legs.',
      'needs-led': 'Add the third LED after the last 470 Ω resistor.',
      'transistor-not-on':
        'The transistor is not fully on. Tick **Switch on**, and check the base resistor is 2.2 kΩ.',
      'led-current': 'The LED current is not right yet.',
      'led-off': 'The LEDs are off. Select the switch and tick **Switch on**.',
    },
    deeper: {
      heat: 'A transistor that is fully on still drops a little voltage, and power = voltage × current. At 45 mA and 0.1 V that is only 4.5 mW. Switch an amp, though, and you need a heatsink on the metal tab. That is what power transistors are built for.',
    },
  },
  {
    id: 'optocoupler-link',
    topic: 'transistors',
    title: 'Light-beam link',
    summary: 'An optocoupler sends a signal across a gap using light. Use one to switch an LED.',
    complete:
      'Your optocoupler works. The button lights a tiny LED inside the chip. Its light turns on a transistor on the other side. No wire carries the signal across, only light.',
    parts: [
      button('button', '+', 'press'),
      res('input-resistor', 'press', 'opto-a', 1000),
      part('opto', 'optocoupler', { '1': 'opto-a', '2': '-', '4': 'out', '3': '-' }),
      res('led-resistor', '+', 'led-a', 1000),
      led('led', 'led-a', 'out', 'green'),
    ],
    steps: [
      {
        id: 'add-optocoupler',
        text: 'Add the **optocoupler (PC817)**. Its pin 1 goes by the 1 kΩ input resistor, and pin 2 to the black wire. On the other side, pin 4 goes by the green LED’s short leg, and pin 3 to the black wire.',
        add: ['opto'],
        check: [
          exists('needs-opto', 'optocoupler'),
          noShort(),
          sameNet('opto-led-in', pin('optocoupler', '1'), pin('resistor', '2')),
          sameNet('opto-led-out', pin('optocoupler', '2'), MINUS),
          sameNet('opto-collector', pin('optocoupler', '4'), pin('led', 'cathode')),
          sameNet('opto-emitter', pin('optocoupler', '3'), MINUS),
        ],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the red wire to the input resistor. Press **Run** and hold it with **Press and hold**. The green LED lights.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          current('led-current', 'led', { min: 0.002, max: 0.02 }, { tooLow: 'led-off' }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-opto': 'Drag an optocoupler (PC817) from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'opto-led-in':
        'Pin 1 (the inside LED’s anode) must share a column with the 1 kΩ input resistor.',
      'opto-led-out': 'Pin 2 (the inside LED’s cathode) must reach the − rail.',
      'opto-collector':
        'Pin 4 (the transistor’s collector) must share a column with the green LED’s short leg.',
      'opto-emitter': 'Pin 3 (the transistor’s emitter) must reach the − rail.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'led-current': 'The LED current is not right yet.',
      'led-off': 'The green LED is off. Hold the button with **Press and hold**.',
    },
    deeper: {
      isolation:
        'Here both sides share the − rail, but they need not. The two sides of a PC817 can be thousands of volts apart. Phone chargers use one to send feedback from the safe low-voltage side back to the mains side.',
    },
  },
];
