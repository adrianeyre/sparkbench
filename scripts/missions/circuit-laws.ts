/** Missions: Circuit laws. */
import { cap, led, ledWithResistor, res } from '../templates/specs/parts';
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
  timeToReach,
  voltage,
  type MissionSpec,
} from './types';

const topic = 'circuit-laws';
const SHORT = 'The + and − rails are joined directly. Remove the Wire that joins them.';
const near = (ohms: number) => ({ resistance: { min: ohms * 0.9, max: ohms * 1.1 } });
const resistor = (ohms: number) => ({ kind: 'resistor', settings: near(ohms) });

export const CIRCUIT_LAWS: MissionSpec[] = [
  {
    id: 'ohms-law-test',
    topic,
    title: 'Test Ohm’s law',
    summary: 'Put the same voltage across two resistors and see how resistance sets the current.',
    complete:
      'You tested Ohm’s law. Both resistors get the full 9 V. The 1 kΩ resistor lets 9 mA through. The 10 kΩ resistor is ten times bigger, so it lets ten times less through: 0.9 mA.',
    parts: [res('small', '+', '-', 1000), res('big', '+', '-', 10000)],
    steps: [
      {
        id: 'add-1k',
        text: 'Add a **resistor** from the + rail to the − rail. Select it and set its **Resistance** to 1 kΩ. Press **Run** and select it to read its current.',
        add: ['small'],
        play: [{ set: ['small', 'resistance', 1000] }, { run: 0.1 }],
        check: [
          exists('needs-1k', 'resistor', 1, near(1000)),
          noShort(),
          series('1k-not-across', [resistor(1000)], PLUS, MINUS),
          current('current-1k', resistor(1000), { min: 0.0085, max: 0.0095 }),
        ],
      },
      {
        id: 'add-10k',
        text: 'Add a second **resistor** from + to −, and set it to 10 kΩ. Press **Run** again. What happens to the current when the resistance is ten times bigger?',
        add: ['big'],
        play: [{ set: ['big', 'resistance', 10000] }, { run: 0.1 }],
        check: [
          exists('needs-10k', 'resistor', 1, near(10000)),
          series('10k-not-across', [resistor(10000)], PLUS, MINUS),
          current('current-10k', resistor(10000), { min: 0.00085, max: 0.00095 }),
        ],
      },
    ],
    hints: {
      'needs-1k': 'Add a resistor and set its **Resistance** to 1 kΩ.',
      'short-circuit': SHORT,
      '1k-not-across':
        'One leg of the 1 kΩ resistor must be joined to the + rail and the other to the − rail.',
      'current-1k': 'The current is not 9 mA yet. Is the resistor 1 kΩ, right across the battery?',
      'needs-10k': 'Add a second resistor and set its **Resistance** to 10 kΩ.',
      '10k-not-across':
        'One leg of the 10 kΩ resistor must be joined to the + rail and the other to the − rail.',
      'current-10k':
        'The current is not 0.9 mA yet. Is the resistor 10 kΩ, right across the battery?',
    },
    deeper: {
      'i-equals-v-over-r':
        'Ohm’s law links voltage, current and resistance:\n\n$$ I = V / R $$\n\n9 V ÷ 1000 Ω = 0.009 A, which is 9 mA. 9 V ÷ 10 000 Ω = 0.0009 A, which is 0.9 mA. Each resistor only cares about the voltage across it, so adding the second one does not change the first.',
    },
  },
  {
    id: 'currents-meet-at-a-node',
    topic,
    title: 'Currents meet at a node',
    summary:
      'Where wires meet, the current in equals the current out. Watch it split between two paths.',
    complete:
      'You saw Kirchhoff’s current law. All the current comes in through the 470 Ω resistor. At the node it splits into the two 1 kΩ paths, about half each. No current is lost or made: in equals out.',
    parts: [
      res('feed', '+', 'node', 470),
      res('left', 'node', '-', 1000),
      res('right', 'node', '-', 1000),
    ],
    steps: [
      {
        id: 'add-first-path',
        text: 'The 470 Ω resistor brings current to a node, where paths can meet. Add a **resistor** from the node to the − rail and set it to 1 kΩ. Press **Run**.',
        add: ['left'],
        play: [{ set: ['left', 'resistance', 1000] }, { run: 0.1 }],
        check: [
          exists('needs-path', 'resistor', 1, near(1000)),
          noShort(),
          series('path-not-in-chain', [resistor(470), resistor(1000)], PLUS, MINUS),
          current('feed-one-path', resistor(470), { min: 0.0055, max: 0.0067 }),
        ],
        carry: false,
      },
      {
        id: 'add-second-path',
        text: 'Add a second 1 kΩ **resistor** from the node to −, beside the first. Press **Run**. Read the current in each resistor. Do the two paths add up to the feed?',
        add: ['right'],
        play: [{ set: ['right', 'resistance', 1000] }, { run: 0.1 }],
        check: [
          exists('needs-second-path', 'resistor', 2, near(1000)),
          parallel('paths-not-side-by-side', [resistor(1000), resistor(1000)]),
          current('feed-two-paths', resistor(470), { min: 0.0088, max: 0.0098 }),
          current('branch-current', resistor(1000), { min: 0.0044, max: 0.0049 }),
        ],
      },
    ],
    hints: {
      'needs-path': 'Add a resistor and set its **Resistance** to 1 kΩ.',
      'short-circuit': SHORT,
      'path-not-in-chain':
        'The 1 kΩ resistor goes from the node (the free end of the 470 Ω resistor) to the − rail.',
      'feed-one-path': 'The current is not right yet. Check the resistor values: 470 Ω and 1 kΩ.',
      'needs-second-path': 'Add a second resistor and set it to 1 kΩ too.',
      'paths-not-side-by-side':
        'Both 1 kΩ resistors must go from the node to the − rail, side by side.',
      'feed-two-paths':
        'The feed current is not right yet. Both 1 kΩ resistors must join the node to −.',
      'branch-current': 'The current in each 1 kΩ resistor should be about half the feed current.',
    },
    deeper: {
      'kirchhoffs-current-law':
        'Two 1 kΩ resistors side by side act like 500 Ω. With the 470 Ω feed, the total is 970 Ω:\n\n$$ I = 9 / 970 ≈ 9.3 mA $$\n\nEach path takes half, about 4.6 mA. Kirchhoff’s current law says the currents into any node add up to the currents out of it: 9.3 = 4.6 + 4.6 (give or take rounding).',
    },
  },
  {
    id: 'voltages-add-up',
    topic,
    title: 'Voltages add up',
    summary:
      'Build a chain of three resistors and see their voltages add up to the battery voltage.',
    complete:
      'You saw Kirchhoff’s voltage law. The three voltages add up to the 9 V of the battery. The biggest resistor gets the biggest share, because the same current flows through all three.',
    parts: [res('r1', '+', 'a', 1000), res('r2', 'a', 'b', 2200), res('r3', 'b', '-', 4700)],
    steps: [
      {
        id: 'add-middle',
        text: 'A 1 kΩ resistor hangs from the + rail. Add a **resistor** on from its free end and set it to 2.2 kΩ.',
        add: ['r2'],
        play: [{ set: ['r2', 'resistance', 2200] }],
        check: [
          exists('needs-2k2', 'resistor', 1, near(2200)),
          noShort(),
          any('2k2-not-in-chain', [
            sameNet(
              '2k2-not-in-chain',
              pin('resistor', '2', near(1000)),
              pin('resistor', '1', near(2200)),
            ),
            sameNet(
              '2k2-not-in-chain',
              pin('resistor', '2', near(1000)),
              pin('resistor', '2', near(2200)),
            ),
          ]),
        ],
        carry: false,
      },
      {
        id: 'add-last',
        text: 'Add a third **resistor** from the chain’s free end to the − rail, and set it to 4.7 kΩ. Press **Run**. Select each resistor and read its voltage.',
        add: ['r3'],
        play: [{ set: ['r3', 'resistance', 4700] }, { run: 0.1 }],
        check: [
          exists('needs-4k7', 'resistor', 1, near(4700)),
          series('chain-not-complete', [resistor(1000), resistor(2200), resistor(4700)]),
          voltage('voltage-4k7', resistor(4700), { min: 5.1, max: 5.6 }),
          voltage('voltage-1k', resistor(1000), { min: 1.0, max: 1.3 }),
        ],
      },
    ],
    hints: {
      'needs-2k2': 'Add a resistor and set its **Resistance** to 2.2 kΩ.',
      'short-circuit': SHORT,
      '2k2-not-in-chain':
        'The 2.2 kΩ resistor must share a column with the free end of the 1 kΩ resistor.',
      'needs-4k7': 'Add a resistor and set its **Resistance** to 4.7 kΩ.',
      'chain-not-complete':
        'The three resistors must make one chain from + to −: 1 kΩ, then 2.2 kΩ, then 4.7 kΩ.',
      'voltage-4k7': 'The 4.7 kΩ resistor should get about 5.4 V. Check the three values.',
      'voltage-1k': 'The 1 kΩ resistor should get about 1.1 V. Check the three values.',
    },
    deeper: {
      'kirchhoffs-voltage-law':
        'The chain adds up to 7.9 kΩ, so the current is 9 V ÷ 7900 Ω ≈ 1.14 mA. Each voltage is that current times its resistance:\n\n$$ 1.14 + 2.51 + 5.35 = 9.0 V $$\n\nKirchhoff’s voltage law says the voltages round any closed loop add up to zero: the battery’s rise equals the drops in the resistors.',
    },
  },
  {
    id: 'watts-and-heat',
    topic,
    title: 'Watts and heat',
    summary: 'Every resistor turns power into heat. Work out how much, and share it between two.',
    complete:
      'You worked with power. Each 100 Ω resistor takes 50 mA at 5 V, which is 0.25 W of heat. Two side by side draw twice the current, so the USB supply gives twice the power, but each resistor still gets only 0.25 W.',
    supply: { def: 'usb-supply' },
    parts: [res('first', '+', '-', 100), res('second', '+', '-', 100)],
    steps: [
      {
        id: 'add-first',
        text: 'The USB supply gives 5 V. Add a **resistor** from + to − and set it to 100 Ω. Press **Run** and read its current.',
        add: ['first'],
        play: [{ set: ['first', 'resistance', 100] }, { run: 0.1 }],
        check: [
          exists('needs-100', 'resistor', 1, near(100)),
          noShort(),
          series('100-not-across', [resistor(100)]),
          current('current-100', resistor(100), { min: 0.045, max: 0.052 }),
        ],
      },
      {
        id: 'add-second',
        text: 'Add a second 100 Ω **resistor** from + to −, beside the first. Press **Run**. Each one gets the same current as before.',
        add: ['second'],
        play: [{ set: ['second', 'resistance', 100] }, { run: 0.1 }],
        check: [
          exists('needs-second-100', 'resistor', 2, near(100)),
          parallel('not-side-by-side', [resistor(100), resistor(100)]),
          current('current-each', resistor(100), { min: 0.045, max: 0.052 }),
        ],
      },
    ],
    hints: {
      'needs-100': 'Add a resistor and set its **Resistance** to 100 Ω.',
      'short-circuit': SHORT,
      '100-not-across': 'The 100 Ω resistor must go straight from the + rail to the − rail.',
      'current-100': 'The current should be about 50 mA. Is the resistor 100 Ω?',
      'needs-second-100': 'Add a second resistor and set it to 100 Ω too.',
      'not-side-by-side': 'Both 100 Ω resistors must go from + to −, side by side.',
      'current-each': 'Each 100 Ω resistor should take about 50 mA.',
    },
    deeper: {
      'p-equals-v-times-i':
        'Power is voltage times current:\n\n$$ P = V × I = 5 × 0.05 = 0.25 W $$\n\nThese resistors are rated at 0.5 W, so each runs at half its limit. A 10 Ω resistor would take 2.5 W and burn. When you pick a resistor, check its power as well as its value.',
    },
  },
  {
    id: 'a-divider-under-load',
    topic,
    title: 'A divider under load',
    summary:
      'A voltage divider gives half the battery voltage, until something draws current from it.',
    complete:
      'You loaded a divider. With nothing on it, the middle sits at 4.5 V. The 1 kΩ load sits beside the bottom resistor and takes most of the current, so the middle drops below 1 V.',
    parts: [
      res('top', '+', 'middle', 10000),
      res('bottom', 'middle', '-', 10000),
      res('load', 'middle', '-', 1000),
    ],
    steps: [
      {
        id: 'add-bottom',
        text: 'A 10 kΩ resistor hangs from the + rail. Add a **resistor** from its free end to the − rail, and set it to 10 kΩ. Press **Run**. The middle should sit at half of 9 V.',
        add: ['bottom'],
        play: [{ set: ['bottom', 'resistance', 10000] }, { run: 0.1 }],
        check: [
          exists('needs-bottom', 'resistor', 2, near(10000)),
          noShort(),
          series('bottom-not-at-middle', [resistor(10000), resistor(10000)]),
          netVoltage('middle-half', pin('resistor', '2', near(10000)), { min: 4.2, max: 4.8 }),
        ],
        carry: false,
      },
      {
        id: 'add-load',
        text: 'Now add a load: a **resistor** from the middle to the − rail, set to 1 kΩ. Press **Run** and look at the middle voltage again.',
        add: ['load'],
        play: [{ set: ['load', 'resistance', 1000] }, { run: 0.1 }],
        check: [
          exists('needs-load', 'resistor', 1, near(1000)),
          parallel('load-not-on-bottom', [resistor(1000), resistor(10000)]),
          netVoltage('middle-loaded', pin('resistor', '2', near(10000)), { min: 0.5, max: 1.0 }),
        ],
      },
    ],
    hints: {
      'needs-bottom': 'Add a resistor and set its **Resistance** to 10 kΩ.',
      'short-circuit': SHORT,
      'bottom-not-at-middle':
        'The new resistor goes from the free end of the top resistor to the − rail.',
      'middle-half': 'The middle should sit at about 4.5 V. Are both resistors 10 kΩ?',
      'needs-load': 'Add a resistor and set its **Resistance** to 1 kΩ.',
      'load-not-on-bottom':
        'The load goes from the middle to the − rail, beside the bottom 10 kΩ resistor.',
      'middle-loaded': 'The middle should drop below 1 V. Is the load 1 kΩ, from the middle to −?',
    },
    deeper: {
      loading:
        'The load and the bottom resistor share the same two points, so they act like one resistor:\n\n$$ R = (10 × 1) / (10 + 1) ≈ 0.91 $$\n\nThat is about 0.91 kΩ.\n\nThe middle is now 9 V × 0.91 / 10.91 ≈ 0.75 V. A divider only holds its voltage when the load is much bigger than the divider’s own resistors, about ten times or more.',
    },
  },
  {
    id: 'double-the-time-constant',
    topic,
    title: 'Double the time constant',
    summary:
      'A resistor and a capacitor fill up in a set time. Double the resistance and time it again.',
    complete:
      'You measured two time constants. Through 10 kΩ, the capacitor reached 63 % of 9 V in about 1 second. Through 20 kΩ, half the current flows, so the same capacitor took about 2 seconds.',
    parts: [
      res('single', '+', 'fast', 10000),
      cap('fast-cap', 'fast', '-', 100e-6),
      res('double-a', '+', 'link', 10000),
      res('double-b', 'link', 'slow', 10000),
      cap('slow-cap', 'slow', '-', 100e-6),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'One 10 kΩ resistor hangs from the + rail on its own. Add a **capacitor** from its free end to the − rail, + leg up. Press **Run**. It should pass 5.7 V after about 1 second.',
        add: ['fast-cap'],
        play: [{ run: 1.5 }],
        check: [
          exists('needs-capacitor', 'capacitor'),
          noShort(),
          series('capacitor-not-in-chain', ['resistor', 'capacitor']),
          timeToReach(
            'one-tau',
            'voltage',
            'capacitor',
            5.7,
            { min: 0.8, max: 1.25 },
            {
              tooLow: 'too-fast',
              tooHigh: 'too-slow',
            },
          ),
        ],
      },
      {
        id: 'add-second-capacitor',
        text: 'The other chain has two 10 kΩ resistors, so it is 20 kΩ. Add a second **capacitor** from its free end to −, + leg up. Press **Run** again. How long does this one take to pass 5.7 V?',
        add: ['slow-cap'],
        play: [{ run: 2.5 }],
        check: [
          exists('needs-second-capacitor', 'capacitor', 2),
          series('second-not-in-chain', ['resistor', 'resistor', 'capacitor']),
          timeToReach(
            'two-tau',
            'voltage',
            'capacitor',
            5.7,
            { min: 1.7, max: 2.4 },
            {
              tooLow: 'too-fast',
              tooHigh: 'too-slow',
            },
          ),
        ],
      },
    ],
    hints: {
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer.',
      'short-circuit': SHORT,
      'capacitor-not-in-chain':
        'The capacitor’s + leg must share a column with the single resistor’s free end, and its − leg goes to the − rail.',
      'one-tau': 'Keep it running until the capacitor passes 5.7 V.',
      'too-fast':
        'It filled up too fast. Check the capacitor is 100 µF and the resistors are 10 kΩ.',
      'too-slow':
        'It filled up too slowly. Check the resistors are 10 kΩ and the capacitor is 100 µF.',
      'needs-second-capacitor': 'Drag a second capacitor from the **Parts** drawer.',
      'second-not-in-chain':
        'The second capacitor’s + leg goes to the free end of the two-resistor chain, and its − leg to the − rail.',
      'two-tau': 'Keep it running until the second capacitor passes 5.7 V.',
    },
    deeper: {
      tau: 'The time constant is resistance times capacitance:\n\n$$ τ = R × C = 10 000 × 0.0001 = 1 s $$\n\nAfter one τ a charging capacitor has 63 % of the supply: 0.63 × 9 V ≈ 5.7 V. Two 10 kΩ resistors in a row add up to 20 kΩ, so τ doubles to 2 s. Doubling the capacitance would do the same.',
    },
  },
  {
    id: 'a-tired-coin-cell',
    topic,
    title: 'A tired coin cell',
    summary:
      'A coin cell has a little resistance inside it. Draw more current and its voltage sags.',
    complete:
      'You found internal resistance. With one LED, the coin cell still gave nearly its full voltage. The second LED doubled the current. The resistance inside the cell took more of the voltage, so less was left for the LEDs.',
    supply: { def: 'coin-cell' },
    parts: [
      ...ledWithResistor('first', '+', '-', 'red', 68),
      ...ledWithResistor('second', '+', '-', 'red', 68),
    ],
    steps: [
      {
        id: 'add-first-led',
        text: 'A coin cell gives 3 V. Two 68 Ω resistors hang from the + rail. Add an **LED** from the first resistor to the − rail, long leg to the resistor. Press **Run** and note the voltage at the + rail.',
        add: ['first'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-led', 'led'),
          noShort(),
          series('led-not-in-chain', [resistor(68), 'led']),
          netVoltage('one-led-volts', PLUS, { min: 2.75 }),
        ],
      },
      {
        id: 'add-second-led',
        text: 'Add a second **LED** from the other resistor to −. Press **Run** again. The voltage at the + rail drops, and the first LED gets a little dimmer.',
        add: ['second'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-second-led', 'led', 2),
          noShort(),
          series('second-not-in-chain', [resistor(68), 'led']),
          netVoltage('two-leds-volts', PLUS, { max: 2.75 }),
        ],
      },
    ],
    hints: {
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'short-circuit': SHORT,
      'led-not-in-chain':
        'The LED’s long leg must share a column with a 68 Ω resistor, and its short leg goes to the − rail.',
      'one-led-volts':
        'The voltage is lower than it should be with one LED. Check for a second path.',
      'needs-second-led': 'Drag a second LED from the **Parts** drawer.',
      'second-not-in-chain':
        'The second LED’s long leg goes to the other 68 Ω resistor, and its short leg to the − rail.',
      'two-leds-volts':
        'The voltage has not dropped. Is the second LED lit, with its long leg to the resistor?',
    },
    deeper: {
      'inside-the-cell':
        'A real cell acts like a perfect 3 V source with a small resistor inside it, about 15 Ω for a coin cell. The current makes a voltage across that inner resistor:\n\n$$ V_out = V − I × r $$\n\nTwice the current means twice the lost voltage. That is why a coin cell is fine for one small LED, but not for a motor.',
    },
  },
  {
    id: 'balance-the-bridge',
    topic,
    title: 'Balance the bridge',
    summary: 'Two voltage dividers side by side. When they match, no current flows between them.',
    complete:
      'You balanced a Wheatstone bridge. Both sides now split 9 V in the same ratio, so both middles sit at 4.5 V. With no voltage between them, no current flows through the LED, and it goes out.',
    parts: [
      res('left-top', '+', 'left', 1000),
      res('left-bottom', 'left', '-', 1000),
      res('right-top', '+', 'right', 1000),
      res('right-bottom', 'right', '-', 1000),
      res('led-resistor', 'right', 'led-a', 220),
      led('led', 'led-a', 'left', 'red'),
    ],
    steps: [
      {
        id: 'add-led',
        text: 'The left side is a full divider. The right side only has its top resistor. Add an **LED** from the right side’s 220 Ω resistor to the left middle, long leg to the resistor. Press **Run**: the sides do not match, so it lights.',
        add: ['led'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-led', 'led'),
          noShort(),
          sameNet('led-not-to-left', pin('led', 'cathode'), pin('resistor', '2', near(1000))),
          series(
            'led-not-on-resistor',
            [resistor(220), 'led'],
            pin('resistor', '2', near(1000)),
            pin('led', 'cathode'),
          ),
          current('led-unbalanced', 'led', { min: 0.001 }),
        ],
      },
      {
        id: 'balance',
        text: 'Add a **resistor** from the right middle to the − rail and set it to 1 kΩ. Now both sides match. Press **Run**: the LED should go out.',
        add: ['right-bottom'],
        play: [{ set: ['right-bottom', 'resistance', 1000] }, { run: 0.1 }],
        check: [
          exists('not-balanced', 'resistor', 4, near(1000)),
          current('led-balanced', 'led', { max: 0.0001 }),
        ],
      },
    ],
    hints: {
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'short-circuit': SHORT,
      'led-not-to-left':
        'The LED’s short leg must share a column with the middle of the left divider.',
      'led-not-on-resistor':
        'The LED’s long leg must share a column with the free end of the 220 Ω resistor.',
      'led-unbalanced': 'The LED should light while the right side has no bottom resistor.',
      'not-balanced':
        'Add a resistor from the right middle to the − rail and set its **Resistance** to 1 kΩ.',
      'led-balanced':
        'Current still flows through the LED. The right side must match the left: 1 kΩ on top and 1 kΩ below.',
    },
    deeper: {
      wheatstone:
        'Each middle is a divider voltage:\n\n$$ V_mid = 9 × R_bottom / (R_top + R_bottom) $$\n\nWhen the two ratios match, the middles are equal and nothing flows across. Engineers swap one resistor for a sensor and adjust another until the bridge balances. Then they can work out the sensor’s resistance very precisely.',
    },
  },
];
