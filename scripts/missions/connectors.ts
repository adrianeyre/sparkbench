/**
 * Missions: the stripboard, the small breadboards and the connectors (#268,
 * #290). Their Circuits are hand-built (`circuit-builds.ts`): the breadboard
 * auto-layout knows only the full-size breadboard.
 */
import type { Check, PartSelector } from '../../src/model/checks/types';
import { halfSizeLed, plugInPower, socketed555, stripboardMove } from './circuit-builds';
import {
  any,
  current,
  exists,
  MINUS,
  notSameNet,
  pin,
  PLUS,
  sameNet,
  sel,
  toggles,
  type MissionSpec,
} from './types';

/** A part of this kind sitting on a Board of that kind. */
const on = (kind: string, board: string): PartSelector => ({ kind, board });
const existsOn = (reason: string, kind: string, board: string): Check => ({
  type: 'exists',
  reason,
  part: on(kind, board),
});

const blink = { keepRunning: 'keep-running', neverOn: 'never-on', neverOff: 'never-off' };

export const CONNECTOR_MISSIONS: MissionSpec[] = [
  {
    id: 'move-to-stripboard',
    topic: 'basics',
    title: 'Move a circuit to stripboard',
    summary:
      'Your LED circuit works on a mini breadboard. Now build it for keeps on stripboard: place the parts, solder them and cut a track.',
    complete:
      'Your LED shines on stripboard. Each copper strip joins every Hole along it, like a breadboard row. The cut splits a strip in two, so the resistor is no longer shorted out.',
    parts: [],
    build: stripboardMove(),
    steps: [
      {
        id: 'place',
        text: 'The mini breadboard on the left holds a working LED circuit, powered from the stripboard. On the stripboard, a **9 V battery snap** is soldered to strip b (+) and strip a (−). Place the **resistor** along strip d, the **LED** across strips d and e, and the two **Wires** the Ghost hint shows.',
        add: ['resistor', 'led'],
        wires: ['feed', 'return'],
        check: [
          any('needs-prototype', [
            existsOn('needs-prototype', 'led', 'mini-breadboard'),
            existsOn('needs-prototype', 'led', 'half-size-breadboard'),
          ]),
          existsOn('needs-resistor', 'resistor', 'stripboard'),
          existsOn('needs-led', 'led', 'stripboard'),
        ],
      },
      {
        id: 'solder',
        text: 'A lead on a stripboard only joins its strip once it is soldered. Pick the **Solder** tool and solder each lead of the resistor and the LED. Don’t Run it yet!',
        tip: 'Pick **Solder** in the edit toolbar, then click each lead of the resistor and the LED.',
        check: [
          sameNet('not-soldered', pin('battery-snap-9v', 'negative'), {
            part: on('led', 'stripboard'),
            pin: 'cathode',
          }),
        ],
        play: [{ solder: 'resistor' }, { solder: 'led' }],
      },
      {
        id: 'cut',
        text: 'Both resistor leads sit on strip d, so the strip joins them and the resistor does nothing. Pick **Cut track** and cut strip d at Hole **d8**, between the leads. Then press **Run**.',
        tip: 'Pick **Cut track**, then click Hole d8 on the stripboard. Turn the board over with **Underside** to see the cut.',
        check: [
          notSameNet(
            'resistor-shorted',
            { part: on('resistor', 'stripboard'), pin: '1' },
            { part: on('resistor', 'stripboard'), pin: '2' },
          ),
          current('led-dark', on('led', 'stripboard'), { min: 0.005 }),
        ],
        play: [{ cut: ['sb', 'd8'] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-prototype': 'Keep the LED circuit on the small breadboard. It shows what to build.',
      'needs-resistor': 'Drag a resistor from the **Parts** drawer onto the stripboard.',
      'needs-led': 'Drag an LED from the **Parts** drawer onto the stripboard.',
      'not-soldered':
        'The LED isn’t joined to the − strip yet. Solder both leads of the LED and the resistor with the **Solder** tool.',
      'resistor-shorted':
        'Both resistor leads are still on one piece of strip. Cut strip d between them, at Hole d8.',
      'led-dark':
        'The LED isn’t lit. Press **Run**. Check that every lead is soldered and the strip is cut between the resistor leads.',
    },
    deeper: {
      'why-stripboard':
        'Stripboard (often sold as Veroboard) is a board of Holes with copper strips on the back. You solder parts on, so the circuit can’t fall apart, but you plan it like a breadboard. A **track cut** with a spot-face cutter or a drill bit breaks a strip, so one strip can carry two different Nets.',
      'board-sizes':
        'Breadboards come in sizes. A **half-size** board has 30 columns and power rails. A **mini** board has 17 columns and no rails: just enough for a small test circuit.',
    },
  },
  {
    id: 'half-size-breadboard-led',
    topic: 'basics',
    title: 'Build on a half-size breadboard',
    summary:
      'A half-size breadboard is smaller than the big one, but it still has power rails. Build an LED circuit on it.',
    complete:
      'Your LED shines on a half-size breadboard. It works just like the full-size board: each row of five Holes is joined, and the rails carry power along the edges.',
    parts: [],
    build: halfSizeLed(),
    steps: [
      {
        id: 'resistor',
        text: 'A **9 V battery** sits on the half-size board’s power rails, and two **Wires** run from the rails to the middle. Place a **470 Ω resistor** where the Ghost hint shows.',
        add: ['resistor'],
        check: [existsOn('needs-resistor', 'resistor', 'half-size-breadboard')],
        play: [{ set: ['resistor', 'resistance', 470] }],
      },
      {
        id: 'led',
        text: 'Now place a **green LED** with its long leg (the anode) in the resistor’s column. Then press **Run**.',
        add: ['led'],
        check: [
          existsOn('needs-led', 'led', 'half-size-breadboard'),
          current('led-dark', on('led', 'half-size-breadboard'), { min: 0.005 }),
        ],
        play: [{ set: ['led', 'colour', 'green'] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a resistor from the **Parts** drawer onto the half-size breadboard.',
      'needs-led': 'Drag an LED from the **Parts** drawer onto the half-size breadboard.',
      'led-dark':
        'The LED isn’t lit. Press **Run**. Check that the LED’s long leg (the anode) joins the resistor’s row.',
    },
    deeper: {
      'board-sizes':
        'Breadboards come in sizes. A **half-size** board has 30 columns and power rails. A **mini** board has 17 columns and no rails: just enough for a small test circuit.',
    },
  },
  {
    id: 'make-it-removable',
    topic: '555-timer',
    title: 'Make it removable: socket the chip and use terminals',
    summary:
      'Put the 555 in an IC socket so you can swap it out, and bring the power in through a screw terminal.',
    complete:
      'Your flasher is easy to fix. The chip sits in a socket, so you can pull it out without heat. The screw terminal takes the power leads, so you can swap the battery for an adapter.',
    parts: [],
    build: socketed555(),
    steps: [
      {
        id: 'socket',
        text: 'The 555 flasher is wired up, but its chip is missing. Place a **DIP IC socket** across the middle gap, where the Ghost hint shows. Its notch marks contact 1.',
        add: ['socket'],
        check: [exists('needs-socket', 'dip-ic-socket')],
      },
      {
        id: 'chip',
        text: 'Push the **555 timer** into the socket, Pin 1 by the notch. It takes the first four contacts on each side. Press **Run** and watch the LED flash.',
        add: ['timer'],
        check: [
          exists('needs-chip', 'timer-555'),
          sameNet('not-in-socket', pin('timer-555', '1'), pin('dip-ic-socket', '1')),
          toggles(
            blink,
            (band, reason, window) => current(reason, 'led', band, { window }),
            0.0005,
            0.003,
            2,
          ),
        ],
        play: [{ run: 3 }],
      },
      {
        id: 'terminals',
        text: 'Now give the power a proper way in. Place a **screw terminal** on the bottom rails, with the two Wires the Ghost hint shows: + to one way and − to the other.',
        add: ['terminal'],
        wires: ['terminal-plus', 'terminal-minus'],
        check: [
          any('needs-terminal', [
            exists('needs-terminal', 'screw-terminal-2'),
            exists('needs-terminal', 'screw-terminal-3'),
            exists('needs-terminal', 'jst-xh-leads'),
          ]),
          sameNet('terminal-not-on-supply', pin('screw-terminal-2', '1'), PLUS),
          sameNet('terminal-not-on-supply', pin('screw-terminal-2', '2'), MINUS),
        ],
      },
    ],
    hints: {
      'needs-socket': 'Drag a DIP IC socket from the **Connectors** group of the **Parts** drawer.',
      'needs-chip': 'Drag a 555 timer from the **Parts** drawer into the socket.',
      'not-in-socket':
        'The 555 isn’t in the socket. Put its Pin 1 in the socket’s contact 1, by the notch.',
      'keep-running': 'Press **Run** and let it run for a few seconds.',
      'never-on': 'The LED never lights. Check the 555 sits in the socket the right way round.',
      'never-off':
        'The LED stays on. Check the timing resistors and the capacitor are joined to the chip.',
      'needs-terminal': 'Drag a 2-way screw terminal from the **Connectors** group.',
      'terminal-not-on-supply':
        'Join one way of the terminal to the + rail and the other to the − rail with Wires.',
    },
    deeper: {
      'why-sockets':
        'Soldering heat can harm a chip, and a soldered chip is hard to remove. A **socket** is soldered in instead, and the chip pushes into it. Use one the same size as the chip, or one bigger, with Pin 1 at the notch.',
      terminals:
        'A **screw terminal** clamps a bare wire end under a screw. A **JST** plug does the same job for a lead with a plug on it. Both let you unplug the power without a soldering iron.',
    },
  },
  {
    id: 'plug-in-power-and-leads',
    topic: 'power-supplies-and-batteries',
    title: 'Plug-in power and test leads',
    summary:
      'Power one LED from a wall adapter and one from USB. Add sockets for a meter and clip a lead to finish a circuit.',
    complete:
      'Both LEDs shine from plug-in power. The barrel jack takes a 9 V adapter, and the USB-C breakout takes 5 V from a charger. The crocodile clip lead closed the green LED’s loop.',
    parts: [],
    build: plugInPower(),
    steps: [
      {
        id: 'jack',
        text: 'The red LED on the near half has no power. Place a **DC barrel jack** where the Ghost hint shows. Its centre pin (the tip) is + from a 9 V adapter. Press **Run**.',
        add: ['jack'],
        check: [
          exists('needs-jack', 'dc-barrel-jack'),
          current('red-dark', sel('led', { colour: { oneOf: ['red'] } }), { min: 0.005 }),
        ],
        play: [{ run: 0.5 }],
      },
      {
        id: 'usb',
        text: 'Now place a **USB-C breakout** on the far half. Its VBUS Pin brings 5 V from a USB charger. Its GND Pin shares the ground Wire with the jack.',
        add: ['usb'],
        check: [
          exists('needs-usb', 'usb-c-breakout'),
          sameNet('usb-not-joined', pin('usb-c-breakout', 'gnd'), pin('dc-barrel-jack', 'sleeve')),
        ],
      },
      {
        id: 'meter',
        text: 'Add a pair of **4 mm banana sockets** across the red LED’s supply, with the Wire the Ghost hint shows. A meter’s leads plug in here.',
        add: ['banana'],
        wires: ['meter-feed', 'meter-return'],
        check: [
          exists('needs-banana', 'banana-sockets'),
          sameNet(
            'banana-not-on-supply',
            pin('banana-sockets', 'red'),
            pin('dc-barrel-jack', 'tip'),
          ),
          sameNet(
            'banana-not-on-supply',
            pin('banana-sockets', 'black'),
            pin('dc-barrel-jack', 'sleeve'),
          ),
        ],
      },
      {
        id: 'clip',
        text: 'The green LED’s resistor has no power yet. Clip the **crocodile clip lead** from the Bench between Hole f3, the USB VBUS, and Hole f10, by the resistor. Press **Run**.',
        wires: ['clip-usb', 'clip-resistor'],
        check: [
          exists('needs-clip', 'crocodile-clip-leads'),
          sameNet(
            'clip-not-on-usb',
            pin('usb-c-breakout', 'vbus'),
            pin('resistor', '1', { resistance: { max: 300 } }),
          ),
          current('green-dark', sel('led', { colour: { oneOf: ['green'] } }), { min: 0.005 }),
        ],
        play: [{ run: 0.5 }],
      },
    ],
    hints: {
      'needs-jack': 'Drag a DC barrel jack from the **Connectors** group of the **Parts** drawer.',
      'red-dark':
        'The red LED isn’t lit. Press **Run**. The jack’s tip must join the resistor’s strip.',
      'needs-usb': 'Drag a USB-C breakout from the **Connectors** group.',
      'usb-not-joined': 'Its GND Pin must share a strip with the ground Wire, in column 4.',
      'needs-banana': 'Drag the banana sockets from the **Connectors** group.',
      'banana-not-on-supply':
        'The red socket must join the jack’s tip, and the black socket the jack’s sleeve.',
      'needs-clip': 'Drag a crocodile clip lead from the **Connectors** group onto the Bench.',
      'clip-not-on-usb':
        'Clip one end of the lead to Hole f3, by the USB VBUS Pin, and the other to Hole f10.',
      'green-dark': 'The green LED isn’t lit. Press **Run**, and check both clips are on.',
    },
    deeper: {
      'centre-positive':
        'Most adapters are **centre-positive**: the pin inside the plug is +. Some are centre-negative, shown by a symbol on the label. Plug in the wrong one and the circuit gets its power the wrong way round.',
      'usb-c':
        'A USB-C charger only turns its 5 V on when it sees a 5.1 kΩ resistor from each CC Pin to ground. The breakout has them built in.',
    },
  },
];
