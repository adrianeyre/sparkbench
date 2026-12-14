import type { BoardHost } from './board-libraries';
import type { BusEnvironment, BusRecorder } from './bus';

/**
 * I2S, message by message (#270, ADR-0100, ADR-0063).
 *
 * I2S carries audio samples on three lines: the bit clock (BCLK, also SCK),
 * the word select or left-right clock (WS, LRCLK) and one data line (SD, DIN
 * or DOUT). The board is the controller and drives both clocks. A message is
 * a block of samples: a write sends them out of the board's data-out Pin to
 * the amplifiers on it, and a read takes a block from the microphones on its
 * data-in Pin. Each sample sits in a left or a right slot, by WS.
 *
 * - A **microphone** (INMP441-style) sends on the slot its L/R Pin picks.
 *   What it hears is its Stimulus: it gives the samples (`capture`), never
 *   the computer's microphone.
 * - An **amplifier** (MAX98357-style) plays the left slot, the right one, or
 *   their average, by its own Pin (`channel`). What it plays goes, through
 *   the hub, to the page's one shared audio context, muted by default
 *   (ADR-0042): the simulation itself never makes sound.
 *
 * Samples are signed integers of the Program's bit width; a device works in
 * floats from −1 to 1.
 *
 * Lost, with a reason (`I2sProblems`): nothing on the data Pin (`noDevice`),
 * BCLK and WS swapped (`clocksSwapped`), a microphone's SD on the board's
 * data-out or an amplifier's DIN on its data-in (`direction`), no common
 * ground (`noGround`), a rate the device doesn't work at (`rate`); and a
 * mono read from a microphone sending on the other slot reads silence
 * (`channel`).
 *
 * ## Device-side API
 *
 * A device registers an {@link I2sDevice} with `bus.i2s.add(device)`. The
 * board side is {@link i2sHost}: each board's Built-in libraries make one
 * (`libraries.i2s`), and a C library (`I2S`, `ESP_I2S`) or Python module
 * (`machine.I2S`) calls `begin(port, pins, format)`, `write(port, samples,
 * time)`, `read(port, frames, time)` and `end(port)` on it. Writes and reads
 * take the time the samples take at the rate; each returns when that time is
 * up, so the library can wait until then as the real DMA does.
 */

export type I2sChannel = 'left' | 'right' | 'mix';

/** A device on an I2S line. */
export interface I2sDevice {
  readonly block: string;
  readonly component: string;
  readonly bclk: string;
  readonly ws: string;
  /** Its SD (microphone) or DIN (amplifier) Net. */
  readonly data: string;
  readonly gnd: string;
  readonly role: 'microphone' | 'amplifier';
  /** The slot it sends on (microphone) or plays (amplifier; `mix` is the average of both). */
  channel(): I2sChannel;
  /** The sample rates it works at (Hz), lowest and highest. */
  readonly rates?: readonly [number, number];
  /** A microphone's `count` samples from `time` at `rate`, −1 to 1. */
  capture?(count: number, rate: number, time: number): number[];
  /** An amplifier's samples from `time` at `rate`, −1 to 1. */
  play?(samples: readonly number[], rate: number, time: number): void;
  /** An amplifier's loudness (0–1, by its gain Setting): scales what the page plays. */
  volume?(): number;
}

/** A board's I2S port, by Nets. */
export interface I2sController {
  readonly block: string;
  readonly component: string;
  readonly bclk: string;
  readonly ws: string;
  /** Data out (to amplifiers) and data in (from microphones), where the Program set them. */
  readonly dout?: string;
  readonly din?: string;
  readonly gnd: string;
  /** The board's HIGH voltage (V). */
  readonly high: number;
}

/** How a port clocks its samples. */
export interface I2sFormat {
  /** Samples a second, per channel. */
  readonly rate: number;
  readonly bits: 8 | 16 | 24 | 32;
  readonly channels: 1 | 2;
}

export interface I2sProblems {
  noDevice: boolean;
  clocksSwapped: boolean;
  direction: boolean;
  noGround: boolean;
  rate: boolean;
  channel: boolean;
}

export const noI2sProblems = (): I2sProblems => ({
  noDevice: false,
  clocksSwapped: false,
  direction: false,
  noGround: false,
  rate: false,
  channel: false,
});

/** Samples a trace keeps for the logic analyser. */
const TRACE_SAMPLES = 16;

