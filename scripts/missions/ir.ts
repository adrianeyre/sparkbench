/** Missions: Sensors, IR remote (#234). */
import { IR_RGB_LAMP, IR_VOLUME_BAR } from '../templates/specs/ir';
import { led, part, res } from '../templates/specs/parts';
import {
  current,
  decodedByte,
  exists,
  MINUS,
  netVoltage,
  noShort,
  pin,
  sameNet,
  type MissionSpec,
} from './types';

/** Remote keys by their place in the key list (IR_REMOTE_KEYS). */
const KEY = { power: 0, volumeDown: 3, volumeUp: 5, one: 12, two: 13, three: 14 } as const;
const NONE = -1;

const press = (key: number, hold: number) => [
  { stimulus: ['remote', 'key', key] } as const,
  { run: hold },
  { stimulus: ['remote', 'key', NONE] } as const,
  { run: 0.1 },
];

const ledSel = (colour: string) => ({ kind: 'led', settings: { colour: { oneOf: [colour] } } });

const RECEIVER_CHECKS = [
  exists('needs-receiver', 'ir-receiver'),
  exists('needs-remote', 'ir-remote'),
  noShort(),
  sameNet('receiver-out-not-on-d2', pin('ir-receiver', 'out'), pin('microcontroller', 'D2')),
  sameNet('receiver-vcc-not-on-5v', pin('ir-receiver', 'vcc'), pin('microcontroller', '5V')),
  sameNet('receiver-gnd-not-on-minus', pin('ir-receiver', 'gnd'), MINUS),
];

const RECEIVER_HINTS = {
  'needs-receiver': 'Drag an **IR receiver** from the **Parts** drawer onto the breadboard.',
  'needs-remote':
    'Keep the **IR remote** on the bench: you press its keys to send the codes. If you deleted it, drag a new one from the **Parts** drawer.',
  'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
  'receiver-out-not-on-d2':
    'The receiver’s **OUT** leg must reach the board’s pin **D2**: that is where the Program listens.',
  'receiver-vcc-not-on-5v':
    'The receiver’s **VCC** leg needs the board’s **5V** pin, which powers it.',
  'receiver-gnd-not-on-minus': 'The receiver’s **GND** leg must reach the blue − rail.',
};

const REMOTE_TIP =
  'Select the **IR remote** on the Bench and hold a key while the Circuit runs, or press its shortcut key (shown in each key’s tooltip).';

