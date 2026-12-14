/**
 * Missions: time and ID (#241, ADR-0109). A clock on a screen from a DS1307
 * real-time clock, and a door that opens only for the right RFID card.
 */
import { DS1307_CLOCK_C, RFID_C } from '../templates/specs/clock-gps-rfid';
import { ledWithResistor, part } from '../templates/specs/parts';
import {
  current,
  exists,
  MINUS,
  noShort,
  pin,
  sameNet,
  screenShows,
  serialContains,
  type MissionSpec,
} from './types';

/** The RC522's tag Stimulus: an index in RFID_TAGS (none, card, fob, unknown). */
const TAG = { none: 0, card: 1, fob: 2 } as const;

const N = (id: string) => pin('microcontroller', id);
const E = (id: string) => pin('esp32-board', id);
const ledSel = (colour: string) => ({ kind: 'led', settings: { colour: { oneOf: [colour] } } });

const RTC_CHECKS = [
  exists('needs-rtc', 'ds1307-rtc'),
  noShort(),
  sameNet('rtc-not-powered', pin('ds1307-rtc', 'vcc'), N('5V')),
  sameNet('rtc-not-powered', pin('ds1307-rtc', 'gnd'), MINUS),
  sameNet('rtc-not-on-i2c', pin('ds1307-rtc', 'sda'), N('A4')),
  sameNet('rtc-not-on-i2c', pin('ds1307-rtc', 'scl'), N('A5')),
];

const READER_CHECKS = [
  exists('needs-reader', 'rfid-rc522'),
  noShort(),
  sameNet('reader-not-powered', pin('rfid-rc522', 'vcc'), E('3V3')),
  sameNet('reader-not-powered', pin('rfid-rc522', 'gnd'), MINUS),
  sameNet('reader-not-on-spi', pin('rfid-rc522', 'sda'), E('D5')),
  sameNet('reader-not-on-spi', pin('rfid-rc522', 'sck'), E('D18')),
  sameNet('reader-not-on-spi', pin('rfid-rc522', 'mosi'), E('D23')),
  sameNet('reader-not-on-spi', pin('rfid-rc522', 'miso'), E('D19')),
  sameNet('reader-no-reset', pin('rfid-rc522', 'rst'), E('D22')),
];

