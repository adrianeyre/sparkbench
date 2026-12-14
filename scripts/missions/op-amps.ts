/** Missions: Op-amps and comparators. */
import { cap, led, ledWithResistor, npn, part, pot, res } from '../templates/specs/parts';
import {
  current,
  exists,
  MINUS,
  netVoltage,
  noShort,
  pin,
  PLUS,
  sameNet,
  series,
  toggles,
  type MissionSpec,
} from './types';

const ohms = (min: number, max: number) => ({
  kind: 'resistor',
  settings: { resistance: { min, max } },
});
const R10K = ohms(9000, 11000);
const OUT = pin('dual-op-amp', '1');
const INV = pin('dual-op-amp', '2');

export const OP_AMPS: MissionSpec[] = [
  {
    id: 'dark-detector',
    topic: 'op-amps-and-comparators',
    title: 'Dark detector',
    summary:
      'A comparator checks a light sensor against a knob. It switches an LED sharply on when it gets dark.',
    complete:
      'Your dark detector works. The comparator only asks one question: which input is higher? When the light sensor’s side rises above the knob’s side, its output snaps low and the LED lights. There is no dim in-between.',
    parts: [
      part('comparator', 'comparator', {
        vcc: '+',
        gnd: '-',
        in1p: 'ref',
        in1m: 'sense',
        out1: 'out',
      }),
      res('top', '+', 'sense', 10000),
      part('ldr', 'ldr', { '1': 'sense', '2': '-' }),
      pot('knob', '+', 'ref', '-', 10000),
      res('led-resistor', '+', 'led-a', 1000),
      led('led', 'led-a', 'out'),
    ],
    steps: [
      {
        id: 'add-ldr',
        text: 'The 10 kΩ resistor goes to the comparator’s − input. Add a **light sensor (LDR)** from that column to the black wire. Together they make a divider. Press **Run**. The room is bright, so the − input sits low.',
        add: ['ldr'],
        check: [
          exists('needs-ldr', 'ldr'),
          noShort(),
          series('ldr-not-to-minus', ['ldr'], pin('comparator', 'in1m'), MINUS),
          netVoltage('minus-input-high', pin('comparator', 'in1m'), { max: 2 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** from the 1 kΩ resistor to the comparator’s output. Its long leg faces the resistor. Press **Run**. Then select the light sensor and slide **Light level** down to 1 lux.',
        add: ['led'],
        check: [
          series('led-not-to-output', ['resistor', 'led'], PLUS, pin('comparator', 'out1')),
          current('led-current', 'led', { min: 0.004, max: 0.02 }, { tooLow: 'still-bright' }),
        ],
        play: [{ run: 0.1 }, { stimulus: ['ldr', 'light', 1] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-ldr': 'Drag a light sensor (LDR) from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'ldr-not-to-minus':
        'The light sensor must join the comparator’s − input to the − side. Put one leg by the 10 kΩ resistor and the other by the black wire.',
      'minus-input-high':
        'The − input is high, but the room is bright. Check that the light sensor goes to the black wire.',
      'led-not-to-output':
        'The resistor and the LED must make a chain from the + side to the comparator’s output, with the LED’s short leg at the output.',
      'led-current': 'The LED is not doing what it should yet.',
      'still-bright':
        'The LED is dark. Make it dark: select the light sensor and lower **Light level** while the Circuit runs.',
    },
    deeper: {
      'open-collector':
        'This comparator’s output can only pull down. When − is higher than +, it joins the output to 0 V and the LED lights. When + is higher, it lets go, and the LED has no path. The knob sets + to about 4.5 V. In bright light the LDR is about 1 kΩ, so − is under 1 V. At 1 lux it is about 50 kΩ, and − climbs to about 7.5 V.',
    },
  },
  {
    id: 'voltage-buffer',
    topic: 'op-amps-and-comparators',
    title: 'Voltage buffer',
    summary: 'An op-amp copies a voltage from a knob and can drive an LED that the knob could not.',
    complete:
      'Your buffer works. The op-amp copies the knob’s voltage to its output. The LED takes its current from the op-amp, not from the knob, so the voltage hardly moves.',
    parts: [
      part('lm358', 'dual-op-amp', { '8': '+', '4': '-', '3': 'in', '2': 'fb', '1': 'out' }),
      pot('knob', '-', 'in', '+', 100000),
      ...ledWithResistor('led', 'out', '-', 'red', 330),
    ],
    steps: [
      {
        id: 'add-feedback',
        text: 'An op-amp needs **feedback**. Add a **Wire** from the op-amp’s output (pin 1) to its − input (pin 2). Press **Run**. The output now copies the knob: about 4.5 V.',
        link: [['out', 'fb']],
        check: [
          exists('needs-op-amp', 'dual-op-amp'),
          noShort(),
          sameNet('no-feedback', OUT, INV),
          netVoltage('output-wrong', OUT, { min: 4, max: 5 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** from the 330 Ω resistor to the black wire. Select the knob and set **Knob position** to 0.7. Press **Run**. The output still copies the knob, and the LED lights.',
        add: ['led'],
        check: [
          series('led-not-on-output', ['resistor', 'led'], OUT, MINUS),
          netVoltage('output-sags', OUT, { min: 5.8, max: 6.8 }),
          current('led-current', 'led', { min: 0.005, max: 0.02 }, { tooLow: 'led-dim' }),
        ],
        play: [{ set: ['knob', 'wiper', 0.7] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-op-amp': 'The op-amp is missing. Drag a dual op-amp (LM358) back onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'no-feedback': 'Join the op-amp’s output (pin 1) to its − input (pin 2) with a Wire.',
      'output-wrong':
        'The output is not copying the knob. Check the feedback Wire, and that **Knob position** is in the middle.',
      'led-not-on-output':
        'The resistor and the LED must make a chain from the op-amp’s output to the − side. The LED’s long leg faces the resistor.',
      'output-sags':
        'The output is not about 6.3 V. Set the knob’s **Knob position** to 0.7, and check the LED is not joined straight to the knob.',
      'led-current': 'The LED is not doing what it should yet.',
      'led-dim': 'The LED is dim. Turn the knob up to 0.7 and press **Run**.',
    },
    deeper: {
      'why-buffer':
        'The 100 kΩ knob can only give a tiny current. Hang an LED straight on its wiper and the voltage would collapse. The op-amp’s + input takes almost no current, so the knob is not loaded. With its output joined to its − input, the op-amp makes its output whatever it takes to keep − equal to +. That is a gain of exactly 1: a **voltage follower**.',
    },
  },
  {
    id: 'double-the-voltage',
    topic: 'op-amps-and-comparators',
    title: 'Double the voltage',
    summary: 'Two equal resistors make an op-amp double its input voltage.',
    complete:
      'Your amplifier doubles the voltage. The two 10 kΩ resistors halve the output and feed it back. The op-amp makes that half equal to the input, so the output is twice the input.',
    parts: [
      part('lm358', 'dual-op-amp', { '8': '+', '4': '-', '3': 'in', '2': 'fb', '1': 'out' }),
      pot('knob', '-', 'in', 'top', 10000),
      res('knob-top', '+', 'top', 22000),
      res('feedback', 'out', 'fb', 10000),
      res('ground-leg', 'fb', '-', 10000),
      ...ledWithResistor('led', 'out', '-', 'green', 1000),
    ],
    steps: [
      {
        id: 'add-feedback',
        text: 'Add a **resistor** from the op-amp’s output (pin 1) to its − input (pin 2). Set its **Resistance** to 10 kΩ. Press **Run**. The output just copies the input, about 1.4 V.',
        add: ['feedback'],
        check: [
          noShort(),
          series('no-feedback-resistor', [R10K], OUT, INV),
          netVoltage('output-not-copy', OUT, { min: 1.1, max: 1.8 }),
        ],
        play: [{ set: ['feedback', 'resistance', 10000] }, { run: 0.2 }],
      },
      {
        id: 'add-ground-leg',
        text: 'Add another **resistor** from the − input (pin 2) to the black wire. Set it to 10 kΩ too. Press **Run**. Now the output is twice the input, about 2.8 V.',
        add: ['ground-leg'],
        check: [
          series('no-ground-leg', [R10K], INV, MINUS),
          netVoltage('output-not-double', OUT, { min: 2.4, max: 3.3 }),
        ],
        play: [{ set: ['ground-leg', 'resistance', 10000] }, { run: 0.2 }],
      },
    ],
    hints: {
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'no-feedback-resistor':
        'Put a 10 kΩ resistor between the op-amp’s output (pin 1) and its − input (pin 2). Select it to set **Resistance**.',
      'output-not-copy':
        'The output should be about the same as the input. Check the feedback resistor is 10 kΩ and goes from pin 1 to pin 2.',
      'no-ground-leg':
        'Put a 10 kΩ resistor between the op-amp’s − input (pin 2) and the black wire.',
      'output-not-double':
        'The output should be about twice the input. Check that both resistors are 10 kΩ.',
    },
    deeper: {
      gain: 'For this **non-inverting amplifier** the gain is\n\n$$ G = 1 + R_f / R_g $$\n\nWith 10 kΩ and 10 kΩ, G = 2. Make the feedback resistor 22 kΩ and G is 3.2. The output can’t go past about 7.5 V on a 9 V supply, so a big input with a big gain just stops at the top.',
    },
  },
  {
    id: 'upside-down-amplifier',
    topic: 'op-amps-and-comparators',
    title: 'Upside-down amplifier',
    summary: 'An inverting amplifier turns the knob’s voltage upside down around the middle.',
    complete:
      'Your inverting amplifier works. Turn the knob down and the output goes up by the same amount. It all happens around the middle voltage, 4.5 V, that the two 10 kΩ resistors set.',
    parts: [
      part('lm358', 'dual-op-amp', { '8': '+', '4': '-', '3': 'mid', '2': 'sum', '1': 'out' }),
      pot('knob', '-', 'wiper', '+', 10000),
      res('input', 'wiper', 'sum', 10000),
      res('feedback', 'out', 'sum', 10000),
      res('mid-top', '+', 'mid', 10000),
      res('mid-bottom', 'mid', '-', 10000),
      ...ledWithResistor('led', 'out', '-', 'blue', 470),
    ],
    steps: [
      {
        id: 'add-input',
        text: 'Add a **resistor** from the knob’s middle leg to the op-amp’s − input (pin 2). Set its **Resistance** to 10 kΩ.',
        add: ['input'],
        check: [noShort(), series('no-input-resistor', [R10K], pin('potentiometer', 'wiper'), INV)],
        play: [{ set: ['input', 'resistance', 10000] }],
      },
      {
        id: 'add-feedback',
        text: 'Add a second **resistor** from the output (pin 1) to the − input (pin 2). Set it to 10 kΩ. Set the knob’s **Knob position** to 0.25. Press **Run**. The knob is low, so the output is high: over 6 V.',
        add: ['feedback'],
        check: [
          series('no-feedback-resistor', [R10K], OUT, INV),
          netVoltage('output-not-flipped', OUT, { min: 5.8, max: 7.4 }),
        ],
        play: [
          { set: ['feedback', 'resistance', 10000] },
          { set: ['knob', 'wiper', 0.25] },
          { run: 0.2 },
        ],
      },
    ],
    hints: {
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'no-input-resistor':
        'Put a 10 kΩ resistor between the knob’s middle leg and the op-amp’s − input (pin 2).',
      'no-feedback-resistor':
        'Put a 10 kΩ resistor between the op-amp’s output (pin 1) and its − input (pin 2).',
      'output-not-flipped':
        'The output should be over 6 V. Set **Knob position** to 0.25, and check both resistors are 10 kΩ.',
    },
    deeper: {
      'minus-one':
        'The op-amp holds its − input at the same voltage as +, which is 4.5 V. With the knob at 0.25 the wiper is about 2.25 V, 2.25 V below the middle. The same current flows through both 10 kΩ resistors, so the output must sit 2.25 V above the middle: about 6.75 V. (The real LM358 gets a little less, as its output can’t quite reach the top.) The output moves as far as the input, but the other way:\n\n$$ V_out - 4.5 = (4.5 - V_in) × R_f / R_in $$\n\nThat is a gain of minus one.',
    },
  },
  {
    id: 'just-right-window',
    topic: 'op-amps-and-comparators',
    title: 'Just right',
    summary:
      'Two comparators light an LED only while the temperature is not too hot and not too cold.',
    complete:
      'Your window comparator works. One comparator checks “not too cold”, the other “not too hot”. Their outputs are joined, so either one can pull the LED off. Only in between does it stay lit.',
    parts: [
      part('lm339', 'quad-comparator', {
        '3': '+',
        '12': '-',
        '5': 'sense',
        '4': 'low',
        '7': 'high',
        '6': 'sense',
        '2': 'ok',
        '1': 'ok',
      }),
      part('thermistor', 'thermistor', { '1': '+', '2': 'sense' }),
      res('sense-bottom', 'sense', '-', 10000),
      res('ref-top', '+', 'high', 10000),
      res('ref-middle', 'high', 'low', 10000),
      res('ref-bottom', 'low', '-', 10000),
      res('pull-up', '+', 'ok', 1000),
      ...ledWithResistor('led', 'ok', '-', 'red', 470),
    ],
    steps: [
      {
        id: 'add-thermistor',
        text: 'Add a **thermistor** from the red wire to the column the two comparator inputs share. With the 10 kΩ resistor below it, it makes a divider. Press **Run**. At 25 °C the middle sits at about 4.5 V.',
        add: ['thermistor'],
        check: [
          exists('needs-thermistor', 'thermistor'),
          noShort(),
          series('thermistor-not-on-inputs', ['thermistor'], PLUS, pin('quad-comparator', '5')),
          netVoltage('sense-wrong', pin('quad-comparator', '5'), { min: 3.8, max: 5.2 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** from the joined outputs to the black wire, with its 470 Ω resistor. Its long leg faces the resistor. Press **Run**. The room is just right, so the LED lights.',
        add: ['led'],
        check: [
          series('led-not-on-outputs', ['resistor', 'led'], pin('quad-comparator', '2'), MINUS),
          current('led-current', 'led', { min: 0.002, max: 0.02 }, { tooLow: 'led-dark' }),
        ],
        play: [{ run: 0.2 }],
      },
    ],
    hints: {
      'needs-thermistor': 'Drag a thermistor from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'thermistor-not-on-inputs':
        'The thermistor must go from the + side to the column with the comparator inputs and the 10 kΩ resistor.',
      'sense-wrong':
        'The divider’s middle should be about 4.5 V at room temperature. Check that **Temperature** is 25 °C and the thermistor goes to the red wire.',
      'led-not-on-outputs':
        'The 470 Ω resistor and the LED must make a chain from the joined outputs to the − side.',
      'led-current': 'The LED is not doing what it should yet.',
      'led-dark':
        'The LED is dark. Check its long leg faces the resistor, and that **Temperature** is back at 25 °C.',
    },
    deeper: {
      window:
        'Three 10 kΩ resistors split 9 V into 6 V and 3 V: the top and bottom of the window. At 25 °C the thermistor is 10 kΩ, so the middle is 4.5 V, inside the window. Warm it to about 45 °C and the middle passes 6 V: the top comparator pulls the LED off. Cool it below about 5 °C and the middle drops under 3 V: the bottom one does.',
    },
  },
  {
    id: 'op-amp-flasher',
    topic: 'op-amps-and-comparators',
    title: 'Op-amp flasher',
    summary: 'Feedback and a capacitor make an op-amp flip back and forth by itself.',
    complete:
      'Your op-amp flashes the LED by itself. The capacitor charges towards the output. When it passes the threshold, the output flips, and the capacitor heads the other way. Round and round it goes.',
    parts: [
      part('lm358', 'dual-op-amp', { '8': '+', '4': '-', '3': 'thr', '2': 'cap', '1': 'out' }),
      res('thr-top', '+', 'thr', 10000),
      res('thr-bottom', 'thr', '-', 10000),
      res('hysteresis', 'out', 'thr', 10000),
      res('timing', 'out', 'cap', 47000),
      cap('timing-cap', 'cap', '-', 10e-6),
      ...ledWithResistor('led', 'out', '-', 'red', 470),
    ],
    steps: [
      {
        id: 'add-hysteresis',
        text: 'Add a **resistor** from the output (pin 1) to the + input (pin 3). Set it to 10 kΩ. This is **positive feedback**: it pushes the output further the way it is already going.',
        add: ['hysteresis'],
        check: [
          exists('needs-op-amp', 'dual-op-amp'),
          noShort(),
          series('no-positive-feedback', [R10K], OUT, pin('dual-op-amp', '3')),
        ],
        play: [{ set: ['hysteresis', 'resistance', 10000] }],
      },
      {
        id: 'add-capacitor',
        text: 'Add a **capacitor** from the − input (pin 2) to the black wire. Its + leg goes to pin 2. Set its **Capacitance** to 10 µF. Press **Run** and watch the LED flash.',
        add: ['timing-cap'],
        check: [
          exists('needs-capacitor', 'capacitor'),
          series('capacitor-not-on-input', ['capacitor'], INV, MINUS),
          toggles(
            { keepRunning: 'keep-running', neverOn: 'never-on', neverOff: 'never-off' },
            (band, reason, window) => current(reason, 'led', band, { window }),
            0.001,
            0.004,
            2,
          ),
        ],
        play: [{ set: ['timing-cap', 'capacitance', 10e-6] }, { run: 3 }],
      },
    ],
    hints: {
      'needs-op-amp': 'The op-amp is missing. Drag a dual op-amp (LM358) back onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'no-positive-feedback':
        'Put a 10 kΩ resistor between the op-amp’s output (pin 1) and its + input (pin 3).',
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer.',
      'capacitor-not-on-input':
        'The capacitor must go from the − input (pin 2) to the − side, with its + leg at pin 2.',
      'keep-running': 'Keep it running for a few seconds to see it flash.',
      'never-on':
        'The LED never lights. Check the capacitor is 10 µF, not bigger, and keep the Circuit running.',
      'never-off': 'The LED never goes out. Check the capacitor goes from pin 2 to the black wire.',
    },
    deeper: {
      'relaxation-oscillator':
        'This is a **relaxation oscillator**. The three 10 kΩ resistors set the + input to one of two levels, about 3 V or 6 V, depending on the output. The capacitor charges through 47 kΩ until it crosses that level, then the output flips and the level jumps. A bigger capacitor or resistor makes it flash more slowly.',
    },
  },
  {
    id: 'fridge-door-alarm',
    topic: 'op-amps-and-comparators',
    title: 'Fridge door alarm',
    summary: 'A comparator and a transistor sound a buzzer when light falls into the fridge.',
    complete:
      'Your fridge alarm works. Inside the closed fridge it is dark, and all is quiet. Open the door and light falls on the sensor. The comparator flips, the transistor turns on, and the buzzer sounds.',
    parts: [
      part('comparator', 'comparator', {
        vcc: '+',
        gnd: '-',
        in1p: 'sense',
        in1m: 'ref',
        out1: 'out',
      }),
      res('pull-up', '+', 'out', 4700),
      res('base-resistor', 'out', 'base', 10000),
      npn('transistor', 'collector', 'base'),
      part('ldr', 'ldr', { '1': '+', '2': 'sense' }),
      res('bottom', 'sense', '-', 10000),
      res('ref-top', '+', 'ref', 10000),
      res('ref-bottom', 'ref', '-', 10000),
      part('buzzer', 'active-buzzer', { positive: '+', negative: 'collector' }),
    ],
    steps: [
      {
        id: 'add-ldr',
        text: 'Add a **light sensor (LDR)** from the red wire to the comparator’s + input. Select it and slide **Light level** down to 1 lux: the fridge door is shut. Press **Run**. The + input sits below the − input.',
        add: ['ldr'],
        check: [
          exists('needs-ldr', 'ldr'),
          noShort(),
          series('ldr-not-on-input', ['ldr'], PLUS, pin('comparator', 'in1p')),
          netVoltage('input-high-in-dark', pin('comparator', 'in1p'), { max: 3 }),
        ],
        play: [{ stimulus: ['ldr', 'light', 1] }, { run: 0.2 }],
      },
      {
        id: 'add-buzzer',
        text: 'Add an **active buzzer** from the red wire to the transistor’s collector. Press **Run**. It is quiet. Now open the door: raise **Light level** to 300 lux.',
        add: ['buzzer'],
        check: [
          exists('needs-buzzer', 'active-buzzer'),
          sameNet('buzzer-not-to-plus', pin('active-buzzer', 'positive'), PLUS),
          sameNet(
            'buzzer-not-to-collector',
            pin('active-buzzer', 'negative'),
            pin('npn-transistor', 'collector'),
          ),
          current('buzzer-current', 'active-buzzer', { min: 0.005 }, { tooLow: 'door-shut' }),
        ],
        play: [{ run: 0.1 }, { stimulus: ['ldr', 'light', 300] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-ldr': 'Drag a light sensor (LDR) from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'ldr-not-on-input':
        'The light sensor must go from the red wire to the column with the comparator’s + input and the 10 kΩ resistor.',
      'input-high-in-dark':
        'The + input is high. Make it dark: select the light sensor and lower **Light level** to 1 lux.',
      'needs-buzzer': 'Drag an active buzzer from the **Parts** drawer.',
      'buzzer-not-to-plus': 'The buzzer’s + leg must share a column with the red wire.',
      'buzzer-not-to-collector':
        'The buzzer’s − leg must share a column with the transistor’s collector (the leg marked C).',
      'buzzer-current': 'The buzzer is not doing what it should yet.',
      'door-shut':
        'The buzzer is quiet. Open the door: raise **Light level** while the Circuit runs.',
    },
    deeper: {
      'two-dividers':
        'Two dividers meet at the comparator. The − input sits at 4.5 V from two 10 kΩ resistors. In the dark the LDR is about 50 kΩ, so + is only 1.5 V. At 300 lux it falls to about 1 kΩ, and + jumps to over 8 V. The comparator’s output lets go, the 4.7 kΩ pull-up lifts the base, and the transistor turns on.',
    },
  },
  {
    id: 'level-meter',
    topic: 'op-amps-and-comparators',
    title: 'Level meter',
    summary: 'Four comparators and a resistor ladder light more LEDs as a knob turns up.',
    complete:
      'Your level meter works. Each comparator checks the knob against one step of the ladder. The higher the knob, the more steps it passes, and the more LEDs light. Music players and phones show levels like this.',
    parts: [
      part('lm339', 'quad-comparator', {
        '3': '+',
        '12': '-',
        '4': 'level',
        '6': 'level',
        '8': 'level',
        '10': 'level',
        '5': 'ref1',
        '7': 'ref2',
        '9': 'ref3',
        '11': 'ref4',
        '2': 'o1',
        '1': 'o2',
        '14': 'o3',
        '13': 'o4',
      }),
      { ...pot('knob', '-', 'level', '+', 10000), settings: { resistance: 10000, wiper: 0.95 } },
      res('ladder5', '+', 'ref4', 10000),
      res('ladder4', 'ref4', 'ref3', 10000),
      res('ladder3', 'ref3', 'ref2', 10000),
      res('ladder2', 'ref2', 'ref1', 10000),
      res('ladder1', 'ref1', '-', 10000),
      res('r1', '+', 'a1', 1000),
      led('led1', 'a1', 'o1', 'green'),
      res('r2', '+', 'a2', 1000),
      led('led2', 'a2', 'o2', 'green'),
      res('r3', '+', 'a3', 1000),
      led('led3', 'a3', 'o3', 'yellow'),
      res('r4', '+', 'a4', 1000),
      led('led4', 'a4', 'o4', 'red'),
    ],
    steps: [
      {
        id: 'add-knob',
        text: 'Add a **potentiometer**. Its outer legs go to the red and black wires. Its middle leg goes to the column the four comparator inputs share. Press **Run**. With the knob half way, two LEDs light.',
        add: ['knob'],
        check: [
          exists('needs-knob', 'potentiometer'),
          noShort(),
          sameNet(
            'wiper-not-on-inputs',
            pin('potentiometer', 'wiper'),
            pin('quad-comparator', '4'),
          ),
          netVoltage('level-wrong', pin('quad-comparator', '4'), { min: 4, max: 5 }),
          netVoltage('second-led-off', pin('quad-comparator', '1'), { max: 1 }),
          netVoltage('third-led-on', pin('quad-comparator', '14'), { min: 5 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-top-led',
        text: 'Add an **LED** from the last free 1 kΩ resistor to the fourth comparator output. Turn the knob right up: set **Knob position** to 0.95. Press **Run**. All four LEDs light.',
        add: ['led4'],
        check: [
          exists('needs-four-leds', 'led', 4),
          series('top-led-not-on-output', ['resistor', 'led'], PLUS, pin('quad-comparator', '13')),
          netVoltage('top-led-off', pin('quad-comparator', '13'), { max: 1 }),
          current(
            'top-led-off',
            { kind: 'led', settings: { colour: { oneOf: ['red'] } } },
            { min: 0.003 },
          ),
        ],
        play: [{ set: ['knob', 'wiper', 0.95] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-knob': 'Drag a potentiometer from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'wiper-not-on-inputs':
        'The potentiometer’s middle leg must share a column with the four joined comparator inputs.',
      'level-wrong':
        'The knob should give about 4.5 V half way. Check its outer legs go to the red and black wires, and **Knob position** is 0.5.',
      'second-led-off':
        'The second LED should be lit with the knob half way. Check the knob’s legs.',
      'third-led-on':
        'The third LED is lit, but the knob is only half way. Set **Knob position** back to 0.5.',
      'needs-four-leds': 'You need a fourth LED. Drag one from the **Parts** drawer.',
      'top-led-not-on-output':
        'The new LED must make a chain from its 1 kΩ resistor to the fourth comparator output. Its short leg faces the output.',
      'top-led-off':
        'The top LED is dark. Turn the knob right up: set **Knob position** to 0.95, and press **Run**.',
    },
    deeper: {
      ladder:
        'Five 10 kΩ resistors split 9 V into four steps: 1.8, 3.6, 5.4 and 7.2 V. Each comparator lights its LED when the knob is higher than its step. Half way, the knob gives 4.5 V: above the first two steps, below the others. Real level meters use ten or more steps, and some space them out to match how loud things sound.',
    },
  },
];
