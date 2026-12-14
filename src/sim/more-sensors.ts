import {
  ANALOG_MIC_KIND,
  FINGERPRINT_CAPACITY,
  FINGERPRINT_OPTIONS,
  LIQUID_PROBE_KIND,
  OV7670_PID,
  OV7670_VER,
  PH_NEUTRAL_VOLTS,
  PH_VOLTS_PER_UNIT,
  pictureStimulus,
  tdsFromVolts,
  type DigitalBlockElement,
  type PixelFormat,
  type StimulusValue,
} from '../model';
import type { BusHub, UartPort } from './bus';
import type { LogicContext, LogicModel } from './logic';
import { createPrng } from './prng';

/**
 * Liquid, weather, sound and other sensors (#283, ADR-0100): the digital
 * blocks behind `src/model/definitions/more-sensors.ts`.
 *
 * - `liquidProbe`: a pH, TDS or turbidity board's analog output, worked out
 *   from its Stimulus along the real board's curve and put on its Pin as a
 *   divider of two set resistances (ADR-0115).
 * - `reedPulser`: an anemometer's or rain gauge's reed switch, closed by
 *   turns or tips at the rate its Stimulus gives.
 * - `analogMic`: an analog microphone's output, a sine at the sound's tone
 *   round the module's bias, sized by the sound's level and the module's
 *   gain. It is updated about every millisecond, at slightly random times so
 *   a tone never lines up with the updates, while the sound is louder than
 *   a quiet room (below that the output rests at its bias).
 * - `inmp441`: an I2S microphone on the bus hub (`bus.i2s.add`), sending
 *   the sound's samples on the slot its L/R Pin picks.
 * - `fingerprintReader`: the Adafruit Fingerprint packet protocol on serial,
 *   with a pretend library of enrolled fingers.
 * - `geigerTube`: counts at random (a Poisson process) at the rate of the
 *   radiation Stimulus, each a 100 µs low pulse on the output.
 * - `ov7670`: the camera's SCCB registers on I2C, and its picture for the
 *   board's camera library, which finds it by its parallel Pins' Nets
 *   (`camerasOn`).
 *
 * None of them makes a sound or hears the computer's microphone.
 */

type Params = Readonly<Record<string, number>>;
type Stimuli = Readonly<Record<string, StimulusValue>>;

const num = (stimuli: Stimuli, name: string, fallback: number): number => {
  const v = stimuli[name];
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
};
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const netOf = (element: DigitalBlockElement | undefined, input: string) =>
  element?.inputs[input]?.node;

// ---- analog outputs ------------------------------------------------------------------

/** The two resistances of an analog output divider (see the definitions' `analogOutputs`). */
const ANALOG_OUT_TOTAL = 4_000;

/** Puts `volts` on an analog output divider, on a supply of `supply` V. */
function setDivider(ctx: LogicContext, volts: number, supply: number): void {
  if (!(supply > 0)) return;
  const share = clamp(volts / supply, 0.0005, 0.9995);
  ctx.analog?.('bottom', ANALOG_OUT_TOTAL * share);
  ctx.analog?.('top', ANALOG_OUT_TOTAL * (1 - share));
}

// ---- liquid probes -------------------------------------------------------------------

/** The pH board's PO for a pH, on a supply (it is made for 5 V). */
export const phVolts = (ph: number, supply = 5): number =>
  ((PH_NEUTRAL_VOLTS + (7 - ph) * PH_VOLTS_PER_UNIT) * supply) / 5;

