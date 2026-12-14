import type { LogicContext, LogicModel } from './logic';

/**
 * Behavioural models of the logic chips (#275, ADR-0014): CD4000 counters
 * and display decoders, and 74HC decoders, counters, multiplexers, bus
 * chips, an adder and a comparator. Each reads its comparator inputs and
 * asks for output changes; the engine adds the chip's propagation delay.
 */

const rising = (ctx: LogicContext, input: string) =>
  ctx.inputs[input] === true && ctx.previous[input] === false;
const falling = (ctx: LogicContext, input: string) =>
  ctx.inputs[input] === false && ctx.previous[input] === true;
const on = (ctx: LogicContext, input: string) => ctx.inputs[input] ?? false;

/** A number from inputs `<prefix>0`, `<prefix>1`… (bit 0 first). */
function word(ctx: LogicContext, prefix: string, bits: number): number {
  let n = 0;
  for (let bit = 0; bit < bits; bit += 1) if (on(ctx, `${prefix}${bit}`)) n |= 1 << bit;
  return n;
}

/** Segments a–g lit for each digit 0–9, with the tails on 6 (a) and 9 (d). */
export const SEGMENTS_WITH_TAILS: readonly string[] = [
  'abcdef',
  'bc',
  'abdeg',
  'abcdg',
  'bcfg',
  'acdfg',
  'acdefg',
  'abc',
  'abcdefg',
  'abcdfg',
];

/** The CD4511's digits: 6 without its top bar (a) and 9 without its bottom bar (d). */
export const SEGMENTS_WITHOUT_TAILS: readonly string[] = SEGMENTS_WITH_TAILS.map((s, digit) =>
  digit === 6 ? s.replace('a', '') : digit === 9 ? s.replace('d', '') : s,
);

const SEGMENT_NAMES = ['a', 'b', 'c', 'd', 'e', 'f', 'g'] as const;

/** Drives segment outputs a–g for a pattern ('' is blank). */
function driveSegments(ctx: LogicContext, lit: string): void {
  for (const s of SEGMENT_NAMES) ctx.drive(s, lit.includes(s));
}

/**
 * Whether a CD4000 counter counts now: on the clock's rising edge with Clock
 * Inhibit low, or on Clock Inhibit's falling edge with the clock high.
 */
const decadeEdge = (ctx: LogicContext) =>
  (rising(ctx, 'clk') && !on(ctx, 'inh')) || (falling(ctx, 'inh') && on(ctx, 'clk'));

/**
 * CD4017: a decade counter. One of Q0–Q9 is high; each counting edge moves
 * it on one. Reset high returns to Q0. Carry Out is high for counts 0 to 4
 * and rises as the count wraps from 9 to 0, to clock the next decade.
 */
export function decadeCounter(): LogicModel {
  let count = 0;
  const driveAll = (ctx: LogicContext) => {
    for (let q = 0; q < 10; q += 1) ctx.drive(`q${q}`, q === count);
    ctx.drive('co', count < 5);
  };
  return {
    update(ctx, cause) {
      if (on(ctx, 'rst')) {
        count = 0;
        driveAll(ctx);
        return;
      }
      if (cause.type === 'power' || (cause.type === 'inputs' && falling(ctx, 'rst'))) {
        driveAll(ctx);
        return;
      }
      if (cause.type !== 'inputs' || !decadeEdge(ctx)) return;
      count = (count + 1) % 10;
      driveAll(ctx);
    },
    report: () => ({ count }),
  };
}

/**
 * CD4040 and CD4060: a ripple counter of `bits` stages counting on the
 * clock's falling edge, cleared while MR is high. Output `q<n>` is stage n,
 * which toggles every 2ⁿ⁻¹ clocks (Q1 halves the clock). Each stage toggles
 * the next one `stageDelay` later.
 */
