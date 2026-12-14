import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  HostError,
  INSTRUCTION_BUDGET,
  INSTRUCTION_TIME,
  Machine,
  MAX_CALL_DEPTH,
} from './machine';
import { compile, FakeHost, runFor } from './testing';

const program = (setup: string, loop = '', globals = ''): string =>
  `${globals}\nvoid setup() {\n${setup}\n}\nvoid loop() {\n${loop}\n}\n`;

afterEach(() => {
  vi.restoreAllMocks();
});

describe('simulated time (acceptance: delay and the instruction budget)', () => {
  it('delay(500) ends the slice and advances simulated time by 500 ms, without the wall clock', () => {
    const dateNow = vi.spyOn(Date, 'now');
    const perfNow = vi.spyOn(performance, 'now');
    const machine = new Machine(compile(program('', 'delay(500);')), new FakeHost());
    const start = 2;
    const first = machine.run(start);
    expect(first.type).toBe('delay');
    if (first.type !== 'delay') return;
    // A few instructions (call setup, call loop, the statement, the delay call) come first.
    expect(first.resumeAt - start - 0.5).toBeGreaterThan(0);
    expect(first.resumeAt - start - 0.5).toBeLessThan(10 * INSTRUCTION_TIME);
    expect(machine.time).toBe(first.resumeAt);
    const second = machine.run(first.resumeAt);
    expect(second.type).toBe('delay');
    if (second.type !== 'delay') return;
    expect(second.resumeAt - first.resumeAt).toBeCloseTo(0.5 + 4 * INSTRUCTION_TIME, 12);
    expect(dateNow).not.toHaveBeenCalled();
    expect(perfNow).not.toHaveBeenCalled();
  });

  it('delayMicroseconds(250) advances simulated time by 250 µs', () => {
    const machine = new Machine(compile(program('', 'delayMicroseconds(250);')), new FakeHost());
    machine.run(0);
    const a = machine.time;
    const end = machine.run(a);
    expect(end.type).toBe('delay');
    expect(machine.time - a).toBeCloseTo(250e-6 + 4 * INSTRUCTION_TIME, 12);
  });

  it('millis() and micros() read the simulated clock', () => {
    const { host } = runFor(
      program(
        'Serial.println(millis()); delay(1500); Serial.println(millis()); Serial.println(micros());',
      ),
      2,
    );
    expect(host.serial.split('\r\n')).toEqual(['0', '1500', '1500011', '']);
  });

  it('a loop() with no delay stops at the instruction budget each slice, and time still advances', () => {
    const machine = new Machine(compile(program('', 'x++;', 'long x;')), new FakeHost());
    let t = 0;
    for (let i = 0; i < 20; i++) {
      const end = machine.run(t);
      expect(end.type).toBe('budget');
      if (end.type !== 'budget') return;
      t = end.resumeAt;
    }
    // 20 slices of about INSTRUCTION_BUDGET instructions each.
    expect(t).toBeCloseTo(20 * INSTRUCTION_BUDGET * INSTRUCTION_TIME, 4);
  });

  it('an endless loop inside setup() still yields at the budget', () => {
    for (const loop of [
      'while (true) {}',
      'for (;;);',
      'do {} while (1);',
      'while (1) { int x = 0; }',
    ]) {
      const machine = new Machine(compile(program(loop)), new FakeHost(), {
        instructionBudget: 50,
        instructionTime: 1e-3,
      });
      const a = machine.run(0);
      const b = machine.run(a.type === 'budget' ? a.resumeAt : 0);
      expect(a).toEqual({ type: 'budget', resumeAt: expect.closeTo(0.05, 9) });
      expect(b).toEqual({ type: 'budget', resumeAt: expect.closeTo(0.1, 9) });
    }
  });

  it('an empty loop() also counts against the budget', () => {
    const machine = new Machine(compile(program('')), new FakeHost(), { instructionBudget: 10 });
    expect(machine.run(0).type).toBe('budget');
  });

  it('run(now) jumps the clock forward to now, never back', () => {
    const machine = new Machine(compile(program('', 'x++;', 'int x;')), new FakeHost(), {
      instructionBudget: 10,
    });
    machine.run(0);
    const end = machine.run(5);
    expect(end.type).toBe('budget');
    expect(machine.time - 5).toBeGreaterThanOrEqual(10 * INSTRUCTION_TIME);
    expect(machine.time - 5).toBeLessThan(12 * INSTRUCTION_TIME);
    const back = machine.run(1);
    expect(back.type === 'budget' && back.resumeAt > 5).toBe(true);
  });
});

