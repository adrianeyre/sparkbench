import { OV7670_ADDRESS, OV7670_PID, pictureIndex, type PixelFormat } from '../model';
import type { BoardHost } from './board-libraries';
import type { CommsStream } from './comms-libraries';
import type { I2sHost } from './i2s';
import type { HostArg, HostArray } from './mcu';
import { FP, FP_PID, camerasOn, fpPacket, fpParse, type ParallelCamera } from './more-sensors';
import { renderPicture } from '../model';

/**
 * The board's side of the #283 sensor libraries, shared by C and Python:
 *
 * - `Adafruit_Fingerprint`: packets to the reader through a serial port (a
 *   SoftwareSerial or a hardware one), and its answers read back within the
 *   library's 1 s timeout. A reader that never answers (TX and RX crossed the
 *   wrong way, no common ground, no power) times out, and `verifyPassword()`
 *   is false, as on a real board. Python's `adafruit_fingerprint` speaks the
 *   same packets itself (`python/more-sensor-modules.ts`).
 * - `I2S` (the Arduino I2S library, `I2SLegacyClass`): the board's I2S port 0
 *   through its I2S host (`libraries.i2s`, ADR-0100); `machine.I2S` reaches
 *   the same host as `MachineI2S`.
 * - `Arduino_OV767X` (`Camera`, `OV767X`): the camera's SCCB registers over
 *   the board's `Wire`, then a frame of the picture it sees, from the camera
 *   whose VSYNC, HREF, PCLK, XCLK and D0–D7 are on the Pins the Program set.
 *   Python's `ov7670` driver calls the same functions.
 *
 * A call that has to wait (an answer, samples, a frame) returns `{ wait }`
 * and is made again, as `pulseIn`.
 */

export interface MoreSensorHost {
  readonly host: BoardHost;
  /** The serial port an object argument names: −1 − n for hardware port n, else a SoftwareSerial. */
  stream(object: number): CommsStream | null;
  /** Starts that serial port at a baud rate (the library's `begin(baud)` does). */
  streamBegin(object: number, baud: number, time: number): void;
  readonly i2s: I2sHost;
  wireBegin(): void;
  /** An I2C write: 0 when acknowledged. */
  i2cWrite(address: number, bytes: readonly number[], time: number): number;
  i2cRead(address: number, count: number, time: number): number[];
}

type Result = number | boolean | { wait: number } | undefined;

const num = (a: HostArg | undefined, fallback = 0): number =>
  typeof a === 'number' ? a : fallback;
const arr = (a: HostArg | undefined): HostArray | null => (typeof a === 'object' ? a : null);

// ---- Adafruit_Fingerprint ------------------------------------------------------------

/** The library's answer timeout (s), and its code for one. */
const FP_TIMEOUT = 1;
export const FINGERPRINT_TIMEOUT = 0xff;
/** `begin` waits this long for the reader to boot (s), as the real library's `delay(1000)`. */
const FP_BOOT = 1;

interface FingerState {
  stream: CommsStream | null;
  password: number;
  buffer: number[];
  pending: { command: number; deadline: number } | null;
  fingerID: number;
  confidence: number;
  templateCount: number;
  capacity: number;
  statusReg: number;
  systemId: number;
  securityLevel: number;
  deviceAddr: number;
  packetLen: number;
  baudRate: number;
  used: boolean;
  answered: boolean;
  /** While `begin` waits for the reader to boot. */
  beginUntil: number | null;
}

// ---- Arduino_OV767X ------------------------------------------------------------------

/** The library's resolutions and pixel formats, by constant. */
export const OV767X_RESOLUTIONS: readonly (readonly [number, number])[] = [
  [640, 480],
  [352, 240],
  [320, 240],
  [176, 144],
  [160, 120],
  // Python's adafruit_ov7670 sizes: 640 × 480 divided by 8 and 16.
  [80, 60],
  [40, 30],
];
export const OV767X_FORMAT = { YUV422: 0, RGB444: 1, RGB565: 2, GRAYSCALE: 4 } as const;
/** The library's default Pins (a Nano 33 BLE's): VSYNC, HREF, PCLK, XCLK, then D0–D7. */
export const OV767X_DEFAULT_PINS = {
  vsync: 8,
  href: 15,
  pclk: 14,
  xclk: 9,
  data: [10, 1, 0, 2, 3, 5, 6, 4],
} as const;

