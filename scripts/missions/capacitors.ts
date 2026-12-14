/** Missions: Capacitors. */
import { astable555, button, cap, diode, led, npn, part, res } from '../templates/specs/parts';
import {
  current,
  exists,
  MINUS,
  netVoltage,
  noShort,
  not,
  parallel,
  pin,
  PLUS,
  sameNet,
  series,
  timeToReach,
  toggles,
  type MissionSpec,
} from './types';

const BLINK = { keepRunning: 'keep-running', neverOn: 'never-on', neverOff: 'never-off' };

export const CAPACITORS: MissionSpec[] = [
  {
    id: 'charge-and-fade',
    topic: 'capacitors',
    title: 'Charge and fade',
    summary: 'Fill a capacitor with a button. Let go, and it keeps an LED lit for a while.',
    complete:
      'The LED stayed lit after you let go. The capacitor stored charge while the button was held. Then it gave that charge back through the LED, a little less each moment.',
    parts: [
      button('button', '+', 'charge'),
      res('charge-resistor', 'charge', 'store', 470),
      cap('store', 'store', '-', 1000e-6),
      res('led-resistor', 'store', 'led-a', 1000),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'Add a **capacitor** where the two resistors meet. Its + leg goes there, and its − leg (the stripe) goes to −. Select it and set its **Capacitance** to 1000 µF.',
        add: ['store'],
        play: [{ set: ['store', 'capacitance', 1000e-6] }],
        check: [
          exists('needs-capacitor', 'capacitor'),
          noShort(),
          sameNet('capacitor-plus', pin('capacitor', 'positive'), pin('resistor', '2')),
          sameNet('capacitor-minus', pin('capacitor', 'negative'), MINUS),
        ],
      },
      {
        id: 'add-led',
        text: 'Add the **LED** after the 1 kΩ resistor. Press **Run**. Select the button and hold **Press and hold** for a second or two. Then let go and watch. The LED stays lit and slowly fades.',
        add: ['led'],
        play: [
          { run: 0.1 },
          { stimulus: ['button', 'pressed', true] },
          { run: 1.5 },
          { stimulus: ['button', 'pressed', false] },
          { run: 0.5 },
        ],
        check: [
          series('led-not-in-place', ['resistor', 'led'], pin('capacitor', 'positive'), MINUS),
          current('still-charging', sel470(), { max: 0.00001 }),
          current('led-dark', 'led', { min: 0.002 }),
        ],
      },
    ],
    hints: {
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'capacitor-plus':
        'The capacitor’s + leg (the long one) must share a column with the end of the 470 Ω resistor.',
      'capacitor-minus': 'The capacitor’s − leg (by the stripe) must join the − rail.',
      'led-not-in-place': 'The LED goes from the 1 kΩ resistor to −: long leg by the resistor.',
      'still-charging':
        'The button is still pressed, so the battery is feeding the LED. Let go of the button.',
      'led-dark':
        'The LED is dark. Hold the button for longer to fill the capacitor, then let go. Is the **Capacitance** 1000 µF?',
    },
    deeper: {
      'how-long':
        'The capacitor drains through about 1 kΩ. Its **time constant** is R × C = 1000 × 0.001 = 1 s. After each second the current falls to about a third. A ten times bigger capacitor would glow ten times longer.',
    },
  },
  {
    id: 'wait-for-it',
    topic: 'capacitors',
    title: 'Wait for it',
    summary: 'A capacitor that fills slowly can make a light come on after a pause.',
    complete:
      'The LED came on after a pause. The capacitor filled slowly through the 47 kΩ resistor. When its voltage was high enough, the transistor turned on and lit the LED.',
    parts: [
      res('timing', '+', 'slow', 47000),
      cap('timing-cap', 'slow', '-', 100e-6),
      res('base-resistor', 'slow', 'base', 10000),
      npn('transistor', 'collector', 'base'),
      res('led-resistor', '+', 'led-a', 470),
      led('led', 'led-a', 'collector', 'red'),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'The 47 kΩ resistor feeds the transistor’s base resistor. Add a **capacitor** from that point to −. Its stripe goes to −.',
        add: ['timing-cap'],
        check: [
          exists('needs-capacitor', 'capacitor'),
          noShort(),
          sameNet('capacitor-plus', pin('capacitor', 'positive'), pin('resistor', '2')),
          sameNet('capacitor-minus', pin('capacitor', 'negative'), MINUS),
        ],
      },
      {
        id: 'add-led',
        text: 'Add the **LED** from its resistor to the transistor’s collector. Press **Run** and wait. The LED stays dark at first, then comes on.',
        add: ['led'],
        play: [{ run: 3 }],
        check: [
          series('led-not-in-place', ['resistor', 'led'], PLUS, pin('npn-transistor', 'collector')),
          timeToReach(
            'led-timing',
            'current',
            'led',
            0.002,
            { min: 0.2, max: 2.8 },
            { tooLow: 'too-soon', tooHigh: 'too-late' },
          ),
        ],
      },
    ],
    hints: {
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'capacitor-plus':
        'The capacitor’s + leg must share a column with the end of the 47 kΩ resistor.',
      'capacitor-minus': 'The capacitor’s − leg (by the stripe) must join the − rail.',
      'led-not-in-place':
        'The LED goes from its resistor to the transistor’s collector: long leg by the resistor.',
      'led-timing': 'The LED should come on after a short pause.',
      'too-soon':
        'The LED came on at once. Is the capacitor in place, from the 47 kΩ resistor to −?',
      'too-late':
        'The LED hasn’t come on. Is the capacitor 100 µF, and the LED the right way round?',
    },
    deeper: {
      'the-pause':
        'The transistor needs about 0.7 V on its base. The capacitor charges through 47 kΩ, so it takes a while to get there. A bigger capacitor or a bigger resistor makes the wait longer. This is how a car’s inside light can stay on, or come on, after a delay.',
    },
  },
  {
    id: 'smooth-the-bumps',
    topic: 'capacitors',
    title: 'Smooth the bumps',
    summary: 'A diode lets through half of each wave. A capacitor fills the gaps between them.',
    complete:
      'The LED glows steadily now. The capacitor charges at the top of each wave and feeds the LED while the diode is blocking. That is called smoothing.',
    supply: {
      def: 'function-generator',
      settings: { waveform: 'sine', frequency: 50, amplitude: 8, offset: 0 },
    },
    parts: [
      diode('rectifier', '+', 'dc', 'rectifier-diode-3a'),
      cap('smoothing', 'dc', '-', 100e-6),
      res('led-resistor', 'dc', 'led-a', 1000),
      led('led', 'led-a', '-', 'green'),
    ],
    steps: [
      {
        id: 'add-diode',
        text: 'The supply swings + and − 50 times a second. Add a **rectifier diode** from the red wire to the LED’s resistor, stripe to the resistor. Press **Run**. The LED flickers on and off.',
        add: ['rectifier'],
        carry: false,
        play: [{ run: 0.3 }],
        check: [
          exists('needs-diode', 'rectifier-diode-3a'),
          noShort(),
          series('diode-not-in-place', ['rectifier-diode-3a', 'resistor', 'led']),
          current('keep-running', 'led', { min: 0 }, { window: 0.1 }),
          not('led-dark', current('led-dark', 'led', { max: 0.002 }, { window: 0.1 })),
          not('no-gaps', current('no-gaps', 'led', { min: 0.0005 }, { window: 0.1 })),
        ],
      },
      {
        id: 'add-capacitor',
        text: 'Add a **capacitor** from the end of the diode to −, stripe to −. Press **Run**. Now the LED glows without a break.',
        add: ['smoothing'],
        carry: false,
        play: [{ run: 0.5 }],
        check: [
          exists('needs-capacitor', 'capacitor'),
          sameNet(
            'capacitor-plus',
            pin('capacitor', 'positive'),
            pin('rectifier-diode-3a', 'cathode'),
          ),
          sameNet('capacitor-minus', pin('capacitor', 'negative'), MINUS),
          current('flickers', 'led', { min: 0.002 }, { settle: 0.2, window: 0.2 }),
        ],
      },
    ],
    hints: {
      'needs-diode': 'Drag a rectifier diode from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'diode-not-in-place':
        'The diode, resistor and LED must make one loop: + side, diode (stripe last), resistor, LED, − side.',
      'keep-running': 'Keep the Run going for a moment.',
      'led-dark': 'The LED stays dark. Is the diode the right way round?',
      'no-gaps': 'The LED never goes off. Is the diode in the loop?',
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer onto the board.',
      'capacitor-plus': 'The capacitor’s + leg must share a column with the diode’s stripe end.',
      'capacitor-minus': 'The capacitor’s − leg (by the stripe) must join the − side.',
      flickers: 'The LED still dips between waves. Is the capacitor in place, + by the diode?',
    },
    deeper: {
      ripple:
        'Between two wave tops (20 ms apart) the LED draws about 5 mA from the capacitor. The voltage drops by I × t / C = 0.005 × 0.02 / 0.0001 = 1 V. That dip is the **ripple**. A bigger capacitor gives less ripple. Every mains adapter smooths its output this way.',
    },
  },
  {
    id: 'stairwell-timer',
    topic: 'capacitors',
    title: 'Stairwell timer',
    summary: 'Tap a button and a light stays on for a while, like a stairwell timer.',
    complete:
      'A quick tap filled the capacitor at once. Then it drained slowly into the transistor’s base, which kept the LED lit after you let go.',
    parts: [
      button('button', '+', 'hold'),
      cap('hold-cap', 'hold', '-', 100e-6),
      res('base-resistor', 'hold', 'base', 47000),
      npn('transistor', 'collector', 'base'),
      res('led-resistor', '+', 'led-a', 470),
      led('led', 'led-a', 'collector', 'red'),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'Add a **capacitor** from the button to −. Its + leg goes by the button, its stripe to −.',
        add: ['hold-cap'],
        check: [
          exists('needs-capacitor', 'capacitor'),
          noShort(),
          sameNet('capacitor-plus', pin('capacitor', 'positive'), pin('push-button', '2')),
          sameNet('capacitor-minus', pin('capacitor', 'negative'), MINUS),
        ],
      },
      {
        id: 'add-led',
        text: 'Add the **LED** from its resistor to the transistor’s collector. Press **Run**. Tap the button with **Press and hold**, then let go. The LED stays lit after you let go.',
        add: ['led'],
        play: [
          { run: 0.1 },
          { stimulus: ['button', 'pressed', true] },
          { run: 0.2 },
          { stimulus: ['button', 'pressed', false] },
          { run: 1 },
        ],
        check: [
          series('led-not-in-place', ['resistor', 'led'], PLUS, pin('npn-transistor', 'collector')),
          netVoltage('still-pressed', pin('capacitor', 'positive'), { max: 8.7 }),
          current('led-dark', 'led', { min: 0.005 }),
        ],
      },
    ],
    hints: {
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'capacitor-plus': 'The capacitor’s + leg must share a column with the button’s free leg.',
      'capacitor-minus': 'The capacitor’s − leg (by the stripe) must join the − rail.',
      'led-not-in-place':
        'The LED goes from its resistor to the transistor’s collector: long leg by the resistor.',
      'still-pressed': 'The button is still held down. Let go of it and watch the LED.',
      'led-dark':
        'The LED went out. Tap the button again, then let go. Is the LED the right way round?',
    },
    deeper: {
      'how-long-it-stays':
        'The base draws about (9 − 0.7) / 47 000 ≈ 0.18 mA. That empties a 100 µF capacitor by about 1.8 V each second. The LED stays lit for a few seconds. Use a bigger capacitor or base resistor for a longer light.',
    },
  },
  {
    id: 'capacitors-block-dc',
    topic: 'capacitors',
    title: 'Blocked by a capacitor',
    summary: 'A capacitor lets current flow only while it fills. Then the flow stops.',
    complete:
      'In series, the capacitor let a short flash through while it filled. Then it blocked the steady current. The resistor beside it gave the current a path again.',
    parts: [
      res('resistor', '+', 'cap-in', 470),
      cap('blocker', 'cap-in', 'led-a', 100e-6),
      res('bypass', 'cap-in', 'led-a', 220),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'Add a **capacitor** between the resistor and the LED. The + leg goes by the resistor. Press **Run**. The LED flashes once, then goes dark.',
        add: ['blocker'],
        carry: false,
        play: [{ run: 1.5 }],
        check: [
          exists('needs-capacitor', 'capacitor'),
          noShort(),
          series('capacitor-not-in-series', ['resistor', 'capacitor', 'led']),
          current('still-lit', 'led', { max: 0.0002 }, { settle: 1 }),
        ],
      },
      {
        id: 'bypass',
        text: 'Now add a **resistor** beside the capacitor, from one of its legs to the other. Press **Run**. The LED lights and stays lit.',
        add: ['bypass'],
        play: [{ run: 0.5 }],
        check: [
          exists('needs-bypass', 'resistor', 2),
          parallel('not-bypassed', ['resistor', 'capacitor']),
          current('led-dark', 'led', { min: 0.005 }, { settle: 0.3 }),
        ],
      },
    ],
    hints: {
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'capacitor-not-in-series':
        'The resistor, capacitor and LED must make one chain: +, resistor, capacitor (+ leg first), LED, −.',
      'still-lit': 'Keep the Run going: the LED should go dark once the capacitor is full.',
      'needs-bypass': 'Drag a second resistor from the **Parts** drawer.',
      'not-bypassed':
        'The new resistor must sit across the capacitor: one leg in each of its columns.',
      'led-dark': 'The LED is dark. Is the resistor across the capacitor?',
    },
    deeper: {
      'why-it-blocks':
        'Inside a capacitor two metal plates face each other with an insulator between. No current crosses the gap. Charge piles up on one plate and leaves the other, so current flows in the wires only while it fills. Changing signals keep it filling and emptying, which is why capacitors pass sound but block a steady voltage. The resistor beside it carries a steady current, about (9 − 1.8) / (470 + 220) ≈ 10 mA.',
    },
  },
  {
    id: 'halve-the-wait',
    topic: 'capacitors',
    title: 'Halve the wait',
    summary:
      'A capacitor fills through a resistor. Give the current a second path and it fills twice as fast.',
    complete:
      'Two 10 kΩ resistors side by side act like one 5 kΩ resistor. Twice the current flows in, so the capacitor filled in half the time.',
    parts: [
      res('resistor', '+', 'store', 10000),
      cap('store', 'store', '-', 100e-6),
      res('second', '+', 'store', 10000),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'Add a **capacitor** from the 10 kΩ resistor to −, stripe to −. Press **Run**. It fills to 5.6 V in about 1 second.',
        add: ['store'],
        carry: false,
        play: [{ run: 1.5 }],
        check: [
          exists('needs-capacitor', 'capacitor'),
          noShort(),
          series('capacitor-not-in-series', ['resistor', 'capacitor']),
          timeToReach(
            'one-timing',
            'voltage',
            'capacitor',
            5.6,
            { min: 0.7, max: 1.3 },
            { tooLow: 'too-fast', tooHigh: 'too-slow' },
          ),
        ],
      },
      {
        id: 'add-resistor',
        text: 'Add a second **resistor** right beside the first one, from the red wire to the capacitor. Set its **Resistance** to 10 kΩ. Press **Run**. Now it takes only about half a second.',
        add: ['second'],
        play: [{ set: ['second', 'resistance', 10000] }, { run: 1 }],
        check: [
          exists('needs-second', 'resistor', 2),
          parallel('not-parallel', ['resistor', 'resistor']),
          sameNet('capacitor-plus', pin('capacitor', 'positive'), pin('resistor', '2')),
          timeToReach(
            'two-timing',
            'voltage',
            'capacitor',
            5.6,
            { min: 0.35, max: 0.65 },
            { tooLow: 'too-fast', tooHigh: 'too-slow' },
          ),
        ],
      },
    ],
    hints: {
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'capacitor-not-in-series':
        'The capacitor goes from the resistor’s free end to −: + leg by the resistor.',
      'one-timing': 'The capacitor should take about a second to reach 5.6 V.',
      'too-fast': 'It filled too fast. Are both resistors 10 kΩ, and the capacitor 100 µF?',
      'too-slow': 'It filled too slowly. Keep the Run going, or check the values.',
      'needs-second': 'You need a second resistor.',
      'not-parallel':
        'The second resistor must sit across the same two points as the first: the red wire and the capacitor’s + leg.',
      'capacitor-plus': 'The capacitor’s + leg must share a column with the resistors.',
      'two-timing': 'Now the capacitor should take about half a second to reach 5.6 V.',
    },
    deeper: {
      'time-constant':
        'The time constant is R × C. With 10 kΩ and 100 µF it is 1 s. Two 10 kΩ resistors in parallel make 5 kΩ, so it falls to 0.5 s. After one time constant a capacitor reaches about 63% of the supply: 0.63 × 9 ≈ 5.6 V. You might expect a second capacitor in parallel to double the time instead: it would, because capacitors in parallel add up.',
    },
  },
  {
    id: 'tantalum-timer',
    topic: 'capacitors',
    title: 'Tantalum timer',
    summary: 'A tiny tantalum capacitor sets how fast a 555 timer blinks an LED.',
    complete:
      'Your LED blinks about once a second. The 555 fills and empties the tantalum capacitor again and again. Its size and the two resistors set the speed.',
    parts: [
      ...astable555('timer', 'out', 10000, 47000, 10e-6).map((p) =>
        p.id === 'timer-c' ? { ...p, def: 'tantalum-capacitor' } : p,
      ),
      res('led-resistor', 'out', 'led-a', 470),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'The 555 needs a timing capacitor. Add a **tantalum capacitor** from the 47 kΩ resistor’s end to −. Its + leg goes by the resistor.',
        add: ['timer-c'],
        check: [
          exists('needs-capacitor', 'tantalum-capacitor'),
          noShort(),
          sameNet('capacitor-plus', pin('tantalum-capacitor', 'positive'), pin('timer-555', '6')),
          sameNet('capacitor-minus', pin('tantalum-capacitor', 'negative'), MINUS),
        ],
      },
      {
        id: 'add-led',
        text: 'Add the **LED** from its resistor to −. Press **Run** and watch it blink.',
        add: ['led'],
        play: [{ run: 2.5 }],
        check: [
          series('led-not-in-place', ['resistor', 'led'], pin('timer-555', '3'), MINUS),
          toggles(
            BLINK,
            (band, reason, window) => current(reason, 'led', band, { window }),
            0.0005,
            0.005,
            1.5,
          ),
        ],
      },
    ],
    hints: {
      'needs-capacitor': 'Drag a tantalum capacitor from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'capacitor-plus':
        'The capacitor’s + leg must share a column with the 47 kΩ resistor and the chip’s pin 6.',
      'capacitor-minus': 'The capacitor’s − leg must join the − rail.',
      'led-not-in-place': 'The LED goes from its resistor to −: long leg by the resistor.',
      'keep-running': 'Keep the Run going for a moment.',
      'never-on': 'The LED never lights. Is it the right way round?',
      'never-off': 'The LED never goes off. Is the timing capacitor in place?',
    },
    deeper: {
      'blink-speed':
        'One blink takes about 0.693 × (R1 + 2 × R2) × C = 0.693 × (10 000 + 94 000) × 0.000 01 ≈ 0.72 s. Tantalum capacitors pack a lot of capacitance into a tiny case. Like electrolytics they are polarised: put one in backwards and it can fail.',
    },
  },
  {
    id: 'supercapacitor-store',
    topic: 'capacitors',
    title: 'Supercapacitor store',
    summary: 'A supercapacitor stores so much charge it can run an LED for minutes.',
    complete:
      'Your supercapacitor still feeds the LED, long after you let go. It holds thousands of times more charge than a normal capacitor.',
    supply: { def: 'usb-supply' },
    parts: [
      button('button', '+', 'charge'),
      res('charge-resistor', 'charge', 'store', 100),
      part(
        'supercap',
        'supercapacitor',
        { positive: 'store', negative: '-' },
        { capacitance: 0.1 },
      ),
      res('led-resistor', 'store', 'led-a', 470),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-supercap',
        text: 'Add a **supercapacitor** where the two resistors meet. Its stripe goes to −. Set its **Capacitance** to 0.1 F.',
        add: ['supercap'],
        play: [{ set: ['supercap', 'capacitance', 0.1] }],
        check: [
          exists('needs-supercap', 'supercapacitor'),
          noShort(),
          sameNet('supercap-plus', pin('supercapacitor', 'positive'), pin('resistor', '2')),
          sameNet('supercap-minus', pin('supercapacitor', 'negative'), MINUS),
        ],
      },
      {
        id: 'add-led',
        text: 'Add the **LED** after the 470 Ω resistor. Press **Run**. Hold the button with **Press and hold** for ten seconds to fill the store. Then let go. The LED keeps glowing.',
        add: ['led'],
        play: [
          { run: 0.1 },
          { stimulus: ['button', 'pressed', true] },
          { run: 10 },
          { stimulus: ['button', 'pressed', false] },
          { run: 1 },
        ],
        check: [
          series('led-not-in-place', ['resistor', 'led'], pin('supercapacitor', 'positive'), MINUS),
          current('still-charging', sel100(), { max: 0.00001 }),
          current('led-dark', 'led', { min: 0.001 }),
        ],
      },
    ],
    hints: {
      'needs-supercap': 'Drag a supercapacitor from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'supercap-plus':
        'The supercapacitor’s + leg must share a column with the end of the 100 Ω resistor.',
      'supercap-minus': 'The supercapacitor’s − leg (by the stripe) must join the − rail.',
      'led-not-in-place': 'The LED goes from the 470 Ω resistor to −: long leg by the resistor.',
      'still-charging': 'The button is still held, so USB power feeds the LED. Let go of it.',
      'led-dark':
        'The LED is dark. Hold the button for longer to fill the store, then let go. Is the **Capacitance** 0.1 F?',
    },
    deeper: {
      'how-much':
        'Charge is Q = C × V. Through 100 Ω a 0.1 F supercapacitor fills with a time constant of R × C = 10 s, so ten seconds takes it to about 3.2 V and 0.32 coulombs. A 100 µF capacitor at the same voltage holds 1000 times less. The LED draws about 3 mA, so the store lasts for a minute or more. Supercapacitors back up clocks and memory when the power goes off.',
    },
  },
];

function sel470() {
  return { kind: 'resistor', settings: { resistance: { min: 400, max: 500 } } };
}

function sel100() {
  return { kind: 'resistor', settings: { resistance: { min: 90, max: 110 } } };
}
