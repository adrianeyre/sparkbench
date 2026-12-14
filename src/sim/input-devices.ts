import type { DigitalBlockElement, StimulusValue } from '../model';
import type { BusHub } from './bus';
import type { LogicContext, LogicModel } from './logic';

/**
 * The logic of the input parts that need more than switches (#242,
 * ADR-0094): the KY-040-style rotary encoder's quadrature contacts and the
 * MPR121-style touch controller on I2C. Keypads, the navigation switch, the
 * joystick and the AD keypad are switches and resistors in the Circuit.
 */

// ---- Rotary encoder -------------------------------------------------------

/** How long each of a click's four contact changes lasts as the knob turns (s). */
export const ENCODER_STEP_TIME = 1e-3;

/**
 * The contacts during one click, after each of its four changes, as
 * `[clk closed, dt closed]`. Turning clockwise, DT closes first (it leads),
 * then CLK, then DT opens, then CLK: at every detent both are open, so CLK and
 * DT both read HIGH through their pull-ups.
 */
const CLOCKWISE: readonly (readonly [boolean, boolean])[] = [
  [false, true],
  [true, true],
  [true, false],
  [false, false],
];

/**
 * A KY-040-style rotary encoder: its `turn` Stimulus is the knob's angle,
 * one click every `detent` degrees. When it moves, the contacts step through
 * each click in turn, a millisecond per change, so a Program polling the
 * Pins or an interrupt on CLK sees every edge in the right order.
 */
export function rotaryEncoder(params: Readonly<Record<string, number>>): LogicModel {
  const detent = params.detent ?? 18;
  /** Clicks sent so far, and where the knob is now. */
  let position = 0;
  let target = 0;
  /** Changes done in the click under way (0 when at a detent), and its direction. */
  let step = 0;
  let direction = 0;
  let busy = false;
  let generation = 0;
  const clicksOf = (stimuli: Readonly<Record<string, StimulusValue>>) =>
    Math.round(Number(stimuli.turn ?? 0) / detent);

  const contacts = (ctx: LogicContext, clk: boolean, dt: boolean) => {
    // An open contact lets the pull-up hold the line HIGH; a closed one pulls it to GND.
    ctx.drive('clk', !clk);
    ctx.drive('dt', !dt);
  };

  const next = (ctx: LogicContext) => {
    if (step === 0) {
      if (position === target) {
        busy = false;
        return;
      }
      direction = Math.sign(target - position);
    }
    const [clk, dt] = CLOCKWISE[step]!;
    // Anticlockwise is the same changes with CLK and DT swapped.
    if (direction > 0) contacts(ctx, clk, dt);
    else contacts(ctx, dt, clk);
    step += 1;
    if (step === CLOCKWISE.length) {
      step = 0;
      position += direction;
    }
    busy = true;
    ctx.wake(ctx.time + ENCODER_STEP_TIME, `step:${generation}`);
  };

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        generation += 1;
        position = target = clicksOf(ctx.stimuli);
        step = 0;
        busy = false;
        contacts(ctx, false, false);
        return;
      }
      if (cause.type === 'stimulus' && cause.name === 'turn') {
        target = clicksOf(ctx.stimuli);
        if (!busy) next(ctx);
        return;
      }
      if (cause.type === 'wake' && cause.tag === `step:${generation}`) next(ctx);
    },
    report: () => ({ clicks: position }),
  };
}

// ---- MPR121-style touch controller ----------------------------------------

/** MPR121 registers (from its datasheet). */
export const MPR121 = {
  touchStatus: 0x00,
  filtered: 0x04,
  baseline: 0x1e,
  thresholds: 0x41,
  config1: 0x5c,
  config2: 0x5d,
  ecr: 0x5e,
  softReset: 0x80,
} as const;

export const MPR121_ELECTRODES = 12;
/** A pad's 10-bit reading untouched (also its baseline), and how far a finger pulls it down. */
export const MPR121_UNTOUCHED = 640;
export const MPR121_TOUCH_DROP = 80;

/**
 * An MPR121-style 12-electrode capacitive touch controller on I2C: a write's
 * first byte sets the register pointer and the rest fill registers from
 * there; a read sends registers from the pointer. After a reset (power-up, or
 * 0x63 written to 0x80) it is stopped, with CONFIG2 0x24, as the real chip.
 * Once ECR enables electrodes it measures them: each touched pad's filtered
 * reading drops 80 below its baseline, and a pad is touched while that drop
 * is more than its touch threshold. IRQ goes low when the touch status
 * changes and back once the status is read.
 */
