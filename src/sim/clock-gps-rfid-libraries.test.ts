import { describe, expect, it } from 'vitest';
import {
  ds1307,
  ds3231,
  esp32Board,
  gpsNeo6m,
  microcontroller,
  rfidRc522,
  type StimulusValue,
} from '../model';
import type { DigitalMessage } from './digital';
import { nmeaSentence } from './clock-gps-rfid';
import {
  buildDate,
  buildTime,
  cardinal,
  courseTo,
  dateTimeFromStrings,
  distanceBetween,
  TinyGps,
} from './clock-gps-rfid-libraries';
import { secondsOf, type RunClock } from './run-clock';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * The C libraries of #241 (ADR-0109) against the real Component
 * definitions: RTClib on the DS1307 and DS3231, TinyGPS++ fed by the NEO-6M,
 * and the MFRC522 library reading and writing the card's memory.
 */

const CLOCK: RunClock = { utc: secondsOf(2026, 12, 11, 9, 30, 0), offset: 0 };

const nano = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', '3V3': '3v3', ...pins },
  program,
});

const esp32 = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: esp32Board,
  pins: { GND: '0', GND_2: '0', '3V3': '3v3', VIN: '5v', ...pins },
  program,
});

const serial = (messages: readonly DigitalMessage[]) =>
  messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');

function start(parts: readonly Part[], clock: RunClock = CLOCK) {
  return new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3, clock });
}

function run(parts: readonly Part[], seconds: number, clock: RunClock = CLOCK) {
  const sim = start(parts, clock);
  sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  return { sim, text: serial(sim.takeMessages().messages) };
}

const lines = (text: string) =>
  text
    .trim()
    .split('\r\n')
    .filter((l) => l !== '');

// ---- RTClib -----------------------------------------------------------------------------------

const rtcPart = (
  definition: typeof ds1307,
  settings?: Readonly<Record<string, boolean>>,
  stimuli?: Readonly<Record<string, StimulusValue>>,
  pins: Readonly<Record<string, string>> = {},
): Part => ({
  id: 'RTC1',
  definition,
  pins: { vcc: '5v', gnd: '0', scl: 'scl', sda: 'sda', sqw: 'sqw', ...pins },
  ...(settings && { settings }),
  ...(stimuli && { stimuli }),
});

const RTC_C = (cls: string, setup = '') => `#include <Wire.h>
#include <RTClib.h>
${cls} rtc;
void setup() {
  Serial.begin(9600);
  if (!rtc.begin()) {
    Serial.println("Couldn't find RTC");
  }
${setup}
}
void loop() {
  DateTime now = rtc.now();
  Serial.print(now.year());
  Serial.print('-');
  Serial.print(now.month());
  Serial.print('-');
  Serial.print(now.day());
  Serial.print(' ');
  Serial.print(now.hour());
  Serial.print(':');
  Serial.print(now.minute());
  Serial.print(':');
  Serial.println(now.second());
  delay(1000);
}
`;

