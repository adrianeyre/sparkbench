import type { DigitalBlockElement, StimulusValue } from '../model';
import type { BusHub, I2cDevice } from './bus';
import type { LogicModel } from './logic';

/**
 * The digital side of the force, electrical, water and body sensors (#240,
 * ADR-0093): the HX711 load-cell amplifier, the INA219 current sensor, the
 * MAX30102 pulse sensor and the YF-S201-style flow sensor.
 *
 * - **HX711**: its clock and data protocol is carried message by message
 *   (ADR-0063), like a DHT's one wire: it registers with the Run's bus hub by
 *   its DT, SCK and ground Nets, and a board's `HX711` library finds it there.
 *   A conversion reads the bridge voltages from the solved Circuit: channel A
 *   (A+ − A−) at a gain of 128 or 64, channel B at 32, against its excitation
 *   E+, as a 24-bit two's-complement number.
 * - **INA219**: an I2C register device; its shunt and bus voltage registers
 *   come from the voltages across its own shunt and at VIN− when read.
 * - **MAX30102**: an I2C register device with a 32-sample FIFO that fills at
 *   its sample rate with red and infrared readings of a finger's pulse.
 * - **Flow sensor**: its open-drain output toggles at 7.5 Hz per L/min of its
 *   flow Stimulus.
 */

// ---------------------------------------------------------------------------
// HX711
// ---------------------------------------------------------------------------

/** A full-scale reading: ±0.5 × AVDD ÷ gain maps to ±2²³. */
export const HX711_FULL_SCALE = 2 ** 23;
/** Conversions to wait after power-up (or a gain change) before data is ready. */
export const HX711_SETTLE_CONVERSIONS = 4;
/** AVDD below this and the HX711's ADC doesn't run (V). */
const HX711_MIN_AVDD = 2.6;

/** An HX711 on the bus hub, as a board's library sees it. */
export interface Hx711Device {
  readonly block: string;
  readonly dout: string;
  readonly sck: string;
  readonly gnd: string;
  /** Conversions a second (10 with RATE low). */
  readonly rate: number;
  /** When the chip last powered up (s), or null while it is off. */
  poweredAt(): number | null;
  /**
   * Clocks one conversion out: its 24-bit code (sign-extended) at the gain set
   * by the last read, then `next` (128, 64 or 32) for the conversion after.
   */
  read(next: number): number;
}

const hx711s = new WeakMap<BusHub, Hx711Device[]>();

/** The HX711s registered with a Run's bus hub. */
export function hx711Devices(bus: BusHub | null): readonly Hx711Device[] {
  return (bus && hx711s.get(bus)) ?? [];
}

/** The code an HX711 gives for a differential input at a gain, against its AVDD (V). */
export function hx711Code(differential: number, avdd: number, gain: number): number {
  if (!(avdd >= HX711_MIN_AVDD)) return 0;
  const code = Math.round((differential / ((0.5 * avdd) / gain)) * HX711_FULL_SCALE);
  return Math.max(-HX711_FULL_SCALE, Math.min(HX711_FULL_SCALE - 1, code));
}

/**
 * An HX711 module: DT drives LOW once its first conversion is ready (after
 * four conversion times), as the real chip signals "data ready".
 */
export function hx711(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const rate = params.rate ?? 10;
  let poweredAt: number | null = null;
  let gain = 128;
  const node = (input: string) => element?.inputs[input]?.node;
  const sck = node('sck');
  // The DT Pin is also read back as an input, so the block knows its Net.
  const dout = node('dtLine');
  if (element && bus && sck !== undefined && dout !== undefined) {
    const v = (n: string | undefined) =>
      n === undefined ? 0 : bus.voltage(n) - bus.voltage(element.gnd);
    const device: Hx711Device = {
      block: element.id,
      dout,
      sck,
      gnd: element.gnd,
      rate,
      poweredAt: () => (bus.powered(element.id) ? poweredAt : null),
      read(next) {
        const avdd = v(node('ep'));
        const differential =
          gain === 32 ? v(node('bp')) - v(node('bm')) : v(node('ap')) - v(node('am'));
        const code = hx711Code(differential, avdd, gain);
        gain = next === 64 || next === 32 ? next : 128;
        return code;
      },
    };
    const list = hx711s.get(bus) ?? [];
    list.push(device);
    hx711s.set(bus, list);
  }
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        poweredAt = ctx.time;
        gain = 128;
        ctx.drive('dt', true);
        ctx.wake(ctx.time + HX711_SETTLE_CONVERSIONS / rate, 'ready');
        return;
      }
      if (cause.type === 'wake' && cause.tag === 'ready') ctx.drive('dt', false);
    },
  };
}

