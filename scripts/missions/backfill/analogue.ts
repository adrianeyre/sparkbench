/** Backfill Missions: #303 Op-amps, comparators and 555 timers (ADR-0099). */
import { astable555, cap, led, ledWithResistor, part, pot, res } from '../../templates/specs/parts';
import {
  current,
  exists,
  fam,
  MINUS,
  netVoltage,
  noShort,
  pin,
  PLUS,
  sameNet,
  series,
  toggles,
  type MissionSpec,
} from '../types';

const SINGLE_OP_AMP = fam('single-op-amps');
const DUAL_OP_AMP = fam('dual-op-amps');
const QUAD_OP_AMP = fam('quad-op-amps');
const COMPARATOR = fam('dual-comparators');
const QUAD_COMPARATOR = fam('quad-comparators');
const TIMER_555 = fam('555-timers');
const TIMER_556 = fam('556-timers');

const SHORT = 'The + and − sides are joined directly. Remove the Wire that joins them.';
const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;

/** An LED (optionally of one colour) that flashes on and off over `window` seconds. */
const ledBlinks = (
  window: number,
  reasons: { keepRunning: string; neverOn: string; neverOff: string },
) =>
  toggles(
    reasons,
    (band, reason, w) => current(reason, 'led', band, { window: w }),
    0.0005,
    0.003,
    window,
  );

/** A four-step ladder: five 10 kΩ resistors from − to +, tapped at four steps. */
const ladder = () => [
  res('step0', '-', 'r1', 10000),
  res('step1', 'r1', 'r2', 10000),
  res('step2', 'r2', 'r3', 10000),
  res('step3', 'r3', 'r4', 10000),
  res('step4', 'r4', '+', 10000),
];

