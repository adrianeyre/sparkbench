import type { LogicContext, LogicCause, LogicModel } from './logic';

/**
 * The motor shield's latch (#280): a 74HC595-style serial-in, parallel-out
 * shift register. SER is shifted in on each rising edge of SRCLK (QA first
 * becomes QB…), and the shifted byte is copied to the outputs on a rising
 * edge of RCLK. OE high lets the outputs float; SRCLR low clears the shift
 * register. QH' is the shift register's last stage, for chaining.
 */
export const LATCH_OUTPUTS = ['qa', 'qb', 'qc', 'qd', 'qe', 'qf', 'qg', 'qh'] as const;

export function shieldLatch(): LogicModel {
  let shift = 0;
  let latch = 0;
  const rising = (ctx: LogicContext, input: string) =>
    ctx.inputs[input] === true && ctx.previous[input] === false;
  const drive = (ctx: LogicContext) => {
    const enabled = !(ctx.inputs.oe ?? false);
    LATCH_OUTPUTS.forEach((q, i) => {
      if (enabled) ctx.drive(q, ((latch >> i) & 1) === 1);
      else ctx.release(q);
    });
    ctx.drive('qhs', ((shift >> 7) & 1) === 1);
  };
  return {
    update(ctx: LogicContext, cause: LogicCause) {
      if (cause.type === 'power') {
        shift = 0;
        latch = 0;
        drive(ctx);
        return;
      }
      if (cause.type !== 'inputs') return;
      if (!(ctx.inputs.srclr ?? true)) shift = 0;
      else if (rising(ctx, 'srclk')) shift = ((shift << 1) | (ctx.inputs.ser ? 1 : 0)) & 0xff;
      if (rising(ctx, 'rclk')) latch = shift;
      drive(ctx);
    },
    report: () => ({ latch }),
  };
}
