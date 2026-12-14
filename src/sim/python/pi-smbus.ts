import type { Runtime } from './interpreter';
import { arg, defineClass, module, object, osError, type PythonHost } from './modules';
import { arity, asInt } from './operations';
import {
  byteList,
  byteOf,
  EBADF,
  ENOENT,
  i2cAddress,
  intList,
  piI2c,
  PI_I2C_BUS,
  SMBUS_BLOCK_MAX,
} from './pi-bus';
import { raise, type Args, type PyModule, type PyObject, type Value } from './values';

/**
 * `smbus2` (and the older `smbus`) on the Pi-style board (#227): `SMBus(1)` is
 * the I2C bus on GPIO 2 and GPIO 3, carried by the board's `Wire` library (see
 * `pi-bus.ts`). A register read is a write of the register number, then a
 * read, as on the real bus.
 */
export function smbusModule(name: string, host: PythonHost, rt: Runtime): PyModule {
  const i2c = piI2c(host, rt);

  const open = (self: PyObject, bus: Value) => {
    const n =
      typeof bus === 'string'
        ? Number(/^\/dev\/i2c-(\d+)$/.exec(bus)?.[1] ?? -1)
        : Number(asInt(bus, 'SMBus'));
    // Only /dev/i2c-1 is there, as on a Pi with I2C turned on.
    if (n !== PI_I2C_BUS) osError(ENOENT, 'ENOENT');
    self.state.bus = n;
  };
  const opened = (self: PyObject) => {
    if (self.state.bus === null) osError(EBADF, 'EBADF');
  };
  /** A method that checks the bus is open and takes `count` arguments (plus an optional `force`). */
  const method =
    (method: string, count: number, body: (args: readonly Value[]) => Value) =>
    (self: PyObject, a: Args): Value => {
      opened(self);
      return body(arity(method, a, count, count + 1));
    };
  const blockLength = (v: Value, name: string) => {
    const n = Number(asInt(v, name));
    if (n < 0 || n > SMBUS_BLOCK_MAX)
      raise('ValueError', `length must be at most ${SMBUS_BLOCK_MAX}`, 'pyValue', { name });
    return n;
  };

  const SMBus = defineClass(
    'SMBus',
    (a, cls) => {
      const self = object(cls, { bus: null });
      const bus = arg(a, 0, 'bus');
      if (bus !== undefined && bus !== null) open(self, bus);
      return self;
    },
    {
      open: (self, a) => (open(self, arity('open', a, 1)[0]!), null),
      close: (self) => ((self.state.bus = null), null),
      read_byte: method('read_byte', 1, ([at]) => {
        return BigInt(i2c.read(i2cAddress(at, 'read_byte'), 1)[0] ?? 0);
      }),
      write_byte: method('write_byte', 2, ([at, value]) => {
        i2c.write(i2cAddress(at, 'write_byte'), [byteOf(value!, 'write_byte')]);
        return null;
      }),
      read_byte_data: method('read_byte_data', 2, ([at, register]) => {
        const address = i2cAddress(at, 'read_byte_data');
        i2c.write(address, [byteOf(register!, 'read_byte_data')]);
        return BigInt(i2c.read(address, 1)[0] ?? 0);
      }),
      write_byte_data: method('write_byte_data', 3, ([at, register, value]) => {
        i2c.write(i2cAddress(at, 'write_byte_data'), [
          byteOf(register!, 'write_byte_data'),
          byteOf(value!, 'write_byte_data'),
        ]);
        return null;
      }),
      // SMBus words are little-endian: the low byte first.
      read_word_data: method('read_word_data', 2, ([at, register]) => {
        const address = i2cAddress(at, 'read_word_data');
        i2c.write(address, [byteOf(register!, 'read_word_data')]);
        const [low = 0, high = 0] = i2c.read(address, 2);
        return BigInt(low | (high << 8));
      }),
      write_word_data: method('write_word_data', 3, ([at, register, value]) => {
        const word = Number(asInt(value!, 'write_word_data'));
        if (word < 0 || word > 0xffff)
          raise('ValueError', 'word must be in range(0, 65536)', 'pyValue', {
            name: 'write_word_data',
          });
        i2c.write(i2cAddress(at, 'write_word_data'), [
          byteOf(register!, 'write_word_data'),
          word & 0xff,
          word >> 8,
        ]);
        return null;
      }),
      read_i2c_block_data: method('read_i2c_block_data', 3, ([at, register, length]) => {
        const address = i2cAddress(at, 'read_i2c_block_data');
        const count = blockLength(length!, 'read_i2c_block_data');
        i2c.write(address, [byteOf(register!, 'read_i2c_block_data')]);
        return intList(i2c.read(address, count));
      }),
      write_i2c_block_data: method('write_i2c_block_data', 3, ([at, register, data]) => {
        const bytes = byteList(data!, 'write_i2c_block_data');
        blockLength(BigInt(bytes.length), 'write_i2c_block_data');
        i2c.write(i2cAddress(at, 'write_i2c_block_data'), [
          byteOf(register!, 'write_i2c_block_data'),
          ...bytes,
        ]);
        return null;
      }),
      __enter__: (self) => self,
      __exit__: (self) => ((self.state.bus = null), false),
    },
  );
  return module(name, { SMBus });
}
