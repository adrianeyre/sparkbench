import {
  bytesToBase64,
  NEEDLE_DAMPING,
  NEEDLE_FREQUENCY,
  VFD_ANODES,
  type DigitalBlockElement,
} from '../model';
import type { LogicContext, LogicModel } from './logic';
import { FRAME_RATE, SEVEN, mix, segmentBitmap } from './panels';

/**
 * The #284 displays and meters that aren't on a bus: the VFD tube, whose
 * segments glow where its grid and anodes are above its warm filament, and
 * the panel meters (a moving-coil needle with its real response, and a
 * digital voltmeter/ammeter). Each is a digital block reading the solved
 * voltages (ADR-0093, ADR-0100).
 */

type Params = Readonly<Record<string, number>>;

/** One frame's time (s): what the eye blends a multiplexed display over. */
const FRAME = 1 / FRAME_RATE;

/** A VFD's phosphor, unlit and fully lit, and the glass behind it. */
export const VFD_GLOW = 0x5cf2d0;
const VFD_UNLIT = 0x18302c;
const VFD_GLASS = 0x0a0f0e;
/** Brightness steps the frame shows (palette indices 2 …). */
const VFD_LEVELS = 8;

/** The palette of a VFD frame: glass, unlit segment, then each brightness step. */
export const VFD_PALETTE: readonly number[] = [
  VFD_GLASS,
  VFD_UNLIT,
  ...Array.from({ length: VFD_LEVELS }, (_, i) =>
    mix(VFD_UNLIT, VFD_GLOW, Math.sqrt((i + 1) / VFD_LEVELS)),
  ),
];

/** The filament is warm (it emits electrons) with at least this many volts across it. */
export const VFD_FILAMENT_ON = 0.5;

/**
 * A single-digit VFD tube (#284). A segment glows while the filament is
 * warm and both the grid and its anode are above the threshold over the
 * filament. Over each frame the time each segment was lit is added up, so
 * a tube whose grid is switched in turn with others (multiplexing) shows at
 * the brightness the eye would see.
 */
export function vfdTube(element: DigitalBlockElement | undefined): LogicModel {
  const segments = VFD_ANODES.length;
  const litTime = new Float64Array(segments);
  const lit = new Array<boolean>(segments).fill(false);
  const level = new Array<number>(segments).fill(0);
  let windowStart = 0;
  let last = 0;
  let started = false;
  let shown = '';
  const has = (input: string) => element?.inputs[input] !== undefined;

  const read = (ctx: LogicContext) => {
    const warm = !has('heat') || Math.abs(ctx.voltage('heat')) >= VFD_FILAMENT_ON;
    const grid = ctx.inputs.grid === true;
    VFD_ANODES.forEach((s, i) => (lit[i] = warm && grid && ctx.inputs[s] === true));
  };

  const send = (ctx: LogicContext) => {
    const steps = level.map((l) => Math.round(l * VFD_LEVELS));
    const key = steps.join(',');
    if (key === shown) return;
    shown = key;
    // segmentBitmap draws lit segments as 2 and unlit as 1; brightness steps go above.
    const mask = steps.slice(0, 7).reduce((m, s, i) => m | (s > 0 ? 1 << i : 0), 0);
    const { bytes, width, height } = segmentBitmap([mask], SEVEN, [steps[7]! > 0], null);
    for (let p = 0; p < bytes.length; p++) {
      if (bytes[p] !== 2) continue;
      // Which segment the pixel belongs to: the brightest lit one nearest it.
      bytes[p] = 1 + segmentStep(p % width, Math.floor(p / width), steps);
    }
    ctx.message({
      type: 'screen',
      frame: bytesToBase64(bytes),
      width,
      height,
      format: 'indexed',
      palette: VFD_PALETTE,
      on: true,
      inverted: false,
      text: textOf(level),
    });
  };

  return {
    update(ctx, cause) {
      const now = ctx.time;
      if (!started) {
        started = true;
        windowStart = now;
        last = now;
        read(ctx);
        ctx.wake(now + FRAME, 'frame');
        return;
      }
      for (let i = 0; i < segments; i++) if (lit[i]) litTime[i] = litTime[i]! + now - last;
      last = now;
      if (cause.type === 'wake' && cause.tag === 'frame') {
        const span = Math.max(now - windowStart, 1e-9);
        for (let i = 0; i < segments; i++) {
          level[i] = Math.min(1, litTime[i]! / span);
          litTime[i] = 0;
        }
        windowStart = now;
        send(ctx);
        ctx.wake(now + FRAME, 'frame');
      }
      read(ctx);
    },
    report() {
      return { lit: level.filter((l) => l > 0.05).length };
    },
  };
}

/** The brightness step of the segment a lit pixel of the bitmap is in. */
function segmentStep(x: number, y: number, steps: readonly number[]): number {
  // segmentBitmap's cell is 24 × 32 at scale 2, its strokes slanted by 0.12.
  const lx = x / 2;
  const ly = y / 2;
  const sx = lx + 2 + (ly - 16) * 0.12;
  if ((sx - 18.5) ** 2 + (ly - 29) ** 2 <= 1.6 ** 2) return Math.max(1, steps[7]!);
  let best = 0;
  let bestDistance = Infinity;
  SEVEN.forEach(([x0, y0, x1, y1], s) => {
    if (steps[s]! === 0) return;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((sx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy)));
    const d = Math.hypot(sx - (x0 + t * dx), ly - (y0 + t * dy));
    if (d < bestDistance) {
      bestDistance = d;
      best = steps[s]!;
    }
  });
  return Math.max(1, best);
}

