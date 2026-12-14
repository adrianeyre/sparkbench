import { VEML6070, VEML6070_ADDRESSES } from '../model';
import type { HostArg } from './mcu';

/**
 * The board's side of the `Adafruit_VEML6070` Built-in library (#235), as
 * the real Arduino library does it: `begin(itime)` starts `Wire`, clears any
 * acknowledge (a read of 0x0C) and writes the command byte to 0x38;
 * `readUV()` waits one integration time, then reads the high byte from 0x39
 * and the low byte from 0x38. A read that nothing answers makes `readUV()`
 * return 0xFFFF (the real library's −1 as a `uint16_t`). Python's `veml6070`
 * module calls the same methods.
 */

/** What the board's libraries lend this one: its I2C bus. */
export interface Veml6070Bus {
  begin(): void;
  /** Bytes written to an address: 0 sent, 2 nobody answered, 4 the bus failed. */
  write(address: number, bytes: readonly number[], time: number): number;
  /** Bytes read from an address (none if nobody answered). `quiet` keeps it out of the Diagnoses. */
  read(address: number, count: number, time: number, quiet?: boolean): number[];
}

interface Sensor {
  /** Integration time setting (0 ½ T, 1 1 T, 2 2 T, 3 4 T). */
  it: number;
  shutDown: boolean;
  ack: boolean;
  ackThreshold: boolean;
  /** `readUV()` waiting for its integration time to end. */
  readyAt: number | null;
}

const num = (a: HostArg | undefined): number => (typeof a === 'number' ? a : 0);

/** The command byte: ACK (bit 5), ACK_THD (4), IT (3:2), reserved 1 (1), SD (0). */
export function veml6070Command(s: Pick<Sensor, 'it' | 'shutDown' | 'ack' | 'ackThreshold'>) {
  return (
    (s.ack ? 0x20 : 0) |
    (s.ackThreshold ? 0x10 : 0) |
    ((s.it & 3) << 2) |
    0x02 |
    (s.shutDown ? 0x01 : 0)
  );
}

/** One integration time (s) at a setting. */
export const veml6070Wait = (it: number) => VEML6070.integrationTime * 2 ** ((it & 3) - 1);

export function veml6070Library(bus: Veml6070Bus) {
  const sensors = new Map<number, Sensor>();
  const sensor = (object: number): Sensor => {
    let s = sensors.get(object);
    if (!s) {
      s = { it: 1, shutDown: false, ack: false, ackThreshold: false, readyAt: null };
      sensors.set(object, s);
    }
    return s;
  };
  const writeCommand = (s: Sensor, time: number) =>
    bus.write(VEML6070_ADDRESSES.command, [veml6070Command(s)], time);

  return {
    call(m: string, object: number, args: readonly HostArg[], time: number) {
      const s = sensor(object);
      switch (m) {
        case 'new':
          return 0;
        case 'begin':
          bus.begin();
          s.it = num(args[0]) & 3;
          s.shutDown = false;
          bus.read(VEML6070_ADDRESSES.alert, 1, time, true);
          writeCommand(s, time);
          return 0;
        case 'clearAck':
          return bus.read(VEML6070_ADDRESSES.alert, 1, time, true).length === 1 ? 1 : 0;
        case 'setInterrupt':
          s.ack = num(args[0]) !== 0;
          s.ackThreshold = num(args[1]) !== 0;
          writeCommand(s, time);
          return 0;
        case 'sleep':
          s.shutDown = num(args[0]) !== 0;
          writeCommand(s, time);
          return 0;
        case 'read': {
          // Python's `uv_raw`: the latest count, now (the sensor integrates all the time).
          const high = bus.read(VEML6070_ADDRESSES.high, 1, time);
          const low = high.length === 1 ? bus.read(VEML6070_ADDRESSES.command, 1, time) : [];
          return low.length === 1 ? ((high[0]! << 8) | low[0]!) & 0xffff : -1;
        }
        case 'waitForNext':
        case 'readUV': {
          if (s.readyAt === null) {
            s.readyAt = time + veml6070Wait(s.it);
            return { wait: s.readyAt };
          }
          if (time < s.readyAt - 1e-12) return { wait: s.readyAt };
          s.readyAt = null;
          if (m === 'waitForNext') return 0;
          const high = bus.read(VEML6070_ADDRESSES.high, 1, time);
          if (high.length !== 1) return 0xffff;
          const low = bus.read(VEML6070_ADDRESSES.command, 1, time);
          if (low.length !== 1) return 0xffff;
          return ((high[0]! << 8) | low[0]!) & 0xffff;
        }
      }
      return undefined;
    },
    reset() {
      sensors.clear();
    },
  };
}
