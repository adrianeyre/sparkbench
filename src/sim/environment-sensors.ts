import {
  AHT20_ADDRESS,
  BMX280_ADDRESS_HIGH,
  BMX280_ADDRESS_LOW,
  ENVIRONMENT_DEVICE_KINDS,
  SGP30_ADDRESS,
  SGP30_WARM_UP,
  SHT31_ADDRESS_HIGH,
  SHT31_ADDRESS_LOW,
  type DigitalBlockElement,
  type StimulusValue,
} from '../model';
import type { BusHub } from './bus';
import type { LogicModel } from './logic';

/**
 * Weather and air sensors (#238, ADR-0092 and ADR-0103). Each chip answers
 * the board through the bus hub (ADR-0063) from a register or command map
 * like the real one's, so the libraries (`environment-libraries.ts`, and the
 * MicroPython drivers) read it byte by byte and every wiring mistake the hub
 * knows loses the message:
 *
 * - **BMP280 and BME280**: Bosch's registers, with the calibration words the
 *   real libraries read from 0x88 (and 0xA1, 0xE1 for humidity) and raw
 *   20-bit readings worked back from the Stimuli through the datasheet's own
 *   compensation, so a library doing Bosch's sums gets the Stimulus back. On
 *   I2C (0x76, or 0x77 with SDO high) or, once CSB has been pulled low, on SPI.
 * - **SHT31**: 16-bit commands, a single-shot or periodic measurement and
 *   six bytes with CRCs; the heater warms its reading.
 * - **AHT20**: trigger, busy for 80 ms, then a status byte and 20-bit readings.
 * - **SGP30**: 16-bit commands; for 15 s after `iaq_init` it reads 400 ppm and
 *   0 ppb, then the eCO₂ and TVOC Stimuli.
 *
 * Each reads its Stimuli when a board asks (the engine changes `ctx.stimuli`
 * in place), so a reading follows the Settings panel.
 */

type Stimuli = Readonly<Record<string, StimulusValue>>;
type Params = Readonly<Record<string, number>>;

const stimulusNumber = (stimuli: Stimuli, name: string, fallback: number) => {
  const v = stimuli[name];
  return typeof v === 'number' ? v : fallback;
};

/** Floor division by 2^n: C's arithmetic right shift, for numbers past 32 bits too. */
const sh = (x: number, n: number) => Math.floor(x / 2 ** n);

/** Sensirion's CRC-8 (polynomial 0x31, start 0xFF), as the SHT31, AHT20 and SGP30 send. */
export function sensirionCrc(bytes: readonly number[]): number {
  let crc = 0xff;
  for (const b of bytes) {
    crc ^= b & 0xff;
    for (let i = 0; i < 8; i++) crc = crc & 0x80 ? ((crc << 1) ^ 0x31) & 0xff : (crc << 1) & 0xff;
  }
  return crc;
}

/** A 16-bit word and its CRC, as three bytes. */
export const wordWithCrc = (word: number): number[] => {
  const b = [(word >> 8) & 0xff, word & 0xff];
  return [...b, sensirionCrc(b)];
};

/** Registers an I2C device with the bus hub on the block's SDA and SCL Nets. */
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

// ---- BMP280 and BME280 ------------------------------------------------------------

/** BMP280 and BME280 registers, and the values the libraries look for. */
export const BMX280 = {
  calibration: 0x88,
  humidityH1: 0xa1,
  chipId: 0xd0,
  reset: 0xe0,
  humidityCalibration: 0xe1,
  ctrlHum: 0xf2,
  status: 0xf3,
  ctrlMeas: 0xf4,
  config: 0xf5,
  pressMsb: 0xf7,
  tempMsb: 0xfa,
  humMsb: 0xfd,
  /** Written to `reset`, it resets the chip. */
  resetCode: 0xb6,
  bmp280Id: 0x58,
  bme280Id: 0x60,
  /** A 20-bit reading whose measurement was skipped (oversampling off). */
  skipped: 0x80000,
  skippedHumidity: 0x8000,
} as const;

/** Calibration words, as `readCoefficients` reads them. */
export interface Bmx280Calibration {
  readonly T1: number;
  readonly T2: number;
  readonly T3: number;
  readonly P1: number;
  readonly P2: number;
  readonly P3: number;
  readonly P4: number;
  readonly P5: number;
  readonly P6: number;
  readonly P7: number;
  readonly P8: number;
  readonly P9: number;
  readonly H1: number;
  readonly H2: number;
  readonly H3: number;
  readonly H4: number;
  readonly H5: number;
  readonly H6: number;
}

