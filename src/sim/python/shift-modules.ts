import type { Runtime } from './interpreter';
import {
  arg,
  checkOutput,
  checkPin,
  defineClass,
  module,
  object,
  pinNumber,
  type PythonBoard,
  type PythonHost,
} from './modules';
import { asInt } from './operations';
import {
  raise,
  truthy,
  type Args,
  type Gen,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * MicroPython has no `shiftOut`: Programs bit-bang the clock and data with
 * `machine.Pin`, or use a small driver (#245). This is mcauser's
 * `micropython-74hc595` bit-bang driver, `sr_74hc595_bitbang`:
 *
 *     sr = SR(ser, srclk, rclk, srclr=None, oe=None)   # machine.Pin objects
 *     sr.bit(value, latch=False)       # shift one bit in (it lands on QA)
 *     sr.bits(value, num, latch=False) # the num lowest bits, highest first
 *     sr.latch()                        # pulse RCLK: the outputs show the register
 *     sr.clear(latch=True)              # pulse SRCLR low (needs srclr)
 *     sr.enable(enabled=True)           # OE low (needs oe)
 *
 * Each edge is a real `Pin.value` write, a few microseconds apart as on a
 * real board, and the call takes that long.
 */

/** Time one Pin write takes from Python (s). */
export const PY_SHIFT_STEP = 5e-6;

export const SHIFT_PYTHON_MODULES = ['sr_74hc595_bitbang'] as const;

export function shiftModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
): Record<string, () => PyModule> {
  const outputPin = (v: Value | undefined, name: string): number | null => {
    if (v === undefined || v === null) return null;
    const pin = checkOutput(checkPin(pinNumber(v, board, name), board, name), board, name);
    host.pinMode(pin, 'output', rt.now());
    return pin;
  };
  /** Writes `levels` one step apart from now, then waits until they are done. */
  function* edges(levels: readonly (readonly [pin: number, high: boolean])[]): Gen<Value> {
    const start = rt.now();
    levels.forEach(([pin, high], i) => host.digitalWrite(pin, high, start + i * PY_SHIFT_STEP));
    yield* rt.waitUntil(start + levels.length * PY_SHIFT_STEP);
    return null;
  }
  const clockIn = (self: PyObject, bit: boolean): [number, boolean][] => [
    [self.state.ser as number, bit],
    [self.state.srclk as number, true],
    [self.state.srclk as number, false],
  ];
  const latchEdges = (self: PyObject): [number, boolean][] => [
    [self.state.rclk as number, true],
    [self.state.rclk as number, false],
  ];
  const latchArg = (a: Args, index: number, fallback: boolean) => {
    const v = arg(a, index, 'latch');
    return v === undefined ? fallback : truthy(v);
  };

  const SR = defineClass(
    'SR',
    (a, cls) => {
      const ser = outputPin(arg(a, 0, 'ser'), 'SR');
      const srclk = outputPin(arg(a, 1, 'srclk'), 'SR');
      const rclk = outputPin(arg(a, 2, 'rclk'), 'SR');
      if (ser === null || srclk === null || rclk === null)
        raise('TypeError', 'SR needs ser, srclk and rclk pins', 'pyType', { operation: 'SR' });
      const srclr = outputPin(arg(a, 3, 'srclr'), 'SR');
      const oe = outputPin(arg(a, 4, 'oe'), 'SR');
      const now = rt.now();
      host.digitalWrite(srclk!, false, now);
      host.digitalWrite(rclk!, false, now);
      if (srclr !== null) host.digitalWrite(srclr, true, now);
      return object(cls, { ser, srclk, rclk, srclr, oe });
    },
    {
      bit: function* (self, a) {
        const value = arg(a, 0, 'value');
        const levels = clockIn(self, value !== undefined && truthy(value));
        if (latchArg(a, 1, false)) levels.push(...latchEdges(self));
        return yield* edges(levels);
      },
      bits: function* (self, a) {
        const value = Number(asInt(arg(a, 0, 'value') ?? 0n, 'bits'));
        const num = Number(asInt(arg(a, 1, 'num') ?? 8n, 'bits'));
        const levels: [number, boolean][] = [];
        for (let i = num - 1; i >= 0; i -= 1)
          levels.push(...clockIn(self, ((value >> i) & 1) === 1));
        if (latchArg(a, 2, false)) levels.push(...latchEdges(self));
        return yield* edges(levels);
      },
      latch: function* (self) {
        return yield* edges(latchEdges(self));
      },
      clear: function* (self, a) {
        const srclr = self.state.srclr as number | null;
        if (srclr === null) return raise('RuntimeError', 'srclr pin is required');
        const levels: [number, boolean][] = [
          [srclr, false],
          [srclr, true],
        ];
        if (latchArg(a, 0, true)) levels.push(...latchEdges(self));
        return yield* edges(levels);
      },
      enable: (self, a) => {
        const oe = self.state.oe as number | null;
        if (oe === null) return raise('RuntimeError', 'oe pin is required');
        const v = arg(a, 0, 'enabled');
        // OE is active low.
        host.digitalWrite(oe, !(v === undefined || truthy(v)), rt.now());
        return null;
      },
    },
  );

  return { sr_74hc595_bitbang: () => module('sr_74hc595_bitbang', { SR }) };
}

/**
 * gpiozero's plain `DigitalOutputDevice` and `DigitalInputDevice` (#245):
 * what a Pi Program bit-banging a shift register or a multiplexer's address
 * uses for its clock, data and latch lines.
 */
export function gpiozeroDigitalDevices(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
): Record<string, Value> {
  const gpio = (a: Args, name: string) =>
    checkPin(pinNumber(arg(a, 0, 'pin'), board, name), board, name);
  const flag = (a: Args, key: string, fallback: boolean) => {
    const v = a.keywords.get(key);
    return v === undefined || v === null ? fallback : truthy(v);
  };
  const set = (self: PyObject, active: boolean) => {
    self.state.active = active;
    host.digitalWrite(self.state.pin as number, active === self.state.activeHigh, rt.now());
    return null;
  };
  const DigitalOutputDevice = defineClass(
    'DigitalOutputDevice',
    (a, cls) => {
      const pin = checkOutput(gpio(a, 'DigitalOutputDevice'), board, 'DigitalOutputDevice');
      host.pinMode(pin, 'output', rt.now());
      const self = object(cls, { pin, activeHigh: flag(a, 'active_high', true), active: false });
      set(self, flag(a, 'initial_value', false));
      return self;
    },
    {
      on: (self) => set(self, true),
      off: (self) => set(self, false),
      toggle: (self) => set(self, !self.state.active),
      close: (self) => set(self, false),
    },
    {
      properties: {
        value: {
          get: (self) => (self.state.active ? 1n : 0n),
          set: (self, v) => set(self, truthy(v)),
        },
        is_active: { get: (self) => self.state.active as boolean },
      },
    },
  );
  function* read(self: PyObject): Gen<boolean> {
    yield* rt.settle();
    const high = host.digitalRead(self.state.pin as number, rt.now());
    return self.state.pullUp ? !high : high;
  }
  const DigitalInputDevice = defineClass(
    'DigitalInputDevice',
    (a, cls) => {
      const pin = gpio(a, 'DigitalInputDevice');
      const pullUp = flag(a, 'pull_up', false);
      host.pinMode(pin, pullUp ? 'inputPullup' : 'input', rt.now());
      return object(cls, { pin, pullUp });
    },
    { close: () => null },
    {
      properties: {
        value: {
          *get(self): Gen<Value> {
            return (yield* read(self)) ? 1n : 0n;
          },
        },
        is_active: { get: (self) => read(self) },
      },
    },
  );
  return { DigitalOutputDevice, DigitalInputDevice };
}
