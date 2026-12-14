import type { DigitalBlockElement, StimulusValue } from '../model';
import type { BusHub, UartPort } from './bus';
import { sensirionCrc, wordWithCrc } from './environment-sensors';
import { pulseShape } from './force-sensors';
import type { LogicContext, LogicModel } from './logic';

/**
 * Body, temperature and air sensors (#281, ADR-0113). Each reads its
 * Stimuli with the real part's curve, warm-up and update rate:
 *
 * - the pulse sensor and the AD8232 draw their waveforms (a blood-volume
 *   pulse, an ECG) through the module's 8-bit DAC (`dac` in the
 *   definitions), a sample every 20 ms and 5 ms;
 * - the MLX90614 (SMBus words with a PEC), AMG8833 (registers, 10 frames a
 *   second) and SCD40 (Sensirion commands and CRCs, a reading every 5 s) on
 *   I2C, and the MAX31865 (registers, a PT100 by Callendar–Van Dusen, 52 ms
 *   conversions) on SPI, as register models on the bus hub (ADR-0092 style);
 * - the PMS5003 (32-byte frames each second) and MH-Z19 (9-byte commands,
 *   and PWM) as serial ports on the hub at 9600 baud, so a board's
 *   `Serial1` (or MicroPython's `UART`) talks to them byte by byte;
 * - the GP2Y1010 shows the dust on Vo only while its LED is lit.
 *
 * Every reading is a pure function of the time and the Stimuli (no
 * `Math.random`), and each reads its Stimuli when asked (the engine changes
 * `ctx.stimuli` in place).
 */

type Stimuli = Readonly<Record<string, StimulusValue>>;
type Params = Readonly<Record<string, number>>;

const stimulusNumber = (stimuli: Stimuli, name: string, fallback: number) => {
  const v = stimuli[name];
  return typeof v === 'number' ? v : fallback;
};

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

/** The DAC's largest code (`DAC_FULL` in the definitions). */
const DAC_FULL = 255;

/** Drives the 8-bit DAC's outputs `d0`–`d7` to `code`, only when it changed. */
function dacWriter() {
  let last = -1;
  return {
    write(ctx: LogicContext, code: number) {
      const c = clamp(Math.round(code), 0, DAC_FULL);
      if (c === last) return;
      last = c;
      for (let i = 0; i < 8; i++) ctx.drive(`d${i}`, ((c >> i) & 1) === 1);
    },
    reset() {
      last = -1;
    },
    get code() {
      return last;
    },
  };
}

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

/**
 * Registers the block as a serial device on the hub: its TX and RX Nets, at
 * a fixed baud rate, always begun. `receive` gets each byte as it arrives.
 */
function onUart(
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
  baud: number,
  receive: (byte: number, time: number) => void,
): UartPort | null {
  if (!element || !bus) return null;
  const tx = element.inputs.tx?.node;
  if (tx === undefined) return null;
  const rx = element.inputs.rx?.node ?? `${element.id}#rx`;
  const port: UartPort = {
    block: element.id,
    component: element.component ?? element.id,
    port: 0,
    tx,
    rx,
    gnd: element.gnd,
    // 3.3 V logic: HIGH above 2 V.
    highAt: 2,
    baud: () => (bus.powered(element.id) ? baud : null),
    rxDamaged: () => false,
    receive: (char, time) => receive(char.charCodeAt(0) & 0xff, time),
  };
  bus.addPort(port);
  return port;
}

const text = (bytes: readonly number[]) => String.fromCharCode(...bytes.map((b) => b & 0xff));

/**
 * Answers to commands, sent once their time comes: a command's bytes reach
 * a sensor before the Circuit has run to that time, so its answer waits for
 * a wake (when the line's level can be read) rather than going out at once.
 */
function outbox(element: DigitalBlockElement | undefined, bus: BusHub | null) {
  const queue: { bytes: number[]; at: number }[] = [];
  return {
    add(bytes: number[], at: number) {
      queue.push({ bytes, at });
      if (element && bus) bus.wake(element.id, at, 'reply');
    },
    /** The answers due by `time`. */
    due(time: number): number[][] {
      const out: number[][] = [];
      while (queue.length > 0 && queue[0]!.at <= time + 1e-12) out.push(queue.shift()!.bytes);
      return out;
    },
    clear() {
      queue.length = 0;
    },
  };
}

// ---- Pulse sensor -----------------------------------------------------------------------

/** The pulse sensor's sample period (s): 50 samples a second. */
export const PULSE_SAMPLE = 0.02;

/**
 * The pulse sensor's output as a DAC code (of 255) at a beat's phase: half
 * the supply with no finger; with one, the blood-volume pulse (a quick
 * rise, a slower fall and the dicrotic notch) about ±30 % of the supply.
 */
export function pulseCode(finger: boolean, phase: number): number {
  const mid = DAC_FULL / 2;
  if (!finger) return mid;
  return mid + 110 * (pulseShape(phase) - 0.35);
}

/**
 * An analogue pulse sensor (#281): every 20 ms it moves S to the pulse at
 * the beat's phase. The phase runs at `heartRate` / 60 beats a second, so a
 * change of heart rate carries on from where the beat was.
 */
export function pulseSensor(): LogicModel {
  const dac = dacWriter();
  let phase = 0;
  let last = 0;
  let generation = 0;
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        phase = 0;
        last = ctx.time;
        dac.reset();
        generation += 1;
        ctx.wake(ctx.time + PULSE_SAMPLE, `sample:${generation}`);
      } else if (cause.type === 'wake' && cause.tag === `sample:${generation}`) {
        const rate = stimulusNumber(ctx.stimuli, 'heartRate', 72);
        phase = (phase + ((ctx.time - last) * rate) / 60) % 1;
        last = ctx.time;
        ctx.wake(ctx.time + PULSE_SAMPLE, `sample:${generation}`);
      }
      dac.write(ctx, pulseCode(ctx.stimuli.finger === true, phase));
    },
    report() {
      return { code: dac.code, phase };
    },
  };
}

