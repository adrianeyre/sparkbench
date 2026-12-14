import { describe, expect, it } from 'vitest';
import type { HostCall } from './compiler';
import type { HostArg, SliceEnd } from './machine';
import { compileProgram } from './compiler';
import { Machine } from './machine';
import { compile, FakeHost } from './testing';

/**
 * Pin interrupts in the C machine (#225, ADR-0087): a handler runs at the
 * time it is asked for, between statements of the main code, to completion,
 * and the main code then carries on (its `delay` still ending when it was due).
 */

/** A host that keeps `attachInterrupt`'s handlers, so a test can raise them. */
class IrqHost extends FakeHost {
  readonly handlers = new Map<number, number>();
  call(call: HostCall, args: readonly HostArg[]): number | void {
    const [n, fn] = args as number[];
    if (call.name === 'attachInterrupt') this.handlers.set(n!, fn!);
    else if (call.name === 'detachInterrupt') this.handlers.delete(n!);
    else if (call.name === 'digitalPinToInterrupt') return n! - 2;
  }
}

/** The program on a machine, with a driver that runs it in slices as the board does. */
function setUp(source: string) {
  const host = new IrqHost();
  const machine = new Machine(compile(source), host);
  let resumeAt = 0;
  const ends: SliceEnd[] = [];
  const step = (now: number) => {
    const end = machine.run(now);
    ends.push(end);
    if (end.type === 'error') throw new Error(end.error.message);
    resumeAt = end.resumeAt;
    return end;
  };
  /** Runs the program's own slices up to `time` (not past it). */
  const until = (time: number) => {
    while (resumeAt <= time) step(resumeAt);
  };
  /** An edge at `time`: the program runs to there, then the handler for interrupt `n`. */
  const edge = (time: number, n = 0) => {
    until(time);
    const fn = host.handlers.get(n);
    if (fn === undefined) return null;
    machine.interrupt(`int${n}`, fn);
    return step(time);
  };
  return { host, machine, ends, step, until, edge };
}

const printed = (host: FakeHost) => host.serial.trim().split('\r\n');

