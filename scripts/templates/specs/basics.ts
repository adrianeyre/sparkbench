/** Templates: Basics, Resistors, and LEDs and diodes. */
import type { TemplateSpec } from '../layout';
import { button, diode, led, ledWithResistor, part, pot, res, toggle } from './parts';

export const BASICS: TemplateSpec[] = [
  {
    id: 'first-led',
    topic: 'basics',
    title: 'Your first LED',
    summary: 'A battery, a resistor and an LED: the simplest complete Circuit.',
    run: 'Press **Run** and the LED lights. Select the resistor and give it a bigger **Resistance**: less current flows and the LED gets dimmer.',
    parts: [...ledWithResistor('led', '+')],
  },
  {
    id: 'switched-led',
    topic: 'basics',
    title: 'Light switch',
    summary: 'A toggle switch opens and closes the loop, so the LED goes off and on.',
    run: 'Press **Run**, then select the switch and tick **Switch on**. The loop is complete and the LED lights. Untick it and the LED goes out.',
    parts: [toggle('switch', '+', 'feed'), ...ledWithResistor('led', 'feed', '-', 'green')],
  },
  {
    id: 'leds-in-series',
    topic: 'basics',
    title: 'LEDs in series',
    summary: 'Two LEDs share one path, so the same current flows through both.',
    run: 'Press **Run**. Both LEDs light with the same current. Each LED uses about 2 V, so the resistor gets what is left of the 9 V.',
    parts: [
      res('resistor', '+', 'a', 330),
      led('led1', 'a', 'b', 'red'),
      led('led2', 'b', '-', 'yellow'),
    ],
  },
  {
    id: 'leds-in-parallel',
    topic: 'basics',
    title: 'LEDs in parallel',
    summary: 'Two LEDs side by side, each with its own resistor and its own path.',
    run: 'Press **Run**. Each LED has its own path from + to −. Select one resistor and raise its **Resistance**: only that LED dims.',
    parts: [
      ...ledWithResistor('led1', '+', '-', 'red'),
      ...ledWithResistor('led2', '+', '-', 'blue', 330),
    ],
  },
  {
    id: 'doorbell',
    topic: 'basics',
    title: 'Doorbell',
    summary: 'Press a button and a buzzer sounds; let go and it stops.',
    run: 'Press **Run**, turn on sound, then select the button and hold **Press and hold**. The buzzer sounds only while the button is pressed.',
    parts: [
      button('button', '+', 'bell'),
      part('buzzer', 'active-buzzer', { positive: 'bell', negative: '-' }),
    ],
  },
  {
    id: 'motor-switch',
    topic: 'motors-and-movement',
    title: 'Motor on a switch',
    summary: 'A switch starts and stops a small DC motor.',
    run: 'Press **Run**, then select the switch and tick **Switch on**. The motor spins. A motor needs much more current than an LED.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      toggle('switch', '+', 'feed'),
      part('motor', 'dc-motor', { positive: 'feed', negative: '-' }),
    ],
  },
  {
    id: 'usb-led',
    topic: 'basics',
    title: 'USB-powered LED',
    summary: 'A USB adapter gives a steady 5 V, enough for an LED and a smaller resistor.',
    run: 'Press **Run**. The LED lights from 5 V. With less voltage than a 9 V battery, a 220 Ω resistor gives about the same current.',
    supply: { def: 'usb-supply' },
    parts: [...ledWithResistor('led', '+', '-', 'white', 220)],
  },
  {
    id: 'coin-cell-light',
    topic: 'power-supplies-and-batteries',
    title: 'Coin cell light',
    summary: 'A 3 V coin cell lights an LED; its own internal resistance helps limit the current.',
    run: 'Press **Run**. The LED glows from a single coin cell. Select the resistor and try a smaller value: the coin cell itself stops the current rising very far.',
    supply: { def: 'coin-cell' },
    parts: [...ledWithResistor('led', '+', '-', 'red', 47)],
  },
  {
    id: 'vibration-alert',
    topic: 'basics',
    title: 'Vibration alert',
    summary: 'A button runs a tiny vibration motor, like a phone buzzing in your pocket.',
    run: 'Press **Run**, then select the button and hold **Press and hold**. The motor spins its off-centre weight and the whole part shakes.',
    supply: { def: 'aa-battery', settings: { voltage: 1.5 } },
    parts: [
      button('button', '+', 'feed'),
      part('motor', 'vibration-motor', { positive: 'feed', negative: '-' }),
    ],
  },
  {
    id: 'perfboard-light',
    topic: 'basics',
    title: 'Soldered light',
    summary:
      'A resistor and an LED soldered to a perfboard, with solder bridges joining the Pads instead of breadboard strips.',
    run: 'Press **Run** and the LED lights. On a perfboard nothing is joined until you solder it: each leg has a solder joint, and the bridges between Pads carry the current from one part to the next.',
    parts: [],
    circuit: {
      boards: [{ id: 'pb', kind: 'perfboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
      components: [
        {
          id: 'battery',
          definitionId: 'battery',
          placement: { type: 'bench', position: { x: -70, y: 0, z: 20 } },
          rotation: 0,
          settings: { voltage: 9 },
        },
        {
          id: 'resistor',
          definitionId: 'resistor',
          placement: {
            type: 'board',
            boardId: 'pb',
            pins: { '1': { type: 'pad', padId: 'a1' }, '2': { type: 'pad', padId: 'a5' } },
          },
          rotation: 0,
          settings: { resistance: 470 },
        },
        {
          id: 'led',
          definitionId: 'led',
          placement: {
            type: 'board',
            boardId: 'pb',
            pins: {
              anode: { type: 'pad', padId: 'a6' },
              cathode: { type: 'pad', padId: 'a7' },
            },
          },
          rotation: 0,
          settings: { colour: 'red' },
        },
      ],
      wires: [
        {
          id: 'battery-positive',
          from: { type: 'pin', componentId: 'battery', pinId: 'positive' },
          to: { type: 'pad', boardId: 'pb', padId: 'b1' },
          bendPoints: [],
          colour: '#d62828',
        },
        {
          id: 'battery-negative',
          from: { type: 'pin', componentId: 'battery', pinId: 'negative' },
          to: { type: 'pad', boardId: 'pb', padId: 'b7' },
          bendPoints: [],
          colour: '#1d3557',
        },
      ],
      joints: [
        { id: 'joint-1', componentId: 'resistor', pinId: '1' },
        { id: 'joint-2', componentId: 'resistor', pinId: '2' },
        { id: 'joint-3', componentId: 'led', pinId: 'anode' },
        { id: 'joint-4', componentId: 'led', pinId: 'cathode' },
      ],
      bridges: [
        { id: 'battery-to-resistor', boardId: 'pb', from: 'a1', to: 'b1' },
        { id: 'resistor-to-led', boardId: 'pb', from: 'a5', to: 'a6' },
        { id: 'led-to-battery', boardId: 'pb', from: 'a7', to: 'b7' },
      ],
    },
  },
];
export const RESISTORS: TemplateSpec[] = [
  {
    id: 'voltage-divider',
    topic: 'resistors',
    title: 'Voltage divider',
    summary: 'Two resistors split the battery voltage; the middle point sits between + and −.',
    run: 'Press **Run**, open the **Multimeter** and touch the probes across the lower resistor: about 4.5 V. Make the top resistor bigger and the middle voltage falls.',
    parts: [res('top', '+', 'middle', 10000), res('bottom', 'middle', '-', 10000)],
  },
  {
    id: 'series-resistors',
    topic: 'resistors',
    title: 'Resistors in series',
    summary: 'Three resistors in a row add up, so the LED gets less current.',
    run: 'Press **Run**. The three resistors add up to 1.41 kΩ and the LED is dim. Select one and lower its **Resistance** to brighten the LED.',
    parts: [
      res('r1', '+', 'a', 470),
      res('r2', 'a', 'b', 470),
      res('r3', 'b', 'led-a', 470),
      led('led', 'led-a', '-'),
    ],
  },
  {
    id: 'parallel-resistors',
    topic: 'resistors',
    title: 'Resistors in parallel',
    summary:
      'Two resistors side by side give the current two paths, so the total resistance falls.',
    run: 'Press **Run**. Two 1 kΩ resistors in parallel act like 500 Ω, so the LED is brighter than through one. Raise one **Resistance** and watch it dim.',
    parts: [
      res('r1', '+', 'feed', 1000),
      res('r2', '+', 'feed', 1000),
      led('led', 'feed', '-', 'green'),
    ],
  },
  {
    id: 'dimmer-knob',
    topic: 'resistors',
    title: 'Dimmer knob',
    summary: 'A potentiometer works as a variable resistor to set how bright an LED is.',
    run: 'Press **Run**. Select the potentiometer and slide **Knob position**. The fixed resistor keeps the LED safe even at full brightness.',
    parts: [
      pot('pot', 'nc-end', 'wiper', '+', 10000),
      res('safety', 'wiper', 'led-a', 330),
      led('led', 'led-a', '-', 'yellow'),
    ],
  },
  {
    id: 'slide-fader',
    topic: 'resistors',
    title: 'Slide fader',
    summary: 'A slide potentiometer, like a mixing desk fader, sets an LED from off to bright.',
    run: 'Press **Run**. Select the slide potentiometer and move **Knob position** from one end to the other: the LED fades in and out.',
    parts: [
      pot('fader', '-', 'wiper', '+', 10000, 'slide-potentiometer'),
      res('safety', 'wiper', 'led-a', 220),
      led('led', 'led-a', '-', 'blue'),
    ],
  },
  {
    id: 'resistor-brightness',
    topic: 'resistors',
    title: 'Brightness steps',
    summary: 'Three LEDs with 470 Ω, 2.2 kΩ and 10 kΩ resistors show how resistance sets current.',
    run: 'Press **Run** and compare the three LEDs. Select each one to see its current: the bigger the resistor, the smaller the current.',
    parts: [
      ...ledWithResistor('bright', '+', '-', 'red', 470),
      ...ledWithResistor('medium', '+', '-', 'red', 2200),
      ...ledWithResistor('dim', '+', '-', 'red', 10000),
    ],
  },
  {
    id: 'trimmer-preset',
    topic: 'resistors',
    title: 'Preset with a trimmer',
    summary:
      'A trimmer potentiometer sets an LED brightness once, the way a factory calibrates a product.',
    run: 'Press **Run**. Select the trimmer and set **Knob position**. In a real build you would turn it with a screwdriver and then leave it alone.',
    parts: [
      pot('trimmer', 'nc-end', 'wiper', '+', 10000, 'trimmer-potentiometer'),
      res('safety', 'wiper', 'led-a', 470),
      led('led', 'led-a', '-', 'green'),
    ],
  },
  {
    id: 'fuse-protection',
    topic: 'resistors',
    title: 'Fuse protection',
    summary: 'A fuse sits in the supply line, ready to melt open if too much current flows.',
    run: 'Press **Run**. The LED draws far less than the fuse rating, so all is well. Select the resistor and set a tiny **Resistance** to see why fuses exist.',
    parts: [
      part('fuse', 'fuse', { '1': '+', '2': 'fused' }, { rating: 0.1 }),
      ...ledWithResistor('led', 'fused', '-', 'white'),
    ],
  },
  {
    id: 'bridge-balance',
    topic: 'resistors',
    title: 'Bridge balance',
    summary:
      'Two voltage dividers with an LED between their middles: it lights when they disagree.',
    run: 'Press **Run**. The two middles are far apart, so the LED lights. Select a 1 kΩ resistor and raise it to 10 kΩ: the LED dims. Do the same to the other 1 kΩ resistor. Now both sides match and the LED goes out.',
    parts: [
      res('left-top', '+', 'left', 10000),
      res('left-bottom', 'left', '-', 1000),
      res('right-top', '+', 'right', 1000),
      res('right-bottom', 'right', '-', 10000),
      res('led-resistor', 'right', 'led-a', 470),
      led('led', 'led-a', 'left', 'yellow'),
    ],
  },
];

export const LEDS: TemplateSpec[] = [
  {
    id: 'rgb-mixer',
    topic: 'leds-and-diodes',
    title: 'RGB colour mixer',
    summary:
      'Three switches turn the red, green and blue parts of one LED on and off to mix colours.',
    run: 'Press **Run**. Red and blue are on, so the LED glows purple. Select the switches and tick or untick **Switch on** to mix yellow, cyan or white.',
    parts: [
      toggle('red-switch', '+', 'r', true),
      toggle('green-switch', '+', 'g', false),
      toggle('blue-switch', '+', 'b', true),
      res('red-resistor', 'r', 'red', 470),
      res('green-resistor', 'g', 'green', 470),
      res('blue-resistor', 'b', 'blue', 330),
      part('rgb', 'rgb-led-cc', { red: 'red', green: 'green', blue: 'blue', common: '-' }),
    ],
  },
  {
    id: 'one-way-diode',
    topic: 'leds-and-diodes',
    title: 'One-way street',
    summary: 'Two diodes, one each way round: current passes one and is blocked by the other.',
    run: 'Press **Run**. The green LED lights through the forward diode; the red one stays dark because its diode is backwards. Turn either diode round to swap them.',
    parts: [
      diode('forward', '+', 'f'),
      ...ledWithResistor('green', 'f', '-', 'green'),
      diode('backward', 'b', '+'),
      ...ledWithResistor('red', 'b', '-', 'red'),
    ],
  },
  {
    id: 'zener-regulator',
    topic: 'leds-and-diodes',
    title: 'Zener regulator',
    summary: 'A Zener diode holds a steady 5.1 V even as the battery voltage changes.',
    run: 'Press **Run** and measure across the Zener with the **Multimeter**: about 5 V. Select the battery and change its **Voltage**: the Zener voltage hardly moves.',
    parts: [
      res('feed', '+', 'reg', 470),
      diode('zener', '-', 'reg', 'zener-diode'),
      ...ledWithResistor('led', 'reg', '-', 'green', 330),
    ],
  },
  {
    id: 'reverse-protection',
    topic: 'leds-and-diodes',
    title: 'Reverse-polarity guard',
    summary:
      'A Schottky diode in the supply stops damage if the battery goes in backwards, losing only 0.3 V.',
    run: 'Press **Run**. The LED lights through the Schottky diode. In a real gadget it means a backwards battery does no harm.',
    parts: [diode('guard', '+', 'safe', 'schottky-diode'), ...ledWithResistor('led', 'safe')],
  },
  {
    id: 'seven-segment',
    topic: 'leds-and-diodes',
    title: 'Seven-segment 7',
    summary: 'A seven-segment display is seven LEDs in one; lighting a, b and c draws a 7.',
    run: 'Press **Run** and read the 7. Each segment has its own resistor. Add Wires to light more segments and draw other digits.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      res('ra', '+', 'a', 330),
      res('rb', '+', 'b', 330),
      res('rc', '+', 'c', 330),
      part('display', 'seven-segment-cc', { a: 'a', b: 'b', c: 'c', com1: '-' }),
    ],
  },
  {
    id: 'led-colours',
    topic: 'leds-and-diodes',
    title: 'LED colours',
    summary:
      'Red, green and blue LEDs with equal resistors draw different currents, because each colour needs a different voltage.',
    run: 'Press **Run** and select each LED to see its current. Blue needs the most voltage, so with the same resistor it gets the least current.',
    parts: [
      ...ledWithResistor('red', '+', '-', 'red', 680),
      ...ledWithResistor('green', '+', '-', 'green', 680),
      ...ledWithResistor('blue', '+', '-', 'blue', 680),
    ],
  },
  {
    id: 'bridge-rectifier',
    topic: 'leds-and-diodes',
    title: 'Bridge rectifier',
    summary:
      'Four diodes in a bridge turn alternating current into current that only flows one way.',
    run: 'Press **Run**. The generator swaps direction 50 times a second, but the LED after the bridge always sees + on the same side. Put the **Oscilloscope** on the output to see the bumps.',
    supply: {
      def: 'function-generator',
      settings: { waveform: 'sine', frequency: 50, amplitude: 9, offset: 0 },
    },
    parts: [
      part('bridge', 'bridge-rectifier', { ac1: '+', ac2: '-', positive: 'dc', negative: 'gnd' }),
      res('led-resistor', 'dc', 'led-a', 470),
      led('led', 'led-a', 'gnd', 'yellow'),
    ],
  },
  {
    id: 'diode-drops',
    topic: 'leds-and-diodes',
    title: 'Diode voltage drops',
    summary:
      'Three kinds of diode each use up a different voltage, so their LEDs get different currents.',
    run: 'Press **Run** and select each LED to see its current. The germanium and Schottky diodes use about 0.3 V. The silicon one uses about 0.7 V, so its LED gets less.',
    supply: { def: 'lipo-battery' },
    parts: [
      diode('silicon', '+', 's'),
      ...ledWithResistor('silicon-led', 's', '-', 'red', 100),
      diode('schottky', '+', 'k', 'schottky-diode'),
      ...ledWithResistor('schottky-led', 'k', '-', 'red', 100),
      diode('germanium', '+', 'g', 'germanium-diode'),
      ...ledWithResistor('germanium-led', 'g', '-', 'red', 100),
    ],
  },
  {
    id: 'flyback-diode',
    topic: 'leds-and-diodes',
    title: 'Flyback diode',
    summary:
      'A diode across a relay coil soaks up the voltage spike when the transistor switches off.',
    run: 'Press **Run**, then select the button and hold **Press and hold**: the relay clicks over and the green LED lights. The diode across the coil protects the transistor when you let go.',
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 4700),
      part('transistor', 'npn-transistor', { collector: 'coil-low', base: 'base', emitter: '-' }),
      part('relay', 'relay', { coil1: '+', coil2: 'coil-low', com: '+', no: 'no', nc: 'nc' }),
      diode('flyback', 'coil-low', '+', 'rectifier-diode-3a'),
      ...ledWithResistor('green', 'no', '-', 'green'),
      ...ledWithResistor('red', 'nc', '-', 'red'),
    ],
  },
];
