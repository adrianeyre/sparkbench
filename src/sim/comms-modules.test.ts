import { describe, expect, it } from 'vitest';
import { dfplayerMini, hc05, microcontroller, nrf24l01, piBoard, picoBoard } from '../model';
import type { ElectricalElement } from '../model';
import { RADIO_LOSS_CODES } from './radio';
import { R } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * The radio and sound modules from C and Python (#245, #247): the
 * MicroPython nRF24L01 driver against C's RF24, the DFPlayer Mini from
 * `DFRobotDFPlayerMini` over `SoftwareSerial` and from Python's `Player`, and
 * the HC-05 from `machine.UART` and in AT command mode.
 */

const nano = (id: string, program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': `${id}5v`, '3V3': `${id}3v3`, ...pins },
  program,
});
const pico = (id: string, program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: picoBoard,
  pins: { GND: '0', '3V3': `${id}3v3`, VBUS: `${id}5v`, ...pins },
  program,
  programLanguage: 'python',
});

function run(parts: Part[], seconds: number, extra: ElectricalElement[] = []) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  const { messages } = sim.takeMessages();
  const serial = (c: string) =>
    messages
      .filter((m) => m.type === 'serial' && m.component === c)
      .map((m) => (m.type === 'serial' ? m.text : ''))
      .join('');
  const radio = messages.flatMap((m) => (m.type === 'radio' ? [m] : []));
  return { sim, serial, radio, state: sim.digitalState() ?? {} };
}

const radio = (id: string, nets: Readonly<Record<string, string>>): Part => ({
  id,
  definition: nrf24l01,
  pins: { gnd: '0', ...nets },
});

// ---- nRF24L01 from Python -------------------------------------------------------------

const PY_SENDER = `from machine import Pin, SPI
from nrf24l01 import NRF24L01
import time
spi = SPI(0, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
nrf = NRF24L01(spi, Pin(17), Pin(20))
nrf.open_tx_pipe(b'NODE1')
count = 0
while True:
    count += 1
    try:
        nrf.send(bytes([count, 0, 0, 0]))
        print('sent')
    except OSError:
        print('lost')
    time.sleep(0.05)
`;

/** RF24 set up as MicroPython's driver is: channel 46, 16-byte payloads at 250 kbps. */
const C_RECEIVER = `#include <SPI.h>
#include <RF24.h>
RF24 radio(9, 10);
byte address[5] = {'N', 'O', 'D', 'E', '1'};
void setup() {
  Serial.begin(9600);
  radio.begin();
  radio.setChannel(46);
  radio.setPayloadSize(16);
  radio.setDataRate(RF24_250KBPS);
  radio.openReadingPipe(1, address);
  radio.startListening();
}
void loop() {
  if (radio.available()) {
    long value = 0;
    radio.read(&value, sizeof(value));
    Serial.println(value);
  }
}
`;

const picoRadio = (b: string) => ({
  GP16: `${b}miso`,
  GP17: `${b}csn`,
  GP18: `${b}sck`,
  GP19: `${b}mosi`,
  GP20: `${b}ce`,
});
const nanoRadio = (b: string) => ({
  D9: `${b}ce`,
  D10: `${b}csn`,
  D11: `${b}mosi`,
  D12: `${b}miso`,
  D13: `${b}sck`,
});
const radioNets = (b: string) => ({
  vcc: `${b}3v3`,
  ce: `${b}ce`,
  csn: `${b}csn`,
  sck: `${b}sck`,
  mosi: `${b}mosi`,
  miso: `${b}miso`,
});

describe('nrf24l01 (MicroPython driver)', () => {
  it('sends from a Pico to an RF24 receiver set up the same way', () => {
    const { serial, radio: messages } = run(
      [
        pico('P', PY_SENDER, picoRadio('P')),
        radio('R1', radioNets('P')),
        nano('N', C_RECEIVER, nanoRadio('N')),
        radio('R2', radioNets('N')),
      ],
      0.25,
    );
    expect(serial('P')).toContain('sent');
    const got = serial('N').trim().split(/\r?\n/).map(Number);
    expect(got.length).toBeGreaterThan(1);
    expect(got[1]! - got[0]!).toBe(1);
    expect(messages.find((m) => !m.lost)).toMatchObject({ from: 'R1', to: ['R2'] });
  });

  it("RF24's defaults (1 Mbps) lose the driver's 250 kbps payloads, and the driver raises", () => {
    const receiver = C_RECEIVER.replace('  radio.setDataRate(RF24_250KBPS);\n', '');
    const {
      serial,
      radio: messages,
      state,
    } = run(
      [
        pico('P', PY_SENDER, picoRadio('P')),
        radio('R1', radioNets('P')),
        nano('N', receiver, nanoRadio('N')),
        radio('R2', radioNets('N')),
      ],
      0.25,
    );
    expect(serial('P')).toContain('lost');
    expect(messages.at(-1)).toMatchObject({ lost: 'dataRate' });
    expect(state.R1?.radioLost).toBe(RADIO_LOSS_CODES.dataRate);
  });

  it('with nothing wired, raises "Hardware not responding"', () => {
    const sim = new TransientSimulation(partsNetlist([pico('P', PY_SENDER, {})]), {
      sampleInterval: 1e-3,
    });
    sim.advance(0.3);
    const error = sim.takeMessages().messages.find((m) => m.type === 'error');
    expect(error).toMatchObject({
      data: { type: 'OSError', message: 'nRF24L01+ Hardware not responding' },
    });
  });
});

