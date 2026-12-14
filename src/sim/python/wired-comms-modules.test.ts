import { describe, expect, it } from 'vitest';
import {
  max485Module,
  mcp2515Can,
  picoBoard,
  pn532Nfc,
  rdm6300Rfid,
  tea5767Radio,
  w5500Ethernet,
  type ComponentDefinition,
  type StimulusValue,
} from '../../model';
import type { DigitalMessage } from '../digital';
import { REPL_GREETING } from '../python';
import { partsNetlist, type Part } from '../testing/parts';
import { TransientSimulation } from '../transient';

/**
 * The #286 MicroPython modules on the Pico-style board, against the real
 * Component definitions: `mcp2515`, `umodbus.serial`, `wiznet5k` with
 * `urequests`, `pn532`, `rdm6300` and `TEA5767`.
 */

const GROUNDS = Object.fromEntries(
  ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
);

const pico = (id: string, program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: picoBoard,
  pins: { ...GROUNDS, '3V3': '3v3', VBUS: '5v', ...pins },
  program,
  programLanguage: 'python',
});

const part = (
  id: string,
  definition: ComponentDefinition,
  pins: Readonly<Record<string, string>>,
  stimuli?: Readonly<Record<string, StimulusValue>>,
  settings?: Part['settings'],
): Part => ({ id, definition, pins, ...(stimuli && { stimuli }), ...(settings && { settings }) });

const textOf = (messages: readonly DigitalMessage[], component: string) =>
  messages
    .map((m) => (m.type === 'serial' && m.component === component ? m.text : ''))
    .join('')
    .split(REPL_GREETING)[0]!;

function run(parts: readonly Part[], seconds: number) {
  const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  const messages = sim.takeMessages().messages;
  return { sim, messages, text: (c: string) => textOf(messages, c) };
}

const lines = (text: string) =>
  text
    .trim()
    .split(/\r?\n/)
    .filter((l) => l !== '');

const SPI_PINS = { GP18: 'sck', GP19: 'mosi', GP16: 'miso', GP17: 'cs' };

const CAN_SEND = `from machine import Pin, SPI
from mcp2515 import CAN, CAN_CLOCK, CAN_SPEED, ERROR, CANFrame
import time

can = CAN(SPI(0), Pin(17))
can.reset()
can.setBitrate(CAN_SPEED.CAN_500KBPS, CAN_CLOCK.MCP_8MHZ)
can.setNormalMode()
count = 0
while True:
    error = can.sendMessage(CANFrame(can_id=0x100, data=bytes([count, 7])))
    print("sent" if error == ERROR.ERROR_OK else "failed")
    count += 1
    time.sleep(0.1)
`;

const CAN_RECEIVE = `from machine import Pin, SPI
from mcp2515 import CAN, CAN_CLOCK, CAN_SPEED, ERROR
import time

can = CAN(SPI(0), Pin(17))
can.reset()
can.setBitrate(CAN_SPEED.CAN_500KBPS, CAN_CLOCK.MCP_8MHZ)
can.setNormalMode()
while True:
    if can.checkReceive():
        error, frame = can.readMessage()
        if error == ERROR.ERROR_OK:
            print(hex(frame.arbitration_id), frame.dlc, frame.data[0])
    time.sleep(0.01)
`;

const canPins = (n: string) => ({
  vcc: '3v3',
  gnd: '0',
  cs: `${n}cs`,
  sck: `${n}sck`,
  si: `${n}mosi`,
  so: `${n}miso`,
  canh: 'h',
  canl: 'l',
});
const canBoard = (n: string) => ({
  GP18: `${n}sck`,
  GP19: `${n}mosi`,
  GP16: `${n}miso`,
  GP17: `${n}cs`,
});

describe('mcp2515 (#286)', () => {
  it('sends frames from one Pico to another', () => {
    const r = run(
      [
        pico('tx', CAN_SEND, canBoard('a')),
        part('c1', mcp2515Can, canPins('a')),
        pico('rx', CAN_RECEIVE, canBoard('b')),
        part('c2', mcp2515Can, canPins('b')),
      ],
      0.35,
    );
    expect(lines(r.text('tx'))[0]).toBe('sent');
    expect(lines(r.text('rx')).slice(0, 2)).toEqual(['0x100 2 0', '0x100 2 1']);
  });
  it('fails to send alone on the bus', () => {
    const r = run(
      [pico('tx', CAN_SEND, canBoard('a')), part('c1', mcp2515Can, canPins('a'))],
      0.15,
    );
    expect(lines(r.text('tx'))[0]).toBe('failed');
  });
});

