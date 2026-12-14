/** Backfill Missions: #292 Logic and digital (ADR-0099). */
import {
  astable555,
  button,
  cap,
  hex,
  led,
  NOR_GATE_PINS,
  part,
  quadGate,
  res,
  toggle,
} from '../../templates/specs/parts';
import type { FamilyId } from '../../../src/model/families';
import type { PartSpec } from '../../templates/layout';
import {
  current,
  exists,
  fam,
  MINUS,
  noShort,
  pin,
  sameNet,
  sel,
  toggles,
  type Action,
  type MissionSpec,
} from '../types';

const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;

const SHORT = {
  'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
};

const ledOn = (reason: string, window = 0.3) => current(reason, 'led', { min: 0.002 }, { window });

/** One LED (optionally of one colour) that flashes on and off over `window` seconds. */
const ledBlinks = (window: number, colour?: string) =>
  toggles(
    { keepRunning: 'keep-running', neverOn: 'never-on', neverOff: 'never-off' },
    (band, reason, w) =>
      current(reason, colour ? sel('led', { colour: { oneOf: [colour] } }) : 'led', band, {
        window: w,
      }),
    0.0005,
    0.002,
    window,
  );

/** An input from + through a button, held low by a 10 kΩ resistor. */
const pressInput = (id: string, net: string): PartSpec[] => [
  button(id, '+', net),
  res(`${net}-pull-down`, net, '-', 10000),
];

const press = (...names: string[]): Action[] =>
  names.map((n) => ({ stimulus: [n, 'pressed', true] }));

/** Settings for a Step's added LED and its resistor. */
const setLed = (colour: string, ohms = 330, resistor = 'led-resistor', led = 'led'): Action[] => [
  { set: [resistor, 'resistance', ohms] },
  { set: [led, 'colour', colour] },
];

interface GateMission {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly complete: string;
  readonly family: FamilyId;
  /** The reference chip and where its inputs and output go. */
  readonly chip: PartSpec;
  readonly chipWords: string;
  /** Which buttons are held when the LED should be on (none: just Run). */
  readonly held: readonly ('a' | 'b')[];
  readonly lightWords: string;
  readonly deeper: Record<string, string>;
}

/** A two-button gate Mission: the learner adds the gate chip, then the LED. */
const twoButtonGate = (g: GateMission): MissionSpec => ({
  id: g.id,
  topic: 'logic-and-digital',
  title: g.title,
  summary: g.summary,
  complete: g.complete,
  supply: FIVE_VOLTS,
  parts: [
    g.chip,
    ...pressInput('button-a', 'a'),
    ...pressInput('button-b', 'b'),
    res('led-resistor', 'y', 'led-a', 330),
    led('led', 'led-a', '-', 'green'),
  ],
  steps: [
    {
      id: 'add-chip',
      text: g.chipWords,
      add: ['chip'],
      check: [exists('needs-gate', fam(g.family)), noShort()],
    },
    {
      id: 'add-led',
      text: g.lightWords,
      add: ['led-resistor', 'led'],
      check: [exists('needs-led', 'led'), ledOn('led-off-when-it-should-be-on')],
      play: [...setLed('green'), ...press(...g.held.map((h) => `button-${h}`)), { run: 0.6 }],
    },
  ],
  hints: {
    ...SHORT,
    'needs-gate': 'Drag the gate chip from the **Parts** drawer to the middle gap of the board.',
    'needs-led': 'Drag an LED from the **Parts** drawer.',
    'led-off-when-it-should-be-on':
      'The LED is off. Check that the chip has power, that it sits where the Ghost hint shows, and that the LED faces the right way.',
  },
  deeper: g.deeper,
});

/** The 74HC10/11/27 gate 1: Pins 1, 2, 13 in, 12 out. */
const threeInput = (def: string): PartSpec =>
  part('chip', def, { '14': '+', '7': '-', '1': 'a', '2': 'b', '13': 'c', '12': 'y' });

/** The 74HC20/21 gate 1: Pins 1, 2, 4, 5 in, 6 out. */
const fourInput = (def: string): PartSpec =>
  part('chip', def, { '14': '+', '7': '-', '1': 'k1', '2': 'k2', '4': 'k3', '5': 'k4', '6': 'y' });