describe('RTClib (#241)', () => {
  it('builds __DATE__ and __TIME__ from the Run clock, and DateTime reads them back', () => {
    expect(buildDate(CLOCK)).toBe('Dec 11 2026');
    expect(buildDate({ utc: secondsOf(2027, 3, 5, 8, 0, 0), offset: 0 })).toBe('Mar  5 2027');
    expect(buildTime(CLOCK)).toBe('09:30:00');
    expect(dateTimeFromStrings('Dec 11 2026', '09:30:00')).toBe(CLOCK.utc);
  });

  it('a DS1307 with its coin cell starts at the Run clock and counts', () => {
    const { text } = run(
      [nano(RTC_C('RTC_DS1307'), { A4: 'sda', A5: 'scl' }), rtcPart(ds1307)],
      2.5,
    );
    expect(lines(text).slice(0, 3)).toEqual([
      '2026-12-11 9:30:0',
      '2026-12-11 9:30:1',
      '2026-12-11 9:30:2',
    ]);
  });

  it('the local offset moves the time it shows', () => {
    const { text } = run(
      [nano(RTC_C('RTC_DS1307'), { A4: 'sda', A5: 'scl' }), rtcPart(ds1307)],
      0.5,
      { ...CLOCK, offset: 3600 },
    );
    expect(lines(text)[0]).toBe('2026-12-11 10:30:0');
  });

  it('without its cell a DS1307 starts at 2000-01-01, halted, until adjust() sets it', () => {
    const halted = run(
      [
        nano(RTC_C('RTC_DS1307', 'Serial.println(rtc.isrunning() ? "running" : "halted");'), {
          A4: 'sda',
          A5: 'scl',
        }),
        rtcPart(ds1307, { coinCell: false }),
      ],
      1.5,
    );
    expect(lines(halted.text)).toEqual(['halted', '2000-1-1 0:0:0', '2000-1-1 0:0:0']);
    const adjusted = run(
      [
        nano(RTC_C('RTC_DS1307', 'rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));'), {
          A4: 'sda',
          A5: 'scl',
        }),
        rtcPart(ds1307, { coinCell: false }),
      ],
      1.5,
    );
    expect(lines(adjusted.text)).toEqual(['2026-12-11 9:30:0', '2026-12-11 9:30:1']);
  });

  it('adjust(DateTime(y, m, d, h, mi, s)) and the DateTime arithmetic', () => {
    const program = `#include <RTClib.h>
RTC_DS3231 rtc;
void setup() {
  Serial.begin(9600);
  rtc.begin();
  rtc.adjust(DateTime(2027, 2, 28, 23, 59, 58));
  delay(3000);
  DateTime now = rtc.now();
  Serial.println(now.timestamp());
  Serial.println(now.dayOfTheWeek());
  DateTime later = now + TimeSpan(1, 2, 3, 4);
  Serial.println(later.timestamp(DateTime::TIMESTAMP_DATE));
  Serial.println(rtc.lostPower() ? "lost" : "kept");
}
void loop() {}
`;
    const { text } = run(
      [nano(program, { A4: 'sda', A5: 'scl' }), rtcPart(ds3231, { coinCell: false })],
      3.5,
    );
    // 2027-03-01 is a Monday.
    expect(lines(text)).toEqual(['2027-03-01T00:00:01', '1', '2027-03-02', 'kept']);
  });

  it('a DS3231 reads the temperature Stimulus in quarter degrees', () => {
    const program = `#include <RTClib.h>
RTC_DS3231 rtc;
void setup() {
  Serial.begin(9600);
  rtc.begin();
  Serial.println(rtc.getTemperature());
}
void loop() {}
`;
    const { text } = run(
      [nano(program, { A4: 'sda', A5: 'scl' }), rtcPart(ds3231, undefined, { temperature: 21.3 })],
      0.2,
    );
    expect(lines(text)).toEqual(['21.25']);
  });

  it('a DS3231 alarm fires at its time and pulls INT/SQW low', () => {
    const program = `#include <RTClib.h>
RTC_DS3231 rtc;
void setup() {
  Serial.begin(9600);
  rtc.begin();
  rtc.writeSqwPinMode(DS3231_OFF);
  rtc.clearAlarm(1);
  rtc.setAlarm1(rtc.now() + TimeSpan(2), DS3231_A1_Second);
}
void loop() {
  if (rtc.alarmFired(1)) {
    Serial.println("alarm");
    rtc.clearAlarm(1);
  }
  delay(250);
}
`;
    const sim = start([nano(program, { A4: 'sda', A5: 'scl' }), rtcPart(ds3231)]);
    sim.advance(1.5);
    expect(serial(sim.takeMessages().messages)).toBe('');
    expect(sim.values().nodeVoltages['sqw']!).toBeGreaterThan(4);
    sim.advance(2.7);
    expect(lines(serial(sim.takeMessages().messages))).toEqual(['alarm']);
  });

  it('with no RTC on the bus, begin() fails', () => {
    const { text } = run([nano(RTC_C('RTC_DS1307'), { A4: 'sda', A5: 'scl' })], 0.2);
    expect(lines(text)[0]).toBe("Couldn't find RTC");
  });
});

// ---- TinyGPS++ ----------------------------------------------------------------------------------

