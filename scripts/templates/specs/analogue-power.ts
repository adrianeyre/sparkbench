/**
 * Templates for the analogue and power chips (#276) and power modules (#246):
 * each part in a working Circuit.
 */
import type { PartSpec, TemplateSpec } from '../layout';
import { cap, ceramic, ledWithResistor, part, pot, res } from './parts';

/** A function generator lying across two columns, + then −, giving a sine wave. */
const generator = (
  id: string,
  positive: string,
  frequency: number,
  amplitude: number,
): PartSpec => ({
  ...part(
    id,
    'function-generator',
    { positive, negative: '-' },
    {
      waveform: 'sine',
      frequency,
      amplitude,
      offset: 0,
    },
  ),
  rotations: [90, 270],
});

/** The MB102 standing on the rails at the left end of the breadboard. */
export const MB102_HOLES = {
  tp1: 'tp1',
  tp2: 'tp2',
  tn1: 'tn1',
  tn2: 'tn2',
  bn1: 'bn1',
  bn2: 'bn2',
  bp1: 'bp1',
  bp2: 'bp2',
} as const;

/** An 18650 cell lying across two columns, + then −. */
export const cell18650 = (
  id: string,
  positive: string,
  negative: string,
  voltage = 3.7,
): PartSpec => ({
  ...part(id, 'cell-18650', { positive, negative }, { voltage }),
  rotations: [90, 270],
});

