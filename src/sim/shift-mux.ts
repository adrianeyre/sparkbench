import type { LogicContext, LogicModel } from './logic';

/**
 * The digital side of the shift registers and multiplexers (#245,
 * ADR-0104). Each reacts to real edges on its Pins, so anything that makes
 * them (a board's `digitalWrite` or `shiftOut`, a button, a 555) drives it:
 *
 * - **74HC595**: a rising SRCLK shifts SER into QA's stage and every stage on
 *   by one (QH' shows the last stage, for the next chip in a chain); a rising
 *   RCLK copies the register to the output latches. SRCLR̄ low clears the
 *   register at once; OĒ high lets the outputs float. When both clocks rise
 *   together the latches take the register as it was before the shift, as on
 *   the datasheet ("the storage register is one clock behind").
 * - **74HC165**: while SH/LD̄ is low the register follows A–H; with it high,
 *   each rising edge of CLK (CLK and CLK INH are ORed) shifts every stage on
 *   towards H, SER filling A. QH and Q̄H show H.
 * - **Analog multiplexer**: the address picks one channel and the decoder
 *   turns its switch on, all off while inhibited.
 */

const rising = (ctx: LogicContext, input: string) =>
  ctx.inputs[input] === true && ctx.previous[input] === false;

/** Bits a register holds. */
const BITS = 8;
const MASK = (1 << BITS) - 1;

/** One 74HC595. Outputs `q0` (QA) … `q7` (QH) and `qh2` (QH'). */
export function shiftRegister595(): LogicModel {
  let register = 0;
  let latch = 0;
  let enabled: boolean | null = null;
  let shown = -1;
  const drive = (ctx: LogicContext, force: boolean) => {
    const oe = !(ctx.inputs.oe ?? false);
    if (!force && oe === enabled && latch === shown) return;
    for (let bit = 0; bit < BITS; bit += 1) {
      if (oe) ctx.drive(`q${bit}`, ((latch >> bit) & 1) === 1);
      else ctx.set(`q${bit}`, 'float');
    }
    enabled = oe;
    shown = latch;
  };
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        register = 0;
        latch = 0;
        ctx.drive('qh2', false);
        drive(ctx, true);
        return;
      }
      if (cause.type !== 'inputs') return;
      const before = register;
      if (!(ctx.inputs.srclr ?? true)) register = 0;
      else if (rising(ctx, 'srclk')) register = ((register << 1) | (ctx.inputs.ser ? 1 : 0)) & MASK;
      if (rising(ctx, 'rclk')) latch = before;
      if (register !== before) ctx.drive('qh2', ((register >> 7) & 1) === 1);
      drive(ctx, false);
    },
    report: () => ({ register, latch }),
  };
}

/** One 74HC165. Inputs `d0` (A) … `d7` (H); outputs `qh` and `qhn`. */
export function shiftRegister165(): LogicModel {
  let register = 0;
  let shownH: boolean | null = null;
  const parallel = (ctx: LogicContext) => {
    let value = 0;
    for (let bit = 0; bit < BITS; bit += 1) if (ctx.inputs[`d${bit}`]) value |= 1 << bit;
    return value;
  };
  const show = (ctx: LogicContext, force = false) => {
    const h = ((register >> 7) & 1) === 1;
    if (!force && h === shownH) return;
    ctx.drive('qh', h);
    ctx.drive('qhn', !h);
    shownH = h;
  };
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        register = ctx.inputs.load ? 0 : parallel(ctx);
        show(ctx, true);
        return;
      }
      if (cause.type !== 'inputs') return;
      if (!(ctx.inputs.load ?? true)) {
        register = parallel(ctx);
      } else {
        const clock = (ctx.inputs.clk ?? false) || (ctx.inputs.inh ?? false);
        const before = (ctx.previous.clk ?? false) || (ctx.previous.inh ?? false);
        if (clock && !before) register = ((register << 1) | (ctx.inputs.ser ? 1 : 0)) & MASK;
      }
      show(ctx);
    },
    report: () => ({ register }),
  };
}

/**
 * An analog multiplexer's decoder: with `params.channels` switches,
 * addressed by `s0`… (s0 the least significant). `en` is the CD4051's INH or
 * the 74HC4067's EN̄: either way, high turns every switch off.
 */
export function analogMux(params: Readonly<Record<string, number>>): LogicModel {
  const channels = params.channels ?? 8;
  const bits = Math.round(Math.log2(channels));
  let on = -1;
  return {
    update(ctx, cause) {
      if (cause.type !== 'power' && cause.type !== 'inputs') return;
      const enabled = !(ctx.inputs.en ?? false);
      let address = 0;
      for (let bit = 0; bit < bits; bit += 1) if (ctx.inputs[`s${bit}`]) address |= 1 << bit;
      const next = enabled ? address : -1;
      if (cause.type !== 'power' && next === on) return;
      for (let i = 0; i < channels; i += 1) if (i !== next) ctx.drive(`on${i}`, false);
      if (next >= 0) ctx.drive(`on${next}`, true);
      on = next;
    },
    report: () => ({ channel: on }),
  };
}