// ---- AD8232 ECG ---------------------------------------------------------------------------

/** The ECG's sample period (s): 200 samples a second, enough for the QRS spike. */
export const ECG_SAMPLE = 0.005;

const gauss = (p: number, at: number, width: number) => Math.exp(-(((p - at) / width) ** 2) / 2);

/**
 * One heartbeat's electrical trace (mV at the skin, R peak 1), over its
 * phase 0–1: the P wave, the Q dip, the tall narrow R spike, the S dip and
 * the broad T wave.
 */
export function ecgShape(phase: number): number {
  const p = phase - Math.floor(phase);
  return (
    0.12 * gauss(p, 0.12, 0.025) -
    0.1 * gauss(p, 0.215, 0.008) +
    1.0 * gauss(p, 0.235, 0.01) -
    0.22 * gauss(p, 0.255, 0.009) +
    0.3 * gauss(p, 0.48, 0.045)
  );
}

/** The AD8232's output as a DAC code: half the supply plus the amplified trace and a little breathing drift. */
export function ecgCode(phase: number, time: number): number {
  return DAC_FULL / 2 + 85 * ecgShape(phase) + 4 * Math.sin(2 * Math.PI * 0.25 * time);
}

/**
 * An AD8232 ECG module (#281): with its electrodes on, OUTPUT is the heart's
 * trace at `heartRate`, 200 samples a second. With one off, LO+ and LO− go
 * HIGH and OUTPUT runs up to the rail; SDN LOW shuts it down (OUTPUT, LO+
 * and LO− LOW).
 */
export function ecgMonitor(): LogicModel {
  const dac = dacWriter();
  let phase = 0;
  let last = 0;
  let generation = 0;
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        phase = 0;
        last = ctx.time;
        dac.reset();
        generation += 1;
        ctx.wake(ctx.time + ECG_SAMPLE, `sample:${generation}`);
      } else if (cause.type === 'wake' && cause.tag === `sample:${generation}`) {
        const rate = stimulusNumber(ctx.stimuli, 'heartRate', 72);
        phase = (phase + ((ctx.time - last) * rate) / 60) % 1;
        last = ctx.time;
        ctx.wake(ctx.time + ECG_SAMPLE, `sample:${generation}`);
      }
      const on = ctx.inputs.sdn !== false;
      const attached = ctx.stimuli.electrodes !== false;
      ctx.drive('lop', on && !attached);
      ctx.drive('lom', on && !attached);
      dac.write(ctx, !on ? 0 : attached ? ecgCode(phase, ctx.time) : DAC_FULL - 5);
    },
    report() {
      return { code: dac.code, phase };
    },
  };
}

// ---- MLX90614 -----------------------------------------------------------------------------

export const MLX90614 = {
  TA: 0x06,
  TOBJ1: 0x07,
  TOBJ2: 0x08,
  /** EEPROM is reached at 0x20 + its address. */
  EMISSIVITY: 0x24,
  SMBUS_ADDRESS: 0x2e,
  ID1: 0x3c,
  /** Readings are ready this long after power-up (s); before, they read 0 (−273.15 °C). */
  powerUp: 0.25,
} as const;

/** The MLX90614's 16-bit word for a temperature: kelvin in 0.02 K steps. */
export const mlx90614Raw = (celsius: number) =>
  clamp(Math.round((celsius + 273.15) / 0.02), 0, 0x7fff);

/** SMBus's PEC: CRC-8 with x⁸ + x² + x + 1 (0x07), from 0, over every byte of the message. */
export function smbusPec(bytes: readonly number[]): number {
  let crc = 0;
  for (const b of bytes) {
    crc ^= b & 0xff;
    for (let i = 0; i < 8; i++) crc = crc & 0x80 ? ((crc << 1) ^ 0x07) & 0xff : (crc << 1) & 0xff;
  }
  return crc;
}

/**
 * An MLX90614 (#281) at 0x5A: SMBus "read word" commands (the register in a
 * write, then three bytes: LSB, MSB and the PEC over the whole message).
 * EEPROM writes need a matching PEC. Readings are ready 0.25 s after power-up.
 */
export function mlx90614Sensor(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let poweredAt = 0;
  let command = -1;
  let address = params.address ?? 0x5a;
  const eeprom = new Map<number, number>([
    [MLX90614.EMISSIVITY, 0xffff],
    [MLX90614.SMBUS_ADDRESS, 0xbe5a],
    [MLX90614.ID1, 0x1281],
    [0x3d, 0x2c31],
    [0x3e, 0x7f86],
    [0x3f, 0x9c0a],
  ]);

  const word = (cmd: number, time: number): number => {
    if (cmd === MLX90614.TA || cmd === MLX90614.TOBJ1 || cmd === MLX90614.TOBJ2) {
      if (time - poweredAt < MLX90614.powerUp - 1e-12) return 0;
      const t =
        cmd === MLX90614.TA
          ? clamp(stimulusNumber(stimuli, 'temperature', 21), -40, 125)
          : clamp(stimulusNumber(stimuli, 'objectTemperature', 36.5), -70, 380);
      return mlx90614Raw(t);
    }
    if (cmd >= 0x20 && cmd < 0x40) return eeprom.get(cmd) ?? 0;
    return 0;
  };

  onI2c(element, bus, {
    address: () => address,
    write(bytes) {
      if (bytes.length === 0) return;
      command = bytes[0]!;
      // An EEPROM write: command, LSB, MSB and PEC.
      if (bytes.length >= 4 && command >= 0x20 && command < 0x40) {
        const pec = smbusPec([address << 1, command, bytes[1]!, bytes[2]!]);
        if (pec !== bytes[3]) return;
        eeprom.set(command, bytes[1]! | (bytes[2]! << 8));
        command = -1;
      }
    },
    read(count, time) {
      if (command < 0) return [];
      const w = word(command, time);
      const lsb = w & 0xff;
      const msb = (w >> 8) & 0xff;
      const pec = smbusPec([address << 1, command, (address << 1) | 1, lsb, msb]);
      return [lsb, msb, pec].slice(0, count);
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        poweredAt = ctx.time;
        command = -1;
        address = params.address ?? 0x5a;
      }
    },
    report() {
      return {
        address,
        objectTemperature: stimulusNumber(stimuli, 'objectTemperature', 36.5),
      };
    },
  };
}

