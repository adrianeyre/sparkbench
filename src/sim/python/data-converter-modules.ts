import type { Runtime } from './interpreter';
import { spiBusPins } from './display-modules';
import {
  arg,
  checkPin,
  defineClass,
  module,
  object,
  pinNumber,
  type Objects,
  type PythonBoard,
  type PythonHost,
} from './modules';
import { asInt, asNumber } from './operations';
import { raise, truthy, type Gen, type PyModule, type Value } from './values';

/**
 * The data converter drivers for MicroPython boards (#277): `mcp3008`, whose
 * calls mirror the widely used MicroPython driver (`MCP3008(spi, cs,
 * ref_voltage=3.3)`, `read(pin, is_differential=False)` and
 * `reference_voltage()`). It reads through the same Built-in library as C's
 * `Adafruit_MCP3008` (`data-converter-libraries.ts`) on the SPI object's
 * Pins, with CS LOW for each reading, so a wiring mistake loses the reading
 * as it would in C. On the Pi-style board, gpiozero's `MCP3008` does the job.
 * The MCP4131 and 23LC1024 need no driver: `machine.SPI` talks to them.
 */

export const DATA_CONVERTER_MODULES = ['mcp3008'] as const;

function* libCall(
  host: PythonHost,
  rt: Runtime,
  name: string,
  id: number,
  args: readonly number[] = [],
): Gen<unknown> {
  for (;;) {
    const r = host.library?.(name, id, args, rt.now());
    if (r !== null && typeof r === 'object' && 'wait' in r && typeof r.wait === 'number') {
      yield* rt.waitUntil(r.wait);
      continue;
    }
    return r;
  }
}

function mcp3008Module(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): PyModule {
  const MCP3008 = defineClass(
    'MCP3008',
    function* (a, cls): Gen<Value> {
      const [sck, mosi, miso] = spiBusPins(host, rt, arg(a, 0, 'spi'), 'MCP3008');
      const csArg = arg(a, 1, 'cs');
      if (csArg === undefined)
        return raise('TypeError', 'MCP3008 needs a cs Pin', 'pyType', { operation: 'MCP3008' });
      const cs = checkPin(pinNumber(csArg, board, 'MCP3008'), board, 'MCP3008');
      const ref = arg(a, 2, 'ref_voltage');
      const self = object(cls, {
        id: objects.next++,
        ref: ref === undefined ? 3.3 : asNumber(ref, 'MCP3008'),
      });
      yield* libCall(host, rt, 'Adafruit_MCP3008.new', self.state.id as number);
      yield* libCall(host, rt, 'Adafruit_MCP3008.begin', self.state.id as number, [
        sck ?? -1,
        mosi ?? -1,
        miso ?? -1,
        cs,
      ]);
      return self;
    },
    {
      *read(self, a): Gen<Value> {
        const pin = Number(asInt(arg(a, 0, 'pin') ?? 0n, 'read'));
        if (pin < 0 || pin > 7)
          return raise('ValueError', 'pin must be 0–7', 'pyValue', { name: 'pin' });
        const differential = truthy(arg(a, 1, 'is_differential') ?? false);
        const method = differential ? 'readADCDifference' : 'readADC';
        const value = yield* libCall(
          host,
          rt,
          `Adafruit_MCP3008.${method}`,
          self.state.id as number,
          [pin],
        );
        return BigInt(typeof value === 'number' ? Math.max(0, value) : 0);
      },
      reference_voltage: (self) => self.state.ref as number,
    },
  );
  return module('mcp3008', { MCP3008 });
}

export function dataConverterModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): Record<string, () => PyModule> {
  return { mcp3008: () => mcp3008Module(host, board, rt, objects) };
}
