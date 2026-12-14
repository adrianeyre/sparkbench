import type { DigitalBlockElement, StimulusValue } from '../model';
import { RFID_TAGS, RFID_UIDS, RTC_CELL_VOLTS, type RfidTag } from '../model';
import type { BusHub, UartPort } from './bus';
import type { LogicContext, LogicModel } from './logic';
import { calendarOf, secondsOf, type RunClock } from './run-clock';

/**
 * Time, location and ID (#241, ADR-0109): the DS1307 and DS3231 real-time
 * clocks and the RC522 RFID reader answer the board through the bus hub
 * (ADR-0063, ADR-0082) from a register map like the real chip's, so a
 * board's library (`clock-gps-rfid-libraries.ts`) talks to them byte by
 * byte, as the real Arduino and MicroPython drivers do. The NEO-6M GPS
 * module is a serial port on the hub: once a second it sends real NMEA
 * sentences to every board whose RX is on its TX.
 *
 * The clocks and the GPS start from the Run's clock (`bus.clock`): the wall
 * clock when the Run started on the page, a fixed time in tests. They then
 * count simulated time, so they keep pace with the Run's Time scale.
 */

type Stimuli = Readonly<Record<string, StimulusValue>>;
type Params = Readonly<Record<string, number>>;

const bcd = (n: number) => ((Math.floor(n / 10) % 10) << 4) | (n % 10);
const fromBcd = (b: number) => (b >> 4) * 10 + (b & 0x0f);

/** The clock chips' reset time: 1 January 2000, 00:00:00. */
export const RTC_RESET_TIME = secondsOf(2000, 1, 1);

const runClock = (bus: BusHub | null): RunClock => bus?.clock ?? { utc: 0, offset: 0 };

/** Local time (s since 1970, as if UTC) at simulated time `t`. */
const localAt = (bus: BusHub | null, t: number) => {
  const c = runClock(bus);
  return c.utc + c.offset + t;
};

/** Registers the block as an I2C device on its SDA and SCL Nets. */
function onI2c(
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
  device: {
    address(): number;
    write(bytes: readonly number[], time: number): void;
    read(count: number, time: number): number[];
  },
): void {
  if (!element || !bus) return;
  const sda = element.inputs.sda?.node;
  const scl = element.inputs.scl?.node;
  if (sda === undefined || scl === undefined) return;
  bus.addDevice({
    block: element.id,
    component: element.component ?? element.id,
    sda,
    scl,
    gnd: element.gnd,
    address: () => device.address(),
    write: (bytes, time) => device.write(bytes, time),
    read: (count, time) => device.read(count, time),
  });
}

// ---- the clock both chips keep ------------------------------------------------------------

/** A clock counting seconds (local time, s since 1970) from `base` at simulated time `since`. */
export class RtcTime {
  base = RTC_RESET_TIME;
  since = 0;
  running = false;

  now(t: number): number {
    return this.running ? this.base + Math.max(0, t - this.since) : this.base;
  }

  set(seconds: number, t: number, running = this.running): void {
    this.base = seconds;
    this.since = t;
    this.running = running;
  }
}

/** RTClib's and the chips' day of the week: 1 Monday … 7 Sunday. */
const chipWeekday = (seconds: number) => {
  const w = calendarOf(seconds).weekday;
  return w === 0 ? 7 : w;
};

/** The seven time registers (seconds … year) for a time, in BCD as both chips keep them. */
function timeRegisters(seconds: number, twelveHour: boolean, weekday: number): number[] {
  const c = calendarOf(seconds);
  let hours = bcd(c.hour);
  if (twelveHour) {
    const pm = c.hour >= 12;
    const h = c.hour % 12 === 0 ? 12 : c.hour % 12;
    hours = 0x40 | (pm ? 0x20 : 0) | bcd(h);
  }
  return [
    bcd(c.second),
    bcd(c.minute),
    hours,
    weekday,
    bcd(c.day),
    bcd(c.month),
    bcd(c.year % 100),
  ];
}

/** The hour in a written hours register (12- or 24-hour). */
function hourOf(reg: number): number {
  if ((reg & 0x40) === 0) return fromBcd(reg & 0x3f);
  const h = fromBcd(reg & 0x1f) % 12;
  return (reg & 0x20) !== 0 ? h + 12 : h;
}

/** Seconds since 1970 for the seven time registers (BCD; century bit for the DS3231). */
function timeFromRegisters(r: readonly number[], century: boolean): number {
  const year = 2000 + (century ? 100 : 0) + fromBcd(r[6]! & 0xff);
  return secondsOf(
    year,
    Math.max(1, fromBcd(r[5]! & 0x1f)),
    Math.max(1, fromBcd(r[4]! & 0x3f)),
    hourOf(r[2]!),
    fromBcd(r[1]! & 0x7f),
    fromBcd(r[0]! & 0x7f),
  );
}

/**
 * The common part of both clocks: the time, its registers, the weekday
 * register (which the chips count but never check) and power-up with or
 * without the coin cell.
 */
class ClockCore {
  readonly time = new RtcTime();
  twelveHour = false;
  /** The weekday register minus the real weekday, as the Program last set it. */
  weekdayShift = 0;
  /** Powered at least once in this Run. */
  everPowered = false;

  constructor(
    private readonly bus: BusHub | null,
    private readonly params: Params,
  ) {}

  hasCell(): boolean {
    return (this.params.cell ?? 1) !== 0;
  }