export const ANALOGUE: MissionSpec[] = [
  {
    id: 'follow-with-any-op-amp',
    topic: 'op-amps-and-comparators',
    title: 'Follow with any op-amp',
    summary:
      'Many single op-amps do the same job. Use any of them to copy a knob’s voltage and light an LED.',
    complete:
      'Your follower works. The op-amp copies the knob’s voltage to its output, and the LED takes its current from the op-amp, not from the knob. A 741, a TL071, an OP07 or a CA3140 would all do this job.',
    parts: [
      part('amp', 'op-amp', { vpos: '+', vneg: '-', inp: 'in', inm: 'fb', out: 'out' }),
      pot('knob', '-', 'in', '+', 100000),
      ...ledWithResistor('led', 'out', '-', 'red', 330),
    ],
    steps: [
      {
        id: 'add-op-amp',
        text: 'Add a single **op-amp**. The classic **741** is a good start. A **TL071**, **OP07** or **CA3140** will do too. Its + input goes by the knob’s middle leg. Then add a **Wire** from its output to its − input. That is **feedback**. Press **Run**. The output copies the knob: about 4.5 V.',
        add: ['amp'],
        link: [['out', 'fb']],
        check: [
          exists('needs-op-amp', SINGLE_OP_AMP),
          noShort(),
          sameNet('no-power', pin(SINGLE_OP_AMP, 'vpos'), PLUS),
          sameNet('input-not-on-knob', pin(SINGLE_OP_AMP, 'inp'), pin('potentiometer', 'wiper')),
          sameNet('no-feedback', pin(SINGLE_OP_AMP, 'out'), pin(SINGLE_OP_AMP, 'inm')),
          netVoltage('output-wrong', pin(SINGLE_OP_AMP, 'out'), { min: 4, max: 5 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** from the 330 Ω resistor to the black wire. Its long leg faces the resistor. Select the knob and set **Knob position** to 0.7. Press **Run**. The output still copies the knob, and the LED lights.',
        add: ['led'],
        check: [
          series('led-not-on-output', ['resistor', 'led'], pin(SINGLE_OP_AMP, 'out'), MINUS),
          netVoltage('output-sags', pin(SINGLE_OP_AMP, 'out'), { min: 5.8, max: 6.8 }),
          current('led-current', 'led', { min: 0.005, max: 0.02 }, { tooLow: 'led-dim' }),
        ],
        play: [{ set: ['knob', 'wiper', 0.7] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-op-amp': 'Drag a single op-amp from the **Parts** drawer. A 741 is a good choice.',
      'short-circuit': SHORT,
      'no-power':
        'The op-amp’s + supply Pin must share a column with the red wire. Its − supply Pin goes to the black wire.',
      'input-not-on-knob':
        'The op-amp’s + input must share a column with the knob’s middle leg, the wiper.',
      'no-feedback': 'Join the op-amp’s output to its − input with a Wire.',
      'output-wrong':
        'The output is not copying the knob. Check the feedback Wire, and that **Knob position** is in the middle.',
      'led-not-on-output':
        'The resistor and the LED must make a chain from the op-amp’s output to the black wire. The LED’s long leg faces the resistor.',
      'output-sags':
        'The output is not about 6.3 V. Set the knob’s **Knob position** to 0.7, and check the LED is not joined straight to the knob.',
      'led-current': 'The LED is not doing what it should yet.',
      'led-dim': 'The LED is dim. Turn the knob up to 0.7 and press **Run**.',
    },
    deeper: {
      'single-chips':
        'These chips all have one op-amp inside and the same legs. They differ inside. The 741 is the old classic. The TL071 and CA3140 have very high input resistance, so they hardly load the knob at all. The OP07 is made for tiny errors, so it stays accurate. For one LED and a knob, any of them works.',
    },
  },
  {
    id: 'dark-light-on-a-dual-op-amp',
    topic: 'op-amps-and-comparators',
    title: 'Dark light on a dual op-amp',
    summary:
      'Any dual op-amp can act as a comparator. Use one to light an LED when a light sensor sees darkness.',
    complete:
      'Your dark light works. The op-amp has no feedback, so it only asks which input is higher. When the light sensor’s side rises above the knob’s side, the output jumps high and the LED lights. An LM358, TL072, NE5532, MCP6002 or LM2904 would all do this job.',
    supply: FIVE_VOLTS,
    parts: [
      part('chip', 'dual-op-amp', {
        '8': '+',
        '4': '-',
        '3': 'sense',
        '2': 'ref',
        '1': 'out',
      }),
      res('top', '+', 'sense', 10000),
      part('ldr', 'ldr', { '1': 'sense', '2': '-' }),
      pot('knob', '+', 'ref', '-', 10000),
      ...ledWithResistor('led', 'out', '-', 'red', 330),
    ],
    steps: [
      {
        id: 'add-op-amp',
        text: 'This board runs on 5 V. Add a **dual op-amp**. An **LM358** is a good start. A **TL072**, **NE5532**, **MCP6002** or **LM2904** will do too. Count the Pins from the notch: pin 8 goes to the red wire and pin 4 to the black wire. Pin 3 (+) goes by the light sensor. Pin 2 (−) goes by the knob’s middle leg. Press **Run**.',
        add: ['chip'],
        check: [
          exists('needs-op-amp', DUAL_OP_AMP),
          noShort(),
          sameNet('no-power', pin(DUAL_OP_AMP, '8'), PLUS),
          sameNet('plus-not-on-sensor', pin(DUAL_OP_AMP, '3'), pin('ldr', '1')),
          sameNet('minus-not-on-knob', pin(DUAL_OP_AMP, '2'), pin('potentiometer', 'wiper')),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** from the 330 Ω resistor to the black wire. Its long leg faces the resistor. Press **Run**. The room is bright, so the LED is off. Select the light sensor and slide **Light level** down to 1 lux.',
        add: ['led'],
        check: [
          series('led-not-on-output', ['resistor', 'led'], pin(DUAL_OP_AMP, '1'), MINUS),
          current('led-current', 'led', { min: 0.002, max: 0.025 }, { tooLow: 'still-bright' }),
        ],
        play: [{ run: 0.1 }, { stimulus: ['ldr', 'light', 1] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-op-amp': 'Drag a dual op-amp from the **Parts** drawer. An LM358 is a good choice.',
      'short-circuit': SHORT,
      'no-power':
        'Pin 8 must share a column with the red wire. Pin 4 must share a column with the black wire.',
      'plus-not-on-sensor':
        'Pin 3 (the + input of the first op-amp) must share a column with the light sensor.',
      'minus-not-on-knob':
        'Pin 2 (the − input of the first op-amp) must share a column with the knob’s middle leg.',
      'led-not-on-output':
        'The resistor and the LED must make a chain from pin 1, the output, to the black wire. The LED’s long leg faces the resistor.',
      'led-current': 'The LED is not doing what it should yet.',
      'still-bright':
        'The LED is dark. Make it dark: select the light sensor and lower **Light level** while the Circuit runs.',
    },
    deeper: {
      'low-supply':
        'Every dual op-amp here has the same eight legs, so they swap freely. Check the supply, though. The MCP6002 is a 5.5 V part. It would be damaged by 9 V. That is why this board runs on 5 V, which every one of them accepts. The MCP6002 can also swing its output almost all the way to each rail. An LM358 or LM2904 tops out about 1.5 V below the supply.',
    },
  },
  {
    id: 'four-step-op-amp-meter',
    topic: 'op-amps-and-comparators',
    title: 'Four-step op-amp meter',
    summary:
      'A quad op-amp compares a knob with four steps of a resistor ladder, and lights more LEDs as the knob goes up.',
    complete:
      'Your meter works. Each op-amp asks one question: is the knob above my step? The knob is at 4.5 V, above the first two steps, so two LEDs light. Turn the knob up and more join them. An LM324 or a TL074 would do this job.',
    parts: [
      part('chip', 'quad-op-amp', {
        '4': '+',
        '11': '-',
        '3': 'knob',
        '2': 'r1',
        '1': 'o1',
        '5': 'knob',
        '6': 'r2',
        '7': 'o2',
        '10': 'knob',
        '9': 'r3',
        '8': 'o3',
        '12': 'knob',
        '13': 'r4',
        '14': 'o4',
      }),
      pot('knob', '-', 'knob', '+', 10000),
      ...ladder(),
      ...ledWithResistor('l1', 'o1', '-', 'red', 1000),
      ...ledWithResistor('l2', 'o2', '-', 'red', 1000),
      ...ledWithResistor('l3', 'o3', '-', 'red', 1000),
      ...ledWithResistor('l4', 'o4', '-', 'red', 1000),
    ],
    steps: [
      {
        id: 'add-op-amp',
        text: 'A knob and a ladder of five 10 kΩ resistors are ready. Add a **quad op-amp**. An **LM324** is a good start. A **TL074** will do too. Pin 4 goes to the red wire and pin 11 to the black wire. Its four + inputs (pins 3, 5, 10 and 12) all go by the knob’s middle leg. Its four − inputs go to the four steps of the ladder.',
        add: ['chip'],
        check: [
          exists('needs-op-amp', QUAD_OP_AMP),
          noShort(),
          sameNet('no-power', pin(QUAD_OP_AMP, '4'), PLUS),
          sameNet('input-not-on-knob', pin(QUAD_OP_AMP, '3'), pin('potentiometer', 'wiper')),
          netVoltage('step-wrong', pin(QUAD_OP_AMP, '2'), { min: 1.5, max: 2.1 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-leds',
        text: 'Add four **LEDs**, one from each 1 kΩ resistor to the black wire. Each long leg faces its resistor. Press **Run**. The knob is at 4.5 V, so the first two LEDs light. Select the knob and slide **Knob position** up to light more.',
        add: ['l1', 'l2', 'l3', 'l4'],
        check: [
          exists('needs-four-leds', 'led', 4),
          netVoltage('first-step-low', pin(QUAD_OP_AMP, '1'), { min: 5 }),
          netVoltage('second-step-low', pin(QUAD_OP_AMP, '7'), { min: 5 }),
          netVoltage('third-step-high', pin(QUAD_OP_AMP, '8'), { max: 1.5 }),
        ],
        play: [{ run: 0.2 }],
      },
    ],
    hints: {
      'needs-op-amp': 'Drag a quad op-amp from the **Parts** drawer. An LM324 is a good choice.',
      'short-circuit': SHORT,
      'no-power':
        'Pin 4 must share a column with the red wire. Pin 11 must share a column with the black wire.',
      'input-not-on-knob':
        'Pin 3, the + input of the first op-amp, must share a column with the knob’s middle leg.',
      'step-wrong':
        'Pin 2 should sit on the first step of the ladder, about 1.8 V. Check that the op-amp sits in the right columns.',
      'needs-four-leds': 'Add four LEDs, one for each op-amp output.',
      'first-step-low':
        'The first output should be high. Check that the knob is at 4.5 V, above the first step.',
      'second-step-low':
        'The second output should be high. Check that the knob is at 4.5 V, above the second step.',
      'third-step-high':
        'The third output should be low. Its step is at 5.4 V, above the knob. Check that **Knob position** is in the middle.',
    },
    deeper: {
      'four-in-one':
        'A quad op-amp is four op-amps in one chip, sharing the same two supply legs. Here none of them has feedback, so each one is a comparator. Their outputs go high when the knob is above their step. The ladder splits 9 V into steps of 1.8 V, so the steps sit at 1.8, 3.6, 5.4 and 7.2 V.',
    },
  },
  {
    id: 'rain-alarm-on-a-comparator',
    topic: 'op-amps-and-comparators',
    title: 'Rain alarm on a comparator',
    summary:
      'A comparator watches a rain sensor and lights an LED when the sensor gets wet. Two chips can do this job.',
    complete:
      'Your rain alarm works. The comparator only asks which input is higher. When the wet sensor lifts the − input above the 4.5 V reference, the output pulls low and the LED lights. An LM393 or an LM2903 would do this job.',
    parts: [
      part('chip', 'comparator', {
        vcc: '+',
        gnd: '-',
        in1p: 'ref',
        in1m: 'rain',
        out1: 'out',
      }),
      res('ref-top', '+', 'ref', 10000),
      res('ref-bottom', 'ref', '-', 10000),
      part('sensor', 'rain-sensor', { '1': '+', '2': 'rain' }),
      res('sensor-bottom', 'rain', '-', 10000),
      res('led-resistor', '+', 'led-a', 1000),
      led('led', 'led-a', 'out', 'red'),
    ],
    steps: [
      {
        id: 'add-comparator',
        text: 'A reference of 4.5 V and a rain sensor are ready. Add a **dual comparator**. An **LM393** is a good start. An **LM2903** will do too. Its supply Pin (**vcc**) goes to the red wire and its **gnd** Pin to the black wire. Its + input goes by the reference. Its − input goes by the rain sensor.',
        add: ['chip'],
        check: [
          exists('needs-comparator', COMPARATOR),
          noShort(),
          sameNet('no-power', pin(COMPARATOR, 'vcc'), PLUS),
          sameNet('minus-not-on-sensor', pin(COMPARATOR, 'in1m'), pin('rain-sensor', '2')),
          netVoltage('reference-wrong', pin(COMPARATOR, 'in1p'), { min: 4, max: 5 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** from the 1 kΩ resistor to the comparator’s output. Its long leg faces the resistor. Press **Run**. It is dry, so the LED is off. Select the rain sensor and slide **Moisture** up to 80.',
        add: ['led'],
        check: [
          series('led-not-to-output', ['resistor', 'led'], PLUS, pin(COMPARATOR, 'out1')),
          current('led-current', 'led', { min: 0.004, max: 0.02 }, { tooLow: 'still-dry' }),
        ],
        play: [{ run: 0.1 }, { stimulus: ['sensor', 'moisture', 80] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-comparator':
        'Drag a dual comparator from the **Parts** drawer. An LM393 is a good choice.',
      'short-circuit': SHORT,
      'no-power':
        'The comparator’s **vcc** Pin must share a column with the red wire. Its **gnd** Pin goes to the black wire.',
      'minus-not-on-sensor':
        'The comparator’s − input must share a column with the rain sensor’s lower leg, where the 10 kΩ resistor goes.',
      'reference-wrong':
        'The + input should sit at about 4.5 V. Check that it shares a column with the two 10 kΩ resistors that make the reference.',
      'led-not-to-output':
        'The resistor and the LED must make a chain from the red wire to the comparator’s output, with the LED’s short leg at the output.',
      'led-current': 'The LED is not doing what it should yet.',
      'still-dry':
        'The LED is dark. Make the sensor wet: select it and raise **Moisture** while the Circuit runs.',
    },
    deeper: {
      'open-collector':
        'These comparators have an open-collector output. It can only pull down. When − is higher than +, it joins the output to 0 V and the LED lights. Otherwise it lets go and the LED has no path. Dry, the sensor is about 40 kΩ and − sits near 1.8 V. At 80 % moisture it drops to about 4 kΩ and − rises to about 6.4 V.',
    },
  },
  {
    id: 'four-bar-comparator-meter',
    topic: 'op-amps-and-comparators',
    title: 'Four-bar comparator meter',
    summary: 'A quad comparator lights more LEDs as a knob goes up. Two chips can do this job.',
    complete:
      'Your meter works. Each comparator asks one question: is the knob above my step? When it is, its output pulls low and its LED lights. An LM339 or an LM2901 would do this job.',
    parts: [
      part('chip', 'quad-comparator', {
        '3': '+',
        '12': '-',
        '4': 'knob',
        '5': 'r1',
        '2': 'k1',
        '6': 'knob',
        '7': 'r2',
        '1': 'k2',
        '8': 'knob',
        '9': 'r3',
        '14': 'k3',
        '10': 'knob',
        '11': 'r4',
        '13': 'k4',
      }),
      pot('knob', '-', 'knob', '+', 10000),
      ...ladder(),
      res('a1-resistor', '+', 'a1', 1000),
      led('l1', 'a1', 'k1', 'red'),
      res('a2-resistor', '+', 'a2', 1000),
      led('l2', 'a2', 'k2', 'red'),
      res('a3-resistor', '+', 'a3', 1000),
      led('l3', 'a3', 'k3', 'red'),
      res('a4-resistor', '+', 'a4', 1000),
      led('l4', 'a4', 'k4', 'red'),
    ],
    steps: [
      {
        id: 'add-comparator',
        text: 'A knob and a ladder of five 10 kΩ resistors are ready. Add a **quad comparator**. An **LM339** is a good start. An **LM2901** will do too. Pin 3 goes to the red wire and pin 12 to the black wire. Its four − inputs (pins 4, 6, 8 and 10) all go by the knob’s middle leg. Its four + inputs go to the four steps of the ladder.',
        add: ['chip'],
        check: [
          exists('needs-comparator', QUAD_COMPARATOR),
          noShort(),
          sameNet('no-power', pin(QUAD_COMPARATOR, '3'), PLUS),
          sameNet('input-not-on-knob', pin(QUAD_COMPARATOR, '4'), pin('potentiometer', 'wiper')),
          netVoltage('step-wrong', pin(QUAD_COMPARATOR, '5'), { min: 1.5, max: 2.1 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-leds',
        text: 'Add four **LEDs**, one from each 1 kΩ resistor to its comparator’s output. Each long leg faces its resistor. Press **Run**. The knob is at 4.5 V, so the first two LEDs light. Select the knob and slide **Knob position** up to light more.',
        add: ['l1', 'l2', 'l3', 'l4'],
        check: [
          exists('needs-four-leds', 'led', 4),
          netVoltage('first-not-low', pin(QUAD_COMPARATOR, '2'), { max: 1.5 }),
          netVoltage('second-not-low', pin(QUAD_COMPARATOR, '1'), { max: 1.5 }),
          netVoltage('third-not-off', pin(QUAD_COMPARATOR, '14'), { min: 6 }),
        ],
        play: [{ run: 0.2 }],
      },
    ],
    hints: {
      'needs-comparator':
        'Drag a quad comparator from the **Parts** drawer. An LM339 is a good choice.',
      'short-circuit': SHORT,
      'no-power':
        'Pin 3 must share a column with the red wire. Pin 12 must share a column with the black wire.',
      'input-not-on-knob':
        'Pin 4, the − input of the first comparator, must share a column with the knob’s middle leg.',
      'step-wrong':
        'Pin 5 should sit on the first step of the ladder, about 1.8 V. Check that the chip sits in the right columns.',
      'needs-four-leds': 'Add four LEDs, one for each comparator output.',
      'first-not-low':
        'The first output should pull low. Check the LED’s short leg is on the output, and the knob is at 4.5 V.',
      'second-not-low':
        'The second output should pull low. Check the LED’s short leg is on the output, and the knob is at 4.5 V.',
      'third-not-off':
        'The third output should be off, as its step is at 5.4 V, above the knob. Check that **Knob position** is in the middle.',
    },
    deeper: {
      'pull-low':
        'A comparator output only pulls down. Its LED hangs from the red wire to the output, so the LED lights when the output pulls low. That happens when the knob (−) is above the step (+). The ladder gives steps at 1.8, 3.6, 5.4 and 7.2 V. At 4.5 V, two steps are passed.',
    },
  },
  {
    id: 'swap-the-555-blinker',
    topic: '555-timer',
    title: 'Swap the 555 blinker',
    summary: 'Four different 555 chips do the same job. Use any of them to flash an LED.',
    complete:
      'Your LED flashes. The timer fills the capacitor through both resistors, then empties it through one, and the output switches each time. A 555, an ICM7555, a TLC555 or an LMC555 would all do this job. The CMOS ones need far less current.',
    parts: [
      ...astable555('timer', 'out', 1000, 10000, 10e-6),
      ...ledWithResistor('led', 'out', '-', 'red', 470),
    ],
    steps: [
      {
        id: 'add-timer',
        text: 'Two resistors and a capacitor are ready for the timer. Add a **555 timer**. A plain **555** is a good start. An **ICM7555**, **TLC555** or **LMC555** will do too. Pin 1 goes to the black wire. Pins 4 and 8 go to the red wire. Pins 2 and 6 go by the capacitor’s + leg.',
        add: ['timer'],
        check: [
          exists('needs-timer', TIMER_555),
          noShort(),
          sameNet('no-power', pin(TIMER_555, '8'), PLUS),
          sameNet('no-ground', pin(TIMER_555, '1'), MINUS),
          sameNet('threshold-not-on-capacitor', pin(TIMER_555, '6'), pin('capacitor', 'positive')),
          sameNet('trigger-not-on-threshold', pin(TIMER_555, '2'), pin(TIMER_555, '6')),
        ],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** from the 470 Ω resistor on the timer’s output (pin 3) to the black wire. Its long leg faces the resistor. Press **Run** and watch it flash for a few seconds.',
        add: ['led'],
        check: [
          exists('needs-led', 'led'),
          series('led-not-on-output', ['resistor', 'led'], pin(TIMER_555, '3'), MINUS),
          ledBlinks(1.5, {
            keepRunning: 'keep-running',
            neverOn: 'never-on',
            neverOff: 'never-off',
          }),
        ],
        play: [{ run: 2.5 }],
      },
    ],
    hints: {
      'needs-timer': 'Drag a 555 timer from the **Parts** drawer.',
      'short-circuit': SHORT,
      'no-power': 'Pin 8 must share a column with the red wire.',
      'no-ground': 'Pin 1 must share a column with the black wire.',
      'threshold-not-on-capacitor':
        'Pin 6 (threshold) must share a column with the capacitor’s + leg.',
      'trigger-not-on-threshold': 'Pin 2 (trigger) must join pin 6 (threshold) with a Wire.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'led-not-on-output':
        'The LED must make a chain with the 470 Ω resistor, from the timer’s output (pin 3) to the black wire. Its long leg goes by the resistor.',
      'keep-running': 'Keep it running for a couple of seconds so you can see it flash.',
      'never-on': 'The LED hasn’t come on. Check that its long leg is by the resistor.',
      'never-off': 'The LED stays on. Check the capacitor and that pins 2 and 6 are joined.',
    },
    deeper: {
      'cmos-timers':
        'The plain 555 is a bipolar chip. The ICM7555, TLC555 and LMC555 are CMOS. They set the same times, with the same maths:\n\n$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$\n\nHere that is 1.44 ÷ (21 000 × 0.00001), about 6.9 flashes a second. The CMOS chips draw tiny currents, so they can use huge resistors and small capacitors for slow times. Their outputs also swing right up to the supply.',
    },
  },
  {
    id: 'two-blinkers-on-a-556',
    topic: '555-timer',
    title: 'Two blinkers on a 556',
    summary:
      'A 556 holds two 555 timers. Two chips can do this job, and each half flashes its own LED.',
    complete:
      'Both halves are flashing. They share power, but each has its own resistors and capacitor, so each keeps its own time. A 556 or an ICM7556 would do this job.',
    parts: [
      part('chip', 'dual-timer-556', {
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
      ...ledWithResistor('fast', 'out1', '-', 'red', 470),
      ...ledWithResistor('slow', 'out2', '-', 'red', 470),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'Two sets of resistors are ready, one for each timer. Add a **dual timer**. A **556** is a good start. An **ICM7556** will do too. Pin 14 goes to the red wire and pin 7 to the black wire. Pins 4 and 10 go to the red wire too. Timer one uses pins 1, 2, 5 and 6. Timer two uses pins 8, 9, 12 and 13.',
        add: ['chip'],
        check: [
          exists('needs-chip', TIMER_556),
          noShort(),
          sameNet('no-power', pin(TIMER_556, '14'), PLUS),
          sameNet('no-ground', pin(TIMER_556, '7'), MINUS),
          sameNet(
            'first-timer-wrong',
            pin(TIMER_556, '1'),
            pin('resistor', '2', { resistance: { min: 900, max: 1100 } }),
          ),
        ],
      },
      {
        id: 'add-capacitors',
        text: 'Add two **capacitors**, one at the end of each long resistor, to the black wire. Each + leg goes by its resistor. Select each and set its **Capacitance** to 22 µF. Add the two **LEDs** too, from each 470 Ω resistor to the black wire. Press **Run** and watch both flash.',
        add: ['a-cap', 'b-cap', 'fast', 'slow'],
        check: [
          exists('needs-two-capacitors', 'capacitor', 2),
          exists('needs-two-leds', 'led', 2),
          sameNet('first-cap-plus', pin('capacitor', 'positive'), pin(TIMER_556, '2')),
          sameNet('second-cap-plus', pin('capacitor', 'positive'), pin(TIMER_556, '12')),
          ledBlinks(3, { keepRunning: 'keep-running', neverOn: 'never-on', neverOff: 'never-off' }),
        ],
        play: [
          { set: ['a-cap', 'capacitance', 22e-6] },
          { set: ['b-cap', 'capacitance', 22e-6] },
          { run: 4 },
        ],
      },
    ],
    hints: {
      'needs-chip': 'Drag a dual timer from the **Parts** drawer. A 556 is a good choice.',
      'short-circuit': SHORT,
      'no-power': 'Pin 14 must share a column with the red wire.',
      'no-ground': 'Pin 7 must share a column with the black wire.',
      'first-timer-wrong':
        'Pin 1, the first timer’s discharge Pin, must share a column with the 1 kΩ resistor.',
      'needs-two-capacitors': 'Add two capacitors, one for each timer.',
      'needs-two-leds': 'Add two LEDs, one for each timer.',
      'first-cap-plus':
        'A capacitor’s + leg must join the end of the 22 kΩ resistor, at the first timer’s threshold Pin (pin 2).',
      'second-cap-plus':
        'A capacitor’s + leg must join the end of the 47 kΩ resistor, at the second timer’s threshold Pin (pin 12).',
      'keep-running': 'Keep it running for a few seconds so you can see the LEDs flash.',
      'never-on': 'The LED hasn’t come on. Check that its long leg is by the resistor.',
      'never-off': 'The LED stays on. Check the capacitors are set to 22 µF.',
    },
    deeper: {
      'two-halves':
        'A 556 is two 555 timers in one chip, with shared power. The first has a 22 kΩ resistor, so it flashes about twice as fast as the second, which has a 47 kΩ resistor. The ICM7556 is the low-power CMOS version, with the same legs.',
    },
  },
];