// ---- AMG8833 ------------------------------------------------------------------------------

export const AMG8833 = {
  PCTL: 0x00,
  RST: 0x01,
  FPSC: 0x02,
  INTC: 0x03,
  STAT: 0x04,
  SCLR: 0x05,
  AVE: 0x07,
  TTHL: 0x0e,
  PIXEL: 0x80,
  NORMAL: 0x00,
  SLEEP: 0x10,
  INITIAL_RESET: 0x3f,
  FLAG_RESET: 0x30,
  /** It answers this long after power-up (s). */
  powerUp: 0.05,
} as const;

/** The thermal picture: each pixel's temperature, row by row (row 0 first). */
export function amg8833Picture(stimuli: Stimuli): number[] {
  const background = clamp(stimulusNumber(stimuli, 'temperature', 21), 0, 80);
  const object = clamp(stimulusNumber(stimuli, 'objectTemperature', 34), 0, 80);
  const ox = stimulusNumber(stimuli, 'objectX', 3.5);
  const oy = stimulusNumber(stimuli, 'objectY', 3.5);
  const out: number[] = [];
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 8; col++) {
      // A warm object about two pixels across, its edges blurred by the lens.
      const d2 = (col - ox) ** 2 + (row - oy) ** 2;
      out.push(background + (object - background) * Math.exp(-d2 / (2 * 1.1 ** 2)));
    }
  return out;
}

/** A pixel's 12-bit two's-complement word, 0.25 °C a step. */
export const amg8833PixelWord = (celsius: number) => Math.round(celsius * 4) & 0xfff;

/** The thermistor's 12-bit sign-and-magnitude word, 0.0625 °C a step. */
export function amg8833ThermistorWord(celsius: number): number {
  const m = Math.min(0x7ff, Math.round(Math.abs(celsius) * 16));
  return celsius < 0 ? m | 0x800 : m;
}

/**
 * An AMG8833 (#281) at 0x69, or 0x68 with AD0 LOW: its register map, with
 * the 64 pixels from 0x80 (two bytes each, low first) taken from the
 * picture at the last frame (10 a second, or 1 with FPSC set). It answers
 * 50 ms after power-up; in sleep mode the pixels stop updating.
 */