/** The TDS board's A for ppm in water at `temperature` °C (warmer water reads high). */
export function tdsVolts(ppm: number, temperature = 25): number {
  const raw = Math.max(0, ppm) * (1 + 0.02 * (temperature - 25));
  // The curve rises steadily from 0 V: find the voltage by halving.
  let lo = 0;
  let hi = 3;
  if (tdsFromVolts(hi) <= raw) return hi;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (tdsFromVolts(mid) < raw) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** The turbidity board's OUT for NTU, on a supply (it is made for 5 V): 4.2 V clear. */
export function turbidityVolts(ntu: number, supply = 5): number {
  const a = 1120.4;
  const b = 5742.3;
  const disc = b * b - 4 * a * (4352.9 + clamp(ntu, 0, 3000));
  const v = (b + Math.sqrt(Math.max(0, disc))) / (2 * a);
  return (v * supply) / 5;
}

/** A pH, TDS or turbidity board (by `params.kind`). */
export function liquidProbe(params: Params): LogicModel {
  const kind = params.kind ?? LIQUID_PROBE_KIND.ph;
  let volts = 0;
  return {
    update(ctx) {
      const s = ctx.stimuli;
      const supply = ctx.supply;
      if (kind === LIQUID_PROBE_KIND.tds)
        volts = Math.min(supply, tdsVolts(num(s, 'tds', 150), num(s, 'temperature', 25)));
      else if (kind === LIQUID_PROBE_KIND.turbidity)
        volts = turbidityVolts(num(s, 'turbidity', 0), supply);
      else {
        const ph = num(s, 'ph', 7);
        volts = phVolts(ph, supply);
        ctx.drive('do', ph >= (ctx.params.limit ?? params.limit ?? 8));
      }
      setDivider(ctx, volts, supply);
    },
    report: () => ({ volts }),
  };
}

// ---- reed switches -------------------------------------------------------------------

/** A closed reed switch's resistance, and an open one's (Ω). */
const REED_CLOSED = 0.2;
const REED_OPEN = 1e9;

/**
 * An anemometer's or rain gauge's reed switch: closes `perHz × x` times a
 * second for a Stimulus `x` (wind or rain), for `duty` of each period or
 * `closedTime` s.
 */
export function reedPulser(params: Params): LogicModel {
  let closed = false;
  let generation = 0;
  let closures = 0;
  let periodStart = 0;
  const period = (s: Stimuli) => {
    const x = num(s, 'wind', num(s, 'rain', 0));
    const hz = x * (params.perHz ?? 1);
    return hz > 1e-6 ? 1 / hz : Infinity;
  };
  const closedFor = (p: number) =>
    params.closedTime !== undefined ? Math.min(params.closedTime, p / 2) : p * (params.duty ?? 0.5);
  const set = (ctx: LogicContext, on: boolean) => {
    closed = on;
    ctx.analog?.('reed', on ? REED_CLOSED : REED_OPEN);
  };
  const schedule = (ctx: LogicContext) => {
    generation += 1;
    const p = period(ctx.stimuli);
    if (!Number.isFinite(p)) return;
    const next = closed ? periodStart + closedFor(p) : periodStart + p;
    ctx.wake(Math.max(ctx.time + 1e-9, next), `reed:${generation}`);
  };
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        set(ctx, false);
        periodStart = ctx.time;
        schedule(ctx);
        return;
      }
      if (cause.type === 'stimulus') {
        if (!closed) periodStart = Math.min(periodStart, ctx.time);
        schedule(ctx);
        return;
      }
      if (cause.type === 'wake' && cause.tag === `reed:${generation}`) {
        if (closed) set(ctx, false);
        else {
          periodStart = ctx.time;
          closures += 1;
          set(ctx, true);
        }
        schedule(ctx);
      }
    },
    report: () => ({ closed, closures }),
  };
}

// ---- microphones ---------------------------------------------------------------------

/** A sound's peak pressure (Pa) at `db` dB SPL. */
export const pascals = (db: number): number => 20e-6 * 10 ** (db / 20) * Math.SQRT2;
/** An electret capsule's sensitivity: −44 dBV/Pa, about 6.3 mV a pascal. */
export const MIC_VOLTS_PER_PASCAL = 10 ** (-44 / 20);
/** Below this level (dB SPL) an analog microphone's output rests at its bias. */
export const MIC_QUIET = 50;
/** About how often an analog microphone's output is updated (s). */
export const MIC_UPDATE = 0.001;
/** The MAX9814's output bias and its automatic gain's limit (V, peak). */
export const MAX9814_BIAS = 1.25;
export const MAX9814_LIMIT = 1;
/** A bare capsule's JFET at rest (Ω), and how far 1 Pa swings it (a share). */
const ELECTRET_REST = 6_800;
const ELECTRET_PER_PASCAL = 0.01;

/** The MAX9814's most gain (dB) for its GAIN Pin, as a share of its supply. */
export const max9814Gain = (share: number): number => (share < 0.25 ? 50 : share > 0.75 ? 40 : 60);

