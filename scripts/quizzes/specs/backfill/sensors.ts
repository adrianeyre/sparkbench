/** Backfill Quizzes: #293 Sensors (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import { led, ledWithResistor, part, res } from '../../../templates/specs/parts';
import { across, at, battery, through } from '../helpers';

const topic = 'sensors';

/** A fixed resistor above a two-leg sensor, across the supply. */
const divider = (def: string, top: number, supply: number): BoardSpec => ({
  supply: battery(supply),
  parts: [res('top', '+', 'mid', top), part('sensor', def, { '1': 'mid', '2': '-' })],
});

/** A sensor with a pull-up above it, for a line-up of look-alikes. */
const sensorRow = (id: string, def: string, net: string, top = 10000) => [
  res(`${id}-top`, '+', net, top),
  part(id, def, { '1': net, '2': '-' }),
];

/** A three-pin module on the supply, its OUT on a net. */
const module3 = (id: string, def: string, out: string) =>
  part(id, def, { vcc: '+', gnd: '-', out });

/** A module with nothing but a supply, to read its OUT at rest. */
const moduleAtRest = (def: string, volts: number): BoardSpec => ({
  supply: battery(volts),
  parts: [module3('module', def, 'out')],
});

/** A sensor and a resistor in series with an LED: one loop that lights at rest. */
const sensorLoop = (def: string, resistance: number, colour: string): BoardSpec => ({
  parts: [
    part('sensor', def, { '1': '+', '2': 'a' }),
    res('resistor', 'a', 'b', resistance),
    led('led', 'b', '-', colour),
  ],
});

/** A module that holds OUT low at rest, so an LED between the supply and OUT lights. */
const moduleSink = (def: string, colour: string, resistance = 330, volts = 5): BoardSpec => ({
  supply: battery(volts),
  parts: [module3('module', def, 'out'), ...ledWithResistor('led', '+', 'out', colour, resistance)],
});

const I2C_PULL_UPS = [res('sda-pull-up', '+', 'sda', 4700), res('scl-pull-up', '+', 'scl', 4700)];

