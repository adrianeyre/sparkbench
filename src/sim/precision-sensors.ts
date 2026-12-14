import {
  colourReading,
  colourStimulus,
  colourValue,
  PAJ7620_GESTURES,
  type DigitalBlockElement,
  type StimulusValue,
} from '../model';
import type { BusHub, UartPort } from './bus';
import type { LogicContext, LogicModel } from './logic';

const rad = (deg: number) => (deg * Math.PI) / 180;

/**
 * What an accelerometer at rest measures (in g) for a roll and pitch (°):
 * the reaction to gravity, straight up, in the sensor's axes. Flat it reads
 * (0, 0, 1); the usual `atan2(ay, az)` and `atan2(−ax, √(ay² + az²))` give
 * the roll and pitch back.
 */
export function tiltGravity(roll: number, pitch: number): { x: number; y: number; z: number } {
  const r = rad(roll);
  const p = rad(pitch);
  return { x: -Math.sin(p), y: Math.sin(r) * Math.cos(p), z: Math.cos(r) * Math.cos(p) };
}

/** The Earth's field (gauss) the compasses see: about 0.2 G north and 0.45 G down, as in Britain. */
const EARTH_FIELD = { horizontal: 0.2, down: 0.45 } as const;

/**
 * The field in a flat compass's axes for a heading (compass degrees,
 * clockwise from north): +X forward, +Y to its left, +Z up. So
 * `atan2(y, x)`, as compass libraries work it out, gives the heading back.
 */
export function headingField(heading: number): { x: number; y: number; z: number } {
  const h = rad(heading);
  return {
    x: EARTH_FIELD.horizontal * Math.cos(h),
    y: EARTH_FIELD.horizontal * Math.sin(h),
    z: -EARTH_FIELD.down,
  };
}

/**
 * More precise light, motion and distance sensors (#282). The I2C chips
 * (TSL2561, VEML7700, AS7341, MPU9250 with its AK8963 compass, BNO055,
 * PAJ7620, TF-Luna with CONFIG grounded, INA226) answer the board through
 * the bus hub (ADR-0063) from a register map like the real chip's, so a
 * board's library (`precision-sensor-libraries.ts`, and the MicroPython
 * drivers in `python/precision-sensor-modules.ts`) reads them byte by byte,
 * and every wiring mistake the hub knows (address, swapped lines, pull-ups,
 * ground) loses the message. A TF-Luna with CONFIG open sends its 9-byte
 * frames on TXD instead, 100 a second at 115200 baud, through the hub's
 * UART, to whichever board's RX is on that Net.
 *
 * Each reads its Stimuli when a board asks (the engine changes `ctx.stimuli`
 * in place, and an Arena Run sets the IMUs' and the lidar's quietly from the
 * robot's pose, ADR-0106). The slotted speed sensor is a small digital block
 * whose OUT pulses 20 times a turn of its wheel.
 */

type Stimuli = Readonly<Record<string, StimulusValue>>;