  /** Power arrived at `t`; true when the time was lost (no cell to keep it). */
  powerUp(t: number): boolean {
    const first = !this.everPowered;
    this.everPowered = true;
    if (this.hasCell()) {
      // The cell kept the time from before the Run: it is the Run's clock.
      if (first) this.time.set(localAt(this.bus, t), t, true);
      return false;
    }
    this.time.set(RTC_RESET_TIME, t, false);
    this.twelveHour = false;
    this.weekdayShift = 0;
    return true;
  }

  weekday(t: number): number {
    return ((((chipWeekday(this.time.now(t)) - 1 + this.weekdayShift) % 7) + 7) % 7) + 1;
  }

  registers(t: number): number[] {
    return timeRegisters(this.time.now(t), this.twelveHour, this.weekday(t));
  }

  /** Writes registers `from` … into the seven time registers at `t`. */
  writeTime(regs: number[], written: ReadonlySet<number>, t: number, century: boolean): void {
    const fraction = this.time.now(t) % 1;
    const seconds = timeFromRegisters(regs, century);
    if (written.has(2)) this.twelveHour = (regs[2]! & 0x40) !== 0;
    // Writing the seconds resets the chip's divider: the next second is a whole one away.
    this.time.set(written.has(0) ? seconds : seconds + fraction, t);
    if (written.has(3)) this.weekdayShift = (regs[3]! & 0x07) - chipWeekday(seconds);
  }

  /** The supply across the chip now (V). */
  supply(element: DigitalBlockElement | undefined): number {
    if (!element || !this.bus) return 0;
    return this.bus.voltage(element.vcc) - this.bus.voltage(element.gnd);
  }
}

/**
 * A square wave's level at `t` for a clock running at `rate` Hz, in step
 * with the clock's seconds: HIGH for the first half of each period. Also
 * when the next edge is.
 */
function squareWave(clock: RtcTime, t: number, rate: number): { high: boolean; next: number } {
  const half = 0.5 / rate;
  const phase = clock.now(t) - Math.floor(clock.now(t));
  const k = Math.floor(phase / half + 1e-9);
  return { high: k % 2 === 0, next: t + (k + 1) * half - phase };
}

// ---- DS1307 ---------------------------------------------------------------------------------

/** DS1307 registers and bits. */
export const DS1307 = {
  CONTROL: 0x07,
  /** Clock halt: the oscillator is stopped (seconds register bit 7). */
  CH: 0x80,
  OUT: 0x80,
  SQWE: 0x10,
  RAM: 0x08,
  SIZE: 0x40,
  /** Square-wave rates by RS1:RS0 (Hz). */
  RATES: [1, 4096, 8192, 32768],
} as const;

/**
 * A DS1307 on I2C at 0x68 (#241): seven BCD time registers (with the clock
 * halt bit), the control register and 56 bytes of RAM, the pointer stepping
 * on and wrapping at 0x3F. With its coin cell the time is the Run's clock
 * from the start and survives power cuts; without it every power-up starts
 * at 1 January 2000 with the clock halted. With the cell fitted, it answers
 * only while VCC is above 1.25 × the cell's 3 V: below that it is on its
 * battery, as on a 3.3 V board.
 */
export function ds1307Clock(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const core = new ClockCore(bus, params);
  const ram = new Uint8Array(DS1307.SIZE);
  let control = 0;
  let pointer = 0;
  let ctxRef: LogicContext | null = null;
  let generation = 0;

  const onBattery = () => core.hasCell() && core.supply(element) < 1.25 * RTC_CELL_VOLTS;

  const readReg = (reg: number, t: number) => {
    if (reg < 7) {
      const regs = core.registers(t);
      if (reg === 0 && !core.time.running) return regs[0]! | DS1307.CH;
      return regs[reg]!;
    }
    if (reg === DS1307.CONTROL) return control;
    return ram[reg]!;
  };

  /** Drives SQW as the control register says, and wakes for its next edge. */
  const driveSqw = (ctx: LogicContext) => {
    generation++;
    if ((control & DS1307.SQWE) === 0 || !core.time.running) {
      ctx.drive('sqw', (control & DS1307.OUT) !== 0);
      return;
    }
    const wave = squareWave(core.time, ctx.time, DS1307.RATES[control & 0x03]!);
    ctx.drive('sqw', wave.high);
    ctx.wake(wave.next, `sqw:${generation}`);
  };

  onI2c(element, bus, {
    address: () => (onBattery() ? -1 : (params.address ?? 0x68)),
    write(bytes, time) {
      if (bytes.length === 0) return;
      pointer = bytes[0]! % DS1307.SIZE;
      const regs = core.registers(time);
      let halted = !core.time.running;
      const written = new Set<number>();
      for (const b of bytes.slice(1)) {
        if (pointer < 7) {
          regs[pointer] = b & 0xff;
          written.add(pointer);
          if (pointer === 0) halted = (b & DS1307.CH) !== 0;
        } else if (pointer === DS1307.CONTROL) control = b & 0x93;
        else ram[pointer] = b & 0xff;
        pointer = (pointer + 1) % DS1307.SIZE;
      }
      if (written.size > 0) {
        core.writeTime(regs, written, time, false);
        core.time.running = !halted;
      }
      if (ctxRef) driveSqw(ctxRef);
    },
    read(count, time) {
      const out: number[] = [];
      for (let i = 0; i < count; i++) {
        out.push(readReg(pointer, time));
        pointer = (pointer + 1) % DS1307.SIZE;
      }
      return out;
    },
  });

  return {
    update(ctx, cause) {
      ctxRef = ctx;
      if (cause.type === 'power') {
        if (core.powerUp(ctx.time)) {
          ram.fill(0);
          control = 0x03;
        }
        pointer = 0;
        driveSqw(ctx);
      } else if (cause.type === 'wake' && cause.tag === `sqw:${generation}`) driveSqw(ctx);
    },
    report(time) {
      return {
        address: params.address ?? 0x68,
        running: core.time.running,
        seconds: core.time.now(time),
        battery: onBattery(),
      };
    },
  };
}