/** The MAX9814's output swing (V, peak) for a capsule swing `raw` (V, peak) after its gain. */
export function max9814Swing(raw: number): number {
  const knee = 0.7 * MAX9814_LIMIT;
  if (raw <= knee) return raw;
  const room = MAX9814_LIMIT - knee;
  return knee + room * (1 - Math.exp(-(raw - knee) / room));
}

/** A MAX4466, MAX9814 or bare electret capsule (by `params.kind`). */
export function analogMic(params: Params, element: DigitalBlockElement | undefined): LogicModel {
  const kind = params.kind ?? ANALOG_MIC_KIND.max4466;
  const random = createPrng(
    Array.from(element?.id ?? 'mic').reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7),
  );
  let generation = 0;
  let level = 0;
  let swing = 0;

  /** The output's centre and peak swing now (V), or for the capsule its resistance's. */
  const shape = (ctx: LogicContext): { centre: number; peak: number } => {
    const p = pascals(num(ctx.stimuli, 'sound', 40));
    const capsule = MIC_VOLTS_PER_PASCAL * p;
    const supply = ctx.supply;
    if (kind === ANALOG_MIC_KIND.electret)
      return { centre: ELECTRET_REST, peak: ELECTRET_REST * ELECTRET_PER_PASCAL * p };
    if (kind === ANALOG_MIC_KIND.max9814) {
      const share = supply > 0 ? ctx.voltage('gain') / supply : 0.5;
      const raw = capsule * 10 ** (max9814Gain(share) / 20);
      return { centre: MAX9814_BIAS, peak: max9814Swing(raw) };
    }
    return { centre: supply / 2, peak: capsule * (ctx.params.gain ?? params.gain ?? 125) };
  };

  const output = (ctx: LogicContext) => {
    const { centre, peak } = shape(ctx);
    const loud = num(ctx.stimuli, 'sound', 40) >= MIC_QUIET;
    const tone = num(ctx.stimuli, 'tone', 440);
    const x = loud ? Math.sin(2 * Math.PI * tone * ctx.time) : 0;
    swing = loud ? peak : 0;
    if (kind === ANALOG_MIC_KIND.electret) {
      // The JFET passes more current (less resistance) as the pressure rises.
      level = Math.max(10, centre - peak * x);
      ctx.analog?.('jfet', level);
    } else {
      // The op-amp's output reaches about 20 mV from either rail.
      level = clamp(centre + peak * x, 0.02, Math.max(0.02, ctx.supply - 0.02));
      setDivider(ctx, level, ctx.supply);
    }
    if (loud) ctx.wake(ctx.time + MIC_UPDATE * (0.6 + 0.8 * random.next()), `mic:${generation}`);
  };

  return {
    update(ctx, cause) {
      if (cause.type === 'wake' && cause.tag !== `mic:${generation}`) return;
      generation += 1;
      output(ctx);
    },
    report: () => ({ output: level, swing }),
  };
}

/** What an INMP441 sends for `count` samples from `time` at `rate`, −1 to 1. */
export function inmp441Samples(
  db: number,
  tone: number,
  count: number,
  rate: number,
  time: number,
  noise: () => number = () => 0,
): number[] {
  // −26 dBFS (RMS) at 94 dB SPL; its noise floor is about 33 dB SPL.
  const peak = Math.min(1, Math.SQRT2 * 10 ** ((db - 120) / 20));
  const floor = 10 ** ((33 - 120) / 20);
  const out = new Array<number>(Math.max(0, count));
  for (let i = 0; i < out.length; i++) {
    const t = time + i / rate;
    out[i] = clamp(peak * Math.sin(2 * Math.PI * tone * t) + floor * (noise() * 2 - 1), -1, 1);
  }
  return out;
}

