import type { Runtime } from './interpreter';
import type { PythonHost } from './modules';
import { arity } from './operations';
import {
  PyError,
  raise,
  truthy,
  type Args,
  type PyClass,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * The `veml6070` module (#235): the VEML6070 UV sensor's driver, with the
 * calls of the Adafruit Python driver that MicroPython and CircuitPython
 * boards use:
 *
 * ```python
 * uv = VEML6070(i2c)            # or VEML6070(i2c, "VEML6070_4_T", ack=False)
 * raw = uv.uv_raw               # the count
 * print(uv.get_index(raw))      # "LOW", "MODERATE", "HIGH", "VERY HIGH" or "EXTREME"
 * uv.integration_time = "VEML6070_2_T"
 * uv.sleep(); uv.wake()
 * ```
 *
 * It talks through the board's `Adafruit_VEML6070` Built-in library, so it
 * reaches the Circuit's sensor exactly as a C Program does (ADR-0063). The
 * `i2c` argument may be left out on a board with one I2C bus (the Pi-style
 * board), which then uses its own.
 */

/** Integration time names, by the command's IT setting. */
export const VEML6070_TIMES = [
  'VEML6070_HALF_T',
  'VEML6070_1_T',
  'VEML6070_2_T',
  'VEML6070_4_T',
] as const;
const FACTORS = [0.5, 1, 2, 4] as const;

/** The driver's UV risk levels: the count at 1 T where each one starts. */
const RISK: readonly (readonly [number, string])[] = [
  [2055, 'EXTREME'],
  [1495, 'VERY HIGH'],
  [1121, 'HIGH'],
  [561, 'MODERATE'],
  [0, 'LOW'],
];

/** The risk level a count means at an integration time setting. */
export function veml6070Index(raw: number, it: number): string {
  const atOneT = raw / FACTORS[it & 3]!;
  return RISK.find(([from]) => atOneT >= from)![1];
}

const osError = (errno: number, message: string): never => {
  throw new PyError({
    kind: 'exception',
    type: 'OSError',
    args: [BigInt(errno), message],
    report: { code: 'pyOS', data: { errno } },
  });
};

function timeSetting(v: Value | undefined): number {
  if (v === undefined) return 1;
  const i = typeof v === 'string' ? (VEML6070_TIMES as readonly string[]).indexOf(v) : -1;
  if (i < 0)
    return raise('ValueError', 'Integration Time invalid', 'pyValue', { name: 'VEML6070' });
  return i;
}

export function veml6070Module(host: PythonHost, rt: Runtime, objects: { next: number }): PyModule {
  const call = (self: PyObject, method: string, args: readonly (number | string)[] = []) =>
    host.library?.(`Adafruit_VEML6070.${method}`, self.state.id as number, args, rt.now());

  const cls: PyClass = {
    kind: 'class',
    name: 'VEML6070',
    attrs: new Map(),
    construct: (a: Args) => {
      const [, itArg] = arity('VEML6070', a, 0, 3);
      const it = timeSetting(a.keywords.get('_veml6070_it') ?? itArg);
      const ack = truthy(a.keywords.get('ack') ?? a.args[2] ?? false);
      // With no I2C object (the Pi-style board), the board's own bus.
      if (a.args[0] === undefined || a.args[0] === null)
        host.library?.('TwoWire.begin', 0, [], rt.now());
      const self: PyObject = { kind: 'object', cls, state: { id: objects.next++, it, ack } };
      call(self, 'new');
      call(self, 'begin', [it]);
      if (ack) call(self, 'setInterrupt', [1, 0]);
      // As on a real board: with nothing answering at 0x38 the driver can't start.
      if (!host.library || !(host.i2cScan?.(rt.now()) ?? []).includes(0x38))
        return osError(19, 'ENODEV');
      return self;
    },
    methods: new Map<string, (self: PyObject, a: Args) => Value>([
      [
        'get_index',
        (self, a) => {
          const [raw] = arity('get_index', a, 1);
          const n = typeof raw === 'bigint' ? Number(raw) : typeof raw === 'number' ? raw : NaN;
          if (!Number.isFinite(n))
            return raise('TypeError', 'get_index needs a number', 'pyType', {
              operation: 'get_index',
            });
          return veml6070Index(n, self.state.it as number);
        },
      ],
      [
        'sleep',
        (self) => {
          call(self, 'sleep', [1]);
          return null;
        },
      ],
      [
        'wake',
        (self) => {
          call(self, 'sleep', [0]);
          return null;
        },
      ],
    ]),
    properties: new Map([
      [
        'uv_raw',
        {
          get: (self: PyObject) => {
            const raw = call(self, 'read');
            if (typeof raw !== 'number' || raw < 0) return osError(19, 'ENODEV');
            return BigInt(raw);
          },
        },
      ],
      [
        'integration_time',
        {
          get: (self: PyObject) => VEML6070_TIMES[self.state.it as number]!,
          set: (self: PyObject, value: Value) => {
            self.state.it = timeSetting(value);
            call(self, 'begin', [self.state.it as number]);
            return null;
          },
        },
      ],
      [
        'ack',
        {
          get: (self: PyObject) => self.state.ack as boolean,
          set: (self: PyObject, value: Value) => {
            self.state.ack = truthy(value);
            call(self, 'setInterrupt', [self.state.ack ? 1 : 0, 0]);
            return null;
          },
        },
      ],
    ]),
  };
  return { kind: 'module', name: 'veml6070', attrs: new Map<string, Value>([['VEML6070', cls]]) };
}
