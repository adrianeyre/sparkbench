import type { DigitalBlockElement, StimulusValue } from '../model';
import type { BusHub, I2cDevice, SpiDevice } from './bus';
import type { LogicContext, LogicModel } from './logic';

/**
 * Motion and position sensors (#239, ADR-0108). The MPU6050, ADXL345,
 * QMC5883L and VL53L0X answer the board through the bus hub (ADR-0063) from
 * a register map like the real chip's, so a board's library
 * (`motion-libraries.ts`) reads them byte by byte, as the real Arduino and
 * MicroPython drivers do, and every wiring mistake the hub knows (address,
 * swapped lines, pull-ups, ground) loses the message. The ADXL345 answers on
 * SPI as well, while its CS is held low.
 *
 * Each reads its Stimuli when a board asks (the engine changes `ctx.stimuli`
 * in place, and an Arena Run sets them quietly from the robot's pose,
 * ADR-0076), so a reading follows the Settings panel or the robot at once.
 *
 * The RCWL-0516 radar is a digital block of its own (`radarMotion`); the
 * GP2Y0A21 and SW-420 are analog (a Stimulus-driven resistor) and need no
 * model here.
 */

type Stimuli = Readonly<Record<string, StimulusValue>>;

/** Standard gravity (m/s²), as the Adafruit sensor libraries use it. */
export const GRAVITY = 9.80665;

const stimulusNumber = (stimuli: Stimuli, name: string, fallback: number) => {
  const v = stimuli[name];
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
};

const RAD = Math.PI / 180;

/**
 * What an accelerometer at rest measures (in g) on its X, Y and Z axes for
 * a tilt: `pitch` raises the X arrow's end, `roll` lowers the right side
 * (the −Y side). Flat it reads (0, 0, 1): the floor pushing up. So a Program
 * gets them back with pitch = atan2(x, √(y² + z²)) and roll = atan2(y, z).
 */
export function gravityVector(rollDeg: number, pitchDeg: number): [number, number, number] {
  const r = rollDeg * RAD;
  const p = pitchDeg * RAD;
  return [Math.sin(p), Math.cos(p) * Math.sin(r), Math.cos(p) * Math.cos(r)];
}

/** The tilt Stimuli (roll, pitch) that give an "up" vector in the sensor's frame: `gravityVector`'s inverse. */
export function tiltOf(up: readonly [number, number, number]): { roll: number; pitch: number } {
  const [x, y, z] = up;
  const pitch = Math.asin(Math.max(-1, Math.min(1, x))) / RAD;
  const roll = Math.atan2(y, z) / RAD;
  return { roll, pitch };
}

const int16 = (n: number) => Math.max(-32768, Math.min(32767, Math.round(n)));