/** An INMP441 I2S microphone: a device on the bus hub's I2S (ADR-0100). */
export function inmp441(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let right = false;
  let samples = 0;
  const random = createPrng(17);
  const bclk = netOf(element, 'sck');
  const ws = netOf(element, 'ws');
  const sd = netOf(element, 'sd');
  if (element && bus && bclk !== undefined && ws !== undefined && sd !== undefined)
    bus.i2s.add({
      block: element.id,
      component: element.component ?? element.id,
      bclk,
      ws,
      data: sd,
      gnd: element.gnd,
      role: 'microphone',
      channel: () => (right ? 'right' : 'left'),
      rates: [params.rateMin ?? 7_800, params.rateMax ?? 50_000],
      capture: (count, rate, time) => {
        samples += count;
        return inmp441Samples(
          num(stimuli, 'sound', 40),
          num(stimuli, 'tone', 440),
          count,
          rate,
          time,
          () => random.next(),
        );
      },
    });
  return {
    update(ctx) {
      stimuli = ctx.stimuli;
      right = ctx.inputs.lr === true;
    },
    report: () => ({ right, samples }),
  };
}

// ---- fingerprint reader --------------------------------------------------------------

/** Adafruit Fingerprint confirmation codes and commands. */
export const FP = {
  OK: 0x00,
  PACKETRECIEVEERR: 0x01,
  NOFINGER: 0x02,
  IMAGEFAIL: 0x03,
  FEATUREFAIL: 0x07,
  NOMATCH: 0x08,
  NOTFOUND: 0x09,
  ENROLLMISMATCH: 0x0a,
  BADLOCATION: 0x0b,
  DBREADFAIL: 0x0c,
  INVALIDIMAGE: 0x15,
  PASSFAIL: 0x13,
  // Commands.
  GETIMAGE: 0x01,
  IMAGE2TZ: 0x02,
  MATCH: 0x03,
  SEARCH: 0x04,
  REGMODEL: 0x05,
  STORE: 0x06,
  LOAD: 0x07,
  DELETE: 0x0c,
  EMPTY: 0x0d,
  READSYSPARAM: 0x0f,
  VERIFYPASSWORD: 0x13,
  HISPEEDSEARCH: 0x1b,
  TEMPLATECOUNT: 0x1d,
  READINDEXTABLE: 0x1f,
  AURALEDCONFIG: 0x35,
  LEDON: 0x50,
  LEDOFF: 0x51,
} as const;

/** Packet identifiers. */
export const FP_PID = { command: 0x01, data: 0x02, ack: 0x07, end: 0x08 } as const;

/** A packet: EF 01, the 32-bit address, its kind, length (payload + 2), payload, checksum. */
export function fpPacket(pid: number, payload: readonly number[], address = 0xffffffff): number[] {
  const length = payload.length + 2;
  const body = [pid, (length >> 8) & 0xff, length & 0xff, ...payload.map((b) => b & 0xff)];
  const sum = body.reduce((a, b) => a + b, 0) & 0xffff;
  return [
    0xef,
    0x01,
    (address >>> 24) & 0xff,
    (address >>> 16) & 0xff,
    (address >>> 8) & 0xff,
    address & 0xff,
    ...body,
    (sum >> 8) & 0xff,
    sum & 0xff,
  ];
}

/** The whole packets in a byte stream, and what is left over. */
export function fpParse(bytes: readonly number[]): {
  packets: { pid: number; payload: number[] }[];
  rest: number[];
} {
  const packets: { pid: number; payload: number[] }[] = [];
  let i = 0;
  while (i < bytes.length) {
    if (bytes[i] !== 0xef || (bytes[i + 1] !== undefined && bytes[i + 1] !== 0x01)) {
      i++;
      continue;
    }
    if (i + 9 > bytes.length) break;
    const length = (bytes[i + 7]! << 8) | bytes[i + 8]!;
    if (i + 9 + length > bytes.length) break;
    const pid = bytes[i + 6]!;
    const payload = bytes.slice(i + 9, i + 9 + length - 2);
    const sum = [pid, bytes[i + 7]!, bytes[i + 8]!, ...payload].reduce((a, b) => a + b, 0) & 0xffff;
    const given = (bytes[i + 7 + length]! << 8) | bytes[i + 8 + length]!;
    if (sum === given) packets.push({ pid, payload });
    i += 9 + length;
  }
  return { packets, rest: bytes.slice(i) };
}

/** How long the reader takes to answer (s): taking an image is slower. */
const FP_REPLY = 0.01;
const FP_IMAGE_TIME = 0.15;
/** How long the reader takes to start after power-up (s). */
export const FP_START = 0.2;
/** A 3.3 V output reads HIGH above this on a board (V). */
const HIGH_AT_3V3 = 2;
const latin1 = (bytes: readonly number[]) => String.fromCharCode(...bytes.map((b) => b & 0xff));

