import type { I2cResult } from './bus';
import {
  AHT20,
  BMX280,
  bmxHumidity,
  bmxMeasureTime,
  bmxPressure,
  bmxTFine,
  sensirionCrc,
  SGP30,
  SHT31,
  type Bmx280Calibration,
} from './environment-sensors';
import type { HostArg } from './mcu';

/**
 * The board's side of the weather and air sensor libraries (#238,
 * ADR-0103): `Adafruit_BMP280`, `Adafruit_BME280`, `Adafruit_SHT31`,
 * `Adafruit_AHTX0` (with `sensors_event_t`) and `Adafruit_SGP30`, whose calls
 * mirror the real Arduino libraries. Each talks to its chip byte by byte:
 * over the board's `Wire`, or for the Bosch chips over SPI with a chip
 * select (the hardware port, or any four Pins in software). The Bosch
 * libraries read the chip's calibration words and do Bosch's sums, as the
 * real ones do. A library's `delay` is a `{ wait }` result: the call finishes
 * when the machine calls again after it.
 */

/** What the libraries need from the board. */
export interface EnvironmentBus {
  /** `Wire.begin()`, as each I2C library's `begin` does. */
  begin(): void;
  /** A write transaction: 0 sent, 2 nobody answered, 4 the bus failed. */
  write(address: number, bytes: readonly number[], time: number): I2cResult;
  /** A read transaction: the bytes, none if nothing answered. */
  read(address: number, count: number, time: number): number[];
  /**
   * One SPI transaction with chip select `cs` (a Pin number) held low: on the
   * hardware port, or on these Pins when `soft` is given. The reply bytes.
   */
  spi(
    cs: number,
    bytes: readonly number[],
    time: number,
    soft?: { readonly mosi: number; readonly miso: number; readonly sck: number },
  ): number[];
}

type Result = number | { wait: number } | undefined;

interface Pending {
  readonly method: string;
  readonly until: number;
  readonly result: number;
}

interface Common {
  /** Values a method with out-parameters left for `#i` calls. */
  outs: number[];
  /** A call that is waiting (a library `delay`): it finishes when called again after `until`. */
  pending: Pending | null;
}

interface BoschState extends Common {
  readonly humidity: boolean;
  address: number;
  /** SPI chip select, or null on I2C. */
  cs: number | null;
  soft: { mosi: number; miso: number; sck: number } | null;
  calibration: Bmx280Calibration | null;
  sensorId: number;
  /** ctrl_meas as `setSampling` set it (the mode in bits 1–0). */
  meas: number;
  /** ctrl_hum's oversampling, as `setSampling` set it. */
  hum: number;
  /** `setTemperatureCompensation`, in t_fine units. */
  tFineAdjust: number;
}

interface Sht31State extends Common {
  address: number;
  temperature: number;
  humidity: number;
}

interface Sgp30State extends Common {
  TVOC: number;
  eCO2: number;
  rawH2: number;
  rawEthanol: number;
}

const num = (a: HostArg | undefined, fallback = 0): number =>
  typeof a === 'number' ? a : fallback;

/** Altitude (m) for a pressure (hPa) against sea-level pressure, as the Adafruit libraries work it out. */
export const altitude = (hPa: number, seaLevelHPa: number) =>
  44330 * (1 - Math.pow(hPa / seaLevelHPa, 0.1903));

/** The sea-level pressure (hPa) for a pressure at a known altitude (m). */
export const seaLevelFor = (altitudeM: number, hPa: number) =>
  hPa / Math.pow(1 - altitudeM / 44330, 5.255);

/** Water's boiling point (°C) at a pressure (hPa): the Magnus formula, as `waterBoilingPoint`. */
export const waterBoilingPoint = (hPa: number) =>
  (234.175 * Math.log(hPa / 6.1078)) / (17.08085 - Math.log(hPa / 6.1078));

/** Signed 16-bit and 8-bit. */
const s16 = (v: number) => ((v & 0xffff) << 16) >> 16;
const s8 = (v: number) => ((v & 0xff) << 24) >> 24;

