import type { Runtime } from './interpreter';
import {
  arg,
  defineClass,
  module,
  object,
  osError,
  type Property,
  type PythonHost,
} from './modules';
import { arity, asInt } from './operations';
import {
  byteList,
  EBADF,
  ENOENT,
  intList,
  PI_SPI_BUS,
  PI_SPI_CHIP_SELECTS,
  spiTransfer,
} from './pi-bus';
import { raise, truthy, type Args, type PyModule, type PyObject } from './values';

/**
 * `spidev` on the Pi-style board (#227): `SpiDev().open(0, 0)` is SPI0 with
 * chip select CE0 (GPIO 8), `open(0, 1)` CE1 (GPIO 7). Each `xfer`/`xfer2`,
 * `readbytes` and `writebytes` is one transaction through the host's SPI hook
 * on the SPI bus (#221, ADR-0082). With nothing answering, every byte read
 * back is 0x00 (see `pi-bus.ts`).
 */
export function spidevModule(host: PythonHost, rt: Runtime): PyModule {
  const opened = (self: PyObject): number => {
    if (self.state.device === null) osError(EBADF, 'EBADF');
    return self.state.device as number;
  };
  const open = (self: PyObject, a: Args) => {
    const [bus, device] = arity('open', a, 2).map((v) => Number(asInt(v, 'open')));
    // /dev/spidev0.0 and /dev/spidev0.1 only, as on a Pi with SPI turned on.
    if (bus !== PI_SPI_BUS || device === undefined || PI_SPI_CHIP_SELECTS[device] === undefined)
      osError(ENOENT, 'ENOENT');
    self.state.device = device;
  };
  const transfer = (self: PyObject, bytes: readonly number[]) =>
    spiTransfer(
      host,
      rt,
      opened(self),
      bytes,
      self.state.mode as number,
      self.state.speed as number,
    );
  const xfer = (name: string) => (self: PyObject, a: Args) => {
    const data = byteList(arity(name, a, 1, 4)[0]!, name);
    return intList(transfer(self, data));
  };
  /** A setting with a range check, as python-spidev's attributes. */
  const setting = (key: string, check: (n: number) => boolean, name: string): Property => ({
    get: (self) => BigInt(self.state[key] as number),
    set: (self, v) => {
      const n = Number(asInt(v, name));
      if (!check(n)) raise('ValueError', `invalid ${name}`, 'pyValue', { name });
      self.state[key] = n;
      return null;
    },
  });
  const flag = (key: string): Property => ({
    get: (self) => self.state[key] as boolean,
    set: (self, v) => ((self.state[key] = truthy(v)), null),
  });

  const SpiDev = defineClass(
    'SpiDev',
    (a, cls) => {
      const self = object(cls, {
        device: null,
        mode: 0,
        // The kernel driver's default.
        speed: 125_000_000,
        bits: 8,
        lsbfirst: false,
        cshigh: false,
        noCs: false,
        threewire: false,
        loop: false,
      });
      const bus = arg(a, 0, 'bus');
      const device = arg(a, 1, 'client');
      if (bus !== undefined && device !== undefined)
        open(self, { args: [bus, device], keywords: new Map() });
      return self;
    },
    {
      open: (self, a) => (open(self, a), null),
      close: (self) => ((self.state.device = null), null),
      xfer: xfer('xfer'),
      xfer2: xfer('xfer2'),
      xfer3: xfer('xfer3'),
      readbytes: (self, a) => {
        const n = Number(asInt(arity('readbytes', a, 1)[0]!, 'readbytes'));
        if (n < 0) raise('ValueError', 'negative length', 'pyValue', { name: 'readbytes' });
        return intList(
          transfer(
            self,
            Array.from({ length: n }, () => 0),
          ),
        );
      },
      writebytes: (self, a) => {
        transfer(self, byteList(arity('writebytes', a, 1)[0]!, 'writebytes'));
        return null;
      },
      writebytes2: (self, a) => {
        transfer(self, byteList(arity('writebytes2', a, 1)[0]!, 'writebytes2'));
        return null;
      },
      fileno: (self) => BigInt(opened(self) + 3),
      __enter__: (self) => self,
      __exit__: (self) => ((self.state.device = null), false),
    },
    {
      properties: {
        mode: setting('mode', (n) => n >= 0 && n <= 3, 'mode'),
        max_speed_hz: setting('speed', (n) => n > 0, 'max_speed_hz'),
        bits_per_word: setting('bits', (n) => n >= 8 && n <= 16, 'bits_per_word'),
        lsbfirst: flag('lsbfirst'),
        cshigh: flag('cshigh'),
        no_cs: flag('noCs'),
        threewire: flag('threewire'),
        loop: flag('loop'),
      },
    },
  );
  return module('spidev', { SpiDev });
}
