/** Missions: Switches and buttons. */
import {
  button,
  diode,
  led,
  ledWithResistor,
  npn,
  part,
  res,
  toggle,
} from '../templates/specs/parts';
import {
  current,
  exists,
  MINUS,
  netVoltage,
  noShort,
  parallel,
  pin,
  PLUS,
  sameNet,
  sel,
  series,
  type MissionSpec,
} from './types';

const red = sel('led', { colour: { oneOf: ['red'] } });
const green = sel('led', { colour: { oneOf: ['green'] } });

export const SWITCHES: MissionSpec[] = [
  {
    id: 'pick-a-light',
    topic: 'switches-and-buttons',
    title: 'Pick a light',
    summary: 'A slide switch sends current one way or the other. Use it to pick a light.',
    complete:
      'Your slide switch picks a light. Its middle leg joins one side or the other, never both. So only one LED can be lit at a time.',
    parts: [
      part('selector', 'slide-switch', { common: '+', '1': 'one', '2': 'two' }, { on: false }),
      res('red-resistor', 'one', 'red-a', 470),
      led('red', 'red-a', '-', 'red'),
      res('green-resistor', 'two', 'green-a', 1000),
      led('green', 'green-a', '-', 'green'),
    ],
    steps: [
      {
        id: 'add-red',
        text: 'The slide switch has three legs. The middle one is joined to + by the red wire. Add a **red LED** after the 470 Ω resistor. Then press **Run**.',
        add: ['red'],
        check: [
          exists('needs-led', 'led'),
          noShort(),
          series('red-not-in-loop', ['resistor', red], pin('slide-switch', '1'), MINUS),
          current('red-current', red, { min: 0.005, max: 0.025 }, { tooLow: 'red-off' }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-green',
        text: 'Add a second **LED** after the 1 kΩ resistor, and set its **Colour** to green. Then select the switch and tick **Switch on**. Press **Run**.',
        add: ['green'],
        check: [
          series('green-not-in-loop', ['resistor', green], pin('slide-switch', '2'), MINUS),
          exists('switch-not-moved', 'slide-switch', 1, { on: { oneOf: [true] } }),
          current('green-current', green, { min: 0.004, max: 0.02 }, { tooLow: 'green-off' }),
          current('red-still-on', red, { max: 0.0005 }),
        ],
        play: [
          { set: ['green', 'colour', 'green'] },
          { set: ['selector', 'on', true] },
          { run: 0.2 },
        ],
      },
    ],
    hints: {
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'red-not-in-loop':
        'The LED’s long leg must share a column with the 470 Ω resistor, and its short leg must reach the − rail.',
      'red-current': 'The red LED current is not right yet.',
      'red-off':
        'The red LED is off. Is the slide switch still on its first side? Untick **Switch on**.',
      'green-not-in-loop':
        'The green LED’s long leg must share a column with the 1 kΩ resistor, and its short leg must reach the − rail. Is its **Colour** set to green?',
      'switch-not-moved': 'Select the slide switch and tick **Switch on** to move it across.',
      'green-current': 'The green LED current is not right yet.',
      'green-off': 'The green LED is off. Check the new Wire, and that **Switch on** is ticked.',
      'red-still-on':
        'The red LED is still lit. A slide switch only joins one side at a time: tick **Switch on**.',
    },
    deeper: {
      spdt: 'This kind of switch is called **SPDT**: single pole, double throw. One moving contact (the pole) can be thrown to either of two places. A plain on–off switch is **SPST**: it has only one place to go.',
    },
  },
  {
    id: 'staircase-light',
    topic: 'switches-and-buttons',
    title: 'Staircase light',
    summary:
      'Turn one light on or off from two places, like the switches at the top and bottom of the stairs.',
    complete:
      'You built a two-way switch. Each switch picks one of two wires. When both pick the same wire the light is on. Flip either one and they no longer match, so the light goes off.',
    parts: [
      part('upstairs', 'slide-switch', { common: '+', '1': 'x', '2': 'y' }, { on: false }),
      part('downstairs', 'slide-switch', { '1': 'x', '2': 'y-end', common: 'lamp' }, { on: true }),
      ...ledWithResistor('lamp', 'lamp', '-', 'yellow'),
    ],
    steps: [
      {
        id: 'add-downstairs',
        text: 'The upstairs switch is joined to +. Add a second **slide switch** for downstairs. Its middle leg goes by the lamp’s resistor. One outer leg goes in line with the upstairs switch’s first leg. Press **Run**: the lamp lights.',
        add: ['downstairs'],
        check: [
          exists('needs-switch', 'slide-switch', 2),
          noShort(),
          series('lamp-not-on-switch', ['resistor', 'led'], pin('slide-switch', 'common'), MINUS),
          current('lamp-current', 'led', { min: 0.005, max: 0.025 }, { tooLow: 'lamp-off' }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'second-wire',
        text: 'Now add the second **Wire** between the two switches, joining their other outer legs. Select the upstairs switch and tick **Switch on**: the lamp goes off. Then tick **Switch on** for the downstairs one too. The lamp is back!',
        link: [['y', 'y-end']],
        check: [
          exists('flip-both', 'slide-switch', 2, { on: { oneOf: [true] } }),
          current('lamp-current', 'led', { min: 0.005, max: 0.025 }, { tooLow: 'lamp-off' }),
        ],
        play: [
          { set: ['upstairs', 'on', true] },
          { run: 0.2 },
          { set: ['downstairs', 'on', true] },
          { run: 0.2 },
        ],
      },
    ],
    hints: {
      'needs-switch': 'Drag a slide switch from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'lamp-not-on-switch':
        'The downstairs switch’s middle leg must share a column with the lamp’s resistor.',
      'lamp-current': 'The lamp current is not right yet.',
      'lamp-off':
        'The lamp is off. The two switches must pick the same wire. Check that both are set the same way.',
      'flip-both': 'Tick **Switch on** for both slide switches.',
    },
    deeper: {
      'two-way':
        'Electricians call this **two-way switching**. The two wires between the switches are called **strappers**. For three or more switches, a special **intermediate** switch in the middle swaps the two strappers over.',
    },
  },
  {
    id: 'binary-on-switches',
    topic: 'switches-and-buttons',
    title: 'Binary on switches',
    summary: 'Four tiny switches light four LEDs. Use them to show a number in binary.',
    complete:
      'You showed 5 in binary: 0101. Each switch is one **bit**. Read the LEDs as 8, 4, 2 and 1. Add up the ones that are lit: 4 + 1 = 5.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      part(
        'dip',
        'dip-switch',
        { '1': '+', '2': '+', '3': '+', '4': '+', '8': 'b1', '7': 'b2', '6': 'b3', '5': 'b4' },
        { on1: false, on2: true, on3: false, on4: true },
      ),
      ...ledWithResistor('bit8', 'b1', '-', 'red', 330),
      ...ledWithResistor('bit4', 'b2', '-', 'red', 330),
      ...ledWithResistor('bit2', 'b3', '-', 'red', 330),
      res('bit1-resistor', 'b4', 'bit1-a', 330),
      led('bit1', 'bit1-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-dip',
        text: 'Add the **DIP switch**. Its top four legs join + through the red wires. Each bottom leg feeds one LED.',
        add: ['dip'],
        check: [
          exists('needs-dip', 'dip-switch'),
          noShort(),
          sameNet('dip-not-to-plus', pin('dip-switch', '1'), PLUS),
          sameNet('dip-not-to-leds', pin('dip-switch', '8'), pin('resistor', '1')),
        ],
      },
      {
        id: 'show-five',
        text: 'The last LED, for the 1s, is missing. Add it after its resistor. Now show 5, which is 4 + 1. Select the DIP switch and tick **Switch 2 on** and **Switch 4 on**. Press **Run**.',
        add: ['bit1'],
        check: [
          exists('needs-led', 'led', 4),
          netVoltage('eights-on', pin('dip-switch', '8'), { max: 2.5 }),
          netVoltage('fours-off', pin('dip-switch', '7'), { min: 4 }),
          netVoltage('twos-on', pin('dip-switch', '6'), { max: 2.5 }),
          netVoltage('ones-off', pin('dip-switch', '5'), { min: 4 }),
        ],
        play: [{ set: ['dip', 'on2', true] }, { set: ['dip', 'on4', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-dip': 'Drag a DIP switch (4-way) from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'dip-not-to-plus': 'The DIP switch’s top legs must be in the columns with the red wires.',
      'dip-not-to-leds': 'The DIP switch’s bottom legs must share columns with the LED resistors.',
      'needs-led': 'Add the fourth LED after the last resistor.',
      'eights-on': 'The 8s LED is lit. 5 has no 8 in it: untick **Switch 1 on**.',
      'fours-off': 'The 4s LED is off. Tick **Switch 2 on**.',
      'twos-on': 'The 2s LED is lit. 5 has no 2 in it: untick **Switch 3 on**.',
      'ones-off':
        'The 1s LED is off. Tick **Switch 4 on**, and check the new LED faces the right way.',
    },
    deeper: {
      counting:
        'Four bits count from 0000 (0) to 1111 (15): 16 numbers. Each extra bit doubles the count, so eight bits, one **byte**, give 256 numbers. Computers store everything this way.',
    },
  },
  {
    id: 'tip-over-alarm',
    topic: 'switches-and-buttons',
    title: 'Tip-over alarm',
    summary: 'A tilt switch keeps a buzzer quiet while it stands up. Tip it over and it sounds.',
    complete:
      'Your alarm works. Upright, the tilt switch holds the transistor’s base at 0 V, so the buzzer is off. Tipped over, the switch opens. The 10 kΩ resistor pulls the base up and the transistor turns the buzzer on.',
    parts: [
      res('pull-up', '+', 'base', 10000),
      part('tilt', 'tilt-switch', { '1': 'base', '2': '-' }),
      npn('transistor', 'collector', 'base'),
      part('buzzer', 'active-buzzer', { positive: '+', negative: 'collector' }),
    ],
    steps: [
      {
        id: 'add-tilt',
        text: 'Add a **tilt switch** from the transistor’s base to the black wire. Press **Run**. While it stands up, the switch is closed. It holds the base near 0 V.',
        add: ['tilt'],
        check: [
          exists('needs-tilt', 'tilt-switch'),
          noShort(),
          sameNet('tilt-not-to-base', pin('tilt-switch', '1'), pin('npn-transistor', 'base')),
          sameNet('tilt-not-to-minus', pin('tilt-switch', '2'), MINUS),
          netVoltage('base-high', pin('npn-transistor', 'base'), { max: 0.3 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-buzzer',
        text: 'Add the **active buzzer**: its + leg to the red wire, its − leg to the transistor’s collector. Press **Run**. Then select the tilt switch and raise **Tilt** to 60°.',
        add: ['buzzer'],
        check: [
          series(
            'buzzer-not-on-collector',
            ['active-buzzer'],
            PLUS,
            pin('npn-transistor', 'collector'),
          ),
          current('buzzer-current', 'active-buzzer', { min: 0.005 }, { tooLow: 'buzzer-quiet' }),
        ],
        play: [{ run: 0.1 }, { stimulus: ['tilt', 'tilt', 60] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-tilt': 'Drag a tilt switch from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'tilt-not-to-base':
        'One leg of the tilt switch must share a column with the transistor’s base.',
      'tilt-not-to-minus': 'The other leg of the tilt switch must reach the − rail.',
      'base-high': 'The base is not held low. Is the tilt switch upright? Set **Tilt** back to 0°.',
      'buzzer-not-on-collector':
        'The buzzer’s + leg goes to the + rail and its − leg to the transistor’s collector.',
      'buzzer-current': 'The buzzer is not sounding yet.',
      'buzzer-quiet': 'The buzzer is quiet. Select the tilt switch and raise **Tilt** past 45°.',
    },
    deeper: {
      'pull-up':
        'The 10 kΩ resistor is a **pull-up**. It gently pulls the base towards +. The closed switch is much stronger and wins, holding the base at 0 V. When the switch opens, the pull-up wins and the transistor turns on.',
    },
  },
  {
    id: 'end-stop-alert',
    topic: 'switches-and-buttons',
    title: 'End stop alert',
    summary:
      'A microswitch tells a machine it has hit the end. Make it light an LED and sound a buzzer.',
    complete:
      'Your end stop works. When a moving part presses the lever, the microswitch closes. The LED and the buzzer sit side by side after it, so both get the full voltage.',
    parts: [
      part('limit', 'limit-switch', { '1': '+', '2': 'hit' }),
      ...ledWithResistor('led', 'hit', '-', 'red'),
      part('buzzer', 'active-buzzer', { positive: 'hit', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-microswitch',
        text: 'Add a **microswitch** from the red wire to the LED’s resistor. Press **Run**. Select it and use **Press and hold**, as a moving part would. The LED lights.',
        add: ['limit'],
        check: [
          exists('needs-microswitch', 'limit-switch'),
          noShort(),
          series('microswitch-not-in-loop', ['limit-switch', 'resistor', 'led']),
          current('led-current', 'led', { min: 0.005, max: 0.025 }, { tooLow: 'led-off' }),
        ],
        play: [{ stimulus: ['limit', 'pressed', true] }, { run: 0.2 }],
        carry: false,
      },
      {
        id: 'add-buzzer',
        text: 'Add an **active buzzer** beside the LED. Its + leg goes after the microswitch, and its − leg to the − rail. Press **Run** and press the lever again.',
        add: ['buzzer'],
        check: [
          sameNet(
            'buzzer-not-after-switch',
            pin('active-buzzer', 'positive'),
            pin('limit-switch', '2'),
          ),
          sameNet('buzzer-not-to-minus', pin('active-buzzer', 'negative'), MINUS),
          current('buzzer-current', 'active-buzzer', { min: 0.005 }, { tooLow: 'buzzer-quiet' }),
        ],
        play: [{ run: 0.2 }],
      },
    ],
    hints: {
      'needs-microswitch': 'Drag a microswitch from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'microswitch-not-in-loop':
        'The microswitch, resistor and LED must make one loop: + rail, microswitch, resistor, LED, − rail.',
      'led-current': 'The LED current is not right yet.',
      'led-off': 'The LED is off. Select the microswitch and hold **Press and hold**.',
      'buzzer-not-after-switch':
        'The buzzer’s + leg must share a column with the microswitch’s free leg.',
      'buzzer-not-to-minus': 'The buzzer’s − leg must reach the − rail.',
      'buzzer-current': 'The buzzer is not sounding yet.',
      'buzzer-quiet':
        'The buzzer is quiet. Is the lever pressed? Check the buzzer’s + leg is on the microswitch side.',
    },
    deeper: {
      'nc-no':
        'Real microswitches often have three legs: common, **normally open** (NO) and **normally closed** (NC). A 3D printer uses NC end stops: if a wire breaks, the printer sees "end reached" and stops safely.',
    },
  },
  {
    id: 'and-or-buttons',
    topic: 'switches-and-buttons',
    title: 'AND and OR buttons',
    summary: 'Two buttons in a row need both pressed. Two side by side need just one.',
    complete:
      'You built logic from buttons. In series, current must pass both buttons: A AND B. In parallel, it can pass either one: C OR D. Chips do the same thing with transistors.',
    parts: [
      button('a', '+', 'and-mid'),
      button('b', 'and-mid', 'and'),
      ...ledWithResistor('red', 'and', '-', 'red'),
      button('c', '+', 'or'),
      button('d', '+', 'or'),
      ...ledWithResistor('green', 'or', '-', 'green'),
    ],
    steps: [
      {
        id: 'add-and-button',
        text: 'The red LED has one button before it. Add a second **push button** in a row with it, between the first button and the red LED’s resistor. Press **Run**. Hold both buttons with **Press and hold**. The red LED lights.',
        add: ['b'],
        check: [
          exists('needs-button', 'push-button', 3),
          noShort(),
          current('red-current', red, { min: 0.005, max: 0.025 }, { tooLow: 'red-off' }),
        ],
        play: [
          { stimulus: ['a', 'pressed', true] },
          { stimulus: ['b', 'pressed', true] },
          { run: 0.2 },
        ],
      },
      {
        id: 'add-or-button',
        text: 'Add a fourth **push button** beside the green LED’s button, from the red wire to the green LED’s resistor. Press **Run** and hold only the new one. The green LED lights.',
        add: ['d'],
        check: [
          exists('needs-button', 'push-button', 4),
          current('green-current', green, { min: 0.005, max: 0.025 }, { tooLow: 'green-off' }),
        ],
        play: [{ stimulus: ['d', 'pressed', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'red-current': 'The red LED current is not right yet.',
      'red-off':
        'The red LED is off. Hold both buttons on its path. The new button must sit between the first button and the resistor.',
      'green-current': 'The green LED current is not right yet.',
      'green-off':
        'The green LED is off. The new button must join the + rail to the green LED’s resistor, beside the other button.',
    },
    deeper: {
      'truth-table':
        'A **truth table** lists every input and the output. For AND: only 1 and 1 give 1. For OR: anything but 0 and 0 gives 1. The safety buttons on a big press are wired as AND, so both hands must be out of the way.',
    },
  },
  {
    id: 'relay-changeover-lights',
    topic: 'thyristors-and-power-switching',
    title: 'Relay changeover',
    summary: 'A relay is a switch worked by a magnet. Use one to swap a red light for a green one.',
    complete:
      'Your relay swaps the lights. A small current in the coil makes a magnet. It pulls the switch inside from the red side to the green side. The diode guards the transistor when the coil lets go.',
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 4700),
      npn('transistor', 'coil-low', 'base'),
      part('relay', 'relay', { coil1: '+', coil2: 'coil-low', com: '+', no: 'no', nc: 'nc' }),
      diode('flyback', 'coil-low', '+'),
      ...ledWithResistor('green', 'no', '-', 'green'),
      res('red-resistor', 'nc', 'red-a', 470),
      led('red', 'red-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-red',
        text: 'The relay’s switch rests on its **normally closed** side. Add a **red LED** after the resistor on that side. Press **Run**. It lights at once.',
        add: ['red'],
        check: [
          exists('needs-led', 'led'),
          noShort(),
          series('red-not-on-nc', ['resistor', red], pin('relay', 'nc'), MINUS),
          current('red-current', red, { min: 0.005, max: 0.025 }, { tooLow: 'red-off' }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-diode',
        text: 'Add a **diode** across the relay’s coil, with its stripe (the cathode) on the + side. Press **Run** and hold the button. The relay clicks over and the green LED lights.',
        add: ['flyback'],
        check: [
          exists('needs-diode', 'diode'),
          sameNet('diode-backwards', pin('diode', 'cathode'), PLUS),
          sameNet('diode-not-on-coil', pin('diode', 'anode'), pin('relay', 'coil2')),
          current('green-current', green, { min: 0.005, max: 0.025 }, { tooLow: 'green-off' }),
          current('red-still-on', red, { max: 0.0005 }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.3 }],
      },
    ],
    hints: {
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'red-not-on-nc':
        'The red LED’s long leg must share a column with the resistor on the relay’s NC side. Its short leg goes to −.',
      'red-current': 'The red LED current is not right yet.',
      'red-off': 'The red LED is off. Let go of the button, and check the LED faces the right way.',
      'needs-diode': 'Drag a diode from the **Parts** drawer.',
      'diode-backwards':
        'The diode is the wrong way round. Its stripe (cathode) must be on the + side of the coil.',
      'diode-not-on-coil':
        'The diode’s anode must share a column with the coil’s low end and the collector.',
      'green-current': 'The green LED current is not right yet.',
      'green-off': 'The green LED is off. Select the button and hold **Press and hold**.',
      'red-still-on': 'The red LED is still on. Hold the button so the relay pulls in.',
    },
    deeper: {
      'why-relays':
        'The relay’s contacts are not joined to its coil at all. So a 5 V signal can switch a mains lamp or a car headlight safely. The diode matters because a coil fights any change in its current. When it is switched off, it can kick out a spike of a hundred volts or more.',
    },
  },
  {
    id: 'door-sensor-override',
    topic: 'switches-and-buttons',
    title: 'Door sensor with override',
    summary:
      'A reed switch closes when a magnet comes near. Add a switch beside it to light the LED anyway.',
    complete:
      'Your light works two ways. The reed switch closes when the magnet is near. The toggle switch beside it is a second path. Either one can light the LED: that is an OR.',
    parts: [
      part('reed', 'reed-switch', { '1': '+', '2': 'closed' }),
      ...ledWithResistor('led', 'closed', '-', 'blue', 330),
      toggle('override', '+', 'closed', true),
    ],
    steps: [
      {
        id: 'add-reed',
        text: 'Add a **reed switch** from the red wire to the LED’s resistor. Press **Run**. Select it and slide **Magnet distance** down to 5 mm. The contacts snap shut and the LED lights.',
        add: ['reed'],
        check: [
          exists('needs-reed', 'reed-switch'),
          noShort(),
          series('reed-not-in-loop', ['reed-switch', 'resistor', 'led']),
          current('led-current', 'led', { min: 0.005, max: 0.03 }, { tooLow: 'led-off' }),
        ],
        play: [{ stimulus: ['reed', 'magnetDistance', 5] }, { run: 0.2 }],
        carry: false,
      },
      {
        id: 'add-override',
        text: 'Add a **toggle switch** right beside the reed switch, joining the same two columns. Slide **Magnet distance** back up to 50 mm. Then tick **Switch on** for the toggle switch and press **Run**.',
        add: ['override'],
        check: [
          parallel('override-not-beside-reed', ['reed-switch', 'toggle-switch']),
          exists('override-off', 'toggle-switch', 1, { on: { oneOf: [true] } }),
          current('led-current', 'led', { min: 0.005, max: 0.03 }, { tooLow: 'led-off' }),
        ],
        play: [
          { stimulus: ['reed', 'magnetDistance', 50] },
          { set: ['override', 'on', true] },
          { run: 0.2 },
        ],
      },
    ],
    hints: {
      'needs-reed': 'Drag a reed switch from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'reed-not-in-loop':
        'The reed switch, resistor and LED must make one loop: + rail, reed switch, resistor, LED, − rail.',
      'led-current': 'The LED current is not right yet.',
      'led-off':
        'The LED is off. Bring the magnet close: set **Magnet distance** to 5 mm, or switch on the override.',
      'override-not-beside-reed':
        'The toggle switch must join the same two columns as the reed switch, so it is in parallel.',
      'override-off': 'Select the toggle switch and tick **Switch on**.',
    },
    deeper: {
      reed: 'A reed switch is two thin iron strips sealed in glass. A magnet turns them into tiny magnets too, so they pull together. Burglar alarms put the magnet on the door and the reed switch on the frame.',
    },
  },
];