export const IR_MISSIONS: MissionSpec[] = [
  {
    id: 'tv-remote-lamp',
    topic: 'communication-and-wireless',
    title: 'TV remote lamp',
    summary:
      'Your gran’s old TV is gone, but its remote still works. Teach a lamp to change colour when she presses 1, 2 or 3 from her armchair.',
    complete:
      'Gran can change the lamp from her chair. Each key press sends a burst of invisible infrared light, coded with NEC. The receiver turns it back into a signal on D2, and the Program reads the key’s number and picks the colour.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          D2: 'ir',
          D9: 'd9',
          D10: 'd10',
          D11: 'd11',
        }),
        program: IR_RGB_LAMP,
      },
      part('receiver', 'ir-receiver', { out: 'ir', gnd: '-', vcc: 'v5' }),
      part('remote', 'ir-remote', {}),
      res('red-resistor', 'd9', 'red', 220),
      res('green-resistor', 'd10', 'green', 220),
      res('blue-resistor', 'd11', 'blue', 220),
      part('rgb', 'rgb-led-cc', { red: 'red', green: 'green', blue: 'blue', common: '-' }),
    ],
    steps: [
      {
        id: 'add-receiver',
        text: 'The lamp’s board already has its Program and an RGB LED. It needs ears. Add the **IR receiver** with **OUT** to pin D2, **VCC** to the board’s 5V pin and **GND** to −. Press **Run**, then press **1** on the remote: the lamp glows red.',
        add: ['receiver'],
        check: [
          ...RECEIVER_CHECKS,
          netVoltage('lamp-not-red', pin('rgb-led-cc', 'red'), { min: 1.5 }),
        ],
        play: [{ run: 0.1 }, ...press(KEY.one, 0.12)],
      },
      {
        id: 'pick-blue',
        text: 'Gran wants it calmer for the evening. Press **3** on the remote: the lamp turns blue.',
        tip: REMOTE_TIP,
        check: [
          netVoltage('lamp-not-blue', pin('rgb-led-cc', 'blue'), { min: 1.5 }),
          netVoltage('still-red', pin('rgb-led-cc', 'red'), { max: 0.5 }),
        ],
        play: press(KEY.three, 0.12),
      },
      {
        id: 'see-the-code',
        text: 'What does the remote actually send? Open the **Logic analyser**, place its **D0** probe on the receiver’s **OUT** leg, and press **2**: the lamp turns green. The analyser’s NEC decoder labels the message over the trace and lists it in a table: address **0x00**, command **0x18**.',
        tip: REMOTE_TIP,
        check: [decodedByte('no-code-seen', 0x18, 'nec')],
        play: press(KEY.two, 0.12),
      },
      {
        id: 'lamp-off',
        text: 'Bedtime. Press the remote’s **power** key: the lamp goes out.',
        tip: REMOTE_TIP,
        check: [
          netVoltage('lamp-still-on', pin('rgb-led-cc', 'blue'), { max: 0.5 }),
          netVoltage('lamp-still-on', pin('rgb-led-cc', 'red'), { max: 0.5 }),
          netVoltage('lamp-still-on', pin('rgb-led-cc', 'green'), { max: 0.5 }),
        ],
        play: press(KEY.power, 0.12),
      },
    ],
    hints: {
      ...RECEIVER_HINTS,
      'lamp-not-red':
        'The lamp is not red yet. Press **Run**, select the remote and press **1**. If nothing happens, check the receiver’s three legs.',
      'lamp-not-blue': 'The lamp is not blue yet. Select the remote and press **3** while it runs.',
      'no-code-seen':
        'No NEC message with command 0x18 has been decoded yet. Press **Run**, select the remote and press **2**.',
      'still-red':
        'Red is still on. The Program turns red off when it hears key 3: press **3** on the remote.',
      'lamp-still-on': 'Some colour is still lit. Press the remote’s **power** key while it runs.',
    },
    deeper: {
      'a-coded-flash':
        'A remote flashes its infrared LED about 38,000 times a second, in bursts. The receiver only hears light flashing at that rate, so sunlight and lamps don’t confuse it. The lengths of the gaps between bursts spell out an address and a command: NEC uses 32 bits for each key press.',
      'repeat-codes':
        'Hold a key down and the remote sends a short repeat code every 108 ms instead of the whole message. The lamp’s Program ignores repeats, so holding **1** doesn’t flicker it.',
      'reading-the-bus':
        'A logic analyser shows lines as HIGH or LOW over time and reads the bytes on them. The receiver’s OUT is LOW during each burst of light: a long leader, then 32 short marks whose gaps are short for a 0 and long for a 1. The second byte is the first one inverted, and the fourth the third, so a receiver can tell a garbled message from a good one.',
    },
  },
  {
    id: 'remote-volume-bar',
    topic: 'communication-and-wireless',
    title: 'Volume bar',
    summary:
      'A radio in the workshop has lost its volume display. Build a bar of three LEDs that the remote’s volume keys fill and empty.',
    complete:
      'The radio shows its volume again. Holding volume up sends repeat codes every 108 ms, and this Program counts each one, so the bar climbs while the key is held. A quick tap sends one message and moves it one step.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          D2: 'ir',
          D4: 'd4',
          D5: 'd5',
          D6: 'd6',
        }),
        program: IR_VOLUME_BAR,
      },
      part('receiver', 'ir-receiver', { out: 'ir', gnd: '-', vcc: 'v5' }),
      part('remote', 'ir-remote', {}),
      res('green-resistor', 'd4', 'green-a', 330),
      led('green', 'green-a', '-', 'green'),
      res('yellow-resistor', 'd5', 'yellow-a', 330),
      led('yellow', 'yellow-a', '-', 'yellow'),
      res('red-resistor', 'd6', 'red-a', 330),
      led('red', 'red-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-receiver',
        text: 'Add the **IR receiver** with **OUT** to pin D2, **VCC** to the board’s 5V pin and **GND** to −. Press **Run**, then hold the remote’s **volume up** key: the bar fills to the red LED.',
        add: ['receiver'],
        check: [...RECEIVER_CHECKS, current('bar-not-full', ledSel('red'), { min: 0.003 })],
        play: [{ run: 0.1 }, ...press(KEY.volumeUp, 0.45)],
      },
      {
        id: 'turn-down',
        text: 'Too loud! Tap **volume down** once, quickly: the red LED goes out and the other two stay lit.',
        tip: REMOTE_TIP,
        check: [
          current('still-loud', ledSel('red'), { max: 0.0005 }),
          current('too-quiet', ledSel('yellow'), { min: 0.003 }),
        ],
        play: press(KEY.volumeDown, 0.08),
      },
    ],
    hints: {
      ...RECEIVER_HINTS,
      'bar-not-full':
        'The red LED is not lit yet. Select the remote and hold **volume up** for half a second while it runs.',
      'still-loud': 'The red LED is still lit. Tap **volume down** on the remote.',
      'too-quiet':
        'The yellow LED went out too: the volume fell more than one step. Hold **volume up** again, then tap **volume down** more quickly.',
    },
    deeper: {
      'counting-repeats':
        'The TV remote lamp ignored repeat codes; this Program counts them. A repeat code carries no key number, but the IRremote library fills in the last one, so each repeat moves the bar another step.',
    },
  },
];
