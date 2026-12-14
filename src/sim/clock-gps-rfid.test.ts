import { describe, expect, it } from 'vitest';
import { ds1307, ds3231, esp32Board, microcontroller, RFID_UIDS } from '../model';
import type { DigitalMessage } from './digital';
import {
  crcA,
  gpsSentences,
  mifareMemory,
  nmeaAngle,
  nmeaChecksum,
  RtcTime,
  RTC_RESET_TIME,
} from './clock-gps-rfid';
import { calendarOf, secondsOf, wallRunClock, type RunClock } from './run-clock';
import { S } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * The devices of #241 (ADR-0109) on their own: the clocks' time keeping
 * through power loss, the GPS's NMEA sentences and the MIFARE card's memory.
 */

const CLOCK: RunClock = { utc: secondsOf(2026, 12, 11, 9, 30, 0), offset: 0 };

const serial = (messages: readonly DigitalMessage[]) =>
  messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');
const lines = (text: string) =>
  text
    .trim()
    .split('\r\n')
    .filter((l) => l !== '');

describe('Run clock (#241)', () => {
  it('turns seconds into a calendar and back, with the weekday', () => {
    const c = calendarOf(CLOCK.utc);
    expect([c.year, c.month, c.day, c.hour, c.minute, c.second, c.weekday]).toEqual([
      2026, 12, 11, 9, 30, 0, 5,
    ]);
    expect(secondsOf(c.year, c.month, c.day, c.hour, c.minute, c.second)).toBe(CLOCK.utc);
    expect(calendarOf(RTC_RESET_TIME).year).toBe(2000);
  });

  it('takes the wall clock and its local offset from a Date', () => {
    const clock = wallRunClock(new Date(Date.UTC(2026, 11, 11, 9, 30, 0)));
    expect(clock.utc).toBe(CLOCK.utc);
    expect(Number.isInteger(clock.offset)).toBe(true);
  });

  it('RtcTime counts while running and holds while halted', () => {
    const t = new RtcTime();
    t.set(CLOCK.utc, 0, true);
    expect(Math.floor(t.now(2.5))).toBe(CLOCK.utc + 2);
    t.set(t.now(2.5), 2.5, false);
    expect(Math.floor(t.now(10))).toBe(CLOCK.utc + 2);
  });
});

// ---- The clocks through power loss -------------------------------------------------------

const RTC_C = `#include <RTClib.h>
RTC_DS1307 rtc;
void setup() {
  Serial.begin(9600);
  rtc.begin();
}
void loop() {
  DateTime now = rtc.now();
  Serial.println(now.timestamp());
  delay(1000);
}
`;

/** The board on 5 V, and the clock's VCC through a switch that can cut it. */
function rtcRun(definition: typeof ds1307, cell: boolean, program = RTC_C) {
  const parts: Part[] = [
    {
      id: 'mcu',
      definition: microcontroller,
      pins: { GND: '0', GND2: '0', '5V': '5v', A4: 'sda', A5: 'scl' },
      program,
    },
    {
      id: 'RTC1',
      definition,
      pins: { vcc: 'rtcv', gnd: '0', scl: 'scl', sda: 'sda', sqw: 'sqw' },
      settings: { coinCell: cell },
    },
  ];
  return new TransientSimulation(partsNetlist(parts, [S('SW', '5v', 'rtcv', true)]), {
    sampleInterval: 1e-3,
    clock: CLOCK,
  });
}

