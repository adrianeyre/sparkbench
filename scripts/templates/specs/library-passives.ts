/**
 * Templates for the parts library (ADR-0059): diodes, LEDs and displays,
 * resistors and knobs, capacitors and inductors, and switches.
 */
import type { PartSpec, TemplateSpec } from '../layout';
import { button, diode, ledWithResistor, npn, part, pot, res, toggle } from './parts';

const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;

/** An LED fed through a zener diode (cathode up), which drops its own voltage first. */
const zenerLed = (id: string, def: string, colour: string, resistance = 470): PartSpec[] => [
  res(`${id}-resistor`, '+', `${id}-a`, resistance),
  part(`${id}-led`, 'led', { anode: `${id}-a`, cathode: `${id}-k` }, { colour }),
  diode(id, '-', `${id}-k`, def),
];

/** A 555-style timer as an astable, with any timer and capacitor definition. */
const astable = (
  id: string,
  def: string,
  out: string,
  r1: number,
  r2: number,
  capDef: string,
  capacitance: number,
): PartSpec[] => [
  part(id, def, {
    '1': '-',
    '2': `${id}-thr`,
    '3': out,
    '4': '+',
    '6': `${id}-thr`,
    '7': `${id}-dis`,
    '8': '+',
  }),
  res(`${id}-r1`, '+', `${id}-dis`, r1),
  res(`${id}-r2`, `${id}-dis`, `${id}-thr`, r2),
  part(`${id}-c`, capDef, { '1': `${id}-thr`, '2': '-' }, { capacitance }),
];