interface CameraState {
  pins: { vsync: number; href: number; pclk: number; xclk: number; data: number[] };
  begun: boolean;
  resolution: number;
  format: number;
  fps: number;
  test: boolean;
  camera: ParallelCamera | null;
  pending: number | null;
}

// ---- I2S -------------------------------------------------------------------------------

/** The ESP32 Arduino core's I2S library's default Pins. */
export const I2S_DEFAULT_PINS = { sck: 14, fs: 25, sdOut: 26, sdIn: 35 } as const;
/** Frames the library fetches at a time. */
const I2S_BLOCK = 128;

interface I2sState {
  pins: { sck: number; fs: number; sdOut: number; sdIn: number };
  begun: boolean;
  bits: number;
  samples: number[];
  readyAt: number;
  out: number[];
}

export function moreSensorLibraries(h: MoreSensorHost) {
  const { host } = h;
  const fingers = new Map<number, FingerState>();
  const cameras = new Map<number, CameraState>();
  let i2sState: I2sState = newI2s();
  /** Python's `machine.I2S` ports: samples waiting for `readinto`. */
  const machineI2s = new Map<
    number,
    { channels: number; pending: number[] | null; readyAt: number }
  >();
  const problems = { fingerprintNoReply: false, ov7670NotFound: false, ov7670Pins: false };

  function newI2s(): I2sState {
    return {
      pins: { ...I2S_DEFAULT_PINS },
      begun: false,
      bits: 32,
      samples: [],
      readyAt: 0,
      out: [],
    };
  }

  // ---- fingerprint ---------------------------------------------------------------------

  const finger = (object: number): FingerState => {
    let f = fingers.get(object);
    if (f === undefined) {
      f = {
        stream: null,
        password: 0,
        buffer: [],
        pending: null,
        fingerID: 0,
        confidence: 0,
        templateCount: 0,
        capacity: 0,
        statusReg: 0,
        systemId: 0,
        securityLevel: 0,
        deviceAddr: 0xffffffff,
        packetLen: 0,
        baudRate: 0,
        used: false,
        answered: false,
        beginUntil: null,
      };
      fingers.set(object, f);
    }
    return f;
  };

  /**
   * Sends a command packet and waits for its acknowledgement: the payload
   * (confirmation code first), `{ wait }` while it waits, or null on a timeout.
   */
  const exchange = (
    f: FingerState,
    payload: readonly number[],
    time: number,
  ): number[] | { wait: number } | null => {
    if (!f.stream) return null;
    if (f.pending === null) {
      f.used = true;
      // Old bytes are dropped, as the library reads a fresh packet.
      f.stream.take(time);
      f.buffer = [];
      f.stream.write(String.fromCharCode(...fpPacket(FP_PID.command, payload)), time);
      f.pending = { command: payload[0] ?? 0, deadline: time + FP_TIMEOUT };
    }
    f.buffer.push(...f.stream.take(time));
    const { packets, rest } = fpParse(f.buffer);
    f.buffer = rest;
    const ack = packets.find((p) => p.pid === FP_PID.ack);
    if (ack) {
      f.pending = null;
      f.answered = true;
      return ack.payload;
    }
    if (time < f.pending.deadline) {
      const next = f.stream.next();
      return {
        wait: Math.max(time + 1e-6, Math.min(next ?? f.pending.deadline, f.pending.deadline)),
      };
    }
    f.pending = null;
    if (!f.answered) problems.fingerprintNoReply = true;
    return null;
  };

  const word = (p: readonly number[], i: number) => ((p[i] ?? 0) << 8) | (p[i + 1] ?? 0);

  /** A command whose answer is just its confirmation code. */
  const simple = (f: FingerState, payload: readonly number[], time: number): Result => {
    const r = exchange(f, payload, time);
    if (r === null) return FINGERPRINT_TIMEOUT;
    if (!Array.isArray(r)) return r;
    return r[0] ?? FINGERPRINT_TIMEOUT;
  };

  const fingerprint = (
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): Result => {
    const f = finger(object);
    const n = (i: number, fallback = 0) => num(args[i], fallback);
    switch (m) {
      case 'noReply':
        // Python's driver timed out (it speaks the packets itself).
        problems.fingerprintNoReply = true;
        return 0;
      case 'new':
        f.stream = h.stream(n(0));
        f.password = n(1, 0);
        return 0;
      case 'begin':
        // As the real library: start the port, then a second for the reader to boot.
        if (f.beginUntil === null) {
          h.streamBegin(objectOf(f), n(0, 57_600), time);
          f.beginUntil = time + FP_BOOT;
        }
        if (time < f.beginUntil - 1e-9) return { wait: f.beginUntil };
        f.beginUntil = null;
        return 0;
      case 'verifyPassword': {
        const p = f.password >>> 0;
        const r = exchange(
          f,
          [FP.VERIFYPASSWORD, (p >>> 24) & 0xff, (p >>> 16) & 0xff, (p >>> 8) & 0xff, p & 0xff],
          time,
        );
        if (r === null) return false;
        if (!Array.isArray(r)) return r;
        return r[0] === FP.OK;
      }
      case 'getImage':
        return simple(f, [FP.GETIMAGE], time);
      case 'image2Tz':
        return simple(f, [FP.IMAGE2TZ, n(0, 1)], time);
      case 'createModel':
        return simple(f, [FP.REGMODEL], time);
      case 'storeModel':
        return simple(f, [FP.STORE, 0x01, (n(0) >> 8) & 0xff, n(0) & 0xff], time);
      case 'loadModel':
        return simple(f, [FP.LOAD, 0x01, (n(0) >> 8) & 0xff, n(0) & 0xff], time);
      case 'deleteModel':
        return simple(f, [FP.DELETE, (n(0) >> 8) & 0xff, n(0) & 0xff, 0x00, 0x01], time);
      case 'emptyDatabase':
        return simple(f, [FP.EMPTY], time);
      case 'LEDcontrol':
        return args.length <= 1
          ? simple(f, [n(0) ? FP.LEDON : FP.LEDOFF], time)
          : simple(f, [FP.AURALEDCONFIG, n(0), n(1), n(2), n(3)], time);
      case 'fingerSearch':
      case 'fingerFastSearch': {
        const slot = m === 'fingerSearch' ? n(0, 1) : 1;
        const command = m === 'fingerSearch' ? FP.SEARCH : FP.HISPEEDSEARCH;
        const r = exchange(f, [command, slot, 0x00, 0x00, 0x00, 0xa3], time);
        if (r === null) return FINGERPRINT_TIMEOUT;
        if (!Array.isArray(r)) return r;
        f.fingerID = word(r, 1);
        f.confidence = word(r, 3);
        return r[0] ?? FINGERPRINT_TIMEOUT;
      }
      case 'getTemplateCount': {
        const r = exchange(f, [FP.TEMPLATECOUNT], time);
        if (r === null) return FINGERPRINT_TIMEOUT;
        if (!Array.isArray(r)) return r;
        f.templateCount = word(r, 1);
        return r[0] ?? FINGERPRINT_TIMEOUT;
      }
      case 'getParameters': {
        const r = exchange(f, [FP.READSYSPARAM], time);
        if (r === null) return FINGERPRINT_TIMEOUT;
        if (!Array.isArray(r)) return r;
        f.statusReg = word(r, 1);
        f.systemId = word(r, 3);
        f.capacity = word(r, 5);
        f.securityLevel = word(r, 7);
        f.deviceAddr = ((word(r, 9) << 16) | word(r, 11)) >>> 0;
        f.packetLen = [32, 64, 128, 256][word(r, 13)] ?? 64;
        f.baudRate = word(r, 15) * 9600;
        return r[0] ?? FINGERPRINT_TIMEOUT;
      }
      // Fields (read-only).
      case 'fingerID':
        return f.fingerID;
      case 'confidence':
        return f.confidence;
      case 'templateCount':
        return f.templateCount;
      case 'capacity':
        return f.capacity;
      case 'status_reg':
        return f.statusReg;
      case 'system_id':
        return f.systemId;
      case 'security_level':
        return f.securityLevel;
      case 'device_addr':
        return f.deviceAddr;
      case 'packet_len':
        return f.packetLen;
      case 'baud_rate':
        return f.baudRate;
    }
    return undefined;
  };
  /** The serial object a reader was made with. */
  const streamObjects = new Map<FingerState, number>();
  const objectOf = (f: FingerState) => streamObjects.get(f) ?? -2;

  // ---- camera --------------------------------------------------------------------------

  const camera = (object: number): CameraState => {
    let c = cameras.get(object);
    if (c === undefined) {
      c = {
        pins: { ...OV767X_DEFAULT_PINS, data: [...OV767X_DEFAULT_PINS.data] },
        begun: false,
        resolution: 4,
        format: OV767X_FORMAT.GRAYSCALE,
        fps: 1,
        test: false,
        camera: null,
        pending: null,
      };
      cameras.set(object, c);
    }
    return c;
  };

  const netOfNumber = (n: number): string | undefined => {
    const id = host.pinOf(n);
    return id === undefined ? undefined : host.node(id);
  };

  /** The camera whose parallel Pins are on the Program's Pins, or why there is none. */
  const findCamera = (c: CameraState): ParallelCamera | null => {
    const want: Record<string, string | undefined> = {
      vsync: netOfNumber(c.pins.vsync),
      href: netOfNumber(c.pins.href),
      pclk: netOfNumber(c.pins.pclk),
      xclk: netOfNumber(c.pins.xclk),
    };
    c.pins.data.forEach((p, i) => {
      want[`d${i}`] = netOfNumber(p);
    });
    for (const cam of camerasOn(host.bus)) {
      if (!cam.ready()) continue;
      const all = Object.entries(want).every(
        ([k, net]) => net !== undefined && cam.nets[k] === net,
      );
      if (all && cam.gnd === host.gnd) return cam;
    }
    return null;
  };

  const bytesPerPixel = (c: CameraState) => (c.format === OV767X_FORMAT.GRAYSCALE ? 1 : 2);
  const size = (c: CameraState) => OV767X_RESOLUTIONS[c.resolution] ?? OV767X_RESOLUTIONS[4]!;

  /** A frame in the Program's format: greyscale, RGB565 (also for RGB444), or YUV422 (Y, then U or V). */
  const frameBytes = (c: CameraState): Uint8Array => {
    const [w, hgt] = size(c);
    const cam = c.camera!;
    const format: PixelFormat = c.format === OV767X_FORMAT.GRAYSCALE ? 'grayscale' : 'rgb565';
    if (c.test || cam.testPattern())
      return renderPicture(pictureIndex('colourBars'), w, hgt, format);
    if (c.format !== OV767X_FORMAT.YUV422) return cam.frame(w, hgt, format);
    const y = cam.frame(w, hgt, 'grayscale');
    const out = new Uint8Array(w * hgt * 2);
    for (let i = 0; i < y.length; i++) {
      out[2 * i] = y[i]!;
      out[2 * i + 1] = 128;
    }
    return out;
  };

  const ov767x = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const c = camera(object);
    const n = (i: number, fallback = 0) => num(args[i], fallback);
    switch (m) {
      case 'setPins': {
        const data = arr(args[4]);
        c.pins = {
          vsync: n(0),
          href: n(1),
          pclk: n(2),
          xclk: n(3),
          data: data ? Array.from({ length: 8 }, (_, i) => data.get(i)) : c.pins.data,
        };
        return 0;
      }
      case 'begin': {
        c.resolution = Math.max(0, Math.min(OV767X_RESOLUTIONS.length - 1, n(0, 4)));
        c.format = n(1, OV767X_FORMAT.GRAYSCALE);
        c.fps = Math.max(1, n(2, 1));
        c.begun = false;
        h.wireBegin();
        // The library reads the camera's product ID over SCCB.
        const ack = h.i2cWrite(OV7670_ADDRESS, [0x0a], time);
        const pid = ack === 0 ? h.i2cRead(OV7670_ADDRESS, 1, time)[0] : undefined;
        if (pid !== OV7670_PID) {
          problems.ov7670NotFound = true;
          return 0;
        }
        c.camera = findCamera(c);
        if (c.camera === null) {
          problems.ov7670Pins = true;
          return 0;
        }
        // A reset, then its clock and format registers.
        h.i2cWrite(OV7670_ADDRESS, [0x12, 0x80], time);
        h.i2cWrite(OV7670_ADDRESS, [0x12, c.format === OV767X_FORMAT.RGB565 ? 0x04 : 0x00], time);
        c.begun = true;
        return 1;
      }
      case 'end':
        c.begun = false;
        return 0;
      case 'width':
        return size(c)[0];
      case 'height':
        return size(c)[1];
      case 'bitsPerPixel':
        return bytesPerPixel(c) * 8;
      case 'bytesPerPixel':
        return bytesPerPixel(c);
      case 'testPattern':
        c.test = true;
        return 0;
      case 'noTestPattern':
        c.test = false;
        return 0;
      case 'setFrameRate':
        c.fps = Math.max(1, n(0, 1));
        return 0;
      case 'setSaturation':
      case 'setHue':
      case 'setBrightness':
      case 'setContrast':
      case 'setGain':
      case 'autoGain':
      case 'setExposure':
      case 'autoExposure':
      case 'horizontalFlip':
      case 'noHorizontalFlip':
      case 'verticalFlip':
      case 'noVerticalFlip':
        return 0;
      case 'readFrame': {
        const buffer = arr(args[0]);
        if (!c.begun || c.camera === null || buffer === null) return 0;
        // A frame takes a frame time to come in; the Program waits for it.
        if (c.pending === null) {
          c.pending = time + 1 / c.fps;
          return { wait: c.pending };
        }
        if (time < c.pending - 1e-9) return { wait: c.pending };
        c.pending = null;
        if (!c.camera.ready()) return 0;
        const bytes = frameBytes(c);
        const count = Math.min(bytes.length, buffer.length);
        for (let i = 0; i < count; i++) buffer.set(i, bytes[i]!);
        return count;
      }
    }
    return undefined;
  };

  // ---- I2S -----------------------------------------------------------------------------

  const i2sPinIds = (s: I2sState) => {
    const id = (n: number) => (n < 0 ? undefined : host.pinOf(n));
    const bclk = id(s.pins.sck);
    const ws = id(s.pins.fs);
    if (bclk === undefined || ws === undefined) return null;
    const dout = id(s.pins.sdOut);
    const din = id(s.pins.sdIn);
    return {
      bclk,
      ws,
      ...(dout !== undefined && { dout }),
      ...(din !== undefined && { din }),
    };
  };

  const i2sFlush = (time: number) => {
    const s = i2sState;
    if (s.out.length === 0) return;
    h.i2s.write(0, s.out, time);
    s.out = [];
  };

  const i2sFetch = (time: number) => {
    const r = h.i2s.read(0, I2S_BLOCK, time);
    if (r === null) return;
    i2sState.samples.push(...r.samples);
    i2sState.readyAt = r.readyAt;
  };

  const i2s = (m: string, args: readonly HostArg[], time: number): Result => {
    const s = i2sState;
    const n = (i: number, fallback = 0) => num(args[i], fallback);
    switch (m) {
      case 'setSckPin':
        s.pins.sck = n(0);
        return 1;
      case 'setFsPin':
        s.pins.fs = n(0);
        return 1;
      case 'setDataInPin':
        s.pins.sdIn = n(0);
        return 1;
      case 'setDataOutPin':
        s.pins.sdOut = n(0);
        return 1;
      case 'setDataPin':
        s.pins.sdIn = n(0);
        s.pins.sdOut = n(0);
        return 1;
      case 'setAllPins':
        // (sck, fs, sd, outSd, inSd)
        s.pins = { sck: n(0), fs: n(1), sdOut: n(3, n(2)), sdIn: n(4, n(2)) };
        return 1;
      case 'begin': {
        const bits = n(2, 32);
        const pins = i2sPinIds(s);
        if (pins === null || ![8, 16, 24, 32].includes(bits)) return 0;
        const ok = h.i2s.begin(
          0,
          pins,
          { rate: Math.max(1, n(1, 16_000)), bits: bits as 8 | 16 | 24 | 32, channels: 2 },
          time,
        );
        s.begun = ok;
        s.bits = bits;
        s.samples = [];
        s.out = [];
        s.readyAt = time;
        return ok ? 1 : 0;
      }
      case 'end':
        i2sFlush(time);
        h.i2s.end(0);
        s.begun = false;
        return 0;
      case 'available': {
        if (!s.begun) return 0;
        if (s.samples.length === 0) i2sFetch(time);
        return time >= s.readyAt - 1e-9 ? s.samples.length * (s.bits / 8) : 0;
      }
      case 'read': {
        if (!s.begun) return 0;
        const buffer = arr(args[0]);
        if (buffer !== null) {
          // read(buffer, size): `size` bytes of samples into the buffer.
          const count = Math.min(buffer.length, Math.floor(n(1, buffer.length * 4) / (s.bits / 8)));
          while (s.samples.length < count) {
            const before = s.samples.length;
            i2sFetch(Math.max(time, s.readyAt));
            if (s.samples.length === before) return 0;
          }
          if (time < s.readyAt - 1e-9) return { wait: s.readyAt };
          for (let i = 0; i < count; i++) buffer.set(i, s.samples.shift()!);
          return count * (s.bits / 8);
        }
        if (s.samples.length === 0) i2sFetch(Math.max(time, s.readyAt));
        if (time < s.readyAt - 1e-9) return { wait: s.readyAt };
        return s.samples.shift() ?? 0;
      }
      case 'write': {
        if (!s.begun) return 0;
        const buffer = arr(args[0]);
        if (buffer !== null) {
          const count = Math.min(buffer.length, Math.floor(n(1, buffer.length * 4) / (s.bits / 8)));
          for (let i = 0; i < count; i++) s.out.push(buffer.get(i));
          i2sFlush(time);
          return count * (s.bits / 8);
        }
        s.out.push(n(0));
        if (s.out.length >= I2S_BLOCK * 2) i2sFlush(time);
        return 1;
      }
      case 'flush':
        i2sFlush(time);
        return 0;
    }
    return undefined;
  };

  /** `machine.I2S` (Python): init, readinto, write, deinit on the board's I2S host. */
  const machineI2sCall = (
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): Result => {
    const n = (i: number, fallback = 0) => num(args[i], fallback);
    switch (m) {
      case 'init': {
        // (sck, ws, sd, rx, bits, channels, rate) as Pin numbers.
        const sck = host.pinOf(n(0));
        const ws = host.pinOf(n(1));
        const sd = host.pinOf(n(2));
        if (sck === undefined || ws === undefined || sd === undefined) return 0;
        const rx = n(3) !== 0;
        const channels = n(5, 1) === 2 ? 2 : 1;
        const ok = h.i2s.begin(
          object,
          { bclk: sck, ws, ...(rx ? { din: sd } : { dout: sd }) },
          { rate: Math.max(1, n(6, 16_000)), bits: n(4, 16) as 8 | 16 | 24 | 32, channels },
          time,
        );
        machineI2s.set(object, { channels, pending: null, readyAt: time });
        return ok ? 1 : 0;
      }
      case 'readinto': {
        const buffer = arr(args[0]);
        const p = machineI2s.get(object);
        if (buffer === null || p === undefined) return 0;
        if (p.pending === null) {
          const r = h.i2s.read(object, Math.floor(buffer.length / p.channels), time);
          if (r === null) return 0;
          p.pending = r.samples;
          p.readyAt = r.readyAt;
        }
        if (time < p.readyAt - 1e-9) return { wait: p.readyAt };
        const samples = p.pending;
        p.pending = null;
        for (let i = 0; i < samples.length && i < buffer.length; i++) buffer.set(i, samples[i]!);
        return samples.length;
      }
      case 'write': {
        const buffer = arr(args[0]);
        if (buffer === null || !machineI2s.has(object)) return 0;
        const samples = Array.from({ length: buffer.length }, (_, i) => buffer.get(i));
        const done = h.i2s.write(object, samples, time);
        return done === null ? 0 : { wait: done };
      }
      case 'deinit':
        h.i2s.end(object);
        machineI2s.delete(object);
        return 0;
    }
    return undefined;
  };

  return {
    /** A call to one of these classes, or undefined for another class. */
    call(
      cls: string,
      m: string,
      object: number,
      args: readonly HostArg[],
      time: number,
    ): number | { wait: number } | undefined {
      let r: Result;
      if (cls === 'Adafruit_Fingerprint') {
        if (m === 'new') streamObjects.set(finger(object), num(args[0]));
        r = fingerprint(m, object, args, time);
      } else if (cls === 'OV767X') r = ov767x(m, object, args, time);
      else if (cls === 'I2SLegacyClass') r = i2s(m, args, time);
      else if (cls === 'MachineI2S') r = machineI2sCall(m, object, args, time);
      else return undefined;
      return typeof r === 'boolean' ? (r ? 1 : 0) : r;
    },
    reset(): void {
      fingers.clear();
      streamObjects.clear();
      cameras.clear();
      machineI2s.clear();
      i2sState = newI2s();
      problems.fingerprintNoReply = false;
      problems.ov7670NotFound = false;
      problems.ov7670Pins = false;
    },
    /** For Diagnoses: a reader that never answered, a camera not found or not on the Pins. */
    report(): Record<string, boolean> {
      const out: Record<string, boolean> = {};
      if (problems.fingerprintNoReply) out.fingerprintNoReply = true;
      if (problems.ov7670NotFound) out.ov7670NotFound = true;
      if (problems.ov7670Pins) out.ov7670Pins = true;
      return out;
    },
  };
}

export type MoreSensorLibraries = ReturnType<typeof moreSensorLibraries>;
