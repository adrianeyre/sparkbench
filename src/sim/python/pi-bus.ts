import type { Runtime } from './interpreter';
import { osError, type PythonHost } from './modules';
import { asInt, iterate } from './operations';
import { raise, type Value } from './values';

/**
 * The Pi-style board's buses as its Linux libraries see them (#227): the I2C
 * bus on GPIO 2 (SDA) and GPIO 3 (SCL), which is `/dev/i2c-1`, and SPI0 on
 * GPIO 10 (MOSI), 9 (MISO), 11 (SCLK), 8 (CE0) and 7 (CE1), which is
 * `/dev/spidev0.0` and `/dev/spidev0.1`.
 *
 * I2C goes through the board's Built-in `Wire` library (`TwoWire.*`), the same
 * path as C's `Wire` and MicroPython's `machine.I2C` (ADR-0062, ADR-0063), so
 * it reaches the Circuit's I2C devices message by message. Errors are Linux's:
 * an address nobody answers is `OSError: [Errno 121] Remote I/O error`
 * (EREMOTEIO), a bus that can't work (no pull-ups) `[Errno 5]` (EIO).
 *
 * SPI goes through the host's `spidevTransfer` hook onto the SPI bus (#221,
 * ADR-0082). With nothing answering, MISO reads 0x00, because the BCM2711
 * pulls GPIO 9 down by default and an unanswered MISO stays low.
 */

/** The Pi's I2C bus number (`/dev/i2c-1`) and SPI bus number (`/dev/spidev0.*`). */
export const PI_I2C_BUS = 1;
export const PI_SPI_BUS = 0;
/** SPI0's chip selects: CE0 is GPIO 8, CE1 GPIO 7. */
export const PI_SPI_CHIP_SELECTS: readonly number[] = [8, 7];
/** What MISO reads with no SPI device answering (see above). */
export const SPI_IDLE_BYTE = 0x00;
/** The most bytes one SMBus block transfer carries. */
export const SMBUS_BLOCK_MAX = 32;

/** Linux errno values the Pi's libraries raise. */
export const ENOENT = 2;
export const EIO = 5;
export const EBADF = 9;
export const EREMOTEIO = 121;

export interface PiI2c {
  /** Writes bytes to an address in one transaction; OSError if nobody answers. */
  write(address: number, bytes: readonly number[]): void;
  /** Reads `count` bytes from an address; OSError if nobody answers. */
  read(address: number, count: number): number[];
  /** The 7-bit addresses that answer. */
  scan(): number[];
}

/** The Pi's I2C bus, through the board's `Wire` library. */
export function piI2c(host: PythonHost, rt: Runtime): PiI2c {
  let begun = false;
  const lib = (name: string, args: readonly (number | string)[] = []) =>
    host.library?.(name, 0, args, rt.now());
  const begin = () => {
    if (!host.library) osError(EREMOTEIO, 'EREMOTEIO');
    if (!begun) lib('TwoWire.begin');
    begun = true;
  };
  return {
    write(address, bytes) {
      begin();
      lib('TwoWire.beginTransmission', [address & 0x7f]);
      for (const b of bytes) lib('TwoWire.write', [b & 0xff]);
      const result = lib('TwoWire.endTransmission');
      if (result === 2 || result === 3) osError(EREMOTEIO, 'EREMOTEIO');
      if (result !== 0) osError(EIO, 'EIO');
    },
    read(address, count) {
      begin();
      const got = Number(lib('TwoWire.requestFrom', [address & 0x7f, count]) ?? 0);
      if (got === 0 && count > 0) osError(EREMOTEIO, 'EREMOTEIO');
      const out: number[] = [];
      for (let i = 0; i < got; i++) out.push(Number(lib('TwoWire.read')) & 0xff);
      return out;
    },
    scan: () => host.i2cScan?.(rt.now()) ?? [],
  };
}

/** One SPI transaction on the Pi's SPI0; the reply has one byte per byte sent. */
export function spiTransfer(
  host: PythonHost,
  rt: Runtime,
  device: number,
  bytes: readonly number[],
  mode = 0,
  speedHz = 8_000_000,
): number[] {
  const reply = host.spidevTransfer?.(PI_SPI_BUS, device, bytes, { mode, speedHz }, rt.now());
  return bytes.map((_, i) => (reply?.[i] ?? SPI_IDLE_BYTE) & 0xff);
}

/** A 7-bit I2C address from a Python int. */
export function i2cAddress(v: Value | undefined, name: string): number {
  const n = Number(asInt(v ?? 0n, name));
  if (n < 0 || n > 0x7f)
    raise('ValueError', `invalid I2C address ${n}`, 'pyValue', { name: 'address' });
  return n;
}

/** A byte (0–255) from a Python int. */
export function byteOf(v: Value, name: string): number {
  const n = asInt(v, name);
  if (n < 0n || n > 255n)
    raise('ValueError', 'bytes must be in range(0, 256)', 'pyValue', { name });
  return Number(n);
}

/** Bytes from a list, tuple or bytes value. */
export function byteList(v: Value, name: string): number[] {
  if (v !== null && typeof v === 'object' && v.kind === 'bytes')
    return [...v.data].map((c) => c.charCodeAt(0));
  if (v === null || typeof v !== 'object' || (v.kind !== 'list' && v.kind !== 'tuple'))
    return raise('TypeError', `${name} needs a list of bytes`, 'pyType', { operation: name });
  return [...iterate(v)].map((b) => byteOf(b, name));
}

/** A list of ints, as the Pi's libraries return bytes. */
export const intList = (bytes: readonly number[]): Value => ({
  kind: 'list',
  items: bytes.map((b) => BigInt(b)),
});