// ---- DS3231 ---------------------------------------------------------------------------------

/** DS3231 registers and bits. */
export const DS3231 = {
  ALARM1: 0x07,
  ALARM2: 0x0b,
  CONTROL: 0x0e,
  STATUS: 0x0f,
  AGING: 0x10,
  TEMP_MSB: 0x11,
  TEMP_LSB: 0x12,
  SIZE: 0x13,
  CENTURY: 0x80,
  // Control.
  EOSC: 0x80,
  INTCN: 0x04,
  A2IE: 0x02,
  A1IE: 0x01,
  // Status.
  OSF: 0x80,
  EN32KHZ: 0x08,
  A2F: 0x02,
  A1F: 0x01,
  /** Square-wave rates by RS2:RS1 (Hz). */
  RATES: [1, 1024, 4096, 8192],
} as const;

/**
 * Whether an alarm's registers match the time now (`second` …; DS3231
 * datasheet table 2): each register's bit 7 masks it out, and bit 6 of the
 * day register picks the day of the week over the date.
 */
function alarmMatches(
  regs: ArrayLike<number>,
  at: number,
  withSeconds: boolean,
  now: readonly number[],
  weekday: number,
): boolean {
  const fields = withSeconds ? 4 : 3;
  const timeRegs = withSeconds ? [0, 1, 2] : [1, 2];
  for (let i = 0; i < fields - 1; i++) {
    const reg = regs[at + i]!;
    if (reg & 0x80) continue;
    const which = timeRegs[i]!;
    if (which === 2) {
      if (hourOf(reg & 0x7f) !== hourOf(now[2]!)) return false;
    } else if ((reg & 0x7f) !== now[which]) return false;
  }
  const day = regs[at + fields - 1]!;
  if (day & 0x80) return true;
  if (day & 0x40) return (day & 0x0f) === weekday;
  return (day & 0x3f) === now[4];
}

/**
 * A DS3231 on I2C at 0x68 (#241): as the DS1307's time registers (with the
 * century bit), two alarms, the control and status registers, the aging
 * offset and the temperature (from its Stimulus, in quarter degrees). Its
 * INT/SQW Pin is an active-low alarm interrupt while INTCN is set, else a
 * square wave. The 32K Pin's 32.768 kHz wave is not drawn edge by edge.
 */