export const LIBRARY_LEDS: TemplateSpec[] = [
  {
    id: 'zener-line-up',
    topic: 'leds-and-diodes',
    title: 'Zener line-up',
    summary:
      'Four zener diodes each take away their own voltage, so the LED after the biggest one is the dimmest.',
    run: 'Press **Run** and select each LED. After the 3.3 V zener there is plenty of voltage left, so its LED is bright. After the 6.2 V zener only a little is left, so its LED is dim.',
    parts: [
      ...zenerLed('z3v3', 'zener-3v3', 'red'),
      ...zenerLed('z4v7', 'zener-4v7', 'red'),
      ...zenerLed('z5v1', 'zener-5v1', 'red'),
      ...zenerLed('z6v2', 'zener-6v2', 'red'),
    ],
  },
  {
    id: 'zener-voltage-gate',
    topic: 'leds-and-diodes',
    title: 'Zener voltage gate',
    summary:
      'From 12 V, current gets past a 9.1 V zener, but not past a 12 V zener or a 15 V TVS diode.',
    run: 'Press **Run**: only the LED after the 9.1 V zener lights. Select the battery and lower **Voltage**: below about 11 V that LED goes out too. A TVS diode is a tough zener that guards circuits against spikes.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      ...zenerLed('z9v1', 'zener-9v1', 'green', 220),
      ...zenerLed('z12', 'zener-12v', 'yellow', 220),
      ...zenerLed('tvs', 'tvs-diode', 'red', 220),
    ],
  },
  {
    id: 'four-diodes',
    topic: 'leds-and-diodes',
    title: 'Four diodes',
    summary:
      'A signal diode, two Schottky diodes and a fast rectifier each feed an LED, and each drops a different voltage.',
    run: 'Press **Run** and measure across each diode with the **Multimeter**. The Schottky diodes (1N5822 and BAT85) drop the least, so their LEDs get a little more current.',
    supply: FIVE_VOLTS,
    parts: [
      diode('d1n914', '+', 'a', 'diode-1n914'),
      ...ledWithResistor('a-led', 'a', '-', 'red', 150),
      diode('d1n5822', '+', 'b', 'schottky-diode-1n5822'),
      ...ledWithResistor('b-led', 'b', '-', 'red', 150),
      diode('bat85', '+', 'c', 'schottky-diode-bat85'),
      ...ledWithResistor('c-led', 'c', '-', 'red', 150),
      diode('uf4007', '+', 'd', 'fast-diode-uf4007'),
      ...ledWithResistor('d-led', 'd', '-', 'red', 150),
    ],
  },
  {
    id: 'full-wave-bridge',
    topic: 'leds-and-diodes',
    title: 'Full-wave bridge',
    summary:
      'A bridge rectifier turns both halves of an AC wave the same way round, and a capacitor smooths it.',
    run: 'Press **Run** and put the **Oscilloscope** across the capacitor: the voltage stays up, with only a small ripple. Select the capacitor and make **Capacitance** smaller to see the ripple grow.',
    supply: {
      def: 'function-generator',
      settings: { waveform: 'sine', frequency: 50, amplitude: 9, offset: 0 },
    },
    parts: [
      part('bridge', 'bridge-rectifier-4a', {
        ac1: '+',
        ac2: '-',
        positive: 'dc-plus',
        negative: 'dc-minus',
      }),
      part(
        'smoothing',
        'electrolytic-capacitor-63v',
        { positive: 'dc-plus', negative: 'dc-minus' },
        { capacitance: 470e-6 },
      ),
      ...ledWithResistor('led', 'dc-plus', 'dc-minus', 'green', 1000),
    ],
  },
  {
    id: 'bicolour-reverser',
    topic: 'leds-and-diodes',
    title: 'Two-colour LED',
    summary:
      'Two changeover switches turn the supply round: a bicolour LED glows red one way and green the other.',
    run: 'Press **Run**: the LED is red. Select one switch and tick **Switch on**: both legs now meet the same side, so it goes out. Turn the other switch on too and the current flows backwards, lighting green.',
    supply: FIVE_VOLTS,
    parts: [
      part('left', 'spdt-toggle-switch', { common: 'x', '1': '+', '2': '-' }, { on: false }),
      part('right', 'mini-slide-switch', { common: 'y', '1': '-', '2': '+' }, { on: false }),
      res('resistor', 'x', 'led-r', 220),
      part('led', 'bicolour-led', { anode: 'led-r', cathode: 'y' }),
    ],
  },
  {
    id: 'switch-display',
    topic: 'leds-and-diodes',
    title: 'Switch display',
    summary:
      'An 8-way DIP switch pulls each segment of a common-anode display low, so you can build any digit.',
    run: 'Press **Run**: switches 2 and 3 are on, so segments b and c show a 1. Select the DIP switch and tick **Switch 1 on**, **Switch 4 on**, **Switch 5 on** and **Switch 7 on** for a 2. Switches 1 to 7 are segments a to g, and switch 8 is the dot.',
    supply: FIVE_VOLTS,
    parts: [
      part('display', 'seven-segment-ca', {
        com1: '+',
        a: 'sa',
        b: 'sb',
        c: 'sc',
        d: 'sd',
        e: 'se',
        f: 'sf',
        g: 'sg',
        dp: 'sdp',
      }),
      ...(['a', 'b', 'c', 'd', 'e', 'f', 'g'] as const).map((s, i) =>
        res(`${s}-resistor`, `s${s}`, `k${i + 1}`, 330),
      ),
      res('dp-resistor', 'sdp', 'k8', 330),
      part(
        'switches',
        'dip-switch-8',
        {
          '1': 'k1',
          '2': 'k2',
          '3': 'k3',
          '4': 'k4',
          '5': 'k5',
          '6': 'k6',
          '7': 'k7',
          '16': '-',
          '15': '-',
          '14': '-',
          '13': '-',
          '12': '-',
          '11': '-',
          '10': '-',
          '8': 'k8',
          '9': '-',
        },
        { on2: true, on3: true },
      ),
    ],
  },
  {
    id: 'cathode-and-anode',
    topic: 'leds-and-diodes',
    title: 'Common cathode, common anode',
    summary:
      'Two green displays, wired opposite ways: one has its common Pin on −, the other on +.',
    run: 'Press **Run**: the left display shows 7 and the right one shows 1. On the common-cathode display the segments take current from +; on the common-anode one they send it down to −.',
    supply: FIVE_VOLTS,
    parts: [
      part('cathode', 'seven-segment-green-cc', { com1: '-', a: 'ca', b: 'cb', c: 'cc' }),
      res('ca-resistor', '+', 'ca', 470),
      res('cb-resistor', '+', 'cb', 470),
      res('cc-resistor', '+', 'cc', 470),
      part('anode', 'seven-segment-green-ca', { com1: '+', b: 'ab', c: 'ac' }),
      res('ab-resistor', 'ab', '-', 470),
      res('ac-resistor', 'ac', '-', 470),
    ],
  },
  {
    id: 'colour-mixer',
    topic: 'leds-and-diodes',
    title: 'Colour mixer',
    summary:
      'A common-anode RGB LED mixes red, green and blue from a 2-way DIP switch and a button.',
    run: 'Press **Run**: nothing is lit. Select the DIP switch and tick **Switch 1 on** for red and **Switch 2 on** for green: both make yellow. Hold the button to add blue.',
    supply: FIVE_VOLTS,
    parts: [
      part('rgb', 'rgb-led-ca', { common: '+', red: 'r', green: 'g', blue: 'b' }),
      res('red-resistor', 'r', 'rs', 330),
      res('green-resistor', 'g', 'gs', 330),
      res('blue-resistor', 'b', 'bs', 330),
      part('switches', 'dip-switch-2', { '1': 'rs', '4': '-', '2': 'gs', '3': '-' }),
      button('button', 'bs', '-'),
    ],
  },
];

