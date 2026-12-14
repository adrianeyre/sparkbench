import { Mpr121Error, mpr121Driver } from '../input-libraries';
import { MPR121_ELECTRODES } from '../input-devices';
import type { Runtime } from './interpreter';
import type { OwnBus, PythonBoard, PythonHost } from './modules';
import { asInt, asNumber } from './operations';
import {
  PyError,
  raise,
  truthy,
  type Args,
  type Gen,
  type PyClass,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * The input parts' Python modules (#242, ADR-0094), mirroring the real
 * drivers:
 *
 * - `rotary_irq_rp2`, `rotary_irq_esp` and `rotary_irq`: `RotaryIRQ` from the
 *   MicroPython rotary encoder library, with its state table, ranges
 *   (`RANGE_UNBOUNDED`, `RANGE_WRAP`, `RANGE_BOUNDED`), `half_step` and
 *   listeners (run as interrupt handlers, ADR-0087).
 * - `mpr121`: the MicroPython MPR121 driver's `MPR121(i2c, address)`; on the
 *   Pi-style board `MPR121()` uses the board's own bus (`OwnBus`).
 * - gpiozero's `RotaryEncoder`, for the Pi-style board.
 *
 * A keypad needs no module: a Python Program scans it with `machine.Pin`.
 */

type Method = (self: PyObject, a: Args) => Value | Gen<Value>;

function defineClass(
  name: string,
  construct: (a: Args, cls: PyClass) => Value | Gen<Value>,
  methods: Record<string, Method>,
  options: {
    attrs?: Record<string, Value>;
    properties?: Record<
      string,
      {
        get: (self: PyObject) => Value | Gen<Value>;
        set?: (self: PyObject, value: Value) => Value | Gen<Value>;
      }
    >;
  } = {},
): PyClass {
  const cls: PyClass = {
    kind: 'class',
    name,
    attrs: new Map(Object.entries(options.attrs ?? {})),
    construct: (a) => construct(a, cls),
    methods: new Map(Object.entries(methods)),
    ...(options.properties && { properties: new Map(Object.entries(options.properties)) }),
  };
  return cls;
}

const module = (name: string, attrs: Record<string, Value>): PyModule => ({
  kind: 'module',
  name,
  attrs: new Map(Object.entries(attrs)),
});

const arg = (a: Args, index: number, name: string): Value | undefined =>
  a.args[index] ?? a.keywords.get(name);

const int = (v: Value | undefined, fallback: number, name: string): number =>
  v === undefined || v === null ? fallback : Number(asInt(v, name));

const flag = (v: Value | undefined, fallback: boolean): boolean =>
  v === undefined || v === null ? fallback : truthy(v);

function pinOf(v: Value | undefined, board: PythonBoard, name: string): number {
  if (v !== null && typeof v === 'object' && v.kind === 'object' && typeof v.state.pin === 'number')
    return v.state.pin;
  const m = typeof v === 'string' ? /^(?:GP|GPIO|BCM)?(\d+)$/.exec(v) : null;
  const pin = m ? Number(m[1]) : typeof v === 'bigint' ? Number(v) : NaN;
  if (Number.isNaN(pin))
    return raise('TypeError', `${name} needs a pin number`, 'pyType', { operation: name });
  if (!board.digital(pin))
    raise('ValueError', `invalid pin ${pin}`, 'pin', { pin, function: name });
  return pin;
}

function isCallable(v: Value): boolean {
  return (
    typeof v === 'object' &&
    v !== null &&
    (v.kind === 'function' ||
      v.kind === 'builtin' ||
      v.kind === 'bound' ||
      v.kind === 'class' ||
      (v.kind === 'object' && v.cls.callable !== undefined))
  );
}

// ---- rotary_irq ------------------------------------------------------------

const DIR_CW = 0x10;
const DIR_CCW = 0x20;
const START = 0;
const CW_1 = 1;
const CW_2 = 2;
const CW_3 = 3;
const CCW_1 = 4;
const CCW_2 = 5;
const CCW_3 = 6;

/** The library's full-step table: [state][CLK DT] → next state (with a direction at a detent). */
const FULL_STEP = [
  [START, CCW_1, CW_1, START],
  [CW_2, START, CW_1, START],
  [CW_2, CW_3, CW_1, START],
  [CW_2, CW_3, START, START | DIR_CW],
  [CCW_2, CCW_1, START, START],
  [CCW_2, CCW_1, CCW_3, START],
  [CCW_2, START, CCW_3, START | DIR_CCW],
  [START, START, START, START],
];
/** Its half-step table: a count at both detents of each cycle. */
const HALF_STEP = [
  [CW_3, CW_2, CW_1, START],
  [CW_3 | DIR_CCW, START, CW_1, START],
  [CW_3 | DIR_CW, CW_2, START, START],
  [CW_3, CCW_2, CCW_1, START],
  [CW_3, CW_2, CCW_1, START | DIR_CW],
  [CW_3, CCW_2, CW_3, START | DIR_CCW],
  [START, START, START, START],
  [START, START, START, START],
];

const RANGE_UNBOUNDED = 1n;
const RANGE_WRAP = 2n;
const RANGE_BOUNDED = 3n;

/** The library's `_wrap`: steps past either end come round from the other. */
function wrap(value: number, incr: number, lower: number, upper: number): number {
  const range = upper - lower + 1;
  let v = value + incr;
  if (v < lower) v += range * (Math.floor((lower - v) / range) + 1);
  return lower + ((v - lower) % range);
}

function rotaryModule(name: string, host: PythonHost, board: PythonBoard, rt: Runtime): PyModule {
  let next = 0;
  const RotaryIRQ = defineClass(
    'RotaryIRQ',
    (a, cls) => {
      const clk = pinOf(arg(a, 0, 'pin_num_clk'), board, 'RotaryIRQ');
      const dt = pinOf(arg(a, 1, 'pin_num_dt'), board, 'RotaryIRQ');
      const pullUp = flag(arg(a, 7, 'pull_up'), false);
      for (const pin of [clk, dt]) host.pinMode(pin, pullUp ? 'inputPullup' : 'input', rt.now());
      const self: PyObject = {
        kind: 'object',
        cls,
        state: {
          id: ++next,
          clk,
          dt,
          min: int(arg(a, 2, 'min_val'), 0, 'RotaryIRQ'),
          max: int(arg(a, 3, 'max_val'), 10, 'RotaryIRQ'),
          incr: int(arg(a, 4, 'incr'), 1, 'RotaryIRQ'),
          reverse: flag(arg(a, 5, 'reverse'), false) ? -1 : 1,
          mode: asInt(arg(a, 6, 'range_mode') ?? RANGE_UNBOUNDED, 'RotaryIRQ'),
          halfStep: flag(arg(a, 8, 'half_step'), false),
          invert: flag(arg(a, 9, 'invert'), false),
          value: int(arg(a, 2, 'min_val'), 0, 'RotaryIRQ'),
          state: START,
          listeners: [] as Value[],
          stops: [] as (() => void)[],
        },
      };
      const s = self.state;
      const edge = (_high: boolean, time: number) => {
        const level = (pin: number) => host.digitalRead(pin, time) !== (s.invert as boolean);
        const pins = ((level(clk) ? 1 : 0) << 1) | (level(dt) ? 1 : 0);
        const table = s.halfStep ? HALF_STEP : FULL_STEP;
        s.state = table[(s.state as number) & 0x07]![pins]!;
        const direction = (s.state as number) & 0x30;
        const step = direction === DIR_CW ? 1 : direction === DIR_CCW ? -1 : 0;
        if (step === 0) return;
        const incr = step * (s.incr as number) * (s.reverse as number);
        const old = s.value as number;
        const [min, max] = [s.min as number, s.max as number];
        s.value =
          s.mode === RANGE_WRAP
            ? wrap(old, incr, min, max)
            : s.mode === RANGE_BOUNDED
              ? Math.min(max, Math.max(min, old + incr))
              : old + incr;
        if (s.value !== old)
          (s.listeners as Value[]).forEach((l, i) =>
            rt.interrupt(`rotary:${s.id as number}:${i}`, l, []),
          );
      };
      for (const pin of [clk, dt]) {
        const stop = host.watchPin?.(pin, edge);
        if (stop) (s.stops as (() => void)[]).push(stop);
      }
      return self;
    },
    {
      value: (self) => BigInt(self.state.value as number),
      set: (self, a) => {
        const s = self.state;
        const kw = (key: string) => a.keywords.get(key);
        if (kw('value') !== undefined) s.value = int(kw('value'), 0, 'set');
        if (kw('min_val') !== undefined) s.min = int(kw('min_val'), 0, 'set');
        if (kw('max_val') !== undefined) s.max = int(kw('max_val'), 0, 'set');
        if (kw('incr') !== undefined) s.incr = int(kw('incr'), 1, 'set');
        if (kw('reverse') !== undefined) s.reverse = flag(kw('reverse'), false) ? -1 : 1;
        if (kw('range_mode') !== undefined) s.mode = asInt(kw('range_mode')!, 'set');
        // Changing the setup starts the state machine again, as the library does.
        s.state = START;
        return null;
      },
      reset: (self) => ((self.state.value = 0), null),
      close: (self) => {
        for (const stop of self.state.stops as (() => void)[]) stop();
        self.state.stops = [];
        return null;
      },
      add_listener: (self, a) => {
        const l = arg(a, 0, 'l');
        if (l === undefined || !isCallable(l))
          raise('TypeError', 'add_listener needs a function', 'pyType', {
            operation: 'add_listener',
          });
        (self.state.listeners as Value[]).push(l);
        return null;
      },
      remove_listener: (self, a) => {
        const listeners = self.state.listeners as Value[];
        const at = listeners.indexOf(arg(a, 0, 'l') ?? null);
        if (at < 0)
          raise('ValueError', 'not an installed listener', 'pyValue', { name: 'remove_listener' });
        listeners.splice(at, 1);
        return null;
      },
    },
    { attrs: { RANGE_UNBOUNDED, RANGE_WRAP, RANGE_BOUNDED } },
  );
  return module(name, { RotaryIRQ });
}

// ---- mpr121 ----------------------------------------------------------------

function mpr121Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const call = <T>(fn: () => T): T => {
    try {
      return fn();
    } catch (error) {
      if (!(error instanceof Mpr121Error)) throw error;
      if (error.reason === 'notFound') return raise('RuntimeError', 'Failed to find MPR121');
      // As MicroPython's I2C: nothing answered (ENODEV), or the bus failed (EIO).
      const [errno, text] = error.reason === 'noDevice' ? [19, 'ENODEV'] : [5, 'EIO'];
      throw new PyError({
        kind: 'exception',
        type: 'OSError',
        args: [BigInt(errno), text],
        report: { code: 'pyOS', data: { errno } },
      });
    }
  };
  const electrode = (v: Value | undefined, name: string) => {
    const e = int(v, 0, name);
    if (e < 0 || e >= MPR121_ELECTRODES)
      raise('ValueError', 'Electrode must be in range 0-11.', 'pyValue', { name });
    return e;
  };
  const byte = (v: Value | undefined, what: string, name: string) => {
    const n = int(v, 0, name);
    if (n < 0 || n > 255)
      raise('ValueError', `${what} must be in range 0-255.`, 'pyValue', { name });
    return n;
  };
  type Driver = ReturnType<typeof mpr121Driver>;
  const driver = (self: PyObject) => self.state.driver as Driver;
  const MPR121 = defineClass(
    'MPR121',
    (a, cls) => {
      const i2c = arg(a, 0, 'i2c');
      if (
        !ownBus(i2c) &&
        (i2c === undefined || i2c === null || typeof i2c !== 'object' || i2c.kind !== 'object')
      )
        raise('TypeError', 'MPR121 needs an I2C object', 'pyType', { operation: 'MPR121' });
      const address = int(arg(a, 1, 'address'), 0x5a, 'MPR121') & 0x7f;
      const d = mpr121Driver(
        (name, args) => host.library?.(name, 0, args as (number | string)[], rt.now()),
        address,
      );
      call(() => d.begin());
      return { kind: 'object', cls, state: { driver: d } };
    },
    {
      reset: (self) => (call(() => driver(self).begin()), null),
      set_thresholds: (self, a) => {
        const touch = byte(arg(a, 0, 'touch'), 'Touch', 'set_thresholds');
        const release = byte(arg(a, 1, 'release'), 'Release', 'set_thresholds');
        const e = arg(a, 2, 'electrode');
        const which = e === undefined || e === null ? undefined : electrode(e, 'set_thresholds');
        call(() => driver(self).setThresholds(touch, release, which));
        return null;
      },
      filtered_data: (self, a) =>
        BigInt(
          call(() => driver(self).filtered(electrode(arg(a, 0, 'electrode'), 'filtered_data'))),
        ),
      baseline_data: (self, a) =>
        BigInt(
          call(() => driver(self).baseline(electrode(arg(a, 0, 'electrode'), 'baseline_data'))),
        ),
      touched: (self) => BigInt(call(() => driver(self).touched())),
      is_touched: (self, a) => {
        const e = electrode(arg(a, 0, 'electrode'), 'is_touched');
        return (call(() => driver(self).touched()) & (1 << e)) !== 0;
      },
    },
  );
  return module('mpr121', { MPR121 });
}

