import type { LogicContext, LogicModel } from './logic';

/**
 * The electronics inside household switches that switch themselves (#194):
 * a timed push switch, a PIR switch and a phase-cut dimmer. Each drives an
 * open-drain output that joins the switch's live terminals while it is low,
 * so 'low' means the lamp is on.
 */

const on = (ctx: LogicContext) => ctx.set('q', 'low');
const off = (ctx: LogicContext) => ctx.set('q', 'float');
const pressed = (value: unknown) => value === true || (typeof value === 'number' && value !== 0);

/** A press keeps the lamp on for `time` seconds of simulated time; pressing again restarts it. */
export function timerSwitch(): LogicModel {
  let lit = false;
  let until = -Infinity;
  let held = false;
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        if (lit) on(ctx);
        else off(ctx);
        return;
      }
      if (cause.type === 'stimulus' && cause.name === 'pressed') {
        const down = pressed(ctx.stimuli.pressed);
        if (down && !held) {
          until = ctx.time + Math.max(0, ctx.params.time ?? 30);
          lit = true;
          on(ctx);
          ctx.wake(until, 'off');
        }
        held = down;
        return;
      }
      if (cause.type === 'wake' && cause.tag === 'off' && lit && ctx.time >= until - 1e-9) {
        lit = false;
        off(ctx);
      }
    },
    report: (time) => ({ on: lit, remaining: lit ? Math.max(0, until - time) : 0 }),
  };
}

/** On while it sees motion; off once it has seen none for `holdTime` seconds. */
export function pirSwitch(): LogicModel {
  let lit = false;
  let offAt = Infinity;
  return {
    update(ctx, cause) {
      const motion = pressed(ctx.stimuli.motion);
      if (cause.type === 'power' || (cause.type === 'stimulus' && cause.name === 'motion')) {
        if (motion) {
          lit = true;
          offAt = Infinity;
          on(ctx);
        } else if (lit) {
          offAt = ctx.time + Math.max(0, ctx.params.holdTime ?? 10);
          ctx.wake(offAt, 'off');
        } else off(ctx);
        return;
      }
      if (
        cause.type === 'wake' &&
        cause.tag === 'off' &&
        lit &&
        !motion &&
        ctx.time >= offAt - 1e-9
      ) {
        lit = false;
        off(ctx);
      }
    },
    report: () => ({ on: lit, motion: offAt === Infinity && lit }),
  };
}

/** Half a mains cycle at 50 Hz (s): the dimmer's guess until it has timed two zero crossings. */
const FIRST_GUESS = 0.01;

/**
 * A leading-edge dimmer. It times the mains from zero crossings it sees while
 * it is off (the full mains is across it then), and in each half-cycle waits
 * (1 − level) of the half-cycle before switching on until the next crossing.
 * It stays off for its first two crossings, to learn the half-cycle.
 */
export function dimmer(): LogicModel {
  let half = FIRST_GUESS;
  /** Time of the last zero crossing, seen or timed. */
  let crossing = -Infinity;
  /** The last crossing actually seen on the input, while off. */
  let seen = -Infinity;
  let learnt = false;
  let conducting = false;
  /** Tags wakes so a reschedule cancels the old ones. */
  let generation = 0;

  const level = (ctx: LogicContext) => Math.min(1, Math.max(0, (ctx.params.level ?? 50) / 100));

  const schedule = (ctx: LogicContext) => {
    generation += 1;
    const l = level(ctx);
    if (l <= 0.01) return;
    if (l >= 0.99) {
      conducting = true;
      on(ctx);
      return;
    }
    ctx.wake(Math.max(ctx.time, crossing + (1 - l) * half), `on:${generation}`);
  };

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        off(ctx);
        return;
      }
      if (cause.type === 'params') {
        // A new knob position counts from the next zero crossing it sees.
        generation += 1;
        if (conducting) {
          conducting = false;
          off(ctx);
        }
        return;
      }
      if (cause.type === 'inputs' && ctx.inputs.mains !== ctx.previous.mains) {
        // Full brightness keeps the switch closed, so it times the mains from the clock alone.
        if (conducting) return;
        const t = ctx.time;
        if (t - crossing < 0.3 * half) return; // The crossing just timed, seen late.
        const gap = t - seen;
        if (gap > 0.004 && gap < 0.0125) {
          half = gap;
          learnt = true;
        }
        seen = t;
        crossing = t;
        if (learnt) schedule(ctx);
        return;
      }
      if (cause.type === 'wake') {
        const [what, g] = cause.tag.split(':');
        if (Number(g) !== generation) return;
        if (what === 'on') {
          conducting = true;
          on(ctx);
          ctx.wake(crossing + half, `off:${generation}`);
        } else if (what === 'off') {
          conducting = false;
          off(ctx);
          crossing += half;
          schedule(ctx);
        }
      }
    },
    report: () => ({ on: conducting }),
  };
}
