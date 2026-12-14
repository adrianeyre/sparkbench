/** Missions: light parts and power control modules (#273, #244). */
import {
  BARRIER_GATE,
  IRF520_RAMP,
  MAGNET_PICKUP,
  PHOTODIODE_METER,
  RELAY_BLINK,
  SLOT_COUNTER,
  SSR_TIMER,
} from '../templates/specs/lights-power';
import { led, part, res } from '../templates/specs/parts';
import { SAFETY } from '../templates/specs/power-switching';
import {
  brightness,
  current,
  exists,
  MINUS,
  netVoltage,
  noShort,
  pin,
  PLUS,
  sameNet,
  serialContains,
  type MissionSpec,
} from './types';

const SHORT_HINT = 'The + and − sides are joined directly. Remove the Wire that joins them.';
const BOARD_5V = pin('microcontroller', '5V');

export const LIGHT_POWER_MISSIONS: MissionSpec[] = [
  {
    id: 'light-meter-photodiode',
    topic: 'sensors',
    title: 'Light meter with a photodiode',
    summary:
      'A photographer needs to know how bright the studio is. Build a light meter from a BPW34 photodiode that prints the light level in lux.',
    complete:
      'The studio has a light meter. The photodiode is wired backwards, so almost no current flows in the dark. Light frees charges in it, and that current grows in step with the light. The 10 kΩ resistor turns the current into a voltage that analogRead can measure.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', A0: 'a0' }),
        program: PHOTODIODE_METER,
      },
      part('photodiode', 'bpw34-photodiode', { cathode: 'v5', anode: 'a0' }),
      res('load', 'a0', '-', 10000),
    ],
    steps: [
      {
        id: 'add-photodiode',
        text: 'The board and its 10 kΩ resistor are ready. Add the **photodiode (BPW34)** backwards: its cathode (**K**) to the board’s **5V** pin and its anode (**A**) to **A0**. Press **Run** and open the **Serial monitor**: in a bright room it reads about 1000 lux.',
        add: ['photodiode'],
        check: [
          exists('needs-photodiode', 'bpw34-photodiode'),
          noShort(),
          sameNet('cathode-not-on-5v', pin('bpw34-photodiode', 'cathode'), BOARD_5V),
          sameNet(
            'anode-not-on-a0',
            pin('bpw34-photodiode', 'anode'),
            pin('microcontroller', 'A0'),
          ),
          netVoltage('no-reading', pin('microcontroller', 'A0'), { min: 0.4, max: 1 }),
        ],
        play: [{ stimulus: ['photodiode', 'light', 1000] }, { run: 0.6 }],
      },
      {
        id: 'dim-the-studio',
        text: 'Turn the studio lights down: drag down on the photodiode until it gets about 100 lux. The reading falls to about a tenth.',
        tip: 'Select the photodiode during the Run and drag down on it to dim its light.',
        check: [netVoltage('still-bright', pin('microcontroller', 'A0'), { max: 0.15 })],
        play: [{ stimulus: ['photodiode', 'light', 100] }, { run: 0.6 }],
      },
    ],
    hints: {
      'needs-photodiode':
        'Drag a **Photodiode (BPW34)** from the **Parts** drawer onto the breadboard.',
      'short-circuit': SHORT_HINT,
      'cathode-not-on-5v':
        'The photodiode’s cathode (**K**) must reach the board’s **5V** pin. It is wired backwards on purpose.',
      'anode-not-on-a0':
        'The photodiode’s anode (**A**) must reach **A0**, where the 10 kΩ resistor goes to −.',
      'no-reading':
        'A0 should be between 0.4 V and 1 V in bright light. Check the photodiode is the right way round: K to 5V, A to A0.',
      'still-bright': 'A0 is still high. Drag down on the photodiode to dim its light.',
    },
    deeper: {
      'why-backwards':
        'Forward biased, a photodiode is just a diode: the light makes no difference you can see. Reverse biased, only the charges that light frees can cross it, so its current is a clean measure of the light: about 70 µA at 1000 lux for a BPW34.',
      'fast-light':
        'Photodiodes answer in nanoseconds, far faster than an LDR. That is why they read remote controls, fibre-optic links and laser rangefinders.',
    },
  },
  {
    id: 'count-slots-photo-interrupter',
    topic: 'sensors',
    title: 'Count slots with a photo-interrupter',
    summary:
      'A factory belt carries boxes past a counter. Build a counter from a slotted optical switch that counts every box that passes through its slot.',
    complete:
      'Every box is counted. While the slot is clear, infrared light from the LED reaches the phototransistor and pulls D2 LOW. A box in the slot blocks the light, D2 goes HIGH, and the interrupt adds one to the count, even while the Program is busy.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', D2: 'd2' }),
        program: SLOT_COUNTER,
      },
      res('led-resistor', 'v5', 'ir-a', 220),
      part('slot', 'slotted-optical-switch', { a: 'ir-a', k: '-', c: 'd2', e: '-' }),
      res('pull-up', 'v5', 'd2', 10000),
    ],
    steps: [
      {
        id: 'add-switch',
        text: 'Add the **slotted optical switch**. Its LED side: **A** to the 220 Ω resistor and **K** to −. Its transistor side: **C** to **D2**, where the 10 kΩ pull-up is, and **E** to −. Press **Run**: with the slot clear, D2 is LOW.',
        add: ['slot'],
        check: [
          exists('needs-switch', 'slotted-optical-switch'),
          noShort(),
          sameNet('c-not-on-d2', pin('slotted-optical-switch', 'c'), pin('microcontroller', 'D2')),
          sameNet('e-not-on-minus', pin('slotted-optical-switch', 'e'), MINUS),
          sameNet('k-not-on-minus', pin('slotted-optical-switch', 'k'), MINUS),
          netVoltage('d2-not-low', pin('microcontroller', 'D2'), { max: 0.8 }),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'count-boxes',
        text: 'Send three boxes through: turn **Beam blocked** on and off three times. The count reaches 3.',
        tip: 'Select the switch during the Run and tick **Beam blocked**, then untick it. Do it three times.',
        check: [serialContains('no-count', 'Slots: 3')],
        play: [
          { stimulus: ['slot', 'blocked', true] },
          { run: 0.1 },
          { stimulus: ['slot', 'blocked', false] },
          { run: 0.1 },
          { stimulus: ['slot', 'blocked', true] },
          { run: 0.1 },
          { stimulus: ['slot', 'blocked', false] },
          { run: 0.1 },
          { stimulus: ['slot', 'blocked', true] },
          { run: 0.1 },
          { stimulus: ['slot', 'blocked', false] },
          { run: 0.4 },
        ],
      },
    ],
    hints: {
      'needs-switch':
        'Drag a **Slotted optical switch** from the **Parts** drawer onto the breadboard.',
      'short-circuit': SHORT_HINT,
      'c-not-on-d2':
        'The switch’s **C** leg must reach **D2**: that is the pin the interrupt watches.',
      'e-not-on-minus': 'The switch’s **E** leg must reach the blue − rail.',
      'k-not-on-minus': 'The switch’s **K** leg, its LED’s cathode, must reach the blue − rail.',
      'd2-not-low':
        'D2 should be LOW while the slot is clear. Check **A** goes to the 220 Ω resistor, so the LED inside lights.',
      'no-count':
        'The Serial monitor hasn’t reached **Slots: 3**. Select the switch during the Run and turn **Beam blocked** on and off three times.',
    },
    deeper: {
      'why-an-interrupt':
        'A box can pass in a few milliseconds. If the Program only checked D2 now and then, it could miss one. An interrupt runs countSlot the moment D2 rises, whatever loop is doing.',
      'speed-from-slots':
        'Put a wheel with slots in it through the switch and count for one second: slots per second divided by the number of slots is turns per second. Printers and robot wheels measure speed this way.',
    },
  },
  {
    id: 'barrier-gate',
    topic: 'sensors',
    title: 'Barrier gate',
    summary:
      'A car park needs a gate that lifts when a car arrives. Shine a laser across the entrance onto a receiver, and lift a servo’s arm when the beam is broken.',
    complete:
      'The gate works. The KY-008 laser shines across the entrance onto the receiver, so its OUT stays HIGH. A car breaks the beam, OUT goes LOW, and the Program turns the servo to 90° to lift the arm.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          D2: 'd2',
          D7: 'd7',
          D9: 'd9',
        }),
        program: BARRIER_GATE,
      },
      part('laser', 'ky008-laser-module', { s: 'd7', gnd: '-' }),
      part('receiver', 'laser-receiver-module', { out: 'd2', vcc: 'v5', gnd: '-' }),
      part('gate', 'servo', { gnd: '-', vplus: 'v5', signal: 'd9' }),
    ],
    steps: [
      {
        id: 'add-laser',
        text: 'Add the **laser module (KY-008)**: **S** to **D7** and **−** to −. Then add the **laser receiver module**: **OUT** to **D2**, **VCC** to the board’s **5V** pin and **GND** to −. Press **Run**: the beam shines on the receiver and its OUT is HIGH.',
        add: ['laser', 'receiver'],
        check: [
          exists('needs-laser', 'ky008-laser-module'),
          exists('needs-receiver', 'laser-receiver-module'),
          noShort(),
          sameNet('laser-not-on-d7', pin('ky008-laser-module', 's'), pin('microcontroller', 'D7')),
          sameNet('laser-gnd', pin('ky008-laser-module', 'gnd'), MINUS),
          sameNet(
            'receiver-not-on-d2',
            pin('laser-receiver-module', 'out'),
            pin('microcontroller', 'D2'),
          ),
          sameNet('receiver-vcc', pin('laser-receiver-module', 'vcc'), BOARD_5V),
          netVoltage('beam-not-seen', pin('microcontroller', 'D2'), { min: 3 }),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'add-gate',
        text: 'Add the **servo** as the gate’s arm: **SIG** to **D9**, **V+** to **5V** and **GND** to −. Then let a car through: select the receiver and turn **Beam blocked** on. The arm lifts.',
        add: ['gate'],
        check: [
          exists('needs-servo', 'servo'),
          sameNet('servo-not-on-d9', pin('servo', 'signal'), pin('microcontroller', 'D9')),
          serialContains('gate-not-up', 'Gate up'),
        ],
        play: [{ stimulus: ['receiver', 'blocked', true] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-laser':
        'Drag a **Laser module (KY-008)** from the **Parts** drawer onto the breadboard.',
      'needs-receiver':
        'Drag a **Laser receiver module** from the **Parts** drawer onto the breadboard.',
      'short-circuit': SHORT_HINT,
      'laser-not-on-d7': 'The laser’s **S** pin must reach **D7**: the Program turns it on there.',
      'laser-gnd': 'The laser’s **−** pin must reach the blue − rail.',
      'receiver-not-on-d2': 'The receiver’s **OUT** must reach **D2**, which the Program reads.',
      'receiver-vcc': 'The receiver’s **VCC** needs the board’s **5V** pin.',
      'beam-not-seen':
        'D2 is not HIGH: the receiver doesn’t see the beam. Check the laser is on D7 and the receiver’s **Aimed at a laser** Setting is ticked.',
      'needs-servo': 'Drag a **Servo** from the **Parts** drawer onto the breadboard.',
      'servo-not-on-d9': 'The servo’s **SIG** must reach **D9**: the Program drives it there.',
      'gate-not-up':
        'The Serial monitor hasn’t said **Gate up**. Select the receiver during the Run and turn **Beam blocked** on.',
    },
    deeper: {
      'why-a-laser':
        'A laser’s beam stays narrow across a whole car park, so all its light lands on the small receiver. An ordinary LED’s light spreads out and would be too faint by the time it got there.',
      'fail-safe':
        'If the laser fails, the receiver sees no beam and the gate lifts. That is the safe way round: a broken sensor never traps a car.',
    },
  },
  {
    id: 'laser-pointer',
    topic: 'leds-and-diodes',
    title: 'Laser pointer',
    summary:
      'A teacher’s laser pointer only glows dimly. Give its 650 nm laser diode just enough current to lase, without burning it out.',
    complete:
      'The pointer shines. Below about 20 mA a laser diode only glows like a dim LED. Above it, light bouncing inside the chip builds into a beam. 220 Ω from 9 V gives about 30 mA: past the threshold, but well under the 40 mA that kills it.',
    parts: [
      res('limit', '+', 'ld-a', 1000),
      part('laser', 'laser-diode', { common: 'ld-a', ld: '-' }),
    ],
    steps: [
      {
        id: 'add-laser',
        text: 'Add the **laser diode**: **COM** to the 1 kΩ resistor and **LD** to −. Leave **PD** free. Press **Run**: only about 7 mA flows, and it glows dimly like an LED.',
        add: ['laser'],
        check: [
          exists('needs-laser', 'laser-diode'),
          noShort(),
          sameNet('ld-not-on-minus', pin('laser-diode', 'ld'), MINUS),
          current('no-glow', 'laser-diode', { min: 0.004, max: 0.012 }),
        ],
        play: [{ run: 0.1 }],
      },
      {
        id: 'past-threshold',
        text: 'Set the resistor to **220 Ω**. Now about 30 mA flows: past the threshold, and a bright beam shines.',
        tip: 'Select the 1 kΩ resistor and set its **Resistance** to 220 Ω.',
        check: [current('no-beam', 'laser-diode', { min: 0.022, max: 0.038 })],
        play: [{ set: ['limit', 'resistance', 220] }, { run: 0.1 }],
      },
    ],
    hints: {
      'needs-laser': 'Drag a **Laser diode** from the **Parts** drawer onto the breadboard.',
      'short-circuit': SHORT_HINT,
      'ld-not-on-minus': 'The laser’s **LD** leg must reach the blue − rail.',
      'no-glow':
        'The laser’s current should be about 7 mA. Check **COM** goes to the resistor and **LD** to −.',
      'no-beam': 'The laser’s current should be about 30 mA. Set the resistor to 220 Ω.',
    },
    deeper: {
      threshold:
        'Inside the chip, light bounces between two mirror-flat ends. Each pass it gains a little; below the threshold current it loses more than it gains. Past it, the light builds into one colour, all in step: a laser.',
      'monitor-photodiode':
        'The **PD** leg is a tiny photodiode behind the laser. Its current follows the beam, so a driver chip can hold the power steady as the laser warms up.',
    },
  },
  {
    id: 'bike-lights',
    topic: 'leds-and-diodes',
    title: 'Bike lights',
    summary:
      'A bike needs a blinking red rear light and a bright white headlight. Build both: a flashing LED that blinks on its own, and a 1 W power LED.',
    complete:
      'The bike is lit. The flashing LED’s own chip blinks it, so it needs no board. The power LED takes 350 mA, so its resistor must be a 5 W one: a small 0.25 W resistor would burn.',
    parts: [
      res('rear-resistor', '+', 'rear-a', 330),
      part('rear', 'flashing-led', { anode: 'rear-a', cathode: '-' }),
      part('limit', 'power-resistor-5w', { '1': '+', '2': 'front-a' }, { resistance: 18 }),
      part('front', 'star-power-led', { anode: 'front-a', cathode: '-' }),
    ],
    steps: [
      {
        id: 'add-rear',
        text: 'Add the **flashing LED** for the rear light: its anode (long leg) to the 330 Ω resistor and its cathode to −. Press **Run**: it blinks about twice a second.',
        add: ['rear'],
        check: [
          exists('needs-flasher', 'flashing-led'),
          noShort(),
          sameNet('flasher-backwards', pin('flashing-led', 'cathode'), MINUS),
          current('flasher-dark', 'flashing-led', { min: 0.008 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-front',
        text: 'Add the **power LED** for the headlight: **+** to the power resistor and **−** to −. Then set the **power resistor** to 18 Ω. Press **Run**: about 300 mA lights it bright white.',
        add: ['front', 'limit'],
        check: [
          exists('needs-star', 'star-power-led'),
          sameNet('star-backwards', pin('star-power-led', 'cathode'), MINUS),
          current('star-current', 'star-power-led', { min: 0.2, max: 0.4 }),
        ],
        play: [{ set: ['limit', 'resistance', 18] }, { run: 0.1 }],
      },
    ],
    hints: {
      'needs-flasher': 'Drag a **Flashing LED** from the **Parts** drawer onto the breadboard.',
      'short-circuit': SHORT_HINT,
      'flasher-backwards': 'The flashing LED’s cathode (short leg) must reach the blue − rail.',
      'flasher-dark':
        'The flashing LED isn’t lighting. Check its long leg goes to the 330 Ω resistor.',
      'needs-star': 'Drag a **Power LED on a star** from the **Parts** drawer onto the breadboard.',
      'star-backwards': 'The power LED’s **−** pad must reach the blue − rail.',
      'star-current':
        'The power LED should take about 300 mA. Set the **power resistor** to 18 Ω and join it from + to the LED’s **+** pad.',
    },
    deeper: {
      'flasher-chip':
        'Look closely at a flashing LED and you can see a second, tiny chip beside the LED’s own. It is an oscillator: it turns the LED on and off with no parts outside.',
      'power-resistor':
        'The resistor drops about 6 V at 0.33 A: that is 2 W of heat. A normal resistor is rated 0.25 W and would scorch, so the power LED gets a 5 W one.',
    },
  },
  {
    id: 'model-railway-lamp',
    topic: 'leds-and-diodes',
    title: 'Model railway lamp',
    summary:
      'A model railway station needs a street lamp. Light a 12 V grain-of-wheat bulb with a push button, and watch the cold filament’s surge.',
    complete:
      'The station lamp glows. A cold filament has a low resistance, so for a moment it takes far more than 60 mA. As it heats, its resistance rises and the current settles. That surge is why old bulbs often failed at the moment they were switched on.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      part('button', 'push-button', { '1': '+', '2': 'bulb' }),
      part('bulb', 'grain-of-wheat-bulb', { '1': 'bulb', '2': '-' }),
    ],
    steps: [
      {
        id: 'add-bulb',
        text: 'Add the **grain-of-wheat bulb** from the push button to −.',
        add: ['bulb'],
        check: [
          exists('needs-bulb', 'grain-of-wheat-bulb'),
          noShort(),
          sameNet('bulb-not-on-minus', pin('grain-of-wheat-bulb', '2'), MINUS),
          sameNet('bulb-not-on-button', pin('grain-of-wheat-bulb', '1'), pin('push-button', '2')),
        ],
      },
      {
        id: 'switch-on',
        text: 'Press **Run** and hold the push button: the bulb glows warm white.',
        tip: 'Press **Run**, then hold down the push button.',
        check: [brightness('bulb-dark', 'grain-of-wheat-bulb', { min: 0.6 })],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.4 }],
      },
    ],
    hints: {
      'needs-bulb': 'Drag a **Grain-of-wheat bulb** from the **Parts** drawer onto the breadboard.',
      'short-circuit': SHORT_HINT,
      'bulb-not-on-minus': 'One of the bulb’s wires must reach the blue − rail.',
      'bulb-not-on-button': 'The bulb’s other wire must reach the push button.',
      'bulb-dark':
        'The bulb isn’t glowing. Hold the push button during the Run, and check the bulb joins the button to −.',
    },
    deeper: {
      'cold-filament':
        'Tungsten’s resistance rises about tenfold as it heats from room temperature to white hot. This bulb is about 18 Ω cold and 200 Ω hot, so the first moment’s current is ten times the running current.',
    },
  },
  {
    id: 'neon-mains-tester',
    topic: 'leds-and-diodes',
    title: 'Neon mains tester',
    summary:
      'An electrician’s tester shows mains is there with a tiny neon lamp. Build one: an NE-2 and the big resistor that keeps it safe.',
    complete:
      'The tester glows. The neon stays dark until about 90 V, then holds about 60 V while it glows. The 220 kΩ resistor drops the rest and keeps the current near 0.5 mA, so it is safe and lasts for years.',
    supply: null,
    parts: [
      part('mains', 'mains-supply', { L: 'live', N: 'neutral' }),
      res('ballast', 'live', 'neon-a', 220000),
      part('neon', 'ne2-neon-lamp', { a: 'neon-a', b: 'neutral' }),
    ],
    steps: [
      {
        id: 'add-neon',
        text: 'The 220 kΩ resistor is joined to live. Add the **neon lamp (NE-2)** from the resistor to neutral. Press **Run**: it glows orange.',
        add: ['neon'],
        check: [
          exists('needs-neon', 'ne2-neon-lamp'),
          current('neon-dark', 'ne2-neon-lamp', { min: 0.0002, max: 0.002 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'bigger-resistor',
        text: 'Set the resistor to **1 MΩ**. The neon still glows, more dimly, on a fifth of the current.',
        tip: 'Select the 220 kΩ resistor and set its **Resistance** to 1 MΩ.',
        check: [current('still-bright', 'ne2-neon-lamp', { min: 0.00002, max: 0.0002 })],
        play: [{ set: ['ballast', 'resistance', 1000000] }, { run: 0.2 }],
      },
    ],
    hints: {
      'still-bright': 'The neon should take only about 0.1 mA. Set the resistor to 1 MΩ.',
      'needs-neon': 'Drag a **Neon lamp (NE-2)** from the **Parts** drawer onto the Bench.',
      'neon-dark':
        'The neon should take about 0.5 mA. Join one of its wires to the 220 kΩ resistor and the other to the mains supply’s neutral.',
    },
    deeper: {
      'why-90-volts':
        'Neon gas only conducts once the voltage is high enough to tear electrons off its atoms: about 90 V for an NE-2. Once it glows, it needs less, about 60 V, to keep going.',
      'both-electrodes':
        'On DC only the negative electrode glows. On mains the current turns round 100 times a second, so each electrode takes its turn and both look lit.',
    },
  },
  {
    id: 'tune-a-radio',
    topic: 'capacitors',
    title: 'Tune a radio with a voltage',
    summary:
      'A radio’s tuning knob is just a potentiometer. Build the tuning half: a varactor whose capacitance the knob sets through a voltage.',
    complete:
      'The tuner works. A varactor is a diode held backwards, and its junction is a capacitor whose plates move apart as the reverse voltage grows. More volts, less capacitance, and a higher station.',
    parts: [
      part(
        'pot',
        'potentiometer',
        { '1': '+', wiper: 'tune', '2': '-' },
        { resistance: 10000, wiper: 0.5 },
      ),
      res('feed', 'tune', 'k', 100000),
      part('varactor', 'bb910-varactor', { anode: '-', cathode: 'k' }),
    ],
    steps: [
      {
        id: 'add-varactor',
        text: 'Add the **varactor (BB910)** backwards: its cathode (**K**) to the 100 kΩ resistor and its anode (**A**) to −. Press **Run**: the knob’s 4.5 V now holds it backwards.',
        add: ['varactor'],
        check: [
          exists('needs-varactor', 'bb910-varactor'),
          noShort(),
          sameNet('varactor-anode', pin('bb910-varactor', 'anode'), MINUS),
          netVoltage('varactor-forwards', pin('bb910-varactor', 'cathode'), { min: 2 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'tune-up',
        text: 'Tune to a higher station: turn the knob towards +, to **0.1**. The varactor gets about 8 V, and its capacitance falls.',
        tip: 'Select the knob and set its **Wiper** to 0.1.',
        check: [netVoltage('not-tuned', pin('bb910-varactor', 'cathode'), { min: 7 })],
        play: [{ set: ['pot', 'wiper', 0.1] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-varactor':
        'Drag a **Varactor diode (BB910)** from the **Parts** drawer onto the breadboard.',
      'short-circuit': SHORT_HINT,
      'varactor-anode': 'The varactor’s anode (**A**) must reach the blue − rail.',
      'not-tuned': 'The varactor should have about 8 V. Set the knob’s **Wiper** to 0.1.',
      'varactor-forwards':
        'The varactor’s cathode should be a few volts above −. Is it the wrong way round? K goes to the resistor.',
    },
    deeper: {
      'why-a-big-resistor':
        'The tuned circuit wiggles millions of times a second. The 100 kΩ resistor lets the slow tuning voltage through but stops the knob’s wires from loading the fast signal.',
    },
  },
  {
    id: 'relay-module-pump',
    topic: 'thyristors-and-power-switching',
    title: 'Garden pump timer',
    summary:
      'A garden pump runs on its own supply, so a board can’t power it directly. Switch it with a relay module, which keeps the pump’s circuit apart from the board.',
    complete:
      'The pump runs on a timer. The relay module’s inputs are active low: LOW on IN1 lights the opto-isolator’s LED, which turns on the relay’s driver. The relay’s contacts join COM to NO, and the pump’s own supply flows.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', D7: 'd7' }),
        program: RELAY_BLINK,
      },
      part('relays', 'relay-module-4ch', {
        gnd: '-',
        vcc: 'v5',
        in1: 'd7',
        com1: '+',
        no1: 'lamp',
      }),
      res('lamp-resistor', 'lamp', 'lamp-a', 470),
      led('lamp-led', 'lamp-a', '-'),
    ],
    steps: [
      {
        id: 'add-pump',
        text: 'The board drives **IN1** of the 4-channel relay module on the Bench, and **COM1** is on +. Add the red LED as the pump, from the 470 Ω resistor on **NO1** to −. Press **Run**: each second the relay clicks over and the LED lights.',
        add: ['lamp-led'],
        check: [
          exists('needs-relays', 'relay-module-4ch'),
          exists('needs-pump', 'led'),
          noShort(),
          sameNet('in1-not-on-d7', pin('relay-module-4ch', 'in1'), pin('microcontroller', 'D7')),
          sameNet('com-not-on-plus', pin('relay-module-4ch', 'com1'), PLUS),
          current('pump-off', 'led', { min: 0.005 }),
        ],
        play: [{ run: 0.6 }],
      },
      {
        id: 'pull-the-jumper',
        text: 'Untick the module’s **JD-VCC jumper**. Now nothing powers the relays’ coils: the input LED still lights, but the relay never clicks, so the pump stays off.',
        tip: 'Select the relay module and untick **JD-VCC jumper**.',
        check: [current('pump-still-on', 'led', { max: 0.001 })],
        play: [{ set: ['relays', 'jdVccJumper', false] }, { run: 0.6 }],
      },
    ],
    hints: {
      'needs-relays':
        'The **4-channel relay module** should be on the Bench. Drag one from the **Parts** drawer.',
      'needs-pump': 'Drag an **LED** from the **Parts** drawer onto the breadboard.',
      'short-circuit': SHORT_HINT,
      'in1-not-on-d7': 'The module’s **IN1** must reach **D7**, the pin the Program sets LOW.',
      'com-not-on-plus': 'Relay 1’s **COM1** terminal must reach the red + rail.',
      'pump-off':
        'The red LED should light while the relay is on. Its long leg goes to the 470 Ω resistor and its short leg to −.',
      'pump-still-on': 'The LED should stay dark. Untick the module’s **JD-VCC jumper**.',
    },
    deeper: {
      'active-low':
        'The input is the cathode of the opto-isolator’s LED; its anode goes to VCC through a resistor. So the LED lights, and the relay turns on, when IN goes LOW. An unwired input stays off.',
      'jd-vcc':
        'Take the JD-VCC jumper off and power JD-VCC from its own 5 V. Then the relays’ coils share nothing with the board except light inside the opto-isolators.',
    },
  },
  {
    id: 'ssr-mains-lamp',
    topic: 'thyristors-and-power-switching',
    title: 'Quiet mains switch',
    summary: `${SAFETY} A bedroom lamp’s relay clicks too loudly at night. Switch the mains lamp with a solid-state relay instead: no moving parts, no click.`,
    complete:
      'The lamp switches silently. The board’s 5 V lights an LED inside the solid-state relay, and a TRIAC on the mains side turns on at the next zero crossing. Switching at zero volts makes no sudden surge.',
    supply: { def: 'battery', settings: { voltage: 9 } },
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', D7: 'd7' }),
        program: SSR_TIMER,
      },
      res('indicator-resistor', 'd7', 'ind-a', 1000),
      led('indicator', 'ind-a', '-'),
      part('ssr', 'solid-state-relay', { plus: 'd7', minus: '-', load1: 'live', load2: 'lamp-l' }),
      part('mains', 'mains-supply', { L: 'live', N: 'neutral' }),
      part('lamp', 'lamp-holder', { L: 'lamp-l', N: 'neutral' }, { wattage: 60 }),
    ],
    steps: [
      {
        id: 'add-indicator',
        text: 'The board’s **D7** drives the solid-state relay on the Bench, and its output is in the lamp’s live wire. Add a red LED to show the input, from the 1 kΩ resistor on D7 to −. Press **Run**: the LED and the lamp come on together.',
        add: ['indicator'],
        check: [
          exists('needs-ssr', 'solid-state-relay'),
          exists('needs-indicator', 'led'),
          sameNet(
            'input-not-on-d7',
            pin('solid-state-relay', 'plus'),
            pin('microcontroller', 'D7'),
          ),
          sameNet('input-minus', pin('solid-state-relay', 'minus'), MINUS),
          current('lamp-off', 'lamp-holder', { min: 0.15 }),
          current('indicator-off', 'led', { min: 0.002 }),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'switch-off',
        text: 'Keep the Run going. After two seconds D7 goes LOW: the lamp goes out, silently, at the next zero crossing.',
        tip: 'Leave the Run going for two more seconds and watch the lamp.',
        check: [current('lamp-still-on', 'lamp-holder', { max: 0.01 })],
        play: [{ run: 2 }],
      },
    ],
    hints: {
      'needs-ssr':
        'The **Solid-state relay** should be on the Bench. Drag one from the **Parts** drawer.',
      'needs-indicator': 'Drag an **LED** from the **Parts** drawer onto the breadboard.',
      'input-not-on-d7':
        'The relay’s **3 +** terminal must reach **D7**, which the Program sets HIGH.',
      'input-minus': 'The relay’s **4 −** terminal must reach the blue − rail.',
      'lamp-off':
        'The lamp should be on. Check terminal **1** goes to the mains **L** and **2** to the lamp’s **L**.',
      'indicator-off':
        'The LED should light with the lamp. Its long leg goes to the 1 kΩ resistor and its short leg to −.',
      'lamp-still-on': 'Let the Run go on: the Program turns D7 LOW after two seconds.',
    },
    deeper: {
      'zero-crossing':
        'Switching on at the peak of the mains, 325 V, makes a sudden surge of current and a crackle of radio noise. A zero-crossing relay waits for the voltage to pass through zero, at most 10 ms.',
      'stays-on':
        'Like a TRIAC, it stays on until the current next falls to zero. So turning the input off lets the lamp finish its half-cycle before it goes out.',
    },
  },
  {
    id: 'irf520-fan',
    topic: 'thyristors-and-power-switching',
    title: 'Fan speed control',
    summary:
      'A greenhouse fan runs from 9 V, too much for a board’s Pin. Drive it through an IRF520 MOSFET module and set its speed with PWM.',
    complete:
      'The fan speeds up and slows down. PWM switches the MOSFET fully on and off hundreds of times a second, and the motor feels the average. From a 5 V board the IRF520 turns fully on; from a 3.3 V board it would barely conduct.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', D9: 'd9' }),
        program: IRF520_RAMP,
      },
      res('indicator-resistor', 'd9', 'ind-a', 1000),
      led('indicator', 'ind-a', '-'),
      part('mosfet', 'irf520-module', {
        sig: 'd9',
        gnd: '-',
        vin: '+',
        gndIn: '-',
        vplus: '+',
        vminus: 'motor-',
      }),
      part('motor', 'dc-motor', { positive: '+', negative: 'motor-' }),
      part('flyback', 'diode', { anode: 'motor-', cathode: '+' }, { model: '1N4001' }),
    ],
    steps: [
      {
        id: 'add-indicator',
        text: 'The board’s **D9** drives **SIG** of the IRF520 module on the Bench, and the module switches the fan. Add a red LED to show the PWM, from the 1 kΩ resistor on D9 to −. Press **Run**: it glows dimly, at a fifth of full duty.',
        add: ['indicator'],
        check: [
          exists('needs-mosfet', 'irf520-module'),
          exists('needs-indicator', 'led'),
          noShort(),
          sameNet('sig-not-on-d9', pin('irf520-module', 'sig'), pin('microcontroller', 'D9')),
          current('indicator-off', 'led', { min: 0.0003 }),
        ],
        play: [{ run: 0.6 }],
      },
      {
        id: 'speed-up',
        text: 'Keep the Run going. Every half second the duty climbs, and the fan speeds up.',
        tip: 'Leave the Run going for two more seconds and watch the fan.',
        check: [serialContains('fan-still', 'Duty: 153')],
        play: [{ run: 2.5 }],
      },
    ],
    hints: {
      'needs-mosfet':
        'The **MOSFET module (IRF520)** should be on the Bench. Drag one from the **Parts** drawer.',
      'needs-indicator': 'Drag an **LED** from the **Parts** drawer onto the breadboard.',
      'short-circuit': SHORT_HINT,
      'sig-not-on-d9': 'The module’s **SIG** must reach **D9**, where the Program sends PWM.',
      'indicator-off':
        'The LED should glow. Its long leg goes to the 1 kΩ resistor and its short leg to −.',
      'fan-still': 'Let the Run go on: the duty reaches 153 after a second and a half.',
    },
    deeper: {
      'three-volts':
        'The IRF520 needs about 4 V between gate and source before it conducts well, and 10 V to turn fully on. A 3.3 V board leaves it barely on: the motor hums but hardly turns. For 3.3 V boards, pick a logic-level MOSFET such as the IRLZ44N.',
    },
  },
  {
    id: 'scrapyard-crane',
    topic: 'motors-and-movement',
    title: 'Scrapyard crane',
    summary:
      'A model crane lifts steel scrap with an electromagnet. Wire an electromagnet module to a board so it holds the steel puck, then drops it.',
    complete:
      'The crane lifts and drops. The module’s transistor gives the coil about 200 mA, far more than a board’s Pin. When the coil turns off, its flyback diode soaks up the kick of voltage, so the transistor and the board are safe.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', D8: 'd8' }),
        program: MAGNET_PICKUP,
      },
      part('magnet', 'electromagnet-module', { s: 'd8', vcc: 'v5', gnd: '-' }),
    ],
    steps: [
      {
        id: 'add-magnet',
        text: 'Add the **electromagnet module (5 V)**: **S** to **D8**, **VCC** to the board’s **5V** pin and **GND** to −. Press **Run**: it holds the steel puck.',
        add: ['magnet'],
        check: [
          exists('needs-magnet', 'electromagnet-module'),
          noShort(),
          sameNet('s-not-on-d8', pin('electromagnet-module', 's'), pin('microcontroller', 'D8')),
          sameNet('vcc-not-on-5v', pin('electromagnet-module', 'vcc'), BOARD_5V),
          serialContains('not-holding', 'Holding'),
        ],
        play: [{ run: 0.5 }],
      },
      {
        id: 'drop-it',
        text: 'Keep the Run going. After two seconds the Program turns D8 LOW and the puck drops.',
        tip: 'Leave the Run going for two more seconds and watch the puck.',
        check: [serialContains('not-dropped', 'Dropped')],
        play: [{ run: 2 }],
      },
    ],
    hints: {
      'needs-magnet':
        'Drag an **Electromagnet module (5 V)** from the **Parts** drawer onto the breadboard.',
      'short-circuit': SHORT_HINT,
      's-not-on-d8': 'The module’s **S** must reach **D8**, which the Program sets HIGH.',
      'vcc-not-on-5v': 'The module’s **VCC** needs the board’s **5V** pin.',
      'not-holding':
        'The Serial monitor hasn’t said **Holding**. Press **Run** and open the Serial monitor.',
      'not-dropped': 'Let the Run go on: the Program drops the puck after two seconds.',
    },
    deeper: {
      flyback:
        'A coil fights any change in its current. Switch it off and it makes a spike of voltage, many times the supply, that can kill a transistor. The diode across the coil gives that current a path to die away instead.',
    },
  },
];
