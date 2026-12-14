import {
  colourReading,
  colourStimulus,
  colourValue,
  type DigitalBlockElement,
  type StimulusValue,
} from '../model';
import type { BusHub } from './bus';
import type { LogicContext, LogicModel } from './logic';

/**
 * Light and colour sensors (#237, ADR-0092). The three I2C chips answer the
 * board through the bus hub (ADR-0063) from a register map like the real
 * chip's, so a board's library (`light-sensor-libraries.ts`) reads them byte
 * by byte, as the real Arduino and MicroPython drivers do, and every wiring
 * mistake the hub knows (address, swapped lines, pull-ups, ground) loses the
 * message. The TCS3200 has no bus: its OUT Pin is a square wave whose
 * frequency follows the light, which `pulseIn` and the oscilloscope measure.
 *
 * Each reads its Stimuli when a board asks (the engine changes `ctx.stimuli`
 * in place), so a reading follows the Settings panel at once.
 */

type Stimuli = Readonly<Record<string, StimulusValue>>;

// ---- shared: what the photodiodes see ---------------------------------------------

/** Light a module's white LED adds to what is in front of it, as a brightness (0–1 scale). */
export const MODULE_LED_LIGHT = 0.5;

/**
 * The linear light on each photodiode for a colour Stimulus, with `extra`
 * light from the module's own LED added to the Stimulus's brightness.
 */
export function photodiodes(
  stimuli: Stimuli,
  extra = 0,
): { red: number; green: number; blue: number; clear: number } {
  const seen = colourStimulus(stimuli, 'colour');
  const lit = colourReading(colourValue(seen.r, seen.g, seen.b, 1));
  const k = seen.brightness + extra;
  return { red: lit.red * k, green: lit.green * k, blue: lit.blue * k, clear: lit.clear * k };
}

/** Counts per integration cycle at 1× gain for fully lit white (calibrated so 50 ms at 4× reads about 8400). */
export const COUNTS_PER_CYCLE = 100;

/** An RGBC reading: counts for a channel's light, gain and integration cycles, saturating as the chip does. */
export function colourCounts(light: number, gain: number, cycles: number, perCycleMax: number) {
  const max = Math.min(65535, perCycleMax * cycles);
  return Math.max(0, Math.min(max, Math.round(light * gain * cycles * COUNTS_PER_CYCLE)));
}

const stimulusNumber = (stimuli: Stimuli, name: string, fallback: number) => {
  const v = stimuli[name];
  return typeof v === 'number' ? v : fallback;
};

