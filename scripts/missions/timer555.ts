/** Missions: 555 timer. */
import { astable555, button, cap, led, part, pot, res } from '../templates/specs/parts';
import {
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
  toggles,
  type MissionSpec,
} from './types';

const blink = { keepRunning: 'keep-running', neverOn: 'never-on', neverOff: 'never-off' };

/** An LED (optionally of one colour) that flashes on and off over `window` seconds. */
const ledBlinks = (window: number, colour?: string, reasons = blink) =>
  toggles(
    reasons,
    (band, reason, w) =>
      current(reason, colour ? sel('led', { colour: { oneOf: [colour] } }) : 'led', band, {
        window: w,
      }),
    0.0005,
    0.003,
    window,
  );

const monostable = (thr: string) =>
  part('timer', 'timer-555', {
    '1': '-',
    '2': 'trig',
    '3': 'out',
    '4': '+',
    '6': thr,
    '7': thr,
    '8': '+',
  });

export const TIMER_555: MissionSpec[] = [
  {
    id: 'one-shot-light',
    topic: '555-timer',
    title: 'One-shot light',
    summary: 'Tap a button once and a 555 timer keeps an LED lit for a few seconds.',
    complete:
      'Your one-shot timer works. One short tap starts it. The 555 keeps the LED on while the capacitor fills. Then it turns the LED off by itself.',
    parts: [
      monostable('thr'),
      res('trigger-pull-up', '+', 'trig', 10000),
      button('button', 'trig', '-'),
      res('timing', '+', 'thr', 47000),
      cap('timing-cap', 'thr', '-', 100e-6),
      res('led-resistor', 'out', 'led-a', 470),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-button',
        text: 'The 555 sits in the middle of the board. Its **trigger** Pin is held high by a 10 kΩ resistor. Add a **push button** from the trigger Pin to the − side. A press will pull the trigger low for a moment.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          noShort(),
          series('button-not-on-trigger', ['push-button'], pin('timer-555', '2'), MINUS),
        ],
      },
      {
        id: 'add-led',
        text: 'Now add an **LED** after the 470 Ω resistor on the output. Press **Run**. Then hold the button with **Press and hold** for a moment and let go. The LED should stay lit after you let go.',
        add: ['led'],
        check: [
          exists('needs-led', 'led'),
          series('led-not-on-output', ['resistor', 'led'], pin('timer-555', '3'), MINUS),
          current('led-not-held', 'led', { min: 0.005 }, { window: 1 }),
        ],
        play: [
          { run: 0.2 },
          { stimulus: ['button', 'pressed', true] },
          { run: 0.2 },
          { stimulus: ['button', 'pressed', false] },
          { run: 1.4 },
        ],
      },
    ],
    hints: {
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'button-not-on-trigger':
        'One side of the button must join the 555’s trigger Pin (Pin 2), where the 10 kΩ resistor ends. The other side must join the − side.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'led-not-on-output':
        'The LED must make a chain with the 470 Ω resistor, from the 555’s output (Pin 3) to −. Its long leg goes by the resistor.',
      'led-not-held':
        'The LED isn’t staying on. Press **Run**, then press the button once and let go. Watch for a second or two.',
    },
    deeper: {
      'how-long':
        'In this **monostable** mode, the output stays high while the capacitor fills through the 47 kΩ resistor. When it reaches two thirds of the supply, the 555 empties it and the output falls. The time is about\n\n$$ t = 1.1 × R × C = 1.1 × 47000 × 0.0001 ≈ 5.2 s $$\n\nA bigger resistor or capacitor makes the light stay on for longer.',
    },
  },
  {
    id: 'knob-flash-rate',
    topic: '555-timer',
    title: 'Flash-rate knob',
    summary: 'Put a knob in the 555’s timing chain to set how fast an LED flashes.',
    complete:
      'Your flasher has a speed knob. The potentiometer adds resistance to the timing chain. More resistance means the capacitor fills more slowly, so the LED flashes more slowly.',
    parts: [
      part('timer', 'timer-555', {
        '1': '-',
        '2': 'thr',
        '3': 'out',
        '4': '+',
        '6': 'thr',
        '7': 'dis',
        '8': '+',
      }),
      res('r1', '+', 'dis', 1000),
      pot('knob', 'dis', 'mid', 'nc-end', 10000),
      res('r2', 'mid', 'thr', 1000),
      cap('timing-cap', 'thr', '-', 10e-6),
      res('led-resistor', 'out', 'led-a', 470),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-knob',
        text: 'The timing chain has a gap between two 1 kΩ resistors. Add a **potentiometer** to close it. One end goes by the first resistor. The middle leg, the wiper, goes by the second resistor.',
        add: ['knob'],
        check: [
          exists('needs-pot', 'potentiometer'),
          noShort(),
          sameNet('pot-end-not-on-discharge', pin('potentiometer', '1'), pin('timer-555', '7')),
          series(
            'wiper-not-to-r2',
            ['resistor'],
            pin('potentiometer', 'wiper'),
            pin('timer-555', '6'),
          ),
        ],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** after the 470 Ω resistor on the 555’s output. Press **Run** and watch it flash for a few seconds. Then turn the **Knob position** and see the speed change.',
        add: ['led'],
        check: [
          exists('needs-led', 'led'),
          series('led-not-on-output', ['resistor', 'led'], pin('timer-555', '3'), MINUS),
          ledBlinks(1.5),
        ],
        play: [{ run: 2.5 }],
      },
    ],
    hints: {
      'needs-pot': 'Drag a potentiometer from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'pot-end-not-on-discharge':
        'One end leg of the potentiometer must join the first 1 kΩ resistor, at the 555’s discharge Pin (Pin 7).',
      'wiper-not-to-r2':
        'The potentiometer’s middle leg (the wiper) must join the second 1 kΩ resistor, which leads to the capacitor.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'led-not-on-output':
        'The LED must make a chain with the 470 Ω resistor, from the 555’s output (Pin 3) to −.',
      'keep-running': 'Keep it running for a couple of seconds so you can see it flash.',
      'never-on': 'The LED hasn’t come on. Check that its long leg is by the resistor.',
      'never-off': 'The LED stays on. Check the potentiometer’s legs and the capacitor.',
    },
    deeper: {
      'rate-formula':
        'The 555 flashes at about\n\n$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$\n\nHere R₂ is the 1 kΩ resistor plus the part of the potentiometer in use. Turning the knob changes R₂ from about 1 kΩ to 11 kΩ, so the speed changes by about seven times.',
    },
  },
  {
    id: 'alternating-beacon',
    topic: '555-timer',
    title: 'Alternating beacon',
    summary: 'One 555 output can flash two LEDs in turn, like the lights on a police car.',
    complete:
      'Your beacon flashes red, then blue, then red. When the output is high, it pushes current into the red LED. When it is low, it pulls current through the blue LED from the + side.',
    parts: [
      ...astable555('timer', 'out', 1000, 33000, 22e-6),
      res('red-resistor', 'out', 'red-a', 470),
      led('red', 'red-a', '-', 'red'),
      res('blue-resistor', '+', 'blue-a', 470),
      led('blue', 'blue-a', 'out', 'blue'),
    ],
    steps: [
      {
        id: 'add-red',
        text: 'The 555 is set up to flash. Add an **LED** from the 470 Ω resistor on its output to the − side. Its long leg goes by the resistor.',
        add: ['red'],
        check: [
          exists('needs-led', 'led'),
          noShort(),
          series('red-not-on-output', ['resistor', 'led'], pin('timer-555', '3'), MINUS),
        ],
      },
      {
        id: 'add-blue',
        text: 'Now add a second **LED** the other way. Its long leg goes by the resistor from the + side. Its short leg goes to the 555’s output. Select it and set its **Colour** to blue. Press **Run** and watch the two LEDs take turns.',
        add: ['blue'],
        check: [
          exists('needs-blue', 'led', 1, { colour: { oneOf: ['blue'] } }),
          series(
            'blue-not-to-output',
            ['resistor', sel('led', { colour: { oneOf: ['blue'] } })],
            PLUS,
            pin('timer-555', '3'),
          ),
          ledBlinks(2.5, 'blue'),
        ],
        play: [{ set: ['blue', 'colour', 'blue'] }, { run: 3 }],
      },
    ],
    hints: {
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'red-not-on-output':
        'The first LED must make a chain with the resistor on the 555’s output (Pin 3), down to −.',
      'needs-blue': 'Add a second LED and set its **Colour** to blue.',
      'blue-not-to-output':
        'The blue LED goes from the resistor on the + side to the 555’s output. Its short leg (the cathode) must be on the output.',
      'keep-running': 'Keep it running for a few seconds so you can see both LEDs flash.',
      'never-on': 'The blue LED hasn’t come on. Check which way round it is.',
      'never-off': 'The blue LED stays on. Check that its short leg joins the 555’s output.',
    },
    deeper: {
      'source-and-sink':
        'A 555 output can **source** current (push it out when high) and **sink** current (pull it in when low), up to about 200 mA either way. Many logic chips can do the same. One output, two loads, opposite times: that’s a cheap way to make a two-colour flasher.',
    },
  },
  {
    id: 'two-timers-in-one',
    topic: '555-timer',
    title: 'Two timers in one',
    summary:
      'A 556 chip holds two 555 timers. Give each one a capacitor and they flash at their own speeds.',
    complete:
      'Both halves of the 556 are flashing. They share power, but each has its own resistors and capacitor, so each keeps its own time.',
    parts: [
      part('timers', 'dual-timer-556', {
        '14': '+',
        '7': '-',
        '4': '+',
        '10': '+',
        '1': 'dis1',
        '2': 'thr1',
        '6': 'thr1',
        '5': 'out1',
        '13': 'dis2',
        '12': 'thr2',
        '8': 'thr2',
        '9': 'out2',
      }),
      res('a-r1', '+', 'dis1', 1000),
      res('a-r2', 'dis1', 'thr1', 22000),
      cap('a-cap', 'thr1', '-', 22e-6),
      res('b-r1', '+', 'dis2', 1000),
      res('b-r2', 'dis2', 'thr2', 47000),
      cap('b-cap', 'thr2', '-', 22e-6),
      res('fast-resistor', 'out1', 'fast-a', 470),
      led('fast', 'fast-a', '-', 'green'),
      res('slow-resistor', 'out2', 'slow-a', 470),
      led('slow', 'slow-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'first-capacitor',
        text: 'The first timer needs a capacitor. Add a **capacitor** from the end of its 22 kΩ resistor to the − side. Its + leg goes by the resistor. Select it and set its **Capacitance** to 22 µF.',
        add: ['a-cap'],
        check: [
          exists('needs-capacitor', 'capacitor'),
          noShort(),
          sameNet('first-cap-plus', pin('capacitor', 'positive'), pin('dual-timer-556', '2')),
          sameNet('cap-minus', pin('capacitor', 'negative'), MINUS),
        ],
        play: [{ set: ['a-cap', 'capacitance', 22e-6] }],
      },
      {
        id: 'second-capacitor',
        text: 'Do the same for the second timer, at the end of its 47 kΩ resistor. Set it to 22 µF too. Press **Run** and watch both LEDs flash.',
        add: ['b-cap'],
        check: [
          exists('needs-two-capacitors', 'capacitor', 2),
          sameNet('second-cap-plus', pin('capacitor', 'positive'), pin('dual-timer-556', '12')),
          ledBlinks(3, 'green', {
            keepRunning: 'keep-running',
            neverOn: 'green-never-on',
            neverOff: 'green-never-off',
          }),
          ledBlinks(3, 'red', {
            keepRunning: 'keep-running',
            neverOn: 'red-never-on',
            neverOff: 'red-never-off',
          }),
        ],
        play: [{ set: ['b-cap', 'capacitance', 22e-6] }, { run: 4 }],
      },
    ],
    hints: {
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'first-cap-plus':
        'The capacitor’s + leg must join the end of the 22 kΩ resistor, at the first timer’s threshold Pin.',
      'cap-minus': 'The capacitor’s − leg must join the − side.',
      'needs-two-capacitors': 'Add a second capacitor, for the second timer.',
      'second-cap-plus':
        'The second capacitor’s + leg must join the end of the 47 kΩ resistor, at the second timer’s threshold Pin.',
      'keep-running': 'Keep it running for a few seconds so you can see both LEDs flash.',
      'green-never-on': 'The green LED hasn’t come on. Check the first capacitor.',
      'green-never-off':
        'The green LED stays on. Is the first capacitor set to 22 µF, with its + leg by the resistor?',
      'red-never-on': 'The red LED hasn’t come on. Check the second capacitor.',
      'red-never-off':
        'The red LED stays on. Is the second capacitor set to 22 µF, with its + leg by the resistor?',
    },
    deeper: {
      'two-rates':
        'Each half flashes at about 1.44 / ((R₁ + 2R₂) × C). The green side has R₂ = 22 kΩ, so it flashes about twice as fast as the red side with 47 kΩ. A 556 is just two 555s in one 14-Pin package, sharing the power Pins.',
    },
  },
  {
    id: 'reset-pin-control',
    topic: '555-timer',
    title: 'The reset Pin',
    summary: 'Use the 555’s reset Pin to stop and start a flashing LED with a button.',
    complete:
      'The button now works as a gate. While reset is low, the 555 is stopped and its output stays low. Hold the button and reset goes high, so the LED flashes.',
    parts: [
      ...astable555('timer', 'out', 1000, 22000, 22e-6, { reset: 'reset' }),
      res('reset-pull-down', 'reset', '-', 10000),
      button('start-button', '+', 'reset'),
      res('led-resistor', 'out', 'led-a', 470),
      led('led', 'led-a', '-', 'yellow'),
    ],
    steps: [
      {
        id: 'add-pull-down',
        text: 'The 555’s **reset** Pin is not joined to anything yet. Add a **resistor** from the reset Pin to the − side. Set its **Resistance** to 10 kΩ. Press **Run**. The reset Pin is now low, so the LED stays dark.',
        add: ['reset-pull-down'],
        check: [
          exists('needs-resistor', 'resistor', 4),
          noShort(),
          series(
            'pull-down-not-to-minus',
            [sel('resistor', { resistance: { min: 4700, max: 100000 } })],
            pin('timer-555', '4'),
            MINUS,
          ),
          current('led-should-be-off', 'led', { max: 0.0005 }, { window: 1 }),
        ],
        play: [{ set: ['reset-pull-down', 'resistance', 10000] }, { run: 1.2 }],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the + side to the reset Pin. Press **Run**, then hold the button down with **Press and hold**. The LED should flash while you hold it.',
        add: ['start-button'],
        check: [exists('needs-button', 'push-button'), ledBlinks(2)],
        play: [{ stimulus: ['start-button', 'pressed', true] }, { run: 2.5 }],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a resistor from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'pull-down-not-to-minus':
        'The resistor must go from the reset Pin to the − side, and be between 4.7 kΩ and 100 kΩ. Set its **Resistance** to 10 kΩ.',
      'led-should-be-off':
        'The LED should stay dark while reset is low. Check that the resistor joins reset to −.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'keep-running': 'Keep holding the button for a couple of seconds.',
      'never-on':
        'The LED hasn’t flashed. Is the button held? It must join the + side to the reset Pin.',
      'never-off': 'The LED stays on. Check the timing parts around the 555.',
    },
    deeper: {
      'pull-down':
        'A Pin joined to nothing **floats**: it can read high or low by chance. The 10 kΩ **pull-down** resistor holds reset firmly low. When the button joins reset to +, it wins, because the button has almost no resistance. Only about 1 mA flows through the pull-down while you press.',
    },
  },
  {
    id: 'buzzer-timer',
    topic: '555-timer',
    title: 'Buzzer timer',
    summary:
      'Build a 555 timer that sounds a buzzer for about three seconds, then stops by itself.',
    complete:
      'Your buzzer timer works. A tap starts it, and the capacitor sets how long it lasts. When the capacitor reaches two thirds of the supply, the 555 turns the buzzer off.',
    parts: [
      monostable('thr'),
      res('trigger-pull-up', '+', 'trig', 10000),
      button('button', 'trig', '-'),
      res('timing', '+', 'thr', 27000),
      cap('timing-cap', 'thr', '-', 100e-6),
      part('buzzer', 'active-buzzer', { positive: 'out', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'This 555 is set up as a one-shot timer, but it has no timing capacitor. Add a **capacitor** from the end of the 27 kΩ resistor to the − side. Its + leg goes by the resistor.',
        add: ['timing-cap'],
        check: [
          exists('needs-capacitor', 'capacitor'),
          noShort(),
          sameNet('cap-plus', pin('capacitor', 'positive'), pin('timer-555', '6')),
          sameNet('cap-minus', pin('capacitor', 'negative'), MINUS),
        ],
      },
      {
        id: 'add-buzzer',
        text: 'Add an **active buzzer** from the 555’s output to the − side. Press **Run**, then tap the button with **Press and hold**. The buzzer sounds, then stops by itself after about 3 seconds. Wait for it.',
        add: ['buzzer'],
        check: [
          exists('needs-buzzer', 'active-buzzer'),
          series('buzzer-not-on-output', ['active-buzzer'], pin('timer-555', '3'), MINUS),
          not(
            'buzzer-silent',
            current('buzzer-silent', 'active-buzzer', { max: 0.005 }, { window: 4 }),
          ),
          current('buzzer-still-on', 'active-buzzer', { max: 0.001 }),
        ],
        play: [
          { run: 0.2 },
          { stimulus: ['button', 'pressed', true] },
          { run: 0.2 },
          { stimulus: ['button', 'pressed', false] },
          { run: 4 },
        ],
      },
    ],
    hints: {
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'cap-plus':
        'The capacitor’s + leg must join the end of the 27 kΩ resistor, at the 555’s threshold Pin (Pin 6).',
      'cap-minus': 'The capacitor’s − leg must join the − side.',
      'needs-buzzer': 'Drag an active buzzer from the **Parts** drawer.',
      'buzzer-not-on-output':
        'The buzzer must go from the 555’s output (Pin 3) to −, with its + leg on the output.',
      'buzzer-silent':
        'The buzzer never sounded. Press **Run**, then tap the button. Check the buzzer’s legs.',
      'buzzer-still-on':
        'The buzzer is still on. Wait a few seconds after the tap. If it never stops, check the capacitor.',
    },
    deeper: {
      'how-long':
        'The buzz lasts about\n\n$$ t = 1.1 × R × C = 1.1 × 27000 × 0.0001 ≈ 3 s $$\n\nUse a bigger resistor or capacitor for a longer time. Kitchen timers, stair lights and hand dryers all use this idea.',
    },
  },
  {
    id: 'capacitor-thirds',
    topic: '555-timer',
    title: 'One third, two thirds',
    summary:
      'Watch the 555’s capacitor fill and empty between one third and two thirds of the supply.',
    complete:
      'You saw the trick inside every 555 flasher. The capacitor fills to two thirds of the supply, about 6 V. Then the 555 empties it to one third, about 3 V, and starts again.',
    parts: [
      ...astable555('timer', 'out', 1000, 22000, 22e-6),
      res('led-resistor', 'out', 'led-a', 470),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'The timing chain needs its capacitor. Add a **capacitor** from the end of the 22 kΩ resistor to the − side, + leg by the resistor. Set its **Capacitance** to 22 µF.',
        add: ['timer-c'],
        check: [
          exists('needs-capacitor', 'capacitor'),
          noShort(),
          sameNet('cap-plus', pin('capacitor', 'positive'), pin('timer-555', '6')),
          sameNet('cap-minus', pin('capacitor', 'negative'), MINUS),
        ],
        play: [{ set: ['timer-c', 'capacitance', 22e-6] }],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** after the resistor on the output. Press **Run** for a few seconds. Open the **Multimeter** on the capacitor if you like. Its voltage swings between about 3 V and 6 V.',
        add: ['led'],
        check: [
          exists('needs-led', 'led'),
          series('led-not-on-output', ['resistor', 'led'], pin('timer-555', '3'), MINUS),
          netVoltage(
            'cap-out-of-range',
            pin('capacitor', 'positive'),
            { min: 2.5, max: 6.5 },
            {
              settle: 1,
              window: 2,
            },
          ),
          not(
            'cap-never-high',
            netVoltage(
              'cap-never-high',
              pin('capacitor', 'positive'),
              { max: 5.5 },
              {
                settle: 1,
                window: 2,
              },
            ),
          ),
          not(
            'cap-never-low',
            netVoltage(
              'cap-never-low',
              pin('capacitor', 'positive'),
              { min: 3.5 },
              {
                settle: 1,
                window: 2,
              },
            ),
          ),
        ],
        play: [{ run: 3.2 }],
      },
    ],
    hints: {
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'cap-plus':
        'The capacitor’s + leg must join the end of the 22 kΩ resistor, at the 555’s threshold Pin (Pin 6).',
      'cap-minus': 'The capacitor’s − leg must join the − side.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'led-not-on-output':
        'The LED must make a chain with the resistor on the 555’s output (Pin 3), down to −.',
      'cap-out-of-range':
        'The capacitor voltage went outside 3–6 V. Keep it running a little longer, and check the capacitor’s legs.',
      'cap-never-high':
        'The capacitor never filled to two thirds. Is it set to 22 µF? Keep it running for a few seconds.',
      'cap-never-low':
        'The capacitor never emptied to one third. Check that the 555 is flashing the LED.',
    },
    deeper: {
      'inside-the-555':
        'Inside the 555 are two comparators and three equal 5 kΩ resistors. The resistors split the supply into thirds. One comparator watches for the capacitor passing two thirds, and switches the output low and opens the discharge Pin. The other watches for it falling to one third, and switches it all back. That’s where the chip’s name comes from: three 5 kΩ resistors.',
    },
  },
];