describe('TinyGPS++ (#241)', () => {
  const feed = (gps: TinyGps, text: string) => {
    for (const c of text) gps.encode(c, 1);
  };

  it('parses RMC and GGA, checking each checksum', () => {
    const gps = new TinyGps();
    feed(
      gps,
      nmeaSentence('GPRMC,093000.00,A,5130.04200,N,00007.47600,W,0.012,,111226,,,A') +
        nmeaSentence('GPGGA,093000.00,5130.04200,N,00007.47600,W,1,08,1.01,12.0,M,45.0,M,,'),
    );
    expect(gps.passed).toBe(2);
    expect(gps.read('location.lat', 1)).toBeCloseTo(51.5007, 4);
    expect(gps.read('location.lng', 1)).toBeCloseTo(-0.1246, 4);
    expect(gps.read('satellites.value', 1)).toBe(8);
    expect(gps.read('time.hour', 1)).toBe(9);
    expect(gps.read('time.minute', 1)).toBe(30);
    expect(gps.read('date.year', 1)).toBe(2026);
    expect(gps.read('date.month', 1)).toBe(12);
    expect(gps.read('date.day', 1)).toBe(11);
    expect(gps.read('altitude.meters', 1)).toBe(12);
    feed(gps, '$GPGGA,1*00\r\n');
    expect(gps.failed).toBe(1);
  });

  it('has no location without a fix', () => {
    const gps = new TinyGps();
    feed(gps, nmeaSentence('GPRMC,093000.00,V,,,,,,,111226,,,N'));
    expect(gps.read('location.isValid', 1)).toBe(0);
    expect(gps.read('date.isValid', 1)).toBe(1);
  });

  it('measures distance and course as TinyGPS++ does', () => {
    // London to Paris: about 344 km, a little east of south-south-east.
    expect(distanceBetween(51.5007, -0.1246, 48.8584, 2.2945) / 1000).toBeCloseTo(340.5, 0);
    const course = courseTo(51.5007, -0.1246, 48.8584, 2.2945);
    expect(course).toBeGreaterThan(140);
    expect(course).toBeLessThan(160);
    expect(cardinal(course)).toBe('SSE');
    expect(cardinal(359)).toBe('N');
  });

  const GPS_C = `#include <TinyGPSPlus.h>
TinyGPSPlus gps;
void setup() {
  Serial.begin(115200);
  Serial2.begin(9600);
}
void loop() {
  while (Serial2.available() > 0) {
    if (gps.encode(Serial2.read())) {
      if (gps.location.isValid()) {
        Serial.print(gps.location.lat(), 4);
        Serial.print(',');
        Serial.print(gps.location.lng(), 4);
        Serial.print(" sats ");
        Serial.println(gps.satellites.value());
      } else {
        Serial.println("no fix");
      }
    }
  }
}
`;

  const gpsPart = (stimuli: Readonly<Record<string, StimulusValue>>, pins = {}): Part => ({
    id: 'GPS1',
    definition: gpsNeo6m,
    pins: { vcc: '5v', gnd: '0', tx: 'gpsTx', rx: 'gpsRx', ...pins },
    stimuli,
  });

  it('reads the NEO-6M location once the fix Stimulus is on', () => {
    const noFix = run([esp32(GPS_C, { RX2: 'gpsTx', TX2: 'gpsRx' }), gpsPart({ fix: false })], 2.2);
    expect(lines(noFix.text)).toContain('no fix');
    expect(noFix.text).not.toMatch(/sats/);
    const fixed = run(
      [
        esp32(GPS_C, { RX2: 'gpsTx', TX2: 'gpsRx' }),
        gpsPart({ fix: true, latitude: 40.6892, longitude: -74.0445, satellites: 7 }),
      ],
      2.2,
    );
    expect(lines(fixed.text)).toContain('40.6892,-74.0445 sats 7');
  });

  it('TX wired to TX: nothing arrives', () => {
    const { text } = run(
      [esp32(GPS_C, { RX2: 'gpsRx', TX2: 'gpsTx' }), gpsPart({ fix: true })],
      2.2,
    );
    expect(text).toBe('');
  });
});

// ---- MFRC522 ------------------------------------------------------------------------------------

const readerPart = (tag: number, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'RFID1',
  definition: rfidRc522,
  pins: {
    vcc: '3v3',
    gnd: '0',
    sda: 'ss',
    sck: 'sck',
    mosi: 'mosi',
    miso: 'miso',
    rst: 'rst',
    ...pins,
  },
  stimuli: { tag },
});

const SPI_PINS = { D5: 'ss', D18: 'sck', D23: 'mosi', D19: 'miso', D22: 'rst' };

const UID_C = `#include <SPI.h>
#include <MFRC522.h>
MFRC522 rfid(5, 22);
void setup() {
  Serial.begin(115200);
  SPI.begin();
  rfid.PCD_Init();
  rfid.PCD_DumpVersionToSerial();
}
void loop() {
  delay(50);
  if (!rfid.PICC_IsNewCardPresent()) return;
  if (!rfid.PICC_ReadCardSerial()) return;
  Serial.print("UID:");
  for (byte i = 0; i < rfid.uid.size; i++) {
    Serial.print(' ');
    Serial.print(rfid.uid.uidByte[i], HEX);
  }
  Serial.println();
  MFRC522::PICC_Type piccType = rfid.PICC_GetType(rfid.uid.sak);
  Serial.println(rfid.PICC_GetTypeName(piccType));
  rfid.PICC_HaltA();
}
`;