/** An optical fingerprint reader on serial (Adafruit Fingerprint protocol). */
export function fingerprintReader(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const component = element?.component ?? element?.id ?? '';
  const block = element?.id ?? '';
  let stimuli: Stimuli = element?.stimuli ?? {};
  let inbox: { byte: number; at: number }[] = [];
  let pending: number[] = [];
  /** The finger each stored template is of, by its id. */
  let library = new Map<number, string>();
  let image: string | null = null;
  let buffers: (string | null)[] = [null, null, null];
  let model: string | null = null;
  let packetsIn = 0;
  let readyAt = 0;
  const baud = params.baud ?? 57_600;

  const finger = (): string | null => {
    const v = stimuli.fingerprint;
    const index = typeof v === 'number' ? v : 0;
    const name = FINGERPRINT_OPTIONS[index] ?? 'none';
    return name === 'none' ? null : name;
  };

  const tx = netOf(element, 'tx');
  const rx = netOf(element, 'rx');
  let port: UartPort | null = null;
  if (element && bus && tx !== undefined && rx !== undefined) {
    port = {
      block,
      component,
      port: 0,
      tx,
      rx,
      gnd: element.gnd,
      highAt: HIGH_AT_3V3,
      device: true,
      baud: () => (bus?.powered(block) ? baud : null),
      rxDamaged: () => false,
      receive: (char, at) => {
        for (const c of char) inbox.push({ byte: c.charCodeAt(0) & 0xff, at });
      },
    };
    bus.addPort(port);
  }

  const reply = (payload: readonly number[], time: number) => {
    if (port && bus) bus.send(port, latin1(fpPacket(FP_PID.ack, payload)), time);
  };
  const word = (v: number) => [(v >> 8) & 0xff, v & 0xff];

  const command = (ctx: LogicContext, payload: readonly number[]) => {
    const later = ctx.time + FP_REPLY;
    const at = (i: number) => payload[i] ?? 0;
    const id = (i: number) => (at(i) << 8) | at(i + 1);
    const slot = (i: number) => (at(i) === 2 ? 2 : 1);
    switch (at(0)) {
      case FP.VERIFYPASSWORD:
        return reply([id(1) === 0 && id(3) === 0 ? FP.OK : FP.PASSFAIL], later);
      case FP.GETIMAGE: {
        image = finger();
        return reply([image === null ? FP.NOFINGER : FP.OK], ctx.time + FP_IMAGE_TIME);
      }
      case FP.IMAGE2TZ:
        if (image === null) return reply([FP.INVALIDIMAGE], later);
        buffers[slot(1)] = image;
        return reply([FP.OK], later);
      case FP.REGMODEL:
        if (!buffers[1] || buffers[1] !== buffers[2]) return reply([FP.ENROLLMISMATCH], later);
        model = buffers[1];
        return reply([FP.OK], later);
      case FP.STORE: {
        const n = id(2);
        if (n >= FINGERPRINT_CAPACITY) return reply([FP.BADLOCATION], later);
        const t = model ?? buffers[slot(1)];
        if (!t) return reply([FP.FEATUREFAIL], later);
        library.set(n, t);
        return reply([FP.OK], later);
      }
      case FP.LOAD: {
        const t = library.get(id(2));
        if (t === undefined) return reply([FP.DBREADFAIL], later);
        buffers[slot(1)] = t;
        return reply([FP.OK], later);
      }
      case FP.SEARCH:
      case FP.HISPEEDSEARCH: {
        const t = buffers[slot(1)];
        const start = id(2);
        const count = id(4) || FINGERPRINT_CAPACITY;
        for (const [n, f] of [...library].sort((a, b) => a[0] - b[0]))
          if (t !== null && f === t && n >= start && n < start + count)
            return reply([FP.OK, ...word(n), ...word(150 + ((n * 37) % 80))], later);
        return reply([FP.NOTFOUND, 0, 0, 0, 0], later);
      }
      case FP.MATCH:
        if (buffers[1] !== null && buffers[1] === buffers[2])
          return reply([FP.OK, ...word(180)], later);
        return reply([FP.NOMATCH, 0, 0], later);
      case FP.DELETE: {
        const from = id(1);
        const count = Math.max(1, id(3));
        for (let n = from; n < from + count; n++) library.delete(n);
        return reply([FP.OK], later);
      }
      case FP.EMPTY:
        library.clear();
        return reply([FP.OK], later);
      case FP.TEMPLATECOUNT:
        return reply([FP.OK, ...word(library.size)], later);
      case FP.READINDEXTABLE: {
        const page = at(1);
        const table = new Array<number>(32).fill(0);
        for (const n of library.keys()) {
          const bit = n - page * 256;
          if (bit >= 0 && bit < 256) table[bit >> 3]! |= 1 << (bit & 7);
        }
        return reply([FP.OK, ...table], later);
      }
      case FP.READSYSPARAM:
        // Status, system id, capacity, security level, address, packet size (128 bytes), baud ÷ 9600.
        return reply(
          [
            FP.OK,
            ...word(0),
            ...word(0),
            ...word(FINGERPRINT_CAPACITY),
            ...word(3),
            0xff,
            0xff,
            0xff,
            0xff,
            ...word(1),
            ...word(Math.round(baud / 9600)),
          ],
          later,
        );
      case FP.AURALEDCONFIG:
      case FP.LEDON:
      case FP.LEDOFF:
        return reply([FP.OK], later);
      default:
        return reply([FP.PACKETRECIEVEERR], later);
    }
  };

  const reset = () => {
    inbox = [];
    pending = [];
    // Two fingers come enrolled: A as #1 and B as #2.
    library = new Map([
      [1, 'fingerA'],
      [2, 'fingerB'],
    ]);
    image = null;
    buffers = [null, null, null];
    model = null;
  };
  reset();

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        reset();
        ctx.drive('tx', true);
      }
      ctx.drive('wakeup', finger() !== null);
      if (cause.type === 'power') readyAt = ctx.time + FP_START;
      if (cause.type !== 'wake' || !cause.tag.startsWith('uart')) return;
      if (bus && !bus.powered(block)) return;
      const now = inbox.filter((b) => b.at <= ctx.time + 1e-12);
      inbox = inbox.filter((b) => b.at > ctx.time + 1e-12);
      const parsed = fpParse([...pending, ...now.map((b) => b.byte)]);
      pending = parsed.rest.slice(-64);
      for (const p of parsed.packets) {
        // Packets sent while it is still starting up are lost.
        if (p.pid !== FP_PID.command || ctx.time < readyAt) continue;
        packetsIn += 1;
        command(ctx, p.payload);
      }
    },
    report: () => ({ templates: library.size, packets: packetsIn, fingerOn: finger() !== null }),
  };
}

