/** Missions: the Radio link and the DFPlayer Mini (#245, #247, ADR-0084). */
import { DFPLAYER_C, NRF24_RECEIVER_C, NRF24_SENDER_C } from '../templates/specs/comms';
import { button, cap, ledWithResistor, part, res } from '../templates/specs/parts';
import {
  exists,
  MINUS,
  netVoltage,
  noShort,
  pin,
  sameNet,
  serialContains,
  type MissionSpec,
} from './types';

const UNO = (p: string) => pin('uno-board', p);
const NANO = (p: string) => pin('microcontroller', p);
const PLAYER = (p: string) => pin('dfplayer-mini', p);

const press = [{ stimulus: ['button', 'pressed', true] } as const, { run: 0.6 }];
const release = [{ stimulus: ['button', 'pressed', false] } as const, { run: 0.6 }];

export const RADIO_MISSIONS: MissionSpec[] = [
  {
    id: 'two-boards-over-radio',
    topic: 'logic-and-digital',
    title: 'Two boards over radio',
    summary:
      'The shed light should come on when you press a button in the house. There is no wire between them, so give the shed’s board a radio.',
    complete:
      'The shed light follows the button. Each press goes out as a tiny radio message on channel 76 to the address NODE1. The shed’s radio listens on the same channel and address, and its board lights the LED.',
    parts: [
      {
        ...part('house', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '3V3': 'a-3v3',
          D2: 'press',
          D9: 'a-ce',
          D10: 'a-csn',
          D11: 'a-mosi',
          D12: 'a-miso',
          D13: 'a-sck',
        }),
        program: NRF24_SENDER_C,
      },
      part('radio-a', 'nrf24l01', {
        vcc: 'a-3v3',
        gnd: '-',
        ce: 'a-ce',
        csn: 'a-csn',
        sck: 'a-sck',
        mosi: 'a-mosi',
        miso: 'a-miso',
      }),
      cap('capacitor-a', 'a-3v3', '-', 10e-6),
      button('button', 'press', '-'),
      {
        ...part('shed', 'uno-board', {
          VIN: '+',
          GND: '-',
          '3V3': 'b-3v3',
          D4: 'got',
          D9: 'b-ce',
          D10: 'b-csn',
          D11: 'b-mosi',
          D12: 'b-miso',
          D13: 'b-sck',
        }),
        program: NRF24_RECEIVER_C,
      },
      part('radio-b', 'nrf24l01', {
        vcc: 'b-3v3',
        gnd: '-',
        ce: 'b-ce',
        csn: 'b-csn',
        sck: 'b-sck',
        mosi: 'b-mosi',
        miso: 'b-miso',
      }),
      cap('capacitor-b', 'b-3v3', '-', 10e-6),
      ...ledWithResistor('led', 'got', '-', 'red', 220),
    ],
    steps: [
      {
        id: 'add-light',
        text: 'Both boards have their radios and Programs already. Select each board to read its Program: the house sends the button, the shed listens on the same channel and address.\n\nAdd the shed light: a **220 Ω resistor** from the shed board’s **D4** to a **red LED**, with the LED’s short leg on −. Press **Run** and hold the button: the light comes on.',
        add: ['led-resistor', 'led'],
        check: [
          exists('needs-led', 'led'),
          noShort(),
          netVoltage('light-off', pin('led', 'anode'), { min: 1.5 }),
        ],
        play: [{ run: 0.3 }, ...press],
      },
      {
        id: 'add-capacitor',
        text: 'The radio draws short bursts of current when it sends and receives. A real one can reset when its supply dips. Add a **10 µF capacitor** across the shed radio’s supply: **+** to the shed board’s **3V3** and **−** to −.',
        add: ['capacitor-b'],
        check: [
          exists('needs-capacitor', 'capacitor', 2),
          sameNet('capacitor-not-across', pin('capacitor', 'positive'), UNO('3V3')),
          sameNet('capacitor-not-across', pin('capacitor', 'negative'), MINUS),
        ],
        play: [{ set: ['capacitor-b', 'capacitance', 10e-6] }],
      },
      {
        id: 'let-go',
        text: 'Let go of the button. The house sends 0 now, and the shed light goes out. Open the **Network monitor** to see each message and where it went.',
        tip: 'Select the **button** and release it while the Circuit runs. The **Network monitor** lists every radio message with its time.',
        check: [netVoltage('light-still-on', pin('led', 'anode'), { max: 1.5 })],
        play: [...press, ...release],
      },
    ],
    hints: {
      'needs-led': 'Drag a **red LED** and a **220 Ω resistor** from the **Parts** drawer.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'light-off':
        'The shed light didn’t come on. Press **Run** and hold the button. Open the **Network monitor**: a lost message says why.',
      'needs-capacitor': 'Drag a **capacitor** from the **Parts** drawer and set it to 10 µF.',
      'capacitor-not-across':
        'Put the capacitor’s **+** leg on the shed board’s **3V3** and its **−** leg on −.',
      'light-still-on':
        'Let go of the button while it runs. The light goes out on the next message.',
    },
    deeper: {
      'channels-and-addresses':
        'The radio has 126 channels, each 1 MHz apart, from 2400 to 2525 MHz. Two radios hear each other only on the same channel, at the same data rate, and only when the receiver has a pipe open on the five-byte address.',
      acknowledgements:
        'When a message gets through, the receiver sends a short reply. That is how `radio.write()` knows to return true. With no reply it tries again, up to 15 times, then gives up.',
    },
  },
  {
    id: 'doorbell-that-plays-a-tune',
    topic: 'sound-and-music',
    title: 'Doorbell that plays a tune',
    summary:
      'A plain buzzer is boring. Build a doorbell that plays a real ding-dong from a memory card when someone presses the button.',
    complete:
      'Your doorbell plays a tune. The board sends the player a short serial command, “play track 6”. The player reads the track from its card and drives the speaker by itself, so the board is free again at once.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          D2: 'press',
          D10: 'player-tx',
          D11: 'board-tx',
        }),
        program: DFPLAYER_C,
      },
      res('rx-resistor', 'board-tx', 'player-rx', 1000),
      button('button', 'press', '-'),
      part('speaker', 'speaker', { positive: 'speaker-a', negative: 'speaker-b' }),
      part('player', 'dfplayer-mini', {
        vcc: 'v5',
        gnd: '-',
        rx: 'player-rx',
        tx: 'player-tx',
        spk1: 'speaker-a',
        spk2: 'speaker-b',
      }),
    ],
    steps: [
      {
        id: 'add-player',
        text: 'The board’s Program talks to the player through **SoftwareSerial** on D10 and D11. Select the board to read it.\n\nAdd the **DFPlayer Mini**. Wire **VCC** to the board’s **5V** and **GND** to −. Its **TX** goes to **D10**. Its **RX** goes to the free end of the 1 kΩ resistor. Press **Run**: the Serial monitor says “Press the doorbell”.',
        add: ['player'],
        check: [
          exists('needs-player', 'dfplayer-mini'),
          noShort(),
          sameNet('player-not-powered', PLAYER('vcc'), NANO('5V')),
          sameNet('player-not-powered', PLAYER('gnd'), MINUS),
          sameNet('player-serial-not-wired', PLAYER('tx'), NANO('D10')),
          sameNet('player-serial-not-wired', PLAYER('rx'), pin('resistor', '2')),
          serialContains('player-not-answering', 'Press the doorbell'),
        ],
        play: [{ run: 1.5 }],
      },
      {
        id: 'add-speaker',
        add: ['speaker'],
        text: 'Now give it a voice. Wire the speaker across **SPK_1** and **SPK_2**. Press the button while it runs: the Serial monitor says “Ding dong!”. Turn on sound to hear it.',
        check: [
          sameNet('speaker-not-wired', PLAYER('spk1'), pin('speaker', 'positive')),
          sameNet('speaker-not-wired', PLAYER('spk2'), pin('speaker', 'negative')),
          serialContains('no-ding-dong', 'Ding dong!'),
        ],
        play: [{ run: 1.5 }, ...press],
      },
    ],
    hints: {
      'needs-player': 'Drag a **DFPlayer Mini** from the **Parts** drawer onto the breadboard.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'player-not-powered':
        'Wire the player’s **VCC** to the board’s **5V** pin and its **GND** to −.',
      'player-serial-not-wired':
        'Cross the serial lines: the player’s **TX** to **D10**, and its **RX** to the resistor that comes from **D11**.',
      'player-not-answering':
        'The board can’t find the player. Check its four Wires, then press **Run** again and wait a second.',
      'speaker-not-wired': 'Wire one speaker leg to **SPK_1** and the other to **SPK_2**.',
      'no-ding-dong': 'Press **Run**, wait for “Press the doorbell”, then press the button.',
    },
    deeper: {
      'why-the-resistor':
        'The board talks at 5 V, but the player works at 3.3 V inside. The 1 kΩ resistor limits the current into its RX pin and stops hiss getting into the speaker.',
      'serial-commands':
        'Each command is 10 bytes. It starts with 0x7E, then holds the command number, two bytes of value and a checksum, and ends with 0xEF. “Play track 6” is command 0x03 with the value 6.',
    },
  },
];
