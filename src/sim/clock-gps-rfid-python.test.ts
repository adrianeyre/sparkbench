import { describe, expect, it } from 'vitest';
import {
  ds1307,
  ds3231,
  esp32Board,
  gpsNeo6m,
  piBoard,
  picoBoard,
  rfidRc522,
  type StimulusValue,
} from '../model';
import type { DigitalMessage } from './digital';
import { REPL_GREETING } from './python';
import { secondsOf, type RunClock } from './run-clock';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * The Python drivers of #241 (ADR-0109) against the real Component
 * definitions: `machine.RTC`, `ds1307`, `ds3231`, `micropyGPS` and `mfrc522`
 * on the Pico-style and ESP32-style boards, and pimylifeup's `mfrc522` on the
 * Pi-style board.
 */

const CLOCK: RunClock = { utc: secondsOf(2026, 12, 11, 9, 30, 0), offset: 0 };

const pico = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: picoBoard,
  pins: { GND: '0', '3V3': '3v3', VBUS: '5v', ...pins },
  program,
  programLanguage: 'python',
});

const esp32 = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: esp32Board,
  pins: { GND: '0', GND_2: '0', '3V3': '3v3', VIN: '5v', ...pins },
  program,
  programLanguage: 'python',
});

const pi = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: piBoard,
  pins: {
    ...Object.fromEntries(piBoard.pins.filter((p) => /^GND/.test(p.id)).map((p) => [p.id, '0'])),
    '3V3': '3v3',
    ...pins,
  },
  program,
});

const serial = (messages: readonly DigitalMessage[]) =>
  messages
    .map((m) => (m.type === 'serial' ? m.text : ''))
    .join('')
    .split(REPL_GREETING)[0]!;

const errors = (messages: readonly DigitalMessage[]) =>
  messages.filter((m) => m.type === 'error').map((m) => JSON.stringify(m));

function run(parts: readonly Part[], seconds: number) {
  const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3, clock: CLOCK });
  sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  const messages = sim.takeMessages().messages;
  expect(errors(messages)).toEqual([]);
  return serial(messages);
}

const lines = (text: string) =>
  text
    .trim()
    .split(/\r?\n/)
    .filter((l) => l !== '');

describe('machine.RTC (#241)', () => {
  it('starts at the Run clock, counts, and can be set', () => {
    const program = `from machine import RTC
import time
rtc = RTC()
print(rtc.datetime())
time.sleep(2)
print(rtc.datetime()[6])
rtc.datetime((2030, 1, 2, 2, 3, 4, 5, 0))
print(rtc.datetime()[:7])
`;
    expect(lines(run([pico(program)], 2.5))).toEqual([
      '(2026, 12, 11, 4, 9, 30, 0, 0)',
      '2',
      '(2030, 1, 2, 2, 3, 4, 5)',
    ]);
  });
});

const rtcPart = (
  definition: typeof ds1307,
  stimuli?: Readonly<Record<string, StimulusValue>>,
): Part => ({
  id: 'RTC1',
  definition,
  pins: { vcc: '5v', gnd: '0', scl: 'scl', sda: 'sda' },
  ...(stimuli && { stimuli }),
});

describe('ds1307 and ds3231 (#241)', () => {
  it('ds1307 reads the time over I2C and sets it', () => {
    const program = `from machine import I2C, Pin
import ds1307, time
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
ds = ds1307.DS1307(i2c)
print(ds.datetime())
ds.datetime((2027, 6, 1, 2, 12, 0, 0, 0))
time.sleep(1)
print(ds.datetime())
print(ds.halt())
`;
    expect(lines(run([pico(program, { GP4: 'sda', GP5: 'scl' }), rtcPart(ds1307)], 1.5))).toEqual([
      '(2026, 12, 11, 5, 9, 30, 0, 0)',
      '(2027, 6, 1, 2, 12, 0, 1, 0)',
      'False',
    ]);
  });

  it('ds3231 gives the temperature and an alarm', () => {
    const program = `from machine import I2C, Pin
import ds3231, time
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
rtc = ds3231.DS3231(i2c)
print(rtc.temperature())
print(rtc.lost_power())
rtc.alarm(1, 9, 30, 2)
print(rtc.alarm_fired(1))
time.sleep(2.5)
print(rtc.alarm_fired(1))
rtc.clear_alarm(1)
print(rtc.alarm_fired(1))
`;
    expect(
      lines(
        run([pico(program, { GP4: 'sda', GP5: 'scl' }), rtcPart(ds3231, { temperature: 18.6 })], 3),
      ),
    ).toEqual(['18.5', 'False', 'False', 'True', 'False']);
  });

  it('with nothing at 0x68, the driver raises OSError', () => {
    const program = `from machine import I2C, Pin
import ds1307
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
try:
    ds1307.DS1307(i2c)
except OSError as e:
    print('no clock', e.args[0])
`;
    expect(lines(run([pico(program, { GP4: 'sda', GP5: 'scl' })], 0.2))).toEqual(['no clock 19']);
  });

  it('on the Pi, the drivers use the board’s own bus', () => {
    const program = `import ds3231
rtc = ds3231.DS3231()
print(rtc.datetime()[:3])
`;
    expect(
      lines(
        run(
          [
            pi(program, { GPIO2: 'sda', GPIO3: 'scl', '5V': '5v' }),
            { ...rtcPart(ds3231), pins: { vcc: '3v3', gnd: '0', scl: 'scl', sda: 'sda' } },
          ],
          6,
        ),
      ),
    ).toEqual(['(2026, 12, 11)']);
  });
});

