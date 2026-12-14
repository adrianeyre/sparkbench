/** Backfill Quizzes: #304 Microcontroller boards, robots and basics (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import { ledWithResistor, part, toggle } from '../../../templates/specs/parts';
import { at, through } from '../helpers';

const topic = 'microcontroller-boards';

/** A board's rail pin feeding a resistor and an LED, back to the board's own GND. */
const railLed = (
  def: string,
  railPin: string,
  groundPin: string,
  ohms: number,
  colour = 'red',
): BoardSpec => ({
  supply: null,
  parts: [
    part('board', def, { [railPin]: 'rail', [groundPin]: '-' }),
    ...ledWithResistor('led', 'rail', '-', colour, ohms),
  ],
});

/** The same, but the resistor is the one mistake: far too small for the LED. */
const railLedWith = (def: string, railPin: string, groundPin: string, ohms: number): BoardSpec =>
  railLed(def, railPin, groundPin, ohms, 'green');

/**
 * A robot chassis (#304) with both wheel motors on a 4×AA pack through a
 * switch, and a status LED that shows the power is on.
 */
const robotOnPack = (ohms = 470, colour = 'red'): BoardSpec => ({
  supply: { def: 'battery-pack-4aa' },
  parts: [
    toggle('switch', '+', 'feed', true),
    part('robot', 'robot-chassis', {
      leftPlus: 'feed',
      leftMinus: '-',
      rightPlus: 'feed',
      rightMinus: '-',
    }),
    ...ledWithResistor('status', 'feed', '-', colour, ohms),
  ],
});

/** The same chassis with its two wheel motors in series across the pack. */
const robotInSeries = (): BoardSpec => ({
  supply: { def: 'battery-pack-4aa' },
  parts: [
    toggle('switch', '+', 'feed', true),
    part('robot', 'robot-chassis', {
      leftPlus: 'feed',
      leftMinus: 'middle',
      rightPlus: 'middle',
      rightMinus: '-',
    }),
  ],
});