const num = (stimuli: Stimuli, name: string, fallback = 0) => {
  const v = stimuli[name];
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const int16 = (v: number) => clamp(Math.round(v), -32768, 32767);
/** A signed 16-bit value as two bytes, low byte first. */
const loHi = (v: number) => {
  const w = int16(v) & 0xffff;
  return [w & 0xff, w >> 8];
};
const hiLo = (v: number) => {
  const w = int16(v) & 0xffff;
  return [w >> 8, w & 0xff];
};
const u16 = (v: number) => clamp(Math.round(v), 0, 0xffff);

/** Registers the block as an I2C device on its SDA and SCL Nets, at the address `address()` gives (−1: none). */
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

/** A register map whose pointer steps on after each byte. */
class Registers {
  readonly regs: Uint8Array;
  pointer = 0;
  constructor(size: number) {
    this.regs = new Uint8Array(size);
  }
  get(at: number): number {
    return this.regs[at] ?? 0;
  }
  set(at: number, value: number): void {
    if (at >= 0 && at < this.regs.length) this.regs[at] = value & 0xff;
  }
  /** Bytes from `at` on. */
  setAll(at: number, bytes: readonly number[]): void {
    bytes.forEach((b, i) => this.set(at + i, b));
  }
}

// ---- TSL2561 --------------------------------------------------------------------------

/** TSL2561 registers and command bits. */
export const TSL2561 = {
  COMMAND: 0x80,
  CLEAR: 0x40,
  WORD: 0x20,
  CONTROL: 0x00,
  TIMING: 0x01,
  THRESHLOW: 0x02,
  THRESHHIGH: 0x04,
  INTERRUPT: 0x06,
  ID: 0x0a,
  DATA0: 0x0c,
  DATA1: 0x0e,
  POWER_ON: 0x03,
  /** TIMING's gain bit (16×). */
  GAIN_16X: 0x10,
  /** The part number in ID's high nibble: 0x5 for the TSL2561 (T, FN and CL packages). */
  id: 0x50,
} as const;

/** Integration times (s) for TIMING's INTEG 0–2, and the count each saturates at. */
export const TSL2561_INTEGRATION = [0.0137, 0.101, 0.402] as const;
export const TSL2561_SATURATION = [5047, 37177, 65535] as const;

/**
 * The infrared share of the light in this model: channel 1 (infrared only)
 * counts a quarter of channel 0 (visible and infrared), as in daylight
 * through a window.
 */
export const TSL2561_IR_RATIO = 0.25;

/** The Adafruit library's and datasheet's integer lux constants (T, FN and CL packages). */
const LUX = {
  SCALE: 14,
  RATIO_SCALE: 9,
  CH_SCALE: 10,
  CHSCALE_TINT0: 0x7517,
  CHSCALE_TINT1: 0x0fe7,
  // [ratio threshold, b, m]
  ranges: [
    [0x0040, 0x01f2, 0x01be],
    [0x0080, 0x0214, 0x02d1],
    [0x00c0, 0x023f, 0x037b],
    [0x0100, 0x0270, 0x03fe],
    [0x0138, 0x016f, 0x01fc],
    [0x019a, 0x00d2, 0x00fb],
    [0x029a, 0x0018, 0x0012],
  ] as const,
} as const;

/** The channel scale for an integration time and gain, as Adafruit's `calculateLux` works it out. */
function tslChannelScale(integ: number, gain16: boolean): number {
  let scale = integ === 0 ? LUX.CHSCALE_TINT0 : integ === 1 ? LUX.CHSCALE_TINT1 : 1 << LUX.CH_SCALE;
  if (!gain16) scale <<= 4;
  return scale;
}

/**
 * Lux from the two channels, with the datasheet's (and the Adafruit
 * library's) integer method; 65536 when either channel is past the clip
 * threshold for the integration time.
 */
export function tsl2561Lux(ch0: number, ch1: number, integ: number, gain16: boolean): number {
  const clip = integ === 0 ? 5000 : integ === 1 ? 37000 : 65000;
  if (ch0 > clip || ch1 > clip) return 65536;
  const scale = tslChannelScale(integ, gain16);
  const channel0 = Math.floor((ch0 * scale) / 2 ** LUX.CH_SCALE);
  const channel1 = Math.floor((ch1 * scale) / 2 ** LUX.CH_SCALE);
  let ratio1 = 0;
  if (channel0 !== 0) ratio1 = Math.floor((channel1 * 2 ** (LUX.RATIO_SCALE + 1)) / channel0);
  const ratio = (ratio1 + 1) >> 1;
  let b = 0;
  let m = 0;
  for (const [k, bb, mm] of LUX.ranges) {
    if (ratio <= k) {
      b = bb;
      m = mm;
      break;
    }
  }
  let temp = channel0 * b - channel1 * m;
  if (temp < 0) temp = 0;
  temp += 1 << (LUX.SCALE - 1);
  return Math.floor(temp / 2 ** LUX.SCALE);
}

/** The two channel counts the TSL2561 gives for `lux`, an integration time (0–2) and gain. */
export function tsl2561Counts(
  lux: number,
  integ: number,
  gain16: boolean,
): { ch0: number; ch1: number } {
  const [, b, m] = LUX.ranges[1];
  const scale = tslChannelScale(integ, gain16);
  const perCount = ((b - TSL2561_IR_RATIO * m) * scale) / 2 ** (LUX.SCALE + LUX.CH_SCALE);
  const max = TSL2561_SATURATION[integ] ?? 65535;
  const ch0 = Math.min(max, Math.round(Math.max(0, lux) / perCount));
  const ch1 = Math.min(max, Math.round(ch0 * TSL2561_IR_RATIO));
  return { ch0, ch1 };
}

/**
 * A TSL2561 on I2C (#282): 0x29, 0x39 or 0x49 by ADDR (low, open, high).
 * Each register access starts with a command byte (bit 7 set; bit 6 clears
 * the interrupt). Powered up (CONTROL 0x03), it counts for the integration
 * time and then holds the two channels until the next cycle. With a level
 * interrupt on, INT goes low while channel 0 is outside the thresholds.
 */
export function tsl2561Sensor(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let addrHigh = false;
  let addrLow = false;
  const r = new Registers(16);
  let pointer = 0;
  let poweredAt: number | null = null;
  let interrupted = false;
  let ctxRef: LogicContext | null = null;

  const reset = () => {
    r.regs.fill(0);
    r.set(TSL2561.TIMING, 0x02);
    r.set(TSL2561.ID, TSL2561.id);
    pointer = 0;
    poweredAt = null;
    interrupted = false;
  };
  reset();

  const address = () =>
    addrHigh
      ? (params.addressHigh ?? 0x49)
      : addrLow
        ? (params.addressLow ?? 0x29)
        : (params.address ?? 0x39);
  const integ = () => Math.min(2, r.get(TSL2561.TIMING) & 0x03);
  const gain16 = () => (r.get(TSL2561.TIMING) & TSL2561.GAIN_16X) !== 0;

  /** The data registers as they are at `time`. */
  const refresh = (time: number) => {
    if (poweredAt === null || time < poweredAt + TSL2561_INTEGRATION[integ()]! - 1e-9) return;
    const { ch0, ch1 } = tsl2561Counts(num(stimuli, 'light', 300), integ(), gain16());
    r.setAll(TSL2561.DATA0, [ch0 & 0xff, ch0 >> 8, ch1 & 0xff, ch1 >> 8]);
    const level = (r.get(TSL2561.INTERRUPT) >> 4) & 0x03;
    const low = r.get(TSL2561.THRESHLOW) | (r.get(TSL2561.THRESHLOW + 1) << 8);
    const high = r.get(TSL2561.THRESHHIGH) | (r.get(TSL2561.THRESHHIGH + 1) << 8);
    if (level === 1 && (ch0 < low || ch0 > high)) interrupted = true;
  };
  const drive = () => ctxRef?.drive('int', !interrupted);

  onBus(element, bus, {
    address,
    write(bytes, time) {
      if (bytes.length === 0) return;
      const command = bytes[0]!;
      if (!(command & TSL2561.COMMAND)) return;
      if (command & TSL2561.CLEAR) {
        interrupted = false;
        drive();
      }
      pointer = command & 0x0f;
      for (const b of bytes.slice(1)) {
        if (pointer === TSL2561.CONTROL) {
          const on = (b & 0x03) === TSL2561.POWER_ON;
          if (on && poweredAt === null) poweredAt = time;
          if (!on) poweredAt = null;
          r.set(TSL2561.CONTROL, b & 0x03);
        } else if (pointer === TSL2561.TIMING) {
          r.set(TSL2561.TIMING, b & 0x1b);
          // A new integration time or gain starts a new cycle.
          if (poweredAt !== null) poweredAt = time;
        } else if (pointer < TSL2561.ID) r.set(pointer, b);
        pointer = (pointer + 1) & 0x0f;
      }
    },
    read(count, time) {
      refresh(time);
      const out: number[] = [];
      for (let i = 0; i < count; i++) {
        out.push(r.get(pointer));
        pointer = (pointer + 1) & 0x0f;
      }
      return out;
    },
  });

  return {
    update(ctx, cause) {
      ctxRef = ctx;
      stimuli = ctx.stimuli;
      addrHigh = ctx.inputs.addrHigh === true;
      addrLow = ctx.inputs.addrLow === true;
      if (cause.type === 'power') reset();
      refresh(ctx.time);
      ctx.drive('int', !interrupted);
    },
    report(time) {
      refresh(time);
      return { address: address(), on: poweredAt !== null ? 1 : 0 };
    },
  };
}

// ---- VEML7700 -------------------------------------------------------------------------

/** VEML7700 registers (16-bit, low byte first) and ALS_CONF bits. */
export const VEML7700 = {
  ALS_CONF: 0x00,
  ALS_WH: 0x01,
  ALS_WL: 0x02,
  POWER_SAVING: 0x03,
  ALS: 0x04,
  WHITE: 0x05,
  ALS_INT: 0x06,
  ID: 0x07,
  /** ALS_CONF's shut-down bit (set at power-up). */
  SD: 0x0001,
  INT_EN: 0x0002,
  /** ID register: 0x81 in the low byte (the device id), the address option above it. */
  id: 0xc481,
  /** The finest resolution (lx a count): gain 2, 800 ms. */
  maxResolution: 0.0036,
} as const;

/** Gain factors for ALS_GAIN 0–3: 1, 2, 1/8, 1/4. */
export const VEML7700_GAINS = [1, 2, 0.125, 0.25] as const;
/** Integration times (ms) by ALS_IT code. */
export const VEML7700_IT_MS: Readonly<Record<number, number>> = {
  0x0c: 25,
  0x08: 50,
  0x00: 100,
  0x01: 200,
  0x02: 400,
  0x03: 800,
};

/** Lux a count for a gain code and an integration-time code, as Vishay's app note gives it. */
export function veml7700Resolution(gain: number, it: number): number {
  const ms = VEML7700_IT_MS[it] ?? 100;
  const g = VEML7700_GAINS[gain & 3] ?? 1;
  return VEML7700.maxResolution * (800 / ms) * (2 / g);
}

/** The app note's correction for the sensor's non-linearity above about 1000 lx. */
export const veml7700Correct = (lux: number) =>
  ((6.0135e-13 * lux - 9.3924e-9) * lux + 8.1488e-5) * lux * lux + 1.0023 * lux;

/** The uncorrected lux the sensor's counts stand for when `lux` falls on it (the correction undone). */
export function veml7700Raw(lux: number): number {
  let x = Math.max(0, lux);
  for (let i = 0; i < 30; i++) {
    const f = veml7700Correct(x) - lux;
    const d = ((4 * 6.0135e-13 * x - 3 * 9.3924e-9) * x + 2 * 8.1488e-5) * x + 1.0023;
    const next = x - f / d;
    if (Math.abs(next - x) < 1e-9) break;
    x = Math.max(0, next);
  }
  return x;
}

/**
 * A VEML7700 on I2C at 0x10 (#282). Registers are 16 bits, low byte first.
 * It starts shut down (ALS_CONF's SD bit); awake, the ALS and WHITE counts
 * follow the light for the gain and integration time, saturating at 65535.
 */
export function veml7700Sensor(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  const regs = new Uint16Array(8);
  let pointer = 0;
  let awakeAt: number | null = null;
  const reset = () => {
    regs.fill(0);
    regs[VEML7700.ALS_CONF] = VEML7700.SD;
    regs[VEML7700.ID] = VEML7700.id;
    pointer = 0;
    awakeAt = null;
  };
  reset();
  const conf = () => regs[VEML7700.ALS_CONF]!;

  const counts = (time: number) => {
    if (awakeAt === null) return { als: regs[VEML7700.ALS]!, white: regs[VEML7700.WHITE]! };
    const gain = (conf() >> 11) & 3;
    const it = (conf() >> 6) & 0x0f;
    const ms = VEML7700_IT_MS[it] ?? 100;
    // The first result is ready one integration time after waking.
    if (time < awakeAt + ms / 1000 - 1e-9) return { als: 0, white: 0 };
    const res = veml7700Resolution(gain, it);
    const raw = veml7700Raw(num(stimuli, 'light', 300));
    const als = u16(raw / res);
    return { als, white: u16((raw * 1.25) / res) };
  };

  onBus(element, bus, {
    address: () => params.address ?? 0x10,
    write(bytes, time) {
      if (bytes.length === 0) return;
      pointer = bytes[0]! & 0x07;
      if (bytes.length < 3) return;
      const value = (bytes[1]! & 0xff) | ((bytes[2]! & 0xff) << 8);
      if (pointer === VEML7700.ALS_CONF) {
        const wasAwake = (conf() & VEML7700.SD) === 0;
        regs[pointer] = value & 0x1bf3;
        const nowAwake = (value & VEML7700.SD) === 0;
        if (nowAwake && (!wasAwake || awakeAt === null)) awakeAt = time;
        if (!nowAwake) awakeAt = null;
      } else if (pointer <= VEML7700.POWER_SAVING) regs[pointer] = value;
    },
    read(count, time) {
      const { als, white } = counts(time);
      regs[VEML7700.ALS] = als;
      regs[VEML7700.WHITE] = white;
      const value = regs[pointer] ?? 0;
      const out: number[] = [];
      for (let i = 0; i < count; i++) out.push(i % 2 === 0 ? value & 0xff : (value >> 8) & 0xff);
      if (pointer === VEML7700.ALS_INT) regs[VEML7700.ALS_INT] = 0;
      return out;
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'power') reset();
    },
    report(time) {
      return { als: counts(time).als, awake: awakeAt !== null ? 1 : 0 };
    },
  };
}

// ---- AS7341 ---------------------------------------------------------------------------

/** AS7341 registers and bits. */
export const AS7341 = {
  CONFIG: 0x70,
  LED: 0x74,
  ENABLE: 0x80,
  ATIME: 0x81,
  ID: 0x92,
  ASTATUS: 0x94,
  CH0_DATA_L: 0x95,
  STATUS2: 0xa3,
  CFG0: 0xa9,
  CFG1: 0xaa,
  CFG6: 0xaf,
  ASTEP_L: 0xca,
  ASTEP_H: 0xcb,
  /** ENABLE bits. */
  PON: 0x01,
  SP_EN: 0x02,
  SMUXEN: 0x10,
  /** STATUS2's spectral-data-valid bit. */
  AVALID: 0x40,
  /** CFG6's "write the SMUX configuration from RAM" command. */
  SMUX_WRITE: 0x10,
  /** ID's value (the part id in bits 7–2). */
  id: 0x24,
  /** One integration step (s). */
  step: 2.78e-6,
} as const;

/** The light (0–1 scale) the AS7341's channels see of each linear primary, as its filters pass them. */
const SPECTRAL: Readonly<Record<string, readonly [number, number, number, number]>> = {
  // [red, green, blue, a little of everything]
  F1: [0.03, 0.02, 0.45, 0],
  F2: [0.02, 0.05, 0.95, 0],
  F3: [0.02, 0.35, 0.7, 0],
  F4: [0.05, 0.85, 0.2, 0],
  F5: [0.2, 0.95, 0.03, 0],
  F6: [0.55, 0.5, 0.01, 0],
  F7: [0.95, 0.08, 0.01, 0],
  F8: [0.65, 0.02, 0.01, 0],
  CLEAR: [0.6, 0.9, 0.5, 0],
  NIR: [0.15, 0.01, 0.01, 0.05],
};

/** The channels the six ADCs read in the two SMUX configurations the drivers use. */
export const AS7341_LOW_CHANNELS = ['F1', 'F2', 'F3', 'F4', 'CLEAR', 'NIR'] as const;
export const AS7341_HIGH_CHANNELS = ['F5', 'F6', 'F7', 'F8', 'CLEAR', 'NIR'] as const;
/** Every channel by Adafruit's `as7341_color_channel_t` order. */
export const AS7341_CHANNELS = [...AS7341_LOW_CHANNELS, ...AS7341_HIGH_CHANNELS] as const;

/** Counts a step at 1× gain for fully lit white on a channel that passes it all. */
const AS7341_COUNTS_PER_STEP = 0.0013;
/** Gain factor for AGAIN 0–10: 0.5× to 512×. */
export const as7341Gain = (code: number) => 2 ** (clamp(code, 0, 10) - 1);

/** One channel's count for the colour Stimulus, gain, ATIME and ASTEP (with `extra` light from the LED). */
export function as7341Count(
  stimuli: Stimuli,
  channel: string,
  gainCode: number,
  atime: number,
  astep: number,
  extra = 0,
): number {
  const seen = colourStimulus(stimuli, 'colour');
  const lit = colourReading(colourValue(seen.r, seen.g, seen.b, 1));
  const k = seen.brightness + extra;
  const [wr, wg, wb, w0] = SPECTRAL[channel] ?? [0, 0, 0, 0];
  const light = (lit.red * wr + lit.green * wg + lit.blue * wb) * k + w0 * k;
  const steps = (atime + 1) * (astep + 1);
  const max = Math.min(65535, steps);
  return Math.min(max, Math.round(light * as7341Gain(gainCode) * steps * AS7341_COUNTS_PER_STEP));
}

/**
 * An AS7341 on I2C at 0x39 (#282). With PON and SP_EN set it measures for
 * (ATIME + 1) × (ASTEP + 1) × 2.78 µs, then sets AVALID; the six ADCs give
 * F1–F4 or F5–F8 (with Clear and NIR) as the SMUX was last written: the
 * drivers write 20 bytes of SMUX setup to registers 0x00–0x13, the "write
 * SMUX" command to CFG6 and SMUXEN, which clears itself when done. Registers
 * 0x60–0x74 (the LED's) are reached with CFG0's REG_BANK bit set.
 */
export function as7341Sensor(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  const r = new Registers(256);
  /** The SMUX RAM (0x00–0x13) and the configuration it last loaded. */
  let high = false;
  let measuringFrom: number | null = null;
  const reset = () => {
    r.regs.fill(0);
    r.set(AS7341.ID, AS7341.id);
    r.set(AS7341.ATIME, 0);
    r.set(AS7341.ASTEP_L, 0xe7);
    r.set(AS7341.ASTEP_H, 0x03);
    r.set(AS7341.CFG1, 9);
    r.pointer = 0;
    high = false;
    measuringFrom = null;
  };
  reset();

  const atime = () => r.get(AS7341.ATIME);
  const astep = () => r.get(AS7341.ASTEP_L) | (r.get(AS7341.ASTEP_H) << 8);
  const integration = () => (atime() + 1) * (astep() + 1) * AS7341.step;
  const ledLight = () => (r.get(AS7341.LED) & 0x80 ? 0.1 + 0.004 * (r.get(AS7341.LED) & 0x7f) : 0);

  const refresh = (time: number) => {
    if (measuringFrom === null || time < measuringFrom + integration() - 1e-9) return;
    const channels = high ? AS7341_HIGH_CHANNELS : AS7341_LOW_CHANNELS;
    const gain = r.get(AS7341.CFG1) & 0x1f;
    const bytes = channels.flatMap((c) => {
      const v = as7341Count(stimuli, c, gain, atime(), astep(), ledLight());
      return [v & 0xff, v >> 8];
    });
    r.setAll(AS7341.CH0_DATA_L, bytes);
    r.set(AS7341.STATUS2, r.get(AS7341.STATUS2) | AS7341.AVALID);
  };

  onBus(element, bus, {
    address: () => params.address ?? 0x39,
    write(bytes, time) {
      if (bytes.length === 0) return;
      r.pointer = bytes[0]!;
      for (const b of bytes.slice(1)) {
        const at = r.pointer;
        if (at === AS7341.ENABLE) {
          const was = r.get(AS7341.ENABLE);
          let value = b;
          if (b & AS7341.SMUXEN && r.get(AS7341.CFG6) === AS7341.SMUX_WRITE) {
            // The F1–F4 setup puts F3 on ADC2 at RAM 0x00 (0x30); the F5–F8 one leaves it 0.
            high = r.get(0x00) !== 0x30;
            value &= ~AS7341.SMUXEN;
          }
          r.set(at, value);
          const measuring = (value & (AS7341.PON | AS7341.SP_EN)) === (AS7341.PON | AS7341.SP_EN);
          if (measuring && !((was & AS7341.SP_EN) !== 0 && measuringFrom !== null)) {
            measuringFrom = time;
            r.set(AS7341.STATUS2, r.get(AS7341.STATUS2) & ~AS7341.AVALID);
          }
          if (!measuring) measuringFrom = null;
        } else if (at !== AS7341.ID && !(at >= AS7341.ASTATUS && at <= AS7341.STATUS2)) {
          r.set(at, b);
        }
        r.pointer = (at + 1) & 0xff;
      }
    },
    read(count, time) {
      refresh(time);
      const out: number[] = [];
      for (let i = 0; i < count; i++) {
        out.push(r.get(r.pointer));
        r.pointer = (r.pointer + 1) & 0xff;
      }
      return out;
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'power') reset();
      ctx.drive('int', true);
    },
    report(time) {
      refresh(time);
      return { measuring: measuringFrom !== null ? 1 : 0, high: high ? 1 : 0 };
    },
  };
}

// ---- MPU9250 and its AK8963 compass --------------------------------------------------

/** MPU9250 registers (those it shares with the MPU6050, and its own). */
export const MPU9250 = {
  SMPLRT_DIV: 0x19,
  CONFIG: 0x1a,
  GYRO_CONFIG: 0x1b,
  ACCEL_CONFIG: 0x1c,
  INT_PIN_CFG: 0x37,
  INT_ENABLE: 0x38,
  INT_STATUS: 0x3a,
  ACCEL_XOUT_H: 0x3b,
  TEMP_OUT_H: 0x41,
  GYRO_XOUT_H: 0x43,
  USER_CTRL: 0x6a,
  PWR_MGMT_1: 0x6b,
  PWR_MGMT_2: 0x6c,
  WHO_AM_I: 0x75,
  /** INT_PIN_CFG's bypass bit: the AK8963 joins the board's bus. */
  BYPASS_EN: 0x02,
  /** USER_CTRL's I2C master bit, which takes the AK8963 off the board's bus. */
  I2C_MST_EN: 0x20,
  DEVICE_RESET: 0x80,
  SLEEP: 0x40,
  /** WHO_AM_I's value. */
  id: 0x71,
  /** Temperature: count = (T − 21) × 333.87. */
  tempSensitivity: 333.87,
} as const;

/** AK8963 registers and modes. */
export const AK8963 = {
  WIA: 0x00,
  ST1: 0x02,
  HXL: 0x03,
  ST2: 0x09,
  CNTL1: 0x0a,
  CNTL2: 0x0b,
  ASAX: 0x10,
  /** WIA's value. */
  id: 0x48,
  /** CNTL1's 16-bit output bit; modes are its low nibble. */
  BIT16: 0x10,
  FUSE_ROM: 0x0f,
  /** µT a count: 16-bit and 14-bit output. */
  per16: 0.15,
  per14: 0.6,
  /** The sensitivity adjustment each axis's fuse ROM holds (128: none). */
  asa: 128,
} as const;

/** Accelerometer counts per g and gyroscope counts per °/s, as on the MPU6050. */
export const MPU9250_ACCEL_SCALE = [16384, 8192, 4096, 2048] as const;
export const MPU9250_GYRO_SCALE = [131, 65.5, 32.8, 16.4] as const;

/** The 14 accel, temperature and gyro bytes (big-endian) for the Stimuli and ranges. */
export function mpu9250Data(stimuli: Stimuli, accelSel: number, gyroSel: number): number[] {
  const g = tiltGravity(num(stimuli, 'roll'), num(stimuli, 'pitch'));
  const a = MPU9250_ACCEL_SCALE[accelSel & 3]!;
  const s = MPU9250_GYRO_SCALE[gyroSel & 3]!;
  return [
    ...hiLo(g.x * a),
    ...hiLo(g.y * a),
    ...hiLo(g.z * a),
    ...hiLo((num(stimuli, 'temperature', 25) - 21) * MPU9250.tempSensitivity),
    ...hiLo(num(stimuli, 'rateX') * s),
    ...hiLo(num(stimuli, 'rateY') * s),
    ...hiLo(num(stimuli, 'rateZ') * s),
  ];
}

/**
 * The Earth's field (µT) on the AK8963's axes for a heading: its X is the
 * accelerometer's Y, its Y the accelerometer's X, and its Z points down,
 * as the MPU9250 datasheet draws them.
 */
export function ak8963Field(heading: number): { x: number; y: number; z: number } {
  const f = headingField(heading);
  return { x: f.y * 100, y: f.x * 100, z: -f.z * 100 };
}

/**
 * An MPU9250 on I2C (#282): 0x68, or 0x69 while AD0 is high; nothing while
 * NCS is held low (SPI). It wakes asleep, as the MPU6050 does. Its AK8963
 * compass answers at 0x0C once INT_PIN_CFG's bypass bit is set (and the
 * chip's own I2C master is off): powered down until CNTL1 picks a mode,
 * then a reading of the heading Stimulus each time ST2 is read.
 */
export function mpu9250Sensor(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let ad0 = false;
  let ncs = true;
  const r = new Registers(128);
  const mag = new Registers(32);

  const reset = () => {
    r.regs.fill(0);
    r.set(MPU9250.PWR_MGMT_1, MPU9250.SLEEP);
    r.set(MPU9250.WHO_AM_I, MPU9250.id);
    r.pointer = 0;
    mag.regs.fill(0);
    mag.set(AK8963.WIA, AK8963.id);
    mag.setAll(AK8963.ASAX, [AK8963.asa, AK8963.asa, AK8963.asa]);
    mag.pointer = 0;
  };
  reset();

  const awake = () => (r.get(MPU9250.PWR_MGMT_1) & MPU9250.SLEEP) === 0;
  const bypass = () =>
    (r.get(MPU9250.INT_PIN_CFG) & MPU9250.BYPASS_EN) !== 0 &&
    (r.get(MPU9250.USER_CTRL) & MPU9250.I2C_MST_EN) === 0;
  const address = () =>
    ncs ? (ad0 ? (params.addressHigh ?? 0x69) : (params.address ?? 0x68)) : -1;

  const refresh = () => {
    if (!awake()) return;
    mpu9250Data(stimuli, r.get(MPU9250.ACCEL_CONFIG) >> 3, r.get(MPU9250.GYRO_CONFIG) >> 3).forEach(
      (b, i) => r.set(MPU9250.ACCEL_XOUT_H + i, b),
    );
    r.set(MPU9250.INT_STATUS, 0x01);
  };

  /** The compass's data registers now, if it is measuring. */
  const magRefresh = () => {
    const mode = mag.get(AK8963.CNTL1) & 0x0f;
    if (mode === 0 || mode === AK8963.FUSE_ROM) return;
    const bits16 = (mag.get(AK8963.CNTL1) & AK8963.BIT16) !== 0;
    const per = bits16 ? AK8963.per16 : AK8963.per14;
    const f = ak8963Field(num(stimuli, 'heading'));
    mag.setAll(AK8963.HXL, [...loHi(f.x / per), ...loHi(f.y / per), ...loHi(f.z / per)]);
    mag.set(AK8963.ST1, 0x01);
    mag.set(AK8963.ST2, bits16 ? AK8963.BIT16 : 0);
  };

  onBus(element, bus, {
    address,
    write(bytes) {
      if (bytes.length === 0) return;
      r.pointer = bytes[0]! & 0x7f;
      for (const b of bytes.slice(1)) {
        const at = r.pointer;
        if (at === MPU9250.PWR_MGMT_1 && b & MPU9250.DEVICE_RESET) {
          reset();
          return;
        }
        const readOnly = (at >= MPU9250.INT_STATUS && at <= 0x48) || at === MPU9250.WHO_AM_I;
        if (!readOnly) r.set(at, b);
        r.pointer = (at + 1) & 0x7f;
      }
    },
    read(count) {
      refresh();
      const out: number[] = [];
      for (let i = 0; i < count; i++) {
        out.push(r.get(r.pointer));
        r.pointer = (r.pointer + 1) & 0x7f;
      }
      return out;
    },
  });
  // The AK8963, on the same SDA and SCL while the bypass is on.
  onBus(element, bus, {
    address: () => (ncs && bypass() ? AK8963_I2C : -1),
    write(bytes) {
      if (bytes.length === 0) return;
      mag.pointer = bytes[0]! & 0x1f;
      for (const b of bytes.slice(1)) {
        const at = mag.pointer;
        if (at === AK8963.CNTL2 && b & 0x01) {
          mag.set(AK8963.CNTL1, 0);
        } else if (at === AK8963.CNTL1) {
          mag.set(at, b & 0x1f);
          magRefresh();
        }
        mag.pointer = (at + 1) & 0x1f;
      }
    },
    read(count) {
      magRefresh();
      const out: number[] = [];
      for (let i = 0; i < count; i++) {
        const at = mag.pointer;
        out.push(mag.get(at));
        // Reading ST2 ends the reading: data-ready clears until the next.
        if (at === AK8963.ST2) mag.set(AK8963.ST1, 0);
        mag.pointer = (at + 1) & 0x1f;
      }
      return out;
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      ad0 = ctx.inputs.ad0 === true;
      ncs = ctx.inputs.ncs !== false;
      if (cause.type === 'power') reset();
      // INT: active high while data is ready and its interrupt is on.
      ctx.drive('int', awake() && (r.get(MPU9250.INT_ENABLE) & 0x01) !== 0);
    },
    report() {
      return { address: address(), awake: awake() ? 1 : 0, bypass: bypass() ? 1 : 0 };
    },
  };
}

/** The AK8963's address on the board's bus while bypassed. */
const AK8963_I2C = 0x0c;

// ---- BNO055 -----------------------------------------------------------------------------

/** BNO055 registers (page 0) and values. */
export const BNO055 = {
  CHIP_ID: 0x00,
  PAGE_ID: 0x07,
  ACC_DATA: 0x08,
  MAG_DATA: 0x0e,
  GYR_DATA: 0x14,
  EUL_DATA: 0x1a,
  QUA_DATA: 0x20,
  LIA_DATA: 0x28,
  GRV_DATA: 0x2e,
  TEMP: 0x34,
  CALIB_STAT: 0x35,
  ST_RESULT: 0x36,
  SYS_STATUS: 0x39,
  SYS_ERR: 0x3a,
  UNIT_SEL: 0x3b,
  OPR_MODE: 0x3d,
  PWR_MODE: 0x3e,
  SYS_TRIGGER: 0x3f,
  /** SYS_TRIGGER's reset bit. */
  RST_SYS: 0x20,
  /** CHIP_ID's value, and the accelerometer's, compass's and gyroscope's. */
  id: 0xa0,
  ids: [0xa0, 0xfb, 0x32, 0x0f] as const,
  /** Operation modes: CONFIG, and the first fusion one (IMU). */
  CONFIG: 0x00,
  FUSION: 0x08,
  NDOF: 0x0c,
  /** How long it takes to start after power-up or a reset (s). */
  boot: 0.65,
  /** Counts: Euler angles and gyro 16 a degree, accel 100 a m/s², compass 16 a µT, quaternion 2¹⁴. */
  perDegree: 16,
  perMs2: 100,
  perUt: 16,
  perUnit: 16384,
} as const;

/** The Earth's gravity (m/s²), as the BNO055's accelerometer reports it. */
const G = 9.80665;

/** A quaternion (w, x, y, z) for a heading, roll and pitch (°), yaw about the vertical. */
export function bno055Quaternion(heading: number, roll: number, pitch: number) {
  const rad = Math.PI / 180;
  const [cy, sy] = [Math.cos((-heading * rad) / 2), Math.sin((-heading * rad) / 2)];
  const [cp, sp] = [Math.cos((-pitch * rad) / 2), Math.sin((-pitch * rad) / 2)];
  const [cr, sr] = [Math.cos((roll * rad) / 2), Math.sin((roll * rad) / 2)];
  return {
    w: cr * cp * cy + sr * sp * sy,
    x: sr * cp * cy - cr * sp * sy,
    y: cr * sp * cy + sr * cp * sy,
    z: cr * cp * sy - sr * sp * cy,
  };
}

/** The 26 data bytes from ACC_DATA to the end of GRV_DATA, then TEMP, for the Stimuli. */
export function bno055Data(stimuli: Stimuli, fusion: boolean): number[] {
  const heading = (((num(stimuli, 'heading') % 360) + 360) % 360) as number;
  const roll = num(stimuli, 'roll');
  const pitch = num(stimuli, 'pitch');
  const g = tiltGravity(roll, pitch);
  const f = headingField(heading);
  const xyz = (v: { x: number; y: number; z: number }, k: number) => [
    ...loHi(v.x * k),
    ...loHi(v.y * k),
    ...loHi(v.z * k),
  ];
  const q = bno055Quaternion(heading, roll, pitch);
  const zero = [0, 0, 0, 0, 0, 0];
  return [
    ...xyz(g, G * BNO055.perMs2),
    ...xyz({ x: f.x * 100, y: f.y * 100, z: f.z * 100 }, BNO055.perUt),
    ...xyz(
      { x: num(stimuli, 'rateX'), y: num(stimuli, 'rateY'), z: num(stimuli, 'rateZ') },
      BNO055.perDegree,
    ),
    ...(fusion
      ? [
          ...loHi(heading * BNO055.perDegree),
          ...loHi(roll * BNO055.perDegree),
          ...loHi(pitch * BNO055.perDegree),
          ...loHi(q.w * BNO055.perUnit),
          ...loHi(q.x * BNO055.perUnit),
          ...loHi(q.y * BNO055.perUnit),
          ...loHi(q.z * BNO055.perUnit),
          // At rest there is no linear acceleration: all of it is gravity.
          ...zero,
          ...xyz(g, G * BNO055.perMs2),
        ]
      : new Array<number>(26).fill(0)),
    Math.round(clamp(num(stimuli, 'temperature', 25), -128, 127)) & 0xff,
  ];
}

/**
 * A BNO055 on I2C (#282): 0x28, or 0x29 while ADR is high. It answers
 * nothing for 650 ms after power-up, a reset by RST or SYS_TRIGGER, as it
 * boots. In CONFIG mode (as it starts) only its raw sensors report; in a
 * fusion mode (IMU, NDOF…) the Euler angles, quaternion, linear acceleration
 * and gravity do too. It reports itself fully calibrated.
 */
export function bno055Sensor(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let adr = false;
  let inReset = false;
  let readyAt = BNO055.boot;
  let now = 0;
  const r = new Registers(128);

  const reset = (time: number) => {
    r.regs.fill(0);
    r.setAll(BNO055.CHIP_ID, BNO055.ids);
    r.set(BNO055.ST_RESULT, 0x0f);
    r.set(BNO055.UNIT_SEL, 0x80);
    r.pointer = 0;
    readyAt = time + BNO055.boot;
  };
  reset(0);

  const fusion = () => (r.get(BNO055.OPR_MODE) & 0x0f) >= BNO055.FUSION;
  const ready = (time: number) => !inReset && time >= readyAt - 1e-9;
  const address = () =>
    ready(now) ? (adr ? (params.addressHigh ?? 0x29) : (params.address ?? 0x28)) : -1;

  const refresh = () => {
    r.setAll(BNO055.ACC_DATA, bno055Data(stimuli, fusion()));
    r.set(BNO055.CALIB_STAT, fusion() ? 0xff : 0x3f);
    r.set(BNO055.SYS_STATUS, fusion() ? 5 : 0);
  };

  onBus(element, bus, {
    address: () => address(),
    write(bytes, time) {
      now = time;
      if (bytes.length === 0) return;
      r.pointer = bytes[0]! & 0x7f;
      for (const b of bytes.slice(1)) {
        const at = r.pointer;
        if (at === BNO055.SYS_TRIGGER && b & BNO055.RST_SYS) {
          reset(time);
          return;
        }
        const readOnly = at <= BNO055.SYS_ERR && at !== BNO055.PAGE_ID;
        if (!readOnly) r.set(at, b);
        r.pointer = (at + 1) & 0x7f;
      }
    },
    read(count, time) {
      now = time;
      refresh();
      const out: number[] = [];
      for (let i = 0; i < count; i++) {
        out.push(r.get(r.pointer));
        r.pointer = (r.pointer + 1) & 0x7f;
      }
      return out;
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      now = ctx.time;
      adr = ctx.inputs.adr === true;
      const wasInReset = inReset;
      inReset = ctx.inputs.rst === false;
      if (cause.type === 'power' || (wasInReset && !inReset)) reset(ctx.time);
      ctx.drive('int', false);
    },
    report(time) {
      now = time;
      return {
        // The address its ADR Pin picks, for the Diagnoses, even while it starts.
        address: adr ? (params.addressHigh ?? 0x29) : (params.address ?? 0x28),
        ready: ready(time) ? 1 : 0,
        fusion: fusion() ? 1 : 0,
      };
    },
  };
}

// ---- PAJ7620 ----------------------------------------------------------------------------

/** PAJ7620 registers (bank 0) and values. */
export const PAJ7620 = {
  BANK_SEL: 0xef,
  PART_ID_L: 0x00,
  PART_ID_H: 0x01,
  INT_FLAG_1: 0x43,
  INT_FLAG_2: 0x44,
  /** The part id, 0x7620, low byte first. */
  id: [0x20, 0x76] as const,
} as const;

/**
 * A PAJ7620 on I2C at 0x73 (#282). Register 0xEF picks bank 0 or 1. Each
 * press of a gesture Stimulus sets its bit in INT_FLAG_1 (up, down, left,
 * right, forward, backward, clockwise, anticlockwise) or INT_FLAG_2 (wave);
 * reading a flag register clears it. INT is low while a flag is set.
 */
export function paj7620Sensor(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const banks = [new Registers(256), new Registers(256)] as const;
  const regsOf = (b: number) => (b === 0 ? banks[0] : banks[1]);
  let bank = 0;
  let pointer = 0;
  const pressed = new Set<string>();
  let ctxRef: LogicContext | null = null;

  const reset = () => {
    banks[0].regs.fill(0);
    banks[1].regs.fill(0);
    banks[0].setAll(PAJ7620.PART_ID_L, PAJ7620.id);
    bank = 0;
    pointer = 0;
  };
  reset();
  const flagged = () =>
    banks[0].get(PAJ7620.INT_FLAG_1) !== 0 || banks[0].get(PAJ7620.INT_FLAG_2) !== 0;

  onBus(element, bus, {
    address: () => params.address ?? 0x73,
    write(bytes) {
      if (bytes.length === 0) return;
      pointer = bytes[0]! & 0xff;
      for (const b of bytes.slice(1)) {
        if (pointer === PAJ7620.BANK_SEL) bank = b & 1;
        else if (!(bank === 0 && pointer <= PAJ7620.PART_ID_H)) regsOf(bank).set(pointer, b);
        pointer = (pointer + 1) & 0xff;
      }
    },
    read(count) {
      const out: number[] = [];
      for (let i = 0; i < count; i++) {
        const regs = regsOf(bank);
        out.push(regs.get(pointer));
        if (bank === 0 && (pointer === PAJ7620.INT_FLAG_1 || pointer === PAJ7620.INT_FLAG_2))
          regs.set(pointer, 0);
        pointer = (pointer + 1) & 0xff;
      }
      ctxRef?.drive('int', !flagged());
      return out;
    },
  });

  return {
    update(ctx, cause) {
      ctxRef = ctx;
      if (cause.type === 'power') {
        reset();
        pressed.clear();
      }
      if (cause.type === 'stimulus') {
        const index = (PAJ7620_GESTURES as readonly string[]).indexOf(cause.name);
        if (index >= 0) {
          const down = ctx.stimuli[cause.name] === true;
          if (down && !pressed.has(cause.name)) {
            const reg = index < 8 ? PAJ7620.INT_FLAG_1 : PAJ7620.INT_FLAG_2;
            const bit = index < 8 ? 1 << index : 0x01;
            banks[0].set(reg, banks[0].get(reg) | bit);
          }
          if (down) pressed.add(cause.name);
          else pressed.delete(cause.name);
        }
      }
      ctx.drive('int', !flagged());
    },
    report() {
      return { flags: banks[0].get(PAJ7620.INT_FLAG_1) | (banks[0].get(PAJ7620.INT_FLAG_2) << 8) };
    },
  };
}

// ---- TF-Luna ----------------------------------------------------------------------------

/** TF-Luna I2C registers. */
export const TF_LUNA_REG = {
  DIST_LOW: 0x00,
  AMP_LOW: 0x02,
  TEMP_LOW: 0x04,
  TICK_LOW: 0x06,
  VERSION_REVISION: 0x0a,
  SAVE: 0x20,
  SHUTDOWN_REBOOT: 0x21,
  SLAVE_ADDR: 0x22,
  MODE: 0x23,
  TRIG_ONE_SHOT: 0x24,
  ENABLE: 0x25,
  FPS_LOW: 0x26,
} as const;

/** Its chip temperature (°C) in this model, and the signal strength below which a reading is unreliable. */
export const TF_LUNA_TEMPERATURE = 45;
export const TF_LUNA_WEAK = 100;

/** Distance (cm, 0 when nothing is in range), signal strength and temperature (0.01 °C) for a target. */
export function tfLunaReading(cm: number): { dist: number; amp: number; temp: number } {
  if (!(cm <= 800)) return { dist: 0, amp: 0, temp: TF_LUNA_TEMPERATURE * 100 };
  const d = Math.max(20, cm);
  return {
    dist: Math.round(d),
    amp: Math.min(65535, Math.round(120_000 / d)),
    temp: TF_LUNA_TEMPERATURE * 100,
  };
}

/** One UART frame: 0x59 0x59, distance, strength, temperature (as °C × 8 + 2048) and a checksum. */
export function tfLunaFrame(cm: number): number[] {
  const { dist, amp } = tfLunaReading(cm);
  const temp = (TF_LUNA_TEMPERATURE + 256) * 8;
  const bytes = [
    0x59,
    0x59,
    dist & 0xff,
    dist >> 8,
    amp & 0xff,
    (amp >> 8) & 0xff,
    temp & 0xff,
    temp >> 8,
  ];
  return [...bytes, bytes.reduce((a, b) => a + b, 0) & 0xff];
}

/**
 * A TF-Luna lidar (#282). With CONFIG open (pulled up) it sends a 9-byte
 * frame on TXD every 10 ms at 115200 baud, through the hub to any board
 * whose RX is on that Net. With CONFIG grounded it is instead an I2C device
 * at 0x10 (TXD/SCL, RXD/SDA), whose registers hold the latest distance (cm),
 * signal strength and temperature, little-endian. Its signal lines are
 * 3.3 V, from its own regulator.
 */
export function tfLunaSensor(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let i2cMode = false;
  let address = params.address ?? 0x10;
  const r = new Registers(64);
  const baud = params.baud ?? 115_200;
  const period = 1 / (params.rate ?? 100);
  let sending = false;
  let frames = 0;

  const reset = () => {
    r.regs.fill(0);
    r.setAll(TF_LUNA_REG.VERSION_REVISION, [2, 0, 3]);
    r.set(TF_LUNA_REG.SLAVE_ADDR, params.address ?? 0x10);
    r.set(TF_LUNA_REG.ENABLE, 1);
    r.set(TF_LUNA_REG.FPS_LOW, params.rate ?? 100);
    r.pointer = 0;
    address = params.address ?? 0x10;
  };
  reset();

  const refresh = (time: number) => {
    const { dist, amp, temp } = tfLunaReading(num(stimuli, 'distance', 100));
    const tick = Math.round(time * 1000) & 0xffff;
    r.setAll(TF_LUNA_REG.DIST_LOW, [...loHi(dist), ...loHi(amp), ...loHi(temp), ...loHi(tick)]);
  };

  onBus(element, bus, {
    address: () => (i2cMode ? address : -1),
    write(bytes) {
      if (bytes.length === 0) return;
      r.pointer = bytes[0]! & 0x3f;
      for (const b of bytes.slice(1)) {
        const at = r.pointer;
        if (at === TF_LUNA_REG.SHUTDOWN_REBOOT && b === 0x02) {
          // A reboot takes up a new address once it has been saved.
          address = r.get(TF_LUNA_REG.SLAVE_ADDR) || address;
        } else if (at >= TF_LUNA_REG.SAVE) r.set(at, b);
        r.pointer = (at + 1) & 0x3f;
      }
    },
    read(count, time) {
      refresh(time);
      const out: number[] = [];
      for (let i = 0; i < count; i++) {
        out.push(r.get(r.pointer));
        r.pointer = (r.pointer + 1) & 0x3f;
      }
      return out;
    },
  });

  // The UART side: frames go out on TXD (the `scl` input's Net); RXD is ignored.
  let port: UartPort | null = null;
  const tx = element?.inputs.scl?.node;
  const rx = element?.inputs.sda?.node;
  if (element && bus && tx !== undefined && rx !== undefined) {
    port = {
      block: element.id,
      component: element.component ?? element.id,
      port: 0,
      tx,
      rx,
      gnd: element.gnd,
      highAt: 2,
      baud: () => (i2cMode ? null : baud),
      rxDamaged: () => false,
      receive: () => undefined,
    };
    bus.addPort(port);
  }

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      i2cMode = ctx.inputs.config === false;
      if (cause.type === 'power') {
        reset();
        sending = false;
      }
      if (i2cMode) ctx.release('tx');
      else ctx.drive('tx', true);
      ctx.drive('mux', false);
      if (cause.type === 'wake' && cause.tag === 'frame') {
        sending = false;
        const frame = tfLunaFrame(num(stimuli, 'distance', 100));
        if (!i2cMode && port && bus) {
          bus.send(port, String.fromCharCode(...frame), ctx.time);
          frames += 1;
        }
        // A Python board takes them by message (ADR-0063); `edges` tells a C board
        // the bus hub has already brought them.
        if (!i2cMode) ctx.serialSend?.('TXD', String.fromCharCode(...frame), baud, ctx.time, true);
      }
      if (!i2cMode && !sending) {
        sending = true;
        ctx.wake(ctx.time + period, 'frame');
      }
    },
    report() {
      // Not on I2C at all with CONFIG open (-1): the Diagnoses leave it out.
      return { address: i2cMode ? address : -1, i2c: i2cMode ? 1 : 0, frames };
    },
  };
}

// ---- INA226 -----------------------------------------------------------------------------

/** INA226 registers and values. */
export const INA226 = {
  CONFIG: 0x00,
  SHUNT: 0x01,
  BUS: 0x02,
  POWER: 0x03,
  CURRENT: 0x04,
  CALIBRATION: 0x05,
  MASK_ENABLE: 0x06,
  ALERT_LIMIT: 0x07,
  MANUFACTURER: 0xfe,
  DIE_ID: 0xff,
  defaultConfig: 0x4127,
  manufacturer: 0x5449,
  die: 0x2260,
  /** V a count: shunt 2.5 µV, bus 1.25 mV. */
  shuntLsb: 2.5e-6,
  busLsb: 1.25e-3,
  /** MASK_ENABLE bits: shunt over and under, bus over and under, power over, conversion ready, alert flag. */
  SOL: 0x8000,
  SUL: 0x4000,
  BOL: 0x2000,
  BUL: 0x1000,
  POL: 0x0800,
  CVRF: 0x0008,
  AFF: 0x0010,
  /** Alert pin polarity (1: active high) and latch. */
  APOL: 0x0002,
} as const;

/**
 * An INA226 on I2C (#282), at the address its Setting picks. Its registers
 * are 16-bit, high byte first. The shunt (IN+ − IN−) and bus (VBUS)
 * voltages come from the solved Circuit when read; with a calibration
 * written, so do the current (shunt × CAL / 2048) and power
 * (current × bus / 20000). ALERT pulls low when the reading its alert
 * function watches passes ALERT_LIMIT.
 */
export function ina226Sensor(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let pointer = 0;
  let config: number = INA226.defaultConfig;
  let calibration = 0;
  let mask = 0;
  let limit = 0;
  const v = (input: string) => {
    const n = element?.inputs[input]?.node;
    return n === undefined || !bus || !element ? 0 : bus.voltage(n) - bus.voltage(element.gnd);
  };
  const s16 = (n: number) => ((Math.trunc(n) & 0xffff) << 16) >> 16;
  const measure = () => {
    const shunt = clamp(Math.round((v('inp') - v('inm')) / INA226.shuntLsb), -32768, 32767);
    const busCounts = clamp(Math.round(v('vbus') / INA226.busLsb), 0, 0x7fff);
    const current = s16(Math.trunc((shunt * calibration) / 2048));
    const power = clamp(Math.trunc((Math.abs(current) * busCounts) / 20000), 0, 0xffff);
    return { shunt, bus: busCounts, current, power };
  };
  const alerting = () => {
    const m = measure();
    if (mask & INA226.SOL) return m.shunt > s16(limit);
    if (mask & INA226.SUL) return m.shunt < s16(limit);
    if (mask & INA226.BOL) return m.bus > limit;
    if (mask & INA226.BUL) return m.bus < limit;
    if (mask & INA226.POL) return m.power > limit;
    return false;
  };
  const registerValue = (register: number): number => {
    const m = measure();
    switch (register) {
      case INA226.CONFIG:
        return config;
      case INA226.SHUNT:
        return m.shunt & 0xffff;
      case INA226.BUS:
        return m.bus;
      case INA226.POWER:
        return calibration === 0 ? 0 : m.power;
      case INA226.CURRENT:
        return calibration === 0 ? 0 : m.current & 0xffff;
      case INA226.CALIBRATION:
        return calibration;
      case INA226.MASK_ENABLE:
        return (mask & 0xfc03) | INA226.CVRF | (alerting() ? INA226.AFF : 0);
      case INA226.ALERT_LIMIT:
        return limit;
      case INA226.MANUFACTURER:
        return INA226.manufacturer;
      case INA226.DIE_ID:
        return INA226.die;
    }
    return 0;
  };
  let ctxRef: LogicContext | null = null;
  const driveAlert = () => {
    if (!ctxRef) return;
    const on = alerting();
    const activeHigh = (mask & INA226.APOL) !== 0;
    ctxRef.drive('alert', activeHigh ? on : !on);
  };
  onBus(element, bus, {
    address: () => params.address ?? 0x40,
    write(bytes) {
      if (bytes.length === 0) return;
      pointer = bytes[0]! & 0xff;
      if (bytes.length < 3) return;
      const value = ((bytes[1]! & 0xff) << 8) | (bytes[2]! & 0xff);
      if (pointer === INA226.CONFIG) {
        if (value & 0x8000) {
          config = INA226.defaultConfig;
          calibration = 0;
          mask = 0;
          limit = 0;
        } else config = value & 0x7fff;
      } else if (pointer === INA226.CALIBRATION) calibration = value & 0x7fff;
      else if (pointer === INA226.MASK_ENABLE) mask = value;
      else if (pointer === INA226.ALERT_LIMIT) limit = value;
      driveAlert();
    },
    read(count) {
      const value = registerValue(pointer);
      const out: number[] = [];
      for (let i = 0; i < count; i++) out.push(i % 2 === 0 ? (value >> 8) & 0xff : value & 0xff);
      return out;
    },
  });
  /** How often ALERT is looked at while an alert function is on (s): about one conversion. */
  const POLL = 2e-3;
  let polling = false;
  return {
    update(ctx, cause) {
      ctxRef = ctx;
      if (cause.type === 'power') {
        pointer = 0;
        config = INA226.defaultConfig;
        calibration = 0;
        mask = 0;
        limit = 0;
      }
      if (cause.type === 'wake' && cause.tag === 'alert') polling = false;
      driveAlert();
      if ((mask & 0xf800) !== 0 && !polling) {
        polling = true;
        ctx.wake(ctx.time + POLL, 'alert');
      }
    },
    report() {
      const m = measure();
      return { shunt: m.shunt, bus: m.bus };
    },
  };
}

// ---- Slotted speed sensor -------------------------------------------------------------

/**
 * A slotted speed sensor and its encoder wheel (#282): the `wheelSpeed`
 * Stimulus (rpm) turns a wheel of `slots` slots through the slot. OUT is
 * released (pulled high) while a vane blocks the light and pulled low while
 * a slot lets it through, half a slot each: `slots` pulses a turn. It
 * reports the pulses counted and the speed.
 */
export function slotEncoder(params: Readonly<Record<string, number>>): LogicModel {
  const slots = Math.max(1, params.slots ?? 20);
  /** Half-slots passed (an edge each). */
  let phase = 0;
  let last = 0;
  let rate = 0;
  let seq = 0;
  const blocked = () => Math.floor(phase + 1e-9) % 2 === 0;
  return {
    update(ctx, cause) {
      if (cause.type === 'wake' && cause.tag !== `slot:${seq}`) return;
      if (cause.type === 'power') {
        phase = 0;
        last = ctx.time;
      }
      phase += rate * (ctx.time - last);
      const nearest = Math.round(phase);
      if (Math.abs(phase - nearest) < 1e-6) phase = nearest;
      last = ctx.time;
      // Half-slots a second.
      rate = (Math.max(0, num(ctx.stimuli, 'wheelSpeed')) / 60) * slots * 2;
      ctx.drive('out', blocked());
      seq += 1;
      if (rate > 1e-9) {
        const next = Math.floor(phase + 1e-9) + 1;
        ctx.wake(ctx.time + Math.max(1e-7, (next - phase) / rate), `slot:${seq}`);
      }
    },
    report: () => ({
      pulses: Math.floor(Math.floor(phase + 1e-9) / 2),
      rpm: (rate / slots / 2) * 60,
    }),
  };
}