export function amg8833Sensor(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let ad0High = true;
  let poweredAt = 0;
  let pointer = 0;
  const regs = new Array<number>(0x20).fill(0);
  let frame: number[] = new Array<number>(64).fill(0);
  let frameAt = -Infinity;

  const period = () => (regs[AMG8833.FPSC]! & 1 ? 1 : 0.1);
  const refresh = (time: number) => {
    if (regs[AMG8833.PCTL] !== AMG8833.NORMAL) return;
    const at = Math.floor((time - poweredAt) / period()) * period() + poweredAt;
    if (at > frameAt + 1e-12) {
      frame = amg8833Picture(stimuli);
      frameAt = at;
    }
  };
  const byteAt = (reg: number, time: number): number => {
    if (reg >= AMG8833.PIXEL) {
      refresh(time);
      const i = (reg - AMG8833.PIXEL) >> 1;
      const w = amg8833PixelWord(frame[i] ?? 0);
      return reg & 1 ? w >> 8 : w & 0xff;
    }
    if (reg === AMG8833.TTHL || reg === AMG8833.TTHL + 1) {
      const w = amg8833ThermistorWord(stimulusNumber(stimuli, 'temperature', 21));
      return reg === AMG8833.TTHL ? w & 0xff : w >> 8;
    }
    return regs[reg] ?? 0;
  };
  const address = () => (ad0High ? (params.addressHigh ?? 0x69) : (params.address ?? 0x68));

  onI2c(element, bus, {
    address,
    write(bytes, time) {
      if (bytes.length === 0 || time - poweredAt < AMG8833.powerUp - 1e-12) return;
      pointer = bytes[0]!;
      for (const [i, b] of bytes.slice(1).entries()) {
        const reg = pointer + i;
        if (reg === AMG8833.RST) {
          if (b === AMG8833.INITIAL_RESET) regs.fill(0);
          regs[AMG8833.STAT] = 0;
        } else if (reg < regs.length) regs[reg] = b & 0xff;
      }
    },
    read(count, time) {
      if (time - poweredAt < AMG8833.powerUp - 1e-12) return [];
      const out: number[] = [];
      for (let i = 0; i < count; i++) out.push(byteAt(pointer + i, time));
      pointer += count;
      return out;
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      ad0High = ctx.inputs.ad0 !== false;
      if (cause.type === 'power') {
        poweredAt = ctx.time;
        regs.fill(0);
        frameAt = -Infinity;
        frame = new Array<number>(64).fill(0);
      }
    },
    report() {
      return { address: address() };
    },
  };
}

// ---- MAX31865 and PT100 -------------------------------------------------------------------

/** Callendar–Van Dusen coefficients for platinum (IEC 60751). */
export const CVD = { A: 3.9083e-3, B: -5.775e-7, C: -4.183e-12 } as const;

/** A platinum RTD's resistance (Ω) at `celsius`, `r0` at 0 °C. */
export function rtdResistance(celsius: number, r0 = 100): number {
  const t = celsius;
  const base = 1 + CVD.A * t + CVD.B * t * t;
  return r0 * (t < 0 ? base + CVD.C * (t - 100) * t * t * t : base);
}

export const MAX31865 = {
  CONFIG: 0x00,
  RTD_MSB: 0x01,
  RTD_LSB: 0x02,
  HFAULT_MSB: 0x03,
  LFAULT_MSB: 0x05,
  FAULT_STATUS: 0x07,
  BIAS: 0x80,
  AUTO: 0x40,
  ONE_SHOT: 0x20,
  THREE_WIRE: 0x10,
  FAULT_CLEAR: 0x02,
  FILTER_50HZ: 0x01,
  /** Fault status bits. */
  HIGH_THRESHOLD: 0x80,
  LOW_THRESHOLD: 0x40,
  REFIN_LOW: 0x20,
  /** One-shot conversion time with the 60 Hz and 50 Hz filters (s). */
  shot60: 0.052,
  shot50: 0.0625,
} as const;

/** The 15-bit ADC code for a probe resistance: its ratio to the reference. */
export const max31865Code = (r: number, rref: number) =>
  clamp(Math.round((r / rref) * 32768), 0, 0x7fff);

/**
 * A MAX31865 (#281) on SPI (modes 1 and 3): its eight registers, a
 * transaction's first byte the address (bit 7 set to write). A one-shot
 * conversion (with the bias on) takes 52 ms (62.5 ms with the 50 Hz
 * filter); auto mode converts continuously. DRDY goes LOW when a result is
 * ready and HIGH again once it is read. An open probe reads full scale and
 * sets the high-threshold fault.
 */
export function max31865Sensor(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  const regs = new Array<number>(8).fill(0);
  let readyAt = Infinity;
  let drdyLow = false;
  const rref = params.rref ?? 430;
  const r0 = params.r0 ?? 100;
  const wake = (time: number, tag: string) => {
    if (element && bus) bus.wake(element.id, time, tag);
  };

  const reset = () => {
    regs.fill(0);
    regs[MAX31865.HFAULT_MSB] = 0xff;
    regs[MAX31865.HFAULT_MSB + 1] = 0xff;
    readyAt = Infinity;
    drdyLow = false;
  };
  reset();

  const convert = () => {
    const open = stimuli.probeOpen === true;
    const biased = (regs[MAX31865.CONFIG]! & MAX31865.BIAS) !== 0;
    const code = !biased
      ? 0
      : open
        ? 0x7fff
        : max31865Code(rtdResistance(stimulusNumber(stimuli, 'temperature', 21), r0), rref);
    const high = ((regs[3]! << 8) | regs[4]!) >> 1;
    const low = ((regs[5]! << 8) | regs[6]!) >> 1;
    let fault = 0;
    if (code >= high) fault |= MAX31865.HIGH_THRESHOLD;
    if (code < low) fault |= MAX31865.LOW_THRESHOLD;
    if (open && biased) fault |= MAX31865.REFIN_LOW;
    regs[MAX31865.FAULT_STATUS]! |= fault;
    regs[MAX31865.RTD_MSB] = (code >> 7) & 0xff;
    regs[MAX31865.RTD_LSB] = ((code << 1) & 0xff) | (fault ? 1 : 0);
  };
  const shot = () =>
    regs[MAX31865.CONFIG]! & MAX31865.FILTER_50HZ ? MAX31865.shot50 : MAX31865.shot60;
  /** Finishes the conversion due by `time`, if any; auto mode starts the next. */
  const settle = (time: number): boolean => {
    if (time < readyAt - 1e-12) return false;
    convert();
    drdyLow = true;
    const auto = (regs[MAX31865.CONFIG]! & MAX31865.AUTO) !== 0;
    // Auto mode converts 60 (or 50) times a second.
    readyAt = auto ? Math.max(readyAt, time - 1) + (shot() > 0.06 ? 0.02 : 1 / 60) : Infinity;
    if (auto && readyAt < time) readyAt = time + 1 / 60;
    if (auto) wake(readyAt, 'convert');
    return true;
  };

  if (element && bus) {
    const sck = element.inputs.sck?.node;
    const mosi = element.inputs.mosi?.node;
    const miso = element.inputs.miso?.node;
    const cs = element.inputs.cs?.node;
    if (sck !== undefined && mosi !== undefined && cs !== undefined)
      bus.addSpiDevice({
        block: element.id,
        component: element.component ?? element.id,
        sck,
        mosi,
        ...(miso !== undefined && { miso }),
        cs,
        gnd: element.gnd,
        modes: [1, 3],
        transfer(bytes, time) {
          if (settle(time)) wake(time, 'drdy');
          const out = [0];
          const first = bytes[0] ?? 0;
          const reg = first & 0x7f;
          if (first & 0x80) {
            for (let i = 1; i < bytes.length; i++) {
              const at = (reg + i - 1) & 0x07;
              const b = bytes[i]! & 0xff;
              if (at === MAX31865.CONFIG) {
                if (b & MAX31865.FAULT_CLEAR) regs[MAX31865.FAULT_STATUS] = 0;
                const was = regs[MAX31865.CONFIG]!;
                regs[MAX31865.CONFIG] = b & ~(MAX31865.FAULT_CLEAR | MAX31865.ONE_SHOT);
                if (b & MAX31865.ONE_SHOT || (b & MAX31865.AUTO && !(was & MAX31865.AUTO))) {
                  readyAt = time + shot();
                  wake(readyAt, 'convert');
                }
                if (!(b & MAX31865.AUTO) && !(b & MAX31865.ONE_SHOT) && was & MAX31865.AUTO)
                  readyAt = Infinity;
              } else if (at >= 3 && at <= 6) regs[at] = b;
              out.push(0);
            }
          } else {
            for (let i = 1; i < bytes.length; i++) {
              const at = (reg + i - 1) & 0x07;
              out.push(regs[at]!);
              // Reading the result lets DRDY go HIGH again.
              if (at === MAX31865.RTD_LSB && drdyLow) {
                drdyLow = false;
                wake(time, 'drdy');
              }
            }
          }
          return out;
        },
      });
  }

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'power') reset();
      if (cause.type === 'wake' && cause.tag === 'convert') settle(ctx.time);
      ctx.drive('drdy', !drdyLow);
    },
    report() {
      return {
        temperature: stimulusNumber(stimuli, 'temperature', 21),
        open: stimuli.probeOpen === true,
      };
    },
  };
}

