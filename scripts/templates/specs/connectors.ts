/** Templates: the stripboard, the small breadboards and the connectors (#268, #290). */
import {
  halfSizeLed,
  leadsAndTerminals,
  miniLed,
  plugInPower,
  socketed555,
  stripboardDone,
} from '../../missions/circuit-builds';
import type { TemplateSpec } from '../layout';

export const CONNECTORS: TemplateSpec[] = [
  {
    id: 'stripboard-led',
    topic: 'basics',
    title: 'LED on stripboard',
    summary:
      'An LED and resistor soldered to stripboard, with a 9 V battery snap and one track cut.',
    run: 'Press **Run** and the LED lights. Press **Underside** to see the copper strips and the cut at d8. Select the cut with **Cut track** to mend it: the strip shorts the resistor out.',
    parts: [],
    circuit: stripboardDone(),
  },
  {
    id: 'half-size-led',
    topic: 'basics',
    title: 'Half-size breadboard',
    summary: 'A green LED and resistor on a half-size breadboard with power rails.',
    run: 'Press **Run** and the LED lights. The half-size board has 30 columns and rails along both sides, like half of a full board.',
    parts: [],
    circuit: halfSizeLed(),
  },
  {
    id: 'mini-breadboard-led',
    topic: 'basics',
    title: 'Mini breadboard',
    summary: 'A yellow LED and resistor on a 170-point mini breadboard, powered by a battery snap.',
    run: 'Press **Run** and the LED lights. A mini breadboard has no rails, so the battery snap goes straight into two columns.',
    parts: [],
    circuit: miniLed(),
  },
  {
    id: 'socketed-555-flasher',
    topic: '555-timer',
    title: 'Socketed 555 flasher',
    summary: 'A 555 flasher with the chip in an IC socket and a screw terminal for power in.',
    run: 'Press **Run** and the LED flashes about once a second. The 555 sits in a socket, so you could pull it out and swap it.',
    parts: [],
    circuit: socketed555(),
  },
  {
    id: 'plug-in-power-board',
    topic: 'power-supplies-and-batteries',
    title: 'Plug-in power',
    summary:
      'A barrel jack and a USB-C breakout each power an LED; banana sockets and a crocodile clip lead complete it.',
    run: 'Press **Run** and both LEDs light. Select the barrel jack and change its **Adapter polarity** to centre-negative: the red LED goes out. Untick the USB-C breakout’s **USB cable plugged in** and the green LED goes out.',
    parts: [],
    circuit: plugInPower(),
  },
  {
    id: 'leads-and-terminals',
    topic: 'basics',
    title: 'Leads and terminals',
    summary: 'A 3-way screw terminal and a JST-XH lead carry a battery’s power across the board.',
    run: 'Press **Run** and the blue LED lights. The current goes through the terminal, along the JST lead and back.',
    parts: [],
    circuit: leadsAndTerminals(),
  },
];
