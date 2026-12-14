import type { SpiSettings } from './bus';
import type { BoardHost, SpiPins } from './board-libraries';
import type { HostArg } from './mcu';

/**
 * The board's side of `Adafruit_MCP3008` (#277), whose calls mirror the real
 * Arduino library: `begin()` on hardware SPI with the board's SS Pin (or
 * `begin(cs)`, or `begin(sck, mosi, miso, cs)` for software SPI),
 * `readADC(channel)` and `readADCDifference(pair)`. Each reading is one SPI
 * message with CS held LOW, as the library sends it: `1 S D2 D1 D0 0 0 0`
 * and two more bytes, the 10 bits coming back across all three. The bus hub
 * carries it (ADR-0082), so swapped lines, CS on the wrong Pin or no common
 * ground lose the reading (it reads 0) and a Diagnosis says why.
 *
 * The MCP4131 and the 23LC1024 need no library: a Program talks to them with
 * `SPI.transfer`, as their datasheets' examples do.
 */

/** What the library needs from the board. */
export interface DataConverterHost {
  readonly host: BoardHost;
  /** One SPI transaction (chip select is the caller's), on a port's Pins or software ones. */
  spiTransfer(
    bytes: ArrayLike<number>,
    time: number,
    settings: SpiSettings,
    pins?: SpiPins,
  ): number[];
}

/** The library's clock: 1 MHz, mode 0, MSB first. */
const MCP3008_SPI: SpiSettings = { mode: 0, msbFirst: true, clock: 1_000_000 };

interface AdcState {
  cs: string | undefined;
  /** Software SPI Pins, or undefined for the board's hardware port. */
  pins: SpiPins | undefined;
}

const num = (a: HostArg | undefined): number => (typeof a === 'number' ? a : 0);

/** The library's arithmetic on the three bytes back: B9 in the first byte's LSB, B0 in the third's MSB. */
export const mcp3008Result = (b: readonly number[]): number =>
  ((((b[0] ?? 0) & 0x01) << 9) | ((b[1] ?? 0) << 1) | ((b[2] ?? 0) >> 7)) & 0x3ff;

export function dataConverterLibraries(dh: DataConverterHost) {
  const { host } = dh;
  const pin = (n: number): string | undefined => (n < 0 ? undefined : host.pinOf(n));
  const adcs = new Map<number, AdcState>();
  const drive = (p: string | undefined, high: boolean, time: number) => {
    if (p !== undefined) host.drivePin?.(p, high, time);
  };

  const read = (a: AdcState, single: boolean, channel: number, time: number): number => {
    const command = 0x80 | (single ? 0x40 : 0) | ((channel & 0x07) << 3);
    drive(a.cs, false, time);
    const back = dh.spiTransfer([command, 0, 0], time, MCP3008_SPI, a.pins);
    drive(a.cs, true, time);
    return mcp3008Result(back);
  };

  const mcp3008 = (m: string, object: number, args: readonly HostArg[], time: number) => {
    if (m === 'new') {
      adcs.set(object, { cs: undefined, pins: undefined });
      return 0;
    }
    let a = adcs.get(object);
    if (a === undefined) {
      a = { cs: undefined, pins: undefined };
      adcs.set(object, a);
    }
    const n = (i: number) => num(args[i]);
    switch (m) {
      case 'begin': {
        if (args.length >= 4) {
          const sck = pin(n(0));
          const mosi = pin(n(1));
          const miso = pin(n(2));
          a.pins =
            sck !== undefined && mosi !== undefined
              ? { sck, mosi, ...(miso !== undefined && { miso }) }
              : undefined;
          a.cs = pin(n(3));
        } else {
          // `begin()` is `begin(SS)`: the board's own chip select Pin.
          a.cs = args.length >= 1 ? pin(n(0)) : host.profile.spi?.[0]?.cs;
          a.pins = undefined;
        }
        drive(a.cs, true, time);
        return 1;
      }
      case 'readADC':
        return n(0) < 0 || n(0) > 7 ? -1 : read(a, true, n(0), time);
      case 'readADCDifference':
        return n(0) < 0 || n(0) > 7 ? -1 : read(a, false, n(0), time);
    }
    return undefined;
  };

  return {
    /** A call on one of these libraries' classes, or undefined if it isn't one. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number) {
      if (cls === 'Adafruit_MCP3008') return mcp3008(m, object, args, time);
      return undefined;
    },
    reset() {
      adcs.clear();
    },
  };
}