export function ds3231Clock(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const core = new ClockCore(bus, params);
  const regs = new Uint8Array(DS3231.SIZE);
  let stimuli: Stimuli = element?.stimuli ?? {};
  let pointer = 0;
  let century = false;
  let ctxRef: LogicContext | null = null;
  let generation = 0;
  /** The last whole second the alarms were checked at. */
  let checked = -Infinity;

  const temperature = () => {
    const t = stimuli.temperature;
    return Math.max(-128, Math.min(127.75, Math.round((typeof t === 'number' ? t : 21) * 4) / 4));
  };

  /** Sets the alarm flags for every whole second from the last check to `t`. */
  const checkAlarms = (t: number) => {
    const now = Math.floor(core.time.now(t));
    if (!core.time.running) {
      checked = now;
      return;
    }
    // A long gap (a Run paused, a Program that never reads) only needs the last minute's seconds.
    for (let s = Math.max(checked + 1, now - 60); s <= now; s++) {
      const r = timeRegisters(s, false, 0);
      const weekday = chipWeekday(s);
      const shifted = ((((weekday - 1 + core.weekdayShift) % 7) + 7) % 7) + 1;
      if (alarmMatches(regs, DS3231.ALARM1, true, r, shifted)) regs[DS3231.STATUS]! |= DS3231.A1F;
      if (r[0] === 0 && alarmMatches(regs, DS3231.ALARM2, false, r, shifted))
        regs[DS3231.STATUS]! |= DS3231.A2F;
    }
    checked = now;
  };

  const drive = (ctx: LogicContext) => {
    generation++;
    checkAlarms(ctx.time);
    const control = regs[DS3231.CONTROL]!;
    const status = regs[DS3231.STATUS]!;
    if ((control & DS3231.INTCN) === 0 && core.time.running) {
      const wave = squareWave(core.time, ctx.time, DS3231.RATES[(control >> 3) & 0x03]!);
      ctx.drive('sqw', wave.high);
      ctx.wake(wave.next, `tick:${generation}`);
      return;
    }
    const firing =
      (control & DS3231.A1IE && status & DS3231.A1F) ||
      (control & DS3231.A2IE && status & DS3231.A2F);
    ctx.drive('sqw', !firing);
    // Look again at the next whole second, for the alarms.
    if (core.time.running) {
      const now = core.time.now(ctx.time);
      ctx.wake(ctx.time + (Math.floor(now) + 1 - now), `tick:${generation}`);
    }
  };

  const readReg = (reg: number, t: number) => {
    if (reg < 7) {
      const r = core.registers(t);
      if (reg === 5 && century) return r[5]! | DS3231.CENTURY;
      return r[reg]!;
    }
    if (reg === DS3231.STATUS) {
      checkAlarms(t);
      return regs[reg]!;
    }
    if (reg === DS3231.TEMP_MSB) return Math.floor(temperature()) & 0xff;
    if (reg === DS3231.TEMP_LSB) return ((temperature() - Math.floor(temperature())) * 4) << 6;
    return regs[reg]!;
  };

  onI2c(element, bus, {
    address: () => params.address ?? 0x68,
    write(bytes, time) {
      if (bytes.length === 0) return;
      checkAlarms(time);
      pointer = bytes[0]! % DS3231.SIZE;
      const time7 = core.registers(time);
      const written = new Set<number>();
      for (const b of bytes.slice(1)) {
        if (pointer < 7) {
          time7[pointer] = b & 0xff;
          written.add(pointer);
          if (pointer === 5) century = (b & DS3231.CENTURY) !== 0;
        } else if (pointer === DS3231.STATUS) {
          // OSF and the alarm flags can only be cleared; EN32kHz is read-write; BSY is read-only.
          const keep = regs[pointer]! & (b | ~(DS3231.OSF | DS3231.A1F | DS3231.A2F));
          regs[pointer] = (keep & ~DS3231.EN32KHZ) | (b & DS3231.EN32KHZ);
        } else if (pointer < DS3231.TEMP_MSB) regs[pointer] = b & 0xff;
        pointer = (pointer + 1) % DS3231.SIZE;
      }
      if (written.size > 0) {
        core.writeTime(time7, written, time, century);
        checked = Math.floor(core.time.now(time));
      }
      if (ctxRef) drive(ctxRef);
    },
    read(count, time) {
      const out: number[] = [];
      for (let i = 0; i < count; i++) {
        out.push(readReg(pointer, time));
        pointer = (pointer + 1) % DS3231.SIZE;
      }
      return out;
    },
  });

  return {
    update(ctx, cause) {
      ctxRef = ctx;
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        const first = !core.everPowered;
        const lost = core.powerUp(ctx.time);
        if (first || lost) {
          regs.fill(0);
          regs[DS3231.CONTROL] = 0x1c;
          // OSF says the oscillator stopped: the time is not to be trusted.
          regs[DS3231.STATUS] = lost ? DS3231.OSF | DS3231.EN32KHZ : DS3231.EN32KHZ;
        }
        if (lost) {
          // The oscillator starts with the power.
          core.time.running = true;
          century = false;
        }
        checked = Math.floor(core.time.now(ctx.time));
        pointer = 0;
        drive(ctx);
      } else if (cause.type === 'wake' && cause.tag === `tick:${generation}`) drive(ctx);
    },
    report(time) {
      return {
        address: params.address ?? 0x68,
        running: core.time.running,
        seconds: core.time.now(time),
        temperature: temperature(),
      };
    },
  };
}

// ---- GPS ------------------------------------------------------------------------------------

/** The NMEA checksum: the XOR of every character between `$` and `*`, as two hex digits. */
export function nmeaChecksum(body: string): string {
  let x = 0;
  for (let i = 0; i < body.length; i++) x ^= body.charCodeAt(i);
  return x.toString(16).toUpperCase().padStart(2, '0');
}

/** A whole sentence: `$`, the body, `*`, its checksum and CR LF. */
export const nmeaSentence = (body: string) => `$${body}*${nmeaChecksum(body)}\r\n`;

const two = (n: number) => String(n).padStart(2, '0');

/** Degrees as NMEA's `ddmm.mmmmm` (latitude, 2 degree digits) or `dddmm.mmmmm` (longitude). */
export function nmeaAngle(degrees: number, digits: 2 | 3): string {
  const a = Math.abs(degrees);
  let d = Math.floor(a);
  let minutes = Number(((a - d) * 60).toFixed(5));
  if (minutes >= 60) {
    d += 1;
    minutes = 0;
  }
  return `${String(d).padStart(digits, '0')}${minutes.toFixed(5).padStart(8, '0')}`;
}

/** What the GPS module knows when it sends: where it is and what it can see. */
export interface GpsState {
  /** UTC, s since 1970. */
  readonly utc: number;
  readonly latitude: number;
  readonly longitude: number;
  readonly satellites: number;
  readonly fix: boolean;
}

/** The fewest satellites a fix needs (four for height, but three give a position). */
export const GPS_MIN_SATELLITES = 3;

/** The module's height above sea level (m) and the geoid separation it reports. */
const ALTITUDE = 35.0;
const GEOID = 45.9;

/** Each satellite's number, elevation, azimuth and signal strength, made up the same way each Run. */
function satellite(i: number): { prn: number; elevation: number; azimuth: number; snr: number } {
  const prns = [2, 5, 7, 9, 13, 15, 18, 20, 21, 25, 29, 30];
  return {
    prn: prns[i % prns.length]!,
    elevation: 15 + ((i * 23) % 70),
    azimuth: (i * 137 + 40) % 360,
    snr: 28 + ((i * 7) % 20),
  };
}

/**
 * One second's sentences from a NEO-6M as it leaves the factory: RMC, VTG,
 * GGA, GSA, GSV (one for each four satellites in view) and GLL. With no fix
 * (the fix Stimulus off, or fewer than three satellites), the position fields
 * are empty and the status says so; the time is there from the satellites.
 */