describe('micropyGPS (#241)', () => {
  const program = `from machine import UART
from micropyGPS import MicropyGPS
import time
uart = UART(0, 9600)
gps = MicropyGPS(0, 'dd')
done = False
while not done:
    data = uart.read()
    if data:
        for c in data:
            kind = gps.update(chr(c))
            if kind == 'GPGGA' and gps.fix_stat > 0:
                print(gps.latitude, gps.longitude, gps.satellites_in_use)
                print(gps.timestamp, gps.date)
                done = True
    time.sleep(0.01)
`;

  it('reads the location from the NEO-6M’s sentences', () => {
    const text = run(
      [
        pico(program, { GP1: 'gpsTx', GP0: 'gpsRx' }),
        {
          id: 'GPS1',
          definition: gpsNeo6m,
          pins: { vcc: '5v', gnd: '0', tx: 'gpsTx', rx: 'gpsRx' },
          stimuli: { fix: true, latitude: -33.8568, longitude: 151.2153, satellites: 9 },
        },
      ],
      1.6,
    );
    expect(lines(text)).toEqual(["[33.8568, 'S'] [151.2153, 'E'] 9", '[9, 30, 1.0] [11, 12, 26]']);
  });
});

// ---- mfrc522 ----------------------------------------------------------------------------------

const reader = (pins: Readonly<Record<string, string>>, tag = 1): Part => ({
  id: 'RFID1',
  definition: rfidRc522,
  pins: { vcc: '3v3', gnd: '0', ...pins },
  stimuli: { tag },
});

describe('mfrc522 (#241)', () => {
  it('danjperron’s driver on the Pico reads the UID and a block it wrote', () => {
    const program = `from mfrc522 import MFRC522
import time
rdr = MFRC522(spi_id=0, sck=18, miso=16, mosi=19, cs=17, rst=22)
while True:
    stat, bits = rdr.request(rdr.REQIDL)
    if stat == rdr.OK:
        stat, uid = rdr.SelectTagSN()
        if stat == rdr.OK:
            print(rdr.tohexstring(uid))
            key = [0xFF] * 6
            if rdr.auth(rdr.AUTHENT1A, 8, key, uid) == rdr.OK:
                print(rdr.write(8, list(b'Hello, door!....')))
                stat, data = rdr.read(8)
                print(stat, bytes(data))
            rdr.stop_crypto1()
            break
    time.sleep(0.05)
`;
    const text = run(
      [
        pico(program, { GP18: 'sck', GP16: 'miso', GP19: 'mosi', GP17: 'ss', GP22: 'rst' }),
        reader({ sck: 'sck', miso: 'miso', mosi: 'mosi', sda: 'ss', rst: 'rst' }),
      ],
      0.5,
    );
    expect(lines(text)).toEqual(['[0x93, 0x4A, 0x2C, 0x1B]', '0', "0 b'Hello, door!....'"]);
  });

  it('on the ESP32, no tag gives NOTAGERR', () => {
    const program = `from mfrc522 import MFRC522
rdr = MFRC522(spi_id=1, sck=18, miso=19, mosi=23, cs=5, rst=22)
print(rdr.request(rdr.REQIDL)[0] == rdr.NOTAGERR)
`;
    const text = run(
      [
        esp32(program, { D18: 'sck', D19: 'miso', D23: 'mosi', D5: 'ss', D22: 'rst' }),
        reader({ sck: 'sck', miso: 'miso', mosi: 'mosi', sda: 'ss', rst: 'rst' }, 0),
      ],
      0.3,
    );
    expect(lines(text)).toEqual(['True']);
  });

  it('SimpleMFRC522 on the Pi writes and reads the fob’s text', () => {
    const program = `from mfrc522 import SimpleMFRC522
reader = SimpleMFRC522()
id, text = reader.write('Front door')
print(id)
id, text = reader.read()
print(id, text.strip())
`;
    const text = run(
      [
        pi(program, {
          GPIO11: 'sck',
          GPIO9: 'miso',
          GPIO10: 'mosi',
          GPIO8: 'ss',
          GPIO25: 'rst',
        }),
        reader({ sck: 'sck', miso: 'miso', mosi: 'mosi', sda: 'ss', rst: 'rst' }, 2),
      ],
      6,
    );
    // The fob's UID and BCC as one number.
    const fob = [0x5a, 0x81, 0x06, 0xd3];
    const id = [...fob, fob.reduce((x, b) => x ^ b, 0)].reduce((n, b) => n * 256 + b, 0);
    expect(lines(text)).toEqual([String(id), `${id} Front door`]);
  });
});