// ---- gpiozero's RotaryEncoder (Pi-style board) ----------------------------

/** gpiozero's table: [state][A B, as active values] → next state, or a step at a detent. */
const GPIOZERO_TRANSITIONS: Readonly<Record<string, readonly string[]>> = {
  idle: ['idle', 'ccw1', 'cw1', 'idle'],
  ccw1: ['idle', 'ccw1', 'ccw3', 'ccw2'],
  ccw2: ['idle', 'ccw1', 'ccw3', 'ccw2'],
  ccw3: ['-1', 'idle', 'ccw3', 'ccw2'],
  cw1: ['idle', 'cw3', 'cw1', 'cw2'],
  cw2: ['idle', 'cw3', 'cw1', 'cw2'],
  cw3: ['+1', 'cw3', 'idle', 'cw2'],
};

/** gpiozero's `RotaryEncoder(a, b, max_steps=16, wrap=False)`: pulled up, one step a click. */
export function gpiozeroRotaryEncoder(host: PythonHost, board: PythonBoard, rt: Runtime): PyClass {
  let next = 0;
  const fire = (self: PyObject, which: string) => {
    const fn = self.state[which] as Value;
    if (fn === null || fn === undefined) return;
    const wantsDevice =
      typeof fn === 'object' && fn !== null && fn.kind === 'function'
        ? fn.def.params.length - fn.defaults.length === 1
        : false;
    rt.interrupt(`encoder:${self.state.id as number}:${which}`, fn, wantsDevice ? [self] : []);
  };
  const callbackProperty = (which: string) => ({
    get: (self: PyObject) => (self.state[which] as Value) ?? null,
    set: (self: PyObject, v: Value) => {
      if (v !== null && !isCallable(v))
        raise('TypeError', `${which} needs a function`, 'pyType', { operation: which });
      self.state[which] = v;
      return null;
    },
  });
  const clampSteps = (self: PyObject, steps: number) => {
    const max = self.state.maxSteps as number;
    if (max === 0) return steps;
    if (self.state.wrap)
      return ((((steps + max) % (2 * max + 1)) + 2 * max + 1) % (2 * max + 1)) - max;
    return Math.max(-max, Math.min(max, steps));
  };
  return defineClass(
    'RotaryEncoder',
    (a, cls) => {
      const pa = pinOf(arg(a, 0, 'a'), board, 'RotaryEncoder');
      const pb = pinOf(arg(a, 1, 'b'), board, 'RotaryEncoder');
      for (const pin of [pa, pb]) host.pinMode(pin, 'inputPullup', rt.now());
      const self: PyObject = {
        kind: 'object',
        cls,
        state: {
          id: ++next,
          steps: 0,
          maxSteps: int(a.keywords.get('max_steps'), 16, 'RotaryEncoder'),
          wrap: flag(a.keywords.get('wrap'), false),
          state: 'idle',
          when_rotated: null,
          when_rotated_clockwise: null,
          when_rotated_counter_clockwise: null,
          stops: [] as (() => void)[],
        },
      };
      const edge = (_high: boolean, time: number) => {
        // Pulled up: a contact that is closed reads LOW, which gpiozero calls active.
        const index = (host.digitalRead(pa, time) ? 0 : 2) | (host.digitalRead(pb, time) ? 0 : 1);
        const to = GPIOZERO_TRANSITIONS[self.state.state as string]![index]!;
        if (to === '+1' || to === '-1') {
          self.state.state = 'idle';
          self.state.steps = clampSteps(
            self,
            (self.state.steps as number) + (to === '+1' ? 1 : -1),
          );
          fire(self, 'when_rotated');
          fire(self, to === '+1' ? 'when_rotated_clockwise' : 'when_rotated_counter_clockwise');
        } else self.state.state = to;
      };
      for (const pin of [pa, pb]) {
        const stop = host.watchPin?.(pin, edge);
        if (stop) (self.state.stops as (() => void)[]).push(stop);
      }
      return self;
    },
    {
      close: (self) => {
        for (const stop of self.state.stops as (() => void)[]) stop();
        self.state.stops = [];
        return null;
      },
    },
    {
      properties: {
        steps: {
          get: (self) => BigInt(self.state.steps as number),
          set: (self, v) => (
            (self.state.steps = clampSteps(self, Number(asInt(v, 'steps')))),
            null
          ),
        },
        value: {
          get: (self) => {
            const max = self.state.maxSteps as number;
            return max === 0 ? 0 : (self.state.steps as number) / max;
          },
          set: (self, v) => {
            const max = self.state.maxSteps as number;
            self.state.steps = clampSteps(self, Math.round(asNumber(v, 'value') * max));
            return null;
          },
        },
        max_steps: { get: (self) => BigInt(self.state.maxSteps as number) },
        wrap: { get: (self) => self.state.wrap as boolean },
        when_rotated: callbackProperty('when_rotated'),
        when_rotated_clockwise: callbackProperty('when_rotated_clockwise'),
        when_rotated_counter_clockwise: callbackProperty('when_rotated_counter_clockwise'),
      },
    },
  );
}

/** The input parts' modules by name, for `createModules`. */
export function inputModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  ownBus: OwnBus,
): Record<string, () => PyModule> {
  return {
    rotary_irq_rp2: () => rotaryModule('rotary_irq_rp2', host, board, rt),
    rotary_irq_esp: () => rotaryModule('rotary_irq_esp', host, board, rt),
    rotary_irq: () => rotaryModule('rotary_irq', host, board, rt),
    mpr121: () => mpr121Module(host, rt, ownBus),
  };
}

/** Module names the input parts add to a MicroPython board. */
export const INPUT_MICROPYTHON_MODULES = ['rotary_irq_rp2', 'rotary_irq', 'mpr121'] as const;