/** The calibration words as `readCoefficients` takes them from 0x88–0xA1 and 0xE1–0xE7. */
export function parseCalibration(
  low: readonly number[],
  high: readonly number[] = [],
): Bmx280Calibration {
  const u = (i: number) => (low[i] ?? 0) | ((low[i + 1] ?? 0) << 8);
  const h = (i: number) => high[i] ?? 0;
  return {
    T1: u(0),
    T2: s16(u(2)),
    T3: s16(u(4)),
    P1: u(6),
    P2: s16(u(8)),
    P3: s16(u(10)),
    P4: s16(u(12)),
    P5: s16(u(14)),
    P6: s16(u(16)),
    P7: s16(u(18)),
    P8: s16(u(20)),
    P9: s16(u(22)),
    H1: low[25] ?? 0,
    H2: s16(h(0) | (h(1) << 8)),
    H3: h(2),
    H4: s16(((h(3) << 4) | (h(4) & 0x0f)) << 4) >> 4,
    H5: s16(((h(5) << 4) | (h(4) >> 4)) << 4) >> 4,
    H6: s8(h(6)),
  };
}

export function environmentLibraries(bus: EnvironmentBus) {
  const bosch = new Map<number, BoschState>();
  const shts = new Map<number, Sht31State>();
  const ahts = new Map<number, Common & { address: number }>();
  const sgps = new Map<number, Sgp30State & { address: number }>();
  /** `sensors_event_t` objects `getEvent` filled. */
  const events = new Map<
    number,
    { temperature: number; relative_humidity: number; pressure: number }
  >();

  /**
   * A call that ends with the library's `delay`: `act` runs once, then the
   * call waits until `delay` has passed and gives `act`'s result.
   */
  const delayed = (
    s: Common,
    method: string,
    time: number,
    delay: number,
    act: () => number,
  ): Result => {
    if (s.pending !== null && s.pending.method === method) {
      if (time < s.pending.until - 1e-12) return { wait: s.pending.until };
      const { result } = s.pending;
      s.pending = null;
      return result;
    }
    const result = act();
    if (delay <= 0) return result;
    s.pending = { method, until: time + delay, result };
    return { wait: s.pending.until };
  };
  /**
   * A call that sends something, waits `delay`, then reads: `first` runs at
   * once (its result is kept) and `then` when the call comes back after the
   * delay, so what it reads is the chip as it is by then.
   */
  const after = (
    s: Common,
    method: string,
    time: number,
    delay: number,
    first: () => number,
    then: (sent: number) => number,
  ): Result => {
    if (s.pending !== null && s.pending.method === method) {
      if (time < s.pending.until - 1e-12) return { wait: s.pending.until };
      const sent = s.pending.result;
      s.pending = null;
      return then(sent);
    }
    const sent = first();
    s.pending = { method, until: time + delay, result: sent };
    return { wait: s.pending.until };
  };

  // ---- Adafruit_BMP280 and Adafruit_BME280 ---------------------------------------------

  const boschRead = (s: BoschState, register: number, count: number, time: number): number[] => {
    if (s.cs !== null) {
      const reply = bus.spi(
        s.cs,
        [register | 0x80, ...new Array<number>(count).fill(0)],
        time,
        s.soft ?? undefined,
      );
      return reply.slice(1);
    }
    if (bus.write(s.address, [register], time) !== 0) return new Array<number>(count).fill(0xff);
    const bytes = bus.read(s.address, count, time);
    // Nothing answering: SDA floats high.
    return Array.from({ length: count }, (_, i) => bytes[i] ?? 0xff);
  };
  const boschWrite = (s: BoschState, register: number, value: number, time: number) => {
    if (s.cs !== null) bus.spi(s.cs, [register & 0x7f, value & 0xff], time, s.soft ?? undefined);
    else bus.write(s.address, [register, value & 0xff], time);
  };
  const read24 = (s: BoschState, register: number, time: number) => {
    const [a = 0, b = 0, c = 0] = boschRead(s, register, 3, time);
    return (a << 16) | (b << 8) | c;
  };
  const coefficients = (s: BoschState, time: number) => {
    const low = boschRead(s, BMX280.calibration, 26, time);
    const high = s.humidity ? boschRead(s, BMX280.humidityCalibration, 7, time) : [];
    s.calibration = parseCalibration(low, high);
  };
  /** `setSampling`: sleep, then the humidity and config registers, then ctrl_meas. */
  const sampling = (s: BoschState, args: readonly HostArg[], time: number) => {
    const h = s.humidity ? 1 : 0;
    const mode = num(args[0], 3) & 3;
    const t = num(args[1], 5) & 7;
    const p = num(args[2], 5) & 7;
    const hum = s.humidity ? num(args[3], 5) & 7 : 0;
    const filter = num(args[3 + h], 0) & 7;
    const standby = num(args[4 + h], 0) & 7;
    s.meas = (t << 5) | (p << 2) | mode;
    s.hum = hum;
    boschWrite(s, BMX280.ctrlMeas, 0, time);
    if (s.humidity) boschWrite(s, BMX280.ctrlHum, hum, time);
    boschWrite(s, BMX280.config, (standby << 5) | (filter << 2), time);
    boschWrite(s, BMX280.ctrlMeas, s.meas, time);
  };
  /** t_fine now, or null for a skipped temperature. */
  const tFine = (s: BoschState, time: number): number | null => {
    const raw = read24(s, BMX280.tempMsb, time);
    if (raw === 0x800000 || s.calibration === null) return null;
    return bmxTFine(raw >> 4, s.calibration) + s.tFineAdjust;
  };
  const temperature = (s: BoschState, time: number) => {
    const t = tFine(s, time);
    return t === null ? NaN : Math.floor((t * 5 + 128) / 256) / 100;
  };
  const pressure = (s: BoschState, time: number) => {
    const t = tFine(s, time);
    const raw = read24(s, BMX280.pressMsb, time);
    if (t === null || raw === 0x800000 || s.calibration === null) return NaN;
    return bmxPressure(raw >> 4, t, s.calibration);
  };
  const humidity = (s: BoschState, time: number) => {
    const t = tFine(s, time);
    const [a = 0, b = 0] = boschRead(s, BMX280.humMsb, 2, time);
    const raw = (a << 8) | b;
    if (t === null || raw === 0x8000 || s.calibration === null) return NaN;
    return bmxHumidity(raw, t, s.calibration);
  };
  /** How long a forced measurement takes (s), rounded up to whole milliseconds as `delay(1)` polls. */
  const forcedTime = (s: BoschState) =>
    Math.ceil(bmxMeasureTime(s.meas >> 5, (s.meas >> 2) & 7, s.hum) * 1000) / 1000;

  const boschCall = (
    cls: string,
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): Result => {
    const humidityChip = cls === 'Adafruit_BME280';
    if (m === 'new') {
      bosch.set(object, {
        humidity: humidityChip,
        address: 0x77,
        cs: args.length >= 1 ? num(args[0]) : null,
        soft:
          args.length >= 4 ? { mosi: num(args[1]), miso: num(args[2]), sck: num(args[3]) } : null,
        calibration: null,
        sensorId: 0,
        meas: 0,
        hum: 0,
        tFineAdjust: 0,
        outs: [],
        pending: null,
      });
      return 0;
    }
    const s = bosch.get(object);
    if (s === undefined) return undefined;
    const f = (v: number) => Math.fround(v);
    switch (m) {
      case 'begin': {
        if (args.length >= 1 && typeof args[0] === 'number') s.address = num(args[0]) & 0x7f;
        const want = humidityChip ? BMX280.bme280Id : num(args[1], BMX280.bmp280Id);
        // BMP280: id, coefficients, sampling, delay(100). BME280 also resets and
        // waits for the calibration to be copied first.
        return delayed(s, m, time, humidityChip ? 0.12 : 0.1, () => {
          if (s.cs === null) {
            bus.begin();
            // The library's begin probes the address first.
            if (bus.write(s.address, [], time) !== 0) return 0;
          }
          s.sensorId = boschRead(s, BMX280.chipId, 1, time)[0] ?? 0;
          if (s.sensorId !== want) return 0;
          if (humidityChip) boschWrite(s, BMX280.reset, BMX280.resetCode, time + 0.01);
          coefficients(s, time + 0.02);
          sampling(s, [], time + 0.02);
          return 1;
        });
      }
      case 'sensorID':
        return s.sensorId;
      case 'getStatus':
        return boschRead(s, BMX280.status, 1, time)[0] ?? 0;
      case 'reset':
        boschWrite(s, BMX280.reset, BMX280.resetCode, time);
        return 0;
      case 'setSampling':
        sampling(s, args, time);
        return 0;
      case 'readTemperature':
        return f(temperature(s, time));
      case 'readPressure':
        return f(pressure(s, time));
      case 'readHumidity':
        return f(humidity(s, time));
      case 'readAltitude':
        return f(altitude(pressure(s, time) / 100, num(args[0], 1013.25)));
      case 'seaLevelForAltitude':
        return f(seaLevelFor(num(args[0]), num(args[1])));
      case 'waterBoilingPoint':
        return f(waterBoilingPoint(num(args[0])));
      case 'takeForcedMeasurement':
        if ((s.meas & 3) !== 1) return 0;
        return after(
          s,
          m,
          time,
          forcedTime(s),
          () => (boschWrite(s, BMX280.ctrlMeas, s.meas, time), 1),
          () => 1,
        );
      case 'setTemperatureCompensation':
        s.tFineAdjust = Math.trunc(num(args[0]) * 5120);
        return 0;
      case 'getTemperatureCompensation':
        return f(Math.floor((s.tFineAdjust * 5) / 256) / 100);
    }
    return undefined;
  };

  // ---- Adafruit_SHT31 ---------------------------------------------------------------------

  const command16 = (address: number, command: number, time: number) =>
    bus.write(address, [(command >> 8) & 0xff, command & 0xff], time);
  /** Words with good CRCs from a read, or null. */
  const words = (bytes: readonly number[], count: number): number[] | null => {
    if (bytes.length < count * 3) return null;
    const out: number[] = [];
    for (let i = 0; i < count; i++) {
      const b = bytes.slice(i * 3, i * 3 + 2);
      if (sensirionCrc(b) !== bytes[i * 3 + 2]) return null;
      out.push((b[0]! << 8) | b[1]!);
    }
    return out;
  };
  const shtStatus = (s: Sht31State, time: number) => {
    if (command16(s.address, SHT31.readStatus, time) !== 0) return 0xffff;
    const b = bus.read(s.address, 3, time);
    return b.length < 2 ? 0xffff : (b[0]! << 8) | b[1]!;
  };

  const shtCall = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    if (m === 'new') {
      shts.set(object, {
        address: 0x44,
        temperature: NaN,
        humidity: NaN,
        outs: [],
        pending: null,
      });
      return 0;
    }
    const s = shts.get(object);
    if (s === undefined) return undefined;
    /** `readTempHum`: a high-repeatability measurement, delay(20), then six bytes with CRCs. */
    const measure = (then: () => number) =>
      after(
        s,
        m,
        time,
        0.02,
        () => command16(s.address, SHT31.singleHigh, time),
        () => {
          const w = words(bus.read(s.address, 6, time), 2);
          s.temperature = w === null ? NaN : (((4375 * w[0]!) >> 14) - 4500) / 100;
          s.humidity = w === null ? NaN : ((625 * w[1]!) >> 12) / 100;
          s.outs = [s.temperature, s.humidity];
          return then();
        },
      );
    switch (m) {
      case 'begin':
        bus.begin();
        if (args.length >= 1) s.address = num(args[0]) & 0x7f;
        // The address must answer; then reset(), delay(10), and readStatus() must too.
        return delayed(s, m, time, 0.01, () => {
          if (bus.write(s.address, [], time) !== 0) return 0;
          command16(s.address, SHT31.softReset, time);
          return shtStatus(s, time + 0.01) !== 0xffff ? 1 : 0;
        });
      case 'readTemperature':
        return measure(() => Math.fround(s.temperature));
      case 'readHumidity':
        return measure(() => Math.fround(s.humidity));
      case 'readBoth':
        return measure(() => (Number.isNaN(s.temperature) ? 0 : 1));
      case 'readBoth#0':
        return Math.fround(s.outs[0] ?? NaN);
      case 'readBoth#1':
        return Math.fround(s.outs[1] ?? NaN);
      case 'heater':
        return delayed(s, m, time, 0.001, () => {
          command16(s.address, num(args[0]) ? SHT31.heaterOn : SHT31.heaterOff, time);
          return 0;
        });
      case 'isHeaterEnabled':
        return (shtStatus(s, time) >> 13) & 1;
      case 'readStatus':
        return shtStatus(s, time);
      case 'reset':
        return delayed(s, m, time, 0.01, () => {
          command16(s.address, SHT31.softReset, time);
          return 0;
        });
    }
    return undefined;
  };

  // ---- Adafruit_AHTX0 -----------------------------------------------------------------------

  const ahtCall = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    let s = ahts.get(object);
    if (s === undefined) {
      s = { address: 0x38, outs: [], pending: null };
      ahts.set(object, s);
    }
    const st = s;
    const status = (at: number) => bus.read(st.address, 1, at)[0] ?? 0xff;
    switch (m) {
      case 'begin':
        if (args.length >= 3) st.address = num(args[2]) & 0x7f;
        bus.begin();
        // delay(20), soft reset, delay(20), wait while busy, calibrate, wait, then CAL must be set.
        return delayed(st, m, time, 0.06, () => {
          if (bus.write(st.address, [AHT20.softReset], time + 0.02) !== 0) return 0;
          bus.write(st.address, [AHT20.initialise, 0x08, 0x00], time + 0.04);
          return (status(time + 0.05) & AHT20.calibrated) !== 0 ? 1 : 0;
        });
      case 'getStatus':
        return status(time);
      case 'getEvent': {
        const [humidityEvent, temperatureEvent] = [num(args[0]), num(args[1])];
        // Trigger, wait while busy (80 ms), then six bytes after the status.
        return after(
          st,
          m,
          time,
          AHT20.measureTime,
          () => bus.write(st.address, [AHT20.trigger, 0x33, 0x00], time),
          (sent) => {
            const d = bus.read(st.address, 7, time);
            if (sent !== 0 || d.length < 6) return 0;
            const h = ((d[1]! << 12) | (d[2]! << 4) | (d[3]! >> 4)) / 0x100000;
            const t = (((d[3]! & 0x0f) << 16) | (d[4]! << 8) | d[5]!) / 0x100000;
            const event = (id: number) => {
              const e = events.get(id) ?? { temperature: 0, relative_humidity: 0, pressure: 0 };
              events.set(id, e);
              return e;
            };
            event(humidityEvent).relative_humidity = Math.fround(h * 100);
            event(temperatureEvent).temperature = Math.fround(t * 200 - 50);
            return 1;
          },
        );
      }
    }
    return undefined;
  };

  // ---- Adafruit_SGP30 -----------------------------------------------------------------------

  /** `readWordFromCommand`: a command, the delay, then `count` words with their CRCs. */
  const sgpWords = (
    s: Sgp30State & { address: number },
    method: string,
    command: readonly number[],
    delay: number,
    count: number,
    time: number,
    use: (w: number[]) => void,
  ): Result =>
    after(
      s,
      method,
      time,
      delay,
      () => bus.write(s.address, command, time),
      (sent) => {
        if (sent !== 0) return 0;
        if (count === 0) return 1;
        const w = words(bus.read(s.address, count * 3, time), count);
        if (w === null) return 0;
        use(w);
        return 1;
      },
    );

  const sgpCall = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    let s = sgps.get(object);
    if (s === undefined) {
      s = { address: 0x58, TVOC: 0, eCO2: 0, rawH2: 0, rawEthanol: 0, outs: [], pending: null };
      sgps.set(object, s);
    }
    const st = s;
    const crcWord = (v: number) => {
      const b = [(v >> 8) & 0xff, v & 0xff];
      return [...b, sensirionCrc(b)];
    };
    switch (m) {
      case 'begin':
        bus.begin();
        // The serial number, then the feature set (0x0020), then IAQinit unless told not to.
        return delayed(st, m, time, 0.03, () => {
          if (bus.write(st.address, [0x36, 0x82], time) !== 0) return 0;
          if (words(bus.read(st.address, 9, time + 0.001), 3) === null) return 0;
          bus.write(st.address, [0x20, 0x2f], time + 0.001);
          const f = words(bus.read(st.address, 3, time + 0.012), 1);
          if (f === null || (f[0]! & 0xf0) !== SGP30.features) return 0;
          if (args.length >= 2 && num(args[1]) === 0) return 1;
          return bus.write(st.address, [0x20, 0x03], time + 0.012) === 0 ? 1 : 0;
        });
      case 'IAQinit':
        return sgpWords(st, m, [0x20, 0x03], 0.01, 0, time, () => undefined);
      case 'IAQmeasure':
        return sgpWords(st, m, [0x20, 0x08], 0.012, 2, time, (w) => {
          st.eCO2 = w[0]!;
          st.TVOC = w[1]!;
        });
      case 'IAQmeasureRaw':
        return sgpWords(st, m, [0x20, 0x50], 0.025, 2, time, (w) => {
          st.rawH2 = w[0]!;
          st.rawEthanol = w[1]!;
        });
      case 'getIAQBaseline':
        return sgpWords(st, m, [0x20, 0x15], 0.01, 2, time, (w) => {
          st.outs = [w[0]!, w[1]!];
        });
      case 'getIAQBaseline#0':
        return st.outs[0] ?? 0;
      case 'getIAQBaseline#1':
        return st.outs[1] ?? 0;
      case 'setIAQBaseline': {
        const eco2 = num(args[0]) & 0xffff;
        const tvoc = num(args[1]) & 0xffff;
        const command = [0x20, 0x1e, ...crcWord(tvoc), ...crcWord(eco2)];
        return sgpWords(st, m, command, 0.01, 0, time, () => undefined);
      }
      case 'setHumidity': {
        const absolute = num(args[0]);
        if (absolute > 256000) return 0;
        const scaled = Math.trunc((absolute * 256 * 16777) / 2 ** 24) & 0xffff;
        return sgpWords(st, m, [0x20, 0x61, ...crcWord(scaled)], 0.01, 0, time, () => undefined);
      }
      case 'TVOC':
      case 'eCO2':
      case 'rawH2':
      case 'rawEthanol':
        return st[m];
    }
    return undefined;
  };

  return {
    /** A call to one of these libraries, or undefined if none has it. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number): Result {
      switch (cls) {
        case 'Adafruit_BMP280':
        case 'Adafruit_BME280':
          return boschCall(cls, m, object, args, time);
        case 'Adafruit_SHT31':
          return shtCall(m, object, args, time);
        case 'Adafruit_AHTX0':
          return ahtCall(m, object, args, time);
        case 'Adafruit_SGP30':
          return sgpCall(m, object, args, time);
        case 'sensors_event_t': {
          // Only the events these sensors filled: another library's (the
          // motion sensors', #239) are its own to answer.
          const e = events.get(object);
          if (!e) return undefined;
          if (m === 'temperature') return e.temperature;
          if (m === 'relative_humidity') return e.relative_humidity;
          if (m === 'pressure') return e.pressure;
          return undefined;
        }
      }
      return undefined;
    },
    reset() {
      bosch.clear();
      shts.clear();
      ahts.clear();
      sgps.clear();
      events.clear();
    },
  };
}