/** Registers the block as an I2C device on its SDA and SCL Nets. */
function onI2c(
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
  device: Pick<I2cDevice, 'address' | 'write' | 'read'>,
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

// ---- MPU6050 -------------------------------------------------------------------------

/** MPU6050 registers and bits. */
export const MPU6050 = {
  SMPLRT_DIV: 0x19,
  CONFIG: 0x1a,
  GYRO_CONFIG: 0x1b,
  ACCEL_CONFIG: 0x1c,
  MOT_THR: 0x1f,
  MOT_DUR: 0x20,
  INT_PIN_CFG: 0x37,
  INT_ENABLE: 0x38,
  INT_STATUS: 0x3a,
  ACCEL_XOUT_H: 0x3b,
  TEMP_OUT_H: 0x41,
  GYRO_XOUT_H: 0x43,
  SIGNAL_PATH_RESET: 0x68,
  MOT_DETECT_CTRL: 0x69,
  USER_CTRL: 0x6a,
  PWR_MGMT_1: 0x6b,
  PWR_MGMT_2: 0x6c,
  WHO_AM_I: 0x75,
  /** PWR_MGMT_1 bits. */
  DEVICE_RESET: 0x80,
  SLEEP: 0x40,
  /** INT_PIN_CFG bits: active low, open drain, latched, cleared by any read. */
  INT_LEVEL: 0x80,
  INT_OPEN: 0x40,
  LATCH_INT_EN: 0x20,
  INT_RD_CLEAR: 0x10,
  /** INT_ENABLE and INT_STATUS bits. */
  MOT_INT: 0x40,
  DATA_RDY_INT: 0x01,
  /** WHO_AM_I's value: the address's top six bits. */
  id: 0x68,
} as const;

/** Accelerometer counts per g at ±2, 4, 8 and 16 g (ACCEL_CONFIG's AFS_SEL). */
export const MPU_ACCEL_LSB = [16384, 8192, 4096, 2048] as const;
/** Gyroscope counts per °/s at ±250, 500, 1000 and 2000 °/s (GYRO_CONFIG's FS_SEL). */
export const MPU_GYRO_LSB = [131, 65.5, 32.8, 16.4] as const;
/** The temperature register for `celsius`: the datasheet's T = raw / 340 + 36.53. */
export const mpuTemperatureCount = (celsius: number) => int16((celsius - 36.53) * 340);

/** Motion detection's threshold: counts of MOT_THR per g (2 mg each). */
const MOT_THR_G = 0.002;
/** How long an unlatched INT pulse lasts (s). */
const INT_PULSE = 50e-6;

/** The six raw readings an MPU6050 gives for its Stimuli and full-scale settings. */
export function mpu6050Readings(
  stimuli: Stimuli,
  accelRange: number,
  gyroRange: number,
): { accel: [number, number, number]; gyro: [number, number, number]; temp: number } {
  const g = gravityVector(stimulusNumber(stimuli, 'roll', 0), stimulusNumber(stimuli, 'pitch', 0));
  const a = MPU_ACCEL_LSB[accelRange & 3]!;
  const w = MPU_GYRO_LSB[gyroRange & 3]!;
  return {
    accel: [int16(g[0] * a), int16(g[1] * a), int16(g[2] * a)],
    gyro: [
      int16(stimulusNumber(stimuli, 'rateX', 0) * w),
      int16(stimulusNumber(stimuli, 'rateY', 0) * w),
      int16(stimulusNumber(stimuli, 'rateZ', 0) * w),
    ],
    temp: mpuTemperatureCount(stimulusNumber(stimuli, 'temperature', 25)),
  };
}

/**
 * An MPU6050 on I2C (#239): 0x68, or 0x69 while AD0 is high. It wakes up
 * asleep (PWR_MGMT_1 = 0x40), reading zeros, until a board clears SLEEP.
 * With MOT_EN, a change in acceleration bigger than MOT_THR (2 mg a count)
 * sets MOT_INT and raises INT: a 50 µs pulse, or held until INT_STATUS is
 * read with LATCH_INT_EN. INT is active high and push-pull unless INT_PIN_CFG
 * says otherwise.
 */
export function mpu6050Device(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  const regs = new Uint8Array(128);
  let pointer = 0;
  let ad0 = false;
  let intActive = false;
  /** When an unlatched pulse ends. */
  let pulseUntil = -Infinity;
  /** The acceleration (g) motion detection last compared against. */
  let lastAccel: [number, number, number] | null = null;
  let ctxRef: LogicContext | null = null;

  const reset = () => {
    regs.fill(0);
    regs[MPU6050.PWR_MGMT_1] = MPU6050.SLEEP;
    regs[MPU6050.WHO_AM_I] = MPU6050.id;
    intActive = false;
    pulseUntil = -Infinity;
  };
  reset();

  const address = () => (ad0 ? (params.addressHigh ?? 0x69) : (params.address ?? 0x68));
  const asleep = () => (regs[MPU6050.PWR_MGMT_1]! & MPU6050.SLEEP) !== 0;

  /** The data registers (0x3B–0x48) as they are now. */
  const refresh = () => {
    if (asleep()) {
      regs.fill(0, MPU6050.ACCEL_XOUT_H, MPU6050.GYRO_XOUT_H + 6);
      return;
    }
    const r = mpu6050Readings(
      stimuli,
      (regs[MPU6050.ACCEL_CONFIG]! >> 3) & 3,
      (regs[MPU6050.GYRO_CONFIG]! >> 3) & 3,
    );
    const words = [...r.accel, r.temp, ...r.gyro];
    words.forEach((v, i) => {
      regs[MPU6050.ACCEL_XOUT_H + 2 * i] = (v >> 8) & 0xff;
      regs[MPU6050.ACCEL_XOUT_H + 2 * i + 1] = v & 0xff;
    });
    regs[MPU6050.INT_STATUS] = regs[MPU6050.INT_STATUS]! | MPU6050.DATA_RDY_INT;
  };

  const drive = (ctx: LogicContext) => {
    const cfg = regs[MPU6050.INT_PIN_CFG]!;
    const on = intActive || ctx.time < pulseUntil - 1e-12;
    const level = (cfg & MPU6050.INT_LEVEL) === 0 ? on : !on;
    if ((cfg & MPU6050.INT_OPEN) !== 0 && level) ctx.release('int');
    else ctx.drive('int', level);
  };

  /** Motion detection: a change in acceleration past the threshold raises MOT_INT. */
  const detectMotion = (ctx: LogicContext) => {
    const g = gravityVector(
      stimulusNumber(stimuli, 'roll', 0),
      stimulusNumber(stimuli, 'pitch', 0),
    );
    const before = lastAccel;
    lastAccel = g;
    if (before === null || asleep()) return;
    if ((regs[MPU6050.INT_ENABLE]! & MPU6050.MOT_INT) === 0) return;
    const threshold = regs[MPU6050.MOT_THR]! * MOT_THR_G;
    const moved = g.some((v, i) => Math.abs(v - before[i]!) > threshold);
    if (!moved) return;
    regs[MPU6050.INT_STATUS] = regs[MPU6050.INT_STATUS]! | MPU6050.MOT_INT;
    if ((regs[MPU6050.INT_PIN_CFG]! & MPU6050.LATCH_INT_EN) !== 0) intActive = true;
    else {
      pulseUntil = ctx.time + INT_PULSE;
      ctx.wake(pulseUntil, 'pulse');
    }
  };

  /** A read clears INT_STATUS (when it was read, or any register with INT_RD_CLEAR). */
  const clearOnRead = (first: number, count: number) => {
    const any = (regs[MPU6050.INT_PIN_CFG]! & MPU6050.INT_RD_CLEAR) !== 0;
    const hit = first <= MPU6050.INT_STATUS && MPU6050.INT_STATUS < first + count;
    if (!any && !hit) return;
    regs[MPU6050.INT_STATUS] = 0;
    if (intActive) {
      intActive = false;
      if (ctxRef) drive(ctxRef);
    }
  };

  onI2c(element, bus, {
    address,
    write(bytes) {
      if (bytes.length === 0) return;
      pointer = bytes[0]! & 0x7f;
      for (const b of bytes.slice(1)) {
        if (pointer === MPU6050.PWR_MGMT_1 && b & MPU6050.DEVICE_RESET) reset();
        else if (pointer !== MPU6050.WHO_AM_I && pointer !== MPU6050.INT_STATUS)
          regs[pointer] = b & 0xff;
        pointer = (pointer + 1) & 0x7f;
      }
    },
    read(count) {
      refresh();
      const first = pointer;
      const out: number[] = [];
      for (let i = 0; i < count; i++) {
        out.push(regs[pointer]!);
        pointer = (pointer + 1) & 0x7f;
      }
      clearOnRead(first, count);
      return out;
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      ctxRef = ctx;
      ad0 = ctx.inputs.ad0 === true;
      if (cause.type === 'power') {
        reset();
        lastAccel = null;
      }
      if (cause.type === 'stimulus' || cause.type === 'power') detectMotion(ctx);
      drive(ctx);
    },
    report() {
      return {
        address: address(),
        awake: !asleep(),
        roll: stimulusNumber(stimuli, 'roll', 0),
        pitch: stimulusNumber(stimuli, 'pitch', 0),
      };
    },
  };
}

// ---- ADXL345 ----------------------------------------------------------------------------

/** ADXL345 registers and bits. */
export const ADXL345 = {
  DEVID: 0x00,
  THRESH_TAP: 0x1d,
  DUR: 0x21,
  LATENT: 0x22,
  WINDOW: 0x23,
  TAP_AXES: 0x2a,
  ACT_TAP_STATUS: 0x2b,
  BW_RATE: 0x2c,
  POWER_CTL: 0x2d,
  INT_ENABLE: 0x2e,
  INT_MAP: 0x2f,
  INT_SOURCE: 0x30,
  DATA_FORMAT: 0x31,
  DATAX0: 0x32,
  FIFO_CTL: 0x38,
  FIFO_STATUS: 0x39,
  /** POWER_CTL's measure bit. */
  MEASURE: 0x08,
  /** INT_ENABLE, INT_MAP and INT_SOURCE bits. */
  DATA_READY: 0x80,
  SINGLE_TAP: 0x40,
  DOUBLE_TAP: 0x20,
  /** DATA_FORMAT bits. */
  FULL_RES: 0x08,
  INT_INVERT: 0x20,
  /** DEVID's value. */
  id: 0xe5,
} as const;

/** How hard the tap Stimulus taps (g): past THRESH_TAP (62.5 mg a count) up to its 16 g. */
export const ADXL345_TAP_G = 4;

/** The raw count an ADXL345 gives for `g` on an axis: 256 a g at full resolution or ±2 g, halving for each range up. */
export function adxl345Count(g: number, dataFormat: number): number {
  const range = dataFormat & 3;
  const full = (dataFormat & ADXL345.FULL_RES) !== 0;
  const lsb = full ? 256 : 256 / 2 ** range;
  // 10 bits normally; full resolution keeps 4 mg steps up to the range's limit (13 bits at ±16 g).
  const limit = full ? 2 ** (9 + range) : 512;
  return Math.max(-limit, Math.min(limit - 1, Math.round(g * lsb)));
}

/**
 * An ADXL345 (#239) on I2C at 0x53, or 0x1D while SDO is high, while CS is
 * high; with CS low it answers SPI (mode 3) instead. It reads zeros in
 * standby until POWER_CTL's measure bit is set. A press of the tap Stimulus
 * is a single tap when SINGLE_TAP is enabled, an axis is in TAP_AXES and
 * THRESH_TAP is below the tap (a second one soon after, within LATENT and
 * WINDOW, is a double tap): it sets SINGLE_TAP in INT_SOURCE, and the INT
 * Pin INT_MAP picks goes high (low with INT_INVERT) until INT_SOURCE is read.
 */
export function adxl345Device(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  const regs = new Uint8Array(64);
  let pointer = 0;
  let sdoHigh = false;
  let csLow = false;
  let tapDown = false;
  let lastTap = -Infinity;
  let ctxRef: LogicContext | null = null;

  const reset = () => {
    regs.fill(0);
    regs[ADXL345.DEVID] = ADXL345.id;
    regs[ADXL345.BW_RATE] = 0x0a;
  };
  reset();

  const address = () => {
    // CS low is SPI mode: the I2C side doesn't answer.
    if (csLow) return -1;
    return sdoHigh ? (params.addressHigh ?? 0x1d) : (params.address ?? 0x53);
  };

  const refresh = () => {
    const measuring = (regs[ADXL345.POWER_CTL]! & ADXL345.MEASURE) !== 0;
    const g = measuring
      ? gravityVector(stimulusNumber(stimuli, 'roll', 0), stimulusNumber(stimuli, 'pitch', 0))
      : [0, 0, 0];
    g.forEach((v, i) => {
      const n = adxl345Count(v, regs[ADXL345.DATA_FORMAT]!) & 0xffff;
      regs[ADXL345.DATAX0 + 2 * i] = n & 0xff;
      regs[ADXL345.DATAX0 + 2 * i + 1] = n >> 8;
    });
    if (measuring) regs[ADXL345.INT_SOURCE] = regs[ADXL345.INT_SOURCE]! | ADXL345.DATA_READY;
  };

  const drive = (ctx: LogicContext) => {
    const source = regs[ADXL345.INT_SOURCE]! & regs[ADXL345.INT_ENABLE]! & ~ADXL345.DATA_READY;
    const map = regs[ADXL345.INT_MAP]!;
    const invert = (regs[ADXL345.DATA_FORMAT]! & ADXL345.INT_INVERT) !== 0;
    const int1 = (source & ~map) !== 0;
    const int2 = (source & map) !== 0;
    ctx.drive('int1', invert ? !int1 : int1);
    ctx.drive('int2', invert ? !int2 : int2);
  };

  const readByte = (): number => {
    const value = regs[pointer]!;
    if (pointer === ADXL345.INT_SOURCE) {
      // Reading INT_SOURCE clears the tap bits.
      regs[ADXL345.INT_SOURCE] = 0;
      regs[ADXL345.ACT_TAP_STATUS] = 0;
      if (ctxRef) drive(ctxRef);
    }
    pointer = (pointer + 1) & 0x3f;
    return value;
  };

  const writeByte = (b: number) => {
    if (pointer !== ADXL345.DEVID && pointer !== ADXL345.INT_SOURCE && pointer < 0x3a)
      regs[pointer] = b & 0xff;
    pointer = (pointer + 1) & 0x3f;
  };

  onI2c(element, bus, {
    address,
    write(bytes) {
      if (bytes.length === 0) return;
      pointer = bytes[0]! & 0x3f;
      for (const b of bytes.slice(1)) writeByte(b);
    },
    read(count) {
      refresh();
      const out: number[] = [];
      for (let i = 0; i < count; i++) out.push(readByte());
      return out;
    },
  });

  // SPI (mode 3): the first byte is R/W (bit 7), MB (bit 6, several bytes) and the register.
  const sck = element?.inputs.scl?.node;
  const sdi = element?.inputs.sda?.node;
  if (element && bus && sck !== undefined && sdi !== undefined) {
    const device: SpiDevice = {
      block: element.id,
      component: element.component ?? element.id,
      sck,
      mosi: sdi,
      ...(element.inputs.sdo?.node !== undefined && { miso: element.inputs.sdo.node }),
      ...(element.inputs.cs?.node !== undefined && { cs: element.inputs.cs.node }),
      gnd: element.gnd,
      modes: [3],
      transfer(bytes) {
        const reply = new Array<number>(bytes.length).fill(0);
        if (bytes.length === 0) return reply;
        const first = bytes[0]!;
        const reading = (first & 0x80) !== 0;
        const multi = (first & 0x40) !== 0;
        pointer = first & 0x3f;
        if (reading) refresh();
        for (let i = 1; i < bytes.length; i++) {
          const at = pointer;
          if (reading) reply[i] = readByte();
          else writeByte(bytes[i]!);
          if (!multi) pointer = at;
        }
        return reply;
      },
    };
    bus.addSpiDevice(device);
  }

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      ctxRef = ctx;
      sdoHigh = ctx.inputs.sdo === true;
      csLow = ctx.inputs.cs === false;
      if (cause.type === 'power') {
        reset();
        tapDown = false;
        lastTap = -Infinity;
      }
      if (cause.type === 'stimulus' && cause.name === 'tap') {
        const down = ctx.stimuli.tap === true;
        const enable = regs[ADXL345.INT_ENABLE]!;
        const axes = regs[ADXL345.TAP_AXES]! & 0x07;
        const threshold = regs[ADXL345.THRESH_TAP]! * 0.0625;
        const measuring = (regs[ADXL345.POWER_CTL]! & ADXL345.MEASURE) !== 0;
        const taps = enable & (ADXL345.SINGLE_TAP | ADXL345.DOUBLE_TAP);
        if (
          down &&
          !tapDown &&
          measuring &&
          taps !== 0 &&
          axes !== 0 &&
          threshold < ADXL345_TAP_G
        ) {
          let source = enable & ADXL345.SINGLE_TAP;
          // A second tap after the latency and within the window (1.25 ms a count) is a double tap.
          const since = ctx.time - lastTap;
          const latent = regs[ADXL345.LATENT]! * 0.00125;
          const window = regs[ADXL345.WINDOW]! * 0.00125;
          if (since > latent && since < latent + window) source |= enable & ADXL345.DOUBLE_TAP;
          lastTap = ctx.time;
          regs[ADXL345.INT_SOURCE] = regs[ADXL345.INT_SOURCE]! | source;
          // A tap on the top: the Z axis (bit 0 of ACT_TAP_STATUS's tap source).
          regs[ADXL345.ACT_TAP_STATUS] = axes & 0x01 ? 0x01 : axes & 0x02 ? 0x02 : 0x04;
        }
        tapDown = down;
      }
      drive(ctx);
    },
    report() {
      return { address: address() < 0 ? (params.address ?? 0x53) : address() };
    },
  };
}