// ---- Geiger counter ------------------------------------------------------------------

/** A Geiger counter: random counts at the radiation Stimulus's rate, each a short low pulse. */
export function geigerTube(params: Params, element: DigitalBlockElement | undefined): LogicModel {
  const random = createPrng(
    Array.from(element?.id ?? 'geiger').reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11),
  );
  let generation = 0;
  let counts = 0;
  const pulse = params.pulse ?? 100e-6;
  /** Counts a second for the Stimulus now. */
  const rate = (ctx: LogicContext) =>
    (num(ctx.stimuli, 'radiation', 0.1) * (params.cpmPerUsv ?? 151.5)) / 60;
  const next = (ctx: LogicContext) => {
    generation += 1;
    const r = rate(ctx);
    if (!(r > 0)) return;
    // The wait for the next count of a Poisson process: exponential, at least the dead time.
    const wait = Math.max(2 * pulse, -Math.log(1 - random.next()) / r);
    ctx.wake(ctx.time + wait, `count:${generation}`);
  };
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        ctx.set('vin', 'float');
        next(ctx);
        return;
      }
      if (cause.type === 'stimulus') {
        next(ctx);
        return;
      }
      if (cause.type !== 'wake') return;
      if (cause.tag === `count:${generation}`) {
        counts += 1;
        ctx.set('vin', 'low');
        ctx.wake(ctx.time + pulse, 'release');
        next(ctx);
        return;
      }
      if (cause.tag === 'release') ctx.set('vin', 'float');
    },
    report: () => ({ counts }),
  };
}