/** Registers the block as an I2C device on its SDA and SCL Nets. */
function onBus(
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

// ---- BH1750 ---------------------------------------------------------------------

/** BH1750 opcodes. */
export const BH1750 = {
  powerDown: 0x00,
  powerOn: 0x01,
  reset: 0x07,
  continuousHigh: 0x10,
  continuousHigh2: 0x11,
  continuousLow: 0x13,
  oneTimeHigh: 0x20,
  oneTimeHigh2: 0x21,
  oneTimeLow: 0x23,
  /** The measurement-time register's default. */
  defaultMtreg: 69,
} as const;

/** How long a measurement takes (s) in a mode, at the default measurement time. */
export function bh1750MeasureTime(mode: number, mtreg: number = BH1750.defaultMtreg): number {
  const low = (mode & 0x03) === 0x03;
  return (low ? 0.016 : 0.12) * (mtreg / BH1750.defaultMtreg);
}

/** The 16-bit count a BH1750 gives for `lux` in a mode (as the datasheet's lux = count / 1.2). */
export function bh1750Count(
  lux: number,
  mode: number,
  mtreg: number = BH1750.defaultMtreg,
): number {
  const raw = Math.max(0, lux) * 1.2 * (mtreg / BH1750.defaultMtreg);
  const low = (mode & 0x03) === 0x03;
  const high2 = (mode & 0x03) === 0x01;
  // Low resolution counts in steps of 4 lx; high resolution 2 counts each lx/2.
  const count = low ? Math.floor(raw / 4.8) * 4.8 : high2 ? raw * 2 : raw;
  return Math.min(0xffff, Math.round(count));
}

/**
 * A BH1750 on I2C (#237): 0x23, or 0x5C while ADDR is high. A mode opcode
 * starts measuring; the result is ready after the measurement time, and a
 * one-time mode then powers down holding it.
 */
export function bh1750Sensor(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let addrHigh = false;
  let on = false;
  let mode: number | null = null;
  let mtreg: number = BH1750.defaultMtreg;
  let readyAt = Infinity;
  let data = 0;
  const lux = () => stimulusNumber(stimuli, 'light', 300);

  const latest = (time: number) => {
    if (mode === null || time < readyAt - 1e-12) return data;
    data = bh1750Count(lux(), mode, mtreg);
    if (mode >= BH1750.oneTimeHigh) {
      // One measurement, then power down holding it.
      mode = null;
      on = false;
    }
    return data;
  };

  onBus(element, bus, {
    address: () => (addrHigh ? (params.addressHigh ?? 0x5c) : (params.address ?? 0x23)),
    write(bytes, time) {
      for (const b of bytes) {
        latest(time);
        if (b === BH1750.powerDown) {
          on = false;
          mode = null;
        } else if (b === BH1750.powerOn) on = true;
        else if (b === BH1750.reset) {
          if (on) data = 0;
        } else if ((b & 0xf8) === 0x40) mtreg = (mtreg & 0x1f) | ((b & 0x07) << 5);
        else if ((b & 0xe0) === 0x60) mtreg = (mtreg & 0xe0) | (b & 0x1f);
        else if ([0x10, 0x11, 0x13, 0x20, 0x21, 0x23].includes(b)) {
          on = true;
          mode = b;
          readyAt = time + bh1750MeasureTime(b, mtreg);
        }
      }
    },
    read(count, time) {
      const value = latest(time);
      return [value >> 8, value & 0xff].slice(0, count);
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      addrHigh = ctx.inputs.addr === true;
      if (cause.type === 'power') {
        on = false;
        mode = null;
        mtreg = BH1750.defaultMtreg;
        data = 0;
      }
    },
    report() {
      return {
        address: addrHigh ? (params.addressHigh ?? 0x5c) : (params.address ?? 0x23),
        lux: lux(),
        measuring: on,
      };
    },
  };
}

// ---- TCS34725 ------------------------------------------------------------------------

/** TCS34725 register addresses, the command bit and the bits of ENABLE and STATUS. */
export const TCS34725 = {
  command: 0x80,
  autoIncrement: 0x20,
  special: 0x60,
  clearInterrupt: 0x66,
  ENABLE: 0x00,
  ATIME: 0x01,
  WTIME: 0x03,
  AILTL: 0x04,
  AIHTL: 0x06,
  PERS: 0x0c,
  CONFIG: 0x0d,
  CONTROL: 0x0f,
  ID: 0x12,
  STATUS: 0x13,
  CDATAL: 0x14,
  PON: 0x01,
  AEN: 0x02,
  AIEN: 0x10,
  AVALID: 0x01,
  AINT: 0x10,
  /** The TCS34725's ID register (0x4D on the TCS34727). */
  id: 0x44,
  /** One integration cycle (s). */
  cycle: 0.0024,
} as const;

/** The TCS34725's and APDS-9960's gain settings by CONTROL value. */
export const TCS_GAINS = [1, 4, 16, 60] as const;
export const APDS_GAINS = [1, 4, 16, 64] as const;

/**
 * A TCS34725 on I2C at 0x29 (#237): red, green, blue and clear counts from
 * the colour Stimulus, lit by the module's white LED unless its LED Pin is
 * held low, with the gain and integration time the board sets. With AIEN,
 * INT goes low while the clear count is outside the board's limits, until
 * the board clears it.
 */
export function tcs34725Sensor(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  const regs = new Uint8Array(32);
  let pointer = 0;
  let increment = false;
  let ledOn = true;
  /** When integrating started (PON and AEN both set), or null. */
  let since: number | null = null;
  let cycleWake = false;

  const reset = () => {
    regs.fill(0);
    regs[TCS34725.ATIME] = 0xff;
    regs[TCS34725.WTIME] = 0xff;
    regs[TCS34725.ID] = TCS34725.id;
    since = null;
  };
  reset();

  const cycles = () => 256 - regs[TCS34725.ATIME]!;
  const integration = () => cycles() * TCS34725.cycle;
  const running = () =>
    (regs[TCS34725.ENABLE]! & (TCS34725.PON | TCS34725.AEN)) === (TCS34725.PON | TCS34725.AEN);
  const counts = () => {
    const light = photodiodes(stimuli, ledOn ? MODULE_LED_LIGHT : 0);
    const gain = TCS_GAINS[regs[TCS34725.CONTROL]! & 0x03]!;
    const n = cycles();
    return {
      clear: colourCounts(light.clear, gain, n, 1024),
      red: colourCounts(light.red, gain, n, 1024),
      green: colourCounts(light.green, gain, n, 1024),
      blue: colourCounts(light.blue, gain, n, 1024),
    };
  };
  const valid = (time: number) => since !== null && time >= since + integration() - 1e-12;
  const word = (at: number) => regs[at]! | (regs[at + 1]! << 8);

  /** Fills STATUS and the data registers as they are at `time`. */
  const refresh = (time: number) => {
    if (!valid(time)) {
      regs[TCS34725.STATUS] = regs[TCS34725.STATUS]! & TCS34725.AINT;
      return;
    }
    const c = counts();
    [c.clear, c.red, c.green, c.blue].forEach((v, i) => {
      regs[TCS34725.CDATAL + 2 * i] = v & 0xff;
      regs[TCS34725.CDATAL + 2 * i + 1] = v >> 8;
    });
    let status = TCS34725.AVALID | (regs[TCS34725.STATUS]! & TCS34725.AINT);
    const outside = c.clear < word(TCS34725.AILTL) || c.clear > word(TCS34725.AIHTL);
    if (regs[TCS34725.ENABLE]! & TCS34725.AIEN && outside) status |= TCS34725.AINT;
    regs[TCS34725.STATUS] = status;
  };

  const drive = (ctx: LogicContext) => {
    const low = (regs[TCS34725.STATUS]! & TCS34725.AINT) !== 0;
    ctx.drive('int', !low);
  };

  onBus(element, bus, {
    address: () => params.address ?? 0x29,
    write(bytes, time) {
      if (bytes.length === 0) return;
      const cmd = bytes[0]!;
      if ((cmd & TCS34725.command) === 0) return;
      if ((cmd & 0x60) === TCS34725.special) {
        if ((cmd & 0x1f) === 0x06) regs[TCS34725.STATUS] = regs[TCS34725.STATUS]! & ~TCS34725.AINT;
        return;
      }
      const wasRunning = running();
      pointer = cmd & 0x1f;
      increment = (cmd & 0x60) === TCS34725.autoIncrement;
      for (const b of bytes.slice(1)) {
        // ID and STATUS are read-only.
        if (pointer !== TCS34725.ID && pointer !== TCS34725.STATUS) regs[pointer] = b & 0xff;
        if (increment) pointer = (pointer + 1) & 0x1f;
      }
      // Integration starts when PON and AEN are both set, and again for a new time or gain.
      const restarts = (cmd & 0x1f) === TCS34725.ATIME || (cmd & 0x1f) === TCS34725.CONTROL;
      if (!running()) since = null;
      else if (!wasRunning || (restarts && bytes.length > 1)) since = time;
    },
    read(count, time) {
      refresh(time);
      const out: number[] = [];
      // Reads always step on (the drivers read 16-bit data without the auto-increment type).
      for (let i = 0; i < count; i++) {
        out.push(regs[pointer]!);
        pointer = (pointer + 1) & 0x1f;
      }
      return out;
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      ledOn = ctx.inputs.led !== false;
      if (cause.type === 'power') {
        reset();
        cycleWake = false;
      }
      if (cause.type === 'wake' && cause.tag === 'cycle') cycleWake = false;
      // While AIEN is set, look again after every integration cycle.
      if (since !== null && regs[TCS34725.ENABLE]! & TCS34725.AIEN && !cycleWake) {
        cycleWake = true;
        ctx.wake(ctx.time + integration(), 'cycle');
      }
      refresh(ctx.time);
      drive(ctx);
    },
    report(time) {
      refresh(time);
      return { led: ledOn, clear: word(TCS34725.CDATAL) };
    },
  };
}

// ---- TCS3200 --------------------------------------------------------------------------

/**
 * The TCS3200's output frequency (Hz) at 100% scaling for fully lit white
 * through a filter; with the module's LEDs on as well, white reads up to
 * about 1.5 times this. At 20% scaling, white then gives a pulse of about
 * 20–35 µs, as the real module does on a white card.
 */
export const TCS3200_FULL_SCALE = 75_000;
/** The output's frequency in the dark (Hz at 100%). */
export const TCS3200_DARK = 10;

/** Output scaling by S0 and S1: off, 2%, 20% or 100%. */
export function tcs3200Scale(s0: boolean, s1: boolean): number {
  if (!s0 && !s1) return 0;
  if (!s0 && s1) return 0.02;
  if (s0 && !s1) return 0.2;
  return 1;
}

/** Which photodiodes S2 and S3 pick: LL red, LH blue, HL clear, HH green. */
export function tcs3200Filter(s2: boolean, s3: boolean): 'red' | 'blue' | 'clear' | 'green' {
  if (!s2) return s3 ? 'blue' : 'red';
  return s3 ? 'green' : 'clear';
}

/** The TCS3200's output frequency (Hz) for its inputs and what it sees; 0 when it is off. */
export function tcs3200Frequency(
  stimuli: Stimuli,
  inputs: Readonly<Record<string, boolean>>,
): number {
  const scale = tcs3200Scale(inputs.s0 === true, inputs.s1 === true);
  if (scale === 0 || inputs.oe === true) return 0;
  const light = photodiodes(stimuli, MODULE_LED_LIGHT);
  const channel = light[tcs3200Filter(inputs.s2 === true, inputs.s3 === true)];
  return scale * (TCS3200_FULL_SCALE * channel + TCS3200_DARK);
}

/**
 * A TCS3200 (#237): OUT is a 50% square wave at `tcs3200Frequency`, which
 * follows S0–S3 and the colour from the next edge on. OE high or S0 and S1
 * both low (power-down) let OUT float.
 */
export function tcs3200Sensor(): LogicModel {
  let level = false;
  let running = false;
  /** Wakes from an earlier run of the wave are stale once this moves on. */
  let generation = 0;
  let frequency = 0;

  return {
    update(ctx, cause) {
      frequency = tcs3200Frequency(ctx.stimuli, ctx.inputs);
      if (cause.type === 'power') {
        running = false;
        generation++;
      }
      if (frequency <= 0) {
        if (running) {
          running = false;
          generation++;
          ctx.release('out');
        } else if (cause.type === 'power') ctx.release('out');
        return;
      }
      if (cause.type === 'wake') {
        if (cause.tag !== `edge:${generation}` || !running) return;
        level = !level;
        ctx.drive('out', level);
        ctx.wake(ctx.time + 1 / (2 * frequency), `edge:${generation}`);
        return;
      }
      if (!running) {
        running = true;
        generation++;
        level = false;
        ctx.drive('out', level);
        ctx.wake(ctx.time + 1 / (2 * frequency), `edge:${generation}`);
      }
    },
    report() {
      return { frequency };
    },
  };
}

// ---- APDS-9960 -----------------------------------------------------------------------

/** APDS-9960 registers and bits. */
export const APDS9960 = {
  ENABLE: 0x80,
  ATIME: 0x81,
  PILT: 0x89,
  PIHT: 0x8b,
  PERS: 0x8c,
  CONTROL: 0x8f,
  ID: 0x92,
  STATUS: 0x93,
  CDATAL: 0x94,
  PDATA: 0x9c,
  GCONF4: 0xab,
  GFLVL: 0xae,
  GSTATUS: 0xaf,
  PICLEAR: 0xe5,
  CICLEAR: 0xe6,
  AICLEAR: 0xe7,
  GFIFO_U: 0xfc,
  PON: 0x01,
  AEN: 0x02,
  PEN: 0x04,
  AIEN: 0x10,
  PIEN: 0x20,
  GEN: 0x40,
  AVALID: 0x01,
  PVALID: 0x02,
  GINT: 0x04,
  AINT: 0x10,
  PINT: 0x20,
  GMODE: 0x01,
  GIEN: 0x02,
  GVALID: 0x01,
  id: 0xab,
  /** One ALS integration cycle (s). */
  cycle: 0.00278,
  /** Datasets the gesture FIFO holds. */
  fifoSize: 32,
} as const;

/** The gesture directions, in the order of the gesture Stimuli and of `APDS9960_UP` … (1–4). */
export const GESTURE_DIRECTIONS = ['up', 'down', 'left', 'right'] as const;
export type GestureDirection = (typeof GESTURE_DIRECTIONS)[number];

/** Datasets (U, D, L, R) a hand sweeping across in `direction` leaves in the FIFO. */
export const GESTURE_DATASETS = 8;

/**
 * The FIFO datasets for a swipe: the side the hand moves away from sees it
 * first and the side it moves towards last, so the difference between the
 * two pairs of photodiodes changes sign during the swipe.
 */
export function gestureDatasets(direction: GestureDirection): number[][] {
  const bump = (t: number) =>
    t <= 0 || t >= GESTURE_DATASETS ? 0 : Math.sin((Math.PI * t) / GESTURE_DATASETS);
  const out: number[][] = [];
  for (let i = 0; i < GESTURE_DATASETS; i++) {
    const t = i + 0.5;
    const early = Math.round(20 + 200 * bump(t + 1.5));
    const late = Math.round(20 + 200 * bump(t - 1.5));
    const middle = Math.round(20 + 200 * bump(t));
    const u = direction === 'up' ? late : direction === 'down' ? early : middle;
    const d = direction === 'up' ? early : direction === 'down' ? late : middle;
    const l = direction === 'left' ? late : direction === 'right' ? early : middle;
    const r = direction === 'left' ? early : direction === 'right' ? late : middle;
    out.push([u, d, l, r]);
  }
  return out;
}

/**
 * Which way a swipe went, from its FIFO datasets (U, D, L, R), as the
 * gesture drivers work it out: how the up–down and left–right balance
 * changes from the first dataset to the last. Null if it can't tell.
 */
export function decodeGesture(datasets: readonly (readonly number[])[]): GestureDirection | null {
  const strong = datasets.filter((d) => d.some((v) => v > 30));
  if (strong.length < 2) return null;
  const ratio = (a: number, b: number) => ((a - b) * 100) / Math.max(1, a + b);
  const first = strong[0]!;
  const last = strong[strong.length - 1]!;
  const ud = ratio(last[0]!, last[1]!) - ratio(first[0]!, first[1]!);
  const lr = ratio(last[3]!, last[2]!) - ratio(first[3]!, first[2]!);
  if (Math.max(Math.abs(ud), Math.abs(lr)) < 13) return null;
  if (Math.abs(ud) >= Math.abs(lr)) return ud > 0 ? 'up' : 'down';
  return lr > 0 ? 'right' : 'left';
}

/** APDS-9960 proximity (0–255) for something `cm` away: brighter IR echo the nearer it is. */
export function apdsProximity(cm: number): number {
  if (cm >= 20) return 0;
  return Math.max(0, Math.min(255, Math.round(255 * (1.5 / Math.max(cm, 0.1)) ** 2)));
}

/**
 * An APDS-9960 on I2C at 0x39 (#237): proximity from the distance Stimulus,
 * colour counts from the colour Stimulus, and a swipe for each press of a
 * gesture Stimulus while the gesture engine is on. INT goes low on a
 * gesture (GIEN), a proximity outside its limits (PIEN) or a clear count
 * outside its limits (AIEN), until the board reads the FIFO or clears it.
 */
export function apds9960Sensor(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  const regs = new Uint8Array(256);
  let pointer = 0;
  const fifo: number[][] = [];
  /** Bytes of the FIFO's first dataset already read. */
  let fifoByte = 0;
  let alsSince: number | null = null;
  const pressed = new Set<string>();

  const reset = () => {
    regs.fill(0);
    regs[APDS9960.ATIME] = 0xff;
    regs[APDS9960.ID] = APDS9960.id;
    fifo.length = 0;
    fifoByte = 0;
    alsSince = null;
  };
  reset();

  const enabled = (bit: number) =>
    (regs[APDS9960.ENABLE]! & APDS9960.PON) !== 0 && (regs[APDS9960.ENABLE]! & bit) !== 0;
  const cycles = () => 256 - regs[APDS9960.ATIME]!;
  const proximity = () => apdsProximity(stimulusNumber(stimuli, 'distance', 20));

  /** STATUS, the data registers and the gesture level as they are at `time`. */
  const refresh = (time: number) => {
    let status = regs[APDS9960.STATUS]! & (APDS9960.AINT | APDS9960.PINT);
    if (
      enabled(APDS9960.AEN) &&
      alsSince !== null &&
      time >= alsSince + cycles() * APDS9960.cycle
    ) {
      const light = photodiodes(stimuli);
      const gain = APDS_GAINS[regs[APDS9960.CONTROL]! & 0x03]!;
      const n = cycles();
      const c = [light.clear, light.red, light.green, light.blue].map((v) =>
        colourCounts(v, gain, n, 1025),
      );
      c.forEach((v, i) => {
        regs[APDS9960.CDATAL + 2 * i] = v & 0xff;
        regs[APDS9960.CDATAL + 2 * i + 1] = v >> 8;
      });
      status |= APDS9960.AVALID;
    }
    if (enabled(APDS9960.PEN)) {
      const p = proximity();
      regs[APDS9960.PDATA] = p;
      status |= APDS9960.PVALID;
      if (enabled(APDS9960.PIEN) && (p < regs[APDS9960.PILT]! || p > regs[APDS9960.PIHT]!))
        status |= APDS9960.PINT;
    }
    if (fifo.length > 0) status |= APDS9960.GINT;
    regs[APDS9960.STATUS] = status;
    regs[APDS9960.GFLVL] = fifo.length;
    regs[APDS9960.GSTATUS] = fifo.length > 0 ? APDS9960.GVALID : 0;
  };

  const interrupt = () => {
    const s = regs[APDS9960.STATUS]!;
    const gien = (regs[APDS9960.GCONF4]! & APDS9960.GIEN) !== 0;
    return (
      ((s & APDS9960.GINT) !== 0 && gien) ||
      ((s & APDS9960.PINT) !== 0 && enabled(APDS9960.PIEN)) ||
      ((s & APDS9960.AINT) !== 0 && enabled(APDS9960.AIEN))
    );
  };

  const readByte = (): number => {
    if (pointer >= APDS9960.GFIFO_U) {
      const set = fifo[0];
      const value = set?.[fifoByte] ?? 0;
      fifoByte++;
      if (fifoByte >= 4) {
        fifoByte = 0;
        fifo.shift();
      }
      pointer = pointer === 0xff ? APDS9960.GFIFO_U : pointer + 1;
      return value;
    }
    const value = regs[pointer]!;
    pointer = (pointer + 1) & 0xff;
    return value;
  };

  onBus(element, bus, {
    address: () => params.address ?? 0x39,
    write(bytes, time) {
      if (bytes.length === 0) return;
      pointer = bytes[0]!;
      if (bytes.length === 1) {
        // An address on its own: a clear command, or where the next read starts.
        const status = regs[APDS9960.STATUS] ?? 0;
        if (pointer === APDS9960.PICLEAR) regs[APDS9960.STATUS] = status & ~APDS9960.PINT;
        else if (pointer === APDS9960.CICLEAR) regs[APDS9960.STATUS] = status & ~APDS9960.AINT;
        else if (pointer === APDS9960.AICLEAR)
          regs[APDS9960.STATUS] = status & ~(APDS9960.PINT | APDS9960.AINT);
        if (pointer >= APDS9960.GFIFO_U) fifoByte = (pointer - APDS9960.GFIFO_U) % 4;
        return;
      }
      const wasAls = enabled(APDS9960.AEN);
      for (const b of bytes.slice(1)) {
        if (pointer !== APDS9960.ID && pointer !== APDS9960.STATUS && pointer < APDS9960.GFIFO_U)
          regs[pointer] = b & 0xff;
        pointer = (pointer + 1) & 0xff;
      }
      if (!enabled(APDS9960.AEN)) alsSince = null;
      else if (!wasAls || alsSince === null) alsSince = time;
      // Turning the gesture engine off empties the FIFO.
      if (!enabled(APDS9960.GEN)) fifo.length = 0;
    },
    read(count, time) {
      refresh(time);
      const out: number[] = [];
      for (let i = 0; i < count; i++) out.push(readByte());
      return out;
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        reset();
        pressed.clear();
      }
      if (cause.type === 'stimulus') {
        const index = (['swipeUp', 'swipeDown', 'swipeLeft', 'swipeRight'] as const).indexOf(
          cause.name as 'swipeUp',
        );
        if (index >= 0) {
          const down = ctx.stimuli[cause.name] === true;
          // A swipe happens as the button goes down; letting go does nothing.
          if (down && !pressed.has(cause.name) && enabled(APDS9960.GEN)) {
            for (const set of gestureDatasets(GESTURE_DIRECTIONS[index]!)) {
              if (fifo.length < APDS9960.fifoSize) fifo.push(set);
            }
          }
          if (down) pressed.add(cause.name);
          else pressed.delete(cause.name);
        }
      }
      refresh(ctx.time);
      ctx.drive('int', !interrupt());
    },
    report(time) {
      refresh(time);
      return { proximity: regs[APDS9960.PDATA]!, gestures: fifo.length };
    },
  };
}