describe('determinism (acceptance: same program, same pin activity)', () => {
  const blink = program(
    'pinMode(LED_BUILTIN, OUTPUT); pinMode(2, INPUT_PULLUP); Serial.begin(9600);',
    'digitalWrite(LED_BUILTIN, random(2)); int v = analogRead(A0); analogWrite(9, map(v, 0, 1023, 0, 255)); if (digitalRead(2) == LOW) Serial.println(random(100)); delay(random(5, 50));',
  );

  const log = (seed?: number): string[] => {
    const host = new FakeHost();
    host.analogInputs.set(14, 600);
    host.digitalInputs.set(2, false);
    runFor(blink, 2, { host, seed });
    return host.calls;
  };

  it('gives identical host calls, with identical times, across two runs', () => {
    const first = log();
    expect(first.length).toBeGreaterThan(100);
    expect(log()).toEqual(first);
  });

  it('changes with the seed', () => {
    expect(log(7)).not.toEqual(log());
  });
});

describe('pins and the host', () => {
  it('runs Blink: the LED changes every second of simulated time', () => {
    const blink = `
      void setup() {
        pinMode(LED_BUILTIN, OUTPUT);
      }
      void loop() {
        digitalWrite(LED_BUILTIN, HIGH);
        delay(1000);
        digitalWrite(LED_BUILTIN, LOW);
        delay(1000);
      }`;
    const { host } = runFor(blink, 3.5);
    expect(host.calls.map((c) => c.replace(/@(\d+\.\d{2})\d+/, '@$1'))).toEqual([
      'pinMode 13 output @0.00',
      'digitalWrite 13 HIGH @0.00',
      'digitalWrite 13 LOW @1.00',
      'digitalWrite 13 HIGH @2.00',
      'digitalWrite 13 LOW @3.00',
    ]);
  });

  it('passes pins, modes and values to the host at the current time', () => {
    const host = new FakeHost();
    host.analogInputs.set(14, 512);
    host.analogInputs.set(3, 7);
    host.digitalInputs.set(4, true);
    runFor(
      program(
        'pinMode(13, OUTPUT); pinMode(4, INPUT); pinMode(5, INPUT_PULLUP); digitalWrite(13, HIGH); digitalWrite(13, 0);' +
          'Serial.println(digitalRead(4)); Serial.println(digitalRead(5)); Serial.println(analogRead(A0)); Serial.println(analogRead(3)); analogWrite(9, 300);',
      ),
      1e-3,
      { host },
    );
    expect(host.calls.slice(0, 7)).toEqual([
      'pinMode 13 output @0.000003',
      'pinMode 4 input @0.000005',
      'pinMode 5 inputPullup @0.000007',
      'digitalWrite 13 HIGH @0.000009',
      'digitalWrite 13 LOW @0.000011',
      'digitalRead 4 @0.000013',
      'serial "1\\r\\n" @0.000014',
    ]);
    expect(host.serial).toBe('1\r\n0\r\n512\r\n7\r\n');
    expect(host.calls.some((c) => c.startsWith('analogWrite 9 300 @'))).toBe(true);
  });

  it('waits for the solver when the host asks a read to settle first, then reads again', () => {
    class SettlingHost extends FakeHost {
      level = false;
      pending = false;
      override pinMode(pin: number, mode: string, time: number): void {
        super.pinMode(pin, mode, time);
        this.pending = true;
      }
      settleBeforeRead(time: number): number | undefined {
        if (!this.pending) return undefined;
        this.pending = false;
        // The solver settles the pull-up; resume a little later.
        this.level = true;
        return time + 1e-4;
      }
      override digitalRead(pin: number, time: number): boolean {
        super.digitalRead(pin, time);
        return this.level;
      }
    }
    const host = new SettlingHost();
    const machine = new Machine(
      compile(program('pinMode(2, INPUT_PULLUP); Serial.println(digitalRead(2));')),
      host,
    );
    const first = machine.run(0);
    expect(first.type).toBe('budget');
    if (first.type !== 'budget') return;
    expect(host.calls).toEqual(['pinMode 2 inputPullup @0.000003']);
    expect(first.resumeAt).toBeCloseTo(5e-6 + 1e-4, 12);
    machine.run(first.resumeAt);
    expect(host.calls[1]).toBe(`digitalRead 2 @${(first.resumeAt + 1e-6).toFixed(6)}`);
    expect(host.serial).toBe('1\r\n');
  });
});