export function rippleCounter(params: Readonly<Record<string, number>>): LogicModel {
  const bits = params.bits ?? 12;
  const modulus = 2 ** bits;
  let count = 0;
  const driveAll = (ctx: LogicContext) => {
    for (let n = 1; n <= bits; n += 1)
      ctx.drive(`q${n}`, Math.floor(count / 2 ** (n - 1)) % 2 === 1);
  };
  return {
    update(ctx, cause) {
      if (on(ctx, 'mr')) {
        if (count !== 0 || cause.type === 'power' || rising(ctx, 'mr')) {
          count = 0;
          driveAll(ctx);
        }
        return;
      }
      if (cause.type === 'power') {
        driveAll(ctx);
        return;
      }
      if (cause.type !== 'inputs' || !falling(ctx, 'clk')) return;
      const next = (count + 1) % modulus;
      for (let n = 1; n <= bits; n += 1) {
        const before = Math.floor(count / 2 ** (n - 1)) % 2;
        const after = Math.floor(next / 2 ** (n - 1)) % 2;
        if (before === after) break;
        ctx.drive(`q${n}`, after === 1, (n - 1) * (ctx.params.stageDelay ?? 0));
      }
      count = next;
    },
    report: () => ({ count }),
  };
}

/**
 * CD4026: a decade counter (as the CD4017 counts) driving a common-cathode
 * 7-segment display. Display Enable In low blanks the gated segments;
 * Display Enable Out follows it, and the ungated c segment ignores it.
 */
export function decadeDisplayCounter(): LogicModel {
  let count = 0;
  const driveAll = (ctx: LogicContext) => {
    const lit = SEGMENTS_WITH_TAILS[count]!;
    const enabled = on(ctx, 'dei');
    driveSegments(ctx, enabled ? lit : '');
    ctx.drive('cu', lit.includes('c'));
    ctx.drive('deo', enabled);
    ctx.drive('co', count < 5);
  };
  return {
    update(ctx, cause) {
      if (on(ctx, 'rst')) count = 0;
      else if (cause.type === 'inputs' && decadeEdge(ctx)) count = (count + 1) % 10;
      else if (cause.type !== 'power' && cause.type !== 'inputs') return;
      driveAll(ctx);
    },
    report: () => ({ count }),
  };
}

/**
 * CD4511 and 74HC4511: a BCD to 7-segment latch/decoder. Lamp Test low
 * lights every segment; Blanking low turns them all off. While LE is low the
 * latch follows D0–D3; LE high holds the last number. Codes above 9 are blank.
 * `tails` (the 74HC4511) draws 6 and 9 with their tails.
 */
export function bcdDecoder(params: Readonly<Record<string, number>>): LogicModel {
  const digits = (params.tails ?? 0) > 0 ? SEGMENTS_WITH_TAILS : SEGMENTS_WITHOUT_TAILS;
  let latched = 0;
  return {
    update(ctx, cause) {
      if (cause.type !== 'power' && cause.type !== 'inputs') return;
      if (!on(ctx, 'le')) latched = word(ctx, 'd', 4);
      if (!on(ctx, 'lt')) driveSegments(ctx, 'abcdefg');
      else if (!on(ctx, 'bi')) driveSegments(ctx, '');
      else driveSegments(ctx, digits[latched] ?? '');
    },
    report: () => ({ value: latched }),
  };
}

/**
 * 74HC138: a 3-to-8 decoder. With Ē1 and Ē2 low and E3 high, the output
 * numbered by A0–A2 goes low; every other output (all of them, when not
 * enabled) is high.
 */
export function decoder3to8(): LogicModel {
  return {
    update(ctx) {
      const enabled = !on(ctx, 'e1') && !on(ctx, 'e2') && on(ctx, 'e3');
      const address = word(ctx, 'a', 3);
      for (let y = 0; y < 8; y += 1) ctx.drive(`y${y}`, !(enabled && y === address));
    },
  };
}

/**
 * 74HC161: a synchronous 4-bit counter. MR̄ low clears it at once. On a
 * rising clock edge, PĒ low loads D0–D3; otherwise it counts if CEP and CET
 * are both high. TC is high while the count is 15 and CET is high.
 */