export function mpr121(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const registers = new Uint8Array(256);
  let pointer = 0;
  let stimuli: Readonly<Record<string, StimulusValue>> = element?.stimuli ?? {};
  /** The touch status last measured, and whether IRQ is asserted (low). */
  let status = 0;
  let irq = false;
  /** The status was read since the block last ran: IRQ can go back up. */
  let statusRead = false;

  const reset = () => {
    registers.fill(0);
    registers[MPR121.config1] = 0x10;
    registers[MPR121.config2] = 0x24;
    pointer = 0;
  };
  reset();

  /** How many electrodes run (0 when stopped), from ECR's low four bits. */
  const enabled = () => Math.min(MPR121_ELECTRODES, registers[MPR121.ecr]! & 0x0f);
  const touched = (e: number) => stimuli[`touch${e}`] === true;
  const filtered = (e: number) =>
    e < enabled() ? MPR121_UNTOUCHED - (touched(e) ? MPR121_TOUCH_DROP : 0) : 0;
  const measure = () => {
    let bits = 0;
    for (let e = 0; e < enabled(); e++) {
      const threshold = registers[MPR121.thresholds + 2 * e]!;
      if (MPR121_UNTOUCHED - filtered(e) > threshold) bits |= 1 << e;
    }
    return bits;
  };

  /** The register at `address` as a read sees it now. */
  const read = (address: number): number => {
    const a = address & 0xff;
    if (a === MPR121.touchStatus) return measure() & 0xff;
    if (a === MPR121.touchStatus + 1) return (measure() >> 8) & 0x0f;
    if (a >= MPR121.filtered && a < MPR121.filtered + 2 * MPR121_ELECTRODES) {
      const value = filtered((a - MPR121.filtered) >> 1);
      return (a - MPR121.filtered) % 2 === 0 ? value & 0xff : (value >> 8) & 0x03;
    }
    if (a >= MPR121.baseline && a < MPR121.baseline + MPR121_ELECTRODES)
      return a - MPR121.baseline < enabled() ? MPR121_UNTOUCHED >> 2 : 0;
    return registers[a]!;
  };

  if (element && bus) {
    const sda = element.inputs.sda?.node;
    const scl = element.inputs.scl?.node;
    if (sda !== undefined && scl !== undefined) {
      bus.addDevice({
        block: element.id,
        component: element.component ?? element.id,
        sda,
        scl,
        gnd: element.gnd,
        address: () => params.address ?? 0x5a,
        write(bytes) {
          if (bytes.length === 0) return;
          pointer = bytes[0]! & 0xff;
          for (const b of bytes.slice(1)) {
            if (pointer === MPR121.softReset) {
              if ((b & 0xff) === 0x63) reset();
            } else if (pointer > MPR121.baseline + MPR121_ELECTRODES - 1) {
              // The measurements (0x00–0x2A) are read-only.
              registers[pointer] = b & 0xff;
            }
            pointer = (pointer + 1) & 0xff;
          }
        },
        read(count) {
          const out: number[] = [];
          if (pointer <= MPR121.touchStatus + 1) statusRead = true;
          for (let i = 0; i < count; i++) {
            out.push(read(pointer));
            pointer = (pointer + 1) & 0xff;
          }
          return out;
        },
      });
    }
  }

  /** Asserts IRQ when the touch status changes; releases it once the status was read. */
  const refresh = (ctx: LogicContext) => {
    const now = measure();
    if (statusRead) {
      statusRead = false;
      if (irq) {
        irq = false;
        ctx.drive('irq', true);
      }
    }
    if (now !== status) {
      status = now;
      if (!irq) {
        irq = true;
        ctx.drive('irq', false);
      }
    }
  };

  return {
    update(ctx, cause) {
      // The engine changes this object in place when a Stimulus moves.
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        reset();
        status = 0;
        irq = false;
        statusRead = false;
        ctx.drive('irq', true);
        return;
      }
      refresh(ctx);
    },
    report: () => ({ touched: measure(), running: enabled() > 0, irq }),
  };
}