export function gpsSentences(s: GpsState): string {
  const c = calendarOf(s.utc);
  const time = `${two(c.hour)}${two(c.minute)}${two(c.second)}.00`;
  const date = `${two(c.day)}${two(c.month)}${two(c.year % 100)}`;
  const inView = Math.max(0, Math.min(12, Math.round(s.satellites)));
  const fixed = s.fix && inView >= GPS_MIN_SATELLITES;
  const used = fixed ? inView : 0;
  const lat = fixed ? `${nmeaAngle(s.latitude, 2)},${s.latitude < 0 ? 'S' : 'N'}` : ',';
  const lon = fixed ? `${nmeaAngle(s.longitude, 3)},${s.longitude < 0 ? 'W' : 'E'}` : ',';
  // Fewer satellites spread over the sky give a worse fix (horizontal dilution of precision).
  const hdop = fixed ? (Math.max(0.8, 6 / used) + 0.01).toFixed(2) : '99.99';
  const pdop = fixed ? (Number(hdop) * 1.6).toFixed(2) : '99.99';
  const vdop = fixed ? (Number(hdop) * 1.3).toFixed(2) : '99.99';
  const out: string[] = [];
  out.push(
    fixed
      ? `GPRMC,${time},A,${lat},${lon},0.012,,${date},,,A`
      : `GPRMC,${time},V,,,,,,,${date},,,N`,
  );
  out.push(fixed ? 'GPVTG,,T,,M,0.012,N,0.022,K,A' : 'GPVTG,,,,,,,,,N');
  out.push(
    fixed
      ? `GPGGA,${time},${lat},${lon},1,${two(used)},${hdop},${ALTITUDE.toFixed(1)},M,${GEOID.toFixed(1)},M,,`
      : `GPGGA,${time},,,,,0,00,99.99,,,,,,`,
  );
  const prns = Array.from({ length: 12 }, (_, i) => (i < used ? two(satellite(i).prn) : '')).join(
    ',',
  );
  out.push(`GPGSA,A,${fixed ? 3 : 1},${prns},${pdop},${hdop},${vdop}`);
  const pages = Math.max(1, Math.ceil(inView / 4));
  for (let p = 0; p < pages; p++) {
    const sats = Array.from({ length: Math.min(4, inView - p * 4) }, (_, k) => {
      const v = satellite(p * 4 + k);
      return `${two(v.prn)},${two(v.elevation)},${String(v.azimuth).padStart(3, '0')},${fixed ? two(v.snr) : ''}`;
    });
    out.push(`GPGSV,${pages},${p + 1},${two(inView)}${sats.map((x) => `,${x}`).join('')}`);
  }
  out.push(fixed ? `GPGLL,${lat},${lon},${time},A,A` : `GPGLL,,,,,${time},V,N`);
  return out.map(nmeaSentence).join('');
}

const stimulusNumber = (stimuli: Stimuli, name: string, fallback: number) => {
  const v = stimuli[name];
  return typeof v === 'number' ? v : fallback;
};

/**
 * A NEO-6M GPS module on a serial line (#241): a port on the bus hub whose TX
 * is the module's TX Net. From power-up it sends its sentences at every whole
 * second of UTC, at 9600 baud, to every board whose RX is on its TX (the bus
 * checks the ground, baud rate and level, ADR-0063). Bytes sent to its RX are
 * taken and ignored, as the module ignores what it doesn't understand.
 */
/** Characters the GPS hands its UART at a time. */
const GPS_CHUNK = 16;

export function gpsModule(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let powered = false;
  let sent = 0;
  let pending = '';
  const baud = params.baud ?? 9600;
  const tx = element?.inputs.tx?.node;
  const rx = element?.inputs.rx?.node;
  let port: UartPort | null = null;
  if (element && bus && tx !== undefined && rx !== undefined) {
    port = {
      block: element.id,
      component: element.component ?? element.id,
      port: 0,
      tx,
      rx,
      gnd: element.gnd,
      highAt: 3.3 * 0.7,
      baud: () => (powered ? baud : null),
      rxDamaged: () => false,
      receive: () => undefined,
    };
    bus.addPort(port);
  }
  const utcAt = (t: number) => runClock(bus).utc + t;
  const state = (t: number): GpsState => ({
    utc: Math.floor(utcAt(t) + 1e-9),
    latitude: stimulusNumber(stimuli, 'latitude', 51.5007),
    longitude: stimulusNumber(stimuli, 'longitude', -0.1246),
    satellites: stimulusNumber(stimuli, 'satellites', 8),
    fix: stimuli.fix === true,
  });
  /** Wakes at the next whole second of UTC after `t`. */
  const nextSecond = (ctx: LogicContext) => {
    const u = utcAt(ctx.time);
    ctx.wake(ctx.time + (Math.floor(u + 1e-9) + 1 - u), 'nmea');
  };

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        powered = true;
        pending = '';
        // TX idles HIGH.
        ctx.drive('txLine', true);
        nextSecond(ctx);
        return;
      }
      if (cause.type === 'wake' && cause.tag === 'nmea') {
        pending = gpsSentences(state(ctx.time));
        sent++;
        nextSecond(ctx);
      }
      // The second's sentences go out a few characters at a time, as they leave the
      // UART, so a board's 64-byte receive buffer only holds what has arrived.
      if (cause.type === 'wake' && (cause.tag === 'nmea' || cause.tag === 'nmeaChunk')) {
        const chunk = pending.slice(0, GPS_CHUNK);
        pending = pending.slice(GPS_CHUNK);
        if (port && bus && chunk !== '') bus.send(port, chunk, ctx.time);
        // A Python board takes the message instead (a C board has it from the bus).
        if (chunk !== '') ctx.serialSend?.('gps', chunk, baud, ctx.time, true);
        if (pending !== '') ctx.wake(ctx.time + (GPS_CHUNK * 10) / baud, 'nmeaChunk');
      }
    },
    report(time) {
      const s = state(time);
      return {
        fix: s.fix && s.satellites >= GPS_MIN_SATELLITES,
        satellites: s.satellites,
        sentences: sent,
      };
    },
  };
}

