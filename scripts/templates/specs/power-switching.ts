/**
 * Templates for discrete MOSFETs and JFETs (#271) and thyristors (#272):
 * logic-level and power MOSFETs, JFET current sources, an SCR latch, a
 * TRIAC–DIAC lamp dimmer on the Mains supply, an opto-TRIAC and a UJT
 * oscillator.
 */
import type { PartSpec, TemplateSpec } from '../layout';
import { button, ceramic, diode, ledWithResistor, part, pot, res, toggle } from './parts';

const topic = 'transistors';

/** A Mains supply on the Bench: live on `live`, neutral and earth on `neutral`. */
export const mainsPart = (): PartSpec =>
  part('mains', 'mains-supply', { L: 'live', N: 'neutral', E: 'neutral' });

/** A MOSFET by definition id, wired by gate, drain and source nets. */
export const fet = (id: string, def: string, gate: string, drain: string, source = '-'): PartSpec =>
  part(id, def, { gate, drain, source });

/**
 * The TRIAC–DIAC dimmer (#272): the lamp in series with a BT136 across the
 * Mains supply; two 56 kΩ resistors and a 100 kΩ pot charge a 150 nF
 * mains-rated X2 capacitor each half-cycle until the DB3 breaks over and
 * fires the TRIAC.
 * (Two resistors share the power the network takes from the Mains.)
 */
export const dimmerParts = (wiper = 0.2): PartSpec[] => [
  mainsPart(),
  part('lamp', 'lamp-holder', { L: 'live', N: 'mt2' }, { wattage: 60 }),
  part('triac', 'bt136-triac', { mt2: 'mt2', mt1: 'neutral', gate: 'gate' }),
  res('r1', 'mt2', 'r1', 56000),
  res('r2', 'r1', 'r2', 56000),
  { ...pot('pot', 'r2', 'c', 'c', 100000), settings: { resistance: 100000, wiper } },
  part(
    'timing-capacitor',
    'x2-safety-capacitor',
    { '1': 'c', '2': 'neutral' },
    { capacitance: 150e-9 },
  ),
  part('diac', 'db3-diac', { a1: 'c', a2: 'gate' }),
];

export const SAFETY = 'Never work on real mains: this is a simulation.';

