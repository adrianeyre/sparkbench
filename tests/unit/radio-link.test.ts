import { describe, expect, it } from 'vitest';
import { capacitor, microcontroller, nrf24l01, picoBoard } from '../../src/model';
import type { DigitalMessage } from '../../src/sim/digital';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation } from '../../src/sim/transient';

/**
 * The Radio link (#223, ADR-0084) with nRF24L01 modules (#245): two boards
 * talk over the air through the Run's radio hub, and a mismatched channel or
 * address, an unpowered module or a miswired bus loses the message, with the
 * reason on the radio record.
 */

const ADDRESS = '{0xE1, 0xF0, 0xF0, 0xF0, 0xF0}';

const SENDER = (channel = 76) => `#include <SPI.h>
#include <RF24.h>
RF24 radio(9, 10);
byte address[5] = ${ADDRESS};
int data[1];
int count = 0;
void setup() {
  Serial.begin(9600);
  if (!radio.begin()) Serial.println("no radio");
  radio.setChannel(${channel});
  radio.openWritingPipe(address);
  radio.stopListening();
}
void loop() {
  count++;
  data[0] = count;
  if (radio.write(data, sizeof(data))) Serial.println("sent");
  else Serial.println("lost");
  delay(100);
}
`;

const RECEIVER = (address = ADDRESS) => `#include <SPI.h>
#include <RF24.h>
RF24 radio(9, 10);
byte address[5] = ${address};
int data[1];
void setup() {
  Serial.begin(9600);
  radio.begin();
  radio.openReadingPipe(0, address);
  radio.startListening();
}
void loop() {
  if (radio.available()) {
    radio.read(data, sizeof(data));
    Serial.println(data[0]);
  }
}
`;

/** A Nano with an nRF24L01 on its SPI Pins, each with its own nets (prefix). */
function station(
  p: string,
  program: string,
  radio: Partial<Record<string, string>> = {},
  cap = true,
): Part[] {
  const parts: Part[] = [
    {
      id: `${p}mcu`,
      definition: microcontroller,
      pins: {
        GND: '0',
        GND2: '0',
        '5V': `${p}5v`,
        '3V3': `${p}3v3`,
        D9: `${p}ce`,
        D10: `${p}csn`,
        D11: `${p}mosi`,
        D12: `${p}miso`,
        D13: `${p}sck`,
      },
      program,
    },
    {
      id: `${p}radio`,
      definition: nrf24l01,
      pins: Object.fromEntries(
        Object.entries({
          gnd: '0',
          vcc: `${p}3v3`,
          ce: `${p}ce`,
          csn: `${p}csn`,
          sck: `${p}sck`,
          mosi: `${p}mosi`,
          miso: `${p}miso`,
          ...radio,
        }).filter((e): e is [string, string] => e[1] !== undefined),
      ),
    },
  ];
  if (cap)
    parts.push({
      id: `${p}cap`,
      definition: capacitor,
      pins: { positive: `${p}3v3`, negative: '0' },
      settings: { capacitance: 10e-6 },
    });
  return parts;
}

function run(parts: readonly Part[], seconds = 0.8) {
  // Simulated time only (no wall-clock solver budget), so a busy CI machine gives the same result.
  const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3, now: () => 0 });
  sim.advance(seconds);
  const messages = sim.takeMessages().messages;
  const serial = (component: string) =>
    messages
      .filter((m) => m.type === 'serial' && m.component === component)
      .map((m) => (m as { text: string }).text)
      .join('');
  const radio = messages.filter(
    (m): m is Extract<DigitalMessage, { type: 'radio' }> => m.type === 'radio',
  );
  return { sim, serial, radio };
}

// Each test simulates two boards and their radios for about a second: slow on CI.
const SLOW = { timeout: 120_000 };