/**
 * The calibration this chip carries: the BMP280 datasheet's worked example for
 * temperature and pressure, and words read from a real BME280 for humidity.
 */
export const BMX280_CALIBRATION: Bmx280Calibration = {
  T1: 27504,
  T2: 26435,
  T3: -1000,
  P1: 36477,
  P2: -10685,
  P3: 3024,
  P4: 2855,
  P5: 140,
  P6: -7,
  P7: 15500,
  P8: -14600,
  P9: 6000,
  H1: 75,
  H2: 370,
  H3: 0,
  H4: 309,
  H5: 50,
  H6: 30,
};

/** `t_fine` for a raw temperature: Bosch's 32-bit integer compensation. */
export function bmxTFine(adcT: number, c: Bmx280Calibration = BMX280_CALIBRATION): number {
  const var1 = sh((sh(adcT, 3) - c.T1 * 2) * c.T2, 11);
  const d = sh(adcT, 4) - c.T1;
  const var2 = sh(sh(d * d, 12) * c.T3, 14);
  return var1 + var2;
}

/** Temperature (°C) from `t_fine`, as the Adafruit libraries work it out. */
export const bmxTemperature = (tFine: number) => sh(tFine * 5 + 128, 8) / 100;

/** Pressure (Pa) for a raw reading: Bosch's 64-bit integer compensation, ÷ 256. */
export function bmxPressure(
  adcP: number,
  tFine: number,
  c: Bmx280Calibration = BMX280_CALIBRATION,
): number {
  const B = BigInt;
  let var1 = B(tFine) - 128000n;
  let var2 = var1 * var1 * B(c.P6);
  var2 += (var1 * B(c.P5)) << 17n;
  var2 += B(c.P4) << 35n;
  var1 = ((var1 * var1 * B(c.P3)) >> 8n) + ((var1 * B(c.P2)) << 12n);
  var1 = (((1n << 47n) + var1) * B(c.P1)) >> 33n;
  if (var1 === 0n) return 0;
  let p = 1048576n - B(adcP);
  p = (((p << 31n) - var2) * 3125n) / var1;
  var1 = (B(c.P9) * (p >> 13n) * (p >> 13n)) >> 25n;
  var2 = (B(c.P8) * p) >> 19n;
  p = ((p + var1 + var2) >> 8n) + (B(c.P7) << 4n);
  return Number(p) / 256;
}

/** Relative humidity (%) for a raw reading: Bosch's 32-bit integer compensation, ÷ 1024. */
export function bmxHumidity(
  adcH: number,
  tFine: number,
  c: Bmx280Calibration = BMX280_CALIBRATION,
): number {
  const B = BigInt;
  let v = B(tFine) - 76800n;
  const a = ((B(adcH) << 14n) - (B(c.H4) << 20n) - B(c.H5) * v + 16384n) >> 15n;
  const b =
    ((((((v * B(c.H6)) >> 10n) * (((v * B(c.H3)) >> 11n) + 32768n)) >> 10n) + 2097152n) * B(c.H2) +
      8192n) >>
    14n;
  v = a * b;
  v -= ((((v >> 15n) * (v >> 15n)) >> 7n) * B(c.H1)) >> 4n;
  if (v < 0n) v = 0n;
  if (v > 419430400n) v = 419430400n;
  return Number(v >> 12n) / 1024;
}