// ---- QMC5883L ---------------------------------------------------------------------------

/** QMC5883L registers and bits. */
export const QMC5883L = {
  DATA: 0x00,
  STATUS: 0x06,
  TEMP: 0x07,
  CONTROL1: 0x09,
  CONTROL2: 0x0a,
  SET_RESET: 0x0b,
  CHIP_ID: 0x0d,
  /** STATUS bits. */
  DRDY: 0x01,
  /** CONTROL2's soft reset. */
  SOFT_RST: 0x80,
  id: 0xff,
} as const;

/** The Earth's field the compass sits in (gauss): about 0.2 G across the ground and 0.44 G down. */
export const EARTH_FIELD = { horizontal: 0.2, down: 0.44 } as const;

/** Counts per gauss at the ±2 and ±8 G ranges. */
export const QMC_LSB = [12000, 3000] as const;

/**
 * The field a compass module reads (counts on X, Y, Z) facing `heading`
 * degrees (0 north, 90 east), so atan2(y, x) is the heading, as the
 * QMC5883LCompass library and the MicroPython drivers work it out.
 */
export function compassField(heading: number, range: number): [number, number, number] {
  const lsb = QMC_LSB[range & 1]!;
  const h = heading * RAD;
  return [
    int16(EARTH_FIELD.horizontal * Math.cos(h) * lsb),
    int16(EARTH_FIELD.horizontal * Math.sin(h) * lsb),
    int16(-EARTH_FIELD.down * lsb),
  ];
}

