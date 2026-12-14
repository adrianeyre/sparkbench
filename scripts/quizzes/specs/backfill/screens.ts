/** Backfill Quizzes: #301 Screens and displays (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import { ledWithResistor, part as basePart, res } from '../../../templates/specs/parts';
import { at, battery, through } from '../helpers';

const topic = 'screens-and-displays';

/** The wide screens sit with their body to the left of their Pins, so the rails keep room for a link. */
const WIDE = new Set(['lcd-1602', 'lcd-2004-i2c', 'tft-ili9341', 'epaper-29']);
const part: typeof basePart = (id, def, pins, settings) => ({
  ...basePart(id, def, pins, settings),
  ...(WIDE.has(def) && { rotations: [180] }),
});

/** A module with only its power wired: the Quiz is about telling them apart. */
const powered = (id: string, def: string, vcc = 'vcc', gnd = 'gnd') =>
  part(id, def, { [vcc]: '+', [gnd]: '-' });

/** A resistor from + to a module's supply Pin: it shows how much the module draws. */
const drawLoop = (def: string, resistance: number, volts = 5, settings = {}): BoardSpec => ({
  supply: battery(volts),
  parts: [
    part('module', def, { vcc: 'vcc', gnd: '-' }, settings),
    res('resistor', '+', 'vcc', resistance),
  ],
});

/** A resistor from + to a module's backlight Pin. */
const backlightLoop = (
  def: string,
  pin: string,
  resistance: number,
  volts: number,
  supplyPin = 'vcc',
): BoardSpec => ({
  supply: battery(volts),
  parts: [
    res('resistor', '+', 'bl', resistance),
    part('module', def, { [supplyPin]: '+', gnd: '-', [pin]: 'bl' }),
  ],
});

/** A green power LED in series with a module's supply: it lights only if current flows through the module. */
const seriesModule = (def: string): BoardSpec => ({
  supply: battery(5),
  parts: [
    ...ledWithResistor('lamp', '+', 'vcc', 'green', 220),
    part('module', def, { vcc: 'vcc', gnd: '-' }),
  ],
});

/** The Nokia screen on 3.3 V, with a green LED in series with its backlight Pin. */
const nokiaLight = (): BoardSpec => ({
  supply: battery(3.3),
  parts: [
    ...ledWithResistor('lamp', '+', 'bl', 'green', 100),
    part('module', 'nokia-5110', { vcc: '+', gnd: '-', light: 'bl' }),
  ],
});