// ---- PMS5003 ------------------------------------------------------------------------------

export const PMS5003 = {
  /** Frames in active mode, one a second (s). */
  interval: 1,
  /** The fan's warm-up after power-up or waking (s): readings climb to the true level. */
  warmUp: 30,
  /** The first frame comes this long after the fan starts (s). */
  firstFrame: 1,
  /** The fan stalls below this supply (V). */
  minSupply: 4.5,
  READ: 0xe2,
  MODE: 0xe1,
  SLEEP: 0xe4,
} as const;

/** The six mass concentrations (µg/m³) and six counts (per 0.1 L of air) for PM2.5 and PM10 levels. */
export function pms5003Values(pm25: number, pm10: number) {
  const p25 = Math.max(0, Math.round(pm25));
  const p10 = Math.max(p25, Math.round(pm10));
  const p1 = Math.round(p25 * 0.68);
  // "Standard particle" (CF = 1) reads higher than "atmospheric" in heavy pollution.
  const cf = (v: number) => (v <= 30 ? v : Math.round(v * 1.5 - 15));
  const n03 = Math.round(150 + p1 * 110 + (p25 - p1) * 40);
  const n05 = Math.round(n03 * 0.3);
  const n10 = Math.round(p1 * 6 + (p25 - p1) * 8);
  const n25 = Math.round((p25 - p1) * 2 + (p10 - p25) * 1.2);
  const n50 = Math.round((p10 - p25) * 0.45);
  const n100 = Math.round((p10 - p25) * 0.12);
  return {
    standard: [cf(p1), cf(p25), cf(p10)] as const,
    atmospheric: [p1, p25, p10] as const,
    counts: [n03, n05, n10, n25, n50, n100] as const,
  };
}

/** A PMS5003 data frame: 0x42 0x4D, length 28, 13 words, the 16-bit sum of every byte before it. */
export function pms5003Frame(pm25: number, pm10: number): number[] {
  const v = pms5003Values(pm25, pm10);
  const words = [...v.standard, ...v.atmospheric, ...v.counts, 0x9700];
  const bytes = [0x42, 0x4d, 0x00, 28];
  for (const w of words) bytes.push((w >> 8) & 0xff, w & 0xff);
  const sum = bytes.reduce((a, b) => a + b, 0);
  bytes.push((sum >> 8) & 0xff, sum & 0xff);
  return bytes;
}

/** A command's 8-byte answer (mode and sleep): 0x42 0x4D, length 4, the command and data, sum. */
function pms5003Ack(cmd: number, data: number): number[] {
  const bytes = [0x42, 0x4d, 0x00, 0x04, cmd, data];
  const sum = bytes.reduce((a, b) => a + b, 0);
  return [...bytes, (sum >> 8) & 0xff, sum & 0xff];
}

/**
 * A PMS5003 (#281): in active mode it sends a frame each second from 1 s
 * after its fan starts; over the first 30 s the readings climb to the true
 * level as the fan settles. Passive mode sends one only when asked (0xE2).
 * SET LOW (or the sleep command) stops the fan and the frames; waking
 * starts the warm-up again. RESET LOW holds it. Below 4.5 V the fan
 * stalls and it reads nothing.
 */
