/** The first six Templates (#97), now laid out by the generator. */
import type { PartSpec, TemplateSpec } from '../layout';
import { astable555, cap, diode, led, npn, NOR_GATE_PINS, part, pot, quadGate, res } from './parts';

/** The first Templates named the 555's timing parts r1, r2 and c1; keep those ids. */
const classicIds = (parts: PartSpec[]): PartSpec[] =>
  parts.map((p) => ({
    ...p,
    id: { 'timer-r1': 'r1', 'timer-r2': 'r2', 'timer-c': 'c1' }[p.id] ?? p.id,
  }));

export const ORIGINALS: TemplateSpec[] = [
  {
    id: 'traffic-light',
    topic: 'logic-and-digital',
    title: 'Traffic light',
    summary:
      'A 555 clock, a binary counter and two logic gates run red, amber and green lights in the right order.',
    run: "Press **Run** and watch the lights go round: red, red and amber, green, amber. To slow it down, give the 555's capacitor a bigger value.",
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      ...classicIds(astable555('timer', 'clock', 1000, 10000, 47e-6)),
      part('counter', 'counter-74hc393', {
        '14': '+',
        '7': '-',
        '1': 'clock',
        '2': '-',
        '3': 'q0',
        '4': 'q1',
        '12': '+',
        '13': '-',
      }),
      part('not', 'not-gate', {
        '14': '+',
        '7': '-',
        '1': 'q1',
        '2': 'not-q1',
        '3': '-',
        '5': '-',
        '9': '-',
        '11': '-',
        '13': '-',
      }),
      quadGate('nor', 'nor-gate', [['not-q1', 'q0', 'go']], NOR_GATE_PINS),
      res('red-resistor', 'not-q1', 'red-a', 330),
      led('red', 'red-a', '-', 'red'),
      res('amber-resistor', 'q0', 'amber-a', 330),
      led('amber', 'amber-a', '-', 'yellow'),
      res('green-resistor', 'go', 'green-a', 330),
      led('green', 'green-a', '-', 'green'),
    ],
  },
  {
    id: 'night-light',
    topic: 'sensors',
    title: 'Night light',
    summary: 'A light sensor and a transistor switch an LED on when it gets dark.',
    run: 'Press **Run**. The room is bright, so the LED is off. Select the light sensor and slide **Light level** down, and the LED comes on. Try a different resistor above the light sensor to change how dark it must get.',
    parts: [
      res('top', '+', 'sense', 47000),
      part('ldr', 'ldr', { '1': 'sense', '2': '-' }),
      res('base-resistor', 'sense', 'base', 10000),
      npn('transistor', 'collector', 'base'),
      res('led-resistor', 'led-k', 'collector', 470),
      led('led', '+', 'led-k', 'white'),
    ],
  },
  {
    id: 'heat-alarm',
    topic: 'sensors',
    title: 'Heat alarm',
    summary: 'A thermistor and a transistor sound a buzzer and light an LED when it gets hot.',
    run: 'Press **Run**. At room temperature all is quiet. Select the thermistor and slide **Temperature** up past about 50 °C: the LED lights and the buzzer sounds. Turn on sound to hear it.',
    parts: [
      part('thermistor', 'thermistor', { '1': 'sense', '2': '+' }),
      res('bottom', '-', 'sense', 470),
      res('base-resistor', 'sense', 'base', 1000),
      npn('transistor', 'collector', 'base'),
      res('led-resistor', 'collector', 'led-k', 470),
      led('led', '+', 'led-k'),
      part('buzzer', 'active-buzzer', { positive: '+', negative: 'collector' }),
    ],
  },
  {
    id: 'flasher',
    topic: '555-timer',
    title: 'Flasher',
    summary: 'A 555 timer flashes an LED on and off, over and over.',
    run: 'Press **Run** and watch the LED flash. Give the capacitor a bigger value to flash more slowly, or a smaller one to flash faster.',
    parts: [
      ...classicIds(astable555('timer', 'out', 1000, 10000, 47e-6)),
      res('led-resistor', 'out', 'led-a', 470),
      led('led', 'led-a', '-'),
    ],
  },
  {
    id: 'tone-generator',
    topic: '555-timer',
    title: 'Tone generator',
    summary: 'A 555 timer switches so fast that a buzzer plays a musical note.',
    run: 'Press **Run**, then select the buzzer to see the note it plays, about 690 Hz. Turn on sound to hear it. Change the 10 kΩ resistor or the capacitor to change the note.',
    parts: [
      ...classicIds(astable555('timer', 'out', 1000, 10000, 100e-9)),
      res('buzzer-resistor', 'out', 'buzz', 100),
      part('buzzer', 'passive-buzzer', { positive: 'buzz', negative: '-' }),
    ],
  },
  {
    id: 'pwm-dimmer',
    topic: '555-timer',
    title: 'PWM dimmer',
    summary:
      'A 555 timer flicks an LED on and off very fast. A knob sets how long it stays on, and so how bright it looks.',
    run: 'Press **Run**. Select the potentiometer and slide **Knob position**: one end makes the LED bright, the other makes it dim. Switching on and off fast like this is called pulse-width modulation (PWM).',
    parts: [
      part('timer', 'timer-555', {
        '1': '-',
        '2': 'thr',
        '3': 'out',
        '4': '+',
        '6': 'thr',
        '7': 'dis',
        '8': '+',
      }),
      res('r1', '+', 'dis', 1000),
      pot('pot', 'charge', 'wiper', 'discharge', 100000),
      diode('d-charge', 'charge', 'thr'),
      diode('d-discharge', 'thr', 'discharge'),
      res('r-discharge', 'dis', 'wiper', 1000),
      cap('c1', 'thr', '-', 100e-9),
      res('led-resistor', 'out', 'led-a', 470),
      led('led', 'led-a', '-'),
    ],
  },
];