// ---------------------------------------------------------------------------
// YF-S201-style flow sensor
// ---------------------------------------------------------------------------

/**
 * The flow sensor's Hall switch: its open-drain output toggles every half
 * period at `hz` × flow, so it pulses `hz` times a second per L/min. Below
 * `minFlow` the rotor stands still and the output stays where it is.
 */
export function flowSensor(params: Readonly<Record<string, number>>): LogicModel {
  let low = false;
  let generation = 0;
  let lastEdge = 0;
  const halfPeriod = (flow: number) => {
    const minFlow = params.minFlow ?? 1;
    if (!(flow >= minFlow)) return Infinity;
    return 1 / (2 * (params.hz ?? 7.5) * flow);
  };
  return {
    update(ctx, cause) {
      const flow = Number(ctx.stimuli.flow ?? 0);
      const half = halfPeriod(flow);
      const schedule = (from: number) => {
        generation += 1;
        if (Number.isFinite(half)) ctx.wake(Math.max(ctx.time, from + half), `edge:${generation}`);
      };
      if (cause.type === 'power') {
        low = false;
        ctx.set('out', 'float');
        lastEdge = ctx.time;
        schedule(ctx.time);
        return;
      }
      if (cause.type === 'stimulus' && cause.name === 'flow') {
        schedule(lastEdge);
        return;
      }
      if (cause.type === 'wake' && cause.tag === `edge:${generation}`) {
        low = !low;
        ctx.set('out', low ? 'low' : 'float');
        lastEdge = ctx.time;
        schedule(ctx.time);
      }
    },
    report: () => ({ pulsing: !low }),
  };
}

// ---------------------------------------------------------------------------
// INA219
// ---------------------------------------------------------------------------

/** INA219 registers. */
export const INA219_REGISTERS = {
  config: 0x00,
  shunt: 0x01,
  bus: 0x02,
  power: 0x03,
  current: 0x04,
  calibration: 0x05,
} as const;
/** The configuration register after power-up or reset: 32 V, ±320 mV, 12-bit, continuous. */
export const INA219_DEFAULT_CONFIG = 0x399f;

const int16 = (n: number) => ((Math.trunc(n) & 0xffff) << 16) >> 16;

/** Registers an I2C device with the bus hub, as `i2cDevice` does. */
function addI2c(
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
  address: () => number,
  write: I2cDevice['write'],
  read: I2cDevice['read'],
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
    address,
    write,
    read,
  });
}

/**
 * An INA219: the register pointer, configuration and calibration, and the
 * measurements worked out from the solved Circuit when they are read.
 */