/** The smallest raw value in [lo, hi] whose `f` reaches `target` (f increasing). */
function searchUp(lo: number, hi: number, f: (x: number) => number, target: number): number {
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (f(mid) >= target) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

/** The raw readings that compensate back to these conditions. */
export function bmxRaw(
  celsius: number,
  hPa: number,
  percent: number,
  c: Bmx280Calibration = BMX280_CALIBRATION,
): { adcT: number; adcP: number; adcH: number; tFine: number } {
  const adcT = searchUp(0, 0xfffff, (x) => bmxTemperature(bmxTFine(x, c)), celsius - 0.005);
  const tFine = bmxTFine(adcT, c);
  // Pressure falls as the raw value rises.
  const adcP = searchUp(0, 0xfffff, (x) => -bmxPressure(x, tFine, c), -hPa * 100);
  const adcH = searchUp(0, 0xffff, (x) => bmxHumidity(x, tFine, c), percent - 0.0005);
  return { adcT, adcP, adcH, tFine };
}

/** The calibration as the chip holds it: 0x88–0xA1, then 0xE1–0xE7. */
function calibrationBytes(c: Bmx280Calibration): { low: number[]; high: number[] } {
  const le = (v: number) => [v & 0xff, (v >> 8) & 0xff];
  const low = [
    ...le(c.T1),
    ...le(c.T2),
    ...le(c.T3),
    ...le(c.P1),
    ...le(c.P2),
    ...le(c.P3),
    ...le(c.P4),
    ...le(c.P5),
    ...le(c.P6),
    ...le(c.P7),
    ...le(c.P8),
    ...le(c.P9),
    0x00,
    c.H1 & 0xff,
  ];
  const high = [
    ...le(c.H2),
    c.H3 & 0xff,
    (c.H4 >> 4) & 0xff,
    (c.H4 & 0x0f) | ((c.H5 & 0x0f) << 4),
    (c.H5 >> 4) & 0xff,
    c.H6 & 0xff,
  ];
  return { low, high };
}

/** Oversampling ×1…×16 by register code (0 is skipped). */
const OVERSAMPLING = [0, 1, 2, 4, 8, 16, 16, 16] as const;
/** Standby between normal-mode measurements (s) by `t_sb`. */
const STANDBY_BMP280 = [0.0005, 0.0625, 0.125, 0.25, 0.5, 1, 2, 4] as const;
const STANDBY_BME280 = [0.0005, 0.0625, 0.125, 0.25, 0.5, 1, 0.01, 0.02] as const;

/**
 * How long a measurement takes (s) for the oversampling codes: the
 * datasheet's typical time, which the libraries' delays are chosen for.
 */
export function bmxMeasureTime(osrsT: number, osrsP: number, osrsH = 0): number {
  const t = OVERSAMPLING[osrsT & 7]!;
  const p = OVERSAMPLING[osrsP & 7]!;
  const h = OVERSAMPLING[osrsH & 7]!;
  const ms = 1 + 2 * t + (p > 0 ? 2 * p + 0.5 : 0) + (h > 0 ? 2 * h + 0.5 : 0);
  return ms / 1000;
}

/** A raw reading at an oversampling: ×1 gives 16 bits, each doubling one more. */
const resolve = (raw: number, osrs: number, skipped: number, bits: number) => {
  if (osrs === 0) return skipped;
  const drop = Math.max(0, bits - 15 - Math.min(osrs, 5));
  return raw - (raw % 2 ** drop);
};

/** One BMP280 or BME280 chip, which both its I2C and its SPI block reach. */
export class Bmx280Chip {
  readonly humidity: boolean;
  readonly regs = new Uint8Array(256);
  stimuli: Stimuli = {};
  /** SPI chosen: CSB went low since power-up, so the I2C side no longer answers. */
  spi = false;
  /** ctrl_hum as written: it only takes effect at the next write of ctrl_meas. */
  #pendingHum = 0;
  /** A forced or normal measurement: when it started, and when the last one finished. */
  #startedAt = Infinity;
  #latchedAt = -Infinity;
  /** NVM copying after a reset, until this time. */
  #copyingUntil = 0;

  constructor(humidity: boolean) {
    this.humidity = humidity;
    this.powerUp(0);
  }

  powerUp(time: number): void {
    this.regs.fill(0);
    const { low, high } = calibrationBytes(BMX280_CALIBRATION);
    this.regs.set(low, BMX280.calibration);
    if (this.humidity) this.regs.set(high, BMX280.humidityCalibration);
    this.regs[BMX280.chipId] = this.humidity ? BMX280.bme280Id : BMX280.bmp280Id;
    this.#pendingHum = 0;
    this.#startedAt = Infinity;
    this.#latchedAt = -Infinity;
    this.#copyingUntil = time + 0.002;
    this.#setData(BMX280.skipped, BMX280.skipped, BMX280.skippedHumidity);
  }

  #setData(adcP: number, adcT: number, adcH: number): void {
    const r = this.regs;
    r[0xf7] = (adcP >> 12) & 0xff;
    r[0xf8] = (adcP >> 4) & 0xff;
    r[0xf9] = (adcP & 0x0f) << 4;
    r[0xfa] = (adcT >> 12) & 0xff;
    r[0xfb] = (adcT >> 4) & 0xff;
    r[0xfc] = (adcT & 0x0f) << 4;
    if (this.humidity) {
      r[0xfd] = (adcH >> 8) & 0xff;
      r[0xfe] = adcH & 0xff;
    }
  }

  get #mode() {
    return this.regs[BMX280.ctrlMeas]! & 0x03;
  }

  #measureTime(): number {
    const meas = this.regs[BMX280.ctrlMeas]!;
    return bmxMeasureTime(
      meas >> 5,
      (meas >> 2) & 7,
      this.humidity ? this.regs[BMX280.ctrlHum]! & 7 : 0,
    );
  }

  /** When the latest finished measurement ended, or -∞. */
  #lastDone(time: number): number {
    if (!Number.isFinite(this.#startedAt)) return -Infinity;
    const first = this.#startedAt + this.#measureTime();
    if (time < first - 1e-12) return -Infinity;
    if (this.#mode !== 0x03) return first;
    const table = this.humidity ? STANDBY_BME280 : STANDBY_BMP280;
    const period = this.#measureTime() + table[this.regs[BMX280.config]! >> 5]!;
    return first + Math.floor((time - first + 1e-12) / period) * period;
  }

  /** Brings the data registers up to `time`: a measurement that has finished since is read in. */
  #update(time: number): void {
    const done = this.#lastDone(time);
    if (done <= this.#latchedAt) return;
    this.#latchedAt = done;
    const meas = this.regs[BMX280.ctrlMeas]!;
    const raw = bmxRaw(
      stimulusNumber(this.stimuli, 'temperature', 20),
      stimulusNumber(this.stimuli, 'pressure', 1013.25),
      stimulusNumber(this.stimuli, 'humidity', 50),
    );
    this.#setData(
      resolve(raw.adcP, (meas >> 2) & 7, BMX280.skipped, 20),
      resolve(raw.adcT, meas >> 5, BMX280.skipped, 20),
      (this.regs[BMX280.ctrlHum]! & 7) === 0 ? BMX280.skippedHumidity : raw.adcH,
    );
    // A forced measurement ends in sleep.
    if (this.#mode !== 0x03) {
      this.regs[BMX280.ctrlMeas] = meas & 0xfc;
      this.#startedAt = Infinity;
    }
  }

  read(register: number, time: number): number {
    this.#update(time);
    if (register === BMX280.status) {
      // Bit 3: a measurement is running; bit 0: the calibration is being copied after a reset.
      const measuring =
        Number.isFinite(this.#startedAt) && time < this.#startedAt + this.#measureTime() - 1e-12;
      return ((measuring ? 1 : 0) << 3) | (time < this.#copyingUntil ? 1 : 0);
    }
    return this.regs[register & 0xff]!;
  }

  write(register: number, value: number, time: number): void {
    this.#update(time);
    const v = value & 0xff;
    switch (register & 0xff) {
      case BMX280.reset:
        if (v === BMX280.resetCode) this.powerUp(time);
        return;
      case BMX280.ctrlHum:
        if (this.humidity) this.#pendingHum = v & 0x07;
        return;
      case BMX280.config:
        this.regs[BMX280.config] = v & 0xfd;
        return;
      case BMX280.ctrlMeas: {
        if (this.humidity) this.regs[BMX280.ctrlHum] = this.#pendingHum;
        this.regs[BMX280.ctrlMeas] = v;
        const mode = v & 0x03;
        // Forced (01 or 10) or normal (11) starts measuring now; sleep stops.
        this.#startedAt = mode === 0 ? Infinity : time;
        return;
      }
    }
  }

  report(): Record<string, number | boolean> {
    return {
      temperature: stimulusNumber(this.stimuli, 'temperature', 20),
      pressure: stimulusNumber(this.stimuli, 'pressure', 1013.25),
      spi: this.spi,
    };
  }
}

/** One chip per Component and Run: its I2C and SPI blocks share it. */
const chips = new WeakMap<BusHub, Map<string, Bmx280Chip>>();

function bmxChip(element: DigitalBlockElement | undefined, bus: BusHub | null, humidity: boolean) {
  const component = element?.component ?? element?.id;
  if (!bus || component === undefined) return new Bmx280Chip(humidity);
  let map = chips.get(bus);
  if (!map) {
    map = new Map();
    chips.set(bus, map);
  }
  let chip = map.get(component);
  if (!chip) {
    chip = new Bmx280Chip(humidity);
    map.set(component, chip);
  }
  return chip;
}

/**
 * A BMP280 or BME280 on I2C: a write is register and value pairs (one byte
 * alone sets the pointer), a read runs on from the pointer.
 */
export function bmx280I2c(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const chip = bmxChip(element, bus, params.device === ENVIRONMENT_DEVICE_KINDS.bme280);
  chip.stimuli = element?.stimuli ?? {};
  let sdoHigh = false;
  let pointer = 0;
  const address = () =>
    sdoHigh ? (params.addressHigh ?? BMX280_ADDRESS_HIGH) : (params.address ?? BMX280_ADDRESS_LOW);
  onI2c(element, bus, {
    // Once on SPI, the chip doesn't answer I2C until it is powered off.
    address: () => (chip.spi ? -1 : address()),
    write(bytes, time) {
      if (bytes.length === 0) return;
      pointer = bytes[0]! & 0xff;
      for (let i = 0; i + 1 < bytes.length; i += 2) chip.write(bytes[i]!, bytes[i + 1]!, time);
    },
    read(count, time) {
      const out: number[] = [];
      for (let i = 0; i < count; i++) out.push(chip.read((pointer + i) & 0xff, time));
      return out;
    },
  });
  return {
    update(ctx, cause) {
      chip.stimuli = ctx.stimuli;
      sdoHigh = ctx.inputs.sdo === true;
      if (cause.type === 'power') {
        chip.powerUp(ctx.time);
        chip.spi = false;
        pointer = 0;
      }
      if (ctx.inputs.csb === false && ctx.supply > 1) chip.spi = true;
    },
    report() {
      return { address: address(), ...chip.report() };
    },
  };
}

/**
 * A BMP280 or BME280 on SPI (mode 0 or 3). A transaction is a control byte
 * (a register, bit 7 set to read and clear to write), then data: a read runs
 * on from that register; a write takes one value, then the next byte is
 * another control byte.
 *
 * On a real bus CSB rising ends a transaction. Here each transfer is one
 * message at the Program's time, so a transfer also starts a new
 * transaction, unless it carries on a read with dummy bytes (0x00 or 0xFF,
 * which are no register's control byte) or brings a write its value: a
 * Program that sends one byte at a time with `SPI.transfer` works as well
 * as a library that sends a whole transaction at once.
 */
export function bmx280Spi(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const chip = bmxChip(element, bus, params.device === ENVIRONMENT_DEVICE_KINDS.bme280);
  const node = (input: string) => element?.inputs[input]?.node;
  /** Where the transaction is: waiting for a control byte, reading, or waiting for a value. */
  let state: 'control' | 'reading' | 'value' = 'control';
  let register = 0;
  let csHigh = true;
  const sck = node('sck');
  const mosi = node('mosi');
  if (element && bus && sck !== undefined && mosi !== undefined) {
    const miso = node('miso');
    const cs = node('cs');
    bus.addSpiDevice({
      block: element.id,
      component: element.component ?? element.id,
      sck,
      mosi,
      ...(miso !== undefined && { miso }),
      ...(cs !== undefined && { cs }),
      gnd: element.gnd,
      modes: [0, 3],
      transfer(bytes, time) {
        chip.spi = true;
        const first = bytes.length > 0 ? bytes[0]! & 0xff : 0;
        if (state === 'reading' && first !== 0x00 && first !== 0xff) state = 'control';
        const out: number[] = [];
        for (let i = 0; i < bytes.length; i++) {
          const b = bytes[i]! & 0xff;
          if (state === 'control') {
            // The register always has bit 7 set; the byte's own bit 7 is the direction.
            register = b | 0x80;
            state = b & 0x80 ? 'reading' : 'value';
            out.push(0xff);
          } else if (state === 'value') {
            chip.write(register, b, time);
            state = 'control';
            out.push(0xff);
          } else {
            out.push(chip.read(register, time));
            register = (register + 1) & 0xff;
          }
        }
        return out;
      },
    });
  }
  return {
    update(ctx, cause) {
      chip.stimuli = ctx.stimuli;
      const high = ctx.inputs.cs !== false;
      // CSB rising ends the transaction.
      if ((high && !csHigh) || cause.type === 'power') state = 'control';
      csHigh = high;
    },
  };
}

// ---- SHT31 ---------------------------------------------------------------------------

/** SHT31 commands the libraries send. */
export const SHT31 = {
  singleHigh: 0x2400,
  singleMedium: 0x240b,
  singleLow: 0x2416,
  stretchHigh: 0x2c06,
  stretchMedium: 0x2c0d,
  stretchLow: 0x2c10,
  fetch: 0xe000,
  breakPeriodic: 0x3093,
  softReset: 0x30a2,
  heaterOn: 0x306d,
  heaterOff: 0x3066,
  readStatus: 0xf32d,
  clearStatus: 0x3041,
} as const;

/** How much the SHT31's heater warms its own reading (°C). */
export const SHT31_HEATER_RISE = 3;

/** How long an SHT31 measurement takes (s) at each repeatability. */
const SHT31_TIMES = { high: 0.0155, medium: 0.0065, low: 0.0045 } as const;

/** A single-shot command's repeatability, or null. */
function sht31Single(command: number): keyof typeof SHT31_TIMES | null {
  switch (command) {
    case SHT31.singleHigh:
    case SHT31.stretchHigh:
      return 'high';
    case SHT31.singleMedium:
    case SHT31.stretchMedium:
      return 'medium';
    case SHT31.singleLow:
    case SHT31.stretchLow:
      return 'low';
  }
  return null;
}

/** The six bytes of an SHT31 reading: temperature and humidity, each with its CRC. */
export function sht31Bytes(celsius: number, percent: number): number[] {
  const t = Math.round(((Math.max(-45, Math.min(130, celsius)) + 45) / 175) * 65535);
  const h = Math.round((Math.max(0, Math.min(100, percent)) / 100) * 65535);
  return [...wordWithCrc(t), ...wordWithCrc(h)];
}

/**
 * An SHT31 on I2C (0x44, or 0x45 with AD high): a measurement command, then
 * a read once it has finished gives six bytes; a read before then gets no
 * acknowledge (nothing back), unless the command stretches the clock.
 */
export function sht31Sensor(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let adHigh = false;
  let heater = false;
  let resetSeen = true;
  /** What a read gives, from when. */
  let pending: { bytes: () => number[]; readyAt: number; stretch: boolean } | null = null;
  /** Periodic mode: measurements every `period` from `start`. */
  let periodic: { start: number; period: number } | null = null;
  const address = () =>
    adHigh ? (params.addressHigh ?? SHT31_ADDRESS_HIGH) : (params.address ?? SHT31_ADDRESS_LOW);
  const reading = () =>
    sht31Bytes(
      stimulusNumber(stimuli, 'temperature', 20) + (heater ? SHT31_HEATER_RISE : 0),
      stimulusNumber(stimuli, 'humidity', 50),
    );
  const status = () => wordWithCrc((heater ? 1 << 13 : 0) | (resetSeen ? 1 << 4 : 0));

  onI2c(element, bus, {
    address,
    write(bytes, time) {
      if (bytes.length < 2) return;
      const command = ((bytes[0]! & 0xff) << 8) | (bytes[1]! & 0xff);
      const single = sht31Single(command);
      if (single !== null) {
        pending = {
          bytes: reading,
          readyAt: time + SHT31_TIMES[single],
          stretch: command >> 8 === 0x2c,
        };
        return;
      }
      // Periodic: 0x20xx 0.5, 0x21xx 1, 0x22xx 2, 0x23xx 4, 0x27xx 10 measurements a second.
      const mps = { 0x20: 0.5, 0x21: 1, 0x22: 2, 0x23: 4, 0x27: 10 }[command >> 8];
      if (mps !== undefined) {
        periodic = { start: time, period: 1 / mps };
        pending = null;
        return;
      }
      switch (command) {
        case SHT31.fetch:
          if (periodic && time >= periodic.start + SHT31_TIMES.high - 1e-12)
            pending = { bytes: reading, readyAt: time, stretch: false };
          else pending = null;
          return;
        case SHT31.breakPeriodic:
          periodic = null;
          return;
        case SHT31.softReset:
          heater = false;
          periodic = null;
          pending = null;
          resetSeen = true;
          return;
        case SHT31.heaterOn:
          heater = true;
          return;
        case SHT31.heaterOff:
          heater = false;
          return;
        case SHT31.clearStatus:
          resetSeen = false;
          return;
        case SHT31.readStatus:
          pending = { bytes: status, readyAt: time, stretch: false };
          return;
      }
    },
    read(count, time) {
      const p = pending;
      if (p === null || (!p.stretch && time < p.readyAt - 1e-12)) return [];
      pending = null;
      return p.bytes().slice(0, count);
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      adHigh = ctx.inputs.ad === true;
      if (cause.type === 'power') {
        heater = false;
        periodic = null;
        pending = null;
        resetSeen = true;
      }
    },
    report() {
      return { address: address(), heater };
    },
  };
}

// ---- AHT20 ------------------------------------------------------------------------------

/** AHT20 commands and status bits. */
export const AHT20 = {
  initialise: 0xbe,
  /** The AHT10's initialise command, which the AHT20 also takes. */
  initialiseAht10: 0xe1,
  trigger: 0xac,
  softReset: 0xba,
  status: 0x71,
  busy: 0x80,
  calibrated: 0x08,
  /** How long a measurement takes (s). */
  measureTime: 0.08,
} as const;

/** The seven bytes an AHT20 gives after a measurement: status, 20-bit humidity and temperature, CRC. */
export function aht20Bytes(status: number, celsius: number, percent: number): number[] {
  const h = Math.round((Math.max(0, Math.min(100, percent)) / 100) * 0x100000) & 0xfffff;
  const t = Math.round(((Math.max(-50, Math.min(150, celsius)) + 50) / 200) * 0x100000) & 0xfffff;
  const b = [
    status,
    h >> 12,
    (h >> 4) & 0xff,
    ((h & 0x0f) << 4) | (t >> 16),
    (t >> 8) & 0xff,
    t & 0xff,
  ];
  return [...b, sensirionCrc(b)];
}

/** An AHT20 at 0x38: trigger, busy for 80 ms, then the reading after its status byte. */
export function aht20Sensor(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let calibrated = true;
  let busyUntil = 0;
  let data = aht20Bytes(AHT20.calibrated, 0, 0).slice(1, 6);
  let measuring = false;
  const latest = (time: number) => {
    if (measuring && time >= busyUntil - 1e-12) {
      measuring = false;
      data = aht20Bytes(
        0,
        stimulusNumber(stimuli, 'temperature', 20),
        stimulusNumber(stimuli, 'humidity', 50),
      ).slice(1, 6);
    }
  };
  const statusByte = (time: number) =>
    (time < busyUntil - 1e-12 ? AHT20.busy : 0) | (calibrated ? AHT20.calibrated : 0) | 0x10;

  onI2c(element, bus, {
    address: () => params.address ?? AHT20_ADDRESS,
    write(bytes, time) {
      latest(time);
      const command = bytes[0];
      if (command === AHT20.initialise || command === AHT20.initialiseAht10) {
        calibrated = true;
        busyUntil = time + 0.01;
      } else if (command === AHT20.trigger && time >= busyUntil - 1e-12) {
        measuring = true;
        busyUntil = time + AHT20.measureTime;
      } else if (command === AHT20.softReset) {
        measuring = false;
        busyUntil = time + 0.02;
      }
    },
    read(count, time) {
      latest(time);
      const status = statusByte(time);
      const b = [status, ...data];
      return [...b, sensirionCrc(b)].slice(0, count);
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        calibrated = true;
        measuring = false;
        // The chip needs 40 ms after power-up before it takes commands.
        busyUntil = ctx.time + 0.04;
      }
    },
    report() {
      return { address: params.address ?? AHT20_ADDRESS };
    },
  };
}

// ---- SGP30 ------------------------------------------------------------------------------

/** SGP30 commands, and how long each takes (s). */
export const SGP30 = {
  iaqInit: 0x2003,
  measureIaq: 0x2008,
  getBaseline: 0x2015,
  setBaseline: 0x201e,
  setHumidity: 0x2061,
  measureTest: 0x2032,
  featureSet: 0x202f,
  measureRaw: 0x2050,
  serialId: 0x3682,
  /** What `get_feature_set` gives: product type 0 (SGP30), version 0x20. */
  features: 0x0020,
  /** What a self-test gives when the chip is fine. */
  testPassed: 0xd400,
  serial: [0x0000, 0x0148, 0x7a2b] as readonly number[],
} as const;

const SGP30_TIMES: Readonly<Record<number, number>> = {
  [SGP30.iaqInit]: 0.01,
  [SGP30.measureIaq]: 0.012,
  [SGP30.getBaseline]: 0.01,
  [SGP30.measureTest]: 0.22,
  [SGP30.featureSet]: 0.01,
  [SGP30.measureRaw]: 0.025,
  [SGP30.serialId]: 0.0005,
};

/** The SGP30's raw H₂ and ethanol signals: they fall as there is more gas. */
export function sgp30Raw(eco2: number, tvoc: number): { h2: number; ethanol: number } {
  const h2 = Math.round(13600 - 512 * Math.log(Math.max(400, eco2) / 400));
  const ethanol = Math.round(19400 - 512 * Math.log(1 + Math.max(0, tvoc) / 50));
  return { h2: Math.max(0, h2), ethanol: Math.max(0, ethanol) };
}

/**
 * An SGP30 at 0x58: 16-bit commands, each answered with CRC'd words after
 * the time it takes. For its first 15 s after `iaq_init` it reads 400 ppm
 * and 0 ppb, as the real one does while its hot plate settles.
 */
export function sgp30Sensor(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let initAt: number | null = null;
  let pending: { words: () => number[]; readyAt: number } | null = null;
  let baseline = { eco2: 0x8973, tvoc: 0x8aae };
  const eco2 = () =>
    Math.round(Math.max(400, Math.min(60000, stimulusNumber(stimuli, 'eco2', 400))));
  const tvoc = () => Math.round(Math.max(0, Math.min(60000, stimulusNumber(stimuli, 'tvoc', 0))));
  const warm = (time: number) => initAt !== null && time >= initAt + SGP30_WARM_UP - 1e-9;

  onI2c(element, bus, {
    address: () => params.address ?? SGP30_ADDRESS,
    write(bytes, time) {
      if (bytes.length < 2) return;
      const command = ((bytes[0]! & 0xff) << 8) | (bytes[1]! & 0xff);
      const readyAt = time + (SGP30_TIMES[command] ?? 0.01);
      const word = (i: number) => ((bytes[i]! & 0xff) << 8) | (bytes[i + 1]! & 0xff);
      switch (command) {
        case SGP30.iaqInit:
          initAt = time;
          pending = null;
          return;
        case SGP30.measureIaq: {
          const ready = warm(readyAt);
          pending = { words: () => (ready ? [eco2(), tvoc()] : [400, 0]), readyAt };
          return;
        }
        case SGP30.getBaseline:
          pending = { words: () => [baseline.eco2, baseline.tvoc], readyAt };
          return;
        case SGP30.setBaseline:
          // TVOC's baseline first, then eCO₂'s, each with its CRC.
          if (bytes.length >= 8) baseline = { tvoc: word(2), eco2: word(5) };
          return;
        case SGP30.setHumidity:
          return;
        case SGP30.measureTest:
          pending = { words: () => [SGP30.testPassed], readyAt };
          return;
        case SGP30.featureSet:
          pending = { words: () => [SGP30.features], readyAt };
          return;
        case SGP30.measureRaw:
          pending = {
            words: () => {
              const raw = sgp30Raw(eco2(), tvoc());
              return [raw.h2, raw.ethanol];
            },
            readyAt,
          };
          return;
        case SGP30.serialId:
          pending = { words: () => [...SGP30.serial], readyAt };
          return;
      }
    },
    read(count, time) {
      const p = pending;
      // Still measuring: no acknowledge.
      if (p === null || time < p.readyAt - 1e-12) return [];
      pending = null;
      return p.words().flatMap(wordWithCrc).slice(0, count);
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        initAt = null;
        pending = null;
        baseline = { eco2: 0x8973, tvoc: 0x8aae };
      }
    },
    report() {
      return { address: params.address ?? SGP30_ADDRESS };
    },
  };
}

/** The I2C models by `I2C_DEVICE_KINDS` value, for `devices.ts`. */
export function environmentI2cDevice(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel | null {
  switch (params.device) {
    case ENVIRONMENT_DEVICE_KINDS.bmp280:
    case ENVIRONMENT_DEVICE_KINDS.bme280:
      return bmx280I2c(params, element, bus);
    case ENVIRONMENT_DEVICE_KINDS.sht31:
      return sht31Sensor(params, element, bus);
    case ENVIRONMENT_DEVICE_KINDS.aht20:
      return aht20Sensor(params, element, bus);
    case ENVIRONMENT_DEVICE_KINDS.sgp30:
      return sgp30Sensor(params, element, bus);
  }
  return null;
}

/** The SPI models by `SPI_DEVICE_KINDS` value, for `panels.ts`. */
export function environmentSpiDevice(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel | null {
  switch (params.device) {
    case ENVIRONMENT_DEVICE_KINDS.bmp280:
    case ENVIRONMENT_DEVICE_KINDS.bme280:
      return bmx280Spi(params, element, bus);
  }
  return null;
}