export const LOGIC: MissionSpec[] = [
  twoButtonGate({
    id: 'pick-an-and-gate',
    title: 'Pick an AND gate',
    summary: 'Any AND chip lights an LED only when you hold both buttons.',
    complete:
      'The AND chip checked both buttons. Hold only one and the LED stays dark. The 74HCT08, the 74LS08 and the CD4081 all do this same job, so any of them would have worked.',
    family: 'and-gates',
    chip: quadGate('chip', 'and-gate-74hct08', [['a', 'b', 'y']]),
    chipWords:
      'Two **push buttons** and their 10 kΩ resistors are ready. Add an **AND gate** chip across the middle gap, by the buttons. Any AND chip will do: a 74HCT08, a 74LS08 or a CD4081.',
    held: ['a', 'b'],
    lightWords:
      'Add a 330 Ω **resistor** and a green **LED** from the chip’s output to the − side. Press **Run** and hold both buttons with **Press and hold**. The LED lights.',
    deeper: {
      'many-chips':
        'The same job comes in several chips. The **74HCT08** and **74LS08** are 74-series chips from two different families. The **CD4081** is a 4000-series chip. They need slightly different supply voltages and give a slightly different high level, but each has four AND gates inside.',
    },
  }),
  twoButtonGate({
    id: 'pick-an-or-gate',
    title: 'Pick an OR gate',
    summary: 'Any OR chip lights an LED when you hold either button.',
    complete:
      'The OR chip lights the LED when either button is held. A doorbell with two doors works this way. The 74HCT32, the 74LS32 and the CD4071 all give the same answers.',
    family: 'or-gates',
    chip: quadGate('chip', 'or-gate-74hct32', [['a', 'b', 'y']]),
    chipWords:
      'Two **push buttons** and their 10 kΩ resistors are ready. Add an **OR gate** chip across the middle gap, by the buttons. Any OR chip will do: a 74HCT32, a 74LS32 or a CD4071.',
    held: ['a'],
    lightWords:
      'Add a 330 Ω **resistor** and a green **LED** from the chip’s output to the − side. Press **Run** and hold just the first button. The LED lights.',
    deeper: {
      'truth-table':
        'OR is high when any input is high:\n\n- A low, B low: low\n- A high, B low: high\n- A low, B high: high\n- A high, B high: high',
    },
  }),
  twoButtonGate({
    id: 'pick-a-nand-gate',
    title: 'Pick a NAND gate',
    summary: 'Any NAND chip keeps an LED lit, until you hold both buttons.',
    complete:
      'NAND means “not AND”. It is the opposite of AND: the LED is lit unless both buttons are held. The 74HCT00, the 74LS00 and the CD4011 all work the same way.',
    family: 'nand-gates',
    chip: quadGate('chip', 'nand-gate-74hct00', [['a', 'b', 'y']]),
    chipWords:
      'Two **push buttons** and their 10 kΩ resistors are ready. Add a **NAND gate** chip across the middle gap, by the buttons. Any NAND chip will do: a 74HCT00, a 74LS00 or a CD4011.',
    held: [],
    lightWords:
      'Add a 330 Ω **resistor** and a green **LED** from the chip’s output to the − side. Press **Run**. With no button held, the LED is lit. Hold both buttons and it goes out.',
    deeper: {
      universal:
        'A NAND gate can build every other gate. Join both inputs of one and you have a NOT gate. Put a NOT after a NAND and you have an AND. That is why chip makers love it.',
    },
  }),
  twoButtonGate({
    id: 'pick-a-nor-gate',
    title: 'Pick a NOR gate',
    summary: 'Any NOR chip keeps an LED lit, until you hold either button.',
    complete:
      'NOR means “not OR”. The LED is lit only when no button is held. The 74HCT02 and the CD4001 both do this, even though their Pins are in different places.',
    family: 'nor-gates',
    chip: quadGate('chip', 'nor-gate-74hct02', [['a', 'b', 'y']], NOR_GATE_PINS),
    chipWords:
      'Two **push buttons** and their 10 kΩ resistors are ready. Add a **NOR gate** chip across the middle gap, by the buttons. Any NOR chip will do: a 74HCT02 or a CD4001.',
    held: [],
    lightWords:
      'Add a 330 Ω **resistor** and a green **LED** from the chip’s output to the − side. Press **Run**. With no button held, the LED is lit. Hold either button and it goes out.',
    deeper: {
      pins: 'The 74HCT02 has its output first, on Pin 1. The CD4001 has its inputs first, on Pins 1 and 2. Always read the data sheet for the chip in your hand. Do not trust that all gates share one layout.',
    },
  }),
  twoButtonGate({
    id: 'pick-an-xor-gate',
    title: 'Pick an XOR gate',
    summary: 'Any XOR chip lights an LED when the two buttons are different.',
    complete:
      'XOR means “exclusive OR”. The LED lights when exactly one button is held. If both are held, or neither, it stays dark. The 74HCT86 and the CD4070 both work this way.',
    family: 'xor-gates',
    chip: quadGate('chip', 'xor-gate-74hct86', [['a', 'b', 'y']]),
    chipWords:
      'Two **push buttons** and their 10 kΩ resistors are ready. Add an **XOR gate** chip across the middle gap, by the buttons. Any XOR chip will do: a 74HCT86 or a CD4070.',
    held: ['a'],
    lightWords:
      'Add a 330 Ω **resistor** and a green **LED** from the chip’s output to the − side. Press **Run** and hold just the first button. The LED lights.',
    deeper: {
      'checking-bits':
        'XOR tells you when two bits differ. Computers use it to add bits and to check that two numbers match: if every XOR output is low, the numbers are the same.',
    },
  }),
  {
    id: 'pick-a-not-gate',
    topic: 'logic-and-digital',
    title: 'Pick a NOT gate',
    summary: 'Any NOT chip lights an LED until you hold the button.',
    complete:
      'A NOT gate flips its input. With the button up the input is low, so the output is high and the LED lights. The 74HCT04, the 74LS04 and the CD4069 all do this, six times each.',
    supply: FIVE_VOLTS,
    parts: [
      hex('chip', 'not-gate-74hct04', [['a', 'y']]),
      ...pressInput('button', 'a'),
      res('led-resistor', 'y', 'led-a', 330),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'A **push button** and its 10 kΩ resistor are ready. Add a **NOT gate** chip across the middle gap, by the button. Any NOT chip will do: a 74HCT04, a 74LS04 or a CD4069.',
        add: ['chip'],
        check: [exists('needs-gate', fam('not-gates')), noShort()],
      },
      {
        id: 'add-led',
        text: 'Add a 330 Ω **resistor** and a red **LED** from the chip’s output to the − side. Press **Run**. The button is up, so the LED is lit. Hold the button and it goes out.',
        add: ['led-resistor', 'led'],
        check: [exists('needs-led', 'led'), ledOn('led-off-when-it-should-be-on')],
        play: [...setLed('red'), { run: 0.6 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-gate':
        'Drag the NOT gate chip from the **Parts** drawer to the middle gap of the board.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'led-off-when-it-should-be-on':
        'The LED is off. Check that the chip has power, that it sits where the Ghost hint shows, and that the LED faces the right way.',
    },
    deeper: {
      six: 'A hex inverter chip holds six NOT gates. We only use the first one here. The other five sit idle with their inputs unconnected.',
    },
  },
  {
    id: 'pick-a-schmitt-inverter',
    topic: 'logic-and-digital',
    title: 'Pick a Schmitt inverter',
    summary: 'Any Schmitt inverter, a resistor and a capacitor make a steady flasher.',
    complete:
      'The Schmitt inverter makes a clock. The capacitor charges through the resistor until the gate flips, then empties through it until the gate flips back. The 74HCT14, the 74LS14 and the CD40106 all do this.',
    supply: FIVE_VOLTS,
    parts: [
      hex('chip', 'schmitt-inverter-74hct14', [['cap', 'out']]),
      res('feedback', 'out', 'cap', 47000),
      cap('timing-cap', 'cap', '-', 10e-6),
      res('led-resistor', 'out', 'led-a', 330),
      led('led', 'led-a', '-', 'yellow'),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'A yellow **LED** is ready on the output of the gate. Add a **Schmitt inverter** chip across the middle gap, by the LED. Any one will do: a 74HCT14, a 74LS14 or a CD40106.',
        add: ['chip'],
        check: [exists('needs-gate', fam('schmitt-inverters')), noShort()],
      },
      {
        id: 'add-timing',
        text: 'Add a 47 kΩ **resistor** from the gate’s output back to its input. Then add a 10 µF **capacitor** from the input to the − side, with its + leg on the input. Press **Run** and watch the LED flash.',
        add: ['feedback', 'timing-cap'],
        check: [
          exists('needs-resistor', 'resistor', 2),
          exists('needs-capacitor', 'capacitor'),
          sameNet(
            'cap-not-on-input',
            pin('capacitor', 'positive'),
            pin(fam('schmitt-inverters'), '1'),
          ),
          sameNet('cap-minus', pin('capacitor', 'negative'), MINUS),
          ledBlinks(1.5),
        ],
        play: [
          { set: ['feedback', 'resistance', 47000] },
          { set: ['timing-cap', 'capacitance', 10e-6] },
          { run: 2.5 },
        ],
      },
    ],
    hints: {
      ...SHORT,
      'needs-gate': 'Drag the Schmitt inverter chip from the **Parts** drawer to the middle gap.',
      'needs-resistor': 'Drag a resistor from the **Parts** drawer.',
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer.',
      'cap-not-on-input': 'The capacitor’s + leg must join the gate’s input (Pin 1).',
      'cap-minus': 'The capacitor’s − leg must join the − side.',
      'keep-running': 'Keep it running for a couple of seconds so you can see it flash.',
      'never-on':
        'The LED has not come on. Check which way round it is, and that the chip has power.',
      'never-off':
        'The LED stays on. Is the capacitor set to 10 µF and the resistor to 47 kΩ, and does the resistor join the output to the input?',
    },
    deeper: {
      hysteresis:
        'Each Schmitt gate has two switching levels, with a gap between them. That gap stops the output chattering. It is what lets one gate, one resistor and one capacitor make a clean beat. Bigger values give a slower flash.',
    },
  },
  {
    id: 'pick-a-schmitt-nand',
    topic: 'logic-and-digital',
    title: 'Pick a Schmitt NAND',
    summary: 'A Schmitt NAND flasher that only runs while its switch is on.',
    complete:
      'The switch is the gate’s enable. With it on, the NAND acts as an inverter and the flasher runs. With it off, the output stays high and the LED stays dark. The 74HC132 and the CD4093 both work this way.',
    supply: FIVE_VOLTS,
    parts: [
      quadGate('chip', 'schmitt-nand-74hc132', [['enable', 'cap', 'y']]),
      toggle('enable-switch', '+', 'enable', true),
      res('enable-pull-down', 'enable', '-', 10000),
      res('feedback', 'y', 'cap', 47000),
      cap('timing-cap', 'cap', '-', 10e-6),
      res('led-resistor', '+', 'led-a', 330),
      led('led', 'led-a', 'y', 'blue'),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'A **toggle switch** and its 10 kΩ resistor are ready. Add a **Schmitt NAND gate** chip across the middle gap, by the switch. Either will do: a 74HC132 or a CD4093.',
        add: ['chip'],
        check: [exists('needs-gate', fam('schmitt-nand-gates')), noShort()],
      },
      {
        id: 'add-timing',
        text: 'Add a 47 kΩ **resistor** from the gate’s output to its second input. Add a 10 µF **capacitor** from that input to the − side, + leg on the input. Add a blue **LED** and a 330 Ω **resistor** from the + side to the output. Select the switch and tick **Switch on**. Press **Run**.',
        add: ['feedback', 'timing-cap', 'led-resistor', 'led'],
        check: [
          exists('needs-resistor', 'resistor', 3),
          exists('needs-capacitor', 'capacitor'),
          exists('needs-led', 'led'),
          ledBlinks(1.5),
        ],
        play: [
          ...setLed('blue'),
          { set: ['enable-switch', 'on', true] },
          { set: ['feedback', 'resistance', 47000] },
          { set: ['timing-cap', 'capacitance', 10e-6] },
          { run: 2.5 },
        ],
      },
    ],
    hints: {
      ...SHORT,
      'needs-gate': 'Drag the Schmitt NAND chip from the **Parts** drawer to the middle gap.',
      'needs-resistor': 'Drag the resistors from the **Parts** drawer.',
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'keep-running': 'Keep it running for a couple of seconds so you can see it flash.',
      'never-on':
        'The LED has not come on. Is the switch ticked **Switch on**, and does the LED face the right way?',
      'never-off':
        'The LED stays on. Check that the resistor and capacitor are set to 47 kΩ and 10 µF.',
    },
    deeper: {
      enable:
        'A NAND gate with one input held high acts as a NOT gate. With that input low, the output is stuck high. So the second input is an **enable**: it lets the clock run, or stops it.',
    },
  },
  {
    id: 'pick-a-three-input-gate',
    topic: 'logic-and-digital',
    title: 'Pick a three-input gate',
    summary: 'A three-input AND lights an LED only when all three buttons are held.',
    complete:
      'The 3-input AND needs all three buttons. Hold only two and the LED stays dark. The 74HC10 (NAND) and 74HC27 (NOR) have three inputs too, but they answer differently.',
    supply: FIVE_VOLTS,
    parts: [
      threeInput('and3-gate-74hc11'),
      ...pressInput('button-a', 'a'),
      ...pressInput('button-b', 'b'),
      ...pressInput('button-c', 'c'),
      res('led-resistor', 'y', 'led-a', 330),
      led('led', 'led-a', '-', 'green'),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'Three **push buttons** and their 10 kΩ resistors are ready. Add a three-input gate chip across the middle gap. This Mission uses the AND one, the 74HC11. The 74HC10 and 74HC27 sit in the same group.',
        add: ['chip'],
        check: [exists('needs-gate', fam('three-input-gates')), noShort()],
      },
      {
        id: 'add-led',
        text: 'Add a 330 Ω **resistor** and a green **LED** from the chip’s output to the − side. Press **Run** and hold all three buttons. The LED lights.',
        add: ['led-resistor', 'led'],
        check: [exists('needs-led', 'led'), ledOn('led-off-when-it-should-be-on')],
        play: [...setLed('green'), ...press('button-a', 'button-b', 'button-c'), { run: 0.6 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-gate': 'Drag the 3-input gate chip from the **Parts** drawer to the middle gap.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'led-off-when-it-should-be-on':
        'The LED is off. Hold all three buttons, and check that the chip is the AND one (74HC11).',
    },
    deeper: {
      wider:
        'A gate with more inputs just asks more questions. The 3-input NAND is low only when all three are high. The 3-input NOR is high only when all three are low.',
    },
  },
  {
    id: 'pick-a-four-input-gate',
    topic: 'logic-and-digital',
    title: 'Pick a four-input gate',
    summary: 'A four-input AND lights an LED only when all four switches are on.',
    complete:
      'The 4-input AND needs all four switches on. Four-input gates come as AND, NAND, OR and NOR, in the 74HC and the CD4000 series.',
    supply: FIVE_VOLTS,
    parts: [
      fourInput('and4-gate-74hc21'),
      part(
        'switches',
        'dip-switch',
        { '1': '+', '2': '+', '3': '+', '4': '+', '8': 'k1', '7': 'k2', '6': 'k3', '5': 'k4' },
        { on1: true, on2: true, on3: true, on4: true },
      ),
      ...['k1', 'k2', 'k3', 'k4'].map((k) => res(`${k}-pull-down`, k, '-', 10000)),
      res('led-resistor', 'y', 'led-a', 330),
      led('led', 'led-a', '-', 'green'),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'A **DIP switch** with four switches is ready, all on. Add a four-input gate chip across the middle gap. This Mission uses the AND one, the 74HC21. The CD4082 is the same gate in the 4000 series.',
        add: ['chip'],
        check: [exists('needs-gate', fam('four-input-gates')), noShort()],
      },
      {
        id: 'add-led',
        text: 'Add a 330 Ω **resistor** and a green **LED** from the chip’s output to the − side. Press **Run**. All four inputs are high, so the LED lights.',
        add: ['led-resistor', 'led'],
        check: [exists('needs-led', 'led'), ledOn('led-off-when-it-should-be-on')],
        play: [...setLed('green'), { run: 0.6 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-gate': 'Drag the 4-input gate chip from the **Parts** drawer to the middle gap.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'led-off-when-it-should-be-on':
        'The LED is off. Check that all four switches are on, and that the chip is the AND one (74HC21).',
    },
    deeper: {
      unused:
        'A 4-input gate has no spare inputs: all four must be set. On a real chip, an input left unconnected can pick up noise. Always hold every input high or low.',
    },
  },
  {
    id: 'pick-a-hex-buffer',
    topic: 'logic-and-digital',
    title: 'Pick a hex buffer',
    summary: 'A hex buffer turns a light sensor’s voltage into a clean high or low.',
    complete:
      'The buffer turned a soft voltage from the light sensor into a firm high or low. In daylight the LED is lit. The CD4050 and the 74HC4050 both copy the input to the output, six times over.',
    supply: FIVE_VOLTS,
    parts: [
      part('ldr', 'ldr', { '1': '+', '2': 'sense' }),
      res('bottom', 'sense', '-', 10000),
      part('chip', 'hex-buffer-74hc4050', { '1': '+', '8': '-', '3': 'sense', '2': 'day' }),
      res('led-resistor', 'day', 'led-a', 330),
      led('led', 'led-a', '-', 'yellow'),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'A light sensor (**LDR**) and a 10 kΩ resistor make a voltage that changes with the light. Add a **hex buffer** chip across the middle gap, by the sensor. Either will do: a CD4050 or a 74HC4050.',
        add: ['chip'],
        check: [exists('needs-gate', fam('hex-buffers')), noShort()],
      },
      {
        id: 'add-led',
        text: 'Add a 330 Ω **resistor** and a yellow **LED** from the chip’s output to the − side. Press **Run**. It is bright, so the LED lights.',
        add: ['led-resistor', 'led'],
        check: [exists('needs-led', 'led'), ledOn('led-off-when-it-should-be-on')],
        play: [...setLed('yellow'), { run: 0.6 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-gate': 'Drag the hex buffer chip from the **Parts** drawer to the middle gap.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'led-off-when-it-should-be-on':
        'The LED is off. Check that the chip has power and that the LED faces the right way.',
    },
    deeper: {
      buffer:
        'A buffer does not flip its input, like a NOT gate. It copies it, but with a strong, clean output. Select the LDR and lower its **Light level**: once the voltage drops below the buffer’s switching level, the LED snaps off.',
    },
  },
  {
    id: 'pick-a-d-flip-flop',
    topic: 'logic-and-digital',
    title: 'Pick a D flip-flop',
    summary:
      'A D flip-flop copies a switch only when you press the clock button, then remembers it.',
    complete:
      'The D flip-flop stored one bit. The switch said what to save, and the clock button said when. The 74HCT74 and the 74LS74 each hold two of these.',
    supply: FIVE_VOLTS,
    parts: [
      part('chip', 'd-flip-flop-74hct74', {
        '14': '+',
        '7': '-',
        '2': 'data',
        '3': 'clock',
        '5': 'q',
      }),
      toggle('data-switch', '+', 'data', true),
      res('data-pull-down', 'data', '-', 10000),
      ...pressInput('clock-button', 'clock'),
      res('led-resistor', 'q', 'led-a', 330),
      led('led', 'led-a', '-', 'green'),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'A **toggle switch** (on) and a **push button** are ready. Add a **D flip-flop** chip across the middle gap, by them. Any one will do: a 74HCT74 or a 74LS74, or the 74HC74.',
        add: ['chip'],
        check: [exists('needs-chip', fam('d-flip-flops')), noShort()],
      },
      {
        id: 'add-led',
        text: 'Add a 330 Ω **resistor** and a green **LED** from the Q output to the − side. Press **Run**. Tap the button with **Press and hold** and let go. The LED lights and stays lit.',
        add: ['led-resistor', 'led'],
        check: [exists('needs-led', 'led'), ledOn('bit-not-stored', 0.4)],
        play: [
          ...setLed('green'),
          { run: 0.2 },
          { stimulus: ['clock-button', 'pressed', true] },
          { run: 0.2 },
          { stimulus: ['clock-button', 'pressed', false] },
          { run: 0.6 },
        ],
      },
    ],
    hints: {
      ...SHORT,
      'needs-chip': 'Drag the D flip-flop chip from the **Parts** drawer to the middle gap.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'bit-not-stored':
        'The LED is off. Is the data switch on? Tap the clock button once and let go.',
    },
    deeper: {
      edge: 'A D flip-flop copies D to Q only at the instant the clock rises. At all other times it ignores D. That is how it keeps a bit.',
    },
  },
  {
    id: 'pick-a-jk-flip-flop',
    topic: 'logic-and-digital',
    title: 'Pick a JK flip-flop',
    summary: 'With J and K held high, a JK flip-flop flips on every clock edge.',
    complete:
      'Each tap flipped the LED: on, then off, then on again. With J and K both high the JK flip-flop toggles. The 74HCT112 and the 74LS112 each hold two of these.',
    supply: FIVE_VOLTS,
    parts: [
      part('chip', 'jk-flip-flop-74hct112', {
        '16': '+',
        '8': '-',
        '1': 'clock',
        '2': '+',
        '3': '+',
        '5': 'q',
      }),
      ...pressInput('clock-button', 'clock'),
      res('led-resistor', 'q', 'led-a', 330),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'A **push button** is ready to act as the clock. Add a **JK flip-flop** chip across the middle gap, by it. Any one will do: a 74HCT112 or a 74LS112.',
        add: ['chip'],
        check: [exists('needs-chip', fam('jk-flip-flops')), noShort()],
      },
      {
        id: 'add-led',
        text: 'Add a 330 Ω **resistor** and a red **LED** from the Q output to the − side. Press **Run**. Tap the button once with **Press and hold**. The LED lights. Tap again and it goes out.',
        add: ['led-resistor', 'led'],
        check: [exists('needs-led', 'led'), ledOn('did-not-toggle', 0.4)],
        play: [
          ...setLed('red'),
          { run: 0.2 },
          { stimulus: ['clock-button', 'pressed', true] },
          { run: 0.2 },
          { stimulus: ['clock-button', 'pressed', false] },
          { run: 0.6 },
        ],
      },
    ],
    hints: {
      ...SHORT,
      'needs-chip': 'Drag the JK flip-flop chip from the **Parts** drawer to the middle gap.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'did-not-toggle':
        'The LED is off. Tap the clock button once and let go. This chip flips when the clock falls, as you let go.',
    },
    deeper: {
      toggle:
        'A JK flip-flop has two control inputs. J=1, K=0 sets Q high. J=0, K=1 sets it low. J=1, K=1 **toggles** it. This chip reacts when the clock falls from high to low.',
    },
  },
  {
    id: 'pick-a-counter',
    topic: 'logic-and-digital',
    title: 'Pick a binary counter',
    summary: 'A binary counter counts the beats of a clock and shows the count on four LEDs.',
    complete:
      'The counter added one on every beat. The four LEDs show the count in binary, 1, 2, 4 and 8. The 74HC393, the 74HCT393 and the 74LS393 all count the same way.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('clock', 'clk', 1000, 15000, 22e-6),
      part('chip', 'counter-74hct393', {
        '14': '+',
        '7': '-',
        '1': 'clk',
        '2': '-',
        '3': 'q0',
        '4': 'q1',
        '5': 'q2',
        '6': 'q3',
      }),
      res('bit1-resistor', 'q0', 'bit1-a', 330),
      led('bit1', 'bit1-a', '-', 'green'),
      res('bit2-resistor', 'q1', 'bit2-a', 330),
      led('bit2', 'bit2-a', '-', 'yellow'),
      res('bit4-resistor', 'q2', 'bit4-a', 330),
      led('bit4', 'bit4-a', '-', 'red'),
      res('bit8-resistor', 'q3', 'bit8-a', 330),
      led('bit8', 'bit8-a', '-', 'blue'),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'A 555 timer makes a slow clock, about two beats a second. Add a **binary counter** chip across the middle gap, by it. Any one will do: a 74HC393, a 74HCT393 or a 74LS393.',
        add: ['chip'],
        check: [exists('needs-chip', fam('binary-counters')), noShort()],
      },
      {
        id: 'add-leds',
        text: 'Add the four **LEDs**, each with its 330 Ω **resistor**, from the counter’s four outputs to the − side. Press **Run**. The green LED, the lowest bit, flashes on every beat. The others flash slower.',
        add: [
          'bit1-resistor',
          'bit1',
          'bit2-resistor',
          'bit2',
          'bit4-resistor',
          'bit4',
          'bit8-resistor',
          'bit8',
        ],
        check: [exists('needs-leds', 'led', 4), ledBlinks(3, 'green'), ledBlinks(3, 'yellow')],
        play: [
          ...setLed('green', 330, 'bit1-resistor', 'bit1'),
          ...setLed('yellow', 330, 'bit2-resistor', 'bit2'),
          ...setLed('red', 330, 'bit4-resistor', 'bit4'),
          ...setLed('blue', 330, 'bit8-resistor', 'bit8'),
          { run: 4 },
        ],
      },
    ],
    hints: {
      ...SHORT,
      'needs-chip': 'Drag the counter chip from the **Parts** drawer to the middle gap.',
      'needs-leds': 'Drag four LEDs from the **Parts** drawer.',
      'keep-running': 'Keep it running for a few seconds to see the LEDs flash.',
      'never-on': 'An LED has not come on. Check which way round each LED is.',
      'never-off': 'An LED stays on. Check that each one joins its own counter output.',
    },
    deeper: {
      binary:
        'Each output flips at half the speed of the one before. Read the LEDs as 1, 2, 4 and 8 and the pattern counts from 0 to 15, then starts again.',
    },
  },
  {
    id: 'pick-an-optocoupler',
    topic: 'logic-and-digital',
    title: 'Pick an optocoupler',
    summary: 'An optocoupler passes a signal by light, so the two sides have no wire between them.',
    complete:
      'The button lit a tiny LED inside the chip. Its light turned on a transistor on the other side, which lit your LED. The TLP521, LTV817, 4N25 and 4N35 all do this. The 4N25 and 4N35 have six Pins, so check where the output Pins are.',
    supply: FIVE_VOLTS,
    parts: [
      button('button', '+', 'press'),
      res('input-resistor', 'press', 'opto-a', 1000),
      part('chip', 'tlp521-optocoupler', { '1': 'opto-a', '2': '-', '4': 'out', '3': '-' }),
      res('led-resistor', '+', 'led-a', 1000),
      led('led', 'led-a', 'out', 'green'),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'A **push button** and a 1 kΩ resistor are ready on the input side. Add an **optocoupler** chip across the middle gap, by them. Any one will do: a TLP521, an LTV817, a 4N25 or a 4N35.',
        add: ['chip'],
        check: [exists('needs-chip', fam('optocouplers')), noShort()],
      },
      {
        id: 'add-led',
        text: 'Add a 1 kΩ **resistor** and a green **LED** from the + side to the chip’s output. Press **Run** and hold the button with **Press and hold**. The LED lights.',
        add: ['led-resistor', 'led'],
        check: [exists('needs-led', 'led'), ledOn('led-off-when-pressed', 0.3)],
        play: [...setLed('green', 1000), ...press('button'), { run: 0.6 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-chip': 'Drag the optocoupler chip from the **Parts** drawer to the middle gap.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'led-off-when-pressed':
        'The LED is off. Hold the button, and check that the LED’s short leg joins the chip’s output Pin.',
    },
    deeper: {
      isolation:
        'The two sides of an optocoupler are **isolated**: only light crosses the gap. That keeps a noisy or high-voltage side from harming a delicate one. The 4N35 passes more current than the 4N25, for the same input current.',
    },
  },
];