export function ina219Device(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let pointer = 0;
  let config = INA219_DEFAULT_CONFIG;
  let calibration = 0;
  const v = (input: string) => {
    const n = element?.inputs[input]?.node;
    return n === undefined || !bus || !element ? 0 : bus.voltage(n) - bus.voltage(element.gnd);
  };
  /** Shunt and bus voltage registers now. */
  const measure = () => {
    const pga = 40e-3 * 2 ** ((config >> 11) & 3);
    const limit = Math.round(pga / 10e-6);
    const shunt = Math.max(-limit, Math.min(limit, Math.round((v('vinp') - v('vinm')) / 10e-6)));
    const range = config & 0x2000 ? 32 : 16;
    const busCounts = Math.round(Math.max(0, v('vinm')) / 0.004);
    const overflow = busCounts > range / 0.004 || Math.abs(shunt) >= limit;
    const busValue = Math.min(busCounts, range / 0.004, 0x1fff);
    const current = int16((shunt * calibration) / 4096);
    const power = Math.max(0, Math.trunc((Math.abs(current) * busValue) / 5000)) & 0xffff;
    return { shunt, busValue, overflow, current, power };
  };
  const registerValue = (register: number): number => {
    const m = measure();
    switch (register) {
      case INA219_REGISTERS.config:
        return config;
      case INA219_REGISTERS.shunt:
        return m.shunt & 0xffff;
      case INA219_REGISTERS.bus:
        // Bits 15–3 the voltage in 4 mV steps, bit 1 conversion ready, bit 0 overflow.
        return ((m.busValue << 3) | 0b10 | (m.overflow ? 1 : 0)) & 0xffff;
      case INA219_REGISTERS.power:
        return calibration === 0 ? 0 : m.power;
      case INA219_REGISTERS.current:
        return calibration === 0 ? 0 : m.current & 0xffff;
      case INA219_REGISTERS.calibration:
        return calibration;
    }
    return 0;
  };
  addI2c(
    element,
    bus,
    () => params.address ?? 0x40,
    (bytes) => {
      if (bytes.length === 0) return;
      pointer = bytes[0]! & 0xff;
      if (bytes.length < 3) return;
      const value = ((bytes[1]! & 0xff) << 8) | (bytes[2]! & 0xff);
      if (pointer === INA219_REGISTERS.config) {
        // Bit 15 resets every register.
        if (value & 0x8000) {
          config = INA219_DEFAULT_CONFIG;
          calibration = 0;
        } else config = value & 0x7fff;
      } else if (pointer === INA219_REGISTERS.calibration) calibration = value & 0xfffe;
    },
    (count) => {
      const value = registerValue(pointer);
      const out: number[] = [];
      for (let i = 0; i < count; i++) out.push(i % 2 === 0 ? (value >> 8) & 0xff : value & 0xff);
      return out;
    },
  );
  return {
    update(_ctx, cause) {
      if (cause.type === 'power') {
        pointer = 0;
        config = INA219_DEFAULT_CONFIG;
        calibration = 0;
      }
    },
  };
}

// ---------------------------------------------------------------------------
// MAX30102
// ---------------------------------------------------------------------------

/** MAX30102 registers. */
export const MAX30102_REGISTERS = {
  intStatus1: 0x00,
  intStatus2: 0x01,
  fifoWritePointer: 0x04,
  overflowCounter: 0x05,
  fifoReadPointer: 0x06,
  fifoData: 0x07,
  fifoConfig: 0x08,
  modeConfig: 0x09,
  spo2Config: 0x0a,
  led1Amplitude: 0x0c,
  led2Amplitude: 0x0d,
  led3Amplitude: 0x0e,
  dieTempInteger: 0x1f,
  dieTempFraction: 0x20,
  dieTempConfig: 0x21,
  revisionId: 0xfe,
  partId: 0xff,
} as const;
export const MAX30102_PART_ID = 0x15;
const FIFO_DEPTH = 32;
const SAMPLE_RATES = [50, 100, 200, 400, 800, 1000, 1600, 3200] as const;
const ADC_RANGES = [2048, 4096, 8192, 16384] as const;
/** The most an 18-bit sample can be. */
const SAMPLE_MAX = 0x3ffff;

/** The infrared reading with a finger on, at LED amplitude 0x1F and the 4096 nA range. */
const IR_FINGER = 90_000;
/** The red reading is lower: blood absorbs more red. */
const RED_FINGER = 72_000;
/** With no finger only a little stray light comes back. */
const STRAY = 600;
/** The pulse's share of the infrared reading, peak to trough. */
const IR_PULSE = 0.004;
/** Red's pulse share over infrared's: R = 0.5 is an SpO₂ of about 97 %. */
const RATIO_R = 0.5;
/** Breathing moves the baseline a little, 15 breaths a minute. */
const BREATH = { depth: 0.0015, hz: 0.25 } as const;

/**
 * The shape of one heartbeat in the blood volume (0 at rest, 1 at the top of
 * the systolic peak), over a beat's phase 0–1: a quick rise, a slower fall,
 * and the small dicrotic wave after the valve closes.
 */
export function pulseShape(phase: number): number {
  const p = phase - Math.floor(phase);
  const peak = 0.17;
  const systolic =
    p < peak ? Math.exp(-(((p - peak) / 0.07) ** 2)) : Math.exp(-(((p - peak) / 0.16) ** 2));
  const dicrotic = 0.3 * Math.exp(-(((p - 0.47) / 0.08) ** 2));
  return Math.min(1, systolic + dicrotic);
}