export const LIBRARY_RESISTORS: TemplateSpec[] = [
  {
    id: 'three-knobs',
    topic: 'resistors',
    title: 'Three knobs',
    summary:
      'A panel knob, a thumbwheel and a multiturn trimmer each set the brightness of an LED.',
    run: 'Press **Run**, select a knob and slide **Knob position**: its LED dims and brightens. The multiturn trimmer takes many turns end to end, for very fine setting. A precision resistor keeps each LED safe.',
    parts: [
      pot('panel', '+', 'pa', 'pa', 10000, 'panel-potentiometer'),
      part(
        'panel-resistor',
        'precision-resistor',
        { '1': 'pa', '2': 'pa-led' },
        { resistance: 470 },
      ),
      part('panel-led', 'led', { anode: 'pa-led', cathode: '-' }, { colour: 'red' }),
      pot('wheel', '+', 'wa', 'wa', 10000, 'thumbwheel-potentiometer'),
      part(
        'wheel-resistor',
        'precision-resistor',
        { '1': 'wa', '2': 'wa-led' },
        { resistance: 470 },
      ),
      part('wheel-led', 'led', { anode: 'wa-led', cathode: '-' }, { colour: 'green' }),
      pot('trimmer', '+', 'ta', 'ta', 10000, 'multiturn-trimmer'),
      part(
        'trimmer-resistor',
        'precision-resistor',
        { '1': 'ta', '2': 'ta-led' },
        { resistance: 470 },
      ),
      part('trimmer-led', 'led', { anode: 'ta-led', cathode: '-' }, { colour: 'blue' }),
    ],
  },
  {
    id: 'motor-resistors',
    topic: 'resistors',
    title: 'Heavy-duty resistors',
    summary:
      'Big resistors slow two motors, a blade fuse guards them and a 1 Ω resistor measures their current.',
    run: 'Press **Run**, select the switch and tick **Switch on**. Select the 5 W and wirewound resistors: each turns far more than ¼ W into heat. Measure across the 1 Ω current-sense resistor: each volt there means one amp.',
    parts: [
      part('fuse', 'blade-fuse', { '1': '+', '2': 'fused' }),
      part('link', 'zero-ohm-link', { '1': 'fused', '2': 'feed' }),
      toggle('switch', 'feed', 'on'),
      part('wirewound', 'wirewound-resistor', { '1': 'on', '2': 'gear' }, { resistance: 22 }),
      part('gear-motor', 'gear-motor', { positive: 'gear', negative: 'return' }),
      part('power', 'power-resistor-5w', { '1': 'on', '2': 'fan' }, { resistance: 47 }),
      part('fan', 'mini-fan', { positive: 'fan', negative: 'return' }),
      part('sense', 'current-sense-resistor', { '1': 'return', '2': '-' }, { resistance: 1 }),
    ],
  },
];