const fullScale = (bits: number) => 2 ** (bits - 1) - 1;
const toFloat = (v: number, bits: number) => Math.max(-1, Math.min(1, v / fullScale(bits)));
const toInt = (x: number, bits: number) =>
  Math.round(Math.max(-1, Math.min(1, x)) * fullScale(bits));

export class I2sBus {
  readonly #env: BusEnvironment;
  readonly #recorder: BusRecorder;
  readonly #devices: I2sDevice[] = [];

  constructor(env: BusEnvironment, recorder: BusRecorder) {
    this.#env = env;
    this.#recorder = recorder;
  }

  add(device: I2sDevice): void {
    this.#devices.push(device);
  }

  /** The powered devices of `role` on `data`, checking the clocks, ground and rate. */
  #on(
    c: I2sController,
    data: string | undefined,
    role: I2sDevice['role'],
    format: I2sFormat,
    problems: I2sProblems,
  ): I2sDevice[] {
    const out: I2sDevice[] = [];
    for (const d of this.#devices) {
      if (!this.#env.powered(d.block)) continue;
      // The wrong kind of device on this data Pin: a microphone on data-out, say.
      if (d.data === data && d.role !== role) {
        problems.direction = true;
        continue;
      }
      if (d.data !== data || d.role !== role) continue;
      if (d.bclk === c.ws && d.ws === c.bclk) {
        problems.clocksSwapped = true;
        continue;
      }
      if (d.bclk !== c.bclk || d.ws !== c.ws) continue;
      if (d.gnd !== c.gnd) {
        problems.noGround = true;
        continue;
      }
      if (d.rates && (format.rate < d.rates[0] || format.rate > d.rates[1])) {
        problems.rate = true;
        continue;
      }
      out.push(d);
    }
    if (out.length === 0) problems.noDevice = true;
    return out;
  }

  #trace(
    c: I2sController,
    data: string,
    format: I2sFormat,
    samples: readonly number[],
    time: number,
  ) {
    if (samples.length === 0) return;
    this.#recorder.trace({
      kind: 'i2s',
      time,
      bitTime: 1 / (format.rate * format.bits * 2),
      bytes: [],
      nets: { bclk: c.bclk, ws: c.ws, data },
      high: c.high,
      i2s: {
        bits: format.bits,
        channels: format.channels,
        samples: samples.slice(0, TRACE_SAMPLES * format.channels),
      },
    });
  }

  /**
   * Samples (signed, interleaved left and right when stereo; a mono sample
   * goes in both slots) out of the board's data-out from `time`: how many
   * amplifiers took them.
   */
  write(
    c: I2sController,
    format: I2sFormat,
    samples: readonly number[],
    time: number,
    problems: I2sProblems,
  ): number {
    if (c.dout === undefined || samples.length === 0) return 0;
    const amps = this.#on(c, c.dout, 'amplifier', format, problems);
    const frames = Math.floor(samples.length / format.channels);
    const left: number[] = new Array<number>(frames);
    const right: number[] = new Array<number>(frames);
    for (let i = 0; i < frames; i++) {
      left[i] = toFloat(samples[i * format.channels]!, format.bits);
      right[i] = toFloat(samples[i * format.channels + format.channels - 1]!, format.bits);
    }
    for (const amp of amps) {
      const channel = amp.channel();
      const mono =
        channel === 'left'
          ? left
          : channel === 'right'
            ? right
            : left.map((l, i) => (l + right[i]!) / 2);
      amp.play?.(mono, format.rate, time);
      this.#env.wake(amp.block, time, 'i2s');
      const volume = Math.max(0, Math.min(1, amp.volume?.() ?? 1));
      this.#recorder.audio({
        component: amp.component,
        time,
        rate: format.rate,
        samples: volume === 1 ? mono : mono.map((x) => x * volume),
      });
    }
    this.#trace(c, c.dout, format, samples, time);
    return amps.length;
  }

  /**
   * `frames` frames from the microphones on the board's data-in from `time`
   * (signed, interleaved when stereo; a mono read takes the left slot). An
   * empty slot reads 0.
   */
  read(
    c: I2sController,
    format: I2sFormat,
    frames: number,
    time: number,
    problems: I2sProblems,
  ): number[] {
    const out = new Array<number>(Math.max(0, frames) * format.channels).fill(0);
    if (c.din === undefined || frames <= 0) return out;
    const mics = this.#on(c, c.din, 'microphone', format, problems);
    for (const mic of mics) {
      const channel = mic.channel();
      const slot = channel === 'right' ? 1 : 0;
      if (format.channels === 1 && slot === 1) {
        // A mono read takes the left slot: a microphone on the right one isn't heard.
        problems.channel = true;
        continue;
      }
      const heard = mic.capture?.(frames, format.rate, time) ?? [];
      for (let i = 0; i < frames; i++)
        out[i * format.channels + (format.channels === 2 ? slot : 0)] = toInt(
          heard[i] ?? 0,
          format.bits,
        );
      this.#env.wake(mic.block, time, 'i2s');
    }
    this.#trace(c, c.din, format, out, time);
    return out;
  }
}

