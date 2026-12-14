import { MFRC522 as REG } from '../clock-gps-rfid';
import { Pcd, type PcdLink } from '../clock-gps-rfid-libraries';
import { MFRC522_STATUS } from '../mcu/clock-gps-rfid-classes';
import { calendarOf, secondsOf } from '../run-clock';
import type { Runtime } from './interpreter';
import {
  arg,
  checkPin,
  defineClass,
  module,
  object,
  osError,
  pinNumber,
  type OwnBus,
  type PythonBoard,
  type PythonHost,
  type SpiBus,
} from './modules';
import { arity, asInt, asNumber, iterate } from './operations';
import { byteList, intList, spiTransfer as piSpiTransfer } from './pi-bus';
import {
  raise,
  type Args,
  type Gen,
  type PyClass,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * The time, location and ID drivers for Python (#241, ADR-0109), whose calls
 * mirror the drivers people use:
 *
 * - `machine.RTC` on the MicroPython boards, which starts at the Run's clock;
 * - `ds1307` (mcauser's TinyRTC `DS1307`) and `ds3231` (the same calls, with
 *   the temperature, alarms and lost-power flag), over the board's I2C;
 * - `micropyGPS` (inmcm's `MicropyGPS`), fed the characters a `UART` read;
 * - `mfrc522`: danjperron's Pico/ESP32 `MFRC522` on MicroPython boards, and
 *   pimylifeup's `MFRC522` and `SimpleMFRC522` on the Pi-style board.
 *
 * The clocks go through the same RTClib calls as C (so byte by byte over
 * `Wire`), and the reader through the same register-level driver (`Pcd`).
 */

export const CLOCK_GPS_RFID_MODULES = ['ds1307', 'ds3231', 'micropyGPS', 'mfrc522'] as const;

const int = (n: number): Value => BigInt(Math.trunc(n));

/** A driver's constants, on its class and (read through `self`) on each object. */
const constants = (values: Record<string, number>) => ({
  attrs: Object.fromEntries(Object.entries(values).map(([k, v]) => [k, int(v)])),
  properties: Object.fromEntries(
    Object.entries(values).map(([k, v]) => [k, { get: () => int(v) }]),
  ),
});
const tuple = (items: readonly Value[]): Value => ({ kind: 'tuple', items });
const list = (items: Value[]): Value => ({ kind: 'list', items });

/** The eight numbers of a `datetime` tuple, from a tuple or list. */
function dateTuple(v: Value, name: string): number[] {
  const out: number[] = [];
  for (const item of iterate(v)) out.push(Number(asInt(item as Value, name)));
  if (out.length < 7)
    raise(
      'ValueError',
      `${name} needs (year, month, day, weekday, hour, minute, second)`,
      'pyValue',
      {
        name,
      },
    );
  return out;
}

// ---- machine.RTC -------------------------------------------------------------------------------

/**
 * MicroPython's `machine.RTC()`: `datetime()` gives (year, month, day,
 * weekday, hours, minutes, seconds, subseconds), weekday 0 for Monday, from the
 * Run's clock; `datetime(t)` sets it. Every `RTC()` is the one clock.
 */
export function rtcClass(host: PythonHost, rt: Runtime): PyClass {
  const clock = { shift: 0 };
  const now = () => Number(host.library?.('RunClock.now', 0, [], rt.now()) ?? 0) + clock.shift;
  return defineClass('RTC', (a, cls) => (arity('RTC', a, 0, 1), object(cls, {})), {
    datetime: (_self, a) => {
      const set = arg(a, 0, 'datetimetuple');
      if (set === undefined || set === null) {
        const t = now();
        const c = calendarOf(Math.floor(t));
        return tuple([
          int(c.year),
          int(c.month),
          int(c.day),
          int((c.weekday + 6) % 7),
          int(c.hour),
          int(c.minute),
          int(c.second),
          // The RP2040 and ESP32 ports give no subseconds.
          0n,
        ]);
      }
      const [y, mo, d, , h, mi, s] = dateTuple(set, 'datetime');
      clock.shift += secondsOf(y!, mo!, d!, h!, mi!, s!) - now();
      return null;
    },
    init: (_self, a) => {
      const [set] = arity('init', a, 1);
      const [y, mo, d, h = 0, mi = 0, s = 0] = (() => {
        const v: number[] = [];
        for (const item of iterate(set!)) v.push(Number(asInt(item as Value, 'init')));
        return v;
      })();
      clock.shift += secondsOf(y!, mo!, d!, h, mi, s) - now();
      return null;
    },
  });
}

// ---- ds1307 and ds3231 -----------------------------------------------------------------------

function needsI2c(v: Value | undefined, name: string, ownBus: OwnBus): void {
  if (ownBus(v)) return;
  const ok =
    v !== null &&
    typeof v === 'object' &&
    v.kind === 'object' &&
    (v.cls.name === 'I2C' || v.cls.name === 'SoftI2C');
  if (!ok) raise('TypeError', `${name} needs an I2C object`, 'pyType', { operation: name });
}

/** RTClib's day of the week from a time: 1 Monday … 7 Sunday, as the chips count. */
const chipWeekday = (seconds: number) => {
  const w = calendarOf(seconds).weekday;
  return w === 0 ? 7 : w;
};

function rtcModule(
  name: 'ds1307' | 'ds3231',
  host: PythonHost,
  rt: Runtime,
  ownBus: OwnBus,
): PyModule {
  const cls = name === 'ds1307' ? 'RTC_DS1307' : 'RTC_DS3231';
  const lib = (m: string, args: readonly number[] = []) =>
    host.library?.(`${cls}.${m}`, 0, args, rt.now());
  const present = () => {
    if (Number(lib('begin') ?? 0) !== 1) osError(19, 'ENODEV');
  };
  const datetime = (_self: PyObject, a: Args): Value => {
    present();
    const set = arg(a, 0, 'datetime');
    if (set === undefined || set === null) {
      const t = Number(lib('now') ?? 0);
      const c = calendarOf(t);
      return tuple([
        int(c.year),
        int(c.month),
        int(c.day),
        int(chipWeekday(t)),
        int(c.hour),
        int(c.minute),
        int(c.second),
        0n,
      ]);
    }
    const [y, mo, d, , h, mi, s] = dateTuple(set, 'datetime');
    lib('adjust', [secondsOf(y!, mo!, d!, h!, mi!, s!)]);
    return null;
  };
  const construct = (a: Args, c: PyClass) => {
    arity(name.toUpperCase(), a, 0, 2);
    needsI2c(arg(a, 0, 'i2c'), name.toUpperCase(), ownBus);
    present();
    return object(c, {});
  };
  if (name === 'ds1307') {
    const DS1307 = defineClass('DS1307', construct, {
      datetime,
      /** `halt()` says whether the clock is stopped; `halt(True)` stops it. */
      halt: (_self, a) => {
        present();
        const v = arg(a, 0, 'val');
        if (v === undefined || v === null) return Number(lib('isrunning') ?? 0) === 0;
        lib('halt', [v === true || v === 1n ? 1 : 0]);
        return null;
      },
      /** `square_wave(sqw, out)`: 0 off, 1 Hz, 4096, 8192 or 32768 Hz; `out` is SQW's level when off. */
      square_wave: (_self, a) => {
        present();
        const sqw = Number(asInt(arg(a, 0, 'sqw') ?? 0n, 'square_wave'));
        const out = Number(asInt(arg(a, 1, 'out') ?? 0n, 'square_wave'));
        const rates: Readonly<Record<number, number>> = {
          1: 0x10,
          4096: 0x11,
          8192: 0x12,
          32768: 0x13,
        };
        lib('writeSqwPinMode', [rates[sqw] ?? (out ? 0x80 : 0x00)]);
        return null;
      },
    });
    return module('ds1307', { DS1307 });
  }
  const DS3231 = defineClass('DS3231', construct, {
    datetime,
    temperature: () => (present(), Number(lib('getTemperature') ?? 0)),
    lost_power: () => (present(), Number(lib('lostPower') ?? 0) === 1),
    /**
     * `alarm(n, hour, minute, second=0)`: alarm 1 or 2 fires each day at that
     * time (alarm 2 at the minute), pulling INT/SQW low until it's cleared.
     */
    alarm: (_self, a) => {
      present();
      const [n, h, mi, s] = arity('alarm', a, 3, 4).map((v) => Number(asNumber(v, 'alarm')));
      const today = calendarOf(Number(lib('now') ?? 0));
      const at = secondsOf(today.year, today.month, today.day, h!, mi!, s ?? 0);
      lib('writeSqwPinMode', [0x1c]);
      if (n === 1) lib('setAlarm1', [at, 0x08]);
      else if (n === 2) lib('setAlarm2', [at, 0x04]);
      else raise('ValueError', 'alarm must be 1 or 2', 'pyValue', { name: 'alarm' });
      return null;
    },
    alarm_fired: (_self, a) => {
      present();
      return (
        Number(
          lib('alarmFired', [Number(asInt(arity('alarm_fired', a, 1)[0]!, 'alarm_fired'))]) ?? 0,
        ) === 1
      );
    },
    clear_alarm: (_self, a) => {
      present();
      lib('clearAlarm', [Number(asInt(arity('clear_alarm', a, 1)[0]!, 'clear_alarm'))]);
      return null;
    },
    /** `square_wave(freq)`: 1, 1024, 4096 or 8192 Hz on INT/SQW, or 0 for the alarms' interrupt. */
    square_wave: (_self, a) => {
      present();
      const f = Number(asInt(arity('square_wave', a, 1)[0]!, 'square_wave'));
      const modes: Readonly<Record<number, number>> = {
        0: 0x1c,
        1: 0x00,
        1024: 0x08,
        4096: 0x10,
        8192: 0x18,
      };
      lib('writeSqwPinMode', [modes[f] ?? 0x1c]);
      return null;
    },
  });
  return module('ds3231', { DS3231 });
}

// ---- micropyGPS -------------------------------------------------------------------------------

/**
 * inmcm's `MicropyGPS`: `update(char)` takes one character at a time and
 * gives the sentence's type (`'GPRMC'` …) when a whole valid sentence ends,
 * otherwise None. Its fields are attributes, as on the real one.
 */
function micropyGpsModule(): PyModule {
  type Gps = {
    offset: number;
    format: string;
    sentence: string;
    active: boolean;
    lat: number;
    lng: number;
    hasLocation: boolean;
    timestamp: [number, number, number];
    date: [number, number, number];
    satellitesInUse: number;
    satellitesInView: number;
    hdop: number;
    altitude: number;
    speedKnots: number;
    course: number;
    fixStat: number;
    fixType: number;
    valid: boolean;
    clean: number;
    crcFails: number;
    chars: number;
  };
  const gps = (self: PyObject) => self.state as unknown as Gps;
  const angle = (v: string, hemi: string) => {
    const dot = v.indexOf('.');
    if (dot < 2) return NaN;
    const a = Number(v.slice(0, dot - 2)) + Number(v.slice(dot - 2)) / 60;
    return hemi === 'S' || hemi === 'W' ? -a : a;
  };
  const parse = (g: Gps, terms: readonly string[]) => {
    const kind = terms[0]!.slice(2);
    const time = terms[1] ?? '';
    const setTime = () => {
      if (time.length < 6) return;
      const h = (Number(time.slice(0, 2)) + g.offset + 24) % 24;
      g.timestamp = [h, Number(time.slice(2, 4)), Number(time.slice(4))];
    };
    const setLocation = (lat: string, ns: string, lng: string, ew: string) => {
      const a = angle(lat, ns);
      const b = angle(lng, ew);
      if (Number.isNaN(a) || Number.isNaN(b)) return;
      g.lat = a;
      g.lng = b;
      g.hasLocation = true;
    };
    switch (kind) {
      case 'RMC': {
        setTime();
        const d = terms[9] ?? '';
        if (d.length === 6)
          g.date = [Number(d.slice(0, 2)), Number(d.slice(2, 4)), Number(d.slice(4))];
        g.valid = terms[2] === 'A';
        if (g.valid) {
          setLocation(terms[3]!, terms[4]!, terms[5]!, terms[6]!);
          g.speedKnots = Number(terms[7] || 0);
          g.course = Number(terms[8] || 0);
        }
        return true;
      }
      case 'GGA': {
        setTime();
        g.fixStat = Number(terms[6] || 0);
        g.satellitesInUse = Number(terms[7] || 0);
        g.hdop = Number(terms[8] || 0);
        if (g.fixStat > 0) {
          setLocation(terms[2]!, terms[3]!, terms[4]!, terms[5]!);
          g.altitude = Number(terms[9] || 0);
        }
        return true;
      }
      case 'GSA':
        g.fixType = Number(terms[2] || 1);
        return true;
      case 'GSV':
        g.satellitesInView = Number(terms[3] || 0);
        return true;
      case 'VTG':
        if (terms[5]) g.speedKnots = Number(terms[5]);
        return true;
      case 'GLL':
        setTime();
        if (terms[6] === 'A') setLocation(terms[1]!, terms[2]!, terms[3]!, terms[4]!);
        return true;
    }
    return false;
  };
  /** A latitude or longitude as the location formatting says: ddm (the default), dd or dms. */
  const formatted = (g: Gps, v: number, pos: string, neg: string): Value => {
    if (!g.hasLocation) return list([0n, 0.0, pos]);
    const hemi = v < 0 ? neg : pos;
    const a = Math.abs(v);
    const deg = Math.floor(a);
    const minutes = (a - deg) * 60;
    if (g.format === 'dd') return list([a, hemi]);
    if (g.format === 'dms') {
      const m = Math.floor(minutes);
      return list([int(deg), int(m), Math.round((minutes - m) * 60), hemi]);
    }
    return list([int(deg), Math.round(minutes * 1e5) / 1e5, hemi]);
  };
  const angleString = (g: Gps, v: number, pos: string, neg: string): string => {
    const hemi = v < 0 ? neg : pos;
    const a = Math.abs(v);
    const deg = Math.floor(a);
    const minutes = (a - deg) * 60;
    if (g.format === 'dd') return `${a.toFixed(6)}° ${hemi}`;
    if (g.format === 'dms') {
      const m = Math.floor(minutes);
      return `${deg}° ${m}' ${Math.round((minutes - m) * 60)}" ${hemi}`;
    }
    return `${deg}° ${minutes.toFixed(5).replace(/0+$/, '').replace(/\.$/, '')}' ${hemi}`;
  };
  const MicropyGPS = defineClass(
    'MicropyGPS',
    (a, cls) => {
      arity('MicropyGPS', a, 0, 2);
      const format = arg(a, 1, 'location_formatting');
      const state: Gps = {
        offset: Number(asInt(arg(a, 0, 'local_offset') ?? 0n, 'MicropyGPS')),
        format: typeof format === 'string' ? format : 'ddm',
        sentence: '',
        active: false,
        lat: 0,
        lng: 0,
        hasLocation: false,
        timestamp: [0, 0, 0],
        date: [0, 0, 0],
        satellitesInUse: 0,
        satellitesInView: 0,
        hdop: 0,
        altitude: 0,
        speedKnots: 0,
        course: 0,
        fixStat: 0,
        fixType: 1,
        valid: false,
        clean: 0,
        crcFails: 0,
        chars: 0,
      };
      return object(cls, state as unknown as Record<string, unknown>);
    },
    {
      update: (self, a) => {
        const g = gps(self);
        const v = arity('update', a, 1)[0]!;
        const c =
          typeof v === 'string' ? v : String.fromCharCode(Number(asInt(v, 'update')) & 0xff);
        g.chars++;
        if (c === '$') {
          g.sentence = '';
          g.active = true;
          return null;
        }
        if (!g.active) return null;
        if (c === '\r' || c === '\n') {
          g.active = false;
          const star = g.sentence.indexOf('*');
          if (star < 0) return null;
          const body = g.sentence.slice(0, star);
          let sum = 0;
          for (const ch of body) sum ^= ch.charCodeAt(0);
          if (parseInt(g.sentence.slice(star + 1), 16) !== sum) {
            g.crcFails++;
            return null;
          }
          const terms = body.split(',');
          if (!parse(g, terms)) return null;
          g.clean++;
          return terms[0]!;
        }
        // A sentence longer than NMEA allows is dropped.
        if (g.sentence.length > 90) g.active = false;
        else g.sentence += c;
        return null;
      },
      latitude_string: (self) => angleString(gps(self), gps(self).lat, 'N', 'S'),
      longitude_string: (self) => angleString(gps(self), gps(self).lng, 'E', 'W'),
      /** `date_string('s_mdy')` (the default): `12/11/26`; `'s_dmy'`: `11/12/26`. */
      date_string: (self, a) => {
        const [d, m, y] = gps(self).date;
        const two = (n: number) => String(n).padStart(2, '0');
        const form = arg(a, 0, 'formatting');
        return form === 's_dmy' ? `${two(d)}/${two(m)}/${two(y)}` : `${two(m)}/${two(d)}/${two(y)}`;
      },
    },
    {
      properties: {
        latitude: { get: (self) => formatted(gps(self), gps(self).lat, 'N', 'S') },
        longitude: { get: (self) => formatted(gps(self), gps(self).lng, 'E', 'W') },
        timestamp: {
          get: (self) => {
            const [h, m, s] = gps(self).timestamp;
            return list([int(h), int(m), s]);
          },
        },
        date: { get: (self) => list(gps(self).date.map(int)) },
        satellites_in_use: { get: (self) => int(gps(self).satellitesInUse) },
        satellites_in_view: { get: (self) => int(gps(self).satellitesInView) },
        hdop: { get: (self) => gps(self).hdop },
        altitude: { get: (self) => gps(self).altitude },
        speed: {
          get: (self) => {
            const k = gps(self).speedKnots;
            return list([k, k * 1.151, k * 1.852]);
          },
        },
        course: { get: (self) => gps(self).course },
        fix_stat: { get: (self) => int(gps(self).fixStat) },
        fix_type: { get: (self) => int(gps(self).fixType) },
        valid: { get: (self) => gps(self).valid },
        clean_sentences: { get: (self) => int(gps(self).clean) },
        crc_fails: { get: (self) => int(gps(self).crcFails) },
        char_count: { get: (self) => int(gps(self).chars) },
        local_offset: { get: (self) => int(gps(self).offset) },
      },
    },
  );
  return module('micropyGPS', { MicropyGPS });
}

// ---- mfrc522 ----------------------------------------------------------------------------------

const S = MFRC522_STATUS;
/** The Python drivers' status codes. */
const OK = 0;
const NOTAGERR = 1;
const ERR = 2;
const py = (status: number) =>
  status === S.STATUS_OK ? OK : status === S.STATUS_TIMEOUT ? NOTAGERR : ERR;

/** A register link with chip select on a Pin (MicroPython's own SPI). */
function pinLink(host: PythonHost, rt: Runtime, bus: SpiBus, cs: number): PcdLink {
  const frame = (bytes: readonly number[]) => {
    const t = rt.now();
    host.digitalWrite(cs, false, t);
    const back = host.spiTransfer?.(bus, bytes, t) ?? bytes.map(() => 0);
    host.digitalWrite(cs, true, t);
    return back;
  };
  return {
    write: (reg, values) => void frame([(reg << 1) & 0x7e, ...values]),
    read: (reg) => frame([0x80 | ((reg << 1) & 0x7e), 0])[1] ?? 0,
  };
}

/** danjperron's MicroPython `MFRC522(spi_id, sck, miso, mosi, cs, rst)`. */
function micropythonReader(host: PythonHost, board: PythonBoard, rt: Runtime): PyClass {
  const pcd = (self: PyObject) => self.state.pcd as Pcd;
  const pinArg = (a: Args, i: number, key: string) => {
    const v = arg(a, i, key);
    if (v === undefined || v === null)
      raise('TypeError', `MFRC522 needs ${key}`, 'pyType', { operation: 'MFRC522' });
    return checkPin(pinNumber(v, board, 'MFRC522'), board, 'MFRC522');
  };
  const bytes = (v: Value, name: string) => byteList(v, name);
  const selectTag = (p: Pcd): [number, number[]] => {
    const ac = p.anticollision();
    if (ac.status !== S.STATUS_OK) return [py(ac.status), []];
    const uid = ac.back.slice(0, 4);
    const sel = p.select(uid);
    return [py(sel.status), sel.status === S.STATUS_OK ? uid : []];
  };
  return defineClass(
    'MFRC522',
    function* (a, cls): Gen<Value> {
      // MFRC522(sck, mosi, miso, rst, cs, baudrate=1000000, spi_id=0), usually by keyword.
      const sck = pinArg(a, 0, 'sck');
      const mosi = pinArg(a, 1, 'mosi');
      const miso = pinArg(a, 2, 'miso');
      const rst = pinArg(a, 3, 'rst');
      const cs = pinArg(a, 4, 'cs');
      const baudrate = Number(asInt(arg(a, 5, 'baudrate') ?? 1_000_000n, 'MFRC522'));
      const id = Number(asInt(arg(a, 6, 'spi_id') ?? 0n, 'MFRC522'));
      const t = rt.now();
      host.pinMode(cs, 'output', t);
      host.digitalWrite(cs, true, t);
      host.pinMode(rst, 'output', t);
      // Out of reset, and the oscillator's start-up time.
      host.digitalWrite(rst, false, t);
      yield* rt.sleep(0.001);
      host.digitalWrite(rst, true, rt.now());
      yield* rt.sleep(0.05);
      const bus = {
        id,
        baudrate,
        polarity: 0,
        phase: 0,
        bits: 8,
        firstbit: 'msb' as const,
        sck,
        mosi,
        miso,
      };
      const p = new Pcd(pinLink(host, rt, bus, cs));
      p.init();
      return object(cls, { pcd: p });
    },
    {
      init: (self) => (pcd(self).init(), null),
      reset: (self) => (pcd(self).write(REG.CommandReg, REG.SoftReset), null),
      antenna_on: (self, a) => {
        const on = arg(a, 0, 'on');
        pcd(self).antenna(on === undefined || on === true || on === 1n);
        return null;
      },
      /** `request(mode)`: (stat, bits), bits 0x10 for a tag's 2-byte answer. */
      request: (self, a) => {
        const mode = Number(asInt(arity('request', a, 1)[0]!, 'request'));
        const r = pcd(self).request(mode);
        return tuple([int(py(r.status)), int(r.back.length * 8)]);
      },
      anticoll: (self) => {
        const r = pcd(self).anticollision();
        return tuple([int(py(r.status)), intList(r.back)]);
      },
      PcdSelect: (self, a) => {
        const uid = bytes(arity('PcdSelect', a, 1, 2)[0]!, 'PcdSelect');
        return int(py(pcd(self).select(uid).status));
      },
      /** `SelectTagSN()`: (stat, uid) after anticollision and select. */
      SelectTagSN: (self) => {
        const [stat, uid] = selectTag(pcd(self));
        return tuple([int(stat), intList(uid)]);
      },
      auth: (self, a) => {
        const [mode, addr, key, uid] = arity('auth', a, 4);
        return int(
          py(
            pcd(self).authenticate(
              Number(asInt(mode!, 'auth')),
              Number(asInt(addr!, 'auth')),
              bytes(key!, 'auth'),
              bytes(uid!, 'auth'),
            ),
          ),
        );
      },
      stop_crypto1: (self) => (pcd(self).stopCrypto1(), null),
      /** `read(addr)`: (stat, the block's 16 bytes). */
      read: (self, a) => {
        const r = pcd(self).readBlock(Number(asInt(arity('read', a, 1)[0]!, 'read')));
        return tuple([
          int(py(r.status)),
          intList(r.status === S.STATUS_OK ? r.back.slice(0, 16) : []),
        ]);
      },
      write: (self, a) => {
        const [addr, data] = arity('write', a, 2);
        const d = bytes(data!, 'write');
        if (d.length !== 16) return int(ERR);
        return int(py(pcd(self).writeBlock(Number(asInt(addr!, 'write')), d)));
      },
      halt: (self) => (pcd(self).halt(), null),
      tohexstring: (_self, a) => {
        const v = bytes(arity('tohexstring', a, 1)[0]!, 'tohexstring');
        return `[${v.map((b) => `0x${b.toString(16).toUpperCase().padStart(2, '0')}`).join(', ')}]`;
      },
    },
    constants({
      OK,
      NOTAGERR,
      ERR,
      REQIDL: REG.REQA,
      REQALL: REG.WUPA,
      AUTHENT1A: REG.AUTH_A,
      AUTHENT1B: REG.AUTH_B,
      PICC_ANTICOLL1: REG.SEL_CL1,
    }),
  );
}

/** The Pi's RST Pin for pimylifeup's library (GPIO 25, header Pin 22). */
const PI_RFID_RST = 25;
/** SimpleMFRC522's blocks of text and its key. */
const SIMPLE_BLOCKS = [8, 9, 10];
const FACTORY_KEY = [0xff, 0xff, 0xff, 0xff, 0xff, 0xff];

/** pimylifeup's `mfrc522` for the Pi: `MFRC522()` on SPI0 CE0 and `SimpleMFRC522()`. */
function piReaderModule(host: PythonHost, rt: Runtime): PyModule {
  const newPcd = (device: number): Pcd => {
    const t = rt.now();
    host.pinMode(PI_RFID_RST, 'output', t);
    host.digitalWrite(PI_RFID_RST, true, t);
    const frame = (bytes: readonly number[]) =>
      piSpiTransfer(host, rt, device, bytes, 0, 1_000_000);
    const p = new Pcd({
      write: (reg, values) => void frame([(reg << 1) & 0x7e, ...values]),
      read: (reg) => frame([0x80 | ((reg << 1) & 0x7e), 0])[1] ?? 0,
    });
    return p;
  };
  function* ready(self: PyObject): Gen<Pcd> {
    // The first call waits out the chip's start after RST goes high, then sets it up.
    if (!self.state.initialised) {
      yield* rt.sleep(0.05);
      (self.state.pcd as Pcd).init();
      self.state.initialised = true;
    }
    return self.state.pcd as Pcd;
  }
  const uidToNum = (uid: readonly number[]) => uid.reduce((n, b) => n * 256 + b, 0);
  const MFRC522 = defineClass(
    'MFRC522',
    (a, cls) => {
      const device = Number(asInt(arg(a, 1, 'device') ?? 0n, 'MFRC522'));
      return object(cls, { pcd: newPcd(device), initialised: false });
    },
    {
      *MFRC522_Request(self, a): Gen<Value> {
        const p = yield* ready(self);
        const r = p.request(Number(asInt(arity('MFRC522_Request', a, 1)[0]!, 'MFRC522_Request')));
        return tuple([int(py(r.status)), int(r.back.length * 8)]);
      },
      *MFRC522_Anticoll(self): Gen<Value> {
        const p = yield* ready(self);
        const r = p.anticollision();
        return tuple([int(py(r.status)), intList(r.back)]);
      },
      *MFRC522_SelectTag(self, a): Gen<Value> {
        const p = yield* ready(self);
        const r = p.select(byteList(arity('MFRC522_SelectTag', a, 1)[0]!, 'MFRC522_SelectTag'));
        return int(r.status === S.STATUS_OK ? (r.back[0] ?? 0) : 0);
      },
      *MFRC522_Auth(self, a): Gen<Value> {
        const p = yield* ready(self);
        const [mode, block, key, uid] = arity('MFRC522_Auth', a, 4);
        return int(
          py(
            p.authenticate(
              Number(asInt(mode!, 'MFRC522_Auth')),
              Number(asInt(block!, 'MFRC522_Auth')),
              byteList(key!, 'MFRC522_Auth'),
              byteList(uid!, 'MFRC522_Auth'),
            ),
          ),
        );
      },
      *MFRC522_StopCrypto1(self): Gen<Value> {
        (yield* ready(self)).stopCrypto1();
        return null;
      },
      *MFRC522_Read(self, a): Gen<Value> {
        const p = yield* ready(self);
        const r = p.readBlock(Number(asInt(arity('MFRC522_Read', a, 1)[0]!, 'MFRC522_Read')));
        return r.status === S.STATUS_OK ? intList(r.back.slice(0, 16)) : null;
      },
      *MFRC522_Write(self, a): Gen<Value> {
        const p = yield* ready(self);
        const [block, data] = arity('MFRC522_Write', a, 2);
        p.writeBlock(Number(asInt(block!, 'MFRC522_Write')), byteList(data!, 'MFRC522_Write'));
        return null;
      },
      *Close_MFRC522(self): Gen<Value> {
        (yield* ready(self)).antenna(false);
        return null;
      },
    },
    constants({
      MI_OK: OK,
      MI_NOTAGERR: NOTAGERR,
      MI_ERR: ERR,
      PICC_REQIDL: REG.REQA,
      PICC_REQALL: REG.WUPA,
      PICC_AUTHENT1A: REG.AUTH_A,
      PICC_AUTHENT1B: REG.AUTH_B,
    }),
  );
  /** One try: the tag's number (its UID and BCC) and its text, or (None, None). */
  function* tryRead(self: PyObject): Gen<[number, string] | null> {
    const p = yield* ready(self);
    if (p.request(REG.REQA).status !== S.STATUS_OK) return null;
    const ac = p.anticollision();
    if (ac.status !== S.STATUS_OK) return null;
    const uid = ac.back.slice(0, 5);
    p.select(uid);
    let text = '';
    if (p.authenticate(REG.AUTH_A, 11, FACTORY_KEY, uid) === S.STATUS_OK) {
      for (const block of SIMPLE_BLOCKS) {
        const r = p.readBlock(block);
        if (r.status === S.STATUS_OK) text += String.fromCharCode(...r.back.slice(0, 16));
      }
    }
    p.stopCrypto1();
    return [uidToNum(uid), text];
  }
  function* tryWrite(self: PyObject, text: string): Gen<[number, string] | null> {
    const p = yield* ready(self);
    if (p.request(REG.REQA).status !== S.STATUS_OK) return null;
    const ac = p.anticollision();
    if (ac.status !== S.STATUS_OK) return null;
    const uid = ac.back.slice(0, 5);
    p.select(uid);
    const data = text.padEnd(SIMPLE_BLOCKS.length * 16, ' ').slice(0, SIMPLE_BLOCKS.length * 16);
    if (p.authenticate(REG.AUTH_A, 11, FACTORY_KEY, uid) === S.STATUS_OK) {
      SIMPLE_BLOCKS.forEach((block, i) =>
        p.writeBlock(
          block,
          Array.from(data.slice(i * 16, i * 16 + 16), (c) => c.charCodeAt(0) & 0xff),
        ),
      );
    }
    p.stopCrypto1();
    return [uidToNum(uid), data];
  }
  const SimpleMFRC522 = defineClass(
    'SimpleMFRC522',
    (a, cls) => (arity('SimpleMFRC522', a, 0), object(cls, { pcd: newPcd(0), initialised: false })),
    {
      /** `read()`: waits for a tag, then (id, text). */
      *read(self): Gen<Value> {
        for (;;) {
          const got = yield* tryRead(self);
          if (got) return tuple([int(got[0]), got[1]]);
          yield* rt.sleep(0.05);
        }
      },
      *read_id(self): Gen<Value> {
        for (;;) {
          const got = yield* tryRead(self);
          if (got) return int(got[0]);
          yield* rt.sleep(0.05);
        }
      },
      *read_no_block(self): Gen<Value> {
        const got = yield* tryRead(self);
        return got ? tuple([int(got[0]), got[1]]) : tuple([null, null]);
      },
      *read_id_no_block(self): Gen<Value> {
        const got = yield* tryRead(self);
        return got ? int(got[0]) : null;
      },
      /** `write(text)`: waits for a tag, writes the text over blocks 8–10, then (id, text). */
      *write(self, a): Gen<Value> {
        const v = arity('write', a, 1)[0]!;
        const text =
          typeof v === 'string'
            ? v
            : raise('TypeError', 'write needs a str', 'pyType', { operation: 'write' });
        for (;;) {
          const got = yield* tryWrite(self, text);
          if (got) return tuple([int(got[0]), got[1]]);
          yield* rt.sleep(0.05);
        }
      },
    },
  );
  return module('mfrc522', { MFRC522, SimpleMFRC522 });
}

/** The modules, by name, for `createModules`. */
export function clockGpsRfidModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  ownBus: OwnBus,
  /** The Pi-style board: pimylifeup's `mfrc522` on its own SPI0. */
  pi: boolean,
): Record<string, () => PyModule> {
  return {
    ds1307: () => rtcModule('ds1307', host, rt, ownBus),
    ds3231: () => rtcModule('ds3231', host, rt, ownBus),
    micropyGPS: () => micropyGpsModule(),
    mfrc522: () =>
      pi
        ? piReaderModule(host, rt)
        : module('mfrc522', { MFRC522: micropythonReader(host, board, rt) }),
  };
}
