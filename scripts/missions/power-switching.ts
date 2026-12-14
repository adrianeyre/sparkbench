/**
 * Missions: discrete MOSFETs and JFETs (#271) and thyristors (#272). They use
 * the Transistors Topic until the Thyristors Topic
 * (#265) lands.
 */
import { JFET_FAMILY, MOSFET_FAMILY } from '../../src/model/definitions/fets';
import {
  button,
  ceramic,
  diode,
  ledWithResistor,
  part,
  res,
  toggle,
} from '../templates/specs/parts';
import { dimmerParts, fet, mainsPart, SAFETY } from '../templates/specs/power-switching';
import {
  all,
  any,
  current,
  exists,
  fam,
  MINUS,
  netVoltage,
  noShort,
  pin,
  PLUS,
  sameNet,
  sel,
  toggles,
  voltage,
  type MissionSpec,
} from './types';

const topic = 'transistors';
const resistorOf = (ohms: number) =>
  sel('resistor', { resistance: { min: ohms * 0.99, max: ohms * 1.01 } });
const resistorPin = (ohms: number, id: '1' | '2') => ({ part: resistorOf(ohms), pin: id });
const NEUTRAL = pin('mains-supply', 'N');

/** The UJT oscillator's capacitor charges past 4.5 V and empties below 3 V. */
const ujtFires = toggles(
  { keepRunning: 'keep-running', neverOn: 'never-fires', neverOff: 'never-fires' },
  (band, reason, window) => voltage(reason, 'ceramic-capacitor', band, { window }),
  3,
  4.5,
  0.03,
);

/** One check per member of a Family: the step passes with any member wired this way. */
const anyMember = (
  reason: string,
  members: readonly string[],
  wiring: (kind: string) => ReturnType<typeof sameNet>[],
) =>
  any(
    reason,
    members.map((kind) => all(wiring(kind))),
  );

