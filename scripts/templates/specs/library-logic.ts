/**
 * Templates for the parts library (ADR-0059): 74HC, 74HCT, 74LS and CD4000
 * logic, including 3- and 4-input gates, buffers, flip-flops and counters,
 * plus the sound parts.
 */
import type { PartSpec, TemplateSpec } from '../layout';
import {
  astable555,
  button,
  cap,
  CD40_GATE_PINS,
  ceramic,
  hex,
  ledWithResistor,
  npn,
  NOR_GATE_PINS,
  part,
  quadGate,
  res,
  toggle,
} from './parts';

const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;
const NINE_VOLTS = { def: 'battery', settings: { voltage: 9 } } as const;
const topic = 'logic-and-digital';

/** An input from + through a button (or switch), held low by a 10 kΩ resistor. */
const pressInput = (id: string, net: string, kind: 'button' | 'toggle' = 'button'): PartSpec[] => [
  kind === 'button' ? button(id, '+', net) : toggle(id, '+', net),
  res(`${net}-pull-down`, net, '-', 10000),
];

/** A 555-style astable clock for any timer definition. */
const clock = (id: string, def: string, out: string, r2: number, c: number): PartSpec[] =>
  astable555(id, out, 1000, r2, c).map((p) => (p.id === id ? { ...p, def } : p));

/** A 4-way DIP switch feeding k1–k4 from +, each held low by a resistor. */
const fourSwitches = (): PartSpec[] => [
  part(
    'switches',
    'dip-switch',
    { '1': '+', '2': '+', '3': '+', '4': '+', '8': 'k1', '7': 'k2', '6': 'k3', '5': 'k4' },
    { on1: true, on2: true, on3: true, on4: false },
  ),
  ...['k1', 'k2', 'k3', 'k4'].map((k) => res(`${k}-pull-down`, k, '-', 10000)),
];

/** Two 4-input gates on k1–k4: a 74HC20/21 (pins 1, 2, 4, 5 → 6) or a CD40 (2–5 → 1). */
const fourInput = (id: string, def: string, cmos: boolean, out: string) =>
  part(
    id,
    def,
    cmos
      ? { '14': '+', '7': '-', '2': 'k1', '3': 'k2', '4': 'k3', '5': 'k4', '1': out }
      : { '14': '+', '7': '-', '1': 'k1', '2': 'k2', '4': 'k3', '5': 'k4', '6': out },
  );

/** A 3-input gate chip (74HC10/11/27) using its first gate: Pins 1, 2, 13 → 12. */
const threeInput = (id: string, def: string, a: string, b: string, c: string, y: string) =>
  part(id, def, { '14': '+', '7': '-', '1': a, '2': b, '13': c, '12': y });

const fourKeysRun =
  'Press **Run**: switches 1 to 3 are on, so the AND output is low and the NAND output high. Select the DIP switch and tick **Switch 4 on**: now all four inputs are high, and the two LEDs swap.';

