/** Backfill Quizzes: #299 Switches and buttons (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import { led, part, res } from '../../../templates/specs/parts';
import { at, battery, through } from '../helpers';

const topic = 'switches-and-buttons';

/** The legs of an n-way DIP switch not named in `used`, all on −, so none float. */
const dipPins = (n: number, used: Record<string, string>): Record<string, string> => ({
  ...Object.fromEntries(Array.from({ length: 2 * n }, (_, i) => [String(i + 1), '-'])),
  ...used,
});

const DC_24 = { def: 'dc-supply', settings: { voltage: 24 } } as const;
const DC_12 = { def: 'dc-supply', settings: { voltage: 12 } } as const;

/** A two-leg switch of any kind, then a 470 Ω resistor and an LED. */
const switchLoop = (id: string, def: string, settings: Record<string, boolean>): BoardSpec => ({
  supply: battery(9),
  parts: [
    part(id, def, { '1': '+', '2': 'feed' }, settings),
    res('resistor', 'feed', 'a', 470),
    led('led', 'a', '-'),
  ],
});

/** A switch of any kind in series with a resistor, across 9 V. */
const switchAndResistor = (
  def: string,
  settings: Record<string, boolean>,
  ohms: number,
  pins: Record<string, string> = { '1': '+', '2': 'feed' },
): BoardSpec => ({
  supply: battery(9),
  parts: [part('switch', def, pins, settings), res('resistor', 'feed', '-', ohms)],
});

/** A relay coil in series with a resistor across a supply. */
const coilLoop = (def: string, supply: BoardSpec['supply'], ohms: number): BoardSpec => ({
  supply,
  parts: [
    res('resistor', '+', 'coil-high', ohms),
    part('relay', def, { coil1: 'coil-high', coil2: '-', com: '-', no: '-', nc: '-' }),
  ],
});

/** A resistor pulls a pin up to 5 V. */
const pulledUp = (def: string, pins: Record<string, string>, pinName: string): BoardSpec => ({
  supply: battery(5),
  parts: [part('input', def, pins), res('pull-up', '+', pinName, 10000)],
});