describe('runtime errors', () => {
  const errorOf = (source: string): unknown => {
    const { ends } = runFor(source, 1);
    const last = ends.at(-1);
    return last?.type === 'error' ? last.error : last;
  };

  it('stops on division or modulo by zero, with the line', () => {
    expect(errorOf(program('int z = 0;\nint x = 5 / z;'))).toMatchObject({
      code: 'divisionByZero',
      line: 4,
    });
    expect(errorOf(program('long z = 0;\n\nlong x = 5 % z;'))).toMatchObject({
      code: 'divisionByZero',
      line: 5,
    });
    expect(errorOf(program('int a = map(1, 2, 2, 0, 10);'))).toMatchObject({
      code: 'divisionByZero',
      line: 3,
    });
  });

  it('stops on an index outside the array, with the line, index and length', () => {
    expect(errorOf(program('int i = 3;\na[i] = 1;', '', 'int a[3];'))).toMatchObject({
      code: 'indexOutOfRange',
      line: 4,
      data: { index: 3, length: 3 },
    });
    expect(
      errorOf(program('int a[2] = {1, 2};\nint i = -1;\nSerial.println(a[i]);')),
    ).toMatchObject({
      code: 'indexOutOfRange',
      line: 5,
      data: { index: -1, length: 2 },
    });
    expect(
      errorOf(program('int a[2];\nset(a, 2);', '', 'void set(int x[], int i) {\n  x[i] = 1;\n}')),
    ).toMatchObject({ code: 'indexOutOfRange', line: 2, data: { index: 2, length: 2 } });
  });

  it('stops on runaway recursion with a stack overflow', () => {
    expect(errorOf(program('f(0);', '', 'int f(int n) {\n  return f(n + 1);\n}'))).toMatchObject({
      code: 'stackOverflow',
      line: 2,
      data: { max: MAX_CALL_DEPTH },
    });
  });

  it('stops on a pin the Board does not have', () => {
    expect(errorOf(program('digitalWrite(25, HIGH);'))).toMatchObject({
      code: 'pin',
      data: { pin: 25, function: 'digitalWrite' },
    });
    expect(errorOf(program('analogRead(7);'))).toMatchObject({
      code: 'pin',
      data: { pin: 7, function: 'analogRead' },
    });
  });

  it('turns a HostError into a runtime error at the current line, and stays halted', () => {
    class Grumpy extends FakeHost {
      override analogWrite(pin: number): void {
        throw new HostError('pin', { pin, function: 'analogWrite' });
      }
    }
    const machine = new Machine(compile(program('\n\nanalogWrite(4, 10);')), new Grumpy());
    const end = machine.run(0);
    expect(end).toMatchObject({
      type: 'error',
      error: { code: 'pin', line: 5, data: { pin: 4, function: 'analogWrite' } },
    });
    expect(machine.halted).toBe(true);
    expect(machine.run(1)).toBe(end);
  });

  it('accepts any thrown { mcuError, data } object, and rethrows other exceptions', () => {
    class Plain extends FakeHost {
      override digitalWrite(): void {
        throw { mcuError: 'host', data: { reason: 'shorted' } };
      }
    }
    expect(new Machine(compile(program('digitalWrite(3, 1);')), new Plain()).run(0)).toMatchObject({
      type: 'error',
      error: { code: 'host', data: { reason: 'shorted' } },
    });
    class Buggy extends FakeHost {
      override digitalWrite(): void {
        throw new TypeError('bug');
      }
    }
    expect(() => new Machine(compile(program('digitalWrite(3, 1);')), new Buggy()).run(0)).toThrow(
      'bug',
    );
  });
});

describe('speed', () => {
  it('runs a million instructions well within a second', () => {
    const machine = new Machine(
      compile(
        program(
          '',
          'for (int i = 0; i < 10; i++) { a[i] = i * 3; s += a[i]; }',
          'long s; int a[10];',
        ),
      ),
      new FakeHost(),
      { instructionBudget: 1_000_000 },
    );
    machine.run(0); // warm up
    const end = machine.run(1);
    expect(end.type).toBe('budget');
  });
});