// ---- OV7670 camera -------------------------------------------------------------------

/** OV7670 registers a library uses. */
export const OV7670_REG = {
  GAIN: 0x00,
  COM7: 0x12,
  CLKRC: 0x11,
  PID: 0x0a,
  VER: 0x0b,
  MIDH: 0x1c,
  MIDL: 0x1d,
  COM17: 0x42,
} as const;

/** A camera the board's camera library can find by its Pins' Nets. */
export interface ParallelCamera {
  readonly block: string;
  readonly component: string;
  readonly gnd: string;
  /** Net of each bus Pin (`vsync`, `href`, `pclk`, `xclk`, `d0`…`d7`), where wired. */
  readonly nets: Readonly<Record<string, string>>;
  /** Powered, out of reset and not powered down. */
  ready(): boolean;
  /** Its registers, as the board last wrote them. */
  register(address: number): number;
  /** A frame of what it sees. */
  frame(width: number, height: number, format: PixelFormat): Uint8Array;
  /** A test pattern (colour bars) is on, by COM17. */
  testPattern(): boolean;
}

const CAMERAS = new WeakMap<BusHub, ParallelCamera[]>();

/** The cameras on a Run's bus hub. */
export const camerasOn = (bus: BusHub | null | undefined): readonly ParallelCamera[] =>
  bus ? (CAMERAS.get(bus) ?? []) : [];

/** Registers after a reset. */
function ov7670Defaults(): number[] {
  const r = new Array<number>(256).fill(0);
  r[OV7670_REG.PID] = OV7670_PID;
  r[OV7670_REG.VER] = OV7670_VER;
  r[OV7670_REG.MIDH] = 0x7f;
  r[OV7670_REG.MIDL] = 0xa2;
  r[OV7670_REG.CLKRC] = 0x80;
  return r;
}

/** An OV7670 camera: SCCB registers on I2C, and its picture for the camera library. */
export function ov7670(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let registers = ov7670Defaults();
  let pointer = 0;
  let held = false;
  let frames = 0;
  const block = element?.id ?? '';
  const ready = () => !held && (bus ? bus.powered(block) : true);

  if (element && bus) {
    const sda = netOf(element, 'siod');
    const scl = netOf(element, 'sioc');
    if (sda !== undefined && scl !== undefined)
      bus.addDevice({
        block,
        component: element.component ?? block,
        sda,
        scl,
        gnd: element.gnd,
        // Held in reset or powered down, it doesn't answer.
        address: () => (held ? -1 : (params.address ?? 0x21)),
        write(bytes) {
          if (bytes.length === 0) return;
          pointer = bytes[0]! & 0xff;
          for (const b of bytes.slice(1)) {
            if (pointer === OV7670_REG.COM7 && b & 0x80) {
              registers = ov7670Defaults();
            } else registers[pointer] = b & 0xff;
            pointer = (pointer + 1) & 0xff;
          }
        },
        read(count) {
          const out: number[] = [];
          for (let i = 0; i < count; i++) {
            out.push(registers[pointer] ?? 0);
            pointer = (pointer + 1) & 0xff;
          }
          return out;
        },
      });
    const nets: Record<string, string> = {};
    for (const p of [
      'vsync',
      'href',
      'pclk',
      'xclk',
      'd0',
      'd1',
      'd2',
      'd3',
      'd4',
      'd5',
      'd6',
      'd7',
    ]) {
      const n = netOf(element, p);
      if (n !== undefined) nets[p] = n;
    }
    const list = CAMERAS.get(bus) ?? [];
    list.push({
      block,
      component: element.component ?? block,
      gnd: element.gnd,
      nets,
      ready,
      register: (a) => registers[a & 0xff] ?? 0,
      frame: (w, h, format) => {
        frames += 1;
        return pictureStimulus(stimuli).render(w, h, format);
      },
      testPattern: () => ((registers[OV7670_REG.COM17] ?? 0) & 0x08) !== 0,
    });
    CAMERAS.set(bus, list);
  }

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      // RESET is active low and PWDN active high.
      held = ctx.inputs.reset === false || ctx.inputs.pwdn === true;
      if (cause.type === 'power' || held) registers = ov7670Defaults();
    },
    report: () => ({ frames, held }),
  };
}
