import { DRV2605 } from './big-actuators';

/**
 * The board's side of `Adafruit_DRV2605` (#288): the haptic driver library,
 * writing the chip's registers over I2C as the real one does, so a wiring
 * mistake on the bus (no pull-ups, SDA and SCL swapped, no common ground)
 * makes `begin()` return false and nothing plays, as with `Wire`. Python's
 * `adafruit_drv2605` module calls the same library.
 */

/** What the library needs from the board's I2C controller. */
export interface Drv2605Host {
  /** Sends bytes to an address; 0 when acknowledged (as `endTransmission`). */
  write(address: number, bytes: readonly number[], time: number): number;
  /** Reads bytes from an address (none if nothing answers). */
  read(address: number, count: number, time: number): number[];
  /** `Wire.begin()`, as the library's `begin()` calls it. */
  begin(): void;
}

/** The registers `begin()` writes besides those named in `DRV2605`. */
const REG = {
  WAVESEQ2: 0x05,
  SUSTAINPOS: 0x0e,
  SUSTAINNEG: 0x0f,
  BREAK: 0x10,
  AUDIOMAX: 0x13,
} as const;

export function drv2605Library(host: Drv2605Host) {
  const drivers = new Map<number, { address: number; found: boolean }>();

  const write8 = (address: number, reg: number, value: number, time: number) =>
    host.write(address, [reg & 0xff, value & 0xff], time);
  const read8 = (address: number, reg: number, time: number): number => {
    host.write(address, [reg & 0xff], time);
    return host.read(address, 1, time)[0] ?? 0;
  };

  const call = (m: string, object: number, args: readonly number[], time: number) => {
    if (m === 'new') {
      // Python passes the address it was given; C always uses 0x5A.
      drivers.set(object, { address: (args[0] ?? DRV2605.ADDRESS) & 0x7f, found: false });
      return 0;
    }
    const d = drivers.get(object);
    if (d === undefined) return undefined;
    const a = d.address;
    const n = (i: number) => args[i] ?? 0;
    switch (m) {
      case 'begin': {
        host.begin();
        // As Adafruit_I2CDevice::begin(): is anything there?
        d.found = host.write(a, [], time) === 0;
        if (!d.found) return 0;
        write8(a, DRV2605.MODE, 0x00, time);
        write8(a, DRV2605.RTPIN, 0x00, time);
        write8(a, DRV2605.WAVESEQ1, 1, time);
        write8(a, REG.WAVESEQ2, 0, time);
        write8(a, DRV2605.OVERDRIVE, 0, time);
        write8(a, REG.SUSTAINPOS, 0, time);
        write8(a, REG.SUSTAINNEG, 0, time);
        write8(a, REG.BREAK, 0, time);
        write8(a, REG.AUDIOMAX, 0x64, time);
        // ERM open loop.
        write8(a, DRV2605.FEEDBACK, read8(a, DRV2605.FEEDBACK, time) & 0x7f, time);
        write8(a, DRV2605.CONTROL3, read8(a, DRV2605.CONTROL3, time) | 0x20, time);
        return 1;
      }
      case 'setWaveform':
        write8(a, DRV2605.WAVESEQ1 + (n(0) & 7), n(1), time);
        return 0;
      case 'selectLibrary':
        write8(a, DRV2605.LIBRARY, n(0), time);
        return 0;
      case 'go':
        write8(a, DRV2605.GO, 1, time);
        return 0;
      case 'stop':
        write8(a, DRV2605.GO, 0, time);
        return 0;
      case 'setMode':
        write8(a, DRV2605.MODE, n(0), time);
        return 0;
      case 'setRealtimeValue':
        write8(a, DRV2605.RTPIN, n(0), time);
        return 0;
      case 'readRegister8':
        return read8(a, n(0), time);
      case 'writeRegister8':
        write8(a, n(0), n(1), time);
        return 0;
      case 'useERM':
        write8(a, DRV2605.FEEDBACK, read8(a, DRV2605.FEEDBACK, time) & 0x7f, time);
        return 0;
      case 'useLRA':
        write8(a, DRV2605.FEEDBACK, read8(a, DRV2605.FEEDBACK, time) | 0x80, time);
        return 0;
    }
    return undefined;
  };

  return {
    call,
    reset() {
      drivers.clear();
    },
  };
}