/**
 * A QMC5883L compass on I2C at 0x0D (#239): X, Y and Z little-endian from
 * register 0 once CONTROL1 sets continuous mode, the range ±2 G or ±8 G.
 * Standby reads the last values (zero at first). DRDY is high while it measures.
 */
export function qmc5883lDevice(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  const regs = new Uint8Array(16);
  let pointer = 0;
  let ctxRef: LogicContext | null = null;

  const reset = () => {
    regs.fill(0);
    regs[QMC5883L.CHIP_ID] = QMC5883L.id;
  };
  reset();

  const continuous = () => (regs[QMC5883L.CONTROL1]! & 0x03) === 0x01;
  const refresh = () => {
    if (!continuous()) {
      regs[QMC5883L.STATUS] = 0;
      return;
    }
    const range = (regs[QMC5883L.CONTROL1]! >> 4) & 1;
    const field = compassField(stimulusNumber(stimuli, 'heading', 0), range);
    field.forEach((v, i) => {
      regs[2 * i] = v & 0xff;
      regs[2 * i + 1] = (v >> 8) & 0xff;
    });
    // A relative temperature, 100 counts a degree: drivers add an offset of
    // about 50 °C, so this reads room temperature (25 °C).
    const t = int16(-2500);
    regs[QMC5883L.TEMP] = t & 0xff;
    regs[QMC5883L.TEMP + 1] = (t >> 8) & 0xff;
    regs[QMC5883L.STATUS] = QMC5883L.DRDY;
  };

  onI2c(element, bus, {
    address: () => params.address ?? 0x0d,
    write(bytes) {
      if (bytes.length === 0) return;
      pointer = bytes[0]! & 0x0f;
      for (const b of bytes.slice(1)) {
        if (pointer === QMC5883L.CONTROL2 && b & QMC5883L.SOFT_RST) reset();
        else if (pointer >= QMC5883L.CONTROL1 && pointer !== QMC5883L.CHIP_ID)
          regs[pointer] = b & 0xff;
        pointer = (pointer + 1) & 0x0f;
      }
      if (ctxRef) ctxRef.drive('drdy', continuous());
    },
    read(count) {
      refresh();
      const out: number[] = [];
      for (let i = 0; i < count; i++) {
        out.push(regs[pointer]!);
        // Reading wraps from the last data byte back to X (ROL_PNT's roll-over).
        pointer = (pointer + 1) & 0x0f;
      }
      return out;
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      ctxRef = ctx;
      if (cause.type === 'power') reset();
      ctx.drive('drdy', continuous());
    },
    report() {
      return { heading: stimulusNumber(stimuli, 'heading', 0), measuring: continuous() };
    },
  };
}

// ---- VL53L0X ----------------------------------------------------------------------------

/** VL53L0X registers the model answers. */
export const VL53L0X = {
  SYSRANGE_START: 0x00,
  SYSTEM_INTERRUPT_CONFIG_GPIO: 0x0a,
  SYSTEM_INTERRUPT_CLEAR: 0x0b,
  RESULT_INTERRUPT_STATUS: 0x13,
  RESULT_RANGE_STATUS: 0x14,
  /** The range (mm, big-endian) is 10 bytes into the result block. */
  RESULT_RANGE_MM: 0x1e,
  /** The final range step's timeout: here the measurement time (ms, big-endian). */
  FINAL_RANGE_TIMEOUT: 0x71,
  GPIO_HV_MUX_ACTIVE_HIGH: 0x84,
  I2C_SLAVE_DEVICE_ADDRESS: 0x8a,
  IDENTIFICATION_MODEL_ID: 0xc0,
  IDENTIFICATION_REVISION_ID: 0xc2,
  /** SYSRANGE_START: one measurement, or back to back. */
  SINGLE: 0x01,
  BACK_TO_BACK: 0x02,
  /** The model ID. */
  id: 0xee,
  /** The device range status for a good measurement (bits 6–3 of RESULT_RANGE_STATUS). */
  valid: 11,
  /** What it reports for nothing in range (mm). */
  outOfRange: 8190,
  /** A measurement's time with the default timing budget (s). */
  budget: 0.033,
} as const;

/** The range a VL53L0X reports for something `mm` away: null when nothing is within 2 m. */
export function vl53l0xRange(mm: number): number | null {
  if (!(mm <= 2000)) return null;
  // Closer than 30 mm it still reports, but no nearer than its 30 mm minimum.
  return Math.round(Math.max(30, mm));
}

/**
 * A VL53L0X on I2C (#239): 0x29 until a Program moves it (register 0x8A).
 * XSHUT low shuts it down: it stops answering and wakes up at 0x29 again.
 * SYSRANGE_START begins one measurement or back-to-back ones; each takes the
 * timing budget, after which RESULT_INTERRUPT_STATUS says a result is ready
 * and GPIO1 goes low until SYSTEM_INTERRUPT_CLEAR.
 */
export function vl53l0xDevice(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  const regs = new Uint8Array(256);
  let pointer = 0;
  let on = true;
  let address = params.address ?? 0x29;
  let mode: 'idle' | 'single' | 'continuous' = 'idle';
  /** When the measurement under way finishes. */
  let readyAt = Infinity;
  let ready = false;
  let generation = 0;
  let ctxRef: LogicContext | null = null;

  const reset = () => {
    regs.fill(0);
    regs[VL53L0X.IDENTIFICATION_MODEL_ID] = VL53L0X.id;
    regs[VL53L0X.IDENTIFICATION_REVISION_ID] = 0x10;
    regs[VL53L0X.SYSTEM_INTERRUPT_CONFIG_GPIO] = 0x04;
    regs[VL53L0X.GPIO_HV_MUX_ACTIVE_HIGH] = 0x11;
    address = params.address ?? 0x29;
    mode = 'idle';
    readyAt = Infinity;
    ready = false;
    generation++;
  };
  reset();

  const measureTime = () => {
    const ms = (regs[VL53L0X.FINAL_RANGE_TIMEOUT]! << 8) | regs[VL53L0X.FINAL_RANGE_TIMEOUT + 1]!;
    return ms > 0 ? ms / 1000 : VL53L0X.budget;
  };

  const start = (time: number) => {
    readyAt = time + measureTime();
    generation++;
    ctxRef?.wake(readyAt, `range:${generation}`);
  };

  /** The result registers, once a measurement has finished. */
  const finish = () => {
    const range = vl53l0xRange(stimulusNumber(stimuli, 'distance', 500));
    const status = range === null ? 4 : VL53L0X.valid;
    const mm = range ?? VL53L0X.outOfRange;
    regs[VL53L0X.RESULT_RANGE_STATUS] = (status << 3) | 0x01;
    regs[VL53L0X.RESULT_RANGE_MM] = (mm >> 8) & 0xff;
    regs[VL53L0X.RESULT_RANGE_MM + 1] = mm & 0xff;
    regs[VL53L0X.RESULT_INTERRUPT_STATUS] = 0x04;
    ready = true;
  };

  const settle = (time: number) => {
    if (mode === 'idle' || time < readyAt - 1e-12) return;
    finish();
    if (mode === 'single') {
      mode = 'idle';
      readyAt = Infinity;
    } else start(readyAt);
  };

  const gpio = (ctx: LogicContext) => {
    // GPIO1 is active low by default (GPIO_HV_MUX_ACTIVE_HIGH bit 4 clear flips it).
    const activeHigh = (regs[VL53L0X.GPIO_HV_MUX_ACTIVE_HIGH]! & 0x10) === 0;
    const asserted = on && ready && regs[VL53L0X.SYSTEM_INTERRUPT_CONFIG_GPIO] === 0x04;
    const low = activeHigh ? !asserted : asserted;
    if (low) ctx.drive('gpio1', false);
    else ctx.release('gpio1');
  };

  onI2c(element, bus, {
    address: () => (on ? address : -1),
    write(bytes, time) {
      settle(time);
      if (bytes.length === 0) return;
      pointer = bytes[0]! & 0xff;
      for (const b of bytes.slice(1)) {
        switch (pointer) {
          case VL53L0X.SYSRANGE_START:
            if (b & VL53L0X.BACK_TO_BACK) {
              mode = 'continuous';
              start(time);
            } else if (b & VL53L0X.SINGLE) {
              mode = 'single';
              start(time);
            } else {
              mode = 'idle';
              readyAt = Infinity;
            }
            break;
          case VL53L0X.SYSTEM_INTERRUPT_CLEAR:
            if (b & 0x01) {
              ready = false;
              regs[VL53L0X.RESULT_INTERRUPT_STATUS] = 0;
            }
            break;
          case VL53L0X.I2C_SLAVE_DEVICE_ADDRESS:
            address = b & 0x7f;
            break;
          case VL53L0X.IDENTIFICATION_MODEL_ID:
          case VL53L0X.RESULT_INTERRUPT_STATUS:
            break;
          default:
            regs[pointer] = b & 0xff;
        }
        pointer = (pointer + 1) & 0xff;
      }
      if (ctxRef) gpio(ctxRef);
    },
    read(count, time) {
      settle(time);
      const out: number[] = [];
      for (let i = 0; i < count; i++) {
        out.push(pointer === VL53L0X.SYSRANGE_START ? (mode === 'single' ? 1 : 0) : regs[pointer]!);
        pointer = (pointer + 1) & 0xff;
      }
      return out;
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      ctxRef = ctx;
      const shut = ctx.inputs.xshut === false;
      if (cause.type === 'power' || (shut && on)) reset();
      on = !shut;
      if (cause.type === 'wake' && cause.tag === `range:${generation}`) settle(ctx.time);
      gpio(ctx);
    },
    report() {
      return { address: on ? address : (params.address ?? 0x29), on };
    },
  };
}

// ---- RCWL-0516 --------------------------------------------------------------------------

/**
 * An RCWL-0516 radar (#239): OUT goes high when the motion Stimulus is
 * pressed, stays high while it is held, and falls `holdTime` (2 s) after it
 * is let go, a new movement starting the hold again. CDS held low stops it.
 */
export function radarMotion(): LogicModel {
  let high = false;
  let offAt = Infinity;
  let generation = 0;
  return {
    update(ctx, cause) {
      const enabled = ctx.inputs.cds !== false;
      const motion = ctx.stimuli.motion === true && enabled;
      if (!enabled) {
        high = false;
        offAt = Infinity;
      } else if (motion) {
        high = true;
        offAt = Infinity;
      } else if (high && offAt === Infinity) {
        offAt = ctx.time + Math.max(0, ctx.params.holdTime ?? 2);
        generation++;
        ctx.wake(offAt, `off:${generation}`);
      } else if (
        cause.type === 'wake' &&
        cause.tag === `off:${generation}` &&
        ctx.time >= offAt - 1e-9
      ) {
        high = false;
        offAt = Infinity;
      }
      ctx.drive('out', high);
    },
    report: () => ({ motion: high }),
  };
}

/** The I2C kinds of this file, by `device` param (see `I2C_DEVICE_KINDS`). */
export function motionDevice(
  kind: number,
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel | null {
  switch (kind) {
    case 6050:
      return mpu6050Device(params, element, bus);
    case 345:
      return adxl345Device(params, element, bus);
    case 5883:
      return qmc5883lDevice(params, element, bus);
    case 530:
      return vl53l0xDevice(params, element, bus);
  }
  return null;
}