export const LIBRARY_LOGIC: TemplateSpec[] = [
  {
    id: 'half-adder',
    topic,
    title: 'Half adder',
    summary:
      'An XOR gate and an AND gate add two 1-bit numbers: the sum LED and the carry LED give the answer in binary.',
    run: 'Press **Run** and hold one button: 1 + 0 = 1, so the sum LED lights. Hold both: 1 + 1 = 2, which is 10 in binary, so only the carry LED lights.',
    supply: FIVE_VOLTS,
    parts: [
      quadGate('xor', 'xor-gate', [['a', 'b', 'sum']]),
      quadGate('and', 'and-gate-74hct08', [['a', 'b', 'carry']]),
      ...pressInput('button-a', 'a'),
      ...pressInput('button-b', 'b'),
      ...ledWithResistor('sum-led', 'sum', '-', 'green', 330),
      ...ledWithResistor('carry-led', 'carry', '-', 'red', 330),
    ],
  },
  {
    id: 'full-adder',
    topic,
    title: 'Full adder',
    summary:
      'Two XOR gates, two AND gates and an OR gate add three bits, the way a computer adds numbers.',
    run: 'Press **Run** and tick **Switch on** on any of the three switches. One on: the sum LED lights. Two on: only the carry LED. All three: both, because 1 + 1 + 1 = 11 in binary.',
    supply: FIVE_VOLTS,
    parts: [
      quadGate('xor', 'xor-gate-74hct86', [
        ['a', 'b', 'ab'],
        ['ab', 'c', 'sum'],
      ]),
      quadGate('and', 'and-gate-74ls08', [
        ['a', 'b', 'g1'],
        ['ab', 'c', 'g2'],
      ]),
      quadGate('or', 'or-gate-74ls32', [['g1', 'g2', 'carry']]),
      ...pressInput('switch-a', 'a', 'toggle'),
      ...pressInput('switch-b', 'b', 'toggle'),
      ...pressInput('switch-c', 'c', 'toggle'),
      ...ledWithResistor('sum-led', 'sum', '-', 'green', 330),
      ...ledWithResistor('carry-led', 'carry', '-', 'red', 330),
    ],
  },
  {
    id: 'nand-latch',
    topic,
    title: 'NAND latch',
    summary:
      'Two NAND gates feed each other to remember one bit; their inputs are active-low, so the buttons pull them to −.',
    run: 'Press **Run**. Tap the left button (set): the LED lights and stays lit. Tap the right button (reset): it goes out and stays out. The capacitor holds reset low for a moment at switch-on, so it starts off.',
    supply: FIVE_VOLTS,
    parts: [
      quadGate('nand', 'nand-gate', [
        ['set', 'q-bar', 'q'],
        ['reset', 'q', 'q-bar'],
      ]),
      res('set-pull-up', '+', 'set', 10000),
      button('set-button', 'set', '-'),
      res('reset-pull-up', '+', 'reset', 10000),
      button('reset-button', 'reset', '-'),
      cap('power-on-reset', 'reset', '-', 1e-6),
      ...ledWithResistor('led', 'q', '-', 'red', 330),
    ],
  },
  {
    id: 'nand-does-it-all',
    topic,
    title: 'NAND does it all',
    summary: 'Three NAND gates on one chip make an OR gate; two on another make an AND gate.',
    run: 'Press **Run** and try the two buttons. The OR LED lights if either is held; the AND LED only if both are. Each chip holds nothing but NAND gates, wired in new ways.',
    supply: FIVE_VOLTS,
    parts: [
      quadGate('nand-or', 'nand-gate-74hct00', [
        ['a', 'a', 'not-a'],
        ['b', 'b', 'not-b'],
        ['not-a', 'not-b', 'or'],
      ]),
      quadGate('nand-and', 'nand-gate-74ls00', [
        ['a', 'b', 'nand'],
        ['nand', 'nand', 'and'],
      ]),
      ...pressInput('button-a', 'a'),
      ...pressInput('button-b', 'b'),
      ...ledWithResistor('or-led', 'or', '-', 'green', 330),
      ...ledWithResistor('and-led', 'and', '-', 'red', 330),
    ],
  },
  {
    id: 'gated-flasher',
    topic,
    title: 'Gated flasher',
    summary:
      'A Schmitt NAND gate makes a flasher that only runs while its other input is switched high.',
    run: 'Press **Run**: the LED is off. Select the switch and tick **Switch on**: the gate starts to flip and the LED flashes. Switch off and it stops.',
    supply: FIVE_VOLTS,
    parts: [
      quadGate('nand', 'schmitt-nand-74hc132', [['enable', 'cap', 'y']]),
      ...pressInput('switch', 'enable', 'toggle'),
      res('feedback', 'y', 'cap', 47000),
      cap('timing-cap', 'cap', '-', 10e-6),
      ...ledWithResistor('led', '+', 'y', 'blue', 330),
    ],
  },
  {
    id: 'gated-beeper',
    topic,
    title: 'Gated beeper',
    summary:
      'A CD4093 Schmitt NAND oscillates about a thousand times a second while a button is held, sounding a small buzzer.',
    run: 'Press **Run**, then hold the button: the gate oscillates and the buzzer sounds. Select the buzzer to see its note. Change the 10 kΩ resistor to change the pitch.',
    supply: FIVE_VOLTS,
    parts: [
      quadGate('nand', 'schmitt-nand-cd4093', [['enable', 'cap', 'y']], CD40_GATE_PINS),
      ...pressInput('button', 'enable'),
      res('feedback', 'y', 'cap', 10000),
      ceramic('timing-cap', 'cap', '-', 100e-9),
      part('buzzer', 'mini-piezo-buzzer', { positive: 'y', negative: '-' }),
    ],
  },
  {
    id: 'nor-latch',
    topic,
    title: 'NOR latch',
    summary: 'Two 74HCT02 NOR gates make a set–reset latch that remembers the last button pressed.',
    run: 'Press **Run**. Tap the left button (set): the LED lights and stays lit. Tap the right button (reset): it goes out. The capacitor gives reset a pulse at switch-on.',
    supply: FIVE_VOLTS,
    parts: [
      quadGate(
        'nor',
        'nor-gate-74hct02',
        [
          ['reset', 'q-bar', 'q'],
          ['set', 'q', 'q-bar'],
        ],
        NOR_GATE_PINS,
      ),
      ...pressInput('set-button', 'set'),
      ...pressInput('reset-button', 'reset'),
      cap('power-on-reset', '+', 'reset', 1e-6),
      ...ledWithResistor('led', 'q', '-', 'red', 330),
    ],
  },
  {
    id: 'two-door-bell',
    topic,
    title: 'Two-door bell',
    summary: 'A 74HCT32 OR gate lights the bell light when someone presses either door’s button.',
    run: 'Press **Run** and hold either button: the LED lights. Hold both and it is still lit. That is OR: one input or the other, or both.',
    supply: FIVE_VOLTS,
    parts: [
      quadGate('or', 'or-gate-74hct32', [['front', 'back', 'ring']]),
      ...pressInput('front-button', 'front'),
      ...pressInput('back-button', 'back'),
      ...ledWithResistor('led', 'ring', '-', 'yellow', 330),
    ],
  },
  {
    id: 'inverters-and-buffer',
    topic,
    title: 'Inverters and a buffer',
    summary:
      'One switch drives a NOT gate, a second NOT gate after it, and a buffer: two inverts make no change.',
    run: 'Press **Run**: the switch is off, so only the first NOT LED is lit. Tick **Switch on**: it goes out and the other two light. The buffer copies its input, just like two NOT gates in a row.',
    supply: FIVE_VOLTS,
    parts: [
      hex('not-hct', 'not-gate-74hct04', [['in', 'not1']]),
      hex('not-ls', 'not-gate-74ls04', [['not1', 'not2']]),
      part('buffer', 'hex-buffer-74hc4050', { '1': '+', '8': '-', '3': 'in', '2': 'copy' }),
      ...pressInput('switch', 'in', 'toggle'),
      ...ledWithResistor('not1-led', 'not1', '-', 'red', 330),
      ...ledWithResistor('not2-led', 'not2', '-', 'green', 330),
      ...ledWithResistor('copy-led', 'copy', '-', 'blue', 330),
    ],
  },
  {
    id: 'daylight-detector',
    topic,
    title: 'Daylight detector',
    summary:
      'A CD4050 buffer turns a light sensor’s voltage into a clean high or low that lights an LED in daylight.',
    run: 'Press **Run**: it is bright, so the LED is lit. Select the LDR and lower **Light level**: once the voltage falls past the buffer’s switching level, the LED snaps off.',
    supply: FIVE_VOLTS,
    parts: [
      part('ldr', 'ldr', { '1': '+', '2': 'sense' }),
      res('bottom', 'sense', '-', 10000),
      part('buffer', 'hex-buffer-cd4050', { '1': '+', '8': '-', '3': 'sense', '2': 'day' }),
      ...ledWithResistor('led', 'day', '-', 'yellow', 330),
    ],
  },
  {
    id: 'schmitt-flasher-trio',
    topic,
    title: 'Schmitt flasher trio',
    summary:
      'Three Schmitt inverter chips (74HCT14, 74LS14 and CD40106) each make a flasher with a different capacitor.',
    run: 'Press **Run**: the three LEDs flash at three speeds. The bigger the capacitor, the slower its LED flashes. Change one capacitor’s **Capacitance** to change its speed.',
    supply: FIVE_VOLTS,
    parts: [
      hex('hct', 'schmitt-inverter-74hct14', [['c1', 'o1']]),
      res('r1', 'o1', 'c1', 47000),
      cap('cap1', 'c1', '-', 4.7e-6),
      ...ledWithResistor('led1', 'o1', '-', 'red', 330),
      hex('ls', 'schmitt-inverter-74ls14', [['c2', 'o2']]),
      res('r2', 'o2', 'c2', 47000),
      cap('cap2', 'c2', '-', 10e-6),
      ...ledWithResistor('led2', 'o2', '-', 'yellow', 330),
      hex('cmos', 'schmitt-inverter-cd40106', [['c3', 'o3']]),
      res('r3', 'o3', 'c3', 47000),
      cap('cap3', 'c3', '-', 22e-6),
      ...ledWithResistor('led3', 'o3', '-', 'green', 330),
    ],
  },
  {
    id: 'alternating-inverters',
    topic,
    title: 'Alternating inverters',
    summary:
      'One CD4069 inverter makes a clock; a second turns it upside down, so two LEDs take turns.',
    run: 'Press **Run**: the red and green LEDs flash in turn. When the first inverter’s output is high, the second one’s is low, and the other way round.',
    supply: FIVE_VOLTS,
    parts: [
      hex('inverters', 'cd4069-not', [
        ['cap', 'out'],
        ['out', 'out2'],
      ]),
      res('feedback', 'out', 'cap', 47000),
      cap('timing-cap', 'cap', '-', 10e-6),
      ...ledWithResistor('red', 'out', '-', 'red', 330),
      ...ledWithResistor('green', 'out2', '-', 'green', 330),
    ],
  },
  {
    id: 'divide-by-four',
    topic,
    title: 'Divide by four',
    summary:
      'Two D flip-flops, each wired to toggle, halve a 555 clock twice: four ticks make one flash.',
    run: 'Press **Run**. The yellow LED shows the clock. The first flip-flop’s LED flashes at half that speed, and the second’s at a quarter.',
    supply: FIVE_VOLTS,
    parts: [
      ...clock('clock', 'timer-tlc555', 'clk', 15000, 22e-6),
      part('ff1', 'd-flip-flop-74hct74', {
        '14': '+',
        '7': '-',
        '3': 'clk',
        '2': 'q1-bar',
        '6': 'q1-bar',
        '5': 'q1',
      }),
      part('ff2', 'd-flip-flop-74ls74', {
        '14': '+',
        '7': '-',
        '3': 'q1',
        '2': 'q2-bar',
        '6': 'q2-bar',
        '5': 'q2',
      }),
      ...ledWithResistor('clock-led', 'clk', '-', 'yellow', 330),
      ...ledWithResistor('half-led', 'q1', '-', 'green', 330),
      ...ledWithResistor('quarter-led', 'q2', '-', 'red', 330),
    ],
  },
  {
    id: 'jk-divider',
    topic,
    title: 'JK divider',
    summary:
      'Two JK flip-flops with J and K held high toggle on each falling clock edge, counting in binary.',
    run: 'Press **Run** and read the green and red LEDs as 1 and 2: they count 0, 1, 2, 3 and start again. Each flip-flop flips when the signal before it falls.',
    supply: FIVE_VOLTS,
    parts: [
      ...clock('clock', 'timer-lmc555', 'clk', 15000, 22e-6),
      part('jk1', 'jk-flip-flop-74hct112', {
        '16': '+',
        '8': '-',
        '1': 'clk',
        '2': '+',
        '3': '+',
        '5': 'q1',
      }),
      part('jk2', 'jk-flip-flop-74ls112', {
        '16': '+',
        '8': '-',
        '1': 'q1',
        '2': '+',
        '3': '+',
        '5': 'q2',
      }),
      ...ledWithResistor('one-led', 'q1', '-', 'green', 330),
      ...ledWithResistor('two-led', 'q2', '-', 'red', 330),
    ],
  },
  {
    id: 'six-bit-counter',
    topic,
    title: 'Six-bit counter',
    summary:
      'A 74HCT393 counts a 555 clock in binary; its last bit clocks a 74LS393, which carries on counting.',
    run: 'Press **Run** and read the LEDs from the right as 1, 2, 4, 8, 16 and 32. Every time the first chip passes 15, the second chip counts one more.',
    supply: FIVE_VOLTS,
    parts: [
      ...clock('clock', 'timer-555', 'clk', 4700, 10e-6),
      part('low', 'counter-74hct393', {
        '14': '+',
        '7': '-',
        '1': 'clk',
        '2': '-',
        '3': 'q0',
        '4': 'q1',
        '5': 'q2',
        '6': 'q3',
      }),
      part('high', 'counter-74ls393', {
        '14': '+',
        '7': '-',
        '1': 'q3',
        '2': '-',
        '3': 'q4',
        '4': 'q5',
      }),
      ...ledWithResistor('bit1', 'q0', '-', 'red', 330),
      ...ledWithResistor('bit2', 'q1', '-', 'red', 330),
      ...ledWithResistor('bit4', 'q2', '-', 'red', 330),
      ...ledWithResistor('bit8', 'q3', '-', 'red', 330),
      ...ledWithResistor('bit16', 'q4', '-', 'green', 330),
      ...ledWithResistor('bit32', 'q5', '-', 'green', 330),
    ],
  },
  {
    id: 'three-input-gates',
    topic,
    title: 'Three-input gates',
    summary: 'A 3-input AND and a 3-input NAND watch the same three buttons.',
    run: 'Press **Run**: the NAND LED is lit. Hold all three buttons at once (select each and tick **Press and hold**): the AND LED lights and the NAND LED goes out. Any two are not enough.',
    supply: FIVE_VOLTS,
    parts: [
      threeInput('and3', 'and3-gate-74hc11', 'a', 'b', 'c', 'and'),
      threeInput('nand3', 'nand3-gate-74hc10', 'a', 'b', 'c', 'nand'),
      ...pressInput('button-a', 'a'),
      ...pressInput('button-b', 'b'),
      ...pressInput('button-c', 'c'),
      ...ledWithResistor('and-led', 'and', '-', 'green', 330),
      ...ledWithResistor('nand-led', 'nand', '-', 'red', 330),
    ],
  },
  {
    id: 'window-watch',
    topic,
    title: 'Window watch',
    summary:
      'A 3-input NOR gate lights green when all three windows are shut; two OR gates light red if any is open.',
    run: 'Press **Run**: all windows are shut, so green is lit. Select any switch and tick **Switch on**, as if that window opened: green goes out and red lights.',
    supply: FIVE_VOLTS,
    parts: [
      threeInput('nor3', 'nor3-gate-74hc27', 'w1', 'w2', 'w3', 'shut'),
      quadGate('or', 'or-gate', [
        ['w1', 'w2', 'w12'],
        ['w12', 'w3', 'open'],
      ]),
      ...pressInput('window-1', 'w1', 'toggle'),
      ...pressInput('window-2', 'w2', 'toggle'),
      ...pressInput('window-3', 'w3', 'toggle'),
      ...ledWithResistor('shut-led', 'shut', '-', 'green', 330),
      ...ledWithResistor('open-led', 'open', '-', 'red', 330),
    ],
  },
  {
    id: 'four-keys',
    topic,
    title: 'Four keys',
    summary:
      'A 4-input AND (74HC21) and a 4-input NAND (74HC20) check whether all four switches are on.',
    run: fourKeysRun,
    supply: FIVE_VOLTS,
    parts: [
      fourInput('and4', 'and4-gate-74hc21', false, 'and'),
      fourInput('nand4', 'nand4-gate-74hc20', false, 'nand'),
      ...fourSwitches(),
      ...ledWithResistor('and-led', 'and', '-', 'green', 330),
      ...ledWithResistor('nand-led', 'nand', '-', 'red', 330),
    ],
  },
  {
    id: 'cmos-four-input-and',
    topic,
    title: 'CMOS 4-input AND',
    summary: 'A CD4082 AND and a CD4012 NAND, each with four inputs, watch four switches.',
    run: fourKeysRun,
    supply: FIVE_VOLTS,
    parts: [
      fourInput('and4', 'and4-gate-cd4082', true, 'and'),
      fourInput('nand4', 'nand4-gate-cd4012', true, 'nand'),
      ...fourSwitches(),
      ...ledWithResistor('and-led', 'and', '-', 'green', 330),
      ...ledWithResistor('nand-led', 'nand', '-', 'red', 330),
    ],
  },
  {
    id: 'cmos-four-input-or',
    topic,
    title: 'CMOS 4-input OR',
    summary:
      'A CD4072 OR and a CD4002 NOR, each with four inputs: OR is high if any input is high, NOR only if none is.',
    run: 'Press **Run**: three switches are on, so the OR LED is lit. Select the DIP switch and untick **Switch 1 on**, **Switch 2 on** and **Switch 3 on**: with every input low, the NOR LED lights instead.',
    supply: FIVE_VOLTS,
    parts: [
      fourInput('or4', 'or4-gate-cd4072', true, 'or'),
      fourInput('nor4', 'nor4-gate-cd4002', true, 'nor'),
      ...fourSwitches(),
      ...ledWithResistor('or-led', 'or', '-', 'green', 330),
      ...ledWithResistor('nor-led', 'nor', '-', 'red', 330),
    ],
  },
];

