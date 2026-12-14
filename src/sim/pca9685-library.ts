import { PCA9685 } from './motors';

/**
 * The board's side of `Adafruit_PWMServoDriver` (#243, ADR-0095): the
 * PCA9685 driver library, writing the chip's registers over I2C as the real
 * one does, so a wiring mistake on the bus shows as it would with `Wire`.
 */

/** What the library needs from the board's I2C controller. */
export interface Pca9685Host {
  /** Sends bytes to an address; 0 when acknowledged (as `endTransmission`). */
  write(address: number, bytes: readonly number[], time: number): number;
  /** Reads bytes from an address (none if nothing answers). */
  read(address: number, count: number, time: number): number[];
  /** `Wire.begin()`, as the library's `begin()` calls it. */
  begin(): void;
}

interface DriverState {
  address: number;
  oscillator: number;
}

/** The library's default address and oscillator. */
const DEFAULT_ADDRESS = 0x40;
const MIN_PRESCALE = 3;
const MAX_PRESCALE = 255;

export function pca9685Library(host: Pca9685Host) {
  const drivers = new Map<number, DriverState>();

  const write8 = (d: DriverState, reg: number, value: number, time: number) =>
    host.write(d.address, [reg & 0xff, value & 0xff], time);
  const read8 = (d: DriverState, reg: number, time: number): number => {
    host.write(d.address, [reg & 0xff], time);
    return host.read(d.address, 1, time)[0] ?? 0;
  };

  const setPwm = (d: DriverState, n: number, on: number, off: number, time: number) =>
    host.write(
      d.address,
      [PCA9685.LED0 + 4 * (n & 15), on & 0xff, (on >> 8) & 0x1f, off & 0xff, (off >> 8) & 0x1f],
      time,
    );

  const prescaleFor = (d: DriverState, freq: number) => {
    const f = Math.max(1, Math.min(3500, freq));
    const value = Math.round(d.oscillator / (f * 4096)) - 1;
    return Math.max(MIN_PRESCALE, Math.min(MAX_PRESCALE, value));
  };

  const setFreq = (d: DriverState, freq: number, time: number) => {
    const prescale = prescaleFor(d, freq);
    const old = read8(d, PCA9685.MODE1, time);
    // Sleep (prescale is taken only then), set it, wake, then restart with auto-increment.
    write8(d, PCA9685.MODE1, (old & ~PCA9685.RESTART) | PCA9685.SLEEP, time);
    write8(d, PCA9685.PRESCALE, prescale, time);
    write8(d, PCA9685.MODE1, old & ~PCA9685.SLEEP, time);
    write8(d, PCA9685.MODE1, (old & ~PCA9685.SLEEP) | PCA9685.RESTART | PCA9685.AI, time);
  };

  const call = (m: string, object: number, args: readonly number[], time: number) => {
    if (m === 'new') {
      drivers.set(object, {
        address: (args[0] ?? DEFAULT_ADDRESS) & 0x7f,
        oscillator: PCA9685.oscillator,
      });
      return 0;
    }
    const d = drivers.get(object);
    if (d === undefined) return undefined;
    const n = (i: number) => args[i] ?? 0;
    switch (m) {
      case 'begin': {
        host.begin();
        write8(d, PCA9685.MODE1, PCA9685.RESTART, time);
        // The library's begin(prescale) sets it directly; begin() picks 1 kHz.
        if (n(0) > 0) {
          write8(d, PCA9685.MODE1, PCA9685.SLEEP, time);
          write8(d, PCA9685.PRESCALE, Math.max(MIN_PRESCALE, n(0)), time);
          write8(d, PCA9685.MODE1, PCA9685.RESTART | PCA9685.AI, time);
        } else setFreq(d, 1000, time);
        return 1;
      }
      case 'reset':
        write8(d, PCA9685.MODE1, PCA9685.RESTART, time);
        return 0;
      case 'sleep':
        write8(d, PCA9685.MODE1, read8(d, PCA9685.MODE1, time) | PCA9685.SLEEP, time);
        return 0;
      case 'wakeup':
        write8(d, PCA9685.MODE1, read8(d, PCA9685.MODE1, time) & ~PCA9685.SLEEP, time);
        return 0;
      case 'setPWMFreq':
        setFreq(d, n(0), time);
        return 0;
      case 'setOutputMode': {
        const mode2 = read8(d, PCA9685.MODE2, time);
        write8(d, PCA9685.MODE2, n(0) ? mode2 | PCA9685.OUTDRV : mode2 & ~PCA9685.OUTDRV, time);
        return 0;
      }
      case 'readPrescale':
        return read8(d, PCA9685.PRESCALE, time);
      case 'setPWM':
        return setPwm(d, n(0), n(1), n(2), time);
      case 'getPWM': {
        host.write(d.address, [PCA9685.LED0 + 4 * (n(0) & 15) + (n(1) ? 0 : 2)], time);
        const [lo = 0, hi = 0] = host.read(d.address, 2, time);
        return lo | ((hi & 0x1f) << 8);
      }
      case 'setPin': {
        // As the library: 4095 is fully on, 0 fully off, `invert` flips it.
        let v = Math.max(0, Math.min(4095, n(1)));
        if (n(2)) v = 4095 - v;
        if (v === 4095) setPwm(d, n(0), 4096, 0, time);
        else if (v === 0) setPwm(d, n(0), 0, 4096, time);
        else setPwm(d, n(0), 0, v, time);
        return 0;
      }
      case 'writeMicroseconds': {
        // Pulse length in counts, from the prescale the chip has now.
        const prescale = read8(d, PCA9685.PRESCALE, time) + 1;
        const countLength = (prescale / d.oscillator) * 1e6;
        setPwm(d, n(0), 0, Math.round(n(1) / countLength), time);
        return 0;
      }
      case 'setOscillatorFrequency':
        if (n(0) > 0) d.oscillator = n(0);
        return 0;
      case 'getOscillatorFrequency':
        return d.oscillator;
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