// ---- nRF24L01 from the Pi's pyrf24 -----------------------------------------------------

const pi = (id: string, program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: piBoard,
  pins: {
    ...Object.fromEntries(
      piBoard.pins.filter((p) => p.id.startsWith('GND')).map((p) => [p.id, '0']),
    ),
    '3V3': `${id}3v3`,
    ...pins,
  },
  program,
});
/** CE on GPIO22, CSN on CE0 (GPIO8), SPI0 on GPIO11, 10 and 9. */
const piRadio = (b: string) => ({
  GPIO22: `${b}ce`,
  GPIO8: `${b}csn`,
  GPIO11: `${b}sck`,
  GPIO10: `${b}mosi`,
  GPIO9: `${b}miso`,
});

/** pyrf24 set up as MicroPython's driver is: channel 46, 4-byte payloads at 250 kbps. */
const PI_SENDER = `from pyrf24 import RF24, RF24_PA_LOW, RF24_250KBPS
import time
radio = RF24(22, 0)
if not radio.begin():
    raise RuntimeError("radio hardware is not responding")
print("connected", radio.is_chip_connected)
radio.channel = 46
radio.data_rate = RF24_250KBPS
radio.pa_level = RF24_PA_LOW
radio.payload_size = 4
radio.open_tx_pipe(b"NODE1")
radio.listen = False
print("channel", radio.channel, radio.data_rate, radio.pa_level)
count = 0
while True:
    count += 1
    print("sent" if radio.write(bytes([count, 0, 0, 0])) else "lost")
    time.sleep(0.05)
`;

const PICO_RECEIVER = `from machine import Pin, SPI
from nrf24l01 import NRF24L01
import time
spi = SPI(0, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
nrf = NRF24L01(spi, Pin(17), Pin(20), payload_size=4)
nrf.open_rx_pipe(1, b"NODE1")
nrf.start_listening()
while True:
    if nrf.any():
        print(nrf.recv()[0])
    time.sleep_ms(5)
`;

describe('pyrf24 (Pi-style board)', () => {
  it('a Pi sends to a Pico running the nrf24l01 driver', () => {
    const { serial, radio: messages } = run(
      [
        pi('Pi', PI_SENDER, piRadio('Pi')),
        radio('R1', radioNets('Pi')),
        pico('P', PICO_RECEIVER, picoRadio('P')),
        radio('R2', radioNets('P')),
      ],
      2,
    );
    expect(serial('Pi')).toContain('connected True');
    expect(serial('Pi')).toContain('channel 46 2 1');
    expect(serial('Pi')).toContain('sent');
    const got = serial('P').trim().split(/\r?\n/).map(Number);
    expect(got.length).toBeGreaterThan(1);
    expect(got[1]! - got[0]!).toBe(1);
    expect(messages.find((m) => !m.lost)).toMatchObject({ from: 'R1', to: ['R2'] });
  });

  it('two Pis: the receiver reads with available() and read(), and camelCase calls work', () => {
    const receiver = `from pyrf24 import RF24, RF24_250KBPS
import time
radio = RF24(22, 0)
radio.begin()
radio.setChannel(46)
radio.setDataRate(RF24_250KBPS)
radio.setPayloadSize(4)
radio.openReadingPipe(1, b"NODE1")
radio.startListening()
while True:
    has, pipe = radio.available_pipe()
    if has:
        print("pipe", pipe, radio.read(4)[0])
    time.sleep(0.005)
`;
    const { serial } = run(
      [
        pi('A', PI_SENDER, piRadio('A')),
        radio('R1', radioNets('A')),
        pi('B', receiver, piRadio('B')),
        radio('R2', radioNets('B')),
      ],
      2,
    );
    const got = serial('B')
      .trim()
      .split(/\r?\n/)
      .filter((l) => l.startsWith('pipe 1 '));
    expect(got.length).toBeGreaterThan(1);
  });

  it('with no radio wired, begin() is False', () => {
    const { serial } = run(
      [pi('Pi', 'from pyrf24 import RF24\nprint(RF24(22, 0).begin())\n')],
      1.7,
    );
    expect(serial('Pi')).toContain('False');
  });
});