export function pms5003Sensor(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let fanFrom = 0;
  let active = true;
  let asleep = false;
  let held = false;
  let fanOk = true;
  let generation = 0;
  let incoming: number[] = [];
  let frames = 0;
  const wake = (time: number, tag: string) => {
    if (element && bus) bus.wake(element.id, time, tag);
  };

  const warm = (time: number) => clamp((time - fanFrom) / PMS5003.warmUp, 0, 1);
  const frame = (time: number) => {
    const k = fanOk ? warm(time) : 0;
    return pms5003Frame(
      stimulusNumber(stimuli, 'pm25', 8) * k,
      stimulusNumber(stimuli, 'pm10', 12) * k,
    );
  };
  let message: LogicContext['serialSend'];
  const send = (bytes: readonly number[], time: number) => {
    if (port && bus) bus.send(port, text(bytes), time);
    // A Python board's UART takes it as a message (C boards have it from the bus hub).
    message?.('UART', text(bytes), params.baud ?? 9600, time, true);
  };
  const replies = outbox(element, bus);
  const command = (bytes: readonly number[], time: number) => {
    const [, , cmd, , data] = bytes;
    const sum = bytes.slice(0, 5).reduce((a, b) => a + b, 0);
    if (((bytes[5]! << 8) | bytes[6]!) !== sum || held) return;
    const at = time + 0.002;
    if (cmd === PMS5003.MODE) {
      active = data === 1;
      replies.add(pms5003Ack(cmd, data!), at);
      if (active) wake(at, 'restart');
    } else if (cmd === PMS5003.SLEEP) {
      const sleep = data === 0;
      if (!sleep && asleep) fanFrom = at;
      asleep = sleep;
      if (sleep) replies.add(pms5003Ack(cmd, data!), at);
      wake(at, 'restart');
    } else if (cmd === PMS5003.READ && !asleep && !active) {
      frames += 1;
      replies.add(frame(at), at);
    }
  };

  const receive = (byte: number, time: number) => {
    incoming.push(byte);
    // Find the start of a command, then wait for its 7 bytes.
    while (incoming.length >= 2 && !(incoming[0] === 0x42 && incoming[1] === 0x4d))
      incoming.shift();
    if (incoming.length >= 7) {
      command(incoming.slice(0, 7), time);
      incoming = incoming.slice(7);
    }
  };
  const port = onUart(element, bus, params.baud ?? 9600, receive);

  return {
    serialReceive: (_port, data, time, edges) => {
      if (!edges) for (const c of data) receive(c.charCodeAt(0) & 0xff, time);
    },
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      message = ctx.serialSend?.bind(ctx);
      const sleepPin = ctx.inputs.set === false;
      const resetPin = ctx.inputs.reset === false;
      fanOk = ctx.voltage('fan') >= PMS5003.minSupply;
      const schedule = (at: number) => {
        generation += 1;
        ctx.wake(at, `frame:${generation}`);
      };
      if (cause.type === 'power') {
        fanFrom = ctx.time;
        active = true;
        asleep = false;
        held = resetPin;
        incoming = [];
        frames = 0;
        replies.clear();
        ctx.drive('tx', true);
        schedule(ctx.time + PMS5003.firstFrame);
        return;
      }
      ctx.drive('tx', true);
      if (cause.type === 'wake' && cause.tag === 'reply')
        for (const bytes of replies.due(ctx.time)) send(bytes, ctx.time);
      const wasHeld = held;
      held = resetPin;
      if (wasHeld && !held) {
        fanFrom = ctx.time;
        active = true;
        asleep = false;
        schedule(ctx.time + PMS5003.firstFrame);
      }
      const pinAsleep = sleepPin;
      if (cause.type === 'inputs' && ctx.previous.set === false && !pinAsleep) {
        fanFrom = ctx.time;
        schedule(ctx.time + PMS5003.firstFrame);
      }
      if (cause.type === 'wake' && cause.tag === 'restart') schedule(ctx.time + PMS5003.interval);
      if (cause.type === 'wake' && cause.tag === `frame:${generation}`) {
        if (active && !asleep && !pinAsleep && !held) {
          frames += 1;
          send(frame(ctx.time), ctx.time);
        }
        schedule(ctx.time + PMS5003.interval);
      }
    },
    report(time) {
      return { frames, warm: warm(time) >= 1, active, asleep };
    },
  };
}

// ---- GP2Y1010 dust sensor ---------------------------------------------------------------

/** Vo with the LED lit (V) for a dust density (mg/m³). */
export const gp2y1010Volts = (dust: number) => clamp(0.9 + 5 * Math.max(0, dust), 0, 3.6);

/**
 * A GP2Y1010 (#281): while LED is LOW and V-LED is powered, Vo rises to the
 * dust's level, half way after 0.1 ms and fully by 0.2 ms (it peaks about
 * 0.28 ms in, when the board reads it); with the LED dark Vo is 0 V.
 */
export function dustSensor(): LogicModel {
  const dac = dacWriter();
  let lit = false;
  let generation = 0;
  return {
    update(ctx, cause) {
      const on = ctx.inputs.led === false && ctx.voltage('vled') >= 3;
      const level = (fraction: number) =>
        (fraction * gp2y1010Volts(stimulusNumber(ctx.stimuli, 'dust', 0.02)) * DAC_FULL) /
        Math.max(ctx.supply, 1);
      if (cause.type === 'power') {
        lit = false;
        dac.reset();
        dac.write(ctx, 0);
        return;
      }
      if (on && !lit) {
        lit = true;
        generation += 1;
        ctx.wake(ctx.time + 1e-4, `half:${generation}`);
        ctx.wake(ctx.time + 2e-4, `full:${generation}`);
      } else if (!on && lit) {
        lit = false;
        generation += 1;
        dac.write(ctx, 0);
      }
      if (cause.type === 'wake' && lit) {
        if (cause.tag === `half:${generation}`) dac.write(ctx, level(0.5));
        if (cause.tag === `full:${generation}`) dac.write(ctx, level(1));
      }
      if (cause.type === 'stimulus' && lit) dac.write(ctx, level(1));
    },
    report() {
      return { lit, code: dac.code };
    },
  };
}

// ---- MH-Z19 -------------------------------------------------------------------------------

export const MHZ19 = {
  READ: 0x86,
  ABC: 0x79,
  ZERO: 0x87,
  SPAN: 0x88,
  RANGE: 0x99,
  GET_RANGE: 0x9b,
  /** HD held LOW this long (s) zero-calibrates it. */
  hdHold: 7,
} as const;