// ---- RC522 ----------------------------------------------------------------------------------

/** MFRC522 registers, commands and bits. */
export const MFRC522 = {
  CommandReg: 0x01,
  ComIEnReg: 0x02,
  DivIEnReg: 0x03,
  ComIrqReg: 0x04,
  DivIrqReg: 0x05,
  ErrorReg: 0x06,
  Status1Reg: 0x07,
  Status2Reg: 0x08,
  FIFODataReg: 0x09,
  FIFOLevelReg: 0x0a,
  ControlReg: 0x0c,
  BitFramingReg: 0x0d,
  CollReg: 0x0e,
  ModeReg: 0x11,
  TxModeReg: 0x12,
  RxModeReg: 0x13,
  TxControlReg: 0x14,
  TxASKReg: 0x15,
  CRCResultRegH: 0x21,
  CRCResultRegL: 0x22,
  ModWidthReg: 0x24,
  TModeReg: 0x2a,
  TPrescalerReg: 0x2b,
  TReloadRegH: 0x2c,
  TReloadRegL: 0x2d,
  VersionReg: 0x37,
  // Commands.
  Idle: 0x00,
  CalcCRC: 0x03,
  Transceive: 0x0c,
  MFAuthent: 0x0e,
  SoftReset: 0x0f,
  // ComIrqReg bits.
  TxIRq: 0x40,
  RxIRq: 0x20,
  IdleIRq: 0x10,
  ErrIRq: 0x02,
  TimerIRq: 0x01,
  // DivIrqReg.
  CRCIRq: 0x04,
  // Status2Reg.
  MFCrypto1On: 0x08,
  /** VersionReg of a chip with version 2.0 firmware. */
  version: 0x92,
  // PICC commands.
  REQA: 0x26,
  WUPA: 0x52,
  SEL_CL1: 0x93,
  HLTA: 0x50,
  AUTH_A: 0x60,
  AUTH_B: 0x61,
  READ: 0x30,
  WRITE: 0xa0,
  ACK: 0x0a,
  NAK: 0x04,
} as const;

/** ISO/IEC 14443-3 type A's CRC (CRC_A): initial value 0x6363, LSB first. */
export function crcA(bytes: ArrayLike<number>): [number, number] {
  let crc = 0x6363;
  for (let i = 0; i < bytes.length; i++) {
    let b = (bytes[i]! ^ crc) & 0xff;
    b = (b ^ (b << 4)) & 0xff;
    crc = ((crc >> 8) ^ (b << 8) ^ (b << 3) ^ (b >> 4)) & 0xffff;
  }
  return [crc & 0xff, crc >> 8];
}

const crcOk = (frame: readonly number[]) => {
  if (frame.length < 3) return false;
  const [lo, hi] = crcA(frame.slice(0, -2));
  return frame.at(-2) === lo && frame.at(-1) === hi;
};

/** A MIFARE Classic 1K tag's memory: 64 blocks of 16 bytes, as it leaves the factory. */
export function mifareMemory(uid: readonly number[]): Uint8Array {
  const m = new Uint8Array(1024);
  const bcc = uid.reduce((x, b) => x ^ b, 0);
  // Block 0: UID, BCC, SAK, ATQA and the maker's bytes.
  m.set([...uid, bcc, 0x08, 0x04, 0x00, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69], 0);
  for (let sector = 0; sector < 16; sector++) {
    const trailer = (sector * 4 + 3) * 16;
    // Key A, the transport access bits and key B: every key FF FF FF FF FF FF.
    m.set([0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x07, 0x80, 0x69], trailer);
    m.set([0xff, 0xff, 0xff, 0xff, 0xff, 0xff], trailer + 10);
  }
  return m;
}

/** A tag held to the reader, and what state ISO 14443 has it in. */
interface Tag {
  readonly id: Exclude<RfidTag, 'none'>;
  readonly uid: readonly number[];
  readonly memory: Uint8Array;
  state: 'idle' | 'ready' | 'active' | 'halt';
  /** The sector authenticated in, or null. */
  sector: number | null;
  /** A WRITE's block, waiting for its 16 bytes. */
  writing: number | null;
}

/**
 * An RC522 on SPI (#241): the MFRC522's registers, FIFO, CRC coprocessor and
 * timer as far as the MFRC522 libraries use them, and the MIFARE Classic 1K
 * tag the Stimulus holds to it, which answers REQA, WUPA, anticollision,
 * SELECT, authentication, READ, WRITE and HALT as ISO/IEC 14443 says. Each
 * tag keeps what Programs write to it for the rest of the Run. Encryption
 * after authentication (Crypto1) is not simulated: the bytes go in clear.
 * An SPI transaction is an address byte (bit 7 set to read), then data.
 */
