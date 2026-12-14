/** Missions: analogue and power chips (#276) and power modules (#246). */
import { cell18650, MB102_HOLES } from '../templates/specs/analogue-power';
import { cap, ceramic, led, ledWithResistor, part, pot, res } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import {
  current,
  exists,
  MINUS,
  netVoltage,
  noShort,
  pin,
  PLUS,
  sameNet,
  toggles,
  voltage,
  type MissionSpec,
} from './types';

const ohms = (min: number, max: number) => ({
  kind: 'resistor',
  settings: { resistance: { min, max } },
});
const KEEP_RUNNING = 'Keep the Circuit running a little longer.';
const SHORT = 'The + and − rails are joined directly. Remove the Wire that joins them.';
const LED_LIT = { min: 0.002 };

/** A function generator lying across two columns. */
const generator = (
  id: string,
  positive: string,
  settings: Record<string, number | string>,
): PartSpec => ({
  ...part(id, 'function-generator', { positive, negative: '-' }, settings),
  rotations: [90, 270],
});

export const ANALOGUE_POWER_MISSIONS: MissionSpec[] = [
  {
    id: 'adjustable-bench-supply-lm317',
    topic: 'power-supplies-and-batteries',
    title: 'Adjustable bench supply with an LM317',
    summary:
      'An LM317 and two resistors make any voltage you like from a 12 V battery. Build one and set it to 5 V, then 9 V.',
    complete:
      'You built a bench supply. The LM317 always keeps 1.25 V across the 240 Ω resistor, so about 5 mA flows down through both resistors. A bigger bottom resistor needs more voltage for that same current, so the output goes up.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      part('lm317', 'regulator-lm317', { input: '+', output: 'out', adj: 'adj' }),
      res('r1', 'out', 'adj', 240),
      res('r2', 'adj', '-', 720),
      ...ledWithResistor('led', 'out', '-', 'green', 1000),
    ],
    steps: [
      {
        id: 'add-lm317',
        text: 'The two resistors and the LED are ready. Add the **adjustable regulator (LM317)**. Its legs are ADJ, OUT and IN. IN goes to the + rail, OUT to the 240 Ω resistor and the LED, and ADJ to the middle of the two resistors. Press **Run**.',
        add: ['lm317'],
        check: [
          exists('needs-lm317', 'regulator-lm317'),
          noShort(),
          sameNet('input-not-on-plus', pin('regulator-lm317', 'input'), PLUS),
          sameNet(
            'adj-not-on-resistor',
            pin('regulator-lm317', 'adj'),
            pin('resistor', '2', { resistance: { min: 200, max: 280 } }),
          ),
          netVoltage('not-five-volts', pin('regulator-lm317', 'output'), { min: 4.7, max: 5.4 }),
        ],
        play: [{ run: 0.05 }],
      },
      {
        id: 'turn-it-up',
        text: 'Turn your supply up to 9 V. Select the 720 Ω resistor and set its **Resistance** to 1.5 kΩ. Keep the Circuit running.',
        check: [
          netVoltage('not-nine-volts', pin('regulator-lm317', 'output'), { min: 8.6, max: 9.6 }),
        ],
        play: [{ set: ['r2', 'resistance', 1500] }, { run: 0.05 }],
        tip: 'Select the 720 Ω resistor and set its **Resistance** to 1.5 kΩ.',
      },
    ],
    hints: {
      'needs-lm317': 'Drag an adjustable regulator (LM317) from the **Parts** drawer.',
      'short-circuit': SHORT,
      'input-not-on-plus': 'The LM317’s IN leg (on the right) must go to the + rail.',
      'adj-not-on-resistor':
        'The ADJ leg (on the left) must share a column with the 240 Ω and 720 Ω resistors.',
      'not-five-volts':
        'The output is not near 5 V. Check that OUT goes to the 240 Ω resistor and ADJ to the middle of the two resistors.',
      'not-nine-volts': 'Set the bottom resistor to 1.5 kΩ, so the output rises to about 9 V.',
    },
    deeper: {
      'the-formula':
        'The LM317 holds 1.25 V between OUT and ADJ. That sets the current in R1, and the same current flows on through R2, so\n\n$$ V_out = 1.25 V × (1 + R_2 / R_1) $$\n\nWith 240 Ω and 1.5 kΩ that is about 9.1 V. The input must stay about 2 V above the output, or the output sags.',
    },
  },
  {
    id: 'split-12v-supply',
    topic: 'power-supplies-and-batteries',
    title: 'Split ±12 V supply',
    summary:
      'Op-amps and audio often need +12 V and −12 V. Split a 30 V supply in the middle and regulate each half.',
    complete:
      'You built a split supply. The two 1 kΩ resistors make a middle point: your ground. The 7812 holds +12 V above it and the 7912 holds 12 V below it. Note the 7912’s legs: GND, IN, OUT, not the order of a 7812.',
    supply: { def: 'dc-supply', settings: { voltage: 30, currentLimit: 1 } },
    parts: [
      res('split-top', '+', 'gnd', 1000),
      res('split-bottom', 'gnd', '-', 1000),
      part('pos', 'regulator-7812', { input: '+', ground: 'gnd', output: 'p12' }),
      part('neg', 'regulator-7912', { ground: 'gnd', input: '-', output: 'n12' }),
      ...ledWithResistor('plus-led', 'p12', 'gnd', 'red', 1000),
      ...ledWithResistor('minus-led', 'gnd', 'n12', 'blue', 680),
    ],
    steps: [
      {
        id: 'add-7812',
        text: 'The supply gives 30 V, and the two 1 kΩ resistors split it at a middle point: your ground. Add a **12 V regulator (7812)**: IN to the + rail, GND to the middle point, and OUT to the red LED’s resistor. Press **Run**.',
        add: ['pos'],
        check: [
          exists('needs-7812', 'regulator-7812'),
          noShort(),
          sameNet('7812-input', pin('regulator-7812', 'input'), PLUS),
          current('plus-led-dark', 'led', LED_LIT),
        ],
        play: [{ run: 0.05 }],
      },
      {
        id: 'add-7912',
        text: 'Now the negative half. Add a **−12 V regulator (7912)**. Its legs are GND, IN, OUT. GND goes to the middle point, IN to the − rail, and OUT to the blue LED’s resistor. Press **Run**.',
        add: ['neg'],
        check: [
          exists('needs-7912', 'regulator-7912'),
          sameNet('7912-input', pin('regulator-7912', 'input'), MINUS),
          voltage('minus-not-twelve', ohms(600, 760), { min: 8, max: 9.8 }),
        ],
        play: [{ run: 0.05 }],
      },
    ],
    hints: {
      'needs-7812': 'Drag a 12 V regulator (7812) from the **Parts** drawer.',
      'short-circuit': SHORT,
      '7812-input': 'The 7812’s left leg (IN) must go to the + rail.',
      'plus-led-dark':
        'The red LED does not light. Check the 7812: IN to +, GND to the middle, OUT to the LED’s resistor.',
      'needs-7912': 'Drag a −12 V regulator (7912) from the **Parts** drawer.',
      '7912-input': 'The 7912’s middle leg is IN, and it goes to the − rail.',
      'minus-not-twelve':
        'The blue LED’s side is not 12 V below ground. Check the 7912’s legs: GND, IN, OUT from the left.',
    },
    deeper: {
      'real-supplies':
        'A real split supply often uses a transformer with a centre tap: its middle wire is ground. The two resistors here do the same job for small currents only. A 7912 needs its input at least 2.5 V more negative than −12 V.',
    },
  },
  {
    id: 'negative-five-volts',
    topic: 'power-supplies-and-batteries',
    title: 'Two ways to make −5 V',
    summary:
      'A 7905 makes −5 V on its own. An LM337 makes it with two resistors. Use the + rail as ground and build both.',
    complete:
      'Both regulators give −5 V. The 7905 is fixed. The LM337 can be set to any negative voltage by its two resistors, just like an LM317 for positive voltages. Their legs are in different orders, so always check them.',
    parts: [
      part('fixed', 'regulator-7905', { ground: '+', input: '-', output: 'fixed-out' }),
      ...ledWithResistor('fixed-led', '+', 'fixed-out', 'yellow', 470),
      part('adjustable', 'regulator-lm337', { input: '-', output: 'adj-out', adj: 'adj' }),
      res('r1', 'adj-out', 'adj', 240),
      res('r2', 'adj', '+', 720),
      ...ledWithResistor('adj-led', '+', 'adj-out', 'blue', 470),
    ],
    steps: [
      {
        id: 'add-7905',
        text: 'Here the + rail is ground, so the − rail is 9 V below it. Add a **−5 V regulator (7905)**: GND to the + rail, IN to the − rail, and OUT to the yellow LED’s resistor. Press **Run**.',
        add: ['fixed'],
        check: [
          exists('needs-7905', 'regulator-7905'),
          noShort(),
          sameNet('7905-ground', pin('regulator-7905', 'ground'), PLUS),
          sameNet('7905-input', pin('regulator-7905', 'input'), MINUS),
          netVoltage('7905-not-minus-five', pin('regulator-7905', 'output'), {
            min: 3.6,
            max: 4.4,
          }),
        ],
        play: [{ run: 0.05 }],
      },
      {
        id: 'add-lm337',
        text: 'Now add a **negative adjustable regulator (LM337)**. Its legs are ADJ, IN, OUT. IN goes to the − rail, OUT to the 240 Ω resistor, and ADJ to the middle of the two resistors. Press **Run**.',
        add: ['adjustable'],
        check: [
          exists('needs-lm337', 'regulator-lm337'),
          sameNet('lm337-input', pin('regulator-lm337', 'input'), MINUS),
          netVoltage('lm337-not-minus-five', pin('regulator-lm337', 'output'), {
            min: 3.5,
            max: 4.4,
          }),
        ],
        play: [{ run: 0.05 }],
      },
    ],
    hints: {
      'needs-7905': 'Drag a −5 V regulator (7905) from the **Parts** drawer.',
      'short-circuit': SHORT,
      '7905-ground': 'The 7905’s left leg is GND. It goes to the + rail, which is ground here.',
      '7905-input': 'The 7905’s middle leg is IN. It goes to the − rail.',
      '7905-not-minus-five':
        'Its output is not 5 V below the + rail. Check its legs: GND, IN, OUT.',
      'needs-lm337': 'Drag a negative adjustable regulator (LM337) from the **Parts** drawer.',
      'lm337-input': 'The LM337’s middle leg is IN. It goes to the − rail.',
      'lm337-not-minus-five':
        'Its output is not 5 V below the + rail. Check that OUT goes to the 240 Ω resistor and ADJ to the middle of the two resistors.',
    },
    deeper: {
      'measuring-from-minus':
        'The checks here measure from the − rail. The − rail is 9 V below ground, so −5 V reads as 4 V above it.',
    },
  },
  {
    id: 'vu-meter-lm3914',
    topic: 'leds-and-diodes',
    title: 'VU meter with an LM3914',
    summary:
      'A VU meter shows how loud a sound is. An LM3914 lights a bar of 10 LEDs that grows with the signal.',
    complete:
      'Your VU meter works. The diode and capacitor hold the peak of the wave, and the LM3914 lights one more LED for every 125 mV of it. A louder signal gives a longer bar.',
    parts: [
      generator('signal', 'sig', { waveform: 'sine', frequency: 200, amplitude: 0.7, offset: 0 }),
      part('detector', 'diode', { anode: 'sig', cathode: 'peak' }),
      cap('hold', 'peak', '-', 10e-6),
      res('drain', 'peak', '-', 100000),
      part('driver', 'lm3914-driver', {
        '1': 'l1',
        '2': '-',
        '3': '+',
        '4': '-',
        '5': 'peak',
        '6': 'ref',
        '7': 'ref',
        '8': '-',
        '9': '+',
        '10': 'l10',
        '11': 'l9',
        '12': 'l8',
        '13': 'l7',
        '14': 'l6',
        '15': 'l5',
        '16': 'l4',
        '17': 'l3',
        '18': 'l2',
      }),
      res('set', 'ref', '-', 1200),
      ...Array.from({ length: 10 }, (_, i) =>
        led(`led${i + 1}`, '+', `l${i + 1}`, i < 7 ? 'green' : 'red'),
      ),
    ],
    steps: [
      {
        id: 'add-driver',
        text: 'The generator plays a signal, and the diode and capacitor hold its peak. Add the **bar graph driver (LM3914)**. Pin 5 (SIG) goes to the capacitor, pin 3 to +, pins 2, 4 and 8 to −, and pin 9 to + for a bar. Press **Run**.',
        add: ['driver'],
        check: [
          exists('needs-lm3914', 'lm3914-driver'),
          noShort(),
          sameNet('sig-not-on-peak', pin('lm3914-driver', '5'), pin('capacitor', 'positive')),
          current('first-led-dark', 'led', { min: 0.005 }),
        ],
        play: [{ run: 0.1 }],
      },
      {
        id: 'louder',
        text: 'Make the sound louder. Select the generator and set its **Amplitude** to 2 V. Keep the Circuit running: the bar grows into the red LEDs.',
        check: [
          current(
            'not-louder',
            { kind: 'led', settings: { colour: { oneOf: ['red'] } } },
            { min: 0.005 },
          ),
        ],
        play: [{ set: ['signal', 'amplitude', 2] }, { run: 0.4 }],
        tip: 'Select the function generator and set its **Amplitude** to 2 V.',
      },
    ],
    hints: {
      'needs-lm3914': 'Drag a bar graph driver (LM3914) from the **Parts** drawer.',
      'short-circuit': SHORT,
      'sig-not-on-peak': 'Pin 5 (SIG) must share a column with the capacitor’s + leg.',
      'first-led-dark':
        'No LED lights. Check pin 3 goes to +, pins 2, 4 and 8 to −, and pins 6 and 7 to the 1.2 kΩ resistor.',
      'not-louder':
        'The red LEDs stay dark. Set the generator’s **Amplitude** to 2 V and keep it running.',
    },
    deeper: {
      decibels:
        'A real VU meter uses an LM3915, whose steps are 3 dB apart, so each LED means the sound is about 1.4 times louder. The LM3914’s steps are equal: good for a battery gauge.',
    },
  },
  {
    id: 'run-a-board-from-one-li-ion-cell',
    topic: 'power-supplies-and-batteries',
    title: 'Run a board from one Li-ion cell',
    summary:
      'Charge an 18650 cell from USB with a TP4056, then run a 3.3 V breadboard project from it through an MCP1700.',
    complete:
      'Your board runs from one Li-ion cell. The TP4056 charges it from USB and stops at 4.2 V. The MCP1700 makes a steady 3.3 V from the cell as it runs down from 4.2 V to about 3.4 V.',
    supply: { def: 'usb-supply' },
    parts: [
      part('charger', 'tp4056-module', { inp: '+', inn: '-', bp: 'cell', bn: '-' }),
      cell18650('cell', 'cell', '-', 3.7),
      part('ldo', 'regulator-mcp1700', { vin: 'cell', ground: '-', vout: 'v33' }),
      cap('out-cap', 'v33', '-', 1e-6),
      ...ledWithResistor('led', 'v33', '-', 'green', 220),
    ],
    steps: [
      {
        id: 'add-cell',
        text: 'The TP4056 charger takes 5 V from USB. Add an **18650 Li-ion cell**: + to B+ and − to B−. Press **Run**. The red light means it is charging.',
        add: ['cell'],
        check: [
          exists('needs-cell', 'cell-18650'),
          noShort(),
          sameNet('cell-not-on-charger', pin('cell-18650', 'positive'), pin('tp4056-module', 'bp')),
          current('not-charging', 'cell-18650', { min: 0.5 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-ldo',
        text: 'Now run a 3.3 V project from the cell. Add a **low-dropout regulator (MCP1700)**: VIN to the cell’s +, GND to −, and VOUT to the capacitor and the LED’s resistor. Press **Run**.',
        add: ['ldo'],
        check: [
          exists('needs-mcp1700', 'regulator-mcp1700'),
          sameNet(
            'ldo-not-on-cell',
            pin('regulator-mcp1700', 'vin'),
            pin('cell-18650', 'positive'),
          ),
          netVoltage('not-three-volts', pin('regulator-mcp1700', 'vout'), { min: 3.1, max: 3.45 }),
        ],
        play: [{ run: 0.1 }],
      },
    ],
    hints: {
      'needs-cell': 'Drag an 18650 Li-ion cell from the **Parts** drawer.',
      'short-circuit': SHORT,
      'cell-not-on-charger':
        'The cell’s + must share a column with the wire from the charger’s B+.',
      'not-charging': 'No current flows into the cell. Check its + goes to B+ and its − to B−.',
      'needs-mcp1700': 'Drag a low-dropout regulator (MCP1700) from the **Parts** drawer.',
      'ldo-not-on-cell': 'The MCP1700’s middle leg (VIN) must go to the cell’s +.',
      'not-three-volts': 'The output is not 3.3 V. Check its legs: GND, VIN, VOUT from the left.',
    },
    deeper: {
      'why-ldo':
        'A Li-ion cell gives 4.2 V full and about 3.4 V nearly empty. A 3.3 V regulator that needed 2 V extra would stop working almost at once. The MCP1700 needs only about 0.2 V, so it uses almost all of the cell.',
    },
  },
  {
    id: 'boost-and-buck',
    topic: 'power-supplies-and-batteries',
    title: 'Up and down converters',
    summary:
      'A boost module makes 5 V from a 3.7 V cell, and a buck module makes 5 V from 12 V, both wasting little power.',
    complete:
      'Both converters make 5 V. The MT3608 boosts: it takes more current than it gives. The LM2596 bucks: it gives more current than it takes. Neither turns the difference into heat, as a plain regulator would.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      part('buck', 'lm2596-module', { inp: '+', inn: '-', outp: 'buck-out', outn: '-' }),
      ...ledWithResistor('buck-led', 'buck-out', '-', 'red', 220),
      cell18650('cell', 'cell', '-', 3.7),
      part('boost', 'mt3608-module', { vinp: 'cell', vinn: '-', voutp: 'boost-out', voutn: '-' }),
      ...ledWithResistor('boost-led', 'boost-out', '-', 'green', 220),
    ],
    steps: [
      {
        id: 'add-buck',
        text: 'The buck converter module (LM2596) is on the Bench, joined to the 12 V rails. Add the **red LED** and its 220 Ω resistor from its OUT+ to −. Press **Run**: it makes 5 V from 12 V.',
        add: ['buck-led', 'buck-led-resistor'],
        check: [
          exists('needs-lm2596', 'lm2596-module'),
          noShort(),
          netVoltage('buck-not-five', pin('lm2596-module', 'outp'), { min: 4.7, max: 5.3 }),
          current(
            'buck-led-dark',
            { kind: 'led', settings: { colour: { oneOf: ['red'] } } },
            {
              min: 0.005,
            },
          ),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'add-cell',
        text: 'The boost converter module (MT3608) is on the Bench too. Give it a supply: add an **18650 Li-ion cell** with + to its VIN+ and − to the − rail. Press **Run**: it makes 5 V from 3.7 V and the green LED lights.',
        add: ['cell'],
        check: [
          exists('needs-cell', 'cell-18650'),
          sameNet('boost-not-on-cell', pin('mt3608-module', 'vinp'), pin('cell-18650', 'positive')),
          netVoltage('boost-not-five', pin('mt3608-module', 'voutp'), { min: 4.7, max: 5.3 }),
        ],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-lm2596': 'The buck converter module (LM2596) must stay on the Bench.',
      'short-circuit': SHORT,
      'buck-not-five': 'Its output is not 5 V. Check IN+ goes to + and IN− to −.',
      'buck-led-dark':
        'The red LED does not light. Its resistor goes to OUT+, and the LED’s short leg to −.',
      'needs-cell': 'Drag an 18650 Li-ion cell from the **Parts** drawer.',
      'boost-not-on-cell': 'The cell’s + must go to the MT3608’s VIN+.',
      'boost-not-five':
        'Its output is not 5 V. Check VIN+ goes to the cell’s + and the cell’s − to the − rail.',
    },
    deeper: {
      'power-in-power-out':
        'A converter cannot make power. Power is volts times amps, so\n\n$$ V_in × I_in ≈ V_out × I_out / efficiency $$\n\nThe boost module gives more volts, so it must take more amps from the cell.',
    },
  },
  {
    id: 'power-a-breadboard-mb102',
    topic: 'power-supplies-and-batteries',
    title: 'Power a breadboard from USB',
    summary:
      'An MB102 module stands on the rails and powers them from USB. A jumper on each side picks 5 V or 3.3 V.',
    complete:
      'Your breadboard runs from the MB102. Each side has its own jumper, so one side can run 5 V parts and the other 3.3 V parts. The switch turns everything off at once.',
    supply: { def: 'mb102-module', holes: MB102_HOLES },
    parts: [...ledWithResistor('led', '+', '-', 'green', 220)],
    steps: [
      {
        id: 'run-it',
        text: 'The MB102 module is on the left end of the rails, and an LED is ready. Press **Run**: the LED lights from 5 V.',
        check: [exists('needs-mb102', 'mb102-module'), current('led-dark', 'led', { min: 0.01 })],
        play: [{ run: 0.05 }],
        tip: 'Press **Run**.',
      },
      {
        id: 'three-volts',
        text: 'Select the module and set both **Top rails** and **Bottom rails** to 3.3 V. Keep the Circuit running: the LED gets dimmer.',
        check: [current('still-five-volts', 'led', { max: 0.007, min: 0.002 })],
        play: [
          { set: ['supply', 'topRail', '3.3V'] },
          { set: ['supply', 'bottomRail', '3.3V'] },
          { run: 0.05 },
        ],
        tip: 'Select the MB102 module and set **Top rails** and **Bottom rails** to 3.3 V.',
      },
    ],
    hints: {
      'needs-mb102':
        'Drag a breadboard power module (MB102) from the **Parts** drawer onto the rails.',
      'led-dark': 'The LED does not light. Check the module’s **On** box is ticked.',
      'still-five-volts': 'Set both of the module’s rail jumpers to 3.3 V.',
    },
    deeper: {
      inside:
        'Inside the MB102 are two small regulators, like an AMS1117: one makes 5 V from the barrel jack, the other 3.3 V from the 5 V. From USB, the 5 V comes straight from the USB socket.',
    },
  },
  {
    id: 'loud-speakers',
    topic: 'sound-and-music',
    title: 'Two speaker amplifiers',
    summary:
      'A PAM8403 module and a TDA2030 chip both drive speakers, in different ways. Build both from a 5 V and a 12 V supply.',
    complete:
      'Both amplifiers play the note. The PAM8403 drives both ends of its speaker, so neither speaker wire goes to ground. The TDA2030 is like a strong op-amp: its two resistors set the gain, and a capacitor joins its speaker.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      generator('signal', 'sig', { waveform: 'sine', frequency: 440, amplitude: 0.1, offset: 0 }),
      part('pam', 'pam8403-module', { vcc: 'five', gnd: '-', l: 'sig', lp: 'pam-a', ln: 'pam-b' }),
      part('five-volts', 'regulator-7805', { input: '+', ground: '-', output: 'five' }),
      part('pam-speaker', 'speaker', { positive: 'pam-a', negative: 'pam-b' }),
      cap('in-cap', 'bias', 'sig', 10e-6),
      res('bias-high', '+', 'bias', 10000),
      res('bias-low', 'bias', '-', 10000),
      part('tda', 'tda2030-amplifier', {
        inp: 'bias',
        inm: 'fb',
        vneg: '-',
        out: 'tda-out',
        vpos: '+',
      }),
      res('feedback', 'tda-out', 'fb', 22000),
      res('gain', 'fb', 'fb-cap', 2200),
      cap('gain-cap', 'fb-cap', '-', 22e-6),
      cap('out-cap', 'tda-out', 'tda-spk', 100e-6),
      part('tda-speaker', 'speaker-4ohm', { positive: 'tda-spk', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-pam-speaker',
        text: 'A 7805 makes 5 V for the stereo amplifier module (PAM8403) on the Bench, and the generator feeds its L input. Add a **speaker** between L+ and L−: neither wire goes to ground. Press **Run** and turn on sound.',
        add: ['pam-speaker'],
        check: [
          exists('needs-pam8403', 'pam8403-module'),
          noShort(),
          sameNet('pam-not-on-five', pin('pam8403-module', 'vcc'), pin('regulator-7805', 'output')),
          sameNet('speaker-not-on-pam', pin('speaker', 'positive'), pin('pam8403-module', 'lp')),
          toggles(
            { keepRunning: 'keep-running', neverOn: 'pam-silent', neverOff: 'pam-stuck' },
            (band, reason, window) => current(reason, 'speaker', band, { window }),
            0.02,
            0.1,
            0.1,
          ),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'add-tda2030',
        text: 'Now add the **power amplifier (TDA2030)**. +IN goes to the middle of the two 10 kΩ resistors, −IN to the 22 kΩ resistor, OUT to the 100 µF capacitor, +VS to + and −VS to −. Its 4 Ω speaker is ready. Press **Run**.',
        add: ['tda'],
        check: [
          exists('needs-tda2030', 'tda2030-amplifier'),
          sameNet(
            'tda-not-on-bias',
            pin('tda2030-amplifier', 'inp'),
            pin('resistor', '2', { resistance: { min: 9000, max: 11000 } }),
          ),
          toggles(
            { keepRunning: 'keep-running', neverOn: 'tda-silent', neverOff: 'tda-stuck' },
            (band, reason, window) => current(reason, 'speaker-4ohm', band, { window }),
            0.03,
            0.1,
            0.1,
          ),
        ],
        play: [{ run: 0.8 }],
      },
    ],
    hints: {
      'needs-pam8403': 'The stereo amplifier module (PAM8403) must stay on the Bench.',
      'speaker-not-on-pam': 'The speaker’s + must go to the module’s L+, and its − to L−.',
      'short-circuit': SHORT,
      'pam-not-on-five': 'The module’s +5V pin must go to the 7805’s OUT, not straight to 12 V.',
      'keep-running': KEEP_RUNNING,
      'pam-silent':
        'The speaker gets no current. Check L goes to the generator and the speaker sits between L+ and L−.',
      'pam-stuck': 'The speaker current never changes. Check that L gets the generator’s signal.',
      'needs-tda2030': 'Drag a power amplifier (TDA2030) from the **Parts** drawer.',
      'tda-not-on-bias':
        'The TDA2030’s +IN (left leg) must go to the middle of the two 10 kΩ resistors.',
      'tda-silent':
        'Its speaker stays quiet. Check OUT goes to the 100 µF capacitor and the supply legs to + and −.',
      'tda-stuck':
        'Its speaker voltage never changes. Check +IN gets the signal through the 10 µF capacitor.',
    },
    deeper: {
      bridge:
        'The PAM8403 swings both speaker wires in opposite ways. That doubles the voltage across the speaker, so it gets four times the power from the same 5 V. The TDA2030 drives one wire, so it needs a capacitor to keep the steady half-supply voltage out of the speaker.',
    },
  },
  {
    id: 'tones-and-oscillators',
    topic: 'sound-and-music',
    title: 'Make a tone and hear it',
    summary:
      'An XR2206 makes a 1 kHz tone, an NE567 lights an LED when it hears it, and a CD4046 makes a tone you can tune.',
    complete:
      'Your chips talk in tones. The XR2206 sets its pitch with one resistor and one capacitor. The NE567 only lights its LED for a tone near the one its own resistor and capacitor pick. The CD4046’s VCO changes pitch with a voltage.',
    supply: { def: 'battery', settings: { voltage: 9 } },
    parts: [
      part('gen', 'xr2206-generator', {
        '2': 'sine',
        '3': 'mo',
        '4': '+',
        '5': 'c-a',
        '6': 'c-b',
        '7': 'timing',
        '10': 'bias',
        '11': 'sync',
        '12': '-',
        '13': 'shape-a',
        '14': 'shape-b',
      }),
      ceramic('gen-cap', 'c-a', 'c-b', 100e-9),
      res('gen-r', 'timing', '-', 10000),
      res('amplitude', 'mo', '-', 10000),
      res('shape', 'shape-a', 'shape-b', 200),
      res('sync-pull-up', '+', 'sync', 4700),
      cap('bias-cap', 'bias', '-', 10e-6),
      cap('link', 'sine', 'in', 1e-6),
      part('decoder', 'ne567-decoder', {
        '1': 'out-filter',
        '2': 'loop-filter',
        '3': 'in',
        '4': 'five',
        '5': 'tim',
        '6': 'tim-c',
        '7': '-',
        '8': 'det',
      }),
      part('five-volts', 'regulator-7805', { input: '+', ground: '-', output: 'five' }),
      res('tim-r', 'tim', 'tim-c', 9100),
      ceramic('tim-cap', 'tim-c', '-', 100e-9),
      cap('loop-cap', 'loop-filter', '-', 1e-6),
      cap('out-cap', 'out-filter', '-', 2.2e-6),
      ...ledWithResistor('det-led', 'five', 'det', 'red', 470),
      part('pll', 'cd4046-pll', {
        '3': 'vco',
        '4': 'vco',
        '5': '-',
        '6': 'c1a',
        '7': 'c1b',
        '8': '-',
        '9': 'control',
        '11': 'r1',
        '14': '-',
        '16': 'five',
      }),
      ceramic('vco-cap', 'c1a', 'c1b', 100e-9),
      res('vco-r', 'r1', '-', 10000),
      pot('pitch', 'five', 'control', '-', 10000),
      res('piezo-resistor', 'vco', 'piezo-a', 100),
      part('piezo', 'piezo-disc', { positive: 'piezo-a', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-xr2206',
        text: 'Add the **function generator chip (XR2206)**, and a 100 nF capacitor across its pins 5 and 6. Pin 7 goes to the 10 kΩ resistor: together they set 1 kHz. Pin 4 goes to + and pin 12 to −. Press **Run**.',
        add: ['gen', 'gen-cap'],
        check: [
          exists('needs-xr2206', 'xr2206-generator'),
          noShort(),
          sameNet(
            'xr-timing',
            pin('xr2206-generator', '7'),
            pin('resistor', '1', { resistance: { min: 9000, max: 11000 } }),
          ),
          toggles(
            { keepRunning: 'keep-running', neverOn: 'xr-silent', neverOff: 'xr-stuck' },
            (band, reason, window) => current(reason, ohms(4000, 5500), band, { window }),
            0.0005,
            0.0015,
            0.02,
          ),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'add-ne567',
        text: 'Add the **tone decoder (NE567)**. Pin 3 takes the tone through the 1 µF capacitor, pin 4 goes to 5 V and pin 7 to −. Add an **LED** from the 470 Ω resistor to pin 8. The chip’s 9.1 kΩ and 100 nF listen for about 1 kHz. Press **Run**: the LED lights.',
        add: ['decoder', 'det-led'],
        check: [
          exists('needs-ne567', 'ne567-decoder'),
          sameNet(
            'ne567-input',
            pin('ne567-decoder', '3'),
            pin('capacitor', 'negative', { capacitance: { min: 0.5e-6, max: 1.5e-6 } }),
          ),
          current('ne567-dark', { kind: 'led' }, { min: 0.002 }, { settle: 0.1 }),
        ],
        play: [{ run: 0.8 }],
      },
      {
        id: 'add-cd4046',
        text: 'Last, add the **phase-locked loop (CD4046)**, and a 100 nF capacitor across its pins 6 and 7. Its VCO plays through the piezo. Pin 16 goes to 5 V, pin 8 to −, pin 9 to the potentiometer, and pin 4 to the piezo’s resistor. Press **Run**.',
        add: ['pll', 'vco-cap'],
        check: [
          exists('needs-cd4046', 'cd4046-pll'),
          sameNet('vco-control', pin('cd4046-pll', '9'), pin('potentiometer', 'wiper')),
          toggles(
            { keepRunning: 'keep-running', neverOn: 'vco-silent', neverOff: 'vco-stuck' },
            (band, reason, window) => netVoltage(reason, pin('cd4046-pll', '4'), band, { window }),
            0.5,
            4.5,
            0.02,
          ),
        ],
        play: [{ run: 1 }],
      },
    ],
    hints: {
      'needs-xr2206': 'Drag a function generator chip (XR2206) from the **Parts** drawer.',
      'short-circuit': SHORT,
      'xr-timing': 'Pin 7 must share a column with the 10 kΩ timing resistor.',
      'keep-running': KEEP_RUNNING,
      'xr-silent':
        'The square wave on pin 11 never pulls low. Check pin 4 goes to + and pin 12 to −.',
      'xr-stuck': 'Pin 11 stays low. Check the 100 nF capacitor joins pins 5 and 6.',
      'needs-ne567': 'Drag a tone decoder (NE567) from the **Parts** drawer.',
      'ne567-input': 'Pin 3 must share a column with the 1 µF capacitor that carries the tone.',
      'ne567-dark':
        'The LED stays dark. Check pin 5 and 6 get the 9.1 kΩ resistor and 100 nF capacitor, and pin 8 goes to the LED.',
      'needs-cd4046': 'Drag a phase-locked loop (CD4046) from the **Parts** drawer.',
      'vco-control': 'Pin 9 (VCO IN) must share a column with the potentiometer’s middle leg.',
      'vco-silent': 'Pin 4 never goes high. Check pin 16 goes to 5 V and pin 8 to −.',
      'vco-stuck': 'Pin 4 never changes. Check the 100 nF capacitor joins pins 6 and 7.',
    },
    deeper: {
      'phase-locked-loop':
        'Join the CD4046’s VCO output back to its comparator input, and feed a signal into its other input. The comparator then nudges the VCO until the two match: the loop has locked. An NE567 has a loop like this inside.',
    },
  },
  {
    id: 'references-and-inverters',
    topic: 'power-supplies-and-batteries',
    title: 'A steady 2.5 V and a negative 5 V',
    summary:
      'A TL431 makes a reference voltage that stays put. An ICL7660 makes a negative supply from a positive one.',
    complete:
      'The TL431 holds 2.5 V however the supply changes, so you can measure other voltages against it. The ICL7660 pumps charge between two capacitors to make −5 V from +5 V.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      res('feed', '+', 'k', 470),
      part('ref', 'tl431-reference', { cathode: 'k', anode: '-', ref: 'k' }),
      part('pump', 'icl7660-inverter', {
        '8': '+',
        '3': '-',
        '2': 'cap-plus',
        '4': 'cap-minus',
        '5': 'vout',
      }),
      cap('pump-cap', 'cap-plus', 'cap-minus', 100e-6),
      cap('out-cap', '-', 'vout', 100e-6),
      ...ledWithResistor('led', '-', 'vout', 'red', 1000),
    ],
    steps: [
      {
        id: 'add-tl431',
        text: 'Add the **adjustable shunt reference (TL431)**. Its legs are REF, A and K. Join REF and K to the 470 Ω resistor, and A to −. Press **Run**.',
        add: ['ref'],
        check: [
          exists('needs-tl431', 'tl431-reference'),
          noShort(),
          sameNet('tl431-anode', pin('tl431-reference', 'anode'), MINUS),
          netVoltage('not-two-and-a-half', pin('tl431-reference', 'cathode'), {
            min: 2.4,
            max: 2.6,
          }),
        ],
        play: [{ run: 0.02 }],
      },
      {
        id: 'add-icl7660',
        text: 'Add the **voltage inverter (ICL7660)**. Pin 8 goes to +, pin 3 to −, and pin 5 to the 100 µF capacitor and the LED. Add a second 100 µF capacitor from pin 2 (+) to pin 4. Press **Run**: the LED lights from −5 V.',
        add: ['pump', 'pump-cap'],
        check: [
          exists('needs-icl7660', 'icl7660-inverter'),
          sameNet('icl-power', pin('icl7660-inverter', '8'), PLUS),
          current('led-dark', { kind: 'led' }, { min: 0.002 }),
        ],
        play: [{ run: 0.05 }],
      },
    ],
    hints: {
      'needs-tl431': 'Drag an adjustable shunt reference (TL431) from the **Parts** drawer.',
      'short-circuit': SHORT,
      'tl431-anode': 'The TL431’s middle leg (A) must go to the − rail.',
      'not-two-and-a-half':
        'The cathode is not at 2.5 V. Join REF (left) and K (right) together, to the 470 Ω resistor.',
      'needs-icl7660': 'Drag a voltage inverter (ICL7660) from the **Parts** drawer.',
      'icl-power': 'Pin 8 (V+) must go to the + rail.',
      'led-dark':
        'The LED stays dark. Check pins 2 and 4 hold the first capacitor and pin 5 goes to the LED.',
    },
    deeper: {
      'a-reference':
        'A battery’s voltage falls as it runs down, but the TL431 still holds 2.5 V. With two resistors from K to REF and REF to A it can hold any voltage from 2.5 V to 36 V:\n\n$$ V = 2.5 V × (1 + R_1 / R_2) $$',
    },
  },
];