/** A sound module whose TRIG is pressed high by a push button (it has its own pull-down). */
const triggered = (id: string, def: string, buttonId: string): PartSpec[] => [
  button(buttonId, '+', `${id}-trig`),
  part(id, def, { vcc: '+', gnd: '-', trig: `${id}-trig` }),
];

export const LIBRARY_SOUND: TemplateSpec[] = [
  {
    id: 'three-speakers',
    topic: 'sound-and-music',
    title: 'Three speakers in a row',
    summary:
      'A 555 and a transistor play one note through a 4 Ω speaker, a 16 Ω speaker and a mini speaker in a row.',
    run: 'Press **Run** and select each speaker: all three play the same note. The same current flows through all three, so the 16 Ω speaker gets the most voltage and the 4 Ω one the least.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('timer', 'out', 1000, 10000, 100e-9),
      res('base-resistor', 'out', 'base', 1000),
      npn('transistor', 'low', 'base'),
      res('series', '+', 's1', 47),
      part('speaker-4', 'speaker-4ohm', { positive: 's1', negative: 's2' }),
      part('speaker-16', 'speaker-16ohm', { positive: 's2', negative: 's3' }),
      part('mini', 'mini-speaker', { positive: 's3', negative: 'low' }),
    ],
  },
  {
    id: 'headphone-tone',
    topic: 'sound-and-music',
    title: 'Headphone tone',
    summary: 'Headphones need only a tiny signal, so a 555 drives them through a 470 Ω resistor.',
    run: 'Press **Run** and select the headphones: they play the note from well under 1 V. Headphones are easy to damage, so the resistor keeps the voltage small.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('timer', 'out', 1000, 15000, 100e-9),
      res('series', 'out', 'ear', 470),
      part('headphones', 'headphones', { positive: 'ear', negative: '-' }),
    ],
  },
  {
    id: 'magnetic-buzzer-tone',
    topic: 'sound-and-music',
    title: 'Magnetic buzzer',
    summary:
      'A magnetic buzzer has a 16 Ω coil, so a transistor drives it from a 555, with a resistor to limit the current.',
    run: 'Press **Run** and select the buzzer to see its note. Unlike an active buzzer, it has no oscillator inside: it plays whatever note the 555 gives it.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('timer', 'out', 1000, 6800, 100e-9),
      res('base-resistor', 'out', 'base', 1000),
      npn('transistor', 'low', 'base'),
      res('series', '+', 'buzz', 47),
      part('buzzer', 'magnetic-buzzer', { positive: 'buzz', negative: 'low' }),
    ],
  },
  {
    id: 'ode-to-joy-card',
    topic: 'sound-and-music',
    title: 'Ode to Joy card',
    summary: 'A three-legged melody chip plays Ode to Joy through a piezo disc from two AA cells.',
    run: 'Press **Run** and select the piezo disc: its note changes as the chip plays the tune. The chip needs no other parts, just 3 V.',
    supply: { def: 'battery-pack-2aa' },
    parts: [
      part('melody', 'melody-ic-ode', { out: 'tune', vdd: '+', vss: '-' }),
      part('piezo', 'piezo-disc', { positive: 'tune', negative: '-' }),
    ],
  },
  {
    id: 'two-tunes',
    topic: 'sound-and-music',
    title: 'Two tunes',
    summary: 'A Christmas music module and a clock chime module, each with its own switch.',
    run: 'Press **Run**, select a switch and tick **Switch on**: the left one plays Jingle Bells, the right one the Westminster chimes. Try both at once.',
    supply: NINE_VOLTS,
    parts: [
      toggle('christmas-switch', '+', 'xmas'),
      part('christmas', 'christmas-music-module', { vcc: 'xmas', gnd: '-' }),
      toggle('chime-switch', '+', 'chime'),
      part('chime', 'clock-chime-module', { vcc: 'chime', gnd: '-' }),
    ],
  },
  {
    id: 'kick-and-laser',
    topic: 'sound-and-music',
    title: 'Kick and laser',
    summary: 'Two buttons trigger a kick drum pad and a laser sound module.',
    run: 'Press **Run**, then press the left button for a kick drum and the right one for a laser zap. Each sound plays to the end, even if you let go at once.',
    supply: FIVE_VOLTS,
    parts: [
      ...triggered('kick', 'kick-drum-pad', 'kick-button'),
      ...triggered('laser', 'laser-sound-module', 'laser-button'),
    ],
  },
];
