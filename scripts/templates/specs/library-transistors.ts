/**
 * Templates for the parts library (ADR-0059): small and power transistors,
 * Darlingtons, optocouplers, driver chips and solenoids.
 */
import type { PartSpec, TemplateSpec } from '../layout';
import { button, diode, ledWithResistor, part, res, toggle } from './parts';

const topic = 'transistors';
const COLOURS = ['red', 'yellow', 'green', 'blue'] as const;

/** An NPN switch: base resistor from `input`, LED and resistor from + to the collector. */
const npnStage = (id: string, def: string, input: string, colour: string): PartSpec[] => [
  res(`${id}-base-resistor`, input, `${id}-b`, 10000),
  part(id, def, { collector: `${id}-c`, base: `${id}-b`, emitter: '-' }),
  ...ledWithResistor(`${id}-led`, '+', `${id}-c`, colour, 470),
];

/** A PNP switch: emitter on +, base resistor to `input`, LED from the collector to −. */
const pnpStage = (
  id: string,
  def: string,
  input: string,
  colour: string,
  base = 10000,
): PartSpec[] => [
  res(`${id}-base-resistor`, input, `${id}-b`, base),
  part(id, def, { collector: `${id}-c`, base: `${id}-b`, emitter: '+' }),
  ...ledWithResistor(`${id}-led`, `${id}-c`, '-', colour, 470),
];

const npnLineUp = (
  id: string,
  title: string,
  defs: readonly string[],
  names: string,
): TemplateSpec => ({
  id,
  topic,
  title,
  summary: `Four small NPN transistors (${names}) each switch an LED from the same switch.`,
  run: 'Press **Run**, select the switch and tick **Switch on**: all four LEDs light. Select each transistor to see how little base current it needs. They differ in gain, current and voltage, but here each does the same job.',
  parts: [
    toggle('switch', '+', 'in'),
    ...defs.flatMap((def, i) => npnStage(`q${i + 1}`, def, 'in', COLOURS[i]!)),
  ],
});

const pnpLineUp = (
  id: string,
  title: string,
  defs: readonly string[],
  names: string,
): TemplateSpec => ({
  id,
  topic,
  title,
  summary: `Four small PNP transistors (${names}) switch on when the button pulls their bases low.`,
  run: 'Press **Run**: the 10 kΩ resistor holds the bases high, so all is dark. Hold the button: it pulls the bases towards −, and each PNP transistor lets current flow from + to its LED.',
  parts: [
    res('pull-up', '+', 'in', 10000),
    button('button', 'in', '-'),
    ...defs.flatMap((def, i) => pnpStage(`q${i + 1}`, def, 'in', COLOURS[i]!)),
  ],
});