describe('MFRC522 library (#241)', () => {
  it('reads the version and each tag UID once, as the tag Stimulus says', () => {
    const sim = start([esp32(UID_C, SPI_PINS), readerPart(0)]);
    sim.advance(0.3);
    expect(lines(serial(sim.takeMessages().messages))).toEqual(['Firmware Version: 0x92 = v2.0']);
    sim.apply({ type: 'stimulus', component: 'RFID1', stimulus: 'tag', value: 1 });
    sim.advance(0.5);
    expect(lines(serial(sim.takeMessages().messages))).toEqual(['UID: 93 4A 2C 1B', 'MIFARE 1KB']);
    sim.apply({ type: 'stimulus', component: 'RFID1', stimulus: 'tag', value: 2 });
    sim.advance(0.7);
    expect(lines(serial(sim.takeMessages().messages))[0]).toBe('UID: 5A 81 6 D3');
  });

  it('without its MISO wire the version reads 0x00 and no card is seen', () => {
    const { text } = run([esp32(UID_C, { ...SPI_PINS, D19: 'nothing' }), readerPart(1)], 0.4);
    expect(lines(text)[0]).toBe('Firmware Version: 0x00 = (unknown)');
    expect(text).not.toMatch(/UID/);
  });

  it('writes a block with key A and reads it back, keeping it for the Run', () => {
    const program = `#include <SPI.h>
#include <MFRC522.h>
MFRC522 rfid(5, 22);
MFRC522::MIFARE_Key key;
bool done = false;
void setup() {
  Serial.begin(115200);
  SPI.begin();
  rfid.PCD_Init();
  for (byte i = 0; i < 6; i++) key.keyByte[i] = 0xFF;
}
void loop() {
  delay(50);
  if (done || !rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) return;
  byte block = 4;
  MFRC522::StatusCode status = (MFRC522::StatusCode) rfid.PCD_Authenticate(MFRC522::PICC_CMD_MF_AUTH_KEY_A, 7, &key, &(rfid.uid));
  Serial.println(rfid.GetStatusCodeName(status));
  byte data[16] = {'D', 'o', 'o', 'r', ' ', 'o', 'k', 0, 0, 0, 0, 0, 0, 0, 0, 0};
  status = (MFRC522::StatusCode) rfid.MIFARE_Write(block, data, 16);
  Serial.println(rfid.GetStatusCodeName(status));
  byte buffer[18];
  byte size = sizeof(buffer);
  status = (MFRC522::StatusCode) rfid.MIFARE_Read(block, buffer, &size);
  Serial.println(rfid.GetStatusCodeName(status));
  Serial.println(size);
  for (byte i = 0; i < 7; i++) Serial.print((char) buffer[i]);
  Serial.println();
  status = (MFRC522::StatusCode) rfid.MIFARE_Write(0, data, 16);
  Serial.println(rfid.GetStatusCodeName(status));
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
  done = true;
}
`;
    const { text } = run([esp32(program, SPI_PINS), readerPart(1)], 0.5);
    expect(lines(text)).toEqual([
      'Success.',
      'Success.',
      'Success.',
      '18',
      'Door ok',
      'A MIFARE PICC responded with NAK.',
    ]);
  });

  it('the wrong key fails to authenticate', () => {
    const program = `#include <SPI.h>
#include <MFRC522.h>
MFRC522 rfid(5, 22);
MFRC522::MIFARE_Key key;
void setup() {
  Serial.begin(115200);
  SPI.begin();
  rfid.PCD_Init();
  for (byte i = 0; i < 6; i++) key.keyByte[i] = 0x12;
  while (!rfid.PICC_IsNewCardPresent()) delay(50);
  rfid.PICC_ReadCardSerial();
  Serial.println(rfid.GetStatusCodeName(rfid.PCD_Authenticate(MFRC522::PICC_CMD_MF_AUTH_KEY_A, 4, &key, &(rfid.uid))));
}
void loop() {}
`;
    const { text } = run([esp32(program, SPI_PINS), readerPart(1)], 0.3);
    expect(lines(text)).toEqual(['Timeout in communication.']);
  });

  it('PICC_DumpToSerial prints the whole 1 KB card', () => {
    const program = `#include <SPI.h>
#include <MFRC522.h>
MFRC522 rfid(5, 22);
void setup() {
  Serial.begin(115200);
  SPI.begin();
  rfid.PCD_Init();
}
void loop() {
  delay(50);
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) return;
  rfid.PICC_DumpToSerial(&(rfid.uid));
  while (true) delay(1000);
}
`;
    const { text } = run([esp32(program, SPI_PINS), readerPart(1)], 0.3);
    const dump = lines(text);
    expect(dump[0]).toBe('Card UID: 93 4A 2C 1B');
    // Sixteen sectors of four blocks, under a heading, ending with the maker's block 0.
    const blocks = dump.filter((l) => /^\s*(\d+\s+)?\d+\s+([0-9A-F]{2} ){3}/.test(l));
    expect(blocks).toHaveLength(64);
    expect(blocks.at(-1)).toMatch(/^\s+0\s+93 4A 2C 1B/);
    // Each sector trailer shows the factory access bits, and key A as zeros.
    expect(blocks[0]).toMatch(/^\s+15\s+63\s+00 00 00 00 {2}00 00 FF 07 {2}80 69 FF FF/);
  });
});