export const POWER_SWITCHING_MISSIONS: MissionSpec[] = [
  {
    id: 'switch-a-motor-with-a-logic-level-mosfet',
    topic,
    title: 'Switch a motor with a logic-level MOSFET',
    summary:
      'A MOSFET is switched by the voltage on its gate, not by a current. Use one to run a motor.',
    complete:
      'Your MOSFET switch runs the motor. Almost no current flows into its gate, so even a weak signal can switch an amp or more.',
    parts: [
      toggle('switch', '+', 'in'),
      res('pull-down', 'in', '-', 100000),
      fet('mosfet', 'irlz44n-mosfet', 'in', 'motor-low'),
      part('motor', 'dc-motor', { positive: '+', negative: 'motor-low' }),
      diode('motor-diode', 'motor-low', '+', 'diode-1n4004'),
    ],
    steps: [
      {
        id: 'add-mosfet',
        text: 'Add an **IRLZ44N** MOSFET. Its source (S) goes to the black wire. Its drain (D) goes to the motor’s − lead. Its gate (G) goes to the switch and the 100 kΩ resistor. A 2N7000, BS170, IRF540N or AO3400 board fits the same way.',
        add: ['mosfet'],
        check: [
          exists('needs-mosfet', fam('n-channel-mosfets')),
          noShort(),
          anyMember('mosfet-not-wired', MOSFET_FAMILY, (kind) => [
            sameNet('mosfet-not-wired', pin(kind, 'source'), MINUS),
            sameNet('mosfet-not-wired', pin(kind, 'drain'), pin('dc-motor', 'negative')),
            sameNet('mosfet-not-wired', pin(kind, 'gate'), resistorPin(100000, '1')),
          ]),
        ],
      },
      {
        id: 'switch-on',
        text: 'Press **Run**. Select the switch and tick **Switch on**. The gate goes up to 9 V, and the motor spins.',
        tip: 'Press **Run**, then select the switch and tick **Switch on**.',
        check: [current('motor-current', 'dc-motor', { min: 0.02 }, { tooLow: 'motor-still' })],
        play: [{ set: ['switch', 'on', true] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-mosfet': 'Drag an **IRLZ44N** MOSFET from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'mosfet-not-wired':
        'Check the three legs: source (S) to the black wire, drain (D) to the motor’s − lead, gate (G) to the switch and the 100 kΩ resistor.',
      'motor-current': 'The motor is not getting enough current yet.',
      'motor-still':
        'The motor is still. Tick **Switch on** for the switch. If it is on, check the MOSFET’s legs.',
    },
    deeper: {
      'logic-level':
        'A **logic-level** MOSFET such as the IRLZ44N is fully on with only 5 V on its gate. A board’s output pin can drive it straight away. The gate is like a tiny capacitor: once it is charged, no more current flows in.',
      'pull-down':
        'The 100 kΩ resistor drains the gate when the switch is off. Without it, the gate would keep its charge and the motor might run on by itself.',
    },
  },
  {
    id: 'why-the-irf540n-stays-warm',
    topic,
    title: 'Why the IRF540N stays warm',
    summary:
      'An IRF540N switched from a 5 V signal is not fully on, so it gets warm. Find out why, then fix it.',
    complete:
      'With 9 V on its gate, the IRF540N’s resistance is less than half what it was. At a few amps that is the difference between a cool MOSFET and a hot one.',
    parts: [
      res('top', '+', 'logic', 10000),
      res('bottom', 'logic', '-', 10000),
      fet('mosfet', 'irf540n-mosfet', 'logic', 'coil-low'),
      part('solenoid', 'solenoid-12v', { '1': '+', '2': 'coil-low' }),
      diode('coil-diode', 'coil-low', '+', 'diode-1n4004'),
    ],
    steps: [
      {
        id: 'add-mosfet',
        text: 'The two resistors make 4.5 V, like the output pin of a 5 V board. Add an **IRF540N**. Gate (G) to the point between the resistors, drain (D) to the solenoid, source (S) to the black wire. Press **Run** and put the meter across the MOSFET: about 20 mV is left across it.',
        add: ['mosfet'],
        check: [
          exists('needs-mosfet', 'irf540n-mosfet'),
          noShort(),
          sameNet('source-not-to-minus', pin('irf540n-mosfet', 'source'), MINUS),
          sameNet('drain-not-to-coil', pin('irf540n-mosfet', 'drain'), pin('solenoid-12v', '2')),
          sameNet('gate-not-to-divider', pin('irf540n-mosfet', 'gate'), resistorPin(10000, '2')),
          netVoltage('gate-too-high', pin('irf540n-mosfet', 'drain'), { min: 0.012 }),
        ],
        play: [{ run: 0.5 }],
      },
      {
        id: 'full-gate',
        text: 'Now give the gate the full 9 V. Add a Wire from the gate’s column to the red + rail. Press **Run** again: the voltage across the MOSFET falls to about 7 mV.',
        link: [['logic', '+']],
        check: [
          sameNet('gate-not-to-plus', pin('irf540n-mosfet', 'gate'), PLUS),
          netVoltage('still-half-on', pin('irf540n-mosfet', 'drain'), { max: 0.01 }),
        ],
        play: [{ run: 0.5 }],
      },
    ],
    hints: {
      'needs-mosfet': 'Drag an **IRF540N** from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'source-not-to-minus':
        'The source (S, the right leg) must share a column with the black wire.',
      'drain-not-to-coil':
        'The drain (D, the middle leg) must share a column with the solenoid’s lower lead.',
      'gate-not-to-divider':
        'The gate (G, the left leg) must share a column with the point between the two resistors.',
      'gate-too-high':
        'The MOSFET has too little voltage across it for 4.5 V on its gate. Its gate must get only the 4.5 V from between the resistors.',
      'gate-not-to-plus': 'Add a Wire from the gate’s column to the red + rail.',
      'still-half-on':
        'The MOSFET still has too much voltage across it. Check the gate gets the full 9 V.',
    },
    deeper: {
      heat: 'Heat in a MOSFET is current squared times its on-resistance. From 4.5 V this IRF540N has about 0.13 Ω; from 9 V about 0.05 Ω. At 10 A, that is 13 W against 5 W. The first needs a big heatsink.',
      'logic-level':
        'The IRF540N is made to be driven with 10 V on its gate. For a 3.3 V or 5 V board, choose a logic-level MOSFET such as the IRLZ44N or the AO3400. Or drive the gate from a higher voltage through a small transistor.',
    },
  },
  {
    id: 'high-side-switch-with-a-p-channel-mosfet',
    topic,
    title: 'High-side switch with a P-channel MOSFET',
    summary:
      'A P-channel MOSFET sits on the + side and turns on when its gate is pulled low. Build one with an IRF9540.',
    complete:
      'Your high-side switch works. The IRF9540 turns on when its gate is pulled below its source, the opposite way to an N-channel MOSFET.',
    parts: [
      res('pull-up', '+', 'gate', 10000),
      button('button', 'gate', '-'),
      fet('mosfet', 'irf9540-mosfet', 'gate', 'out', '+'),
      ...ledWithResistor('led', 'out', '-', 'blue'),
    ],
    steps: [
      {
        id: 'add-mosfet',
        text: 'Add an **IRF9540**. Its source (S) goes to the red + rail. Its gate (G) goes to the 10 kΩ resistor and the button. Its drain (D) goes to the LED’s resistor. Press **Run**: the resistor holds the gate up at 9 V, so the LED stays off.',
        add: ['mosfet'],
        check: [
          exists('needs-mosfet', 'irf9540-mosfet'),
          noShort(),
          sameNet('source-not-to-plus', pin('irf9540-mosfet', 'source'), PLUS),
          sameNet('gate-not-to-pull-up', pin('irf9540-mosfet', 'gate'), resistorPin(10000, '2')),
          sameNet('drain-not-to-led', pin('irf9540-mosfet', 'drain'), resistorPin(470, '1')),
          current('led-on-too-soon', 'led', { max: 0.0005 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'press',
        text: 'Hold the button with **Press and hold**. It pulls the gate down to 0 V, 9 V below the source, and the LED lights.',
        tip: 'Press **Run**, select the button and use **Press and hold**.',
        check: [current('led-current', 'led', { min: 0.008 }, { tooLow: 'led-off' })],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-mosfet': 'Drag an **IRF9540** from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'source-not-to-plus': 'The source (S, the right leg) must reach the red + rail.',
      'gate-not-to-pull-up':
        'The gate (G, the left leg) must share a column with the 10 kΩ resistor and the button.',
      'drain-not-to-led':
        'The drain (D, the middle leg) must share a column with the LED’s resistor.',
      'led-on-too-soon':
        'The LED is on before the button is pressed. Check the gate is held up by the 10 kΩ resistor.',
      'led-current': 'The LED is not getting enough current yet.',
      'led-off': 'The LED is off. Hold the button with **Press and hold**.',
    },
    deeper: {
      'high-side':
        'Switching on the + side keeps the load joined to 0 V when it is off. Car lights and USB power switches work this way. P-channel MOSFETs have a little more on-resistance than N-channel ones of the same size.',
    },
  },
  {
    id: 'steady-current-from-a-jfet',
    topic,
    title: 'Steady current from a JFET',
    summary:
      'A JFET with its gate joined to its source passes a steady current, whatever the voltage. Light an LED with one.',
    complete:
      'Your JFET keeps the LED current steady. A JFET is on until its gate is made negative, so with the gate on the source it passes its full current, called I_DSS.',
    parts: [
      ...ledWithResistor('led', '+', 'drain', 'green', 100),
      part('jfet', '2n5457-jfet', { drain: 'drain', gate: '-', source: '-' }),
    ],
    steps: [
      {
        id: 'add-jfet',
        text: 'Add a **2N5457** JFET (a J201 works too). Its drain (D) goes to the LED’s short leg. Its source (S) and gate (G) both go to the black wire. Press **Run** and select the LED: a few milliamps flow.',
        add: ['jfet'],
        check: [
          exists('needs-jfet', fam('jfets')),
          noShort(),
          anyMember('jfet-not-wired', JFET_FAMILY, (kind) => [
            sameNet('jfet-not-wired', pin(kind, 'drain'), pin('led', 'cathode')),
            sameNet('jfet-not-wired', pin(kind, 'source'), MINUS),
            sameNet('jfet-not-wired', pin(kind, 'gate'), MINUS),
          ]),
          current('led-current', 'led', { min: 0.0004, max: 0.005 }, { tooLow: 'led-off' }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'change-battery',
        text: 'Select the battery and set its **Voltage** to 6 V. Press **Run** again. The LED current hardly changes: the JFET holds it steady.',
        tip: 'Select the battery and set **Voltage** to 6 V, then press **Run**.',
        check: [
          exists('battery-not-6v', 'battery', 1, { voltage: { min: 5.9, max: 6.1 } }),
          current('led-current', 'led', { min: 0.0004, max: 0.005 }, { tooLow: 'led-off' }),
        ],
        play: [{ set: ['supply', 'voltage', 6] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-jfet': 'Drag a **2N5457** or a **J201** JFET from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'jfet-not-wired':
        'Check the legs: drain (D) to the LED’s short leg, and both source (S) and gate (G) to the black wire.',
      'led-current': 'The LED current is not right yet.',
      'led-off': 'The LED is dark. Check the JFET’s drain reaches the LED’s short leg.',
      'battery-not-6v': 'Select the battery and set its **Voltage** to 6 V.',
    },
    deeper: {
      'two-jfets':
        'The J201 passes about 0.6 mA and pinches off with only about 0.8 V on its gate. The 2N5457 passes about 3 mA and needs about 1.8 V. That makes the J201 good for tiny signals, and the 2N5457 for bigger currents.',
    },
  },
  {
    id: 'latching-alarm-with-an-scr',
    topic: 'thyristors-and-power-switching',
    title: 'Latching alarm with an SCR',
    summary:
      'An alarm should keep going after the door closes again. An SCR does that: one pulse on its gate, and it stays on.',
    complete:
      'Your alarm latches. Once the SCR is on, its own current keeps it on. Only stopping that current, with the reset button, turns it off.',
    parts: [
      button('trigger', '+', 'trigger'),
      res('gate-resistor', 'trigger', 'gate', 1000),
      res('gate-cathode', 'gate', '-', 1000),
      part('scr', 'c106-scr', { anode: 'anode', cathode: '-', gate: 'gate' }),
      ...ledWithResistor('alarm', '+', 'anode', 'red'),
      button('reset', 'anode', '-'),
    ],
    steps: [
      {
        id: 'add-scr',
        text: 'Add a **C106** SCR. Its cathode (K) goes to the black wire. Its anode (A) goes to the LED’s short leg. Its gate (G) goes between the two 1 kΩ resistors. Press **Run**: the alarm stays dark.',
        add: ['scr'],
        check: [
          exists('needs-scr', 'c106-scr'),
          noShort(),
          sameNet('cathode-not-to-minus', pin('c106-scr', 'cathode'), MINUS),
          sameNet('anode-not-to-led', pin('c106-scr', 'anode'), pin('led', 'cathode')),
          sameNet('gate-not-to-resistors', pin('c106-scr', 'gate'), resistorPin(1000, '2')),
          current('alarm-on-too-soon', 'led', { max: 0.0005 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'trigger',
        text: 'Press the trigger button once, then let go. The LED lights and stays lit: the SCR has latched.',
        tip: 'Press **Run**, then press the trigger button and let it go.',
        check: [current('alarm-current', 'led', { min: 0.008 }, { tooLow: 'alarm-off' })],
        play: [
          { run: 0.1 },
          { stimulus: ['trigger', 'pressed', true] },
          { run: 0.05 },
          { stimulus: ['trigger', 'pressed', false] },
          { run: 0.3 },
        ],
      },
      {
        id: 'add-reset',
        text: 'Add a reset button from the SCR’s anode to the black wire. Trigger the alarm, then press reset. While it is pressed, all the current goes round the SCR. Let go, and the alarm stays off.',
        add: ['reset'],
        check: [
          any('reset-not-across', [
            sameNet('reset-not-across', pin('push-button', '1'), pin('c106-scr', 'anode')),
            sameNet('reset-not-across', pin('push-button', '2'), pin('c106-scr', 'anode')),
          ]),
          current('alarm-still-on', 'led', { max: 0.0005 }),
        ],
        play: [
          { stimulus: ['trigger', 'pressed', true] },
          { run: 0.05 },
          { stimulus: ['trigger', 'pressed', false] },
          { run: 0.2 },
          { stimulus: ['reset', 'pressed', true] },
          { run: 0.05 },
          { stimulus: ['reset', 'pressed', false] },
          { run: 0.3 },
        ],
      },
    ],
    hints: {
      'needs-scr': 'Drag a **C106** SCR from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'cathode-not-to-minus': 'The cathode (K) must share a column with the black wire.',
      'anode-not-to-led': 'The anode (A) must share a column with the LED’s short leg.',
      'gate-not-to-resistors': 'The gate (G) must share a column with the two 1 kΩ resistors.',
      'alarm-on-too-soon':
        'The alarm is on before anyone pressed the trigger. Check the gate is not joined to the + rail.',
      'alarm-current': 'The alarm LED is not getting enough current yet.',
      'alarm-off':
        'The alarm did not latch. Press the trigger button, then let go. Check the gate reaches the trigger’s resistor.',
      'reset-not-across':
        'The reset button must join the SCR’s anode to the black wire, so it can carry the current instead.',
      'alarm-still-on':
        'The alarm is still on. Press reset after the trigger, and check it joins the anode to the black wire.',
    },
    deeper: {
      latch:
        'Inside, an SCR is like two transistors, each holding the other on. Once on, it stays on while more than its holding current, a few milliamps, flows. On AC the current stops twice each cycle, so the SCR lets go by itself.',
    },
  },
  {
    id: 'lamp-dimmer-with-a-triac-and-diac',
    topic: 'thyristors-and-power-switching',
    title: 'Lamp dimmer with a TRIAC and DIAC',
    summary: `${SAFETY} A TRIAC dims a mains lamp by switching it on part-way through each half of the wave.`,
    complete:
      'Your dimmer works. The later the DIAC fires the TRIAC in each half-cycle, the less of the wave reaches the lamp, and the dimmer it glows.',
    supply: null,
    parts: dimmerParts(0.1),
    steps: [
      {
        id: 'add-triac',
        text: `${SAFETY} Add a **BT136** TRIAC. Its MT1 goes to the Mains supply’s neutral. Its MT2 goes to the lamp’s N terminal. Press **Run**: with nothing on its gate, the TRIAC stays off and the lamp is dark.`,
        add: ['triac'],
        check: [
          exists('needs-triac', 'bt136-triac'),
          sameNet('mt1-not-to-neutral', pin('bt136-triac', 'mt1'), NEUTRAL),
          sameNet('mt2-not-to-lamp', pin('bt136-triac', 'mt2'), pin('lamp-holder', 'N')),
          current('lamp-on-too-soon', 'lamp-holder', { max: 0.02 }),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'add-diac',
        text: 'Add a **DB3** DIAC from the capacitor to the TRIAC’s gate. Press **Run**. Each half-cycle the capacitor charges to about 32 V, the DIAC breaks over, and the TRIAC fires. The lamp lights.',
        add: ['diac'],
        check: [
          exists('needs-diac', 'db3-diac'),
          any('diac-not-wired', [
            all([
              sameNet('diac-not-wired', pin('db3-diac', 'a1'), pin('x2-safety-capacitor', '1')),
              sameNet('diac-not-wired', pin('db3-diac', 'a2'), pin('bt136-triac', 'gate')),
            ]),
            all([
              sameNet('diac-not-wired', pin('db3-diac', 'a2'), pin('x2-safety-capacitor', '1')),
              sameNet('diac-not-wired', pin('db3-diac', 'a1'), pin('bt136-triac', 'gate')),
            ]),
          ]),
          current('lamp-current', 'lamp-holder', { min: 0.15 }, { tooLow: 'lamp-dark' }),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'dim',
        text: 'Select the pot and set its **Wiper** to 1. The capacitor now charges more slowly, so the TRIAC fires later in each half-cycle. The lamp dims.',
        tip: 'Select the pot and set **Wiper** to 1, then press **Run**.',
        check: [current('lamp-too-bright', 'lamp-holder', { max: 0.12 })],
        play: [{ set: ['pot', 'wiper', 1] }, { run: 0.3 }],
      },
    ],
    hints: {
      'needs-triac': 'Drag a **BT136** TRIAC from the **Parts** drawer.',
      'mt1-not-to-neutral': 'The TRIAC’s MT1 must be wired to the Mains supply’s N terminal.',
      'mt2-not-to-lamp': 'The TRIAC’s MT2 must be wired to the lamp’s N terminal.',
      'lamp-on-too-soon':
        'The lamp is lit before the DIAC is in. Check the TRIAC is in series with the lamp, not across it.',
      'needs-diac': 'Drag a **DB3** DIAC from the **Parts** drawer.',
      'diac-not-wired': 'The DIAC must join the capacitor to the TRIAC’s gate.',
      'lamp-current': 'The lamp is not getting enough current yet.',
      'lamp-dark':
        'The lamp is dark. Check the DIAC joins the capacitor and the pot to the TRIAC’s gate.',
      'lamp-too-bright': 'The lamp is still bright. Set the pot’s **Wiper** to 1.',
    },
    deeper: {
      'phase-angle':
        'This is called **phase-angle** control. The TRIAC switches on part-way through each half-cycle and off again where the wave crosses zero. Light dimmers, fan speed controls and drill triggers all work this way.',
      diac: 'The DIAC makes the firing sharp. It does nothing until about 32 V, then it snaps on and dumps the capacitor into the gate. That gives the TRIAC a strong kick in both halves of the wave.',
    },
  },
  {
    id: 'switch-a-mains-lamp-with-an-opto-triac',
    topic: 'thyristors-and-power-switching',
    title: 'Switch a mains lamp with an opto-TRIAC',
    summary: `${SAFETY} A MOC3021 lets a 9 V switch turn on a mains lamp, with only light crossing between the two sides.`,
    complete:
      'Your opto-TRIAC switch works. The 9 V side and the mains side are never joined by a wire. That is how a board can switch mains safely.',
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
    steps: [
      {
        id: 'add-opto',
        text: `${SAFETY} Add a **MOC3021**. Pin 1 (its LED’s anode) goes to the 470 Ω resistor and pin 2 to the black wire. Pin 6 goes to the 100 Ω resistor, and pin 4 to the TRIAC’s gate.`,
        add: ['opto'],
        check: [
          exists('needs-opto', 'moc3021-opto-triac'),
          noShort(),
          sameNet('led-side-not-wired', pin('moc3021-opto-triac', '1'), resistorPin(470, '2')),
          sameNet('led-side-not-wired', pin('moc3021-opto-triac', '2'), MINUS),
          sameNet('triac-side-not-wired', pin('moc3021-opto-triac', '6'), resistorPin(100, '2')),
          sameNet(
            'triac-side-not-wired',
            pin('moc3021-opto-triac', '4'),
            pin('bt136-triac', 'gate'),
          ),
        ],
      },
      {
        id: 'switch-on',
        text: 'Select the switch and tick **Switch on**, then press **Run**. The MOC3021’s LED shines on its own small TRIAC. That fires the BT136, and the lamp lights.',
        tip: 'Select the switch and tick **Switch on**, then press **Run**.',
        check: [current('lamp-current', 'lamp-holder', { min: 0.2 }, { tooLow: 'lamp-dark' })],
        play: [{ set: ['switch', 'on', true] }, { run: 0.3 }],
      },
    ],
    hints: {
      'needs-opto': 'Drag a **MOC3021** from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'led-side-not-wired':
        'The LED side: pin 1 to the 470 Ω resistor, pin 2 to the black wire. Pin 1 has the dot.',
      'triac-side-not-wired':
        'The TRIAC side: pin 6 to the 100 Ω resistor, pin 4 to the BT136’s gate.',
      'lamp-current': 'The lamp is not getting enough current yet.',
      'lamp-dark':
        'The lamp is dark. Tick **Switch on**, and check the MOC3021 is the right way round: pin 1 has the dot.',
    },
    deeper: {
      isolation:
        'Inside the MOC3021, the LED and the light-driven TRIAC are kept apart by clear plastic that can stand off thousands of volts. Its small TRIAC can’t carry a lamp’s current, so it fires a bigger one, the BT136.',
      'switch-on-moment':
        'The MOC3021 fires the moment its LED lights, even at the top of the wave. Real circuits use a bigger resistor, about 360 Ω, to limit that first pulse. A MOC3041 waits for the wave to cross zero before it fires.',
    },
  },
  {
    id: 'buzz-with-a-ujt',
    topic: 'thyristors-and-power-switching',
    title: 'Buzz with a UJT',
    summary:
      'A 2N2646 unijunction transistor fires when its capacitor reaches a set voltage. Make it buzz a speaker.',
    complete:
      'Your UJT oscillator buzzes. The capacitor charges, the UJT fires and empties it into the speaker, and it starts again, about 200 times a second.',
    parts: [
      res('charge-resistor', '+', 'e', 47000),
      ceramic('timing-capacitor', 'e', '-', 100e-9),
      res('b2-resistor', '+', 'b2', 470),
      part('ujt', '2n2646-ujt', { emitter: 'e', b1: 'b1', b2: 'b2' }),
      part('speaker', 'speaker', { positive: 'b1', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-ujt',
        text: 'Add a **2N2646** UJT. Its emitter (E) goes to the capacitor and the 47 kΩ resistor. Its base 2 (B2) goes to the 470 Ω resistor. Its base 1 (B1) goes to the speaker. Press **Run** and put the oscilloscope on the capacitor.',
        add: ['ujt'],
        check: [
          exists('needs-ujt', '2n2646-ujt'),
          noShort(),
          sameNet(
            'emitter-not-to-capacitor',
            pin('2n2646-ujt', 'emitter'),
            pin('ceramic-capacitor', '1'),
          ),
          sameNet('b2-not-to-resistor', pin('2n2646-ujt', 'b2'), resistorPin(470, '2')),
          sameNet('b1-not-to-speaker', pin('2n2646-ujt', 'b1'), pin('speaker', 'positive')),
          ujtFires,
        ],
        play: [{ run: 0.1 }],
      },
      {
        id: 'lower-note',
        text: 'Make the note lower. Select the capacitor and set its **Capacitance** to 220 nF. Press **Run** again: it takes twice as long to charge, so the UJT fires half as often.',
        tip: 'Select the capacitor and set **Capacitance** to 220 nF, then press **Run**.',
        check: [
          exists('capacitor-not-220n', 'ceramic-capacitor', 1, {
            capacitance: { min: 2.1e-7, max: 2.3e-7 },
          }),
          ujtFires,
        ],
        play: [{ set: ['timing-capacitor', 'capacitance', 220e-9] }, { run: 0.1 }],
      },
    ],
    hints: {
      'capacitor-not-220n': 'Select the capacitor and set its **Capacitance** to 220 nF.',
      'needs-ujt': 'Drag a **2N2646** UJT from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'emitter-not-to-capacitor':
        'The emitter (E) must share a column with the capacitor and the 47 kΩ resistor.',
      'b2-not-to-resistor': 'Base 2 (B2) must share a column with the 470 Ω resistor.',
      'b1-not-to-speaker': 'Base 1 (B1) must share a column with the speaker’s + lead.',
      'keep-running': 'Press **Run** and let it run for a moment.',
      'never-fires':
        'The capacitor voltage is not going up and down. Check the emitter reaches the capacitor, and B1 and B2 are not swapped.',
    },
    deeper: {
      'intrinsic-standoff':
        'A UJT fires when its emitter reaches a fixed share of the voltage across its two bases, about 0.65 for a 2N2646, plus a diode drop. So the note hardly changes with the battery voltage. A bigger resistor or capacitor gives a lower note.',
    },
  },
];