// ---- DFPlayer Mini --------------------------------------------------------------------

const DF_C = `#include <SoftwareSerial.h>
#include <DFRobotDFPlayerMini.h>
SoftwareSerial mySerial(10, 11);
DFRobotDFPlayerMini player;
void setup() {
  Serial.begin(9600);
  mySerial.begin(9600);
  if (!player.begin(mySerial)) {
    Serial.println("no player");
    return;
  }
  Serial.println("ready");
  player.volume(20);
  player.play(3);
}
void loop() {}
`;

const df = (id: string, nets: Readonly<Record<string, string>>, card = true): Part => ({
  id,
  definition: dfplayerMini,
  pins: { gnd: '0', ...nets },
  settings: { card },
});

describe('DFPlayer Mini', () => {
  it('plays a track from C over SoftwareSerial, through a 1 kΩ resistor on RX', () => {
    const { serial, state } = run(
      [
        nano('A', DF_C, { D10: 'dftx', D11: 'mcutx', D3: 'busy' }),
        df('D', { vcc: 'A5v', rx: 'dfrx', tx: 'dftx', busy: 'busy', spk1: 'spk', spk2: '0' }),
      ],
      1.2,
      [R('series', 'mcutx', 'dfrx', 1000)],
    );
    expect(serial('A')).toContain('ready');
    expect(state.D).toMatchObject({ playing: true, track: 3, volume: 20 });
  });

  it('with no card, begin() fails', () => {
    const { serial, state } = run(
      [
        nano('A', DF_C, { D10: 'dftx', D11: 'dfrx' }),
        df('D', { vcc: 'A5v', rx: 'dfrx', tx: 'dftx' }, false),
      ],
      1.2,
    );
    expect(serial('A')).toContain('no player');
    expect(state.D?.playing).toBe(false);
  });

  it("plays from Python's Player on UART 1", () => {
    const program = `from dfplayermini import Player
import time
music = Player(pin_TX=4, pin_RX=5)
time.sleep(0.6)
music.volume(15)
music.play(2)
while True:
    time.sleep(1)
`;
    const { state } = run(
      [
        pico('P', program, { GP4: 'dfrx', GP5: 'dftx' }),
        df('D', { vcc: 'P5v', rx: 'dfrx', tx: 'dftx' }),
      ],
      0.9,
    );
    expect(state.D).toMatchObject({ playing: true, track: 2, volume: 15 });
  });
});

// ---- HC-05 ----------------------------------------------------------------------------

describe('HC-05', () => {
  it('a Pico sends text to the pretend phone with machine.UART', () => {
    const program = `from machine import UART
import time
uart = UART(0, baudrate=9600)
while True:
    uart.write('hello')
    time.sleep(0.2)
`;
    const parts: Part[] = [
      pico('P', program, { GP0: 'btrx', GP1: 'bttx' }),
      {
        id: 'H',
        definition: hc05,
        pins: { gnd: '0', vcc: 'P5v', rxd: 'btrx', txd: 'bttx' },
        settings: { phone: true },
      },
    ];
    const { radio: messages } = run(parts, 0.5);
    expect(messages.some((m) => m.link === 'bluetooth' && m.to[0] === 'phone')).toBe(true);
  });

  it('answers AT commands at 38400 baud with EN HIGH at power-up', () => {
    const program = `void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(38400);
  delay(100);
  Serial.print("AT\\r\\n");
}
void loop() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == 'O') digitalWrite(13, HIGH);
  }
}
`;
    const parts: Part[] = [
      nano('A', program, { D1: 'btrx', D0: 'bttx', D13: 'led' }),
      {
        id: 'H',
        definition: hc05,
        pins: { gnd: '0', vcc: 'A5v', rxd: 'btrx', txd: 'bttx', en: 'A3v3' },
      },
    ];
    const { state, sim } = run(parts, 0.3);
    expect(state.H?.atMode).toBe(true);
    // The board saw the "OK" and lit its LED.
    expect(sim.values().nodeVoltages.led).toBeGreaterThan(4);
  });
});