describe('C pin interrupts (#225)', () => {
  it('runs the handler at the instant of an edge during delay(), and the delay still ends on time', () => {
    const run = setUp(`
volatile unsigned long at = 0;
volatile int count = 0;
void onEdge() {
  at = micros();
  count++;
}
void setup() {
  attachInterrupt(digitalPinToInterrupt(2), onEdge, RISING);
}
void loop() {
  delay(100);
  Serial.println(count);
  Serial.println(at);
}
`);
    run.until(0.05);
    const end = run.edge(0.05);
    // The main code is still in its delay: the slice ends where the delay does.
    expect(end).toMatchObject({ type: 'delay' });
    expect(end && 'resumeAt' in end && end.resumeAt).toBeCloseTo(0.1, 4);
    expect(run.host.serial).toBe('');
    run.until(0.1001);
    // 'at' is the handler's own clock: the edge, plus its first statement's microsecond.
    const [count, at] = printed(run.host).map(Number);
    expect(count).toBe(1);
    expect(at! - 50_000).toBeGreaterThanOrEqual(0);
    expect(at! - 50_000).toBeLessThanOrEqual(2);
  });

  it('a handler may call the program’s functions, and those may call more', () => {
    const check = setUp(`
int total = 0;
int twice(int x) { return x * 2; }
void add(int x) { total += twice(x); }
void onEdge() { add(3); add(4); }
void setup() { attachInterrupt(0, onEdge, CHANGE); }
void loop() { delay(10); Serial.println(total); }
`);
    check.edge(0.005);
    check.edge(0.015);
    check.until(0.03);
    expect(printed(check.host)).toEqual(['14', '28']);
  });

  it('an edge during a function called from loop() suspends it between statements and resumes it intact', () => {
    const run = setUp(`
volatile int hits = 0;
void onEdge() { hits++; }
long work(int n) {
  long sum = 0;
  for (int i = 1; i <= n; i++) sum += i;
  return sum;
}
void setup() { attachInterrupt(0, onEdge, FALLING); }
void loop() {
  Serial.println(work(2000));
  Serial.println(hits);
  delay(50);
}
`);
    // work(2000) takes several 1000-instruction slices: edges land in the middle of it.
    run.until(0.0012);
    run.edge(0.0013);
    run.edge(0.0025);
    run.until(0.04);
    const [sum, hits] = printed(run.host);
    expect(sum).toBe('2001000');
    expect(hits).toBe('2');
  });

  it('a handler runs after the statements a busy slice already ran, not before them', () => {
    const run = setUp(`
volatile unsigned long at = 0;
void onEdge() { at = micros(); }
void setup() { attachInterrupt(0, onEdge, RISING); }
void loop() { }
`);
    run.until(0.002);
    const before = run.machine.time;
    // The busy loop's clock is ahead of the edge: the handler starts where it has got to.
    run.edge(0.0021);
    expect(run.machine.time).toBeGreaterThanOrEqual(Math.max(before, 0.0021));
  });

  it('two edges close together run the handler twice, one after the other, never nested', () => {
    const run = setUp(`
volatile int depth = 0;
volatile int deepest = 0;
volatile int count = 0;
void onEdge() {
  depth++;
  if (depth > deepest) deepest = depth;
  for (int i = 0; i < 1500; i++) {}
  count++;
  depth--;
}
void setup() { attachInterrupt(0, onEdge, RISING); }
void loop() { delay(20); Serial.println(count); Serial.println(deepest); }
`);
    run.until(0.005);
    // The handler takes about 3 ms (three slices): the second edge comes while it runs.
    run.edge(0.005);
    run.machine.interrupt('int0', run.host.handlers.get(0)!);
    expect(run.machine.interruptPending).toBe(false);
    // The same source raised again while still waiting is one request, as a chip's flag is.
    run.machine.interrupt('int0', run.host.handlers.get(0)!);
    run.until(0.0205);
    expect(printed(run.host)).toEqual(['2', '1']);
  });

  it('detachInterrupt stops the handler, and drops one still waiting', () => {
    const run = setUp(`
volatile int count = 0;
void onEdge() { count++; }
void setup() { attachInterrupt(0, onEdge, RISING); }
void loop() {
  delay(10);
  detachInterrupt(0);
  Serial.println(count);
}
`);
    run.edge(0.002);
    run.until(0.011);
    expect(run.edge(0.012)).toBeNull();
    run.until(0.025);
    expect(printed(run.host)).toEqual(['1', '1']);
    run.machine.interrupt('int0', 1);
    run.machine.cancelInterrupt('int0');
    expect(run.machine.interruptPending).toBe(false);
  });

  it('noInterrupts() holds a handler back until interrupts()', () => {
    const run = setUp(`
volatile int count = 0;
int seen = -1;
void onEdge() { count++; }
void setup() { attachInterrupt(0, onEdge, RISING); }
void loop() {
  noInterrupts();
  delay(10);
  seen = count;
  interrupts();
  delay(10);
  Serial.println(seen);
  Serial.println(count);
  delay(100);
}
`);
    run.until(0.004);
    run.machine.interrupt('int0', run.host.handlers.get(0)!);
    // Interrupts are off: nothing to run yet.
    expect(run.machine.interruptPending).toBe(false);
    run.until(0.025);
    expect(printed(run.host)).toEqual(['0', '1']);
  });

  it('checks attachInterrupt’s handler is a void function with no arguments', () => {
    const bad = (handler: string, extra = '') =>
      compileProgram(
        `${extra}\nvoid setup() { attachInterrupt(0, ${handler}, RISING); }\nvoid loop() {}\n`,
      );
    expect(bad('f', 'int f() { return 1; }')).toMatchObject({
      ok: false,
      errors: [{ code: 'typeMismatch', data: { expected: 'void ()', found: 'int ()' } }],
    });
    expect(bad('g', 'void g(int x) {}')).toMatchObject({
      ok: false,
      errors: [{ code: 'typeMismatch', data: { found: 'void (int)' } }],
    });
    expect(bad('x', 'int x = 0;')).toMatchObject({
      ok: false,
      errors: [{ code: 'notAFunction' }],
    });
    expect(bad('nothing')).toMatchObject({ ok: false, errors: [{ code: 'unknownName' }] });
    expect(bad('h', 'void h();')).toMatchObject({
      ok: false,
      errors: [{ code: 'missingFunction' }],
    });
    expect(bad('h', 'void h() {}').ok).toBe(true);
  });
});