/** The Pins of a board's I2S port, by Pin id. */
export interface I2sPins {
  readonly bclk: string;
  readonly ws: string;
  readonly dout?: string;
  readonly din?: string;
}

/**
 * The board's side of I2S (#270): its ports, as the C and Python libraries
 * use them. See the file's notes.
 */
export function i2sHost(host: BoardHost) {
  const ports = new Map<number, { pins: I2sPins; format: I2sFormat; busyUntil: number }>();
  let problems = noI2sProblems();

  const controller = (pins: I2sPins): I2sController | null => {
    const bclk = host.node(pins.bclk);
    const ws = host.node(pins.ws);
    if (bclk === undefined || ws === undefined) return null;
    const dout = pins.dout !== undefined ? host.node(pins.dout) : undefined;
    const din = pins.din !== undefined ? host.node(pins.din) : undefined;
    return {
      block: host.block,
      component: host.component,
      bclk,
      ws,
      ...(dout !== undefined && { dout }),
      ...(din !== undefined && { din }),
      gnd: host.gnd,
      high: host.profile.logicVoltage,
    };
  };

  return {
    /** Starts port `port` on these Pins (ids) and format: false when a clock Pin isn't on the board. */
    begin(port: number, pins: I2sPins, format: I2sFormat, time: number): boolean {
      if (controller(pins) === null) return false;
      ports.set(port, { pins, format, busyUntil: time });
      host.drivePin?.(pins.bclk, false, time);
      host.drivePin?.(pins.ws, false, time);
      if (pins.dout !== undefined) host.drivePin?.(pins.dout, false, time);
      return true;
    },
    end(port: number): void {
      ports.delete(port);
    },
    /** The port's format, or null before `begin`. */
    format(port: number): I2sFormat | null {
      return ports.get(port)?.format ?? null;
    },
    /**
     * Writes samples (signed, interleaved when stereo): when they have all
     * gone out (s), or null when the port isn't begun.
     */
    write(port: number, samples: readonly number[], time: number): number | null {
      const p = ports.get(port);
      if (p === undefined) return null;
      const c = controller(p.pins);
      const start = Math.max(time, p.busyUntil);
      if (c && host.bus) host.bus.i2s.write(c, p.format, samples, start, problems);
      else problems.noDevice = true;
      p.busyUntil = start + samples.length / p.format.channels / p.format.rate;
      return p.busyUntil;
    },
    /**
     * Reads `frames` frames: the samples (signed, interleaved when stereo) and
     * when the last of them has arrived (s), or null when the port isn't begun.
     */
    read(
      port: number,
      frames: number,
      time: number,
    ): { samples: number[]; readyAt: number } | null {
      const p = ports.get(port);
      if (p === undefined) return null;
      const c = controller(p.pins);
      const start = Math.max(time, p.busyUntil);
      const samples =
        c && host.bus
          ? host.bus.i2s.read(c, p.format, frames, start, problems)
          : new Array<number>(frames * p.format.channels).fill(0);
      if (!(c && host.bus)) problems.noDevice = true;
      p.busyUntil = start + frames / p.format.rate;
      return { samples, readyAt: p.busyUntil };
    },
    /** For Diagnoses: why samples were lost since the Run began. */
    report(): Record<string, boolean> {
      const out: Record<string, boolean> = {};
      if (ports.size === 0 && !Object.values(problems).some(Boolean)) return out;
      if (problems.noDevice) out.i2sNoDevice = true;
      if (problems.clocksSwapped) out.i2sClocksSwapped = true;
      if (problems.direction) out.i2sDirection = true;
      if (problems.noGround) out.i2sNoGround = true;
      if (problems.rate) out.i2sRate = true;
      if (problems.channel) out.i2sChannel = true;
      return out;
    },
    reset(): void {
      ports.clear();
      problems = noI2sProblems();
    },
  };
}

export type I2sHost = ReturnType<typeof i2sHost>;
