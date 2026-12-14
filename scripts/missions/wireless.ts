/** Missions: Microcontroller boards, the wireless modules (#285). */
import { WIRELESS } from '../templates/specs/wireless';
import type { PartSpec } from '../templates/layout';
import {
  current,
  exists,
  MINUS,
  noShort,
  pin,
  sameNet,
  serialContains,
  type MissionSpec,
} from './types';

const topic = 'microcontroller-boards';

/** A Template's parts, to build a Mission on the same Circuit. */
const partsOf = (id: string): readonly PartSpec[] => {
  const t = WIRELESS.find((s) => s.id === id);
  if (!t) throw new Error(`no Template ${id}`);
  return t.parts;
};

/**
 * A Bluetooth Template's parts with the module's "Pretend phone" Setting left
 * at its default: the learner places the module and no Step turns it on.
 */
const withoutPhone = (parts: readonly PartSpec[]): readonly PartSpec[] =>
  parts.map((p) => {
    if (!p.settings || !('phone' in p.settings)) return p;
    const { phone: _phone, ...settings } = p.settings;
    const { settings: _settings, ...rest } = p;
    return Object.keys(settings).length > 0 ? { ...rest, settings } : rest;
  });

export const WIRELESS_MISSIONS: MissionSpec[] = [
  {
    id: 'wireless-doorbell',
    topic,
    title: 'Wireless doorbell',
    summary:
      'The bell is indoors and the button is at the gate. Join them with a cheap 433 MHz transmitter and receiver, and no wire at all.',
    complete:
      'Ding dong, with no wire! The transmitter only switches a 433 MHz carrier on and off. RadioHead’s RH_ASK turns “Ding” into a burst of pulses with a start pattern and a check sum, so the bell’s board can pick the real message out of the receiver’s noise.',
    parts: partsOf('ask433-wireless-doorbell'),
    steps: [
      {
        id: 'add-transmitter',
        text: 'Place the **433 MHz transmitter** by the sending board. Wire its **DATA** to pin **D12** (RH_ASK sends on D12), **VCC** to the board’s **5V** and **GND** to −. Press **Run** and press the button: the Serial monitor says “Sent Ding”.',
        add: ['transmitter'],
        check: [
          exists('needs-transmitter', 'ask433-transmitter'),
          noShort(),
          sameNet(
            'data-not-on-d12',
            pin('ask433-transmitter', 'data'),
            pin('microcontroller', 'D12'),
          ),
          sameNet('tx-gnd-not-on-minus', pin('ask433-transmitter', 'gnd'), MINUS),
          serialContains('not-sent', 'Sent Ding'),
        ],
        play: [{ run: 0.3 }, { stimulus: ['button', 'pressed', true] }, { run: 0.3 }],
      },
      {
        id: 'add-receiver',
        text: 'Now the bell. Place the **433 MHz receiver** by the other board. Wire one **DATA** pin to pin **D11**, **VCC** to that board’s **5V** (it needs 5 V) and **GND** to −. Press **Run** and press the button: the LED flashes and the Serial monitor says “Ding dong!”.',
        add: ['receiver'],
        check: [
          exists('needs-receiver', 'ask433-receiver'),
          sameNet('data-not-on-d11', pin('ask433-receiver', 'data'), pin('microcontroller', 'D11')),
          sameNet('rx-gnd-not-on-minus', pin('ask433-receiver', 'gnd'), MINUS),
          serialContains('no-ring', 'Ding dong!'),
          current('led-not-lit', 'led', { min: 0.003 }),
        ],
        play: [{ run: 0.3 }, { stimulus: ['button', 'pressed', true] }, { run: 0.3 }],
      },
    ],
    hints: {
      'needs-transmitter':
        'Drag a **433 MHz transmitter** from the **Parts** drawer onto the breadboard.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'data-not-on-d12':
        'The transmitter’s **DATA** must reach pin **D12**: RH_ASK sends on D12 unless the Program says otherwise.',
      'tx-gnd-not-on-minus': 'The transmitter’s **GND** must reach the blue − rail.',
      'not-sent': 'Press **Run**, then press the button: the Program prints “Sent Ding”.',
      'needs-receiver':
        'Drag a **433 MHz receiver** from the **Parts** drawer onto the breadboard.',
      'data-not-on-d11':
        'One of the receiver’s **DATA** pins must reach pin **D11**: RH_ASK listens on D11.',
      'rx-gnd-not-on-minus': 'The receiver’s **GND** must reach the blue − rail.',
      'no-ring':
        'The bell hasn’t rung. Check the receiver’s **VCC** is on **5V**, not 3V3: below 4.5 V it hears nothing.',
      'led-not-lit': 'The LED hasn’t flashed. Check it is wired from pin **D4**.',
    },
    deeper: {
      'on-off-keying':
        'The transmitter sends a carrier while DATA is HIGH and nothing while it is LOW. That is amplitude-shift keying (ASK), the simplest radio there is, and the way most wireless doorbells and car key fobs work.',
      'why-a-library':
        'With nothing to hear, the receiver turns its gain right up, so DATA chatters with noise. RH_ASK sends a long run of pulses first, then a start pattern, then each byte as a 6-bit code with as many 1s as 0s, then a check sum. The receiver keeps only a packet whose sum adds up.',
      antenna:
        'A 17 cm wire on each module’s ANT pad is a quarter of the wavelength at 433 MHz. It can take the range from a few metres to tens of metres.',
    },
  },
  {
    id: 'lora-weather-beacon',
    topic,
    title: 'LoRa weather beacon',
    summary:
      'A thermometer at the bottom of a field sends its reading to the house by LoRa, a slow radio that reaches kilometres.',
    complete:
      'The beacon’s reading reached the base. LoRa spreads each packet over a wide band in rising chirps, so it can be heard far below the noise. Both radios must share the frequency, spreading factor, bandwidth and sync word, or nothing arrives.',
    parts: partsOf('lora-weather-beacon'),
    steps: [
      {
        id: 'add-beacon-radio',
        text: 'The base is listening. Give the beacon its radio: place a **LoRa module** by the beacon board and wire **NSS** to **GP17**, **MOSI** to **GP19**, **MISO** to **GP16**, **SCK** to **GP18**, **RST** to **GP20**, **DIO0** to **GP21**, **3.3V** to the board’s **3V3** and **GND** to −. Press **Run**: the base prints “Beacon 0”.',
        add: ['beacon-radio'],
        check: [
          exists('needs-lora', 'lora-module', 2),
          noShort(),
          sameNet('nss-not-on-gp17', pin('lora-module', 'nss'), pin('pico-board', 'GP17')),
          sameNet('vcc-not-on-3v3', pin('lora-module', 'vcc'), pin('pico-board', '3V3')),
          sameNet('lora-gnd-not-on-minus', pin('lora-module', 'gnd'), MINUS),
          serialContains('no-beacon', 'Beacon 0'),
        ],
        play: [{ run: 0.6 }],
      },
      {
        id: 'warm-up',
        text: 'Warm the **LM35** up to **30 °C** and keep it running: the next readings at the base say about 30 C.',
        tip: 'Select the LM35 and drag its **Temperature** while the Circuit runs.',
        check: [serialContains('not-warm', ': 30.')],
        play: [{ stimulus: ['thermometer', 'temperature', 30] }, { run: 2.2 }],
      },
    ],
    hints: {
      'needs-lora': 'Drag a **LoRa module** from the **Parts** drawer onto the breadboard.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'nss-not-on-gp17':
        'The radio’s **NSS** must reach **GP17**: `LoRa.setPins(17, 20, 21)` picks the radio with it.',
      'vcc-not-on-3v3':
        'The radio’s **3.3V** pin needs the board’s **3V3**. It runs on 3.3 V only: 5 V would damage it.',
      'lora-gnd-not-on-minus': 'The radio’s **GND** must reach the blue − rail.',
      'no-beacon':
        'The base hasn’t heard a beacon. If the beacon says “Starting LoRa failed!”, check **MISO** and **MOSI** aren’t swapped.',
      'not-warm':
        'Set the LM35 to **30 °C** while the Circuit runs, and wait a couple of seconds for the next packet.',
    },
    deeper: {
      'spreading-factor':
        'The spreading factor (7 to 12) is how long each chirp lasts. Each step up doubles the time a packet takes, but lets the receiver dig a weaker signal out of the noise, so it reaches further.',
      'sharing-the-air':
        'LoRa is allowed on bands such as 433 MHz and 868 MHz without a licence, as long as each radio only sends for a small part of the time. A beacon that sends a few bytes once a minute fits easily.',
    },
  },
  {
    id: 'hc06-phone-lamp',
    topic,
    title: 'HC-06 phone lamp',
    summary:
      'The HC-06 is the HC-05’s simpler cousin: four pins and only the slave role. Wire one up so your phone can switch a lamp.',
    complete:
      'The phone can switch the lamp through the HC-06. To the Program it is just Serial, exactly as with an HC-05. The HC-06 can only wait to be connected, so it suits a board that a phone controls.',
    parts: withoutPhone(partsOf('hc06-bluetooth-led')),
    steps: [
      {
        id: 'add-hc06',
        text: 'Place the **HC-06** module. Wire its **TXD** to the board’s **D0** (RX), its **RXD** to the middle of the two resistors, **VCC** to **5V** and **GND** to −. Press **Run**: the board says “Send 1 for on, 0 for off”. Open the **Phone** and send **1**.',
        add: ['bluetooth'],
        check: [
          exists('needs-hc06', 'hc06-bluetooth'),
          noShort(),
          sameNet('txd-not-on-d0', pin('hc06-bluetooth', 'txd'), pin('microcontroller', 'D0')),
          sameNet('vcc-not-on-5v', pin('hc06-bluetooth', 'vcc'), pin('microcontroller', '5V')),
          sameNet('gnd-not-on-minus', pin('hc06-bluetooth', 'gnd'), MINUS),
          serialContains('no-greeting', 'Send 1'),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'rename',
        text: 'Give it a name you’ll spot on the phone: select it and set its **Pair name** to **ROBOT**. An HC-05 master with the same name would now connect to it too.',
        tip: 'Select the HC-06 on the breadboard and change **Pair name** in its Settings.',
        check: [exists('not-renamed', 'hc06-bluetooth', 1, { pairName: { oneOf: ['robot'] } })],
        play: [{ set: ['bluetooth', 'pairName', 'robot'] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-hc06': 'Drag an **HC-06** from the **Parts** drawer onto the breadboard.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'txd-not-on-d0':
        'The module’s **TXD** must reach the board’s **D0**: what it sends, the board receives.',
      'vcc-not-on-5v': 'The module’s **VCC** needs the board’s **5V** pin.',
      'gnd-not-on-minus': 'The module’s **GND** must reach the blue − rail.',
      'no-greeting': 'Press **Run**: the board prints “Send 1 for on, 0 for off”.',
      'not-renamed': 'Select the **HC-06** and pick **ROBOT** for its **Pair name**.',
    },
    deeper: {
      'hc06-or-hc05':
        'The HC-05 has EN and STATE pins and can be master or slave. The HC-06 has neither: it is always a slave, and it takes AT commands whenever nothing is connected, with replies that have no line endings.',
    },
  },
  {
    id: 'ble-phone-lamp',
    topic,
    title: 'Bluetooth Low Energy lamp',
    summary:
      'Phones talk to most new gadgets with Bluetooth Low Energy. Switch a lamp from the phone through an HM-10 BLE module, and see when it is connected.',
    complete:
      'The lamp answers over Bluetooth Low Energy. The Program is the same as for an HC-05: only the radio differs, and an HM-10 can’t connect to an HC-05 or HC-06. Its STATE pin is HIGH while the phone is connected.',
    parts: withoutPhone(partsOf('hm10-ble-led')),
    steps: [
      {
        id: 'add-hm10',
        text: 'Place the **HM-10** module. Wire its **TXD** to the board’s **D0** (RX), its **RXD** to the middle of the two resistors, **VCC** to **5V**, **GND** to − and **STATE** to the green LED’s resistor. Press **Run**: the board says “Send 1 for on, 0 for off”. Open the **Phone** and send **1**.',
        add: ['ble'],
        check: [
          exists('needs-hm10', 'hm10-ble'),
          noShort(),
          sameNet('txd-not-on-d0', pin('hm10-ble', 'txd'), pin('microcontroller', 'D0')),
          sameNet('vcc-not-on-5v', pin('hm10-ble', 'vcc'), pin('microcontroller', '5V')),
          sameNet('gnd-not-on-minus', pin('hm10-ble', 'gnd'), MINUS),
          serialContains('no-greeting', 'Send 1'),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'rename',
        text: 'Find it on the phone by name: select the HM-10 and set its **Pair name** to **ROBOT**.',
        tip: 'Select the HM-10 on the breadboard and change **Pair name** in its Settings.',
        check: [exists('not-renamed', 'hm10-ble', 1, { pairName: { oneOf: ['robot'] } })],
        play: [{ set: ['ble', 'pairName', 'robot'] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-hm10': 'Drag an **HM-10** from the **Parts** drawer onto the breadboard.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'txd-not-on-d0':
        'The module’s **TXD** must reach the board’s **D0**: what it sends, the board receives.',
      'vcc-not-on-5v': 'The module’s **VCC** needs the board’s **5V** pin.',
      'gnd-not-on-minus': 'The module’s **GND** must reach the blue − rail.',
      'no-greeting': 'Press **Run**: the board prints “Send 1 for on, 0 for off”.',
      'not-renamed': 'Select the **HM-10** and pick **ROBOT** for its **Pair name**.',
    },
    deeper: {
      'low-energy':
        'Bluetooth Low Energy sleeps between short bursts of radio, so a coin cell can last for months. Phones talk to it through apps rather than as a serial port, which is why it needs its own kind of module.',
      'brk-pin':
        'Pulling the HM-10’s **BRK** pin LOW drops the link, so a board can hang up on the phone.',
    },
  },
];