const MASTER = `from umodbus.serial import Serial as ModbusRTUMaster
from machine import Pin
import time

host = ModbusRTUMaster(pins=(Pin(0), Pin(1)), baudrate=9600, uart_id=0, ctrl_pin=15)
while True:
    try:
        ok = host.write_single_register(slave_addr=1, register_address=1, register_value=42, signed=False)
        print("wrote", ok)
        values = host.read_holding_registers(slave_addr=1, starting_addr=0, register_qty=2, signed=False)
        print(values[0], values[1])
    except OSError as e:
        print("error", e)
    time.sleep(0.2)
`;

const SLAVE = `from umodbus.serial import ModbusRTU
from machine import Pin

client = ModbusRTU(addr=1, pins=(Pin(0), Pin(1)), baudrate=9600, uart_id=0, ctrl_pin=15)
client.add_hreg(0, 7)
client.add_hreg(1, 0)
while True:
    client.process()
`;

const rs485 = (n: string, a = 'A', b = 'B') => ({
  vcc: '3v3',
  gnd: '0',
  ro: `${n}ro`,
  di: `${n}di`,
  de: `${n}de`,
  re: `${n}de`,
  a,
  b,
});

describe('umodbus.serial over RS-485 (#286)', () => {
  const parts = (swap = false) => [
    pico('master', MASTER, { GP0: 'mdi', GP1: 'mro', GP15: 'mde' }),
    part('m485', max485Module, rs485('m')),
    pico('slave', SLAVE, { GP0: 'sdi', GP1: 'sro', GP15: 'sde' }),
    part('s485', max485Module, swap ? rs485('s', 'B', 'A') : rs485('s')),
  ];
  it('writes and reads holding registers on the other Pico', () => {
    const r = run(parts(), 0.5);
    expect(lines(r.text('master')).slice(0, 2)).toEqual(['wrote True', '7 42']);
  });
  it('raises OSError with A and B swapped', () => {
    const r = run(parts(true), 2.5);
    expect(lines(r.text('master'))[0]).toBe('error no data received from slave');
  });
});

const ETHERNET = `from machine import Pin, SPI
from wiznet5k import WIZNET5K
import urequests

nic = WIZNET5K(SPI(0), Pin(17), Pin(20))
nic.active(True)
nic.ifconfig('dhcp')
print(nic.ifconfig()[0], nic.isconnected())
r = urequests.post("http://192.168.4.1/temperature", data="21.5")
print(r.status_code, r.text)
`;

describe('wiznet5k and urequests (#286)', () => {
  const eth = { v5: '5v', gnd: '0', cs: 'cs', sck: 'sck', mosi: 'mosi', miso: 'miso', rst: 'rst' };
  it('gets an address by DHCP and posts to the pretend server', () => {
    const r = run(
      [pico('mcu', ETHERNET, { ...SPI_PINS, GP20: 'rst' }), part('eth', w5500Ethernet, eth)],
      1.5,
    );
    expect(lines(r.text('mcu'))).toEqual(['192.168.4.10 True', '200 OK']);
    expect(r.messages.some((m) => m.type === 'network' && m.path === '/temperature')).toBe(true);
  });
  it('raises OSError when the module is missing', () => {
    const missing = `from machine import Pin, SPI
from wiznet5k import WIZNET5K
try:
    nic = WIZNET5K(SPI(0), Pin(17), Pin(20))
except OSError as e:
    print(e)
`;
    const r = run([pico('mcu', missing, { ...SPI_PINS, GP20: 'rst' })], 0.2);
    expect(lines(r.text('mcu'))).toEqual(['WIZNET5K not found']);
  });
});