export const ANALOGUE_POWER: TemplateSpec[] = [
  {
    id: 'lm317-adjustable-supply',
    topic: 'power-supplies-and-batteries',
    title: 'Adjustable supply with an LM317',
    summary: 'An LM317 chip and two resistors turn a 12 V battery into any lower voltage you like.',
    run: 'Press **Run** and select the LED’s resistor to see the voltage. The LM317 keeps 1.25 V across the 240 Ω resistor. The same current then flows through the pot. Turn the pot up and the output goes up. Select the pot and move **Wiper**.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      part('lm317', 'regulator-lm317', { input: '+', output: 'out', adj: 'adj' }),
      res('r1', 'out', 'adj', 240),
      pot('r2', 'adj', 'adj', '-', 1000),
      ...ledWithResistor('led', 'out', '-', 'green', 470),
    ],
  },
  {
    id: 'negative-regulators',
    topic: 'power-supplies-and-batteries',
    title: 'Negative regulators',
    summary:
      'A 7905 and a 7912 make −5 V and −12 V. Their ground is the battery’s +, so their outputs sit below it.',
    run: 'Press **Run**. Each regulator’s GND is on the + rail and its IN on the − rail, so its OUT sits 5 V or 12 V below the + rail. Both LEDs light from the + rail down to the outputs. Note the legs: GND, IN, OUT, not the order on a 7805.',
    supply: { def: 'dc-supply', settings: { voltage: 15, currentLimit: 1 } },
    parts: [
      part('reg5', 'regulator-7905', { ground: '+', input: '-', output: 'minus5' }),
      part('reg12', 'regulator-7912', { ground: '+', input: '-', output: 'minus12' }),
      ...ledWithResistor('led5', '+', 'minus5', 'yellow', 220),
      ...ledWithResistor('led12', '+', 'minus12', 'red', 680),
    ],
  },
  {
    id: 'lm337-negative-supply',
    topic: 'power-supplies-and-batteries',
    title: 'Negative supply with an LM337',
    summary:
      'An LM337 is an LM317 for negative voltages: two resistors set how far below ground its output sits.',
    run: 'Press **Run**. The + rail is ground here, and the LM337 keeps 1.25 V between ADJ and OUT. With 240 Ω and 720 Ω its output is 5 V below ground, so the LED lights. Its legs are ADJ, IN, OUT.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      part('lm337', 'regulator-lm337', { input: '-', output: 'out', adj: 'adj' }),
      res('r1', 'out', 'adj', 240),
      res('r2', 'adj', '+', 720),
      ...ledWithResistor('led', '+', 'out', 'blue', 330),
    ],
  },
  {
    id: 'mcp1700-from-a-lipo',
    topic: 'power-supplies-and-batteries',
    title: 'Low-dropout regulator',
    summary: 'An MCP1700 makes a steady 3.3 V from a LiPo cell that only gives 3.7 V.',
    run: 'Press **Run** and select the LED’s resistor. The MCP1700 needs only about 0.2 V more at its input than it gives out, so 3.7 V is plenty for 3.3 V. A 7805-style regulator would need about 2 V more.',
    supply: { def: 'lipo-battery' },
    parts: [
      part('ldo', 'regulator-mcp1700', { vin: '+', ground: '-', vout: 'out' }),
      cap('out-cap', 'out', '-', 1e-6),
      ...ledWithResistor('led', 'out', '-', 'green', 220),
    ],
  },
  {
    id: 'tl431-reference',
    topic: 'power-supplies-and-batteries',
    title: 'TL431 voltage reference',
    summary:
      'A TL431 holds its REF pin at 2.5 V. Two equal resistors make it hold its cathode at 5 V instead.',
    run: 'Press **Run** and select the 10 kΩ resistors. The TL431 lets just enough current through its cathode to hold REF at 2.5 V. The two equal resistors double that, so the cathode sits at 5 V. Change the battery: the 5 V stays put.',
    parts: [
      res('feed', '+', 'k', 470),
      part('ref', 'tl431-reference', { cathode: 'k', anode: '-', ref: 'r' }),
      res('upper', 'k', 'r', 10000),
      res('lower', 'r', '-', 10000),
    ],
  },
  {
    id: 'icl7660-negative-volts',
    topic: 'power-supplies-and-batteries',
    title: 'Charge pump inverter',
    summary: 'An ICL7660 and two capacitors turn +5 V into −5 V for an LED.',
    run: 'Press **Run**. The ICL7660 charges the top capacitor from the supply, then flips it across the bottom one, thousands of times a second. Its VOUT ends up about 5 V below the − rail, so the LED from the − rail to VOUT lights.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      part('pump', 'icl7660-inverter', {
        '8': '+',
        '3': '-',
        '2': 'cap-plus',
        '4': 'cap-minus',
        '5': 'vout',
      }),
      cap('pump-cap', 'cap-plus', 'cap-minus', 10e-6),
      cap('out-cap', '-', 'vout', 10e-6),
      ...ledWithResistor('led', '-', 'vout', 'red', 1000),
    ],
  },
  {
    id: 'tp4056-charge-a-cell',
    topic: 'power-supplies-and-batteries',
    title: 'Charge a Li-ion cell',
    summary: 'A TP4056 module charges an 18650 cell from 5 V. Watch its voltage creep up.',
    run: 'Press **Run**. The red light means charging. Select the cell: about 1 A flows into it and its voltage creeps up. A real cell takes hours to fill, so set the cell’s **Capacity** low, such as 20 mAh, to watch it reach 4.2 V, where the module stops and the blue light comes on.',
    supply: { def: 'usb-supply' },
    parts: [
      part('charger', 'tp4056-module', { inp: '+', inn: '-', bp: 'cell', bn: '-' }),
      cell18650('cell', 'cell', '-', 3.6),
    ],
  },
  {
    id: 'mt3608-boost',
    topic: 'power-supplies-and-batteries',
    title: 'Boost converter',
    summary: 'An MT3608 module turns a 3.7 V LiPo cell into 5 V for two LEDs in series.',
    run: 'Press **Run** and select the module: it gives out 5 V. Two red LEDs in series need almost 4 V, more than they could get from the cell on its own. Select the cell: it gives more current than the LEDs take, because a boost converter trades current for voltage.',
    supply: { def: 'lipo-battery' },
    parts: [
      part('boost', 'mt3608-module', { vinp: '+', vinn: '-', voutp: 'out', voutn: '-' }),
      res('led-resistor', 'out', 'led-a', 100),
      part('led1', 'led', { anode: 'led-a', cathode: 'mid' }, { colour: 'red' }),
      part('led2', 'led', { anode: 'mid', cathode: '-' }, { colour: 'red' }),
    ],
  },
  {
    id: 'lm2596-buck',
    topic: 'power-supplies-and-batteries',
    title: 'Buck converter',
    summary: 'An LM2596 module turns 12 V into 5 V while wasting very little power.',
    run: 'Press **Run** and select the module: 5 V out. Compare the current from the battery with the current to the load: the battery gives less than half of it. A plain regulator would take the full current and turn the extra 7 V into heat.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      part('buck', 'lm2596-module', { inp: '+', inn: '-', outp: 'out', outn: '-' }),
      res('load', 'out', '-', 100),
      ...ledWithResistor('led', 'out', '-', 'green', 220),
    ],
  },
  {
    id: 'mb102-two-rails',
    topic: 'power-supplies-and-batteries',
    title: 'Breadboard power module',
    summary:
      'An MB102 module stands on the rails and powers both pairs of them from USB, with a jumper for each side.',
    run: 'Press **Run**: both LEDs light from 5 V. Select the module and set **Bottom rails** to 3.3 V: the LED wired to the bottom rails gets dimmer. Untick **On** to switch everything off.',
    supply: { def: 'mb102-module', holes: MB102_HOLES },
    parts: [
      ...ledWithResistor('led1', '+', '-', 'red', 100),
      ...ledWithResistor('led2', '+', '-', 'green', 100),
    ],
  },
  {
    id: 'pam8403-stereo',
    topic: 'sound-and-music',
    title: 'Stereo amplifier',
    summary:
      'A PAM8403 module drives a speaker from a weak signal, with both speaker wires on outputs.',
    run: 'Press **Run** and turn on sound. The function generator gives a small 440 Hz wave to the left input. The module plays it through the speaker, which sits between L+ and L−. Neither speaker wire goes to ground.',
    supply: { def: 'usb-supply' },
    parts: [
      generator('signal', 'sig', 440, 0.1),
      part('amp', 'pam8403-module', { vcc: '+', gnd: '-', l: 'sig', lp: 'spk-a', ln: 'spk-b' }),
      part('speaker', 'speaker', { positive: 'spk-a', negative: 'spk-b' }),
    ],
  },
  {
    id: 'tda2030-amplifier',
    topic: 'sound-and-music',
    title: 'Power amplifier',
    summary:
      'A TDA2030 is an op-amp strong enough for a speaker. Two resistors set its gain to 11.',
    run: 'Press **Run** and turn on sound. The TDA2030 runs from one 12 V battery, so a divider sets its + input at half the supply and a capacitor joins the speaker. The 22 kΩ and 2.2 kΩ resistors make its gain 1 + 22 / 2.2 = 11.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      generator('signal', 'sig', 440, 0.2),
      cap('in-cap', 'bias', 'sig', 10e-6),
      res('bias-high', '+', 'bias', 10000),
      res('bias-low', 'bias', '-', 10000),
      part('amp', 'tda2030-amplifier', {
        inp: 'bias',
        inm: 'fb',
        vneg: '-',
        out: 'out',
        vpos: '+',
      }),
      res('feedback', 'out', 'fb', 22000),
      res('gain', 'fb', 'fb-cap', 2200),
      cap('gain-cap', 'fb-cap', '-', 22e-6),
      cap('out-cap', 'out', 'spk', 100e-6),
      part('speaker', 'speaker', { positive: 'spk', negative: '-' }),
    ],
  },
  {
    id: 'lm3914-battery-gauge',
    topic: 'leds-and-diodes',
    title: 'LED bar graph',
    summary:
      'An LM3914 lights up to 10 LEDs as a bar: one more for each step of the voltage from a potentiometer.',
    run: 'Press **Run**, select the potentiometer and move **Wiper**. The LM3914 compares its SIG pin with ten steps from 0 V to 1.25 V and lights one more LED for each step. The 1.2 kΩ resistor sets the LED current to about 10 mA, so the LEDs need no resistors.',
    parts: [
      part('driver', 'lm3914-driver', {
        '1': 'l1',
        '2': '-',
        '3': '+',
        '4': '-',
        '5': 'sig',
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
      pot('level', 'ref', 'sig', '-', 10000),
      ...Array.from({ length: 10 }, (_, i) =>
        part(
          `led${i + 1}`,
          'led',
          { anode: '+', cathode: `l${i + 1}` },
          { colour: i < 7 ? 'green' : 'red' },
        ),
      ),
    ],
  },
  {
    id: 'ne567-tone-detector',
    topic: 'sound-and-music',
    title: 'Tone detector',
    summary:
      'An NE567 lights an LED only when it hears a tone near 1 kHz, the frequency its resistor and capacitor set.',
    run: 'Press **Run**: the generator plays 1 kHz and the LED lights. Select the generator and change **Frequency** to 1500 Hz: the LED goes out. The NE567 listens for about 1 / (1.1 × 9.1 kΩ × 100 nF), close to 1 kHz.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      generator('signal', 'tone', 1000, 0.2),
      cap('in-cap', 'in', 'tone', 1e-6),
      part('decoder', 'ne567-decoder', {
        '1': 'out-filter',
        '2': 'loop-filter',
        '3': 'in',
        '4': '+',
        '5': 'timing',
        '6': 'timing-c',
        '7': '-',
        '8': 'out',
      }),
      res('timing-r', 'timing', 'timing-c', 9100),
      ceramic('timing-cap', 'timing-c', '-', 100e-9),
      cap('loop-cap', 'loop-filter', '-', 1e-6),
      cap('out-cap', 'out-filter', '-', 2.2e-6),
      ...ledWithResistor('led', '+', 'out', 'green', 470),
    ],
  },
  {
    id: 'cd4046-vco',
    topic: 'sound-and-music',
    title: 'Voltage-controlled oscillator',
    summary:
      'The VCO in a CD4046 plays a note whose pitch follows the voltage from a potentiometer.',
    run: 'Press **Run** and turn on sound. Select the potentiometer and move **Wiper**: the higher the voltage on VCO IN, the higher the note. R1 and C1 set the highest note.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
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
        '16': '+',
      }),
      ceramic('c1', 'c1a', 'c1b', 100e-9),
      res('r1', 'r1', '-', 10000),
      pot('pitch', '+', 'control', '-', 10000),
      res('speaker-resistor', 'vco', 'spk', 100),
      part('speaker', 'piezo-disc', { positive: 'spk', negative: '-' }),
    ],
  },
  {
    id: 'xr2206-function-generator',
    topic: 'sound-and-music',
    title: 'Function generator chip',
    summary:
      'An XR2206 makes a 1 kHz wave: a sine on one pin and a square on another, set by one resistor and one capacitor.',
    run: 'Press **Run**. Put the **Oscilloscope** on STO (pin 2) to see the sine wave and on SYNCO (pin 11) to see the square wave. The 10 kΩ and 100 nF set the frequency: about 1 / (R × C) = 1 kHz.',
    supply: { def: 'battery', settings: { voltage: 12 } },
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
      ceramic('timing-cap', 'c-a', 'c-b', 100e-9),
      res('timing-r', 'timing', '-', 10000),
      res('amplitude', 'mo', '-', 27000),
      res('shape', 'shape-a', 'shape-b', 200),
      res('sync-pull-up', '+', 'sync', 10000),
      cap('bias-cap', 'bias', '-', 10e-6),
      ...ledWithResistor('led', 'sine', '-', 'green', 1000),
    ],
  },
];