export const SWITCHES: QuizSpec[] = [
  {
    id: 'find-look-alike-buttons',
    type: 'find-the-part',
    topic,
    title: 'Look-alike buttons',
    summary: 'Push buttons and on-off switches come in many shapes. Find each one on the board.',
    board: {
      parts: [
        part('plain', 'push-button', { '1': '+', '2': 'a' }),
        res('r1', 'a', '-', 1000),
        part('tactile', 'tactile-button-12mm', { '1': '+', '2': 'b' }),
        res('r2', 'b', '-', 1000),
        part('arcade', 'arcade-button', { '1': '+', '2': 'c' }),
        res('r3', 'c', '-', 1000),
        part('latching', 'latching-push-button', { '1': '+', '2': 'd' }),
        res('r4', 'd', '-', 1000),
        part('rocker', 'rocker-switch', { '1': '+', '2': 'e' }),
        res('r5', 'e', '-', 1000),
        part('mini', 'mini-toggle-switch', { '1': '+', '2': 'f' }),
        res('r6', 'f', '-', 1000),
        part('key', 'key-switch', { '1': '+', '2': 'g' }),
        res('r7', 'g', '-', 1000),
      ],
    },
    ask: ['arcade', 'key', 'tactile', 'latching', 'rocker', 'mini', 'plain'],
  },
  {
    id: 'find-look-alike-changeovers',
    type: 'find-the-part',
    topic,
    title: 'Look-alike changeovers and limit switches',
    summary: 'Changeover switches, limit switches and DIP switches look alike. Find each one.',
    board: {
      parts: [
        part('slide', 'slide-switch', { common: '+', '1': 'a', '2': 'b' }),
        res('r1', 'a', '-', 1000),
        res('r2', 'b', '-', 1000),
        part('toggle', 'spdt-toggle-switch', { common: '+', '1': 'c', '2': 'd' }),
        res('r3', 'c', '-', 1000),
        res('r4', 'd', '-', 1000),
        part('mini', 'mini-slide-switch', { common: '+', '1': 'e', '2': 'f' }),
        res('r5', 'e', '-', 1000),
        res('r6', 'f', '-', 1000),
        part('limit', 'limit-switch', { '1': '+', '2': 'g' }),
        res('r7', 'g', '-', 1000),
        part('roller', 'roller-microswitch', { '1': '+', '2': 'h' }),
        res('r8', 'h', '-', 1000),
        part('dip2', 'dip-switch-2', { '1': '+', '4': 'i' }),
        res('r9', 'i', '-', 1000),
      ],
    },
    ask: ['roller', 'dip2', 'mini', 'limit', 'toggle', 'slide'],
  },
  {
    id: 'find-big-dip-switch',
    type: 'find-the-part',
    topic,
    title: 'Small and big DIP switches',
    summary: 'A DIP switch can hold 2, 4 or 8 tiny switches. Find each size.',
    board: {
      parts: [
        part('dip2', 'dip-switch-2', { '1': '+', '4': 'a' }),
        res('r1', 'a', '-', 1000),
        part('dip4', 'dip-switch', { '1': '+', '8': 'b' }),
        res('r2', 'b', '-', 1000),
        part('dip8', 'dip-switch-8', { '1': '+', '16': 'c' }),
        res('r3', 'c', '-', 1000),
        part('limit', 'limit-switch', { '1': '+', '2': 'd' }),
        res('r4', 'd', '-', 1000),
      ],
    },
    ask: ['dip8', 'dip2', 'dip4', 'limit'],
  },
  {
    id: 'find-look-alike-relays',
    type: 'find-the-part',
    topic,
    title: 'Look-alike relays',
    summary: 'Relays look the same from outside but have different coils. Find each one.',
    board: {
      supply: DC_12,
      parts: [
        part('relay-5v', 'relay', { coil1: '+', coil2: '-', com: '+', no: 'a' }),
        res('r1', 'a', '-', 1000),
        part('relay-3v', 'relay-3v', { coil1: '+', coil2: '-', com: '+', no: 'b' }),
        res('r2', 'b', '-', 1000),
        part('relay-12v', 'relay-12v', { coil1: '+', coil2: '-', com: '+', no: 'c' }),
        res('r3', 'c', '-', 1000),
        part('relay-24v', 'relay-24v', { coil1: '+', coil2: '-', com: '+', no: 'd' }),
        res('r4', 'd', '-', 1000),
      ],
    },
    ask: ['relay-24v', 'relay-3v', 'relay-5v', 'relay-12v'],
  },
  {
    id: 'find-look-alike-inputs',
    type: 'find-the-part',
    topic,
    title: 'Keypads and input modules',
    summary: 'Keypads, a knob, a joystick and a 5-way switch. Find each one.',
    board: {
      parts: [
        part('keypad-4x4', 'keypad-4x4', { r1: 'a1', c1: 'a2' }),
        part('keypad-3x4', 'keypad-3x4', { r1: 'b1', c1: 'b2' }),
        part('keypad-1x4', 'keypad-1x4', { com: '-', k1: 'c1' }),
        part('encoder', 'rotary-encoder', { vcc: '+', gnd: '-', clk: 'd1' }),
        part('stick', 'joystick-module', { vcc: '+', gnd: '-', vrx: 'e1' }),
        part('nav', 'nav-switch', { com: '-', up: 'f1' }),
        part('ad', 'ad-keypad', { vcc: '+', gnd: '-', out: 'g1' }),
        res('r1', '+', 'a1', 10000),
        res('r2', '+', 'b1', 10000),
        res('r3', '+', 'c1', 10000),
        res('r4', '+', 'f1', 10000),
      ],
    },
    ask: ['keypad-3x4', 'stick', 'ad', 'keypad-4x4', 'nav', 'encoder', 'keypad-1x4'],
  },
  {
    id: 'switch-currents',
    type: 'predict-output',
    topic,
    title: 'What current gets through the switch?',
    summary: 'Each switch is on. Work out the current it passes.',
    questions: [
      {
        id: 'rocker-on',
        question:
          'A rocker switch (on) and a 1 kΩ resistor are in series across a 9 V battery. What current flows?',
        explain:
          'A closed switch has almost no resistance, so the resistor gets nearly all 9 V. Then 9 V ÷ 1000 Ω is 9 mA.',
        board: switchAndResistor('rocker-switch', { on: true }, 1000),
        target: through('resistor', 1000),
        byHand: 0.009,
      },
      {
        id: 'mini-toggle-on',
        question:
          'A mini toggle switch (on) and a 470 Ω resistor are in series across a 9 V battery. What current flows?',
        explain:
          'The switch is closed, so the resistor has all 9 V. Then 9 V ÷ 470 Ω is about 19 mA.',
        board: switchAndResistor('mini-toggle-switch', { on: true }, 470),
        target: through('resistor', 470),
        byHand: 0.0191,
      },
      {
        id: 'key-on',
        question:
          'A key switch (turned on) and a 2.2 kΩ resistor are in series across a 9 V battery. What current flows?',
        explain:
          'A key switch is an on-off switch you turn with a key. Turned on, it is closed. Then 9 V ÷ 2200 Ω is about 4.1 mA.',
        board: switchAndResistor('key-switch', { on: true }, 2200),
        target: through('resistor', 2200),
        byHand: 0.0041,
      },
      {
        id: 'latching-on',
        question:
          'A latching push button (clicked in) and a 330 Ω resistor are in series across a 9 V battery. What current flows?',
        explain:
          'A latching button stays closed after one click. The resistor has all 9 V, and 9 V ÷ 330 Ω is about 27 mA.',
        board: switchAndResistor('latching-push-button', { on: true }, 330),
        target: through('resistor', 330),
        byHand: 0.0273,
      },
      {
        id: 'spdt-side-two',
        question:
          'The middle leg of an SPDT toggle switch is on +. Side 1 has a 1 kΩ resistor and side 2 has a 470 Ω resistor. The switch is thrown to side 2. What current flows through the 470 Ω resistor?',
        explain:
          'A changeover switch joins its middle leg to one side only. On side 2, the 470 Ω resistor has all 9 V: 9 V ÷ 470 Ω is about 19 mA.',
        board: {
          supply: battery(9),
          parts: [
            part(
              'selector',
              'spdt-toggle-switch',
              { common: '+', '1': 'one', '2': 'two' },
              { on: true },
            ),
            res('side-one', 'one', '-', 1000),
            res('side-two', 'two', '-', 470),
          ],
        },
        target: through('resistor', 470),
        byHand: 0.0191,
      },
      {
        id: 'mini-slide-side-one',
        question:
          'The middle leg of a mini slide switch is on +. Side 1 has a 1 kΩ resistor and side 2 has a 470 Ω resistor. The switch is slid to side 1. What current flows through the 1 kΩ resistor?',
        explain:
          'With the switch on side 1, the 1 kΩ resistor has all 9 V. Then 9 V ÷ 1000 Ω is 9 mA. Side 2 gets nothing.',
        board: {
          supply: battery(9),
          parts: [
            part(
              'selector',
              'mini-slide-switch',
              { common: '+', '1': 'one', '2': 'two' },
              { on: false },
            ),
            res('side-one', 'one', '-', 1000),
            res('side-two', 'two', '-', 470),
          ],
        },
        target: through('resistor', 1000),
        byHand: 0.009,
      },
      {
        id: 'dip2-switch-two',
        question:
          'A 2-way DIP switch has switch 2 turned on and switch 1 off. Switch 2 joins leg 2 to leg 3. Leg 2 is on + and leg 3 feeds a 680 Ω resistor to −. What current flows?',
        explain:
          'Switch 2 is on, so leg 2 joins leg 3. The resistor has all 9 V: 9 V ÷ 680 Ω is about 13 mA.',
        board: {
          supply: battery(9),
          parts: [
            part('dip', 'dip-switch-2', dipPins(2, { '2': '+', '3': 'feed' }), {
              on1: false,
              on2: true,
            }),
            res('resistor', 'feed', '-', 680),
          ],
        },
        target: through('resistor', 680),
        byHand: 0.0132,
      },
      {
        id: 'dip8-switch-eight',
        question:
          'An 8-way DIP switch has switch 8 turned on. Switch 8 joins leg 8 to leg 9. Leg 8 is on + and leg 9 feeds a 1 kΩ resistor to −. What current flows?',
        explain:
          'Switch 8 is on, so leg 8 joins leg 9. The resistor has all 9 V: 9 V ÷ 1000 Ω is 9 mA.',
        board: {
          supply: battery(9),
          parts: [
            part('dip', 'dip-switch-8', dipPins(8, { '8': '+', '9': 'feed' }), { on8: true }),
            res('resistor', 'feed', '-', 1000),
          ],
        },
        target: through('resistor', 1000),
        byHand: 0.009,
      },
    ],
  },
  {
    id: 'relay-coil-currents',
    type: 'predict-output',
    topic: 'thyristors-and-power-switching',
    title: 'How much does a relay coil take?',
    summary: 'A relay coil is a resistor to a steady current. Each relay has its own.',
    questions: [
      {
        id: 'relay-3v-current',
        question:
          'A 3 V relay coil is about 25 Ω. It is in series with a 75 Ω resistor across 5 V. What current flows?',
        explain: 'The coil and resistor are in series: 25 + 75 = 100 Ω. Then 5 V ÷ 100 Ω is 50 mA.',
        board: coilLoop('relay-3v', battery(5), 75),
        target: through('resistor', 75),
        byHand: 0.05,
      },
      {
        id: 'relay-5v-current',
        question:
          'A 5 V relay coil is about 70 Ω. It is in series with a 30 Ω resistor across 5 V. What current flows?',
        explain: 'The total is 70 + 30 = 100 Ω. Then 5 V ÷ 100 Ω is 50 mA.',
        board: coilLoop('relay', battery(5), 30),
        target: through('resistor', 30),
        byHand: 0.05,
      },
      {
        id: 'relay-12v-current',
        question:
          'A 12 V relay coil is about 400 Ω. It is in series with a 200 Ω resistor across 12 V. What current flows?',
        explain: 'The total is 400 + 200 = 600 Ω. Then 12 V ÷ 600 Ω is 20 mA.',
        board: coilLoop('relay-12v', DC_12, 200),
        target: through('resistor', 200),
        byHand: 0.02,
      },
      {
        id: 'relay-24v-current',
        question:
          'A 24 V relay coil is about 1600 Ω. It is in series with a 400 Ω resistor across 24 V. What current flows?',
        explain: 'The total is 1600 + 400 = 2000 Ω. Then 24 V ÷ 2000 Ω is 12 mA.',
        board: coilLoop('relay-24v', DC_24, 400),
        target: through('resistor', 400),
        byHand: 0.012,
      },
      {
        id: 'relay-24v-coil-voltage',
        question:
          'A 24 V relay coil (1600 Ω) is in series with a 1600 Ω resistor across 24 V. What is the voltage across the coil? Will the relay pull in? (It needs about three quarters of 24 V.)',
        explain:
          'The two 1600 Ω parts share the 24 V equally, so the coil gets 12 V. That is only half of 24 V, so the relay does not pull in.',
        board: coilLoop('relay-24v', DC_24, 1600),
        target: { quantity: 'netVoltage', at: { part: { kind: 'relay-24v' }, pin: 'coil1' } },
        byHand: 12,
      },
    ],
  },
  {
    id: 'inputs-at-rest',
    type: 'predict-output',
    topic,
    title: 'What does each input read at rest?',
    summary:
      'Keypads and input modules pull a wire one way when pressed. Say what each reads at rest.',
    questions: [
      {
        id: 'keypad-1x4-rest',
        question:
          'A 1×4 keypad has its COM wire on −. Key 1 has a 10 kΩ pull-up to a 5 V supply. No key is pressed. What is the voltage at K1?',
        explain:
          'With no key pressed, nothing joins K1 to −. The pull-up holds it at 5 V. A pressed key would pull it to 0 V.',
        board: pulledUp('keypad-1x4', { com: '-', k1: 'k1' }, 'k1'),
        target: at('keypad-1x4', 'k1'),
        byHand: 5,
      },
      {
        id: 'keypad-4x4-rest',
        question:
          'A 4×4 keypad has row 1 pulled up to 5 V by a 10 kΩ resistor. Column 1 is on −. No key is pressed. What is the voltage at R1?',
        explain:
          'Each key is a switch between a row and a column. With none pressed, row 1 is not joined to column 1. The pull-up holds R1 at 5 V.',
        board: {
          supply: battery(5),
          parts: [
            part('input', 'keypad-4x4', { r1: 'r1', c1: '-' }),
            res('pull-up', '+', 'r1', 10000),
          ],
        },
        target: at('keypad-4x4', 'r1'),
        byHand: 5,
      },
      {
        id: 'keypad-3x4-rest',
        question:
          'A 3×4 keypad has row 2 pulled up to 5 V by a 10 kΩ resistor. Column 3 is on −. No key is pressed. What is the voltage at R2?',
        explain:
          'A key joins its row to its column only while pressed. At rest, the pull-up holds R2 at 5 V. Pressing the 6 key would pull it to 0 V.',
        board: {
          supply: battery(5),
          parts: [
            part('input', 'keypad-3x4', { r2: 'r2', c3: '-' }),
            res('pull-up', '+', 'r2', 10000),
          ],
        },
        target: at('keypad-3x4', 'r2'),
        byHand: 5,
      },
      {
        id: 'nav-rest',
        question:
          'A 5-way switch has COM on −. Its UP Pin has a 10 kΩ pull-up to 5 V. Nobody pushes it. What is the voltage at UP?',
        explain:
          'Pushing UP joins its Pin to COM, which is at 0 V. Nobody is pushing, so the pull-up holds the Pin at 5 V.',
        board: pulledUp('nav-switch', { com: '-', up: 'up' }, 'up'),
        target: at('nav-switch', 'up'),
        byHand: 5,
      },
      {
        id: 'joystick-centre',
        question:
          'A joystick module is on a 5 V supply, with its stick in the middle. What is the voltage at VRx?',
        explain:
          'Each axis is a potentiometer with the stick on its wiper. In the middle, the wiper is halfway, so VRx is half of 5 V: 2.5 V.',
        board: {
          supply: battery(5),
          parts: [part('stick', 'joystick-module', { vcc: '+', gnd: '-', vrx: 'x' })],
        },
        target: at('joystick-module', 'vrx'),
        byHand: 2.5,
      },
      {
        id: 'ad-keypad-rest',
        question:
          'An AD keypad is on a 5 V supply. No button is pressed. What is the voltage at OUT?',
        explain:
          'OUT is pulled up to the supply through 2 kΩ. With no button pressed, nothing pulls it down, so OUT sits at 5 V. Each button would pull it to a lower voltage of its own.',
        board: {
          supply: battery(5),
          parts: [part('keypad', 'ad-keypad', { vcc: '+', gnd: '-', out: 'out' })],
        },
        target: at('ad-keypad', 'out'),
        byHand: 5,
      },
      {
        id: 'encoder-rest',
        question:
          'A rotary encoder is on a 5 V supply. Its knob is still. What is the voltage at its CLK Pin?',
        explain:
          'The encoder has a 10 kΩ pull-up on CLK. While the knob is still, nothing pulls CLK down, so it reads 5 V.',
        board: {
          supply: battery(5),
          parts: [part('encoder', 'rotary-encoder', { vcc: '+', gnd: '-', clk: 'clk' })],
        },
        target: at('rotary-encoder', 'clk'),
        byHand: 5,
      },
    ],
  },
  {
    id: 'new-switch-faults',
    type: 'spot-the-fault',
    topic,
    title: 'More switch faults',
    summary: 'Each Circuit has a switch or a relay that should light the LED. Find what stops it.',
    questions: [
      {
        id: 'rocker-off',
        question: 'The rocker switch should light the LED, but it stays dark. Which part is wrong?',
        hint: 'A rocker switch has two ends. Which end is pressed down?',
        explain: 'The rocker switch is off, so the loop is open. Rock it the other way.',
        board: switchLoop('rocker', 'rocker-switch', { on: true }),
        fault: { type: 'setting', part: 'rocker', setting: 'on', value: false },
      },
      {
        id: 'latching-out',
        question: 'The latching button was pressed, but the LED stays dark. Which part is wrong?',
        hint: 'A latching button has to click in to stay closed.',
        explain:
          'The latching button is not clicked in, so it is open. It keeps the circuit open until you press it in.',
        board: switchLoop('latching', 'latching-push-button', { on: true }),
        fault: { type: 'setting', part: 'latching', setting: 'on', value: false },
      },
      {
        id: 'key-turned-off',
        question: 'The key switch should light the LED, but it stays dark. Which part is wrong?',
        hint: 'The key can turn two ways.',
        explain: 'The key is turned to off. Turn it to on to close the switch.',
        board: switchLoop('key', 'key-switch', { on: true }),
        fault: { type: 'setting', part: 'key', setting: 'on', value: false },
      },
      {
        id: 'toggle-wrong-side',
        question:
          'The LED is on side 2 of the SPDT toggle switch, but it stays dark. Which part is wrong?',
        hint: 'A changeover switch joins its middle leg to one side at a time. Which side has the LED?',
        explain:
          'The switch is thrown to side 1, where nothing is joined. Throw it to side 2 to feed the LED.',
        board: {
          supply: battery(9),
          parts: [
            part('selector', 'spdt-toggle-switch', { common: '+', '2': 'feed' }, { on: true }),
            res('resistor', 'feed', 'a', 470),
            led('led', 'a', '-', 'green'),
          ],
        },
        fault: { type: 'setting', part: 'selector', setting: 'on', value: false },
      },
      {
        id: 'dip8-loose',
        question:
          'Switch 1 of the 8-way DIP switch is on, but the LED stays dark. Which part is wrong?',
        hint: 'Switch 1 joins leg 1 to leg 16. Is each leg joined to something?',
        explain:
          'Leg 16 is in a row of its own. Switch 1 is on, but it leads nowhere, so the loop is open.',
        board: {
          supply: battery(9),
          parts: [
            part('dip', 'dip-switch-8', dipPins(8, { '1': '+', '16': 'feed' }), { on1: true }),
            res('resistor', 'feed', 'a', 470),
            led('led', 'a', '-', 'yellow'),
          ],
        },
        fault: { type: 'loosePin', part: 'dip', pin: '16' },
      },
      {
        id: 'relay-coil-loose',
        question:
          'The 24 V relay should click and light the LED, but it stays dark. Which part is in the wrong place?',
        hint: 'A relay needs current through its coil. Check both coil Pins.',
        explain:
          'One coil Pin is in a row of its own, so no current flows in the coil. Without that current there is no magnet, and the contacts never close.',
        board: {
          supply: DC_24,
          parts: [
            part('relay', 'relay-24v', { coil1: '+', coil2: '-', com: '+', no: 'feed' }),
            res('resistor', 'feed', 'a', 1000),
            led('led', 'a', '-', 'green'),
          ],
        },
        fault: { type: 'loosePin', part: 'relay', pin: 'coil2' },
      },
    ],
  },
];