export const SCREENS: QuizSpec[] = [
  {
    id: 'find-lcds-and-the-nokia',
    type: 'find-the-part',
    topic,
    title: 'LCDs and the Nokia screen',
    summary:
      'A bare LCD, an LCD with a backpack and the old phone screen all show characters. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        powered('lcd16', 'lcd-1602', 'vdd', 'vss'),
        powered('lcd16i', 'lcd-1602-i2c'),
        powered('nokia', 'nokia-5110'),
        powered('oled', 'oled-screen'),
      ],
    },
    ask: ['nokia', 'lcd16', 'lcd16i', 'oled'],
  },
  {
    id: 'find-oleds-and-the-big-lcd',
    type: 'find-the-part',
    topic,
    title: 'Which OLED is which?',
    summary:
      'Three OLEDs differ in size, chip and bus, and a big 20×4 LCD sits beside them. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        powered('lcd20', 'lcd-2004-i2c'),
        powered('small', 'oled-128x32'),
        powered('big', 'oled-sh1106'),
        powered('spi', 'oled-spi'),
      ],
    },
    ask: ['big', 'lcd20', 'spi', 'small'],
  },
  {
    id: 'find-digit-displays',
    type: 'find-the-part',
    topic,
    title: 'Digits, letters and a small TFT',
    summary:
      'A small TFT, a four-digit display, a letter display and an LED matrix. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        powered('st7735', 'tft-st7735'),
        powered('digits', 'tm1637-display'),
        powered('letters', 'ht16k33-alphanumeric'),
        powered('matrix', 'max7219-matrix'),
      ],
    },
    ask: ['letters', 'matrix', 'st7735', 'digits'],
  },
  {
    id: 'find-the-touch-tft',
    type: 'find-the-part',
    topic,
    title: 'The 2.4 inch touch TFT',
    summary: 'The big TFT has a touch panel. Find it among a small TFT, an OLED and an LED matrix.',
    board: {
      supply: battery(5),
      parts: [
        powered('ili9341', 'tft-ili9341'),
        powered('st7735', 'tft-st7735'),
        powered('matrix', 'max7219-matrix'),
        powered('oled', 'oled-screen'),
      ],
    },
    ask: ['matrix', 'ili9341', 'st7735', 'oled'],
  },
  {
    id: 'find-addressable-led-modules',
    type: 'find-the-part',
    topic,
    title: 'Rings, strips and grids of LEDs',
    summary: 'Addressable LEDs come in rings, strips and grids. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        powered('ring12', 'led-ring-12'),
        powered('ring16', 'led-ring-16'),
        powered('strip', 'led-strip'),
        powered('grid', 'led-matrix-8x8'),
      ],
    },
    ask: ['strip', 'ring16', 'grid', 'ring12'],
  },
  {
    id: 'screen-backlight-voltages',
    type: 'predict-output',
    topic,
    title: 'Backlights and their resistors',
    summary:
      'A screen’s backlight Pin is a load with its own resistor inside. Put a resistor in front of it and work out the voltage at the Pin.',
    questions: [
      {
        id: 'nokia-backlight-pin',
        question:
          'A Nokia 5110 runs from 3.3 V. A 100 Ω resistor goes from 3.3 V to its backlight Pin. The backlight has 330 Ω inside. What is the voltage at the backlight Pin?',
        explain:
          'The two resistors make a divider: 100 Ω above 330 Ω. The Pin gets 330 ÷ 430 of 3.3 V, which is about 2.5 V.',
        board: backlightLoop('nokia-5110', 'light', 100, 3.3),
        target: at('nokia-5110', 'light'),
        byHand: (3.3 * 330) / 430,
      },
      {
        id: 'st7735-backlight-pin',
        question:
          'A 1.8" TFT is on 5 V. A 300 Ω resistor goes from 5 V to its LED Pin. The backlight draws like 150 Ω. What is the voltage at the LED Pin?',
        explain:
          'It is a divider: 300 Ω above 150 Ω. The Pin gets 150 ÷ 450 of 5 V, which is about 1.7 V. The backlight would be dim.',
        board: backlightLoop('tft-st7735', 'led', 300, 5),
        target: at('tft-st7735', 'led'),
        byHand: (5 * 150) / 450,
      },
      {
        id: 'ili9341-backlight-pin',
        question:
          'A 2.4" TFT is on 5 V. A 100 Ω resistor goes from 5 V to its LED Pin. The big backlight draws like 68 Ω. What is the voltage at the LED Pin?',
        explain:
          'It is a divider: 100 Ω above 68 Ω. The Pin gets 68 ÷ 168 of 5 V, which is about 2.0 V. The big screen takes more current than the small one, so the same resistor drops more.',
        board: backlightLoop('tft-ili9341', 'led', 100, 5),
        target: at('tft-ili9341', 'led'),
        byHand: (5 * 68) / 168,
      },
      {
        id: 'lcd1602-backlight-current',
        question:
          'The backlight of a 16×2 LCD has a 100 Ω resistor inside, then a white LED that drops about 3 V. A 220 Ω resistor goes from 5 V to its A Pin, and K goes to 0 V. About what current flows?',
        explain:
          'The resistors add to 320 Ω. The LED takes about 3 V, so 2 V is left across them. 2 ÷ 320 is about 6 mA. The real answer is a touch different because an LED’s drop changes with current.',
        board: {
          supply: battery(5),
          parts: [
            res('resistor', '+', 'a', 220),
            part('module', 'lcd-1602', { vdd: '+', vss: '-', a: 'a', k: '-' }),
          ],
        },
        target: through('resistor', 220),
        tolerance: 0.3,
        byHand: 2 / 320,
      },
      {
        id: 'lcd2004-supply-current',
        question:
          'A 20×4 LCD with a backpack draws like a 200 Ω resistor. A 100 Ω resistor goes between 5 V and its VCC. What current flows?',
        explain:
          'The two resistors are in series: 300 Ω in all. 5 V ÷ 300 Ω is about 17 mA. The backlight is the biggest part of that.',
        board: drawLoop('lcd-2004-i2c', 100),
        target: through('resistor', 100),
        byHand: 5 / 300,
      },
    ],
  },
  {
    id: 'display-supply-currents',
    type: 'predict-output',
    topic,
    title: 'How much do displays draw?',
    summary:
      'Every display takes some current from its supply, even when it shows nothing. Work out how much.',
    questions: [
      {
        id: 'epaper-refresh-current',
        question:
          'A 2.9" e-paper draws like a 600 Ω resistor while it refreshes. A 100 Ω resistor goes between 5 V and its VCC. What current flows?',
        explain: 'The total is 700 Ω. 5 V ÷ 700 Ω is about 7 mA.',
        board: drawLoop('epaper-29', 100),
        target: through('resistor', 100),
        byHand: 5 / 700,
      },
      {
        id: 'tm1637-supply-current',
        question:
          'A TM1637 display draws like a 150 Ω resistor. A 100 Ω resistor goes between 5 V and its VCC. What current flows?',
        explain: 'The total is 250 Ω. 5 V ÷ 250 Ω is 20 mA.',
        board: drawLoop('tm1637-display', 100),
        target: through('resistor', 100),
        byHand: 5 / 250,
      },
      {
        id: 'ht16k33-supply-current',
        question:
          'An HT16K33 letter display draws like a 150 Ω resistor. A 50 Ω resistor goes between 5 V and its VCC. What current flows?',
        explain: 'The total is 200 Ω. 5 V ÷ 200 Ω is 25 mA.',
        board: drawLoop('ht16k33-alphanumeric', 50),
        target: through('resistor', 50),
        byHand: 5 / 200,
      },
      {
        id: 'ring-16-idle-current',
        question:
          'A 16-LED ring takes about 1 mA for each LED even when they are dark, like a 312 Ω resistor. A 100 Ω resistor goes between 5 V and its VCC. What current flows?',
        explain:
          '16 LEDs × 1 mA is 16 mA at 5 V, which is 312 Ω. With 100 Ω added: 5 V ÷ 412 Ω is about 12 mA.',
        board: drawLoop('led-ring-16', 100),
        target: through('resistor', 100),
        byHand: 5 / 412.5,
      },
      {
        id: 'strip-30-idle-current',
        question:
          'A strip of 30 LEDs takes about 1 mA for each LED when dark. A 100 Ω resistor goes between 5 V and its VCC. What current flows?',
        explain:
          '30 LEDs × 1 mA is 30 mA at 5 V, which is about 167 Ω. With 100 Ω added: 5 V ÷ 267 Ω is about 19 mA.',
        board: drawLoop('led-strip', 100, 5, { length: 30 }),
        target: through('resistor', 100),
        byHand: 5 / (5 / 0.03 + 100),
      },
      {
        id: 'grid-idle-current',
        question:
          'An 8×8 LED grid has 64 LEDs and takes about 1 mA for each when dark. A 100 Ω resistor goes between 5 V and its VCC. What current flows?',
        explain:
          '64 LEDs × 1 mA is 64 mA at 5 V, which is about 78 Ω. With 100 Ω added: 5 V ÷ 178 Ω is about 28 mA.',
        board: drawLoop('led-matrix-8x8', 100),
        target: through('resistor', 100),
        byHand: 5 / (5 / 0.064 + 100),
      },
    ],
  },
  {
    id: 'screen-and-led-module-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Screens that stay dark',
    summary:
      'Each module is wired in series with a green power LED. One mistake stops the current, and the LED stays dark. Find the mistake in each Circuit.',
    questions: [
      {
        id: 'ring-16-no-ground',
        question: 'The power LED is dark, and so is the 16-LED ring. Which part has come loose?',
        hint: 'Check each of the ring’s power Pins.',
        explain:
          'The ring’s GND Pin is in a row of its own. The current has no way back to the supply, so nothing lights.',
        board: seriesModule('led-ring-16'),
        fault: { type: 'loosePin', part: 'module', pin: 'gnd' },
      },
      {
        id: 'lcd2004-no-power',
        question: 'The power LED is dark, and the 20×4 LCD shows nothing. What is wrong?',
        hint: 'Does the LCD’s VCC Pin join anything?',
        explain:
          'The VCC Pin is in a row of its own. With no power the backpack and the backlight both stay off, and the LED has nowhere to send its current.',
        board: seriesModule('lcd-2004-i2c'),
        fault: { type: 'loosePin', part: 'module', pin: 'vcc' },
      },
      {
        id: 'nokia-no-return',
        question: 'The Nokia screen’s backlight LED stays dark. What is wrong?',
        hint: 'Follow the current from the backlight Pin back to the supply.',
        explain:
          'The GND Pin is in a row of its own. The backlight current has no way back to the supply, so the LED stays dark.',
        board: nokiaLight(),
        fault: { type: 'loosePin', part: 'module', pin: 'gnd' },
      },
      {
        id: 'sh1106-no-return',
        question: 'The power LED is dark, and so is the 1.3" OLED. Which part has come loose?',
        hint: 'Check each of the OLED’s power Pins.',
        explain:
          'The GND Pin is in a row of its own. The current has no way back to the supply, so nothing lights.',
        board: seriesModule('oled-sh1106'),
        fault: { type: 'loosePin', part: 'module', pin: 'gnd' },
      },
      {
        id: 'tm1637-wrong-rail',
        question: 'The power LED is dark, and so is the stopwatch display. Which wire is wrong?',
        hint: 'Check which rail each power wire joins.',
        explain:
          'The GND wire is on the + rail instead of −. Both ends of the LED’s path are then at the same voltage, so no current flows.',
        board: seriesModule('tm1637-display'),
        fault: { type: 'otherRail', wire: { part: 'module', pin: 'gnd' } },
      },
      {
        id: 'strip-unplugged',
        question: 'The power LED is dark, and the LED strip never lights. What is wrong?',
        hint: 'Does the strip have both its power wires?',
        explain:
          'The strip’s GND wire is not plugged in properly. With no way back to the supply, no current flows.',
        board: seriesModule('led-strip'),
        fault: { type: 'unplug', wire: { part: 'module', pin: 'gnd' } },
      },
    ],
  },
];