export const LIBRARY_CAPACITORS: TemplateSpec[] = [
  {
    id: 'cmos-timer-flashers',
    topic: 'capacitors',
    title: 'Film and ceramic timers',
    summary:
      'Two CMOS 555 timers flash LEDs using a 1 µF polyester capacitor and a 1 µF MLCC, with big resistors.',
    run: 'Press **Run**: the two LEDs flash at different speeds. CMOS timers need almost no current, so huge resistors and small, non-polarised capacitors can set slow times.',
    parts: [
      ...astable('icm', 'timer-icm7555', 'out1', 10000, 680000, 'polyester-capacitor', 1e-6),
      ...ledWithResistor('slow', 'out1', '-', 'red', 1000),
      ...astable('tlc', 'timer-tlc555', 'out2', 10000, 330000, 'mlcc-capacitor', 1e-6),
      ...ledWithResistor('fast', 'out2', '-', 'green', 1000),
    ],
  },
  {
    id: 'bipolar-timer',
    topic: 'capacitors',
    title: 'Low-power flasher',
    summary:
      'An LMC555 flashes an LED. Its timing capacitor is a bipolar type, so it can go in either way round.',
    run: 'Press **Run** and watch the LED flash. The big capacitor across the supply is only rated 6.3 V, but that is fine on 5 V. Select the small bipolar capacitor and change **Capacitance** to change the speed.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable('lmc', 'timer-lmc555', 'out', 4700, 47000, 'bipolar-capacitor', 10e-6),
      part('reservoir', 'electrolytic-capacitor-6v3', { positive: '+', negative: '-' }),
      ...ledWithResistor('led', 'out', '-', 'yellow', 330),
    ],
  },
  {
    id: 'capacitor-pitch',
    topic: 'capacitors',
    title: 'Capacitors set the pitch',
    summary:
      'A dual timer chip plays two notes. A film capacitor sets one note and a mica capacitor sets the other.',
    run: 'Press **Run** and select each piezo to see its note. The smaller the capacitor or resistor, the higher the note. These two kinds of capacitor hold their value well, so the notes stay in tune.',
    supply: FIVE_VOLTS,
    parts: [
      part('timers', 'dual-timer-icm7556', {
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
      res('a-r2', 'dis1', 'thr1', 10000),
      part('a-cap', 'polypropylene-capacitor', { '1': 'thr1', '2': '-' }),
      part('tweeter', 'piezo-tweeter', { positive: 'out1', negative: '-' }),
      res('b-r1', '+', 'dis2', 1000),
      res('b-r2', 'dis2', 'thr2', 100000),
      part('b-cap', 'mica-capacitor', { '1': 'thr2', '2': '-' }, { capacitance: 10e-9 }),
      part('disc', 'large-piezo-disc', { positive: 'out2', negative: '-' }),
    ],
  },
  {
    id: 'safety-capacitor-filter',
    topic: 'capacitors',
    title: 'X2 capacitor filter',
    summary: 'An X2 safety capacitor and a resistor smooth a sharp square wave into gentle slopes.',
    run: 'Press **Run**. Put one **Oscilloscope** probe on the generator and one on the capacitor: the square wave comes out rounded. X2 capacitors are made to sit across mains wiring safely.',
    supply: {
      def: 'function-generator',
      settings: { waveform: 'square', frequency: 100, amplitude: 2.5, offset: 2.5 },
    },
    parts: [
      res('filter', '+', 'out', 10000),
      part('x2', 'x2-safety-capacitor', { '1': 'out', '2': '-' }),
    ],
  },
  {
    id: 'blocking-dc',
    topic: 'capacitors',
    title: 'Blocking DC',
    summary:
      'A capacitor lets a wave through but blocks the steady voltage under it. So the wave comes out around 0 V.',
    run: 'Press **Run** and put the **Oscilloscope** on both sides of the capacitor. The wave from the generator sits on top of 3 V. After the capacitor, the same wave swings up and down around 0 V.',
    supply: {
      def: 'function-generator',
      settings: { waveform: 'sine', frequency: 100, amplitude: 2, offset: 3 },
    },
    parts: [
      part('coupling', 'bipolar-capacitor', { '1': '+', '2': 'out' }),
      res('load', 'out', '-', 10000),
    ],
  },
  {
    id: 'inductor-chain',
    topic: 'capacitors',
    title: 'Inductor chain',
    summary:
      'Five inductors in a row, from a tiny ferrite bead to a big coil, carry the steady current for one LED.',
    run: 'Press **Run**: the LED lights as if the coils were plain wire. Measure across each inductor with the **Multimeter**: almost 0 V. Inductors only fight changes in current, not a steady one.',
    parts: [
      part('bead', 'ferrite-bead', { '1': '+', '2': 'a' }),
      part('axial', 'axial-inductor', { '1': 'a', '2': 'b' }, { inductance: 1e-3 }),
      part('power', 'power-inductor', { '1': 'b', '2': 'c' }, { inductance: 470e-6 }),
      part('toroid', 'toroidal-inductor', { '1': 'c', '2': 'd' }, { inductance: 10e-3 }),
      part('coil', 'inductor', { '1': 'd', '2': 'e' }, { inductance: 100e-3 }),
      ...ledWithResistor('led', 'e', '-', 'red', 470),
    ],
  },
];

export const LIBRARY_SWITCHES: TemplateSpec[] = [
  {
    id: 'armed-door-alarm',
    topic: 'switches-and-buttons',
    title: 'Armed door alarm',
    summary:
      'A key switch arms the alarm; then opening the door, which moves its magnet away, sounds a buzzer.',
    run: 'Press **Run**: all is quiet. Select the key switch and tick **Switch on**: the yellow LED shows it is armed, and the buzzer sounds because the door is open. Select the door switch and lower **Magnet distance** to shut the door.',
    parts: [
      part('key', 'key-switch', { '1': '+', '2': 'armed' }),
      ...ledWithResistor('armed-led', 'armed', '-', 'yellow', 1000),
      res('pull-up', 'armed', 'base', 10000),
      part('door', 'magnetic-door-switch', { '1': 'base', '2': '-' }),
      npn('transistor', 'low', 'base'),
      part('buzzer', 'active-buzzer-3v', { positive: 'armed', negative: 'buzz' }),
      res('buzzer-resistor', 'buzz', 'low', 68),
    ],
  },
  {
    id: 'out-of-paper',
    topic: 'switches-and-buttons',
    title: 'Out of paper',
    summary:
      'A roller microswitch sits under the paper in a printer: with no paper it lets a warning light come on.',
    run: 'Press **Run**: there is no paper, so the red LED is lit. Select the roller microswitch and hold **Press and hold**, as a sheet of paper would: the transistor turns off and the light goes out.',
    parts: [
      res('pull-up', '+', 'base', 10000),
      part('roller', 'roller-microswitch', { '1': 'base', '2': '-' }),
      npn('transistor', 'low', 'base'),
      ...ledWithResistor('warning', '+', 'low', 'red', 470),
    ],
  },
];