/**
 * A MAX30102: its registers, and a FIFO that fills with samples of the
 * finger's pulse (the `finger` and `heartRate` Stimuli) at its sample rate,
 * worked out up to the time of each register access.
 */
export function max30102Device(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Readonly<Record<string, StimulusValue>> = element?.stimuli ?? {};
  const registers = new Uint8Array(256);
  let pointer = 0;
  /** FIFO slots and pointers (each slot is one sample: red, infrared). */
  const fifo: { red: number; ir: number }[] = Array.from({ length: FIFO_DEPTH }, () => ({
    red: 0,
    ir: 0,
  }));
  let write = 0;
  let read = 0;
  let count = 0;
  /** Bytes of the sample being read out of FIFO_DATA. */
  let byteIndex = 0;
  /** Sampling: the time of the next sample, or null while it isn't sampling. */
  let nextSample: number | null = null;
  /** The pulse's phase (beats) at `anchor`, and the heart rate since (bpm). */
  let anchor = 0;
  let phaseAtAnchor = 0;
  let rate = 72;

  const reset = () => {
    registers.fill(0);
    registers[MAX30102_REGISTERS.revisionId] = 0x03;
    registers[MAX30102_REGISTERS.partId] = MAX30102_PART_ID;
    // The die temperature: about 30 °C.
    registers[MAX30102_REGISTERS.dieTempInteger] = 30;
    registers[MAX30102_REGISTERS.dieTempFraction] = 8;
    write = 0;
    read = 0;
    count = 0;
    byteIndex = 0;
    nextSample = null;
  };
  reset();

  const finger = () => stimuli.finger === true;
  const phaseAt = (t: number) => phaseAtAnchor + ((t - anchor) * rate) / 60;
  const mode = () => registers[MAX30102_REGISTERS.modeConfig]! & 0x07;
  const sampling = () =>
    (registers[MAX30102_REGISTERS.modeConfig]! & 0x80) === 0 &&
    (mode() === 2 || mode() === 3 || mode() === 7);
  const samplePeriod = () => {
    const spo2 = registers[MAX30102_REGISTERS.spo2Config]!;
    const sps = SAMPLE_RATES[(spo2 >> 2) & 7]!;
    const average = 2 ** Math.min(5, (registers[MAX30102_REGISTERS.fifoConfig]! >> 5) & 7);
    return average / sps;
  };
  /** A sample's counts for an LED at amplitude `amplitude`, `atFull` counts at 0x1F and 4096 nA. */
  const counts = (atFull: number, amplitude: number) => {
    const range = ADC_RANGES[(registers[MAX30102_REGISTERS.spo2Config]! >> 5) & 3]!;
    return (atFull * (amplitude / 0x1f) * 4096) / range;
  };
  const sampleAt = (t: number) => {
    const redAmp = registers[MAX30102_REGISTERS.led1Amplitude]!;
    const irAmp = registers[MAX30102_REGISTERS.led2Amplitude]!;
    const on = finger();
    const breath = 1 + BREATH.depth * Math.sin(2 * Math.PI * BREATH.hz * t);
    const beat = on ? pulseShape(phaseAt(t)) : 0;
    const level = (full: number, share: number, amplitude: number) => {
      const base = on ? full * breath * (1 - share * beat) : STRAY;
      return Math.max(0, Math.min(SAMPLE_MAX, Math.round(counts(base, amplitude))));
    };
    return {
      red: level(RED_FINGER, IR_PULSE * RATIO_R, redAmp),
      ir: mode() === 2 ? 0 : level(IR_FINGER, IR_PULSE, irAmp),
    };
  };
  const push = (sample: { red: number; ir: number }) => {
    const rollover = (registers[MAX30102_REGISTERS.fifoConfig]! & 0x10) !== 0;
    if (count === FIFO_DEPTH) {
      registers[MAX30102_REGISTERS.overflowCounter] = Math.min(
        0x1f,
        registers[MAX30102_REGISTERS.overflowCounter]! + 1,
      );
      if (!rollover) return;
      read = (read + 1) % FIFO_DEPTH;
      count -= 1;
    }
    fifo[write] = sample;
    write = (write + 1) % FIFO_DEPTH;
    count += 1;
  };
  /** Fills the FIFO with every sample due by `t`. */
  const advance = (t: number) => {
    if (nextSample === null) return;
    const period = samplePeriod();
    // Only the last FIFO_DEPTH samples can still be there; count the rest as overflow.
    const due = Math.floor((t - nextSample) / period + 1e-9) + 1;
    if (due <= 0) return;
    const skip = Math.max(0, due - FIFO_DEPTH * 2);
    for (let k = skip; k < due; k++) push(sampleAt(nextSample + k * period));
    nextSample += due * period;
  };
  const startSampling = (t: number) => {
    nextSample = sampling() ? t + samplePeriod() : null;
  };

  addI2c(
    element,
    bus,
    () => params.address ?? 0x57,
    (bytes, time) => {
      advance(time);
      if (bytes.length === 0) return;
      pointer = bytes[0]! & 0xff;
      if (pointer === MAX30102_REGISTERS.fifoData) byteIndex = 0;
      for (const b of bytes.slice(1)) {
        const value = b & 0xff;
        switch (pointer) {
          case MAX30102_REGISTERS.modeConfig:
            if (value & 0x40) {
              reset();
              break;
            }
            registers[pointer] = value & 0x87;
            startSampling(time);
            break;
          case MAX30102_REGISTERS.spo2Config:
          case MAX30102_REGISTERS.fifoConfig:
            registers[pointer] = value;
            if (nextSample !== null) startSampling(time);
            break;
          case MAX30102_REGISTERS.fifoWritePointer:
            write = value & 0x1f;
            count = (write - read + FIFO_DEPTH) % FIFO_DEPTH;
            break;
          case MAX30102_REGISTERS.fifoReadPointer:
            read = value & 0x1f;
            count = (write - read + FIFO_DEPTH) % FIFO_DEPTH;
            byteIndex = 0;
            break;
          case MAX30102_REGISTERS.overflowCounter:
            registers[pointer] = value & 0x1f;
            break;
          case MAX30102_REGISTERS.partId:
          case MAX30102_REGISTERS.revisionId:
          case MAX30102_REGISTERS.dieTempInteger:
          case MAX30102_REGISTERS.dieTempFraction:
            break;
          default:
            registers[pointer] = value;
        }
        if (pointer !== MAX30102_REGISTERS.fifoData) pointer = (pointer + 1) & 0xff;
      }
    },
    (n, time) => {
      advance(time);
      const out: number[] = [];
      const leds = mode() === 2 ? 1 : 2;
      for (let i = 0; i < n; i++) {
        if (pointer === MAX30102_REGISTERS.fifoData) {
          const sample = count > 0 ? fifo[read]! : { red: 0, ir: 0 };
          const value = byteIndex < 3 ? sample.red : sample.ir;
          const shift = 16 - 8 * (byteIndex % 3);
          out.push((value >> shift) & 0xff);
          byteIndex += 1;
          if (byteIndex >= 3 * leds) {
            byteIndex = 0;
            if (count > 0) {
              read = (read + 1) % FIFO_DEPTH;
              count -= 1;
            }
          }
          continue;
        }
        let value: number;
        switch (pointer) {
          case MAX30102_REGISTERS.fifoWritePointer:
            value = write;
            break;
          case MAX30102_REGISTERS.fifoReadPointer:
            value = read;
            break;
          case MAX30102_REGISTERS.dieTempConfig:
            // The temperature conversion is done at once.
            value = 0;
            break;
          default:
            value = registers[pointer]!;
        }
        out.push(value);
        pointer = (pointer + 1) & 0xff;
      }
      return out;
    },
  );

  return {
    update(ctx, cause) {
      // The engine changes this object in place when a Stimulus moves.
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        reset();
        anchor = ctx.time;
        phaseAtAnchor = 0;
        rate = Number(stimuli.heartRate ?? 72);
        return;
      }
      if (cause.type === 'stimulus') {
        // Samples due so far were taken with the old finger and heart rate.
        advance(ctx.time);
        phaseAtAnchor = phaseAt(ctx.time);
        anchor = ctx.time;
        rate = Number(stimuli.heartRate ?? 72);
      }
    },
    report: () => ({ finger: finger() }),
  };
}