const NFC = `from machine import Pin, I2C
from pn532 import PN532_I2C
import time

i2c = I2C(0, sda=Pin(4), scl=Pin(5))
pn = PN532_I2C(i2c, debug=False)
ic, ver, rev, support = pn.firmware_version
print("PN5{:02X} {}.{}".format(ic, ver, rev))
pn.SAM_configuration()
while True:
    uid = pn.read_passive_target(timeout=0.5)
    if uid is not None:
        print("UID", len(uid))
        key = b'\\xff\\xff\\xff\\xff\\xff\\xff'
        if pn.mifare_classic_authenticate_block(uid, 4, 0x60, key):
            print("block", len(pn.mifare_classic_read_block(4)))
        break
`;

describe('pn532 (#286)', () => {
  const pins = { vcc: '3v3', gnd: '0', sda: 'sda', scl: 'scl' };
  it('finds the chip on I2C and reads a card', () => {
    const r = run(
      [pico('mcu', NFC, { GP4: 'sda', GP5: 'scl' }), part('nfc', pn532Nfc, pins, { tag: 1 })],
      0.6,
    );
    expect(lines(r.text('mcu'))).toEqual(['PN532 1.6', 'UID 4', 'block 16']);
  });
  const version = (setup: string) => `from machine import Pin, SPI, UART
from pn532 import PN532_SPI, PN532_UART
${setup}
try:
    print(pn.firmware_version[0] == 0x32)
    print(pn.read_passive_target(timeout=0.2) is not None)
except RuntimeError as e:
    print(e)
`;
  it('works on SPI and UART when its switches say so', () => {
    const spi = { vcc: '3v3', gnd: '0', sck: 'sck', mosi: 'mosi', miso: 'miso', ss: 'cs' };
    const onSpi = version('pn = PN532_SPI(SPI(0), Pin(17))');
    expect(
      lines(
        run(
          [
            pico('mcu', onSpi, SPI_PINS),
            part('nfc', pn532Nfc, spi, { tag: 1 }, { interface: 'SPI' }),
          ],
          0.4,
        ).text('mcu'),
      ),
    ).toEqual(['True', 'True']);
    expect(
      lines(
        run([pico('mcu', onSpi, SPI_PINS), part('nfc', pn532Nfc, spi, { tag: 1 })], 0.4).text(
          'mcu',
        ),
      ),
    ).toEqual(['Failed to detect the PN532']);
    const uart = { vcc: '3v3', gnd: '0', sda: 'rx', scl: 'tx' };
    const onUart = version('pn = PN532_UART(UART(0, baudrate=115200))');
    expect(
      lines(
        run(
          [
            pico('mcu', onUart, { GP0: 'tx', GP1: 'rx' }),
            part('nfc', pn532Nfc, uart, { tag: 1 }, { interface: 'UART' }),
          ],
          0.4,
        ).text('mcu'),
      ),
    ).toEqual(['True', 'True']);
  });
});

const RDM = `from machine import UART
from rdm6300 import Rdm6300
import time

reader = Rdm6300(UART(0, baudrate=9600))
while True:
    card = reader.read_new_card()
    if card is not None:
        print(hex(card), reader.read_card() == card, reader.tag_near())
    time.sleep(0.05)
`;

describe('rdm6300 (#286)', () => {
  it('reads the tag once while it stays near', () => {
    const r = run(
      [
        pico('mcu', RDM, { GP1: 'tx' }),
        part('rfid', rdm6300Rfid, { vcc: '5v', gnd: '0', tx: 'tx' }, { tag: 1 }),
      ],
      0.5,
    );
    expect(lines(r.text('mcu'))).toEqual(['0x7a3c51 True True']);
  });
});

const RADIO = `from machine import Pin, I2C
from TEA5767 import Radio

i2c = I2C(0, sda=Pin(4), scl=Pin(5))
radio = Radio(i2c, freq=93.2)
print(radio.frequency, radio.signal_adc_level, radio.is_stereo)
radio.search(True, dir=1, adc=7)
print(radio.frequency)
`;

describe('TEA5767 (#286)', () => {
  it('tunes to a pretend station and searches to the next', () => {
    const r = run(
      [
        pico('mcu', RADIO, { GP4: 'sda', GP5: 'scl' }),
        part('fm', tea5767Radio, { vcc: '5v', gnd: '0', sda: 'sda', scl: 'scl' }),
      ],
      0.4,
    );
    expect(lines(r.text('mcu'))).toEqual(['93.2 13 True', '97.4']);
  });
});