export const LIBRARY_TRANSISTORS: TemplateSpec[] = [
  npnLineUp(
    'npn-line-up',
    'NPN line-up',
    ['bc337-transistor', 'bc548-transistor', 'bc549-transistor', 'bc550-transistor'],
    'BC337, BC548, BC549 and BC550',
  ),
  npnLineUp(
    'npn-line-up-2',
    'NPN line-up 2',
    ['2n4401-transistor', 's8050-transistor', '2n5551-transistor', 'mpsa42-transistor'],
    '2N4401, S8050, 2N5551 and MPSA42',
  ),
  pnpLineUp(
    'pnp-line-up',
    'PNP line-up',
    ['bc327-transistor', 'bc558-transistor', 'bc557-transistor', '2n4403-transistor'],
    'BC327, BC558, BC557 and 2N4403',
  ),
  pnpLineUp(
    'pnp-line-up-2',
    'PNP line-up 2',
    ['s8550-transistor', '2n5401-transistor', '2n2907-transistor', 'bc557-transistor'],
    'S8550, 2N5401, 2N2907 and BC557',
  ),
  {
    id: 'power-npn-motors',
    topic: 'motors-and-movement',
    title: 'Power NPN motors',
    summary:
      'Three power transistors (TIP31C, TIP41C and MJE3055) each run a motor from one switch.',
    run: 'Press **Run**, select the switch and tick **Switch on**: the gear motor, the pump and the fan all start. Select each transistor to see the current it carries. Each diode catches its motor’s kick at switch-off.',
    supply: { def: 'wall-adapter-6v' },
    parts: [
      toggle('switch', '+', 'in'),
      res('a-base', 'in', 'a-b', 470),
      part('tip31', 'tip31c-transistor', { base: 'a-b', collector: 'a-c', emitter: '-' }),
      part('gear', 'gear-motor', { positive: '+', negative: 'a-c' }),
      diode('a-diode', 'a-c', '+', 'schottky-diode-1n5822'),
      res('b-base', 'in', 'b-b', 470),
      part('tip41', 'tip41c-transistor', { base: 'b-b', collector: 'b-c', emitter: '-' }),
      part('pump', 'water-pump', { positive: '+', negative: 'b-c' }),
      diode('b-diode', 'b-c', '+', 'fast-diode-uf4007'),
      res('c-base', 'in', 'c-b', 470),
      part('mje', 'mje3055-transistor', { base: 'c-b', collector: 'c-c', emitter: '-' }),
      part('fan', 'mini-fan', { positive: '+', negative: 'c-c' }),
      diode('c-diode', 'c-c', '+', 'diode-1n4004'),
    ],
  },
  {
    id: 'power-pnp-lights',
    topic: 'thyristors-and-power-switching',
    title: 'Power PNP lights',
    summary:
      'Three power PNP transistors (TIP32C, TIP42C and BD140) switch lights from the + side.',
    run: 'Press **Run** and hold the button: it pulls the three bases low and all three LEDs light. Switching on the + side like this is called high-side switching.',
    parts: [
      res('pull-up', '+', 'in', 10000),
      button('button', 'in', '-'),
      ...pnpStage('tip32', 'tip32c-transistor', 'in', 'red', 4700),
      ...pnpStage('tip42', 'tip42c-transistor', 'in', 'green', 4700),
      ...pnpStage('bd140', 'bd140-transistor', 'in', 'blue', 4700),
    ],
  },
  {
    id: 'darlington-gain',
    topic,
    title: 'Darlington super-gain',
    summary:
      'Darlington transistors are two transistors in one, so their gain is huge: a small base current controls a much bigger one.',
    run: 'Press **Run** and hold the left button: the MPSA13 lights its LED. Select it to compare its small base current with the LED current. Hold the right button to turn on the two PNP Darlingtons, a TIP127 and a TIP125.',
    parts: [
      button('npn-button', '+', 'npn-in'),
      res('npn-base', 'npn-in', 'npn-b', 10000),
      part('mpsa13', 'mpsa13-transistor', { base: 'npn-b', collector: 'npn-c', emitter: '-' }),
      ...ledWithResistor('npn-led', '+', 'npn-c', 'green', 470),
      button('pnp-button', 'pnp-in', '-'),
      res('tip127-base', 'pnp-in', 'tip127-b', 10000),
      part('tip127', 'tip127-transistor', {
        base: 'tip127-b',
        collector: 'tip127-c',
        emitter: '+',
      }),
      ...ledWithResistor('tip127-led', 'tip127-c', '-', 'red', 470),
      res('tip125-base', 'pnp-in', 'tip125-b', 10000),
      part('tip125', 'darlington-pnp', {
        base: 'tip125-b',
        collector: 'tip125-c',
        emitter: '+',
      }),
      ...ledWithResistor('tip125-led', 'tip125-c', '-', 'yellow', 470),
    ],
  },
  {
    id: 'optocoupler-pair',
    topic,
    title: 'Optocoupler pair',
    summary:
      'One button lights the LEDs inside a TLP521 and an LTV817, and each switches its own LED on the far side.',
    run: 'Press **Run** and hold the button. The current flows through both hidden LEDs in a row, and each optocoupler’s transistor turns on its own green LED. No wire joins the two sides of either chip.',
    parts: [
      button('button', '+', 'press'),
      res('input-resistor', 'press', 'a1', 1000),
      part('tlp521', 'tlp521-optocoupler', { '1': 'a1', '2': 'a2', '4': 'out1', '3': '-' }),
      part('ltv817', 'ltv817-optocoupler', { '1': 'a2', '2': '-', '4': 'out2', '3': '-' }),
      ...ledWithResistor('led1', '+', 'out1', 'green', 1000),
      ...ledWithResistor('led2', '+', 'out2', 'green', 1000),
    ],
  },
  {
    id: 'six-pin-optocouplers',
    topic,
    title: 'Six-pin optocouplers',
    summary:
      'A 4N25 and a 4N35 get the same input current, but the 4N35 passes on five times as much.',
    run: 'Press **Run** and hold the button, then select each output LED. The 4N35’s LED gets much more current, because its transfer ratio is higher. The sixth Pin of each is the transistor’s base, left free here.',
    parts: [
      button('button', '+', 'press'),
      res('input-resistor', 'press', 'a1', 1000),
      part('opto-4n25', '4n25-optocoupler', { '1': 'a1', '2': 'a2', '5': 'out1', '4': '-' }),
      part('opto-4n35', '4n35-optocoupler', { '1': 'a2', '2': '-', '5': 'out2', '4': '-' }),
      ...ledWithResistor('led1', '+', 'out1', 'yellow', 1000),
      ...ledWithResistor('led2', '+', 'out2', 'yellow', 1000),
    ],
  },
  {
    id: 'relay-driver-24v',
    topic: 'thyristors-and-power-switching',
    title: '24 V relay driver',
    summary:
      'A ULN2803 driver chip lets a switch work a 24 V relay, with its own diode to catch the coil’s kick.',
    run: 'Press **Run**: the red LED is lit. Select the switch and tick **Switch on**: the ULN2803 pulls the coil to −, the relay clicks over and the green LED lights instead. The chip’s COM Pin joins its built-in diodes to +.',
    supply: { def: 'dc-supply', settings: { voltage: 24 } },
    parts: [
      part('driver', 'uln2803-driver', { '1': 'in', '9': '-', '10': '+', '18': 'coil-low' }),
      toggle('switch', '+', 'sw'),
      res('input-resistor', 'sw', 'in', 10000),
      part('relay', 'relay-24v', { coil1: '+', coil2: 'coil-low', com: '+', no: 'no', nc: 'nc' }),
      ...ledWithResistor('on-led', 'no', '-', 'green', 2200),
      ...ledWithResistor('off-led', 'nc', '-', 'red', 2200),
    ],
  },
  {
    id: 'solenoid-kicker',
    topic: 'motors-and-movement',
    title: 'Solenoid kicker',
    summary: 'A button and a transistor fire a 5 V solenoid, like a pinball kicker.',
    run: 'Press **Run** and hold the button: the S8050 transistor turns on and the solenoid pulls in. Select it to see about 200 mA. The diode protects the transistor when you let go.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 470),
      part('transistor', 's8050-transistor', { base: 'base', collector: 'low', emitter: '-' }),
      part('solenoid', 'solenoid-5v', { '1': '+', '2': 'low' }),
      diode('flyback', 'low', '+'),
    ],
  },
  {
    id: 'motor-reverser',
    topic: 'motors-and-movement',
    title: 'Motor reverser',
    summary:
      'An L293D motor driver turns a motor one way or the other, depending on which switch is on.',
    run: 'Press **Run**. Select the left switch and tick **Switch on**: the motor turns forwards. Turn it off and turn on the right switch: the motor turns backwards. Both on, or both off, stops it.',
    supply: { def: 'wall-adapter-6v' },
    parts: [
      part('driver', 'motor-driver', {
        '16': '+',
        '8': '+',
        '4': '-',
        '1': '+',
        '2': 'fwd',
        '7': 'rev',
        '3': 'm1',
        '6': 'm2',
      }),
      toggle('forward', '+', 'fwd'),
      res('fwd-pull-down', 'fwd', '-', 10000),
      toggle('backward', '+', 'rev'),
      res('rev-pull-down', 'rev', '-', 10000),
      part('motor', 'dc-motor', { positive: 'm1', negative: 'm2' }),
    ],
  },
  {
    id: 'robot-wheel',
    topic,
    title: 'Robot wheel',
    summary: 'An SN754410 driver runs a gear motor forwards or backwards from two buttons.',
    run: 'Press **Run** and hold the left button: the wheel turns forwards. Hold the right button instead: it turns backwards. Select the motor to see the current change direction.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      part('driver', 'sn754410-driver', {
        '16': '+',
        '8': '+',
        '4': '-',
        '1': '+',
        '2': 'fwd',
        '7': 'rev',
        '3': 'm1',
        '6': 'm2',
      }),
      button('forward', '+', 'fwd'),
      res('fwd-pull-down', 'fwd', '-', 10000),
      button('backward', '+', 'rev'),
      res('rev-pull-down', 'rev', '-', 10000),
      part('motor', 'gear-motor', { positive: 'm1', negative: 'm2' }),
    ],
  },
];