export const POWER_SWITCHING: TemplateSpec[] = [
  {
    id: 'logic-level-mosfets',
    topic,
    title: 'Logic-level MOSFETs',
    summary:
      'Four MOSFETs (2N7000, BS170, AO3400 and IRLZ44N) switch three LEDs and a motor from one switch.',
    run: 'Press **Run**, select the switch and tick **Switch on**: the three LEDs light and the motor spins. Almost no current flows into a MOSFET’s gate: its voltage alone turns it on. The 100 kΩ resistor pulls the gates down to 0 V when the switch is off.',
    parts: [
      toggle('switch', '+', 'in'),
      res('pull-down', 'in', '-', 100000),
      fet('q1', '2n7000-mosfet', 'in', 'q1-d'),
      ...ledWithResistor('q1-led', '+', 'q1-d', 'red'),
      fet('q2', 'bs170-mosfet', 'in', 'q2-d'),
      ...ledWithResistor('q2-led', '+', 'q2-d', 'yellow'),
      fet('q3', 'ao3400-breakout', 'in', 'q3-d'),
      ...ledWithResistor('q3-led', '+', 'q3-d', 'green'),
      fet('q4', 'irlz44n-mosfet', 'in', 'motor-low'),
      part('motor', 'dc-motor', { positive: '+', negative: 'motor-low' }),
      diode('motor-diode', 'motor-low', '+', 'diode-1n4004'),
    ],
  },
  {
    id: 'power-mosfets-low-and-high-side',
    topic,
    title: 'Power MOSFETs, low and high side',
    summary:
      'An IRF540N switches a motor on the − side; an IRF9540 (P-channel) switches an LED on the + side.',
    run: 'Press **Run** and tick the switch’s **Switch on**: the IRF540N’s gate goes to 9 V and the motor spins. Hold the button: it pulls the IRF9540’s gate down to −, 9 V below its source, and the LED lights.',
    parts: [
      toggle('switch', '+', 'in'),
      res('pull-down', 'in', '-', 100000),
      fet('n', 'irf540n-mosfet', 'in', 'motor-low'),
      part('motor', 'dc-motor', { positive: '+', negative: 'motor-low' }),
      diode('motor-diode', 'motor-low', '+', 'diode-1n4004'),
      res('pull-up', '+', 'p-gate', 10000),
      button('button', 'p-gate', '-'),
      fet('p', 'irf9540-mosfet', 'p-gate', 'p-d', '+'),
      ...ledWithResistor('p-led', 'p-d', '-', 'blue'),
    ],
  },
  {
    id: 'jfet-current-sources',
    topic,
    title: 'JFET current sources',
    summary:
      'A J201 and a 2N5457, each with its gate joined to its source, pass a steady current through an LED.',
    run: 'Press **Run** and select each LED: about 0.6 mA flows through the J201’s and about 3 mA through the 2N5457’s. That is each JFET’s I_DSS. Change the battery’s voltage: the currents hardly change.',
    parts: [
      ...ledWithResistor('j1-led', '+', 'j1-d', 'green', 100),
      part('j1', 'j201-jfet', { drain: 'j1-d', gate: '-', source: '-' }),
      ...ledWithResistor('j2-led', '+', 'j2-d', 'red', 100),
      part('j2', '2n5457-jfet', { drain: 'j2-d', gate: '-', source: '-' }),
    ],
  },
  {
    id: 'scr-latching-alarm',
    topic: 'thyristors-and-power-switching',
    title: 'SCR latching alarm',
    summary:
      'A C106 SCR turns on when its gate gets a pulse and stays on, like an alarm that keeps ringing.',
    run: 'Press **Run** and press the trigger button once: the LED lights and stays lit after you let go. The SCR has latched. Press reset to stop its current, and it lets go.',
    parts: [
      button('trigger', '+', 'trigger'),
      res('gate-resistor', 'trigger', 'gate', 1000),
      res('gate-cathode', 'gate', '-', 1000),
      part('scr', 'c106-scr', { anode: 'anode', cathode: '-', gate: 'gate' }),
      ...ledWithResistor('alarm', '+', 'anode', 'red'),
      button('reset', 'anode', '-'),
    ],
  },
  {
    id: 'triac-lamp-dimmer',
    topic: 'thyristors-and-power-switching',
    title: 'TRIAC lamp dimmer',
    summary:
      'A BT136 TRIAC and a DB3 DIAC dim a mains lamp by switching it on part-way through each half of the wave.',
    run: `${SAFETY} Press **Run**: the lamp glows. Select the pot and turn its **Wiper** up: the capacitor charges more slowly, the DIAC fires the TRIAC later in each half-cycle, and the lamp dims. Put the oscilloscope across the lamp to see the chopped wave.`,
    supply: null,
    parts: dimmerParts(),
  },
  {
    id: 'opto-triac-lamp-switch',
    topic: 'thyristors-and-power-switching',
    title: 'Opto-TRIAC lamp switch',
    summary:
      'A 9 V switch turns on a mains lamp through a MOC3021 opto-TRIAC: light, not wire, crosses the gap.',
    run: `${SAFETY} Select the switch and tick **Switch on**, then press **Run**: the MOC3021’s LED lights, its light-driven TRIAC fires the BT136 in every half-cycle, and the lamp comes on. The battery side never touches the mains side.`,
    parts: [
      toggle('switch', '+', 'in'),
      res('led-resistor', 'in', 'opto-a', 470),
      part('opto', 'moc3021-opto-triac', { '1': 'opto-a', '2': '-', '4': 'gate', '6': 'opto-t' }),
      res('opto-resistor', 'mt2', 'opto-t', 100),
      res('gate-resistor', 'gate', 'neutral', 1000),
      mainsPart(),
      part('lamp', 'lamp-holder', { L: 'live', N: 'mt2' }, { wattage: 60 }),
      part('triac', 'bt136-triac', { mt2: 'mt2', mt1: 'neutral', gate: 'gate' }),
    ],
  },
  {
    id: 'ujt-oscillator',
    topic: 'thyristors-and-power-switching',
    title: 'UJT oscillator',
    summary:
      'A 2N2646 unijunction transistor fires each time its capacitor charges, about 200 times a second: a buzzing note.',
    run: 'Press **Run**, select the speaker and turn on sound. Put the oscilloscope on the capacitor: it charges slowly through 47 kΩ, then the UJT fires and empties it into the speaker. A bigger capacitor gives a lower note.',
    parts: [
      res('charge-resistor', '+', 'e', 47000),
      ceramic('timing-capacitor', 'e', '-', 100e-9),
      res('b2-resistor', '+', 'b2', 470),
      part('ujt', '2n2646-ujt', { emitter: 'e', b1: 'b1', b2: 'b2' }),
      part('speaker', 'speaker', { positive: 'b1', negative: '-' }),
    ],
  },
];
