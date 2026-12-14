import type { Runtime } from './interpreter';
import type { Objects, PythonHost } from './modules';
import { lumaModules } from './pi-luma';
import { rplcdModule } from './pi-rplcd';
import { smbusModule } from './pi-smbus';
import { spidevModule } from './pi-spidev';
import type { PyModule } from './values';

/**
 * The Pi-style board's bus and screen libraries (#227): `smbus2` (and the
 * older `smbus`), `spidev`, luma's screens and RPLCD's character LCD (listed
 * in `PI_MODULES`). Each is made when a Program first imports it.
 */
export function piModules(
  host: PythonHost,
  rt: Runtime,
  objects: Objects,
): Record<string, () => PyModule> {
  return {
    smbus2: () => smbusModule('smbus2', host, rt),
    smbus: () => smbusModule('smbus', host, rt),
    spidev: () => spidevModule(host, rt),
    'RPLCD.i2c': () => rplcdModule(host, rt),
    ...lumaModules(host, rt, objects),
  };
}