export function presetCounter(): LogicModel {
  let count = 0;
  return {
    update(ctx, cause) {
      if (cause.type !== 'power' && cause.type !== 'inputs') return;
      if (!on(ctx, 'mr')) count = 0;
      else if (cause.type === 'inputs' && rising(ctx, 'clk')) {
        if (!on(ctx, 'pe')) count = word(ctx, 'd', 4);
        else if (on(ctx, 'cep') && on(ctx, 'cet')) count = (count + 1) % 16;
      }
      for (let bit = 0; bit < 4; bit += 1) ctx.drive(`q${bit}`, ((count >> bit) & 1) === 1);
      ctx.drive('tc', count === 15 && on(ctx, 'cet'));
    },
    report: () => ({ count }),
  };
}

/**
 * 74HC157: four 2-to-1 multiplexers. With Ē low, each Y follows its I0 input
 * (`a`) while S is low and its I1 input (`b`) while S is high; Ē high holds
 * every Y low.
 */
export function mux2(): LogicModel {
  return {
    update(ctx) {
      const enabled = !on(ctx, 'e');
      const select = on(ctx, 's');
      for (let n = 1; n <= 4; n += 1)
        ctx.drive(`y${n}`, enabled && on(ctx, select ? `b${n}` : `a${n}`));
    },
  };
}

/**
 * 74HC245: an octal bus transceiver. OE̅ low and DIR high: B0–B7 copy
 * A0–A7. OE̅ low and DIR low: A copies B. OE̅ high: both sides float. The
 * side being read is always let go first, so the two never fight.
 */
export function busTransceiver(): LogicModel {
  return {
    update(ctx) {
      const enabled = !on(ctx, 'oe');
      const aToB = on(ctx, 'dir');
      for (let i = 0; i < 8; i += 1) {
        const from = aToB ? `a${i}` : `b${i}`;
        const to = aToB ? `b${i}` : `a${i}`;
        ctx.release(from);
        if (enabled) ctx.drive(to, on(ctx, from));
        else ctx.release(to);
      }
    },
  };
}

/**
 * 74HC573: eight transparent latches. While LE is high each Q follows its D;
 * when LE falls the Qs hold. OE̅ high lets the outputs float (the latches
 * still work behind them).
 */
export function octalLatch(): LogicModel {
  let latched = 0;
  return {
    update(ctx, cause) {
      if (cause.type !== 'power' && cause.type !== 'inputs') return;
      if (on(ctx, 'le')) latched = word(ctx, 'd', 8);
      const enabled = !on(ctx, 'oe');
      for (let i = 0; i < 8; i += 1) {
        if (enabled) ctx.drive(`q${i}`, ((latched >> i) & 1) === 1);
        else ctx.release(`q${i}`);
      }
    },
    report: () => ({ value: latched }),
  };
}

/** 74HC283: S0–S3 and COUT are A0–A3 + B0–B3 + CIN, in binary. */
export function adder4(): LogicModel {
  return {
    update(ctx) {
      const sum = word(ctx, 'a', 4) + word(ctx, 'b', 4) + (on(ctx, 'cin') ? 1 : 0);
      for (let bit = 0; bit < 4; bit += 1) ctx.drive(`s${bit}`, ((sum >> bit) & 1) === 1);
      ctx.drive('cout', sum > 15);
    },
  };
}

/**
 * 74HC85: compares A0–A3 with B0–B3. When they differ, A > B or A < B is high.
 * When equal, the cascade inputs decide, as in the datasheet's table: I(A=B)
 * high gives A = B; otherwise the outputs copy I(A>B) and I(A<B), except that
 * both low gives both high, and both high gives both low.
 */
export function magnitudeComparator(): LogicModel {
  return {
    update(ctx) {
      const a = word(ctx, 'a', 4);
      const b = word(ctx, 'b', 4);
      let gt = a > b;
      let lt = a < b;
      let eq = false;
      if (a === b) {
        const igt = on(ctx, 'igt');
        const ilt = on(ctx, 'ilt');
        if (on(ctx, 'ieq')) eq = true;
        else if (igt === ilt) {
          gt = !igt;
          lt = !igt;
        } else {
          gt = igt;
          lt = ilt;
        }
      }
      ctx.drive('gt', gt);
      ctx.drive('eq', eq);
      ctx.drive('lt', lt);
    },
  };
}