export const CLOCK_GPS_RFID_MISSIONS: MissionSpec[] = [
  {
    id: 'clock-on-a-screen',
    topic: 'screens-and-displays',
    title: 'Clock on a screen',
    summary:
      'A kitchen needs a clock. The board can count, but it forgets the time when the power goes. Add a real-time clock chip and a screen to show the time.',
    complete:
      'The kitchen has its clock. The DS1307 counts the seconds by itself, and its coin cell keeps it counting when the power is off. The board only asks it the time and draws it.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          A4: 'sda',
          A5: 'scl',
        }),
        program: DS1307_CLOCK_C,
      },
      part('rtc', 'ds1307-rtc', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      part('screen', 'oled-screen', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
    steps: [
      {
        id: 'add-rtc',
        text: 'The board has a Program that uses **RTClib**. Select the board to read it.\n\nAdd the **DS1307 real-time clock**. Wire **VCC** to the board’s **5V** pin and **GND** to −. Then wire **SDA** to **A4** and **SCL** to **A5**: these two wires are the I2C bus.',
        add: ['rtc'],
        check: RTC_CHECKS,
      },
      {
        id: 'add-screen',
        text: 'Add the **OLED screen (128×64)**. It shares the same two I2C wires: **SDA** to **A4** and **SCL** to **A5**. Wire **VCC** to **5V** and **GND** to −. Press **Run**: the screen shows the time and the date.',
        add: ['screen'],
        check: [screenShows('screen-blank', ':', 'oled-screen')],
        play: [{ run: 1.5 }],
      },
    ],
    hints: {
      'needs-rtc': 'Drag a **DS1307 real-time clock** from the **Parts** drawer.',
      'short-circuit': 'Something joins + straight to −. Check each wire on the rails.',
      'rtc-not-powered': 'The clock needs **VCC** on the board’s **5V** pin and **GND** on −.',
      'rtc-not-on-i2c':
        'Wire the clock’s **SDA** to **A4** and its **SCL** to **A5**. Those are the board’s I2C pins.',
      'screen-blank':
        'The screen is blank. Its **SDA** and **SCL** go to **A4** and **A5** too, the same as the clock’s. Check they are not swapped.',
    },
    deeper: {
      'two-on-one-bus':
        'The clock and the screen share two wires. Each chip on I2C has its own address: the clock is 0x68 and the screen is 0x3C. The board says the address first, and only that chip answers.',
      'coin-cell':
        'Select the clock and untick **Coin cell fitted**, then Run again. The clock lost its time, so it starts stopped. The Program sees that and sets it from the time the Program was built.',
    },
  },
  {
    id: 'door-for-the-right-card',
    topic: 'sensors',
    title: 'Door that opens for the right card',
    summary:
      'A club wants a lock on its door that opens with a card, not a key. Add an RFID reader to the board. Only the right card turns the light green.',
    complete:
      'The club door knows its card. The reader sends out radio waves, and the card answers with its own number, its UID. The Program checks that number against the one it knows.',
    parts: [
      {
        ...part('board', 'esp32-board', {
          GND_2: '-',
          '3V3': 'v33',
          D5: 'cs',
          D18: 'sck',
          D23: 'mosi',
          D19: 'miso',
          D22: 'rst',
          D2: 'open',
          D4: 'denied',
        }),
        program: RFID_C,
      },
      ...ledWithResistor('green', 'open', '-', 'green', 100),
      ...ledWithResistor('red', 'denied', '-', 'red', 100),
      part('reader', 'rfid-rc522', {
        vcc: 'v33',
        gnd: '-',
        sda: 'cs',
        sck: 'sck',
        mosi: 'mosi',
        miso: 'miso',
        rst: 'rst',
      }),
    ],
    steps: [
      {
        id: 'add-reader',
        text: 'The board has a Program that uses the **MFRC522** library, and two lights: green for open, red for no.\n\nAdd the **RC522 RFID reader**. Wire **3.3V** to the board’s **3V3** pin and **GND** to −. Then the SPI wires: **SDA** to **D5**, **SCK** to **D18**, **MOSI** to **D23**, **MISO** to **D19**, and **RST** to **D22**. Press **Run**, select the reader and hold up the **Card**.',
        add: ['reader'],
        check: [
          ...READER_CHECKS,
          serialContains('reader-silent', '93 4A 2C 1B', 'esp32-board'),
          current('door-shut', ledSel('green'), { min: 0.003 }),
        ],
        play: [{ run: 0.5 }, { stimulus: ['reader', 'tag', TAG.card] }, { run: 0.3 }],
      },
      {
        id: 'wrong-tag',
        text: 'Now someone tries the wrong tag. Set the reader to **None**, wait for the green light to go out, then hold up the **Key fob**. Its UID is not the card’s: the red light comes on.',
        tip: 'Select the reader, choose **None**, then **Key fob**.',
        check: [
          current('fob-not-denied', ledSel('red'), { min: 0.003 }),
          current('fob-opened', ledSel('green'), { max: 0.0005 }),
        ],
        play: [
          { stimulus: ['reader', 'tag', TAG.none] },
          { run: 1.2 },
          { stimulus: ['reader', 'tag', TAG.fob] },
          { run: 0.3 },
        ],
      },
    ],
    hints: {
      'needs-reader': 'Drag an **RC522 RFID reader** from the **Parts** drawer.',
      'short-circuit': 'Something joins + straight to −. Check each wire on the rails.',
      'reader-not-powered':
        'The reader needs **3.3V** on the board’s **3V3** pin and **GND** on −. It is a 3.3 V part: don’t use 5 V.',
      'reader-not-on-spi':
        'The SPI wires: **SDA** to **D5**, **SCK** to **D18**, **MOSI** to **D23** and **MISO** to **D19**.',
      'reader-no-reset': 'Wire the reader’s **RST** to **D22**.',
      'reader-silent':
        'The reader has not read the card yet. Press **Run**, select the reader and choose **Card**. If there is still nothing, check the SPI wires.',
      'door-shut':
        'The green light is off. Hold up the **Card**, and check the green light’s wires.',
      'fob-not-denied':
        'The red light is off. Choose **None** first, then **Key fob**: the reader only sees a tag that is new to it.',
      'fob-opened':
        'The green light is still on. Wait a second after **None**, then try the **Key fob**.',
    },
    deeper: {
      'no-battery':
        'The card has no battery. The reader’s coil makes a radio field at 13.56 MHz, and the card’s coil takes its power from it. That is why a card only works up close.',
      memory:
        'The card also holds 1 KB of memory in 64 blocks. A Program can read and write it with a key. Try the **RFID card memory** Template, which keeps a count of visits on the card.',
    },
  },
];