describe('Radio link with nRF24L01 (#223, #245)', SLOW, () => {
  it('a message reaches the other board with matching channel and address', () => {
    const { serial, radio } = run([...station('a', SENDER()), ...station('b', RECEIVER())]);
    expect(serial('amcu')).toContain('sent');
    expect(serial('amcu')).not.toContain('no radio');
    const got = serial('bmcu').trim().split('\r\n').map(Number);
    expect(got.length).toBeGreaterThan(2);
    expect(got.slice(0, 3)).toEqual([1, 2, 3]);
    const first = radio[0]!;
    expect(first.component).toBe('aradio');
    expect(first.to).toEqual(['bradio']);
    expect(first.lost).toBeUndefined();
    expect(first.bytes.slice(0, 2)).toEqual([1, 0]);
  });

  it('a different channel loses the message, and says why', () => {
    const { serial, radio } = run([...station('a', SENDER(90)), ...station('b', RECEIVER())]);
    expect(serial('amcu')).toContain('lost');
    expect(serial('bmcu').trim()).toBe('');
    expect(radio[0]?.lost).toBe('channel');
  });

  it('a different address loses the message', () => {
    const { radio, serial } = run([
      ...station('a', SENDER()),
      ...station('b', RECEIVER('{0xE2, 0xF0, 0xF0, 0xF0, 0xF0}')),
    ]);
    expect(serial('bmcu').trim()).toBe('');
    expect(radio[0]?.lost).toBe('address');
  });

  it('an unpowered receiver loses the message', () => {
    const { radio } = run([
      ...station('a', SENDER()),
      // Its board waits; with no power the radio answers nothing.
      ...station('b', 'void setup() {}\nvoid loop() {}\n', { vcc: 'bnone' }),
    ]);
    expect(radio[0]?.lost).toBe('unpowered');
  });

  it('a miswired bus (MOSI and MISO swapped): begin() fails and nothing is sent', () => {
    const { serial, radio } = run([
      ...station('a', SENDER(), { mosi: 'amiso', miso: 'amosi' }),
      ...station('b', RECEIVER()),
    ]);
    expect(serial('amcu')).toContain('no radio');
    expect(radio).toEqual([]);
  });

  it('the radio hub is gone at Reset: a new Run starts with no messages', () => {
    const parts = [...station('a', SENDER()), ...station('b', RECEIVER())];
    const first = run(parts);
    expect(first.radio.length).toBeGreaterThan(0);
    const second = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
    expect(second.takeMessages().messages.filter((m) => m.type === 'radio')).toEqual([]);
  });
});

const PY_SENDER = `from machine import Pin, SPI
from nrf24l01 import NRF24L01
import time
spi = SPI(0, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
nrf = NRF24L01(spi, Pin(17), Pin(20), payload_size=4)
nrf.open_tx_pipe(b"\\xe1\\xf0\\xf0\\xf0\\xf0")
nrf.open_rx_pipe(1, b"\\xd2\\xf0\\xf0\\xf0\\xf0")
nrf.stop_listening()
n = 0
while True:
    n += 1
    try:
        nrf.send(bytes([n, 0, 0, 0]))
        print("sent", n)
    except OSError:
        print("lost")
    time.sleep(0.1)
`;

const PY_RECEIVER = `from machine import Pin, SPI
from nrf24l01 import NRF24L01
spi = SPI(0, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
nrf = NRF24L01(spi, Pin(17), Pin(20), payload_size=4)
nrf.open_tx_pipe(b"\\xd2\\xf0\\xf0\\xf0\\xf0")
nrf.open_rx_pipe(1, b"\\xe1\\xf0\\xf0\\xf0\\xf0")
nrf.start_listening()
while True:
    if nrf.any():
        print("got", nrf.recv()[0])
`;

const GROUNDS = Object.fromEntries(
  ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
);

function pyStation(p: string, program: string): Part[] {
  return [
    {
      id: `${p}mcu`,
      definition: picoBoard,
      pins: {
        ...GROUNDS,
        '3V3': `${p}3v3`,
        GP16: `${p}miso`,
        GP17: `${p}csn`,
        GP18: `${p}sck`,
        GP19: `${p}mosi`,
        GP20: `${p}ce`,
      },
      program,
      programLanguage: 'python',
    },
    {
      id: `${p}radio`,
      definition: nrf24l01,
      pins: {
        gnd: '0',
        vcc: `${p}3v3`,
        ce: `${p}ce`,
        csn: `${p}csn`,
        sck: `${p}sck`,
        mosi: `${p}mosi`,
        miso: `${p}miso`,
      },
    },
  ];
}

describe('nrf24l01 for MicroPython (#245)', SLOW, () => {
  it('two Picos talk over the radio with MicroPython’s driver', () => {
    const { serial } = run([...pyStation('a', PY_SENDER), ...pyStation('b', PY_RECEIVER)], 1.2);
    expect(serial('amcu')).toContain('sent 1');
    expect(serial('bmcu')).toContain('got 1');
    expect(serial('bmcu')).toContain('got 2');
  });

  it('a Pico and a Nano talk too, as both drivers set the same channel and rate', () => {
    // MicroPython's driver defaults to channel 46 at 250 kbit/s; the C sender matches it.
    const sender = SENDER(46).replace(
      'radio.setChannel(46);',
      'radio.setChannel(46);\n  radio.setDataRate(RF24_250KBPS);\n  radio.setPayloadSize(4);',
    );
    const receiver = PY_RECEIVER;
    const { serial } = run([...station('a', sender), ...pyStation('b', receiver)], 1.2);
    expect(serial('bmcu')).toContain('got 1');
  });
});