/** A command or answer's checksum: 0xFF − (sum of bytes 1–7) + 1. */
export function mhz19Checksum(bytes: readonly number[]): number {
  let sum = 0;
  for (let i = 1; i < 8; i++) sum += bytes[i] ?? 0;
  return (0xff - (sum & 0xff) + 1) & 0xff;
}

/** The PWM output's HIGH time (s) in each 1004 ms cycle for a reading. */
export const mhz19High = (ppm: number, range: number) => 0.002 + (clamp(ppm, 0, range) / range) * 1;

/**
 * An MH-Z19 (#281): it answers 9-byte commands at 9600 baud (0x86 reads the
 * CO₂ and temperature, 0x79 sets self-calibration, 0x87 zero-calibrates to
 * 400 ppm, 0x99 sets the range) and puts the reading on PWM, HIGH for
 * 2 ms + 1000 ms × ppm / range of every 1004 ms. It reads 400 ppm until it
 * has preheated (60 s); its reading updates each cycle.
 */
export function mhz19Sensor(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let poweredAt = 0;
  let range = params.range ?? 5000;
  let offset = 0;
  let abc = true;
  let incoming: number[] = [];
  let hdLowAt: number | null = null;
  let answered = 0;
  let generation = 0;
  let lampOk = true;
  const preheat = params.preheat ?? 60;

  const reading = (time: number) => {
    if (!lampOk) return 0;
    if (time - poweredAt < preheat) return 400;
    return clamp(Math.round(stimulusNumber(stimuli, 'co2', 420) - offset), 0, range);
  };
  const replies = outbox(element, bus);
  const send = (bytes: number[], time: number) => {
    bytes[8] = mhz19Checksum(bytes);
    replies.add(bytes, time);
    answered += 1;
  };
  const command = (b: readonly number[], time: number) => {
    if (b[0] !== 0xff || mhz19Checksum(b) !== b[8]) return;
    const at = time + 0.003;
    const cmd = b[2]!;
    switch (cmd) {
      case MHZ19.READ: {
        const ppm = reading(at);
        const t = Math.round(stimulusNumber(stimuli, 'temperature', 21)) + 40;
        send([0xff, cmd, ppm >> 8, ppm & 0xff, clamp(t, 0, 255), 0, 0, 0, 0], at);
        break;
      }
      case MHZ19.ABC:
        abc = b[3] === 0xa0;
        send([0xff, cmd, 1, 0, 0, 0, 0, 0, 0], at);
        break;
      case MHZ19.ZERO:
        offset = stimulusNumber(stimuli, 'co2', 420) - 400;
        send([0xff, cmd, 1, 0, 0, 0, 0, 0, 0], at);
        break;
      case MHZ19.RANGE: {
        const r = (b[6]! << 8) | b[7]!;
        if (r >= 1000) range = r;
        send([0xff, cmd, 1, 0, 0, 0, 0, 0, 0], at);
        break;
      }
      case MHZ19.GET_RANGE:
        send([0xff, cmd, 0, 0, range >> 8, range & 0xff, 0, 0, 0], at);
        break;
    }
  };
  const receive = (byte: number, time: number) => {
    incoming.push(byte);
    while (incoming.length > 0 && incoming[0] !== 0xff) incoming.shift();
    if (incoming.length >= 9) {
      command(incoming.slice(0, 9), time);
      incoming = incoming.slice(9);
    }
  };
  const port = onUart(element, bus, params.baud ?? 9600, receive);

  return {
    serialReceive: (_port, data, time, edges) => {
      // A Python board's UART sends message by message; a C board's bytes came through the bus hub.
      if (!edges) for (const c of data) receive(c.charCodeAt(0) & 0xff, time);
    },
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      lampOk = ctx.voltage('lamp') >= 4.5;
      if (cause.type === 'power') {
        poweredAt = ctx.time;
        offset = 0;
        incoming = [];
        hdLowAt = null;
        answered = 0;
        range = params.range ?? 5000;
        generation += 1;
        replies.clear();
        ctx.drive('tx', true);
        ctx.drive('pwm', false);
        ctx.wake(ctx.time, `cycle:${generation}`);
        return;
      }
      ctx.drive('tx', true);
      if (cause.type === 'wake' && cause.tag === 'reply')
        for (const bytes of replies.due(ctx.time)) {
          if (port && bus) bus.send(port, text(bytes), ctx.time);
          ctx.serialSend?.('UART', text(bytes), params.baud ?? 9600, ctx.time, true);
        }
      // HD held LOW for 7 s: zero calibration.
      if (ctx.inputs.hd === false && hdLowAt === null) {
        hdLowAt = ctx.time;
        ctx.wake(ctx.time + MHZ19.hdHold, 'hd');
      } else if (ctx.inputs.hd !== false) hdLowAt = null;
      if (cause.type === 'wake' && cause.tag === 'hd' && hdLowAt !== null)
        if (ctx.time - hdLowAt >= MHZ19.hdHold - 1e-9)
          offset = stimulusNumber(stimuli, 'co2', 420) - 400;
      if (cause.type === 'wake' && cause.tag === `cycle:${generation}`) {
        const high = mhz19High(reading(ctx.time), range);
        ctx.drive('pwm', true);
        ctx.wake(ctx.time + high, `low:${generation}`);
        ctx.wake(ctx.time + 1.004, `cycle:${generation}`);
      }
      if (cause.type === 'wake' && cause.tag === `low:${generation}`) ctx.drive('pwm', false);
    },
    report(time) {
      return { co2: reading(time), answered, abc, preheated: time - poweredAt >= preheat };
    },
  };
}

// ---- SCD40 --------------------------------------------------------------------------------