export const BOARDS: QuizSpec[] = [
  {
    id: 'find-the-robot',
    type: 'find-the-part',
    topic: 'robots',
    title: 'Find the robot',
    summary:
      'A board runs a two-wheeled robot through a motor driver. Find the robot, its driver and its board.',
    board: {
      supply: { def: 'battery-pack-4aa' },
      parts: [
        part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          D4: 'left-a',
          D5: 'enable-left',
          D6: 'enable-right',
          D7: 'left-b',
          D8: 'right-a',
          D2: 'right-b',
          D9: 'head',
          D13: 'status',
        }),
        part('driver', 'motor-driver', {
          '1': 'enable-left',
          '2': 'left-a',
          '3': 'left-plus',
          '4': '-',
          '6': 'left-minus',
          '7': 'left-b',
          '8': '+',
          '9': 'enable-right',
          '10': 'right-a',
          '11': 'right-plus',
          '14': 'right-minus',
          '15': 'right-b',
          '16': 'logic',
        }),
        part('robot', 'robot-chassis', {
          leftPlus: 'left-plus',
          leftMinus: 'left-minus',
          rightPlus: 'right-plus',
          rightMinus: 'right-minus',
          servoSignal: 'head',
          servoPower: '+',
          servoGround: '-',
        }),
        ...ledWithResistor('status', 'status', '-', 'green', 470),
      ],
    },
    ask: ['robot', 'driver', 'board', 'status'],
  },
  {
    id: 'spot-the-board-fault',
    type: 'spot-the-fault',
    topic,
    title: 'Spot the board fault',
    summary: 'Each board lights an LED from its own 3.3 V or 5 V pin. Find what is wrong.',
    questions: [
      {
        id: 'uno-led-backwards',
        question: 'An Uno-style board feeds an LED from its 5V pin. The LED stays dark. Why?',
        hint: 'Check which way round the LED sits.',
        explain:
          'An LED only passes current one way. Its long leg (the anode) must face the 5V pin. Turn it round and it lights.',
        board: railLed('uno-board', '5V', 'GND', 330),
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'pico-w-loose-resistor',
        question:
          'A Pico W-style board feeds an LED from its 3V3 pin. The LED stays dark. What is wrong?',
        hint: 'Look at where the resistor’s legs go.',
        explain:
          'One leg of the resistor is in a column of its own, so it joins nothing. With a gap in the loop no current flows. Push the leg into the same column as the 3V3 pin’s Wire.',
        board: railLed('pico-w-board', '3V3', 'GND_4', 220),
        fault: { type: 'loosePin', part: 'led-resistor', pin: '1' },
      },
      {
        id: 'esp32-s3-tiny-resistor',
        question:
          'An ESP32-S3-style board feeds a green LED from its 3V3 pin through a tiny resistor. What goes wrong?',
        hint: 'How much resistance does the LED have to limit its current?',
        explain:
          'A resistor of 1 Ω does almost nothing to limit the current. The LED takes far more than it can stand, and it burns out. A few hundred ohms keeps it safe.',
        board: railLedWith('esp32-s3-board', '3V3', 'GND', 220),
        fault: { type: 'setting', part: 'led-resistor', setting: 'resistance', value: 1 },
      },
      {
        id: 'nodemcu-led-short',
        question:
          'A NodeMCU-style board feeds an LED from its 3V3 pin. The LED stays dark. What is wrong?',
        hint: 'Look at the LED’s legs.',
        explain:
          'The LED’s short leg is in a column of its own, so it joins nothing and the loop is broken. Push it into the same column as the board’s GND Wire.',
        board: railLed('nodemcu-board', '3V3', 'GND_3', 220),
        fault: { type: 'loosePin', part: 'led', pin: 'cathode' },
      },
    ],
  },
  {
    id: 'what-a-board-pin-gives',
    type: 'predict-output',
    topic,
    title: 'What a board pin gives',
    summary: 'Each board has a power pin at a set voltage. Work out what it gives an LED.',
    questions: [
      {
        id: 'uno-5v-current',
        question:
          'An Uno-style board’s 5V pin feeds a 330 Ω resistor and a red LED, which drops about 2 V. What current flows?',
        explain: 'The resistor takes 5 V − 2 V = 3 V. Then 3 V ÷ 330 Ω ≈ 9 mA.',
        board: railLed('uno-board', '5V', 'GND', 330),
        target: through('led'),
        byHand: 0.009,
      },
      {
        id: 'mega-5v-pin',
        question:
          'A Mega-style board’s 5V pin feeds a 330 Ω resistor and an LED. What voltage is on the 5V pin?',
        explain:
          'The board’s regulator holds the pin at 5 V. The LED takes a little current, but the regulator is strong enough that the voltage stays at 5 V.',
        board: railLed('mega-board', '5V', 'GND', 330),
        target: at('mega-board', '5V'),
        byHand: 5,
      },
      {
        id: 'pico-w-3v3-current',
        question:
          'A Pico W-style board’s 3V3 pin feeds a 220 Ω resistor and a red LED, which drops about 1.7 V. What current flows?',
        explain: 'The resistor takes 3.3 V − 1.7 V = 1.6 V. Then 1.6 V ÷ 220 Ω ≈ 7 mA.',
        board: railLed('pico-w-board', '3V3', 'GND_4', 220),
        target: through('led'),
        byHand: 0.0073,
      },
      {
        id: 'esp32-s3-3v3-pin',
        question:
          'An ESP32-S3-style board’s 3V3 pin feeds a 220 Ω resistor and an LED. What voltage is on the 3V3 pin?',
        explain:
          'This board runs at 3.3 V, not 5 V. Its regulator holds the 3V3 pin at 3.3 V while the LED glows.',
        board: railLed('esp32-s3-board', '3V3', 'GND', 220),
        target: at('esp32-s3-board', '3V3'),
        byHand: 3.3,
      },
      {
        id: 'esp32-3v3-current',
        question:
          'An ESP32-style board’s 3V3 pin feeds a 100 Ω resistor and a red LED, which drops about 1.8 V. What current flows?',
        explain: 'The resistor takes 3.3 V − 1.8 V = 1.5 V. Then 1.5 V ÷ 100 Ω = 15 mA.',
        board: railLed('esp32-board', '3V3', 'GND_2', 100),
        target: through('led'),
        byHand: 0.015,
      },
      {
        id: 'pro-mini-adapter-vcc',
        question:
          'A Pro Mini-style board has no USB socket, so a USB-serial adapter (its jumper on 5 V) plugs into its VCC and GND pins. The board’s VCC pin also feeds a 330 Ω resistor and a red LED. What voltage is on the VCC pin?',
        explain:
          'The adapter turns the computer’s USB into the board’s power and its Serial. Its VCC pin passes on the USB’s 5 V, so the board’s VCC sits at about 5 V while the LED glows. The board leaves the USB chip off to stay small, and you plug the adapter in when you need it.',
        board: {
          supply: null,
          parts: [
            part('usb', 'usb-serial-adapter', { vcc: 'vcc', gnd: '-' }),
            part('board', 'pro-mini-board', { VCC: 'vcc', GND: '-' }),
            ...ledWithResistor('led', 'vcc', '-', 'red', 330),
          ],
        },
        target: at('pro-mini-board', 'VCC'),
        byHand: 5,
      },
    ],
  },
  {
    id: 'robot-power-faults',
    type: 'spot-the-fault',
    topic: 'robots',
    title: 'Robot power faults',
    summary:
      'A switch sends a battery pack’s power to a robot’s two wheel motors, with an LED to show it is on. Find what is wrong.',
    questions: [
      {
        id: 'switch-off',
        question: 'The robot’s wheels don’t turn and the status LED is dark. What is wrong?',
        hint: 'Check the switch between the pack and the robot.',
        explain:
          'The switch is off, so the loop from the pack is open. Select it and tick **Switch on**: the wheels turn and the LED lights.',
        board: robotOnPack(),
        fault: { type: 'setting', part: 'switch', setting: 'on', value: false },
      },
      {
        id: 'loose-switch',
        question:
          'The switch is on, but the robot’s wheels don’t turn and the status LED is dark. What is wrong?',
        hint: 'Look at where the switch’s legs go.',
        explain:
          'One leg of the switch is in a row of its own, so it joins nothing. Power can’t reach the robot until the leg is back in the row with the robot’s Wires.',
        board: robotOnPack(),
        fault: { type: 'loosePin', part: 'switch', pin: '2' },
      },
      {
        id: 'status-led-backwards',
        question: 'The wheels turn, but the status LED stays dark. What is wrong?',
        hint: 'An LED only lets current through one way.',
        explain:
          'The LED is the wrong way round. Its long leg (the anode) must face the switched + side. Turn it round and it shows the robot has power.',
        board: robotOnPack(),
        fault: { type: 'reverse', part: 'status' },
      },
      {
        id: 'short-across-pack',
        question:
          'A Wire was added, and now the battery pack runs hot and the robot does nothing. What is wrong?',
        hint: 'Look for a Wire that joins + straight to −.',
        explain:
          'A Wire joins the + side straight to the − side. That is a short circuit: the pack drives a huge current through the Wire and nothing reaches the robot. Remove the Wire.',
        board: robotOnPack(),
        fault: { type: 'extraWire', from: '+', to: '-' },
      },
    ],
  },
  {
    id: 'robot-motor-sums',
    type: 'predict-output',
    topic: 'robots',
    title: 'Robot motor sums',
    summary:
      'A battery pack of four AA cells powers a robot’s wheel motors. Work out what the motors and its status LED get.',
    questions: [
      {
        id: 'motor-voltage',
        question:
          'A pack of four 1.5 V cells feeds both wheel motors through a switch, side by side. What voltage reaches the left motor’s L+ terminal?',
        explain:
          'Four cells in series give 4 × 1.5 V = 6 V. Side by side, each motor gets the whole 6 V, less a little lost inside the pack.',
        board: robotOnPack(),
        target: at('robot-chassis', 'leftPlus'),
        byHand: 6,
      },
      {
        id: 'motors-in-series',
        question:
          'Now the two motors are in series across the 6 V pack: L− joins R+. What voltage is at the point between them?',
        explain:
          'Two matching motors in series share the voltage equally, like two equal resistors. Each takes 3 V, so the point between them sits at 3 V.',
        board: robotInSeries(),
        target: at('robot-chassis', 'leftMinus'),
        byHand: 3,
      },
      {
        id: 'red-status-led',
        question:
          'A red status LED (about 2 V) and a 470 Ω resistor sit across the 6 V feed. What current does the LED take?',
        explain: 'The resistor takes 6 V − 2 V = 4 V. Then 4 V ÷ 470 Ω ≈ 8.5 mA.',
        board: robotOnPack(470, 'red'),
        target: through('led'),
        byHand: 0.0085,
      },
      {
        id: 'green-status-led',
        question:
          'Swap in a green status LED (about 2.1 V) and a 330 Ω resistor. What current does it take now?',
        explain: 'The resistor takes 6 V − 2.1 V = 3.9 V. Then 3.9 V ÷ 330 Ω ≈ 12 mA.',
        board: robotOnPack(330, 'green'),
        target: through('led'),
        byHand: 0.0118,
      },
    ],
  },
];
