import { describe, expect, it } from 'vitest';
import { compilePython } from './index';
import { printed, runPython } from './testing';

/** The Python subset (ADR-0061, #177): statements, values, built-ins and errors. */

const errorOf = (source: string, modules?: readonly string[]) => {
  const result = compilePython(source, modules ? { modules } : {});
  if (result.ok) throw new Error('expected a compile error');
  return result.errors[0]!;
};

describe('statements and values', () => {
  it('prints ints, floats, strings, lists, tuples, None and bools as Python does', () => {
    expect(
      printed(`print(1, 2.0, 0.5, 'hi', [1, 'a'], (1,), None, True)
print(7 / 2, 7 // 2, -7 // 2, -7 % 3, 2 ** 10, 2 ** -1, 1e-5, 1e16)`),
    ).toBe("1 2.0 0.5 hi [1, 'a'] (1,) None True\n3.5 3 -4 2 1024 0.5 1e-05 1e+16\n");
  });

  it('runs def, if/elif/else, while, for … in range, break and continue', () => {
    expect(
      printed(`def grade(n):
    if n > 90:
        return 'A'
    elif n > 50:
        return 'B'
    else:
        return 'C'

total = 0
for i in range(10):
    if i == 3:
        continue
    if i == 8:
        break
    total += i
n = 0
while n < 3:
    n = n + 1
print(grade(95), grade(60), grade(1), total, n)`),
    ).toBe('A B C 25 3\n');
  });

  it('formats f-strings, str.format and % with format specs', () => {
    expect(
      printed(`v = 3.14159
n = 42
print(f"{v:.2f} {n:5d}|{n:<4}|{n:08b} {n!r} {'x'} {{}}")
print('{} and {:.1f}'.format(n, v), '%d%% %.3f %s' % (n, v, 'ok'))`),
    ).toBe('3.14    42|42  |00101010 42 x {}\n42 and 3.1 42% 3.142 ok\n');
  });

  it('has lists, slices, string methods and built-ins', () => {
    expect(
      printed(`xs = [3, 1, 2]
xs.append(5)
xs.sort()
print(xs, xs[-1], xs[1:3], len(xs), sum(xs), min(xs), max(xs))
print('a,b'.split(','), ' hi '.strip().upper(), 'x' * 3, abs(-2), round(2.5), round(3.14159, 2))
print(int('12') + 1, float('1.5'), str(7) + '!', list(range(3)), 3 in xs, b'F', b'AB'[0])`),
    ).toBe(
      "[1, 2, 3, 5] 5 [2, 3] 4 11 1 5\n['a', 'b'] HI xxx 2 2 3.14\n13 1.5 7! [0, 1, 2] True b'F' 65\n",
    );
  });

  it('catches exceptions with try/except/else/finally and raise', () => {
    expect(
      printed(`try:
    x = 1 / 0
except ZeroDivisionError as e:
    print('caught', e)
try:
    raise ValueError('bad')
except Exception as e:
    print('value', e)
else:
    print('no')
finally:
    print('done')
def f():
    try:
        return 1
    finally:
        print('cleanup')
print(f())`),
    ).toBe('caught division by zero\nvalue bad\ndone\ncleanup\n1\n');
  });

  it('imports modules with import, import … as and from … import', () => {
    expect(
      printed(`import time
import time as t
from time import ticks_ms, sleep_ms
sleep_ms(5)
print(ticks_ms() >= 5, t is time)`),
    ).toBe('True True\n');
  });

  it('imports dotted modules: import a.b.c binds a, and from a.b import c finds a module (#227)', () => {
    expect(
      printed(`import luma.core.render
import luma.core.render as render
from luma.core import render as r2
from luma.core.render import canvas
print(luma.core.render is render, r2 is render, canvas is render.canvas)`),
    ).toBe('True True True\n');
    expect(
      compilePython('from luma.core import render\n', { modules: ['luma.core.render'] }).ok,
    ).toBe(true);
    expect(errorOf('import luma.nope\n', ['luma.core.render'])).toMatchObject({
      code: 'unknownModule',
    });
  });

  it('runs with blocks: __enter__ gives the as value, __exit__ runs even after an exception (#227)', () => {
    expect(
      printed(`from smbus2 import SMBus
with SMBus(1) as bus, SMBus(1) as other:
    print(bus is not other)
def fails(f):
    try:
        f()
    except OSError as e:
        return e.args[0]
    return 'no error'
def closed():
    bus.read_byte(0x27)
print(fails(closed))
def raises():
    with SMBus(1) as b:
        raise ValueError('inside')
try:
    raises()
except ValueError as e:
    print('still raised', e)`),
    ).toBe('True\n9\nstill raised inside\n');
  });

  it('a with on something that is not a context manager is a TypeError', () => {
    const { error } = runPython('with 5 as x:\n    pass\n');
    expect(error).toMatchObject({ type: 'error', error: { code: 'pyType', line: 1 } });
  });

  it('keeps globals, locals and nested functions apart', () => {
    expect(
      printed(`count = 0
def bump():
    global count
    count += 1
def outer():
    x = 2
    def inner():
        return x * 10
    return inner()
bump(); bump()
print(count, outer())`),
    ).toBe('2 20\n');
  });
});