export const SCD40 = {
  START_PERIODIC: 0x21b1,
  READ_MEASUREMENT: 0xec05,
  STOP_PERIODIC: 0x3f86,
  DATA_READY: 0xe4b8,
  SERIAL: 0x3682,
  REINIT: 0x3646,
  SELF_TEST: 0x3639,
  FACTORY_RESET: 0x3632,
  SET_TEMPERATURE_OFFSET: 0x241d,
  GET_TEMPERATURE_OFFSET: 0x2318,
  SET_ALTITUDE: 0x2427,
  GET_ALTITUDE: 0x2322,
  SET_PRESSURE: 0xe000,
  SET_ASC: 0x2416,
  GET_ASC: 0x2313,
  START_LOW_POWER: 0x21ac,
  /** A reading every 5 s in periodic mode (30 s in low power). */
  interval: 5,
  lowPowerInterval: 30,
  /** It accepts commands this long after power-up (s). */
  powerUp: 0.03,
} as const;

/** The three words an SCD40 sends: CO₂ (ppm), temperature and humidity in its 16-bit scales. */
export const scd40Words = (co2: number, celsius: number, humidity: number) => [
  clamp(Math.round(co2), 0, 40_000),
  Math.round(((clamp(celsius, -45, 130) + 45) * 65535) / 175),
  Math.round((clamp(humidity, 0, 100) * 65535) / 100),
];

/**
 * An SCD40 (#281) at 0x62: Sensirion's 16-bit commands, each reply's words
 * with a CRC-8. Once periodic measurement starts, a new reading is ready
 * every 5 s (the first 5 s after starting); reading it empties the buffer,
 * and reading with nothing new is NACKed. While measuring it takes only
 * read, data-ready, stop and ambient pressure; stopping takes 500 ms.
 */
export function scd40Sensor(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let poweredAt = 0;
  let startedAt: number | null = null;
  let interval: number = SCD40.interval;
  let readCount = 0;
  let busyUntil = 0;
  let reply: number[] = [];
  let tempOffset = 4;
  let altitude = 0;
  let asc = 1;

  /** How many readings have been made by `time` since starting. */
  const made = (time: number) =>
    startedAt === null ? 0 : Math.floor((time - startedAt + 1e-9) / interval);
  const ready = (time: number) => made(time) > readCount;

  onI2c(element, bus, {
    address: () => params.address ?? 0x62,
    write(bytes, time) {
      if (bytes.length < 2 || time - poweredAt < SCD40.powerUp - 1e-12 || time < busyUntil) return;
      const command = (bytes[0]! << 8) | bytes[1]!;
      const word = bytes.length >= 5 ? (bytes[2]! << 8) | bytes[3]! : null;
      const measuring = startedAt !== null;
      reply = [];
      if (
        measuring &&
        ![
          SCD40.READ_MEASUREMENT,
          SCD40.DATA_READY,
          SCD40.STOP_PERIODIC,
          SCD40.SET_PRESSURE,
        ].includes(command as never)
      )
        return;
      switch (command) {
        case SCD40.START_PERIODIC:
        case SCD40.START_LOW_POWER:
          startedAt = time;
          interval = command === SCD40.START_PERIODIC ? SCD40.interval : SCD40.lowPowerInterval;
          readCount = 0;
          break;
        case SCD40.STOP_PERIODIC:
          startedAt = null;
          busyUntil = time + 0.5;
          break;
        case SCD40.READ_MEASUREMENT:
          if (!ready(time)) {
            reply = [];
            break;
          }
          readCount = made(time);
          reply = scd40Words(
            stimulusNumber(stimuli, 'co2', 420),
            stimulusNumber(stimuli, 'temperature', 21),
            stimulusNumber(stimuli, 'humidity', 45),
          ).flatMap(wordWithCrc);
          break;
        case SCD40.DATA_READY:
          reply = wordWithCrc(ready(time) ? 0x8006 : 0x8000);
          break;
        case SCD40.SERIAL:
          reply = [0xf8, 0x96, 0x1f, 0x9f, 0x07, 0xd0].flatMap((_, i, all) =>
            i % 2 === 0 ? wordWithCrc((all[i]! << 8) | all[i + 1]!) : [],
          );
          break;
        case SCD40.REINIT:
          busyUntil = time + 0.03;
          break;
        case SCD40.FACTORY_RESET:
          tempOffset = 4;
          altitude = 0;
          asc = 1;
          busyUntil = time + 1.2;
          break;
        case SCD40.SELF_TEST:
          reply = wordWithCrc(0);
          busyUntil = time + 10;
          break;
        case SCD40.SET_TEMPERATURE_OFFSET:
          if (word !== null && sensirionCrc(bytes.slice(2, 4)) === bytes[4])
            tempOffset = (word * 175) / 65535;
          break;
        case SCD40.GET_TEMPERATURE_OFFSET:
          reply = wordWithCrc(Math.round((tempOffset * 65535) / 175));
          break;
        case SCD40.SET_ALTITUDE:
          if (word !== null) altitude = word;
          break;
        case SCD40.GET_ALTITUDE:
          reply = wordWithCrc(altitude);
          break;
        case SCD40.SET_ASC:
          if (word !== null) asc = word;
          break;
        case SCD40.GET_ASC:
          reply = wordWithCrc(asc);
          break;
      }
    },
    read(count, time) {
      if (time < busyUntil && reply.length === 0) return [];
      return reply.slice(0, count);
    },
  });

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        poweredAt = ctx.time;
        startedAt = null;
        readCount = 0;
        busyUntil = 0;
        reply = [];
      }
    },
    report(time) {
      return { measuring: startedAt !== null, ready: ready(time) };
    },
  };
}