describe('DS1307 and DS3231 keep time on their coin cell (#241)', () => {
  it('with the cell, the time carries on through a power cut', () => {
    const sim = rtcRun(ds1307, true);
    sim.schedule(1.2, { type: 'switch', element: 'SW', closed: false });
    sim.schedule(2.2, { type: 'switch', element: 'SW', closed: true });
    sim.advance(3.5);
    const got = lines(serial(sim.takeMessages().messages));
    expect(got[0]).toBe('2026-12-11T09:30:00');
    expect(got.at(-1)).toBe('2026-12-11T09:30:03');
  });

  it('without the cell, a DS1307 forgets the time and halts at 2000-01-01', () => {
    const program = RTC_C.replace(
      'rtc.begin();',
      'rtc.begin();\n  rtc.adjust(DateTime(2026, 12, 11, 9, 30, 0));',
    );
    const sim = rtcRun(ds1307, false, program);
    sim.schedule(1.2, { type: 'switch', element: 'SW', closed: false });
    sim.schedule(2.2, { type: 'switch', element: 'SW', closed: true });
    sim.advance(4.5);
    const got = lines(serial(sim.takeMessages().messages));
    expect(got[0]).toBe('2026-12-11T09:30:00');
    expect(got.at(-1)).toBe('2000-01-01T00:00:00');
    expect(got.at(-2)).toBe('2000-01-01T00:00:00');
  });

  it('without the cell, a DS3231 restarts at 2000-01-01 and reports lostPower', () => {
    const program = `#include <RTClib.h>
RTC_DS3231 rtc;
void setup() {
  Serial.begin(9600);
  rtc.begin();
  rtc.adjust(DateTime(2026, 12, 11, 9, 30, 0));
}
void loop() {
  Serial.println(rtc.lostPower() ? "lost" : "kept");
  delay(1000);
}
`;
    const sim = rtcRun(ds3231, false, program);
    sim.schedule(1.2, { type: 'switch', element: 'SW', closed: false });
    sim.schedule(1.6, { type: 'switch', element: 'SW', closed: true });
    sim.advance(2.5);
    expect(lines(serial(sim.takeMessages().messages))).toEqual(['kept', 'kept', 'lost']);
  });

  it('SQW gives a 1 Hz square wave once the Program asks for it', () => {
    const program = `#include <RTClib.h>
RTC_DS1307 rtc;
void setup() {
  rtc.begin();
  rtc.writeSqwPinMode(DS1307_SquareWave1HZ);
}
void loop() {}
`;
    const sim = rtcRun(ds1307, true, program);
    const levels: boolean[] = [];
    for (let t = 0.05; t < 3; t += 0.1) {
      sim.advance(t);
      levels.push(sim.values().nodeVoltages['sqw']! > 2.5);
    }
    const edges = levels.slice(1).filter((l, i) => l !== levels[i]).length;
    // Six half-periods in three seconds: about five or six changes.
    expect(edges).toBeGreaterThanOrEqual(5);
    expect(edges).toBeLessThanOrEqual(6);
  });

  it('a DS1307 on 3.3 V with its cell is on battery and does not answer', () => {
    const program = `#include <RTClib.h>
RTC_DS1307 rtc;
void setup() {
  Serial.begin(115200);
  Serial.println(rtc.begin() ? "found" : "missing");
}
void loop() {}
`;
    const sim = new TransientSimulation(
      partsNetlist([
        {
          id: 'mcu',
          definition: esp32Board,
          pins: { GND: '0', GND_2: '0', '3V3': '3v3', D21: 'sda', D22: 'scl' },
          program,
        },
        {
          id: 'RTC1',
          definition: ds1307,
          pins: { vcc: '3v3', gnd: '0', scl: 'scl', sda: 'sda' },
        },
      ]),
      { sampleInterval: 1e-3, clock: CLOCK },
    );
    sim.advance(0.2);
    expect(lines(serial(sim.takeMessages().messages))).toEqual(['missing']);
    expect(sim.digitalState()?.['RTC1']?.['battery']).toBe(true);
  });
});

// ---- NMEA ---------------------------------------------------------------------------------

describe('NEO-6M sentences (#241)', () => {
  it('checksums as NMEA 0183 does', () => {
    expect(nmeaChecksum('GPGGA,123519,4807.038,N,01131.000,E,1,08,0.9,545.4,M,46.9,M,,')).toBe(
      '47',
    );
    expect(nmeaAngle(51.5007, 2)).toBe('5130.04200');
    expect(nmeaAngle(-0.1246, 3)).toBe('00007.47600');
  });

  it('sends RMC, VTG, GGA, GSA, GSV and GLL, void until there is a fix', () => {
    const state = { utc: CLOCK.utc, latitude: 51.5007, longitude: -0.1246, satellites: 8 };
    const none = gpsSentences({ ...state, fix: false });
    expect(
      none
        .split('\r\n')
        .filter(Boolean)
        .map((s) => s.slice(1, 6)),
    ).toEqual(['GPRMC', 'GPVTG', 'GPGGA', 'GPGSA', 'GPGSV', 'GPGSV', 'GPGLL']);
    expect(none).toMatch(/^\$GPRMC,093000\.00,V,,,,,,,111226,,,N\*/);
    const fixed = gpsSentences({ ...state, fix: true });
    expect(fixed).toMatch(/\$GPRMC,093000\.00,A,5130\.04200,N,00007\.47600,W,/);
    expect(fixed).toMatch(/\$GPGGA,093000\.00,5130\.04200,N,00007\.47600,W,1,08,/);
    // Every sentence's checksum is right.
    for (const s of fixed.split('\r\n').filter(Boolean)) {
      const [body, sum] = s.slice(1).split('*');
      expect(nmeaChecksum(body!)).toBe(sum);
    }
  });

  it('needs three satellites for a fix', () => {
    const s = gpsSentences({
      utc: CLOCK.utc,
      latitude: 1,
      longitude: 1,
      satellites: 2,
      fix: true,
    });
    expect(s).toMatch(/\$GPRMC,[^,]*,V,/);
  });
});

// ---- MIFARE Classic -----------------------------------------------------------------------

describe('MIFARE Classic 1K card (#241)', () => {
  it('CRC_A matches ISO/IEC 14443-3', () => {
    expect(crcA([0x50, 0x00])).toEqual([0x57, 0xcd]);
    expect(crcA([0x30, 0x00])).toEqual([0x02, 0xa8]);
  });

  it('a fresh card has its UID in block 0 and factory trailers', () => {
    const uid = RFID_UIDS.card;
    const m = mifareMemory(uid);
    expect(m.length).toBe(1024);
    const bcc = uid.reduce((x, b) => x ^ b, 0);
    expect(Array.from(m.slice(0, 8))).toEqual([...uid, bcc, 0x08, 0x04, 0x00]);
    for (let sector = 0; sector < 16; sector++) {
      const t = (sector * 4 + 3) * 16;
      expect(Array.from(m.slice(t, t + 16))).toEqual([
        0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x07, 0x80, 0x69, 0xff, 0xff, 0xff, 0xff, 0xff,
        0xff,
      ]);
    }
    expect(Array.from(m.slice(16, 32)).every((b) => b === 0)).toBe(true);
  });

  it('each tag has its own UID', () => {
    const uids = Object.values(RFID_UIDS).map((u) => u.join(','));
    expect(new Set(uids).size).toBe(3);
  });
});