export function rc522Reader(
  _params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  const regs = new Uint8Array(64);
  let fifo: number[] = [];
  let inReset = false;
  /** Every tag's memory for the Run, by tag. */
  const tags = new Map<string, Tag>();
  let held: Tag | null = null;
  let heldId = 'none';
  let transactions = 0;

  const softReset = () => {
    regs.fill(0);
    regs[MFRC522.CommandReg] = 0x20;
    regs[MFRC522.ComIEnReg] = 0x80;
    regs[MFRC522.ComIrqReg] = 0x14;
    regs[MFRC522.FIFOLevelReg] = 0;
    regs[MFRC522.ControlReg] = 0x10;
    regs[MFRC522.ModeReg] = 0x3f;
    regs[MFRC522.TxControlReg] = 0x80;
    regs[MFRC522.VersionReg] = MFRC522.version;
    fifo = [];
    if (held) {
      held.state = 'idle';
      held.sector = null;
      held.writing = null;
    }
  };
  softReset();

  const antennaOn = () => (regs[MFRC522.TxControlReg]! & 0x03) !== 0;

  /** The tag the Stimulus holds to the reader now (a new one starts idle). */
  const tagNow = (): Tag | null => {
    const v = stimuli.tag;
    const id = RFID_TAGS[typeof v === 'number' ? v : 0] ?? 'none';
    if (id !== heldId) {
      heldId = id;
      if (id === 'none') held = null;
      else {
        let tag = tags.get(id);
        if (!tag) {
          const uid = RFID_UIDS[id];
          tag = { id, uid, memory: mifareMemory(uid), state: 'idle', sector: null, writing: null };
          tags.set(id, tag);
        }
        tag.state = 'idle';
        tag.sector = null;
        tag.writing = null;
        held = tag;
      }
    }
    return antennaOn() ? held : null;
  };

  const withCrc = (bytes: readonly number[]) => [...bytes, ...crcA(bytes)];
  const sectorOf = (block: number) => Math.floor(block / 4);

  /** The tag's answer to a frame (`bits` valid in its last byte), or null for none. */
  const answer = (
    frame: readonly number[],
    bits: number,
  ): { bytes: number[]; bits: number } | null => {
    const tag = tagNow();
    if (!tag || frame.length === 0) return null;
    const cmd = frame[0]!;
    const short = frame.length === 1 && bits === 7;
    if (short && (cmd === MFRC522.REQA || cmd === MFRC522.WUPA)) {
      if (tag.state === 'idle' || (cmd === MFRC522.WUPA && tag.state === 'halt')) {
        tag.state = 'ready';
        return { bytes: [0x04, 0x00], bits: 0 };
      }
      // Anything unexpected sends a ready or active tag back to idle (ISO/IEC 14443-3).
      if (tag.state !== 'halt') tag.state = 'idle';
      return null;
    }
    if (tag.writing !== null) {
      const block = tag.writing;
      tag.writing = null;
      if (frame.length !== 18 || !crcOk(frame)) return { bytes: [MFRC522.NAK], bits: 4 };
      tag.memory.set(frame.slice(0, 16), block * 16);
      return { bytes: [MFRC522.ACK], bits: 4 };
    }
    if (cmd === MFRC522.SEL_CL1 && tag.state === 'ready') {
      const nvb = frame[1] ?? 0;
      const bcc = tag.uid.reduce((x, b) => x ^ b, 0);
      const uid5 = [...tag.uid, bcc];
      if (nvb === 0x70) {
        if (!crcOk(frame) || frame.slice(2, 7).some((b, i) => b !== uid5[i])) return null;
        tag.state = 'active';
        return { bytes: withCrc([0x08]), bits: 0 };
      }
      // Anticollision: the UID bytes the reader doesn't know yet.
      const known = Math.max(0, (nvb >> 4) - 2);
      return { bytes: uid5.slice(known), bits: 0 };
    }
    if (tag.state !== 'active') {
      if (tag.state === 'ready') tag.state = 'idle';
      return null;
    }
    if (!crcOk(frame)) return null;
    if (cmd === MFRC522.HLTA) {
      tag.state = 'halt';
      tag.sector = null;
      return null;
    }
    const block = frame[1] ?? 0;
    if (cmd === MFRC522.READ && frame.length === 4 && block < 64) {
      if (tag.sector !== sectorOf(block)) {
        tag.state = 'idle';
        return { bytes: [MFRC522.NAK], bits: 4 };
      }
      const data = Array.from(tag.memory.slice(block * 16, block * 16 + 16));
      // Key A never reads back: a sector trailer shows zeros there.
      if (block % 4 === 3) data.fill(0, 0, 6);
      return { bytes: withCrc(data), bits: 0 };
    }
    if (cmd === MFRC522.WRITE && frame.length === 4 && block < 64) {
      // Block 0 is the maker's, and can't be written.
      if (tag.sector !== sectorOf(block) || block === 0) {
        tag.state = 'idle';
        return { bytes: [MFRC522.NAK], bits: 4 };
      }
      tag.writing = block;
      return { bytes: [MFRC522.ACK], bits: 4 };
    }
    tag.state = 'idle';
    return null;
  };

  const transceive = () => {
    const bits = regs[MFRC522.BitFramingReg]! & 0x07;
    const frame = fifo;
    fifo = [];
    const reply = answer(frame, bits === 0 ? 8 : bits);
    if (reply === null) {
      // Nothing answers: the timer runs out.
      regs[MFRC522.ComIrqReg]! |= MFRC522.TxIRq | MFRC522.TimerIRq;
      return;
    }
    fifo = reply.bytes.slice(0, 64);
    regs[MFRC522.ControlReg] = (regs[MFRC522.ControlReg]! & ~0x07) | (reply.bits & 0x07);
    regs[MFRC522.ComIrqReg]! |= MFRC522.TxIRq | MFRC522.RxIRq | MFRC522.IdleIRq;
  };

  const authenticate = () => {
    const [cmd, block, ...rest] = fifo;
    fifo = [];
    const tag = tagNow();
    const key = rest.slice(0, 6);
    const uid = rest.slice(6, 10);
    regs[MFRC522.CommandReg] = MFRC522.Idle;
    if (
      !tag ||
      tag.state !== 'active' ||
      block === undefined ||
      block > 63 ||
      uid.some((b, i) => b !== tag.uid[i])
    ) {
      regs[MFRC522.ComIrqReg]! |= MFRC522.TimerIRq;
      return;
    }
    const trailer = (sectorOf(block) * 4 + 3) * 16;
    const stored = tag.memory.slice(trailer + (cmd === MFRC522.AUTH_B ? 10 : 0)).slice(0, 6);
    if (key.length !== 6 || key.some((b, i) => b !== stored[i])) {
      tag.state = 'idle';
      tag.sector = null;
      regs[MFRC522.ComIrqReg]! |= MFRC522.TimerIRq;
      return;
    }
    tag.sector = sectorOf(block);
    regs[MFRC522.Status2Reg]! |= MFRC522.MFCrypto1On;
    regs[MFRC522.ComIrqReg]! |= MFRC522.IdleIRq;
  };

  const command = (value: number) => {
    const cmd = value & 0x0f;
    regs[MFRC522.CommandReg] = value & 0x3f;
    if (cmd === MFRC522.SoftReset) {
      softReset();
      return;
    }
    if (cmd === MFRC522.CalcCRC) {
      const [lo, hi] = crcA(fifo);
      regs[MFRC522.CRCResultRegL] = lo;
      regs[MFRC522.CRCResultRegH] = hi;
      regs[MFRC522.DivIrqReg]! |= MFRC522.CRCIRq;
    } else if (cmd === MFRC522.MFAuthent) authenticate();
    else if (cmd === MFRC522.Idle) regs[MFRC522.ComIrqReg]! |= 0;
  };

  const writeReg = (reg: number, value: number) => {
    const v = value & 0xff;
    switch (reg) {
      case MFRC522.CommandReg:
        command(v);
        return;
      case MFRC522.ComIrqReg:
      case MFRC522.DivIrqReg:
        // Bit 7 says whether the bits marked set or clear.
        if (v & 0x80) regs[reg]! |= v & 0x7f;
        else regs[reg]! &= ~(v & 0x7f);
        return;
      case MFRC522.FIFODataReg:
        if (fifo.length < 64) fifo.push(v);
        else regs[MFRC522.ErrorReg]! |= 0x10;
        return;
      case MFRC522.FIFOLevelReg:
        if (v & 0x80) {
          fifo = [];
          regs[MFRC522.ErrorReg]! &= ~0x10;
        }
        return;
      case MFRC522.BitFramingReg:
        regs[reg] = v & 0x7f;
        if (v & 0x80 && (regs[MFRC522.CommandReg]! & 0x0f) === MFRC522.Transceive) transceive();
        return;
      case MFRC522.VersionReg:
      case MFRC522.Status1Reg:
      case MFRC522.ErrorReg:
        return;
      case MFRC522.TxControlReg: {
        const wasOn = antennaOn();
        regs[reg] = v;
        // The field going off resets any tag in it.
        if (wasOn && !antennaOn() && held) {
          held.state = 'idle';
          held.sector = null;
        }
        return;
      }
      default:
        regs[reg] = v;
    }
  };

  const readReg = (reg: number): number => {
    switch (reg) {
      case MFRC522.FIFODataReg:
        return fifo.shift() ?? 0;
      case MFRC522.FIFOLevelReg:
        return fifo.length;
      default:
        return regs[reg] ?? 0;
    }
  };

  const sck = element?.inputs.sck?.node;
  const mosi = element?.inputs.mosi?.node;
  const miso = element?.inputs.miso?.node;
  const cs = element?.inputs.cs?.node;
  if (element && bus && sck !== undefined && mosi !== undefined) {
    bus.addSpiDevice({
      block: element.id,
      component: element.component ?? element.id,
      sck,
      mosi,
      ...(miso !== undefined && { miso }),
      ...(cs !== undefined && { cs }),
      gnd: element.gnd,
      modes: [0],
      transfer(bytes) {
        const n = bytes.length;
        const reply = Array.from({ length: n }, () => 0);
        if (inReset || n === 0) return reply;
        transactions++;
        const first = bytes[0]!;
        if (first & 0x80) {
          // A read: each byte sent names the next register; the last is 0.
          for (let i = 1; i < n; i++) reply[i] = readReg((bytes[i - 1]! >> 1) & 0x3f);
        } else {
          const reg = (first >> 1) & 0x3f;
          for (let i = 1; i < n; i++) writeReg(reg, bytes[i]!);
        }
        return reply;
      },
    });
  }

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      const rstLow = ctx.inputs.rst === false;
      if (cause.type === 'power' || (inReset && !rstLow)) softReset();
      inReset = rstLow;
      if (cause.type === 'stimulus') tagNow();
      // IRQ is active low; the libraries poll the registers instead.
      ctx.drive('irq', true);
    },
    report() {
      const v = stimuli.tag;
      return {
        tag: typeof v === 'number' ? v : 0,
        antenna: antennaOn(),
        transactions,
      };
    },
  };
}