describe('time', () => {
  it('time.sleep ends the slice and moves simulated time on', () => {
    const { ends } = runPython('import time\ntime.sleep(0.5)\nprint("x")', 2);
    expect(ends[0]).toMatchObject({ type: 'delay' });
    if (ends[0]!.type !== 'delay') return;
    expect(ends[0]!.resumeAt).toBeCloseTo(0.5, 4);
  });

  it('a busy while True loop gives the solver a turn (instruction budget)', () => {
    const { ends } = runPython('while True:\n    pass', 1e-3, { budget: 100, maxSlices: 5 });
    expect(ends.every((e) => e.type === 'budget')).toBe(true);
  });
});

describe('errors', () => {
  it('class Foo: is an error naming classes and its line (acceptance)', () => {
    const d = errorOf('x = 1\n\nclass Foo:\n    pass\n');
    expect(d.code).toBe('unsupported');
    expect(d.data.feature).toBe('userClass');
    expect(d.line).toBe(3);
  });

  it.each([
    ['def g():\n    yield 1\n', 'generator'],
    ['async def g():\n    pass\n', 'async'],
    ['f = lambda x: x\n', 'lambda'],
    ['d = {}\n', 'dict'],
    ['xs = [i for i in range(3)]\n', 'comprehension'],
    ['@decorate\ndef f():\n    pass\n', 'decorator'],
    ['for i in range(2):\n    pass\nelse:\n    pass\n', 'loopElse'],
  ])('%j names %s', (source, feature) => {
    const d = errorOf(source);
    expect(d.code).toBe('unsupported');
    expect(d.data.feature).toBe(feature);
  });

  it('reports bad indentation, syntax and break outside a loop with their lines', () => {
    expect(errorOf('if True:\nprint(1)\n')).toMatchObject({ code: 'indentation', line: 2 });
    expect(errorOf('x = (1,\n')).toMatchObject({ code: 'syntax' });
    expect(errorOf('print(1)\nbreak\n')).toMatchObject({ code: 'breakOutsideLoop', line: 2 });
    expect(errorOf('return 1\n')).toMatchObject({ code: 'returnOutsideFunction', line: 1 });
  });

  it('only lets a Program import the board’s modules', () => {
    expect(errorOf('import os\n', ['time'])).toMatchObject({
      code: 'unknownModule',
      data: { name: 'os' },
      line: 1,
    });
    expect(compilePython('import time\n', { modules: ['time'] }).ok).toBe(true);
  });

  it('stops with a runtime error naming the problem and its line', () => {
    const { error } = runPython('x = 1\nprint(y)\n');
    expect(error).toMatchObject({
      type: 'error',
      error: { code: 'pyName', line: 2, data: { name: 'y' } },
    });
    const zero = runPython('a = 0\n\nb = 3 // a\n').error;
    expect(zero).toMatchObject({ error: { code: 'divisionByZero', line: 3 } });
    const index = runPython('xs = [1]\nxs[4]\n').error;
    expect(index).toMatchObject({ error: { code: 'indexOutOfRange', line: 2 } });
    const raised = runPython('raise ValueError("nope")\n').error;
    expect(raised).toMatchObject({
      error: { code: 'pyRaise', data: { type: 'ValueError', message: 'nope' } },
    });
  });

  it('stops endless recursion with a stack overflow error', () => {
    const { error } = runPython('def f(n):\n    return f(n + 1)\nf(0)\n');
    expect(error).toMatchObject({ error: { code: 'stackOverflow' } });
  });
});

describe('what docs/microcontroller-python-subset.md promises', () => {
  it('has chained comparisons, multiple targets, raw strings, !r and nested functions', () => {
    expect(
      printed(`a = b = 2
x = 3
print(1 < x < 5, 1 < x < 2, a, b, r'\\n', f"{'hi'!r}", 'x' not in 'abc', None is None)
def outer(n):
    def inner(m):
        return m * 2
    return inner(n) + 1
print(outer(4), ~5, 6 & 3, 6 | 3, 6 ^ 3, 1 << 4, -16 >> 2)
print('%d-%s' % (4, 'b'), '{}+{}'.format(1, 2), b'F', len(b'ab'))`),
    ).toBe("True False 2 2 \\n 'hi' True True\n9 -6 2 7 5 16 -4\n4-b 1+2 b'F' 2\n");
  });

  it('has the documented time and machine functions', () => {
    expect(
      printed(`import time
from machine import Pin, ADC
led = Pin("LED", Pin.OUT)
led.on()
print(led.value(), led(), time.ticks_diff(time.ticks_add(5, 3), 5))
t = time.ticks_ms()
time.sleep_ms(20)
print(time.ticks_ms() - t >= 20, ADC(Pin(26)).read_u16() >= 0)`),
    ).toBe('1 1 3\nTrue True\n');
  });

  it('raises OSError for the I2C bus, DHT sensors and the OLED screen with nothing on them', () => {
    expect(
      printed(`from machine import Pin, I2C
import dht, ssd1306
i2c = I2C(0)
print(i2c.scan())
def fails(f):
    try:
        f()
    except OSError as e:
        return e.args[0]
    return 'no error'
def read():
    i2c.readfrom(0x3C, 1)
def measure():
    dht.DHT11(Pin(15)).measure()
def screen():
    ssd1306.SSD1306_I2C(128, 64, i2c)
print(fails(read), fails(measure), fails(screen))
`),
    ).toBe('[]\n5 110 5\n');
  });
});