/** The character a VFD shows, for Step checks: '' when dark. */
const VFD_CHARACTERS: Readonly<Record<number, string>> = {
  0x3f: '0',
  0x06: '1',
  0x5b: '2',
  0x4f: '3',
  0x66: '4',
  0x6d: '5',
  0x7d: '6',
  0x07: '7',
  0x7f: '8',
  0x6f: '9',
  0x40: '-',
};
function textOf(level: readonly number[]): string {
  const mask = level.slice(0, 7).reduce((m, l, i) => m | (l > 0.05 ? 1 << i : 0), 0);
  if (mask === 0) return level[7]! > 0.05 ? '.' : '';
  return (VFD_CHARACTERS[mask] ?? '?') + (level[7]! > 0.05 ? '.' : '');
}

// ---- Panel meters ----------------------------------------------------------------------------

/** The needle's stops, as fractions of full scale. */
export const NEEDLE_MIN = -0.04;
export const NEEDLE_MAX = 1.08;
/** How often the movement is stepped (s), and its integration step. */
const METER_TICK = 0.005;
const METER_SUBSTEP = 0.0005;

/** A digital meter's reading rate (s between readings). */
export const DIGITAL_METER_INTERVAL = 0.3;

/**
 * A moving-coil movement (#284): a damped second-order system, the coil's
 * torque pulling the needle toward the deflection its current asks for,
 * the spring and damping vane settling it in about a second, the stops
 * holding it at either end of the scale.
 */
export class Needle {
  position = 0;
  velocity = 0;
  readonly #w = 2 * Math.PI * NEEDLE_FREQUENCY;

  /** Steps the movement on `dt` seconds toward `target` (fraction of full scale). */
  step(target: number, dt: number): void {
    const w = this.#w;
    let left = dt;
    while (left > 1e-12) {
      const h = Math.min(METER_SUBSTEP, left);
      left -= h;
      const accel = w * w * (target - this.position) - 2 * NEEDLE_DAMPING * w * this.velocity;
      this.velocity += accel * h;
      this.position += this.velocity * h;
      if (this.position <= NEEDLE_MIN) {
        this.position = NEEDLE_MIN;
        this.velocity = Math.max(0, this.velocity);
      } else if (this.position >= NEEDLE_MAX) {
        this.position = NEEDLE_MAX;
        this.velocity = Math.min(0, this.velocity);
      }
    }
  }
}

/** A digital meter's three digits for a value, with its decimal point, as the meter shows it. */
export function threeDigits(value: number): { readonly text: string; readonly digits: string } {
  const v = Math.max(0, value);
  const text = v < 9.995 ? v.toFixed(2) : v < 99.95 ? v.toFixed(1) : Math.min(999, v).toFixed(0);
  return { text, digits: text.replace('.', '') };
}

const SEVEN_PATTERNS = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f];
const METER_RED = 0xff3020;
const METER_BLUE = 0x3aa0ff;
const METER_GLASS = 0x0b0b0d;

/**
 * A panel meter (#284). Analogue (`fullScale` volts across its Pins is full
 * scale): the needle's position, stepped every few milliseconds. Digital
 * (`digital`): every 0.3 s it reads V+ and the shunt's drop and shows them on
 * its two rows of digits, red volts over blue amps.
 */
export function panelMeter(params: Params, element: DigitalBlockElement | undefined): LogicModel {
  if (params.digital === 1) return digitalMeter(params, element);
  const needle = new Needle();
  let last: number | null = null;
  let supply = 0;
  return {
    update(ctx) {
      const now = ctx.time;
      const fullScale = params.fullScale ?? 1;
      if (last !== null) needle.step(supply / fullScale, now - last);
      last = now;
      supply = ctx.supply;
      ctx.wake(now + METER_TICK, 'needle');
    },
    report() {
      return {
        needle: needle.position,
        reading: supply * (params.unitsPerVolt ?? 1),
      };
    },
  };
}

function digitalMeter(params: Params, element: DigitalBlockElement | undefined): LogicModel {
  const shunt = params.shunt ?? 0.0075;
  let volts = 0;
  let amps = 0;
  let next = 0;
  const has = (input: string) => element?.inputs[input] !== undefined;
  const frame = (ctx: LogicContext) => {
    const v = threeDigits(volts);
    const a = threeDigits(amps);
    const row = (t: { text: string; digits: string }) => {
      const point = t.text.indexOf('.');
      return segmentBitmap(
        [...t.digits].map((d) => SEVEN_PATTERNS[Number(d)] ?? 0),
        SEVEN,
        [0, 1, 2].map((i) => point - 1 === i),
        null,
      );
    };
    const top = row(v);
    const bottom = row(a);
    const width = top.width;
    const bytes = new Uint8Array(width * (top.height + bottom.height));
    bytes.set(top.bytes, 0);
    // The amps row's segments take the blue entries.
    for (let i = 0; i < bottom.bytes.length; i++)
      bytes[top.bytes.length + i] = bottom.bytes[i] === 0 ? 0 : bottom.bytes[i]! + 2;
    ctx.message({
      type: 'screen',
      frame: bytesToBase64(bytes),
      width,
      height: top.height + bottom.height,
      format: 'indexed',
      palette: [METER_GLASS, 0x2a0c0a, METER_RED, 0x0a1a2c, METER_BLUE],
      on: true,
      inverted: false,
      text: `${v.text}V ${a.text}A`,
    });
  };
  return {
    update(ctx, cause) {
      if (cause.type === 'power') next = ctx.time;
      if (ctx.time + 1e-12 < next) return;
      volts = has('vsense') ? ctx.voltage('vsense') : 0;
      amps = has('load') ? ctx.voltage('load') / shunt : 0;
      frame(ctx);
      next = ctx.time + DIGITAL_METER_INTERVAL;
      ctx.wake(next, 'reading');
    },
    report() {
      return { volts, amps };
    },
  };
}