export const SENSORS: QuizSpec[] = [
  {
    id: 'find-light-and-heat-sensors',
    type: 'find-the-part',
    topic,
    title: 'Light, heat, bend and press',
    summary:
      'Six sensors that change their resistance look much alike. Find the LDRs, the thermistors, the flex sensor and the force sensor.',
    board: {
      supply: battery(9),
      parts: [
        ...sensorRow('gl5516', 'ldr-gl5516', 'a'),
        ...sensorRow('gl5539', 'ldr-gl5539', 'b'),
        ...sensorRow('ntc100k', 'ntc-thermistor-100k', 'c', 100000),
        ...sensorRow('ntc4k7', 'ntc-thermistor-4k7', 'd', 4700),
        ...sensorRow('flex', 'flex-sensor-short', 'e'),
        ...sensorRow('force', 'force-sensor-large', 'f'),
      ],
    },
    ask: ['ntc4k7', 'force', 'gl5539', 'flex', 'ntc100k', 'gl5516'],
  },
  {
    id: 'find-wet-sensors',
    type: 'find-the-part',
    topic,
    title: 'Sensors for water and soil',
    summary: 'Bare strips and a capacitive probe all tell you how wet something is. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        ...sensorRow('soil', 'soil-moisture-sensor', 'a'),
        ...sensorRow('level', 'water-level-sensor', 'b'),
        ...sensorRow('rain', 'rain-sensor', 'c'),
        part('capacitive', 'capacitive-soil-sensor', { gnd: '-', vcc: '+', aout: 'd' }),
      ],
    },
    ask: ['rain', 'capacitive', 'level', 'soil'],
  },
  {
    id: 'find-motion-and-sound-modules',
    type: 'find-the-part',
    topic,
    title: 'Motion and sound modules',
    summary:
      'Two modules watch for movement and three listen for noise. Find each one by its name.',
    board: {
      supply: battery(5),
      parts: [
        module3('pir', 'pir-sensor', 'a'),
        module3('mini', 'mini-pir-sensor', 'a'),
        module3('sound', 'sound-sensor', 'b'),
        module3('big', 'big-sound-sensor', 'b'),
        module3('knock', 'knock-sensor', 'b'),
      ],
    },
    ask: ['knock', 'big', 'mini', 'pir', 'sound'],
  },
  {
    id: 'find-detector-modules',
    type: 'find-the-part',
    topic,
    title: 'Detector modules',
    summary:
      'Small boards that sense a flame, a line, light, heat, gas, a magnet or a touch. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        module3('flame', 'flame-sensor', 'a'),
        module3('line', 'line-tracking-sensor', 'a'),
        module3('dark', 'dark-sensor-module', 'a'),
        module3('heat', 'heat-switch-module', 'b'),
        module3('water', 'water-sensor-module', 'b'),
        module3('gas', 'gas-sensor', 'b'),
        module3('reed', 'reed-module', 'c'),
        module3('touch', 'touch-sensor-module', 'c'),
      ],
    },
    ask: ['gas', 'touch', 'flame', 'water', 'reed', 'dark', 'heat', 'line'],
  },
  {
    id: 'find-magnet-sensors',
    type: 'find-the-part',
    topic,
    title: 'Sensors that feel a magnet',
    summary:
      'Two bare switches, a module and a Hall-effect chip all react to a magnet. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        part('reed-switch', 'reed-switch', { '1': '+', '2': 'a' }),
        part('door-switch', 'magnetic-door-switch', { '1': '+', '2': 'a' }),
        res('pull-down', 'a', '-', 10000),
        module3('reed-module', 'reed-module', 'b'),
        module3('hall', 'hall-sensor', 'b'),
      ],
    },
    ask: ['door-switch', 'hall', 'reed-switch', 'reed-module'],
  },
  {
    id: 'find-light-and-colour-chips',
    type: 'find-the-part',
    topic,
    title: 'Light and colour chips',
    summary:
      'Five small boards read light, colour, gestures or UV, four of them over I2C. Find each one.',
    board: {
      supply: battery(3.3),
      parts: [
        part('lux', 'bh1750', { vcc: '+', gnd: '-', scl: 'scl', sda: 'sda' }),
        part('rgb', 'tcs34725', { vin: '+', gnd: '-', scl: 'scl', sda: 'sda' }),
        part('gesture', 'apds9960', { vcc: '+', gnd: '-', scl: 'scl', sda: 'sda' }),
        part('uv', 'veml6070-uv-sensor', { vin: '+', gnd: '-', scl: 'scl', sda: 'sda' }),
        part('pulses', 'tcs3200', {
          vcc: '+',
          gnd: '-',
          out: 'freq',
          s0: '+',
          s1: '-',
          s2: '-',
          s3: '-',
        }),
        ...I2C_PULL_UPS,
      ],
    },
    ask: ['uv', 'pulses', 'lux', 'gesture', 'rgb'],
  },
  {
    id: 'find-infrared-parts',
    type: 'find-the-part',
    topic,
    title: 'Infrared parts',
    summary:
      'Some parts send infrared light and some see it. Find the phototransistor, the reflective sensor, the receiver, the remote and the line sensor.',
    board: {
      supply: battery(5),
      parts: [
        res('photo-top', '+', 'a', 10000),
        part('photo', 'ir-phototransistor', { c: 'a', e: '-' }),
        res('emitter-resistor', '+', 'ir-a', 220),
        res('reflect-top', '+', 'b', 10000),
        part('reflective', 'tcrt5000', { a: 'ir-a', k: '-', c: 'b', e: '-' }),
        part('receiver', 'ir-receiver', { out: 'rx', gnd: '-', vcc: '+' }),
        part('remote', 'ir-remote', {}),
        part('array', 'line-sensor-array', {
          gnd: '-',
          vcc: '+',
          d1: 'l1',
          d2: 'l2',
          d3: 'l3',
          d4: 'l4',
          d5: 'l5',
        }),
      ],
    },
    ask: ['array', 'remote', 'photo', 'receiver', 'reflective'],
  },
  {
    id: 'find-weighing-and-metering-parts',
    type: 'find-the-part',
    topic,
    title: 'Weighing and metering',
    summary:
      'A scale needs a load cell and an amplifier. A power meter needs a current sensor and a voltage sensor. Find each part.',
    board: {
      supply: battery(5),
      parts: [
        part('amplifier', 'hx711-module', {
          gnd: '-',
          vcc: '+',
          dt: 'dt',
          sck: 'sck',
          ep: 'e+',
          em: 'e-',
          am: 'a-',
          ap: 'a+',
        }),
        part('cell', 'load-cell', { ep: 'e+', em: 'e-', am: 'a-', ap: 'a+' }),
        part('power', 'ina219-module', {
          vcc: '+',
          gnd: '-',
          scl: 'scl',
          sda: 'sda',
          vinm: 'load',
          vinp: '+',
        }),
        res('load', 'load', '-', 330),
        part('current', 'acs712-module', {
          vcc: '+',
          out: 'amps',
          gnd: '-',
          ipp: '+',
          ipm: 'motor',
        }),
        res('motor-load', 'motor', '-', 100),
        part('volts', 'voltage-sensor-module', { s: 'volts', vin: '+', gnd: '-' }),
      ],
    },
    ask: ['volts', 'cell', 'current', 'amplifier', 'power'],
  },
  {
    id: 'find-weather-flow-and-touch-parts',
    type: 'find-the-part',
    topic,
    title: 'Weather, flow and touch',
    summary:
      'Two weather sensors that look alike, a flow sensor, a heart-rate sensor and a touch keypad. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        part('dht11', 'dht11', { vcc: '+', data: 'd11', gnd: '-' }),
        part('dht22', 'dht22', { vcc: '+', data: 'd22', gnd: '-' }),
        part('pulse', 'max30102-module', { vin: '+', gnd: '-', sda: 'sda', scl: 'scl' }),
        part('flow', 'water-flow-sensor', { vcc: '+', gnd: '-', out: 'pulses' }),
        part('keypad', 'touch-keypad-mpr121', { vcc: '+', gnd: '-', sda: 'sda', scl: 'scl' }),
        ...I2C_PULL_UPS,
      ],
    },
    ask: ['keypad', 'dht22', 'flow', 'pulse', 'dht11'],
  },
  {
    id: 'sensor-divider-voltages',
    type: 'predict-output',
    topic,
    title: 'Sensor dividers in a room',
    summary:
      'Each sensor sits under a resistor and has the resistance it has in a normal room. Predict the voltage or current.',
    questions: [
      {
        id: 'gl5516-in-room-light',
        question:
          'A 1 kΩ resistor sits above a GL5516 LDR across 9 V. In room light the LDR is about 0.91 kΩ. What is the voltage across the LDR?',
        explain:
          'The total is about 1.91 kΩ. The LDR gets 0.91 ÷ 1.91 of 9 V, which is about 4.3 V. In the dark its resistance would rise and so would its share.',
        board: divider('ldr-gl5516', 1000, 9),
        target: across('ldr-gl5516'),
        byHand: (9 * 0.91) / 1.91,
      },
      {
        id: 'gl5539-in-room-light',
        question:
          'A 10 kΩ resistor sits above a GL5539 LDR across 9 V. In room light this LDR is about 3.3 kΩ. What is the voltage across it?',
        explain:
          'The total is 13.3 kΩ. The LDR gets 3.3 ÷ 13.3 of 9 V, which is about 2.2 V. The GL5539 has more resistance than the GL5516 in the same light.',
        board: divider('ldr-gl5539', 10000, 9),
        target: across('ldr-gl5539'),
        byHand: (9 * 3.3) / 13.3,
      },
      {
        id: 'ntc-100k-at-25',
        question:
          'A 100 kΩ resistor sits above a 100 kΩ NTC thermistor across 9 V. The room is 25 °C, where the thermistor is 100 kΩ. What is the voltage across it?',
        explain:
          'The two are equal, so they share 9 V equally. The thermistor gets 4.5 V. A warmer room would lower its resistance and its voltage.',
        board: divider('ntc-thermistor-100k', 100000, 9),
        target: across('ntc-thermistor-100k'),
        byHand: 4.5,
      },
      {
        id: 'ntc-4k7-current',
        question:
          'A 4.7 kΩ resistor sits above a 4.7 kΩ NTC thermistor across 5 V. The room is 25 °C. What current flows through the thermistor?',
        explain: 'The total is 9.4 kΩ. 5 V ÷ 9400 Ω is about 0.53 mA.',
        board: divider('ntc-thermistor-4k7', 4700, 5),
        target: through('ntc-thermistor-4k7'),
        byHand: 5 / 9400,
      },
      {
        id: 'short-flex-current',
        question:
          'A 10 kΩ resistor sits above a short flex sensor across 5 V. Lying flat, the sensor is 10 kΩ. What current flows through it?',
        explain: 'The total is 20 kΩ. 5 V ÷ 20 000 Ω is 0.25 mA.',
        board: divider('flex-sensor-short', 10000, 5),
        target: through('flex-sensor-short'),
        byHand: 0.00025,
      },
      {
        id: 'large-force-untouched',
        question:
          'A 10 kΩ resistor sits above a large force sensor across 9 V. Untouched, the sensor is about 200 kΩ. What is the voltage across the sensor?',
        explain:
          'The total is about 210 kΩ. The sensor gets 200 ÷ 210 of 9 V, which is about 8.6 V. Nearly all the voltage is across it until someone presses.',
        board: divider('force-sensor-large', 10000, 9),
        target: across('force-sensor-large'),
        byHand: (9 * 200) / 210,
      },
      {
        id: 'water-level-dry',
        question:
          'A 10 kΩ resistor sits above a water level sensor across 5 V. With only a little water on it, the sensor is about 30 kΩ. What is the voltage across the sensor?',
        explain:
          'The total is 40 kΩ. The sensor gets 30 ÷ 40 of 5 V, which is 3.75 V. More water would lower its resistance and its voltage.',
        board: divider('water-level-sensor', 10000, 5),
        target: across('water-level-sensor'),
        byHand: 3.75,
      },
      {
        id: 'rain-pad-current',
        question:
          'A 10 kΩ resistor sits above a rain sensor pad across 9 V. In light drizzle the pad is about 40 kΩ. What current flows through it?',
        explain: 'The total is 50 kΩ. 9 V ÷ 50 000 Ω is 0.18 mA.',
        board: divider('rain-sensor', 10000, 9),
        target: through('rain-sensor'),
        byHand: 9 / 50000,
        tolerance: 0.15,
      },
    ],
  },
  {
    id: 'module-outputs-at-rest',
    type: 'predict-output',
    topic,
    title: 'Module outputs at rest',
    summary:
      'Each module senses nothing unusual. Predict the voltage on its OUT pin, or the current it lets an LED carry.',
    questions: [
      {
        id: 'flame-at-rest',
        question:
          'A flame sensor module has a 5 V supply and sees no flame. What is the voltage on its OUT pin?',
        explain:
          'A flame sensor pulls OUT low only when it sees a flame. At rest, a resistor inside holds OUT up at the supply: 5 V.',
        board: moduleAtRest('flame-sensor', 5),
        target: at('flame-sensor', 'out'),
        byHand: 5,
      },
      {
        id: 'line-sensor-over-white',
        question:
          'A line tracking sensor has a 5 V supply and sits 10 cm above plain paper. What is the voltage on its OUT pin?',
        explain:
          'The sensor pulls OUT low only when it is very close to a surface. At 10 cm, a resistor inside holds OUT up at the supply: 5 V.',
        board: moduleAtRest('line-tracking-sensor', 5),
        target: at('line-tracking-sensor', 'out'),
        byHand: 5,
      },
      {
        id: 'knock-at-rest',
        question:
          'A knock sensor module has a 5 V supply and nobody knocks. What is the voltage on its OUT pin?',
        explain:
          'A knock sensor pulls OUT low when it feels a knock. At rest a resistor holds OUT up at the supply: 5 V.',
        board: moduleAtRest('knock-sensor', 5),
        target: at('knock-sensor', 'out'),
        byHand: 5,
      },
      {
        id: 'reed-module-no-magnet',
        question:
          'A reed switch module has a 3.3 V supply and no magnet is near. What is the voltage on its OUT pin?',
        explain:
          'A magnet pulls OUT low by closing the reed switch. Without one, a resistor holds OUT up at the supply: 3.3 V.',
        board: moduleAtRest('reed-module', 3.3),
        target: at('reed-module', 'out'),
        byHand: 3.3,
      },
      {
        id: 'heat-switch-cool',
        question:
          'A heat switch module holds OUT low in a cool room. A 330 Ω resistor and a red LED run from the 5 V supply to OUT. The LED drops about 1.8 V. What current flows?',
        explain:
          'In a cool room the module’s switch joins OUT to ground, so the current has a way home. The resistor has 5 − 1.8 = 3.2 V across it. 3.2 V ÷ 330 Ω is about 9.7 mA.',
        board: moduleSink('heat-switch-module', 'red', 330, 5),
        target: through('led'),
        byHand: 3.2 / 330,
      },
      {
        id: 'gas-in-clean-air',
        question:
          'A gas sensor module holds OUT low in clean air. A 470 Ω resistor and a red LED run from the 9 V supply to OUT. The LED drops about 1.8 V. What current flows?',
        explain:
          'In clean air the module’s switch joins OUT to ground. The resistor has 9 − 1.8 = 7.2 V across it. 7.2 V ÷ 470 Ω is about 15 mA.',
        board: moduleSink('gas-sensor', 'red', 470, 9),
        target: through('led'),
        byHand: 7.2 / 470,
      },
      {
        id: 'water-module-dry',
        question:
          'A water sensor module holds OUT low while its pads are dry. A 1 kΩ resistor and a red LED run from the 5 V supply to OUT. The LED drops about 1.8 V. What current flows?',
        explain:
          'While the pads are dry the module’s switch joins OUT to ground. The resistor has 5 − 1.8 = 3.2 V across it. 3.2 V ÷ 1000 Ω is 3.2 mA.',
        board: moduleSink('water-sensor-module', 'red', 1000, 5),
        target: through('led'),
        byHand: 3.2 / 1000,
      },
      {
        id: 'voltage-module-on-nine',
        question:
          'A voltage sensor module measures a 9 V battery. It divides the voltage by 5. What is the voltage on its S pin?',
        explain:
          'The module’s two resistors share the battery’s voltage in a ratio of 4 to 1. The S pin gets one fifth of 9 V: 1.8 V.',
        board: {
          supply: battery(9),
          parts: [part('module', 'voltage-sensor-module', { s: 'volts', vin: '+', gnd: '-' })],
        },
        target: at('voltage-sensor-module', 's'),
        byHand: 1.8,
      },
    ],
  },
  {
    id: 'sensor-lamp-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Sensor lamp faults',
    summary:
      'Each sensor lights an LED at rest. One mistake has stopped it. Find the mistake in each Circuit.',
    questions: [
      {
        id: 'ldr-lamp-backwards',
        question:
          'The GL5516 lets current through in room light, but the LED stays dark. What is wrong?',
        hint: 'Check which way the LED faces.',
        explain: 'The LED is the wrong way round, so it blocks the current.',
        board: sensorLoop('ldr-gl5516', 330, 'yellow'),
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'ldr-lamp-huge-resistor',
        question: 'The LED is far too dim to see. Which part has the wrong value?',
        hint: 'Read the value of the resistor.',
        explain:
          'The resistor is 10 MΩ, far too big. About 330 Ω lets the LED light with the LDR in room light.',
        board: sensorLoop('ldr-gl5539', 330, 'yellow'),
        fault: { type: 'setting', part: 'resistor', setting: 'resistance', value: 10000000 },
      },
      {
        id: 'ntc-loose',
        question: 'The LED stays dark. Which part is in the wrong place?',
        hint: 'Check both legs of the thermistor.',
        explain: 'One leg of the thermistor is in a row of its own, so the loop is broken.',
        board: sensorLoop('ntc-thermistor-4k7', 220, 'red'),
        fault: { type: 'loosePin', part: 'sensor', pin: '1' },
      },
      {
        id: 'heat-led-backwards',
        question:
          'The heat switch module holds OUT low in a cool room, so the LED should light. It stays dark. What is wrong?',
        hint: 'Check which way the LED faces.',
        explain: 'The LED is the wrong way round, so it blocks the current.',
        board: moduleSink('heat-switch-module', 'red'),
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'gas-ground-loose',
        question:
          'In clean air the gas sensor module holds OUT low, so the LED should light. It stays dark. What is wrong?',
        hint: 'Check the module’s GND pin.',
        explain:
          'The module’s GND pin is in a row of its own. OUT has no path to ground, so no current flows through the LED.',
        board: moduleSink('gas-sensor', 'yellow'),
        fault: { type: 'loosePin', part: 'module', pin: 'gnd' },
      },
      {
        id: 'water-out-loose',
        question:
          'With dry pads the water sensor module holds OUT low, so the LED should light. It stays dark. What is wrong?',
        hint: 'Follow the module’s OUT pin to the LED.',
        explain:
          'The module’s OUT pin is in a row of its own. It joins nothing, so no current reaches the LED.',
        board: moduleSink('water-sensor-module', 'green'),
        fault: { type: 'loosePin', part: 'module', pin: 'out' },
      },
    ],
  },
];
