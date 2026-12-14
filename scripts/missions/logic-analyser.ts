/** Missions: the logic analyser (#249) reads the IR remote's codes off the receiver's OUT. */
import { part, res } from '../templates/specs/parts';
import { decodedByte, exists, MINUS, noShort, pin, PLUS, sameNet, type MissionSpec } from './types';

/** Remote keys by their place in the key list (IR_REMOTE_KEYS), and the command each sends. */
const KEY = { power: 0, volumeUp: 5 } as const;
const COMMAND = { power: 0x45, volumeUp: 0x43 } as const;
const NONE = -1;

const press = (key: number, hold: number) => [
  { stimulus: ['remote', 'key', key] } as const,
  { run: hold },
  { stimulus: ['remote', 'key', NONE] } as const,
  { run: 0.1 },
];

const OUT = pin('ir-receiver', 'out');

export const LOGIC_ANALYSER_MISSIONS: MissionSpec[] = [
  {
    id: 'read-the-remote-codes',
    topic: 'sensors',
    title: 'Read the remote’s codes',
    summary:
      'A new TV box needs the codes its old remote sends. Clip the logic analyser onto an IR receiver and read each key’s code.',
    complete:
      'You read the codes straight off the wire. Each NEC message is four bytes: the address, its inverse, the command and its inverse. The power key sends command 0x45 and volume up sends 0x43, so the TV box can learn them.',
    supply: { def: 'usb-supply' },
    parts: [
      part('receiver', 'ir-receiver', { out: 'ir', gnd: '-', vcc: '+' }),
      res('pull-up', '+', 'ir', 10_000),
      part('remote', 'ir-remote', {}),
    ],
    steps: [
      {
        id: 'add-receiver',
        text: 'Add the **IR receiver** with **VCC** on +, **GND** on − and **OUT** on the pull-up resistor. Open the **Logic analyser** and place its **D0** probe on **OUT**. Press **Run**, then press the remote’s **power** key. The table lists four bytes; the command is 0x45.',
        add: ['receiver'],
        check: [
          exists('needs-receiver', 'ir-receiver'),
          noShort(),
          sameNet('receiver-vcc-not-on-plus', pin('ir-receiver', 'vcc'), PLUS),
          sameNet('receiver-gnd-not-on-minus', pin('ir-receiver', 'gnd'), MINUS),
          sameNet('receiver-out-not-on-pull-up', OUT, pin('resistor', '2')),
          decodedByte('no-power-code', COMMAND.power, 'nec', OUT),
        ],
        play: [{ run: 0.1 }, ...press(KEY.power, 0.12)],
      },
      {
        id: 'read-volume',
        text: 'Now press **volume up** on the remote. Find its command byte in the table: 0x43. Put cursor A on the start of the message and cursor B on its end: a whole NEC message takes about 68 ms.',
        tip: 'Select the **IR remote** on the Bench and press a key while the Circuit runs, or press its shortcut key (shown in each key’s tooltip).',
        check: [decodedByte('no-volume-code', COMMAND.volumeUp, 'nec', OUT)],
        play: press(KEY.volumeUp, 0.12),
      },
    ],
    hints: {
      'needs-receiver': 'Drag an **IR receiver** from the **Parts** drawer onto the breadboard.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'receiver-vcc-not-on-plus': 'The receiver’s **VCC** leg needs the + rail, which powers it.',
      'receiver-gnd-not-on-minus': 'The receiver’s **GND** leg must reach the blue − rail.',
      'receiver-out-not-on-pull-up':
        'The receiver’s **OUT** leg must meet the pull-up resistor, so OUT rests HIGH.',
      'no-power-code':
        'No power code yet. Press **Run**, select the remote and press **power**. Check that D0 is on OUT: the bytes show under the trace and in the table.',
      'no-volume-code':
        'No volume up code yet. Select the remote and press **volume up** while it runs.',
    },
    deeper: {
      'why-two-copies':
        'NEC sends the address and the command twice: once as they are and once with every bit flipped. The receiver checks that each pair adds up to 0xFF, so a garbled message is thrown away instead of doing the wrong thing.',
      'bits-are-gaps':
        'Zoom in on the trace. Every bit starts with a short LOW pulse; a short gap after it is a 0 and a long gap is a 1. Use the cursors to time them: about 0.56 ms and 1.69 ms.',
    },
  },
];
