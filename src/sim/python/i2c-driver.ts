import type { Runtime } from './interpreter';
import type { defineClass } from './modules';
import { arg, osError, type OwnBus, type PythonHost } from './modules';
import { asInt } from './operations';
import { raise, type Value } from './values';

/**
 * I2C helpers for the MicroPython sensor drivers (#282): bytes over the
 * board's `Wire`, raising `OSError` as `machine.I2C` does, and a driver's
 * bus and address arguments.
 */

/** Bytes over the board's I2C bus, raising OSError as `machine.I2C` does (shared with #282). */
export function bus(host: PythonHost, rt: Runtime) {
  const lib = (name: string, args: readonly (number | string)[] = []) =>
    host.library?.(name, 0, args, rt.now());
  const write = (address: number, bytes: readonly number[]) => {
    if (!host.library) return osError(5, 'EIO');
    lib('TwoWire.beginTransmission', [address]);
    for (const b of bytes) lib('TwoWire.write', [b & 0xff]);
    const result = lib('TwoWire.endTransmission');
    if (result === 2) osError(19, 'ENODEV');
    if (result !== 0) osError(5, 'EIO');
  };
  const read = (address: number, count: number): number[] => {
    if (!host.library) return osError(5, 'EIO');
    const got = Number(lib('TwoWire.requestFrom', [address, count]) ?? 0);
    if (got === 0 && count > 0) osError(19, 'ENODEV');
    const out: number[] = [];
    for (let i = 0; i < got; i++) out.push(Number(lib('TwoWire.read')) & 0xff);
    return out;
  };
  /** One register written, or `count` read from it (`writeto_mem`, `readfrom_mem`). */
  const writeReg = (address: number, reg: number, value: number) =>
    write(address, [reg, value & 0xff]);
  const readRegs = (address: number, reg: number, count: number) => {
    write(address, [reg]);
    return read(address, count);
  };
  return { write, read, writeReg, readRegs };
}

/** The driver's I2C argument: a `machine.I2C` or `SoftI2C`, or none for the board's own. */
function needsI2c(v: Value | undefined, name: string, ownBus: OwnBus): void {
  if (ownBus(v)) return;
  const ok =
    v !== null &&
    typeof v === 'object' &&
    v.kind === 'object' &&
    (v.cls.name === 'I2C' || v.cls.name === 'SoftI2C');
  if (!ok) raise('TypeError', `${name} needs an I2C object`, 'pyType', { operation: name });
}

/** The constructor's I2C bus and address (the address argument by position or name). */
export function busAndAddress(
  a: Parameters<Parameters<typeof defineClass>[1]>[0],
  name: string,
  addressKey: string,
  fallback: number,
  ownBus: OwnBus,
): number {
  needsI2c(arg(a, 0, 'i2c'), name, ownBus);
  const address = arg(a, 1, addressKey);
  return address === undefined || address === null ? fallback : Number(asInt(address, name)) & 0x7f;
}
